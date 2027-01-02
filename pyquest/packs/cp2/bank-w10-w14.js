// PyQuest Platform — Computer Programming II (CP2) Weeks 10–14 Public Bank & Coach Lessons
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
      "id": "cp2-w10-concept-perf-counter",
      "course_id": "cp2",
      "week": 10,
      "w": 10,
      "topic": "cp2_w10_perf",
      "topicId": "cp2_w10_perf",
      "difficulty": 1,
      "diff": 1,
      "difficultyLabel": "basic",
      "activity_type": "concept",
      "activity_family": "quiz",
      "title": "Why time.perf_counter() & Multiple Trials?",
      "skills": [
        "profiling"
      ],
      "part": "CORE",
      "estimated_minutes": 10,
      "prerequisites": [
        "cp2_w07_numpy",
        "cp2_w09_testing"
      ],
      "review_prerequisites": [
        "cp1:functions"
      ],
      "hints": [
        "Think about what happens to a wall-clock timestamp if the laptop clock syncs or a background process briefly spikes CPU load.",
        "Compare a high-resolution monotonic timer averaged over 5–10 runs against a single wall-clock timestamp."
      ],
      "kind": "concept",
      "q": "You want to measure how long your sensor-cleaning function takes on a 50,000-row log. Why should you use `time.perf_counter()` across multiple trials instead of a single `time.time()` call?",
      "prompt": "You want to measure how long your sensor-cleaning function takes on a 50,000-row log. Why should you use `time.perf_counter()` across multiple trials instead of a single `time.time()` call?",
      "code": "",
      "starter_code": "",
      "options": [
        "`time.perf_counter()` is a high-resolution monotonic timer, and multiple trials reduce random OS scheduling noise",
        "`time.perf_counter()` automatically optimizes slow loops into NumPy vector operations",
        "`time.time()` only returns integer hours and cannot measure durations under one second",
        "Running multiple trials eliminates the need to check whether the optimized output is still correct"
      ],
      "grader": {
        "rpc": "grade_quiz_answer",
        "mode": "quiz",
        "harness": false
      }
    },
    {
      "id": "cp2-w10-code-benchmark-fn",
      "course_id": "cp2",
      "week": 10,
      "w": 10,
      "topic": "cp2_w10_perf",
      "topicId": "cp2_w10_perf",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "activity_type": "code",
      "activity_family": "code",
      "title": "Multi-Trial Stage Benchmark Helper",
      "skills": [
        "profiling"
      ],
      "part": "CORE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w10-concept-perf-counter"
      ],
      "review_prerequisites": [
        "cp1:functions",
        "cp1:loops"
      ],
      "hints": [
        "Validate `if runs < 1: raise ValueError('runs must be >= 1')` before starting the loop.",
        "On each trial record `t0 = time.perf_counter()`, call `result = fn(data)`, and append `(time.perf_counter() - t0) * 1000.0`."
      ],
      "story": "Wrap any pipeline stage in a reusable empirical benchmark helper using `time.perf_counter()`.",
      "mode": "function",
      "fn": "benchmark_stage",
      "prompt": "Write `benchmark_stage(fn, data, runs=5)` using `time.perf_counter()`:\n\n- If `runs < 1`, raise `ValueError`.\n- Call `fn(data)` exactly `runs` times, recording each trial's elapsed time in milliseconds (`(t1 - t0) * 1000.0`).\n- Return a dictionary with keys:\n  - `\"runs\"`: integer number of trials executed\n  - `\"mean_ms\"`: float mean duration in ms\n  - `\"min_ms\"`: float minimum duration in ms\n  - `\"max_ms\"`: float maximum duration in ms\n  - `\"result\"`: the return value from `fn(data)`",
      "task": "Write `benchmark_stage(fn, data, runs=5)` using `time.perf_counter()`:\n\n- If `runs < 1`, raise `ValueError`.\n- Call `fn(data)` exactly `runs` times, recording each trial's elapsed time in milliseconds (`(t1 - t0) * 1000.0`).\n- Return a dictionary with keys:\n  - `\"runs\"`: integer number of trials executed\n  - `\"mean_ms\"`: float mean duration in ms\n  - `\"min_ms\"`: float minimum duration in ms\n  - `\"max_ms\"`: float maximum duration in ms\n  - `\"result\"`: the return value from `fn(data)`",
      "starter": "import time\n\ndef benchmark_stage(fn, data, runs=5):\n    \"\"\"Time fn(data) over `runs` trials using time.perf_counter().\"\"\"\n    pass\n",
      "starter_code": "import time\n\ndef benchmark_stage(fn, data, runs=5):\n    \"\"\"Time fn(data) over `runs` trials using time.perf_counter().\"\"\"\n    pass\n",
      "examples": [
        {
          "call": "res = benchmark_stage(sum, [10, 20, 30], runs=3); (res['runs'], res['result'])",
          "out": "(3, 60)"
        }
      ],
      "tests": [
        {
          "name": "Structural invariants & result (runs=5)",
          "expr": "(lambda r: (r['runs'], r['result'], sorted(r.keys()), isinstance(r['mean_ms'], float) and 0.0 <= r['min_ms'] <= r['mean_ms'] <= r['max_ms']))(benchmark_stage(sum, [10, 20, 30], runs=5))"
        },
        {
          "name": "Single trial runs=1 works",
          "expr": "(lambda r: (r['runs'], r['result'], r['min_ms'] == r['mean_ms'] == r['max_ms']))(benchmark_stage(len, [1, 2, 3, 4], runs=1))"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Structural invariants & result (runs=5)",
            "expr": "(lambda r: (r['runs'], r['result'], sorted(r.keys()), isinstance(r['mean_ms'], float) and 0.0 <= r['min_ms'] <= r['mean_ms'] <= r['max_ms']))(benchmark_stage(sum, [10, 20, 30], runs=5))"
          },
          {
            "name": "Single trial runs=1 works",
            "expr": "(lambda r: (r['runs'], r['result'], r['min_ms'] == r['mean_ms'] == r['max_ms']))(benchmark_stage(len, [1, 2, 3, 4], runs=1))"
          }
        ]
      }
    },
    {
      "id": "cp2-w10-code-hotspot-pct",
      "course_id": "cp2",
      "week": 10,
      "w": 10,
      "topic": "cp2_w10_perf",
      "topicId": "cp2_w10_perf",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "activity_type": "code",
      "activity_family": "code",
      "title": "Stage Profile Breakdown & Bottleneck Finder",
      "skills": [
        "profiling"
      ],
      "part": "CORE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w10-concept-perf-counter"
      ],
      "review_prerequisites": [
        "cp1:dicts",
        "cp1:loops"
      ],
      "hints": [
        "Raise `ValueError` if `stage_ms` is empty, and guard against `total == 0` so percentage shares become `0.0` instead of crashing.",
        "Find the bottleneck with `max(stage_ms, key=stage_ms.get)` and round each share with `round((ms / total) * 100.0, 1)`."
      ],
      "story": "Before optimizing a 4-stage telemetry script, compute each stage's percentage of total runtime to expose the real bottleneck.",
      "mode": "function",
      "fn": "summarize_stage_profile",
      "prompt": "Write `summarize_stage_profile(stage_ms)` where `stage_ms` is a non-empty dictionary mapping stage names to non-negative durations in milliseconds (e.g., `{\"read\": 5.0, \"clean\": 10.0, \"smooth\": 80.0, \"output\": 5.0}`).\n\n- If `stage_ms` is empty, raise `ValueError`.\n- Return a dictionary:\n  - `\"total_ms\"`: total duration as a float rounded to 2 decimals\n  - `\"bottleneck\"`: stage name with the largest duration\n  - `\"shares_pct\"`: dict `{stage: pct}` where each percentage is rounded to 1 decimal (`0.0` for all stages if `total_ms == 0`)\n- Do not mutate `stage_ms`.",
      "task": "Write `summarize_stage_profile(stage_ms)` where `stage_ms` is a non-empty dictionary mapping stage names to non-negative durations in milliseconds (e.g., `{\"read\": 5.0, \"clean\": 10.0, \"smooth\": 80.0, \"output\": 5.0}`).\n\n- If `stage_ms` is empty, raise `ValueError`.\n- Return a dictionary:\n  - `\"total_ms\"`: total duration as a float rounded to 2 decimals\n  - `\"bottleneck\"`: stage name with the largest duration\n  - `\"shares_pct\"`: dict `{stage: pct}` where each percentage is rounded to 1 decimal (`0.0` for all stages if `total_ms == 0`)\n- Do not mutate `stage_ms`.",
      "starter": "def summarize_stage_profile(stage_ms):\n    \"\"\"Return total_ms, bottleneck stage name, and percentage shares per stage.\"\"\"\n    pass\n",
      "starter_code": "def summarize_stage_profile(stage_ms):\n    \"\"\"Return total_ms, bottleneck stage name, and percentage shares per stage.\"\"\"\n    pass\n",
      "examples": [
        {
          "call": "summarize_stage_profile({'read': 5.0, 'clean': 10.0, 'smooth': 80.0, 'output': 5.0})",
          "out": "{'total_ms': 100.0, 'bottleneck': 'smooth', 'shares_pct': {'read': 5.0, 'clean': 10.0, 'smooth': 80.0, 'output': 5.0}}"
        }
      ],
      "tests": [
        {
          "name": "Four-stage telemetry profile",
          "expr": "summarize_stage_profile({'read': 5.0, 'clean': 10.0, 'smooth': 80.0, 'output': 5.0})"
        },
        {
          "name": "Uneven decimal shares",
          "expr": "summarize_stage_profile({'load': 12.5, 'filter': 37.5})"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Four-stage telemetry profile",
            "expr": "summarize_stage_profile({'read': 5.0, 'clean': 10.0, 'smooth': 80.0, 'output': 5.0})"
          },
          {
            "name": "Uneven decimal shares",
            "expr": "summarize_stage_profile({'load': 12.5, 'filter': 37.5})"
          }
        ]
      }
    },
    {
      "id": "cp2-w10-code-set-allowlist",
      "course_id": "cp2",
      "week": 10,
      "w": 10,
      "topic": "cp2_w10_perf",
      "topicId": "cp2_w10_perf",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "activity_type": "code",
      "activity_family": "code",
      "title": "Fast Sensor Allowlist Filter with set",
      "skills": [
        "profiling",
        "dict_pipeline"
      ],
      "part": "CORE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w10-code-benchmark-fn"
      ],
      "review_prerequisites": [
        "cp1:lists",
        "cp1:loops"
      ],
      "hints": [
        "Convert `allowed_list` into a `set` once BEFORE the loop (`allowed = set(allowed_list)`).",
        "Iterate through `stream` in order and keep each ID that is in `allowed` without mutating either input."
      ],
      "story": "Your stage profiler shows that checking `sid in allowed_list` inside a 20,000-row loop spends 90% of the pipeline's time. Switch membership checks to a `set` while preserving exact stream order.",
      "mode": "function",
      "fn": "filter_allowed_sensors",
      "prompt": "Write `filter_allowed_sensors(stream, allowed_list)`:\n\n- Convert `allowed_list` into a `set` once before looping so repeated membership checks are fast.\n- Return a new list of sensor IDs from `stream` that appear in `allowed_list`, preserving the exact order (and any repeated occurrences) from `stream`.\n- Never mutate `stream` or `allowed_list`.",
      "task": "Write `filter_allowed_sensors(stream, allowed_list)`:\n\n- Convert `allowed_list` into a `set` once before looping so repeated membership checks are fast.\n- Return a new list of sensor IDs from `stream` that appear in `allowed_list`, preserving the exact order (and any repeated occurrences) from `stream`.\n- Never mutate `stream` or `allowed_list`.",
      "starter": "def filter_allowed_sensors(stream, allowed_list):\n    \"\"\"Return sensor IDs from stream that belong to allowed_list, preserving order.\"\"\"\n    pass\n",
      "starter_code": "def filter_allowed_sensors(stream, allowed_list):\n    \"\"\"Return sensor IDs from stream that belong to allowed_list, preserving order.\"\"\"\n    pass\n",
      "examples": [
        {
          "call": "filter_allowed_sensors(['S1', 'X9', 'S2', 'S1'], ['S2', 'S1'])",
          "out": "['S1', 'S2', 'S1']"
        }
      ],
      "tests": [
        {
          "name": "Preserves order and duplicates",
          "expr": "filter_allowed_sensors(['S1', 'X9', 'S2', 'S1'], ['S2', 'S1'])"
        },
        {
          "name": "Empty allowlist returns empty",
          "expr": "filter_allowed_sensors(['S1', 'S2'], [])"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Preserves order and duplicates",
            "expr": "filter_allowed_sensors(['S1', 'X9', 'S2', 'S1'], ['S2', 'S1'])"
          },
          {
            "name": "Empty allowlist returns empty",
            "expr": "filter_allowed_sensors(['S1', 'S2'], [])"
          }
        ]
      }
    },
    {
      "id": "cp2-w10-bug-unverified-opt",
      "course_id": "cp2",
      "week": 10,
      "w": 10,
      "topic": "cp2_w10_perf",
      "topicId": "cp2_w10_perf",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "activity_type": "bug",
      "activity_family": "bug",
      "title": "The Unverified & Inverted Speedup Report",
      "skills": [
        "profiling",
        "assert_test"
      ],
      "part": "CORE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w10-code-benchmark-fn"
      ],
      "review_prerequisites": [
        "cp1:functions",
        "cp1:conditionals"
      ],
      "hints": [
        "Check lines 4–5: when the new version is 4× faster (`ref_ms=80, opt_ms=20`), should speedup be `80 / 20 = 4.0` or `20 / 80 = 0.25`?",
        "Also check equivalence first: if `ref_out != opt_out`, return `{'equivalent': False, 'speedup': None}` so a broken rewrite is never reported as a speedup!"
      ],
      "mode": "function",
      "fn": "evaluate_speedup",
      "story": "A classmate's benchmark evaluator reports a '0.25x speedup' for a 4x faster rewrite AND happily approves a rewrite whose output disagrees with the reference!",
      "prompt": "Fix `evaluate_speedup(ref_out, opt_out, ref_ms, opt_ms)`:\n\n- Raise `ValueError` if `ref_ms <= 0` or `opt_ms <= 0`.\n- If `ref_out != opt_out`, return `{\"equivalent\": False, \"speedup\": None}`.\n- Otherwise return `{\"equivalent\": True, \"speedup\": round(ref_ms / opt_ms, 2)}`.",
      "symptom": "wrong output",
      "buggy": "def evaluate_speedup(ref_out, opt_out, ref_ms, opt_ms):\n    if ref_ms <= 0 or opt_ms <= 0:\n        raise ValueError(\"timings must be positive\")\n    ratio = round(opt_ms / ref_ms, 2)\n    return {\"equivalent\": True, \"speedup\": ratio}\n",
      "code": "def evaluate_speedup(ref_out, opt_out, ref_ms, opt_ms):\n    if ref_ms <= 0 or opt_ms <= 0:\n        raise ValueError(\"timings must be positive\")\n    ratio = round(opt_ms / ref_ms, 2)\n    return {\"equivalent\": True, \"speedup\": ratio}\n",
      "starter_code": "def evaluate_speedup(ref_out, opt_out, ref_ms, opt_ms):\n    if ref_ms <= 0 or opt_ms <= 0:\n        raise ValueError(\"timings must be positive\")\n    ratio = round(opt_ms / ref_ms, 2)\n    return {\"equivalent\": True, \"speedup\": ratio}\n",
      "tests": [
        {
          "name": "Matching outputs with 4x speedup",
          "expr": "evaluate_speedup([1, 2, 3], [1, 2, 3], 80.0, 20.0)"
        },
        {
          "name": "Mismatched outputs rejected",
          "expr": "evaluate_speedup([1, 2, 3], [1, 2, 99], 80.0, 10.0)"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Matching outputs with 4x speedup",
            "expr": "evaluate_speedup([1, 2, 3], [1, 2, 3], 80.0, 20.0)"
          },
          {
            "name": "Mismatched outputs rejected",
            "expr": "evaluate_speedup([1, 2, 3], [1, 2, 99], 80.0, 10.0)"
          }
        ]
      }
    },
    {
      "id": "cp2-w10-predict-hotspot-share",
      "course_id": "cp2",
      "week": 10,
      "w": 10,
      "topic": "cp2_w10_perf",
      "topicId": "cp2_w10_perf",
      "difficulty": 1,
      "diff": 1,
      "difficultyLabel": "basic",
      "activity_type": "predict",
      "activity_family": "quiz",
      "title": "Bottleneck Impact: 4x Smooth vs 5x Read",
      "skills": [
        "profiling"
      ],
      "part": "PRACTICE",
      "estimated_minutes": 10,
      "prerequisites": [
        "cp2-w10-code-hotspot-pct"
      ],
      "review_prerequisites": [
        "cp1:variables"
      ],
      "hints": [
        "The baseline total is `5 + 10 + 80 + 5 = 100.0 ms`.",
        "Compare cutting 80 ms down to 20 ms against cutting 5 ms down to 1 ms."
      ],
      "kind": "predict",
      "q": "A 4-stage pipeline takes 100.0 ms total (Read=5, Clean=10, Smooth=80, Output=5). What does this comparison print?",
      "prompt": "A 4-stage pipeline takes 100.0 ms total (Read=5, Clean=10, Smooth=80, Output=5). What does this comparison print?",
      "code": "read_ms, clean_ms, smooth_ms, output_ms = 5.0, 10.0, 80.0, 5.0\nopt_smooth = read_ms + clean_ms + (smooth_ms / 4) + output_ms\nopt_read = (read_ms / 5) + clean_ms + smooth_ms + output_ms\nprint(opt_smooth, opt_read)\n",
      "starter_code": "",
      "options": [
        "40.0 96.0",
        "25.0 20.0",
        "40.0 80.0",
        "96.0 40.0"
      ],
      "grader": {
        "rpc": "grade_quiz_answer",
        "mode": "quiz",
        "harness": false
      }
    },
    {
      "id": "cp2-w10-code-join-report",
      "course_id": "cp2",
      "week": 10,
      "w": 10,
      "topic": "cp2_w10_perf",
      "topicId": "cp2_w10_perf",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "activity_type": "code",
      "activity_family": "code",
      "title": "Fast Report Formatting with str.join",
      "skills": [
        "profiling"
      ],
      "part": "PRACTICE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w10-concept-perf-counter"
      ],
      "review_prerequisites": [
        "cp1:strings",
        "cp1:lists"
      ],
      "hints": [
        "Build a list of formatted strings `[f'v={val:.1f}' for val in values]` and join them once with `'\\n'.join(...)`.",
        "Joining an empty list automatically returns `''`."
      ],
      "story": "Repeated `report += line` copies the growing string on every row. Replace it with one `'\\n'.join(...)` call.",
      "mode": "function",
      "fn": "format_readings_fast",
      "prompt": "Write `format_readings_fast(values)`:\n\n- Format each numeric reading in `values` as `f\"v={val:.1f}\"`.\n- Join all lines with `\"\\n\"` using `\"\\n\".join(...)` (no repeated `+=` string concatenation).\n- Return `\"\"` for an empty list.",
      "task": "Write `format_readings_fast(values)`:\n\n- Format each numeric reading in `values` as `f\"v={val:.1f}\"`.\n- Join all lines with `\"\\n\"` using `\"\\n\".join(...)` (no repeated `+=` string concatenation).\n- Return `\"\"` for an empty list.",
      "starter": "def format_readings_fast(values):\n    \"\"\"Join formatted sensor readings with newlines using str.join().\"\"\"\n    pass\n",
      "starter_code": "def format_readings_fast(values):\n    \"\"\"Join formatted sensor readings with newlines using str.join().\"\"\"\n    pass\n",
      "examples": [
        {
          "call": "format_readings_fast([12.5, 13.0])",
          "out": "'v=12.5\\nv=13.0'"
        }
      ],
      "tests": [
        {
          "name": "Two float readings",
          "expr": "format_readings_fast([12.5, 13.0])"
        },
        {
          "name": "Empty list returns empty string",
          "expr": "format_readings_fast([])"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Two float readings",
            "expr": "format_readings_fast([12.5, 13.0])"
          },
          {
            "name": "Empty list returns empty string",
            "expr": "format_readings_fast([])"
          }
        ]
      }
    },
    {
      "id": "cp2-w10-dec-opt-workflow",
      "course_id": "cp2",
      "week": 10,
      "w": 10,
      "topic": "cp2_w10_perf",
      "topicId": "cp2_w10_perf",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "activity_type": "decompose",
      "activity_family": "decompose",
      "title": "Disciplined Optimization Workflow",
      "skills": [
        "profiling",
        "assert_test"
      ],
      "part": "PRACTICE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w10-code-hotspot-pct"
      ],
      "review_prerequisites": [
        "cp1:functions"
      ],
      "hints": [
        "Always protect correctness BEFORE editing, measure BEFORE optimizing, and re-verify BEFORE reporting speedup.",
        "Ignore the two decoy habits that skip measurement or delete tests."
      ],
      "story": "Your team's sensor pipeline takes 6 seconds per log file and needs a safe, evidence-based speedup.",
      "kind": "decompose",
      "prompt": "Order the 5 disciplined optimization steps from start to finish (exclude the 2 decoys).",
      "pool": [
        "Optimize only the stage taking the largest share of runtime",
        "Rewrite every stage at once without timing to guess which one is slow",
        "Lock down baseline behavior with assert tests on representative inputs",
        "Measure the new stage time and report the empirical speedup",
        "Profile every pipeline stage with time.perf_counter() over multiple trials",
        "Delete slow assert checks so the benchmark script finishes faster",
        "Re-run the assert tests to verify outputs remain identical"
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
      "id": "cp2-w10-code-running-window",
      "course_id": "cp2",
      "week": 10,
      "w": 10,
      "topic": "cp2_w10_perf",
      "topicId": "cp2_w10_perf",
      "difficulty": 3,
      "diff": 3,
      "difficultyLabel": "challenging",
      "activity_type": "code",
      "activity_family": "code",
      "title": "Sliding Window via Running Sum",
      "skills": [
        "profiling",
        "numpy_vec"
      ],
      "part": "CHALLENGE",
      "estimated_minutes": 20,
      "prerequisites": [
        "cp2-w10-code-benchmark-fn"
      ],
      "review_prerequisites": [
        "cp1:lists",
        "cp1:loops"
      ],
      "hints": [
        "Validate `if w < 1 or w > len(values): raise ValueError(...)` first.",
        "Compute `window_sum = sum(values[:w])` once, then slide one index at a time by adding `values[i]` and subtracting `values[i - w]`."
      ],
      "story": "Re-summing `sum(values[i:i+w])` inside a loop repeats work across overlapping samples. Maintain a running sum so each new window step does only one addition and one subtraction.",
      "mode": "function",
      "fn": "running_window_avg",
      "prompt": "Write `running_window_avg(values, w)`:\n\n- If `w < 1` or `w > len(values)`, raise `ValueError`.\n- Compute valid sliding-window averages of width `w` by initializing `window_sum = sum(values[:w])` and updating `window_sum += values[i] - values[i - w]` for each subsequent index.\n- Return a list of floats rounded to 3 decimals (length `len(values) - w + 1`).\n- Never mutate `values`.",
      "task": "Write `running_window_avg(values, w)`:\n\n- If `w < 1` or `w > len(values)`, raise `ValueError`.\n- Compute valid sliding-window averages of width `w` by initializing `window_sum = sum(values[:w])` and updating `window_sum += values[i] - values[i - w]` for each subsequent index.\n- Return a list of floats rounded to 3 decimals (length `len(values) - w + 1`).\n- Never mutate `values`.",
      "starter": "def running_window_avg(values, w):\n    \"\"\"Return sliding-window averages using an incremental running sum.\"\"\"\n    pass\n",
      "starter_code": "def running_window_avg(values, w):\n    \"\"\"Return sliding-window averages using an incremental running sum.\"\"\"\n    pass\n",
      "examples": [
        {
          "call": "running_window_avg([10.0, 20.0, 30.0, 40.0], 2)",
          "out": "[15.0, 25.0, 35.0]"
        }
      ],
      "tests": [
        {
          "name": "Width-2 sliding averages",
          "expr": "running_window_avg([10.0, 20.0, 30.0, 40.0], 2)"
        },
        {
          "name": "Full-length window w == len(values)",
          "expr": "running_window_avg([2.0, 4.0, 6.0], 3)"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Width-2 sliding averages",
            "expr": "running_window_avg([10.0, 20.0, 30.0, 40.0], 2)"
          },
          {
            "name": "Full-length window w == len(values)",
            "expr": "running_window_avg([2.0, 4.0, 6.0], 3)"
          }
        ]
      }
    },
    {
      "id": "cp2-w10-code-doubling-table",
      "course_id": "cp2",
      "week": 10,
      "w": 10,
      "topic": "cp2_w10_perf",
      "topicId": "cp2_w10_perf",
      "difficulty": 3,
      "diff": 3,
      "difficultyLabel": "challenging",
      "activity_type": "code",
      "activity_family": "code",
      "title": "Empirical Doubling-Ratio Table",
      "skills": [
        "profiling"
      ],
      "part": "CHALLENGE",
      "estimated_minutes": 20,
      "prerequisites": [
        "cp2-w10-code-hotspot-pct"
      ],
      "review_prerequisites": [
        "cp1:lists",
        "cp1:conditionals"
      ],
      "hints": [
        "Loop over consecutive pairs `(n1, t1), (n2, t2)` and compute `ratio = round(t2 / t1, 2)`.",
        "Classify each ratio using the stated empirical cutoffs: `< 1.4 -> 'near-1x'`, `< 3.0 -> 'near-2x'`, otherwise `'near-4x'`."
      ],
      "story": "Optional Empirical Bridge: when you double a sensor log's size (`N -> 2N`), measuring the runtime ratio `t(2N) / t(N)` shows directly whether runtime stays flat (`~1x`), doubles (`~2x`), or quadruples (`~4x`).",
      "mode": "function",
      "fn": "analyze_doubling_ratios",
      "prompt": "Write `analyze_doubling_ratios(measurements)` where `measurements` is a list of `(n, ms)` tuples with at least 2 entries and positive `ms` values.\n\n- If `len(measurements) < 2` or any `ms <= 0`, raise `ValueError`.\n- For each consecutive pair `(n1, t1)` and `(n2, t2)`, append a dict:\n  - `\"n_from\"`: `n1`\n  - `\"n_to\"`: `n2`\n  - `\"ratio\"`: `round(t2 / t1, 2)`\n  - `\"trend\"`: `\"near-1x\"` if `ratio < 1.4`, `\"near-2x\"` if `1.4 <= ratio < 3.0`, else `\"near-4x\"`\n- Return the list of dicts.",
      "task": "Write `analyze_doubling_ratios(measurements)` where `measurements` is a list of `(n, ms)` tuples with at least 2 entries and positive `ms` values.\n\n- If `len(measurements) < 2` or any `ms <= 0`, raise `ValueError`.\n- For each consecutive pair `(n1, t1)` and `(n2, t2)`, append a dict:\n  - `\"n_from\"`: `n1`\n  - `\"n_to\"`: `n2`\n  - `\"ratio\"`: `round(t2 / t1, 2)`\n  - `\"trend\"`: `\"near-1x\"` if `ratio < 1.4`, `\"near-2x\"` if `1.4 <= ratio < 3.0`, else `\"near-4x\"`\n- Return the list of dicts.",
      "starter": "def analyze_doubling_ratios(measurements):\n    \"\"\"Compute consecutive runtime ratios and empirical doubling labels.\"\"\"\n    pass\n",
      "starter_code": "def analyze_doubling_ratios(measurements):\n    \"\"\"Compute consecutive runtime ratios and empirical doubling labels.\"\"\"\n    pass\n",
      "examples": [
        {
          "call": "analyze_doubling_ratios([(1000, 2.0), (2000, 4.1), (4000, 16.4)])",
          "out": "[{'n_from': 1000, 'n_to': 2000, 'ratio': 2.05, 'trend': 'near-2x'}, {'n_from': 2000, 'n_to': 4000, 'ratio': 4.0, 'trend': 'near-4x'}]"
        }
      ],
      "tests": [
        {
          "name": "Near-2x and near-4x steps",
          "expr": "analyze_doubling_ratios([(1000, 2.0), (2000, 4.1), (4000, 16.4)])"
        },
        {
          "name": "Near-1x flat timing",
          "expr": "analyze_doubling_ratios([(500, 1.0), (1000, 1.1)])"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Near-2x and near-4x steps",
            "expr": "analyze_doubling_ratios([(1000, 2.0), (2000, 4.1), (4000, 16.4)])"
          },
          {
            "name": "Near-1x flat timing",
            "expr": "analyze_doubling_ratios([(500, 1.0), (1000, 1.1)])"
          }
        ]
      }
    },
    {
      "id": "cp2-w10-chk",
      "course_id": "cp2",
      "week": 10,
      "w": 10,
      "topic": "cp2_w10_perf",
      "topicId": "cp2_w10_perf",
      "part": "CHECKPOINT",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 15,
      "activity_type": "checkpoint",
      "activity_family": "checkpoint",
      "title": "Week 10 Checkpoint · Empirical Timing & Stage Profiling",
      "prompt": "Complete Week 10 Checkpoint. All items are graded on the server.",
      "starter_code": "",
      "randomized": true,
      "variant_count": 3,
      "skills": [
        "profiling",
        "numpy_vec"
      ],
      "prerequisites": [
        "cp2_w07_numpy",
        "cp2_w09_testing"
      ],
      "review_prerequisites": [],
      "variants": [
        {
          "variant_index": 0,
          "label": "Variant A",
          "items": [
            {
              "id": "cp2-w10-chk-v0-q1",
              "course_id": "cp2",
              "week": 10,
              "w": 10,
              "topic": "cp2_w10_perf",
              "topicId": "cp2_w10_perf",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "title": "Choosing the Right Timer",
              "skills": [
                "profiling"
              ],
              "kind": "concept",
              "q": "Which Python timing function is recommended for measuring elapsed runtime of a pipeline stage?",
              "prompt": "Which Python timing function is recommended for measuring elapsed runtime of a pipeline stage?",
              "options": [
                "`time.perf_counter()` because it is high-resolution and monotonic",
                "`time.time()` because it ignores background CPU activity completely",
                "`time.sleep()` because it pauses other processes",
                "`datetime.date.today()` because it formats milliseconds automatically"
              ],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "cp2-w10-chk-v0-q2",
              "course_id": "cp2",
              "week": 10,
              "w": 10,
              "topic": "cp2_w10_perf",
              "topicId": "cp2_w10_perf",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "predict",
              "activity_family": "quiz",
              "title": "Bottleneck Share Calculation",
              "skills": [
                "profiling"
              ],
              "kind": "predict",
              "q": "What percentage does this stage-profile snippet print for the `analyze` stage?",
              "prompt": "What percentage does this stage-profile snippet print for the `analyze` stage?",
              "code": "timings = {'read': 4.0, 'clean': 6.0, 'analyze': 30.0}\ntotal = sum(timings.values())\nprint(round((timings['analyze'] / total) * 100, 1))\n",
              "starter_code": "",
              "options": [
                "75.0",
                "30.0",
                "60.0",
                "40.0"
              ],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "cp2-w10-chk-v0-c1",
              "course_id": "cp2",
              "week": 10,
              "w": 10,
              "topic": "cp2_w10_perf",
              "topicId": "cp2_w10_perf",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "code",
              "activity_family": "code",
              "title": "Compute Empirical Speedup",
              "skills": [
                "profiling"
              ],
              "mode": "function",
              "fn": "compute_speedup",
              "prompt": "Write `compute_speedup(before_ms, after_ms)` returning `round(before_ms / after_ms, 2)`. Raise `ValueError` if either duration is `<= 0`.",
              "task": "Write `compute_speedup(before_ms, after_ms)` returning `round(before_ms / after_ms, 2)`. Raise `ValueError` if either duration is `<= 0`.",
              "starter": "def compute_speedup(before_ms, after_ms):\n    pass\n",
              "starter_code": "def compute_speedup(before_ms, after_ms):\n    pass\n",
              "tests": [
                {
                  "name": "4x speedup",
                  "expr": "compute_speedup(80.0, 20.0)"
                }
              ],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "4x speedup",
                    "expr": "compute_speedup(80.0, 20.0)"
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
              "id": "cp2-w10-chk-v1-q1",
              "course_id": "cp2",
              "week": 10,
              "w": 10,
              "topic": "cp2_w10_perf",
              "topicId": "cp2_w10_perf",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "title": "Verify Equivalence First",
              "skills": [
                "profiling",
                "assert_test"
              ],
              "kind": "concept",
              "q": "You rewrote a slow smoothing stage and measured a 6× speedup. What MUST you confirm before reporting that speedup?",
              "prompt": "You rewrote a slow smoothing stage and measured a 6× speedup. What MUST you confirm before reporting that speedup?",
              "options": [
                "That the optimized function produces the same outputs as the reference on your assert tests",
                "That the new function uses fewer variable names than the old one",
                "That the benchmark was run only once so the timer stays cold",
                "That all original assert statements were removed for faster execution"
              ],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "cp2-w10-chk-v1-q2",
              "course_id": "cp2",
              "week": 10,
              "w": 10,
              "topic": "cp2_w10_perf",
              "topicId": "cp2_w10_perf",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "bug",
              "activity_family": "bug",
              "title": "Fix Unsorted Median Timing",
              "skills": [
                "profiling"
              ],
              "mode": "function",
              "fn": "median_time",
              "story": "This helper computes the median trial duration, but it forgets to sort the list first.",
              "prompt": "Select the faulty line. The intended change is to fix `median_time(times)` so it returns the exact median of a non-empty list of trial durations without mutating `times` (raise `ValueError` if empty).",
              "symptom": "wrong output",
              "buggy": "def median_time(times):\n    if not times:\n        raise ValueError(\"empty\")\n    ordered = list(times)\n    mid = len(ordered) // 2\n    if len(ordered) % 2 == 1:\n        return float(ordered[mid])\n    return (ordered[mid - 1] + ordered[mid]) / 2.0\n",
              "code": "def median_time(times):\n    if not times:\n        raise ValueError(\"empty\")\n    ordered = list(times)\n    mid = len(ordered) // 2\n    if len(ordered) % 2 == 1:\n        return float(ordered[mid])\n    return (ordered[mid - 1] + ordered[mid]) / 2.0\n",
              "starter_code": "def median_time(times):\n    if not times:\n        raise ValueError(\"empty\")\n    ordered = list(times)\n    mid = len(ordered) // 2\n    if len(ordered) % 2 == 1:\n        return float(ordered[mid])\n    return (ordered[mid - 1] + ordered[mid]) / 2.0\n",
              "tests": [
                {
                  "name": "Unsorted odd trials",
                  "expr": "median_time([9.0, 2.0, 5.0])"
                }
              ],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Unsorted odd trials",
                    "expr": "median_time([9.0, 2.0, 5.0])"
                  }
                ]
              }
            },
            {
              "id": "cp2-w10-chk-v1-c1",
              "course_id": "cp2",
              "week": 10,
              "w": 10,
              "topic": "cp2_w10_perf",
              "topicId": "cp2_w10_perf",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "code",
              "activity_family": "code",
              "title": "Fast Common Sensor IDs with set",
              "skills": [
                "profiling",
                "dict_pipeline"
              ],
              "mode": "function",
              "fn": "common_ids_fast",
              "prompt": "Write `common_ids_fast(ids_a, ids_b)` using `set` to return a sorted list of unique sensor IDs present in both inputs.",
              "task": "Write `common_ids_fast(ids_a, ids_b)` using `set` to return a sorted list of unique sensor IDs present in both inputs.",
              "starter": "def common_ids_fast(ids_a, ids_b):\n    pass\n",
              "starter_code": "def common_ids_fast(ids_a, ids_b):\n    pass\n",
              "tests": [
                {
                  "name": "Overlap with duplicates",
                  "expr": "common_ids_fast(['S3', 'S1', 'S1'], ['S1', 'S2', 'S3'])"
                }
              ],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Overlap with duplicates",
                    "expr": "common_ids_fast(['S3', 'S1', 'S1'], ['S1', 'S2', 'S3'])"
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
              "id": "cp2-w10-chk-v2-q1",
              "course_id": "cp2",
              "week": 10,
              "w": 10,
              "topic": "cp2_w10_perf",
              "topicId": "cp2_w10_perf",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "title": "Why Run 5–10 Timing Trials?",
              "skills": [
                "profiling"
              ],
              "kind": "concept",
              "q": "Why does CP2 recommend running 5–10 trials and reporting the mean or median instead of trusting 1 single timing run?",
              "prompt": "Why does CP2 recommend running 5–10 trials and reporting the mean or median instead of trusting 1 single timing run?",
              "options": [
                "Background OS tasks and cache warm-up cause single-run jitter, so repeated trials give a reliable measurement",
                "Because Python refuses to return float values from `perf_counter()` on the first call",
                "Because running 10 trials permanently speeds up the CPU clock",
                "Because `time.perf_counter()` resets to 0 after every 5 calls"
              ],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "cp2-w10-chk-v2-q2",
              "course_id": "cp2",
              "week": 10,
              "w": 10,
              "topic": "cp2_w10_perf",
              "topicId": "cp2_w10_perf",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "predict",
              "activity_family": "quiz",
              "title": "5x Read vs 2x Compute",
              "skills": [
                "profiling"
              ],
              "kind": "predict",
              "q": "Compare a 5× speedup on the 5 ms `read` stage (`opt_a`) against a 2× speedup on the 80 ms `compute` stage (`opt_b`). What is printed?",
              "prompt": "Compare a 5× speedup on the 5 ms `read` stage (`opt_a`) against a 2× speedup on the 80 ms `compute` stage (`opt_b`). What is printed?",
              "code": "before = {'read': 5.0, 'compute': 80.0, 'write': 15.0}\nopt_a = before['read'] / 5 + before['compute'] + before['write']\nopt_b = before['read'] + before['compute'] / 2 + before['write']\nprint(opt_a, opt_b)\n",
              "starter_code": "",
              "options": [
                "96.0 60.0",
                "60.0 96.0",
                "85.0 50.0",
                "96.0 40.0"
              ],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "cp2-w10-chk-v2-c1",
              "course_id": "cp2",
              "week": 10,
              "w": 10,
              "topic": "cp2_w10_perf",
              "topicId": "cp2_w10_perf",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "code",
              "activity_family": "code",
              "title": "Locate Bottleneck Stage",
              "skills": [
                "profiling"
              ],
              "mode": "function",
              "fn": "find_bottleneck_stage",
              "prompt": "Write `find_bottleneck_stage(timings_dict)` returning `(stage_name, ms)` for the slowest stage in a non-empty `{stage: ms}` dict (raise `ValueError` if empty).",
              "task": "Write `find_bottleneck_stage(timings_dict)` returning `(stage_name, ms)` for the slowest stage in a non-empty `{stage: ms}` dict (raise `ValueError` if empty).",
              "starter": "def find_bottleneck_stage(timings_dict):\n    pass\n",
              "starter_code": "def find_bottleneck_stage(timings_dict):\n    pass\n",
              "tests": [
                {
                  "name": "Finds slowest stage",
                  "expr": "find_bottleneck_stage({'read': 3.2, 'clean': 18.5, 'out': 2.1})"
                }
              ],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Finds slowest stage",
                    "expr": "find_bottleneck_stage({'read': 3.2, 'clean': 18.5, 'out': 2.1})"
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
      "id": "cp2-w11-concept-import-style",
      "course_id": "cp2",
      "week": 11,
      "w": 11,
      "topic": "cp2_w11_modules",
      "topicId": "cp2_w11_modules",
      "difficulty": 1,
      "diff": 1,
      "difficultyLabel": "basic",
      "activity_type": "concept",
      "activity_family": "quiz",
      "title": "Clean Imports vs Wildcard import *",
      "skills": [
        "modules"
      ],
      "part": "CORE",
      "estimated_minutes": 10,
      "prerequisites": [
        "cp2_w03_modular",
        "cp2_w09_testing"
      ],
      "review_prerequisites": [
        "cp1:functions"
      ],
      "hints": [
        "Compare explicit imports (`import cleaner` or `from cleaner import clip_values`) against pulling every symbol blindly into your namespace.",
        "Ask what happens if two modules both define a helper named `clean` or `sum`."
      ],
      "kind": "concept",
      "q": "When importing helpers from `cleaner.py` into `main.py`, why is `import cleaner` or `from cleaner import clip_values` preferred over `from cleaner import *`?",
      "prompt": "When importing helpers from `cleaner.py` into `main.py`, why is `import cleaner` or `from cleaner import clip_values` preferred over `from cleaner import *`?",
      "code": "",
      "starter_code": "",
      "options": [
        "Explicit imports keep every symbol's origin clear and prevent silent name collisions with other modules or built-ins",
        "`from cleaner import *` causes a `SyntaxError` in Python 3",
        "`import cleaner` runs twice as fast because it skips reading `cleaner.py`",
        "`from cleaner import clip_values` automatically hides bugs inside `clip_values`"
      ],
      "grader": {
        "rpc": "grade_quiz_answer",
        "mode": "quiz",
        "harness": false
      }
    },
    {
      "id": "cp2-w11-concept-main-guard",
      "course_id": "cp2",
      "week": 11,
      "w": 11,
      "topic": "cp2_w11_modules",
      "topicId": "cp2_w11_modules",
      "difficulty": 1,
      "diff": 1,
      "difficultyLabel": "basic",
      "activity_type": "concept",
      "activity_family": "quiz",
      "title": "How if __name__ == '__main__': Protects Modules",
      "skills": [
        "modules"
      ],
      "part": "CORE",
      "estimated_minutes": 10,
      "prerequisites": [
        "cp2_w03_modular"
      ],
      "review_prerequisites": [
        "cp1:functions"
      ],
      "hints": [
        "Check what Python sets `__name__` to when `cleaner.py` is run directly vs imported by `main.py`.",
        "Think about what happens to top-level `print()` or demo code during `import cleaner` if there is no guard."
      ],
      "kind": "concept",
      "q": "What value does `__name__` hold inside `cleaner.py` when `main.py` executes `import cleaner`, and why should self-test code live inside `if __name__ == \"__main__\":`?",
      "prompt": "What value does `__name__` hold inside `cleaner.py` when `main.py` executes `import cleaner`, and why should self-test code live inside `if __name__ == \"__main__\":`?",
      "code": "",
      "starter_code": "",
      "options": [
        "`__name__` is `\"cleaner\"` when imported, so guarding self-tests prevents them from running as side effects during import",
        "`__name__` is always `\"__main__\"` whether run directly or imported",
        "`__name__` is `None` during import, so guarded code runs twice",
        "`if __name__ == \"__main__\":` is required for Python to allow `def` statements inside a module"
      ],
      "grader": {
        "rpc": "grade_quiz_answer",
        "mode": "quiz",
        "harness": false
      }
    },
    {
      "id": "cp2-w11-code-stdlib-audit",
      "course_id": "cp2",
      "week": 11,
      "w": 11,
      "topic": "cp2_w11_modules",
      "topicId": "cp2_w11_modules",
      "difficulty": 1,
      "diff": 1,
      "difficultyLabel": "basic",
      "activity_type": "code",
      "activity_family": "code",
      "title": "Detect Stdlib Shadowing Filenames",
      "skills": [
        "modules"
      ],
      "part": "CORE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w11-concept-import-style"
      ],
      "review_prerequisites": [
        "cp1:strings",
        "cp1:lists"
      ],
      "hints": [
        "Store the 8 reserved stdlib filenames (`csv.py`, `json.py`, `math.py`, `time.py`, `random.py`, `io.py`, `os.py`, `sys.py`) in a `set`.",
        "Extract the file basename (the part after the last `/` or `\\`) before checking membership, then return the matching entries sorted."
      ],
      "story": "Naming a project helper `csv.py` or `math.py` shadows Python's standard library and breaks `import csv` across the entire project! Write a pre-flight filename auditor.",
      "mode": "function",
      "fn": "find_shadowed_files",
      "prompt": "Write `find_shadowed_files(filenames)`:\n\n- Check each filename (or relative path like `\"src/csv.py\"`) by inspecting its basename (`csv.py`, `json.py`, `math.py`, `time.py`, `random.py`, `io.py`, `os.py`, `sys.py`).\n- Return a sorted list of the original strings from `filenames` whose basename matches any of those 8 stdlib filenames.\n- Ignore safe names like `loader.py`, `cleaner.py`, or `csv_loader.py`.",
      "task": "Write `find_shadowed_files(filenames)`:\n\n- Check each filename (or relative path like `\"src/csv.py\"`) by inspecting its basename (`csv.py`, `json.py`, `math.py`, `time.py`, `random.py`, `io.py`, `os.py`, `sys.py`).\n- Return a sorted list of the original strings from `filenames` whose basename matches any of those 8 stdlib filenames.\n- Ignore safe names like `loader.py`, `cleaner.py`, or `csv_loader.py`.",
      "starter": "STDLIB_FILES = {\n    'csv.py', 'json.py', 'math.py', 'time.py',\n    'random.py', 'io.py', 'os.py', 'sys.py',\n}\n\ndef find_shadowed_files(filenames):\n    \"\"\"Return sorted list of filenames colliding with Python stdlib module names.\"\"\"\n    pass\n",
      "starter_code": "STDLIB_FILES = {\n    'csv.py', 'json.py', 'math.py', 'time.py',\n    'random.py', 'io.py', 'os.py', 'sys.py',\n}\n\ndef find_shadowed_files(filenames):\n    \"\"\"Return sorted list of filenames colliding with Python stdlib module names.\"\"\"\n    pass\n",
      "examples": [
        {
          "call": "find_shadowed_files(['loader.py', 'csv.py', 'src/math.py', 'csv_loader.py'])",
          "out": "['csv.py', 'src/math.py']"
        }
      ],
      "tests": [
        {
          "name": "Catches root and nested collisions",
          "expr": "find_shadowed_files(['loader.py', 'csv.py', 'src/math.py', 'csv_loader.py'])"
        },
        {
          "name": "All clean filenames returns empty",
          "expr": "find_shadowed_files(['main.py', 'loader.py', 'cleaner.py'])"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Catches root and nested collisions",
            "expr": "find_shadowed_files(['loader.py', 'csv.py', 'src/math.py', 'csv_loader.py'])"
          },
          {
            "name": "All clean filenames returns empty",
            "expr": "find_shadowed_files(['main.py', 'loader.py', 'cleaner.py'])"
          }
        ]
      }
    },
    {
      "id": "cp2-w11-code-stage-assign",
      "course_id": "cp2",
      "week": 11,
      "w": 11,
      "topic": "cp2_w11_modules",
      "topicId": "cp2_w11_modules",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "activity_type": "code",
      "activity_family": "code",
      "title": "Map Pipeline Functions to Stage Modules",
      "skills": [
        "modules",
        "decomposition"
      ],
      "part": "CORE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w11-concept-import-style"
      ],
      "review_prerequisites": [
        "cp1:dicts",
        "cp1:lists"
      ],
      "hints": [
        "Use a lookup dict mapping `'read' -> 'loader.py'`, `'clean' -> 'cleaner.py'`, `'process' -> 'analyzer.py'`, and `'output' -> 'reporter.py'`.",
        "Pre-initialize all four keys with empty lists `[]` and raise `ValueError` if an unknown stage appears."
      ],
      "story": "Split a flat notebook's helper functions into four focused `.py` stage modules.",
      "mode": "function",
      "fn": "assign_functions_to_modules",
      "prompt": "Write `assign_functions_to_modules(items)` where `items` is a list of `(fn_name, stage)` tuples.\n\n- Map stages to module filenames:\n  - `\"read\"` → `\"loader.py\"`\n  - `\"clean\"` → `\"cleaner.py\"`\n  - `\"process\"` → `\"analyzer.py\"`\n  - `\"output\"` → `\"reporter.py\"`\n- Return a dict containing all 4 module keys (each initialized to a list), appending each `fn_name` in input order.\n- Raise `ValueError` if any `stage` is not one of the four valid stages.",
      "task": "Write `assign_functions_to_modules(items)` where `items` is a list of `(fn_name, stage)` tuples.\n\n- Map stages to module filenames:\n  - `\"read\"` → `\"loader.py\"`\n  - `\"clean\"` → `\"cleaner.py\"`\n  - `\"process\"` → `\"analyzer.py\"`\n  - `\"output\"` → `\"reporter.py\"`\n- Return a dict containing all 4 module keys (each initialized to a list), appending each `fn_name` in input order.\n- Raise `ValueError` if any `stage` is not one of the four valid stages.",
      "starter": "def assign_functions_to_modules(items):\n    \"\"\"Group (fn_name, stage) pairs into loader/cleaner/analyzer/reporter module lists.\"\"\"\n    pass\n",
      "starter_code": "def assign_functions_to_modules(items):\n    \"\"\"Group (fn_name, stage) pairs into loader/cleaner/analyzer/reporter module lists.\"\"\"\n    pass\n",
      "examples": [
        {
          "call": "assign_functions_to_modules([('read_csv', 'read'), ('clip_temps', 'clean'), ('mean_temp', 'process')])",
          "out": "{'loader.py': ['read_csv'], 'cleaner.py': ['clip_temps'], 'analyzer.py': ['mean_temp'], 'reporter.py': []}"
        }
      ],
      "tests": [
        {
          "name": "Routes three stages and keeps empty reporter.py",
          "expr": "assign_functions_to_modules([('read_csv', 'read'), ('clip_temps', 'clean'), ('mean_temp', 'process')])"
        },
        {
          "name": "Multiple functions in same module preserve order",
          "expr": "assign_functions_to_modules([('fill_gaps', 'clean'), ('clip_bounds', 'clean'), ('format_table', 'output')])"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Routes three stages and keeps empty reporter.py",
            "expr": "assign_functions_to_modules([('read_csv', 'read'), ('clip_temps', 'clean'), ('mean_temp', 'process')])"
          },
          {
            "name": "Multiple functions in same module preserve order",
            "expr": "assign_functions_to_modules([('fill_gaps', 'clean'), ('clip_bounds', 'clean'), ('format_table', 'output')])"
          }
        ]
      }
    },
    {
      "id": "cp2-w11-bug-import-side-effect",
      "course_id": "cp2",
      "week": 11,
      "w": 11,
      "topic": "cp2_w11_modules",
      "topicId": "cp2_w11_modules",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "activity_type": "bug",
      "activity_family": "bug",
      "title": "Fix the Broken Module Hygiene Checker",
      "skills": [
        "modules"
      ],
      "part": "CORE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w11-concept-main-guard"
      ],
      "review_prerequisites": [
        "cp1:strings",
        "cp1:conditionals"
      ],
      "hints": [
        "Line 5 checks `line.startswith('import *')`, which never matches `from cleaner import *`!",
        "Line 7 checks for `'\"main\"'` instead of `'\"__main__\"'` (or `'\\'__main__\\''`)."
      ],
      "mode": "function",
      "fn": "has_clean_imports_and_guard",
      "story": "Your project pre-flight checker is supposed to reject wildcard `import *` statements and confirm `if __name__ == '__main__':` is present, but it has two bugs.",
      "prompt": "Fix `has_clean_imports_and_guard(source_text)` so it returns `True` iff:\n\n- No non-comment line contains a wildcard import (`import *`), AND\n- At least one non-comment line contains a `__name__` guard checking `\"__main__\"` or `'__main__'`.",
      "symptom": "wrong output",
      "buggy": "def has_clean_imports_and_guard(source_text):\n    has_guard = False\n    for raw_line in source_text.splitlines():\n        line = raw_line.split(\"#\", 1)[0].strip()\n        if line.startswith(\"import *\"):\n            return False\n        if \"__name__\" in line and '\"main\"' in line:\n            has_guard = True\n    return has_guard\n",
      "code": "def has_clean_imports_and_guard(source_text):\n    has_guard = False\n    for raw_line in source_text.splitlines():\n        line = raw_line.split(\"#\", 1)[0].strip()\n        if line.startswith(\"import *\"):\n            return False\n        if \"__name__\" in line and '\"main\"' in line:\n            has_guard = True\n    return has_guard\n",
      "starter_code": "def has_clean_imports_and_guard(source_text):\n    has_guard = False\n    for raw_line in source_text.splitlines():\n        line = raw_line.split(\"#\", 1)[0].strip()\n        if line.startswith(\"import *\"):\n            return False\n        if \"__name__\" in line and '\"main\"' in line:\n            has_guard = True\n    return has_guard\n",
      "tests": [
        {
          "name": "Clean explicit import with double-quoted guard",
          "expr": "has_clean_imports_and_guard('from cleaner import clip\\nif __name__ == \"__main__\":\\n    print(1)')"
        },
        {
          "name": "Rejects wildcard from-import",
          "expr": "has_clean_imports_and_guard('from cleaner import *\\nif __name__ == \"__main__\":\\n    print(1)')"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Clean explicit import with double-quoted guard",
            "expr": "has_clean_imports_and_guard('from cleaner import clip\\nif __name__ == \"__main__\":\\n    print(1)')"
          },
          {
            "name": "Rejects wildcard from-import",
            "expr": "has_clean_imports_and_guard('from cleaner import *\\nif __name__ == \"__main__\":\\n    print(1)')"
          }
        ]
      }
    },
    {
      "id": "cp2-w11-predict-dunder-name",
      "course_id": "cp2",
      "week": 11,
      "w": 11,
      "topic": "cp2_w11_modules",
      "topicId": "cp2_w11_modules",
      "difficulty": 1,
      "diff": 1,
      "difficultyLabel": "basic",
      "activity_type": "predict",
      "activity_family": "quiz",
      "title": "Trace Top-Level vs Guarded Module Code",
      "skills": [
        "modules"
      ],
      "part": "PRACTICE",
      "estimated_minutes": 10,
      "prerequisites": [
        "cp2-w11-concept-main-guard"
      ],
      "review_prerequisites": [
        "cp1:functions"
      ],
      "hints": [
        "Top-level statements outside `def` and outside `if __name__ == '__main__':` execute as soon as the module is imported.",
        "Code inside `if __name__ == '__main__':` does NOT execute during `import cal_helpers`."
      ],
      "kind": "predict",
      "q": "When you run `main.py` (which imports `cal_helpers.py` and prints `cal_helpers.scale(5)`), what is printed?",
      "prompt": "When you run `main.py` (which imports `cal_helpers.py` and prints `cal_helpers.scale(5)`), what is printed?",
      "code": "# Suppose cal_helpers.py contains:\n#   print('CAL_INIT')\n#   def scale(v): return v * 2\n#   if __name__ == '__main__':\n#       print('SELF_TEST')\n#\n# And main.py runs:\n#   import cal_helpers\n#   print(cal_helpers.scale(5))\n",
      "starter_code": "",
      "options": [
        "CAL_INIT\n10",
        "CAL_INIT\nSELF_TEST\n10",
        "10",
        "SELF_TEST\n10"
      ],
      "grader": {
        "rpc": "grade_quiz_answer",
        "mode": "quiz",
        "harness": false
      }
    },
    {
      "id": "cp2-w11-dec-module-layout",
      "course_id": "cp2",
      "week": 11,
      "w": 11,
      "topic": "cp2_w11_modules",
      "topicId": "cp2_w11_modules",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "activity_type": "decompose",
      "activity_family": "decompose",
      "title": "Refactor a Flat Notebook into Stage Modules",
      "skills": [
        "modules",
        "decomposition"
      ],
      "part": "PRACTICE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w11-code-stage-assign"
      ],
      "review_prerequisites": [
        "cp1:functions"
      ],
      "hints": [
        "Follow the pipeline flow from Read (`loader.py`) through Output (`reporter.py`), then wire `main.py` and `test_pipeline.py`.",
        "Exclude the two decoys that cause stdlib shadowing or wildcard namespace collisions."
      ],
      "story": "Your 200-line prototype notebook works, and now it is time to turn it into a clean multi-file project folder.",
      "kind": "decompose",
      "prompt": "Order the 6 steps to organize the project into clean `.py` modules from input to verification (exclude the 2 decoys).",
      "pool": [
        "Move formatting and plotting helpers into reporter.py",
        "Rename loader.py to csv.py so it matches the CSV data format",
        "Move file reading and schema checks into loader.py",
        "Add test_pipeline.py to import and assert each module independently",
        "Move missing-value and bounds cleaning helpers into cleaner.py",
        "Use from cleaner import * inside every file to skip naming functions",
        "Wire the stages in a thin main.py guarded by if __name__ == '__main__':",
        "Move numeric summary and signal calculations into analyzer.py"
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
      "id": "cp2-w11-code-check-layout",
      "course_id": "cp2",
      "week": 11,
      "w": 11,
      "topic": "cp2_w11_modules",
      "topicId": "cp2_w11_modules",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "activity_type": "code",
      "activity_family": "code",
      "title": "Verify Required Project Folder Files",
      "skills": [
        "modules"
      ],
      "part": "PRACTICE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w11-code-stdlib-audit"
      ],
      "review_prerequisites": [
        "cp1:lists"
      ],
      "hints": [
        "Convert `existing` to a `set` for fast lookup.",
        "Iterate through `required` in order and keep paths absent from `existing`."
      ],
      "story": "Check whether a student project folder contains every expected module before running the integration script.",
      "mode": "function",
      "fn": "find_missing_files",
      "prompt": "Write `find_missing_files(existing, required)`:\n\n- Return a list of relative paths from `required` that are NOT present in `existing`.\n- Preserve the exact order of `required`.\n- Never mutate `existing` or `required`.",
      "task": "Write `find_missing_files(existing, required)`:\n\n- Return a list of relative paths from `required` that are NOT present in `existing`.\n- Preserve the exact order of `required`.\n- Never mutate `existing` or `required`.",
      "starter": "def find_missing_files(existing, required):\n    \"\"\"Return required relative paths absent from existing, preserving order.\"\"\"\n    pass\n",
      "starter_code": "def find_missing_files(existing, required):\n    \"\"\"Return required relative paths absent from existing, preserving order.\"\"\"\n    pass\n",
      "examples": [
        {
          "call": "find_missing_files(['main.py', 'src/loader.py'], ['main.py', 'src/loader.py', 'src/cleaner.py', 'test_pipeline.py'])",
          "out": "['src/cleaner.py', 'test_pipeline.py']"
        }
      ],
      "tests": [
        {
          "name": "Detects two missing files in order",
          "expr": "find_missing_files(['main.py', 'src/loader.py'], ['main.py', 'src/loader.py', 'src/cleaner.py', 'test_pipeline.py'])"
        },
        {
          "name": "Complete project returns empty list",
          "expr": "find_missing_files(['main.py', 'cleaner.py', 'README.md'], ['main.py', 'cleaner.py'])"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Detects two missing files in order",
            "expr": "find_missing_files(['main.py', 'src/loader.py'], ['main.py', 'src/loader.py', 'src/cleaner.py', 'test_pipeline.py'])"
          },
          {
            "name": "Complete project returns empty list",
            "expr": "find_missing_files(['main.py', 'cleaner.py', 'README.md'], ['main.py', 'cleaner.py'])"
          }
        ]
      }
    },
    {
      "id": "cp2-w11-code-syspath-dedup",
      "course_id": "cp2",
      "week": 11,
      "w": 11,
      "topic": "cp2_w11_modules",
      "topicId": "cp2_w11_modules",
      "difficulty": 3,
      "diff": 3,
      "difficultyLabel": "challenging",
      "activity_type": "code",
      "activity_family": "code",
      "title": "Idempotent Import-Path Prepend (Extension)",
      "skills": [
        "modules"
      ],
      "part": "CHALLENGE",
      "estimated_minutes": 20,
      "prerequisites": [
        "cp2-w11-code-check-layout"
      ],
      "review_prerequisites": [
        "cp1:lists",
        "cp1:strings"
      ],
      "hints": [
        "Normalize a path string by stripping whitespace and trailing `'/'` (except keep `'/'` if the string is just `'/'`).",
        "Return a NEW list (`list(path_list)` or `[norm_folder] + list(path_list)`) so `path_list` is never mutated."
      ],
      "story": "Optional Packaging Extension: re-running a notebook cell that unconditionally calls `sys.path.insert(0, 'src')` adds duplicate entries on every run. Write a pure, idempotent path helper.",
      "mode": "function",
      "fn": "prepend_unique_path",
      "prompt": "Write `prepend_unique_path(path_list, folder)`:\n\n- Normalize a path by trimming surrounding whitespace and removing trailing `'/'` characters (if a path is `'/'` or `'///'`, normalize it to `'/'`).\n- If the normalized `folder` is empty, raise `ValueError`.\n- If the normalized `folder` already matches the normalized form of any entry in `path_list`, return a shallow copy `list(path_list)` unchanged.\n- Otherwise return a new list with the normalized `folder` inserted at index `0`.\n- Never mutate `path_list`.",
      "task": "Write `prepend_unique_path(path_list, folder)`:\n\n- Normalize a path by trimming surrounding whitespace and removing trailing `'/'` characters (if a path is `'/'` or `'///'`, normalize it to `'/'`).\n- If the normalized `folder` is empty, raise `ValueError`.\n- If the normalized `folder` already matches the normalized form of any entry in `path_list`, return a shallow copy `list(path_list)` unchanged.\n- Otherwise return a new list with the normalized `folder` inserted at index `0`.\n- Never mutate `path_list`.",
      "starter": "def prepend_unique_path(path_list, folder):\n    \"\"\"Return a new path list with normalized folder prepended only if absent.\"\"\"\n    pass\n",
      "starter_code": "def prepend_unique_path(path_list, folder):\n    \"\"\"Return a new path list with normalized folder prepended only if absent.\"\"\"\n    pass\n",
      "examples": [
        {
          "call": "prepend_unique_path(['/usr/lib', 'project/src'], 'project/src/')",
          "out": "['/usr/lib', 'project/src']"
        },
        {
          "call": "prepend_unique_path(['/usr/lib'], 'src/')",
          "out": "['src', '/usr/lib']"
        }
      ],
      "tests": [
        {
          "name": "Prepends missing normalized folder",
          "expr": "prepend_unique_path(['/usr/lib'], 'src/')"
        },
        {
          "name": "Skips duplicate even with trailing slash",
          "expr": "prepend_unique_path(['/usr/lib', 'project/src'], 'project/src/')"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Prepends missing normalized folder",
            "expr": "prepend_unique_path(['/usr/lib'], 'src/')"
          },
          {
            "name": "Skips duplicate even with trailing slash",
            "expr": "prepend_unique_path(['/usr/lib', 'project/src'], 'project/src/')"
          }
        ]
      }
    },
    {
      "id": "cp2-w11-code-import-audit",
      "course_id": "cp2",
      "week": 11,
      "w": 11,
      "topic": "cp2_w11_modules",
      "topicId": "cp2_w11_modules",
      "difficulty": 3,
      "diff": 3,
      "difficultyLabel": "challenging",
      "activity_type": "code",
      "activity_family": "code",
      "title": "Audit Direct Mutual Imports (Extension)",
      "skills": [
        "modules",
        "contracts"
      ],
      "part": "CHALLENGE",
      "estimated_minutes": 20,
      "prerequisites": [
        "cp2-w11-code-stage-assign"
      ],
      "review_prerequisites": [
        "cp1:dicts",
        "cp1:loops"
      ],
      "hints": [
        "For each module `a` and each imported module `b` in `deps[a]`, check whether `a != b` and `a in deps.get(b, [])`.",
        "Normalize each mutual pair as `(min(a, b), max(a, b))` in a `set`, then return `sorted(pairs)`."
      ],
      "story": "Optional Dependency Extension: when `cleaner.py` imports `analyzer.py` AND `analyzer.py` imports `cleaner.py`, Python hits a circular import error. Detect every direct mutual-import pair.",
      "mode": "function",
      "fn": "find_mutual_imports",
      "prompt": "Write `find_mutual_imports(deps)` where `deps` maps each module name to a list of modules it imports (e.g., `{\"a\": [\"b\"], \"b\": [\"a\", \"c\"], \"c\": []}`).\n\n- Return a sorted list of unique `(mod_a, mod_b)` tuples with `mod_a < mod_b` where `mod_a` imports `mod_b` AND `mod_b` imports `mod_a`.\n- Ignore self-imports (`mod_a == mod_b`) and references to modules not present as keys in `deps`.",
      "task": "Write `find_mutual_imports(deps)` where `deps` maps each module name to a list of modules it imports (e.g., `{\"a\": [\"b\"], \"b\": [\"a\", \"c\"], \"c\": []}`).\n\n- Return a sorted list of unique `(mod_a, mod_b)` tuples with `mod_a < mod_b` where `mod_a` imports `mod_b` AND `mod_b` imports `mod_a`.\n- Ignore self-imports (`mod_a == mod_b`) and references to modules not present as keys in `deps`.",
      "starter": "def find_mutual_imports(deps):\n    \"\"\"Return sorted (a, b) pairs (a < b) of modules that directly import each other.\"\"\"\n    pass\n",
      "starter_code": "def find_mutual_imports(deps):\n    \"\"\"Return sorted (a, b) pairs (a < b) of modules that directly import each other.\"\"\"\n    pass\n",
      "examples": [
        {
          "call": "find_mutual_imports({'cleaner': ['analyzer'], 'analyzer': ['cleaner', 'math'], 'main': ['cleaner']})",
          "out": "[('analyzer', 'cleaner')]"
        }
      ],
      "tests": [
        {
          "name": "Finds one mutual import pair",
          "expr": "find_mutual_imports({'cleaner': ['analyzer'], 'analyzer': ['cleaner', 'math'], 'main': ['cleaner']})"
        },
        {
          "name": "Clean one-way pipeline returns empty",
          "expr": "find_mutual_imports({'main': ['loader', 'cleaner'], 'loader': [], 'cleaner': ['loader']})"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Finds one mutual import pair",
            "expr": "find_mutual_imports({'cleaner': ['analyzer'], 'analyzer': ['cleaner', 'math'], 'main': ['cleaner']})"
          },
          {
            "name": "Clean one-way pipeline returns empty",
            "expr": "find_mutual_imports({'main': ['loader', 'cleaner'], 'loader': [], 'cleaner': ['loader']})"
          }
        ]
      }
    },
    {
      "id": "cp2-w11-chk",
      "course_id": "cp2",
      "week": 11,
      "w": 11,
      "topic": "cp2_w11_modules",
      "topicId": "cp2_w11_modules",
      "part": "CHECKPOINT",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 15,
      "activity_type": "checkpoint",
      "activity_family": "checkpoint",
      "title": "Week 11 Checkpoint · Clean Modules, Imports & __main__",
      "prompt": "Complete Week 11 Checkpoint. All items are graded on the server.",
      "starter_code": "",
      "randomized": true,
      "variant_count": 3,
      "skills": [
        "modules",
        "decomposition"
      ],
      "prerequisites": [
        "cp2_w03_modular",
        "cp2_w09_testing"
      ],
      "review_prerequisites": [],
      "variants": [
        {
          "variant_index": 0,
          "label": "Variant A",
          "items": [
            {
              "id": "cp2-w11-chk-v0-q1",
              "course_id": "cp2",
              "week": 11,
              "w": 11,
              "topic": "cp2_w11_modules",
              "topicId": "cp2_w11_modules",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "title": "Purpose of if __name__ == '__main__':",
              "skills": [
                "modules"
              ],
              "kind": "concept",
              "q": "Why do we place demo runs and self-tests inside `if __name__ == \"__main__\":` in a helper module?",
              "prompt": "Why do we place demo runs and self-tests inside `if __name__ == \"__main__\":` in a helper module?",
              "options": [
                "So they run when executing that file directly, but stay quiet when another file imports it",
                "So Python exports the module's functions to the standard library",
                "Because Python refuses to import a file unless it contains `__main__`",
                "To make global variables automatically thread-safe"
              ],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "cp2-w11-chk-v0-q2",
              "course_id": "cp2",
              "week": 11,
              "w": 11,
              "topic": "cp2_w11_modules",
              "topicId": "cp2_w11_modules",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "title": "Why Avoid Wildcard Imports",
              "skills": [
                "modules"
              ],
              "kind": "concept",
              "q": "What is the main risk of writing `from analyzer import *` in `main.py`?",
              "prompt": "What is the main risk of writing `from analyzer import *` in `main.py`?",
              "options": [
                "It hides where names come from and can silently overwrite existing functions or variables",
                "It deletes unused functions from `analyzer.py` on disk",
                "It prevents `main.py` from defining any new functions",
                "It forces all imported functions to return `None`"
              ],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "cp2-w11-chk-v0-c1",
              "course_id": "cp2",
              "week": 11,
              "w": 11,
              "topic": "cp2_w11_modules",
              "topicId": "cp2_w11_modules",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "code",
              "activity_family": "code",
              "title": "Safe Module Filename Check",
              "skills": [
                "modules"
              ],
              "mode": "function",
              "fn": "is_safe_module_name",
              "prompt": "Write `is_safe_module_name(filename)` returning `True` iff `filename` ends with `'.py'`, its stem (before `'.py'`) is a valid Python identifier (`stem.isidentifier()`), and `filename` is NOT in `{'csv.py', 'json.py', 'math.py', 'time.py', 'random.py', 'io.py', 'os.py', 'sys.py'}`.",
              "task": "Write `is_safe_module_name(filename)` returning `True` iff `filename` ends with `'.py'`, its stem (before `'.py'`) is a valid Python identifier (`stem.isidentifier()`), and `filename` is NOT in `{'csv.py', 'json.py', 'math.py', 'time.py', 'random.py', 'io.py', 'os.py', 'sys.py'}`.",
              "starter": "def is_safe_module_name(filename):\n    pass\n",
              "starter_code": "def is_safe_module_name(filename):\n    pass\n",
              "tests": [
                {
                  "name": "Valid module name",
                  "expr": "is_safe_module_name('sensor_cleaner.py')"
                },
                {
                  "name": "Shadowed stdlib name",
                  "expr": "is_safe_module_name('csv.py')"
                }
              ],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Valid module name",
                    "expr": "is_safe_module_name('sensor_cleaner.py')"
                  },
                  {
                    "name": "Shadowed stdlib name",
                    "expr": "is_safe_module_name('csv.py')"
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
              "id": "cp2-w11-chk-v1-q1",
              "course_id": "cp2",
              "week": 11,
              "w": 11,
              "topic": "cp2_w11_modules",
              "topicId": "cp2_w11_modules",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "title": "Stdlib Shadowing Trap",
              "skills": [
                "modules"
              ],
              "kind": "concept",
              "q": "A student saves their CSV helper as `csv.py` in their project folder and then runs `import csv; csv.DictReader(...)` in `main.py`, getting `AttributeError`. Why?",
              "prompt": "A student saves their CSV helper as `csv.py` in their project folder and then runs `import csv; csv.DictReader(...)` in `main.py`, getting `AttributeError`. Why?",
              "options": [
                "Python imported the student's local `csv.py` instead of the standard library `csv` module",
                "Python's `csv` module does not include `DictReader`",
                "CSV files can only be imported inside `if __name__ == '__main__':`",
                "`main.py` cannot import more than one module at a time"
              ],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "cp2-w11-chk-v1-q2",
              "course_id": "cp2",
              "week": 11,
              "w": 11,
              "topic": "cp2_w11_modules",
              "topicId": "cp2_w11_modules",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "predict",
              "activity_family": "quiz",
              "title": "Guarded vs Unguarded Import Output",
              "skills": [
                "modules"
              ],
              "kind": "predict",
              "q": "What does running `main.py` print?",
              "prompt": "What does running `main.py` print?",
              "code": "# Suppose sensor_io.py has:\n#   print('A')\n#   if __name__ == '__main__':\n#       print('B')\n#\n# Running main.py executes:\n#   import sensor_io\n#   print('C')\n",
              "starter_code": "",
              "options": [
                "A\nC",
                "A\nB\nC",
                "C",
                "B\nC"
              ],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "cp2-w11-chk-v1-c1",
              "course_id": "cp2",
              "week": 11,
              "w": 11,
              "topic": "cp2_w11_modules",
              "topicId": "cp2_w11_modules",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "code",
              "activity_family": "code",
              "title": "Count Wildcard Imports",
              "skills": [
                "modules"
              ],
              "mode": "function",
              "fn": "count_wildcard_imports",
              "prompt": "Write `count_wildcard_imports(source_text)` returning the number of non-comment lines whose code (before any `#`) contains `import *`.",
              "task": "Write `count_wildcard_imports(source_text)` returning the number of non-comment lines whose code (before any `#`) contains `import *`.",
              "starter": "def count_wildcard_imports(source_text):\n    pass\n",
              "starter_code": "def count_wildcard_imports(source_text):\n    pass\n",
              "tests": [
                {
                  "name": "Counts two wildcard imports and ignores comment",
                  "expr": "count_wildcard_imports('from a import *\\n# from b import *\\nfrom c import *\\nimport math')"
                }
              ],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Counts two wildcard imports and ignores comment",
                    "expr": "count_wildcard_imports('from a import *\\n# from b import *\\nfrom c import *\\nimport math')"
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
              "id": "cp2-w11-chk-v2-q1",
              "course_id": "cp2",
              "week": 11,
              "w": 11,
              "topic": "cp2_w11_modules",
              "topicId": "cp2_w11_modules",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "title": "Stage Module Responsibility",
              "skills": [
                "modules",
                "decomposition"
              ],
              "kind": "concept",
              "q": "In a 4-module pipeline (`loader.py`, `cleaner.py`, `analyzer.py`, `reporter.py`), which module should own `clean_rows(raw_rows, lo, hi)`?",
              "prompt": "In a 4-module pipeline (`loader.py`, `cleaner.py`, `analyzer.py`, `reporter.py`), which module should own `clean_rows(raw_rows, lo, hi)`?",
              "options": [
                "`cleaner.py`",
                "`reporter.py`",
                "`loader.py` only if it also draws matplotlib charts",
                "`main.py` as a global loop without a function"
              ],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "cp2-w11-chk-v2-q2",
              "course_id": "cp2",
              "week": 11,
              "w": 11,
              "topic": "cp2_w11_modules",
              "topicId": "cp2_w11_modules",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "title": "Passing CONFIG Without Circular Imports",
              "skills": [
                "modules",
                "contracts"
              ],
              "kind": "concept",
              "q": "Instead of having `cleaner.py` write `from main import CONFIG`, what is the cleaner CP2 design?",
              "prompt": "Instead of having `cleaner.py` write `from main import CONFIG`, what is the cleaner CP2 design?",
              "options": [
                "Pass `cfg` (or explicit threshold parameters) into `cleaner.py` functions from `main.py`",
                "Duplicate `CONFIG` inside every single function body",
                "Use `global CONFIG` inside `cleaner.py`",
                "Merge `cleaner.py`, `loader.py`, and `main.py` back into one 400-line script"
              ],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "cp2-w11-chk-v2-c1",
              "course_id": "cp2",
              "week": 11,
              "w": 11,
              "topic": "cp2_w11_modules",
              "topicId": "cp2_w11_modules",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "code",
              "activity_family": "code",
              "title": "Detect __main__ Entry Guard",
              "skills": [
                "modules"
              ],
              "mode": "function",
              "fn": "has_main_guard",
              "prompt": "Write `has_main_guard(source_text)` returning `True` iff any non-comment line contains `__name__` and either `'__main__'` or `\"__main__\"`.",
              "task": "Write `has_main_guard(source_text)` returning `True` iff any non-comment line contains `__name__` and either `'__main__'` or `\"__main__\"`.",
              "starter": "def has_main_guard(source_text):\n    pass\n",
              "starter_code": "def has_main_guard(source_text):\n    pass\n",
              "tests": [
                {
                  "name": "Detects standard guard",
                  "expr": "has_main_guard('def run(): pass\\nif __name__ == \"__main__\":\\n    run()')"
                }
              ],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Detects standard guard",
                    "expr": "has_main_guard('def run(): pass\\nif __name__ == \"__main__\":\\n    run()')"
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
      "id": "cp2-w12-concept-per-sensor-norm",
      "course_id": "cp2",
      "week": 12,
      "w": 12,
      "topic": "cp2_w12_proj_start",
      "topicId": "cp2_w12_proj_start",
      "difficulty": 1,
      "diff": 1,
      "difficultyLabel": "basic",
      "activity_type": "concept",
      "activity_family": "quiz",
      "title": "Why Normalize Per Sensor Channel?",
      "skills": [
        "sensor_pipeline",
        "data_clean"
      ],
      "part": "CORE",
      "estimated_minutes": 10,
      "prerequisites": [
        "cp2_w11_modules"
      ],
      "review_prerequisites": [
        "cp1:dicts"
      ],
      "hints": [
        "Think about combining ambient room temps (20–24 C) with a hot CNC spindle (60–90 C) under one global [20, 90] scale.",
        "Compare how much of the [0, 1] range the ambient channel gets under global vs per-sensor min-max scaling."
      ],
      "kind": "concept",
      "q": "In our Guided Synthesis Case Study (Sensor Log Analyzer), a CSV log mixes ambient temperature readings (20–24 °C) and spindle bearing temperatures (60–90 °C). Why should min-max normalization run separately per `sensor_id` instead of using one global min/max?",
      "prompt": "In our Guided Synthesis Case Study (Sensor Log Analyzer), a CSV log mixes ambient temperature readings (20–24 °C) and spindle bearing temperatures (60–90 °C). Why should min-max normalization run separately per `sensor_id` instead of using one global min/max?",
      "code": "",
      "starter_code": "",
      "options": [
        "Per-sensor scaling maps each channel's own range onto [0, 1], preserving small ambient shifts instead of squashing them into a tiny slice",
        "Global min-max scaling causes a `SyntaxError` whenever two sensors share the same CSV file",
        "Per-sensor scaling deletes the lower-temperature channel automatically",
        "Global min-max scaling always returns negative numbers for readings above 50 °C"
      ],
      "grader": {
        "rpc": "grade_quiz_answer",
        "mode": "quiz",
        "harness": false
      }
    },
    {
      "id": "cp2-w12-code-read-validate-csv",
      "course_id": "cp2",
      "week": 12,
      "w": 12,
      "topic": "cp2_w12_proj_start",
      "topicId": "cp2_w12_proj_start",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "activity_type": "code",
      "activity_family": "code",
      "title": "Case Study Stage 1–2: CSV Ingest & Row Conservation",
      "skills": [
        "sensor_pipeline",
        "csv_json"
      ],
      "part": "CORE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w12-concept-per-sensor-norm"
      ],
      "review_prerequisites": [
        "cp1:files",
        "cp1:dicts"
      ],
      "hints": [
        "Use `csv.DictReader(io.StringIO(csv_text.strip()))` and verify `REQUIRED <= set(reader.fieldnames or [])` first (raise `ValueError` if missing).",
        "Every input row goes into either `valid` (non-empty timestamp & sensor_id, `status == 'OK'`, finite float in `[min_val, max_val]`) or `rejected` so `len(valid) + len(rejected) == total_rows`."
      ],
      "story": "Build the Read + Schema Gate stage of the Guided Synthesis Case Study (Sensor Log Analyzer), which you will mirror in your own assigned Semester Project.",
      "mode": "function",
      "fn": "ingest_sensor_csv",
      "prompt": "Write `ingest_sensor_csv(csv_text, min_val=0.0, max_val=150.0)`:\n\n- Parse `csv_text` with `csv.DictReader(io.StringIO(csv_text.strip()))`.\n- Required columns: `timestamp`, `sensor_id`, `value`, `status`. If any required column is missing, raise `ValueError`.\n- Partition rows into `(valid, rejected)` so every data row is accounted for (`len(valid) + len(rejected) == total_rows`):\n  - A row is **valid** iff trimmed `timestamp` and `sensor_id` are non-empty, trimmed `status == \"OK\"`, `value` converts to a finite `float` (`not math.isnan(v)` and `not math.isinf(v)`), and `min_val <= v <= max_val`.\n  - Append valid rows as `{\"timestamp\": ts, \"sensor_id\": sid, \"value\": v, \"status\": \"OK\"}`.\n  - Append any other row as a dict copy `dict(row)` into `rejected`.",
      "task": "Write `ingest_sensor_csv(csv_text, min_val=0.0, max_val=150.0)`:\n\n- Parse `csv_text` with `csv.DictReader(io.StringIO(csv_text.strip()))`.\n- Required columns: `timestamp`, `sensor_id`, `value`, `status`. If any required column is missing, raise `ValueError`.\n- Partition rows into `(valid, rejected)` so every data row is accounted for (`len(valid) + len(rejected) == total_rows`):\n  - A row is **valid** iff trimmed `timestamp` and `sensor_id` are non-empty, trimmed `status == \"OK\"`, `value` converts to a finite `float` (`not math.isnan(v)` and `not math.isinf(v)`), and `min_val <= v <= max_val`.\n  - Append valid rows as `{\"timestamp\": ts, \"sensor_id\": sid, \"value\": v, \"status\": \"OK\"}`.\n  - Append any other row as a dict copy `dict(row)` into `rejected`.",
      "starter": "import csv\nimport io\nimport math\n\nREQUIRED_COLS = {'timestamp', 'sensor_id', 'value', 'status'}\n\ndef ingest_sensor_csv(csv_text, min_val=0.0, max_val=150.0):\n    \"\"\"Validate CSV headers and partition rows into (valid, rejected).\"\"\"\n    pass\n",
      "starter_code": "import csv\nimport io\nimport math\n\nREQUIRED_COLS = {'timestamp', 'sensor_id', 'value', 'status'}\n\ndef ingest_sensor_csv(csv_text, min_val=0.0, max_val=150.0):\n    \"\"\"Validate CSV headers and partition rows into (valid, rejected).\"\"\"\n    pass\n",
      "examples": [
        {
          "call": "valid, rej = ingest_sensor_csv('timestamp,sensor_id,value,status\\n00:01,S1,62.5,OK\\n00:02,S1,ERR,OK\\n00:03,S1,70.0,FAULT'); (len(valid), len(rej))",
          "out": "(1, 2)"
        }
      ],
      "tests": [
        {
          "name": "Partitions valid vs bad-float and FAULT rows",
          "expr": "(lambda v, r: (v, len(r)))(*ingest_sensor_csv('timestamp,sensor_id,value,status\\n00:01,S1,62.5,OK\\n00:02,S1,ERR,OK\\n00:03,S1,70.0,FAULT'))"
        },
        {
          "name": "Boundary values min_val and max_val are valid",
          "expr": "(lambda v, r: (len(v), len(r), [x['value'] for x in v]))(*ingest_sensor_csv('timestamp,sensor_id,value,status\\n00:01,S1,0.0,OK\\n00:02,S1,150.0,OK\\n00:03,S1,150.1,OK'))"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Partitions valid vs bad-float and FAULT rows",
            "expr": "(lambda v, r: (v, len(r)))(*ingest_sensor_csv('timestamp,sensor_id,value,status\\n00:01,S1,62.5,OK\\n00:02,S1,ERR,OK\\n00:03,S1,70.0,FAULT'))"
          },
          {
            "name": "Boundary values min_val and max_val are valid",
            "expr": "(lambda v, r: (len(v), len(r), [x['value'] for x in v]))(*ingest_sensor_csv('timestamp,sensor_id,value,status\\n00:01,S1,0.0,OK\\n00:02,S1,150.0,OK\\n00:03,S1,150.1,OK'))"
          }
        ]
      }
    },
    {
      "id": "cp2-w12-code-norm-per-sensor",
      "course_id": "cp2",
      "week": 12,
      "w": 12,
      "topic": "cp2_w12_proj_start",
      "topicId": "cp2_w12_proj_start",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "activity_type": "code",
      "activity_family": "code",
      "title": "Case Study Stage 3: Pure Per-Sensor Min-Max Scaling",
      "skills": [
        "sensor_pipeline",
        "data_clean"
      ],
      "part": "CORE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w12-code-read-validate-csv"
      ],
      "review_prerequisites": [
        "cp1:dicts",
        "cp1:lists"
      ],
      "hints": [
        "First pass: collect numeric `value` lists in a dict grouped by `sensor_id`, then compute `(min(vals), max(vals))` per sensor.",
        "Second pass: build a copied dict `copy = dict(rec)` for each record and set `copy['norm_value'] = 0.0` when `hi == lo`, else `round((val - lo) / (hi - lo), 3)`."
      ],
      "story": "Implement Stage 3 of the Sensor Log Analyzer Guided Case Study: scale each sensor channel independently without mutating the caller's records.",
      "mode": "function",
      "fn": "normalize_per_sensor",
      "prompt": "Write `normalize_per_sensor(records)` where each record is a dict containing at least `\"sensor_id\"` and numeric `\"value\"`:\n\n- Compute `(min_val, max_val)` independently for each `sensor_id`.\n- Return a NEW list of copied dicts (`dict(rec)`) in the original order, adding `\"norm_value\"`:\n  - `0.0` if `max_val == min_val` (zero-range stuck-sensor guard).\n  - Otherwise `round((value - min_val) / (max_val - min_val), 3)`.\n- Never mutate `records` or any dict inside it.",
      "task": "Write `normalize_per_sensor(records)` where each record is a dict containing at least `\"sensor_id\"` and numeric `\"value\"`:\n\n- Compute `(min_val, max_val)` independently for each `sensor_id`.\n- Return a NEW list of copied dicts (`dict(rec)`) in the original order, adding `\"norm_value\"`:\n  - `0.0` if `max_val == min_val` (zero-range stuck-sensor guard).\n  - Otherwise `round((value - min_val) / (max_val - min_val), 3)`.\n- Never mutate `records` or any dict inside it.",
      "starter": "def normalize_per_sensor(records):\n    \"\"\"Return copied records with per-sensor min-max 'norm_value' (rounded to 3 decimals).\"\"\"\n    pass\n",
      "starter_code": "def normalize_per_sensor(records):\n    \"\"\"Return copied records with per-sensor min-max 'norm_value' (rounded to 3 decimals).\"\"\"\n    pass\n",
      "examples": [
        {
          "call": "normalize_per_sensor([{'sensor_id': 'S1', 'value': 60.0}, {'sensor_id': 'S1', 'value': 80.0}, {'sensor_id': 'S2', 'value': 22.0}])",
          "out": "[{'sensor_id': 'S1', 'value': 60.0, 'norm_value': 0.0}, {'sensor_id': 'S1', 'value': 80.0, 'norm_value': 1.0}, {'sensor_id': 'S2', 'value': 22.0, 'norm_value': 0.0}]"
        }
      ],
      "tests": [
        {
          "name": "Scales S1 and guards constant S2",
          "expr": "normalize_per_sensor([{'sensor_id': 'S1', 'value': 60.0}, {'sensor_id': 'S1', 'value': 80.0}, {'sensor_id': 'S2', 'value': 22.0}])"
        },
        {
          "name": "Interleaved two sensors keep independent ranges",
          "expr": "[r['norm_value'] for r in normalize_per_sensor([{'sensor_id': 'A', 'value': 20.0}, {'sensor_id': 'B', 'value': 100.0}, {'sensor_id': 'A', 'value': 24.0}, {'sensor_id': 'B', 'value': 200.0}, {'sensor_id': 'A', 'value': 22.0}])]"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Scales S1 and guards constant S2",
            "expr": "normalize_per_sensor([{'sensor_id': 'S1', 'value': 60.0}, {'sensor_id': 'S1', 'value': 80.0}, {'sensor_id': 'S2', 'value': 22.0}])"
          },
          {
            "name": "Interleaved two sensors keep independent ranges",
            "expr": "[r['norm_value'] for r in normalize_per_sensor([{'sensor_id': 'A', 'value': 20.0}, {'sensor_id': 'B', 'value': 100.0}, {'sensor_id': 'A', 'value': 24.0}, {'sensor_id': 'B', 'value': 200.0}, {'sensor_id': 'A', 'value': 22.0}])]"
          }
        ]
      }
    },
    {
      "id": "cp2-w12-code-sensor-summary",
      "course_id": "cp2",
      "week": 12,
      "w": 12,
      "topic": "cp2_w12_proj_start",
      "topicId": "cp2_w12_proj_start",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "activity_type": "code",
      "activity_family": "code",
      "title": "Case Study Stage 4: Per-Sensor Summary Stats",
      "skills": [
        "sensor_pipeline",
        "dict_pipeline"
      ],
      "part": "CORE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w12-code-read-validate-csv"
      ],
      "review_prerequisites": [
        "cp1:dicts",
        "cp1:lists"
      ],
      "hints": [
        "Group each record's numeric `value` into a dict keyed by `sensor_id`.",
        "For each sensor, compute `count`, `min`, `max`, and `round(sum(vals) / len(vals), 2)` for `mean`."
      ],
      "story": "Compute per-channel summary metrics (`count`, `min`, `max`, `mean`) for Stage 4 of the Guided Synthesis Case Study.",
      "mode": "function",
      "fn": "summarize_per_sensor",
      "prompt": "Write `summarize_per_sensor(records)` where each record has `\"sensor_id\"` and numeric `\"value\"`:\n\n- Return a nested dict `{sensor_id: {\"count\": n, \"min\": lo, \"max\": hi, \"mean\": avg}}`.\n- Round `mean` to 2 decimals (`round(sum(vals) / len(vals), 2)`).\n- Return `{}` for an empty `records` list.",
      "task": "Write `summarize_per_sensor(records)` where each record has `\"sensor_id\"` and numeric `\"value\"`:\n\n- Return a nested dict `{sensor_id: {\"count\": n, \"min\": lo, \"max\": hi, \"mean\": avg}}`.\n- Round `mean` to 2 decimals (`round(sum(vals) / len(vals), 2)`).\n- Return `{}` for an empty `records` list.",
      "starter": "def summarize_per_sensor(records):\n    \"\"\"Return per-sensor count, min, max, and mean (rounded to 2 decimals).\"\"\"\n    pass\n",
      "starter_code": "def summarize_per_sensor(records):\n    \"\"\"Return per-sensor count, min, max, and mean (rounded to 2 decimals).\"\"\"\n    pass\n",
      "examples": [
        {
          "call": "summarize_per_sensor([{'sensor_id': 'S1', 'value': 60.0}, {'sensor_id': 'S1', 'value': 70.0}, {'sensor_id': 'S2', 'value': 22.0}])",
          "out": "{'S1': {'count': 2, 'min': 60.0, 'max': 70.0, 'mean': 65.0}, 'S2': {'count': 1, 'min': 22.0, 'max': 22.0, 'mean': 22.0}}"
        }
      ],
      "tests": [
        {
          "name": "Two sensors with distinct counts",
          "expr": "summarize_per_sensor([{'sensor_id': 'S1', 'value': 60.0}, {'sensor_id': 'S1', 'value': 70.0}, {'sensor_id': 'S2', 'value': 22.0}])"
        },
        {
          "name": "Empty list returns empty dict",
          "expr": "summarize_per_sensor([])"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Two sensors with distinct counts",
            "expr": "summarize_per_sensor([{'sensor_id': 'S1', 'value': 60.0}, {'sensor_id': 'S1', 'value': 70.0}, {'sensor_id': 'S2', 'value': 22.0}])"
          },
          {
            "name": "Empty list returns empty dict",
            "expr": "summarize_per_sensor([])"
          }
        ]
      }
    },
    {
      "id": "cp2-w12-dec-case-study-flow",
      "course_id": "cp2",
      "week": 12,
      "w": 12,
      "topic": "cp2_w12_proj_start",
      "topicId": "cp2_w12_proj_start",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "activity_type": "decompose",
      "activity_family": "decompose",
      "title": "Guided Case Study Architecture Order",
      "skills": [
        "sensor_pipeline",
        "decomposition"
      ],
      "part": "CORE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w12-concept-per-sensor-norm"
      ],
      "review_prerequisites": [
        "cp1:functions"
      ],
      "hints": [
        "Trace the data flow from raw CSV ingestion -> cleaning -> per-sensor normalization -> summary -> CSV export -> text report.",
        "Exclude the two decoys that normalize uncleaned data globally or hide rejected rows."
      ],
      "story": "The Sensor Log Analyzer Guided Synthesis Case Study demonstrates how Weeks 1–11 connect into one clean pipeline (the same structure you apply to your own Semester Project).",
      "kind": "decompose",
      "prompt": "Order the 6 stages of the Sensor Log Analyzer Guided Case Study from raw CSV to final report (exclude the 2 decoys).",
      "pool": [
        "summarize_per_sensor: compute count, min, max, and mean per channel",
        "normalize_global: scale all sensors together before removing text 'ERR' rows",
        "read_sensor_csv: load raw rows and verify required CSV headers",
        "format_report: produce the human-readable bench summary table",
        "clean_records: filter bad values/faults while preserving row conservation",
        "format_report: delete rejected counts so the output report looks 100% clean",
        "export_cleaned_csv: write cleaned records to a standardized CSV artifact",
        "normalize_per_sensor: scale each sensor channel independently into [0, 1]"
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
      "id": "cp2-w12-predict-conservation",
      "course_id": "cp2",
      "week": 12,
      "w": 12,
      "topic": "cp2_w12_proj_start",
      "topicId": "cp2_w12_proj_start",
      "difficulty": 1,
      "diff": 1,
      "difficultyLabel": "basic",
      "activity_type": "predict",
      "activity_family": "quiz",
      "title": "Trace Conservation & Constant Channel",
      "skills": [
        "sensor_pipeline",
        "data_clean"
      ],
      "part": "PRACTICE",
      "estimated_minutes": 10,
      "prerequisites": [
        "cp2-w12-code-norm-per-sensor"
      ],
      "review_prerequisites": [
        "cp1:lists",
        "cp1:dicts"
      ],
      "hints": [
        "Count how many of the 6 rows pass both `status == 'OK'` and `0.0 <= value <= 150.0`.",
        "Remember the zero-range guard when all valid `S2` values equal `22.0`."
      ],
      "kind": "predict",
      "q": "What does this 6-row Sensor Log Analyzer trace print for `(valid_count, rejected_count, s2_norm)`?",
      "prompt": "What does this 6-row Sensor Log Analyzer trace print for `(valid_count, rejected_count, s2_norm)`?",
      "code": "rows = [\n    ('S1', 60.0, 'OK'), ('S1', 80.0, 'OK'), ('S1', 999.0, 'OK'),\n    ('S2', 22.0, 'OK'), ('S2', 22.0, 'OK'), ('S2', 22.0, 'FAULT'),\n]\nvalid = [r for r in rows if r[2] == 'OK' and 0.0 <= r[1] <= 150.0]\nrejected = len(rows) - len(valid)\ns2_vals = [r[1] for r in valid if r[0] == 'S2']\ns2_norm = 0.0 if max(s2_vals) == min(s2_vals) else 1.0\nprint(len(valid), rejected, s2_norm)\n",
      "starter_code": "",
      "options": [
        "4 2 0.0",
        "5 1 0.0",
        "4 2 1.0",
        "3 3 0.0"
      ],
      "grader": {
        "rpc": "grade_quiz_answer",
        "mode": "quiz",
        "harness": false
      }
    },
    {
      "id": "cp2-w12-bug-global-norm",
      "course_id": "cp2",
      "week": 12,
      "w": 12,
      "topic": "cp2_w12_proj_start",
      "topicId": "cp2_w12_proj_start",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "activity_type": "bug",
      "activity_family": "bug",
      "title": "Fix Global Scaling & In-Place Row Mutation",
      "skills": [
        "sensor_pipeline",
        "data_clean"
      ],
      "part": "PRACTICE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w12-code-norm-per-sensor"
      ],
      "review_prerequisites": [
        "cp1:dicts",
        "cp1:lists"
      ],
      "hints": [
        "Lines 4–5 compute one global `lo`/`hi` across every sensor instead of grouping by `sensor_id`.",
        "Line 7 mutates each caller dict directly (`rec['norm_value'] = ...`) instead of working on `dict(rec)`."
      ],
      "mode": "function",
      "fn": "normalize_records_safe",
      "story": "A draft of the Case Study normalizer collapses ambient temperatures into `[0.0, 0.06]` by computing one global min/max AND mutates the caller's list of dicts in place.",
      "prompt": "Fix `normalize_records_safe(records)` so it:\n\n- Computes `(lo, hi)` independently per `sensor_id` (with `0.0` when `hi == lo`).\n- Returns a new list of copied dicts with `\"norm_value\"` rounded to 3 decimals, leaving the caller's `records` unchanged.",
      "symptom": "wrong output",
      "buggy": "def normalize_records_safe(records):\n    if not records:\n        return []\n    lo = min(r[\"value\"] for r in records)\n    hi = max(r[\"value\"] for r in records)\n    for r in records:\n        r[\"norm_value\"] = 0.0 if hi == lo else round((r[\"value\"] - lo) / (hi - lo), 3)\n    return records\n",
      "code": "def normalize_records_safe(records):\n    if not records:\n        return []\n    lo = min(r[\"value\"] for r in records)\n    hi = max(r[\"value\"] for r in records)\n    for r in records:\n        r[\"norm_value\"] = 0.0 if hi == lo else round((r[\"value\"] - lo) / (hi - lo), 3)\n    return records\n",
      "starter_code": "def normalize_records_safe(records):\n    if not records:\n        return []\n    lo = min(r[\"value\"] for r in records)\n    hi = max(r[\"value\"] for r in records)\n    for r in records:\n        r[\"norm_value\"] = 0.0 if hi == lo else round((r[\"value\"] - lo) / (hi - lo), 3)\n    return records\n",
      "tests": [
        {
          "name": "Independent scaling across two sensors",
          "expr": "[r['norm_value'] for r in normalize_records_safe([{'sensor_id': 'AMB', 'value': 20.0}, {'sensor_id': 'AMB', 'value': 24.0}, {'sensor_id': 'SPN', 'value': 60.0}, {'sensor_id': 'SPN', 'value': 90.0}])]"
        },
        {
          "name": "Caller input dicts are not mutated",
          "expr": "(lambda src: (len(normalize_records_safe(src)), 'norm_value' in src[0]))([{'sensor_id': 'S1', 'value': 10.0}, {'sensor_id': 'S1', 'value': 20.0}])"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Independent scaling across two sensors",
            "expr": "[r['norm_value'] for r in normalize_records_safe([{'sensor_id': 'AMB', 'value': 20.0}, {'sensor_id': 'AMB', 'value': 24.0}, {'sensor_id': 'SPN', 'value': 60.0}, {'sensor_id': 'SPN', 'value': 90.0}])]"
          },
          {
            "name": "Caller input dicts are not mutated",
            "expr": "(lambda src: (len(normalize_records_safe(src)), 'norm_value' in src[0]))([{'sensor_id': 'S1', 'value': 10.0}, {'sensor_id': 'S1', 'value': 20.0}])"
          }
        ]
      }
    },
    {
      "id": "cp2-w12-code-export-roundtrip",
      "course_id": "cp2",
      "week": 12,
      "w": 12,
      "topic": "cp2_w12_proj_start",
      "topicId": "cp2_w12_proj_start",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "activity_type": "code",
      "activity_family": "code",
      "title": "Case Study Stage 5: Standardized CSV Export",
      "skills": [
        "sensor_pipeline",
        "csv_json"
      ],
      "part": "PRACTICE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w12-code-norm-per-sensor"
      ],
      "review_prerequisites": [
        "cp1:files",
        "cp1:dicts"
      ],
      "hints": [
        "Use `buf = io.StringIO()` and `csv.DictWriter(buf, fieldnames=COLUMNS, lineterminator='\\n', extrasaction='ignore')`.",
        "Always call `writer.writeheader()` before `writer.writerows(records)` so even an empty dataset writes a valid header line."
      ],
      "story": "Export cleaned Sensor Log Analyzer records to a clean CSV text artifact ready for round-trip verification.",
      "mode": "function",
      "fn": "export_cleaned_csv",
      "prompt": "Write `export_cleaned_csv(records)` using `csv.DictWriter` and `io.StringIO`:\n\n- Write the exact header columns in order: `[\"timestamp\", \"sensor_id\", \"value\", \"norm_value\", \"status\"]`.\n- Use `lineterminator=\"\\n\"` and `extrasaction=\"ignore\"`.\n- Always write the header line (even when `records` is empty), followed by one row per record.\n- Return `buf.getvalue()`.",
      "task": "Write `export_cleaned_csv(records)` using `csv.DictWriter` and `io.StringIO`:\n\n- Write the exact header columns in order: `[\"timestamp\", \"sensor_id\", \"value\", \"norm_value\", \"status\"]`.\n- Use `lineterminator=\"\\n\"` and `extrasaction=\"ignore\"`.\n- Always write the header line (even when `records` is empty), followed by one row per record.\n- Return `buf.getvalue()`.",
      "starter": "import csv\nimport io\n\nEXPORT_COLS = ['timestamp', 'sensor_id', 'value', 'norm_value', 'status']\n\ndef export_cleaned_csv(records):\n    \"\"\"Serialize cleaned records to a newline-terminated CSV string.\"\"\"\n    pass\n",
      "starter_code": "import csv\nimport io\n\nEXPORT_COLS = ['timestamp', 'sensor_id', 'value', 'norm_value', 'status']\n\ndef export_cleaned_csv(records):\n    \"\"\"Serialize cleaned records to a newline-terminated CSV string.\"\"\"\n    pass\n",
      "examples": [
        {
          "call": "export_cleaned_csv([{'timestamp': '00:01', 'sensor_id': 'S1', 'value': 60.0, 'norm_value': 0.0, 'status': 'OK'}])",
          "out": "'timestamp,sensor_id,value,norm_value,status\\n00:01,S1,60.0,0.0,OK\\n'"
        }
      ],
      "tests": [
        {
          "name": "Exports header and single cleaned record",
          "expr": "export_cleaned_csv([{'timestamp': '00:01', 'sensor_id': 'S1', 'value': 60.0, 'norm_value': 0.0, 'status': 'OK'}])"
        },
        {
          "name": "Empty records still writes header row",
          "expr": "export_cleaned_csv([])"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Exports header and single cleaned record",
            "expr": "export_cleaned_csv([{'timestamp': '00:01', 'sensor_id': 'S1', 'value': 60.0, 'norm_value': 0.0, 'status': 'OK'}])"
          },
          {
            "name": "Empty records still writes header row",
            "expr": "export_cleaned_csv([])"
          }
        ]
      }
    },
    {
      "id": "cp2-w12-code-dedup-records",
      "course_id": "cp2",
      "week": 12,
      "w": 12,
      "topic": "cp2_w12_proj_start",
      "topicId": "cp2_w12_proj_start",
      "difficulty": 3,
      "diff": 3,
      "difficultyLabel": "challenging",
      "activity_type": "code",
      "activity_family": "code",
      "title": "Deduplicate Telemetry Packets by (timestamp, sensor_id)",
      "skills": [
        "sensor_pipeline",
        "data_clean"
      ],
      "part": "CHALLENGE",
      "estimated_minutes": 20,
      "prerequisites": [
        "cp2-w12-code-read-validate-csv"
      ],
      "review_prerequisites": [
        "cp1:dicts",
        "cp1:lists"
      ],
      "hints": [
        "Track seen keys in a `set` using `key = (rec['timestamp'], rec['sensor_id'])`.",
        "Keep the FIRST occurrence of each key by appending `dict(rec)` only when `key not in seen`."
      ],
      "story": "Field dataloggers occasionally transmit the same packet twice after a Wi-Fi retry. Deduplicate records purely while preserving original order.",
      "mode": "function",
      "fn": "deduplicate_by_key",
      "prompt": "Write `deduplicate_by_key(records)`:\n\n- Keep only the **first** record for each unique `(rec[\"timestamp\"], rec[\"sensor_id\"])` pair.\n- Preserve the original order of kept records and return shallow copies (`dict(rec)`).\n- Never mutate `records`.",
      "task": "Write `deduplicate_by_key(records)`:\n\n- Keep only the **first** record for each unique `(rec[\"timestamp\"], rec[\"sensor_id\"])` pair.\n- Preserve the original order of kept records and return shallow copies (`dict(rec)`).\n- Never mutate `records`.",
      "starter": "def deduplicate_by_key(records):\n    \"\"\"Return copied records keeping first occurrence of each (timestamp, sensor_id).\"\"\"\n    pass\n",
      "starter_code": "def deduplicate_by_key(records):\n    \"\"\"Return copied records keeping first occurrence of each (timestamp, sensor_id).\"\"\"\n    pass\n",
      "examples": [
        {
          "call": "deduplicate_by_key([{'timestamp': '00:01', 'sensor_id': 'S1', 'value': 25.0}, {'timestamp': '00:01', 'sensor_id': 'S1', 'value': 99.0}, {'timestamp': '00:01', 'sensor_id': 'S2', 'value': 40.0}])",
          "out": "[{'timestamp': '00:01', 'sensor_id': 'S1', 'value': 25.0}, {'timestamp': '00:01', 'sensor_id': 'S2', 'value': 40.0}]"
        }
      ],
      "tests": [
        {
          "name": "Drops duplicate packet and keeps first value",
          "expr": "deduplicate_by_key([{'timestamp': '00:01', 'sensor_id': 'S1', 'value': 25.0}, {'timestamp': '00:01', 'sensor_id': 'S1', 'value': 99.0}, {'timestamp': '00:01', 'sensor_id': 'S2', 'value': 40.0}])"
        },
        {
          "name": "Empty list returns empty",
          "expr": "deduplicate_by_key([])"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Drops duplicate packet and keeps first value",
            "expr": "deduplicate_by_key([{'timestamp': '00:01', 'sensor_id': 'S1', 'value': 25.0}, {'timestamp': '00:01', 'sensor_id': 'S1', 'value': 99.0}, {'timestamp': '00:01', 'sensor_id': 'S2', 'value': 40.0}])"
          },
          {
            "name": "Empty list returns empty",
            "expr": "deduplicate_by_key([])"
          }
        ]
      }
    },
    {
      "id": "cp2-w12-tests-case-study-smoke",
      "course_id": "cp2",
      "week": 12,
      "w": 12,
      "topic": "cp2_w12_proj_start",
      "topicId": "cp2_w12_proj_start",
      "difficulty": 3,
      "diff": 3,
      "difficultyLabel": "challenging",
      "activity_type": "write_tests",
      "activity_family": "write_tests",
      "title": "Smoke Tests for Per-Sensor Normalization",
      "skills": [
        "sensor_pipeline",
        "assert_test"
      ],
      "part": "CHALLENGE",
      "estimated_minutes": 20,
      "prerequisites": [
        "cp2-w12-code-norm-per-sensor"
      ],
      "review_prerequisites": [
        "cp1:dicts",
        "cp1:lists"
      ],
      "hints": [
        "Include two sensors with very different ranges (e.g. `AMB: 20, 24` and `SPN: 60, 90`) and assert `AMB`'s max gets `norm_value == 1.0` to catch global scaling.",
        "Include a stuck constant sensor (all identical values) to catch zero-range crashes, and verify `'norm_value' not in src[0]` after calling `normalize_per_sensor(src)`."
      ],
      "story": "Lock down Stage 3 of the Guided Synthesis Case Study with smoke tests that catch global-range mixing, zero-range crashes, and in-place mutation.",
      "fn": "normalize_per_sensor",
      "signature": "normalize_per_sensor(records)",
      "prompt": "Write at least 4 `assert` statements for `normalize_per_sensor(records)`.\n\nContract:\n- Each input record is a dict with `\"sensor_id\"` and numeric `\"value\"`.\n- Scales each sensor channel independently into `[0.0, 1.0]` rounded to 3 decimals under `\"norm_value\"`.\n- If a sensor has constant values (`min == max`), sets `\"norm_value\"` to `0.0`.\n- Pure function: never mutates the caller's input list or dicts.\n\nYour tests must pass the correct implementation and catch all 3 hidden buggy versions.",
      "task": "Write at least 4 `assert` statements for `normalize_per_sensor(records)`.\n\nContract:\n- Each input record is a dict with `\"sensor_id\"` and numeric `\"value\"`.\n- Scales each sensor channel independently into `[0.0, 1.0]` rounded to 3 decimals under `\"norm_value\"`.\n- If a sensor has constant values (`min == max`), sets `\"norm_value\"` to `0.0`.\n- Pure function: never mutates the caller's input list or dicts.\n\nYour tests must pass the correct implementation and catch all 3 hidden buggy versions.",
      "contract": [
        "Normalizes each sensor_id independently rather than using global bounds.",
        "Handles constant-value sensors safely by setting norm_value to 0.0.",
        "Never mutates input dicts in place.",
        "Returns [] on empty input."
      ],
      "starter": "# Write >= 4 assert statements testing normalize_per_sensor(records)\nassert normalize_per_sensor([]) == []\n",
      "starter_code": "# Write >= 4 assert statements testing normalize_per_sensor(records)\nassert normalize_per_sensor([]) == []\n",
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
      "id": "cp2-w12-chk",
      "course_id": "cp2",
      "week": 12,
      "w": 12,
      "topic": "cp2_w12_proj_start",
      "topicId": "cp2_w12_proj_start",
      "part": "CHECKPOINT",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 15,
      "activity_type": "checkpoint",
      "activity_family": "checkpoint",
      "title": "Week 12 Checkpoint · Guided Case Study Pipeline Integration",
      "prompt": "Complete Week 12 Checkpoint. All items are graded on the server.",
      "starter_code": "",
      "randomized": true,
      "variant_count": 3,
      "skills": [
        "sensor_pipeline",
        "data_clean"
      ],
      "prerequisites": [
        "cp2_w11_modules"
      ],
      "review_prerequisites": [],
      "variants": [
        {
          "variant_index": 0,
          "label": "Variant A",
          "items": [
            {
              "id": "cp2-w12-chk-v0-q1",
              "course_id": "cp2",
              "week": 12,
              "w": 12,
              "topic": "cp2_w12_proj_start",
              "topicId": "cp2_w12_proj_start",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "title": "Per-Sensor vs Global Normalization",
              "skills": [
                "sensor_pipeline",
                "data_clean"
              ],
              "kind": "concept",
              "q": "Why does the Sensor Log Analyzer normalize each sensor channel independently instead of computing one global min and max?",
              "prompt": "Why does the Sensor Log Analyzer normalize each sensor channel independently instead of computing one global min and max?",
              "options": [
                "Because sensors operate in different physical ranges, and global scaling squashes smaller-range channels",
                "Because Python's `min()` function only works on single-sensor lists",
                "Because per-sensor normalization removes the need to check for missing values",
                "Because CSV files cannot store floats between 0 and 1"
              ],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "cp2-w12-chk-v0-q2",
              "course_id": "cp2",
              "week": 12,
              "w": 12,
              "topic": "cp2_w12_proj_start",
              "topicId": "cp2_w12_proj_start",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "predict",
              "activity_family": "quiz",
              "title": "Row Conservation Check",
              "skills": [
                "sensor_pipeline"
              ],
              "kind": "predict",
              "q": "What does this row-conservation check print after 2 rows are rejected out of 10?",
              "prompt": "What does this row-conservation check print after 2 rows are rejected out of 10?",
              "code": "total_rows = 10\nbad_parse = 1\nfault_status = 1\nvalid_rows = total_rows - bad_parse - fault_status\nprint(valid_rows, valid_rows + bad_parse + fault_status == total_rows)\n",
              "starter_code": "",
              "options": [
                "8 True",
                "8 False",
                "10 True",
                "2 True"
              ],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "cp2-w12-chk-v0-c1",
              "course_id": "cp2",
              "week": 12,
              "w": 12,
              "topic": "cp2_w12_proj_start",
              "topicId": "cp2_w12_proj_start",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "code",
              "activity_family": "code",
              "title": "Per-Sensor Value Spans",
              "skills": [
                "sensor_pipeline",
                "dict_pipeline"
              ],
              "mode": "function",
              "fn": "sensor_spans",
              "prompt": "Write `sensor_spans(records)` returning `{sensor_id: round(max_val - min_val, 2)}` for each sensor in `records` (`{'sensor_id', 'value'}`).",
              "task": "Write `sensor_spans(records)` returning `{sensor_id: round(max_val - min_val, 2)}` for each sensor in `records` (`{'sensor_id', 'value'}`).",
              "starter": "def sensor_spans(records):\n    pass\n",
              "starter_code": "def sensor_spans(records):\n    pass\n",
              "tests": [
                {
                  "name": "Two sensors",
                  "expr": "sensor_spans([{'sensor_id': 'S1', 'value': 60.0}, {'sensor_id': 'S1', 'value': 75.5}, {'sensor_id': 'S2', 'value': 22.0}])"
                }
              ],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Two sensors",
                    "expr": "sensor_spans([{'sensor_id': 'S1', 'value': 60.0}, {'sensor_id': 'S1', 'value': 75.5}, {'sensor_id': 'S2', 'value': 22.0}])"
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
              "id": "cp2-w12-chk-v1-q1",
              "course_id": "cp2",
              "week": 12,
              "w": 12,
              "topic": "cp2_w12_proj_start",
              "topicId": "cp2_w12_proj_start",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "title": "Fail-Fast on Missing CSV Headers",
              "skills": [
                "sensor_pipeline",
                "csv_json"
              ],
              "kind": "concept",
              "q": "Why should `ingest_sensor_csv` raise `ValueError` immediately if a required header column (like `sensor_id`) is missing?",
              "prompt": "Why should `ingest_sensor_csv` raise `ValueError` immediately if a required header column (like `sensor_id`) is missing?",
              "options": [
                "To fail fast with a clear schema error instead of silently producing empty or corrupt downstream reports",
                "Because `csv.DictReader` deletes the file on disk if a header is missing",
                "To skip running unit tests on the cleaning stage",
                "Because Python requires every CSV file to have at least 10 columns"
              ],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "cp2-w12-chk-v1-q2",
              "course_id": "cp2",
              "week": 12,
              "w": 12,
              "topic": "cp2_w12_proj_start",
              "topicId": "cp2_w12_proj_start",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "bug",
              "activity_family": "bug",
              "title": "Fix Status Gate Allowing FAULT Rows",
              "skills": [
                "sensor_pipeline",
                "data_clean"
              ],
              "mode": "function",
              "fn": "filter_ok_records",
              "story": "This cleaning helper is supposed to keep only rows with `status == 'OK'`, but a wrong operator lets `'FAULT'` rows pass through.",
              "prompt": "Select the faulty line. The intended change is to fix `filter_ok_records(records)` to return copies of ONLY the records whose `status` equals `'OK'`.",
              "symptom": "wrong output",
              "buggy": "def filter_ok_records(records):\n    clean = []\n    for rec in records:\n        if rec.get(\"status\") != \"ERR\":\n            clean.append(dict(rec))\n    return clean\n",
              "code": "def filter_ok_records(records):\n    clean = []\n    for rec in records:\n        if rec.get(\"status\") != \"ERR\":\n            clean.append(dict(rec))\n    return clean\n",
              "starter_code": "def filter_ok_records(records):\n    clean = []\n    for rec in records:\n        if rec.get(\"status\") != \"ERR\":\n            clean.append(dict(rec))\n    return clean\n",
              "tests": [
                {
                  "name": "Drops FAULT and ERR, keeps OK",
                  "expr": "filter_ok_records([{'sensor_id': 'S1', 'status': 'OK'}, {'sensor_id': 'S2', 'status': 'FAULT'}, {'sensor_id': 'S3', 'status': 'ERR'}])"
                }
              ],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Drops FAULT and ERR, keeps OK",
                    "expr": "filter_ok_records([{'sensor_id': 'S1', 'status': 'OK'}, {'sensor_id': 'S2', 'status': 'FAULT'}, {'sensor_id': 'S3', 'status': 'ERR'}])"
                  }
                ]
              }
            },
            {
              "id": "cp2-w12-chk-v1-c1",
              "course_id": "cp2",
              "week": 12,
              "w": 12,
              "topic": "cp2_w12_proj_start",
              "topicId": "cp2_w12_proj_start",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "code",
              "activity_family": "code",
              "title": "Sorted Unique Sensor IDs",
              "skills": [
                "sensor_pipeline"
              ],
              "mode": "function",
              "fn": "get_sensor_ids",
              "prompt": "Write `get_sensor_ids(records)` returning a sorted list of unique `sensor_id` strings from `records`.",
              "task": "Write `get_sensor_ids(records)` returning a sorted list of unique `sensor_id` strings from `records`.",
              "starter": "def get_sensor_ids(records):\n    pass\n",
              "starter_code": "def get_sensor_ids(records):\n    pass\n",
              "tests": [
                {
                  "name": "Deduplicates and sorts",
                  "expr": "get_sensor_ids([{'sensor_id': 'S2'}, {'sensor_id': 'S1'}, {'sensor_id': 'S2'}])"
                }
              ],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Deduplicates and sorts",
                    "expr": "get_sensor_ids([{'sensor_id': 'S2'}, {'sensor_id': 'S1'}, {'sensor_id': 'S2'}])"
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
              "id": "cp2-w12-chk-v2-q1",
              "course_id": "cp2",
              "week": 12,
              "w": 12,
              "topic": "cp2_w12_proj_start",
              "topicId": "cp2_w12_proj_start",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "title": "Role of the Thin Orchestrator main()",
              "skills": [
                "sensor_pipeline",
                "decomposition"
              ],
              "kind": "concept",
              "q": "In the Sensor Log Analyzer Case Study (and your Semester Project), what should `main()` do?",
              "prompt": "In the Sensor Log Analyzer Case Study (and your Semester Project), what should `main()` do?",
              "options": [
                "Read `CONFIG` and wire the Read, Clean, Normalize, Summarize, and Export functions in order",
                "Contain every CSV parsing loop, outlier check, and summary formula directly inside one 150-line function",
                "Modify global lists shared across every module",
                "Skip cleaning whenever a file has more than 50 rows"
              ],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "cp2-w12-chk-v2-q2",
              "course_id": "cp2",
              "week": 12,
              "w": 12,
              "topic": "cp2_w12_proj_start",
              "topicId": "cp2_w12_proj_start",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "predict",
              "activity_family": "quiz",
              "title": "Zero-Range Constant Sensor Output",
              "skills": [
                "sensor_pipeline",
                "data_clean"
              ],
              "kind": "predict",
              "q": "What does this zero-range-guarded normalizer print for a stuck sensor reading `[33.5, 33.5, 33.5]`?",
              "prompt": "What does this zero-range-guarded normalizer print for a stuck sensor reading `[33.5, 33.5, 33.5]`?",
              "code": "vals = [33.5, 33.5, 33.5]\nlo, hi = min(vals), max(vals)\nnorm = [0.0 if hi == lo else round((v - lo) / (hi - lo), 3) for v in vals]\nprint(norm)\n",
              "starter_code": "",
              "options": [
                "[0.0, 0.0, 0.0]",
                "[1.0, 1.0, 1.0]",
                "ZeroDivisionError",
                "[33.5, 33.5, 33.5]"
              ],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "cp2-w12-chk-v2-c1",
              "course_id": "cp2",
              "week": 12,
              "w": 12,
              "topic": "cp2_w12_proj_start",
              "topicId": "cp2_w12_proj_start",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "code",
              "activity_family": "code",
              "title": "Compare Two Sensor Means",
              "skills": [
                "sensor_pipeline",
                "dict_pipeline"
              ],
              "mode": "function",
              "fn": "compare_sensor_means",
              "prompt": "Write `compare_sensor_means(summary, s1, s2)` returning `round(summary[s1]['mean'] - summary[s2]['mean'], 2)`, or `None` if either sensor ID is missing from `summary`.",
              "task": "Write `compare_sensor_means(summary, s1, s2)` returning `round(summary[s1]['mean'] - summary[s2]['mean'], 2)`, or `None` if either sensor ID is missing from `summary`.",
              "starter": "def compare_sensor_means(summary, s1, s2):\n    pass\n",
              "starter_code": "def compare_sensor_means(summary, s1, s2):\n    pass\n",
              "tests": [
                {
                  "name": "Both sensors present",
                  "expr": "compare_sensor_means({'S1': {'mean': 72.4}, 'S2': {'mean': 22.1}}, 'S1', 'S2')"
                }
              ],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Both sensors present",
                    "expr": "compare_sensor_means({'S1': {'mean': 72.4}, 'S2': {'mean': 22.1}}, 'S1', 'S2')"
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
      "id": "cp2-w13-concept-median-vs-mean",
      "course_id": "cp2",
      "week": 13,
      "w": 13,
      "topic": "cp2_w13_proj_extend",
      "topicId": "cp2_w13_proj_extend",
      "difficulty": 1,
      "diff": 1,
      "difficultyLabel": "basic",
      "activity_type": "concept",
      "activity_family": "quiz",
      "title": "Median Filter vs Moving Average on EMI Spikes",
      "skills": [
        "sensor_pipeline"
      ],
      "part": "CORE",
      "estimated_minutes": 10,
      "prerequisites": [
        "cp2_w12_proj_start"
      ],
      "review_prerequisites": [
        "cp1:lists"
      ],
      "hints": [
        "Compute the 3-point median and 3-point mean around the spike `95` in `[24, 24, 95, 24, 24]`.",
        "Notice how `95` affects the average of `[24, 95, 24]` vs the sorted middle element of `[24, 24, 95]`."
      ],
      "kind": "concept",
      "q": "A motor current stream `[24, 24, 95, 24, 24]` contains a single 1-sample EMI spike (`95`). Why does a 3-point median filter outperform a 3-point moving average here?",
      "prompt": "A motor current stream `[24, 24, 95, 24, 24]` contains a single 1-sample EMI spike (`95`). Why does a 3-point median filter outperform a 3-point moving average here?",
      "code": "",
      "starter_code": "",
      "options": [
        "The 3-point median replaces `95` with `24` completely, whereas a moving average smears the spike into three neighboring samples (~47.7)",
        "The 3-point moving average deletes the spike completely while the median keeps `95` unchanged",
        "A median filter never needs a window size parameter",
        "A moving average only works on integers and crashes on float readings"
      ],
      "grader": {
        "rpc": "grade_quiz_answer",
        "mode": "quiz",
        "harness": false
      }
    },
    {
      "id": "cp2-w13-code-moving-avg",
      "course_id": "cp2",
      "week": 13,
      "w": 13,
      "topic": "cp2_w13_proj_extend",
      "topicId": "cp2_w13_proj_extend",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "activity_type": "code",
      "activity_family": "code",
      "title": "Case Study Extension: Centered Moving Average",
      "skills": [
        "sensor_pipeline",
        "data_clean"
      ],
      "part": "CORE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w13-concept-median-vs-mean"
      ],
      "review_prerequisites": [
        "cp1:lists",
        "cp1:loops"
      ],
      "hints": [
        "Validate `if window < 1: raise ValueError(...)` first, and return `[]` if `values` is empty.",
        "For each index `i`, take the centered shrinking window `lo = max(0, i - (window - 1) // 2)` and `hi = min(len(values), i + window // 2 + 1)` and append `round(sum(seg) / len(seg), 2)`."
      ],
      "story": "Extend the Guided Synthesis Case Study with a pure centered shrinking-window moving average filter.",
      "mode": "function",
      "fn": "moving_average",
      "prompt": "Write `moving_average(values, window=3)`:\n\n- If `window < 1`, raise `ValueError`.\n- For each index `i` in `range(len(values))`, slice the centered shrinking window:\n  - `lo = max(0, i - (window - 1) // 2)`\n  - `hi = min(len(values), i + window // 2 + 1)`\n- Return a new list of window means, each rounded to 2 decimals (`[]` if `values` is empty).\n- Never mutate `values`.",
      "task": "Write `moving_average(values, window=3)`:\n\n- If `window < 1`, raise `ValueError`.\n- For each index `i` in `range(len(values))`, slice the centered shrinking window:\n  - `lo = max(0, i - (window - 1) // 2)`\n  - `hi = min(len(values), i + window // 2 + 1)`\n- Return a new list of window means, each rounded to 2 decimals (`[]` if `values` is empty).\n- Never mutate `values`.",
      "starter": "def moving_average(values, window=3):\n    \"\"\"Return centered shrinking-window moving average rounded to 2 decimals.\"\"\"\n    pass\n",
      "starter_code": "def moving_average(values, window=3):\n    \"\"\"Return centered shrinking-window moving average rounded to 2 decimals.\"\"\"\n    pass\n",
      "examples": [
        {
          "call": "moving_average([10.0, 20.0, 30.0, 40.0], window=3)",
          "out": "[15.0, 20.0, 30.0, 35.0]"
        }
      ],
      "tests": [
        {
          "name": "Window 3 with shrinking edges",
          "expr": "moving_average([10.0, 20.0, 30.0, 40.0], window=3)"
        },
        {
          "name": "Empty list returns []",
          "expr": "moving_average([], window=3)"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Window 3 with shrinking edges",
            "expr": "moving_average([10.0, 20.0, 30.0, 40.0], window=3)"
          },
          {
            "name": "Empty list returns []",
            "expr": "moving_average([], window=3)"
          }
        ]
      }
    },
    {
      "id": "cp2-w13-code-median-filter",
      "course_id": "cp2",
      "week": 13,
      "w": 13,
      "topic": "cp2_w13_proj_extend",
      "topicId": "cp2_w13_proj_extend",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "activity_type": "code",
      "activity_family": "code",
      "title": "Case Study Extension: Centered Median Filter",
      "skills": [
        "sensor_pipeline",
        "data_clean"
      ],
      "part": "CORE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w13-code-moving-avg"
      ],
      "review_prerequisites": [
        "cp1:lists",
        "cp1:loops"
      ],
      "hints": [
        "Use the exact same centered shrinking window (`lo = max(0, i - (window - 1) // 2)`, `hi = min(len(values), i + window // 2 + 1)`) and sort a copy `s = sorted(values[lo:hi])`.",
        "Remember that edge slices (like length 2 at index 0 when `window=3`) have EVEN length, so average the two middle values `(s[m - 1] + s[m]) / 2.0`!"
      ],
      "story": "Add a spike-resistant median filter alongside `moving_average` in the Guided Synthesis Case Study.",
      "mode": "function",
      "fn": "median_filter",
      "prompt": "Write `median_filter(values, window=3)`:\n\n- If `window < 1`, raise `ValueError`.\n- For each index `i`, take the centered shrinking window `values[max(0, i - (window - 1) // 2) : min(len(values), i + window // 2 + 1)]`.\n- Sort that slice without mutating `values`, compute the exact median (middle element for odd length, float average of the two middle elements for even length), and round to 2 decimals.\n- Return `[]` for an empty input list.",
      "task": "Write `median_filter(values, window=3)`:\n\n- If `window < 1`, raise `ValueError`.\n- For each index `i`, take the centered shrinking window `values[max(0, i - (window - 1) // 2) : min(len(values), i + window // 2 + 1)]`.\n- Sort that slice without mutating `values`, compute the exact median (middle element for odd length, float average of the two middle elements for even length), and round to 2 decimals.\n- Return `[]` for an empty input list.",
      "starter": "def median_filter(values, window=3):\n    \"\"\"Return centered shrinking-window median filter rounded to 2 decimals.\"\"\"\n    pass\n",
      "starter_code": "def median_filter(values, window=3):\n    \"\"\"Return centered shrinking-window median filter rounded to 2 decimals.\"\"\"\n    pass\n",
      "examples": [
        {
          "call": "median_filter([24.0, 24.0, 95.0, 24.0, 24.0], window=3)",
          "out": "[24.0, 24.0, 24.0, 24.0, 24.0]"
        }
      ],
      "tests": [
        {
          "name": "Erases isolated EMI spike completely",
          "expr": "median_filter([24.0, 24.0, 95.0, 24.0, 24.0], window=3)"
        },
        {
          "name": "Handles even edge slices accurately",
          "expr": "median_filter([10.0, 15.0, 30.0, 40.0], window=3)"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Erases isolated EMI spike completely",
            "expr": "median_filter([24.0, 24.0, 95.0, 24.0, 24.0], window=3)"
          },
          {
            "name": "Handles even edge slices accurately",
            "expr": "median_filter([10.0, 15.0, 30.0, 40.0], window=3)"
          }
        ]
      }
    },
    {
      "id": "cp2-w13-code-config-dispatch",
      "course_id": "cp2",
      "week": 13,
      "w": 13,
      "topic": "cp2_w13_proj_extend",
      "topicId": "cp2_w13_proj_extend",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "activity_type": "code",
      "activity_family": "code",
      "title": "CONFIG-Driven Smoother Selection",
      "skills": [
        "sensor_pipeline",
        "config"
      ],
      "part": "CORE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w13-code-median-filter"
      ],
      "review_prerequisites": [
        "cp1:dicts",
        "cp1:functions"
      ],
      "hints": [
        "Extract `mode = cfg.get('smoother')` and `win = cfg.get('window')`, raising `ValueError` if `mode not in ('mean', 'median')` or `not isinstance(win, int) or isinstance(win, bool) or win < 1`.",
        "Call `moving_average(values, win)` when `mode == 'mean'` and `median_filter(values, win)` when `mode == 'median'`."
      ],
      "story": "Control which smoothing filter runs from one `CONFIG` dictionary so you can switch between `'mean'` and `'median'` during a live demo without touching stage bodies.",
      "mode": "function",
      "fn": "apply_configured_smoother",
      "prompt": "Implement `apply_configured_smoother(values, cfg)` using the provided `moving_average` and `median_filter` helpers:\n\n- Validate `cfg.get(\"smoother\")` is `\"mean\"` or `\"median\"`, and `cfg.get(\"window\")` is an integer `>= 1` (not a `bool`). Otherwise raise `ValueError`.\n- Dispatch to `moving_average(values, window)` for `\"mean\"` or `median_filter(values, window)` for `\"median\"` and return the smoothed list.",
      "task": "Implement `apply_configured_smoother(values, cfg)` using the provided `moving_average` and `median_filter` helpers:\n\n- Validate `cfg.get(\"smoother\")` is `\"mean\"` or `\"median\"`, and `cfg.get(\"window\")` is an integer `>= 1` (not a `bool`). Otherwise raise `ValueError`.\n- Dispatch to `moving_average(values, window)` for `\"mean\"` or `median_filter(values, window)` for `\"median\"` and return the smoothed list.",
      "starter": "def moving_average(values, window=3):\n    left, right, n = (window - 1) // 2, window // 2, len(values)\n    return [round(sum(values[max(0, i - left):min(n, i + right + 1)]) / len(values[max(0, i - left):min(n, i + right + 1)]), 2) for i in range(n)]\n\ndef median_filter(values, window=3):\n    left, right, n = (window - 1) // 2, window // 2, len(values)\n    out = []\n    for i in range(n):\n        s = sorted(values[max(0, i - left):min(n, i + right + 1)])\n        m = len(s) // 2\n        med = float(s[m]) if len(s) % 2 == 1 else (s[m - 1] + s[m]) / 2.0\n        out.append(round(med, 2))\n    return out\n\ndef apply_configured_smoother(values, cfg):\n    \"\"\"Validate cfg['smoother'] and cfg['window'] and apply the selected filter.\"\"\"\n    pass\n",
      "starter_code": "def moving_average(values, window=3):\n    left, right, n = (window - 1) // 2, window // 2, len(values)\n    return [round(sum(values[max(0, i - left):min(n, i + right + 1)]) / len(values[max(0, i - left):min(n, i + right + 1)]), 2) for i in range(n)]\n\ndef median_filter(values, window=3):\n    left, right, n = (window - 1) // 2, window // 2, len(values)\n    out = []\n    for i in range(n):\n        s = sorted(values[max(0, i - left):min(n, i + right + 1)])\n        m = len(s) // 2\n        med = float(s[m]) if len(s) % 2 == 1 else (s[m - 1] + s[m]) / 2.0\n        out.append(round(med, 2))\n    return out\n\ndef apply_configured_smoother(values, cfg):\n    \"\"\"Validate cfg['smoother'] and cfg['window'] and apply the selected filter.\"\"\"\n    pass\n",
      "examples": [
        {
          "call": "apply_configured_smoother([24.0, 24.0, 95.0, 24.0, 24.0], {'smoother': 'median', 'window': 3})",
          "out": "[24.0, 24.0, 24.0, 24.0, 24.0]"
        }
      ],
      "tests": [
        {
          "name": "Dispatches median smoother",
          "expr": "apply_configured_smoother([24.0, 24.0, 95.0, 24.0, 24.0], {'smoother': 'median', 'window': 3})"
        },
        {
          "name": "Dispatches mean smoother",
          "expr": "apply_configured_smoother([10.0, 20.0, 30.0, 40.0], {'smoother': 'mean', 'window': 3})"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Dispatches median smoother",
            "expr": "apply_configured_smoother([24.0, 24.0, 95.0, 24.0, 24.0], {'smoother': 'median', 'window': 3})"
          },
          {
            "name": "Dispatches mean smoother",
            "expr": "apply_configured_smoother([10.0, 20.0, 30.0, 40.0], {'smoother': 'mean', 'window': 3})"
          }
        ]
      }
    },
    {
      "id": "cp2-w13-tests-filter-regression",
      "course_id": "cp2",
      "week": 13,
      "w": 13,
      "topic": "cp2_w13_proj_extend",
      "topicId": "cp2_w13_proj_extend",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "activity_type": "write_tests",
      "activity_family": "write_tests",
      "title": "Regression Asserts for Median Filter",
      "skills": [
        "sensor_pipeline",
        "assert_test"
      ],
      "part": "CORE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w13-code-median-filter"
      ],
      "review_prerequisites": [
        "cp1:lists",
        "cp1:files"
      ],
      "hints": [
        "Test a spike like `[24.0, 24.0, 95.0, 24.0, 24.0]` to catch a mutant that computes the mean instead of the median.",
        "Keep a snapshot of your input list before calling `median_filter(raw, 3)` to catch mutation, and wrap `median_filter([1.0], window=0)` in `try / except ValueError`."
      ],
      "story": "Before shipping v2.1 of the Guided Synthesis Case Study, write regression assertions that guard `median_filter` against 3 real bugs.",
      "fn": "median_filter",
      "signature": "median_filter(values, window=3)",
      "prompt": "Write at least 4 `assert` statements for `median_filter(values, window=3)`.\n\nContract:\n- Erases an isolated spike such as `[24.0, 24.0, 95.0, 24.0, 24.0]` -> `[24.0, 24.0, 24.0, 24.0, 24.0]`.\n- Returns `[]` for `[]`.\n- Pure: never mutates the caller's input list.\n- Raises `ValueError` if `window < 1`.\n\nYour tests must pass the correct implementation and catch all 3 hidden buggy versions.",
      "task": "Write at least 4 `assert` statements for `median_filter(values, window=3)`.\n\nContract:\n- Erases an isolated spike such as `[24.0, 24.0, 95.0, 24.0, 24.0]` -> `[24.0, 24.0, 24.0, 24.0, 24.0]`.\n- Returns `[]` for `[]`.\n- Pure: never mutates the caller's input list.\n- Raises `ValueError` if `window < 1`.\n\nYour tests must pass the correct implementation and catch all 3 hidden buggy versions.",
      "contract": [
        "Uses true median (not mean) so isolated spikes are eliminated.",
        "Does not mutate the caller's input list.",
        "Raises ValueError when window < 1.",
        "Returns [] on empty input."
      ],
      "starter": "# Write >= 4 assert statements testing median_filter(values, window=3)\nassert median_filter([], window=3) == []\n",
      "starter_code": "# Write >= 4 assert statements testing median_filter(values, window=3)\nassert median_filter([], window=3) == []\n",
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
      "id": "cp2-w13-predict-window-edge",
      "course_id": "cp2",
      "week": 13,
      "w": 13,
      "topic": "cp2_w13_proj_extend",
      "topicId": "cp2_w13_proj_extend",
      "difficulty": 1,
      "diff": 1,
      "difficultyLabel": "basic",
      "activity_type": "predict",
      "activity_family": "quiz",
      "title": "Trace Shrinking Edge & Spike Center",
      "skills": [
        "sensor_pipeline"
      ],
      "part": "PRACTICE",
      "estimated_minutes": 10,
      "prerequisites": [
        "cp2-w13-code-moving-avg"
      ],
      "review_prerequisites": [
        "cp1:lists"
      ],
      "hints": [
        "For `window=3` at index `0`, the centered shrinking slice is `[10.0, 20.0]`.",
        "Around spike index `2`, the 3-element slice is `[24.0, 95.0, 24.0]`."
      ],
      "kind": "predict",
      "q": "What does this window-edge and spike-center trace print?",
      "prompt": "What does this window-edge and spike-center trace print?",
      "code": "def mean_at_0(vals):\n    seg = vals[0:2]\n    return round(sum(seg) / len(seg), 2)\ndef med_at_2(vals):\n    s = sorted(vals[1:4])\n    return s[1]\nprint(mean_at_0([10.0, 20.0, 30.0, 40.0]), med_at_2([24.0, 24.0, 95.0, 24.0, 24.0]))\n",
      "starter_code": "",
      "options": [
        "15.0 24.0",
        "10.0 24.0",
        "15.0 47.67",
        "20.0 95.0"
      ],
      "grader": {
        "rpc": "grade_quiz_answer",
        "mode": "quiz",
        "harness": false
      }
    },
    {
      "id": "cp2-w13-bug-window-mutates",
      "course_id": "cp2",
      "week": 13,
      "w": 13,
      "topic": "cp2_w13_proj_extend",
      "topicId": "cp2_w13_proj_extend",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "activity_type": "bug",
      "activity_family": "bug",
      "title": "Fix Even-Window Floor Division & In-Place Mutation",
      "skills": [
        "sensor_pipeline",
        "data_clean"
      ],
      "part": "PRACTICE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w13-code-median-filter"
      ],
      "review_prerequisites": [
        "cp1:lists",
        "cp1:loops"
      ],
      "hints": [
        "Line 12 uses integer floor division `// 2` on even window lengths (turning `(10 + 15) / 2 = 12.5` into `12`!).",
        "Line 14 overwrites the caller's list (`values[:] = out`), violating purity!"
      ],
      "mode": "function",
      "fn": "smooth_median_clean",
      "story": "A buggy median filter truncates `.5` values on even edge windows AND silently overwrites the caller's raw reading buffer.",
      "prompt": "Fix `smooth_median_clean(values, window=3)` so it computes exact float medians on even slices (rounded to 2 decimals) and returns a new list without mutating `values`.",
      "symptom": "wrong output",
      "buggy": "def smooth_median_clean(values, window=3):\n    if window < 1:\n        raise ValueError(\"window must be >= 1\")\n    left, right, n = (window - 1) // 2, window // 2, len(values)\n    out = []\n    for i in range(n):\n        s = sorted(values[max(0, i - left):min(n, i + right + 1)])\n        m = len(s) // 2\n        if len(s) % 2 == 1:\n            med = float(s[m])\n        else:\n            med = float((s[m - 1] + s[m]) // 2)\n        out.append(round(med, 2))\n    values[:] = out\n    return out\n",
      "code": "def smooth_median_clean(values, window=3):\n    if window < 1:\n        raise ValueError(\"window must be >= 1\")\n    left, right, n = (window - 1) // 2, window // 2, len(values)\n    out = []\n    for i in range(n):\n        s = sorted(values[max(0, i - left):min(n, i + right + 1)])\n        m = len(s) // 2\n        if len(s) % 2 == 1:\n            med = float(s[m])\n        else:\n            med = float((s[m - 1] + s[m]) // 2)\n        out.append(round(med, 2))\n    values[:] = out\n    return out\n",
      "starter_code": "def smooth_median_clean(values, window=3):\n    if window < 1:\n        raise ValueError(\"window must be >= 1\")\n    left, right, n = (window - 1) // 2, window // 2, len(values)\n    out = []\n    for i in range(n):\n        s = sorted(values[max(0, i - left):min(n, i + right + 1)])\n        m = len(s) // 2\n        if len(s) % 2 == 1:\n            med = float(s[m])\n        else:\n            med = float((s[m - 1] + s[m]) // 2)\n        out.append(round(med, 2))\n    values[:] = out\n    return out\n",
      "tests": [
        {
          "name": "Even edge slice keeps .5 precision",
          "expr": "smooth_median_clean([10, 15, 30, 41], window=3)"
        },
        {
          "name": "Does not mutate caller list",
          "expr": "(lambda raw: (smooth_median_clean(raw, 3), raw))([10, 99, 10])"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Even edge slice keeps .5 precision",
            "expr": "smooth_median_clean([10, 15, 30, 41], window=3)"
          },
          {
            "name": "Does not mutate caller list",
            "expr": "(lambda raw: (smooth_median_clean(raw, 3), raw))([10, 99, 10])"
          }
        ]
      }
    },
    {
      "id": "cp2-w13-code-sensor-allowlist",
      "course_id": "cp2",
      "week": 13,
      "w": 13,
      "topic": "cp2_w13_proj_extend",
      "topicId": "cp2_w13_proj_extend",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "activity_type": "code",
      "activity_family": "code",
      "title": "CONFIG Sensor Channel Subset Filter",
      "skills": [
        "sensor_pipeline",
        "config"
      ],
      "part": "PRACTICE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2_w12_proj_start"
      ],
      "review_prerequisites": [
        "cp1:dicts",
        "cp1:lists"
      ],
      "hints": [
        "When `sensor_filter is None`, return copies `[dict(r) for r in records]` of ALL records.",
        "Otherwise convert `sensor_filter` to a `set` and return copies of records whose `sensor_id` is in that set."
      ],
      "story": "Allow the operator's `CONFIG` to focus the report on specific sensors (or `None` to include every sensor).",
      "mode": "function",
      "fn": "filter_selected_sensors",
      "prompt": "Write `filter_selected_sensors(records, sensor_filter=None)`:\n\n- If `sensor_filter is None`, return a new list of shallow copies (`dict(r)`) of all records.\n- Otherwise convert `sensor_filter` to a `set` and return copies of only the records whose `\"sensor_id\"` is in that set (preserving original order).\n- Never mutate `records`.",
      "task": "Write `filter_selected_sensors(records, sensor_filter=None)`:\n\n- If `sensor_filter is None`, return a new list of shallow copies (`dict(r)`) of all records.\n- Otherwise convert `sensor_filter` to a `set` and return copies of only the records whose `\"sensor_id\"` is in that set (preserving original order).\n- Never mutate `records`.",
      "starter": "def filter_selected_sensors(records, sensor_filter=None):\n    \"\"\"Return copied records matching sensor_filter (or all records if None).\"\"\"\n    pass\n",
      "starter_code": "def filter_selected_sensors(records, sensor_filter=None):\n    \"\"\"Return copied records matching sensor_filter (or all records if None).\"\"\"\n    pass\n",
      "examples": [
        {
          "call": "filter_selected_sensors([{'sensor_id': 'S1', 'value': 20}, {'sensor_id': 'S2', 'value': 80}], ['S2'])",
          "out": "[{'sensor_id': 'S2', 'value': 80}]"
        }
      ],
      "tests": [
        {
          "name": "Filters to selected sensor IDs",
          "expr": "filter_selected_sensors([{'sensor_id': 'S1', 'value': 20}, {'sensor_id': 'S2', 'value': 80}], ['S2'])"
        },
        {
          "name": "None filter keeps all records as copies",
          "expr": "filter_selected_sensors([{'sensor_id': 'S1', 'value': 20}, {'sensor_id': 'S2', 'value': 80}], None)"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Filters to selected sensor IDs",
            "expr": "filter_selected_sensors([{'sensor_id': 'S1', 'value': 20}, {'sensor_id': 'S2', 'value': 80}], ['S2'])"
          },
          {
            "name": "None filter keeps all records as copies",
            "expr": "filter_selected_sensors([{'sensor_id': 'S1', 'value': 20}, {'sensor_id': 'S2', 'value': 80}], None)"
          }
        ]
      }
    },
    {
      "id": "cp2-w13-code-ema-filter",
      "course_id": "cp2",
      "week": 13,
      "w": 13,
      "topic": "cp2_w13_proj_extend",
      "topicId": "cp2_w13_proj_extend",
      "difficulty": 3,
      "diff": 3,
      "difficultyLabel": "challenging",
      "activity_type": "code",
      "activity_family": "code",
      "title": "Exponential Moving Average (EMA) Filter",
      "skills": [
        "sensor_pipeline"
      ],
      "part": "CHALLENGE",
      "estimated_minutes": 20,
      "prerequisites": [
        "cp2-w13-code-moving-avg"
      ],
      "review_prerequisites": [
        "cp1:lists",
        "cp1:loops"
      ],
      "hints": [
        "Validate `if not (0.0 < alpha <= 1.0): raise ValueError(...)` first, and return `[]` if `values` is empty.",
        "Initialize `ema = float(values[0])` and update `ema = alpha * v + (1.0 - alpha) * ema` for each subsequent sample, rounding each output to 3 decimals."
      ],
      "story": "Embedded microcontrollers favor an Exponential Moving Average (EMA) because it smooths noisy sensor data using only one state variable.",
      "mode": "function",
      "fn": "ema_filter",
      "prompt": "Write `ema_filter(values, alpha=0.3)`:\n\n- Validate `0.0 < alpha <= 1.0`; otherwise raise `ValueError`.\n- If `values` is empty, return `[]`.\n- Initialize `ema = float(values[0])`, and for each subsequent `v` update `ema = alpha * v + (1.0 - alpha) * ema` (using the unrounded `ema` in the recurrence).\n- Return a new list of floats, each rounded to 3 decimals.",
      "task": "Write `ema_filter(values, alpha=0.3)`:\n\n- Validate `0.0 < alpha <= 1.0`; otherwise raise `ValueError`.\n- If `values` is empty, return `[]`.\n- Initialize `ema = float(values[0])`, and for each subsequent `v` update `ema = alpha * v + (1.0 - alpha) * ema` (using the unrounded `ema` in the recurrence).\n- Return a new list of floats, each rounded to 3 decimals.",
      "starter": "def ema_filter(values, alpha=0.3):\n    \"\"\"Return exponential moving average rounded to 3 decimals.\"\"\"\n    pass\n",
      "starter_code": "def ema_filter(values, alpha=0.3):\n    \"\"\"Return exponential moving average rounded to 3 decimals.\"\"\"\n    pass\n",
      "examples": [
        {
          "call": "ema_filter([10.0, 20.0, 20.0], alpha=0.5)",
          "out": "[10.0, 15.0, 17.5]"
        }
      ],
      "tests": [
        {
          "name": "Step response with alpha=0.5",
          "expr": "ema_filter([10.0, 20.0, 20.0], alpha=0.5)"
        },
        {
          "name": "alpha=1.0 returns raw signal",
          "expr": "ema_filter([4.0, 9.0, 2.0], alpha=1.0)"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Step response with alpha=0.5",
            "expr": "ema_filter([10.0, 20.0, 20.0], alpha=0.5)"
          },
          {
            "name": "alpha=1.0 returns raw signal",
            "expr": "ema_filter([4.0, 9.0, 2.0], alpha=1.0)"
          }
        ]
      }
    },
    {
      "id": "cp2-w13-code-smooth-per-sensor",
      "course_id": "cp2",
      "week": 13,
      "w": 13,
      "topic": "cp2_w13_proj_extend",
      "topicId": "cp2_w13_proj_extend",
      "difficulty": 3,
      "diff": 3,
      "difficultyLabel": "challenging",
      "activity_type": "code",
      "activity_family": "code",
      "title": "Per-Sensor Median Smoothing on Interleaved Logs",
      "skills": [
        "sensor_pipeline",
        "decomposition"
      ],
      "part": "CHALLENGE",
      "estimated_minutes": 20,
      "prerequisites": [
        "cp2-w13-code-config-dispatch"
      ],
      "review_prerequisites": [
        "cp1:dicts",
        "cp1:lists"
      ],
      "hints": [
        "Group each sensor's `(original_index, value)` pairs so `S1` and `S2` values never leak into each other's smoothing window.",
        "Run `median_filter` on each sensor's values, then write each smoothed value back into a copied dict at its original index."
      ],
      "story": "In multi-sensor CSV logs, rows from `S1` and `S2` are interleaved. Smoothing the whole table blindly mixes channels; smooth each sensor's time series independently and reassemble in original order.",
      "mode": "function",
      "fn": "smooth_per_sensor",
      "prompt": "Write `smooth_per_sensor(records, window=3)`:\n\n- If `window < 1`, raise `ValueError`.\n- Group records by `\"sensor_id\"`, apply centered shrinking-window `median_filter` (rounded to 2 decimals) to each channel's `\"value\"` list independently.\n- Return a new list of copied dicts (`dict(r)`) in the EXACT original order of `records`, with a new `\"smoothed\"` key attached to each dict.\n- Never mutate `records`.",
      "task": "Write `smooth_per_sensor(records, window=3)`:\n\n- If `window < 1`, raise `ValueError`.\n- Group records by `\"sensor_id\"`, apply centered shrinking-window `median_filter` (rounded to 2 decimals) to each channel's `\"value\"` list independently.\n- Return a new list of copied dicts (`dict(r)`) in the EXACT original order of `records`, with a new `\"smoothed\"` key attached to each dict.\n- Never mutate `records`.",
      "starter": "def smooth_per_sensor(records, window=3):\n    \"\"\"Apply median_filter independently per sensor_id and attach 'smoothed' to copied rows.\"\"\"\n    pass\n",
      "starter_code": "def smooth_per_sensor(records, window=3):\n    \"\"\"Apply median_filter independently per sensor_id and attach 'smoothed' to copied rows.\"\"\"\n    pass\n",
      "examples": [
        {
          "call": "[r['smoothed'] for r in smooth_per_sensor([{'sensor_id': 'S1', 'value': 24.0}, {'sensor_id': 'S2', 'value': 80.0}, {'sensor_id': 'S1', 'value': 95.0}, {'sensor_id': 'S2', 'value': 80.0}, {'sensor_id': 'S1', 'value': 24.0}], window=3)]",
          "out": "[24.0, 80.0, 24.0, 80.0, 24.0]"
        }
      ],
      "tests": [
        {
          "name": "Interleaved S1 spike erased without mixing S2",
          "expr": "[r['smoothed'] for r in smooth_per_sensor([{'sensor_id': 'S1', 'value': 24.0}, {'sensor_id': 'S2', 'value': 80.0}, {'sensor_id': 'S1', 'value': 95.0}, {'sensor_id': 'S2', 'value': 80.0}, {'sensor_id': 'S1', 'value': 24.0}], window=3)]"
        },
        {
          "name": "Empty list returns []",
          "expr": "smooth_per_sensor([], window=3)"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Interleaved S1 spike erased without mixing S2",
            "expr": "[r['smoothed'] for r in smooth_per_sensor([{'sensor_id': 'S1', 'value': 24.0}, {'sensor_id': 'S2', 'value': 80.0}, {'sensor_id': 'S1', 'value': 95.0}, {'sensor_id': 'S2', 'value': 80.0}, {'sensor_id': 'S1', 'value': 24.0}], window=3)]"
          },
          {
            "name": "Empty list returns []",
            "expr": "smooth_per_sensor([], window=3)"
          }
        ]
      }
    },
    {
      "id": "cp2-w13-chk",
      "course_id": "cp2",
      "week": 13,
      "w": 13,
      "topic": "cp2_w13_proj_extend",
      "topicId": "cp2_w13_proj_extend",
      "part": "CHECKPOINT",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 15,
      "activity_type": "checkpoint",
      "activity_family": "checkpoint",
      "title": "Week 13 Checkpoint · Signal Smoothing, CONFIG & Regression Tests",
      "prompt": "Complete Week 13 Checkpoint. All items are graded on the server.",
      "starter_code": "",
      "randomized": true,
      "variant_count": 3,
      "skills": [
        "sensor_pipeline",
        "config",
        "assert_test"
      ],
      "prerequisites": [
        "cp2_w12_proj_start"
      ],
      "review_prerequisites": [],
      "variants": [
        {
          "variant_index": 0,
          "label": "Variant A",
          "items": [
            {
              "id": "cp2-w13-chk-v0-q1",
              "course_id": "cp2",
              "week": 13,
              "w": 13,
              "topic": "cp2_w13_proj_extend",
              "topicId": "cp2_w13_proj_extend",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "title": "Best Filter for Isolated Sensor Spikes",
              "skills": [
                "sensor_pipeline"
              ],
              "kind": "concept",
              "q": "Which filter removes a single huge outlier spike without smearing it into neighboring timestamps?",
              "prompt": "Which filter removes a single huge outlier spike without smearing it into neighboring timestamps?",
              "options": [
                "A 3-point median filter",
                "A 3-point moving average",
                "Adding a constant offset to every reading",
                "Converting floats to strings"
              ],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "cp2-w13-chk-v0-q2",
              "course_id": "cp2",
              "week": 13,
              "w": 13,
              "topic": "cp2_w13_proj_extend",
              "topicId": "cp2_w13_proj_extend",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "predict",
              "activity_family": "quiz",
              "title": "3-Point Median at Spike Index",
              "skills": [
                "sensor_pipeline"
              ],
              "kind": "predict",
              "q": "What does this 3-point median check print at the spike index?",
              "prompt": "What does this 3-point median check print at the spike index?",
              "code": "vals = [18.0, 18.0, 120.0, 18.0, 18.0]\ns = sorted(vals[1:4])\nprint(s[len(s) // 2])\n",
              "starter_code": "",
              "options": [
                "18.0",
                "120.0",
                "52.0",
                "69.0"
              ],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "cp2-w13-chk-v0-c1",
              "course_id": "cp2",
              "week": 13,
              "w": 13,
              "topic": "cp2_w13_proj_extend",
              "topicId": "cp2_w13_proj_extend",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "code",
              "activity_family": "code",
              "title": "Validate Smoother CONFIG Dict",
              "skills": [
                "sensor_pipeline",
                "config"
              ],
              "mode": "function",
              "fn": "validate_smoother_config",
              "prompt": "Write `validate_smoother_config(cfg)` returning `True` iff `cfg.get('smoother') in ('mean', 'median')` AND `cfg.get('window')` is an `int` (not `bool`) with `window >= 1`.",
              "task": "Write `validate_smoother_config(cfg)` returning `True` iff `cfg.get('smoother') in ('mean', 'median')` AND `cfg.get('window')` is an `int` (not `bool`) with `window >= 1`.",
              "starter": "def validate_smoother_config(cfg):\n    pass\n",
              "starter_code": "def validate_smoother_config(cfg):\n    pass\n",
              "tests": [
                {
                  "name": "Valid median config",
                  "expr": "validate_smoother_config({'smoother': 'median', 'window': 3})"
                },
                {
                  "name": "Zero window invalid",
                  "expr": "validate_smoother_config({'smoother': 'mean', 'window': 0})"
                }
              ],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Valid median config",
                    "expr": "validate_smoother_config({'smoother': 'median', 'window': 3})"
                  },
                  {
                    "name": "Zero window invalid",
                    "expr": "validate_smoother_config({'smoother': 'mean', 'window': 0})"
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
              "id": "cp2-w13-chk-v1-q1",
              "course_id": "cp2",
              "week": 13,
              "w": 13,
              "topic": "cp2_w13_proj_extend",
              "topicId": "cp2_w13_proj_extend",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "title": "Benefit of CONFIG Filter Dispatch",
              "skills": [
                "sensor_pipeline",
                "config"
              ],
              "kind": "concept",
              "q": "Why is choosing `'mean'` vs `'median'` and `window` inside `CONFIG` better than editing code inside `smooth_signal()` during a demo?",
              "prompt": "Why is choosing `'mean'` vs `'median'` and `window` inside `CONFIG` better than editing code inside `smooth_signal()` during a demo?",
              "options": [
                "You can swap filters and window widths in one place without risking syntax or logic bugs in tested stage code",
                "Because `CONFIG` dictionaries automatically train a neural network on sensor logs",
                "Because functions in Python cannot accept integer arguments",
                "Because `CONFIG` bypasses all assert checks automatically"
              ],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "cp2-w13-chk-v1-q2",
              "course_id": "cp2",
              "week": 13,
              "w": 13,
              "topic": "cp2_w13_proj_extend",
              "topicId": "cp2_w13_proj_extend",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "predict",
              "activity_family": "quiz",
              "title": "Shrinking-Window Mean at Index 0",
              "skills": [
                "sensor_pipeline"
              ],
              "kind": "predict",
              "q": "What does this centered shrinking-window calculation print for index 0 of `[12.0, 18.0, 30.0]` (`window=3`)?",
              "prompt": "What does this centered shrinking-window calculation print for index 0 of `[12.0, 18.0, 30.0]` (`window=3`)?",
              "code": "vals = [12.0, 18.0, 30.0]\nedge_slice = vals[0:2]\nprint(round(sum(edge_slice) / len(edge_slice), 2))\n",
              "starter_code": "",
              "options": [
                "15.0",
                "20.0",
                "12.0",
                "18.0"
              ],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "cp2-w13-chk-v1-c1",
              "course_id": "cp2",
              "week": 13,
              "w": 13,
              "topic": "cp2_w13_proj_extend",
              "topicId": "cp2_w13_proj_extend",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "code",
              "activity_family": "code",
              "title": "Mean Squared Filter Residual",
              "skills": [
                "sensor_pipeline"
              ],
              "mode": "function",
              "fn": "filter_mse",
              "prompt": "Write `filter_mse(raw, smoothed)` returning the mean squared difference `round(sum((a - b) ** 2 for a, b in zip(raw, smoothed)) / len(raw), 4)`. Raise `ValueError` if lengths differ or inputs are empty.",
              "task": "Write `filter_mse(raw, smoothed)` returning the mean squared difference `round(sum((a - b) ** 2 for a, b in zip(raw, smoothed)) / len(raw), 4)`. Raise `ValueError` if lengths differ or inputs are empty.",
              "starter": "def filter_mse(raw, smoothed):\n    pass\n",
              "starter_code": "def filter_mse(raw, smoothed):\n    pass\n",
              "tests": [
                {
                  "name": "Basic residual MSE",
                  "expr": "filter_mse([10.0, 20.0], [10.0, 18.0])"
                }
              ],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Basic residual MSE",
                    "expr": "filter_mse([10.0, 20.0], [10.0, 18.0])"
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
              "id": "cp2-w13-chk-v2-q1",
              "course_id": "cp2",
              "week": 13,
              "w": 13,
              "topic": "cp2_w13_proj_extend",
              "topicId": "cp2_w13_proj_extend",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "title": "How Extending a Pipeline Tests Decomposition Quality",
              "skills": [
                "sensor_pipeline",
                "decomposition"
              ],
              "kind": "concept",
              "q": "When you add a new `median_filter` stage in Week 13 and ONLY need to add one helper plus a `CONFIG` option — without rewriting CSV loading or exporting — what does that prove?",
              "prompt": "When you add a new `median_filter` stage in Week 13 and ONLY need to add one helper plus a `CONFIG` option — without rewriting CSV loading or exporting — what does that prove?",
              "options": [
                "Your Week 12 pipeline stages were cleanly decoupled with clear input/output contracts",
                "Your CSV loader was never being called in Week 12",
                "Unit tests are no longer needed after adding a new stage",
                "All functions must be merged back into `main.py` before Week 14"
              ],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "cp2-w13-chk-v2-q2",
              "course_id": "cp2",
              "week": 13,
              "w": 13,
              "topic": "cp2_w13_proj_extend",
              "topicId": "cp2_w13_proj_extend",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "bug",
              "activity_family": "bug",
              "title": "Fix Missing window < 1 Guard",
              "skills": [
                "sensor_pipeline",
                "assert_test"
              ],
              "mode": "function",
              "fn": "safe_window_avg",
              "story": "This moving-average helper silently returns wrong values when `window <= 0` instead of raising `ValueError`.",
              "prompt": "Select the faulty line. The intended change is to fix `safe_window_avg(values, window=3)` so it raises `ValueError` whenever `window < 1`.",
              "symptom": "wrong output",
              "buggy": "def safe_window_avg(values, window=3):\n    if window == -999:\n        raise ValueError(\"bad window\")\n    left, right, n = (window - 1) // 2, window // 2, len(values)\n    return [round(sum(values[max(0, i - left):min(n, i + right + 1)]) / max(1, len(values[max(0, i - left):min(n, i + right + 1)])), 2) for i in range(n)]\n",
              "code": "def safe_window_avg(values, window=3):\n    if window == -999:\n        raise ValueError(\"bad window\")\n    left, right, n = (window - 1) // 2, window // 2, len(values)\n    return [round(sum(values[max(0, i - left):min(n, i + right + 1)]) / max(1, len(values[max(0, i - left):min(n, i + right + 1)])), 2) for i in range(n)]\n",
              "starter_code": "def safe_window_avg(values, window=3):\n    if window == -999:\n        raise ValueError(\"bad window\")\n    left, right, n = (window - 1) // 2, window // 2, len(values)\n    return [round(sum(values[max(0, i - left):min(n, i + right + 1)]) / max(1, len(values[max(0, i - left):min(n, i + right + 1)])), 2) for i in range(n)]\n",
              "tests": [
                {
                  "name": "Normal window=3 works",
                  "expr": "safe_window_avg([10.0, 20.0, 30.0], 3)"
                },
                {
                  "name": "window=0 raises ValueError",
                  "expr": "(lambda f: (lambda ns: (exec('try:\\n f([10.0, 20.0], 0)\\n r=\"NO_ERR\"\\nexcept ValueError:\\n r=\"ValueError\"', ns), ns['r'])[-1])({'f': f}))(safe_window_avg)"
                }
              ],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Normal window=3 works",
                    "expr": "safe_window_avg([10.0, 20.0, 30.0], 3)"
                  },
                  {
                    "name": "window=0 raises ValueError",
                    "expr": "(lambda f: (lambda ns: (exec('try:\\n f([10.0, 20.0], 0)\\n r=\"NO_ERR\"\\nexcept ValueError:\\n r=\"ValueError\"', ns), ns['r'])[-1])({'f': f}))(safe_window_avg)"
                  }
                ]
              }
            },
            {
              "id": "cp2-w13-chk-v2-c1",
              "course_id": "cp2",
              "week": 13,
              "w": 13,
              "topic": "cp2_w13_proj_extend",
              "topicId": "cp2_w13_proj_extend",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "code",
              "activity_family": "code",
              "title": "Downsample High-Rate Sensor Stream",
              "skills": [
                "sensor_pipeline"
              ],
              "mode": "function",
              "fn": "downsample_signal",
              "prompt": "Write `downsample_signal(values, factor=2)` returning every `factor`-th sample (`values[::factor]`). Raise `ValueError` if `factor < 1`.",
              "task": "Write `downsample_signal(values, factor=2)` returning every `factor`-th sample (`values[::factor]`). Raise `ValueError` if `factor < 1`.",
              "starter": "def downsample_signal(values, factor=2):\n    pass\n",
              "starter_code": "def downsample_signal(values, factor=2):\n    pass\n",
              "tests": [
                {
                  "name": "Every 2nd sample",
                  "expr": "downsample_signal([10, 20, 30, 40, 50], factor=2)"
                }
              ],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Every 2nd sample",
                    "expr": "downsample_signal([10, 20, 30, 40, 50], factor=2)"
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
      "id": "cp2-w14-concept-pipeline-audit",
      "course_id": "cp2",
      "week": 14,
      "w": 14,
      "topic": "cp2_w14_demo",
      "topicId": "cp2_w14_demo",
      "difficulty": 1,
      "diff": 1,
      "difficultyLabel": "basic",
      "activity_type": "concept",
      "activity_family": "quiz",
      "title": "Final Code-Review Workflow & Bare except: Audit",
      "skills": [
        "sensor_pipeline",
        "assert_test"
      ],
      "part": "CORE",
      "estimated_minutes": 10,
      "prerequisites": [
        "cp2_w13_proj_extend"
      ],
      "review_prerequisites": [
        "cp1:functions",
        "cp1:files"
      ],
      "hints": [
        "Recall the full CP2 habit: lock behavior with asserts, decompose cleanly, profile stages, optimize only the bottleneck, and re-verify.",
        "Remember what happens when a bare `except:` silently catches `NameError` or `KeyError` during a live demo."
      ],
      "kind": "concept",
      "q": "Before your Week 14 Semester Project demo, which engineering workflow passes CP2 code review — and why is a bare `except:` block rejected?",
      "prompt": "Before your Week 14 Semester Project demo, which engineering workflow passes CP2 code review — and why is a bare `except:` block rejected?",
      "code": "",
      "starter_code": "",
      "options": [
        "Assert baseline -> decompose pure stages -> profile -> optimize bottleneck -> re-verify; bare `except:` hides real bugs like `NameError` or `KeyError`",
        "Optimize every loop first -> remove assert tests -> catch every error with bare `except: pass` so demos never print tracebacks",
        "Merge all `.py` modules back into one function -> rely on global variables -> skip edge cases",
        "Use bare `except:` on every CSV row so missing header columns are silently ignored"
      ],
      "grader": {
        "rpc": "grade_quiz_answer",
        "mode": "quiz",
        "harness": false
      }
    },
    {
      "id": "cp2-w14-code-quality-audit",
      "course_id": "cp2",
      "week": 14,
      "w": 14,
      "topic": "cp2_w14_demo",
      "topicId": "cp2_w14_demo",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "activity_type": "code",
      "activity_family": "code",
      "title": "Plain-Text Pipeline Code-Quality Auditor",
      "skills": [
        "sensor_pipeline",
        "decomposition"
      ],
      "part": "CORE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w14-concept-pipeline-audit"
      ],
      "review_prerequisites": [
        "cp1:strings",
        "cp1:loops"
      ],
      "hints": [
        "Use plain string checks on each line — no regex needed! Strip whitespace with `s = raw_line.strip()`.",
        "For `bare_except_count`, strip any trailing comment with `code = s.split('#', 1)[0].strip()` and check `code == 'except:'`."
      ],
      "story": "Write a simple pre-demo checklist script that counts function definitions, bare `except:` traps, and active code lines using plain string operations (no regex).",
      "mode": "function",
      "fn": "audit_source_quality",
      "prompt": "Write `audit_source_quality(source_text)` using plain string checks (no regex):\n\nInspect each line in `source_text.splitlines()` using `stripped = line.strip()`:\n- `\"code_lines\"`: number of non-empty lines that do NOT start with `\"#\"`.\n- `\"def_count\"`: number of lines where `stripped.startswith(\"def \")`.\n- `\"bare_except_count\"`: number of lines where `stripped.split(\"#\", 1)[0].strip() == \"except:\"`.\n\nReturn `{\"def_count\": n1, \"bare_except_count\": n2, \"code_lines\": n3}`.",
      "task": "Write `audit_source_quality(source_text)` using plain string checks (no regex):\n\nInspect each line in `source_text.splitlines()` using `stripped = line.strip()`:\n- `\"code_lines\"`: number of non-empty lines that do NOT start with `\"#\"`.\n- `\"def_count\"`: number of lines where `stripped.startswith(\"def \")`.\n- `\"bare_except_count\"`: number of lines where `stripped.split(\"#\", 1)[0].strip() == \"except:\"`.\n\nReturn `{\"def_count\": n1, \"bare_except_count\": n2, \"code_lines\": n3}`.",
      "starter": "def audit_source_quality(source_text):\n    \"\"\"Count def statements, bare except clauses, and non-comment code lines.\"\"\"\n    pass\n",
      "starter_code": "def audit_source_quality(source_text):\n    \"\"\"Count def statements, bare except clauses, and non-comment code lines.\"\"\"\n    pass\n",
      "examples": [
        {
          "call": "audit_source_quality('# comment\\ndef f(x):\\n    try:\\n        return float(x)\\n    except:\\n        return 0.0\\n')",
          "out": "{'def_count': 1, 'bare_except_count': 1, 'code_lines': 5}"
        }
      ],
      "tests": [
        {
          "name": "Detects one def, one bare except, five code lines",
          "expr": "audit_source_quality('# comment\\ndef f(x):\\n    try:\\n        return float(x)\\n    except:\\n        return 0.0\\n')"
        },
        {
          "name": "Specific except ValueError is NOT bare",
          "expr": "audit_source_quality('def parse(v):\\n    try:\\n        return float(v)\\n    except ValueError:\\n        return None\\n')"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Detects one def, one bare except, five code lines",
            "expr": "audit_source_quality('# comment\\ndef f(x):\\n    try:\\n        return float(x)\\n    except:\\n        return 0.0\\n')"
          },
          {
            "name": "Specific except ValueError is NOT bare",
            "expr": "audit_source_quality('def parse(v):\\n    try:\\n        return float(v)\\n    except ValueError:\\n        return None\\n')"
          }
        ]
      }
    },
    {
      "id": "cp2-w14-code-regression-diff",
      "course_id": "cp2",
      "week": 14,
      "w": 14,
      "topic": "cp2_w14_demo",
      "topicId": "cp2_w14_demo",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "activity_type": "code",
      "activity_family": "code",
      "title": "Summary Regression Diff with Float Tolerance",
      "skills": [
        "sensor_pipeline",
        "assert_test"
      ],
      "part": "CORE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w14-concept-pipeline-audit"
      ],
      "review_prerequisites": [
        "cp1:dicts",
        "cp1:conditionals"
      ],
      "hints": [
        "Loop over `sorted(set(old_sum.keys()) | set(new_sum.keys()))`.",
        "Flag a sensor ID if it is missing from either summary OR if `not math.isclose(old_sum[sid]['mean'], new_sum[sid]['mean'], rel_tol=0.0, abs_tol=tol)`."
      ],
      "story": "After refactoring your Semester Project right before the demo, compare the old and new summary dicts to verify zero unintended drift.",
      "mode": "function",
      "fn": "diff_summaries",
      "prompt": "Write `diff_summaries(old_sum, new_sum, tol=1e-6)` where each summary maps `sensor_id -> {\"mean\": float, ...}`:\n\n- Return a **sorted** list of sensor IDs that were:\n  - added in `new_sum`, OR\n  - removed from `old_sum`, OR\n  - present in both, with `abs(old_sum[sid][\"mean\"] - new_sum[sid][\"mean\"]) > tol` (equivalently `not math.isclose(..., rel_tol=0.0, abs_tol=tol)`).\n- Return `[]` when both summaries match within `tol`.",
      "task": "Write `diff_summaries(old_sum, new_sum, tol=1e-6)` where each summary maps `sensor_id -> {\"mean\": float, ...}`:\n\n- Return a **sorted** list of sensor IDs that were:\n  - added in `new_sum`, OR\n  - removed from `old_sum`, OR\n  - present in both, with `abs(old_sum[sid][\"mean\"] - new_sum[sid][\"mean\"]) > tol` (equivalently `not math.isclose(..., rel_tol=0.0, abs_tol=tol)`).\n- Return `[]` when both summaries match within `tol`.",
      "starter": "import math\n\ndef diff_summaries(old_sum, new_sum, tol=1e-6):\n    \"\"\"Return sorted sensor IDs added, removed, or whose mean shifted beyond tol.\"\"\"\n    pass\n",
      "starter_code": "import math\n\ndef diff_summaries(old_sum, new_sum, tol=1e-6):\n    \"\"\"Return sorted sensor IDs added, removed, or whose mean shifted beyond tol.\"\"\"\n    pass\n",
      "examples": [
        {
          "call": "diff_summaries({'S1': {'mean': 25.0}, 'S2': {'mean': 60.0}}, {'S1': {'mean': 25.0000001}, 'S2': {'mean': 61.5}, 'S3': {'mean': 10.0}})",
          "out": "['S2', 'S3']"
        }
      ],
      "tests": [
        {
          "name": "Detects shifted mean and added sensor, ignores float jitter within tol",
          "expr": "diff_summaries({'S1': {'mean': 25.0}, 'S2': {'mean': 60.0}}, {'S1': {'mean': 25.0000001}, 'S2': {'mean': 61.5}, 'S3': {'mean': 10.0}})"
        },
        {
          "name": "Identical summaries return []",
          "expr": "diff_summaries({'S1': {'mean': 0.1 + 0.2}}, {'S1': {'mean': 0.3}})"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Detects shifted mean and added sensor, ignores float jitter within tol",
            "expr": "diff_summaries({'S1': {'mean': 25.0}, 'S2': {'mean': 60.0}}, {'S1': {'mean': 25.0000001}, 'S2': {'mean': 61.5}, 'S3': {'mean': 10.0}})"
          },
          {
            "name": "Identical summaries return []",
            "expr": "diff_summaries({'S1': {'mean': 0.1 + 0.2}}, {'S1': {'mean': 0.3}})"
          }
        ]
      }
    },
    {
      "id": "cp2-w14-refactor-final-stage",
      "course_id": "cp2",
      "week": 14,
      "w": 14,
      "topic": "cp2_w14_demo",
      "topicId": "cp2_w14_demo",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "activity_type": "refactor",
      "activity_family": "refactor",
      "title": "Final Refactor: Clean Up the Battery-Pack Stage",
      "skills": [
        "refactor",
        "decomposition"
      ],
      "part": "CORE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w14-code-quality-audit"
      ],
      "review_prerequisites": [
        "cp1:lists",
        "cp1:functions"
      ],
      "hints": [
        "Remove the `global last_status` write completely — return the result purely.",
        "Extract a documented helper (for example `extract_valid_cells(cells, min_v, max_v)`), avoid 1-letter variable names everywhere (even inside loops/comprehensions!), and keep nesting <= 2."
      ],
      "story": "Before final presentation, a prototype battery-pack validator still has global state, cryptic 1-letter names, deep nesting, and zero docstrings. Refactor it to pass all 5 CP2 quality gates without changing its output.",
      "mode": "function",
      "fn": "check_battery_pack",
      "prompt": "Refactor `check_battery_pack(cells, min_v=3.0, max_v=4.2, max_imb=0.05)` while preserving its exact return value:\n\n- Filter `cells` to values in `[min_v, max_v]` (skipping `None` values).\n- If no valid cells remain, return `{\"status\": \"EMPTY\", \"valid\": 0, \"imbalance\": 0.0}`.\n- Otherwise compute `imbalance = round(max(valid) - min(valid), 3)`.\n- Status is `\"OK\"` if `imbalance <= max_imb`, else `\"IMBALANCED\"`.\n- Return `{\"status\": status, \"valid\": len(valid), \"imbalance\": imbalance}`.\n\nMeet ALL 5 Code Quality Goals: `max_nesting <= 2`, `short_names == 0`, `func_count >= 2`, `docstrings >= 2`, and `global_writes == 0`.",
      "task": "Refactor `check_battery_pack(cells, min_v=3.0, max_v=4.2, max_imb=0.05)` while preserving its exact return value:\n\n- Filter `cells` to values in `[min_v, max_v]` (skipping `None` values).\n- If no valid cells remain, return `{\"status\": \"EMPTY\", \"valid\": 0, \"imbalance\": 0.0}`.\n- Otherwise compute `imbalance = round(max(valid) - min(valid), 3)`.\n- Status is `\"OK\"` if `imbalance <= max_imb`, else `\"IMBALANCED\"`.\n- Return `{\"status\": status, \"valid\": len(valid), \"imbalance\": imbalance}`.\n\nMeet ALL 5 Code Quality Goals: `max_nesting <= 2`, `short_names == 0`, `func_count >= 2`, `docstrings >= 2`, and `global_writes == 0`.",
      "starter": "last_status = ''\n\ndef check_battery_pack(d, min_v=3.0, max_v=4.2, max_imb=0.05):\n    global last_status\n    r = []\n    for x in d:\n        if x is not None:\n            if x >= min_v:\n                if x <= max_v:\n                    r.append(x)\n    if len(r) == 0:\n        last_status = 'EMPTY'\n        return {'status': 'EMPTY', 'valid': 0, 'imbalance': 0.0}\n    imb = round(max(r) - min(r), 3)\n    if imb <= max_imb:\n        s = 'OK'\n    else:\n        s = 'IMBALANCED'\n    last_status = s\n    return {'status': s, 'valid': len(r), 'imbalance': imb}\n",
      "starter_code": "last_status = ''\n\ndef check_battery_pack(d, min_v=3.0, max_v=4.2, max_imb=0.05):\n    global last_status\n    r = []\n    for x in d:\n        if x is not None:\n            if x >= min_v:\n                if x <= max_v:\n                    r.append(x)\n    if len(r) == 0:\n        last_status = 'EMPTY'\n        return {'status': 'EMPTY', 'valid': 0, 'imbalance': 0.0}\n    imb = round(max(r) - min(r), 3)\n    if imb <= max_imb:\n        s = 'OK'\n    else:\n        s = 'IMBALANCED'\n    last_status = s\n    return {'status': s, 'valid': len(r), 'imbalance': imb}\n",
      "examples": [
        {
          "call": "check_battery_pack([3.70, 3.72, None, 4.90, 3.74])",
          "out": "{'status': 'OK', 'valid': 3, 'imbalance': 0.04}"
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
          "label": "At least 2 docstrings",
          "metric": "docstrings",
          "op": ">=",
          "limit": 2
        },
        {
          "id": "q_globals",
          "label": "Zero global writes",
          "metric": "global_writes",
          "op": "==",
          "limit": 0
        }
      ],
      "tests": [
        {
          "name": "Balanced pack ignores None and out-of-range cell",
          "expr": "check_battery_pack([3.70, 3.72, None, 4.90, 3.74])"
        },
        {
          "name": "Imbalanced pack flagged",
          "expr": "check_battery_pack([3.60, 3.75, 3.70])"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Balanced pack ignores None and out-of-range cell",
            "expr": "check_battery_pack([3.70, 3.72, None, 4.90, 3.74])"
          },
          {
            "name": "Imbalanced pack flagged",
            "expr": "check_battery_pack([3.60, 3.75, 3.70])"
          }
        ],
        "metric_count": 5
      }
    },
    {
      "id": "cp2-w14-tests-final-pack",
      "course_id": "cp2",
      "week": 14,
      "w": 14,
      "topic": "cp2_w14_demo",
      "topicId": "cp2_w14_demo",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "activity_type": "write_tests",
      "activity_family": "write_tests",
      "title": "Final Acceptance Asserts: Pack Imbalance Gate",
      "skills": [
        "assert_test",
        "sensor_pipeline"
      ],
      "part": "CORE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w14-code-regression-diff"
      ],
      "review_prerequisites": [
        "cp1:lists",
        "cp1:conditionals"
      ],
      "hints": [
        "Test an empty list `[]` to confirm `'EMPTY'` without crashing.",
        "Test an exact boundary like `[3.50, 3.75]` with `max_imb=0.25` (must be `'BALANCED'`), AND an interior spike like `[3.70, 3.90, 3.70]` so comparing only first and last cells fails!"
      ],
      "story": "Write the final acceptance asserts for `pack_imbalance_status(voltages, max_imb=0.05)` to catch all 3 hidden failure modes before release.",
      "fn": "pack_imbalance_status",
      "signature": "pack_imbalance_status(voltages, max_imb=0.05)",
      "prompt": "Write at least 4 `assert` statements for `pack_imbalance_status(voltages, max_imb=0.05)`.\n\nContract:\n- Returns `\"EMPTY\"` when `voltages` is empty.\n- Computes `imbalance = round(max(voltages) - min(voltages), 6)`.\n- Returns `\"BALANCED\"` when `imbalance <= max_imb`, else `\"IMBALANCED\"`.\n\nYour tests must pass the correct implementation and catch all 3 hidden buggy versions.",
      "task": "Write at least 4 `assert` statements for `pack_imbalance_status(voltages, max_imb=0.05)`.\n\nContract:\n- Returns `\"EMPTY\"` when `voltages` is empty.\n- Computes `imbalance = round(max(voltages) - min(voltages), 6)`.\n- Returns `\"BALANCED\"` when `imbalance <= max_imb`, else `\"IMBALANCED\"`.\n\nYour tests must pass the correct implementation and catch all 3 hidden buggy versions.",
      "contract": [
        "Returns 'EMPTY' for an empty voltage list without crashing.",
        "Uses inclusive <= comparison at exact boundary max_imb.",
        "Measures true max(voltages) - min(voltages), not just endpoints.",
        "Respects custom max_imb threshold."
      ],
      "starter": "# Write >= 4 assert statements testing pack_imbalance_status(voltages, max_imb=0.05)\nassert pack_imbalance_status([3.70, 3.72, 3.73]) == 'BALANCED'\n",
      "starter_code": "# Write >= 4 assert statements testing pack_imbalance_status(voltages, max_imb=0.05)\nassert pack_imbalance_status([3.70, 3.72, 3.73]) == 'BALANCED'\n",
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
      "id": "cp2-w14-predict-config-swap",
      "course_id": "cp2",
      "week": 14,
      "w": 14,
      "topic": "cp2_w14_demo",
      "topicId": "cp2_w14_demo",
      "difficulty": 1,
      "diff": 1,
      "difficultyLabel": "basic",
      "activity_type": "predict",
      "activity_family": "quiz",
      "title": "Live Demo CONFIG Threshold Swap",
      "skills": [
        "sensor_pipeline",
        "config"
      ],
      "part": "PRACTICE",
      "estimated_minutes": 10,
      "prerequisites": [
        "cp2_w13_proj_extend"
      ],
      "review_prerequisites": [
        "cp1:dicts",
        "cp1:conditionals"
      ],
      "hints": [
        "Count how many values in `[58.0, 62.0, 68.5, 74.0]` are `>= 70.0`, then count how many are `>= 60.0`.",
        "Notice that `count_warnings` itself never changes — only the `cfg` dictionary passed to it."
      ],
      "kind": "predict",
      "q": "During a live Week 14 demo, the instructor asks you to lower `CONFIG['warn_limit_c']` from `70.0` to `60.0`. What does this print?",
      "prompt": "During a live Week 14 demo, the instructor asks you to lower `CONFIG['warn_limit_c']` from `70.0` to `60.0`. What does this print?",
      "code": "def count_warnings(temps, cfg):\n    return sum(1 for t in temps if t >= cfg['warn_limit_c'])\nsamples = [58.0, 62.0, 68.5, 74.0]\nc1 = count_warnings(samples, {'warn_limit_c': 70.0})\nc2 = count_warnings(samples, {'warn_limit_c': 60.0})\nprint(c1, c2)\n",
      "starter_code": "",
      "options": [
        "1 3",
        "1 2",
        "2 3",
        "3 1"
      ],
      "grader": {
        "rpc": "grade_quiz_answer",
        "mode": "quiz",
        "harness": false
      }
    },
    {
      "id": "cp2-w14-code-score-checklist",
      "course_id": "cp2",
      "week": 14,
      "w": 14,
      "topic": "cp2_w14_demo",
      "topicId": "cp2_w14_demo",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "activity_type": "code",
      "activity_family": "code",
      "title": "Score Final Readiness Checklist",
      "skills": [
        "sensor_pipeline",
        "assert_test"
      ],
      "part": "PRACTICE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w14-code-quality-audit"
      ],
      "review_prerequisites": [
        "cp1:dicts",
        "cp1:lists"
      ],
      "hints": [
        "Count entries where `bool(ok) is True` (or `ok is True`), compute `total = len(checks_dict)`, and collect `sorted(k for k, ok in checks_dict.items() if not ok)`.",
        "Return the 3-tuple `(passed, total, failed_keys)`."
      ],
      "story": "Automate your pre-demo readiness audit by summarizing which rubric checks passed and listing failed checks alphabetically.",
      "mode": "function",
      "fn": "score_checklist",
      "prompt": "Write `score_checklist(checks_dict)` where `checks_dict` maps check names (strings) to booleans (`True` = passed, `False` = failed):\n\n- Return a 3-tuple `(passed_count, total_count, sorted_failed_keys)`.\n- For an empty dict, return `(0, 0, [])`.",
      "task": "Write `score_checklist(checks_dict)` where `checks_dict` maps check names (strings) to booleans (`True` = passed, `False` = failed):\n\n- Return a 3-tuple `(passed_count, total_count, sorted_failed_keys)`.\n- For an empty dict, return `(0, 0, [])`.",
      "starter": "def score_checklist(checks_dict):\n    \"\"\"Return (passed_count, total_count, sorted_failed_keys) for a readiness checklist.\"\"\"\n    pass\n",
      "starter_code": "def score_checklist(checks_dict):\n    \"\"\"Return (passed_count, total_count, sorted_failed_keys) for a readiness checklist.\"\"\"\n    pass\n",
      "examples": [
        {
          "call": "score_checklist({'tests_pass': True, 'no_globals': False, 'docstrings': True, 'clean_imports': False})",
          "out": "(2, 4, ['clean_imports', 'no_globals'])"
        }
      ],
      "tests": [
        {
          "name": "Mixed pass and fail checklist",
          "expr": "score_checklist({'tests_pass': True, 'no_globals': False, 'docstrings': True, 'clean_imports': False})"
        },
        {
          "name": "All passing returns empty failed list",
          "expr": "score_checklist({'config': True, 'purity': True})"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Mixed pass and fail checklist",
            "expr": "score_checklist({'tests_pass': True, 'no_globals': False, 'docstrings': True, 'clean_imports': False})"
          },
          {
            "name": "All passing returns empty failed list",
            "expr": "score_checklist({'config': True, 'purity': True})"
          }
        ]
      }
    },
    {
      "id": "cp2-w14-dec-final-exam-plan",
      "course_id": "cp2",
      "week": 14,
      "w": 14,
      "topic": "cp2_w14_demo",
      "topicId": "cp2_w14_demo",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "activity_type": "decompose",
      "activity_family": "decompose",
      "title": "Final Exam Pipeline Blueprint: Vibration CSV",
      "skills": [
        "decomposition",
        "sensor_pipeline"
      ],
      "part": "PRACTICE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w14-concept-pipeline-audit"
      ],
      "review_prerequisites": [
        "cp1:functions",
        "cp1:files"
      ],
      "hints": [
        "Start with `CONFIG`, then follow Read -> Clean -> Summarize -> Report, finishing with stage-level `assert_tests`.",
        "Exclude the two decoys that hardcode magic numbers or swallow exceptions with bare `except: pass`."
      ],
      "story": "On the CP2 final exam you will design a complete vibration-monitoring CSV pipeline from scratch.",
      "kind": "decompose",
      "prompt": "Order the 6 stages of a clean Final-Exam vibration CSV pipeline from configuration to verification (exclude the 2 decoys).",
      "pool": [
        "summarize_motors: group valid samples per motor and compute min/max/mean",
        "hardcode_limits: scatter raw threshold numbers inside every loop for speed",
        "CONFIG: define file paths, physical limits, and warning thresholds in one dict",
        "assert_tests: verify normal, boundary, empty, and immutability cases on each stage",
        "read_csv: load vibration rows and fail fast if required columns are missing",
        "bare_except: wrap the entire program in try/except: pass to hide all errors",
        "format_report: render a clear text summary and labeled figure from cleaned stats",
        "clean_rows: parse floats, filter invalid/out-of-bounds readings, and track rejects"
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
      "id": "cp2-w14-code-battery-pipeline",
      "course_id": "cp2",
      "week": 14,
      "w": 14,
      "topic": "cp2_w14_demo",
      "topicId": "cp2_w14_demo",
      "difficulty": 3,
      "diff": 3,
      "difficultyLabel": "challenging",
      "activity_type": "code",
      "activity_family": "code",
      "title": "End-to-End Synthesis: Battery-Pack CSV Pipeline",
      "skills": [
        "sensor_pipeline",
        "decomposition"
      ],
      "part": "CHALLENGE",
      "estimated_minutes": 20,
      "prerequisites": [
        "cp2-w14-refactor-final-stage"
      ],
      "review_prerequisites": [
        "cp1:files",
        "cp1:dicts",
        "cp1:functions"
      ],
      "hints": [
        "Decompose into small pure helpers: parse CSV with `csv.DictReader(io.StringIO(...))`, verify headers `{'cell_id', 'voltage_v', 'status'}`, clean rows (`status == 'OK'`, finite float in `[lo, hi]`), then compute summary stats.",
        "If zero valid cells survive cleaning, return `{'status': 'EMPTY', 'valid': 0, 'rejected': rejected, 'total_v': 0.0, 'imbalance_v': 0.0}`."
      ],
      "story": "Synthesize CP2 Weeks 1–13 into one clean, decomposed battery-pack CSV analyzer with header validation, row conservation, and status classification.",
      "mode": "function",
      "fn": "analyze_pack_csv",
      "prompt": "Write `analyze_pack_csv(csv_text, lo=2.5, hi=4.3, max_imb=0.05)` (decomposed with clean helper functions):\n\n- Parse `csv_text` via `csv.DictReader(io.StringIO(csv_text.strip()))`. Raise `ValueError` if required headers `{\"cell_id\", \"voltage_v\", \"status\"}` are missing.\n- A row is **valid** iff trimmed `cell_id` is non-empty, trimmed `status == \"OK\"`, and `voltage_v` parses to a finite float in `[lo, hi]`.\n- Count `valid` and `rejected` rows (`valid + rejected == total_rows`).\n- If `valid == 0`, return `{\"status\": \"EMPTY\", \"valid\": 0, \"rejected\": rejected, \"total_v\": 0.0, \"imbalance_v\": 0.0}`.\n- Otherwise compute `total_v = round(sum(volts), 3)`, `imbalance_v = round(max(volts) - min(volts), 3)`, and `status = \"BALANCED\"` if `imbalance_v <= max_imb` else `\"IMBALANCED\"`.\n- Return `{\"status\": status, \"valid\": valid, \"rejected\": rejected, \"total_v\": total_v, \"imbalance_v\": imbalance_v}`.",
      "task": "Write `analyze_pack_csv(csv_text, lo=2.5, hi=4.3, max_imb=0.05)` (decomposed with clean helper functions):\n\n- Parse `csv_text` via `csv.DictReader(io.StringIO(csv_text.strip()))`. Raise `ValueError` if required headers `{\"cell_id\", \"voltage_v\", \"status\"}` are missing.\n- A row is **valid** iff trimmed `cell_id` is non-empty, trimmed `status == \"OK\"`, and `voltage_v` parses to a finite float in `[lo, hi]`.\n- Count `valid` and `rejected` rows (`valid + rejected == total_rows`).\n- If `valid == 0`, return `{\"status\": \"EMPTY\", \"valid\": 0, \"rejected\": rejected, \"total_v\": 0.0, \"imbalance_v\": 0.0}`.\n- Otherwise compute `total_v = round(sum(volts), 3)`, `imbalance_v = round(max(volts) - min(volts), 3)`, and `status = \"BALANCED\"` if `imbalance_v <= max_imb` else `\"IMBALANCED\"`.\n- Return `{\"status\": status, \"valid\": valid, \"rejected\": rejected, \"total_v\": total_v, \"imbalance_v\": imbalance_v}`.",
      "starter": "import csv\nimport io\nimport math\n\ndef analyze_pack_csv(csv_text, lo=2.5, hi=4.3, max_imb=0.05):\n    \"\"\"End-to-end battery-pack CSV validator and summary pipeline.\"\"\"\n    pass\n",
      "starter_code": "import csv\nimport io\nimport math\n\ndef analyze_pack_csv(csv_text, lo=2.5, hi=4.3, max_imb=0.05):\n    \"\"\"End-to-end battery-pack CSV validator and summary pipeline.\"\"\"\n    pass\n",
      "examples": [
        {
          "call": "analyze_pack_csv('cell_id,voltage_v,status\\nC1,3.70,OK\\nC2,3.74,OK\\nC3,ERR,OK\\nC4,3.71,FAULT')",
          "out": "{'status': 'BALANCED', 'valid': 2, 'rejected': 2, 'total_v': 7.44, 'imbalance_v': 0.04}"
        }
      ],
      "tests": [
        {
          "name": "Balanced pack with 2 rejected rows",
          "expr": "analyze_pack_csv('cell_id,voltage_v,status\\nC1,3.70,OK\\nC2,3.74,OK\\nC3,ERR,OK\\nC4,3.71,FAULT')"
        },
        {
          "name": "Imbalanced pack detected",
          "expr": "analyze_pack_csv('cell_id,voltage_v,status\\nC1,3.60,OK\\nC2,3.75,OK\\nC3,4.90,OK')"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Balanced pack with 2 rejected rows",
            "expr": "analyze_pack_csv('cell_id,voltage_v,status\\nC1,3.70,OK\\nC2,3.74,OK\\nC3,ERR,OK\\nC4,3.71,FAULT')"
          },
          {
            "name": "Imbalanced pack detected",
            "expr": "analyze_pack_csv('cell_id,voltage_v,status\\nC1,3.60,OK\\nC2,3.75,OK\\nC3,4.90,OK')"
          }
        ]
      }
    },
    {
      "id": "cp2-w14-code-test-report",
      "course_id": "cp2",
      "week": 14,
      "w": 14,
      "topic": "cp2_w14_demo",
      "topicId": "cp2_w14_demo",
      "difficulty": 3,
      "diff": 3,
      "difficultyLabel": "challenging",
      "activity_type": "code",
      "activity_family": "code",
      "title": "Build Final Test-Suite Coverage Report",
      "skills": [
        "assert_test",
        "sensor_pipeline"
      ],
      "part": "CHALLENGE",
      "estimated_minutes": 20,
      "prerequisites": [
        "cp2-w14-code-score-checklist"
      ],
      "review_prerequisites": [
        "cp1:lists",
        "cp1:dicts"
      ],
      "hints": [
        "Each tuple in `rows` is `(category, name, ok)`.",
        "Compute `pass_pct = 0.0 if total == 0 else round((passed / total) * 100.0, 1)` and preserve the original order of `failed_names`."
      ],
      "story": "Generate the final test summary dict you will display during your Week 14 Semester Project presentation.",
      "mode": "function",
      "fn": "summarize_test_outcomes",
      "prompt": "Write `summarize_test_outcomes(rows)` where `rows` is a list of `(category, name, ok)` tuples:\n\n- Return a dictionary:\n  - `\"passed\"`: number of rows with `ok` truthy\n  - `\"total\"`: total number of test rows\n  - `\"pass_pct\"`: `0.0` if `total == 0` else `round((passed / total) * 100.0, 1)`\n  - `\"failed_names\"`: list of `name` strings for failing rows (preserving original order)",
      "task": "Write `summarize_test_outcomes(rows)` where `rows` is a list of `(category, name, ok)` tuples:\n\n- Return a dictionary:\n  - `\"passed\"`: number of rows with `ok` truthy\n  - `\"total\"`: total number of test rows\n  - `\"pass_pct\"`: `0.0` if `total == 0` else `round((passed / total) * 100.0, 1)`\n  - `\"failed_names\"`: list of `name` strings for failing rows (preserving original order)",
      "starter": "def summarize_test_outcomes(rows):\n    \"\"\"Return passed, total, pass_pct, and failed_names for (category, name, ok) tuples.\"\"\"\n    pass\n",
      "starter_code": "def summarize_test_outcomes(rows):\n    \"\"\"Return passed, total, pass_pct, and failed_names for (category, name, ok) tuples.\"\"\"\n    pass\n",
      "examples": [
        {
          "call": "summarize_test_outcomes([('clean', 'empty_csv', True), ('smooth', 'spike_case', False), ('export', 'roundtrip', True)])",
          "out": "{'passed': 2, 'total': 3, 'pass_pct': 66.7, 'failed_names': ['spike_case']}"
        }
      ],
      "tests": [
        {
          "name": "Two of three pass with one failed name",
          "expr": "summarize_test_outcomes([('clean', 'empty_csv', True), ('smooth', 'spike_case', False), ('export', 'roundtrip', True)])"
        },
        {
          "name": "Empty suite returns 0.0% pass rate",
          "expr": "summarize_test_outcomes([])"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Two of three pass with one failed name",
            "expr": "summarize_test_outcomes([('clean', 'empty_csv', True), ('smooth', 'spike_case', False), ('export', 'roundtrip', True)])"
          },
          {
            "name": "Empty suite returns 0.0% pass rate",
            "expr": "summarize_test_outcomes([])"
          }
        ]
      }
    },
    {
      "id": "cp2-w14-chk",
      "course_id": "cp2",
      "week": 14,
      "w": 14,
      "topic": "cp2_w14_demo",
      "topicId": "cp2_w14_demo",
      "part": "CHECKPOINT",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 15,
      "activity_type": "checkpoint",
      "activity_family": "checkpoint",
      "title": "Week 14 Final Checkpoint · End-to-End CP2 Pipeline Synthesis",
      "prompt": "Complete Week 14 Checkpoint. All items are graded on the server.",
      "starter_code": "",
      "randomized": true,
      "variant_count": 3,
      "skills": [
        "sensor_pipeline",
        "assert_test",
        "decomposition"
      ],
      "prerequisites": [
        "cp2_w13_proj_extend"
      ],
      "review_prerequisites": [],
      "variants": [
        {
          "variant_index": 0,
          "label": "Variant A",
          "items": [
            {
              "id": "cp2-w14-chk-v0-q1",
              "course_id": "cp2",
              "week": 14,
              "w": 14,
              "topic": "cp2_w14_demo",
              "topicId": "cp2_w14_demo",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "title": "Four Canonical Pipeline Stages",
              "skills": [
                "sensor_pipeline",
                "decomposition"
              ],
              "kind": "concept",
              "q": "In what canonical order do data flow through a clean CP2 engineering pipeline?",
              "prompt": "In what canonical order do data flow through a clean CP2 engineering pipeline?",
              "options": [
                "Read -> Clean -> Process/Compute -> Output",
                "Output -> Read -> Process -> Clean",
                "Process -> Output -> Clean -> Read",
                "Clean -> Output -> Read -> Process"
              ],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "cp2-w14-chk-v0-q2",
              "course_id": "cp2",
              "week": 14,
              "w": 14,
              "topic": "cp2_w14_demo",
              "topicId": "cp2_w14_demo",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "title": "Why Bare except: Fails Final Audit",
              "skills": [
                "assert_test"
              ],
              "kind": "concept",
              "q": "Why does a bare `except:` block fail CP2 code quality review?",
              "prompt": "Why does a bare `except:` block fail CP2 code quality review?",
              "options": [
                "It silently catches unexpected bugs like `NameError`, `TypeError`, or `KeyError` alongside expected parsing errors",
                "Because Python 3 does not allow `try`/`except` blocks inside functions",
                "Because bare `except:` slows down NumPy arrays by 100×",
                "Because `except ValueError:` is illegal when parsing CSV rows"
              ],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "cp2-w14-chk-v0-c1",
              "course_id": "cp2",
              "week": 14,
              "w": 14,
              "topic": "cp2_w14_demo",
              "topicId": "cp2_w14_demo",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "code",
              "activity_family": "code",
              "title": "Format Benchmark Duration",
              "skills": [
                "sensor_pipeline"
              ],
              "mode": "function",
              "fn": "format_duration",
              "prompt": "Write `format_duration(seconds)`:\n- If `seconds < 0`, raise `ValueError`.\n- If `seconds < 1.0`, return milliseconds formatted as `f\"{seconds * 1000:.1f} ms\"`.\n- Otherwise return seconds formatted as `f\"{seconds:.2f} s\"`.",
              "task": "Write `format_duration(seconds)`:\n- If `seconds < 0`, raise `ValueError`.\n- If `seconds < 1.0`, return milliseconds formatted as `f\"{seconds * 1000:.1f} ms\"`.\n- Otherwise return seconds formatted as `f\"{seconds:.2f} s\"`.",
              "starter": "def format_duration(seconds):\n    pass\n",
              "starter_code": "def format_duration(seconds):\n    pass\n",
              "tests": [
                {
                  "name": "Sub-second displays ms",
                  "expr": "format_duration(0.0425)"
                },
                {
                  "name": "One second or more displays s",
                  "expr": "format_duration(2.5)"
                }
              ],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Sub-second displays ms",
                    "expr": "format_duration(0.0425)"
                  },
                  {
                    "name": "One second or more displays s",
                    "expr": "format_duration(2.5)"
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
              "id": "cp2-w14-chk-v1-q1",
              "course_id": "cp2",
              "week": 14,
              "w": 14,
              "topic": "cp2_w14_demo",
              "topicId": "cp2_w14_demo",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "title": "Inspecting a Function's Docstring at Runtime",
              "skills": [
                "docstrings",
                "sensor_pipeline"
              ],
              "kind": "concept",
              "q": "Which attribute stores a Python function `fn`'s docstring so audit scripts can verify documentation automatically?",
              "prompt": "Which attribute stores a Python function `fn`'s docstring so audit scripts can verify documentation automatically?",
              "options": [
                "`fn.__doc__`",
                "`fn.__comment__`",
                "`fn.help_text`",
                "`fn.__name__`"
              ],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "cp2-w14-chk-v1-q2",
              "course_id": "cp2",
              "week": 14,
              "w": 14,
              "topic": "cp2_w14_demo",
              "topicId": "cp2_w14_demo",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "bug",
              "activity_family": "bug",
              "title": "Fix Undocumented Function Auditor",
              "skills": [
                "docstrings",
                "assert_test"
              ],
              "mode": "function",
              "fn": "find_undocumented",
              "story": "This documentation auditor treats a blank whitespace docstring (`'   '`) as valid documentation instead of flagging it as undocumented.",
              "prompt": "Select the faulty line. The intended change is to fix `find_undocumented(fn_docs)` where `fn_docs` is a list of `(fn_name, doc_or_none)` tuples, returning the names whose docstring is `None` or whitespace-only.",
              "symptom": "wrong output",
              "buggy": "def find_undocumented(fn_docs):\n    missing = []\n    for name, doc in fn_docs:\n        if doc is None:\n            missing.append(name)\n    return missing\n",
              "code": "def find_undocumented(fn_docs):\n    missing = []\n    for name, doc in fn_docs:\n        if doc is None:\n            missing.append(name)\n    return missing\n",
              "starter_code": "def find_undocumented(fn_docs):\n    missing = []\n    for name, doc in fn_docs:\n        if doc is None:\n            missing.append(name)\n    return missing\n",
              "tests": [
                {
                  "name": "Flags None and whitespace-only docstrings",
                  "expr": "find_undocumented([('load', 'Load CSV.'), ('clean', '   '), ('plot', None)])"
                }
              ],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Flags None and whitespace-only docstrings",
                    "expr": "find_undocumented([('load', 'Load CSV.'), ('clean', '   '), ('plot', None)])"
                  }
                ]
              }
            },
            {
              "id": "cp2-w14-chk-v1-c1",
              "course_id": "cp2",
              "week": 14,
              "w": 14,
              "topic": "cp2_w14_demo",
              "topicId": "cp2_w14_demo",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "code",
              "activity_family": "code",
              "title": "Count Active Code Lines",
              "skills": [
                "sensor_pipeline"
              ],
              "mode": "function",
              "fn": "count_code_lines",
              "prompt": "Write `count_code_lines(source_text)` returning the count of non-empty lines whose stripped text does NOT start with `'#'`.",
              "task": "Write `count_code_lines(source_text)` returning the count of non-empty lines whose stripped text does NOT start with `'#'`.",
              "starter": "def count_code_lines(source_text):\n    pass\n",
              "starter_code": "def count_code_lines(source_text):\n    pass\n",
              "tests": [
                {
                  "name": "Skips blanks and comments",
                  "expr": "count_code_lines('# header\\n\\nx = 1\\ny = 2  # inline\\n')"
                }
              ],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Skips blanks and comments",
                    "expr": "count_code_lines('# header\\n\\nx = 1\\ny = 2  # inline\\n')"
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
              "id": "cp2-w14-chk-v2-q1",
              "course_id": "cp2",
              "week": 14,
              "w": 14,
              "topic": "cp2_w14_demo",
              "topicId": "cp2_w14_demo",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "title": "Why CONFIG Shines in Live Demos",
              "skills": [
                "config",
                "sensor_pipeline"
              ],
              "kind": "concept",
              "q": "Why does putting thresholds, filter choices, and file paths in one `CONFIG` block make Week 14 live-demo changes far safer?",
              "prompt": "Why does putting thresholds, filter choices, and file paths in one `CONFIG` block make Week 14 live-demo changes far safer?",
              "options": [
                "You update one dictionary entry instead of hunting through multiple functions for hardcoded magic numbers",
                "Because `CONFIG` skips reading the new CSV dataset completely",
                "Because `CONFIG` disables `ValueError` exceptions during the demo",
                "Because Python forbids passing arguments into helper functions"
              ],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "cp2-w14-chk-v2-d1",
              "course_id": "cp2",
              "week": 14,
              "w": 14,
              "topic": "cp2_w14_demo",
              "topicId": "cp2_w14_demo",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "decompose",
              "activity_family": "decompose",
              "title": "End-to-End Refactor & Optimize Discipline",
              "skills": [
                "decomposition",
                "assert_test"
              ],
              "kind": "decompose",
              "prompt": "Order the 5 steps of a disciplined CP2 refactor-and-optimize cycle from start to finish (exclude the decoy).",
              "pool": [
                "Profile stages with time.perf_counter() to find the bottleneck",
                "Delete failing tests so the final demo prints zero errors",
                "Lock current outputs with assert tests before editing",
                "Re-run all assert tests to confirm outputs remain unchanged",
                "Decompose messy blocks into small pure stage functions",
                "Optimize only the slowest stage without breaking contracts"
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
              "id": "cp2-w14-chk-v2-c1",
              "course_id": "cp2",
              "week": 14,
              "w": 14,
              "topic": "cp2_w14_demo",
              "topicId": "cp2_w14_demo",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "code",
              "activity_family": "code",
              "title": "Battery Pack Status Gate",
              "skills": [
                "sensor_pipeline",
                "contracts"
              ],
              "mode": "function",
              "fn": "pack_status",
              "prompt": "Write `pack_status(voltages, max_imb=0.05)` returning `'EMPTY'` if `voltages` is empty, `'BALANCED'` if `round(max(voltages) - min(voltages), 6) <= max_imb`, else `'IMBALANCED'`.",
              "task": "Write `pack_status(voltages, max_imb=0.05)` returning `'EMPTY'` if `voltages` is empty, `'BALANCED'` if `round(max(voltages) - min(voltages), 6) <= max_imb`, else `'IMBALANCED'`.",
              "starter": "def pack_status(voltages, max_imb=0.05):\n    pass\n",
              "starter_code": "def pack_status(voltages, max_imb=0.05):\n    pass\n",
              "tests": [
                {
                  "name": "Balanced pack",
                  "expr": "pack_status([3.70, 3.74, 3.72])"
                },
                {
                  "name": "Empty pack",
                  "expr": "pack_status([])"
                }
              ],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Balanced pack",
                    "expr": "pack_status([3.70, 3.74, 3.72])"
                  },
                  {
                    "name": "Empty pack",
                    "expr": "pack_status([])"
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
      "profiling": {
        "title": "Empirical Timing & Stage Profiling",
        "week": "Week 10",
        "concept": "Optimize with evidence, not guesses. Time each pipeline stage separately using `time.perf_counter()` across 5–10 trials, compute percentage shares to locate the real bottleneck, and always verify exact output equivalence with `assert` (or `np.allclose`) before reporting a speedup. Practical wins come from converting repeated membership lists into a `set`, joining report lines with `'\\n'.join(...)`, and using NumPy arrays.",
        "example": "import time\n\ndef time_stage(fn, data, runs=5):\n    samples = []\n    out = None\n    for _ in range(runs):\n        t0 = time.perf_counter()\n        out = fn(data)\n        samples.append((time.perf_counter() - t0) * 1000.0)\n    return round(sum(samples) / len(samples), 3), out",
        "mistake": "Optimizing a stage that takes only 3% of runtime, trusting a single `time.time()` run, computing inverted `after / before` ratios, or celebrating a faster rewrite whose outputs changed.",
        "strategy": "Follow the 5-step loop: lock baseline behavior with asserts -> profile every stage over multiple trials -> optimize only the slowest bottleneck -> re-run asserts -> report `before_ms / after_ms`."
      },
      "modules": {
        "title": "Clean Python Modules, Imports & __main__",
        "week": "Week 11",
        "concept": "As a pipeline grows, split each stage into its own `.py` module (`loader.py`, `cleaner.py`, `analyzer.py`, `reporter.py`) and wire them from a thin `main.py`. Use explicit imports (`import cleaner` or `from cleaner import clip_values`), avoid wildcard `import *` and stdlib filename shadowing (`csv.py`, `math.py`), and place runnable tests or demos under `if __name__ == \"__main__\":`.",
        "example": "# cleaner.py\ndef clip_bounds(values, lo, hi):\n    return [max(lo, min(hi, v)) for v in values]\n\nif __name__ == \"__main__\":\n    assert clip_bounds([-5, 25, 120], 0, 100) == [0, 25, 100]\n    print(\"cleaner self-test passed\")",
        "mistake": "Naming a helper `csv.py` (shadowing Python's standard library), writing `from cleaner import *`, leaving unguarded `print()` calls at top level, or having helpers import `CONFIG` back from `main.py`.",
        "strategy": "Keep dependencies strictly one-way (`main.py` imports stage modules and passes `cfg` in as arguments), name every module clearly after its stage, and guard self-tests with `if __name__ == \"__main__\":`."
      },
      "sensor_pipeline": {
        "title": "Guided Synthesis Case Study & Final Readiness",
        "week": "Weeks 12–14",
        "concept": "The Sensor Log Analyzer Guided Synthesis Case Study shows how every CP2 skill connects into one end-to-end engineering pipeline — the exact same structure you apply to your assigned Semester Project: header-validated CSV ingest with row conservation, pure per-sensor normalization, median vs moving-average smoothing controlled by `CONFIG`, regression assert suites, and clean pre-demo audits.",
        "example": "CONFIG = {\"min_val\": 0.0, \"max_val\": 150.0, \"smoother\": \"median\", \"window\": 3}\n\n# Thin orchestrator wires tested stages cleanly:\nvalid, rejected = ingest_sensor_csv(raw_csv, CONFIG[\"min_val\"], CONFIG[\"max_val\"])\nnormed = normalize_per_sensor(valid)\nsummary = summarize_per_sensor(normed)",
        "mistake": "Normalizing all sensor channels with one global min/max, mutating caller row dicts in place, swallowing errors with bare `except:`, or editing core stage bodies during a demo instead of changing `CONFIG`.",
        "strategy": "Keep every stage pure and independently tested, verify row conservation (`valid + rejected == total`), drive demo variations from `CONFIG`, and run a regression diff before presenting."
      }
    },
    "weekToTopics": {
      "cp2_w10_perf": [
        "profiling",
        "numpy_vec",
        "assert_test"
      ],
      "cp2_w11_modules": [
        "modules",
        "decomposition",
        "contracts"
      ],
      "cp2_w12_proj_start": [
        "sensor_pipeline",
        "csv_json",
        "data_clean"
      ],
      "cp2_w13_proj_extend": [
        "sensor_pipeline",
        "config",
        "assert_test"
      ],
      "cp2_w14_demo": [
        "sensor_pipeline",
        "assert_test",
        "refactor"
      ]
    }
  }
};

  const packData = globalThis.__PQ_PACK_DATA__ || (globalThis.__PQ_PACK_DATA__ = {});
  packData.cp2 = packData.cp2 || {};
  packData.cp2.bankW10W14 = deepFreeze(DATA);
})();
