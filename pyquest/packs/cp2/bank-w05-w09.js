// PyQuest Platform — Computer Programming II (CP2) Weeks 5–9 Public Bank & Coach Lessons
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
  "items": [
    {
      "id": "cp2-w05-concept-csv-str",
      "course_id": "cp2",
      "week": 5,
      "w": 5,
      "topic": "cp2_w05_csv_json",
      "topicId": "cp2_w05_csv_json",
      "difficulty": 1,
      "diff": 1,
      "difficultyLabel": "basic",
      "activity_type": "concept",
      "activity_family": "quiz",
      "title": "Why CSV Values Arrive as Strings",
      "skills": [
        "csv_json"
      ],
      "part": "CORE",
      "estimated_minutes": 10,
      "prerequisites": [
        "cp2_w04_dicts"
      ],
      "review_prerequisites": [
        "cp1:files",
        "cp1:strings"
      ],
      "hints": [
        "CSV is plain text with no built-in data types; JSON encodes numbers, booleans, and null explicitly.",
        "Think about what happens to `line.split(',')` when a description field contains a quoted comma like `\"Motor A, Bay 2\"`."
      ],
      "kind": "concept",
      "q": "A robot telemetry log is loaded with `csv.DictReader`. What type is `row['temp_c']` for the entry `24.5`, and why is `csv.DictReader` safer than `line.split(',')`?",
      "prompt": "A robot telemetry log is loaded with `csv.DictReader`. What type is `row['temp_c']` for the entry `24.5`, and why is `csv.DictReader` safer than `line.split(',')`?",
      "code": "sensor_id,location,temp_c\nM1,\"Bay 1, Left\",24.5\n",
      "starter_code": "",
      "options": [
        "`str` (`'24.5'`); `csv.DictReader` handles quoted commas, headers, and newlines safely",
        "`float` (`24.5`); `csv.DictReader` automatically converts every numeric column",
        "`int` (`24`); `csv.DictReader` rounds decimals unless `strict=True` is passed",
        "`str` (`'24.5'`); `line.split(',')` is faster and handles quoted commas identically"
      ],
      "grader": {
        "rpc": "grade_quiz_answer",
        "mode": "quiz",
        "harness": false
      }
    },
    {
      "id": "cp2-w05-code-csv-reader",
      "course_id": "cp2",
      "week": 5,
      "w": 5,
      "topic": "cp2_w05_csv_json",
      "topicId": "cp2_w05_csv_json",
      "difficulty": 1,
      "diff": 1,
      "difficultyLabel": "basic",
      "activity_type": "code",
      "activity_family": "code",
      "title": "Read Sensor Temperatures from CSV",
      "skills": [
        "csv_json"
      ],
      "part": "CORE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2_w04_dicts"
      ],
      "review_prerequisites": [
        "cp1:files",
        "cp1:dicts"
      ],
      "hints": [
        "Wrap `csv_text` in `io.StringIO(csv_text)` and pass it to `csv.DictReader(...)`.",
        "Strip `sensor_id` and skip any row whose `sensor_id` is empty or whose `temp_c` raises `ValueError` on `float(...)`."
      ],
      "story": "Your thermal test stand streams CSV text with columns `sensor_id,temp_c`. Some rows have corrupted sensor tokens like `ERR` or blank entries.",
      "mode": "function",
      "fn": "extract_sensor_temps",
      "prompt": "Write `extract_sensor_temps(csv_text)` using `csv.DictReader(io.StringIO(csv_text))`.\n\n- Parse each row with columns `sensor_id` and `temp_c`.\n- Keep only rows with a non-empty stripped `sensor_id` and a valid finite numeric `temp_c`.\n- Return a list of `(sensor_id, float(temp_c))` tuples in input order (skipping bad/blank rows).",
      "task": "Write `extract_sensor_temps(csv_text)` using `csv.DictReader(io.StringIO(csv_text))`.\n\n- Parse each row with columns `sensor_id` and `temp_c`.\n- Keep only rows with a non-empty stripped `sensor_id` and a valid finite numeric `temp_c`.\n- Return a list of `(sensor_id, float(temp_c))` tuples in input order (skipping bad/blank rows).",
      "starter": "import csv\nimport io\n\ndef extract_sensor_temps(csv_text):\n    # Read with csv.DictReader(io.StringIO(csv_text))\n    pass\n",
      "starter_code": "import csv\nimport io\n\ndef extract_sensor_temps(csv_text):\n    # Read with csv.DictReader(io.StringIO(csv_text))\n    pass\n",
      "examples": [
        {
          "call": "extract_sensor_temps('sensor_id,temp_c\\nM1,24.5\\nM2,ERR\\nM3,31.0\\n')",
          "out": "[('M1', 24.5), ('M3', 31.0)]"
        }
      ],
      "tests": [
        {
          "name": "Skips corrupted temp token",
          "expr": "extract_sensor_temps('sensor_id,temp_c\\nM1,24.5\\nM2,ERR\\nM3,31.0\\n')"
        },
        {
          "name": "Handles zero and negative temps",
          "expr": "extract_sensor_temps('sensor_id,temp_c\\nS1,0.0\\nS2,-5.5\\n')"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Skips corrupted temp token",
            "expr": "extract_sensor_temps('sensor_id,temp_c\\nM1,24.5\\nM2,ERR\\nM3,31.0\\n')"
          },
          {
            "name": "Handles zero and negative temps",
            "expr": "extract_sensor_temps('sensor_id,temp_c\\nS1,0.0\\nS2,-5.5\\n')"
          }
        ]
      }
    },
    {
      "id": "cp2-w05-code-json-safe",
      "course_id": "cp2",
      "week": 5,
      "w": 5,
      "topic": "cp2_w05_csv_json",
      "topicId": "cp2_w05_csv_json",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "activity_type": "code",
      "activity_family": "code",
      "title": "Safe JSON Configuration Loader",
      "skills": [
        "csv_json",
        "contracts"
      ],
      "part": "CORE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w05-concept-csv-str"
      ],
      "review_prerequisites": [
        "cp1:files",
        "cp1:dicts"
      ],
      "hints": [
        "Call `json.loads(raw_text)` inside a `try` block and catch `json.JSONDecodeError` (and `TypeError` if `raw_text` is not a string).",
        "Return `(data, None)` on success and `(None, 'invalid_json')` on failure."
      ],
      "story": "An actuator controller reads its calibration JSON packet over serial. A truncated or corrupted packet must not crash the monitoring pipeline.",
      "mode": "function",
      "fn": "safe_load_json",
      "prompt": "Write `safe_load_json(raw_text)` that safely parses a JSON string.\n\n- On valid JSON, return `(data, None)`.\n- If `raw_text` is not a `str` or cannot be parsed (`json.JSONDecodeError`), return `(None, \"invalid_json\")`.",
      "task": "Write `safe_load_json(raw_text)` that safely parses a JSON string.\n\n- On valid JSON, return `(data, None)`.\n- If `raw_text` is not a `str` or cannot be parsed (`json.JSONDecodeError`), return `(None, \"invalid_json\")`.",
      "starter": "import json\n\ndef safe_load_json(raw_text):\n    pass\n",
      "starter_code": "import json\n\ndef safe_load_json(raw_text):\n    pass\n",
      "examples": [
        {
          "call": "safe_load_json('{\"gain\": 1.5, \"active\": true}')",
          "out": "({'gain': 1.5, 'active': True}, None)"
        },
        {
          "call": "safe_load_json('{bad json')",
          "out": "(None, 'invalid_json')"
        }
      ],
      "tests": [
        {
          "name": "Valid JSON object",
          "expr": "safe_load_json('{\"gain\": 1.5, \"active\": true}')"
        },
        {
          "name": "Malformed JSON returns error tuple",
          "expr": "safe_load_json('{bad json')"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Valid JSON object",
            "expr": "safe_load_json('{\"gain\": 1.5, \"active\": true}')"
          },
          {
            "name": "Malformed JSON returns error tuple",
            "expr": "safe_load_json('{bad json')"
          }
        ]
      }
    },
    {
      "id": "cp2-w05-code-schema-row",
      "course_id": "cp2",
      "week": 5,
      "w": 5,
      "topic": "cp2_w05_csv_json",
      "topicId": "cp2_w05_csv_json",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "activity_type": "code",
      "activity_family": "code",
      "title": "Explicit Row Schema Gate",
      "skills": [
        "csv_json",
        "contracts"
      ],
      "part": "CORE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w05-code-csv-reader"
      ],
      "review_prerequisites": [
        "cp1:dicts",
        "cp1:conditionals"
      ],
      "hints": [
        "Validate in order: first `sensor_id` non-empty, then `temp_c` parses to a finite float (rejecting `bool`), then `lo <= temp <= hi`.",
        "Return a brand-new dict `{\"sensor_id\": sid, \"temp_c\": temp}` so you never mutate the caller's `row`."
      ],
      "story": "Before sensor rows enter your cleaning stage, a schema gate must reject missing IDs, non-numeric temperatures, and physically impossible readings.",
      "mode": "function",
      "fn": "validate_sensor_row",
      "prompt": "Write `validate_sensor_row(row, lo, hi)` that validates a single CSV/JSON row dict without mutating `row`.\n\nCheck in this order:\n1. `sensor_id = str(row.get('sensor_id', '')).strip()` (if `row.get('sensor_id') is None` or `sensor_id == ''` -> return `(None, 'missing_id')`).\n2. Parse `row.get('temp_c')` as a finite `float` (reject `None`, `bool`, non-numeric strings, or `NaN`/`inf` -> return `(None, 'bad_temp')`).\n3. Check `lo <= temp <= hi` (if outside bounds -> return `(None, 'out_of_range')`).\n4. Otherwise return `({'sensor_id': sensor_id, 'temp_c': temp}, None)`.",
      "task": "Write `validate_sensor_row(row, lo, hi)` that validates a single CSV/JSON row dict without mutating `row`.\n\nCheck in this order:\n1. `sensor_id = str(row.get('sensor_id', '')).strip()` (if `row.get('sensor_id') is None` or `sensor_id == ''` -> return `(None, 'missing_id')`).\n2. Parse `row.get('temp_c')` as a finite `float` (reject `None`, `bool`, non-numeric strings, or `NaN`/`inf` -> return `(None, 'bad_temp')`).\n3. Check `lo <= temp <= hi` (if outside bounds -> return `(None, 'out_of_range')`).\n4. Otherwise return `({'sensor_id': sensor_id, 'temp_c': temp}, None)`.",
      "starter": "import math\n\ndef validate_sensor_row(row, lo, hi):\n    pass\n",
      "starter_code": "import math\n\ndef validate_sensor_row(row, lo, hi):\n    pass\n",
      "examples": [
        {
          "call": "validate_sensor_row({'sensor_id': 'M1', 'temp_c': '45.5'}, 0.0, 100.0)",
          "out": "({'sensor_id': 'M1', 'temp_c': 45.5}, None)"
        },
        {
          "call": "validate_sensor_row({'sensor_id': 'M1', 'temp_c': '120.0'}, 0.0, 100.0)",
          "out": "(None, 'out_of_range')"
        }
      ],
      "tests": [
        {
          "name": "Valid string temp inside bounds",
          "expr": "validate_sensor_row({'sensor_id': 'M1', 'temp_c': '45.5'}, 0.0, 100.0)"
        },
        {
          "name": "Rejects missing sensor_id",
          "expr": "validate_sensor_row({'sensor_id': '  ', 'temp_c': '25.0'}, 0.0, 100.0)"
        },
        {
          "name": "Rejects out-of-range value",
          "expr": "validate_sensor_row({'sensor_id': 'M2', 'temp_c': '120.0'}, 0.0, 100.0)"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Valid string temp inside bounds",
            "expr": "validate_sensor_row({'sensor_id': 'M1', 'temp_c': '45.5'}, 0.0, 100.0)"
          },
          {
            "name": "Rejects missing sensor_id",
            "expr": "validate_sensor_row({'sensor_id': '  ', 'temp_c': '25.0'}, 0.0, 100.0)"
          },
          {
            "name": "Rejects out-of-range value",
            "expr": "validate_sensor_row({'sensor_id': 'M2', 'temp_c': '120.0'}, 0.0, 100.0)"
          }
        ]
      }
    },
    {
      "id": "cp2-w05-bug-csv-types",
      "course_id": "cp2",
      "week": 5,
      "w": 5,
      "topic": "cp2_w05_csv_json",
      "topicId": "cp2_w05_csv_json",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "activity_type": "bug",
      "activity_family": "bug",
      "title": "Fix String Comparison in CSV Hot-Row Counter",
      "skills": [
        "csv_json"
      ],
      "part": "CORE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w05-code-csv-reader"
      ],
      "review_prerequisites": [
        "cp1:files",
        "cp1:conditionals"
      ],
      "hints": [
        "In Python, `'9.5' > '50'` is `True` because string comparison compares character by character (`'9' > '5'`).",
        "Convert `row['temp_c']` with `float(...)` inside `try/except ValueError` so `'ERR'` rows are skipped instead of crashing or miscounting."
      ],
      "story": "An alarm counter reads CSV sensor temperatures, but it falsely counts `9.5` C and `ERR` as hotter than `50.0` C!",
      "mode": "function",
      "fn": "count_hot_csv_rows",
      "prompt": "Fix `count_hot_csv_rows(csv_text, limit_c)` so it converts `row['temp_c']` to `float` safely (skipping non-numeric rows like `'ERR'`) and counts rows strictly greater than `limit_c`.",
      "symptom": "wrong output",
      "buggy": "import csv\nimport io\n\ndef count_hot_csv_rows(csv_text, limit_c):\n    hot = 0\n    for row in csv.DictReader(io.StringIO(csv_text)):\n        if row[\"temp_c\"] > str(limit_c):\n            hot += 1\n    return hot\n",
      "code": "import csv\nimport io\n\ndef count_hot_csv_rows(csv_text, limit_c):\n    hot = 0\n    for row in csv.DictReader(io.StringIO(csv_text)):\n        if row[\"temp_c\"] > str(limit_c):\n            hot += 1\n    return hot\n",
      "starter_code": "import csv\nimport io\n\ndef count_hot_csv_rows(csv_text, limit_c):\n    hot = 0\n    for row in csv.DictReader(io.StringIO(csv_text)):\n        if row[\"temp_c\"] > str(limit_c):\n            hot += 1\n    return hot\n",
      "tests": [
        {
          "name": "9.5 is NOT hotter than 50.0",
          "expr": "count_hot_csv_rows('sensor_id,temp_c\\nM1,9.5\\nM2,62.0\\nM3,50.0\\n', 50.0)"
        },
        {
          "name": "Skips ERR without counting or crashing",
          "expr": "count_hot_csv_rows('sensor_id,temp_c\\nM1,ERR\\nM2,75.5\\nM3,12.0\\n', 50.0)"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "9.5 is NOT hotter than 50.0",
            "expr": "count_hot_csv_rows('sensor_id,temp_c\\nM1,9.5\\nM2,62.0\\nM3,50.0\\n', 50.0)"
          },
          {
            "name": "Skips ERR without counting or crashing",
            "expr": "count_hot_csv_rows('sensor_id,temp_c\\nM1,ERR\\nM2,75.5\\nM3,12.0\\n', 50.0)"
          }
        ]
      }
    },
    {
      "id": "cp2-w05-predict-json-types",
      "course_id": "cp2",
      "week": 5,
      "w": 5,
      "topic": "cp2_w05_csv_json",
      "topicId": "cp2_w05_csv_json",
      "difficulty": 1,
      "diff": 1,
      "difficultyLabel": "basic",
      "activity_type": "predict",
      "activity_family": "quiz",
      "title": "Trace JSON-to-Python Type Conversion",
      "skills": [
        "csv_json"
      ],
      "part": "PRACTICE",
      "estimated_minutes": 10,
      "prerequisites": [
        "cp2-w05-code-json-safe"
      ],
      "review_prerequisites": [
        "cp1:variables",
        "cp1:dicts"
      ],
      "hints": [
        "JSON `true` becomes Python `True`, JSON `null` becomes Python `None`, and integer literals become Python `int`.",
        "Check `type(cfg['n']).__name__` — `4` has no decimal point."
      ],
      "kind": "predict",
      "q": "What does this JSON parsing snippet print?",
      "prompt": "What does this JSON parsing snippet print?",
      "code": "import json\ncfg = json.loads('{\"ok\": true, \"val\": null, \"n\": 4}')\nprint(cfg[\"ok\"], cfg[\"val\"], type(cfg[\"n\"]).__name__)\n",
      "starter_code": "",
      "options": [
        "True None int",
        "true null int",
        "True None str",
        "'true' 'null' '4'"
      ],
      "grader": {
        "rpc": "grade_quiz_answer",
        "mode": "quiz",
        "harness": false
      }
    },
    {
      "id": "cp2-w05-code-csv-export",
      "course_id": "cp2",
      "week": 5,
      "w": 5,
      "topic": "cp2_w05_csv_json",
      "topicId": "cp2_w05_csv_json",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "activity_type": "code",
      "activity_family": "code",
      "title": "Export Filtered Telemetry to CSV",
      "skills": [
        "csv_json"
      ],
      "part": "PRACTICE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w05-code-csv-reader"
      ],
      "review_prerequisites": [
        "cp1:files",
        "cp1:dicts"
      ],
      "hints": [
        "Create `buf = io.StringIO()`, then `writer = csv.DictWriter(buf, fieldnames=['sensor_id', 'temp_c'], lineterminator='\\n')`.",
        "Always call `writer.writeheader()` before writing matching rows, even when no rows match."
      ],
      "story": "Your monitoring dashboard needs a filtered CSV export containing only high-temperature sensor records.",
      "mode": "function",
      "fn": "export_filtered_csv",
      "prompt": "Write `export_filtered_csv(records, min_c)` using `csv.DictWriter` and `io.StringIO`.\n\n- Each item in `records` is a dict `{\"sensor_id\": ..., \"temp_c\": ...}`.\n- Keep records where `rec[\"temp_c\"] >= min_c`.\n- Write header `sensor_id,temp_c` with `writeheader()`, followed by each matching row.\n- Return the resulting CSV string (`buf.getvalue()`).",
      "task": "Write `export_filtered_csv(records, min_c)` using `csv.DictWriter` and `io.StringIO`.\n\n- Each item in `records` is a dict `{\"sensor_id\": ..., \"temp_c\": ...}`.\n- Keep records where `rec[\"temp_c\"] >= min_c`.\n- Write header `sensor_id,temp_c` with `writeheader()`, followed by each matching row.\n- Return the resulting CSV string (`buf.getvalue()`).",
      "starter": "import csv\nimport io\n\ndef export_filtered_csv(records, min_c):\n    pass\n",
      "starter_code": "import csv\nimport io\n\ndef export_filtered_csv(records, min_c):\n    pass\n",
      "examples": [
        {
          "call": "export_filtered_csv([{'sensor_id': 'M1', 'temp_c': 60.0}, {'sensor_id': 'M2', 'temp_c': 75.5}], 70.0).strip()",
          "out": "'sensor_id,temp_c\\nM2,75.5'"
        }
      ],
      "tests": [
        {
          "name": "Exports matching rows with header",
          "expr": "export_filtered_csv([{'sensor_id': 'M1', 'temp_c': 60.0}, {'sensor_id': 'M2', 'temp_c': 75.5}], 70.0).replace('\\r\\n', '\\n').strip()"
        },
        {
          "name": "Inclusive min_c boundary",
          "expr": "export_filtered_csv([{'sensor_id': 'M1', 'temp_c': 70.0}], 70.0).replace('\\r\\n', '\\n').strip()"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Exports matching rows with header",
            "expr": "export_filtered_csv([{'sensor_id': 'M1', 'temp_c': 60.0}, {'sensor_id': 'M2', 'temp_c': 75.5}], 70.0).replace('\\r\\n', '\\n').strip()"
          },
          {
            "name": "Inclusive min_c boundary",
            "expr": "export_filtered_csv([{'sensor_id': 'M1', 'temp_c': 70.0}], 70.0).replace('\\r\\n', '\\n').strip()"
          }
        ]
      }
    },
    {
      "id": "cp2-w05-dec-ingest-pipeline",
      "course_id": "cp2",
      "week": 5,
      "w": 5,
      "topic": "cp2_w05_csv_json",
      "topicId": "cp2_w05_csv_json",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "activity_type": "decompose",
      "activity_family": "decompose",
      "title": "Design the CSV Ingest & Validation Pipeline",
      "skills": [
        "csv_json",
        "contracts"
      ],
      "part": "PRACTICE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w05-code-schema-row"
      ],
      "review_prerequisites": [
        "cp1:functions",
        "cp1:files"
      ],
      "hints": [
        "Check headers right after reading rows, then validate each row before partitioning into valid and rejected lists.",
        "Exclude decoys that silently drop bad rows or skip header checks."
      ],
      "story": "Your lab receives daily raw CSV files from 12 strain gauges and exports a verified JSON summary.",
      "kind": "decompose",
      "prompt": "Order the 6 stages of a safe CSV-to-JSON ingest pipeline from first to last (exclude the 2 decoy steps).",
      "pool": [
        "Read raw CSV records with csv.DictReader",
        "Verify that all required header columns are present before parsing rows",
        "Validate each row's sensor_id, float conversion, and physical range",
        "Partition rows into (valid, rejected) lists with rejection reasons",
        "Assert row conservation: len(valid) + len(rejected) == len(raw_rows)",
        "Export the validated summary report with json.dumps",
        "Silently delete unparseable rows with bare except: pass without recording them",
        "Compare numeric CSV strings directly before converting them to float"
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
      "id": "cp2-w05-tests-schema-gate",
      "course_id": "cp2",
      "week": 5,
      "w": 5,
      "topic": "cp2_w05_csv_json",
      "topicId": "cp2_w05_csv_json",
      "difficulty": 3,
      "diff": 3,
      "difficultyLabel": "challenging",
      "activity_type": "write_tests",
      "activity_family": "write_tests",
      "title": "Test the Row Schema Gate",
      "skills": [
        "csv_json",
        "assert_test"
      ],
      "part": "CHALLENGE",
      "estimated_minutes": 20,
      "prerequisites": [
        "cp2-w05-code-schema-row"
      ],
      "review_prerequisites": [
        "cp1:conditionals",
        "cp1:dicts"
      ],
      "hints": [
        "Include one normal row, one row with an empty/whitespace `sensor_id`, one out-of-range temperature (e.g. `150.0`), and an exact upper-boundary row `temp_c='100.0'`.",
        "Check both the returned clean dict and that rejected rows return `None` as the first tuple element."
      ],
      "story": "Write an `assert` test suite that guards `validate_sensor_row(row, lo=0.0, hi=100.0)` against three sneaky schema bugs.",
      "fn": "validate_sensor_row",
      "signature": "validate_sensor_row(row, lo=0.0, hi=100.0)",
      "prompt": "Write at least 4 `assert` statements for `validate_sensor_row(row, lo=0.0, hi=100.0)`.\n\nContract:\n- Rejects empty/whitespace `sensor_id` -> returns `(None, reason)`.\n- Rejects non-numeric `temp_c` -> returns `(None, reason)`.\n- Rejects temperatures outside inclusive `[lo, hi]` -> returns `(None, reason)`.\n- Accepts inclusive boundary values (`0.0` and `100.0`) -> returns `({'sensor_id': sid, 'temp_c': float_val}, None)`.\n\nYour tests must pass the reference implementation and catch all 3 hidden buggy mutants.",
      "task": "Write at least 4 `assert` statements for `validate_sensor_row(row, lo=0.0, hi=100.0)`.\n\nContract:\n- Rejects empty/whitespace `sensor_id` -> returns `(None, reason)`.\n- Rejects non-numeric `temp_c` -> returns `(None, reason)`.\n- Rejects temperatures outside inclusive `[lo, hi]` -> returns `(None, reason)`.\n- Accepts inclusive boundary values (`0.0` and `100.0`) -> returns `({'sensor_id': sid, 'temp_c': float_val}, None)`.\n\nYour tests must pass the reference implementation and catch all 3 hidden buggy mutants.",
      "contract": [
        "Empty or whitespace sensor_id returns (None, reason).",
        "Temperature outside [lo, hi] returns (None, reason).",
        "Boundary values lo (0.0) and hi (100.0) are accepted as valid.",
        "Valid row returns ({'sensor_id': sid, 'temp_c': float_val}, None)."
      ],
      "starter": "# Write at least 4 assert statements testing validate_sensor_row(row, lo=0.0, hi=100.0)\nclean, err = validate_sensor_row({'sensor_id': 'M1', 'temp_c': '25.0'})\nassert err is None and clean['temp_c'] == 25.0\n",
      "starter_code": "# Write at least 4 assert statements testing validate_sensor_row(row, lo=0.0, hi=100.0)\nclean, err = validate_sensor_row({'sensor_id': 'M1', 'temp_c': '25.0'})\nassert err is None and clean['temp_c'] == 25.0\n",
      "minAsserts": 4,
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "write_tests",
        "harness": true,
        "min_asserts": 4,
        "target_count": 4
      }
    },
    {
      "id": "cp2-w05-code-csv-json-merge",
      "course_id": "cp2",
      "week": 5,
      "w": 5,
      "topic": "cp2_w05_csv_json",
      "topicId": "cp2_w05_csv_json",
      "difficulty": 3,
      "diff": 3,
      "difficultyLabel": "challenging",
      "activity_type": "code",
      "activity_family": "code",
      "title": "Calibrate CSV Telemetry Using JSON Manifest",
      "skills": [
        "csv_json",
        "dict_pipeline"
      ],
      "part": "CHALLENGE",
      "estimated_minutes": 20,
      "prerequisites": [
        "cp2-w05-code-json-safe",
        "cp2-w05-code-csv-reader"
      ],
      "review_prerequisites": [
        "cp1:dicts",
        "cp1:files"
      ],
      "hints": [
        "Parse `cal_json` with `json.loads(cal_json)` into a lookup dict `{sensor_id: {'gain': ..., 'offset': ...}}`.",
        "For each CSV row, look up `sensor_id` in the calibration dict; if missing or `raw` is non-numeric, increment `skipped`."
      ],
      "story": "A robotic cell stores raw ADC telemetry in CSV (`sensor_id,raw`) and sensor calibration coefficients in JSON (`{\"S1\": {\"gain\": 0.5, \"offset\": -1.0}}`). Combine both sources cleanly.",
      "mode": "function",
      "fn": "calibrate_csv_with_json",
      "prompt": "Write `calibrate_csv_with_json(csv_text, cal_json)`.\n\n- `cal_json` is a JSON object mapping `sensor_id` -> `{\"gain\": float, \"offset\": float}`.\n- `csv_text` has columns `sensor_id,raw`.\n- For each CSV row: if `sensor_id` is in the calibration dict and `raw` parses as a finite `float`, append `{\"sensor_id\": sid, \"value\": round(raw * gain + offset, 2)}` to `calibrated`; otherwise increment `skipped`.\n- Return `{\"calibrated\": [...], \"skipped\": skipped}`.",
      "task": "Write `calibrate_csv_with_json(csv_text, cal_json)`.\n\n- `cal_json` is a JSON object mapping `sensor_id` -> `{\"gain\": float, \"offset\": float}`.\n- `csv_text` has columns `sensor_id,raw`.\n- For each CSV row: if `sensor_id` is in the calibration dict and `raw` parses as a finite `float`, append `{\"sensor_id\": sid, \"value\": round(raw * gain + offset, 2)}` to `calibrated`; otherwise increment `skipped`.\n- Return `{\"calibrated\": [...], \"skipped\": skipped}`.",
      "starter": "import csv\nimport io\nimport json\n\ndef calibrate_csv_with_json(csv_text, cal_json):\n    pass\n",
      "starter_code": "import csv\nimport io\nimport json\n\ndef calibrate_csv_with_json(csv_text, cal_json):\n    pass\n",
      "examples": [
        {
          "call": "calibrate_csv_with_json('sensor_id,raw\\nS1,10\\nS9,20\\n', '{\"S1\": {\"gain\": 2.0, \"offset\": 1.5}}')",
          "out": "{'calibrated': [{'sensor_id': 'S1', 'value': 21.5}], 'skipped': 1}"
        }
      ],
      "tests": [
        {
          "name": "Calibrates known sensor and skips unknown",
          "expr": "calibrate_csv_with_json('sensor_id,raw\\nS1,10\\nS9,20\\n', '{\"S1\": {\"gain\": 2.0, \"offset\": 1.5}}')"
        },
        {
          "name": "Skips malformed raw reading",
          "expr": "calibrate_csv_with_json('sensor_id,raw\\nS1,ERR\\nS1,4.0\\n', '{\"S1\": {\"gain\": 0.5, \"offset\": 0.0}}')"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Calibrates known sensor and skips unknown",
            "expr": "calibrate_csv_with_json('sensor_id,raw\\nS1,10\\nS9,20\\n', '{\"S1\": {\"gain\": 2.0, \"offset\": 1.5}}')"
          },
          {
            "name": "Skips malformed raw reading",
            "expr": "calibrate_csv_with_json('sensor_id,raw\\nS1,ERR\\nS1,4.0\\n', '{\"S1\": {\"gain\": 0.5, \"offset\": 0.0}}')"
          }
        ]
      }
    },
    {
      "id": "cp2-w05-chk",
      "course_id": "cp2",
      "week": 5,
      "w": 5,
      "topic": "cp2_w05_csv_json",
      "topicId": "cp2_w05_csv_json",
      "part": "CHECKPOINT",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 15,
      "activity_type": "checkpoint",
      "activity_family": "checkpoint",
      "title": "Week 5 Checkpoint · CSV & JSON Ingest",
      "prompt": "Complete Week 5 Checkpoint. All items are graded on the server.",
      "starter_code": "",
      "randomized": true,
      "variant_count": 3,
      "skills": [
        "csv_json",
        "contracts"
      ],
      "prerequisites": [
        "cp2_w04_dicts"
      ],
      "review_prerequisites": [],
      "variants": [
        {
          "variant_index": 0,
          "label": "Variant A",
          "items": [
            {
              "id": "cp2-w05-chk-v0-q1",
              "course_id": "cp2",
              "week": 5,
              "w": 5,
              "topic": "cp2_w05_csv_json",
              "topicId": "cp2_w05_csv_json",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "title": "CSV Column Data Type",
              "skills": [
                "csv_json"
              ],
              "kind": "concept",
              "q": "When `csv.DictReader` reads a column containing `12.5`, what Python type does `row['volts']` have before you convert it?",
              "prompt": "When `csv.DictReader` reads a column containing `12.5`, what Python type does `row['volts']` have before you convert it?",
              "options": [
                "`str` (`'12.5'`)",
                "`float` (`12.5`)",
                "`int` (`12`)",
                "`list` (`['12.5']`)"
              ],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "cp2-w05-chk-v0-q2",
              "course_id": "cp2",
              "week": 5,
              "w": 5,
              "topic": "cp2_w05_csv_json",
              "topicId": "cp2_w05_csv_json",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "predict",
              "activity_family": "quiz",
              "title": "JSON Null & Boolean Trace",
              "skills": [
                "csv_json"
              ],
              "kind": "predict",
              "q": "What does this JSON parser snippet print?",
              "prompt": "What does this JSON parser snippet print?",
              "code": "import json\ndata = json.loads('{\"armed\": false, \"fault\": null}')\nprint(data[\"armed\"] is False, data[\"fault\"] is None)\n",
              "starter_code": "",
              "options": [
                "True True",
                "False False",
                "True False",
                "False True"
              ],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "cp2-w05-chk-v0-c1",
              "course_id": "cp2",
              "week": 5,
              "w": 5,
              "topic": "cp2_w05_csv_json",
              "topicId": "cp2_w05_csv_json",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "code",
              "activity_family": "code",
              "title": "Check Missing CSV Columns",
              "skills": [
                "csv_json",
                "contracts"
              ],
              "mode": "function",
              "fn": "missing_columns",
              "prompt": "Write `missing_columns(fieldnames, required)` returning a list of column names from `required` that are NOT in `fieldnames` (preserving the order of `required`). If `fieldnames` is `None`, treat it as empty.",
              "task": "Write `missing_columns(fieldnames, required)` returning a list of column names from `required` that are NOT in `fieldnames` (preserving the order of `required`). If `fieldnames` is `None`, treat it as empty.",
              "starter": "def missing_columns(fieldnames, required):\n    pass\n",
              "starter_code": "def missing_columns(fieldnames, required):\n    pass\n",
              "tests": [
                {
                  "name": "Detects one missing header",
                  "expr": "missing_columns(['timestamp', 'sensor_id'], ['timestamp', 'sensor_id', 'temp_c'])"
                },
                {
                  "name": "All present returns empty list",
                  "expr": "missing_columns(['temp_c', 'sensor_id'], ['sensor_id', 'temp_c'])"
                }
              ],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Detects one missing header",
                    "expr": "missing_columns(['timestamp', 'sensor_id'], ['timestamp', 'sensor_id', 'temp_c'])"
                  },
                  {
                    "name": "All present returns empty list",
                    "expr": "missing_columns(['temp_c', 'sensor_id'], ['sensor_id', 'temp_c'])"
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
              "id": "cp2-w05-chk-v1-q1",
              "course_id": "cp2",
              "week": 5,
              "w": 5,
              "topic": "cp2_w05_csv_json",
              "topicId": "cp2_w05_csv_json",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "predict",
              "activity_family": "quiz",
              "title": "Row Conservation Check",
              "skills": [
                "csv_json",
                "contracts"
              ],
              "kind": "predict",
              "q": "A CSV file has 12 data rows. Your ingest stage keeps 9 valid rows and logs 3 rejected rows. What does this conservation check print?",
              "prompt": "A CSV file has 12 data rows. Your ingest stage keeps 9 valid rows and logs 3 rejected rows. What does this conservation check print?",
              "code": "raw_count = 12\nvalid = [1] * 9\nrejected = [0] * 3\nprint(len(valid) + len(rejected) == raw_count, len(rejected))\n",
              "starter_code": "",
              "options": [
                "True 3",
                "False 3",
                "True 9",
                "False 12"
              ],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "cp2-w05-chk-v1-q2",
              "course_id": "cp2",
              "week": 5,
              "w": 5,
              "topic": "cp2_w05_csv_json",
              "topicId": "cp2_w05_csv_json",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "bug",
              "activity_family": "bug",
              "title": "Spot the Unguarded JSON Load",
              "skills": [
                "csv_json",
                "contracts"
              ],
              "story": "Click the line in `parse_config_json` that crashes with `JSONDecodeError` on malformed text instead of returning `{}`.",
              "mode": "function",
              "fn": "parse_config_json",
              "prompt": "Click the line in `parse_config_json` that crashes with `JSONDecodeError` on malformed text instead of returning `{}`.",
              "symptom": "JSONDecodeError",
              "buggy": "import json\n\ndef parse_config_json(raw_text):\n    if not raw_text:\n        return {}\n    return json.loads(raw_text)\n",
              "code": "import json\n\ndef parse_config_json(raw_text):\n    if not raw_text:\n        return {}\n    return json.loads(raw_text)\n",
              "starter_code": "import json\n\ndef parse_config_json(raw_text):\n    if not raw_text:\n        return {}\n    return json.loads(raw_text)\n",
              "tests": [
                {
                  "name": "Malformed JSON returns empty dict",
                  "expr": "parse_config_json('{broken')"
                },
                {
                  "name": "Valid JSON returns dict",
                  "expr": "parse_config_json('{\"rate\": 10}')"
                }
              ],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Malformed JSON returns empty dict",
                    "expr": "parse_config_json('{broken')"
                  },
                  {
                    "name": "Valid JSON returns dict",
                    "expr": "parse_config_json('{\"rate\": 10}')"
                  }
                ]
              }
            },
            {
              "id": "cp2-w05-chk-v1-c1",
              "course_id": "cp2",
              "week": 5,
              "w": 5,
              "topic": "cp2_w05_csv_json",
              "topicId": "cp2_w05_csv_json",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "code",
              "activity_family": "code",
              "title": "Parse Sensor Voltage CSV",
              "skills": [
                "csv_json"
              ],
              "mode": "function",
              "fn": "parse_volt_csv",
              "prompt": "Write `parse_volt_csv(csv_text)` reading CSV columns `sensor,volts` with `csv.DictReader(io.StringIO(csv_text))` and returning a dict `{sensor: float(volts)}` skipping any row with non-numeric `volts`.",
              "task": "Write `parse_volt_csv(csv_text)` reading CSV columns `sensor,volts` with `csv.DictReader(io.StringIO(csv_text))` and returning a dict `{sensor: float(volts)}` skipping any row with non-numeric `volts`.",
              "starter": "import csv\nimport io\n\ndef parse_volt_csv(csv_text):\n    pass\n",
              "starter_code": "import csv\nimport io\n\ndef parse_volt_csv(csv_text):\n    pass\n",
              "tests": [
                {
                  "name": "Parses valid rows and skips bad row",
                  "expr": "parse_volt_csv('sensor,volts\\nV1,3.3\\nV2,ERR\\nV3,5.0\\n')"
                }
              ],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Parses valid rows and skips bad row",
                    "expr": "parse_volt_csv('sensor,volts\\nV1,3.3\\nV2,ERR\\nV3,5.0\\n')"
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
              "id": "cp2-w05-chk-v2-q1",
              "course_id": "cp2",
              "week": 5,
              "w": 5,
              "topic": "cp2_w05_csv_json",
              "topicId": "cp2_w05_csv_json",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "title": "json.loads vs json.load",
              "skills": [
                "csv_json"
              ],
              "kind": "concept",
              "q": "What is the difference between `json.loads(x)` and `json.load(x)` in Python?",
              "prompt": "What is the difference between `json.loads(x)` and `json.load(x)` in Python?",
              "options": [
                "`json.loads` parses a JSON string (`str`), while `json.load` reads from an open file-like stream",
                "`json.loads` writes a JSON string, while `json.load` deletes a JSON file",
                "`json.loads` only reads lists, while `json.load` only reads dictionaries",
                "They are identical aliases with no difference"
              ],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "cp2-w05-chk-v2-q2",
              "course_id": "cp2",
              "week": 5,
              "w": 5,
              "topic": "cp2_w05_csv_json",
              "topicId": "cp2_w05_csv_json",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "title": "Role of io.StringIO in CSV Tests",
              "skills": [
                "csv_json",
                "contracts"
              ],
              "kind": "concept",
              "q": "Why do engineers pass `io.StringIO(sample_csv)` to `csv.DictReader` in unit tests?",
              "prompt": "Why do engineers pass `io.StringIO(sample_csv)` to `csv.DictReader` in unit tests?",
              "options": [
                "It wraps an in-memory string as a file-like stream so CSV functions can be tested without touching disk files",
                "It automatically converts every CSV cell from `str` to `float`",
                "It encrypts CSV files before saving them to disk",
                "It is required to parse JSON files"
              ],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "cp2-w05-chk-v2-c1",
              "course_id": "cp2",
              "week": 5,
              "w": 5,
              "topic": "cp2_w05_csv_json",
              "topicId": "cp2_w05_csv_json",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "code",
              "activity_family": "code",
              "title": "Partition Valid & Rejected Rows",
              "skills": [
                "csv_json",
                "contracts"
              ],
              "mode": "function",
              "fn": "split_valid_rows",
              "prompt": "Write `split_valid_rows(rows, lo, hi)` that takes a list of dicts with key `'temp_c'` and returns `(valid, rejected)` without mutating `rows`. A row is valid iff `row.get('temp_c')` parses to a finite float in `[lo, hi]` (reject `None` and `bool`).",
              "task": "Write `split_valid_rows(rows, lo, hi)` that takes a list of dicts with key `'temp_c'` and returns `(valid, rejected)` without mutating `rows`. A row is valid iff `row.get('temp_c')` parses to a finite float in `[lo, hi]` (reject `None` and `bool`).",
              "starter": "def split_valid_rows(rows, lo, hi):\n    pass\n",
              "starter_code": "def split_valid_rows(rows, lo, hi):\n    pass\n",
              "tests": [
                {
                  "name": "Splits valid and out-of-range rows",
                  "expr": "split_valid_rows([{'id': 'A', 'temp_c': 25.0}, {'id': 'B', 'temp_c': 150.0}, {'id': 'C', 'temp_c': 'ERR'}], 0.0, 100.0)"
                }
              ],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Splits valid and out-of-range rows",
                    "expr": "split_valid_rows([{'id': 'A', 'temp_c': 25.0}, {'id': 'B', 'temp_c': 150.0}, {'id': 'C', 'temp_c': 'ERR'}], 0.0, 100.0)"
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
      "id": "cp2-w06-concept-nan-sentinel",
      "course_id": "cp2",
      "week": 6,
      "w": 6,
      "topic": "cp2_w06_clean",
      "topicId": "cp2_w06_clean",
      "difficulty": 1,
      "diff": 1,
      "difficultyLabel": "basic",
      "activity_type": "concept",
      "activity_family": "quiz",
      "title": "Detecting NaN & Hardware Sentinels",
      "skills": [
        "data_clean"
      ],
      "part": "CORE",
      "estimated_minutes": 10,
      "prerequisites": [
        "cp2_w05_csv_json"
      ],
      "review_prerequisites": [
        "cp1:variables",
        "cp1:conditionals"
      ],
      "hints": [
        "In IEEE-754 floating point, `float('nan') == float('nan')` evaluates to `False`!",
        "A temperature of `0.0` C is a real measurement (freezing point), NOT missing data."
      ],
      "kind": "concept",
      "q": "A thermocouple driver emits `-999.0` on disconnect and `float('nan')` on timeout, while `0.0` C is a valid ice-bath reading. Which check detects missing readings without discarding valid `0.0`?",
      "prompt": "A thermocouple driver emits `-999.0` on disconnect and `float('nan')` on timeout, while `0.0` C is a valid ice-bath reading. Which check detects missing readings without discarding valid `0.0`?",
      "code": "import math\nsamples = [0.0, None, -999.0, float('nan'), 23.5]\n",
      "starter_code": "",
      "options": [
        "Check `x is None or (isinstance(x, float) and math.isnan(x)) or x == -999.0`",
        "Check `if not x:` because `None`, `0.0`, and `NaN` are all falsy",
        "Check `x == float('nan') or x == -999.0`",
        "Replace every value `<= 0` with `None`"
      ],
      "grader": {
        "rpc": "grade_quiz_answer",
        "mode": "quiz",
        "harness": false
      }
    },
    {
      "id": "cp2-w06-code-missing-filter",
      "course_id": "cp2",
      "week": 6,
      "w": 6,
      "topic": "cp2_w06_clean",
      "topicId": "cp2_w06_clean",
      "difficulty": 1,
      "diff": 1,
      "difficultyLabel": "basic",
      "activity_type": "code",
      "activity_family": "code",
      "title": "Clean Missing Tokens & Hardware Sentinels",
      "skills": [
        "data_clean"
      ],
      "part": "CORE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2_w05_csv_json"
      ],
      "review_prerequisites": [
        "cp1:lists",
        "cp1:strings"
      ],
      "hints": [
        "For each element: reject `None`, `bool`, blank strings, `'N/A'`/`'NaN'`, unparseable strings, non-finite floats (`math.isnan`/`math.isinf`), and values in `sentinels`.",
        "Valid `0.0` or `'0'` must convert to `0.0`, NOT `None`!"
      ],
      "story": "Raw sensor streams mix `None`, `'N/A'`, `''`, `float('nan')`, and hardware disconnect codes like `-999.0` and `9999.0`.",
      "mode": "function",
      "fn": "parse_clean_values",
      "prompt": "Write `parse_clean_values(raw_items, sentinels=(-999.0, 9999.0))`.\n\n- Return a new list of the same length as `raw_items` without mutating `raw_items`.\n- Replace missing tokens (`None`, `''`, `'N/A'`, non-numeric strings, `bool`, `NaN`/`inf`, or any numeric value in `sentinels`) with `None`.\n- Convert every valid reading (including `0` and `'0.0'`) to `float`.",
      "task": "Write `parse_clean_values(raw_items, sentinels=(-999.0, 9999.0))`.\n\n- Return a new list of the same length as `raw_items` without mutating `raw_items`.\n- Replace missing tokens (`None`, `''`, `'N/A'`, non-numeric strings, `bool`, `NaN`/`inf`, or any numeric value in `sentinels`) with `None`.\n- Convert every valid reading (including `0` and `'0.0'`) to `float`.",
      "starter": "import math\n\ndef parse_clean_values(raw_items, sentinels=(-999.0, 9999.0)):\n    pass\n",
      "starter_code": "import math\n\ndef parse_clean_values(raw_items, sentinels=(-999.0, 9999.0)):\n    pass\n",
      "examples": [
        {
          "call": "parse_clean_values(['0.0', None, 'N/A', -999.0, '24.5'])",
          "out": "[0.0, None, None, None, 24.5]"
        }
      ],
      "tests": [
        {
          "name": "Keeps 0.0 and replaces missing/sentinel tokens",
          "expr": "parse_clean_values(['0.0', None, 'N/A', -999.0, '24.5'])"
        },
        {
          "name": "Replaces NaN and 9999.0 sentinel",
          "expr": "parse_clean_values([float('nan'), 9999.0, '', 12])"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Keeps 0.0 and replaces missing/sentinel tokens",
            "expr": "parse_clean_values(['0.0', None, 'N/A', -999.0, '24.5'])"
          },
          {
            "name": "Replaces NaN and 9999.0 sentinel",
            "expr": "parse_clean_values([float('nan'), 9999.0, '', 12])"
          }
        ]
      }
    },
    {
      "id": "cp2-w06-code-forward-fill",
      "course_id": "cp2",
      "week": 6,
      "w": 6,
      "topic": "cp2_w06_clean",
      "topicId": "cp2_w06_clean",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "activity_type": "code",
      "activity_family": "code",
      "title": "Pure Non-Mutating Forward Fill",
      "skills": [
        "data_clean",
        "decomposition"
      ],
      "part": "CORE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w06-code-missing-filter"
      ],
      "review_prerequisites": [
        "cp1:dicts",
        "cp1:lists"
      ],
      "hints": [
        "Copy every dict with `new_row = dict(row)` so the caller's list of dicts is never modified.",
        "Keep `last_valid = None`; only replace `None` when `last_valid is not None` so leading `None` entries remain `None`."
      ],
      "story": "When a slow temperature sensor misses a single 1 Hz sample, the cleaning stage holds the last valid reading — without modifying the raw input rows.",
      "mode": "function",
      "fn": "forward_fill_rows",
      "prompt": "Write `forward_fill_rows(rows, field)`.\n\n- Return `(new_rows, filled_count)` without mutating `rows` or any dict inside `rows`.\n- Copy each row with `dict(row)`.\n- If `new_row[field]` is `None` and a prior valid (non-`None`) value exists, fill it with the last valid value and increment `filled_count`.\n- Leading `None` entries (before any valid value) stay `None` and do not increment `filled_count`.",
      "task": "Write `forward_fill_rows(rows, field)`.\n\n- Return `(new_rows, filled_count)` without mutating `rows` or any dict inside `rows`.\n- Copy each row with `dict(row)`.\n- If `new_row[field]` is `None` and a prior valid (non-`None`) value exists, fill it with the last valid value and increment `filled_count`.\n- Leading `None` entries (before any valid value) stay `None` and do not increment `filled_count`.",
      "starter": "def forward_fill_rows(rows, field):\n    pass\n",
      "starter_code": "def forward_fill_rows(rows, field):\n    pass\n",
      "examples": [
        {
          "call": "forward_fill_rows([{'t': 0, 'v': None}, {'t': 1, 'v': 22.0}, {'t': 2, 'v': None}], 'v')",
          "out": "([{'t': 0, 'v': None}, {'t': 1, 'v': 22.0}, {'t': 2, 'v': 22.0}], 1)"
        }
      ],
      "tests": [
        {
          "name": "Preserves leading None and fills gap",
          "expr": "forward_fill_rows([{'t': 0, 'v': None}, {'t': 1, 'v': 22.0}, {'t': 2, 'v': None}], 'v')"
        },
        {
          "name": "Fills consecutive gaps and updates last value",
          "expr": "forward_fill_rows([{'v': 10.0}, {'v': None}, {'v': None}, {'v': 15.0}, {'v': None}], 'v')"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Preserves leading None and fills gap",
            "expr": "forward_fill_rows([{'t': 0, 'v': None}, {'t': 1, 'v': 22.0}, {'t': 2, 'v': None}], 'v')"
          },
          {
            "name": "Fills consecutive gaps and updates last value",
            "expr": "forward_fill_rows([{'v': 10.0}, {'v': None}, {'v': None}, {'v': 15.0}, {'v': None}], 'v')"
          }
        ]
      }
    },
    {
      "id": "cp2-w06-code-bounds-clip",
      "course_id": "cp2",
      "week": 6,
      "w": 6,
      "topic": "cp2_w06_clean",
      "topicId": "cp2_w06_clean",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "activity_type": "code",
      "activity_family": "code",
      "title": "Clip Physical-Bounds Outliers",
      "skills": [
        "data_clean"
      ],
      "part": "CORE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w06-code-missing-filter"
      ],
      "review_prerequisites": [
        "cp1:lists",
        "cp1:conditionals"
      ],
      "hints": [
        "Leave `None` entries as `None` (do not compare `None < lo`).",
        "Only increment `clipped` when a value is strictly `< lo` or strictly `> hi`."
      ],
      "story": "A datasheet specifies that your pressure transducer operates between `lo` and `hi` bar. Clamp out-of-range spikes into `[lo, hi]` and count how many points were clipped.",
      "mode": "function",
      "fn": "clip_physical_outliers",
      "prompt": "Write `clip_physical_outliers(values, lo, hi)`.\n\n- Do not mutate `values`.\n- For each value `v` in `values`: keep `None` as `None`; if `v < lo` replace with `lo` and count as clipped; if `v > hi` replace with `hi` and count as clipped; otherwise keep `v`.\n- Return `{\"clean\": new_list, \"clipped\": count}`.",
      "task": "Write `clip_physical_outliers(values, lo, hi)`.\n\n- Do not mutate `values`.\n- For each value `v` in `values`: keep `None` as `None`; if `v < lo` replace with `lo` and count as clipped; if `v > hi` replace with `hi` and count as clipped; otherwise keep `v`.\n- Return `{\"clean\": new_list, \"clipped\": count}`.",
      "starter": "def clip_physical_outliers(values, lo, hi):\n    pass\n",
      "starter_code": "def clip_physical_outliers(values, lo, hi):\n    pass\n",
      "examples": [
        {
          "call": "clip_physical_outliers([-2.0, 5.0, None, 12.0], 0.0, 10.0)",
          "out": "{'clean': [0.0, 5.0, None, 10.0], 'clipped': 2}"
        }
      ],
      "tests": [
        {
          "name": "Clips low and high spikes while keeping None",
          "expr": "clip_physical_outliers([-2.0, 5.0, None, 12.0], 0.0, 10.0)"
        },
        {
          "name": "Boundary values are not counted as clipped",
          "expr": "clip_physical_outliers([0.0, 10.0], 0.0, 10.0)"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Clips low and high spikes while keeping None",
            "expr": "clip_physical_outliers([-2.0, 5.0, None, 12.0], 0.0, 10.0)"
          },
          {
            "name": "Boundary values are not counted as clipped",
            "expr": "clip_physical_outliers([0.0, 10.0], 0.0, 10.0)"
          }
        ]
      }
    },
    {
      "id": "cp2-w06-bug-inplace-clean",
      "course_id": "cp2",
      "week": 6,
      "w": 6,
      "topic": "cp2_w06_clean",
      "topicId": "cp2_w06_clean",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "activity_type": "bug",
      "activity_family": "bug",
      "title": "Fix Constant-Sensor Crash & In-Place Mutation",
      "skills": [
        "data_clean"
      ],
      "part": "CORE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w06-code-bounds-clip"
      ],
      "review_prerequisites": [
        "cp1:lists",
        "cp1:functions"
      ],
      "hints": [
        "When all readings are equal (`hi == lo`), `hi - lo` is `0.0`, causing `ZeroDivisionError` — return `[0.0] * len(values)` instead.",
        "Also handle an empty list `[]` -> `[]`, and return a brand-new list instead of overwriting `values[i]` in place."
      ],
      "story": "A stuck temperature sensor reports `[42.0, 42.0, 42.0]`, crashing `min_max_scale` with `ZeroDivisionError` — and on normal inputs, the function overwrites the caller's raw list!",
      "mode": "function",
      "fn": "min_max_scale",
      "prompt": "Fix `min_max_scale(values)` so it:\n- Returns `[]` for an empty list.\n- Returns `[0.0] * len(values)` when `hi == lo` (zero-range guard).\n- Returns a NEW list of `round((v - lo) / (hi - lo), 3)` values without mutating `values`.",
      "symptom": "ZeroDivisionError",
      "buggy": "def min_max_scale(values):\n    lo = min(values)\n    hi = max(values)\n    for i in range(len(values)):\n        values[i] = round((values[i] - lo) / (hi - lo), 3)\n    return values\n",
      "code": "def min_max_scale(values):\n    lo = min(values)\n    hi = max(values)\n    for i in range(len(values)):\n        values[i] = round((values[i] - lo) / (hi - lo), 3)\n    return values\n",
      "starter_code": "def min_max_scale(values):\n    lo = min(values)\n    hi = max(values)\n    for i in range(len(values)):\n        values[i] = round((values[i] - lo) / (hi - lo), 3)\n    return values\n",
      "tests": [
        {
          "name": "Scales normal range cleanly",
          "expr": "min_max_scale([20.0, 30.0, 40.0])"
        },
        {
          "name": "Constant stuck sensor returns zeros",
          "expr": "min_max_scale([42.0, 42.0, 42.0])"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Scales normal range cleanly",
            "expr": "min_max_scale([20.0, 30.0, 40.0])"
          },
          {
            "name": "Constant stuck sensor returns zeros",
            "expr": "min_max_scale([42.0, 42.0, 42.0])"
          }
        ]
      }
    },
    {
      "id": "cp2-w06-predict-ffill-edge",
      "course_id": "cp2",
      "week": 6,
      "w": 6,
      "topic": "cp2_w06_clean",
      "topicId": "cp2_w06_clean",
      "difficulty": 1,
      "diff": 1,
      "difficultyLabel": "basic",
      "activity_type": "predict",
      "activity_family": "quiz",
      "title": "Trace Forward-Fill Edge Behavior",
      "skills": [
        "data_clean"
      ],
      "part": "PRACTICE",
      "estimated_minutes": 10,
      "prerequisites": [
        "cp2-w06-code-forward-fill"
      ],
      "review_prerequisites": [
        "cp1:lists",
        "cp1:loops"
      ],
      "hints": [
        "At index 0, `last` is still `None`, so index 0 stays `None`.",
        "Once `22.0` is seen at index 1, both indices 2 and 3 copy `22.0`."
      ],
      "kind": "predict",
      "q": "What does this forward-fill trace print?",
      "prompt": "What does this forward-fill trace print?",
      "code": "raw = [None, 22.0, None, None, 25.0]\nout = []\nlast = None\nfor v in raw:\n    if v is not None:\n        last = v\n    out.append(last)\nprint(out)\n",
      "starter_code": "",
      "options": [
        "[None, 22.0, 22.0, 22.0, 25.0]",
        "[22.0, 22.0, 22.0, 22.0, 25.0]",
        "[0.0, 22.0, 22.0, 22.0, 25.0]",
        "[None, 22.0, None, 22.0, 25.0]"
      ],
      "grader": {
        "rpc": "grade_quiz_answer",
        "mode": "quiz",
        "harness": false
      }
    },
    {
      "id": "cp2-w06-code-unit-celsius",
      "course_id": "cp2",
      "week": 6,
      "w": 6,
      "topic": "cp2_w06_clean",
      "topicId": "cp2_w06_clean",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "activity_type": "code",
      "activity_family": "code",
      "title": "Normalize Mixed Temperature Units to Celsius",
      "skills": [
        "data_clean"
      ],
      "part": "PRACTICE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w06-code-missing-filter"
      ],
      "review_prerequisites": [
        "cp1:conditionals",
        "cp1:functions"
      ],
      "hints": [
        "Formulas: F -> C is `(val - 32.0) * 5.0 / 9.0`; K -> C is `val - 273.15`; C -> C is `val`.",
        "Keep `val is None` as `None`, round valid results to 2 decimals, and raise `ValueError` for unknown units."
      ],
      "story": "Sensors from three vendors report temperatures in Celsius (`'C'`), Fahrenheit (`'F'`), and Kelvin (`'K'`). Normalize them all to Celsius before merging.",
      "mode": "function",
      "fn": "normalize_temps_to_c",
      "prompt": "Write `normalize_temps_to_c(records)` where each item is `{\"val\": float_or_None, \"unit\": \"C\"|\"F\"|\"K\"}`.\n\n- Return a new list of Celsius floats rounded to 2 decimals (preserving `None` entries as `None`), without mutating `records`.\n- Accept unit strings case-insensitively (`'c'`, `'F'`, `'k'`); raise `ValueError` for any unknown unit.",
      "task": "Write `normalize_temps_to_c(records)` where each item is `{\"val\": float_or_None, \"unit\": \"C\"|\"F\"|\"K\"}`.\n\n- Return a new list of Celsius floats rounded to 2 decimals (preserving `None` entries as `None`), without mutating `records`.\n- Accept unit strings case-insensitively (`'c'`, `'F'`, `'k'`); raise `ValueError` for any unknown unit.",
      "starter": "def normalize_temps_to_c(records):\n    pass\n",
      "starter_code": "def normalize_temps_to_c(records):\n    pass\n",
      "examples": [
        {
          "call": "normalize_temps_to_c([{'val': 25.0, 'unit': 'C'}, {'val': 212.0, 'unit': 'F'}, {'val': 273.15, 'unit': 'K'}, {'val': None, 'unit': 'C'}])",
          "out": "[25.0, 100.0, 0.0, None]"
        }
      ],
      "tests": [
        {
          "name": "Converts C, F, K and keeps None",
          "expr": "normalize_temps_to_c([{'val': 25.0, 'unit': 'C'}, {'val': 212.0, 'unit': 'F'}, {'val': 273.15, 'unit': 'K'}, {'val': None, 'unit': 'C'}])"
        },
        {
          "name": "Handles lowercase units and rounding",
          "expr": "normalize_temps_to_c([{'val': 68.0, 'unit': 'f'}, {'val': 300.0, 'unit': 'k'}])"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Converts C, F, K and keeps None",
            "expr": "normalize_temps_to_c([{'val': 25.0, 'unit': 'C'}, {'val': 212.0, 'unit': 'F'}, {'val': 273.15, 'unit': 'K'}, {'val': None, 'unit': 'C'}])"
          },
          {
            "name": "Handles lowercase units and rounding",
            "expr": "normalize_temps_to_c([{'val': 68.0, 'unit': 'f'}, {'val': 300.0, 'unit': 'k'}])"
          }
        ]
      }
    },
    {
      "id": "cp2-w06-tests-minmax-guard",
      "course_id": "cp2",
      "week": 6,
      "w": 6,
      "topic": "cp2_w06_clean",
      "topicId": "cp2_w06_clean",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "activity_type": "write_tests",
      "activity_family": "write_tests",
      "title": "Test Min-Max Scaling Edge Guards",
      "skills": [
        "data_clean",
        "assert_test"
      ],
      "part": "PRACTICE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w06-bug-inplace-clean"
      ],
      "review_prerequisites": [
        "cp1:lists",
        "cp1:functions"
      ],
      "hints": [
        "Test a normal list like `[10.0, 20.0, 30.0]` AND verify the input list still equals `[10.0, 20.0, 30.0]` afterward!",
        "Test `[]` (empty) and `[5.0, 5.0]` (constant stuck sensor)."
      ],
      "story": "Lock down `min_max_scale(values)` with `assert` tests that catch empty-list crashes, zero-range crashes, and input-mutation bugs.",
      "fn": "min_max_scale",
      "signature": "min_max_scale(values)",
      "prompt": "Write at least 4 `assert` statements for `min_max_scale(values)`.\n\nContract:\n- Scales values into `[0.0, 1.0]` rounded to 3 decimals.\n- Returns `[]` on empty input `[]`.\n- Returns `[0.0, ...]` when all readings are identical (`hi == lo`).\n- Never mutates the caller's `values` list.\n\nYour tests must pass the reference implementation and catch all 3 hidden buggy versions.",
      "task": "Write at least 4 `assert` statements for `min_max_scale(values)`.\n\nContract:\n- Scales values into `[0.0, 1.0]` rounded to 3 decimals.\n- Returns `[]` on empty input `[]`.\n- Returns `[0.0, ...]` when all readings are identical (`hi == lo`).\n- Never mutates the caller's `values` list.\n\nYour tests must pass the reference implementation and catch all 3 hidden buggy versions.",
      "contract": [
        "min_max_scale([]) returns [].",
        "Constant list [5.0, 5.0] returns [0.0, 0.0] without ZeroDivisionError.",
        "Normal list [10.0, 20.0, 30.0] returns [0.0, 0.5, 1.0].",
        "Caller's input list is not mutated in place."
      ],
      "starter": "# Write at least 4 assert statements testing min_max_scale(values)\nraw = [10.0, 20.0, 30.0]\nassert min_max_scale(raw) == [0.0, 0.5, 1.0]\n",
      "starter_code": "# Write at least 4 assert statements testing min_max_scale(values)\nraw = [10.0, 20.0, 30.0]\nassert min_max_scale(raw) == [0.0, 0.5, 1.0]\n",
      "minAsserts": 4,
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "write_tests",
        "harness": true,
        "min_asserts": 4,
        "target_count": 4
      }
    },
    {
      "id": "cp2-w06-code-iqr-fences",
      "course_id": "cp2",
      "week": 6,
      "w": 6,
      "topic": "cp2_w06_clean",
      "topicId": "cp2_w06_clean",
      "difficulty": 3,
      "diff": 3,
      "difficultyLabel": "challenging",
      "activity_type": "code",
      "activity_family": "code",
      "title": "Optional Extension: IQR Fence Outlier Clipping",
      "skills": [
        "data_clean"
      ],
      "part": "CHALLENGE",
      "estimated_minutes": 20,
      "prerequisites": [
        "cp2-w06-code-bounds-clip"
      ],
      "review_prerequisites": [
        "cp1:lists",
        "cp1:functions"
      ],
      "hints": [
        "Sort a copy `s = sorted(values)` and compute `q1 = percentile(s, 25)` and `q3 = percentile(s, 75)` using linear interpolation.",
        "Set `iqr = q3 - q1`, `lo = q1 - factor * iqr`, `hi = q3 + factor * iqr`, then clamp each original value into `[lo, hi]`."
      ],
      "story": "Optional statistical extension: when datasheet bounds aren't available, engineers sometimes clip extreme spikes using Interquartile Range (IQR) fences.",
      "mode": "function",
      "fn": "clip_iqr_outliers",
      "prompt": "*(Optional Statistical Extension)* Write `clip_iqr_outliers(values, factor=1.5)`.\n\n- Return `[]` if `values` is empty; do not mutate `values`.\n- On `s = sorted(values)`, define linear percentile `pct(p)` with `idx = (p / 100.0) * (len(s) - 1)`, `lo_i = math.floor(idx)`, `hi_i = math.ceil(idx)`, and `s[lo_i] + (idx - lo_i) * (s[hi_i] - s[lo_i])`.\n- Compute `q1 = pct(25)`, `q3 = pct(75)`, `iqr = q3 - q1`, `fence_lo = q1 - factor * iqr`, `fence_hi = q3 + factor * iqr`.\n- Return a new list of each `v` in `values` clamped into `[fence_lo, fence_hi]` and rounded to 3 decimals.",
      "task": "*(Optional Statistical Extension)* Write `clip_iqr_outliers(values, factor=1.5)`.\n\n- Return `[]` if `values` is empty; do not mutate `values`.\n- On `s = sorted(values)`, define linear percentile `pct(p)` with `idx = (p / 100.0) * (len(s) - 1)`, `lo_i = math.floor(idx)`, `hi_i = math.ceil(idx)`, and `s[lo_i] + (idx - lo_i) * (s[hi_i] - s[lo_i])`.\n- Compute `q1 = pct(25)`, `q3 = pct(75)`, `iqr = q3 - q1`, `fence_lo = q1 - factor * iqr`, `fence_hi = q3 + factor * iqr`.\n- Return a new list of each `v` in `values` clamped into `[fence_lo, fence_hi]` and rounded to 3 decimals.",
      "starter": "import math\n\ndef clip_iqr_outliers(values, factor=1.5):\n    pass\n",
      "starter_code": "import math\n\ndef clip_iqr_outliers(values, factor=1.5):\n    pass\n",
      "examples": [
        {
          "call": "clip_iqr_outliers([10.0, 11.0, 12.0, 13.0, 100.0])",
          "out": "[10.0, 11.0, 12.0, 13.0, 16.0]"
        }
      ],
      "tests": [
        {
          "name": "Clips single large spike",
          "expr": "clip_iqr_outliers([10.0, 11.0, 12.0, 13.0, 100.0])"
        },
        {
          "name": "Empty list returns empty list",
          "expr": "clip_iqr_outliers([])"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Clips single large spike",
            "expr": "clip_iqr_outliers([10.0, 11.0, 12.0, 13.0, 100.0])"
          },
          {
            "name": "Empty list returns empty list",
            "expr": "clip_iqr_outliers([])"
          }
        ]
      }
    },
    {
      "id": "cp2-w06-code-zscore-safe",
      "course_id": "cp2",
      "week": 6,
      "w": 6,
      "topic": "cp2_w06_clean",
      "topicId": "cp2_w06_clean",
      "difficulty": 3,
      "diff": 3,
      "difficultyLabel": "challenging",
      "activity_type": "code",
      "activity_family": "code",
      "title": "Optional Extension: Zero-Std Safe Z-Score Standardization",
      "skills": [
        "data_clean"
      ],
      "part": "CHALLENGE",
      "estimated_minutes": 20,
      "prerequisites": [
        "cp2-w06-bug-inplace-clean"
      ],
      "review_prerequisites": [
        "cp1:lists",
        "cp1:loops"
      ],
      "hints": [
        "Compute `mean = sum(values) / len(values)` and population std `std = math.sqrt(sum((v - mean) ** 2 for v in values) / len(values))`.",
        "Guard both `len(values) == 0 -> []` and `std == 0 -> [0.0] * len(values)`."
      ],
      "story": "Optional statistical extension: standardize a sensor series to zero mean and unit standard deviation without crashing on empty or constant signals.",
      "mode": "function",
      "fn": "zscore_standardize",
      "prompt": "*(Optional Statistical Extension)* Write `zscore_standardize(values)`.\n\n- Return `[]` if `values` is empty; do not mutate `values`.\n- Compute population `mean = sum(values) / n` and `std = math.sqrt(sum((v - mean) ** 2 for v in values) / n)`.\n- If `std == 0`, return `[0.0] * n`.\n- Otherwise return `[round((v - mean) / std, 3) for v in values]`.",
      "task": "*(Optional Statistical Extension)* Write `zscore_standardize(values)`.\n\n- Return `[]` if `values` is empty; do not mutate `values`.\n- Compute population `mean = sum(values) / n` and `std = math.sqrt(sum((v - mean) ** 2 for v in values) / n)`.\n- If `std == 0`, return `[0.0] * n`.\n- Otherwise return `[round((v - mean) / std, 3) for v in values]`.",
      "starter": "import math\n\ndef zscore_standardize(values):\n    pass\n",
      "starter_code": "import math\n\ndef zscore_standardize(values):\n    pass\n",
      "examples": [
        {
          "call": "zscore_standardize([10.0, 20.0, 30.0])",
          "out": "[-1.225, 0.0, 1.225]"
        }
      ],
      "tests": [
        {
          "name": "Standardizes symmetric series",
          "expr": "zscore_standardize([10.0, 20.0, 30.0])"
        },
        {
          "name": "Zero-std constant series returns zeros",
          "expr": "zscore_standardize([5.0, 5.0, 5.0])"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Standardizes symmetric series",
            "expr": "zscore_standardize([10.0, 20.0, 30.0])"
          },
          {
            "name": "Zero-std constant series returns zeros",
            "expr": "zscore_standardize([5.0, 5.0, 5.0])"
          }
        ]
      }
    },
    {
      "id": "cp2-w06-chk",
      "course_id": "cp2",
      "week": 6,
      "w": 6,
      "topic": "cp2_w06_clean",
      "topicId": "cp2_w06_clean",
      "part": "CHECKPOINT",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 15,
      "activity_type": "checkpoint",
      "activity_family": "checkpoint",
      "title": "Week 6 Checkpoint · Data Cleaning & Normalization",
      "prompt": "Complete Week 6 Checkpoint. All items are graded on the server.",
      "starter_code": "",
      "randomized": true,
      "variant_count": 3,
      "skills": [
        "data_clean",
        "decomposition"
      ],
      "prerequisites": [
        "cp2_w05_csv_json"
      ],
      "review_prerequisites": [],
      "variants": [
        {
          "variant_index": 0,
          "label": "Variant A",
          "items": [
            {
              "id": "cp2-w06-chk-v0-q1",
              "course_id": "cp2",
              "week": 6,
              "w": 6,
              "topic": "cp2_w06_clean",
              "topicId": "cp2_w06_clean",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "title": "Correct NaN Detection",
              "skills": [
                "data_clean"
              ],
              "kind": "concept",
              "q": "Why does `x == float('nan')` fail to detect a `NaN` sensor reading in Python?",
              "prompt": "Why does `x == float('nan')` fail to detect a `NaN` sensor reading in Python?",
              "options": [
                "`NaN` is never equal to anything, including itself — you must use `math.isnan(x)`",
                "`float('nan')` raises a `ValueError` in every `if` statement",
                "Python treats `NaN` as equal to `0.0`",
                "`NaN` only exists in NumPy, not in Python floats"
              ],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "cp2-w06-chk-v0-q2",
              "course_id": "cp2",
              "week": 6,
              "w": 6,
              "topic": "cp2_w06_clean",
              "topicId": "cp2_w06_clean",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "predict",
              "activity_family": "quiz",
              "title": "Forward-Fill Leading Missing Value",
              "skills": [
                "data_clean"
              ],
              "kind": "predict",
              "q": "What does forward-filling `[None, None, 18.0, None]` produce?",
              "prompt": "What does forward-filling `[None, None, 18.0, None]` produce?",
              "code": "vals = [None, None, 18.0, None]\nout, last = [], None\nfor v in vals:\n    if v is not None:\n        last = v\n    out.append(last)\nprint(out)\n",
              "starter_code": "",
              "options": [
                "[None, None, 18.0, 18.0]",
                "[18.0, 18.0, 18.0, 18.0]",
                "[0.0, 0.0, 18.0, 18.0]",
                "[None, None, 18.0, None]"
              ],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "cp2-w06-chk-v0-c1",
              "course_id": "cp2",
              "week": 6,
              "w": 6,
              "topic": "cp2_w06_clean",
              "topicId": "cp2_w06_clean",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "code",
              "activity_family": "code",
              "title": "Replace Hardware Sentinels",
              "skills": [
                "data_clean"
              ],
              "mode": "function",
              "fn": "replace_sentinels",
              "prompt": "Write `replace_sentinels(values, sentinels=(-999.0,))` returning a NEW list where any value in `sentinels` is replaced with `None` and all other values (including `0.0`) are kept unchanged.",
              "task": "Write `replace_sentinels(values, sentinels=(-999.0,))` returning a NEW list where any value in `sentinels` is replaced with `None` and all other values (including `0.0`) are kept unchanged.",
              "starter": "def replace_sentinels(values, sentinels=(-999.0,)):\n    pass\n",
              "starter_code": "def replace_sentinels(values, sentinels=(-999.0,)):\n    pass\n",
              "tests": [
                {
                  "name": "Replaces -999.0 and keeps 0.0",
                  "expr": "replace_sentinels([0.0, -999.0, 21.5])"
                }
              ],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Replaces -999.0 and keeps 0.0",
                    "expr": "replace_sentinels([0.0, -999.0, 21.5])"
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
              "id": "cp2-w06-chk-v1-q1",
              "course_id": "cp2",
              "week": 6,
              "w": 6,
              "topic": "cp2_w06_clean",
              "topicId": "cp2_w06_clean",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "title": "Why Copy Row Dicts During Cleaning",
              "skills": [
                "data_clean",
                "decomposition"
              ],
              "kind": "concept",
              "q": "When cleaning a list of sensor row dicts, why do we write `clean_row = dict(row)` before editing `clean_row['temp_c']`?",
              "prompt": "When cleaning a list of sensor row dicts, why do we write `clean_row = dict(row)` before editing `clean_row['temp_c']`?",
              "options": [
                "So the raw input rows remain untouched for auditing, plotting raw-vs-clean, and repeatable tests",
                "Because Python forbids modifying dictionaries inside a `for` loop",
                "Because `dict(row)` automatically converts all string values to floats",
                "Because `dict(row)` removes all `None` keys automatically"
              ],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "cp2-w06-chk-v1-q2",
              "course_id": "cp2",
              "week": 6,
              "w": 6,
              "topic": "cp2_w06_clean",
              "topicId": "cp2_w06_clean",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "bug",
              "activity_family": "bug",
              "title": "Spot the Zero-Range Division Bug",
              "skills": [
                "data_clean"
              ],
              "story": "Click the line in `min_max_scale` that crashes with `ZeroDivisionError` when all readings are equal (e.g. `[25.0, 25.0]`).",
              "mode": "function",
              "fn": "min_max_scale",
              "prompt": "Click the line in `min_max_scale` that crashes with `ZeroDivisionError` when all readings are equal (e.g. `[25.0, 25.0]`).",
              "symptom": "ZeroDivisionError",
              "buggy": "def min_max_scale(values):\n    if not values:\n        return []\n    lo, hi = min(values), max(values)\n    return [round((v - lo) / (hi - lo), 3) for v in values]\n",
              "code": "def min_max_scale(values):\n    if not values:\n        return []\n    lo, hi = min(values), max(values)\n    return [round((v - lo) / (hi - lo), 3) for v in values]\n",
              "starter_code": "def min_max_scale(values):\n    if not values:\n        return []\n    lo, hi = min(values), max(values)\n    return [round((v - lo) / (hi - lo), 3) for v in values]\n",
              "tests": [
                {
                  "name": "Constant list returns zeros",
                  "expr": "min_max_scale([25.0, 25.0])"
                },
                {
                  "name": "Normal list scales cleanly",
                  "expr": "min_max_scale([0.0, 50.0, 100.0])"
                }
              ],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Constant list returns zeros",
                    "expr": "min_max_scale([25.0, 25.0])"
                  },
                  {
                    "name": "Normal list scales cleanly",
                    "expr": "min_max_scale([0.0, 50.0, 100.0])"
                  }
                ]
              }
            },
            {
              "id": "cp2-w06-chk-v1-c1",
              "course_id": "cp2",
              "week": 6,
              "w": 6,
              "topic": "cp2_w06_clean",
              "topicId": "cp2_w06_clean",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "code",
              "activity_family": "code",
              "title": "Flag Physical Outliers Purely",
              "skills": [
                "data_clean",
                "decomposition"
              ],
              "mode": "function",
              "fn": "flag_physical_outliers",
              "prompt": "Write `flag_physical_outliers(rows, field, lo, hi)` returning a NEW list of copied row dicts, each with `'is_outlier'` set to `False` if `row[field]` is not `None` and `lo <= row[field] <= hi`, else `True`. Do not mutate `rows`.",
              "task": "Write `flag_physical_outliers(rows, field, lo, hi)` returning a NEW list of copied row dicts, each with `'is_outlier'` set to `False` if `row[field]` is not `None` and `lo <= row[field] <= hi`, else `True`. Do not mutate `rows`.",
              "starter": "def flag_physical_outliers(rows, field, lo, hi):\n    pass\n",
              "starter_code": "def flag_physical_outliers(rows, field, lo, hi):\n    pass\n",
              "tests": [
                {
                  "name": "Flags out-of-range and None rows",
                  "expr": "flag_physical_outliers([{'v': 25.0}, {'v': 150.0}, {'v': None}], 'v', 0.0, 100.0)"
                }
              ],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Flags out-of-range and None rows",
                    "expr": "flag_physical_outliers([{'v': 25.0}, {'v': 150.0}, {'v': None}], 'v', 0.0, 100.0)"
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
              "id": "cp2-w06-chk-v2-q1",
              "course_id": "cp2",
              "week": 6,
              "w": 6,
              "topic": "cp2_w06_clean",
              "topicId": "cp2_w06_clean",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "predict",
              "activity_family": "quiz",
              "title": "Valid Zero vs Missing Token",
              "skills": [
                "data_clean"
              ],
              "kind": "predict",
              "q": "A sensor list contains `0.0`, `None`, and `''`. What does this cleaner print?",
              "prompt": "A sensor list contains `0.0`, `None`, and `''`. What does this cleaner print?",
              "code": "items = [0.0, None, '', 4.5]\nkeep = [x for x in items if x is not None and x != '']\nprint(len(keep), keep[0])\n",
              "starter_code": "",
              "options": [
                "2 0.0",
                "1 4.5",
                "3 0.0",
                "2 4.5"
              ],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "cp2-w06-chk-v2-q2",
              "course_id": "cp2",
              "week": 6,
              "w": 6,
              "topic": "cp2_w06_clean",
              "topicId": "cp2_w06_clean",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "title": "Choosing Drop vs Clip vs Flag",
              "skills": [
                "data_clean"
              ],
              "kind": "concept",
              "q": "In a time-series vibration log where every timestamp must stay aligned AND engineers want to inspect which points exceeded datasheet bounds, which outlier policy fits best?",
              "prompt": "In a time-series vibration log where every timestamp must stay aligned AND engineers want to inspect which points exceeded datasheet bounds, which outlier policy fits best?",
              "options": [
                "Flag (`is_outlier = True`) or clip with an audit counter, rather than dropping rows silently",
                "Delete outlier rows so timestamps shift together without leaving any record",
                "Replace every outlier with `0.0` so the average drops",
                "Ignore all bounds checks until after plotting"
              ],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "cp2-w06-chk-v2-c1",
              "course_id": "cp2",
              "week": 6,
              "w": 6,
              "topic": "cp2_w06_clean",
              "topicId": "cp2_w06_clean",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "code",
              "activity_family": "code",
              "title": "Simple Mean Imputation",
              "skills": [
                "data_clean"
              ],
              "mode": "function",
              "fn": "fill_with_mean",
              "prompt": "Write `fill_with_mean(values)` returning a NEW list where every `None` is replaced by the mean of the non-`None` values (rounded to 2 decimals). If `values` is empty or all entries are `None`, return a shallow copy unchanged.",
              "task": "Write `fill_with_mean(values)` returning a NEW list where every `None` is replaced by the mean of the non-`None` values (rounded to 2 decimals). If `values` is empty or all entries are `None`, return a shallow copy unchanged.",
              "starter": "def fill_with_mean(values):\n    pass\n",
              "starter_code": "def fill_with_mean(values):\n    pass\n",
              "tests": [
                {
                  "name": "Replaces None with mean of valid entries",
                  "expr": "fill_with_mean([10.0, None, 20.0, None])"
                }
              ],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Replaces None with mean of valid entries",
                    "expr": "fill_with_mean([10.0, None, 20.0, None])"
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
      "id": "cp2-w07-concept-axis-shape",
      "course_id": "cp2",
      "week": 7,
      "w": 7,
      "topic": "cp2_w07_numpy",
      "topicId": "cp2_w07_numpy",
      "difficulty": 1,
      "diff": 1,
      "difficultyLabel": "basic",
      "activity_type": "concept",
      "activity_family": "quiz",
      "title": "Reading 2D Sensor Matrix Axes & Shapes",
      "skills": [
        "numpy_vec"
      ],
      "part": "CORE",
      "estimated_minutes": 10,
      "prerequisites": [
        "cp2_w06_clean"
      ],
      "review_prerequisites": [
        "cp1:lists"
      ],
      "hints": [
        "Axis 0 runs DOWN the 100 rows (collapsing timestamps -> 1 mean per sensor column).",
        "Axis 1 runs ACROSS the 4 columns (collapsing sensors -> 1 mean per timestamp row)."
      ],
      "kind": "concept",
      "q": "A 2D NumPy matrix `M` has shape `(100, 4)` representing 100 timestamps (rows) across 4 motor sensors (columns). What are the shapes and meanings of `M.mean(axis=0)` and `M.mean(axis=1)`?",
      "prompt": "A 2D NumPy matrix `M` has shape `(100, 4)` representing 100 timestamps (rows) across 4 motor sensors (columns). What are the shapes and meanings of `M.mean(axis=0)` and `M.mean(axis=1)`?",
      "code": "import numpy as np\n# M.shape == (100, 4)  # 100 timestamps x 4 sensors\nper_col = M.mean(axis=0)\nper_row = M.mean(axis=1)\n",
      "starter_code": "",
      "options": [
        "`axis=0` has shape `(4,)` (mean per sensor); `axis=1` has shape `(100,)` (mean per timestamp)",
        "`axis=0` has shape `(100,)` (mean per timestamp); `axis=1` has shape `(4,)` (mean per sensor)",
        "Both return a single scalar float",
        "`axis=0` has shape `(100, 1)`; `axis=1` raises `ValueError`"
      ],
      "grader": {
        "rpc": "grade_quiz_answer",
        "mode": "quiz",
        "harness": false
      }
    },
    {
      "id": "cp2-w07-code-vec-scale",
      "course_id": "cp2",
      "week": 7,
      "w": 7,
      "topic": "cp2_w07_numpy",
      "topicId": "cp2_w07_numpy",
      "difficulty": 1,
      "diff": 1,
      "difficultyLabel": "basic",
      "activity_type": "code",
      "activity_family": "code",
      "title": "Vectorized 10-Bit ADC to Volts",
      "skills": [
        "numpy_vec"
      ],
      "part": "CORE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2_w06_clean"
      ],
      "review_prerequisites": [
        "cp1:lists",
        "cp1:functions"
      ],
      "hints": [
        "Convert the input with `arr = np.asarray(raw_counts, dtype=float)`.",
        "Use `np.clip(arr, 0.0, adc_max)` before scaling by `v_ref / adc_max`, then return `np.round(volts, 3).tolist()`."
      ],
      "story": "Convert a batch of raw 10-bit ADC readings into volts in a single vectorized NumPy expression instead of a Python loop.",
      "mode": "function",
      "fn": "adc_to_volts_np",
      "prompt": "Write `adc_to_volts_np(raw_counts, v_ref=5.0, adc_max=1023.0)` using NumPy.\n\n- Convert `raw_counts` via `np.asarray(raw_counts, dtype=float)`.\n- Clip readings into `[0.0, adc_max]` using `np.clip`.\n- Scale to volts: `(clipped / adc_max) * v_ref`.\n- Return a Python list rounded to 3 decimals: `np.round(volts, 3).tolist()`.",
      "task": "Write `adc_to_volts_np(raw_counts, v_ref=5.0, adc_max=1023.0)` using NumPy.\n\n- Convert `raw_counts` via `np.asarray(raw_counts, dtype=float)`.\n- Clip readings into `[0.0, adc_max]` using `np.clip`.\n- Scale to volts: `(clipped / adc_max) * v_ref`.\n- Return a Python list rounded to 3 decimals: `np.round(volts, 3).tolist()`.",
      "starter": "import numpy as np\n\ndef adc_to_volts_np(raw_counts, v_ref=5.0, adc_max=1023.0):\n    pass\n",
      "starter_code": "import numpy as np\n\ndef adc_to_volts_np(raw_counts, v_ref=5.0, adc_max=1023.0):\n    pass\n",
      "examples": [
        {
          "call": "adc_to_volts_np([-10, 0, 511.5, 1023, 1200])",
          "out": "[0.0, 0.0, 2.5, 5.0, 5.0]"
        }
      ],
      "tests": [
        {
          "name": "Clips out-of-range counts and scales 5V rail",
          "expr": "adc_to_volts_np([-10, 0, 511.5, 1023, 1200])"
        },
        {
          "name": "Supports 3.3V rail custom v_ref",
          "expr": "adc_to_volts_np([0, 1023], v_ref=3.3)"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Clips out-of-range counts and scales 5V rail",
            "expr": "adc_to_volts_np([-10, 0, 511.5, 1023, 1200])"
          },
          {
            "name": "Supports 3.3V rail custom v_ref",
            "expr": "adc_to_volts_np([0, 1023], v_ref=3.3)"
          }
        ]
      }
    },
    {
      "id": "cp2-w07-code-bool-mask",
      "course_id": "cp2",
      "week": 7,
      "w": 7,
      "topic": "cp2_w07_numpy",
      "topicId": "cp2_w07_numpy",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "activity_type": "code",
      "activity_family": "code",
      "title": "Boolean Mask Filter & Mean",
      "skills": [
        "numpy_vec"
      ],
      "part": "CORE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w07-code-vec-scale"
      ],
      "review_prerequisites": [
        "cp1:conditionals",
        "cp1:lists"
      ],
      "hints": [
        "Use parentheses around each condition with `&`: `mask = (arr >= lo) & (arr <= hi)`.",
        "Check `valid.size == 0` before calling `valid.mean()`, and cast outputs with `int(...)` and `round(float(...), 3)`."
      ],
      "story": "Filter valid sensor readings inside `[lo, hi]` with a NumPy boolean mask and compute both the valid count and mean.",
      "mode": "function",
      "fn": "clean_mean_np",
      "prompt": "Write `clean_mean_np(samples, lo, hi)` using NumPy boolean masking.\n\n- Convert `samples` with `np.asarray(samples, dtype=float)`.\n- Select elements where `(arr >= lo) & (arr <= hi)` (excluding `NaN` automatically because `NaN >= lo` is `False`).\n- If no samples pass the mask, return `(0, 0.0)`.\n- Otherwise return `(int(count), round(float(mean), 3))`.",
      "task": "Write `clean_mean_np(samples, lo, hi)` using NumPy boolean masking.\n\n- Convert `samples` with `np.asarray(samples, dtype=float)`.\n- Select elements where `(arr >= lo) & (arr <= hi)` (excluding `NaN` automatically because `NaN >= lo` is `False`).\n- If no samples pass the mask, return `(0, 0.0)`.\n- Otherwise return `(int(count), round(float(mean), 3))`.",
      "starter": "import numpy as np\n\ndef clean_mean_np(samples, lo, hi):\n    pass\n",
      "starter_code": "import numpy as np\n\ndef clean_mean_np(samples, lo, hi):\n    pass\n",
      "examples": [
        {
          "call": "clean_mean_np([-5.0, 10.0, 20.0, 30.0, 200.0], 0.0, 100.0)",
          "out": "(3, 20.0)"
        }
      ],
      "tests": [
        {
          "name": "Filters outliers and averages valid readings",
          "expr": "clean_mean_np([-5.0, 10.0, 20.0, 30.0, 200.0], 0.0, 100.0)"
        },
        {
          "name": "No valid values returns (0, 0.0)",
          "expr": "clean_mean_np([-10.0, 500.0], 0.0, 100.0)"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Filters outliers and averages valid readings",
            "expr": "clean_mean_np([-5.0, 10.0, 20.0, 30.0, 200.0], 0.0, 100.0)"
          },
          {
            "name": "No valid values returns (0, 0.0)",
            "expr": "clean_mean_np([-10.0, 500.0], 0.0, 100.0)"
          }
        ]
      }
    },
    {
      "id": "cp2-w07-code-2d-axes",
      "course_id": "cp2",
      "week": 7,
      "w": 7,
      "topic": "cp2_w07_numpy",
      "topicId": "cp2_w07_numpy",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "activity_type": "code",
      "activity_family": "code",
      "title": "2D Multi-Channel Axis Aggregations",
      "skills": [
        "numpy_vec"
      ],
      "part": "CORE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w07-concept-axis-shape"
      ],
      "review_prerequisites": [
        "cp1:lists",
        "cp1:functions"
      ],
      "hints": [
        "Rows are timestamps (`axis=0` collapses timestamps -> 1 mean per sensor column).",
        "Columns are sensor channels (`axis=1` collapses channels -> 1 peak per timestamp row)."
      ],
      "story": "A 4-joint SCARA robot logs a 2D temperature matrix of shape `(T, C)` (T timestamps x C sensor channels). Summarize each channel's average and each timestamp's peak.",
      "mode": "function",
      "fn": "channel_and_time_stats",
      "prompt": "Write `channel_and_time_stats(matrix_2d)` using NumPy axis reductions.\n\n- `matrix_2d` is a non-empty 2D list/array of shape `(T, C)` (rows = timestamps, columns = channels).\n- Compute `per_channel_mean` along `axis=0` and `per_time_max` along `axis=1`.\n- Return `{\"per_channel_mean\": [...], \"per_time_max\": [...]}` with values rounded to 2 decimals as Python lists.",
      "task": "Write `channel_and_time_stats(matrix_2d)` using NumPy axis reductions.\n\n- `matrix_2d` is a non-empty 2D list/array of shape `(T, C)` (rows = timestamps, columns = channels).\n- Compute `per_channel_mean` along `axis=0` and `per_time_max` along `axis=1`.\n- Return `{\"per_channel_mean\": [...], \"per_time_max\": [...]}` with values rounded to 2 decimals as Python lists.",
      "starter": "import numpy as np\n\ndef channel_and_time_stats(matrix_2d):\n    pass\n",
      "starter_code": "import numpy as np\n\ndef channel_and_time_stats(matrix_2d):\n    pass\n",
      "examples": [
        {
          "call": "channel_and_time_stats([[20.0, 30.0, 40.0], [24.0, 34.0, 38.0]])",
          "out": "{'per_channel_mean': [22.0, 32.0, 39.0], 'per_time_max': [40.0, 38.0]}"
        }
      ],
      "tests": [
        {
          "name": "2x3 sensor matrix reductions",
          "expr": "channel_and_time_stats([[20.0, 30.0, 40.0], [24.0, 34.0, 38.0]])"
        },
        {
          "name": "3x2 sensor matrix reductions",
          "expr": "channel_and_time_stats([[10.0, 50.0], [20.0, 40.0], [30.0, 60.0]])"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "2x3 sensor matrix reductions",
            "expr": "channel_and_time_stats([[20.0, 30.0, 40.0], [24.0, 34.0, 38.0]])"
          },
          {
            "name": "3x2 sensor matrix reductions",
            "expr": "channel_and_time_stats([[10.0, 50.0], [20.0, 40.0], [30.0, 60.0]])"
          }
        ]
      }
    },
    {
      "id": "cp2-w07-bug-mask-syntax",
      "course_id": "cp2",
      "week": 7,
      "w": 7,
      "topic": "cp2_w07_numpy",
      "topicId": "cp2_w07_numpy",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "activity_type": "bug",
      "activity_family": "bug",
      "title": "Fix Ambiguous Array Truth-Value Error",
      "skills": [
        "numpy_vec"
      ],
      "part": "CORE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w07-code-bool-mask"
      ],
      "review_prerequisites": [
        "cp1:conditionals"
      ],
      "hints": [
        "NumPy arrays cannot be combined with Python's `and` keyword — use bitwise `&` with parentheses around each comparison.",
        "Write `mask = (arr >= lo) & (arr <= hi)` and return `int(mask.sum())`."
      ],
      "story": "Your NumPy band counter crashes with `ValueError: The truth value of an array with more than one element is ambiguous`!",
      "mode": "function",
      "fn": "count_in_band_np",
      "prompt": "Fix `count_in_band_np(vals, lo, hi)` so it uses element-wise NumPy masking `(arr >= lo) & (arr <= hi)` and returns the count as a Python `int`.",
      "symptom": "ValueError",
      "buggy": "import numpy as np\n\ndef count_in_band_np(vals, lo, hi):\n    arr = np.asarray(vals, dtype=float)\n    mask = (arr >= lo) and (arr <= hi)\n    return int(mask.sum())\n",
      "code": "import numpy as np\n\ndef count_in_band_np(vals, lo, hi):\n    arr = np.asarray(vals, dtype=float)\n    mask = (arr >= lo) and (arr <= hi)\n    return int(mask.sum())\n",
      "starter_code": "import numpy as np\n\ndef count_in_band_np(vals, lo, hi):\n    arr = np.asarray(vals, dtype=float)\n    mask = (arr >= lo) and (arr <= hi)\n    return int(mask.sum())\n",
      "tests": [
        {
          "name": "Counts inclusive in-band readings",
          "expr": "count_in_band_np([1.0, 3.0, 5.0, 7.0], 2.0, 5.0)"
        },
        {
          "name": "Includes exact lower and upper edges",
          "expr": "count_in_band_np([2.0, 5.0], 2.0, 5.0)"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Counts inclusive in-band readings",
            "expr": "count_in_band_np([1.0, 3.0, 5.0, 7.0], 2.0, 5.0)"
          },
          {
            "name": "Includes exact lower and upper edges",
            "expr": "count_in_band_np([2.0, 5.0], 2.0, 5.0)"
          }
        ]
      }
    },
    {
      "id": "cp2-w07-predict-list-vs-arr",
      "course_id": "cp2",
      "week": 7,
      "w": 7,
      "topic": "cp2_w07_numpy",
      "topicId": "cp2_w07_numpy",
      "difficulty": 1,
      "diff": 1,
      "difficultyLabel": "basic",
      "activity_type": "predict",
      "activity_family": "quiz",
      "title": "Python List * 2 vs NumPy Array * 2",
      "skills": [
        "numpy_vec"
      ],
      "part": "PRACTICE",
      "estimated_minutes": 10,
      "prerequisites": [
        "cp2-w07-code-vec-scale"
      ],
      "review_prerequisites": [
        "cp1:lists"
      ],
      "hints": [
        "Multiplying a Python list by `2` repeats its elements; multiplying a NumPy array by `2` scales every element.",
        "`(arr > 5).sum()` counts how many elements are strictly greater than `5` (`True == 1`, `False == 0`)."
      ],
      "kind": "predict",
      "q": "What does this Python-list vs NumPy-array comparison print?",
      "prompt": "What does this Python-list vs NumPy-array comparison print?",
      "code": "import numpy as np\na = [10, 20] * 2\nb = (np.array([10, 20]) * 2).tolist()\nc = int((np.array([2, 8, 5, 9]) > 5).sum())\nprint(a, b, c)\n",
      "starter_code": "",
      "options": [
        "[10, 20, 10, 20] [20, 40] 2",
        "[20, 40] [20, 40] 2",
        "[10, 20, 10, 20] [20, 40] 3",
        "[10, 20, 10, 20] [10, 20, 10, 20] 2"
      ],
      "grader": {
        "rpc": "grade_quiz_answer",
        "mode": "quiz",
        "harness": false
      }
    },
    {
      "id": "cp2-w07-code-where-labels",
      "course_id": "cp2",
      "week": 7,
      "w": 7,
      "topic": "cp2_w07_numpy",
      "topicId": "cp2_w07_numpy",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "activity_type": "code",
      "activity_family": "code",
      "title": "Vectorized Vibration Alarm Labels",
      "skills": [
        "numpy_vec"
      ],
      "part": "PRACTICE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w07-code-bool-mask"
      ],
      "review_prerequisites": [
        "cp1:conditionals"
      ],
      "hints": [
        "Convert `accel_g` with `np.asarray(accel_g, dtype=float)`.",
        "Use `np.where(np.abs(arr) > limit_g, 'ALARM', 'OK').tolist()`."
      ],
      "story": "An accelerometer measures both positive and negative vibration spikes in `g`. Flag any reading whose magnitude strictly exceeds `limit_g` as `'ALARM'` using `np.where`.",
      "mode": "function",
      "fn": "label_vibration_np",
      "prompt": "Write `label_vibration_np(accel_g, limit_g=2.0)` using `np.abs` and `np.where`.\n\n- Return a Python list of `'ALARM'` where `abs(val) > limit_g` and `'OK'` otherwise.",
      "task": "Write `label_vibration_np(accel_g, limit_g=2.0)` using `np.abs` and `np.where`.\n\n- Return a Python list of `'ALARM'` where `abs(val) > limit_g` and `'OK'` otherwise.",
      "starter": "import numpy as np\n\ndef label_vibration_np(accel_g, limit_g=2.0):\n    pass\n",
      "starter_code": "import numpy as np\n\ndef label_vibration_np(accel_g, limit_g=2.0):\n    pass\n",
      "examples": [
        {
          "call": "label_vibration_np([-2.5, -2.0, 0.5, 2.0, 3.1], limit_g=2.0)",
          "out": "['ALARM', 'OK', 'OK', 'OK', 'ALARM']"
        }
      ],
      "tests": [
        {
          "name": "Flags positive and negative spikes strictly above limit",
          "expr": "label_vibration_np([-2.5, -2.0, 0.5, 2.0, 3.1], limit_g=2.0)"
        },
        {
          "name": "Custom tighter limit",
          "expr": "label_vibration_np([0.5, -1.2, 1.0], limit_g=1.0)"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Flags positive and negative spikes strictly above limit",
            "expr": "label_vibration_np([-2.5, -2.0, 0.5, 2.0, 3.1], limit_g=2.0)"
          },
          {
            "name": "Custom tighter limit",
            "expr": "label_vibration_np([0.5, -1.2, 1.0], limit_g=1.0)"
          }
        ]
      }
    },
    {
      "id": "cp2-w07-code-3axis-mag",
      "course_id": "cp2",
      "week": 7,
      "w": 7,
      "topic": "cp2_w07_numpy",
      "topicId": "cp2_w07_numpy",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "activity_type": "code",
      "activity_family": "code",
      "title": "3-Axis Accelerometer Vector Magnitude",
      "skills": [
        "numpy_vec"
      ],
      "part": "PRACTICE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w07-code-2d-axes"
      ],
      "review_prerequisites": [
        "cp1:lists"
      ],
      "hints": [
        "For an `(N, 3)` array `arr`, `np.sum(arr ** 2, axis=1)` sums `ax^2 + ay^2 + az^2` across each row.",
        "Apply `np.sqrt(...)` and return `np.round(mags, 3).tolist()`."
      ],
      "story": "An IMU logs `(ax, ay, az)` acceleration triplets in an `(N, 3)` matrix. Compute the total 3D acceleration magnitude `sqrt(ax^2 + ay^2 + az^2)` at every timestamp.",
      "mode": "function",
      "fn": "accel_magnitudes_np",
      "prompt": "Write `accel_magnitudes_np(accel_2d)` using NumPy.\n\n- `accel_2d` is a list/array of `(ax, ay, az)` rows (or empty `[]` -> return `[]`).\n- Compute `np.sqrt(np.sum(arr ** 2, axis=1))`.\n- Return a Python list of magnitudes rounded to 3 decimals.",
      "task": "Write `accel_magnitudes_np(accel_2d)` using NumPy.\n\n- `accel_2d` is a list/array of `(ax, ay, az)` rows (or empty `[]` -> return `[]`).\n- Compute `np.sqrt(np.sum(arr ** 2, axis=1))`.\n- Return a Python list of magnitudes rounded to 3 decimals.",
      "starter": "import numpy as np\n\ndef accel_magnitudes_np(accel_2d):\n    pass\n",
      "starter_code": "import numpy as np\n\ndef accel_magnitudes_np(accel_2d):\n    pass\n",
      "examples": [
        {
          "call": "accel_magnitudes_np([[3.0, 4.0, 0.0], [0.0, 0.0, 1.0]])",
          "out": "[5.0, 1.0]"
        }
      ],
      "tests": [
        {
          "name": "3-4-5 right triangle and 1g static gravity",
          "expr": "accel_magnitudes_np([[3.0, 4.0, 0.0], [0.0, 0.0, 1.0]])"
        },
        {
          "name": "Negative components squared cleanly",
          "expr": "accel_magnitudes_np([[-1.0, -2.0, -2.0]])"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "3-4-5 right triangle and 1g static gravity",
            "expr": "accel_magnitudes_np([[3.0, 4.0, 0.0], [0.0, 0.0, 1.0]])"
          },
          {
            "name": "Negative components squared cleanly",
            "expr": "accel_magnitudes_np([[-1.0, -2.0, -2.0]])"
          }
        ]
      }
    },
    {
      "id": "cp2-w07-code-broadcast-cal",
      "course_id": "cp2",
      "week": 7,
      "w": 7,
      "topic": "cp2_w07_numpy",
      "topicId": "cp2_w07_numpy",
      "difficulty": 3,
      "diff": 3,
      "difficultyLabel": "challenging",
      "activity_type": "code",
      "activity_family": "code",
      "title": "Optional Extension: Broadcast Calibrate & Normalize Columns",
      "skills": [
        "numpy_vec",
        "decomposition"
      ],
      "part": "CHALLENGE",
      "estimated_minutes": 20,
      "prerequisites": [
        "cp2-w07-code-2d-axes"
      ],
      "review_prerequisites": [
        "cp1:lists",
        "cp1:functions"
      ],
      "hints": [
        "NumPy broadcasts `(T, C) * (C,) + (C,)` across every row automatically.",
        "Compute `lo = cal.min(axis=0)`, `hi = cal.max(axis=0)`, `span = hi - lo`, and guard `span == 0` with `safe_span = np.where(span == 0, 1.0, span)`."
      ],
      "story": "Optional NumPy extension: calibrate a `(T, C)` multi-channel raw strain-gauge matrix with per-channel gains and offsets via broadcasting, then min-max scale each column.",
      "mode": "function",
      "fn": "calibrate_and_norm_cols_np",
      "prompt": "*(Optional NumPy Extension)* Write `calibrate_and_norm_cols_np(raw_2d, gains_1d, offsets_1d)`.\n\n- Broadcast calibrate: `cal = raw * gains + offsets`.\n- Min-max scale each column independently (`axis=0`) into `[0.0, 1.0]`; if any column is constant (`hi == lo`), output `0.0` for that column.\n- Return a nested Python list rounded to 3 decimals: `np.round(norm, 3).tolist()`.",
      "task": "*(Optional NumPy Extension)* Write `calibrate_and_norm_cols_np(raw_2d, gains_1d, offsets_1d)`.\n\n- Broadcast calibrate: `cal = raw * gains + offsets`.\n- Min-max scale each column independently (`axis=0`) into `[0.0, 1.0]`; if any column is constant (`hi == lo`), output `0.0` for that column.\n- Return a nested Python list rounded to 3 decimals: `np.round(norm, 3).tolist()`.",
      "starter": "import numpy as np\n\ndef calibrate_and_norm_cols_np(raw_2d, gains_1d, offsets_1d):\n    pass\n",
      "starter_code": "import numpy as np\n\ndef calibrate_and_norm_cols_np(raw_2d, gains_1d, offsets_1d):\n    pass\n",
      "examples": [
        {
          "call": "calibrate_and_norm_cols_np([[0, 5], [5, 5], [10, 5]], [2.0, 1.0], [1.0, 0.0])",
          "out": "[[0.0, 0.0], [0.5, 0.0], [1.0, 0.0]]"
        }
      ],
      "tests": [
        {
          "name": "Scales varying column and zero-guards constant column",
          "expr": "calibrate_and_norm_cols_np([[0, 5], [5, 5], [10, 5]], [2.0, 1.0], [1.0, 0.0])"
        },
        {
          "name": "Two varying channels with negative gain",
          "expr": "calibrate_and_norm_cols_np([[1, 10], [3, 20]], [2.0, -1.0], [0.0, 50.0])"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Scales varying column and zero-guards constant column",
            "expr": "calibrate_and_norm_cols_np([[0, 5], [5, 5], [10, 5]], [2.0, 1.0], [1.0, 0.0])"
          },
          {
            "name": "Two varying channels with negative gain",
            "expr": "calibrate_and_norm_cols_np([[1, 10], [3, 20]], [2.0, -1.0], [0.0, 50.0])"
          }
        ]
      }
    },
    {
      "id": "cp2-w07-code-convolve-ma",
      "course_id": "cp2",
      "week": 7,
      "w": 7,
      "topic": "cp2_w07_numpy",
      "topicId": "cp2_w07_numpy",
      "difficulty": 3,
      "diff": 3,
      "difficultyLabel": "challenging",
      "activity_type": "code",
      "activity_family": "code",
      "title": "Optional Extension: Moving Average via np.convolve",
      "skills": [
        "numpy_vec"
      ],
      "part": "CHALLENGE",
      "estimated_minutes": 20,
      "prerequisites": [
        "cp2-w07-code-vec-scale"
      ],
      "review_prerequisites": [
        "cp1:lists",
        "cp1:functions"
      ],
      "hints": [
        "Validate `isinstance(window, int) and not isinstance(window, bool) and 1 <= window <= arr.size` (else `raise ValueError`).",
        "Create uniform kernel `kernel = np.ones(window, dtype=float) / window` and call `np.convolve(arr, kernel, mode='valid')`."
      ],
      "story": "Optional NumPy extension: smooth a noisy 1D torque trace using `np.convolve` with a uniform moving-average kernel.",
      "mode": "function",
      "fn": "moving_avg_convolve_np",
      "prompt": "*(Optional NumPy Extension)* Write `moving_avg_convolve_np(signal, window=3)`.\n\n- Convert `signal` to a 1D float array (`np.asarray(signal, dtype=float)`).\n- Raise `ValueError` if `window < 1` or `window > len(arr)`.\n- Compute `np.convolve(arr, np.ones(window) / window, mode='valid')` and return `np.round(out, 3).tolist()`.",
      "task": "*(Optional NumPy Extension)* Write `moving_avg_convolve_np(signal, window=3)`.\n\n- Convert `signal` to a 1D float array (`np.asarray(signal, dtype=float)`).\n- Raise `ValueError` if `window < 1` or `window > len(arr)`.\n- Compute `np.convolve(arr, np.ones(window) / window, mode='valid')` and return `np.round(out, 3).tolist()`.",
      "starter": "import numpy as np\n\ndef moving_avg_convolve_np(signal, window=3):\n    pass\n",
      "starter_code": "import numpy as np\n\ndef moving_avg_convolve_np(signal, window=3):\n    pass\n",
      "examples": [
        {
          "call": "moving_avg_convolve_np([10.0, 20.0, 30.0, 40.0], window=3)",
          "out": "[20.0, 30.0]"
        }
      ],
      "tests": [
        {
          "name": "Window 3 over 4 samples gives length 2",
          "expr": "moving_avg_convolve_np([10.0, 20.0, 30.0, 40.0], window=3)"
        },
        {
          "name": "Window 1 returns original signal",
          "expr": "moving_avg_convolve_np([2.5, 5.0, 7.5], window=1)"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Window 3 over 4 samples gives length 2",
            "expr": "moving_avg_convolve_np([10.0, 20.0, 30.0, 40.0], window=3)"
          },
          {
            "name": "Window 1 returns original signal",
            "expr": "moving_avg_convolve_np([2.5, 5.0, 7.5], window=1)"
          }
        ]
      }
    },
    {
      "id": "cp2-w07-chk",
      "course_id": "cp2",
      "week": 7,
      "w": 7,
      "topic": "cp2_w07_numpy",
      "topicId": "cp2_w07_numpy",
      "part": "CHECKPOINT",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 15,
      "activity_type": "checkpoint",
      "activity_family": "checkpoint",
      "title": "Week 7 Checkpoint · NumPy Vectorization",
      "prompt": "Complete Week 7 Checkpoint. All items are graded on the server.",
      "starter_code": "",
      "randomized": true,
      "variant_count": 3,
      "skills": [
        "numpy_vec"
      ],
      "prerequisites": [
        "cp2_w06_clean"
      ],
      "review_prerequisites": [],
      "variants": [
        {
          "variant_index": 0,
          "label": "Variant A",
          "items": [
            {
              "id": "cp2-w07-chk-v0-q1",
              "course_id": "cp2",
              "week": 7,
              "w": 7,
              "topic": "cp2_w07_numpy",
              "topicId": "cp2_w07_numpy",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "title": "Valid NumPy Boolean Mask Syntax",
              "skills": [
                "numpy_vec"
              ],
              "kind": "concept",
              "q": "Which expression builds a valid NumPy boolean mask selecting elements of `a` between `0` and `5` inclusive?",
              "prompt": "Which expression builds a valid NumPy boolean mask selecting elements of `a` between `0` and `5` inclusive?",
              "options": [
                "`(a >= 0) & (a <= 5)`",
                "`a >= 0 and a <= 5`",
                "`0 <= a <= 5`",
                "`a >= 0 & a <= 5` (without parentheses)"
              ],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "cp2-w07-chk-v0-q2",
              "course_id": "cp2",
              "week": 7,
              "w": 7,
              "topic": "cp2_w07_numpy",
              "topicId": "cp2_w07_numpy",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "predict",
              "activity_family": "quiz",
              "title": "Axis-0 Reduction Output Shape",
              "skills": [
                "numpy_vec"
              ],
              "kind": "predict",
              "q": "What does this 2D NumPy shape check print?",
              "prompt": "What does this 2D NumPy shape check print?",
              "code": "import numpy as np\nM = np.zeros((5, 3))\nprint(M.max(axis=0).shape)\n",
              "starter_code": "",
              "options": [
                "(3,)",
                "(5,)",
                "(5, 3)",
                "()"
              ],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "cp2-w07-chk-v0-c1",
              "course_id": "cp2",
              "week": 7,
              "w": 7,
              "topic": "cp2_w07_numpy",
              "topicId": "cp2_w07_numpy",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "code",
              "activity_family": "code",
              "title": "Count Over-Limit Currents with Mask",
              "skills": [
                "numpy_vec"
              ],
              "mode": "function",
              "fn": "count_over_limit_np",
              "prompt": "Write `count_over_limit_np(currents, limit)` using NumPy to return the number of readings strictly greater than `limit` as a Python `int`.",
              "task": "Write `count_over_limit_np(currents, limit)` using NumPy to return the number of readings strictly greater than `limit` as a Python `int`.",
              "starter": "import numpy as np\n\ndef count_over_limit_np(currents, limit):\n    pass\n",
              "starter_code": "import numpy as np\n\ndef count_over_limit_np(currents, limit):\n    pass\n",
              "tests": [
                {
                  "name": "Counts strictly greater values",
                  "expr": "count_over_limit_np([4.5, 5.0, 5.2, 8.1], 5.0)"
                }
              ],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Counts strictly greater values",
                    "expr": "count_over_limit_np([4.5, 5.0, 5.2, 8.1], 5.0)"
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
              "id": "cp2-w07-chk-v1-q1",
              "course_id": "cp2",
              "week": 7,
              "w": 7,
              "topic": "cp2_w07_numpy",
              "topicId": "cp2_w07_numpy",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "predict",
              "activity_family": "quiz",
              "title": "Vector Multiplication vs List Repetition",
              "skills": [
                "numpy_vec"
              ],
              "kind": "predict",
              "q": "What does this snippet print?",
              "prompt": "What does this snippet print?",
              "code": "import numpy as np\nprint(len([1, 2, 3] * 2), len(np.array([1, 2, 3]) * 2))\n",
              "starter_code": "",
              "options": [
                "6 3",
                "3 3",
                "6 6",
                "3 6"
              ],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "cp2-w07-chk-v1-q2",
              "course_id": "cp2",
              "week": 7,
              "w": 7,
              "topic": "cp2_w07_numpy",
              "topicId": "cp2_w07_numpy",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "bug",
              "activity_family": "bug",
              "title": "Spot the Inverted Axis Bug",
              "skills": [
                "numpy_vec"
              ],
              "story": "In `matrix_2d`, rows are timestamps and columns are sensors. Click the line in `sensor_means_np` that averages across the wrong axis!",
              "mode": "function",
              "fn": "sensor_means_np",
              "prompt": "In `matrix_2d`, rows are timestamps and columns are sensors. Click the line in `sensor_means_np` that averages across the wrong axis!",
              "symptom": "wrong output",
              "buggy": "import numpy as np\n\ndef sensor_means_np(matrix_2d):\n    arr = np.asarray(matrix_2d, dtype=float)\n    means = arr.mean(axis=1)\n    return np.round(means, 2).tolist()\n",
              "code": "import numpy as np\n\ndef sensor_means_np(matrix_2d):\n    arr = np.asarray(matrix_2d, dtype=float)\n    means = arr.mean(axis=1)\n    return np.round(means, 2).tolist()\n",
              "starter_code": "import numpy as np\n\ndef sensor_means_np(matrix_2d):\n    arr = np.asarray(matrix_2d, dtype=float)\n    means = arr.mean(axis=1)\n    return np.round(means, 2).tolist()\n",
              "tests": [
                {
                  "name": "Returns one mean per sensor column",
                  "expr": "sensor_means_np([[10.0, 20.0, 30.0], [14.0, 26.0, 30.0]])"
                }
              ],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Returns one mean per sensor column",
                    "expr": "sensor_means_np([[10.0, 20.0, 30.0], [14.0, 26.0, 30.0]])"
                  }
                ]
              }
            },
            {
              "id": "cp2-w07-chk-v1-c1",
              "course_id": "cp2",
              "week": 7,
              "w": 7,
              "topic": "cp2_w07_numpy",
              "topicId": "cp2_w07_numpy",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "code",
              "activity_family": "code",
              "title": "Vectorized Celsius to Clipped Fahrenheit",
              "skills": [
                "numpy_vec"
              ],
              "mode": "function",
              "fn": "c_to_f_clipped_np",
              "prompt": "Write `c_to_f_clipped_np(temps_c, lo_f, hi_f)` converting `temps_c` to Fahrenheit (`c * 9 / 5 + 32`), clipping into `[lo_f, hi_f]`, and returning a Python list rounded to 2 decimals.",
              "task": "Write `c_to_f_clipped_np(temps_c, lo_f, hi_f)` converting `temps_c` to Fahrenheit (`c * 9 / 5 + 32`), clipping into `[lo_f, hi_f]`, and returning a Python list rounded to 2 decimals.",
              "starter": "import numpy as np\n\ndef c_to_f_clipped_np(temps_c, lo_f, hi_f):\n    pass\n",
              "starter_code": "import numpy as np\n\ndef c_to_f_clipped_np(temps_c, lo_f, hi_f):\n    pass\n",
              "tests": [
                {
                  "name": "Converts and clips extreme temperatures",
                  "expr": "c_to_f_clipped_np([-20.0, 0.0, 100.0, 150.0], 0.0, 212.0)"
                }
              ],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Converts and clips extreme temperatures",
                    "expr": "c_to_f_clipped_np([-20.0, 0.0, 100.0, 150.0], 0.0, 212.0)"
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
              "id": "cp2-w07-chk-v2-q1",
              "course_id": "cp2",
              "week": 7,
              "w": 7,
              "topic": "cp2_w07_numpy",
              "topicId": "cp2_w07_numpy",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "title": "Comparing Float Arrays Safely",
              "skills": [
                "numpy_vec"
              ],
              "kind": "concept",
              "q": "When verifying that a new NumPy function matches a loop reference on floating-point sensor data, why is `np.allclose(a, b)` preferred over `(a == b).all()`?",
              "prompt": "When verifying that a new NumPy function matches a loop reference on floating-point sensor data, why is `np.allclose(a, b)` preferred over `(a == b).all()`?",
              "options": [
                "Floating-point rounding can differ in the last decimal bit (`1e-16`), and `np.allclose` checks equality within a small tolerance",
                "`a == b` always raises a `TypeError` on NumPy arrays",
                "`np.allclose` ignores array shapes completely",
                "`np.allclose` rounds every element to the nearest integer"
              ],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "cp2-w07-chk-v2-q2",
              "course_id": "cp2",
              "week": 7,
              "w": 7,
              "topic": "cp2_w07_numpy",
              "topicId": "cp2_w07_numpy",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "predict",
              "activity_family": "quiz",
              "title": "1D vs 2D Array ndim and shape",
              "skills": [
                "numpy_vec"
              ],
              "kind": "predict",
              "q": "What does this NumPy metadata check print?",
              "prompt": "What does this NumPy metadata check print?",
              "code": "import numpy as np\na = np.array([1, 2, 3])\nb = np.array([[1, 2, 3], [4, 5, 6]])\nprint(a.ndim, a.shape, b.ndim, b.shape)\n",
              "starter_code": "",
              "options": [
                "1 (3,) 2 (2, 3)",
                "1 (1, 3) 2 (2, 3)",
                "1 (3,) 2 (3, 2)",
                "3 (3,) 6 (2, 3)"
              ],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "cp2-w07-chk-v2-c1",
              "course_id": "cp2",
              "week": 7,
              "w": 7,
              "topic": "cp2_w07_numpy",
              "topicId": "cp2_w07_numpy",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "code",
              "activity_family": "code",
              "title": "Peak Valid Sensor Reading",
              "skills": [
                "numpy_vec"
              ],
              "mode": "function",
              "fn": "valid_peak_np",
              "prompt": "Write `valid_peak_np(vals, lo, hi)` using a NumPy boolean mask `(arr >= lo) & (arr <= hi)` to return the maximum valid reading as `round(float(...), 3)`, or `None` if no readings are in `[lo, hi]`.",
              "task": "Write `valid_peak_np(vals, lo, hi)` using a NumPy boolean mask `(arr >= lo) & (arr <= hi)` to return the maximum valid reading as `round(float(...), 3)`, or `None` if no readings are in `[lo, hi]`.",
              "starter": "import numpy as np\n\ndef valid_peak_np(vals, lo, hi):\n    pass\n",
              "starter_code": "import numpy as np\n\ndef valid_peak_np(vals, lo, hi):\n    pass\n",
              "tests": [
                {
                  "name": "Ignores spike above hi and finds valid peak",
                  "expr": "valid_peak_np([10.0, 88.5, 999.0, -5.0], 0.0, 100.0)"
                }
              ],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Ignores spike above hi and finds valid peak",
                    "expr": "valid_peak_np([10.0, 88.5, 999.0, -5.0], 0.0, 100.0)"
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
      "id": "cp2-w08-concept-chart-type",
      "course_id": "cp2",
      "week": 8,
      "w": 8,
      "topic": "cp2_w08_matplotlib",
      "topicId": "cp2_w08_matplotlib",
      "difficulty": 1,
      "diff": 1,
      "difficultyLabel": "basic",
      "activity_type": "concept",
      "activity_family": "quiz",
      "title": "Match Engineering Data to Chart Type",
      "skills": [
        "matplotlib"
      ],
      "part": "CORE",
      "estimated_minutes": 10,
      "prerequisites": [
        "cp2_w07_numpy"
      ],
      "review_prerequisites": [
        "cp1:lists"
      ],
      "hints": [
        "Continuous readings over time -> line plot; paired `(x, y)` calibration points -> scatter plot.",
        "Discrete category totals -> bar chart; spread/distribution of one numeric variable -> histogram."
      ],
      "kind": "concept",
      "q": "Match these four engineering datasets in order: (1) motor temperature over time, (2) load-cell mass vs voltage calibration pairs, (3) alarm count per sensor ID, (4) distribution of residual errors.",
      "prompt": "Match these four engineering datasets in order: (1) motor temperature over time, (2) load-cell mass vs voltage calibration pairs, (3) alarm count per sensor ID, (4) distribution of residual errors.",
      "code": "",
      "starter_code": "",
      "options": [
        "1: Line · 2: Scatter · 3: Bar · 4: Histogram",
        "1: Bar · 2: Line · 3: Histogram · 4: Scatter",
        "1: Scatter · 2: Histogram · 3: Line · 4: Bar",
        "1: Line · 2: Bar · 3: Scatter · 4: Line"
      ],
      "grader": {
        "rpc": "grade_quiz_answer",
        "mode": "quiz",
        "harness": false
      }
    },
    {
      "id": "cp2-w08-concept-five-elements",
      "course_id": "cp2",
      "week": 8,
      "w": 8,
      "topic": "cp2_w08_matplotlib",
      "topicId": "cp2_w08_matplotlib",
      "difficulty": 1,
      "diff": 1,
      "difficultyLabel": "basic",
      "activity_type": "concept",
      "activity_family": "quiz",
      "title": "Clear Engineering Figures & savefig Order",
      "skills": [
        "matplotlib"
      ],
      "part": "CORE",
      "estimated_minutes": 10,
      "prerequisites": [
        "cp2_w07_numpy"
      ],
      "review_prerequisites": [
        "cp1:functions"
      ],
      "hints": [
        "A clear engineering figure needs title, x-axis label with units, y-axis label with units, grid, and legend (when multiple series exist).",
        "`plt.show()` can clear/release the figure canvas in many backends, leaving a blank PNG if `fig.savefig()` runs afterward!"
      ],
      "kind": "concept",
      "q": "What are the 5 essential elements of a clear engineering multi-series plot, and why must `fig.savefig('report.png')` be called BEFORE `plt.show()`?",
      "prompt": "What are the 5 essential elements of a clear engineering multi-series plot, and why must `fig.savefig('report.png')` be called BEFORE `plt.show()`?",
      "code": "",
      "starter_code": "",
      "options": [
        "Title, x-label (with units), y-label (with units), grid, and legend; calling `plt.show()` first can clear the figure and save a blank image",
        "Only a title and curve color; `plt.show()` must always come first so the PNG gets rendered",
        "3D rotation, animation, grid, legend, and font size; `fig.savefig()` and `plt.show()` order never matters",
        "Raw CSV text printed inside the chart; `fig.savefig()` deletes the axes object"
      ],
      "grader": {
        "rpc": "grade_quiz_answer",
        "mode": "quiz",
        "harness": false
      }
    },
    {
      "id": "cp2-w08-code-line-standard",
      "course_id": "cp2",
      "week": 8,
      "w": 8,
      "topic": "cp2_w08_matplotlib",
      "topicId": "cp2_w08_matplotlib",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "activity_type": "code",
      "activity_family": "code",
      "title": "Build a Labeled Temperature Line Figure",
      "skills": [
        "matplotlib"
      ],
      "part": "CORE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w08-concept-five-elements"
      ],
      "review_prerequisites": [
        "cp1:functions",
        "cp1:lists"
      ],
      "hints": [
        "Create `fig, ax = plt.subplots()`, plot `ax.plot(t_s, temps_c, label='Temperature')`, and draw `ax.axhline(limit_c, linestyle='--', label='Limit')`.",
        "Set `ax.set_title(...)`, `ax.set_xlabel('Time (s)')`, `ax.set_ylabel('Temperature (C)')`, `ax.grid(True)`, `ax.legend()`, and return `(fig, ax)`."
      ],
      "story": "Build a clean, reusable Output-stage plotting function for motor temperature vs time with a horizontal alarm threshold line.",
      "mode": "function",
      "fn": "build_temp_plot",
      "prompt": "Write `build_temp_plot(t_s, temps_c, limit_c)` using Matplotlib's explicit `fig, ax = plt.subplots()` API.\n\n- Plot `temps_c` vs `t_s` with a `label=...`.\n- Add a horizontal threshold line at `limit_c` via `ax.axhline(limit_c, linestyle='--', label=...)`.\n- Set a non-empty title, x-label containing `'s'` (e.g., `'Time (s)'`), y-label containing `'C'` (e.g., `'Temperature (C)'`), `ax.grid(True)`, and `ax.legend()`.\n- Return `(fig, ax)` (do NOT call `plt.show()`).",
      "task": "Write `build_temp_plot(t_s, temps_c, limit_c)` using Matplotlib's explicit `fig, ax = plt.subplots()` API.\n\n- Plot `temps_c` vs `t_s` with a `label=...`.\n- Add a horizontal threshold line at `limit_c` via `ax.axhline(limit_c, linestyle='--', label=...)`.\n- Set a non-empty title, x-label containing `'s'` (e.g., `'Time (s)'`), y-label containing `'C'` (e.g., `'Temperature (C)'`), `ax.grid(True)`, and `ax.legend()`.\n- Return `(fig, ax)` (do NOT call `plt.show()`).",
      "starter": "import matplotlib.pyplot as plt\n\ndef build_temp_plot(t_s, temps_c, limit_c):\n    pass\n",
      "starter_code": "import matplotlib.pyplot as plt\n\ndef build_temp_plot(t_s, temps_c, limit_c):\n    pass\n",
      "examples": [
        {
          "call": "(lambda fig, ax: (bool(ax.get_title().strip()), len(ax.lines)))(*build_temp_plot([0, 1, 2], [20, 30, 40], 35.0))",
          "out": "(True, 2)"
        }
      ],
      "tests": [
        {
          "name": "Has title, unit labels, grid, legend, and 2 lines",
          "expr": "(lambda fig, ax: (bool(ax.get_title().strip()), 's' in ax.get_xlabel().lower(), 'c' in ax.get_ylabel().lower(), any(l.get_visible() for l in ax.get_xgridlines() + ax.get_ygridlines()), ax.get_legend() is not None and len(ax.get_legend().get_texts()) >= 2, len(ax.lines) == 2, __import__('matplotlib.pyplot').pyplot.close(fig))[:6])(*build_temp_plot([0, 1, 2], [20.0, 30.0, 40.0], 35.0))"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Has title, unit labels, grid, legend, and 2 lines",
            "expr": "(lambda fig, ax: (bool(ax.get_title().strip()), 's' in ax.get_xlabel().lower(), 'c' in ax.get_ylabel().lower(), any(l.get_visible() for l in ax.get_xgridlines() + ax.get_ygridlines()), ax.get_legend() is not None and len(ax.get_legend().get_texts()) >= 2, len(ax.lines) == 2, __import__('matplotlib.pyplot').pyplot.close(fig))[:6])(*build_temp_plot([0, 1, 2], [20.0, 30.0, 40.0], 35.0))"
          }
        ]
      }
    },
    {
      "id": "cp2-w08-code-bar-summary",
      "course_id": "cp2",
      "week": 8,
      "w": 8,
      "topic": "cp2_w08_matplotlib",
      "topicId": "cp2_w08_matplotlib",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "activity_type": "code",
      "activity_family": "code",
      "title": "Build a Per-Sensor Bar Summary Chart",
      "skills": [
        "matplotlib"
      ],
      "part": "CORE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w08-code-line-standard"
      ],
      "review_prerequisites": [
        "cp1:dicts",
        "cp1:functions"
      ],
      "hints": [
        "Extract `sensors = list(summary.keys())` and `means = list(summary.values())`.",
        "Call `ax.bar(sensors, means)`, set title, x-label, y-label, and `ax.grid(True, axis='y')` (or `ax.grid(True)`), then return `(fig, ax)`."
      ],
      "story": "Visualize average temperatures across multiple factory sensors from a `{sensor_id: mean_c}` summary dictionary.",
      "mode": "function",
      "fn": "build_sensor_bar",
      "prompt": "Write `build_sensor_bar(summary)` where `summary` is a dict mapping `sensor_id -> mean_value`.\n\n- Create `fig, ax = plt.subplots()` and plot `ax.bar(list(summary.keys()), list(summary.values()))`.\n- Set a non-empty title, x-label, y-label, and enable grid (`ax.grid(True)` or `ax.grid(True, axis='y')`).\n- Return `(fig, ax)`.",
      "task": "Write `build_sensor_bar(summary)` where `summary` is a dict mapping `sensor_id -> mean_value`.\n\n- Create `fig, ax = plt.subplots()` and plot `ax.bar(list(summary.keys()), list(summary.values()))`.\n- Set a non-empty title, x-label, y-label, and enable grid (`ax.grid(True)` or `ax.grid(True, axis='y')`).\n- Return `(fig, ax)`.",
      "starter": "import matplotlib.pyplot as plt\n\ndef build_sensor_bar(summary):\n    pass\n",
      "starter_code": "import matplotlib.pyplot as plt\n\ndef build_sensor_bar(summary):\n    pass\n",
      "examples": [
        {
          "call": "(lambda fig, ax: (len(ax.patches), [round(float(p.get_height()), 1) for p in ax.patches]))(*build_sensor_bar({'S1': 24.5, 'S2': 61.0}))",
          "out": "(2, [24.5, 61.0])"
        }
      ],
      "tests": [
        {
          "name": "Creates labeled bar chart with matching heights",
          "expr": "(lambda fig, ax: (len(ax.patches), [round(float(p.get_height()), 1) for p in ax.patches], bool(ax.get_title().strip()), bool(ax.get_xlabel().strip()), bool(ax.get_ylabel().strip()), any(l.get_visible() for l in ax.get_xgridlines() + ax.get_ygridlines()), __import__('matplotlib.pyplot').pyplot.close(fig))[:6])(*build_sensor_bar({'S1': 24.5, 'S2': 61.0, 'S3': 45.0}))"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Creates labeled bar chart with matching heights",
            "expr": "(lambda fig, ax: (len(ax.patches), [round(float(p.get_height()), 1) for p in ax.patches], bool(ax.get_title().strip()), bool(ax.get_xlabel().strip()), bool(ax.get_ylabel().strip()), any(l.get_visible() for l in ax.get_xgridlines() + ax.get_ygridlines()), __import__('matplotlib.pyplot').pyplot.close(fig))[:6])(*build_sensor_bar({'S1': 24.5, 'S2': 61.0, 'S3': 45.0}))"
          }
        ]
      }
    },
    {
      "id": "cp2-w08-bug-plot-audit",
      "course_id": "cp2",
      "week": 8,
      "w": 8,
      "topic": "cp2_w08_matplotlib",
      "topicId": "cp2_w08_matplotlib",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "activity_type": "bug",
      "activity_family": "bug",
      "title": "Audit & Fix Missing Labels and Legend",
      "skills": [
        "matplotlib"
      ],
      "part": "CORE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w08-code-line-standard"
      ],
      "review_prerequisites": [
        "cp1:functions"
      ],
      "hints": [
        "Both `ax.plot(...)` calls are missing `label=...` arguments, leaving the legend completely empty!",
        "Use `ax.set_title(...)` instead of global `plt.title(...)`, and include units (`'RPM'`) in `ax.set_ylabel(...)`."
      ],
      "story": "A teammate's RPM comparison plot fails figure review: the legend is empty, the y-axis has no `'RPM'` unit, and it uses global `plt.title(...)` instead of `ax.set_title(...)`.",
      "mode": "function",
      "fn": "build_rpm_plot",
      "prompt": "Fix `build_rpm_plot(t_s, raw_rpm, clean_rpm)` so it:\n- Passes `label=` to both `ax.plot(...)` calls so the legend displays both series.\n- Sets title via `ax.set_title(...)`.\n- Includes `'s'` in `ax.set_xlabel(...)` and `'RPM'` in `ax.set_ylabel(...)`.\n- Enables `ax.grid(True)` and `ax.legend()`, returning `(fig, ax)`.",
      "symptom": "wrong output",
      "buggy": "import matplotlib.pyplot as plt\n\ndef build_rpm_plot(t_s, raw_rpm, clean_rpm):\n    fig, ax = plt.subplots()\n    ax.plot(t_s, raw_rpm)\n    ax.plot(t_s, clean_rpm)\n    plt.title('Spindle Speed')\n    ax.set_xlabel('Time (s)')\n    ax.grid(True)\n    ax.legend()\n    return (fig, ax)\n",
      "code": "import matplotlib.pyplot as plt\n\ndef build_rpm_plot(t_s, raw_rpm, clean_rpm):\n    fig, ax = plt.subplots()\n    ax.plot(t_s, raw_rpm)\n    ax.plot(t_s, clean_rpm)\n    plt.title('Spindle Speed')\n    ax.set_xlabel('Time (s)')\n    ax.grid(True)\n    ax.legend()\n    return (fig, ax)\n",
      "starter_code": "import matplotlib.pyplot as plt\n\ndef build_rpm_plot(t_s, raw_rpm, clean_rpm):\n    fig, ax = plt.subplots()\n    ax.plot(t_s, raw_rpm)\n    ax.plot(t_s, clean_rpm)\n    plt.title('Spindle Speed')\n    ax.set_xlabel('Time (s)')\n    ax.grid(True)\n    ax.legend()\n    return (fig, ax)\n",
      "tests": [
        {
          "name": "Legend has 2 labeled curves and y-label includes RPM",
          "expr": "(lambda fig, ax: (bool(ax.get_title().strip()), 's' in ax.get_xlabel().lower(), 'rpm' in ax.get_ylabel().lower(), ax.get_legend() is not None and len(ax.get_legend().get_texts()) == 2, len(ax.lines) == 2, __import__('matplotlib.pyplot').pyplot.close(fig))[:5])(*build_rpm_plot([0, 1, 2], [1200, 1250, 1210], [1205, 1220, 1215]))"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Legend has 2 labeled curves and y-label includes RPM",
            "expr": "(lambda fig, ax: (bool(ax.get_title().strip()), 's' in ax.get_xlabel().lower(), 'rpm' in ax.get_ylabel().lower(), ax.get_legend() is not None and len(ax.get_legend().get_texts()) == 2, len(ax.lines) == 2, __import__('matplotlib.pyplot').pyplot.close(fig))[:5])(*build_rpm_plot([0, 1, 2], [1200, 1250, 1210], [1205, 1220, 1215]))"
          }
        ]
      }
    },
    {
      "id": "cp2-w08-predict-subplots-grid",
      "course_id": "cp2",
      "week": 8,
      "w": 8,
      "topic": "cp2_w08_matplotlib",
      "topicId": "cp2_w08_matplotlib",
      "difficulty": 1,
      "diff": 1,
      "difficultyLabel": "basic",
      "activity_type": "predict",
      "activity_family": "quiz",
      "title": "Predict Subplot Grid Shape & sharex",
      "skills": [
        "matplotlib"
      ],
      "part": "PRACTICE",
      "estimated_minutes": 10,
      "prerequisites": [
        "cp2-w08-code-line-standard"
      ],
      "review_prerequisites": [
        "cp1:lists"
      ],
      "hints": [
        "`plt.subplots(nrows, ncols)` creates `nrows * ncols` Axes arranged in a 2D NumPy array of shape `(nrows, ncols)`.",
        "`sharex=True` aligns the x-axis scale across stacked panels and hides redundant inner tick labels."
      ],
      "kind": "predict",
      "q": "You call `fig, axes = plt.subplots(2, 3, sharex=True)` to monitor 6 robot joints. How many panels are created, what is `axes.shape`, and what does `sharex=True` do?",
      "prompt": "You call `fig, axes = plt.subplots(2, 3, sharex=True)` to monitor 6 robot joints. How many panels are created, what is `axes.shape`, and what does `sharex=True` do?",
      "code": "",
      "starter_code": "",
      "options": [
        "6 panels, `axes.shape == (2, 3)`, and stacked panels share one aligned x-axis scale without duplicate inner x-tick labels",
        "5 panels, `axes.shape == (3, 2)`, and all y-axes become locked together",
        "6 panels, `axes.shape == (6,)`, and `sharex=True` deletes the bottom x-axis label",
        "2 panels, `axes.shape == (2,)`, and `sharex=True` saves 3 PNG files"
      ],
      "grader": {
        "rpc": "grade_quiz_answer",
        "mode": "quiz",
        "harness": false
      }
    },
    {
      "id": "cp2-w08-code-scatter-cal",
      "course_id": "cp2",
      "week": 8,
      "w": 8,
      "topic": "cp2_w08_matplotlib",
      "topicId": "cp2_w08_matplotlib",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "activity_type": "code",
      "activity_family": "code",
      "title": "Build a Load-Cell Calibration Scatter Plot",
      "skills": [
        "matplotlib"
      ],
      "part": "PRACTICE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w08-code-line-standard"
      ],
      "review_prerequisites": [
        "cp1:lists",
        "cp1:functions"
      ],
      "hints": [
        "Call `ax.scatter(mass_kg, volts)` on `fig, ax = plt.subplots()`.",
        "Include `'kg'` in `ax.set_xlabel(...)` and `'V'` in `ax.set_ylabel(...)`, plus title and grid."
      ],
      "story": "Plot discrete calibration measurements of known reference masses (`kg`) against load-cell output voltage (`V`).",
      "mode": "function",
      "fn": "build_cal_scatter",
      "prompt": "Write `build_cal_scatter(mass_kg, volts)`.\n\n- Create `fig, ax = plt.subplots()` and plot `ax.scatter(mass_kg, volts)`.\n- Set a non-empty title, x-label containing `'kg'`, y-label containing `'V'`, and `ax.grid(True)`.\n- Return `(fig, ax)`.",
      "task": "Write `build_cal_scatter(mass_kg, volts)`.\n\n- Create `fig, ax = plt.subplots()` and plot `ax.scatter(mass_kg, volts)`.\n- Set a non-empty title, x-label containing `'kg'`, y-label containing `'V'`, and `ax.grid(True)`.\n- Return `(fig, ax)`.",
      "starter": "import matplotlib.pyplot as plt\n\ndef build_cal_scatter(mass_kg, volts):\n    pass\n",
      "starter_code": "import matplotlib.pyplot as plt\n\ndef build_cal_scatter(mass_kg, volts):\n    pass\n",
      "examples": [
        {
          "call": "(lambda fig, ax: (len(ax.collections), len(ax.collections[0].get_offsets())))(*build_cal_scatter([0.0, 1.0, 2.0], [0.1, 1.1, 2.1]))",
          "out": "(1, 3)"
        }
      ],
      "tests": [
        {
          "name": "Scatter points, units (kg, V), title, and grid present",
          "expr": "(lambda fig, ax: (len(ax.collections) >= 1 and len(ax.collections[0].get_offsets()) == 4, bool(ax.get_title().strip()), 'kg' in ax.get_xlabel().lower(), 'v' in ax.get_ylabel().lower(), any(l.get_visible() for l in ax.get_xgridlines() + ax.get_ygridlines()), __import__('matplotlib.pyplot').pyplot.close(fig))[:5])(*build_cal_scatter([0.0, 1.0, 2.0, 5.0], [0.05, 1.02, 2.01, 4.98]))"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Scatter points, units (kg, V), title, and grid present",
            "expr": "(lambda fig, ax: (len(ax.collections) >= 1 and len(ax.collections[0].get_offsets()) == 4, bool(ax.get_title().strip()), 'kg' in ax.get_xlabel().lower(), 'v' in ax.get_ylabel().lower(), any(l.get_visible() for l in ax.get_xgridlines() + ax.get_ygridlines()), __import__('matplotlib.pyplot').pyplot.close(fig))[:5])(*build_cal_scatter([0.0, 1.0, 2.0, 5.0], [0.05, 1.02, 2.01, 4.98]))"
          }
        ]
      }
    },
    {
      "id": "cp2-w08-dec-output-stage",
      "course_id": "cp2",
      "week": 8,
      "w": 8,
      "topic": "cp2_w08_matplotlib",
      "topicId": "cp2_w08_matplotlib",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "activity_type": "decompose",
      "activity_family": "decompose",
      "title": "Structure the Output Plotting Stage",
      "skills": [
        "matplotlib",
        "decomposition"
      ],
      "part": "PRACTICE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w08-concept-five-elements"
      ],
      "review_prerequisites": [
        "cp1:functions"
      ],
      "hints": [
        "Keep Read/Clean logic completely outside the plotting helper — plotting receives already-cleaned data.",
        "Always save with `fig.savefig(...)` BEFORE calling `plt.show()`."
      ],
      "story": "Your sensor pipeline's Output stage builds and saves a diagnostic plot without mixing cleaning logic into plotting code.",
      "kind": "decompose",
      "prompt": "Order the 5 steps of a clean Output-stage plotting function from first to last (exclude the 2 decoy steps).",
      "pool": [
        "Receive already-cleaned and computed series as function parameters",
        "Create explicit figure and axes with fig, ax = plt.subplots()",
        "Draw the data series and any threshold axhline with clear labels",
        "Apply title, x/y labels with units, grid, and legend on ax",
        "Save the figure with fig.savefig() before calling plt.show() or closing",
        "Parse raw CSV files and remove NaN outliers inside the plotting function",
        "Call plt.show() first and then call fig.savefig() afterward"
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
      "id": "cp2-w08-code-two-panel",
      "course_id": "cp2",
      "week": 8,
      "w": 8,
      "topic": "cp2_w08_matplotlib",
      "topicId": "cp2_w08_matplotlib",
      "difficulty": 3,
      "diff": 3,
      "difficultyLabel": "challenging",
      "activity_type": "code",
      "activity_family": "code",
      "title": "Two-Panel Signal & Histogram Dashboard",
      "skills": [
        "matplotlib"
      ],
      "part": "CHALLENGE",
      "estimated_minutes": 20,
      "prerequisites": [
        "cp2-w08-code-line-standard",
        "cp2-w08-predict-subplots-grid"
      ],
      "review_prerequisites": [
        "cp1:lists",
        "cp1:functions"
      ],
      "hints": [
        "Create `fig, (ax1, ax2) = plt.subplots(1, 2)`.",
        "On `ax1`, plot both `raw` and `clean` vs `t_s` with labels + legend; on `ax2`, call `ax2.hist(clean, bins=5)`. Give BOTH axes titles, x/y labels, and grids."
      ],
      "story": "Build a reusable two-panel diagnostic figure comparing raw vs cleaned time traces on the left and the cleaned value distribution on the right.",
      "mode": "function",
      "fn": "build_diagnostic_panels",
      "prompt": "Write `build_diagnostic_panels(t_s, raw, clean)`.\n\n- Create `fig, (ax1, ax2) = plt.subplots(1, 2)`.\n- Left panel (`ax1`): line plots of `raw` and `clean` against `t_s` with `label=` arguments, title, x/y labels, grid, and legend.\n- Right panel (`ax2`): `ax2.hist(clean, bins=5)` with title, x/y labels, and grid.\n- Return `(fig, (ax1, ax2))`.",
      "task": "Write `build_diagnostic_panels(t_s, raw, clean)`.\n\n- Create `fig, (ax1, ax2) = plt.subplots(1, 2)`.\n- Left panel (`ax1`): line plots of `raw` and `clean` against `t_s` with `label=` arguments, title, x/y labels, grid, and legend.\n- Right panel (`ax2`): `ax2.hist(clean, bins=5)` with title, x/y labels, and grid.\n- Return `(fig, (ax1, ax2))`.",
      "starter": "import matplotlib.pyplot as plt\n\ndef build_diagnostic_panels(t_s, raw, clean):\n    pass\n",
      "starter_code": "import matplotlib.pyplot as plt\n\ndef build_diagnostic_panels(t_s, raw, clean):\n    pass\n",
      "examples": [
        {
          "call": "(lambda fig, axs: (len(axs), len(axs[0].lines), len(axs[1].patches)))(*build_diagnostic_panels([0, 1, 2, 3], [20, 99, 22, 21], [20, 22, 22, 21]))",
          "out": "(2, 2, 5)"
        }
      ],
      "tests": [
        {
          "name": "Two labeled panels with 2 lines on ax1 and histogram on ax2",
          "expr": "(lambda fig, axs: (len(axs) == 2, len(axs[0].lines) == 2, axs[0].get_legend() is not None and len(axs[0].get_legend().get_texts()) >= 2, len(axs[1].patches) >= 1 and sum(int(round(p.get_height())) for p in axs[1].patches) == 4, bool(axs[0].get_title().strip()) and bool(axs[1].get_title().strip()), bool(axs[0].get_xlabel().strip()) and bool(axs[0].get_ylabel().strip()) and bool(axs[1].get_xlabel().strip()) and bool(axs[1].get_ylabel().strip()), __import__('matplotlib.pyplot').pyplot.close(fig))[:6])(*build_diagnostic_panels([0, 1, 2, 3], [20.0, 95.0, 22.0, 21.0], [20.0, 22.0, 22.0, 21.0]))"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Two labeled panels with 2 lines on ax1 and histogram on ax2",
            "expr": "(lambda fig, axs: (len(axs) == 2, len(axs[0].lines) == 2, axs[0].get_legend() is not None and len(axs[0].get_legend().get_texts()) >= 2, len(axs[1].patches) >= 1 and sum(int(round(p.get_height())) for p in axs[1].patches) == 4, bool(axs[0].get_title().strip()) and bool(axs[1].get_title().strip()), bool(axs[0].get_xlabel().strip()) and bool(axs[0].get_ylabel().strip()) and bool(axs[1].get_xlabel().strip()) and bool(axs[1].get_ylabel().strip()), __import__('matplotlib.pyplot').pyplot.close(fig))[:6])(*build_diagnostic_panels([0, 1, 2, 3], [20.0, 95.0, 22.0, 21.0], [20.0, 22.0, 22.0, 21.0]))"
          }
        ]
      }
    },
    {
      "id": "cp2-w08-code-outlier-overlay",
      "course_id": "cp2",
      "week": 8,
      "w": 8,
      "topic": "cp2_w08_matplotlib",
      "topicId": "cp2_w08_matplotlib",
      "difficulty": 3,
      "diff": 3,
      "difficultyLabel": "challenging",
      "activity_type": "code",
      "activity_family": "code",
      "title": "Signal Plot with Outlier Overlay & Bounds",
      "skills": [
        "matplotlib",
        "numpy_vec"
      ],
      "part": "CHALLENGE",
      "estimated_minutes": 20,
      "prerequisites": [
        "cp2-w08-code-scatter-cal"
      ],
      "review_prerequisites": [
        "cp1:lists",
        "cp1:conditionals"
      ],
      "hints": [
        "Filter outlier pairs `(t, v)` where `v < lo or v > hi` (using NumPy mask or loop).",
        "Plot `ax.plot(t_s, vals, label='Signal')`, `ax.scatter(out_t, out_v, color='red', label='Outliers')`, `ax.axhline(lo, ...)`, and `ax.axhline(hi, ...)`."
      ],
      "story": "Overlay red scatter markers on top of a sensor time trace to highlight every reading outside `[lo, hi]`, alongside both horizontal limit lines.",
      "mode": "function",
      "fn": "build_outlier_plot",
      "prompt": "Write `build_outlier_plot(t_s, vals, lo, hi)`.\n\n- Create `fig, ax = plt.subplots()`.\n- Plot the signal line `ax.plot(t_s, vals, label='Signal')`.\n- Overlay scatter markers `ax.scatter(out_t, out_v, label='Outliers')` for points strictly outside `[lo, hi]` (`v < lo` or `v > hi`).\n- Add horizontal threshold lines at `lo` and `hi` using `ax.axhline`.\n- Set title, x-label, y-label, `ax.grid(True)`, and `ax.legend()`. Return `(fig, ax)`.",
      "task": "Write `build_outlier_plot(t_s, vals, lo, hi)`.\n\n- Create `fig, ax = plt.subplots()`.\n- Plot the signal line `ax.plot(t_s, vals, label='Signal')`.\n- Overlay scatter markers `ax.scatter(out_t, out_v, label='Outliers')` for points strictly outside `[lo, hi]` (`v < lo` or `v > hi`).\n- Add horizontal threshold lines at `lo` and `hi` using `ax.axhline`.\n- Set title, x-label, y-label, `ax.grid(True)`, and `ax.legend()`. Return `(fig, ax)`.",
      "starter": "import matplotlib.pyplot as plt\n\ndef build_outlier_plot(t_s, vals, lo, hi):\n    pass\n",
      "starter_code": "import matplotlib.pyplot as plt\n\ndef build_outlier_plot(t_s, vals, lo, hi):\n    pass\n",
      "examples": [
        {
          "call": "(lambda fig, ax: (len(ax.lines), len(ax.collections[0].get_offsets())))(*build_outlier_plot([0, 1, 2, 3], [20.0, 120.0, 30.0, -5.0], 0.0, 100.0))",
          "out": "(3, 2)"
        }
      ],
      "tests": [
        {
          "name": "3 lines (signal + lo + hi), 2 outlier scatter points, legend & labels",
          "expr": "(lambda fig, ax: (len(ax.lines) == 3, len(ax.collections) >= 1 and len(ax.collections[0].get_offsets()) == 2, bool(ax.get_title().strip()), bool(ax.get_xlabel().strip()) and bool(ax.get_ylabel().strip()), ax.get_legend() is not None and len(ax.get_legend().get_texts()) >= 2, any(l.get_visible() for l in ax.get_xgridlines() + ax.get_ygridlines()), __import__('matplotlib.pyplot').pyplot.close(fig))[:6])(*build_outlier_plot([0, 1, 2, 3], [20.0, 120.0, 30.0, -5.0], 0.0, 100.0))"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "3 lines (signal + lo + hi), 2 outlier scatter points, legend & labels",
            "expr": "(lambda fig, ax: (len(ax.lines) == 3, len(ax.collections) >= 1 and len(ax.collections[0].get_offsets()) == 2, bool(ax.get_title().strip()), bool(ax.get_xlabel().strip()) and bool(ax.get_ylabel().strip()), ax.get_legend() is not None and len(ax.get_legend().get_texts()) >= 2, any(l.get_visible() for l in ax.get_xgridlines() + ax.get_ygridlines()), __import__('matplotlib.pyplot').pyplot.close(fig))[:6])(*build_outlier_plot([0, 1, 2, 3], [20.0, 120.0, 30.0, -5.0], 0.0, 100.0))"
          }
        ]
      }
    },
    {
      "id": "cp2-w08-chk",
      "course_id": "cp2",
      "week": 8,
      "w": 8,
      "topic": "cp2_w08_matplotlib",
      "topicId": "cp2_w08_matplotlib",
      "part": "CHECKPOINT",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 15,
      "activity_type": "checkpoint",
      "activity_family": "checkpoint",
      "title": "Week 8 Checkpoint · Matplotlib Output Stage",
      "prompt": "Complete Week 8 Checkpoint. All items are graded on the server.",
      "starter_code": "",
      "randomized": true,
      "variant_count": 3,
      "skills": [
        "matplotlib"
      ],
      "prerequisites": [
        "cp2_w07_numpy"
      ],
      "review_prerequisites": [],
      "variants": [
        {
          "variant_index": 0,
          "label": "Variant A",
          "items": [
            {
              "id": "cp2-w08-chk-v0-q1",
              "course_id": "cp2",
              "week": 8,
              "w": 8,
              "topic": "cp2_w08_matplotlib",
              "topicId": "cp2_w08_matplotlib",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "title": "Best Chart for Calibration Pairs",
              "skills": [
                "matplotlib"
              ],
              "kind": "concept",
              "q": "You measured discrete `(mass_kg, output_volts)` calibration pairs on a load cell. Which chart type best shows the relationship between those two continuous measurements?",
              "prompt": "You measured discrete `(mass_kg, output_volts)` calibration pairs on a load cell. Which chart type best shows the relationship between those two continuous measurements?",
              "options": [
                "Scatter plot (`ax.scatter`)",
                "Bar chart (`ax.bar`)",
                "Histogram (`ax.hist`)",
                "Pie chart (`ax.pie`)"
              ],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "cp2-w08-chk-v0-q2",
              "course_id": "cp2",
              "week": 8,
              "w": 8,
              "topic": "cp2_w08_matplotlib",
              "topicId": "cp2_w08_matplotlib",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "title": "Correct savefig vs show Order",
              "skills": [
                "matplotlib"
              ],
              "kind": "concept",
              "q": "Why did a student's saved `motor_plot.png` come out completely blank white even though the plot looked great on screen?",
              "prompt": "Why did a student's saved `motor_plot.png` come out completely blank white even though the plot looked great on screen?",
              "options": [
                "They called `plt.show()` BEFORE `fig.savefig('motor_plot.png')`, clearing the figure first",
                "They forgot to import `numpy` before calling `fig.savefig`",
                "`fig.savefig` only works for bar charts, not line plots",
                "They enabled `ax.grid(True)` before saving"
              ],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "cp2-w08-chk-v0-c1",
              "course_id": "cp2",
              "week": 8,
              "w": 8,
              "topic": "cp2_w08_matplotlib",
              "topicId": "cp2_w08_matplotlib",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "code",
              "activity_family": "code",
              "title": "Reusable Axes Style Helper",
              "skills": [
                "matplotlib"
              ],
              "mode": "function",
              "fn": "apply_plot_style",
              "prompt": "Write `apply_plot_style(ax, title, xlabel, ylabel)` that sets `ax.set_title(title)`, `ax.set_xlabel(xlabel)`, `ax.set_ylabel(ylabel)`, turns on `ax.grid(True)`, and returns `ax`.",
              "task": "Write `apply_plot_style(ax, title, xlabel, ylabel)` that sets `ax.set_title(title)`, `ax.set_xlabel(xlabel)`, `ax.set_ylabel(ylabel)`, turns on `ax.grid(True)`, and returns `ax`.",
              "starter": "import matplotlib.pyplot as plt\n\ndef apply_plot_style(ax, title, xlabel, ylabel):\n    pass\n",
              "starter_code": "import matplotlib.pyplot as plt\n\ndef apply_plot_style(ax, title, xlabel, ylabel):\n    pass\n",
              "tests": [
                {
                  "name": "Applies title, x/y labels, and grid to Axes",
                  "expr": "(lambda fig, ax: (apply_plot_style(ax, 'Torque', 'Time (s)', 'Torque (Nm)'), (ax.get_title(), ax.get_xlabel(), ax.get_ylabel(), any(l.get_visible() for l in ax.get_xgridlines() + ax.get_ygridlines())), __import__('matplotlib.pyplot').pyplot.close(fig))[1])(*__import__('matplotlib.pyplot').pyplot.subplots())"
                }
              ],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Applies title, x/y labels, and grid to Axes",
                    "expr": "(lambda fig, ax: (apply_plot_style(ax, 'Torque', 'Time (s)', 'Torque (Nm)'), (ax.get_title(), ax.get_xlabel(), ax.get_ylabel(), any(l.get_visible() for l in ax.get_xgridlines() + ax.get_ygridlines())), __import__('matplotlib.pyplot').pyplot.close(fig))[1])(*__import__('matplotlib.pyplot').pyplot.subplots())"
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
              "id": "cp2-w08-chk-v1-q1",
              "course_id": "cp2",
              "week": 8,
              "w": 8,
              "topic": "cp2_w08_matplotlib",
              "topicId": "cp2_w08_matplotlib",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "predict",
              "activity_family": "quiz",
              "title": "Subplots 2x2 Panel Count",
              "skills": [
                "matplotlib"
              ],
              "kind": "predict",
              "q": "What does this `subplots` check print?",
              "prompt": "What does this `subplots` check print?",
              "code": "import matplotlib.pyplot as plt\nfig, axes = plt.subplots(2, 2)\nprint(axes.shape, axes.size)\nplt.close(fig)\n",
              "starter_code": "",
              "options": [
                "(2, 2) 4",
                "(2, 2) 2",
                "(4,) 4",
                "(1, 4) 4"
              ],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "cp2-w08-chk-v1-q2",
              "course_id": "cp2",
              "week": 8,
              "w": 8,
              "topic": "cp2_w08_matplotlib",
              "topicId": "cp2_w08_matplotlib",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "bug",
              "activity_family": "bug",
              "title": "Spot the Empty-Legend Bug",
              "skills": [
                "matplotlib"
              ],
              "story": "Click the line in `build_pressure_plot` that causes `ax.legend()` to create an empty legend with zero entries!",
              "mode": "function",
              "fn": "build_pressure_plot",
              "prompt": "Click the line in `build_pressure_plot` that causes `ax.legend()` to create an empty legend with zero entries!",
              "symptom": "wrong output",
              "buggy": "import matplotlib.pyplot as plt\n\ndef build_pressure_plot(t_s, pressure_bar):\n    fig, ax = plt.subplots()\n    ax.plot(t_s, pressure_bar)\n    ax.set_title('Hydraulic Pressure')\n    ax.set_xlabel('Time (s)')\n    ax.set_ylabel('Pressure (bar)')\n    ax.grid(True)\n    ax.legend()\n    return (fig, ax)\n",
              "code": "import matplotlib.pyplot as plt\n\ndef build_pressure_plot(t_s, pressure_bar):\n    fig, ax = plt.subplots()\n    ax.plot(t_s, pressure_bar)\n    ax.set_title('Hydraulic Pressure')\n    ax.set_xlabel('Time (s)')\n    ax.set_ylabel('Pressure (bar)')\n    ax.grid(True)\n    ax.legend()\n    return (fig, ax)\n",
              "starter_code": "import matplotlib.pyplot as plt\n\ndef build_pressure_plot(t_s, pressure_bar):\n    fig, ax = plt.subplots()\n    ax.plot(t_s, pressure_bar)\n    ax.set_title('Hydraulic Pressure')\n    ax.set_xlabel('Time (s)')\n    ax.set_ylabel('Pressure (bar)')\n    ax.grid(True)\n    ax.legend()\n    return (fig, ax)\n",
              "tests": [
                {
                  "name": "Legend contains at least 1 labeled series",
                  "expr": "(lambda fig, ax: (ax.get_legend() is not None and len(ax.get_legend().get_texts()) >= 1, len(ax.lines) == 1, __import__('matplotlib.pyplot').pyplot.close(fig))[:2])(*build_pressure_plot([0, 1, 2], [4.0, 4.2, 4.1]))"
                }
              ],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Legend contains at least 1 labeled series",
                    "expr": "(lambda fig, ax: (ax.get_legend() is not None and len(ax.get_legend().get_texts()) >= 1, len(ax.lines) == 1, __import__('matplotlib.pyplot').pyplot.close(fig))[:2])(*build_pressure_plot([0, 1, 2], [4.0, 4.2, 4.1]))"
                  }
                ]
              }
            },
            {
              "id": "cp2-w08-chk-v1-c1",
              "course_id": "cp2",
              "week": 8,
              "w": 8,
              "topic": "cp2_w08_matplotlib",
              "topicId": "cp2_w08_matplotlib",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "code",
              "activity_family": "code",
              "title": "Build a Labeled Histogram Figure",
              "skills": [
                "matplotlib"
              ],
              "mode": "function",
              "fn": "build_hist_figure",
              "prompt": "Write `build_hist_figure(vals, bins=10)` creating `fig, ax = plt.subplots()`, plotting `ax.hist(vals, bins=bins)`, setting a non-empty title, x-label, y-label, and grid, and returning `(fig, ax)`.",
              "task": "Write `build_hist_figure(vals, bins=10)` creating `fig, ax = plt.subplots()`, plotting `ax.hist(vals, bins=bins)`, setting a non-empty title, x-label, y-label, and grid, and returning `(fig, ax)`.",
              "starter": "import matplotlib.pyplot as plt\n\ndef build_hist_figure(vals, bins=10):\n    pass\n",
              "starter_code": "import matplotlib.pyplot as plt\n\ndef build_hist_figure(vals, bins=10):\n    pass\n",
              "tests": [
                {
                  "name": "Histogram bars sum to sample count with labels and grid",
                  "expr": "(lambda fig, ax: (len(ax.patches) == 5, sum(int(round(p.get_height())) for p in ax.patches) == 6, bool(ax.get_title().strip()), bool(ax.get_xlabel().strip()) and bool(ax.get_ylabel().strip()), any(l.get_visible() for l in ax.get_xgridlines() + ax.get_ygridlines()), __import__('matplotlib.pyplot').pyplot.close(fig))[:5])(*build_hist_figure([1, 2, 2, 3, 4, 5], bins=5))"
                }
              ],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Histogram bars sum to sample count with labels and grid",
                    "expr": "(lambda fig, ax: (len(ax.patches) == 5, sum(int(round(p.get_height())) for p in ax.patches) == 6, bool(ax.get_title().strip()), bool(ax.get_xlabel().strip()) and bool(ax.get_ylabel().strip()), any(l.get_visible() for l in ax.get_xgridlines() + ax.get_ygridlines()), __import__('matplotlib.pyplot').pyplot.close(fig))[:5])(*build_hist_figure([1, 2, 2, 3, 4, 5], bins=5))"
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
              "id": "cp2-w08-chk-v2-q1",
              "course_id": "cp2",
              "week": 8,
              "w": 8,
              "topic": "cp2_w08_matplotlib",
              "topicId": "cp2_w08_matplotlib",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "title": "Isolating Plot Functions from Cleaning",
              "skills": [
                "matplotlib"
              ],
              "kind": "concept",
              "q": "Why should `plot_temperature(t_s, clean_temps)` NOT clean raw CSV strings or remove outliers inside its body?",
              "prompt": "Why should `plot_temperature(t_s, clean_temps)` NOT clean raw CSV strings or remove outliers inside its body?",
              "options": [
                "Keeping Clean/Compute separate from Output makes data functions easy to unit-test with `assert` and lets one plot function work on any cleaned input",
                "Because Matplotlib forbids `if` statements inside functions that call `ax.plot`",
                "Because CSV files cannot be imported in the same script as Matplotlib",
                "Because `ax.plot` automatically removes `-999.0` sentinels"
              ],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "cp2-w08-chk-v2-q2",
              "course_id": "cp2",
              "week": 8,
              "w": 8,
              "topic": "cp2_w08_matplotlib",
              "topicId": "cp2_w08_matplotlib",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "title": "Drawing a Horizontal Alarm Threshold",
              "skills": [
                "matplotlib"
              ],
              "kind": "concept",
              "q": "Which Matplotlib `Axes` method draws a full-width horizontal reference line at `y = 80.0` (e.g., motor thermal trip limit)?",
              "prompt": "Which Matplotlib `Axes` method draws a full-width horizontal reference line at `y = 80.0` (e.g., motor thermal trip limit)?",
              "options": [
                "`ax.axhline(80.0, linestyle='--', label='Trip Limit')`",
                "`ax.axvline(80.0, linestyle='--', label='Trip Limit')`",
                "`ax.set_ylim(80.0)`",
                "`ax.bar(80.0, 80.0)`"
              ],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "cp2-w08-chk-v2-c1",
              "course_id": "cp2",
              "week": 8,
              "w": 8,
              "topic": "cp2_w08_matplotlib",
              "topicId": "cp2_w08_matplotlib",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "code",
              "activity_family": "code",
              "title": "Build a Dual Raw-vs-Clean Line Plot",
              "skills": [
                "matplotlib"
              ],
              "mode": "function",
              "fn": "build_dual_line_plot",
              "prompt": "Write `build_dual_line_plot(t_s, raw, clean)` plotting both `raw` and `clean` against `t_s` on `fig, ax = plt.subplots()` with `label=` arguments, title, x/y labels, grid, and legend. Return `(fig, ax)`.",
              "task": "Write `build_dual_line_plot(t_s, raw, clean)` plotting both `raw` and `clean` against `t_s` on `fig, ax = plt.subplots()` with `label=` arguments, title, x/y labels, grid, and legend. Return `(fig, ax)`.",
              "starter": "import matplotlib.pyplot as plt\n\ndef build_dual_line_plot(t_s, raw, clean):\n    pass\n",
              "starter_code": "import matplotlib.pyplot as plt\n\ndef build_dual_line_plot(t_s, raw, clean):\n    pass\n",
              "tests": [
                {
                  "name": "Plots 2 labeled curves with legend, title, labels, and grid",
                  "expr": "(lambda fig, ax: (len(ax.lines) == 2, ax.get_legend() is not None and len(ax.get_legend().get_texts()) == 2, bool(ax.get_title().strip()), bool(ax.get_xlabel().strip()) and bool(ax.get_ylabel().strip()), any(l.get_visible() for l in ax.get_xgridlines() + ax.get_ygridlines()), __import__('matplotlib.pyplot').pyplot.close(fig))[:5])(*build_dual_line_plot([0, 1, 2], [10.0, 99.0, 12.0], [10.0, 11.0, 12.0]))"
                }
              ],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Plots 2 labeled curves with legend, title, labels, and grid",
                    "expr": "(lambda fig, ax: (len(ax.lines) == 2, ax.get_legend() is not None and len(ax.get_legend().get_texts()) == 2, bool(ax.get_title().strip()), bool(ax.get_xlabel().strip()) and bool(ax.get_ylabel().strip()), any(l.get_visible() for l in ax.get_xgridlines() + ax.get_ygridlines()), __import__('matplotlib.pyplot').pyplot.close(fig))[:5])(*build_dual_line_plot([0, 1, 2], [10.0, 99.0, 12.0], [10.0, 11.0, 12.0]))"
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
      "id": "cp2-w09-concept-float-except",
      "course_id": "cp2",
      "week": 9,
      "w": 9,
      "topic": "cp2_w09_testing",
      "topicId": "cp2_w09_testing",
      "difficulty": 1,
      "diff": 1,
      "difficultyLabel": "basic",
      "activity_type": "concept",
      "activity_family": "quiz",
      "title": "Float Tolerance & Specific Exceptions in Tests",
      "skills": [
        "assert_test"
      ],
      "part": "CORE",
      "estimated_minutes": 10,
      "prerequisites": [
        "cp2_w03_modular",
        "cp2_w06_clean"
      ],
      "review_prerequisites": [
        "cp1:files",
        "cp1:functions"
      ],
      "hints": [
        "In IEEE-754 binary floating point, `0.1 + 0.2` is `0.30000000000000004`, not exact `0.3`.",
        "A bare `except: pass` swallows typos like `NameError` AND silently passes even when the expected `ValueError` never happened!"
      ],
      "kind": "concept",
      "q": "Why should tests use `math.isclose(0.1 + 0.2, 0.3)` instead of `==`, AND why is bare `except: pass` dangerous when testing error handling?",
      "prompt": "Why should tests use `math.isclose(0.1 + 0.2, 0.3)` instead of `==`, AND why is bare `except: pass` dangerous when testing error handling?",
      "code": "import math\nprint(0.1 + 0.2 == 0.3, math.isclose(0.1 + 0.2, 0.3))\n",
      "starter_code": "",
      "options": [
        "Binary floats have tiny representation rounding errors (`math.isclose` checks tolerance), and bare `except: pass` hides bugs like `NameError` or missing exceptions",
        "`==` raises a `SyntaxError` on floats, and bare `except:` only catches `ValueError`",
        "`math.isclose` truncates floats to integers, and bare `except: pass` makes tests run faster",
        "`0.1 + 0.2 == 0.3` is always `True` in Python 3, so `math.isclose` is only for NumPy"
      ],
      "grader": {
        "rpc": "grade_quiz_answer",
        "mode": "quiz",
        "harness": false
      }
    },
    {
      "id": "cp2-w09-tests-clamp-edges",
      "course_id": "cp2",
      "week": 9,
      "w": 9,
      "topic": "cp2_w09_testing",
      "topicId": "cp2_w09_testing",
      "difficulty": 1,
      "diff": 1,
      "difficultyLabel": "basic",
      "activity_type": "write_tests",
      "activity_family": "write_tests",
      "title": "Test Normal, Boundary & Out-of-Range Clamping",
      "skills": [
        "assert_test",
        "contracts"
      ],
      "part": "CORE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w09-concept-float-except"
      ],
      "review_prerequisites": [
        "cp1:conditionals",
        "cp1:functions"
      ],
      "hints": [
        "Test four regions: inside the band (`50.0`), below `lo` (`-5.0`), above `hi` (`120.0`), and exact boundaries (`0.0` and `100.0`).",
        "Also test custom bounds like `clamp_sensor(15.0, lo=10.0, hi=20.0)`."
      ],
      "story": "Write a focused unit test suite for `clamp_sensor(val, lo=0.0, hi=100.0)` that catches swapped bounds, boundary bugs, and missing upper-bound checks.",
      "fn": "clamp_sensor",
      "signature": "clamp_sensor(val, lo=0.0, hi=100.0)",
      "prompt": "Write at least 4 `assert` statements for `clamp_sensor(val, lo=0.0, hi=100.0)`.\n\nContract:\n- Returns `lo` when `val < lo`.\n- Returns `hi` when `val > hi`.\n- Returns `val` unchanged when `lo <= val <= hi` (including exact `lo` and `hi`).\n\nYour tests must pass the reference implementation and catch all 3 hidden mutants.",
      "task": "Write at least 4 `assert` statements for `clamp_sensor(val, lo=0.0, hi=100.0)`.\n\nContract:\n- Returns `lo` when `val < lo`.\n- Returns `hi` when `val > hi`.\n- Returns `val` unchanged when `lo <= val <= hi` (including exact `lo` and `hi`).\n\nYour tests must pass the reference implementation and catch all 3 hidden mutants.",
      "contract": [
        "Values below lo clamp to lo.",
        "Values above hi clamp to hi.",
        "Values inside [lo, hi] (including exact boundaries lo and hi) return unchanged."
      ],
      "starter": "# Write at least 4 assert statements testing clamp_sensor(val, lo=0.0, hi=100.0)\nassert clamp_sensor(50.0) == 50.0\n",
      "starter_code": "# Write at least 4 assert statements testing clamp_sensor(val, lo=0.0, hi=100.0)\nassert clamp_sensor(50.0) == 50.0\n",
      "minAsserts": 4,
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "write_tests",
        "harness": true,
        "min_asserts": 4,
        "target_count": 4
      }
    },
    {
      "id": "cp2-w09-tests-divider-float",
      "course_id": "cp2",
      "week": 9,
      "w": 9,
      "topic": "cp2_w09_testing",
      "topicId": "cp2_w09_testing",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "activity_type": "write_tests",
      "activity_family": "write_tests",
      "title": "Test Voltage Divider Floats & Expected Exceptions",
      "skills": [
        "assert_test",
        "contracts"
      ],
      "part": "CORE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w09-concept-float-except"
      ],
      "review_prerequisites": [
        "cp1:functions",
        "cp1:files"
      ],
      "hints": [
        "Choose unequal resistors like `r1=1000.0, r2=3000.0` (so `r1` and `r2` aren't symmetric!) and check `math.isclose(vout, 9.0)`.",
        "Test expected `ValueError` for BOTH `r1=0, r2=0` AND a negative resistor like `r1=-100.0` using a `caught` flag."
      ],
      "story": "Test `voltage_divider(v_in, r1, r2)` using `math.isclose` for floating-point output and explicit `try/except ValueError` checks for invalid resistors.",
      "fn": "voltage_divider",
      "signature": "voltage_divider(v_in, r1, r2)",
      "prompt": "Write at least 4 `assert` statements for `voltage_divider(v_in, r1, r2)`.\n\nContract:\n- Computes `v_in * (r2 / (r1 + r2))`.\n- Raises `ValueError` if `r1 < 0`, `r2 < 0`, or `r1 + r2 == 0`.\n- Use `math.isclose(...)` for float assertions and explicit `try / except ValueError` with a flag for exception checks.\n\nYour tests must pass the reference implementation and catch all 3 hidden mutants.",
      "task": "Write at least 4 `assert` statements for `voltage_divider(v_in, r1, r2)`.\n\nContract:\n- Computes `v_in * (r2 / (r1 + r2))`.\n- Raises `ValueError` if `r1 < 0`, `r2 < 0`, or `r1 + r2 == 0`.\n- Use `math.isclose(...)` for float assertions and explicit `try / except ValueError` with a flag for exception checks.\n\nYour tests must pass the reference implementation and catch all 3 hidden mutants.",
      "contract": [
        "Returns v_in * (r2 / (r1 + r2)) (verify with math.isclose on unequal r1 != r2).",
        "Raises ValueError when r1 + r2 == 0.",
        "Raises ValueError when r1 < 0 or r2 < 0."
      ],
      "starter": "import math\n\n# Write at least 4 assert statements testing voltage_divider(v_in, r1, r2)\nassert math.isclose(voltage_divider(12.0, 1000.0, 3000.0), 9.0)\n",
      "starter_code": "import math\n\n# Write at least 4 assert statements testing voltage_divider(v_in, r1, r2)\nassert math.isclose(voltage_divider(12.0, 1000.0, 3000.0), 9.0)\n",
      "minAsserts": 4,
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "write_tests",
        "harness": true,
        "min_asserts": 4,
        "target_count": 4
      }
    },
    {
      "id": "cp2-w09-tests-clean-invariants",
      "course_id": "cp2",
      "week": 9,
      "w": 9,
      "topic": "cp2_w09_testing",
      "topicId": "cp2_w09_testing",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "activity_type": "write_tests",
      "activity_family": "write_tests",
      "title": "Test Cleaning Stage Invariants & Immutability",
      "skills": [
        "assert_test",
        "data_clean"
      ],
      "part": "CORE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w09-tests-clamp-edges"
      ],
      "review_prerequisites": [
        "cp1:dicts",
        "cp1:lists"
      ],
      "hints": [
        "Save an independent snapshot `snapshot = [dict(r) for r in raw]` before calling `clean_temp_rows(raw)` and assert `raw == snapshot` afterward.",
        "Assert row conservation `len(valid) + len(rejected) == len(raw)` and assert every valid row satisfies `lo <= row['temp_c'] <= hi`."
      ],
      "story": "Verify stage-level invariants for `clean_temp_rows(rows, lo=0.0, hi=100.0)`: row conservation, valid range bounds, and input immutability.",
      "fn": "clean_temp_rows",
      "signature": "clean_temp_rows(rows, lo=0.0, hi=100.0)",
      "prompt": "Write at least 4 invariant `assert` statements for `clean_temp_rows(rows, lo=0.0, hi=100.0)`.\n\nContract:\n- Accepts list of dicts `{'id': str, 'temp_c': str_or_float_or_None}`.\n- Returns `(valid, rejected)` where valid rows have float `'temp_c'` inside `[lo, hi]`.\n- Row conservation: `len(valid) + len(rejected) == len(rows)`.\n- Purity: caller's `rows` and every dict inside `rows` remain unchanged.\n\nYour tests must pass the reference implementation and catch all 3 hidden mutants.",
      "task": "Write at least 4 invariant `assert` statements for `clean_temp_rows(rows, lo=0.0, hi=100.0)`.\n\nContract:\n- Accepts list of dicts `{'id': str, 'temp_c': str_or_float_or_None}`.\n- Returns `(valid, rejected)` where valid rows have float `'temp_c'` inside `[lo, hi]`.\n- Row conservation: `len(valid) + len(rejected) == len(rows)`.\n- Purity: caller's `rows` and every dict inside `rows` remain unchanged.\n\nYour tests must pass the reference implementation and catch all 3 hidden mutants.",
      "contract": [
        "Row conservation holds: len(valid) + len(rejected) == len(rows).",
        "Every valid row satisfies lo <= row['temp_c'] <= hi.",
        "Caller input list and its nested row dicts are NOT mutated."
      ],
      "starter": "# Write at least 4 invariant assert statements for clean_temp_rows(rows, lo=0.0, hi=100.0)\nraw = [{'id': 'M1', 'temp_c': '25.0'}, {'id': 'M2', 'temp_c': '150.0'}, {'id': 'M3', 'temp_c': 'ERR'}]\nsnapshot = [dict(r) for r in raw]\nvalid, rejected = clean_temp_rows(raw)\nassert len(valid) + len(rejected) == len(raw)\n",
      "starter_code": "# Write at least 4 invariant assert statements for clean_temp_rows(rows, lo=0.0, hi=100.0)\nraw = [{'id': 'M1', 'temp_c': '25.0'}, {'id': 'M2', 'temp_c': '150.0'}, {'id': 'M3', 'temp_c': 'ERR'}]\nsnapshot = [dict(r) for r in raw]\nvalid, rejected = clean_temp_rows(raw)\nassert len(valid) + len(rejected) == len(raw)\n",
      "minAsserts": 4,
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "write_tests",
        "harness": true,
        "min_asserts": 4,
        "target_count": 4
      }
    },
    {
      "id": "cp2-w09-bug-bare-except-test",
      "course_id": "cp2",
      "week": 9,
      "w": 9,
      "topic": "cp2_w09_testing",
      "topicId": "cp2_w09_testing",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "activity_type": "bug",
      "activity_family": "bug",
      "title": "Fix False-Pass Exception Test Helper",
      "skills": [
        "assert_test"
      ],
      "part": "CORE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w09-concept-float-except"
      ],
      "review_prerequisites": [
        "cp1:files",
        "cp1:functions"
      ],
      "hints": [
        "Currently `return True` runs even when `fn(arg)` succeeds without raising anything!",
        "Catch ONLY `ValueError` (returning `True` inside `except ValueError:`) and return `False` if `fn(arg)` does not raise `ValueError` (or raises a different exception)."
      ],
      "story": "A test helper `check_raises_value_error(fn, arg)` is supposed to verify that `fn(arg)` raises `ValueError`, but it currently returns `True` for EVERYTHING!",
      "mode": "function",
      "fn": "check_raises_value_error",
      "prompt": "Fix `check_raises_value_error(fn, arg)` so it returns `True` ONLY when calling `fn(arg)` raises `ValueError`, and returns `False` when `fn(arg)` succeeds OR raises a different exception (like `ZeroDivisionError` or `TypeError`).",
      "symptom": "wrong output",
      "buggy": "def check_raises_value_error(fn, arg):\n    try:\n        fn(arg)\n    except:\n        pass\n    return True\n",
      "code": "def check_raises_value_error(fn, arg):\n    try:\n        fn(arg)\n    except:\n        pass\n    return True\n",
      "starter_code": "def check_raises_value_error(fn, arg):\n    try:\n        fn(arg)\n    except:\n        pass\n    return True\n",
      "tests": [
        {
          "name": "Returns True when ValueError is raised",
          "expr": "check_raises_value_error(int, 'not_a_number')"
        },
        {
          "name": "Returns False when no exception is raised",
          "expr": "check_raises_value_error(int, '42')"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Returns True when ValueError is raised",
            "expr": "check_raises_value_error(int, 'not_a_number')"
          },
          {
            "name": "Returns False when no exception is raised",
            "expr": "check_raises_value_error(int, '42')"
          }
        ]
      }
    },
    {
      "id": "cp2-w09-predict-assert-trace",
      "course_id": "cp2",
      "week": 9,
      "w": 9,
      "topic": "cp2_w09_testing",
      "topicId": "cp2_w09_testing",
      "difficulty": 1,
      "diff": 1,
      "difficultyLabel": "basic",
      "activity_type": "predict",
      "activity_family": "quiz",
      "title": "Trace First Failing Assert",
      "skills": [
        "assert_test"
      ],
      "part": "PRACTICE",
      "estimated_minutes": 10,
      "prerequisites": [
        "cp2-w09-concept-float-except"
      ],
      "review_prerequisites": [
        "cp1:conditionals"
      ],
      "hints": [
        "Evaluate each `assert` from top to bottom; Python stops at the first `False` assertion.",
        "Check `scale(-5)`: does `-5` exceed `100`, or is it below `0`?"
      ],
      "kind": "predict",
      "q": "Which `assert` in this test block raises `AssertionError` first?",
      "prompt": "Which `assert` in this test block raises `AssertionError` first?",
      "code": "def clip_0_100(x):\n    return min(100, x)\n\nassert clip_0_100(50) == 50       # check 1\nassert clip_0_100(120) == 100     # check 2\nassert clip_0_100(-5) == 0        # check 3\nassert clip_0_100(0) == 0         # check 4\n",
      "starter_code": "",
      "options": [
        "Check 3 (`clip_0_100(-5)` returns `-5`, not `0`, because lower clamping is missing)",
        "Check 1 (`clip_0_100(50)` returns `100`)",
        "Check 2 (`clip_0_100(120)` returns `120`)",
        "None — all 4 assertions pass"
      ],
      "grader": {
        "rpc": "grade_quiz_answer",
        "mode": "quiz",
        "harness": false
      }
    },
    {
      "id": "cp2-w09-code-lists-close",
      "course_id": "cp2",
      "week": 9,
      "w": 9,
      "topic": "cp2_w09_testing",
      "topicId": "cp2_w09_testing",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "activity_type": "code",
      "activity_family": "code",
      "title": "Float-Safe List Comparison Helper",
      "skills": [
        "assert_test"
      ],
      "part": "PRACTICE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w09-tests-divider-float"
      ],
      "review_prerequisites": [
        "cp1:lists",
        "cp1:loops"
      ],
      "hints": [
        "First check `if len(actual) != len(expected): return False`.",
        "Then return `all(math.isclose(a, b, rel_tol=tol, abs_tol=tol) for a, b in zip(actual, expected))`."
      ],
      "story": "Build a clean helper `lists_are_close(actual, expected, tol=1e-6)` so every float-list test in your pipeline stays concise and tolerance-safe.",
      "mode": "function",
      "fn": "lists_are_close",
      "prompt": "Write `lists_are_close(actual, expected, tol=1e-6)`.\n\n- Return `True` iff `len(actual) == len(expected)` and every pair `(a, b)` satisfies `math.isclose(a, b, rel_tol=tol, abs_tol=tol)`.\n- Return `False` otherwise.",
      "task": "Write `lists_are_close(actual, expected, tol=1e-6)`.\n\n- Return `True` iff `len(actual) == len(expected)` and every pair `(a, b)` satisfies `math.isclose(a, b, rel_tol=tol, abs_tol=tol)`.\n- Return `False` otherwise.",
      "starter": "import math\n\ndef lists_are_close(actual, expected, tol=1e-6):\n    pass\n",
      "starter_code": "import math\n\ndef lists_are_close(actual, expected, tol=1e-6):\n    pass\n",
      "examples": [
        {
          "call": "lists_are_close([0.1 + 0.2, 1.0], [0.3, 1.0])",
          "out": "True"
        },
        {
          "call": "lists_are_close([0.3], [0.3, 1.0])",
          "out": "False"
        }
      ],
      "tests": [
        {
          "name": "Passes binary float rounding difference",
          "expr": "lists_are_close([0.1 + 0.2, 1.0], [0.3, 1.0])"
        },
        {
          "name": "Different lengths return False",
          "expr": "lists_are_close([0.3], [0.3, 1.0])"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Passes binary float rounding difference",
            "expr": "lists_are_close([0.1 + 0.2, 1.0], [0.3, 1.0])"
          },
          {
            "name": "Different lengths return False",
            "expr": "lists_are_close([0.3], [0.3, 1.0])"
          }
        ]
      }
    },
    {
      "id": "cp2-w09-tests-hist-boundaries",
      "course_id": "cp2",
      "week": 9,
      "w": 9,
      "topic": "cp2_w09_testing",
      "topicId": "cp2_w09_testing",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "activity_type": "write_tests",
      "activity_family": "write_tests",
      "title": "Test Pressure Histogram Boundaries",
      "skills": [
        "assert_test",
        "dict_pipeline"
      ],
      "part": "PRACTICE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w09-tests-clamp-edges"
      ],
      "review_prerequisites": [
        "cp1:dicts",
        "cp1:conditionals"
      ],
      "hints": [
        "Test empty input `[]` (must return `{'low': 0, 'normal': 0, 'high': 0}`).",
        "Test exact boundary values `90.0` and `110.0` (both belong in `'normal'`), plus conservation `sum(h.values()) == len(vals)`."
      ],
      "story": "Write `assert` tests for `bin_pressure(vals)` checking empty input, exact bucket boundaries `90.0` and `110.0`, and total count conservation.",
      "fn": "bin_pressure",
      "signature": "bin_pressure(vals)",
      "prompt": "Write at least 4 `assert` statements for `bin_pressure(vals)`.\n\nContract:\n- Returns `{'low': n1, 'normal': n2, 'high': n3}`.\n- `low`: `v < 90.0` · `normal`: `90.0 <= v <= 110.0` · `high`: `v > 110.0`.\n- Empty input `[]` returns `{'low': 0, 'normal': 0, 'high': 0}`.\n- Count conservation: `sum(hist.values()) == len(vals)`.\n\nYour tests must pass the reference implementation and catch all 3 hidden mutants.",
      "task": "Write at least 4 `assert` statements for `bin_pressure(vals)`.\n\nContract:\n- Returns `{'low': n1, 'normal': n2, 'high': n3}`.\n- `low`: `v < 90.0` · `normal`: `90.0 <= v <= 110.0` · `high`: `v > 110.0`.\n- Empty input `[]` returns `{'low': 0, 'normal': 0, 'high': 0}`.\n- Count conservation: `sum(hist.values()) == len(vals)`.\n\nYour tests must pass the reference implementation and catch all 3 hidden mutants.",
      "contract": [
        "Empty list returns {'low': 0, 'normal': 0, 'high': 0}.",
        "90.0 and 110.0 both count in 'normal' (inclusive bounds).",
        "sum(hist.values()) == len(vals) for any input."
      ],
      "starter": "# Write at least 4 assert statements testing bin_pressure(vals)\nassert bin_pressure([]) == {'low': 0, 'normal': 0, 'high': 0}\n",
      "starter_code": "# Write at least 4 assert statements testing bin_pressure(vals)\nassert bin_pressure([]) == {'low': 0, 'normal': 0, 'high': 0}\n",
      "minAsserts": 4,
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "write_tests",
        "harness": true,
        "min_asserts": 4,
        "target_count": 4
      }
    },
    {
      "id": "cp2-w09-code-test-runner",
      "course_id": "cp2",
      "week": 9,
      "w": 9,
      "topic": "cp2_w09_testing",
      "topicId": "cp2_w09_testing",
      "difficulty": 3,
      "diff": 3,
      "difficultyLabel": "challenging",
      "activity_type": "code",
      "activity_family": "code",
      "title": "Structured Zero-Arg Test Suite Runner",
      "skills": [
        "assert_test",
        "contracts"
      ],
      "part": "CHALLENGE",
      "estimated_minutes": 20,
      "prerequisites": [
        "cp2-w09-bug-bare-except-test"
      ],
      "review_prerequisites": [
        "cp1:functions",
        "cp1:files"
      ],
      "hints": [
        "Loop over `for fn in tests:`, get `name = fn.__name__`, and call `fn()` inside `try`.",
        "Catch `AssertionError` -> append `(name, 'AssertionError')` to `failed`, catch `Exception as exc` -> append `(name, type(exc).__name__)` to `failed`; otherwise append `name` to `passed`."
      ],
      "story": "Build a lightweight test runner that executes every test function even after one fails, reporting which tests passed and which failed (with exception type).",
      "mode": "function",
      "fn": "execute_suite",
      "prompt": "Write `execute_suite(tests)` where `tests` is a list of zero-argument test functions.\n\n- Run every function `fn` in `tests` in order.\n- If `fn()` finishes without raising, append `fn.__name__` to `passed`.\n- If `fn()` raises `AssertionError`, append `(fn.__name__, 'AssertionError')` to `failed`.\n- If `fn()` raises any other `Exception as exc`, append `(fn.__name__, type(exc).__name__)` to `failed`.\n- Return `{'passed': passed, 'failed': failed}`.",
      "task": "Write `execute_suite(tests)` where `tests` is a list of zero-argument test functions.\n\n- Run every function `fn` in `tests` in order.\n- If `fn()` finishes without raising, append `fn.__name__` to `passed`.\n- If `fn()` raises `AssertionError`, append `(fn.__name__, 'AssertionError')` to `failed`.\n- If `fn()` raises any other `Exception as exc`, append `(fn.__name__, type(exc).__name__)` to `failed`.\n- Return `{'passed': passed, 'failed': failed}`.",
      "starter": "def execute_suite(tests):\n    pass\n",
      "starter_code": "def execute_suite(tests):\n    pass\n",
      "examples": [
        {
          "call": "execute_suite([])",
          "out": "{'passed': [], 'failed': []}"
        }
      ],
      "tests": [
        {
          "name": "Records passed, AssertionError, and unexpected ZeroDivisionError",
          "expr": "(lambda ns: (exec('def t_ok():\\n assert 1 + 1 == 2\\ndef t_fail():\\n assert 2 == 3\\ndef t_crash():\\n return 1 / 0\\nres = execute_suite([t_ok, t_fail, t_crash])', ns), ns['res'])[-1])({'execute_suite': execute_suite})"
        },
        {
          "name": "Empty suite returns empty passed and failed lists",
          "expr": "execute_suite([])"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Records passed, AssertionError, and unexpected ZeroDivisionError",
            "expr": "(lambda ns: (exec('def t_ok():\\n assert 1 + 1 == 2\\ndef t_fail():\\n assert 2 == 3\\ndef t_crash():\\n return 1 / 0\\nres = execute_suite([t_ok, t_fail, t_crash])', ns), ns['res'])[-1])({'execute_suite': execute_suite})"
          },
          {
            "name": "Empty suite returns empty passed and failed lists",
            "expr": "execute_suite([])"
          }
        ]
      }
    },
    {
      "id": "cp2-w09-tests-moving-avg-reg",
      "course_id": "cp2",
      "week": 9,
      "w": 9,
      "topic": "cp2_w09_testing",
      "topicId": "cp2_w09_testing",
      "difficulty": 3,
      "diff": 3,
      "difficultyLabel": "challenging",
      "activity_type": "write_tests",
      "activity_family": "write_tests",
      "title": "Regression Suite for Moving-Average Filter",
      "skills": [
        "assert_test",
        "contracts"
      ],
      "part": "CHALLENGE",
      "estimated_minutes": 20,
      "prerequisites": [
        "cp2-w09-tests-clean-invariants"
      ],
      "review_prerequisites": [
        "cp1:lists",
        "cp1:loops"
      ],
      "hints": [
        "Write 5 distinct checks: empty `[]`, single element `[7.0]`, constant `[5.0, 5.0, 5.0]`, normal `[10.0, 20.0, 30.0, 40.0]` with `window=3`, and invalid `window=0` raising `ValueError`.",
        "Also check float values with `math.isclose` or `abs(a - b) < 1e-6`, and check that `moving_average` returns a fresh list without mutating input."
      ],
      "story": "Build a 5-check regression suite for a trailing/shrinking-window `moving_average(values, window=3)` that catches 4 realistic filter regressions.",
      "fn": "moving_average",
      "signature": "moving_average(values, window=3)",
      "prompt": "Write at least 5 regression `assert` statements for `moving_average(values, window=3)`.\n\nContract (trailing shrinking window at the start):\n- For each index `i`, averages `values[max(0, i - window + 1) : i + 1]` (so index 0 is `values[0]`, index 1 is avg of `values[0:2]`, index 2 is avg of `values[0:3]`, etc.).\n- Empty list `[]` returns `[]`.\n- `window < 1` raises `ValueError`.\n- Constant input `[5.0, 5.0, 5.0]` returns `[5.0, 5.0, 5.0]`.\n- Never mutates caller's `values`.\n\nYour tests must pass the reference implementation and catch all 4 hidden mutants.",
      "task": "Write at least 5 regression `assert` statements for `moving_average(values, window=3)`.\n\nContract (trailing shrinking window at the start):\n- For each index `i`, averages `values[max(0, i - window + 1) : i + 1]` (so index 0 is `values[0]`, index 1 is avg of `values[0:2]`, index 2 is avg of `values[0:3]`, etc.).\n- Empty list `[]` returns `[]`.\n- `window < 1` raises `ValueError`.\n- Constant input `[5.0, 5.0, 5.0]` returns `[5.0, 5.0, 5.0]`.\n- Never mutates caller's `values`.\n\nYour tests must pass the reference implementation and catch all 4 hidden mutants.",
      "contract": [
        "moving_average([]) returns [].",
        "moving_average([7.0], window=3) returns [7.0].",
        "moving_average([10.0, 20.0, 30.0, 40.0], window=3) returns [10.0, 15.0, 20.0, 30.0].",
        "window <= 0 raises ValueError.",
        "Does not mutate caller's input list."
      ],
      "starter": "import math\n\n# Write at least 5 regression assert statements for moving_average(values, window=3)\nassert moving_average([]) == []\n",
      "starter_code": "import math\n\n# Write at least 5 regression assert statements for moving_average(values, window=3)\nassert moving_average([]) == []\n",
      "minAsserts": 5,
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "write_tests",
        "harness": true,
        "min_asserts": 5,
        "target_count": 5
      }
    },
    {
      "id": "cp2-w09-chk",
      "course_id": "cp2",
      "week": 9,
      "w": 9,
      "topic": "cp2_w09_testing",
      "topicId": "cp2_w09_testing",
      "part": "CHECKPOINT",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 15,
      "activity_type": "checkpoint",
      "activity_family": "checkpoint",
      "title": "Week 9 Checkpoint · Assert Testing",
      "prompt": "Complete Week 9 Checkpoint. All items are graded on the server.",
      "starter_code": "",
      "randomized": true,
      "variant_count": 3,
      "skills": [
        "assert_test",
        "contracts"
      ],
      "prerequisites": [
        "cp2_w03_modular",
        "cp2_w06_clean"
      ],
      "review_prerequisites": [],
      "variants": [
        {
          "variant_index": 0,
          "label": "Variant A",
          "items": [
            {
              "id": "cp2-w09-chk-v0-q1",
              "course_id": "cp2",
              "week": 9,
              "w": 9,
              "topic": "cp2_w09_testing",
              "topicId": "cp2_w09_testing",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "title": "Why math.isclose Beats Exact ==",
              "skills": [
                "assert_test"
              ],
              "kind": "concept",
              "q": "Why can `assert compute_mean([0.1, 0.2]) == 0.15` fail unexpectedly in Python?",
              "prompt": "Why can `assert compute_mean([0.1, 0.2]) == 0.15` fail unexpectedly in Python?",
              "options": [
                "Binary floating-point rounding can leave a ~`1e-16` error, so float assertions should use `math.isclose(...)`",
                "`assert` only works on integers, never on floats",
                "Python rounds `0.15` down to `0.1` inside `assert`",
                "`compute_mean` always returns a string"
              ],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "cp2-w09-chk-v0-q2",
              "course_id": "cp2",
              "week": 9,
              "w": 9,
              "topic": "cp2_w09_testing",
              "topicId": "cp2_w09_testing",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "title": "Testing Function Purity with a Snapshot",
              "skills": [
                "assert_test",
                "contracts"
              ],
              "kind": "concept",
              "q": "How do you write an `assert` test proving that `clean_values(raw)` did NOT mutate the caller's list `raw`?",
              "prompt": "How do you write an `assert` test proving that `clean_values(raw)` did NOT mutate the caller's list `raw`?",
              "options": [
                "Save `before = list(raw)` before calling `clean_values(raw)`, then `assert raw == before` afterward",
                "Write `before = raw` before calling `clean_values(raw)`, then `assert raw == before`",
                "Check `assert clean_values(raw) is not None`",
                "Pass `raw` inside a `try/except` block"
              ],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "cp2-w09-chk-v0-c1",
              "course_id": "cp2",
              "week": 9,
              "w": 9,
              "topic": "cp2_w09_testing",
              "topicId": "cp2_w09_testing",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "write_tests",
              "activity_family": "write_tests",
              "title": "Write Tests for safe_mean",
              "skills": [
                "assert_test"
              ],
              "fn": "safe_mean",
              "signature": "safe_mean(vals)",
              "prompt": "Write at least 3 `assert` statements for `safe_mean(vals)`.\n\nContract:\n- Returns `0.0` for empty `[]`.\n- Returns exact floating-point mean `sum(vals) / len(vals)` (e.g., `safe_mean([1, 2]) == 1.5`).\n\nCatch both hidden mutants (crashes on empty `[]`, uses integer floor division `//`).",
              "task": "Write at least 3 `assert` statements for `safe_mean(vals)`.\n\nContract:\n- Returns `0.0` for empty `[]`.\n- Returns exact floating-point mean `sum(vals) / len(vals)` (e.g., `safe_mean([1, 2]) == 1.5`).\n\nCatch both hidden mutants (crashes on empty `[]`, uses integer floor division `//`).",
              "contract": [
                "safe_mean([]) returns 0.0.",
                "safe_mean([1, 2]) returns 1.5 (true float division, not //)."
              ],
              "starter": "import math\n\n# Write at least 3 assert statements for safe_mean(vals)\nassert safe_mean([2.0, 4.0]) == 3.0\n",
              "starter_code": "import math\n\n# Write at least 3 assert statements for safe_mean(vals)\nassert safe_mean([2.0, 4.0]) == 3.0\n",
              "minAsserts": 3,
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "write_tests",
                "harness": true,
                "min_asserts": 3,
                "target_count": 3
              }
            }
          ]
        },
        {
          "variant_index": 1,
          "label": "Variant B",
          "items": [
            {
              "id": "cp2-w09-chk-v1-q1",
              "course_id": "cp2",
              "week": 9,
              "w": 9,
              "topic": "cp2_w09_testing",
              "topicId": "cp2_w09_testing",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "title": "Exception Raised by Failing Assert",
              "skills": [
                "assert_test"
              ],
              "kind": "concept",
              "q": "What exception does Python raise when `assert len(valid) == 5` evaluates to `False`?",
              "prompt": "What exception does Python raise when `assert len(valid) == 5` evaluates to `False`?",
              "options": [
                "`AssertionError`",
                "`ValueError`",
                "`TypeError`",
                "`TestFailedError`"
              ],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "cp2-w09-chk-v1-q2",
              "course_id": "cp2",
              "week": 9,
              "w": 9,
              "topic": "cp2_w09_testing",
              "topicId": "cp2_w09_testing",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "bug",
              "activity_family": "bug",
              "title": "Spot the False-Pass Exception Check",
              "skills": [
                "assert_test"
              ],
              "story": "Click the line in `expect_value_error` that makes it return `True` even when `fn(x)` never raises `ValueError`!",
              "mode": "function",
              "fn": "expect_value_error",
              "prompt": "Click the line in `expect_value_error` that makes it return `True` even when `fn(x)` never raises `ValueError`!",
              "symptom": "wrong output",
              "buggy": "def expect_value_error(fn, x):\n    raised = True\n    try:\n        fn(x)\n    except ValueError:\n        raised = True\n    return raised\n",
              "code": "def expect_value_error(fn, x):\n    raised = True\n    try:\n        fn(x)\n    except ValueError:\n        raised = True\n    return raised\n",
              "starter_code": "def expect_value_error(fn, x):\n    raised = True\n    try:\n        fn(x)\n    except ValueError:\n        raised = True\n    return raised\n",
              "tests": [
                {
                  "name": "Returns False when no error is raised",
                  "expr": "expect_value_error(float, '3.14')"
                },
                {
                  "name": "Returns True when ValueError is raised",
                  "expr": "expect_value_error(float, 'ERR')"
                }
              ],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Returns False when no error is raised",
                    "expr": "expect_value_error(float, '3.14')"
                  },
                  {
                    "name": "Returns True when ValueError is raised",
                    "expr": "expect_value_error(float, 'ERR')"
                  }
                ]
              }
            },
            {
              "id": "cp2-w09-chk-v1-c1",
              "course_id": "cp2",
              "week": 9,
              "w": 9,
              "topic": "cp2_w09_testing",
              "topicId": "cp2_w09_testing",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "write_tests",
              "activity_family": "write_tests",
              "title": "Write Boundary Tests for filter_band",
              "skills": [
                "assert_test",
                "contracts"
              ],
              "fn": "filter_band",
              "signature": "filter_band(vals, lo, hi)",
              "prompt": "Write at least 3 `assert` statements for `filter_band(vals, lo, hi)` returning all values `v` with inclusive `lo <= v <= hi`.\n\nCatch both hidden mutants (strict `>` drops `lo`, strict `<` drops `hi`).",
              "task": "Write at least 3 `assert` statements for `filter_band(vals, lo, hi)` returning all values `v` with inclusive `lo <= v <= hi`.\n\nCatch both hidden mutants (strict `>` drops `lo`, strict `<` drops `hi`).",
              "contract": [
                "Keeps values strictly inside (lo, hi).",
                "Includes exact boundary values lo and hi.",
                "Drops values below lo and above hi."
              ],
              "starter": "# Write at least 3 assert statements for filter_band(vals, lo, hi)\nassert filter_band([5.0, 50.0, 150.0], 0.0, 100.0) == [5.0, 50.0]\n",
              "starter_code": "# Write at least 3 assert statements for filter_band(vals, lo, hi)\nassert filter_band([5.0, 50.0, 150.0], 0.0, 100.0) == [5.0, 50.0]\n",
              "minAsserts": 3,
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "write_tests",
                "harness": true,
                "min_asserts": 3,
                "target_count": 3
              }
            }
          ]
        },
        {
          "variant_index": 2,
          "label": "Variant C",
          "items": [
            {
              "id": "cp2-w09-chk-v2-q1",
              "course_id": "cp2",
              "week": 9,
              "w": 9,
              "topic": "cp2_w09_testing",
              "topicId": "cp2_w09_testing",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "title": "Why Bare except: Breaks Test Suites",
              "skills": [
                "assert_test"
              ],
              "kind": "concept",
              "q": "Why should a test never use bare `except:` when checking that a function raises `ValueError`?",
              "prompt": "Why should a test never use bare `except:` when checking that a function raises `ValueError`?",
              "options": [
                "Bare `except:` also catches unintended errors like `NameError` or `TypeError`, hiding real bugs as fake passes",
                "Bare `except:` only catches `AssertionError`",
                "Bare `except:` is a syntax error in Python 3",
                "Bare `except:` prevents `ValueError` from being caught"
              ],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "cp2-w09-chk-v2-q2",
              "course_id": "cp2",
              "week": 9,
              "w": 9,
              "topic": "cp2_w09_testing",
              "topicId": "cp2_w09_testing",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "predict",
              "activity_family": "quiz",
              "title": "Row Conservation Invariant Trace",
              "skills": [
                "assert_test",
                "contracts"
              ],
              "kind": "predict",
              "q": "A pipeline reads 25 raw rows, keeps 19 valid rows, and rejects 5 rows (1 row was silently dropped by a bug). What does this check print?",
              "prompt": "A pipeline reads 25 raw rows, keeps 19 valid rows, and rejects 5 rows (1 row was silently dropped by a bug). What does this check print?",
              "code": "raw_n, valid_n, rej_n = 25, 19, 5\nprint(valid_n + rej_n == raw_n, raw_n - (valid_n + rej_n))\n",
              "starter_code": "",
              "options": [
                "False 1",
                "True 0",
                "False 5",
                "True 1"
              ],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "cp2-w09-chk-v2-c1",
              "course_id": "cp2",
              "week": 9,
              "w": 9,
              "topic": "cp2_w09_testing",
              "topicId": "cp2_w09_testing",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "code",
              "activity_family": "code",
              "title": "Verify Row Conservation Invariant",
              "skills": [
                "assert_test",
                "contracts"
              ],
              "mode": "function",
              "fn": "verify_conservation",
              "prompt": "Write `verify_conservation(raw, valid, rejected)` returning `True` iff `len(valid) + len(rejected) == len(raw)`, else `False`.",
              "task": "Write `verify_conservation(raw, valid, rejected)` returning `True` iff `len(valid) + len(rejected) == len(raw)`, else `False`.",
              "starter": "def verify_conservation(raw, valid, rejected):\n    pass\n",
              "starter_code": "def verify_conservation(raw, valid, rejected):\n    pass\n",
              "tests": [
                {
                  "name": "Matches when all rows accounted for",
                  "expr": "verify_conservation([1, 2, 3], [1, 2], [3])"
                },
                {
                  "name": "Returns False when a row was silently dropped",
                  "expr": "verify_conservation([1, 2, 3], [1], [3])"
                }
              ],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Matches when all rows accounted for",
                    "expr": "verify_conservation([1, 2, 3], [1, 2], [3])"
                  },
                  {
                    "name": "Returns False when a row was silently dropped",
                    "expr": "verify_conservation([1, 2, 3], [1], [3])"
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
      "csv_json": {
        "title": "CSV & JSON Input + Schema Validation",
        "week": "Week 5",
        "concept": "CSV stores untyped plain text, so csv.DictReader always yields strings that must be explicitly converted and checked. JSON preserves numbers, booleans, lists, dicts, and null, and malformed JSON raises json.JSONDecodeError. Validate headers and every row at the Read boundary while tracking valid and rejected records so len(valid) + len(rejected) == len(raw).",
        "example": "import csv, io\n\ndef read_temps(csv_text):\n    rows = []\n    for row in csv.DictReader(io.StringIO(csv_text)):\n        try:\n            rows.append((row['sensor_id'].strip(), float(row['temp_c'])))\n        except (ValueError, TypeError):\n            continue\n    return rows",
        "mistake": "Comparing CSV strings directly (e.g., '9.5' > '50' is True alphabetically), splitting CSV lines with line.split(',') instead of csv.DictReader, or letting bad JSON crash without catching json.JSONDecodeError.",
        "strategy": "Use io.StringIO + csv.DictReader for deterministic tests, verify required columns before parsing rows, convert numeric strings inside try/except ValueError, and assert row conservation."
      },
      "data_clean": {
        "title": "Pure Data Cleaning, Sentinels & Normalization",
        "week": "Week 6",
        "concept": "Real sensor logs contain missing tokens (None, '', 'N/A', float('nan')) and hardware error codes like -999.0 alongside valid 0.0 readings. A pure cleaning stage copies input lists/dicts (dict(row)), detects NaN with math.isnan(x), handles physical outliers by clipping or flagging, converts mixed units consistently, and guards min-max scaling when hi == lo.",
        "example": "import math\n\ndef clean_value(raw, sentinels=(-999.0,)):\n    if raw is None or isinstance(raw, bool):\n        return None\n    val = float(raw)\n    if math.isnan(val) or val in sentinels:\n        return None\n    return val",
        "mistake": "Testing x == float('nan') (always False), using `if not x:` which drops valid 0.0 readings, mutating caller row dicts in place, or dividing by (hi - lo) on a stuck constant sensor.",
        "strategy": "Check `is None` and `math.isnan(x)` explicitly, copy every row with `dict(row)` before editing, and always guard empty lists and zero-range spans before dividing."
      },
      "numpy_vec": {
        "title": "NumPy Arrays, Boolean Masks & 2D Axes",
        "week": "Week 7",
        "concept": "NumPy stores homogeneous numeric data in contiguous arrays (1D signals of shape (N,), 2D sensor tables of shape (T, C)) and applies arithmetic element-wise without Python loops. Use parentheses with bitwise & | ~ for boolean masks, axis=0 to collapse rows down each sensor column, axis=1 to collapse columns across each timestamp row, and np.allclose() to verify floating-point equivalence.",
        "example": "import numpy as np\n\ndef in_band_mean(samples, lo, hi):\n    arr = np.asarray(samples, dtype=float)\n    valid = arr[(arr >= lo) & (arr <= hi)]\n    return float(valid.mean()) if valid.size else 0.0",
        "mistake": "Writing `(arr >= lo) and (arr <= hi)` (raises ValueError), omitting parentheses around `&` comparisons, or confusing axis=0 (per column) with axis=1 (per row).",
        "strategy": "Always check arr.shape first: for (timestamps, sensors), axis=0 produces one result per sensor and axis=1 produces one result per timestamp. Guard empty masks with `valid.size == 0`."
      },
      "matplotlib": {
        "title": "Clear Engineering Figures with Matplotlib",
        "week": "Week 8",
        "concept": "Match chart type to the data: line for time series, scatter for calibration pairs, bar for named category summaries, and histogram for distributions. Build figures with the explicit `fig, ax = plt.subplots()` API, add the 5 essential elements (title, x-label with units, y-label with units, grid, legend when multiple series exist), use `ax.axhline` for thresholds, and call `fig.savefig()` before `plt.show()`.",
        "example": "import matplotlib.pyplot as plt\n\ndef build_temp_plot(t_s, temps_c, limit_c):\n    fig, ax = plt.subplots()\n    ax.plot(t_s, temps_c, label='Temp')\n    ax.axhline(limit_c, linestyle='--', label='Limit')\n    ax.set_title('Motor Temperature')\n    ax.set_xlabel('Time (s)')\n    ax.set_ylabel('Temperature (C)')\n    ax.grid(True)\n    ax.legend()\n    return fig, ax",
        "mistake": "Forgetting `label=` arguments (leaving an empty legend), omitting physical units on axes, mixing CSV cleaning inside plotting functions, or calling `plt.show()` before `fig.savefig()`.",
        "strategy": "Keep plotting strictly in the Output stage receiving already-cleaned data, return `(fig, ax)` from helper functions so figures can be inspected or saved cleanly, and always close figures after saving."
      }
    },
    "weekToTopics": {
      "cp2_w05_csv_json": [
        "csv_json",
        "contracts",
        "dict_pipeline"
      ],
      "cp2_w06_clean": [
        "data_clean",
        "contracts",
        "decomposition"
      ],
      "cp2_w07_numpy": [
        "numpy_vec",
        "data_clean",
        "decomposition"
      ],
      "cp2_w08_matplotlib": [
        "matplotlib",
        "config",
        "decomposition"
      ],
      "cp2_w09_testing": [
        "assert_test",
        "contracts",
        "data_clean"
      ]
    }
  }
};

  const packData = globalThis.__PQ_PACK_DATA__ || (globalThis.__PQ_PACK_DATA__ = {});
  packData.cp2 = packData.cp2 || {};
  packData.cp2.bankW05W09 = deepFreeze(DATA);
})();
