// PyQuest Platform — CP2 Semester Projects Public Catalog (12 Projects)
// Matches exact project numbering, titles, weekly steps, public practice samples,
// and # TODO starter skeletons from spring/cp2/projects/*.html.
// PUBLIC REPOSITORY FILE: ZERO solutions, expected variant outputs, or hidden fault details.
(() => {
  "use strict";

  const deepFreeze = (obj) => {
    if (obj && typeof obj === "object" && !Object.isFrozen(obj)) {
      Object.freeze(obj);
      for (const k of Object.keys(obj)) deepFreeze(obj[k]);
    }
    return obj;
  };

  const IN_CLASS_SCHEDULE = "5 h / week: ~2 h lecture · 1.5 h PyQuest · 1.5 h project with random demos. Midterm week and Week 14: presentations for everyone.";

  const PROJECTS = deepFreeze([
  {
    "slug": "motor-current",
    "practiceConfig": {"min_current_a": 0.0, "max_current_a": 40.0, "min_voltage_v": 0.0, "max_voltage_v": 36.0, "max_rpm": 6000.0, "min_temp_c": -10.0, "max_temp_c": 150.0, "overload_a": 10.0, "stall_rpm_max": 400.0, "zscore_limit": 3.0, "warn_temp_c": 75.0, "voltage_sag_v": 21.5},
    "practiceBoundary": {"name": "boundary_overload", "csv_text": "timestamp_s,motor_id,current_a,voltage_v,rpm,temp_c,mode\n0,M1,10,24,1000,30,RUN"},
    "number": 1,
    "title": "Motor Current Anomaly Reporter",
    "course_id": "cp2",
    "summary": "Build a modular Python pipeline that reads 24 V DC drive motor telemetry CSVs, filters corrupt sensor samples, computes power and overload/stall anomalies with NumPy (REQUIRED CORE), and produces diagnostic plots and a maintenance report.",
    "websiteUrl": "../../spring/cp2/projects/motor-current.html",
    "inputFormat": "CSV",
    "chips": [
      "Input: CSV",
      "7 pipeline functions",
      "NumPy + Matplotlib",
      "Graded in PyQuest"
    ],
    "publicSample": "timestamp_s,motor_id,current_a,voltage_v,rpm,temp_c,mode\n0.0,M1,1.25,24.1,0,28.4,IDLE\n0.5,M1,4.80,23.9,1420,28.9,RUN\n1.0,M1,5.10,23.8,1455,29.3,RUN\n1.5,M1,ERR,23.8,1440,29.8,RUN\n2.0,M1,13.60,22.4,310,32.5,RUN\n2.5,M1,14.20,22.1,180,34.1,RUN\n3.0,M1,5.05,23.9,1430,34.0,RUN\n3.5,M1,-2.50,24.0,1410,34.2,RUN\n4.0,M1,2.10,24.2,420,33.8,BRAKE\n0.0,M2,1.10,24.0,0,27.0,IDLE\n0.5,M2,3.95,23.9,1610,27.6,RUN\n1.0,M2,4.15,23.8,1605,28.2,UNKNOWN\n1.5,M2,4.08,23.9,1615,28.7,RUN\n2.0,M2,11.90,22.6,290,31.4,RUN\n2.5,M2,4.10,23.9,1595,31.2,RUN",
    "starterCode": "\"\"\"CP2 Project 01: Motor Current Anomaly Reporter (starter skeleton).\"\"\"\n\nimport csv\nimport numpy as np\nimport matplotlib.pyplot as plt\n\nREQUIRED_COLUMNS = (\n    \"timestamp_s\", \"motor_id\", \"current_a\",\n    \"voltage_v\", \"rpm\", \"temp_c\", \"mode\",\n)\nVALID_MODES = {\"IDLE\", \"RUN\", \"BRAKE\"}\n\nCONFIG = {\n    \"min_current_a\": 0.0,\n    \"max_current_a\": 40.0,\n    \"min_voltage_v\": 0.0,\n    \"max_voltage_v\": 36.0,\n    \"max_rpm\": 6000.0,\n    \"min_temp_c\": -10.0,\n    \"max_temp_c\": 150.0,\n    \"overload_a\": 10.0,\n    \"stall_rpm_max\": 400.0,\n    \"zscore_limit\": 3.0,\n    \"warn_temp_c\": 75.0,\n    \"voltage_sag_v\": 21.5,\n}\n\n\ndef read_motor_csv(csv_path):\n    \"\"\"Read raw CSV rows and verify all REQUIRED_COLUMNS exist.\n\n    Args:\n        csv_path: Filename or path to the motor telemetry CSV file.\n\n    Returns:\n        List of raw string-valued row dictionaries.\n\n    Raises:\n        ValueError: If any required header column is missing.\n    \"\"\"\n    # TODO (Week 05): Open csv_path with csv.DictReader and check headers.\n    raise NotImplementedError(\"Implement read_motor_csv in Week 05\")\n\n\ndef clean_motor_rows(raw_rows, config):\n    \"\"\"Validate, type-convert, and filter raw rows without mutating input.\n\n    Returns:\n        Tuple (clean_records, rejected_counts_by_reason).\n    \"\"\"\n    # TODO (Weeks 05-06): Parse floats, enforce physical limits, check modes\n    # and monotonic timestamps per motor_id, and count rejections by reason.\n    raise NotImplementedError(\"Implement clean_motor_rows in Weeks 05-06\")\n\n\ndef normalize_current(values):\n    \"\"\"Min-max scale current values into [0.0, 1.0] with zero-range guard.\"\"\"\n    # TODO (Week 06): Return empty list for empty input; 0.0s if min == max.\n    raise NotImplementedError(\"Implement normalize_current in Week 06\")\n\n\ndef compute_power_and_stats(clean_records, config):\n    \"\"\"Compute per-motor NumPy electrical stats (mean/std/p95 current, peak W).\"\"\"\n    # TODO (Week 07): Group by motor_id and compute vectorized NumPy metrics.\n    raise NotImplementedError(\"Implement compute_power_and_stats in Week 07\")\n\n\ndef detect_current_anomalies(clean_records, config):\n    \"\"\"Flag overload, low-RPM stall, thermal, and voltage-sag events.\"\"\"\n    # TODO (Week 07): Build NumPy masks for overload_a, stall_rpm_max, and warn_temp_c.\n    # Optional extension: add statistical z-score anomaly checks using zscore_limit.\n    raise NotImplementedError(\"Implement detect_current_anomalies in Week 07\")\n\n\ndef plot_motor_diagnostics(clean_records, anomalies, config, output_png):\n    \"\"\"Save a 2-panel diagnostic figure: I(t) with spikes and Power vs RPM.\"\"\"\n    # TODO (Week 08): Create figure with titles, axis units, grid, and legend.\n    raise NotImplementedError(\"Implement plot_motor_diagnostics in Week 08\")\n\n\ndef format_anomaly_report(stats, anomalies, rejected):\n    \"\"\"Format a plain-text engineering summary of motor health and faults.\"\"\"\n    # TODO (Week 08): Return deterministic multi-line summary string.\n    raise NotImplementedError(\"Implement format_anomaly_report in Week 08\")\n\n\ndef run_pipeline(csv_path, output_png, config):\n    \"\"\"Coordinate all pipeline stages in order without duplicating stage math.\"\"\"\n    # TODO (Weeks 03-11): Call stages in order and return formatted report.\n    raise NotImplementedError(\"Wire stages after implementing leaf functions\")\n\n\nif __name__ == \"__main__\":\n    # TODO (Week 11): Set input/output file paths from CONFIG and call run_pipeline().\n    # Optional extension: add CLI flags with argparse.\n    print(\"Starter skeleton loaded. Implement stages week by week.\")\n\n# --- PyQuest Entry Point ---\ndef run_step(dataset):\n    \"\"\"Entry point invoked by PyQuest Project Lab on your variant dataset.\"\"\"\n    # TODO: Implement and return the output dict for your active weekly milestone step.\n    raise NotImplementedError(\"Implement run_step(dataset) for your current project step\")\n",
    "outputSchema": {
      "w03_plan": [
        {
          "key": "stage_count",
          "type": "int",
          "desc": "Total number of pure pipeline stage functions"
        },
        {
          "key": "leaf_stages",
          "type": "list[str]",
          "desc": "Sorted stage names with zero incoming dependencies"
        },
        {
          "key": "orchestrator",
          "type": "str",
          "desc": "Top-level orchestrator function name (run_pipeline)"
        },
        {
          "key": "has_cycle",
          "type": "bool",
          "desc": "True if a cyclic dependency edge exists in dataset.edges"
        },
        {
          "key": "topo_order",
          "type": "list[str]",
          "desc": "Lexicographic topological order of stages ([] if cyclic)"
        }
      ],
      "w05_clean": [
        {
          "key": "total_rows",
          "type": "int",
          "desc": "Raw CSV rows read"
        },
        {
          "key": "valid_count",
          "type": "int",
          "desc": "Rows surviving schema, range, mode, and monotonic time checks"
        },
        {
          "key": "rejected_count",
          "type": "int",
          "desc": "Total rejected rows"
        },
        {
          "key": "parse_error_count",
          "type": "int",
          "desc": "Rows rejected for non-numeric or missing numeric cells"
        },
        {
          "key": "range_error_count",
          "type": "int",
          "desc": "Rows rejected for out-of-range values, invalid mode, or timestamp order"
        },
        {
          "key": "mean_clean_current_a",
          "type": "float",
          "desc": "Mean current_a across clean rows (4dp)"
        }
      ],
      "w07_numpy_plot": [
        {
          "key": "valid_count",
          "type": "int",
          "desc": "Clean motor telemetry rows"
        },
        {
          "key": "rejected_count",
          "type": "int",
          "desc": "Rejected corrupt rows"
        },
        {
          "key": "mean_current_a",
          "type": "float",
          "desc": "Mean current in amperes (4dp)"
        },
        {
          "key": "p95_current_a",
          "type": "float",
          "desc": "95th-percentile current in amperes (4dp)"
        },
        {
          "key": "peak_power_w",
          "type": "float",
          "desc": "Maximum V * I electrical power in watts (4dp)"
        },
        {
          "key": "overload_count",
          "type": "int",
          "desc": "Clean rows with current_a > overload_a"
        },
        {
          "key": "stall_count",
          "type": "int",
          "desc": "RUN rows with current_a > overload_a and rpm <= stall_rpm_max"
        },
        {
          "key": "thermal_warn_count",
          "type": "int",
          "desc": "Clean rows with temp_c >= warn_temp_c"
        }
      ],
      "w09_tests": [
        {
          "key": "cases_total",
          "type": "int",
          "desc": "Total edge-case tests evaluated from dataset.cases"
        },
        {
          "key": "cases_passed",
          "type": "int",
          "desc": "Number of assertion/invariant cases that pass"
        },
        {
          "key": "invariants_ok",
          "type": "bool",
          "desc": "True when all stage invariants hold across all cases"
        },
        {
          "key": "corrupt_caught",
          "type": "int",
          "desc": "Total corrupt or invalid records caught across test cases"
        },
        {
          "key": "boundary_metric",
          "type": "float",
          "desc": "Computed electrical power V * I (W) on the 'boundary_overload' case (4dp)"
        }
      ],
      "w10_modules": [
        {
          "key": "valid_count",
          "type": "int",
          "desc": "Valid cleaned records/runs on the scaled multi-batch log"
        },
        {
          "key": "rejected_count",
          "type": "int",
          "desc": "Rejected corrupt records/runs on the scaled log"
        },
        {
          "key": "module_count",
          "type": "int",
          "desc": "Number of src/ modules listed in dataset.modules"
        },
        {
          "key": "loop_numpy_match",
          "type": "bool",
          "desc": "True if loop and NumPy metrics match within 1e-6"
        },
        {
          "key": "primary_metric",
          "type": "float",
          "desc": "Peak electrical power peak_power_w (W) on the scaled log (4dp)"
        }
      ],
      "w12_extend": [
        {
          "key": "valid_count",
          "type": "int",
          "desc": "Clean motor telemetry rows"
        },
        {
          "key": "rejected_count",
          "type": "int",
          "desc": "Rejected corrupt rows"
        },
        {
          "key": "mean_current_a",
          "type": "float",
          "desc": "Mean current in amperes (4dp)"
        },
        {
          "key": "p95_current_a",
          "type": "float",
          "desc": "95th-percentile current in amperes (4dp)"
        },
        {
          "key": "peak_power_w",
          "type": "float",
          "desc": "Peak electrical power in watts (4dp)"
        },
        {
          "key": "overload_count",
          "type": "int",
          "desc": "Rows exceeding active overload_a threshold"
        },
        {
          "key": "stall_count",
          "type": "int",
          "desc": "Stall overload events during RUN mode"
        },
        {
          "key": "thermal_warn_count",
          "type": "int",
          "desc": "Rows at or above warn_temp_c"
        },
        {
          "key": "voltage_sag_count",
          "type": "int",
          "desc": "Clean rows with voltage_v < voltage_sag_v"
        }
      ]
    },
    "steps": [
      {
        "step_id": "w03_plan",
        "label": "Week 3: Decomposition plan",
        "week": 3,
        "due_week": 3,
        "order_idx": 1,
        "prompt": "Week 03 · Decomposition plan Decompose the reporter into 7 focused, testable pipeline stages (read_motor_csv, clean_motor_rows, normalize_current, compute_power_and_stats, detect_current_anomalies, plot_motor_diagnostics, format_anomaly_report). Write explicit input/output contracts and draw the dependency diagram wired by a thin run_pipeline(). (In PyQuest w03_plan, follow the 4-step iterative dependency-order recipe in the starter comments.)",
        "outputKeys": [
          {
            "key": "stage_count",
            "type": "int",
            "desc": "Total number of pure pipeline stage functions"
          },
          {
            "key": "leaf_stages",
            "type": "list[str]",
            "desc": "Sorted stage names with zero incoming dependencies"
          },
          {
            "key": "orchestrator",
            "type": "str",
            "desc": "Top-level orchestrator function name (run_pipeline)"
          },
          {
            "key": "has_cycle",
            "type": "bool",
            "desc": "True if a cyclic dependency edge exists in dataset.edges"
          },
          {
            "key": "topo_order",
            "type": "list[str]",
            "desc": "Lexicographic topological order of stages ([] if cyclic)"
          }
        ],
        "starterCode": "\"\"\"CP2 Project 01: Motor Current Anomaly Reporter\nMilestone: w03_plan — Week 3: Decomposition plan\nStarter skeleton only — implement your pipeline functions and return all required keys.\n\"\"\"\n\n# Target pipeline stages: read_motor_csv, clean_motor_rows, normalize_current, compute_power_and_stats, detect_current_anomalies, plot_motor_diagnostics, format_anomaly_report\n# Dataset keys: dataset[\"stages\"] (list of names), dataset[\"edges\"] (list of [src, dst] pairs), dataset[\"orchestrator\"]\n# 4-step dependency-order recipe (no graph library needed):\n#   1. Count incoming edges (in-degree) for every stage in dataset[\"stages\"].\n#   2. leaf_stages = sorted list of stages with in-degree == 0.\n#   3. Repeatedly pick the alphabetically first ready stage (in-degree == 0), append to topo_order,\n#      and subtract 1 from the in-degree of each stage it feeds.\n#   4. If len(topo_order) < len(stages): has_cycle = True and topo_order = []; else has_cycle = False.\n\ndef run_step(dataset):\n    \"\"\"Run w03_plan on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w03_plan): Replace None values with your computed results.\n    return {\n        \"stage_count\": None,  # int: Total number of pure pipeline stage functions\n        \"leaf_stages\": None,  # list[str]: Sorted stage names with zero incoming dependencies\n        \"orchestrator\": None,  # str: Top-level orchestrator function name (run_pipeline)\n        \"has_cycle\": None,  # bool: True if a cyclic dependency edge exists in dataset.edges\n        \"topo_order\": None,  # list[str]: Lexicographic topological order of stages ([] if cyclic)\n    }\n"
      },
      {
        "step_id": "w05_clean",
        "label": "Weeks 5–6: Read, validate, and clean",
        "week": 5,
        "due_week": 6,
        "order_idx": 2,
        "prompt": "Weeks 05–06 · Read, validate, and clean Implement CSV reading with strict required-header validation. Parse numeric fields safely without crashing, reject missing/corrupt/out-of-range rows, preserve raw input immutability, return both valid records and a rejection-reason dictionary, and add min-max current normalization with a zero-range guard.",
        "outputKeys": [
          {
            "key": "total_rows",
            "type": "int",
            "desc": "Raw CSV rows read"
          },
          {
            "key": "valid_count",
            "type": "int",
            "desc": "Rows surviving schema, range, mode, and monotonic time checks"
          },
          {
            "key": "rejected_count",
            "type": "int",
            "desc": "Total rejected rows"
          },
          {
            "key": "parse_error_count",
            "type": "int",
            "desc": "Rows rejected for non-numeric or missing numeric cells"
          },
          {
            "key": "range_error_count",
            "type": "int",
            "desc": "Rows rejected for out-of-range values, invalid mode, or timestamp order"
          },
          {
            "key": "mean_clean_current_a",
            "type": "float",
            "desc": "Mean current_a across clean rows (4dp)"
          }
        ],
        "starterCode": "\"\"\"CP2 Project 01: Motor Current Anomaly Reporter\nMilestone: w05_clean — Weeks 5–6: Read, validate, and clean\nStarter skeleton only — implement your pipeline functions and return all required keys.\n\"\"\"\n\nimport csv\nimport io\nimport numpy as np\n\n# Dataset keys: dataset[\"csv_text\"] (CSV string -> io.StringIO), dataset[\"config\"] (dict of limits)\n\ndef run_step(dataset):\n    \"\"\"Run w05_clean on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w05_clean): Replace None values with your computed results.\n    return {\n        \"total_rows\": None,  # int: Raw CSV rows read\n        \"valid_count\": None,  # int: Rows surviving schema, range, mode, and monotonic time checks\n        \"rejected_count\": None,  # int: Total rejected rows\n        \"parse_error_count\": None,  # int: Rows rejected for non-numeric or missing numeric cells\n        \"range_error_count\": None,  # int: Rows rejected for out-of-range values, invalid mode, or timestamp order\n        \"mean_clean_current_a\": None,  # float: Mean current_a across clean rows (4dp)\n    }\n"
      },
      {
        "step_id": "w07_numpy_plot",
        "label": "Weeks 7–8: Compute with NumPy & plot with Matplotlib",
        "week": 7,
        "due_week": 8,
        "order_idx": 3,
        "prompt": "Weeks 07–08 · Compute with NumPy & plot with Matplotlib Required core: Vectorize power (V * I), mean, 95th-percentile current, and overload/stall/thermal masks using NumPy arrays. Generate a labeled two-panel Matplotlib figure: (1) current I(t) with threshold line and anomaly markers, and (2) power vs RPM scatter grouped by mode. Save to PNG with axis units, grid, and legend. (Optional extension: statistical z-score flags.)",
        "outputKeys": [
          {
            "key": "valid_count",
            "type": "int",
            "desc": "Clean motor telemetry rows"
          },
          {
            "key": "rejected_count",
            "type": "int",
            "desc": "Rejected corrupt rows"
          },
          {
            "key": "mean_current_a",
            "type": "float",
            "desc": "Mean current in amperes (4dp)"
          },
          {
            "key": "p95_current_a",
            "type": "float",
            "desc": "95th-percentile current in amperes (4dp)"
          },
          {
            "key": "peak_power_w",
            "type": "float",
            "desc": "Maximum V * I electrical power in watts (4dp)"
          },
          {
            "key": "overload_count",
            "type": "int",
            "desc": "Clean rows with current_a > overload_a"
          },
          {
            "key": "stall_count",
            "type": "int",
            "desc": "RUN rows with current_a > overload_a and rpm <= stall_rpm_max"
          },
          {
            "key": "thermal_warn_count",
            "type": "int",
            "desc": "Clean rows with temp_c >= warn_temp_c"
          }
        ],
        "starterCode": "\"\"\"CP2 Project 01: Motor Current Anomaly Reporter\nMilestone: w07_numpy_plot — Weeks 7–8: Compute with NumPy & plot with Matplotlib\nStarter skeleton only — implement your pipeline functions and return all required keys.\n\"\"\"\n\nimport csv\nimport io\nimport numpy as np\n\n# Dataset keys: dataset[\"csv_text\"] (CSV string -> io.StringIO), dataset[\"config\"] (dict of limits)\n# Formulas: P_w = voltage_v * current_a; p95 = np.percentile(currents, 95)\n# Flags: overload = current_a > overload_a; stall = (mode==\"RUN\") & overload & (rpm <= stall_rpm_max); sag = voltage_v < voltage_sag_v\n\ndef run_step(dataset):\n    \"\"\"Run w07_numpy_plot on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w07_numpy_plot): Replace None values with your computed results.\n    return {\n        \"valid_count\": None,  # int: Clean motor telemetry rows\n        \"rejected_count\": None,  # int: Rejected corrupt rows\n        \"mean_current_a\": None,  # float: Mean current in amperes (4dp)\n        \"p95_current_a\": None,  # float: 95th-percentile current in amperes (4dp)\n        \"peak_power_w\": None,  # float: Maximum V * I electrical power in watts (4dp)\n        \"overload_count\": None,  # int: Clean rows with current_a > overload_a\n        \"stall_count\": None,  # int: RUN rows with current_a > overload_a and rpm <= stall_rpm_max\n        \"thermal_warn_count\": None,  # int: Clean rows with temp_c >= warn_temp_c\n    }\n"
      },
      {
        "step_id": "w09_tests",
        "label": "Week 9: assert unit & invariant tests",
        "week": 9,
        "due_week": 9,
        "order_idx": 4,
        "prompt": "Week 09 · assert unit & invariant tests Write a standalone test suite using assert covering every pipeline stage: missing CSV column raises ValueError, corrupt rows are counted accurately, constant current normalizes safely to 0.0, NumPy power matches loop calculation within 1e-6, and zero-anomaly logs report empty event lists cleanly.",
        "outputKeys": [
          {
            "key": "cases_total",
            "type": "int",
            "desc": "Total edge-case tests evaluated from dataset.cases"
          },
          {
            "key": "cases_passed",
            "type": "int",
            "desc": "Number of assertion/invariant cases that pass"
          },
          {
            "key": "invariants_ok",
            "type": "bool",
            "desc": "True when all stage invariants hold across all cases"
          },
          {
            "key": "corrupt_caught",
            "type": "int",
            "desc": "Total corrupt or invalid records caught across test cases"
          },
          {
            "key": "boundary_metric",
            "type": "float",
            "desc": "Computed electrical power V * I (W) on the 'boundary_overload' case (4dp)"
          }
        ],
        "starterCode": "\"\"\"CP2 Project 01: Motor Current Anomaly Reporter\nMilestone: w09_tests — Week 9: assert unit & invariant tests\nStarter skeleton only — implement your pipeline functions and return all required keys.\n\"\"\"\n\nimport csv\nimport io\nimport numpy as np\n\n# Dataset keys: dataset[\"cases\"] (list of test case dicts), dataset[\"config\"]\n\ndef run_step(dataset):\n    \"\"\"Run w09_tests on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w09_tests): Replace None values with your computed results.\n    return {\n        \"cases_total\": None,  # int: Total edge-case tests evaluated from dataset.cases\n        \"cases_passed\": None,  # int: Number of assertion/invariant cases that pass\n        \"invariants_ok\": None,  # bool: True when all stage invariants hold across all cases\n        \"corrupt_caught\": None,  # int: Total corrupt or invalid records caught across test cases\n        \"boundary_metric\": None,  # float: Computed electrical power V * I (W) on the 'boundary_overload' case (4dp)\n    }\n"
      },
      {
        "step_id": "w10_modules",
        "label": "Weeks 10–11: Measure speed & split into modules",
        "week": 10,
        "due_week": 11,
        "order_idx": 5,
        "prompt": "Weeks 10–11 · Measure speed & split into modules Profile each stage with time.perf_counter() on a larger log (compare a Python loop vs NumPy power calculation). Split your notebook code into clean modules under src/ (io_utils.py, clean.py, metrics.py, plots.py, main.py) with an if __name__ == \"__main__\": guard.",
        "outputKeys": [
          {
            "key": "valid_count",
            "type": "int",
            "desc": "Valid cleaned records/runs on the scaled multi-batch log"
          },
          {
            "key": "rejected_count",
            "type": "int",
            "desc": "Rejected corrupt records/runs on the scaled log"
          },
          {
            "key": "module_count",
            "type": "int",
            "desc": "Number of src/ modules listed in dataset.modules"
          },
          {
            "key": "loop_numpy_match",
            "type": "bool",
            "desc": "True if loop and NumPy metrics match within 1e-6"
          },
          {
            "key": "primary_metric",
            "type": "float",
            "desc": "Peak electrical power peak_power_w (W) on the scaled log (4dp)"
          }
        ],
        "starterCode": "\"\"\"CP2 Project 01: Motor Current Anomaly Reporter\nMilestone: w10_modules — Weeks 10–11: Measure speed & split into modules\nStarter skeleton only — implement your pipeline functions and return all required keys.\n\"\"\"\n\nimport csv\nimport io\nimport numpy as np\n\n# Dataset keys: dataset[\"csv_text\"], dataset[\"config\"], dataset[\"modules\"] (list of src/ module names)\n\ndef run_step(dataset):\n    \"\"\"Run w10_modules on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w10_modules): Replace None values with your computed results.\n    return {\n        \"valid_count\": None,  # int: Valid cleaned records/runs on the scaled multi-batch log\n        \"rejected_count\": None,  # int: Rejected corrupt records/runs on the scaled log\n        \"module_count\": None,  # int: Number of src/ modules listed in dataset.modules\n        \"loop_numpy_match\": None,  # bool: True if loop and NumPy metrics match within 1e-6\n        \"primary_metric\": None,  # float: Peak electrical power peak_power_w (W) on the scaled log (4dp)\n    }\n"
      },
      {
        "step_id": "w12_extend",
        "label": "Weeks 12–14: Extend & final live presentation",
        "week": 12,
        "due_week": 14,
        "order_idx": 6,
        "prompt": "Weeks 12–14 · Extend & final live presentation Required core: Extend the pipeline without breaking Week 09 tests by adding voltage-sag detection (voltage_v < CONFIG[\"voltage_sag_v\"]) and configurable thresholds in CONFIG. (Optional extension: JSON report export or CLI flags --overload-a, --motor.) Prepare to run your modular code live on an unseen dataset and apply one live code change in Week 14.",
        "outputKeys": [
          {
            "key": "valid_count",
            "type": "int",
            "desc": "Clean motor telemetry rows"
          },
          {
            "key": "rejected_count",
            "type": "int",
            "desc": "Rejected corrupt rows"
          },
          {
            "key": "mean_current_a",
            "type": "float",
            "desc": "Mean current in amperes (4dp)"
          },
          {
            "key": "p95_current_a",
            "type": "float",
            "desc": "95th-percentile current in amperes (4dp)"
          },
          {
            "key": "peak_power_w",
            "type": "float",
            "desc": "Peak electrical power in watts (4dp)"
          },
          {
            "key": "overload_count",
            "type": "int",
            "desc": "Rows exceeding active overload_a threshold"
          },
          {
            "key": "stall_count",
            "type": "int",
            "desc": "Stall overload events during RUN mode"
          },
          {
            "key": "thermal_warn_count",
            "type": "int",
            "desc": "Rows at or above warn_temp_c"
          },
          {
            "key": "voltage_sag_count",
            "type": "int",
            "desc": "Clean rows with voltage_v < voltage_sag_v"
          }
        ],
        "starterCode": "\"\"\"CP2 Project 01: Motor Current Anomaly Reporter\nMilestone: w12_extend — Weeks 12–14: Extend & final live presentation\nStarter skeleton only — implement your pipeline functions and return all required keys.\n\"\"\"\n\nimport csv\nimport io\nimport numpy as np\n\n# Dataset keys: dataset[\"csv_text\"] (CSV string -> io.StringIO), dataset[\"config\"] (dict of limits)\n# Formulas: P_w = voltage_v * current_a; p95 = np.percentile(currents, 95)\n# Flags: overload = current_a > overload_a; stall = (mode==\"RUN\") & overload & (rpm <= stall_rpm_max); sag = voltage_v < voltage_sag_v\n\ndef run_step(dataset):\n    \"\"\"Run w12_extend on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w12_extend): Replace None values with your computed results.\n    return {\n        \"valid_count\": None,  # int: Clean motor telemetry rows\n        \"rejected_count\": None,  # int: Rejected corrupt rows\n        \"mean_current_a\": None,  # float: Mean current in amperes (4dp)\n        \"p95_current_a\": None,  # float: 95th-percentile current in amperes (4dp)\n        \"peak_power_w\": None,  # float: Peak electrical power in watts (4dp)\n        \"overload_count\": None,  # int: Rows exceeding active overload_a threshold\n        \"stall_count\": None,  # int: Stall overload events during RUN mode\n        \"thermal_warn_count\": None,  # int: Rows at or above warn_temp_c\n        \"voltage_sag_count\": None,  # int: Clean rows with voltage_v < voltage_sag_v\n    }\n"
      }
    ],
    "stages": [
      "read_motor_csv",
      "clean_motor_rows",
      "normalize_current",
      "compute_power_and_stats",
      "detect_current_anomalies",
      "plot_motor_diagnostics",
      "format_anomaly_report"
    ]
  },
  {
    "slug": "printer-3d",
    "practiceConfig": {"min_nozzle_c": 10.0, "max_nozzle_c": 320.0, "min_bed_c": 10.0, "max_bed_c": 130.0, "max_nozzle_err_c": 6.0, "max_bed_err_c": 4.0, "slow_layer_iqr_mult": 1.5},
    "practiceBoundary": {"name": "boundary_error", "csv_text": "elapsed_s,layer,nozzle_c,nozzle_target_c,bed_c,bed_target_c,fan_pct,state\n0,1,216,210,60,60,40,PRINT"},
    "number": 2,
    "title": "3D Printer Temperature and Layer-Time Analyzer",
    "course_id": "cp2",
    "summary": "Build a data pipeline that cleans FDM 3D printer thermistor telemetry, measures PRINT-only nozzle and bed RMSE using the provided Formula Card, computes per-layer durations, and flags thermal faults.",
    "websiteUrl": "../../spring/cp2/projects/printer-3d.html",
    "inputFormat": "CSV",
    "chips": [
      "Input: CSV",
      "7 pipeline functions",
      "NumPy + Matplotlib",
      "Graded in PyQuest"
    ],
    "publicSample": "elapsed_s,layer,nozzle_c,nozzle_target_c,bed_c,bed_target_c,fan_pct,state\n0,0,24.5,210.0,23.8,60.0,0,HEATUP\n60,0,185.2,210.0,58.4,60.0,0,HEATUP\n90,1,209.6,210.0,60.1,60.0,0,PRINT\n120,1,210.4,210.0,59.9,60.0,0,PRINT\n150,1,999.0,210.0,60.0,60.0,0,PRINT\n165,2,208.9,210.0,60.2,60.0,50,PRINT\n195,2,201.1,210.0,59.7,60.0,100,PRINT\n225,2,207.8,210.0,59.8,60.0,100,PRINT\n240,3,210.2,210.0,60.0,60.0,100,PRINT\n270,3,209.8,210.0,60.1,60.0,130,PRINT\n300,3,210.1,210.0,60.0,60.0,100,PRINT\n360,3,209.7,210.0,59.9,60.0,100,PAUSE\n420,4,210.5,210.0,60.0,60.0,100,PRINT\n450,4,209.9,210.0,60.1,60.0,100,PRINT\n480,0,140.2,0.0,45.0,0.0,0,COOLDOWN",
    "starterCode": "\"\"\"CP2 Project 02: 3D Printer Temperature & Layer-Time Analyzer (starter).\"\"\"\n\nimport csv\nimport numpy as np\nimport matplotlib.pyplot as plt\n\nREQUIRED_COLUMNS = (\n    \"elapsed_s\", \"layer\", \"nozzle_c\", \"nozzle_target_c\",\n    \"bed_c\", \"bed_target_c\", \"fan_pct\", \"state\",\n)\nVALID_STATES = {\"HEATUP\", \"PRINT\", \"PAUSE\", \"COOLDOWN\"}\n\nCONFIG = {\n    \"min_nozzle_c\": 10.0,\n    \"max_nozzle_c\": 320.0,\n    \"min_bed_c\": 10.0,\n    \"max_bed_c\": 130.0,\n    \"max_nozzle_err_c\": 6.0,\n    \"max_bed_err_c\": 4.0,\n    \"slow_layer_iqr_mult\": 1.5,\n}\n\n\ndef read_printer_csv(csv_path):\n    \"\"\"Read raw printer CSV rows and verify all REQUIRED_COLUMNS exist.\"\"\"\n    # TODO (Week 05): Read rows with csv.DictReader and validate header.\n    raise NotImplementedError(\"Implement read_printer_csv in Week 05\")\n\n\ndef clean_telemetry_rows(raw_rows, config):\n    \"\"\"Parse, range-check, and clean rows without mutating raw_rows.\n\n    Returns:\n        Tuple (clean_rows, rejected_counts_by_reason).\n    \"\"\"\n    # TODO (Weeks 05-06): Reject thermistor spikes, bad fan_pct, bad states,\n    # non-integer layers, and non-monotonic elapsed_s values.\n    raise NotImplementedError(\"Implement clean_telemetry_rows in Weeks 05-06\")\n\n\ndef compute_layer_durations(clean_rows):\n    \"\"\"Return dict mapping each active layer (>= 1) to elapsed duration (s).\"\"\"\n    # TODO (Week 07): Group PRINT rows by layer and compute max - min elapsed_s.\n    raise NotImplementedError(\"Implement compute_layer_durations in Week 07\")\n\n\ndef compute_thermal_errors(clean_rows):\n    \"\"\"Compute nozzle and bed RMSE, bias, and max abs error during PRINT.\"\"\"\n    # TODO (Week 07): Vectorize error arrays in NumPy; handle empty PRINT rows.\n    raise NotImplementedError(\"Implement compute_thermal_errors in Week 07\")\n\n\ndef detect_thermal_faults(clean_rows, config):\n    \"\"\"Identify PRINT rows where nozzle or bed error exceeds configured limits.\"\"\"\n    # TODO (Week 07): Flag nozzle/bed deviations above config thresholds.\n    raise NotImplementedError(\"Implement detect_thermal_faults in Week 07\")\n\n\ndef plot_printer_report(clean_rows, layer_durations, config, output_png):\n    \"\"\"Save 2-panel chart: thermal tracking over time and layer duration bars.\"\"\"\n    # TODO (Week 08): Plot nozzle/bed vs targets and per-layer durations.\n    raise NotImplementedError(\"Implement plot_printer_report in Week 08\")\n\n\ndef export_print_summary(thermal_stats, layer_durations, faults, rejected):\n    \"\"\"Format a plain-text print quality report for the operator.\"\"\"\n    # TODO (Week 08): Summarize print stability, slowest layer, and rejected rows.\n    raise NotImplementedError(\"Implement export_print_summary in Week 08\")\n\n\ndef run_pipeline(csv_path, output_png, config):\n    \"\"\"Coordinate all stages cleanly from CSV path to PNG chart and summary.\"\"\"\n    # TODO (Weeks 03-11): Connect stages without duplicating stage math here.\n    raise NotImplementedError(\"Wire pipeline stages in run_pipeline\")\n\n\nif __name__ == \"__main__\":\n    # TODO (Week 11): Set input/output file paths from CONFIG and call run_pipeline().\n    # Optional extension: add CLI flags with argparse.\n    print(\"Starter skeleton loaded. Implement stages week by week.\")\n\n# --- PyQuest Entry Point ---\ndef run_step(dataset):\n    \"\"\"Entry point invoked by PyQuest Project Lab on your variant dataset.\"\"\"\n    # TODO: Implement and return the output dict for your active weekly milestone step.\n    raise NotImplementedError(\"Implement run_step(dataset) for your current project step\")\n",
    "outputSchema": {
      "w03_plan": [
        {
          "key": "stage_count",
          "type": "int",
          "desc": "Total number of pure pipeline stage functions"
        },
        {
          "key": "leaf_stages",
          "type": "list[str]",
          "desc": "Sorted stage names with zero incoming dependencies"
        },
        {
          "key": "orchestrator",
          "type": "str",
          "desc": "Top-level orchestrator function name (run_pipeline)"
        },
        {
          "key": "has_cycle",
          "type": "bool",
          "desc": "True if a cyclic dependency edge exists in dataset.edges"
        },
        {
          "key": "topo_order",
          "type": "list[str]",
          "desc": "Lexicographic topological order of stages ([] if cyclic)"
        }
      ],
      "w05_clean": [
        {
          "key": "total_rows",
          "type": "int",
          "desc": "Raw CSV telemetry rows read"
        },
        {
          "key": "valid_count",
          "type": "int",
          "desc": "Clean rows passing thermistor, fan, state, and time checks"
        },
        {
          "key": "rejected_count",
          "type": "int",
          "desc": "Total rejected rows"
        },
        {
          "key": "parse_error_count",
          "type": "int",
          "desc": "Rows rejected for non-numeric fields"
        },
        {
          "key": "range_error_count",
          "type": "int",
          "desc": "Rows rejected for out-of-range thermistor/fan/state/time values"
        },
        {
          "key": "mean_clean_nozzle_c",
          "type": "float",
          "desc": "Mean nozzle_c across clean rows (4dp)"
        }
      ],
      "w07_numpy_plot": [
        {
          "key": "valid_count",
          "type": "int",
          "desc": "Clean telemetry rows"
        },
        {
          "key": "rejected_count",
          "type": "int",
          "desc": "Rejected rows"
        },
        {
          "key": "nozzle_rmse_c",
          "type": "float",
          "desc": "Nozzle tracking RMSE during PRINT rows (4dp)"
        },
        {
          "key": "bed_rmse_c",
          "type": "float",
          "desc": "Bed tracking RMSE during PRINT rows (4dp)"
        },
        {
          "key": "layer_count",
          "type": "int",
          "desc": "Distinct positive layers observed in PRINT state"
        },
        {
          "key": "slowest_layer",
          "type": "int",
          "desc": "Layer ID with longest duration (tie-break smallest)"
        },
        {
          "key": "thermal_fault_count",
          "type": "int",
          "desc": "PRINT rows exceeding nozzle or bed error tolerance"
        }
      ],
      "w09_tests": [
        {
          "key": "cases_total",
          "type": "int",
          "desc": "Total edge-case tests evaluated from dataset.cases"
        },
        {
          "key": "cases_passed",
          "type": "int",
          "desc": "Number of assertion/invariant cases that pass"
        },
        {
          "key": "invariants_ok",
          "type": "bool",
          "desc": "True when all stage invariants hold across all cases"
        },
        {
          "key": "corrupt_caught",
          "type": "int",
          "desc": "Total corrupt or invalid records caught across test cases"
        },
        {
          "key": "boundary_metric",
          "type": "float",
          "desc": "Nozzle tracking error magnitude (°C) on the 'boundary_error' case (4dp)"
        }
      ],
      "w10_modules": [
        {
          "key": "valid_count",
          "type": "int",
          "desc": "Valid cleaned records/runs on the scaled multi-batch log"
        },
        {
          "key": "rejected_count",
          "type": "int",
          "desc": "Rejected corrupt records/runs on the scaled log"
        },
        {
          "key": "module_count",
          "type": "int",
          "desc": "Number of src/ modules listed in dataset.modules"
        },
        {
          "key": "loop_numpy_match",
          "type": "bool",
          "desc": "True if loop and NumPy metrics match within 1e-6"
        },
        {
          "key": "primary_metric",
          "type": "float",
          "desc": "Nozzle tracking RMSE nozzle_rmse_c (°C) on the scaled log (4dp)"
        }
      ],
      "w12_extend": [
        {
          "key": "valid_count",
          "type": "int",
          "desc": "Clean telemetry rows"
        },
        {
          "key": "rejected_count",
          "type": "int",
          "desc": "Rejected rows"
        },
        {
          "key": "nozzle_rmse_c",
          "type": "float",
          "desc": "Nozzle tracking RMSE during PRINT rows (4dp)"
        },
        {
          "key": "bed_rmse_c",
          "type": "float",
          "desc": "Bed tracking RMSE during PRINT rows (4dp)"
        },
        {
          "key": "layer_count",
          "type": "int",
          "desc": "Distinct positive layers observed in PRINT state"
        },
        {
          "key": "slowest_layer",
          "type": "int",
          "desc": "Slowest printed layer ID"
        },
        {
          "key": "thermal_fault_count",
          "type": "int",
          "desc": "PRINT thermal faults under active config tolerances"
        },
        {
          "key": "pause_duration_s",
          "type": "float",
          "desc": "Total seconds spent in PAUSE intervals (4dp)"
        }
      ]
    },
    "steps": [
      {
        "step_id": "w03_plan",
        "label": "Week 3: Decomposition plan",
        "week": 3,
        "due_week": 3,
        "order_idx": 1,
        "prompt": "Week 03 · Decomposition plan Plan 7 focused, testable pipeline stages (read_printer_csv, clean_telemetry_rows, compute_layer_durations, compute_thermal_errors, detect_thermal_faults, plot_printer_report, export_print_summary), document their input/output contracts, and draw the dependency diagram wired by a thin run_pipeline(). (In PyQuest w03_plan, follow the 4-step iterative dependency-order recipe in the starter comments.)",
        "outputKeys": [
          {
            "key": "stage_count",
            "type": "int",
            "desc": "Total number of pure pipeline stage functions"
          },
          {
            "key": "leaf_stages",
            "type": "list[str]",
            "desc": "Sorted stage names with zero incoming dependencies"
          },
          {
            "key": "orchestrator",
            "type": "str",
            "desc": "Top-level orchestrator function name (run_pipeline)"
          },
          {
            "key": "has_cycle",
            "type": "bool",
            "desc": "True if a cyclic dependency edge exists in dataset.edges"
          },
          {
            "key": "topo_order",
            "type": "list[str]",
            "desc": "Lexicographic topological order of stages ([] if cyclic)"
          }
        ],
        "starterCode": "\"\"\"CP2 Project 02: 3D Printer Temperature and Layer-Time Analyzer\nMilestone: w03_plan — Week 3: Decomposition plan\nStarter skeleton only — implement your pipeline functions and return all required keys.\n\"\"\"\n\n# Target pipeline stages: read_printer_csv, clean_telemetry_rows, compute_layer_durations, compute_thermal_errors, detect_thermal_faults, plot_printer_report, export_print_summary\n# Dataset keys: dataset[\"stages\"] (list of names), dataset[\"edges\"] (list of [src, dst] pairs), dataset[\"orchestrator\"]\n# 4-step dependency-order recipe (no graph library needed):\n#   1. Count incoming edges (in-degree) for every stage in dataset[\"stages\"].\n#   2. leaf_stages = sorted list of stages with in-degree == 0.\n#   3. Repeatedly pick the alphabetically first ready stage (in-degree == 0), append to topo_order,\n#      and subtract 1 from the in-degree of each stage it feeds.\n#   4. If len(topo_order) < len(stages): has_cycle = True and topo_order = []; else has_cycle = False.\n\ndef run_step(dataset):\n    \"\"\"Run w03_plan on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w03_plan): Replace None values with your computed results.\n    return {\n        \"stage_count\": None,  # int: Total number of pure pipeline stage functions\n        \"leaf_stages\": None,  # list[str]: Sorted stage names with zero incoming dependencies\n        \"orchestrator\": None,  # str: Top-level orchestrator function name (run_pipeline)\n        \"has_cycle\": None,  # bool: True if a cyclic dependency edge exists in dataset.edges\n        \"topo_order\": None,  # list[str]: Lexicographic topological order of stages ([] if cyclic)\n    }\n"
      },
      {
        "step_id": "w05_clean",
        "label": "Weeks 5–6: Read, validate, and clean",
        "week": 5,
        "due_week": 6,
        "order_idx": 2,
        "prompt": "Weeks 05–06 · Read, validate, and clean Validate all 8 required CSV columns. Filter out thermistor disconnect values (e.g. -15.0 °C or 999.0 °C), out-of-range fan percentages, negative layer numbers, unknown printer states, and non-monotonic timestamps. Normalize cooling fan duty to [0.0, 1.0] cleanly.",
        "outputKeys": [
          {
            "key": "total_rows",
            "type": "int",
            "desc": "Raw CSV telemetry rows read"
          },
          {
            "key": "valid_count",
            "type": "int",
            "desc": "Clean rows passing thermistor, fan, state, and time checks"
          },
          {
            "key": "rejected_count",
            "type": "int",
            "desc": "Total rejected rows"
          },
          {
            "key": "parse_error_count",
            "type": "int",
            "desc": "Rows rejected for non-numeric fields"
          },
          {
            "key": "range_error_count",
            "type": "int",
            "desc": "Rows rejected for out-of-range thermistor/fan/state/time values"
          },
          {
            "key": "mean_clean_nozzle_c",
            "type": "float",
            "desc": "Mean nozzle_c across clean rows (4dp)"
          }
        ],
        "starterCode": "\"\"\"CP2 Project 02: 3D Printer Temperature and Layer-Time Analyzer\nMilestone: w05_clean — Weeks 5–6: Read, validate, and clean\nStarter skeleton only — implement your pipeline functions and return all required keys.\n\"\"\"\n\nimport csv\nimport io\nimport numpy as np\n\n# Dataset keys: dataset[\"csv_text\"] (CSV string -> io.StringIO), dataset[\"config\"] (dict of limits)\n\ndef run_step(dataset):\n    \"\"\"Run w05_clean on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w05_clean): Replace None values with your computed results.\n    return {\n        \"total_rows\": None,  # int: Raw CSV telemetry rows read\n        \"valid_count\": None,  # int: Clean rows passing thermistor, fan, state, and time checks\n        \"rejected_count\": None,  # int: Total rejected rows\n        \"parse_error_count\": None,  # int: Rows rejected for non-numeric fields\n        \"range_error_count\": None,  # int: Rows rejected for out-of-range thermistor/fan/state/time values\n        \"mean_clean_nozzle_c\": None,  # float: Mean nozzle_c across clean rows (4dp)\n    }\n"
      },
      {
        "step_id": "w07_numpy_plot",
        "label": "Weeks 7–8: Compute with NumPy & plot with Matplotlib",
        "week": 7,
        "due_week": 8,
        "order_idx": 3,
        "prompt": "Weeks 07–08 · Compute with NumPy & plot with Matplotlib Required core: Use NumPy boolean masks to isolate PRINT samples, calculate nozzle/bed RMSE and thermal alarm counts (|error| > CONFIG[\"max_nozzle_err_c\"] or bed limit), and compute per-layer durations and the slowest layer. Save a two-panel PNG showing temperature tracking and layer durations. (Optional extension: IQR slow-layer outlier rule and shaded tolerance band.)",
        "outputKeys": [
          {
            "key": "valid_count",
            "type": "int",
            "desc": "Clean telemetry rows"
          },
          {
            "key": "rejected_count",
            "type": "int",
            "desc": "Rejected rows"
          },
          {
            "key": "nozzle_rmse_c",
            "type": "float",
            "desc": "Nozzle tracking RMSE during PRINT rows (4dp)"
          },
          {
            "key": "bed_rmse_c",
            "type": "float",
            "desc": "Bed tracking RMSE during PRINT rows (4dp)"
          },
          {
            "key": "layer_count",
            "type": "int",
            "desc": "Distinct positive layers observed in PRINT state"
          },
          {
            "key": "slowest_layer",
            "type": "int",
            "desc": "Layer ID with longest duration (tie-break smallest)"
          },
          {
            "key": "thermal_fault_count",
            "type": "int",
            "desc": "PRINT rows exceeding nozzle or bed error tolerance"
          }
        ],
        "starterCode": "\"\"\"CP2 Project 02: 3D Printer Temperature and Layer-Time Analyzer\nMilestone: w07_numpy_plot — Weeks 7–8: Compute with NumPy & plot with Matplotlib\nStarter skeleton only — implement your pipeline functions and return all required keys.\n\"\"\"\n\nimport csv\nimport io\nimport numpy as np\n\n# Dataset keys: dataset[\"csv_text\"] (CSV string -> io.StringIO), dataset[\"config\"] (dict of limits)\n# Formulas (PRINT rows only): rmse = np.sqrt(np.mean((actual - target) ** 2))\n# Layer dur = max(elapsed_s) - min(elapsed_s) for layer >= 1; pause_duration_s = sum(clean[i+1][\"elapsed_s\"] - clean[i][\"elapsed_s\"] where state==\"PAUSE\")\n\ndef run_step(dataset):\n    \"\"\"Run w07_numpy_plot on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w07_numpy_plot): Replace None values with your computed results.\n    return {\n        \"valid_count\": None,  # int: Clean telemetry rows\n        \"rejected_count\": None,  # int: Rejected rows\n        \"nozzle_rmse_c\": None,  # float: Nozzle tracking RMSE during PRINT rows (4dp)\n        \"bed_rmse_c\": None,  # float: Bed tracking RMSE during PRINT rows (4dp)\n        \"layer_count\": None,  # int: Distinct positive layers observed in PRINT state\n        \"slowest_layer\": None,  # int: Layer ID with longest duration (tie-break smallest)\n        \"thermal_fault_count\": None,  # int: PRINT rows exceeding nozzle or bed error tolerance\n    }\n"
      },
      {
        "step_id": "w09_tests",
        "label": "Week 9: assert unit & invariant tests",
        "week": 9,
        "due_week": 9,
        "order_idx": 4,
        "prompt": "Week 09 · assert unit & invariant tests Write assert tests verifying every stage: heat-up rows do not trigger print thermal faults, missing header raises ValueError, single-sample layers are handled safely without negative durations, and logs with zero PRINT rows return safe empty metrics instead of crashing.",
        "outputKeys": [
          {
            "key": "cases_total",
            "type": "int",
            "desc": "Total edge-case tests evaluated from dataset.cases"
          },
          {
            "key": "cases_passed",
            "type": "int",
            "desc": "Number of assertion/invariant cases that pass"
          },
          {
            "key": "invariants_ok",
            "type": "bool",
            "desc": "True when all stage invariants hold across all cases"
          },
          {
            "key": "corrupt_caught",
            "type": "int",
            "desc": "Total corrupt or invalid records caught across test cases"
          },
          {
            "key": "boundary_metric",
            "type": "float",
            "desc": "Nozzle tracking error magnitude (°C) on the 'boundary_error' case (4dp)"
          }
        ],
        "starterCode": "\"\"\"CP2 Project 02: 3D Printer Temperature and Layer-Time Analyzer\nMilestone: w09_tests — Week 9: assert unit & invariant tests\nStarter skeleton only — implement your pipeline functions and return all required keys.\n\"\"\"\n\nimport csv\nimport io\nimport numpy as np\n\n# Dataset keys: dataset[\"cases\"] (list of test case dicts), dataset[\"config\"]\n\ndef run_step(dataset):\n    \"\"\"Run w09_tests on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w09_tests): Replace None values with your computed results.\n    return {\n        \"cases_total\": None,  # int: Total edge-case tests evaluated from dataset.cases\n        \"cases_passed\": None,  # int: Number of assertion/invariant cases that pass\n        \"invariants_ok\": None,  # bool: True when all stage invariants hold across all cases\n        \"corrupt_caught\": None,  # int: Total corrupt or invalid records caught across test cases\n        \"boundary_metric\": None,  # float: Nozzle tracking error magnitude (°C) on the 'boundary_error' case (4dp)\n    }\n"
      },
      {
        "step_id": "w10_modules",
        "label": "Weeks 10–11: Measure speed & split into modules",
        "week": 10,
        "due_week": 11,
        "order_idx": 5,
        "prompt": "Weeks 10–11 · Measure speed & split into modules Benchmark each stage with time.perf_counter() on a multi-hour print log (compare loop vs NumPy RMSE computation). Refactor stages into src/ modules (reader.py, cleaning.py, thermal.py, plotting.py, main.py) using clean imports.",
        "outputKeys": [
          {
            "key": "valid_count",
            "type": "int",
            "desc": "Valid cleaned records/runs on the scaled multi-batch log"
          },
          {
            "key": "rejected_count",
            "type": "int",
            "desc": "Rejected corrupt records/runs on the scaled log"
          },
          {
            "key": "module_count",
            "type": "int",
            "desc": "Number of src/ modules listed in dataset.modules"
          },
          {
            "key": "loop_numpy_match",
            "type": "bool",
            "desc": "True if loop and NumPy metrics match within 1e-6"
          },
          {
            "key": "primary_metric",
            "type": "float",
            "desc": "Nozzle tracking RMSE nozzle_rmse_c (°C) on the scaled log (4dp)"
          }
        ],
        "starterCode": "\"\"\"CP2 Project 02: 3D Printer Temperature and Layer-Time Analyzer\nMilestone: w10_modules — Weeks 10–11: Measure speed & split into modules\nStarter skeleton only — implement your pipeline functions and return all required keys.\n\"\"\"\n\nimport csv\nimport io\nimport numpy as np\n\n# Dataset keys: dataset[\"csv_text\"], dataset[\"config\"], dataset[\"modules\"] (list of src/ module names)\n\ndef run_step(dataset):\n    \"\"\"Run w10_modules on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w10_modules): Replace None values with your computed results.\n    return {\n        \"valid_count\": None,  # int: Valid cleaned records/runs on the scaled multi-batch log\n        \"rejected_count\": None,  # int: Rejected corrupt records/runs on the scaled log\n        \"module_count\": None,  # int: Number of src/ modules listed in dataset.modules\n        \"loop_numpy_match\": None,  # bool: True if loop and NumPy metrics match within 1e-6\n        \"primary_metric\": None,  # float: Nozzle tracking RMSE nozzle_rmse_c (°C) on the scaled log (4dp)\n    }\n"
      },
      {
        "step_id": "w12_extend",
        "label": "Weeks 12–14: Extend & final live presentation",
        "week": 12,
        "due_week": 14,
        "order_idx": 6,
        "prompt": "Weeks 12–14 · Extend & final live presentation Required core: Extend the analyzer with a total PAUSE duration summary and configurable tolerance overrides in CONFIG. (Optional extension: chamber-temperature column or CLI flags --tolerance-c, --out-dir.) Present and run live on a fresh print log in Week 14 with one live code change.",
        "outputKeys": [
          {
            "key": "valid_count",
            "type": "int",
            "desc": "Clean telemetry rows"
          },
          {
            "key": "rejected_count",
            "type": "int",
            "desc": "Rejected rows"
          },
          {
            "key": "nozzle_rmse_c",
            "type": "float",
            "desc": "Nozzle tracking RMSE during PRINT rows (4dp)"
          },
          {
            "key": "bed_rmse_c",
            "type": "float",
            "desc": "Bed tracking RMSE during PRINT rows (4dp)"
          },
          {
            "key": "layer_count",
            "type": "int",
            "desc": "Distinct positive layers observed in PRINT state"
          },
          {
            "key": "slowest_layer",
            "type": "int",
            "desc": "Slowest printed layer ID"
          },
          {
            "key": "thermal_fault_count",
            "type": "int",
            "desc": "PRINT thermal faults under active config tolerances"
          },
          {
            "key": "pause_duration_s",
            "type": "float",
            "desc": "Total seconds spent in PAUSE intervals (4dp)"
          }
        ],
        "starterCode": "\"\"\"CP2 Project 02: 3D Printer Temperature and Layer-Time Analyzer\nMilestone: w12_extend — Weeks 12–14: Extend & final live presentation\nStarter skeleton only — implement your pipeline functions and return all required keys.\n\"\"\"\n\nimport csv\nimport io\nimport numpy as np\n\n# Dataset keys: dataset[\"csv_text\"] (CSV string -> io.StringIO), dataset[\"config\"] (dict of limits)\n# Formulas (PRINT rows only): rmse = np.sqrt(np.mean((actual - target) ** 2))\n# Layer dur = max(elapsed_s) - min(elapsed_s) for layer >= 1; pause_duration_s = sum(clean[i+1][\"elapsed_s\"] - clean[i][\"elapsed_s\"] where state==\"PAUSE\")\n\ndef run_step(dataset):\n    \"\"\"Run w12_extend on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w12_extend): Replace None values with your computed results.\n    return {\n        \"valid_count\": None,  # int: Clean telemetry rows\n        \"rejected_count\": None,  # int: Rejected rows\n        \"nozzle_rmse_c\": None,  # float: Nozzle tracking RMSE during PRINT rows (4dp)\n        \"bed_rmse_c\": None,  # float: Bed tracking RMSE during PRINT rows (4dp)\n        \"layer_count\": None,  # int: Distinct positive layers observed in PRINT state\n        \"slowest_layer\": None,  # int: Slowest printed layer ID\n        \"thermal_fault_count\": None,  # int: PRINT thermal faults under active config tolerances\n        \"pause_duration_s\": None,  # float: Total seconds spent in PAUSE intervals (4dp)\n    }\n"
      }
    ],
    "stages": [
      "read_printer_csv",
      "clean_telemetry_rows",
      "compute_layer_durations",
      "compute_thermal_errors",
      "detect_thermal_faults",
      "plot_printer_report",
      "export_print_summary"
    ]
  },
  {
    "slug": "cnc-gcode",
    "practiceConfig": {"x_limits_mm": [0.0, 300.0], "y_limits_mm": [0.0, 200.0], "z_limits_mm": [-50.0, 80.0], "rapid_mm_per_min": 3000.0, "default_feed_mm_per_min": 300.0, "start_pos_mm": [0.0, 0.0, 0.0], "safe_z_mm": 2.0},
    "practiceBoundary": {"name": "triangle_345", "gcode_text": "G21\nG90\nG1 X3 Y4 Z0 F120"},
    "number": 3,
    "title": "CNC G-Code Statistics and Toolpath Plotter",
    "course_id": "cp2",
    "summary": "Build a Python pipeline that parses 3-axis CNC milling G-code using the provided 4-step parsing recipe, checks machine travel limits, computes rapid vs cutting distance and machining time with NumPy, and plots the 2D XY toolpath and Z-depth profile.",
    "websiteUrl": "../../spring/cp2/projects/cnc-gcode.html",
    "inputFormat": "G-Code text",
    "chips": [
      "Input: G-Code text",
      "7 pipeline functions",
      "NumPy + Matplotlib",
      "Graded in PyQuest"
    ],
    "publicSample": "; Practice square pocket program (mm, absolute)\nG21 G90\nM3 S12000\nG0 X0.0 Y0.0 Z15.0\nG0 X20.0 Y20.0\nG1 Z-2.0 F180\nG1 X80.0 Y20.0 F450\nG1 X80.0 Y60.0\nG1 X20.0 Y60.0\nG1 X20.0 Y20.0 (close pass 1)\nG1 Z-4.0 F150\nG1 X80.0 Y20.0 F420\nG1 X340.0 Y60.0 ; out-of-envelope X error\nG1 X20.0 Ybad  ; malformed Y token\nG0 Z15.0\nM5\nM30",
    "starterCode": "\"\"\"CP2 Project 03: CNC G-Code Statistics & Toolpath Plotter (starter).\"\"\"\n\nimport numpy as np\nimport matplotlib.pyplot as plt\n\nCONFIG = {\n    \"x_limits_mm\": (0.0, 300.0),\n    \"y_limits_mm\": (0.0, 200.0),\n    \"z_limits_mm\": (-50.0, 80.0),\n    \"rapid_mm_per_min\": 3000.0,\n    \"default_feed_mm_per_min\": 300.0,\n    \"start_pos_mm\": (0.0, 0.0, 0.0),\n    \"safe_z_mm\": 2.0,\n}\n\n\ndef read_gcode_lines(gcode_path):\n    \"\"\"Read raw text lines from a .gcode file.\n\n    Raises:\n        FileNotFoundError: If gcode_path does not exist.\n        ValueError: If the file contains no non-empty lines.\n    \"\"\"\n    # TODO (Week 05): Read UTF-8 lines and check non-empty content.\n    raise NotImplementedError(\"Implement read_gcode_lines in Week 05\")\n\n\ndef parse_gcode_line(line, line_num):\n    \"\"\"Strip comments and parse one G-code block into structured tokens.\n\n    Returns:\n        Dict with line_num, command (e.g. 'G0', 'G1', 'M3', or None),\n        numeric params dict (X, Y, Z, F, S), and list of parse errors.\n    \"\"\"\n    # TODO (Weeks 05-06): Strip '(...)' then ';...', parse letter+float pairs.\n    raise NotImplementedError(\"Implement parse_gcode_line in Weeks 05-06\")\n\n\ndef build_toolpath_segments(parsed_lines, config):\n    \"\"\"Track modal XYZ/F/G-mode state and build start->end motion segments.\n\n    Returns:\n        Tuple (segments_list, warnings_list).\n    \"\"\"\n    # TODO (Week 06): Carry modal state forward on valid lines only.\n    raise NotImplementedError(\"Implement build_toolpath_segments in Week 06\")\n\n\ndef check_envelope_limits(segments, config):\n    \"\"\"Return every segment whose target point violates XYZ work limits.\"\"\"\n    # TODO (Week 06): Check x, y, z against config limit tuples.\n    raise NotImplementedError(\"Implement check_envelope_limits in Week 06\")\n\n\ndef compute_toolpath_stats(segments, parsed_lines, config):\n    \"\"\"Compute rapid/cut distances (mm), times (s), bounding box, cmd counts.\"\"\"\n    # TODO (Week 07): Use NumPy arrays for 3D lengths, times, and min/max bounds.\n    raise NotImplementedError(\"Implement compute_toolpath_stats in Week 07\")\n\n\ndef plot_toolpath_2d(segments, output_png):\n    \"\"\"Save 2-panel plot: XY toolpath (equal aspect) and Z vs path distance.\"\"\"\n    # TODO (Week 08): Draw rapid moves dashed, cutting moves solid, label axes.\n    raise NotImplementedError(\"Implement plot_toolpath_2d in Week 08\")\n\n\ndef write_machining_report(stats, envelope_violations, warnings):\n    \"\"\"Format a pre-flight CNC verification summary string.\"\"\"\n    # TODO (Week 08): Return readable summary of travel, time, and safety flags.\n    raise NotImplementedError(\"Implement write_machining_report in Week 08\")\n\n\ndef run_pipeline(gcode_path, output_png, config):\n    \"\"\"Coordinate all G-code analysis stages cleanly without duplicating math.\"\"\"\n    # TODO (Weeks 03-11): Connect leaf functions and return report text.\n    raise NotImplementedError(\"Wire stages in run_pipeline\")\n\n\nif __name__ == \"__main__\":\n    # TODO (Week 11): Set input/output file paths from CONFIG and call run_pipeline().\n    # Optional extension: add CLI flags with argparse.\n    print(\"Starter skeleton loaded. Implement stages week by week.\")\n\n# --- PyQuest Entry Point ---\ndef run_step(dataset):\n    \"\"\"Entry point invoked by PyQuest Project Lab on your variant dataset.\"\"\"\n    # TODO: Implement and return the output dict for your active weekly milestone step.\n    raise NotImplementedError(\"Implement run_step(dataset) for your current project step\")\n",
    "outputSchema": {
      "w03_plan": [
        {
          "key": "stage_count",
          "type": "int",
          "desc": "Total number of pure pipeline stage functions"
        },
        {
          "key": "leaf_stages",
          "type": "list[str]",
          "desc": "Sorted stage names with zero incoming dependencies"
        },
        {
          "key": "orchestrator",
          "type": "str",
          "desc": "Top-level orchestrator function name (run_pipeline)"
        },
        {
          "key": "has_cycle",
          "type": "bool",
          "desc": "True if a cyclic dependency edge exists in dataset.edges"
        },
        {
          "key": "topo_order",
          "type": "list[str]",
          "desc": "Lexicographic topological order of stages ([] if cyclic)"
        }
      ],
      "w05_clean": [
        {
          "key": "total_lines",
          "type": "int",
          "desc": "Non-empty raw G-code lines read"
        },
        {
          "key": "valid_motion_lines",
          "type": "int",
          "desc": "Valid G0/G1 motion lines parsed without token errors"
        },
        {
          "key": "parse_error_count",
          "type": "int",
          "desc": "Lines containing malformed numeric words"
        },
        {
          "key": "unsupported_count",
          "type": "int",
          "desc": "Lines with unsupported G/T commands"
        },
        {
          "key": "envelope_violation_count",
          "type": "int",
          "desc": "Motion segments violating machine XYZ limits"
        },
        {
          "key": "comment_line_count",
          "type": "int",
          "desc": "Lines containing ';' or '(...)' comments"
        }
      ],
      "w07_numpy_plot": [
        {
          "key": "segment_count",
          "type": "int",
          "desc": "Total valid G0/G1 toolpath motion segments"
        },
        {
          "key": "rapid_distance_mm",
          "type": "float",
          "desc": "Total G0 rapid travel distance in mm (4dp)"
        },
        {
          "key": "cut_distance_mm",
          "type": "float",
          "desc": "Total G1 cutting distance in mm (4dp)"
        },
        {
          "key": "total_time_s",
          "type": "float",
          "desc": "Estimated total rapid + cutting time in seconds (4dp)"
        },
        {
          "key": "envelope_violation_count",
          "type": "int",
          "desc": "Segments ending outside machine XYZ travel box"
        },
        {
          "key": "warning_count",
          "type": "int",
          "desc": "Total parse errors, missing-F warnings, and unsupported commands"
        }
      ],
      "w09_tests": [
        {
          "key": "cases_total",
          "type": "int",
          "desc": "Total edge-case tests evaluated from dataset.cases"
        },
        {
          "key": "cases_passed",
          "type": "int",
          "desc": "Number of assertion/invariant cases that pass"
        },
        {
          "key": "invariants_ok",
          "type": "bool",
          "desc": "True when all stage invariants hold across all cases"
        },
        {
          "key": "corrupt_caught",
          "type": "int",
          "desc": "Total corrupt or invalid records caught across test cases"
        },
        {
          "key": "boundary_metric",
          "type": "float",
          "desc": "3D segment length (mm) on the 'triangle_345' case (4dp)"
        }
      ],
      "w10_modules": [
        {
          "key": "valid_count",
          "type": "int",
          "desc": "Valid cleaned records/runs on the scaled multi-batch log"
        },
        {
          "key": "rejected_count",
          "type": "int",
          "desc": "Rejected corrupt records/runs on the scaled log"
        },
        {
          "key": "module_count",
          "type": "int",
          "desc": "Number of src/ modules listed in dataset.modules"
        },
        {
          "key": "loop_numpy_match",
          "type": "bool",
          "desc": "True if loop and NumPy metrics match within 1e-6"
        },
        {
          "key": "primary_metric",
          "type": "float",
          "desc": "Total cutting distance cut_distance_mm (mm) on the scaled log (4dp)"
        }
      ],
      "w12_extend": [
        {
          "key": "segment_count",
          "type": "int",
          "desc": "Total valid G0/G1 motion segments"
        },
        {
          "key": "rapid_distance_mm",
          "type": "float",
          "desc": "Total G0 rapid distance in mm (4dp)"
        },
        {
          "key": "cut_distance_mm",
          "type": "float",
          "desc": "Total G1 cutting distance in mm (4dp)"
        },
        {
          "key": "total_time_s",
          "type": "float",
          "desc": "Total machining time in seconds (4dp)"
        },
        {
          "key": "envelope_violation_count",
          "type": "int",
          "desc": "Out-of-envelope moves under active limits"
        },
        {
          "key": "warning_count",
          "type": "int",
          "desc": "Total parser/modal warnings"
        },
        {
          "key": "z_pass_count",
          "type": "int",
          "desc": "Count of distinct negative Z cutting depths"
        },
        {
          "key": "low_rapid_count",
          "type": "int",
          "desc": "G0 rapid moves occurring below safe_z_mm clearance"
        }
      ]
    },
    "steps": [
      {
        "step_id": "w03_plan",
        "label": "Week 3: Decomposition plan",
        "week": 3,
        "due_week": 3,
        "order_idx": 1,
        "prompt": "Week 03 · Decomposition plan Break the analyzer into 7 focused, testable pipeline stages (read_gcode_lines, parse_gcode_line, build_toolpath_segments, check_envelope_limits, compute_toolpath_stats, plot_toolpath_2d, write_machining_report), specify I/O contracts, and draw the dependency graph wired by a thin run_pipeline(). (In PyQuest w03_plan, follow the 4-step iterative dependency-order recipe in the starter comments.)",
        "outputKeys": [
          {
            "key": "stage_count",
            "type": "int",
            "desc": "Total number of pure pipeline stage functions"
          },
          {
            "key": "leaf_stages",
            "type": "list[str]",
            "desc": "Sorted stage names with zero incoming dependencies"
          },
          {
            "key": "orchestrator",
            "type": "str",
            "desc": "Top-level orchestrator function name (run_pipeline)"
          },
          {
            "key": "has_cycle",
            "type": "bool",
            "desc": "True if a cyclic dependency edge exists in dataset.edges"
          },
          {
            "key": "topo_order",
            "type": "list[str]",
            "desc": "Lexicographic topological order of stages ([] if cyclic)"
          }
        ],
        "starterCode": "\"\"\"CP2 Project 03: CNC G-Code Statistics and Toolpath Plotter\nMilestone: w03_plan — Week 3: Decomposition plan\nStarter skeleton only — implement your pipeline functions and return all required keys.\n\"\"\"\n\n# Target pipeline stages: read_gcode_lines, parse_gcode_line, build_toolpath_segments, check_envelope_limits, compute_toolpath_stats, plot_toolpath_2d, write_machining_report\n# Dataset keys: dataset[\"stages\"] (list of names), dataset[\"edges\"] (list of [src, dst] pairs), dataset[\"orchestrator\"]\n# 4-step dependency-order recipe (no graph library needed):\n#   1. Count incoming edges (in-degree) for every stage in dataset[\"stages\"].\n#   2. leaf_stages = sorted list of stages with in-degree == 0.\n#   3. Repeatedly pick the alphabetically first ready stage (in-degree == 0), append to topo_order,\n#      and subtract 1 from the in-degree of each stage it feeds.\n#   4. If len(topo_order) < len(stages): has_cycle = True and topo_order = []; else has_cycle = False.\n\ndef run_step(dataset):\n    \"\"\"Run w03_plan on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w03_plan): Replace None values with your computed results.\n    return {\n        \"stage_count\": None,  # int: Total number of pure pipeline stage functions\n        \"leaf_stages\": None,  # list[str]: Sorted stage names with zero incoming dependencies\n        \"orchestrator\": None,  # str: Top-level orchestrator function name (run_pipeline)\n        \"has_cycle\": None,  # bool: True if a cyclic dependency edge exists in dataset.edges\n        \"topo_order\": None,  # list[str]: Lexicographic topological order of stages ([] if cyclic)\n    }\n"
      },
      {
        "step_id": "w05_clean",
        "label": "Weeks 5–6: Read, validate, and clean",
        "week": 5,
        "due_week": 6,
        "order_idx": 2,
        "prompt": "Weeks 05–06 · Read, validate, and clean Strip inline comments (;... and (...)), skip blank lines, parse word-value pairs (G, M, X, Y, Z, F, S), handle malformed tokens gracefully, track modal coordinates, and verify envelope limits without crashing.",
        "outputKeys": [
          {
            "key": "total_lines",
            "type": "int",
            "desc": "Non-empty raw G-code lines read"
          },
          {
            "key": "valid_motion_lines",
            "type": "int",
            "desc": "Valid G0/G1 motion lines parsed without token errors"
          },
          {
            "key": "parse_error_count",
            "type": "int",
            "desc": "Lines containing malformed numeric words"
          },
          {
            "key": "unsupported_count",
            "type": "int",
            "desc": "Lines with unsupported G/T commands"
          },
          {
            "key": "envelope_violation_count",
            "type": "int",
            "desc": "Motion segments violating machine XYZ limits"
          },
          {
            "key": "comment_line_count",
            "type": "int",
            "desc": "Lines containing ';' or '(...)' comments"
          }
        ],
        "starterCode": "\"\"\"CP2 Project 03: CNC G-Code Statistics and Toolpath Plotter\nMilestone: w05_clean — Weeks 5–6: Read, validate, and clean\nStarter skeleton only — implement your pipeline functions and return all required keys.\n\"\"\"\n\nimport numpy as np\n\n# Dataset keys: dataset[\"gcode_text\"] (raw G-code string), dataset[\"config\"] (dict of limits)\n# Parsing: strip (...) then ;...; modal pos=(x,y,z), mode=G0/G1, feed=F (only update on valid lines; G1 without F uses default_feed_mm_per_min)\n# Formulas: dist = sqrt(dx^2 + dy^2 + dz^2); time_s = dist / (feed / 60.0); low_rapid = G0 with start_z < safe_z_mm or end_z < safe_z_mm\n\ndef run_step(dataset):\n    \"\"\"Run w05_clean on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w05_clean): Replace None values with your computed results.\n    return {\n        \"total_lines\": None,  # int: Non-empty raw G-code lines read\n        \"valid_motion_lines\": None,  # int: Valid G0/G1 motion lines parsed without token errors\n        \"parse_error_count\": None,  # int: Lines containing malformed numeric words\n        \"unsupported_count\": None,  # int: Lines with unsupported G/T commands\n        \"envelope_violation_count\": None,  # int: Motion segments violating machine XYZ limits\n        \"comment_line_count\": None,  # int: Lines containing ';' or '(...)' comments\n    }\n"
      },
      {
        "step_id": "w07_numpy_plot",
        "label": "Weeks 7–8: Compute with NumPy & plot with Matplotlib",
        "week": 7,
        "due_week": 8,
        "order_idx": 3,
        "prompt": "Weeks 07–08 · Compute with NumPy & plot with Matplotlib Store segment endpoints as NumPy arrays to compute 3D Euclidean distances, rapid vs cutting totals, cycle time estimates, and XYZ bounding boxes. Plot the XY toolpath with ax.set_aspect(\"equal\") and the Z-depth profile vs cumulative distance.",
        "outputKeys": [
          {
            "key": "segment_count",
            "type": "int",
            "desc": "Total valid G0/G1 toolpath motion segments"
          },
          {
            "key": "rapid_distance_mm",
            "type": "float",
            "desc": "Total G0 rapid travel distance in mm (4dp)"
          },
          {
            "key": "cut_distance_mm",
            "type": "float",
            "desc": "Total G1 cutting distance in mm (4dp)"
          },
          {
            "key": "total_time_s",
            "type": "float",
            "desc": "Estimated total rapid + cutting time in seconds (4dp)"
          },
          {
            "key": "envelope_violation_count",
            "type": "int",
            "desc": "Segments ending outside machine XYZ travel box"
          },
          {
            "key": "warning_count",
            "type": "int",
            "desc": "Total parse errors, missing-F warnings, and unsupported commands"
          }
        ],
        "starterCode": "\"\"\"CP2 Project 03: CNC G-Code Statistics and Toolpath Plotter\nMilestone: w07_numpy_plot — Weeks 7–8: Compute with NumPy & plot with Matplotlib\nStarter skeleton only — implement your pipeline functions and return all required keys.\n\"\"\"\n\nimport numpy as np\n\n# Dataset keys: dataset[\"gcode_text\"] (raw G-code string), dataset[\"config\"] (dict of limits)\n# Parsing: strip (...) then ;...; modal pos=(x,y,z), mode=G0/G1, feed=F (only update on valid lines; G1 without F uses default_feed_mm_per_min)\n# Formulas: dist = sqrt(dx^2 + dy^2 + dz^2); time_s = dist / (feed / 60.0); low_rapid = G0 with start_z < safe_z_mm or end_z < safe_z_mm\n\ndef run_step(dataset):\n    \"\"\"Run w07_numpy_plot on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w07_numpy_plot): Replace None values with your computed results.\n    return {\n        \"segment_count\": None,  # int: Total valid G0/G1 toolpath motion segments\n        \"rapid_distance_mm\": None,  # float: Total G0 rapid travel distance in mm (4dp)\n        \"cut_distance_mm\": None,  # float: Total G1 cutting distance in mm (4dp)\n        \"total_time_s\": None,  # float: Estimated total rapid + cutting time in seconds (4dp)\n        \"envelope_violation_count\": None,  # int: Segments ending outside machine XYZ travel box\n        \"warning_count\": None,  # int: Total parse errors, missing-F warnings, and unsupported commands\n    }\n"
      },
      {
        "step_id": "w09_tests",
        "label": "Week 9: assert unit & invariant tests",
        "week": 9,
        "due_week": 9,
        "order_idx": 4,
        "prompt": "Week 09 · assert unit & invariant tests Test every stage with assert: comment stripping, modal coordinate carry-over when only X changes, exact 3-4-5 triangle segment length, out-of-envelope detection, missing-feed-rate handling on G1, and empty/comment-only file safety.",
        "outputKeys": [
          {
            "key": "cases_total",
            "type": "int",
            "desc": "Total edge-case tests evaluated from dataset.cases"
          },
          {
            "key": "cases_passed",
            "type": "int",
            "desc": "Number of assertion/invariant cases that pass"
          },
          {
            "key": "invariants_ok",
            "type": "bool",
            "desc": "True when all stage invariants hold across all cases"
          },
          {
            "key": "corrupt_caught",
            "type": "int",
            "desc": "Total corrupt or invalid records caught across test cases"
          },
          {
            "key": "boundary_metric",
            "type": "float",
            "desc": "3D segment length (mm) on the 'triangle_345' case (4dp)"
          }
        ],
        "starterCode": "\"\"\"CP2 Project 03: CNC G-Code Statistics and Toolpath Plotter\nMilestone: w09_tests — Week 9: assert unit & invariant tests\nStarter skeleton only — implement your pipeline functions and return all required keys.\n\"\"\"\n\nimport numpy as np\n\n# Dataset keys: dataset[\"cases\"] (list of test case dicts), dataset[\"config\"]\n\ndef run_step(dataset):\n    \"\"\"Run w09_tests on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w09_tests): Replace None values with your computed results.\n    return {\n        \"cases_total\": None,  # int: Total edge-case tests evaluated from dataset.cases\n        \"cases_passed\": None,  # int: Number of assertion/invariant cases that pass\n        \"invariants_ok\": None,  # bool: True when all stage invariants hold across all cases\n        \"corrupt_caught\": None,  # int: Total corrupt or invalid records caught across test cases\n        \"boundary_metric\": None,  # float: 3D segment length (mm) on the 'triangle_345' case (4dp)\n    }\n"
      },
      {
        "step_id": "w10_modules",
        "label": "Weeks 10–11: Measure speed & split into modules",
        "week": 10,
        "due_week": 11,
        "order_idx": 5,
        "prompt": "Weeks 10–11 · Measure speed & split into modules Time parsing and geometry stages with time.perf_counter() on a multi-thousand-line toolpath (compare Python loop distance vs NumPy vectorized np.sqrt(dx**2 + dy**2 + dz**2); optional: np.linalg.norm). Split into clean src/ modules with if __name__ == \"__main__\":.",
        "outputKeys": [
          {
            "key": "valid_count",
            "type": "int",
            "desc": "Valid cleaned records/runs on the scaled multi-batch log"
          },
          {
            "key": "rejected_count",
            "type": "int",
            "desc": "Rejected corrupt records/runs on the scaled log"
          },
          {
            "key": "module_count",
            "type": "int",
            "desc": "Number of src/ modules listed in dataset.modules"
          },
          {
            "key": "loop_numpy_match",
            "type": "bool",
            "desc": "True if loop and NumPy metrics match within 1e-6"
          },
          {
            "key": "primary_metric",
            "type": "float",
            "desc": "Total cutting distance cut_distance_mm (mm) on the scaled log (4dp)"
          }
        ],
        "starterCode": "\"\"\"CP2 Project 03: CNC G-Code Statistics and Toolpath Plotter\nMilestone: w10_modules — Weeks 10–11: Measure speed & split into modules\nStarter skeleton only — implement your pipeline functions and return all required keys.\n\"\"\"\n\nimport numpy as np\n\n# Dataset keys: dataset[\"gcode_text\"], dataset[\"config\"], dataset[\"modules\"] (list of src/ module names)\n\ndef run_step(dataset):\n    \"\"\"Run w10_modules on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w10_modules): Replace None values with your computed results.\n    return {\n        \"valid_count\": None,  # int: Valid cleaned records/runs on the scaled multi-batch log\n        \"rejected_count\": None,  # int: Rejected corrupt records/runs on the scaled log\n        \"module_count\": None,  # int: Number of src/ modules listed in dataset.modules\n        \"loop_numpy_match\": None,  # bool: True if loop and NumPy metrics match within 1e-6\n        \"primary_metric\": None,  # float: Total cutting distance cut_distance_mm (mm) on the scaled log (4dp)\n    }\n"
      },
      {
        "step_id": "w12_extend",
        "label": "Weeks 12–14: Extend & final live presentation",
        "week": 12,
        "due_week": 14,
        "order_idx": 6,
        "prompt": "Weeks 12–14 · Extend & final live presentation Required core: Extend the analyzer to count distinct negative Z cutting depths (z_pass_count) and flag rapid moves below CONFIG[\"safe_z_mm\"] (low_rapid_count). (Optional extension: per-Z breakdown table, JSON export, or CLI flags --rapid-rate, --x-max, --y-max.) Present and run live on a fresh G-code file in Week 14 with one live modification.",
        "outputKeys": [
          {
            "key": "segment_count",
            "type": "int",
            "desc": "Total valid G0/G1 motion segments"
          },
          {
            "key": "rapid_distance_mm",
            "type": "float",
            "desc": "Total G0 rapid distance in mm (4dp)"
          },
          {
            "key": "cut_distance_mm",
            "type": "float",
            "desc": "Total G1 cutting distance in mm (4dp)"
          },
          {
            "key": "total_time_s",
            "type": "float",
            "desc": "Total machining time in seconds (4dp)"
          },
          {
            "key": "envelope_violation_count",
            "type": "int",
            "desc": "Out-of-envelope moves under active limits"
          },
          {
            "key": "warning_count",
            "type": "int",
            "desc": "Total parser/modal warnings"
          },
          {
            "key": "z_pass_count",
            "type": "int",
            "desc": "Count of distinct negative Z cutting depths"
          },
          {
            "key": "low_rapid_count",
            "type": "int",
            "desc": "G0 rapid moves occurring below safe_z_mm clearance"
          }
        ],
        "starterCode": "\"\"\"CP2 Project 03: CNC G-Code Statistics and Toolpath Plotter\nMilestone: w12_extend — Weeks 12–14: Extend & final live presentation\nStarter skeleton only — implement your pipeline functions and return all required keys.\n\"\"\"\n\nimport numpy as np\n\n# Dataset keys: dataset[\"gcode_text\"] (raw G-code string), dataset[\"config\"] (dict of limits)\n# Parsing: strip (...) then ;...; modal pos=(x,y,z), mode=G0/G1, feed=F (only update on valid lines; G1 without F uses default_feed_mm_per_min)\n# Formulas: dist = sqrt(dx^2 + dy^2 + dz^2); time_s = dist / (feed / 60.0); low_rapid = G0 with start_z < safe_z_mm or end_z < safe_z_mm\n\ndef run_step(dataset):\n    \"\"\"Run w12_extend on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w12_extend): Replace None values with your computed results.\n    return {\n        \"segment_count\": None,  # int: Total valid G0/G1 motion segments\n        \"rapid_distance_mm\": None,  # float: Total G0 rapid distance in mm (4dp)\n        \"cut_distance_mm\": None,  # float: Total G1 cutting distance in mm (4dp)\n        \"total_time_s\": None,  # float: Total machining time in seconds (4dp)\n        \"envelope_violation_count\": None,  # int: Out-of-envelope moves under active limits\n        \"warning_count\": None,  # int: Total parser/modal warnings\n        \"z_pass_count\": None,  # int: Count of distinct negative Z cutting depths\n        \"low_rapid_count\": None,  # int: G0 rapid moves occurring below safe_z_mm clearance\n    }\n"
      }
    ],
    "stages": [
      "read_gcode_lines",
      "parse_gcode_line",
      "build_toolpath_segments",
      "check_envelope_limits",
      "compute_toolpath_stats",
      "plot_toolpath_2d",
      "write_machining_report"
    ]
  },
  {
    "slug": "line-follower",
    "practiceConfig": {"sensor_weights": [-2.0, -1.0, 0.0, 1.0, 2.0], "adc_max": 1023, "pwm_limit": 255, "min_line_sum": 200, "wheel_radius_m": 0.032, "ticks_per_rev": 360, "sharp_pos_limit": 1.0},
    "practiceBoundary": {"name": "right_edge", "csv_text": "time_ms,lap,s0,s1,s2,s3,s4,left_pwm,right_pwm,enc_left,enc_right\n0,1,0,0,0,0,900,120,120,0,0"},
    "number": 4,
    "title": "Line-Follower Robot Run Analyzer",
    "course_id": "cp2",
    "summary": "Build a Python pipeline that validates 5-channel IR array and wheel-encoder CSV logs, computes weighted line position and encoder wheel speeds using the provided Formula Card, summarizes laps, and plots tracking diagnostics.",
    "websiteUrl": "../../spring/cp2/projects/line-follower.html",
    "inputFormat": "CSV",
    "chips": [
      "Input: CSV",
      "7 pipeline functions",
      "NumPy + Matplotlib",
      "Graded in PyQuest"
    ],
    "publicSample": "time_ms,lap,s0,s1,s2,s3,s4,left_pwm,right_pwm,enc_left,enc_right\n0,1,40,120,820,130,35,160,160,0,0\n50,1,35,280,710,90,30,145,175,18,21\n100,1,190,690,260,55,25,120,195,33,44\n150,1,30,110,850,115,40,165,165,52,63\n200,1,20,18,25,15,22,150,150,70,82\n250,1,45,105,790,180,50,170,150,89,100\n300,1,1200,90,740,160,40,165,155,108,118\n350,1,35,95,810,140,40,165,160,127,137\n400,2,40,100,835,125,35,180,180,148,158\n450,2,30,85,680,410,90,195,145,171,175\n500,2,ERR,90,760,190,45,180,165,192,194\n550,2,35,115,840,120,40,185,180,214,216\n600,2,40,130,815,115,35,310,180,236,238\n650,2,35,110,830,125,40,180,180,258,260",
    "starterCode": "\"\"\"CP2 Project 04: Line-Follower Robot Run Analyzer (starter skeleton).\"\"\"\n\nimport csv\nimport math\nimport numpy as np\nimport matplotlib.pyplot as plt\n\nREQUIRED_COLUMNS = (\n    \"time_ms\", \"lap\", \"s0\", \"s1\", \"s2\", \"s3\", \"s4\",\n    \"left_pwm\", \"right_pwm\", \"enc_left\", \"enc_right\",\n)\n\nCONFIG = {\n    \"sensor_weights\": (-2.0, -1.0, 0.0, 1.0, 2.0),\n    \"adc_max\": 1023,\n    \"pwm_limit\": 255,\n    \"min_line_sum\": 200,\n    \"wheel_radius_m\": 0.032,\n    \"ticks_per_rev\": 360,\n    \"sharp_pos_limit\": 1.0,\n}\n\n\ndef read_run_csv(csv_path):\n    \"\"\"Read raw robot telemetry CSV and verify all REQUIRED_COLUMNS exist.\"\"\"\n    # TODO (Week 05): Open CSV with csv.DictReader and validate header.\n    raise NotImplementedError(\"Implement read_run_csv in Week 05\")\n\n\ndef clean_run_rows(raw_rows, config):\n    \"\"\"Validate and convert rows without mutating raw_rows.\n\n    Returns:\n        Tuple (clean_rows, rejected_counts_by_reason).\n    \"\"\"\n    # TODO (Weeks 05-06): Check ADC bounds, PWM bounds, strictly increasing\n    # time_ms, and non-decreasing encoder counts; count rejected rows.\n    raise NotImplementedError(\"Implement clean_run_rows in Weeks 05-06\")\n\n\ndef compute_line_position(clean_rows, config):\n    \"\"\"Compute weighted line error array and boolean line-loss mask.\n\n    Returns:\n        Tuple (line_errors with np.nan where lost, line_lost_mask bool array).\n    \"\"\"\n    # TODO (Week 07): Vectorize weighted centroid with safe zero-sum guard.\n    raise NotImplementedError(\"Implement compute_line_position in Week 07\")\n\n\ndef compute_wheel_speeds(clean_rows, config):\n    \"\"\"Derive left, right, and average wheel linear speeds (m/s) from encoders.\"\"\"\n    # TODO (Week 07): Convert tick deltas using 2 * pi * wheel_radius_m / ticks_per_rev.\n    raise NotImplementedError(\"Implement compute_wheel_speeds in Week 07\")\n\n\ndef summarize_laps(clean_rows, line_errors, line_lost, speeds):\n    \"\"\"Compute per-lap duration (s), mean abs error, line-loss count, mean speed.\"\"\"\n    # TODO (Week 07): Aggregate lap statistics cleanly ignoring NaN errors.\n    raise NotImplementedError(\"Implement summarize_laps in Week 07\")\n\n\ndef plot_run_diagnostics(clean_rows, line_errors, line_lost, speeds, output_png):\n    \"\"\"Save 2-panel chart: line error vs time and wheel speeds.\"\"\"\n    # TODO (Week 08): Plot error, mark line-loss events, draw lap boundaries.\n    raise NotImplementedError(\"Implement plot_run_diagnostics in Week 08\")\n\n\ndef format_run_report(lap_stats, rejected):\n    \"\"\"Format a plain-text per-lap tuning summary string.\"\"\"\n    # TODO (Week 08): Present lap times, tracking errors, and rejected row counts.\n    raise NotImplementedError(\"Implement format_run_report in Week 08\")\n\n\ndef run_pipeline(csv_path, output_png, config):\n    \"\"\"Coordinate all line-follower analysis stages cleanly without duplicating math.\"\"\"\n    # TODO (Weeks 03-11): Call leaf stages in order and return summary text.\n    raise NotImplementedError(\"Wire stages in run_pipeline\")\n\n\nif __name__ == \"__main__\":\n    # TODO (Week 11): Set input/output file paths from CONFIG and call run_pipeline().\n    # Optional extension: add CLI flags with argparse.\n    print(\"Starter skeleton loaded. Implement stages week by week.\")\n\n# --- PyQuest Entry Point ---\ndef run_step(dataset):\n    \"\"\"Entry point invoked by PyQuest Project Lab on your variant dataset.\"\"\"\n    # TODO: Implement and return the output dict for your active weekly milestone step.\n    raise NotImplementedError(\"Implement run_step(dataset) for your current project step\")\n",
    "outputSchema": {
      "w03_plan": [
        {
          "key": "stage_count",
          "type": "int",
          "desc": "Total number of pure pipeline stage functions"
        },
        {
          "key": "leaf_stages",
          "type": "list[str]",
          "desc": "Sorted stage names with zero incoming dependencies"
        },
        {
          "key": "orchestrator",
          "type": "str",
          "desc": "Top-level orchestrator function name (run_pipeline)"
        },
        {
          "key": "has_cycle",
          "type": "bool",
          "desc": "True if a cyclic dependency edge exists in dataset.edges"
        },
        {
          "key": "topo_order",
          "type": "list[str]",
          "desc": "Lexicographic topological order of stages ([] if cyclic)"
        }
      ],
      "w05_clean": [
        {
          "key": "total_rows",
          "type": "int",
          "desc": "Raw robot telemetry CSV rows"
        },
        {
          "key": "valid_count",
          "type": "int",
          "desc": "Clean rows passing ADC, PWM, encoder, and time checks"
        },
        {
          "key": "rejected_count",
          "type": "int",
          "desc": "Total rejected rows"
        },
        {
          "key": "parse_error_count",
          "type": "int",
          "desc": "Rows rejected for non-numeric cells"
        },
        {
          "key": "range_error_count",
          "type": "int",
          "desc": "Rows rejected for out-of-range ADC/PWM/encoder/time values"
        },
        {
          "key": "mean_clean_center_adc",
          "type": "float",
          "desc": "Mean center sensor s2 ADC value across clean rows (4dp)"
        }
      ],
      "w07_numpy_plot": [
        {
          "key": "valid_count",
          "type": "int",
          "desc": "Clean telemetry rows"
        },
        {
          "key": "rejected_count",
          "type": "int",
          "desc": "Rejected corrupt rows"
        },
        {
          "key": "line_loss_count",
          "type": "int",
          "desc": "Clean rows with total IR sum < min_line_sum"
        },
        {
          "key": "mean_abs_pos",
          "type": "float",
          "desc": "Mean |line_position| across valid on-line rows (4dp)"
        },
        {
          "key": "lap_count",
          "type": "int",
          "desc": "Distinct laps present in clean rows"
        },
        {
          "key": "fastest_lap",
          "type": "int",
          "desc": "Lap number with shortest duration (tie-break smallest)"
        },
        {
          "key": "mean_speed_mps",
          "type": "float",
          "desc": "Mean forward wheel speed in m/s from encoder deltas (4dp)"
        }
      ],
      "w09_tests": [
        {
          "key": "cases_total",
          "type": "int",
          "desc": "Total edge-case tests evaluated from dataset.cases"
        },
        {
          "key": "cases_passed",
          "type": "int",
          "desc": "Number of assertion/invariant cases that pass"
        },
        {
          "key": "invariants_ok",
          "type": "bool",
          "desc": "True when all stage invariants hold across all cases"
        },
        {
          "key": "corrupt_caught",
          "type": "int",
          "desc": "Total corrupt or invalid records caught across test cases"
        },
        {
          "key": "boundary_metric",
          "type": "float",
          "desc": "Weighted line position on the 'right_edge' case (4dp)"
        }
      ],
      "w10_modules": [
        {
          "key": "valid_count",
          "type": "int",
          "desc": "Valid cleaned records/runs on the scaled multi-batch log"
        },
        {
          "key": "rejected_count",
          "type": "int",
          "desc": "Rejected corrupt records/runs on the scaled log"
        },
        {
          "key": "module_count",
          "type": "int",
          "desc": "Number of src/ modules listed in dataset.modules"
        },
        {
          "key": "loop_numpy_match",
          "type": "bool",
          "desc": "True if loop and NumPy metrics match within 1e-6"
        },
        {
          "key": "primary_metric",
          "type": "float",
          "desc": "Mean forward wheel speed mean_speed_mps (m/s) on the scaled log (4dp)"
        }
      ],
      "w12_extend": [
        {
          "key": "valid_count",
          "type": "int",
          "desc": "Clean telemetry rows"
        },
        {
          "key": "rejected_count",
          "type": "int",
          "desc": "Rejected rows"
        },
        {
          "key": "line_loss_count",
          "type": "int",
          "desc": "Line-loss sample count"
        },
        {
          "key": "mean_abs_pos",
          "type": "float",
          "desc": "Mean absolute line error (4dp)"
        },
        {
          "key": "lap_count",
          "type": "int",
          "desc": "Distinct lap count"
        },
        {
          "key": "fastest_lap",
          "type": "int",
          "desc": "Fastest lap ID"
        },
        {
          "key": "mean_speed_mps",
          "type": "float",
          "desc": "Mean forward wheel speed in m/s (4dp)"
        },
        {
          "key": "sharp_turn_count",
          "type": "int",
          "desc": "On-line samples with |position| > sharp_pos_limit"
        }
      ]
    },
    "steps": [
      {
        "step_id": "w03_plan",
        "label": "Week 3: Decomposition plan",
        "week": 3,
        "due_week": 3,
        "order_idx": 1,
        "prompt": "Week 03 · Decomposition plan Decompose the analyzer into 7 focused, testable pipeline stages (read_run_csv, clean_run_rows, compute_line_position, compute_wheel_speeds, summarize_laps, plot_run_diagnostics, format_run_report) with explicit contracts and a dependency diagram wired by a thin run_pipeline(). (In PyQuest w03_plan, follow the 4-step iterative dependency-order recipe in the starter comments.)",
        "outputKeys": [
          {
            "key": "stage_count",
            "type": "int",
            "desc": "Total number of pure pipeline stage functions"
          },
          {
            "key": "leaf_stages",
            "type": "list[str]",
            "desc": "Sorted stage names with zero incoming dependencies"
          },
          {
            "key": "orchestrator",
            "type": "str",
            "desc": "Top-level orchestrator function name (run_pipeline)"
          },
          {
            "key": "has_cycle",
            "type": "bool",
            "desc": "True if a cyclic dependency edge exists in dataset.edges"
          },
          {
            "key": "topo_order",
            "type": "list[str]",
            "desc": "Lexicographic topological order of stages ([] if cyclic)"
          }
        ],
        "starterCode": "\"\"\"CP2 Project 04: Line-Follower Robot Run Analyzer\nMilestone: w03_plan — Week 3: Decomposition plan\nStarter skeleton only — implement your pipeline functions and return all required keys.\n\"\"\"\n\n# Target pipeline stages: read_run_csv, clean_run_rows, compute_line_position, compute_wheel_speeds, summarize_laps, plot_run_diagnostics, format_run_report\n# Dataset keys: dataset[\"stages\"] (list of names), dataset[\"edges\"] (list of [src, dst] pairs), dataset[\"orchestrator\"]\n# 4-step dependency-order recipe (no graph library needed):\n#   1. Count incoming edges (in-degree) for every stage in dataset[\"stages\"].\n#   2. leaf_stages = sorted list of stages with in-degree == 0.\n#   3. Repeatedly pick the alphabetically first ready stage (in-degree == 0), append to topo_order,\n#      and subtract 1 from the in-degree of each stage it feeds.\n#   4. If len(topo_order) < len(stages): has_cycle = True and topo_order = []; else has_cycle = False.\n\ndef run_step(dataset):\n    \"\"\"Run w03_plan on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w03_plan): Replace None values with your computed results.\n    return {\n        \"stage_count\": None,  # int: Total number of pure pipeline stage functions\n        \"leaf_stages\": None,  # list[str]: Sorted stage names with zero incoming dependencies\n        \"orchestrator\": None,  # str: Top-level orchestrator function name (run_pipeline)\n        \"has_cycle\": None,  # bool: True if a cyclic dependency edge exists in dataset.edges\n        \"topo_order\": None,  # list[str]: Lexicographic topological order of stages ([] if cyclic)\n    }\n"
      },
      {
        "step_id": "w05_clean",
        "label": "Weeks 5–6: Read, validate, and clean",
        "week": 5,
        "due_week": 6,
        "order_idx": 2,
        "prompt": "Weeks 05–06 · Read, validate, and clean Validate all 11 CSV columns, parse integers cleanly, reject out-of-range ADC readings (0..1023), invalid PWM values (-255..255), decreasing timestamps, or decreasing encoder counts. Normalize raw sensor channels cleanly to [0.0, 1.0].",
        "outputKeys": [
          {
            "key": "total_rows",
            "type": "int",
            "desc": "Raw robot telemetry CSV rows"
          },
          {
            "key": "valid_count",
            "type": "int",
            "desc": "Clean rows passing ADC, PWM, encoder, and time checks"
          },
          {
            "key": "rejected_count",
            "type": "int",
            "desc": "Total rejected rows"
          },
          {
            "key": "parse_error_count",
            "type": "int",
            "desc": "Rows rejected for non-numeric cells"
          },
          {
            "key": "range_error_count",
            "type": "int",
            "desc": "Rows rejected for out-of-range ADC/PWM/encoder/time values"
          },
          {
            "key": "mean_clean_center_adc",
            "type": "float",
            "desc": "Mean center sensor s2 ADC value across clean rows (4dp)"
          }
        ],
        "starterCode": "\"\"\"CP2 Project 04: Line-Follower Robot Run Analyzer\nMilestone: w05_clean — Weeks 5–6: Read, validate, and clean\nStarter skeleton only — implement your pipeline functions and return all required keys.\n\"\"\"\n\nimport csv\nimport io\nimport numpy as np\n\n# Dataset keys: dataset[\"csv_text\"] (CSV string -> io.StringIO), dataset[\"config\"] (dict of limits)\n\ndef run_step(dataset):\n    \"\"\"Run w05_clean on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w05_clean): Replace None values with your computed results.\n    return {\n        \"total_rows\": None,  # int: Raw robot telemetry CSV rows\n        \"valid_count\": None,  # int: Clean rows passing ADC, PWM, encoder, and time checks\n        \"rejected_count\": None,  # int: Total rejected rows\n        \"parse_error_count\": None,  # int: Rows rejected for non-numeric cells\n        \"range_error_count\": None,  # int: Rows rejected for out-of-range ADC/PWM/encoder/time values\n        \"mean_clean_center_adc\": None,  # float: Mean center sensor s2 ADC value across clean rows (4dp)\n    }\n"
      },
      {
        "step_id": "w07_numpy_plot",
        "label": "Weeks 7–8: Compute with NumPy & plot with Matplotlib",
        "week": 7,
        "due_week": 8,
        "order_idx": 3,
        "prompt": "Weeks 07–08 · Compute with NumPy & plot with Matplotlib Required core: Use NumPy arrays to compute weighted line position for all frames (handling zero-sum line-loss frames safely with np.nan), compute wheel forward speed from encoder deltas using the Formula Card, summarize laps (duration, fastest lap, mean_abs_pos), and save a labeled two-panel Matplotlib figure.",
        "outputKeys": [
          {
            "key": "valid_count",
            "type": "int",
            "desc": "Clean telemetry rows"
          },
          {
            "key": "rejected_count",
            "type": "int",
            "desc": "Rejected corrupt rows"
          },
          {
            "key": "line_loss_count",
            "type": "int",
            "desc": "Clean rows with total IR sum < min_line_sum"
          },
          {
            "key": "mean_abs_pos",
            "type": "float",
            "desc": "Mean |line_position| across valid on-line rows (4dp)"
          },
          {
            "key": "lap_count",
            "type": "int",
            "desc": "Distinct laps present in clean rows"
          },
          {
            "key": "fastest_lap",
            "type": "int",
            "desc": "Lap number with shortest duration (tie-break smallest)"
          },
          {
            "key": "mean_speed_mps",
            "type": "float",
            "desc": "Mean forward wheel speed in m/s from encoder deltas (4dp)"
          }
        ],
        "starterCode": "\"\"\"CP2 Project 04: Line-Follower Robot Run Analyzer\nMilestone: w07_numpy_plot — Weeks 7–8: Compute with NumPy & plot with Matplotlib\nStarter skeleton only — implement your pipeline functions and return all required keys.\n\"\"\"\n\nimport csv\nimport io\nimport math\nimport numpy as np\n\n# Dataset keys: dataset[\"csv_text\"] (CSV string -> io.StringIO), dataset[\"config\"] (dict of limits)\n# Centroid: if sum(s0..s4) < min_line_sum -> line_lost; else pos = sum(w_i * s_i) / sum(s_i)\n# Speed: meters_per_tick = 2*math.pi*wheel_radius_m/ticks_per_rev; avg_ticks = (dL + dR)/2; speed_mps = avg_ticks*meters_per_tick/(dt_ms/1000.0)\n\ndef run_step(dataset):\n    \"\"\"Run w07_numpy_plot on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w07_numpy_plot): Replace None values with your computed results.\n    return {\n        \"valid_count\": None,  # int: Clean telemetry rows\n        \"rejected_count\": None,  # int: Rejected corrupt rows\n        \"line_loss_count\": None,  # int: Clean rows with total IR sum < min_line_sum\n        \"mean_abs_pos\": None,  # float: Mean |line_position| across valid on-line rows (4dp)\n        \"lap_count\": None,  # int: Distinct laps present in clean rows\n        \"fastest_lap\": None,  # int: Lap number with shortest duration (tie-break smallest)\n        \"mean_speed_mps\": None,  # float: Mean forward wheel speed in m/s from encoder deltas (4dp)\n    }\n"
      },
      {
        "step_id": "w09_tests",
        "label": "Week 9: assert unit & invariant tests",
        "week": 9,
        "due_week": 9,
        "order_idx": 4,
        "prompt": "Week 09 · assert unit & invariant tests Write assert tests verifying centered readings give 0.0 error, symmetric outer readings cancel to 0.0, all-zero reflectance frames trigger line-loss without ZeroDivisionError, constant encoder ticks yield 0.0 m/s, and bad schemas raise ValueError.",
        "outputKeys": [
          {
            "key": "cases_total",
            "type": "int",
            "desc": "Total edge-case tests evaluated from dataset.cases"
          },
          {
            "key": "cases_passed",
            "type": "int",
            "desc": "Number of assertion/invariant cases that pass"
          },
          {
            "key": "invariants_ok",
            "type": "bool",
            "desc": "True when all stage invariants hold across all cases"
          },
          {
            "key": "corrupt_caught",
            "type": "int",
            "desc": "Total corrupt or invalid records caught across test cases"
          },
          {
            "key": "boundary_metric",
            "type": "float",
            "desc": "Weighted line position on the 'right_edge' case (4dp)"
          }
        ],
        "starterCode": "\"\"\"CP2 Project 04: Line-Follower Robot Run Analyzer\nMilestone: w09_tests — Week 9: assert unit & invariant tests\nStarter skeleton only — implement your pipeline functions and return all required keys.\n\"\"\"\n\nimport csv\nimport io\nimport math\nimport numpy as np\n\n# Dataset keys: dataset[\"cases\"] (list of test case dicts), dataset[\"config\"]\n\ndef run_step(dataset):\n    \"\"\"Run w09_tests on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w09_tests): Replace None values with your computed results.\n    return {\n        \"cases_total\": None,  # int: Total edge-case tests evaluated from dataset.cases\n        \"cases_passed\": None,  # int: Number of assertion/invariant cases that pass\n        \"invariants_ok\": None,  # bool: True when all stage invariants hold across all cases\n        \"corrupt_caught\": None,  # int: Total corrupt or invalid records caught across test cases\n        \"boundary_metric\": None,  # float: Weighted line position on the 'right_edge' case (4dp)\n    }\n"
      },
      {
        "step_id": "w10_modules",
        "label": "Weeks 10–11: Measure speed & split into modules",
        "week": 10,
        "due_week": 11,
        "order_idx": 5,
        "prompt": "Weeks 10–11 · Measure speed & split into modules Time per-stage execution with time.perf_counter() (compare loop vs NumPy centroid math on a 10,000-frame log). Split your code into src/ modules (io_csv.py, clean.py, kinematics.py, plots.py, main.py) with an if __name__ == \"__main__\": guard.",
        "outputKeys": [
          {
            "key": "valid_count",
            "type": "int",
            "desc": "Valid cleaned records/runs on the scaled multi-batch log"
          },
          {
            "key": "rejected_count",
            "type": "int",
            "desc": "Rejected corrupt records/runs on the scaled log"
          },
          {
            "key": "module_count",
            "type": "int",
            "desc": "Number of src/ modules listed in dataset.modules"
          },
          {
            "key": "loop_numpy_match",
            "type": "bool",
            "desc": "True if loop and NumPy metrics match within 1e-6"
          },
          {
            "key": "primary_metric",
            "type": "float",
            "desc": "Mean forward wheel speed mean_speed_mps (m/s) on the scaled log (4dp)"
          }
        ],
        "starterCode": "\"\"\"CP2 Project 04: Line-Follower Robot Run Analyzer\nMilestone: w10_modules — Weeks 10–11: Measure speed & split into modules\nStarter skeleton only — implement your pipeline functions and return all required keys.\n\"\"\"\n\nimport csv\nimport io\nimport math\nimport numpy as np\n\n# Dataset keys: dataset[\"csv_text\"], dataset[\"config\"], dataset[\"modules\"] (list of src/ module names)\n\ndef run_step(dataset):\n    \"\"\"Run w10_modules on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w10_modules): Replace None values with your computed results.\n    return {\n        \"valid_count\": None,  # int: Valid cleaned records/runs on the scaled multi-batch log\n        \"rejected_count\": None,  # int: Rejected corrupt records/runs on the scaled log\n        \"module_count\": None,  # int: Number of src/ modules listed in dataset.modules\n        \"loop_numpy_match\": None,  # bool: True if loop and NumPy metrics match within 1e-6\n        \"primary_metric\": None,  # float: Mean forward wheel speed mean_speed_mps (m/s) on the scaled log (4dp)\n    }\n"
      },
      {
        "step_id": "w12_extend",
        "label": "Weeks 12–14: Extend & final live presentation",
        "week": 12,
        "due_week": 14,
        "order_idx": 6,
        "prompt": "Weeks 12–14 · Extend & final live presentation Required core: Extend the analyzer to count sharp-turn frames (abs(pos) > CONFIG[\"sharp_pos_limit\"]) and allow parameter tuning via CONFIG. (Optional extension: compare two robot runs side by side, left-right yaw-rate asymmetry, or CLI flags --wheel-radius-mm, --lap.) Run live on an unseen track log in Week 14 and perform one live edit.",
        "outputKeys": [
          {
            "key": "valid_count",
            "type": "int",
            "desc": "Clean telemetry rows"
          },
          {
            "key": "rejected_count",
            "type": "int",
            "desc": "Rejected rows"
          },
          {
            "key": "line_loss_count",
            "type": "int",
            "desc": "Line-loss sample count"
          },
          {
            "key": "mean_abs_pos",
            "type": "float",
            "desc": "Mean absolute line error (4dp)"
          },
          {
            "key": "lap_count",
            "type": "int",
            "desc": "Distinct lap count"
          },
          {
            "key": "fastest_lap",
            "type": "int",
            "desc": "Fastest lap ID"
          },
          {
            "key": "mean_speed_mps",
            "type": "float",
            "desc": "Mean forward wheel speed in m/s (4dp)"
          },
          {
            "key": "sharp_turn_count",
            "type": "int",
            "desc": "On-line samples with |position| > sharp_pos_limit"
          }
        ],
        "starterCode": "\"\"\"CP2 Project 04: Line-Follower Robot Run Analyzer\nMilestone: w12_extend — Weeks 12–14: Extend & final live presentation\nStarter skeleton only — implement your pipeline functions and return all required keys.\n\"\"\"\n\nimport csv\nimport io\nimport math\nimport numpy as np\n\n# Dataset keys: dataset[\"csv_text\"] (CSV string -> io.StringIO), dataset[\"config\"] (dict of limits)\n# Centroid: if sum(s0..s4) < min_line_sum -> line_lost; else pos = sum(w_i * s_i) / sum(s_i)\n# Speed: meters_per_tick = 2*math.pi*wheel_radius_m/ticks_per_rev; avg_ticks = (dL + dR)/2; speed_mps = avg_ticks*meters_per_tick/(dt_ms/1000.0)\n\ndef run_step(dataset):\n    \"\"\"Run w12_extend on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w12_extend): Replace None values with your computed results.\n    return {\n        \"valid_count\": None,  # int: Clean telemetry rows\n        \"rejected_count\": None,  # int: Rejected rows\n        \"line_loss_count\": None,  # int: Line-loss sample count\n        \"mean_abs_pos\": None,  # float: Mean absolute line error (4dp)\n        \"lap_count\": None,  # int: Distinct lap count\n        \"fastest_lap\": None,  # int: Fastest lap ID\n        \"mean_speed_mps\": None,  # float: Mean forward wheel speed in m/s (4dp)\n        \"sharp_turn_count\": None,  # int: On-line samples with |position| > sharp_pos_limit\n    }\n"
      }
    ],
    "stages": [
      "read_run_csv",
      "clean_run_rows",
      "compute_line_position",
      "compute_wheel_speeds",
      "summarize_laps",
      "plot_run_diagnostics",
      "format_run_report"
    ]
  },
  {
    "slug": "battery-discharge",
    "practiceConfig": {"min_voltage_v": 0.0, "max_voltage_v": 20.0, "min_current_a": 0.0, "max_current_a": 30.0, "min_temp_c": 0.0, "max_temp_c": 90.0, "min_soh_pass_pct": 80.0, "max_temp_warn_c": 55.0, "max_rint_ohm": 0.25},
    "practiceBoundary": {"name": "const_2A_1800s", "data": {"pack_id": "PACK-3S-014", "rated_ah": 2.2, "cutoff_v": 9.0, "samples": [{"t_s": 0, "voltage_v": 12, "current_a": 2, "temp_c": 25}, {"t_s": 1800, "voltage_v": 12, "current_a": 2, "temp_c": 25}]}},
    "number": 5,
    "title": "Battery Discharge Test Report",
    "course_id": "cp2",
    "summary": "Build a JSON-to-report pipeline that validates Li-ion battery discharge logs, integrates capacity (Ah) and energy (Wh) with the provided trapezoidal Formula Card, estimates DC internal resistance, and plots the discharge curve.",
    "websiteUrl": "../../spring/cp2/projects/battery-discharge.html",
    "inputFormat": "JSON",
    "chips": [
      "Input: JSON",
      "7 pipeline functions",
      "NumPy + Matplotlib",
      "Graded in PyQuest"
    ],
    "publicSample": "{\n  \"pack_id\": \"PACK-3S-014\",\n  \"rated_ah\": 2.2,\n  \"cutoff_v\": 9.0,\n  \"samples\": [\n    {\"t_s\": 0,    \"voltage_v\": 12.56, \"current_a\": 0.00, \"temp_c\": 24.2},\n    {\"t_s\": 10,   \"voltage_v\": 12.24, \"current_a\": 2.00, \"temp_c\": 24.6},\n    {\"t_s\": 300,  \"voltage_v\": 11.82, \"current_a\": 2.01, \"temp_c\": 26.8},\n    {\"t_s\": 600,  \"voltage_v\": 11.55, \"current_a\": 1.99, \"temp_c\": 28.5},\n    {\"t_s\": 900,  \"voltage_v\": null,  \"current_a\": 2.00, \"temp_c\": 30.1},\n    {\"t_s\": 1200, \"voltage_v\": 11.28, \"current_a\": 2.00, \"temp_c\": 31.4},\n    {\"t_s\": 1800, \"voltage_v\": 10.95, \"current_a\": 2.02, \"temp_c\": 34.0},\n    {\"t_s\": 1800, \"voltage_v\": 10.94, \"current_a\": 2.00, \"temp_c\": 34.1},\n    {\"t_s\": 2400, \"voltage_v\": 10.52, \"current_a\": 1.98, \"temp_c\": 36.9},\n    {\"t_s\": 3000, \"voltage_v\": 9.95,  \"current_a\": 2.01, \"temp_c\": 40.2},\n    {\"t_s\": 3300, \"voltage_v\": 25.40, \"current_a\": -1.5, \"temp_c\": 41.5},\n    {\"t_s\": 3540, \"voltage_v\": 9.18,  \"current_a\": 1.99, \"temp_c\": 43.1},\n    {\"t_s\": 3660, \"voltage_v\": 8.96,  \"current_a\": 1.98, \"temp_c\": 44.0}\n  ]\n}",
    "starterCode": "\"\"\"CP2 Project 05: Battery Discharge Test Report (starter skeleton).\"\"\"\n\nimport json\nimport numpy as np\nimport matplotlib.pyplot as plt\n\nREQUIRED_TOP_KEYS = (\"pack_id\", \"rated_ah\", \"cutoff_v\", \"samples\")\nREQUIRED_SAMPLE_KEYS = (\"t_s\", \"voltage_v\", \"current_a\", \"temp_c\")\n\nCONFIG = {\n    \"min_voltage_v\": 0.0,\n    \"max_voltage_v\": 20.0,\n    \"min_current_a\": 0.0,\n    \"max_current_a\": 30.0,\n    \"min_temp_c\": 0.0,\n    \"max_temp_c\": 90.0,\n    \"min_soh_pass_pct\": 80.0,\n    \"max_temp_warn_c\": 55.0,\n    \"max_rint_ohm\": 0.25,\n}\n\n\ndef read_discharge_json(json_path):\n    \"\"\"Load JSON discharge file and validate REQUIRED_TOP_KEYS.\"\"\"\n    # TODO (Week 05): Read JSON and raise ValueError on missing/invalid keys.\n    raise NotImplementedError(\"Implement read_discharge_json in Week 05\")\n\n\ndef validate_and_clean_samples(raw_samples, config):\n    \"\"\"Filter corrupt/null/duplicate-timestamp samples without mutating input.\n\n    Returns:\n        Tuple (clean_samples, rejected_counts_by_reason).\n    \"\"\"\n    # TODO (Weeks 05-06): Validate sample keys, numeric types, bounds, t_s order.\n    raise NotImplementedError(\"Implement validate_and_clean_samples in Weeks 05-06\")\n\n\ndef integrate_capacity_energy(clean_samples, cutoff_v):\n    \"\"\"Integrate cumulative Ah and Wh up to cutoff_v using NumPy arrays.\"\"\"\n    # TODO (Week 07): Compute trapezoidal Ah/Wh arrays, total Ah/Wh, cutoff time.\n    raise NotImplementedError(\"Implement integrate_capacity_energy in Week 07\")\n\n\ndef estimate_internal_resistance(clean_samples):\n    \"\"\"Estimate DC internal resistance (ohms) from rest-to-load transition.\"\"\"\n    # TODO (Week 07): Find rest (I == 0) to first loaded sample; return None if absent.\n    raise NotImplementedError(\"Implement estimate_internal_resistance in Week 07\")\n\n\ndef compute_pack_health(meta, energy_stats, r_int_ohm, clean_samples, config):\n    \"\"\"Compute SoH %, peak temperature, and PASS/REPLACE verdict.\"\"\"\n    # TODO (Week 07): Evaluate capacity health, thermal limit, and R_int limit.\n    raise NotImplementedError(\"Implement compute_pack_health in Week 07\")\n\n\ndef plot_discharge_curves(clean_samples, energy_stats, cutoff_v, output_png):\n    \"\"\"Save 2-panel chart: Voltage vs Ah and Current/Temperature vs time.\"\"\"\n    # TODO (Week 08): Plot discharge profile with cutoff line, units, and grid.\n    raise NotImplementedError(\"Implement plot_discharge_curves in Week 08\")\n\n\ndef write_battery_report(meta, health, rejected):\n    \"\"\"Format a plain-text battery qualification certificate.\"\"\"\n    # TODO (Week 08): Return structured report string with PASS/REPLACE reasons.\n    raise NotImplementedError(\"Implement write_battery_report in Week 08\")\n\n\ndef run_pipeline(json_path, output_png, config):\n    \"\"\"Coordinate all battery test analysis stages cleanly without duplicating math.\"\"\"\n    # TODO (Weeks 03-11): Connect stages without putting domain math here.\n    raise NotImplementedError(\"Wire stages in run_pipeline\")\n\n\nif __name__ == \"__main__\":\n    # TODO (Week 11): Set input/output file paths from CONFIG and call run_pipeline().\n    # Optional extension: add CLI flags with argparse.\n    print(\"Starter skeleton loaded. Implement stages week by week.\")\n\n# --- PyQuest Entry Point ---\ndef run_step(dataset):\n    \"\"\"Entry point invoked by PyQuest Project Lab on your variant dataset.\"\"\"\n    # TODO: Implement and return the output dict for your active weekly milestone step.\n    raise NotImplementedError(\"Implement run_step(dataset) for your current project step\")\n",
    "outputSchema": {
      "w03_plan": [
        {
          "key": "stage_count",
          "type": "int",
          "desc": "Total number of pure pipeline stage functions"
        },
        {
          "key": "leaf_stages",
          "type": "list[str]",
          "desc": "Sorted stage names with zero incoming dependencies"
        },
        {
          "key": "orchestrator",
          "type": "str",
          "desc": "Top-level orchestrator function name (run_pipeline)"
        },
        {
          "key": "has_cycle",
          "type": "bool",
          "desc": "True if a cyclic dependency edge exists in dataset.edges"
        },
        {
          "key": "topo_order",
          "type": "list[str]",
          "desc": "Lexicographic topological order of stages ([] if cyclic)"
        }
      ],
      "w05_clean": [
        {
          "key": "total_rows",
          "type": "int",
          "desc": "Raw JSON sample objects"
        },
        {
          "key": "valid_count",
          "type": "int",
          "desc": "Clean samples passing schema, range, and strict t_s order"
        },
        {
          "key": "rejected_count",
          "type": "int",
          "desc": "Total rejected samples"
        },
        {
          "key": "parse_error_count",
          "type": "int",
          "desc": "Samples missing required keys or containing null/non-numeric values"
        },
        {
          "key": "range_error_count",
          "type": "int",
          "desc": "Samples failing range bounds or duplicate/reversed t_s"
        },
        {
          "key": "mean_clean_voltage_v",
          "type": "float",
          "desc": "Mean terminal voltage across clean samples (4dp)"
        }
      ],
      "w07_numpy_plot": [
        {
          "key": "valid_count",
          "type": "int",
          "desc": "Clean discharge samples"
        },
        {
          "key": "rejected_count",
          "type": "int",
          "desc": "Rejected samples"
        },
        {
          "key": "delivered_ah",
          "type": "float",
          "desc": "Trapezoidal capacity in Ah up to cutoff_v (4dp)"
        },
        {
          "key": "delivered_wh",
          "type": "float",
          "desc": "Trapezoidal energy in Wh up to cutoff_v (4dp)"
        },
        {
          "key": "soh_pct",
          "type": "float",
          "desc": "State of health percentage 100 * delivered_ah / rated_ah (4dp)"
        },
        {
          "key": "r_int_ohm",
          "type": "float",
          "desc": "DC internal resistance (V_oc - V_load)/I_load in ohms (4dp)"
        },
        {
          "key": "peak_temp_c",
          "type": "float",
          "desc": "Peak pack thermistor temperature in °C (4dp)"
        },
        {
          "key": "verdict",
          "type": "str",
          "desc": "Qualification verdict: 'PASS' or 'REPLACE'"
        }
      ],
      "w09_tests": [
        {
          "key": "cases_total",
          "type": "int",
          "desc": "Total edge-case tests evaluated from dataset.cases"
        },
        {
          "key": "cases_passed",
          "type": "int",
          "desc": "Number of assertion/invariant cases that pass"
        },
        {
          "key": "invariants_ok",
          "type": "bool",
          "desc": "True when all stage invariants hold across all cases"
        },
        {
          "key": "corrupt_caught",
          "type": "int",
          "desc": "Total corrupt or invalid records caught across test cases"
        },
        {
          "key": "boundary_metric",
          "type": "float",
          "desc": "Delivered capacity delivered_ah (Ah) on the 'const_2A_1800s' case (4dp)"
        }
      ],
      "w10_modules": [
        {
          "key": "valid_count",
          "type": "int",
          "desc": "Valid cleaned records/runs on the scaled multi-batch log"
        },
        {
          "key": "rejected_count",
          "type": "int",
          "desc": "Rejected corrupt records/runs on the scaled log"
        },
        {
          "key": "module_count",
          "type": "int",
          "desc": "Number of src/ modules listed in dataset.modules"
        },
        {
          "key": "loop_numpy_match",
          "type": "bool",
          "desc": "True if loop and NumPy metrics match within 1e-6"
        },
        {
          "key": "primary_metric",
          "type": "float",
          "desc": "Delivered capacity delivered_ah (Ah) on the scaled log (4dp)"
        }
      ],
      "w12_extend": [
        {
          "key": "valid_count",
          "type": "int",
          "desc": "Clean samples"
        },
        {
          "key": "rejected_count",
          "type": "int",
          "desc": "Rejected samples"
        },
        {
          "key": "delivered_ah",
          "type": "float",
          "desc": "Delivered capacity in Ah (4dp)"
        },
        {
          "key": "delivered_wh",
          "type": "float",
          "desc": "Delivered energy in Wh (4dp)"
        },
        {
          "key": "soh_pct",
          "type": "float",
          "desc": "State of health percentage (4dp)"
        },
        {
          "key": "r_int_ohm",
          "type": "float",
          "desc": "Estimated internal resistance in ohms (4dp)"
        },
        {
          "key": "peak_temp_c",
          "type": "float",
          "desc": "Peak pack temperature in °C (4dp)"
        },
        {
          "key": "verdict",
          "type": "str",
          "desc": "PASS or REPLACE under active qualification policy"
        },
        {
          "key": "avg_power_w",
          "type": "float",
          "desc": "Average discharge power in watts (4dp)"
        },
        {
          "key": "temp_rise_c_per_min",
          "type": "float",
          "desc": "Temperature rise rate in °C/min (4dp)"
        }
      ]
    },
    "steps": [
      {
        "step_id": "w03_plan",
        "label": "Week 3: Decomposition plan",
        "week": 3,
        "due_week": 3,
        "order_idx": 1,
        "prompt": "Week 03 · Decomposition plan Decompose the pipeline into 7 focused, testable stages (read_discharge_json, validate_and_clean_samples, integrate_capacity_energy, estimate_internal_resistance, compute_pack_health, plot_discharge_curves, write_battery_report) with clear contracts and a dependency diagram wired by a thin run_pipeline(). (In PyQuest w03_plan, follow the 4-step iterative dependency-order recipe in the starter comments.)",
        "outputKeys": [
          {
            "key": "stage_count",
            "type": "int",
            "desc": "Total number of pure pipeline stage functions"
          },
          {
            "key": "leaf_stages",
            "type": "list[str]",
            "desc": "Sorted stage names with zero incoming dependencies"
          },
          {
            "key": "orchestrator",
            "type": "str",
            "desc": "Top-level orchestrator function name (run_pipeline)"
          },
          {
            "key": "has_cycle",
            "type": "bool",
            "desc": "True if a cyclic dependency edge exists in dataset.edges"
          },
          {
            "key": "topo_order",
            "type": "list[str]",
            "desc": "Lexicographic topological order of stages ([] if cyclic)"
          }
        ],
        "starterCode": "\"\"\"CP2 Project 05: Battery Discharge Test Report\nMilestone: w03_plan — Week 3: Decomposition plan\nStarter skeleton only — implement your pipeline functions and return all required keys.\n\"\"\"\n\n# Target pipeline stages: read_discharge_json, validate_and_clean_samples, integrate_capacity_energy, estimate_internal_resistance, compute_pack_health, plot_discharge_curves, write_battery_report\n# Dataset keys: dataset[\"stages\"] (list of names), dataset[\"edges\"] (list of [src, dst] pairs), dataset[\"orchestrator\"]\n# 4-step dependency-order recipe (no graph library needed):\n#   1. Count incoming edges (in-degree) for every stage in dataset[\"stages\"].\n#   2. leaf_stages = sorted list of stages with in-degree == 0.\n#   3. Repeatedly pick the alphabetically first ready stage (in-degree == 0), append to topo_order,\n#      and subtract 1 from the in-degree of each stage it feeds.\n#   4. If len(topo_order) < len(stages): has_cycle = True and topo_order = []; else has_cycle = False.\n\ndef run_step(dataset):\n    \"\"\"Run w03_plan on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w03_plan): Replace None values with your computed results.\n    return {\n        \"stage_count\": None,  # int: Total number of pure pipeline stage functions\n        \"leaf_stages\": None,  # list[str]: Sorted stage names with zero incoming dependencies\n        \"orchestrator\": None,  # str: Top-level orchestrator function name (run_pipeline)\n        \"has_cycle\": None,  # bool: True if a cyclic dependency edge exists in dataset.edges\n        \"topo_order\": None,  # list[str]: Lexicographic topological order of stages ([] if cyclic)\n    }\n"
      },
      {
        "step_id": "w05_clean",
        "label": "Weeks 5–6: Read, validate, and clean",
        "week": 5,
        "due_week": 6,
        "order_idx": 2,
        "prompt": "Weeks 05–06 · Read, validate, and clean Load JSON safely, verify required top-level keys (pack_id, rated_ah, cutoff_v, samples), validate each sample dictionary, filter null/non-numeric/out-of-range voltages, currents, and temperatures, and enforce strictly increasing timestamps.",
        "outputKeys": [
          {
            "key": "total_rows",
            "type": "int",
            "desc": "Raw JSON sample objects"
          },
          {
            "key": "valid_count",
            "type": "int",
            "desc": "Clean samples passing schema, range, and strict t_s order"
          },
          {
            "key": "rejected_count",
            "type": "int",
            "desc": "Total rejected samples"
          },
          {
            "key": "parse_error_count",
            "type": "int",
            "desc": "Samples missing required keys or containing null/non-numeric values"
          },
          {
            "key": "range_error_count",
            "type": "int",
            "desc": "Samples failing range bounds or duplicate/reversed t_s"
          },
          {
            "key": "mean_clean_voltage_v",
            "type": "float",
            "desc": "Mean terminal voltage across clean samples (4dp)"
          }
        ],
        "starterCode": "\"\"\"CP2 Project 05: Battery Discharge Test Report\nMilestone: w05_clean — Weeks 5–6: Read, validate, and clean\nStarter skeleton only — implement your pipeline functions and return all required keys.\n\"\"\"\n\nimport numpy as np\n\n# Dataset keys: dataset[\"data\"] (parsed JSON dict), dataset[\"config\"] (dict of limits)\n\ndef run_step(dataset):\n    \"\"\"Run w05_clean on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w05_clean): Replace None values with your computed results.\n    return {\n        \"total_rows\": None,  # int: Raw JSON sample objects\n        \"valid_count\": None,  # int: Clean samples passing schema, range, and strict t_s order\n        \"rejected_count\": None,  # int: Total rejected samples\n        \"parse_error_count\": None,  # int: Samples missing required keys or containing null/non-numeric values\n        \"range_error_count\": None,  # int: Samples failing range bounds or duplicate/reversed t_s\n        \"mean_clean_voltage_v\": None,  # float: Mean terminal voltage across clean samples (4dp)\n    }\n"
      },
      {
        "step_id": "w07_numpy_plot",
        "label": "Weeks 7–8: Compute with NumPy & plot with Matplotlib",
        "week": 7,
        "due_week": 8,
        "order_idx": 3,
        "prompt": "Weeks 07–08 · Compute with NumPy & plot with Matplotlib Vectorize trapezoidal integration of I(t) and V(t)*I(t) to get cumulative Ah and Wh, estimate R_int from the open-circuit to loaded voltage step, classify pack health (PASS / REPLACE), and save the two-panel Matplotlib PNG.",
        "outputKeys": [
          {
            "key": "valid_count",
            "type": "int",
            "desc": "Clean discharge samples"
          },
          {
            "key": "rejected_count",
            "type": "int",
            "desc": "Rejected samples"
          },
          {
            "key": "delivered_ah",
            "type": "float",
            "desc": "Trapezoidal capacity in Ah up to cutoff_v (4dp)"
          },
          {
            "key": "delivered_wh",
            "type": "float",
            "desc": "Trapezoidal energy in Wh up to cutoff_v (4dp)"
          },
          {
            "key": "soh_pct",
            "type": "float",
            "desc": "State of health percentage 100 * delivered_ah / rated_ah (4dp)"
          },
          {
            "key": "r_int_ohm",
            "type": "float",
            "desc": "DC internal resistance (V_oc - V_load)/I_load in ohms (4dp)"
          },
          {
            "key": "peak_temp_c",
            "type": "float",
            "desc": "Peak pack thermistor temperature in °C (4dp)"
          },
          {
            "key": "verdict",
            "type": "str",
            "desc": "Qualification verdict: 'PASS' or 'REPLACE'"
          }
        ],
        "starterCode": "\"\"\"CP2 Project 05: Battery Discharge Test Report\nMilestone: w07_numpy_plot — Weeks 7–8: Compute with NumPy & plot with Matplotlib\nStarter skeleton only — implement your pipeline functions and return all required keys.\n\"\"\"\n\nimport numpy as np\n\n# Dataset keys: dataset[\"data\"] (parsed JSON dict), dataset[\"config\"] (dict of limits)\n# Cutoff slice: keep clean samples through first voltage_v <= cutoff_v (inclusive); r_int = (V_rest - V_load) / I_load\n# Trapezoid: Ah = sum(0.5*(I[i-1]+I[i])*dt/3600); Wh = sum(0.5*(V[i-1]*I[i-1]+V[i]*I[i])*dt/3600); PASS iff soh>=min & peak_T<=max & r_int<=max\n\ndef run_step(dataset):\n    \"\"\"Run w07_numpy_plot on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w07_numpy_plot): Replace None values with your computed results.\n    return {\n        \"valid_count\": None,  # int: Clean discharge samples\n        \"rejected_count\": None,  # int: Rejected samples\n        \"delivered_ah\": None,  # float: Trapezoidal capacity in Ah up to cutoff_v (4dp)\n        \"delivered_wh\": None,  # float: Trapezoidal energy in Wh up to cutoff_v (4dp)\n        \"soh_pct\": None,  # float: State of health percentage 100 * delivered_ah / rated_ah (4dp)\n        \"r_int_ohm\": None,  # float: DC internal resistance (V_oc - V_load)/I_load in ohms (4dp)\n        \"peak_temp_c\": None,  # float: Peak pack thermistor temperature in °C (4dp)\n        \"verdict\": None,  # str: Qualification verdict: 'PASS' or 'REPLACE'\n    }\n"
      },
      {
        "step_id": "w09_tests",
        "label": "Week 9: assert unit & invariant tests",
        "week": 9,
        "due_week": 9,
        "order_idx": 4,
        "prompt": "Week 09 · assert unit & invariant tests Write assert tests verifying exact constant-current integration (e.g. 2.0 A for 1800 s = 1.000 Ah), exact synthetic R_int calculation, missing JSON key raising ValueError, duplicate timestamps rejected safely, and zero-current logs avoiding division by zero.",
        "outputKeys": [
          {
            "key": "cases_total",
            "type": "int",
            "desc": "Total edge-case tests evaluated from dataset.cases"
          },
          {
            "key": "cases_passed",
            "type": "int",
            "desc": "Number of assertion/invariant cases that pass"
          },
          {
            "key": "invariants_ok",
            "type": "bool",
            "desc": "True when all stage invariants hold across all cases"
          },
          {
            "key": "corrupt_caught",
            "type": "int",
            "desc": "Total corrupt or invalid records caught across test cases"
          },
          {
            "key": "boundary_metric",
            "type": "float",
            "desc": "Delivered capacity delivered_ah (Ah) on the 'const_2A_1800s' case (4dp)"
          }
        ],
        "starterCode": "\"\"\"CP2 Project 05: Battery Discharge Test Report\nMilestone: w09_tests — Week 9: assert unit & invariant tests\nStarter skeleton only — implement your pipeline functions and return all required keys.\n\"\"\"\n\nimport numpy as np\n\n# Dataset keys: dataset[\"cases\"] (list of test case dicts), dataset[\"config\"]\n\ndef run_step(dataset):\n    \"\"\"Run w09_tests on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w09_tests): Replace None values with your computed results.\n    return {\n        \"cases_total\": None,  # int: Total edge-case tests evaluated from dataset.cases\n        \"cases_passed\": None,  # int: Number of assertion/invariant cases that pass\n        \"invariants_ok\": None,  # bool: True when all stage invariants hold across all cases\n        \"corrupt_caught\": None,  # int: Total corrupt or invalid records caught across test cases\n        \"boundary_metric\": None,  # float: Delivered capacity delivered_ah (Ah) on the 'const_2A_1800s' case (4dp)\n    }\n"
      },
      {
        "step_id": "w10_modules",
        "label": "Weeks 10–11: Measure speed & split into modules",
        "week": 10,
        "due_week": 11,
        "order_idx": 5,
        "prompt": "Weeks 10–11 · Measure speed & split into modules Profile every stage with time.perf_counter() (compare loop vs NumPy trapezoidal integration over thousands of points). Move stages into clean src/ modules with if __name__ == \"__main__\":.",
        "outputKeys": [
          {
            "key": "valid_count",
            "type": "int",
            "desc": "Valid cleaned records/runs on the scaled multi-batch log"
          },
          {
            "key": "rejected_count",
            "type": "int",
            "desc": "Rejected corrupt records/runs on the scaled log"
          },
          {
            "key": "module_count",
            "type": "int",
            "desc": "Number of src/ modules listed in dataset.modules"
          },
          {
            "key": "loop_numpy_match",
            "type": "bool",
            "desc": "True if loop and NumPy metrics match within 1e-6"
          },
          {
            "key": "primary_metric",
            "type": "float",
            "desc": "Delivered capacity delivered_ah (Ah) on the scaled log (4dp)"
          }
        ],
        "starterCode": "\"\"\"CP2 Project 05: Battery Discharge Test Report\nMilestone: w10_modules — Weeks 10–11: Measure speed & split into modules\nStarter skeleton only — implement your pipeline functions and return all required keys.\n\"\"\"\n\nimport numpy as np\n\n# Dataset keys: dataset[\"data\"], dataset[\"config\"], dataset[\"modules\"] (list of src/ module names)\n\ndef run_step(dataset):\n    \"\"\"Run w10_modules on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w10_modules): Replace None values with your computed results.\n    return {\n        \"valid_count\": None,  # int: Valid cleaned records/runs on the scaled multi-batch log\n        \"rejected_count\": None,  # int: Rejected corrupt records/runs on the scaled log\n        \"module_count\": None,  # int: Number of src/ modules listed in dataset.modules\n        \"loop_numpy_match\": None,  # bool: True if loop and NumPy metrics match within 1e-6\n        \"primary_metric\": None,  # float: Delivered capacity delivered_ah (Ah) on the scaled log (4dp)\n    }\n"
      },
      {
        "step_id": "w12_extend",
        "label": "Weeks 12–14: Extend & final live presentation",
        "week": 12,
        "due_week": 14,
        "order_idx": 6,
        "prompt": "Weeks 12–14 · Extend & final live presentation Required core: Extend the report with average discharge power (avg_power_w) and temperature rise rate (temp_rise_c_per_min) plus configurable qualification limits in CONFIG. (Optional extension: multi-cycle degradation CSV or CLI flags --cutoff-v, --min-soh-pct.) Present and run live on an unseen pack test in Week 14 with one live edit.",
        "outputKeys": [
          {
            "key": "valid_count",
            "type": "int",
            "desc": "Clean samples"
          },
          {
            "key": "rejected_count",
            "type": "int",
            "desc": "Rejected samples"
          },
          {
            "key": "delivered_ah",
            "type": "float",
            "desc": "Delivered capacity in Ah (4dp)"
          },
          {
            "key": "delivered_wh",
            "type": "float",
            "desc": "Delivered energy in Wh (4dp)"
          },
          {
            "key": "soh_pct",
            "type": "float",
            "desc": "State of health percentage (4dp)"
          },
          {
            "key": "r_int_ohm",
            "type": "float",
            "desc": "Estimated internal resistance in ohms (4dp)"
          },
          {
            "key": "peak_temp_c",
            "type": "float",
            "desc": "Peak pack temperature in °C (4dp)"
          },
          {
            "key": "verdict",
            "type": "str",
            "desc": "PASS or REPLACE under active qualification policy"
          },
          {
            "key": "avg_power_w",
            "type": "float",
            "desc": "Average discharge power in watts (4dp)"
          },
          {
            "key": "temp_rise_c_per_min",
            "type": "float",
            "desc": "Temperature rise rate in °C/min (4dp)"
          }
        ],
        "starterCode": "\"\"\"CP2 Project 05: Battery Discharge Test Report\nMilestone: w12_extend — Weeks 12–14: Extend & final live presentation\nStarter skeleton only — implement your pipeline functions and return all required keys.\n\"\"\"\n\nimport numpy as np\n\n# Dataset keys: dataset[\"data\"] (parsed JSON dict), dataset[\"config\"] (dict of limits)\n# Cutoff slice: keep clean samples through first voltage_v <= cutoff_v (inclusive); r_int = (V_rest - V_load) / I_load\n# Trapezoid: Ah = sum(0.5*(I[i-1]+I[i])*dt/3600); Wh = sum(0.5*(V[i-1]*I[i-1]+V[i]*I[i])*dt/3600); PASS iff soh>=min & peak_T<=max & r_int<=max\n\ndef run_step(dataset):\n    \"\"\"Run w12_extend on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w12_extend): Replace None values with your computed results.\n    return {\n        \"valid_count\": None,  # int: Clean samples\n        \"rejected_count\": None,  # int: Rejected samples\n        \"delivered_ah\": None,  # float: Delivered capacity in Ah (4dp)\n        \"delivered_wh\": None,  # float: Delivered energy in Wh (4dp)\n        \"soh_pct\": None,  # float: State of health percentage (4dp)\n        \"r_int_ohm\": None,  # float: Estimated internal resistance in ohms (4dp)\n        \"peak_temp_c\": None,  # float: Peak pack temperature in °C (4dp)\n        \"verdict\": None,  # str: PASS or REPLACE under active qualification policy\n        \"avg_power_w\": None,  # float: Average discharge power in watts (4dp)\n        \"temp_rise_c_per_min\": None,  # float: Temperature rise rate in °C/min (4dp)\n    }\n"
      }
    ],
    "stages": [
      "read_discharge_json",
      "validate_and_clean_samples",
      "integrate_capacity_energy",
      "estimate_internal_resistance",
      "compute_pack_health",
      "plot_discharge_curves",
      "write_battery_report"
    ]
  },
  {
    "slug": "conveyor-jam",
    "practiceConfig": {"max_belt_mps": 5.0, "max_load_pct": 150.0, "jam_block_s": 4.0, "stall_speed_mps": 0.1, "stall_load_pct": 85.0, "throughput_window_s": 60.0},
    "practiceBoundary": {"name": "zero_jam", "csv_text": "timestamp_s,zone,entry_beam,exit_beam,belt_mps,motor_load_pct\n0,Z1,0,0,1,30\n10,Z1,0,0,1,30"},
    "number": 6,
    "title": "Conveyor Throughput and Jam Detector",
    "course_id": "cp2",
    "summary": "Build a data pipeline that processes break-beam, belt-speed, and motor-load CSV logs, counts parcels via rising-edge detection (prev=0 convention), isolates jam intervals and shift availability with NumPy, and plots diagnostics.",
    "websiteUrl": "../../spring/cp2/projects/conveyor-jam.html",
    "inputFormat": "CSV",
    "chips": [
      "Input: CSV",
      "7 pipeline functions",
      "NumPy + Matplotlib",
      "Graded in PyQuest"
    ],
    "publicSample": "timestamp_s,zone,entry_beam,exit_beam,belt_mps,motor_load_pct\n0.0,Z1,0,0,1.20,38.0\n1.0,Z1,1,0,1.19,41.5\n2.0,Z1,0,1,1.20,40.2\n3.0,Z1,1,0,1.18,42.0\n4.0,Z1,1,0,1.18,43.0\n5.0,Z1,0,1,1.21,39.5\n6.0,Z1,2,0,1.20,40.0\n7.0,Z1,1,0,0.05,98.5\n8.0,Z1,1,0,0.00,112.0\n9.0,Z1,1,0,0.00,115.4\n10.0,Z1,1,0,0.00,110.2\n11.0,Z1,1,0,0.04,96.0\n12.0,Z1,0,1,1.15,44.0\n13.0,Z1,0,0,-0.40,41.0\n14.0,Z1,1,0,1.20,42.5\n15.0,Z1,0,1,1.20,39.0",
    "starterCode": "\"\"\"CP2 Project 06: Conveyor Throughput & Jam Detector (starter skeleton).\"\"\"\n\nimport csv\nimport numpy as np\nimport matplotlib.pyplot as plt\n\nREQUIRED_COLUMNS = (\n    \"timestamp_s\", \"zone\", \"entry_beam\",\n    \"exit_beam\", \"belt_mps\", \"motor_load_pct\",\n)\nVALID_ZONES = {\"Z1\", \"Z2\", \"Z3\"}\n\nCONFIG = {\n    \"max_belt_mps\": 5.0,\n    \"max_load_pct\": 150.0,\n    \"jam_block_s\": 4.0,\n    \"stall_speed_mps\": 0.10,\n    \"stall_load_pct\": 85.0,\n    \"throughput_window_s\": 60.0,\n}\n\n\ndef read_conveyor_csv(csv_path):\n    \"\"\"Read raw conveyor CSV rows and verify REQUIRED_COLUMNS exist.\"\"\"\n    # TODO (Week 05): Read rows using csv.DictReader and check headers.\n    raise NotImplementedError(\"Implement read_conveyor_csv in Week 05\")\n\n\ndef clean_conveyor_rows(raw_rows, config):\n    \"\"\"Validate and clean rows without mutating raw_rows.\n\n    Returns:\n        Tuple (clean_rows, rejected_counts_by_reason).\n    \"\"\"\n    # TODO (Weeks 05-06): Check binary beams, valid zones, speed/load limits,\n    # and strictly increasing timestamps per zone.\n    raise NotImplementedError(\"Implement clean_conveyor_rows in Weeks 05-06\")\n\n\ndef count_beam_edges(clean_rows):\n    \"\"\"Count 0 -> 1 rising edges (with prev=0 at row 0) per zone.\"\"\"\n    # TODO (Week 07): Use NumPy array comparisons to count rising edges.\n    raise NotImplementedError(\"Implement count_beam_edges in Week 07\")\n\n\ndef detect_jam_intervals(clean_rows, config):\n    \"\"\"Return list of jam events (zone, start_s, end_s, duration_s, cause).\"\"\"\n    # TODO (Week 07): Detect continuous jammed runs with duration >= jam_block_s;\n    # close open intervals at EOF using last_jammed_ts - first_jammed_ts.\n    raise NotImplementedError(\"Implement detect_jam_intervals in Week 07\")\n\n\ndef compute_throughput_metrics(clean_rows, edge_counts, jams):\n    \"\"\"Compute parcels/min, total downtime (s), and availability % per zone.\"\"\"\n    # TODO (Week 07): Aggregate shift KPIs safely with zero-duration guard.\n    raise NotImplementedError(\"Implement compute_throughput_metrics in Week 07\")\n\n\ndef plot_conveyor_status(clean_rows, jams, config, output_png):\n    \"\"\"Save 2-panel chart: belt speed/motor load and per-zone parcel/jam summary.\"\"\"\n    # TODO (Week 08): Plot time series and zone bars with axis labels, units, legends.\n    raise NotImplementedError(\"Implement plot_conveyor_status in Week 08\")\n\n\ndef format_shift_report(metrics, jams, rejected):\n    \"\"\"Format a plain-text conveyor shift throughput and jam summary.\"\"\"\n    # TODO (Week 08): Report counts, jams, downtime, and rejected row reasons.\n    raise NotImplementedError(\"Implement format_shift_report in Week 08\")\n\n\ndef run_pipeline(csv_path, output_png, config):\n    \"\"\"Coordinate all conveyor analysis stages cleanly without duplicating math.\"\"\"\n    # TODO (Weeks 03-11): Connect stages in order and return summary string.\n    raise NotImplementedError(\"Wire stages in run_pipeline\")\n\n\nif __name__ == \"__main__\":\n    # TODO (Week 11): Set input/output file paths from CONFIG and call run_pipeline().\n    # Optional extension: add CLI flags with argparse.\n    print(\"Starter skeleton loaded. Implement stages week by week.\")\n\n# --- PyQuest Entry Point ---\ndef run_step(dataset):\n    \"\"\"Entry point invoked by PyQuest Project Lab on your variant dataset.\"\"\"\n    # TODO: Implement and return the output dict for your active weekly milestone step.\n    raise NotImplementedError(\"Implement run_step(dataset) for your current project step\")\n",
    "outputSchema": {
      "w03_plan": [
        {
          "key": "stage_count",
          "type": "int",
          "desc": "Total number of pure pipeline stage functions"
        },
        {
          "key": "leaf_stages",
          "type": "list[str]",
          "desc": "Sorted stage names with zero incoming dependencies"
        },
        {
          "key": "orchestrator",
          "type": "str",
          "desc": "Top-level orchestrator function name (run_pipeline)"
        },
        {
          "key": "has_cycle",
          "type": "bool",
          "desc": "True if a cyclic dependency edge exists in dataset.edges"
        },
        {
          "key": "topo_order",
          "type": "list[str]",
          "desc": "Lexicographic topological order of stages ([] if cyclic)"
        }
      ],
      "w05_clean": [
        {
          "key": "total_rows",
          "type": "int",
          "desc": "Raw PLC CSV rows"
        },
        {
          "key": "valid_count",
          "type": "int",
          "desc": "Clean rows passing beam, zone, speed, load, and time checks"
        },
        {
          "key": "rejected_count",
          "type": "int",
          "desc": "Total rejected rows"
        },
        {
          "key": "parse_error_count",
          "type": "int",
          "desc": "Rows failing numeric or binary beam parsing"
        },
        {
          "key": "range_error_count",
          "type": "int",
          "desc": "Rows failing zone, belt speed, load, or timestamp order checks"
        },
        {
          "key": "mean_clean_belt_mps",
          "type": "float",
          "desc": "Mean belt_mps across clean rows (4dp)"
        }
      ],
      "w07_numpy_plot": [
        {
          "key": "valid_count",
          "type": "int",
          "desc": "Clean conveyor rows"
        },
        {
          "key": "rejected_count",
          "type": "int",
          "desc": "Rejected rows"
        },
        {
          "key": "entry_parcels",
          "type": "int",
          "desc": "Total 0->1 entry_beam rising edges across zones"
        },
        {
          "key": "exit_parcels",
          "type": "int",
          "desc": "Total 0->1 exit_beam rising edges across zones"
        },
        {
          "key": "jam_count",
          "type": "int",
          "desc": "Detected jam intervals with duration >= jam_block_s"
        },
        {
          "key": "total_downtime_s",
          "type": "float",
          "desc": "Sum of jam interval durations in seconds (4dp)"
        },
        {
          "key": "availability_pct",
          "type": "float",
          "desc": "Shift availability percentage (4dp)"
        }
      ],
      "w09_tests": [
        {
          "key": "cases_total",
          "type": "int",
          "desc": "Total edge-case tests evaluated from dataset.cases"
        },
        {
          "key": "cases_passed",
          "type": "int",
          "desc": "Number of assertion/invariant cases that pass"
        },
        {
          "key": "invariants_ok",
          "type": "bool",
          "desc": "True when all stage invariants hold across all cases"
        },
        {
          "key": "corrupt_caught",
          "type": "int",
          "desc": "Total corrupt or invalid records caught across test cases"
        },
        {
          "key": "boundary_metric",
          "type": "float",
          "desc": "Shift availability availability_pct (%) on the 'zero_jam' case (4dp)"
        }
      ],
      "w10_modules": [
        {
          "key": "valid_count",
          "type": "int",
          "desc": "Valid cleaned records/runs on the scaled multi-batch log"
        },
        {
          "key": "rejected_count",
          "type": "int",
          "desc": "Rejected corrupt records/runs on the scaled log"
        },
        {
          "key": "module_count",
          "type": "int",
          "desc": "Number of src/ modules listed in dataset.modules"
        },
        {
          "key": "loop_numpy_match",
          "type": "bool",
          "desc": "True if loop and NumPy metrics match within 1e-6"
        },
        {
          "key": "primary_metric",
          "type": "float",
          "desc": "Shift availability availability_pct (%) on the scaled log (4dp)"
        }
      ],
      "w12_extend": [
        {
          "key": "valid_count",
          "type": "int",
          "desc": "Clean conveyor rows"
        },
        {
          "key": "rejected_count",
          "type": "int",
          "desc": "Rejected rows"
        },
        {
          "key": "entry_parcels",
          "type": "int",
          "desc": "Total entry parcels"
        },
        {
          "key": "exit_parcels",
          "type": "int",
          "desc": "Total exit parcels"
        },
        {
          "key": "jam_count",
          "type": "int",
          "desc": "Jam intervals under active jam_block_s threshold"
        },
        {
          "key": "total_downtime_s",
          "type": "float",
          "desc": "Total downtime in seconds (4dp)"
        },
        {
          "key": "availability_pct",
          "type": "float",
          "desc": "Shift availability percentage (4dp)"
        },
        {
          "key": "longest_jam_s",
          "type": "float",
          "desc": "Longest single jam duration in seconds (4dp)"
        },
        {
          "key": "wip_discrepancy",
          "type": "int",
          "desc": "entry_parcels minus exit_parcels"
        }
      ]
    },
    "steps": [
      {
        "step_id": "w03_plan",
        "label": "Week 3: Decomposition plan",
        "week": 3,
        "due_week": 3,
        "order_idx": 1,
        "prompt": "Week 03 · Decomposition plan Break the detector into 7 focused, testable pipeline stages (read_conveyor_csv, clean_conveyor_rows, count_beam_edges, detect_jam_intervals, compute_throughput_metrics, plot_conveyor_status, format_shift_report) with contracts and a dependency diagram wired by a thin run_pipeline(). (In PyQuest w03_plan, follow the 4-step iterative dependency-order recipe in the starter comments.)",
        "outputKeys": [
          {
            "key": "stage_count",
            "type": "int",
            "desc": "Total number of pure pipeline stage functions"
          },
          {
            "key": "leaf_stages",
            "type": "list[str]",
            "desc": "Sorted stage names with zero incoming dependencies"
          },
          {
            "key": "orchestrator",
            "type": "str",
            "desc": "Top-level orchestrator function name (run_pipeline)"
          },
          {
            "key": "has_cycle",
            "type": "bool",
            "desc": "True if a cyclic dependency edge exists in dataset.edges"
          },
          {
            "key": "topo_order",
            "type": "list[str]",
            "desc": "Lexicographic topological order of stages ([] if cyclic)"
          }
        ],
        "starterCode": "\"\"\"CP2 Project 06: Conveyor Throughput and Jam Detector\nMilestone: w03_plan — Week 3: Decomposition plan\nStarter skeleton only — implement your pipeline functions and return all required keys.\n\"\"\"\n\n# Target pipeline stages: read_conveyor_csv, clean_conveyor_rows, count_beam_edges, detect_jam_intervals, compute_throughput_metrics, plot_conveyor_status, format_shift_report\n# Dataset keys: dataset[\"stages\"] (list of names), dataset[\"edges\"] (list of [src, dst] pairs), dataset[\"orchestrator\"]\n# 4-step dependency-order recipe (no graph library needed):\n#   1. Count incoming edges (in-degree) for every stage in dataset[\"stages\"].\n#   2. leaf_stages = sorted list of stages with in-degree == 0.\n#   3. Repeatedly pick the alphabetically first ready stage (in-degree == 0), append to topo_order,\n#      and subtract 1 from the in-degree of each stage it feeds.\n#   4. If len(topo_order) < len(stages): has_cycle = True and topo_order = []; else has_cycle = False.\n\ndef run_step(dataset):\n    \"\"\"Run w03_plan on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w03_plan): Replace None values with your computed results.\n    return {\n        \"stage_count\": None,  # int: Total number of pure pipeline stage functions\n        \"leaf_stages\": None,  # list[str]: Sorted stage names with zero incoming dependencies\n        \"orchestrator\": None,  # str: Top-level orchestrator function name (run_pipeline)\n        \"has_cycle\": None,  # bool: True if a cyclic dependency edge exists in dataset.edges\n        \"topo_order\": None,  # list[str]: Lexicographic topological order of stages ([] if cyclic)\n    }\n"
      },
      {
        "step_id": "w05_clean",
        "label": "Weeks 5–6: Read, validate, and clean",
        "week": 5,
        "due_week": 6,
        "order_idx": 2,
        "prompt": "Weeks 05–06 · Read, validate, and clean Validate all 6 CSV columns, reject non-binary beam flags (must be 0 or 1), filter negative belt speed or impossible motor load (0..150%), validate zone IDs (Z1, Z2, Z3), and drop duplicate or backward timestamps.",
        "outputKeys": [
          {
            "key": "total_rows",
            "type": "int",
            "desc": "Raw PLC CSV rows"
          },
          {
            "key": "valid_count",
            "type": "int",
            "desc": "Clean rows passing beam, zone, speed, load, and time checks"
          },
          {
            "key": "rejected_count",
            "type": "int",
            "desc": "Total rejected rows"
          },
          {
            "key": "parse_error_count",
            "type": "int",
            "desc": "Rows failing numeric or binary beam parsing"
          },
          {
            "key": "range_error_count",
            "type": "int",
            "desc": "Rows failing zone, belt speed, load, or timestamp order checks"
          },
          {
            "key": "mean_clean_belt_mps",
            "type": "float",
            "desc": "Mean belt_mps across clean rows (4dp)"
          }
        ],
        "starterCode": "\"\"\"CP2 Project 06: Conveyor Throughput and Jam Detector\nMilestone: w05_clean — Weeks 5–6: Read, validate, and clean\nStarter skeleton only — implement your pipeline functions and return all required keys.\n\"\"\"\n\nimport csv\nimport io\nimport numpy as np\n\n# Dataset keys: dataset[\"csv_text\"] (CSV string -> io.StringIO), dataset[\"config\"] (dict of limits)\n\ndef run_step(dataset):\n    \"\"\"Run w05_clean on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w05_clean): Replace None values with your computed results.\n    return {\n        \"total_rows\": None,  # int: Raw PLC CSV rows\n        \"valid_count\": None,  # int: Clean rows passing beam, zone, speed, load, and time checks\n        \"rejected_count\": None,  # int: Total rejected rows\n        \"parse_error_count\": None,  # int: Rows failing numeric or binary beam parsing\n        \"range_error_count\": None,  # int: Rows failing zone, belt speed, load, or timestamp order checks\n        \"mean_clean_belt_mps\": None,  # float: Mean belt_mps across clean rows (4dp)\n    }\n"
      },
      {
        "step_id": "w07_numpy_plot",
        "label": "Weeks 7–8: Compute with NumPy & plot with Matplotlib",
        "week": 7,
        "due_week": 8,
        "order_idx": 3,
        "prompt": "Weeks 07–08 · Compute with NumPy & plot with Matplotlib Required core: Detect 0 → 1 beam rising edges per zone with NumPy array slicing, isolate continuous jam runs and stall intervals (closing at EOF), calculate downtime and availability %, and save a two-panel Matplotlib PNG (belt speed/motor load + per-zone counts). (Optional extension: rolling 60 s throughput curve with shaded jam regions.)",
        "outputKeys": [
          {
            "key": "valid_count",
            "type": "int",
            "desc": "Clean conveyor rows"
          },
          {
            "key": "rejected_count",
            "type": "int",
            "desc": "Rejected rows"
          },
          {
            "key": "entry_parcels",
            "type": "int",
            "desc": "Total 0->1 entry_beam rising edges across zones"
          },
          {
            "key": "exit_parcels",
            "type": "int",
            "desc": "Total 0->1 exit_beam rising edges across zones"
          },
          {
            "key": "jam_count",
            "type": "int",
            "desc": "Detected jam intervals with duration >= jam_block_s"
          },
          {
            "key": "total_downtime_s",
            "type": "float",
            "desc": "Sum of jam interval durations in seconds (4dp)"
          },
          {
            "key": "availability_pct",
            "type": "float",
            "desc": "Shift availability percentage (4dp)"
          }
        ],
        "starterCode": "\"\"\"CP2 Project 06: Conveyor Throughput and Jam Detector\nMilestone: w07_numpy_plot — Weeks 7–8: Compute with NumPy & plot with Matplotlib\nStarter skeleton only — implement your pipeline functions and return all required keys.\n\"\"\"\n\nimport csv\nimport io\nimport numpy as np\n\n# Dataset keys: dataset[\"csv_text\"] (CSV string -> io.StringIO), dataset[\"config\"] (dict of limits)\n# Rising edges (per zone, prev=0 before row 0): count prev==0 and beam==1\n# Jammed row: entry_beam==1 or (belt_mps<=stall_speed_mps and motor_load_pct>=stall_load_pct); run dur = last_jammed_ts - first_jammed_ts (close at EOF)\n\ndef run_step(dataset):\n    \"\"\"Run w07_numpy_plot on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w07_numpy_plot): Replace None values with your computed results.\n    return {\n        \"valid_count\": None,  # int: Clean conveyor rows\n        \"rejected_count\": None,  # int: Rejected rows\n        \"entry_parcels\": None,  # int: Total 0->1 entry_beam rising edges across zones\n        \"exit_parcels\": None,  # int: Total 0->1 exit_beam rising edges across zones\n        \"jam_count\": None,  # int: Detected jam intervals with duration >= jam_block_s\n        \"total_downtime_s\": None,  # float: Sum of jam interval durations in seconds (4dp)\n        \"availability_pct\": None,  # float: Shift availability percentage (4dp)\n    }\n"
      },
      {
        "step_id": "w09_tests",
        "label": "Week 9: assert unit & invariant tests",
        "week": 9,
        "due_week": 9,
        "order_idx": 4,
        "prompt": "Week 09 · assert unit & invariant tests Write assert tests verifying that a parcel holding a beam at 1 across 3 consecutive samples counts as exactly 1 parcel (not 3), a beam that stays blocked until the very last row still closes its jam interval cleanly, and zero-jam logs give 100.0% availability.",
        "outputKeys": [
          {
            "key": "cases_total",
            "type": "int",
            "desc": "Total edge-case tests evaluated from dataset.cases"
          },
          {
            "key": "cases_passed",
            "type": "int",
            "desc": "Number of assertion/invariant cases that pass"
          },
          {
            "key": "invariants_ok",
            "type": "bool",
            "desc": "True when all stage invariants hold across all cases"
          },
          {
            "key": "corrupt_caught",
            "type": "int",
            "desc": "Total corrupt or invalid records caught across test cases"
          },
          {
            "key": "boundary_metric",
            "type": "float",
            "desc": "Shift availability availability_pct (%) on the 'zero_jam' case (4dp)"
          }
        ],
        "starterCode": "\"\"\"CP2 Project 06: Conveyor Throughput and Jam Detector\nMilestone: w09_tests — Week 9: assert unit & invariant tests\nStarter skeleton only — implement your pipeline functions and return all required keys.\n\"\"\"\n\nimport csv\nimport io\nimport numpy as np\n\n# Dataset keys: dataset[\"cases\"] (list of test case dicts), dataset[\"config\"]\n\ndef run_step(dataset):\n    \"\"\"Run w09_tests on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w09_tests): Replace None values with your computed results.\n    return {\n        \"cases_total\": None,  # int: Total edge-case tests evaluated from dataset.cases\n        \"cases_passed\": None,  # int: Number of assertion/invariant cases that pass\n        \"invariants_ok\": None,  # bool: True when all stage invariants hold across all cases\n        \"corrupt_caught\": None,  # int: Total corrupt or invalid records caught across test cases\n        \"boundary_metric\": None,  # float: Shift availability availability_pct (%) on the 'zero_jam' case (4dp)\n    }\n"
      },
      {
        "step_id": "w10_modules",
        "label": "Weeks 10–11: Measure speed & split into modules",
        "week": 10,
        "due_week": 11,
        "order_idx": 5,
        "prompt": "Weeks 10–11 · Measure speed & split into modules Profile each stage with time.perf_counter() (compare loop vs NumPy edge counting on a long shift). Split functions cleanly into src/ modules with an if __name__ == \"__main__\": guard.",
        "outputKeys": [
          {
            "key": "valid_count",
            "type": "int",
            "desc": "Valid cleaned records/runs on the scaled multi-batch log"
          },
          {
            "key": "rejected_count",
            "type": "int",
            "desc": "Rejected corrupt records/runs on the scaled log"
          },
          {
            "key": "module_count",
            "type": "int",
            "desc": "Number of src/ modules listed in dataset.modules"
          },
          {
            "key": "loop_numpy_match",
            "type": "bool",
            "desc": "True if loop and NumPy metrics match within 1e-6"
          },
          {
            "key": "primary_metric",
            "type": "float",
            "desc": "Shift availability availability_pct (%) on the scaled log (4dp)"
          }
        ],
        "starterCode": "\"\"\"CP2 Project 06: Conveyor Throughput and Jam Detector\nMilestone: w10_modules — Weeks 10–11: Measure speed & split into modules\nStarter skeleton only — implement your pipeline functions and return all required keys.\n\"\"\"\n\nimport csv\nimport io\nimport numpy as np\n\n# Dataset keys: dataset[\"csv_text\"], dataset[\"config\"], dataset[\"modules\"] (list of src/ module names)\n\ndef run_step(dataset):\n    \"\"\"Run w10_modules on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w10_modules): Replace None values with your computed results.\n    return {\n        \"valid_count\": None,  # int: Valid cleaned records/runs on the scaled multi-batch log\n        \"rejected_count\": None,  # int: Rejected corrupt records/runs on the scaled log\n        \"module_count\": None,  # int: Number of src/ modules listed in dataset.modules\n        \"loop_numpy_match\": None,  # bool: True if loop and NumPy metrics match within 1e-6\n        \"primary_metric\": None,  # float: Shift availability availability_pct (%) on the scaled log (4dp)\n    }\n"
      },
      {
        "step_id": "w12_extend",
        "label": "Weeks 12–14: Extend & final live presentation",
        "week": 12,
        "due_week": 14,
        "order_idx": 6,
        "prompt": "Weeks 12–14 · Extend & final live presentation Required core: Extend the detector with longest_jam_s, wip_discrepancy (entry_parcels - exit_parcels), and configurable CONFIG thresholds. (Optional extension: per-zone comparison table, optional parcel-weight column, or CLI flags --jam-seconds, --zone.) Present and run live on an unseen shift log in Week 14 with one live change.",
        "outputKeys": [
          {
            "key": "valid_count",
            "type": "int",
            "desc": "Clean conveyor rows"
          },
          {
            "key": "rejected_count",
            "type": "int",
            "desc": "Rejected rows"
          },
          {
            "key": "entry_parcels",
            "type": "int",
            "desc": "Total entry parcels"
          },
          {
            "key": "exit_parcels",
            "type": "int",
            "desc": "Total exit parcels"
          },
          {
            "key": "jam_count",
            "type": "int",
            "desc": "Jam intervals under active jam_block_s threshold"
          },
          {
            "key": "total_downtime_s",
            "type": "float",
            "desc": "Total downtime in seconds (4dp)"
          },
          {
            "key": "availability_pct",
            "type": "float",
            "desc": "Shift availability percentage (4dp)"
          },
          {
            "key": "longest_jam_s",
            "type": "float",
            "desc": "Longest single jam duration in seconds (4dp)"
          },
          {
            "key": "wip_discrepancy",
            "type": "int",
            "desc": "entry_parcels minus exit_parcels"
          }
        ],
        "starterCode": "\"\"\"CP2 Project 06: Conveyor Throughput and Jam Detector\nMilestone: w12_extend — Weeks 12–14: Extend & final live presentation\nStarter skeleton only — implement your pipeline functions and return all required keys.\n\"\"\"\n\nimport csv\nimport io\nimport numpy as np\n\n# Dataset keys: dataset[\"csv_text\"] (CSV string -> io.StringIO), dataset[\"config\"] (dict of limits)\n# Rising edges (per zone, prev=0 before row 0): count prev==0 and beam==1\n# Jammed row: entry_beam==1 or (belt_mps<=stall_speed_mps and motor_load_pct>=stall_load_pct); run dur = last_jammed_ts - first_jammed_ts (close at EOF)\n\ndef run_step(dataset):\n    \"\"\"Run w12_extend on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w12_extend): Replace None values with your computed results.\n    return {\n        \"valid_count\": None,  # int: Clean conveyor rows\n        \"rejected_count\": None,  # int: Rejected rows\n        \"entry_parcels\": None,  # int: Total entry parcels\n        \"exit_parcels\": None,  # int: Total exit parcels\n        \"jam_count\": None,  # int: Jam intervals under active jam_block_s threshold\n        \"total_downtime_s\": None,  # float: Total downtime in seconds (4dp)\n        \"availability_pct\": None,  # float: Shift availability percentage (4dp)\n        \"longest_jam_s\": None,  # float: Longest single jam duration in seconds (4dp)\n        \"wip_discrepancy\": None,  # int: entry_parcels minus exit_parcels\n    }\n"
      }
    ],
    "stages": [
      "read_conveyor_csv",
      "clean_conveyor_rows",
      "count_beam_edges",
      "detect_jam_intervals",
      "compute_throughput_metrics",
      "plot_conveyor_status",
      "format_shift_report"
    ]
  },
  {
    "slug": "greenhouse-log",
    "practiceConfig": {"min_temp_c": -15.0, "max_temp_c": 65.0, "max_par": 2500.0, "day_par_threshold": 20.0, "vpd_warn_kpa": 1.6},
    "practiceBoundary": {"name": "vpd_100rh", "data": {"bay": "BAY-NORTH-2", "setpoints": {"temp_min": 18.0, "temp_max": 26.0, "rh_min": 55.0, "rh_max": 75.0}, "records": [{"ts": "2026-04-12T12:00", "temp_c": 22, "rh_pct": 100, "soil_pct": 40, "par": 250, "fan": 0, "mist": 0, "heater": 0}]}},
    "number": 7,
    "title": "Greenhouse Controller Log Analyzer",
    "course_id": "cp2",
    "summary": "Build a JSON data pipeline that validates greenhouse climate and relay logs, computes vapor pressure deficit (VPD) using the provided Tetens Formula Card, checks comfort compliance and heater+fan conflicts, and plots a dashboard.",
    "websiteUrl": "../../spring/cp2/projects/greenhouse-log.html",
    "inputFormat": "JSON",
    "chips": [
      "Input: JSON",
      "7 pipeline functions",
      "NumPy + Matplotlib",
      "Graded in PyQuest"
    ],
    "publicSample": "{\n  \"bay\": \"BAY-NORTH-2\",\n  \"setpoints\": {\"temp_min\": 18.0, \"temp_max\": 26.0, \"rh_min\": 55.0, \"rh_max\": 75.0},\n  \"records\": [\n    {\"ts\": \"2026-04-12T06:00\", \"temp_c\": 16.8, \"rh_pct\": 78.0, \"soil_pct\": 44.0, \"par\": 15,   \"fan\": 0, \"mist\": 0, \"heater\": 1},\n    {\"ts\": \"2026-04-12T06:10\", \"temp_c\": 18.2, \"rh_pct\": 73.5, \"soil_pct\": 43.8, \"par\": 45,   \"fan\": 0, \"mist\": 0, \"heater\": 1},\n    {\"ts\": \"2026-04-12T06:20\", \"temp_c\": 19.6, \"rh_pct\": 70.0, \"soil_pct\": 43.5, \"par\": 120,  \"fan\": 0, \"mist\": 0, \"heater\": 0},\n    {\"ts\": \"2026-04-12T08:00\", \"temp_c\": 22.4, \"rh_pct\": 64.0, \"soil_pct\": 42.9, \"par\": 410,  \"fan\": 0, \"mist\": 0, \"heater\": 0},\n    {\"ts\": \"2026-04-12T10:00\", \"temp_c\": 25.8, \"rh_pct\": 58.0, \"soil_pct\": 41.2, \"par\": 780,  \"fan\": 1, \"mist\": 0, \"heater\": 0},\n    {\"ts\": \"2026-04-12T10:10\", \"temp_c\": 26.5, \"rh_pct\": 115.0,\"soil_pct\": 41.0, \"par\": 810,  \"fan\": 1, \"mist\": 0, \"heater\": 0},\n    {\"ts\": \"2026-04-12T12:00\", \"temp_c\": 28.1, \"rh_pct\": 49.0, \"soil_pct\": 39.5, \"par\": 1120, \"fan\": 1, \"mist\": 1, \"heater\": 0},\n    {\"ts\": \"2026-04-12T12:10\", \"temp_c\": 27.2, \"rh_pct\": 53.0, \"soil_pct\": 40.1, \"par\": 1090, \"fan\": 1, \"mist\": 1, \"heater\": 1},\n    {\"ts\": \"2026-04-12T14:00\", \"temp_c\": 25.4, \"rh_pct\": 61.0, \"soil_pct\": 40.8, \"par\": 930,  \"fan\": 1, \"mist\": 0, \"heater\": 0},\n    {\"ts\": \"2026-04-12T16:00\", \"temp_c\": null, \"rh_pct\": 63.0, \"soil_pct\": 41.0, \"par\": 510,  \"fan\": 0, \"mist\": 0, \"heater\": 0},\n    {\"ts\": \"2026-04-12T18:00\", \"temp_c\": 21.5, \"rh_pct\": 67.0, \"soil_pct\": 41.5, \"par\": 95,   \"fan\": 2, \"mist\": 0, \"heater\": 0},\n    {\"ts\": \"2026-04-12T20:00\", \"temp_c\": 18.9, \"rh_pct\": 72.0, \"soil_pct\": 42.0, \"par\": 0,    \"fan\": 0, \"mist\": 0, \"heater\": 0}\n  ]\n}",
    "starterCode": "\"\"\"CP2 Project 07: Greenhouse Controller Log Analyzer (starter skeleton).\"\"\"\n\nimport json\nimport numpy as np\nimport matplotlib.pyplot as plt\n\nREQUIRED_TOP_KEYS = (\"bay\", \"setpoints\", \"records\")\nREQUIRED_RECORD_KEYS = (\n    \"ts\", \"temp_c\", \"rh_pct\", \"soil_pct\", \"par\", \"fan\", \"mist\", \"heater\",\n)\n\nCONFIG = {\n    \"min_temp_c\": -15.0,\n    \"max_temp_c\": 65.0,\n    \"max_par\": 2500.0,\n    \"day_par_threshold\": 20.0,\n    \"vpd_warn_kpa\": 1.6,\n}\n\n\ndef read_greenhouse_json(json_path):\n    \"\"\"Load greenhouse JSON file and validate REQUIRED_TOP_KEYS.\"\"\"\n    # TODO (Week 05): Read JSON and raise ValueError if schema is invalid.\n    raise NotImplementedError(\"Implement read_greenhouse_json in Week 05\")\n\n\ndef clean_climate_records(raw_records, config):\n    \"\"\"Filter corrupt sensor readings and non-binary relays without mutating.\n\n    Returns:\n        Tuple (clean_records, rejected_counts_by_reason).\n    \"\"\"\n    # TODO (Weeks 05-06): Validate keys, bounds, and strict 0/1 int relays.\n    raise NotImplementedError(\"Implement clean_climate_records in Weeks 05-06\")\n\n\ndef compute_vpd_series(clean_records):\n    \"\"\"Compute Vapor Pressure Deficit (kPa) with NumPy Tetens formula.\n\n    Formula: es = 0.6108 * np.exp((17.27 * T) / (T + 237.3))\n             vpd = es * (1.0 - RH / 100.0)\n    \"\"\"\n    # TODO (Week 07): Vectorize Tetens formula over clean_records.\n    raise NotImplementedError(\"Implement compute_vpd_series in Week 07\")\n\n\ndef compute_band_compliance(clean_records, setpoints, vpd_kpa):\n    \"\"\"Compute % time in temp band, RH band, both bands, and mean/max VPD.\"\"\"\n    # TODO (Week 07): Use NumPy boolean masks; handle empty record list safely.\n    raise NotImplementedError(\"Implement compute_band_compliance in Week 07\")\n\n\ndef analyze_actuator_duty(clean_records):\n    \"\"\"Compute duty cycle %, toggle counts per actuator, and heater+fan conflicts.\"\"\"\n    # TODO (Week 07): Calculate on-fractions, state transitions, conflict count.\n    raise NotImplementedError(\"Implement analyze_actuator_duty in Week 07\")\n\n\ndef plot_climate_dashboard(clean_records, setpoints, actuator_stats, output_png):\n    \"\"\"Save 2-panel dashboard: Temp/RH time series and actuator duty bars.\"\"\"\n    # TODO (Week 08): Plot time series and duty bar chart with labels and grid.\n    raise NotImplementedError(\"Implement plot_climate_dashboard in Week 08\")\n\n\ndef write_greenhouse_report(bay, compliance, actuator_stats, rejected):\n    \"\"\"Format a plain-text greenhouse climate and actuator report.\"\"\"\n    # TODO (Week 08): Summarize comfort compliance, VPD, conflicts, rejections.\n    raise NotImplementedError(\"Implement write_greenhouse_report in Week 08\")\n\n\ndef run_pipeline(json_path, output_png, config):\n    \"\"\"Coordinate all greenhouse analysis stages cleanly without duplicating math.\"\"\"\n    # TODO (Weeks 03-11): Connect stages without embedding domain logic here.\n    raise NotImplementedError(\"Wire stages in run_pipeline\")\n\n\nif __name__ == \"__main__\":\n    # TODO (Week 11): Set input/output file paths from CONFIG and call run_pipeline().\n    # Optional extension: add CLI flags with argparse.\n    print(\"Starter skeleton loaded. Implement stages week by week.\")\n\n# --- PyQuest Entry Point ---\ndef run_step(dataset):\n    \"\"\"Entry point invoked by PyQuest Project Lab on your variant dataset.\"\"\"\n    # TODO: Implement and return the output dict for your active weekly milestone step.\n    raise NotImplementedError(\"Implement run_step(dataset) for your current project step\")\n",
    "outputSchema": {
      "w03_plan": [
        {
          "key": "stage_count",
          "type": "int",
          "desc": "Total number of pure pipeline stage functions"
        },
        {
          "key": "leaf_stages",
          "type": "list[str]",
          "desc": "Sorted stage names with zero incoming dependencies"
        },
        {
          "key": "orchestrator",
          "type": "str",
          "desc": "Top-level orchestrator function name (run_pipeline)"
        },
        {
          "key": "has_cycle",
          "type": "bool",
          "desc": "True if a cyclic dependency edge exists in dataset.edges"
        },
        {
          "key": "topo_order",
          "type": "list[str]",
          "desc": "Lexicographic topological order of stages ([] if cyclic)"
        }
      ],
      "w05_clean": [
        {
          "key": "total_rows",
          "type": "int",
          "desc": "Raw climate JSON records"
        },
        {
          "key": "valid_count",
          "type": "int",
          "desc": "Clean records passing sensor bounds and binary relay checks"
        },
        {
          "key": "rejected_count",
          "type": "int",
          "desc": "Total rejected records"
        },
        {
          "key": "parse_error_count",
          "type": "int",
          "desc": "Records with null/missing or non-numeric fields"
        },
        {
          "key": "range_error_count",
          "type": "int",
          "desc": "Records with out-of-range temp/rh/soil/par or non-binary relays"
        },
        {
          "key": "mean_clean_temp_c",
          "type": "float",
          "desc": "Mean canopy air temperature across clean records (4dp)"
        }
      ],
      "w07_numpy_plot": [
        {
          "key": "valid_count",
          "type": "int",
          "desc": "Clean climate records"
        },
        {
          "key": "rejected_count",
          "type": "int",
          "desc": "Rejected records"
        },
        {
          "key": "mean_vpd_kpa",
          "type": "float",
          "desc": "Mean Tetens vapor pressure deficit in kPa (4dp)"
        },
        {
          "key": "temp_compliance_pct",
          "type": "float",
          "desc": "Percent of clean records inside [temp_min, temp_max] (4dp)"
        },
        {
          "key": "rh_compliance_pct",
          "type": "float",
          "desc": "Percent of clean records inside [rh_min, rh_max] (4dp)"
        },
        {
          "key": "conflict_count",
          "type": "int",
          "desc": "Records where heater == 1 and fan == 1 simultaneously"
        },
        {
          "key": "total_toggles",
          "type": "int",
          "desc": "Total on/off state transitions across fan, mist, and heater"
        }
      ],
      "w09_tests": [
        {
          "key": "cases_total",
          "type": "int",
          "desc": "Total edge-case tests evaluated from dataset.cases"
        },
        {
          "key": "cases_passed",
          "type": "int",
          "desc": "Number of assertion/invariant cases that pass"
        },
        {
          "key": "invariants_ok",
          "type": "bool",
          "desc": "True when all stage invariants hold across all cases"
        },
        {
          "key": "corrupt_caught",
          "type": "int",
          "desc": "Total corrupt or invalid records caught across test cases"
        },
        {
          "key": "boundary_metric",
          "type": "float",
          "desc": "Mean VPD mean_vpd_kpa (kPa) on the 'vpd_100rh' case (4dp)"
        }
      ],
      "w10_modules": [
        {
          "key": "valid_count",
          "type": "int",
          "desc": "Valid cleaned records/runs on the scaled multi-batch log"
        },
        {
          "key": "rejected_count",
          "type": "int",
          "desc": "Rejected corrupt records/runs on the scaled log"
        },
        {
          "key": "module_count",
          "type": "int",
          "desc": "Number of src/ modules listed in dataset.modules"
        },
        {
          "key": "loop_numpy_match",
          "type": "bool",
          "desc": "True if loop and NumPy metrics match within 1e-6"
        },
        {
          "key": "primary_metric",
          "type": "float",
          "desc": "Mean VPD mean_vpd_kpa (kPa) on the scaled log (4dp)"
        }
      ],
      "w12_extend": [
        {
          "key": "valid_count",
          "type": "int",
          "desc": "Clean climate records"
        },
        {
          "key": "rejected_count",
          "type": "int",
          "desc": "Rejected records"
        },
        {
          "key": "mean_vpd_kpa",
          "type": "float",
          "desc": "Mean VPD in kPa (4dp)"
        },
        {
          "key": "temp_compliance_pct",
          "type": "float",
          "desc": "Temperature comfort compliance % under active bounds (4dp)"
        },
        {
          "key": "rh_compliance_pct",
          "type": "float",
          "desc": "Humidity comfort compliance % (4dp)"
        },
        {
          "key": "conflict_count",
          "type": "int",
          "desc": "Simultaneous heater + fan conflicts"
        },
        {
          "key": "total_toggles",
          "type": "int",
          "desc": "Total relay state toggles"
        },
        {
          "key": "day_mean_vpd_kpa",
          "type": "float",
          "desc": "Mean daytime VPD (par > day_par_threshold) in kPa (4dp)"
        },
        {
          "key": "night_mean_vpd_kpa",
          "type": "float",
          "desc": "Mean nighttime VPD (par <= day_par_threshold) in kPa (4dp)"
        }
      ]
    },
    "steps": [
      {
        "step_id": "w03_plan",
        "label": "Week 3: Decomposition plan",
        "week": 3,
        "due_week": 3,
        "order_idx": 1,
        "prompt": "Week 03 · Decomposition plan Decompose the analyzer into 7 focused, testable pipeline stages (read_greenhouse_json, clean_climate_records, compute_vpd_series, compute_band_compliance, analyze_actuator_duty, plot_climate_dashboard, write_greenhouse_report) with contracts and a dependency diagram wired by a thin run_pipeline(). (In PyQuest w03_plan, follow the 4-step iterative dependency-order recipe in the starter comments.)",
        "outputKeys": [
          {
            "key": "stage_count",
            "type": "int",
            "desc": "Total number of pure pipeline stage functions"
          },
          {
            "key": "leaf_stages",
            "type": "list[str]",
            "desc": "Sorted stage names with zero incoming dependencies"
          },
          {
            "key": "orchestrator",
            "type": "str",
            "desc": "Top-level orchestrator function name (run_pipeline)"
          },
          {
            "key": "has_cycle",
            "type": "bool",
            "desc": "True if a cyclic dependency edge exists in dataset.edges"
          },
          {
            "key": "topo_order",
            "type": "list[str]",
            "desc": "Lexicographic topological order of stages ([] if cyclic)"
          }
        ],
        "starterCode": "\"\"\"CP2 Project 07: Greenhouse Controller Log Analyzer\nMilestone: w03_plan — Week 3: Decomposition plan\nStarter skeleton only — implement your pipeline functions and return all required keys.\n\"\"\"\n\n# Target pipeline stages: read_greenhouse_json, clean_climate_records, compute_vpd_series, compute_band_compliance, analyze_actuator_duty, plot_climate_dashboard, write_greenhouse_report\n# Dataset keys: dataset[\"stages\"] (list of names), dataset[\"edges\"] (list of [src, dst] pairs), dataset[\"orchestrator\"]\n# 4-step dependency-order recipe (no graph library needed):\n#   1. Count incoming edges (in-degree) for every stage in dataset[\"stages\"].\n#   2. leaf_stages = sorted list of stages with in-degree == 0.\n#   3. Repeatedly pick the alphabetically first ready stage (in-degree == 0), append to topo_order,\n#      and subtract 1 from the in-degree of each stage it feeds.\n#   4. If len(topo_order) < len(stages): has_cycle = True and topo_order = []; else has_cycle = False.\n\ndef run_step(dataset):\n    \"\"\"Run w03_plan on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w03_plan): Replace None values with your computed results.\n    return {\n        \"stage_count\": None,  # int: Total number of pure pipeline stage functions\n        \"leaf_stages\": None,  # list[str]: Sorted stage names with zero incoming dependencies\n        \"orchestrator\": None,  # str: Top-level orchestrator function name (run_pipeline)\n        \"has_cycle\": None,  # bool: True if a cyclic dependency edge exists in dataset.edges\n        \"topo_order\": None,  # list[str]: Lexicographic topological order of stages ([] if cyclic)\n    }\n"
      },
      {
        "step_id": "w05_clean",
        "label": "Weeks 5–6: Read, validate, and clean",
        "week": 5,
        "due_week": 6,
        "order_idx": 2,
        "prompt": "Weeks 05–06 · Read, validate, and clean Load JSON and validate top-level metadata (bay, setpoints, records). Filter out-of-range temperature, humidity (0..100%), soil moisture (0..100%), negative PAR, missing timestamps, and non-binary relay flags (not in {0, 1}) without mutating raw input.",
        "outputKeys": [
          {
            "key": "total_rows",
            "type": "int",
            "desc": "Raw climate JSON records"
          },
          {
            "key": "valid_count",
            "type": "int",
            "desc": "Clean records passing sensor bounds and binary relay checks"
          },
          {
            "key": "rejected_count",
            "type": "int",
            "desc": "Total rejected records"
          },
          {
            "key": "parse_error_count",
            "type": "int",
            "desc": "Records with null/missing or non-numeric fields"
          },
          {
            "key": "range_error_count",
            "type": "int",
            "desc": "Records with out-of-range temp/rh/soil/par or non-binary relays"
          },
          {
            "key": "mean_clean_temp_c",
            "type": "float",
            "desc": "Mean canopy air temperature across clean records (4dp)"
          }
        ],
        "starterCode": "\"\"\"CP2 Project 07: Greenhouse Controller Log Analyzer\nMilestone: w05_clean — Weeks 5–6: Read, validate, and clean\nStarter skeleton only — implement your pipeline functions and return all required keys.\n\"\"\"\n\nimport numpy as np\n\n# Dataset keys: dataset[\"data\"] (parsed JSON dict), dataset[\"config\"] (dict of limits)\n# Tetens VPD: es = 0.6108 * np.exp((17.27 * temp_c) / (temp_c + 237.3)); vpd = es * (1.0 - rh_pct / 100.0)\n# Relays: check type(v) is int and v in (0, 1); conflict = (heater==1 and fan==1); toggles = sum(a[i] != a[i-1]) across fan/mist/heater\n\ndef run_step(dataset):\n    \"\"\"Run w05_clean on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w05_clean): Replace None values with your computed results.\n    return {\n        \"total_rows\": None,  # int: Raw climate JSON records\n        \"valid_count\": None,  # int: Clean records passing sensor bounds and binary relay checks\n        \"rejected_count\": None,  # int: Total rejected records\n        \"parse_error_count\": None,  # int: Records with null/missing or non-numeric fields\n        \"range_error_count\": None,  # int: Records with out-of-range temp/rh/soil/par or non-binary relays\n        \"mean_clean_temp_c\": None,  # float: Mean canopy air temperature across clean records (4dp)\n    }\n"
      },
      {
        "step_id": "w07_numpy_plot",
        "label": "Weeks 7–8: Compute with NumPy & plot with Matplotlib",
        "week": 7,
        "due_week": 8,
        "order_idx": 3,
        "prompt": "Weeks 07–08 · Compute with NumPy & plot with Matplotlib Required core: Vectorize Tetens VPD computation using the Formula Card, comfort-band boolean masks, actuator duty cycles, state-change toggle counts, and heater+fan conflict counts with NumPy. Save a two-panel Matplotlib PNG with axis units, grid, and legend. (Optional extension: shaded target band via axhspan.)",
        "outputKeys": [
          {
            "key": "valid_count",
            "type": "int",
            "desc": "Clean climate records"
          },
          {
            "key": "rejected_count",
            "type": "int",
            "desc": "Rejected records"
          },
          {
            "key": "mean_vpd_kpa",
            "type": "float",
            "desc": "Mean Tetens vapor pressure deficit in kPa (4dp)"
          },
          {
            "key": "temp_compliance_pct",
            "type": "float",
            "desc": "Percent of clean records inside [temp_min, temp_max] (4dp)"
          },
          {
            "key": "rh_compliance_pct",
            "type": "float",
            "desc": "Percent of clean records inside [rh_min, rh_max] (4dp)"
          },
          {
            "key": "conflict_count",
            "type": "int",
            "desc": "Records where heater == 1 and fan == 1 simultaneously"
          },
          {
            "key": "total_toggles",
            "type": "int",
            "desc": "Total on/off state transitions across fan, mist, and heater"
          }
        ],
        "starterCode": "\"\"\"CP2 Project 07: Greenhouse Controller Log Analyzer\nMilestone: w07_numpy_plot — Weeks 7–8: Compute with NumPy & plot with Matplotlib\nStarter skeleton only — implement your pipeline functions and return all required keys.\n\"\"\"\n\nimport numpy as np\n\n# Dataset keys: dataset[\"data\"] (parsed JSON dict), dataset[\"config\"] (dict of limits)\n# Tetens VPD: es = 0.6108 * np.exp((17.27 * temp_c) / (temp_c + 237.3)); vpd = es * (1.0 - rh_pct / 100.0)\n# Relays: check type(v) is int and v in (0, 1); conflict = (heater==1 and fan==1); toggles = sum(a[i] != a[i-1]) across fan/mist/heater\n\ndef run_step(dataset):\n    \"\"\"Run w07_numpy_plot on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w07_numpy_plot): Replace None values with your computed results.\n    return {\n        \"valid_count\": None,  # int: Clean climate records\n        \"rejected_count\": None,  # int: Rejected records\n        \"mean_vpd_kpa\": None,  # float: Mean Tetens vapor pressure deficit in kPa (4dp)\n        \"temp_compliance_pct\": None,  # float: Percent of clean records inside [temp_min, temp_max] (4dp)\n        \"rh_compliance_pct\": None,  # float: Percent of clean records inside [rh_min, rh_max] (4dp)\n        \"conflict_count\": None,  # int: Records where heater == 1 and fan == 1 simultaneously\n        \"total_toggles\": None,  # int: Total on/off state transitions across fan, mist, and heater\n    }\n"
      },
      {
        "step_id": "w09_tests",
        "label": "Week 9: assert unit & invariant tests",
        "week": 9,
        "due_week": 9,
        "order_idx": 4,
        "prompt": "Week 09 · assert unit & invariant tests Write assert tests checking VPD at 100% RH equals 0.0 kPa, VPD increases as RH drops at constant temperature, heater+fan conflict counts match hand-crafted logs, toggle counts catch rapid 0,1,0,1 chattering, and missing top-level keys raise ValueError.",
        "outputKeys": [
          {
            "key": "cases_total",
            "type": "int",
            "desc": "Total edge-case tests evaluated from dataset.cases"
          },
          {
            "key": "cases_passed",
            "type": "int",
            "desc": "Number of assertion/invariant cases that pass"
          },
          {
            "key": "invariants_ok",
            "type": "bool",
            "desc": "True when all stage invariants hold across all cases"
          },
          {
            "key": "corrupt_caught",
            "type": "int",
            "desc": "Total corrupt or invalid records caught across test cases"
          },
          {
            "key": "boundary_metric",
            "type": "float",
            "desc": "Mean VPD mean_vpd_kpa (kPa) on the 'vpd_100rh' case (4dp)"
          }
        ],
        "starterCode": "\"\"\"CP2 Project 07: Greenhouse Controller Log Analyzer\nMilestone: w09_tests — Week 9: assert unit & invariant tests\nStarter skeleton only — implement your pipeline functions and return all required keys.\n\"\"\"\n\nimport numpy as np\n\n# Dataset keys: dataset[\"cases\"] (list of test case dicts), dataset[\"config\"]\n\ndef run_step(dataset):\n    \"\"\"Run w09_tests on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w09_tests): Replace None values with your computed results.\n    return {\n        \"cases_total\": None,  # int: Total edge-case tests evaluated from dataset.cases\n        \"cases_passed\": None,  # int: Number of assertion/invariant cases that pass\n        \"invariants_ok\": None,  # bool: True when all stage invariants hold across all cases\n        \"corrupt_caught\": None,  # int: Total corrupt or invalid records caught across test cases\n        \"boundary_metric\": None,  # float: Mean VPD mean_vpd_kpa (kPa) on the 'vpd_100rh' case (4dp)\n    }\n"
      },
      {
        "step_id": "w10_modules",
        "label": "Weeks 10–11: Measure speed & split into modules",
        "week": 10,
        "due_week": 11,
        "order_idx": 5,
        "prompt": "Weeks 10–11 · Measure speed & split into modules Profile stages with time.perf_counter() on a multi-week climate capture (compare loop vs NumPy VPD computation). Split functions into clean src/ modules with an if __name__ == \"__main__\": entry point.",
        "outputKeys": [
          {
            "key": "valid_count",
            "type": "int",
            "desc": "Valid cleaned records/runs on the scaled multi-batch log"
          },
          {
            "key": "rejected_count",
            "type": "int",
            "desc": "Rejected corrupt records/runs on the scaled log"
          },
          {
            "key": "module_count",
            "type": "int",
            "desc": "Number of src/ modules listed in dataset.modules"
          },
          {
            "key": "loop_numpy_match",
            "type": "bool",
            "desc": "True if loop and NumPy metrics match within 1e-6"
          },
          {
            "key": "primary_metric",
            "type": "float",
            "desc": "Mean VPD mean_vpd_kpa (kPa) on the scaled log (4dp)"
          }
        ],
        "starterCode": "\"\"\"CP2 Project 07: Greenhouse Controller Log Analyzer\nMilestone: w10_modules — Weeks 10–11: Measure speed & split into modules\nStarter skeleton only — implement your pipeline functions and return all required keys.\n\"\"\"\n\nimport numpy as np\n\n# Dataset keys: dataset[\"data\"], dataset[\"config\"], dataset[\"modules\"] (list of src/ module names)\n\ndef run_step(dataset):\n    \"\"\"Run w10_modules on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w10_modules): Replace None values with your computed results.\n    return {\n        \"valid_count\": None,  # int: Valid cleaned records/runs on the scaled multi-batch log\n        \"rejected_count\": None,  # int: Rejected corrupt records/runs on the scaled log\n        \"module_count\": None,  # int: Number of src/ modules listed in dataset.modules\n        \"loop_numpy_match\": None,  # bool: True if loop and NumPy metrics match within 1e-6\n        \"primary_metric\": None,  # float: Mean VPD mean_vpd_kpa (kPa) on the scaled log (4dp)\n    }\n"
      },
      {
        "step_id": "w12_extend",
        "label": "Weeks 12–14: Extend & final live presentation",
        "week": 12,
        "due_week": 14,
        "order_idx": 6,
        "prompt": "Weeks 12–14 · Extend & final live presentation Required core: Extend the pipeline with daytime vs nighttime (par > day_par_threshold vs <= day_par_threshold) VPD split metrics and configurable setpoint overrides in CONFIG. (Optional extension: CO2 channel or CLI flags --temp-min, --temp-max.) Run live on an unseen bay log in Week 14 with one live change.",
        "outputKeys": [
          {
            "key": "valid_count",
            "type": "int",
            "desc": "Clean climate records"
          },
          {
            "key": "rejected_count",
            "type": "int",
            "desc": "Rejected records"
          },
          {
            "key": "mean_vpd_kpa",
            "type": "float",
            "desc": "Mean VPD in kPa (4dp)"
          },
          {
            "key": "temp_compliance_pct",
            "type": "float",
            "desc": "Temperature comfort compliance % under active bounds (4dp)"
          },
          {
            "key": "rh_compliance_pct",
            "type": "float",
            "desc": "Humidity comfort compliance % (4dp)"
          },
          {
            "key": "conflict_count",
            "type": "int",
            "desc": "Simultaneous heater + fan conflicts"
          },
          {
            "key": "total_toggles",
            "type": "int",
            "desc": "Total relay state toggles"
          },
          {
            "key": "day_mean_vpd_kpa",
            "type": "float",
            "desc": "Mean daytime VPD (par > day_par_threshold) in kPa (4dp)"
          },
          {
            "key": "night_mean_vpd_kpa",
            "type": "float",
            "desc": "Mean nighttime VPD (par <= day_par_threshold) in kPa (4dp)"
          }
        ],
        "starterCode": "\"\"\"CP2 Project 07: Greenhouse Controller Log Analyzer\nMilestone: w12_extend — Weeks 12–14: Extend & final live presentation\nStarter skeleton only — implement your pipeline functions and return all required keys.\n\"\"\"\n\nimport numpy as np\n\n# Dataset keys: dataset[\"data\"] (parsed JSON dict), dataset[\"config\"] (dict of limits)\n# Tetens VPD: es = 0.6108 * np.exp((17.27 * temp_c) / (temp_c + 237.3)); vpd = es * (1.0 - rh_pct / 100.0)\n# Relays: check type(v) is int and v in (0, 1); conflict = (heater==1 and fan==1); toggles = sum(a[i] != a[i-1]) across fan/mist/heater\n\ndef run_step(dataset):\n    \"\"\"Run w12_extend on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w12_extend): Replace None values with your computed results.\n    return {\n        \"valid_count\": None,  # int: Clean climate records\n        \"rejected_count\": None,  # int: Rejected records\n        \"mean_vpd_kpa\": None,  # float: Mean VPD in kPa (4dp)\n        \"temp_compliance_pct\": None,  # float: Temperature comfort compliance % under active bounds (4dp)\n        \"rh_compliance_pct\": None,  # float: Humidity comfort compliance % (4dp)\n        \"conflict_count\": None,  # int: Simultaneous heater + fan conflicts\n        \"total_toggles\": None,  # int: Total relay state toggles\n        \"day_mean_vpd_kpa\": None,  # float: Mean daytime VPD (par > day_par_threshold) in kPa (4dp)\n        \"night_mean_vpd_kpa\": None,  # float: Mean nighttime VPD (par <= day_par_threshold) in kPa (4dp)\n    }\n"
      }
    ],
    "stages": [
      "read_greenhouse_json",
      "clean_climate_records",
      "compute_vpd_series",
      "compute_band_compliance",
      "analyze_actuator_duty",
      "plot_climate_dashboard",
      "write_greenhouse_report"
    ]
  },
  {
    "slug": "imu-vibration",
    "practiceConfig": {"accel_rail_mps2": 160.0, "min_temp_c": -10.0, "max_temp_c": 140.0, "warning_rms_mps2": 4.5, "alert_rms_mps2": 8.0, "bearing_warn_c": 75.0, "apply_hann_window": false},
    "practiceBoundary": {"name": "severity_boundary", "csv_text": "sample_idx,t_s,ax_mps2,ay_mps2,az_mps2,bearing_temp_c\n0,0.0,4.5,0,9.81,41\n1,0.005,-4.5,0,9.81,41\n2,0.01,4.5,0,9.81,41\n3,0.015,-4.5,0,9.81,41\n4,0.02,4.5,0,9.81,41\n5,0.025,-4.5,0,9.81,41\n6,0.03,4.5,0,9.81,41\n7,0.035,-4.5,0,9.81,41"},
    "number": 8,
    "title": "IMU Vibration Report",
    "course_id": "cp2",
    "summary": "Build a signal-processing pipeline that validates 3-axis accelerometer CSV captures, removes DC gravity offset, computes X-axis RMS and dominant frequency using the provided 4-line NumPy FFT Formula Card, classifies severity (OK/WARNING/ALERT), and plots diagnostics.",
    "websiteUrl": "../../spring/cp2/projects/imu-vibration.html",
    "inputFormat": "CSV",
    "chips": [
      "Input: CSV",
      "7 pipeline functions",
      "NumPy FFT + Matplotlib",
      "Graded in PyQuest"
    ],
    "publicSample": "sample_idx,t_s,ax_mps2,ay_mps2,az_mps2,bearing_temp_c\n0,0.000,0.12,-0.08,9.84,42.1\n1,0.005,2.45,0.35,10.12,42.1\n2,0.010,3.82,0.52,10.28,42.2\n3,0.015,2.30,0.28,10.05,42.2\n4,0.020,-0.15,-0.12,9.78,42.2\n5,0.025,-2.55,-0.41,9.48,42.3\n6,0.030,-3.90,-0.55,9.32,42.3\n7,0.035,NaN,-0.30,9.55,42.3\n8,0.040,0.18,-0.05,9.82,42.4\n9,0.045,2.50,0.38,10.10,42.4\n10,0.050,245.00,0.50,10.25,42.4\n12,0.060,-0.10,-0.14,9.80,42.5\n13,0.065,-2.48,-0.39,9.50,42.5\n14,0.070,-3.84,-0.51,9.35,42.5\n15,0.075,-2.35,-0.29,9.58,42.6\n16,0.080,0.09,-0.06,9.81,42.6",
    "starterCode": "\"\"\"CP2 Project 08: IMU Vibration Report (starter skeleton).\"\"\"\n\nimport csv\nimport numpy as np\nimport matplotlib.pyplot as plt\n\nREQUIRED_COLUMNS = (\n    \"sample_idx\", \"t_s\", \"ax_mps2\", \"ay_mps2\", \"az_mps2\", \"bearing_temp_c\",\n)\n\nCONFIG = {\n    \"accel_rail_mps2\": 160.0,\n    \"min_temp_c\": -10.0,\n    \"max_temp_c\": 140.0,\n    \"warning_rms_mps2\": 4.5,\n    \"alert_rms_mps2\": 8.0,\n    \"bearing_warn_c\": 75.0,\n    \"apply_hann_window\": False,\n}\n\n\ndef read_imu_csv(csv_path):\n    \"\"\"Read raw IMU CSV rows and verify all REQUIRED_COLUMNS exist.\"\"\"\n    # TODO (Week 05): Read rows via csv.DictReader and check required columns.\n    raise NotImplementedError(\"Implement read_imu_csv in Week 05\")\n\n\ndef clean_imu_samples(raw_rows, config):\n    \"\"\"Validate rows, reject NaN/rail spikes, and count dropped sample gaps.\n\n    Returns:\n        Tuple (arrays_dict for t_s/ax/ay/az/temp, audit_counts_dict).\n    \"\"\"\n    # TODO (Weeks 05-06): Parse rows, check bounds/order, count packet gaps.\n    raise NotImplementedError(\"Implement clean_imu_samples in Weeks 05-06\")\n\n\ndef remove_dc_offset(arrays):\n    \"\"\"Return new dict with mean (gravity/DC) subtracted from ax, ay, az.\"\"\"\n    # TODO (Week 06): Subtract axis means without mutating caller arrays.\n    raise NotImplementedError(\"Implement remove_dc_offset in Week 06\")\n\n\ndef compute_time_domain_metrics(ac_arrays, config):\n    \"\"\"Compute X-axis RMS, crest factor (zero-RMS safe), and OK/WARNING/ALERT.\"\"\"\n    # TODO (Week 07): Vectorize rms_ax_mps2 and classify OK/WARNING/ALERT.\n    # Optional extension: per-axis peak-to-peak and 3-axis resultant RMS.\n    raise NotImplementedError(\"Implement compute_time_domain_metrics in Week 07\")\n\n\ndef compute_fft_spectrum(t_s, signal, apply_hann=False):\n    \"\"\"Compute single-sided FFT freqs (Hz), amplitudes, and dominant peak.\"\"\"\n    # TODO (Week 07): Check uniform sampling before estimating dt and using rfft/rfftfreq\n    # and skip index 0 (DC) when picking peak_freq_hz. Optional: apply_hann.\n    raise NotImplementedError(\"Implement compute_fft_spectrum in Week 07\")\n\n\ndef plot_vibration_report(ac_arrays, fft_result, metrics, output_png):\n    \"\"\"Save 2-panel chart: AC acceleration waveform and FFT amplitude spectrum.\"\"\"\n    # TODO (Week 08): Plot waveform + spectrum with peak annotation and units.\n    raise NotImplementedError(\"Implement plot_vibration_report in Week 08\")\n\n\ndef format_vibration_summary(metrics, fft_result, audit):\n    \"\"\"Format a plain-text machine vibration condition report.\"\"\"\n    # TODO (Week 08): Report severity (OK/WARNING/ALERT), RMS, peak Hz, gaps.\n    raise NotImplementedError(\"Implement format_vibration_summary in Week 08\")\n\n\ndef run_pipeline(csv_path, output_png, config):\n    \"\"\"Coordinate all IMU vibration analysis stages cleanly without duplicating math.\"\"\"\n    # TODO (Weeks 03-11): Connect stages cleanly and return report string.\n    raise NotImplementedError(\"Wire stages in run_pipeline\")\n\n\nif __name__ == \"__main__\":\n    # TODO (Week 11): Set input/output file paths from CONFIG and call run_pipeline().\n    # Optional extension: add CLI flags with argparse.\n    print(\"Starter skeleton loaded. Implement stages week by week.\")\n\n# --- PyQuest Entry Point ---\ndef run_step(dataset):\n    \"\"\"Entry point invoked by PyQuest Project Lab on your variant dataset.\"\"\"\n    # TODO: Implement and return the output dict for your active weekly milestone step.\n    raise NotImplementedError(\"Implement run_step(dataset) for your current project step\")\n",
    "outputSchema": {
      "w03_plan": [
        {
          "key": "stage_count",
          "type": "int",
          "desc": "Total number of pure pipeline stage functions"
        },
        {
          "key": "leaf_stages",
          "type": "list[str]",
          "desc": "Sorted stage names with zero incoming dependencies"
        },
        {
          "key": "orchestrator",
          "type": "str",
          "desc": "Top-level orchestrator function name (run_pipeline)"
        },
        {
          "key": "has_cycle",
          "type": "bool",
          "desc": "True if a cyclic dependency edge exists in dataset.edges"
        },
        {
          "key": "topo_order",
          "type": "list[str]",
          "desc": "Lexicographic topological order of stages ([] if cyclic)"
        }
      ],
      "w05_clean": [
        {
          "key": "total_rows",
          "type": "int",
          "desc": "Raw IMU CSV rows"
        },
        {
          "key": "valid_count",
          "type": "int",
          "desc": "Clean samples passing finite, rail, temp, and monotonic checks"
        },
        {
          "key": "rejected_count",
          "type": "int",
          "desc": "Total rejected samples"
        },
        {
          "key": "parse_error_count",
          "type": "int",
          "desc": "Rows rejected for NaN/ERR/non-numeric cells"
        },
        {
          "key": "range_error_count",
          "type": "int",
          "desc": "Rows rejected for rail clipping (|a| > rail) or temp bounds"
        },
        {
          "key": "dropped_samples",
          "type": "int",
          "desc": "Missing sample_idx gaps across clean rows"
        }
      ],
      "w07_numpy_plot": [
        {
          "key": "valid_count",
          "type": "int",
          "desc": "Clean IMU samples"
        },
        {
          "key": "rejected_count",
          "type": "int",
          "desc": "Rejected rows"
        },
        {
          "key": "dropped_samples",
          "type": "int",
          "desc": "Missing sample_idx gap count"
        },
        {
          "key": "rms_ax_mps2",
          "type": "float",
          "desc": "DC-removed X-axis RMS acceleration in m/s² (4dp)"
        },
        {
          "key": "peak_freq_hz",
          "type": "float",
          "desc": "Dominant FFT frequency on X-axis in Hz (4dp)"
        },
        {
          "key": "peak_temp_c",
          "type": "float",
          "desc": "Peak bearing temperature in °C (4dp)"
        },
        {
          "key": "severity",
          "type": "str",
          "desc": "Vibration severity class: 'OK', 'WARNING', or 'ALERT'"
        }
      ],
      "w09_tests": [
        {
          "key": "cases_total",
          "type": "int",
          "desc": "Total edge-case tests evaluated from dataset.cases"
        },
        {
          "key": "cases_passed",
          "type": "int",
          "desc": "Number of assertion/invariant cases that pass"
        },
        {
          "key": "invariants_ok",
          "type": "bool",
          "desc": "True when all stage invariants hold across all cases"
        },
        {
          "key": "corrupt_caught",
          "type": "int",
          "desc": "Total corrupt or invalid records caught across test cases"
        },
        {
          "key": "boundary_metric",
          "type": "float",
          "desc": "DC-removed X-axis RMS rms_ax_mps2 (m/s²) on the 'severity_boundary' case (4dp)"
        }
      ],
      "w10_modules": [
        {
          "key": "valid_count",
          "type": "int",
          "desc": "Valid cleaned records/runs on the scaled multi-batch log"
        },
        {
          "key": "rejected_count",
          "type": "int",
          "desc": "Rejected corrupt records/runs on the scaled log"
        },
        {
          "key": "module_count",
          "type": "int",
          "desc": "Number of src/ modules listed in dataset.modules"
        },
        {
          "key": "loop_numpy_match",
          "type": "bool",
          "desc": "True if loop and NumPy metrics match within 1e-6"
        },
        {
          "key": "primary_metric",
          "type": "float",
          "desc": "DC-removed X-axis RMS rms_ax_mps2 (m/s²) on the scaled log (4dp)"
        }
      ],
      "w12_extend": [
        {
          "key": "valid_count",
          "type": "int",
          "desc": "Clean IMU samples"
        },
        {
          "key": "rejected_count",
          "type": "int",
          "desc": "Rejected rows"
        },
        {
          "key": "dropped_samples",
          "type": "int",
          "desc": "Dropped sample_idx gaps"
        },
        {
          "key": "rms_ax_mps2",
          "type": "float",
          "desc": "DC-removed X-axis RMS acceleration (4dp)"
        },
        {
          "key": "peak_freq_hz",
          "type": "float",
          "desc": "Dominant FFT frequency in Hz (4dp)"
        },
        {
          "key": "peak_temp_c",
          "type": "float",
          "desc": "Peak bearing temperature in °C (4dp)"
        },
        {
          "key": "severity",
          "type": "str",
          "desc": "Severity classification under active RMS thresholds"
        },
        {
          "key": "bearing_warn_count",
          "type": "int",
          "desc": "Clean samples with bearing_temp_c >= bearing_warn_c"
        },
        {
          "key": "crest_factor",
          "type": "float",
          "desc": "Peak |ax_ac| divided by rms_ax_mps2 (4dp)"
        }
      ]
    },
    "steps": [
      {
        "step_id": "w03_plan",
        "label": "Week 3: Decomposition plan",
        "week": 3,
        "due_week": 3,
        "order_idx": 1,
        "prompt": "Week 03 · Decomposition plan Decompose the pipeline into 7 focused, testable stages (read_imu_csv, clean_imu_samples, remove_dc_offset, compute_time_domain_metrics, compute_fft_spectrum, plot_vibration_report, format_vibration_summary) with I/O contracts and a dependency diagram wired by a thin run_pipeline(). (In PyQuest w03_plan, follow the 4-step iterative dependency-order recipe in the starter comments.)",
        "outputKeys": [
          {
            "key": "stage_count",
            "type": "int",
            "desc": "Total number of pure pipeline stage functions"
          },
          {
            "key": "leaf_stages",
            "type": "list[str]",
            "desc": "Sorted stage names with zero incoming dependencies"
          },
          {
            "key": "orchestrator",
            "type": "str",
            "desc": "Top-level orchestrator function name (run_pipeline)"
          },
          {
            "key": "has_cycle",
            "type": "bool",
            "desc": "True if a cyclic dependency edge exists in dataset.edges"
          },
          {
            "key": "topo_order",
            "type": "list[str]",
            "desc": "Lexicographic topological order of stages ([] if cyclic)"
          }
        ],
        "starterCode": "\"\"\"CP2 Project 08: IMU Vibration Report\nMilestone: w03_plan — Week 3: Decomposition plan\nStarter skeleton only — implement your pipeline functions and return all required keys.\n\"\"\"\n\n# Target pipeline stages: read_imu_csv, clean_imu_samples, remove_dc_offset, compute_time_domain_metrics, compute_fft_spectrum, plot_vibration_report, format_vibration_summary\n# Dataset keys: dataset[\"stages\"] (list of names), dataset[\"edges\"] (list of [src, dst] pairs), dataset[\"orchestrator\"]\n# 4-step dependency-order recipe (no graph library needed):\n#   1. Count incoming edges (in-degree) for every stage in dataset[\"stages\"].\n#   2. leaf_stages = sorted list of stages with in-degree == 0.\n#   3. Repeatedly pick the alphabetically first ready stage (in-degree == 0), append to topo_order,\n#      and subtract 1 from the in-degree of each stage it feeds.\n#   4. If len(topo_order) < len(stages): has_cycle = True and topo_order = []; else has_cycle = False.\n\ndef run_step(dataset):\n    \"\"\"Run w03_plan on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w03_plan): Replace None values with your computed results.\n    return {\n        \"stage_count\": None,  # int: Total number of pure pipeline stage functions\n        \"leaf_stages\": None,  # list[str]: Sorted stage names with zero incoming dependencies\n        \"orchestrator\": None,  # str: Top-level orchestrator function name (run_pipeline)\n        \"has_cycle\": None,  # bool: True if a cyclic dependency edge exists in dataset.edges\n        \"topo_order\": None,  # list[str]: Lexicographic topological order of stages ([] if cyclic)\n    }\n"
      },
      {
        "step_id": "w05_clean",
        "label": "Weeks 5–6: Read, validate, and clean",
        "week": 5,
        "due_week": 6,
        "order_idx": 2,
        "prompt": "Weeks 05–06 · Read, validate, and clean Verify all 6 CSV columns, reject NaN / ERR cells, reject saturated IMU rails (|a| > 160 m/s²) and impossible bearing temperatures, detect dropped sample indices, and compute DC-removed (zero-mean) AC acceleration arrays.",
        "outputKeys": [
          {
            "key": "total_rows",
            "type": "int",
            "desc": "Raw IMU CSV rows"
          },
          {
            "key": "valid_count",
            "type": "int",
            "desc": "Clean samples passing finite, rail, temp, and monotonic checks"
          },
          {
            "key": "rejected_count",
            "type": "int",
            "desc": "Total rejected samples"
          },
          {
            "key": "parse_error_count",
            "type": "int",
            "desc": "Rows rejected for NaN/ERR/non-numeric cells"
          },
          {
            "key": "range_error_count",
            "type": "int",
            "desc": "Rows rejected for rail clipping (|a| > rail) or temp bounds"
          },
          {
            "key": "dropped_samples",
            "type": "int",
            "desc": "Missing sample_idx gaps across clean rows"
          }
        ],
        "starterCode": "\"\"\"CP2 Project 08: IMU Vibration Report\nMilestone: w05_clean — Weeks 5–6: Read, validate, and clean\nStarter skeleton only — implement your pipeline functions and return all required keys.\n\"\"\"\n\nimport csv\nimport io\nimport numpy as np\n\n# Dataset keys: dataset[\"csv_text\"] (CSV string -> io.StringIO), dataset[\"config\"] (dict of limits)\n\ndef run_step(dataset):\n    \"\"\"Run w05_clean on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w05_clean): Replace None values with your computed results.\n    return {\n        \"total_rows\": None,  # int: Raw IMU CSV rows\n        \"valid_count\": None,  # int: Clean samples passing finite, rail, temp, and monotonic checks\n        \"rejected_count\": None,  # int: Total rejected samples\n        \"parse_error_count\": None,  # int: Rows rejected for NaN/ERR/non-numeric cells\n        \"range_error_count\": None,  # int: Rows rejected for rail clipping (|a| > rail) or temp bounds\n        \"dropped_samples\": None,  # int: Missing sample_idx gaps across clean rows\n    }\n"
      },
      {
        "step_id": "w07_numpy_plot",
        "label": "Weeks 7–8: Compute with NumPy & plot with Matplotlib",
        "week": 7,
        "due_week": 8,
        "order_idx": 3,
        "prompt": "Weeks 07–08 · Compute with NumPy & plot with Matplotlib Required core: Compute DC-removed X-axis RMS, severity (OK / WARNING / ALERT), peak bearing temperature, and dominant frequency via the uniform-sampling FFT card (flag gaps and use the longest uninterrupted segment for the engineering report). Save a two-panel Matplotlib PNG showing time waveforms and FFT frequency spectrum with dominant peak marker. (Optional extension: resultant 3-axis RMS and peak-to-peak amplitude.)",
        "outputKeys": [
          {
            "key": "valid_count",
            "type": "int",
            "desc": "Clean IMU samples"
          },
          {
            "key": "rejected_count",
            "type": "int",
            "desc": "Rejected rows"
          },
          {
            "key": "dropped_samples",
            "type": "int",
            "desc": "Missing sample_idx gap count"
          },
          {
            "key": "rms_ax_mps2",
            "type": "float",
            "desc": "DC-removed X-axis RMS acceleration in m/s² (4dp)"
          },
          {
            "key": "peak_freq_hz",
            "type": "float",
            "desc": "Dominant FFT frequency on X-axis in Hz (4dp)"
          },
          {
            "key": "peak_temp_c",
            "type": "float",
            "desc": "Peak bearing temperature in °C (4dp)"
          },
          {
            "key": "severity",
            "type": "str",
            "desc": "Vibration severity class: 'OK', 'WARNING', or 'ALERT'"
          }
        ],
        "starterCode": "\"\"\"CP2 Project 08: IMU Vibration Report\nMilestone: w07_numpy_plot — Weeks 7–8: Compute with NumPy & plot with Matplotlib\nStarter skeleton only — implement your pipeline functions and return all required keys.\n\"\"\"\n\nimport csv\nimport io\nimport numpy as np\n\n# Dataset keys: dataset[\"csv_text\"] (CSV string -> io.StringIO), dataset[\"config\"] (dict of limits)\n# DC removal & RMS: ax_ac = ax - np.mean(ax); rms_ax_mps2 = np.sqrt(np.mean(ax_ac ** 2)); severity: 'ALERT' / 'WARNING' / 'OK' (using rms_ax_mps2)\n# Uniform samples only. For gaps, label this graded calculation a compressed-time estimate, not a measured frequency. See the project brief.\n# FFT: dt = np.median(np.diff(t_s)); freqs = np.fft.rfftfreq(len(ax_ac), d=dt); amps = np.abs(np.fft.rfft(ax_ac)); peak_freq_hz = freqs[1 + np.argmax(amps[1:])]\n\ndef run_step(dataset):\n    \"\"\"Run w07_numpy_plot on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w07_numpy_plot): Replace None values with your computed results.\n    return {\n        \"valid_count\": None,  # int: Clean IMU samples\n        \"rejected_count\": None,  # int: Rejected rows\n        \"dropped_samples\": None,  # int: Missing sample_idx gap count\n        \"rms_ax_mps2\": None,  # float: DC-removed X-axis RMS acceleration in m/s² (4dp)\n        \"peak_freq_hz\": None,  # float: Dominant FFT frequency on X-axis in Hz (4dp)\n        \"peak_temp_c\": None,  # float: Peak bearing temperature in °C (4dp)\n        \"severity\": None,  # str: Vibration severity class: 'OK', 'WARNING', or 'ALERT'\n    }\n"
      },
      {
        "step_id": "w09_tests",
        "label": "Week 9: assert unit & invariant tests",
        "week": 9,
        "due_week": 9,
        "order_idx": 4,
        "prompt": "Week 09 · assert unit & invariant tests Write assert tests verifying that a pure sine wave A * sin(2 * pi * f0 * t) + 9.81 gives rms ≈ A / sqrt(2), crest_factor ≈ sqrt(2), and FFT peak at f0 Hz, while a constant flat signal gives rms == 0.0 and safe crest factor without dividing by zero.",
        "outputKeys": [
          {
            "key": "cases_total",
            "type": "int",
            "desc": "Total edge-case tests evaluated from dataset.cases"
          },
          {
            "key": "cases_passed",
            "type": "int",
            "desc": "Number of assertion/invariant cases that pass"
          },
          {
            "key": "invariants_ok",
            "type": "bool",
            "desc": "True when all stage invariants hold across all cases"
          },
          {
            "key": "corrupt_caught",
            "type": "int",
            "desc": "Total corrupt or invalid records caught across test cases"
          },
          {
            "key": "boundary_metric",
            "type": "float",
            "desc": "DC-removed X-axis RMS rms_ax_mps2 (m/s²) on the 'severity_boundary' case (4dp)"
          }
        ],
        "starterCode": "\"\"\"CP2 Project 08: IMU Vibration Report\nMilestone: w09_tests — Week 9: assert unit & invariant tests\nStarter skeleton only — implement your pipeline functions and return all required keys.\n\"\"\"\n\nimport csv\nimport io\nimport numpy as np\n\n# Dataset keys: dataset[\"cases\"] (list of test case dicts), dataset[\"config\"]\n\ndef run_step(dataset):\n    \"\"\"Run w09_tests on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w09_tests): Replace None values with your computed results.\n    return {\n        \"cases_total\": None,  # int: Total edge-case tests evaluated from dataset.cases\n        \"cases_passed\": None,  # int: Number of assertion/invariant cases that pass\n        \"invariants_ok\": None,  # bool: True when all stage invariants hold across all cases\n        \"corrupt_caught\": None,  # int: Total corrupt or invalid records caught across test cases\n        \"boundary_metric\": None,  # float: DC-removed X-axis RMS rms_ax_mps2 (m/s²) on the 'severity_boundary' case (4dp)\n    }\n"
      },
      {
        "step_id": "w10_modules",
        "label": "Weeks 10–11: Measure speed & split into modules",
        "week": 10,
        "due_week": 11,
        "order_idx": 5,
        "prompt": "Weeks 10–11 · Measure speed & split into modules Profile stages with time.perf_counter() on a multi-second high-rate capture (compare Python loop vs NumPy X-axis RMS). Split into clean src/ modules with if __name__ == \"__main__\":.",
        "outputKeys": [
          {
            "key": "valid_count",
            "type": "int",
            "desc": "Valid cleaned records/runs on the scaled multi-batch log"
          },
          {
            "key": "rejected_count",
            "type": "int",
            "desc": "Rejected corrupt records/runs on the scaled log"
          },
          {
            "key": "module_count",
            "type": "int",
            "desc": "Number of src/ modules listed in dataset.modules"
          },
          {
            "key": "loop_numpy_match",
            "type": "bool",
            "desc": "True if loop and NumPy metrics match within 1e-6"
          },
          {
            "key": "primary_metric",
            "type": "float",
            "desc": "DC-removed X-axis RMS rms_ax_mps2 (m/s²) on the scaled log (4dp)"
          }
        ],
        "starterCode": "\"\"\"CP2 Project 08: IMU Vibration Report\nMilestone: w10_modules — Weeks 10–11: Measure speed & split into modules\nStarter skeleton only — implement your pipeline functions and return all required keys.\n\"\"\"\n\nimport csv\nimport io\nimport numpy as np\n\n# Dataset keys: dataset[\"csv_text\"], dataset[\"config\"], dataset[\"modules\"] (list of src/ module names)\n\ndef run_step(dataset):\n    \"\"\"Run w10_modules on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w10_modules): Replace None values with your computed results.\n    return {\n        \"valid_count\": None,  # int: Valid cleaned records/runs on the scaled multi-batch log\n        \"rejected_count\": None,  # int: Rejected corrupt records/runs on the scaled log\n        \"module_count\": None,  # int: Number of src/ modules listed in dataset.modules\n        \"loop_numpy_match\": None,  # bool: True if loop and NumPy metrics match within 1e-6\n        \"primary_metric\": None,  # float: DC-removed X-axis RMS rms_ax_mps2 (m/s²) on the scaled log (4dp)\n    }\n"
      },
      {
        "step_id": "w12_extend",
        "label": "Weeks 12–14: Extend & final live presentation",
        "week": 12,
        "due_week": 14,
        "order_idx": 6,
        "prompt": "Weeks 12–14 · Extend & final live presentation Required core: Extend the analyzer with bearing temperature warning counts (bearing_temp_c >= CONFIG[\"bearing_warn_c\"]), X-axis crest factor (with zero-RMS guard), and configurable severity thresholds in CONFIG. (Optional extension: Hann windowing, top-3 spectral peaks, or CLI flags --fs-hz, --alert-rms.) Run live on an unseen vibration capture in Week 14 and implement one live modification.",
        "outputKeys": [
          {
            "key": "valid_count",
            "type": "int",
            "desc": "Clean IMU samples"
          },
          {
            "key": "rejected_count",
            "type": "int",
            "desc": "Rejected rows"
          },
          {
            "key": "dropped_samples",
            "type": "int",
            "desc": "Dropped sample_idx gaps"
          },
          {
            "key": "rms_ax_mps2",
            "type": "float",
            "desc": "DC-removed X-axis RMS acceleration (4dp)"
          },
          {
            "key": "peak_freq_hz",
            "type": "float",
            "desc": "Dominant FFT frequency in Hz (4dp)"
          },
          {
            "key": "peak_temp_c",
            "type": "float",
            "desc": "Peak bearing temperature in °C (4dp)"
          },
          {
            "key": "severity",
            "type": "str",
            "desc": "Severity classification under active RMS thresholds"
          },
          {
            "key": "bearing_warn_count",
            "type": "int",
            "desc": "Clean samples with bearing_temp_c >= bearing_warn_c"
          },
          {
            "key": "crest_factor",
            "type": "float",
            "desc": "Peak |ax_ac| divided by rms_ax_mps2 (4dp)"
          }
        ],
        "starterCode": "\"\"\"CP2 Project 08: IMU Vibration Report\nMilestone: w12_extend — Weeks 12–14: Extend & final live presentation\nStarter skeleton only — implement your pipeline functions and return all required keys.\n\"\"\"\n\nimport csv\nimport io\nimport numpy as np\n\n# Dataset keys: dataset[\"csv_text\"] (CSV string -> io.StringIO), dataset[\"config\"] (dict of limits)\n# DC removal & RMS: ax_ac = ax - np.mean(ax); rms_ax_mps2 = np.sqrt(np.mean(ax_ac ** 2)); severity: 'ALERT' / 'WARNING' / 'OK' (using rms_ax_mps2)\n# Uniform samples only. For gaps, label this graded calculation a compressed-time estimate, not a measured frequency. See the project brief.\n# FFT: dt = np.median(np.diff(t_s)); freqs = np.fft.rfftfreq(len(ax_ac), d=dt); amps = np.abs(np.fft.rfft(ax_ac)); peak_freq_hz = freqs[1 + np.argmax(amps[1:])]\n\ndef run_step(dataset):\n    \"\"\"Run w12_extend on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w12_extend): Replace None values with your computed results.\n    return {\n        \"valid_count\": None,  # int: Clean IMU samples\n        \"rejected_count\": None,  # int: Rejected rows\n        \"dropped_samples\": None,  # int: Dropped sample_idx gaps\n        \"rms_ax_mps2\": None,  # float: DC-removed X-axis RMS acceleration (4dp)\n        \"peak_freq_hz\": None,  # float: Dominant FFT frequency in Hz (4dp)\n        \"peak_temp_c\": None,  # float: Peak bearing temperature in °C (4dp)\n        \"severity\": None,  # str: Severity classification under active RMS thresholds\n        \"bearing_warn_count\": None,  # int: Clean samples with bearing_temp_c >= bearing_warn_c\n        \"crest_factor\": None,  # float: Peak |ax_ac| divided by rms_ax_mps2 (4dp)\n    }\n"
      }
    ],
    "stages": [
      "read_imu_csv",
      "clean_imu_samples",
      "remove_dc_offset",
      "compute_time_domain_metrics",
      "compute_fft_spectrum",
      "plot_vibration_report",
      "format_vibration_summary"
    ]
  },
  {
    "slug": "energy-meter",
    "practiceConfig": {"min_voltage_v": 150.0, "max_voltage_v": 270.0, "max_current_a": 200.0, "pf_penalty_limit": 0.85, "min_pf_load_a": 2.0, "tariff_rates_per_kwh": {"OFF_PEAK": 0.1, "STANDARD": 0.18, "PEAK": 0.3}},
    "practiceBoundary": {"name": "exact_1kwh", "csv_text": "timestamp,machine_id,voltage_v,current_a,power_factor,interval_min,tariff\n2026-04-15T06:00,M1,200,10,1,30,STANDARD"},
    "number": 9,
    "title": "Energy Meter Summary",
    "course_id": "cp2",
    "summary": "Build a Python pipeline that validates and deduplicates workshop smart-meter CSV logs, computes interval active energy (kWh) and tariff cost with NumPy, flags low power-factor penalties, and plots energy breakdowns.",
    "websiteUrl": "../../spring/cp2/projects/energy-meter.html",
    "inputFormat": "CSV",
    "chips": [
      "Input: CSV",
      "7 pipeline functions",
      "NumPy + Matplotlib",
      "Graded in PyQuest"
    ],
    "publicSample": "timestamp,machine_id,voltage_v,current_a,power_factor,interval_min,tariff\n2026-04-15T06:00,COMP-1,231.0,12.4,0.82,15,OFF_PEAK\n2026-04-15T06:00,CNC-1,231.2,0.4,0.62,15,OFF_PEAK\n2026-04-15T09:00,COMP-1,229.5,14.8,0.80,15,STANDARD\n2026-04-15T09:00,CNC-1,229.8,18.5,0.92,15,STANDARD\n2026-04-15T09:00,CNC-1,229.8,18.5,0.92,15,STANDARD\n2026-04-15T09:15,CNC-1,230.1,21.0,0.93,15,STANDARD\n2026-04-15T09:15,OVEN-1,230.0,26.2,0.99,15,STANDARD\n2026-04-15T17:00,COMP-1,227.4,15.6,0.78,15,PEAK\n2026-04-15T17:00,CNC-1,227.8,22.4,1.15,15,PEAK\n2026-04-15T17:00,OVEN-1,227.5,25.8,0.98,15,PEAK\n2026-04-15T17:15,COMP-1,228.0,14.2,0.81,15,PEAK\n2026-04-15T17:15,CNC-1,228.1,19.4,0.91,15,PEAK\n2026-04-15T17:15,OVEN-1,228.0,ERR,0.99,15,PEAK\n2026-04-15T17:30,CNC-1,229.0,16.0,0.90,15,SUPER_PEAK",
    "starterCode": "\"\"\"CP2 Project 09: Energy Meter Summary (starter skeleton).\"\"\"\n\nimport csv\nimport numpy as np\nimport matplotlib.pyplot as plt\n\nREQUIRED_COLUMNS = (\n    \"timestamp\", \"machine_id\", \"voltage_v\",\n    \"current_a\", \"power_factor\", \"interval_min\", \"tariff\",\n)\nVALID_TARIFFS = {\"OFF_PEAK\", \"STANDARD\", \"PEAK\"}\n\nCONFIG = {\n    \"min_voltage_v\": 150.0,\n    \"max_voltage_v\": 270.0,\n    \"max_current_a\": 200.0,\n    \"pf_penalty_limit\": 0.85,\n    \"min_pf_load_a\": 2.0,\n    \"tariff_rates_per_kwh\": {\n        \"OFF_PEAK\": 0.10,\n        \"STANDARD\": 0.18,\n        \"PEAK\": 0.30,\n    },\n}\n\n\ndef read_meter_csv(csv_path):\n    \"\"\"Read raw energy meter CSV rows and check REQUIRED_COLUMNS.\"\"\"\n    # TODO (Week 05): Read rows via csv.DictReader and validate header.\n    raise NotImplementedError(\"Implement read_meter_csv in Week 05\")\n\n\ndef clean_meter_rows(raw_rows, config):\n    \"\"\"Validate rows, deduplicate (timestamp, machine_id), count rejections.\n\n    Returns:\n        Tuple (clean_rows, rejected_counts_by_reason).\n    \"\"\"\n    # TODO (Weeks 05-06): Parse floats, enforce ranges, track seen keys.\n    raise NotImplementedError(\"Implement clean_meter_rows in Weeks 05-06\")\n\n\ndef compute_interval_energy(clean_rows, config):\n    \"\"\"Vectorize real power (kW), apparent power (kVA), kWh, and interval cost.\"\"\"\n    # TODO (Week 07): Compute NumPy arrays for P_kw, S_kva, energy_kwh, cost.\n    raise NotImplementedError(\"Implement compute_interval_energy in Week 07\")\n\n\ndef aggregate_by_machine_and_tariff(clean_rows, energy_arrays):\n    \"\"\"Group total kWh and cost by machine_id and by tariff; find peak kW.\"\"\"\n    # TODO (Week 07): Build per-machine, per-tariff, and peak interval kW totals.\n    raise NotImplementedError(\"Implement aggregate_by_machine_and_tariff in Week 07\")\n\n\ndef detect_pf_penalties(clean_rows, config):\n    \"\"\"Return intervals where current_a >= min_pf_load_a and pf < pf_penalty_limit.\"\"\"\n    # TODO (Week 07): Filter low power-factor events ignoring idle loads.\n    raise NotImplementedError(\"Implement detect_pf_penalties in Week 07\")\n\n\ndef plot_energy_summary(aggregates, output_png):\n    \"\"\"Save 2-panel chart: kW demand over time and kWh per machine.\"\"\"\n    # TODO (Week 08): Plot demand curve and machine comparison bar chart.\n    raise NotImplementedError(\"Implement plot_energy_summary in Week 08\")\n\n\ndef write_billing_report(aggregates, pf_penalties, rejected):\n    \"\"\"Format a plain-text workshop energy & cost audit summary.\"\"\"\n    # TODO (Week 08): Present kWh, cost per machine/tariff, peak kW, PF flags.\n    raise NotImplementedError(\"Implement write_billing_report in Week 08\")\n\n\ndef run_pipeline(csv_path, output_png, config):\n    \"\"\"Coordinate all energy meter analysis stages cleanly without duplicating math.\"\"\"\n    # TODO (Weeks 03-11): Connect stages cleanly and return report string.\n    raise NotImplementedError(\"Wire stages in run_pipeline\")\n\n\nif __name__ == \"__main__\":\n    # TODO (Week 11): Set input/output file paths from CONFIG and call run_pipeline().\n    # Optional extension: add CLI flags with argparse.\n    print(\"Starter skeleton loaded. Implement stages week by week.\")\n\n# --- PyQuest Entry Point ---\ndef run_step(dataset):\n    \"\"\"Entry point invoked by PyQuest Project Lab on your variant dataset.\"\"\"\n    # TODO: Implement and return the output dict for your active weekly milestone step.\n    raise NotImplementedError(\"Implement run_step(dataset) for your current project step\")\n",
    "outputSchema": {
      "w03_plan": [
        {
          "key": "stage_count",
          "type": "int",
          "desc": "Total number of pure pipeline stage functions"
        },
        {
          "key": "leaf_stages",
          "type": "list[str]",
          "desc": "Sorted stage names with zero incoming dependencies"
        },
        {
          "key": "orchestrator",
          "type": "str",
          "desc": "Top-level orchestrator function name (run_pipeline)"
        },
        {
          "key": "has_cycle",
          "type": "bool",
          "desc": "True if a cyclic dependency edge exists in dataset.edges"
        },
        {
          "key": "topo_order",
          "type": "list[str]",
          "desc": "Lexicographic topological order of stages ([] if cyclic)"
        }
      ],
      "w05_clean": [
        {
          "key": "total_rows",
          "type": "int",
          "desc": "Raw meter CSV rows"
        },
        {
          "key": "valid_count",
          "type": "int",
          "desc": "Unique clean meter intervals"
        },
        {
          "key": "rejected_count",
          "type": "int",
          "desc": "Total rejected or deduplicated rows"
        },
        {
          "key": "parse_error_count",
          "type": "int",
          "desc": "Rows rejected for non-numeric fields"
        },
        {
          "key": "range_error_count",
          "type": "int",
          "desc": "Rows rejected for bounds, invalid tariff, or duplicate (timestamp, machine_id)"
        },
        {
          "key": "mean_clean_pf",
          "type": "float",
          "desc": "Mean power_factor across clean rows (4dp)"
        }
      ],
      "w07_numpy_plot": [
        {
          "key": "valid_count",
          "type": "int",
          "desc": "Clean meter rows"
        },
        {
          "key": "rejected_count",
          "type": "int",
          "desc": "Rejected rows"
        },
        {
          "key": "total_kwh",
          "type": "float",
          "desc": "Total real energy in kWh (4dp)"
        },
        {
          "key": "total_cost",
          "type": "float",
          "desc": "Total time-of-use billing cost (4dp)"
        },
        {
          "key": "peak_tariff_kwh",
          "type": "float",
          "desc": "Energy consumed during PEAK tariff intervals in kWh (4dp)"
        },
        {
          "key": "pf_penalty_count",
          "type": "int",
          "desc": "Loaded intervals (I >= min_pf_load_a) with PF < pf_penalty_limit"
        },
        {
          "key": "top_machine",
          "type": "str",
          "desc": "Machine ID with highest total kWh"
        }
      ],
      "w09_tests": [
        {
          "key": "cases_total",
          "type": "int",
          "desc": "Total edge-case tests evaluated from dataset.cases"
        },
        {
          "key": "cases_passed",
          "type": "int",
          "desc": "Number of assertion/invariant cases that pass"
        },
        {
          "key": "invariants_ok",
          "type": "bool",
          "desc": "True when all stage invariants hold across all cases"
        },
        {
          "key": "corrupt_caught",
          "type": "int",
          "desc": "Total corrupt or invalid records caught across test cases"
        },
        {
          "key": "boundary_metric",
          "type": "float",
          "desc": "Total real energy total_kwh (kWh) on the 'exact_1kwh' case (4dp)"
        }
      ],
      "w10_modules": [
        {
          "key": "valid_count",
          "type": "int",
          "desc": "Valid cleaned records/runs on the scaled multi-batch log"
        },
        {
          "key": "rejected_count",
          "type": "int",
          "desc": "Rejected corrupt records/runs on the scaled log"
        },
        {
          "key": "module_count",
          "type": "int",
          "desc": "Number of src/ modules listed in dataset.modules"
        },
        {
          "key": "loop_numpy_match",
          "type": "bool",
          "desc": "True if loop and NumPy metrics match within 1e-6"
        },
        {
          "key": "primary_metric",
          "type": "float",
          "desc": "Total real energy total_kwh (kWh) on the scaled log (4dp)"
        }
      ],
      "w12_extend": [
        {
          "key": "valid_count",
          "type": "int",
          "desc": "Clean meter rows"
        },
        {
          "key": "rejected_count",
          "type": "int",
          "desc": "Rejected rows"
        },
        {
          "key": "total_kwh",
          "type": "float",
          "desc": "Total real energy in kWh (4dp)"
        },
        {
          "key": "total_cost",
          "type": "float",
          "desc": "Total billing cost under active tariff rates (4dp)"
        },
        {
          "key": "peak_tariff_kwh",
          "type": "float",
          "desc": "PEAK tariff energy in kWh (4dp)"
        },
        {
          "key": "pf_penalty_count",
          "type": "int",
          "desc": "Low power-factor penalty intervals"
        },
        {
          "key": "top_machine",
          "type": "str",
          "desc": "Highest-consumption machine ID"
        },
        {
          "key": "peak_cost_share_pct",
          "type": "float",
          "desc": "Percent of total cost incurred during PEAK tariff (4dp)"
        },
        {
          "key": "max_demand_kw",
          "type": "float",
          "desc": "Peak single-interval active power max(P_kw) in kW (4dp)"
        }
      ]
    },
    "steps": [
      {
        "step_id": "w03_plan",
        "label": "Week 3: Decomposition plan",
        "week": 3,
        "due_week": 3,
        "order_idx": 1,
        "prompt": "Week 03 · Decomposition plan Decompose the pipeline into 7 focused, testable stages (read_meter_csv, clean_meter_rows, compute_interval_energy, aggregate_by_machine_and_tariff, detect_pf_penalties, plot_energy_summary, write_billing_report) with contracts and a dependency graph wired by a thin run_pipeline(). (In PyQuest w03_plan, follow the 4-step iterative dependency-order recipe in the starter comments.)",
        "outputKeys": [
          {
            "key": "stage_count",
            "type": "int",
            "desc": "Total number of pure pipeline stage functions"
          },
          {
            "key": "leaf_stages",
            "type": "list[str]",
            "desc": "Sorted stage names with zero incoming dependencies"
          },
          {
            "key": "orchestrator",
            "type": "str",
            "desc": "Top-level orchestrator function name (run_pipeline)"
          },
          {
            "key": "has_cycle",
            "type": "bool",
            "desc": "True if a cyclic dependency edge exists in dataset.edges"
          },
          {
            "key": "topo_order",
            "type": "list[str]",
            "desc": "Lexicographic topological order of stages ([] if cyclic)"
          }
        ],
        "starterCode": "\"\"\"CP2 Project 09: Energy Meter Summary\nMilestone: w03_plan — Week 3: Decomposition plan\nStarter skeleton only — implement your pipeline functions and return all required keys.\n\"\"\"\n\n# Target pipeline stages: read_meter_csv, clean_meter_rows, compute_interval_energy, aggregate_by_machine_and_tariff, detect_pf_penalties, plot_energy_summary, write_billing_report\n# Dataset keys: dataset[\"stages\"] (list of names), dataset[\"edges\"] (list of [src, dst] pairs), dataset[\"orchestrator\"]\n# 4-step dependency-order recipe (no graph library needed):\n#   1. Count incoming edges (in-degree) for every stage in dataset[\"stages\"].\n#   2. leaf_stages = sorted list of stages with in-degree == 0.\n#   3. Repeatedly pick the alphabetically first ready stage (in-degree == 0), append to topo_order,\n#      and subtract 1 from the in-degree of each stage it feeds.\n#   4. If len(topo_order) < len(stages): has_cycle = True and topo_order = []; else has_cycle = False.\n\ndef run_step(dataset):\n    \"\"\"Run w03_plan on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w03_plan): Replace None values with your computed results.\n    return {\n        \"stage_count\": None,  # int: Total number of pure pipeline stage functions\n        \"leaf_stages\": None,  # list[str]: Sorted stage names with zero incoming dependencies\n        \"orchestrator\": None,  # str: Top-level orchestrator function name (run_pipeline)\n        \"has_cycle\": None,  # bool: True if a cyclic dependency edge exists in dataset.edges\n        \"topo_order\": None,  # list[str]: Lexicographic topological order of stages ([] if cyclic)\n    }\n"
      },
      {
        "step_id": "w05_clean",
        "label": "Weeks 5–6: Read, validate, and clean",
        "week": 5,
        "due_week": 6,
        "order_idx": 2,
        "prompt": "Weeks 05–06 · Read, validate, and clean Validate all 7 CSV columns, enforce physical limits on voltage, current, interval duration, and power factor (0.0..1.0), validate tariff names (OFF_PEAK, STANDARD, PEAK), and drop duplicate (timestamp, machine_id) entries cleanly.",
        "outputKeys": [
          {
            "key": "total_rows",
            "type": "int",
            "desc": "Raw meter CSV rows"
          },
          {
            "key": "valid_count",
            "type": "int",
            "desc": "Unique clean meter intervals"
          },
          {
            "key": "rejected_count",
            "type": "int",
            "desc": "Total rejected or deduplicated rows"
          },
          {
            "key": "parse_error_count",
            "type": "int",
            "desc": "Rows rejected for non-numeric fields"
          },
          {
            "key": "range_error_count",
            "type": "int",
            "desc": "Rows rejected for bounds, invalid tariff, or duplicate (timestamp, machine_id)"
          },
          {
            "key": "mean_clean_pf",
            "type": "float",
            "desc": "Mean power_factor across clean rows (4dp)"
          }
        ],
        "starterCode": "\"\"\"CP2 Project 09: Energy Meter Summary\nMilestone: w05_clean — Weeks 5–6: Read, validate, and clean\nStarter skeleton only — implement your pipeline functions and return all required keys.\n\"\"\"\n\nimport csv\nimport io\nimport numpy as np\n\n# Dataset keys: dataset[\"csv_text\"] (CSV string -> io.StringIO), dataset[\"config\"] (dict of limits)\n\ndef run_step(dataset):\n    \"\"\"Run w05_clean on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w05_clean): Replace None values with your computed results.\n    return {\n        \"total_rows\": None,  # int: Raw meter CSV rows\n        \"valid_count\": None,  # int: Unique clean meter intervals\n        \"rejected_count\": None,  # int: Total rejected or deduplicated rows\n        \"parse_error_count\": None,  # int: Rows rejected for non-numeric fields\n        \"range_error_count\": None,  # int: Rows rejected for bounds, invalid tariff, or duplicate (timestamp, machine_id)\n        \"mean_clean_pf\": None,  # float: Mean power_factor across clean rows (4dp)\n    }\n"
      },
      {
        "step_id": "w07_numpy_plot",
        "label": "Weeks 7–8: Compute with NumPy & plot with Matplotlib",
        "week": 7,
        "due_week": 8,
        "order_idx": 3,
        "prompt": "Weeks 07–08 · Compute with NumPy & plot with Matplotlib Vectorize kW, kVA, kWh, and tariff cost arrays with NumPy; group totals per machine and per tariff using dicts; flag low-PF intervals where load current exceeds idle threshold; save a labeled two-panel Matplotlib PNG.",
        "outputKeys": [
          {
            "key": "valid_count",
            "type": "int",
            "desc": "Clean meter rows"
          },
          {
            "key": "rejected_count",
            "type": "int",
            "desc": "Rejected rows"
          },
          {
            "key": "total_kwh",
            "type": "float",
            "desc": "Total real energy in kWh (4dp)"
          },
          {
            "key": "total_cost",
            "type": "float",
            "desc": "Total time-of-use billing cost (4dp)"
          },
          {
            "key": "peak_tariff_kwh",
            "type": "float",
            "desc": "Energy consumed during PEAK tariff intervals in kWh (4dp)"
          },
          {
            "key": "pf_penalty_count",
            "type": "int",
            "desc": "Loaded intervals (I >= min_pf_load_a) with PF < pf_penalty_limit"
          },
          {
            "key": "top_machine",
            "type": "str",
            "desc": "Machine ID with highest total kWh"
          }
        ],
        "starterCode": "\"\"\"CP2 Project 09: Energy Meter Summary\nMilestone: w07_numpy_plot — Weeks 7–8: Compute with NumPy & plot with Matplotlib\nStarter skeleton only — implement your pipeline functions and return all required keys.\n\"\"\"\n\nimport csv\nimport io\nimport numpy as np\n\n# Dataset keys: dataset[\"csv_text\"] (CSV string -> io.StringIO), dataset[\"config\"] (dict of limits)\n# Power/Energy: P_kw = voltage_v * current_a * power_factor / 1000.0; energy_kwh = P_kw * (interval_min / 60.0); cost = energy_kwh * tariff_rates[tariff]\n# Rules: dedup first valid (timestamp, machine_id); PF penalty = current_a >= min_pf_load_a and pf < pf_penalty_limit; max_demand_kw = max single-interval P_kw\n\ndef run_step(dataset):\n    \"\"\"Run w07_numpy_plot on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w07_numpy_plot): Replace None values with your computed results.\n    return {\n        \"valid_count\": None,  # int: Clean meter rows\n        \"rejected_count\": None,  # int: Rejected rows\n        \"total_kwh\": None,  # float: Total real energy in kWh (4dp)\n        \"total_cost\": None,  # float: Total time-of-use billing cost (4dp)\n        \"peak_tariff_kwh\": None,  # float: Energy consumed during PEAK tariff intervals in kWh (4dp)\n        \"pf_penalty_count\": None,  # int: Loaded intervals (I >= min_pf_load_a) with PF < pf_penalty_limit\n        \"top_machine\": None,  # str: Machine ID with highest total kWh\n    }\n"
      },
      {
        "step_id": "w09_tests",
        "label": "Week 9: assert unit & invariant tests",
        "week": 9,
        "due_week": 9,
        "order_idx": 4,
        "prompt": "Week 09 · assert unit & invariant tests Write assert tests verifying that sum of per-machine kWh equals sum of per-tariff kWh equals grand total kWh (conservation invariant!), duplicate rows do not double-bill energy, zero-load idle rows do not trigger PF penalties, and invalid tariffs are rejected.",
        "outputKeys": [
          {
            "key": "cases_total",
            "type": "int",
            "desc": "Total edge-case tests evaluated from dataset.cases"
          },
          {
            "key": "cases_passed",
            "type": "int",
            "desc": "Number of assertion/invariant cases that pass"
          },
          {
            "key": "invariants_ok",
            "type": "bool",
            "desc": "True when all stage invariants hold across all cases"
          },
          {
            "key": "corrupt_caught",
            "type": "int",
            "desc": "Total corrupt or invalid records caught across test cases"
          },
          {
            "key": "boundary_metric",
            "type": "float",
            "desc": "Total real energy total_kwh (kWh) on the 'exact_1kwh' case (4dp)"
          }
        ],
        "starterCode": "\"\"\"CP2 Project 09: Energy Meter Summary\nMilestone: w09_tests — Week 9: assert unit & invariant tests\nStarter skeleton only — implement your pipeline functions and return all required keys.\n\"\"\"\n\nimport csv\nimport io\nimport numpy as np\n\n# Dataset keys: dataset[\"cases\"] (list of test case dicts), dataset[\"config\"]\n\ndef run_step(dataset):\n    \"\"\"Run w09_tests on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w09_tests): Replace None values with your computed results.\n    return {\n        \"cases_total\": None,  # int: Total edge-case tests evaluated from dataset.cases\n        \"cases_passed\": None,  # int: Number of assertion/invariant cases that pass\n        \"invariants_ok\": None,  # bool: True when all stage invariants hold across all cases\n        \"corrupt_caught\": None,  # int: Total corrupt or invalid records caught across test cases\n        \"boundary_metric\": None,  # float: Total real energy total_kwh (kWh) on the 'exact_1kwh' case (4dp)\n    }\n"
      },
      {
        "step_id": "w10_modules",
        "label": "Weeks 10–11: Measure speed & split into modules",
        "week": 10,
        "due_week": 11,
        "order_idx": 5,
        "prompt": "Weeks 10–11 · Measure speed & split into modules Profile stages with time.perf_counter() on a month-long interval dataset (compare loop vs NumPy energy computation). Move stages into clean src/ modules with if __name__ == \"__main__\":.",
        "outputKeys": [
          {
            "key": "valid_count",
            "type": "int",
            "desc": "Valid cleaned records/runs on the scaled multi-batch log"
          },
          {
            "key": "rejected_count",
            "type": "int",
            "desc": "Rejected corrupt records/runs on the scaled log"
          },
          {
            "key": "module_count",
            "type": "int",
            "desc": "Number of src/ modules listed in dataset.modules"
          },
          {
            "key": "loop_numpy_match",
            "type": "bool",
            "desc": "True if loop and NumPy metrics match within 1e-6"
          },
          {
            "key": "primary_metric",
            "type": "float",
            "desc": "Total real energy total_kwh (kWh) on the scaled log (4dp)"
          }
        ],
        "starterCode": "\"\"\"CP2 Project 09: Energy Meter Summary\nMilestone: w10_modules — Weeks 10–11: Measure speed & split into modules\nStarter skeleton only — implement your pipeline functions and return all required keys.\n\"\"\"\n\nimport csv\nimport io\nimport numpy as np\n\n# Dataset keys: dataset[\"csv_text\"], dataset[\"config\"], dataset[\"modules\"] (list of src/ module names)\n\ndef run_step(dataset):\n    \"\"\"Run w10_modules on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w10_modules): Replace None values with your computed results.\n    return {\n        \"valid_count\": None,  # int: Valid cleaned records/runs on the scaled multi-batch log\n        \"rejected_count\": None,  # int: Rejected corrupt records/runs on the scaled log\n        \"module_count\": None,  # int: Number of src/ modules listed in dataset.modules\n        \"loop_numpy_match\": None,  # bool: True if loop and NumPy metrics match within 1e-6\n        \"primary_metric\": None,  # float: Total real energy total_kwh (kWh) on the scaled log (4dp)\n    }\n"
      },
      {
        "step_id": "w12_extend",
        "label": "Weeks 12–14: Extend & final live presentation",
        "week": 12,
        "due_week": 14,
        "order_idx": 6,
        "prompt": "Weeks 12–14 · Extend & final live presentation Required core: Extend the summary with peak_cost_share_pct, single-interval max_demand_kw, and configurable tariff/PF limits in CONFIG. (Optional extension: CO2 emissions estimate, reactive power kVAR, JSON billing export, or CLI flags --peak-rate, --pf-limit.) Present and run live on an unseen meter file in Week 14 with one live change.",
        "outputKeys": [
          {
            "key": "valid_count",
            "type": "int",
            "desc": "Clean meter rows"
          },
          {
            "key": "rejected_count",
            "type": "int",
            "desc": "Rejected rows"
          },
          {
            "key": "total_kwh",
            "type": "float",
            "desc": "Total real energy in kWh (4dp)"
          },
          {
            "key": "total_cost",
            "type": "float",
            "desc": "Total billing cost under active tariff rates (4dp)"
          },
          {
            "key": "peak_tariff_kwh",
            "type": "float",
            "desc": "PEAK tariff energy in kWh (4dp)"
          },
          {
            "key": "pf_penalty_count",
            "type": "int",
            "desc": "Low power-factor penalty intervals"
          },
          {
            "key": "top_machine",
            "type": "str",
            "desc": "Highest-consumption machine ID"
          },
          {
            "key": "peak_cost_share_pct",
            "type": "float",
            "desc": "Percent of total cost incurred during PEAK tariff (4dp)"
          },
          {
            "key": "max_demand_kw",
            "type": "float",
            "desc": "Peak single-interval active power max(P_kw) in kW (4dp)"
          }
        ],
        "starterCode": "\"\"\"CP2 Project 09: Energy Meter Summary\nMilestone: w12_extend — Weeks 12–14: Extend & final live presentation\nStarter skeleton only — implement your pipeline functions and return all required keys.\n\"\"\"\n\nimport csv\nimport io\nimport numpy as np\n\n# Dataset keys: dataset[\"csv_text\"] (CSV string -> io.StringIO), dataset[\"config\"] (dict of limits)\n# Power/Energy: P_kw = voltage_v * current_a * power_factor / 1000.0; energy_kwh = P_kw * (interval_min / 60.0); cost = energy_kwh * tariff_rates[tariff]\n# Rules: dedup first valid (timestamp, machine_id); PF penalty = current_a >= min_pf_load_a and pf < pf_penalty_limit; max_demand_kw = max single-interval P_kw\n\ndef run_step(dataset):\n    \"\"\"Run w12_extend on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w12_extend): Replace None values with your computed results.\n    return {\n        \"valid_count\": None,  # int: Clean meter rows\n        \"rejected_count\": None,  # int: Rejected rows\n        \"total_kwh\": None,  # float: Total real energy in kWh (4dp)\n        \"total_cost\": None,  # float: Total billing cost under active tariff rates (4dp)\n        \"peak_tariff_kwh\": None,  # float: PEAK tariff energy in kWh (4dp)\n        \"pf_penalty_count\": None,  # int: Low power-factor penalty intervals\n        \"top_machine\": None,  # str: Highest-consumption machine ID\n        \"peak_cost_share_pct\": None,  # float: Percent of total cost incurred during PEAK tariff (4dp)\n        \"max_demand_kw\": None,  # float: Peak single-interval active power max(P_kw) in kW (4dp)\n    }\n"
      }
    ],
    "stages": [
      "read_meter_csv",
      "clean_meter_rows",
      "compute_interval_energy",
      "aggregate_by_machine_and_tariff",
      "detect_pf_penalties",
      "plot_energy_summary",
      "write_billing_report"
    ]
  },
  {
    "slug": "drone-flight",
    "practiceConfig": {"min_alt_m": -2.0, "max_alt_m": 500.0, "min_batt_v": 8.0, "max_batt_v": 26.0, "max_glitch_speed_mps": 35.0, "low_batt_warn_v": 14.4, "max_safe_tilt_deg": 35.0, "min_gps_sats": 6, "geofence_radius_m": 120.0},
    "practiceBoundary": {"name": "square_10x10", "csv_text": "t_s,x_m,y_m,alt_m,batt_v,tilt_deg,gps_sats,mode\n0,0,0,10,15,0,10,AUTO\n1,10,0,10,15,0,10,AUTO\n2,10,10,10,15,0,10,AUTO\n3,0,10,10,15,0,10,AUTO\n4,0,0,10,15,0,10,AUTO"},
    "number": 10,
    "title": "Drone Flight Log Summarizer",
    "course_id": "cp2",
    "summary": "Build a telemetry pipeline that cleans quadcopter flight CSV logs, rejects GPS glitch jumps vs the last valid row, computes 2D/3D path distances and home range with NumPy, flags safety alerts, and plots the flight track.",
    "websiteUrl": "../../spring/cp2/projects/drone-flight.html",
    "inputFormat": "CSV",
    "chips": [
      "Input: CSV",
      "7 pipeline functions",
      "NumPy + Matplotlib",
      "Graded in PyQuest"
    ],
    "publicSample": "t_s,x_m,y_m,alt_m,batt_v,tilt_deg,gps_sats,mode\n0.0,0.0,0.0,0.0,16.60,1.2,11,ARM\n2.0,0.2,0.1,4.5,16.10,4.5,11,TAKEOFF\n4.0,0.5,0.4,12.0,15.85,6.8,11,TAKEOFF\n6.0,10.5,0.6,12.2,15.70,14.2,10,AUTO\n8.0,22.0,1.0,12.1,15.55,16.5,10,AUTO\n10.0,480.0,320.0,12.0,15.50,15.0,10,AUTO\n12.0,30.0,12.0,12.3,15.35,28.4,9,AUTO\n14.0,30.2,24.0,12.1,15.15,38.0,5,AUTO\n16.0,18.0,24.2,12.0,14.90,15.2,9,RTL\n18.0,5.0,10.0,11.8,14.55,12.0,10,RTL\n20.0,0.4,0.5,6.0,14.20,4.0,10,LAND\n22.0,0.1,0.1,0.1,14.15,1.0,11,LAND\n24.0,0.0,0.0,0.0,ERR,0.8,11,LAND\n26.0,0.0,0.0,-8.5,14.30,0.5,11,LAND",
    "starterCode": "\"\"\"CP2 Project 10: Drone Flight Log Summarizer (starter skeleton).\"\"\"\n\nimport csv\nimport numpy as np\nimport matplotlib.pyplot as plt\n\nREQUIRED_COLUMNS = (\n    \"t_s\", \"x_m\", \"y_m\", \"alt_m\", \"batt_v\", \"tilt_deg\", \"gps_sats\", \"mode\",\n)\nVALID_MODES = {\"ARM\", \"TAKEOFF\", \"AUTO\", \"LOITER\", \"RTL\", \"LAND\"}\n\nCONFIG = {\n    \"min_alt_m\": -2.0,\n    \"max_alt_m\": 500.0,\n    \"min_batt_v\": 8.0,\n    \"max_batt_v\": 26.0,\n    \"max_glitch_speed_mps\": 35.0,\n    \"low_batt_warn_v\": 14.4,\n    \"max_safe_tilt_deg\": 35.0,\n    \"min_gps_sats\": 6,\n    \"geofence_radius_m\": 120.0,\n}\n\n\ndef read_flight_csv(csv_path):\n    \"\"\"Read raw drone flight CSV rows and validate REQUIRED_COLUMNS.\"\"\"\n    # TODO (Week 05): Read CSV via csv.DictReader and check required headers.\n    raise NotImplementedError(\"Implement read_flight_csv in Week 05\")\n\n\ndef clean_flight_rows(raw_rows, config):\n    \"\"\"Validate rows, filter GPS teleport glitches, count rejections.\n\n    Returns:\n        Tuple (clean_rows, rejected_counts_by_reason).\n    \"\"\"\n    # TODO (Weeks 05-06): Parse fields, check ranges/modes/monotonic t_s,\n    # reject horizontal step speed > max_glitch_speed_mps vs last VALID row.\n    raise NotImplementedError(\"Implement clean_flight_rows in Weeks 05-06\")\n\n\ndef compute_kinematics(clean_rows):\n    \"\"\"Compute 2D/3D distance (m), max alt, max home range, peak speeds.\"\"\"\n    # TODO (Week 07): Vectorize step displacements and speeds with NumPy.\n    raise NotImplementedError(\"Implement compute_kinematics in Week 07\")\n\n\ndef summarize_flight_modes(clean_rows):\n    \"\"\"Compute seconds spent in each flight mode using interval dt values.\"\"\"\n    # TODO (Week 07): Accumulate dt per mode so sum equals total flight time.\n    raise NotImplementedError(\"Implement summarize_flight_modes in Week 07\")\n\n\ndef detect_safety_events(clean_rows, config):\n    \"\"\"Flag low battery, high tilt, low GPS lock, or geofence alerts.\"\"\"\n    # TODO (Week 07): Count each triggered rule independently on clean rows.\n    raise NotImplementedError(\"Implement detect_safety_events in Week 07\")\n\n\ndef plot_flight_summary(clean_rows, output_png):\n    \"\"\"Save 2-panel chart: top-down XY track (equal aspect) and Alt/Batt vs t.\"\"\"\n    # TODO (Week 08): Mark home (0,0), farthest point, labels, units, grid.\n    raise NotImplementedError(\"Implement plot_flight_summary in Week 08\")\n\n\ndef format_flight_debrief(kinematics, mode_times, alerts, rejected):\n    \"\"\"Format a plain-text post-flight debrief report.\"\"\"\n    # TODO (Week 08): Summarize flight stats, modes, safety flags, rejections.\n    raise NotImplementedError(\"Implement format_flight_debrief in Week 08\")\n\n\ndef run_pipeline(csv_path, output_png, config):\n    \"\"\"Coordinate all drone flight log analysis stages cleanly without duplicating math.\"\"\"\n    # TODO (Weeks 03-11): Call leaf stages in order and return debrief text.\n    raise NotImplementedError(\"Wire stages in run_pipeline\")\n\n\nif __name__ == \"__main__\":\n    # TODO (Week 11): Set input/output file paths from CONFIG and call run_pipeline().\n    # Optional extension: add CLI flags with argparse.\n    print(\"Starter skeleton loaded. Implement stages week by week.\")\n\n# --- PyQuest Entry Point ---\ndef run_step(dataset):\n    \"\"\"Entry point invoked by PyQuest Project Lab on your variant dataset.\"\"\"\n    # TODO: Implement and return the output dict for your active weekly milestone step.\n    raise NotImplementedError(\"Implement run_step(dataset) for your current project step\")\n",
    "outputSchema": {
      "w03_plan": [
        {
          "key": "stage_count",
          "type": "int",
          "desc": "Total number of pure pipeline stage functions"
        },
        {
          "key": "leaf_stages",
          "type": "list[str]",
          "desc": "Sorted stage names with zero incoming dependencies"
        },
        {
          "key": "orchestrator",
          "type": "str",
          "desc": "Top-level orchestrator function name (run_pipeline)"
        },
        {
          "key": "has_cycle",
          "type": "bool",
          "desc": "True if a cyclic dependency edge exists in dataset.edges"
        },
        {
          "key": "topo_order",
          "type": "list[str]",
          "desc": "Lexicographic topological order of stages ([] if cyclic)"
        }
      ],
      "w05_clean": [
        {
          "key": "total_rows",
          "type": "int",
          "desc": "Raw flight CSV rows"
        },
        {
          "key": "valid_count",
          "type": "int",
          "desc": "Clean rows after bounds, mode, time, and GPS glitch checks"
        },
        {
          "key": "rejected_count",
          "type": "int",
          "desc": "Total rejected rows"
        },
        {
          "key": "parse_error_count",
          "type": "int",
          "desc": "Rows rejected for non-numeric fields"
        },
        {
          "key": "gps_glitch_count",
          "type": "int",
          "desc": "Rows rejected for horizontal step speed > max_glitch_speed_mps"
        },
        {
          "key": "mean_clean_alt_m",
          "type": "float",
          "desc": "Mean altitude across clean rows (4dp)"
        }
      ],
      "w07_numpy_plot": [
        {
          "key": "valid_count",
          "type": "int",
          "desc": "Clean flight samples"
        },
        {
          "key": "rejected_count",
          "type": "int",
          "desc": "Rejected rows (including GPS glitches)"
        },
        {
          "key": "distance_2d_m",
          "type": "float",
          "desc": "Total 2D horizontal path distance in meters (4dp)"
        },
        {
          "key": "distance_3d_m",
          "type": "float",
          "desc": "Total 3D path distance in meters (4dp)"
        },
        {
          "key": "max_alt_m",
          "type": "float",
          "desc": "Maximum altitude in meters (4dp)"
        },
        {
          "key": "max_home_range_m",
          "type": "float",
          "desc": "Maximum horizontal distance from (0, 0) in meters (4dp)"
        },
        {
          "key": "safety_alert_count",
          "type": "int",
          "desc": "Total low-battery, high-tilt, and low-GPS-lock alert triggers"
        }
      ],
      "w09_tests": [
        {
          "key": "cases_total",
          "type": "int",
          "desc": "Total edge-case tests evaluated from dataset.cases"
        },
        {
          "key": "cases_passed",
          "type": "int",
          "desc": "Number of assertion/invariant cases that pass"
        },
        {
          "key": "invariants_ok",
          "type": "bool",
          "desc": "True when all stage invariants hold across all cases"
        },
        {
          "key": "corrupt_caught",
          "type": "int",
          "desc": "Total corrupt or invalid records caught across test cases"
        },
        {
          "key": "boundary_metric",
          "type": "float",
          "desc": "Total 2D path distance distance_2d_m (m) on the 'square_10x10' case (4dp)"
        }
      ],
      "w10_modules": [
        {
          "key": "valid_count",
          "type": "int",
          "desc": "Valid cleaned records/runs on the scaled multi-batch log"
        },
        {
          "key": "rejected_count",
          "type": "int",
          "desc": "Rejected corrupt records/runs on the scaled log"
        },
        {
          "key": "module_count",
          "type": "int",
          "desc": "Number of src/ modules listed in dataset.modules"
        },
        {
          "key": "loop_numpy_match",
          "type": "bool",
          "desc": "True if loop and NumPy metrics match within 1e-6"
        },
        {
          "key": "primary_metric",
          "type": "float",
          "desc": "Total 3D path distance distance_3d_m (m) on the scaled log (4dp)"
        }
      ],
      "w12_extend": [
        {
          "key": "valid_count",
          "type": "int",
          "desc": "Clean flight samples"
        },
        {
          "key": "rejected_count",
          "type": "int",
          "desc": "Rejected rows"
        },
        {
          "key": "distance_2d_m",
          "type": "float",
          "desc": "Total 2D distance in meters (4dp)"
        },
        {
          "key": "distance_3d_m",
          "type": "float",
          "desc": "Total 3D distance in meters (4dp)"
        },
        {
          "key": "max_alt_m",
          "type": "float",
          "desc": "Maximum altitude in meters (4dp)"
        },
        {
          "key": "max_home_range_m",
          "type": "float",
          "desc": "Max range from home (4dp)"
        },
        {
          "key": "safety_alert_count",
          "type": "int",
          "desc": "Safety alert triggers under active thresholds"
        },
        {
          "key": "geofence_violations",
          "type": "int",
          "desc": "Clean samples outside geofence_radius_m"
        },
        {
          "key": "battery_sag_v",
          "type": "float",
          "desc": "Initial battery voltage minus minimum battery voltage (4dp)"
        }
      ]
    },
    "steps": [
      {
        "step_id": "w03_plan",
        "label": "Week 3: Decomposition plan",
        "week": 3,
        "due_week": 3,
        "order_idx": 1,
        "prompt": "Week 03 · Decomposition plan Decompose the summarizer into 7 focused, testable pipeline stages (read_flight_csv, clean_flight_rows, compute_kinematics, summarize_flight_modes, detect_safety_events, plot_flight_summary, format_flight_debrief) with explicit I/O contracts and a dependency diagram wired by a thin run_pipeline(). (In PyQuest w03_plan, follow the 4-step iterative dependency-order recipe in the starter comments.)",
        "outputKeys": [
          {
            "key": "stage_count",
            "type": "int",
            "desc": "Total number of pure pipeline stage functions"
          },
          {
            "key": "leaf_stages",
            "type": "list[str]",
            "desc": "Sorted stage names with zero incoming dependencies"
          },
          {
            "key": "orchestrator",
            "type": "str",
            "desc": "Top-level orchestrator function name (run_pipeline)"
          },
          {
            "key": "has_cycle",
            "type": "bool",
            "desc": "True if a cyclic dependency edge exists in dataset.edges"
          },
          {
            "key": "topo_order",
            "type": "list[str]",
            "desc": "Lexicographic topological order of stages ([] if cyclic)"
          }
        ],
        "starterCode": "\"\"\"CP2 Project 10: Drone Flight Log Summarizer\nMilestone: w03_plan — Week 3: Decomposition plan\nStarter skeleton only — implement your pipeline functions and return all required keys.\n\"\"\"\n\n# Target pipeline stages: read_flight_csv, clean_flight_rows, compute_kinematics, summarize_flight_modes, detect_safety_events, plot_flight_summary, format_flight_debrief\n# Dataset keys: dataset[\"stages\"] (list of names), dataset[\"edges\"] (list of [src, dst] pairs), dataset[\"orchestrator\"]\n# 4-step dependency-order recipe (no graph library needed):\n#   1. Count incoming edges (in-degree) for every stage in dataset[\"stages\"].\n#   2. leaf_stages = sorted list of stages with in-degree == 0.\n#   3. Repeatedly pick the alphabetically first ready stage (in-degree == 0), append to topo_order,\n#      and subtract 1 from the in-degree of each stage it feeds.\n#   4. If len(topo_order) < len(stages): has_cycle = True and topo_order = []; else has_cycle = False.\n\ndef run_step(dataset):\n    \"\"\"Run w03_plan on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w03_plan): Replace None values with your computed results.\n    return {\n        \"stage_count\": None,  # int: Total number of pure pipeline stage functions\n        \"leaf_stages\": None,  # list[str]: Sorted stage names with zero incoming dependencies\n        \"orchestrator\": None,  # str: Top-level orchestrator function name (run_pipeline)\n        \"has_cycle\": None,  # bool: True if a cyclic dependency edge exists in dataset.edges\n        \"topo_order\": None,  # list[str]: Lexicographic topological order of stages ([] if cyclic)\n    }\n"
      },
      {
        "step_id": "w05_clean",
        "label": "Weeks 5–6: Read, validate, and clean",
        "week": 5,
        "due_week": 6,
        "order_idx": 2,
        "prompt": "Weeks 05–06 · Read, validate, and clean Verify all 8 CSV columns, parse numeric fields safely, enforce physical bounds on altitude, battery voltage, tilt angle, and satellite count, validate flight modes, enforce strictly increasing t_s, and reject GPS glitch jumps exceeding CONFIG[\"max_glitch_speed_mps\"].",
        "outputKeys": [
          {
            "key": "total_rows",
            "type": "int",
            "desc": "Raw flight CSV rows"
          },
          {
            "key": "valid_count",
            "type": "int",
            "desc": "Clean rows after bounds, mode, time, and GPS glitch checks"
          },
          {
            "key": "rejected_count",
            "type": "int",
            "desc": "Total rejected rows"
          },
          {
            "key": "parse_error_count",
            "type": "int",
            "desc": "Rows rejected for non-numeric fields"
          },
          {
            "key": "gps_glitch_count",
            "type": "int",
            "desc": "Rows rejected for horizontal step speed > max_glitch_speed_mps"
          },
          {
            "key": "mean_clean_alt_m",
            "type": "float",
            "desc": "Mean altitude across clean rows (4dp)"
          }
        ],
        "starterCode": "\"\"\"CP2 Project 10: Drone Flight Log Summarizer\nMilestone: w05_clean — Weeks 5–6: Read, validate, and clean\nStarter skeleton only — implement your pipeline functions and return all required keys.\n\"\"\"\n\nimport csv\nimport io\nimport numpy as np\n\n# Dataset keys: dataset[\"csv_text\"] (CSV string -> io.StringIO), dataset[\"config\"] (dict of limits)\n# GPS glitch: compare speed sqrt((x-prev_x)^2+(y-prev_y)^2)/(t-prev_t) against last VALID row; 2D/3D dist via np.sqrt(dx**2 + dy**2 [+ dz**2])\n# Safety alerts: count each triggered rule independently per row (low batt, high tilt, low gps_sats); geofence = home_range > geofence_radius_m\n\ndef run_step(dataset):\n    \"\"\"Run w05_clean on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w05_clean): Replace None values with your computed results.\n    return {\n        \"total_rows\": None,  # int: Raw flight CSV rows\n        \"valid_count\": None,  # int: Clean rows after bounds, mode, time, and GPS glitch checks\n        \"rejected_count\": None,  # int: Total rejected rows\n        \"parse_error_count\": None,  # int: Rows rejected for non-numeric fields\n        \"gps_glitch_count\": None,  # int: Rows rejected for horizontal step speed > max_glitch_speed_mps\n        \"mean_clean_alt_m\": None,  # float: Mean altitude across clean rows (4dp)\n    }\n"
      },
      {
        "step_id": "w07_numpy_plot",
        "label": "Weeks 7–8: Compute with NumPy & plot with Matplotlib",
        "week": 7,
        "due_week": 8,
        "order_idx": 3,
        "prompt": "Weeks 07–08 · Compute with NumPy & plot with Matplotlib Required core: Use NumPy np.diff and np.sqrt (optional: np.hypot) to compute 2D/3D step distances, speeds, climb rates, and range from home. Build mode-duration dictionaries and per-condition safety alert counts, then save a labeled two-panel Matplotlib PNG.",
        "outputKeys": [
          {
            "key": "valid_count",
            "type": "int",
            "desc": "Clean flight samples"
          },
          {
            "key": "rejected_count",
            "type": "int",
            "desc": "Rejected rows (including GPS glitches)"
          },
          {
            "key": "distance_2d_m",
            "type": "float",
            "desc": "Total 2D horizontal path distance in meters (4dp)"
          },
          {
            "key": "distance_3d_m",
            "type": "float",
            "desc": "Total 3D path distance in meters (4dp)"
          },
          {
            "key": "max_alt_m",
            "type": "float",
            "desc": "Maximum altitude in meters (4dp)"
          },
          {
            "key": "max_home_range_m",
            "type": "float",
            "desc": "Maximum horizontal distance from (0, 0) in meters (4dp)"
          },
          {
            "key": "safety_alert_count",
            "type": "int",
            "desc": "Total low-battery, high-tilt, and low-GPS-lock alert triggers"
          }
        ],
        "starterCode": "\"\"\"CP2 Project 10: Drone Flight Log Summarizer\nMilestone: w07_numpy_plot — Weeks 7–8: Compute with NumPy & plot with Matplotlib\nStarter skeleton only — implement your pipeline functions and return all required keys.\n\"\"\"\n\nimport csv\nimport io\nimport numpy as np\n\n# Dataset keys: dataset[\"csv_text\"] (CSV string -> io.StringIO), dataset[\"config\"] (dict of limits)\n# GPS glitch: compare speed sqrt((x-prev_x)^2+(y-prev_y)^2)/(t-prev_t) against last VALID row; 2D/3D dist via np.sqrt(dx**2 + dy**2 [+ dz**2])\n# Safety alerts: count each triggered rule independently per row (low batt, high tilt, low gps_sats); geofence = home_range > geofence_radius_m\n\ndef run_step(dataset):\n    \"\"\"Run w07_numpy_plot on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w07_numpy_plot): Replace None values with your computed results.\n    return {\n        \"valid_count\": None,  # int: Clean flight samples\n        \"rejected_count\": None,  # int: Rejected rows (including GPS glitches)\n        \"distance_2d_m\": None,  # float: Total 2D horizontal path distance in meters (4dp)\n        \"distance_3d_m\": None,  # float: Total 3D path distance in meters (4dp)\n        \"max_alt_m\": None,  # float: Maximum altitude in meters (4dp)\n        \"max_home_range_m\": None,  # float: Maximum horizontal distance from (0, 0) in meters (4dp)\n        \"safety_alert_count\": None,  # int: Total low-battery, high-tilt, and low-GPS-lock alert triggers\n    }\n"
      },
      {
        "step_id": "w09_tests",
        "label": "Week 9: assert unit & invariant tests",
        "week": 9,
        "due_week": 9,
        "order_idx": 4,
        "prompt": "Week 09 · assert unit & invariant tests Write assert tests verifying that a square 10 m × 10 m horizontal path yields exactly 40.0 m distance, sum of per-mode durations equals total flight duration, a 500 m single-second GPS spike is filtered out, and single-row flights do not crash.",
        "outputKeys": [
          {
            "key": "cases_total",
            "type": "int",
            "desc": "Total edge-case tests evaluated from dataset.cases"
          },
          {
            "key": "cases_passed",
            "type": "int",
            "desc": "Number of assertion/invariant cases that pass"
          },
          {
            "key": "invariants_ok",
            "type": "bool",
            "desc": "True when all stage invariants hold across all cases"
          },
          {
            "key": "corrupt_caught",
            "type": "int",
            "desc": "Total corrupt or invalid records caught across test cases"
          },
          {
            "key": "boundary_metric",
            "type": "float",
            "desc": "Total 2D path distance distance_2d_m (m) on the 'square_10x10' case (4dp)"
          }
        ],
        "starterCode": "\"\"\"CP2 Project 10: Drone Flight Log Summarizer\nMilestone: w09_tests — Week 9: assert unit & invariant tests\nStarter skeleton only — implement your pipeline functions and return all required keys.\n\"\"\"\n\nimport csv\nimport io\nimport numpy as np\n\n# Dataset keys: dataset[\"cases\"] (list of test case dicts), dataset[\"config\"]\n\ndef run_step(dataset):\n    \"\"\"Run w09_tests on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w09_tests): Replace None values with your computed results.\n    return {\n        \"cases_total\": None,  # int: Total edge-case tests evaluated from dataset.cases\n        \"cases_passed\": None,  # int: Number of assertion/invariant cases that pass\n        \"invariants_ok\": None,  # bool: True when all stage invariants hold across all cases\n        \"corrupt_caught\": None,  # int: Total corrupt or invalid records caught across test cases\n        \"boundary_metric\": None,  # float: Total 2D path distance distance_2d_m (m) on the 'square_10x10' case (4dp)\n    }\n"
      },
      {
        "step_id": "w10_modules",
        "label": "Weeks 10–11: Measure speed & split into modules",
        "week": 10,
        "due_week": 11,
        "order_idx": 5,
        "prompt": "Weeks 10–11 · Measure speed & split into modules Profile each stage with time.perf_counter() on a long high-rate flight log (compare loop vs NumPy 3D distance computation). Organize stages cleanly under src/ with if __name__ == \"__main__\":.",
        "outputKeys": [
          {
            "key": "valid_count",
            "type": "int",
            "desc": "Valid cleaned records/runs on the scaled multi-batch log"
          },
          {
            "key": "rejected_count",
            "type": "int",
            "desc": "Rejected corrupt records/runs on the scaled log"
          },
          {
            "key": "module_count",
            "type": "int",
            "desc": "Number of src/ modules listed in dataset.modules"
          },
          {
            "key": "loop_numpy_match",
            "type": "bool",
            "desc": "True if loop and NumPy metrics match within 1e-6"
          },
          {
            "key": "primary_metric",
            "type": "float",
            "desc": "Total 3D path distance distance_3d_m (m) on the scaled log (4dp)"
          }
        ],
        "starterCode": "\"\"\"CP2 Project 10: Drone Flight Log Summarizer\nMilestone: w10_modules — Weeks 10–11: Measure speed & split into modules\nStarter skeleton only — implement your pipeline functions and return all required keys.\n\"\"\"\n\nimport csv\nimport io\nimport numpy as np\n\n# Dataset keys: dataset[\"csv_text\"], dataset[\"config\"], dataset[\"modules\"] (list of src/ module names)\n\ndef run_step(dataset):\n    \"\"\"Run w10_modules on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w10_modules): Replace None values with your computed results.\n    return {\n        \"valid_count\": None,  # int: Valid cleaned records/runs on the scaled multi-batch log\n        \"rejected_count\": None,  # int: Rejected corrupt records/runs on the scaled log\n        \"module_count\": None,  # int: Number of src/ modules listed in dataset.modules\n        \"loop_numpy_match\": None,  # bool: True if loop and NumPy metrics match within 1e-6\n        \"primary_metric\": None,  # float: Total 3D path distance distance_3d_m (m) on the scaled log (4dp)\n    }\n"
      },
      {
        "step_id": "w12_extend",
        "label": "Weeks 12–14: Extend & final live presentation",
        "week": 12,
        "due_week": 14,
        "order_idx": 6,
        "prompt": "Weeks 12–14 · Extend & final live presentation Required core: Add circular geofence violation counts (home_range_m > CONFIG[\"geofence_radius_m\"]) and total battery sag (battery_sag_v) controlled via CONFIG. (Optional extension: clean waypoint CSV export or CLI flags --geofence-m, --min-batt-v.) Run live on an unseen mission log in Week 14 with one live change.",
        "outputKeys": [
          {
            "key": "valid_count",
            "type": "int",
            "desc": "Clean flight samples"
          },
          {
            "key": "rejected_count",
            "type": "int",
            "desc": "Rejected rows"
          },
          {
            "key": "distance_2d_m",
            "type": "float",
            "desc": "Total 2D distance in meters (4dp)"
          },
          {
            "key": "distance_3d_m",
            "type": "float",
            "desc": "Total 3D distance in meters (4dp)"
          },
          {
            "key": "max_alt_m",
            "type": "float",
            "desc": "Maximum altitude in meters (4dp)"
          },
          {
            "key": "max_home_range_m",
            "type": "float",
            "desc": "Max range from home (4dp)"
          },
          {
            "key": "safety_alert_count",
            "type": "int",
            "desc": "Safety alert triggers under active thresholds"
          },
          {
            "key": "geofence_violations",
            "type": "int",
            "desc": "Clean samples outside geofence_radius_m"
          },
          {
            "key": "battery_sag_v",
            "type": "float",
            "desc": "Initial battery voltage minus minimum battery voltage (4dp)"
          }
        ],
        "starterCode": "\"\"\"CP2 Project 10: Drone Flight Log Summarizer\nMilestone: w12_extend — Weeks 12–14: Extend & final live presentation\nStarter skeleton only — implement your pipeline functions and return all required keys.\n\"\"\"\n\nimport csv\nimport io\nimport numpy as np\n\n# Dataset keys: dataset[\"csv_text\"] (CSV string -> io.StringIO), dataset[\"config\"] (dict of limits)\n# GPS glitch: compare speed sqrt((x-prev_x)^2+(y-prev_y)^2)/(t-prev_t) against last VALID row; 2D/3D dist via np.sqrt(dx**2 + dy**2 [+ dz**2])\n# Safety alerts: count each triggered rule independently per row (low batt, high tilt, low gps_sats); geofence = home_range > geofence_radius_m\n\ndef run_step(dataset):\n    \"\"\"Run w12_extend on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w12_extend): Replace None values with your computed results.\n    return {\n        \"valid_count\": None,  # int: Clean flight samples\n        \"rejected_count\": None,  # int: Rejected rows\n        \"distance_2d_m\": None,  # float: Total 2D distance in meters (4dp)\n        \"distance_3d_m\": None,  # float: Total 3D distance in meters (4dp)\n        \"max_alt_m\": None,  # float: Maximum altitude in meters (4dp)\n        \"max_home_range_m\": None,  # float: Max range from home (4dp)\n        \"safety_alert_count\": None,  # int: Safety alert triggers under active thresholds\n        \"geofence_violations\": None,  # int: Clean samples outside geofence_radius_m\n        \"battery_sag_v\": None,  # float: Initial battery voltage minus minimum battery voltage (4dp)\n    }\n"
      }
    ],
    "stages": [
      "read_flight_csv",
      "clean_flight_rows",
      "compute_kinematics",
      "summarize_flight_modes",
      "detect_safety_events",
      "plot_flight_summary",
      "format_flight_debrief"
    ]
  },
  {
    "slug": "pid-tuning",
    "practiceConfig": {"settle_band_frac": 0.02, "steady_tail_frac": 0.1, "saturation_pct": 100.0, "max_allowed_overshoot_pct": 15.0, "score_weights": {"settling_time_s": 1.0, "overshoot_pct": 0.08, "iae": 0.05, "steady_error": 0.5}},
    "practiceBoundary": {"name": "exact_10pct_os", "data": {"plant": "DC_SERVO_SPEED_RPM", "setpoint": 100.0, "runs": [{"run_id": "TEST", "kp": 1, "ki": 0, "kd": 0, "t_s": [0, 1, 2, 3, 4, 5, 6, 7], "y": [0, 80, 110, 100, 100, 100, 100, 100]}]}},
    "number": 11,
    "title": "PID Tuning Comparison",
    "course_id": "cp2",
    "summary": "Build a JSON analysis pipeline that validates multi-run PID step-response tests, computes overshoot, settling time, trapezoidal IAE, steady-state error, and composite ranking score using the provided Control Formula Card, and plots overlaid responses.",
    "websiteUrl": "../../spring/cp2/projects/pid-tuning.html",
    "inputFormat": "JSON",
    "chips": [
      "Input: JSON",
      "7 pipeline functions",
      "NumPy + Matplotlib",
      "Graded in PyQuest"
    ],
    "publicSample": "{\n  \"plant\": \"DC_SERVO_SPEED_RPM\",\n  \"setpoint\": 100.0,\n  \"runs\": [\n    {\n      \"run_id\": \"P_SLOW\", \"kp\": 0.6, \"ki\": 0.0, \"kd\": 0.0,\n      \"t_s\":   [0.0, 0.2, 0.4, 0.6, 0.8, 1.0, 1.2, 1.4],\n      \"y\":     [0.0, 28.0, 52.0, 68.0, 77.0, 82.0, 84.5, 85.0],\n      \"u_pct\": [60,  43,   29,   19,   14,   11,   9,    9]\n    },\n    {\n      \"run_id\": \"PI_RING\", \"kp\": 1.8, \"ki\": 1.2, \"kd\": 0.0,\n      \"t_s\":   [0.0, 0.2, 0.4, 0.6, 0.8, 1.0, 1.2, 1.4],\n      \"y\":     [0.0, 62.0, 118.0, 109.0, 96.0, 102.5, 99.5, 100.1],\n      \"u_pct\": [100, 100,  -35,   -18,   12,   -5,    2,    0]\n    },\n    {\n      \"run_id\": \"PID_BAL\", \"kp\": 1.4, \"ki\": 0.8, \"kd\": 0.25,\n      \"t_s\":   [0.0, 0.2, 0.4, 0.6, 0.8, 1.0, 1.2, 1.4],\n      \"y\":     [0.0, 52.0, 91.0, 103.5, 101.2, 100.2, 100.0, 100.0],\n      \"u_pct\": [95,  64,   18,   -6,    -2,    1,     0,     0]\n    },\n    {\n      \"run_id\": \"BAD_LEN\", \"kp\": 1.0, \"ki\": 0.2, \"kd\": 0.1,\n      \"t_s\":   [0.0, 0.2, 0.4],\n      \"y\":     [0.0, 40.0],\n      \"u_pct\": [80,  45,  20]\n    }\n  ]\n}",
    "starterCode": "\"\"\"CP2 Project 11: PID Tuning Comparison (starter skeleton).\"\"\"\n\nimport json\nimport math\nimport numpy as np\nimport matplotlib.pyplot as plt\n\nREQUIRED_TOP_KEYS = (\"plant\", \"setpoint\", \"runs\")\nREQUIRED_RUN_KEYS = (\"run_id\", \"kp\", \"ki\", \"kd\", \"t_s\", \"y\", \"u_pct\")\n\nCONFIG = {\n    \"settle_band_frac\": 0.02,\n    \"steady_tail_frac\": 0.10,\n    \"saturation_pct\": 100.0,\n    \"max_allowed_overshoot_pct\": 15.0,\n    \"score_weights\": {\n        \"settling_time_s\": 1.0,\n        \"overshoot_pct\": 0.08,\n        \"iae\": 0.05,\n        \"steady_error\": 0.5,\n    },\n}\n\n\ndef read_pid_json(json_path):\n    \"\"\"Load PID benchmark JSON and validate REQUIRED_TOP_KEYS.\"\"\"\n    # TODO (Week 05): Read JSON and raise ValueError on missing/invalid schema.\n    raise NotImplementedError(\"Implement read_pid_json in Week 05\")\n\n\ndef validate_and_clean_runs(raw_runs):\n    \"\"\"Validate each run's keys, non-negative gains, lengths, and t_s order.\n\n    Returns:\n        Tuple (clean_runs, rejected_counts_by_reason).\n    \"\"\"\n    # TODO (Weeks 05-06): Convert vectors to NumPy arrays; count bad runs.\n    raise NotImplementedError(\"Implement validate_and_clean_runs in Weeks 05-06\")\n\n\ndef compute_step_metrics(run, setpoint, config):\n    \"\"\"Compute overshoot_pct, settling_time_s (fallback t_s[-1]), steady_error.\"\"\"\n    # TODO (Week 07): Follow the Control Metrics Formula Card in Section 01.\n    # Optional extension: compute 10%->90% rise_time_s.\n    raise NotImplementedError(\"Implement compute_step_metrics in Week 07\")\n\n\ndef compute_iae_and_effort(run, setpoint, config):\n    \"\"\"Compute trapezoidal IAE and actuator saturation percentage.\"\"\"\n    # TODO (Week 07): Integrate |setpoint - y| dt and measure |u_pct| >= saturation_pct.\n    raise NotImplementedError(\"Implement compute_iae_and_effort in Week 07\")\n\n\ndef rank_tunings(run_metrics, config):\n    \"\"\"Score and sort PID runs best-first (lowest score; tie-break by run_id).\"\"\"\n    # TODO (Week 07): Compute weighted score using config[\"score_weights\"].\n    raise NotImplementedError(\"Implement rank_tunings in Week 07\")\n\n\ndef plot_pid_comparison(clean_runs, ranked_metrics, setpoint, config, output_png):\n    \"\"\"Save 2-panel chart: overlaid step responses and score/overshoot bars.\"\"\"\n    # TODO (Week 08): Draw setpoint line, overlaid curves, and comparison bars.\n    raise NotImplementedError(\"Implement plot_pid_comparison in Week 08\")\n\n\ndef write_tuning_report(plant, ranked_metrics, rejected):\n    \"\"\"Format a plain-text ranked PID tuning comparison table.\"\"\"\n    # TODO (Week 08): Display gains, metrics, recommended winner, bad runs.\n    raise NotImplementedError(\"Implement write_tuning_report in Week 08\")\n\n\ndef run_pipeline(json_path, output_png, config):\n    \"\"\"Coordinate all PID benchmark stages cleanly without duplicating math.\"\"\"\n    # TODO (Weeks 03-11): Connect stages cleanly and return report string.\n    raise NotImplementedError(\"Wire stages in run_pipeline\")\n\n\nif __name__ == \"__main__\":\n    # TODO (Week 11): Set input/output file paths from CONFIG and call run_pipeline().\n    # Optional extension: add CLI flags with argparse.\n    print(\"Starter skeleton loaded. Implement stages week by week.\")\n\n# --- PyQuest Entry Point ---\ndef run_step(dataset):\n    \"\"\"Entry point invoked by PyQuest Project Lab on your variant dataset.\"\"\"\n    # TODO: Implement and return the output dict for your active weekly milestone step.\n    raise NotImplementedError(\"Implement run_step(dataset) for your current project step\")\n",
    "outputSchema": {
      "w03_plan": [
        {
          "key": "stage_count",
          "type": "int",
          "desc": "Total number of pure pipeline stage functions"
        },
        {
          "key": "leaf_stages",
          "type": "list[str]",
          "desc": "Sorted stage names with zero incoming dependencies"
        },
        {
          "key": "orchestrator",
          "type": "str",
          "desc": "Top-level orchestrator function name (run_pipeline)"
        },
        {
          "key": "has_cycle",
          "type": "bool",
          "desc": "True if a cyclic dependency edge exists in dataset.edges"
        },
        {
          "key": "topo_order",
          "type": "list[str]",
          "desc": "Lexicographic topological order of stages ([] if cyclic)"
        }
      ],
      "w05_clean": [
        {
          "key": "total_runs",
          "type": "int",
          "desc": "Total PID runs in JSON"
        },
        {
          "key": "valid_runs",
          "type": "int",
          "desc": "Runs passing key, equal-length, finite, gain, and monotonic t_s checks"
        },
        {
          "key": "rejected_runs",
          "type": "int",
          "desc": "Total invalid runs rejected"
        },
        {
          "key": "length_mismatch_count",
          "type": "int",
          "desc": "Runs rejected for mismatched t_s/y/u_pct lengths"
        },
        {
          "key": "other_invalid_count",
          "type": "int",
          "desc": "Runs rejected for null/NaN values, negative gains, or non-increasing t_s"
        },
        {
          "key": "total_valid_samples",
          "type": "int",
          "desc": "Sum of sample counts across valid runs"
        }
      ],
      "w07_numpy_plot": [
        {
          "key": "valid_runs",
          "type": "int",
          "desc": "Valid PID tuning runs"
        },
        {
          "key": "rejected_runs",
          "type": "int",
          "desc": "Rejected invalid runs"
        },
        {
          "key": "best_run_id",
          "type": "str",
          "desc": "run_id with lowest composite tuning score"
        },
        {
          "key": "best_overshoot_pct",
          "type": "float",
          "desc": "Percent overshoot of best run (4dp)"
        },
        {
          "key": "best_settling_time_s",
          "type": "float",
          "desc": "Settling time (within ±2% band; t_s[-1] fallback if unsettled) of best run in s (4dp)"
        },
        {
          "key": "best_iae",
          "type": "float",
          "desc": "Integral of absolute error of best run (4dp)"
        },
        {
          "key": "best_score",
          "type": "float",
          "desc": "Composite weighted score of best run (4dp)"
        }
      ],
      "w09_tests": [
        {
          "key": "cases_total",
          "type": "int",
          "desc": "Total edge-case tests evaluated from dataset.cases"
        },
        {
          "key": "cases_passed",
          "type": "int",
          "desc": "Number of assertion/invariant cases that pass"
        },
        {
          "key": "invariants_ok",
          "type": "bool",
          "desc": "True when all stage invariants hold across all cases"
        },
        {
          "key": "corrupt_caught",
          "type": "int",
          "desc": "Total corrupt or invalid records caught across test cases"
        },
        {
          "key": "boundary_metric",
          "type": "float",
          "desc": "Percent overshoot (%) on the 'exact_10pct_os' case (4dp)"
        }
      ],
      "w10_modules": [
        {
          "key": "valid_count",
          "type": "int",
          "desc": "Valid cleaned records/runs on the scaled multi-batch log"
        },
        {
          "key": "rejected_count",
          "type": "int",
          "desc": "Rejected corrupt records/runs on the scaled log"
        },
        {
          "key": "module_count",
          "type": "int",
          "desc": "Number of src/ modules listed in dataset.modules"
        },
        {
          "key": "loop_numpy_match",
          "type": "bool",
          "desc": "True if loop and NumPy metrics match within 1e-6"
        },
        {
          "key": "primary_metric",
          "type": "float",
          "desc": "Winning run IAE best_iae on the scaled log (4dp)"
        }
      ],
      "w12_extend": [
        {
          "key": "valid_runs",
          "type": "int",
          "desc": "Valid PID runs"
        },
        {
          "key": "rejected_runs",
          "type": "int",
          "desc": "Rejected runs"
        },
        {
          "key": "best_run_id",
          "type": "str",
          "desc": "Best-ranked run_id under active weights"
        },
        {
          "key": "best_overshoot_pct",
          "type": "float",
          "desc": "Best run overshoot % (4dp)"
        },
        {
          "key": "best_settling_time_s",
          "type": "float",
          "desc": "Settling time (within ±2% band; t_s[-1] fallback if unsettled) of best run in s (4dp)"
        },
        {
          "key": "best_iae",
          "type": "float",
          "desc": "Best run IAE (4dp)"
        },
        {
          "key": "best_score",
          "type": "float",
          "desc": "Best run composite score (4dp)"
        },
        {
          "key": "compliant_run_count",
          "type": "int",
          "desc": "Valid runs with overshoot_pct <= max_allowed_overshoot_pct"
        },
        {
          "key": "saturation_rate_pct",
          "type": "float",
          "desc": "Actuator saturation % of the best run (4dp)"
        }
      ]
    },
    "steps": [
      {
        "step_id": "w03_plan",
        "label": "Week 3: Decomposition plan",
        "week": 3,
        "due_week": 3,
        "order_idx": 1,
        "prompt": "Week 03 · Decomposition plan Decompose the benchmark into 7 focused, testable pipeline stages (read_pid_json, validate_and_clean_runs, compute_step_metrics, compute_iae_and_effort, rank_tunings, plot_pid_comparison, write_tuning_report) with contracts and a dependency diagram wired by a thin run_pipeline(). (In PyQuest w03_plan, follow the 4-step iterative dependency-order recipe in the starter comments.)",
        "outputKeys": [
          {
            "key": "stage_count",
            "type": "int",
            "desc": "Total number of pure pipeline stage functions"
          },
          {
            "key": "leaf_stages",
            "type": "list[str]",
            "desc": "Sorted stage names with zero incoming dependencies"
          },
          {
            "key": "orchestrator",
            "type": "str",
            "desc": "Top-level orchestrator function name (run_pipeline)"
          },
          {
            "key": "has_cycle",
            "type": "bool",
            "desc": "True if a cyclic dependency edge exists in dataset.edges"
          },
          {
            "key": "topo_order",
            "type": "list[str]",
            "desc": "Lexicographic topological order of stages ([] if cyclic)"
          }
        ],
        "starterCode": "\"\"\"CP2 Project 11: PID Tuning Comparison\nMilestone: w03_plan — Week 3: Decomposition plan\nStarter skeleton only — implement your pipeline functions and return all required keys.\n\"\"\"\n\n# Target pipeline stages: read_pid_json, validate_and_clean_runs, compute_step_metrics, compute_iae_and_effort, rank_tunings, plot_pid_comparison, write_tuning_report\n# Dataset keys: dataset[\"stages\"] (list of names), dataset[\"edges\"] (list of [src, dst] pairs), dataset[\"orchestrator\"]\n# 4-step dependency-order recipe (no graph library needed):\n#   1. Count incoming edges (in-degree) for every stage in dataset[\"stages\"].\n#   2. leaf_stages = sorted list of stages with in-degree == 0.\n#   3. Repeatedly pick the alphabetically first ready stage (in-degree == 0), append to topo_order,\n#      and subtract 1 from the in-degree of each stage it feeds.\n#   4. If len(topo_order) < len(stages): has_cycle = True and topo_order = []; else has_cycle = False.\n\ndef run_step(dataset):\n    \"\"\"Run w03_plan on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w03_plan): Replace None values with your computed results.\n    return {\n        \"stage_count\": None,  # int: Total number of pure pipeline stage functions\n        \"leaf_stages\": None,  # list[str]: Sorted stage names with zero incoming dependencies\n        \"orchestrator\": None,  # str: Top-level orchestrator function name (run_pipeline)\n        \"has_cycle\": None,  # bool: True if a cyclic dependency edge exists in dataset.edges\n        \"topo_order\": None,  # list[str]: Lexicographic topological order of stages ([] if cyclic)\n    }\n"
      },
      {
        "step_id": "w05_clean",
        "label": "Weeks 5–6: Read, validate, and clean",
        "week": 5,
        "due_week": 6,
        "order_idx": 2,
        "prompt": "Weeks 05–06 · Read, validate, and clean Validate top-level JSON schema (plant, setpoint, runs). For each run, verify equal lengths of t_s, y, and u_pct, reject negative PID gains or non-monotonic timestamps, drop or reject corrupt/ null samples per rule, and normalize output relative to setpoint cleanly.",
        "outputKeys": [
          {
            "key": "total_runs",
            "type": "int",
            "desc": "Total PID runs in JSON"
          },
          {
            "key": "valid_runs",
            "type": "int",
            "desc": "Runs passing key, equal-length, finite, gain, and monotonic t_s checks"
          },
          {
            "key": "rejected_runs",
            "type": "int",
            "desc": "Total invalid runs rejected"
          },
          {
            "key": "length_mismatch_count",
            "type": "int",
            "desc": "Runs rejected for mismatched t_s/y/u_pct lengths"
          },
          {
            "key": "other_invalid_count",
            "type": "int",
            "desc": "Runs rejected for null/NaN values, negative gains, or non-increasing t_s"
          },
          {
            "key": "total_valid_samples",
            "type": "int",
            "desc": "Sum of sample counts across valid runs"
          }
        ],
        "starterCode": "\"\"\"CP2 Project 11: PID Tuning Comparison\nMilestone: w05_clean — Weeks 5–6: Read, validate, and clean\nStarter skeleton only — implement your pipeline functions and return all required keys.\n\"\"\"\n\nimport numpy as np\n\n# Dataset keys: dataset[\"data\"] (parsed JSON dict), dataset[\"config\"] (dict of limits)\n\ndef run_step(dataset):\n    \"\"\"Run w05_clean on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w05_clean): Replace None values with your computed results.\n    return {\n        \"total_runs\": None,  # int: Total PID runs in JSON\n        \"valid_runs\": None,  # int: Runs passing key, equal-length, finite, gain, and monotonic t_s checks\n        \"rejected_runs\": None,  # int: Total invalid runs rejected\n        \"length_mismatch_count\": None,  # int: Runs rejected for mismatched t_s/y/u_pct lengths\n        \"other_invalid_count\": None,  # int: Runs rejected for null/NaN values, negative gains, or non-increasing t_s\n        \"total_valid_samples\": None,  # int: Sum of sample counts across valid runs\n    }\n"
      },
      {
        "step_id": "w07_numpy_plot",
        "label": "Weeks 7–8: Compute with NumPy & plot with Matplotlib",
        "week": 7,
        "due_week": 8,
        "order_idx": 3,
        "prompt": "Weeks 07–08 · Compute with NumPy & plot with Matplotlib Required core: Compute overshoot %, settling time (using t_s[-1] fallback if unsettled), steady-state error, trapezoidal IAE, and composite score with NumPy using the Formula Card. Rank tunings best-first and save a two-panel Matplotlib PNG with setpoint line and legend. (Optional extension: rise time, shaded ±2% band, and grouped comparison bars.)",
        "outputKeys": [
          {
            "key": "valid_runs",
            "type": "int",
            "desc": "Valid PID tuning runs"
          },
          {
            "key": "rejected_runs",
            "type": "int",
            "desc": "Rejected invalid runs"
          },
          {
            "key": "best_run_id",
            "type": "str",
            "desc": "run_id with lowest composite tuning score"
          },
          {
            "key": "best_overshoot_pct",
            "type": "float",
            "desc": "Percent overshoot of best run (4dp)"
          },
          {
            "key": "best_settling_time_s",
            "type": "float",
            "desc": "Settling time (within ±2% band; t_s[-1] fallback if unsettled) of best run in s (4dp)"
          },
          {
            "key": "best_iae",
            "type": "float",
            "desc": "Integral of absolute error of best run (4dp)"
          },
          {
            "key": "best_score",
            "type": "float",
            "desc": "Composite weighted score of best run (4dp)"
          }
        ],
        "starterCode": "\"\"\"CP2 Project 11: PID Tuning Comparison\nMilestone: w07_numpy_plot — Weeks 7–8: Compute with NumPy & plot with Matplotlib\nStarter skeleton only — implement your pipeline functions and return all required keys.\n\"\"\"\n\nimport math\nimport numpy as np\n\n# Dataset keys: dataset[\"data\"] (parsed JSON dict), dataset[\"config\"] (dict of limits)\n# Formulas: overshoot = max(0, (max(y)-sp)/sp*100); settling = first t[i] where all j>=i have |y[j]-sp|<=band (fallback t[-1]); iae = trapz(|sp-y|, t)\n# Tail & score: tail_n = max(1, math.ceil(len(y)*steady_tail_frac)); steady_err = abs(mean(y[-tail_n:]) - sp); score = w_s*settle + w_o*os + w_i*iae + w_e*steady_err\n\ndef run_step(dataset):\n    \"\"\"Run w07_numpy_plot on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w07_numpy_plot): Replace None values with your computed results.\n    return {\n        \"valid_runs\": None,  # int: Valid PID tuning runs\n        \"rejected_runs\": None,  # int: Rejected invalid runs\n        \"best_run_id\": None,  # str: run_id with lowest composite tuning score\n        \"best_overshoot_pct\": None,  # float: Percent overshoot of best run (4dp)\n        \"best_settling_time_s\": None,  # float: Settling time (within ±2% band; t_s[-1] fallback if unsettled) of best run in s (4dp)\n        \"best_iae\": None,  # float: Integral of absolute error of best run (4dp)\n        \"best_score\": None,  # float: Composite weighted score of best run (4dp)\n    }\n"
      },
      {
        "step_id": "w09_tests",
        "label": "Week 9: assert unit & invariant tests",
        "week": 9,
        "due_week": 9,
        "order_idx": 4,
        "prompt": "Week 09 · assert unit & invariant tests Write assert tests verifying an ideal step has 0.0 IAE, an exact 10% peak gives 10.0% overshoot, an overdamped curve has 0.0% overshoot, non-monotonic timestamps and negative gains are rejected, and mismatched array lengths are caught cleanly.",
        "outputKeys": [
          {
            "key": "cases_total",
            "type": "int",
            "desc": "Total edge-case tests evaluated from dataset.cases"
          },
          {
            "key": "cases_passed",
            "type": "int",
            "desc": "Number of assertion/invariant cases that pass"
          },
          {
            "key": "invariants_ok",
            "type": "bool",
            "desc": "True when all stage invariants hold across all cases"
          },
          {
            "key": "corrupt_caught",
            "type": "int",
            "desc": "Total corrupt or invalid records caught across test cases"
          },
          {
            "key": "boundary_metric",
            "type": "float",
            "desc": "Percent overshoot (%) on the 'exact_10pct_os' case (4dp)"
          }
        ],
        "starterCode": "\"\"\"CP2 Project 11: PID Tuning Comparison\nMilestone: w09_tests — Week 9: assert unit & invariant tests\nStarter skeleton only — implement your pipeline functions and return all required keys.\n\"\"\"\n\nimport math\nimport numpy as np\n\n# Dataset keys: dataset[\"cases\"] (list of test case dicts), dataset[\"config\"]\n\ndef run_step(dataset):\n    \"\"\"Run w09_tests on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w09_tests): Replace None values with your computed results.\n    return {\n        \"cases_total\": None,  # int: Total edge-case tests evaluated from dataset.cases\n        \"cases_passed\": None,  # int: Number of assertion/invariant cases that pass\n        \"invariants_ok\": None,  # bool: True when all stage invariants hold across all cases\n        \"corrupt_caught\": None,  # int: Total corrupt or invalid records caught across test cases\n        \"boundary_metric\": None,  # float: Percent overshoot (%) on the 'exact_10pct_os' case (4dp)\n    }\n"
      },
      {
        "step_id": "w10_modules",
        "label": "Weeks 10–11: Measure speed & split into modules",
        "week": 10,
        "due_week": 11,
        "order_idx": 5,
        "prompt": "Weeks 10–11 · Measure speed & split into modules Profile stages with time.perf_counter() across many dense step-response curves (compare loop vs NumPy IAE integration). Split code into clean src/ modules with if __name__ == \"__main__\":.",
        "outputKeys": [
          {
            "key": "valid_count",
            "type": "int",
            "desc": "Valid cleaned records/runs on the scaled multi-batch log"
          },
          {
            "key": "rejected_count",
            "type": "int",
            "desc": "Rejected corrupt records/runs on the scaled log"
          },
          {
            "key": "module_count",
            "type": "int",
            "desc": "Number of src/ modules listed in dataset.modules"
          },
          {
            "key": "loop_numpy_match",
            "type": "bool",
            "desc": "True if loop and NumPy metrics match within 1e-6"
          },
          {
            "key": "primary_metric",
            "type": "float",
            "desc": "Winning run IAE best_iae on the scaled log (4dp)"
          }
        ],
        "starterCode": "\"\"\"CP2 Project 11: PID Tuning Comparison\nMilestone: w10_modules — Weeks 10–11: Measure speed & split into modules\nStarter skeleton only — implement your pipeline functions and return all required keys.\n\"\"\"\n\nimport math\nimport numpy as np\n\n# Dataset keys: dataset[\"data\"], dataset[\"config\"], dataset[\"modules\"] (list of src/ module names)\n\ndef run_step(dataset):\n    \"\"\"Run w10_modules on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w10_modules): Replace None values with your computed results.\n    return {\n        \"valid_count\": None,  # int: Valid cleaned records/runs on the scaled multi-batch log\n        \"rejected_count\": None,  # int: Rejected corrupt records/runs on the scaled log\n        \"module_count\": None,  # int: Number of src/ modules listed in dataset.modules\n        \"loop_numpy_match\": None,  # bool: True if loop and NumPy metrics match within 1e-6\n        \"primary_metric\": None,  # float: Winning run IAE best_iae on the scaled log (4dp)\n    }\n"
      },
      {
        "step_id": "w12_extend",
        "label": "Weeks 12–14: Extend & final live presentation",
        "week": 12,
        "due_week": 14,
        "order_idx": 6,
        "prompt": "Weeks 12–14 · Extend & final live presentation Required core: Extend the benchmark with overshoot-compliance counts (overshoot_pct <= CONFIG[\"max_allowed_overshoot_pct\"]), winning-run actuator saturation %, and configurable score weights in CONFIG. (Optional extension: ITAE, CSV comparison export, or CLI flags --settle-band, --max-overshoot.) Run live on a fresh set of PID tunings in Week 14 with one live change.",
        "outputKeys": [
          {
            "key": "valid_runs",
            "type": "int",
            "desc": "Valid PID runs"
          },
          {
            "key": "rejected_runs",
            "type": "int",
            "desc": "Rejected runs"
          },
          {
            "key": "best_run_id",
            "type": "str",
            "desc": "Best-ranked run_id under active weights"
          },
          {
            "key": "best_overshoot_pct",
            "type": "float",
            "desc": "Best run overshoot % (4dp)"
          },
          {
            "key": "best_settling_time_s",
            "type": "float",
            "desc": "Settling time (within ±2% band; t_s[-1] fallback if unsettled) of best run in s (4dp)"
          },
          {
            "key": "best_iae",
            "type": "float",
            "desc": "Best run IAE (4dp)"
          },
          {
            "key": "best_score",
            "type": "float",
            "desc": "Best run composite score (4dp)"
          },
          {
            "key": "compliant_run_count",
            "type": "int",
            "desc": "Valid runs with overshoot_pct <= max_allowed_overshoot_pct"
          },
          {
            "key": "saturation_rate_pct",
            "type": "float",
            "desc": "Actuator saturation % of the best run (4dp)"
          }
        ],
        "starterCode": "\"\"\"CP2 Project 11: PID Tuning Comparison\nMilestone: w12_extend — Weeks 12–14: Extend & final live presentation\nStarter skeleton only — implement your pipeline functions and return all required keys.\n\"\"\"\n\nimport math\nimport numpy as np\n\n# Dataset keys: dataset[\"data\"] (parsed JSON dict), dataset[\"config\"] (dict of limits)\n# Formulas: overshoot = max(0, (max(y)-sp)/sp*100); settling = first t[i] where all j>=i have |y[j]-sp|<=band (fallback t[-1]); iae = trapz(|sp-y|, t)\n# Tail & score: tail_n = max(1, math.ceil(len(y)*steady_tail_frac)); steady_err = abs(mean(y[-tail_n:]) - sp); score = w_s*settle + w_o*os + w_i*iae + w_e*steady_err\n\ndef run_step(dataset):\n    \"\"\"Run w12_extend on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w12_extend): Replace None values with your computed results.\n    return {\n        \"valid_runs\": None,  # int: Valid PID runs\n        \"rejected_runs\": None,  # int: Rejected runs\n        \"best_run_id\": None,  # str: Best-ranked run_id under active weights\n        \"best_overshoot_pct\": None,  # float: Best run overshoot % (4dp)\n        \"best_settling_time_s\": None,  # float: Settling time (within ±2% band; t_s[-1] fallback if unsettled) of best run in s (4dp)\n        \"best_iae\": None,  # float: Best run IAE (4dp)\n        \"best_score\": None,  # float: Best run composite score (4dp)\n        \"compliant_run_count\": None,  # int: Valid runs with overshoot_pct <= max_allowed_overshoot_pct\n        \"saturation_rate_pct\": None,  # float: Actuator saturation % of the best run (4dp)\n    }\n"
      }
    ],
    "stages": [
      "read_pid_json",
      "validate_and_clean_runs",
      "compute_step_metrics",
      "compute_iae_and_effort",
      "rank_tunings",
      "plot_pid_comparison",
      "write_tuning_report"
    ]
  },
  {
    "slug": "elevator-log",
    "practiceConfig": {"min_floor": 0, "max_floor": 10, "max_sensor_load_kg": 2000.0, "rated_load_kg": 800.0, "long_wait_s": 45.0},
    "practiceBoundary": {"name": "exact_wait_15s", "csv_text": "timestamp_s,event_id,car_id,event_type,floor,load_kg,fault_code\n0,E1,HALL,CALL,0,0,NONE\n15,E2,C1,ARRIVE,0,0,NONE\n16,E3,C1,DOOR_OPEN,0,0,NONE"},
    "number": 12,
    "title": "Elevator Event Log Analyzer",
    "course_id": "cp2",
    "summary": "Build a Python pipeline that cleans multi-car elevator event CSV logs, pairs hall CALLs to ARRIVEs via a per-floor FIFO queue to compute passenger wait-time distributions with NumPy, summarizes floor traffic and faults, and plots service diagnostics.",
    "websiteUrl": "../../spring/cp2/projects/elevator-log.html",
    "inputFormat": "CSV",
    "chips": [
      "Input: CSV",
      "7 pipeline functions",
      "NumPy + Matplotlib",
      "Graded in PyQuest"
    ],
    "publicSample": "timestamp_s,event_id,car_id,event_type,floor,load_kg,fault_code\n10.0,EV001,HALL,CALL,0,0.0,NONE\n24.5,EV002,C1,ARRIVE,0,0.0,NONE\n25.5,EV003,C1,DOOR_OPEN,0,0.0,NONE\n34.0,EV004,C1,DOOR_CLOSE,0,310.0,NONE\n35.0,EV005,C1,DEPART,0,310.0,NONE\n52.0,EV006,C1,ARRIVE,6,310.0,NONE\n58.0,EV007,HALL,CALL,4,0.0,NONE\n64.0,EV008,C2,ARRIVE,15,120.0,NONE\n71.5,EV009,C2,ARRIVE,4,150.0,NONE\n72.5,EV010,C2,DOOR_OPEN,4,150.0,NONE\n83.0,EV011,C2,FAULT,4,920.0,E_OVERLOAD\n88.0,EV012,C2,DOOR_CLOSE,4,680.0,NONE\n95.0,EV013,C1,BAD_EVENT,6,200.0,NONE\n102.0,EV014,HALL,CALL,9,0.0,NONE\n110.0,EV015,C1,ARRIVE,3,-45.0,NONE\n120.0,EV016,C1,FAULT,6,0.0,E_DOOR",
    "starterCode": "\"\"\"CP2 Project 12: Elevator Event Log Analyzer (starter skeleton).\"\"\"\n\nimport csv\nimport numpy as np\nimport matplotlib.pyplot as plt\n\nREQUIRED_COLUMNS = (\n    \"timestamp_s\", \"event_id\", \"car_id\",\n    \"event_type\", \"floor\", \"load_kg\", \"fault_code\",\n)\nVALID_EVENTS = {\"CALL\", \"ARRIVE\", \"DOOR_OPEN\", \"DOOR_CLOSE\", \"DEPART\", \"FAULT\"}\n\nCONFIG = {\n    \"min_floor\": 0,\n    \"max_floor\": 10,\n    \"max_sensor_load_kg\": 2000.0,\n    \"rated_load_kg\": 800.0,\n    \"long_wait_s\": 45.0,\n}\n\n\ndef read_elevator_csv(csv_path):\n    \"\"\"Read raw elevator CSV rows and validate REQUIRED_COLUMNS.\"\"\"\n    # TODO (Week 05): Read rows via csv.DictReader and check required headers.\n    raise NotImplementedError(\"Implement read_elevator_csv in Week 05\")\n\n\ndef clean_elevator_events(raw_rows, config):\n    \"\"\"Validate events, normalize types/fault codes, count rejected rows.\n\n    Returns:\n        Tuple (clean_events, rejected_counts_by_reason).\n    \"\"\"\n    # TODO (Weeks 05-06): Check floors, load bounds, valid event types, order.\n    raise NotImplementedError(\"Implement clean_elevator_events in Weeks 05-06\")\n\n\ndef pair_call_wait_times(clean_events):\n    \"\"\"Pair floor CALL events to next ARRIVE on the same floor (FIFO per floor).\n\n    Returns:\n        Tuple (wait_times_s NumPy array, unmatched_call_count).\n    \"\"\"\n    # TODO (Week 07): Append CALL times to pending[floor]; pop(0) on ARRIVE.\n    raise NotImplementedError(\"Implement pair_call_wait_times in Week 07\")\n\n\ndef compute_service_metrics(clean_events, wait_times_s, unmatched_calls, config):\n    \"\"\"Compute wait mean/median/p95/max, long_wait_pct, and overload count.\"\"\"\n    # TODO (Week 07): Vectorize wait stats; guard empty wait arrays cleanly.\n    raise NotImplementedError(\"Implement compute_service_metrics in Week 07\")\n\n\ndef summarize_floors_and_faults(clean_events):\n    \"\"\"Build arrivals-per-floor dict, busiest floor, and fault-code counts.\"\"\"\n    # TODO (Week 07): Tally floor traffic and non-NONE fault frequencies.\n    raise NotImplementedError(\"Implement summarize_floors_and_faults in Week 07\")\n\n\ndef plot_elevator_report(wait_times_s, floor_counts, metrics, output_png):\n    \"\"\"Save 2-panel chart: wait-time histogram and arrivals-per-floor bars.\"\"\"\n    # TODO (Week 08): Mark mean & p95 wait lines; label axes, units, grid.\n    raise NotImplementedError(\"Implement plot_elevator_report in Week 08\")\n\n\ndef format_service_summary(metrics, floor_fault_summary, rejected):\n    \"\"\"Format a plain-text elevator service and reliability report.\"\"\"\n    # TODO (Week 08): Report wait stats, busiest floor, faults, rejections.\n    raise NotImplementedError(\"Implement format_service_summary in Week 08\")\n\n\ndef run_pipeline(csv_path, output_png, config):\n    \"\"\"Coordinate all elevator event-log analysis stages cleanly without duplicating math.\"\"\"\n    # TODO (Weeks 03-11): Connect leaf stages cleanly and return report string.\n    raise NotImplementedError(\"Wire stages in run_pipeline\")\n\n\nif __name__ == \"__main__\":\n    # TODO (Week 11): Set input/output file paths from CONFIG and call run_pipeline().\n    # Optional extension: add CLI flags with argparse.\n    print(\"Starter skeleton loaded. Implement stages week by week.\")\n\n# --- PyQuest Entry Point ---\ndef run_step(dataset):\n    \"\"\"Entry point invoked by PyQuest Project Lab on your variant dataset.\"\"\"\n    # TODO: Implement and return the output dict for your active weekly milestone step.\n    raise NotImplementedError(\"Implement run_step(dataset) for your current project step\")\n",
    "outputSchema": {
      "w03_plan": [
        {
          "key": "stage_count",
          "type": "int",
          "desc": "Total number of pure pipeline stage functions"
        },
        {
          "key": "leaf_stages",
          "type": "list[str]",
          "desc": "Sorted stage names with zero incoming dependencies"
        },
        {
          "key": "orchestrator",
          "type": "str",
          "desc": "Top-level orchestrator function name (run_pipeline)"
        },
        {
          "key": "has_cycle",
          "type": "bool",
          "desc": "True if a cyclic dependency edge exists in dataset.edges"
        },
        {
          "key": "topo_order",
          "type": "list[str]",
          "desc": "Lexicographic topological order of stages ([] if cyclic)"
        }
      ],
      "w05_clean": [
        {
          "key": "total_rows",
          "type": "int",
          "desc": "Raw elevator event CSV rows"
        },
        {
          "key": "valid_count",
          "type": "int",
          "desc": "Clean events passing floor, load, event_type, and time checks"
        },
        {
          "key": "rejected_count",
          "type": "int",
          "desc": "Total rejected rows"
        },
        {
          "key": "parse_error_count",
          "type": "int",
          "desc": "Rows rejected for non-numeric floor/load/timestamp"
        },
        {
          "key": "range_error_count",
          "type": "int",
          "desc": "Rows rejected for out-of-range floor/load, invalid event_type, or backward time"
        },
        {
          "key": "mean_clean_load_kg",
          "type": "float",
          "desc": "Mean load_kg across clean rows (4dp)"
        }
      ],
      "w07_numpy_plot": [
        {
          "key": "valid_count",
          "type": "int",
          "desc": "Clean elevator events"
        },
        {
          "key": "rejected_count",
          "type": "int",
          "desc": "Rejected corrupt rows"
        },
        {
          "key": "paired_calls",
          "type": "int",
          "desc": "Hall CALL events paired to a subsequent same-floor ARRIVE"
        },
        {
          "key": "unmatched_calls",
          "type": "int",
          "desc": "Pending CALL events never served before EOF"
        },
        {
          "key": "mean_wait_s",
          "type": "float",
          "desc": "Mean passenger wait time in seconds (4dp)"
        },
        {
          "key": "p95_wait_s",
          "type": "float",
          "desc": "95th-percentile passenger wait time in seconds (4dp)"
        },
        {
          "key": "busiest_floor",
          "type": "int",
          "desc": "Floor with most ARRIVE events (tie-break lowest floor)"
        },
        {
          "key": "overload_count",
          "type": "int",
          "desc": "Clean events with load_kg > rated_load_kg"
        }
      ],
      "w09_tests": [
        {
          "key": "cases_total",
          "type": "int",
          "desc": "Total edge-case tests evaluated from dataset.cases"
        },
        {
          "key": "cases_passed",
          "type": "int",
          "desc": "Number of assertion/invariant cases that pass"
        },
        {
          "key": "invariants_ok",
          "type": "bool",
          "desc": "True when all stage invariants hold across all cases"
        },
        {
          "key": "corrupt_caught",
          "type": "int",
          "desc": "Total corrupt or invalid records caught across test cases"
        },
        {
          "key": "boundary_metric",
          "type": "float",
          "desc": "Passenger wait time (s) on the 'exact_wait_15s' case (4dp)"
        }
      ],
      "w10_modules": [
        {
          "key": "valid_count",
          "type": "int",
          "desc": "Valid cleaned records/runs on the scaled multi-batch log"
        },
        {
          "key": "rejected_count",
          "type": "int",
          "desc": "Rejected corrupt records/runs on the scaled log"
        },
        {
          "key": "module_count",
          "type": "int",
          "desc": "Number of src/ modules listed in dataset.modules"
        },
        {
          "key": "loop_numpy_match",
          "type": "bool",
          "desc": "True if loop and NumPy metrics match within 1e-6"
        },
        {
          "key": "primary_metric",
          "type": "float",
          "desc": "Mean passenger wait time mean_wait_s (s) on the scaled log (4dp)"
        }
      ],
      "w12_extend": [
        {
          "key": "valid_count",
          "type": "int",
          "desc": "Clean elevator events"
        },
        {
          "key": "rejected_count",
          "type": "int",
          "desc": "Rejected rows"
        },
        {
          "key": "paired_calls",
          "type": "int",
          "desc": "Paired hall calls"
        },
        {
          "key": "unmatched_calls",
          "type": "int",
          "desc": "Unmatched hall calls"
        },
        {
          "key": "mean_wait_s",
          "type": "float",
          "desc": "Mean wait time in seconds (4dp)"
        },
        {
          "key": "p95_wait_s",
          "type": "float",
          "desc": "95th-percentile wait time in seconds (4dp)"
        },
        {
          "key": "busiest_floor",
          "type": "int",
          "desc": "Busiest floor number"
        },
        {
          "key": "overload_count",
          "type": "int",
          "desc": "Events exceeding active rated_load_kg"
        },
        {
          "key": "floors_traveled_total",
          "type": "int",
          "desc": "Total floors traveled across consecutive ARRIVE events per car"
        },
        {
          "key": "long_wait_pct",
          "type": "float",
          "desc": "Percent of paired waits exceeding long_wait_s (4dp)"
        }
      ]
    },
    "steps": [
      {
        "step_id": "w03_plan",
        "label": "Week 3: Decomposition plan",
        "week": 3,
        "due_week": 3,
        "order_idx": 1,
        "prompt": "Week 03 · Decomposition plan Decompose the analyzer into 7 focused, testable pipeline stages (read_elevator_csv, clean_elevator_events, pair_call_wait_times, compute_service_metrics, summarize_floors_and_faults, plot_elevator_report, format_service_summary) with explicit I/O contracts and a dependency diagram wired by a thin run_pipeline(). (In PyQuest w03_plan, follow the 4-step iterative dependency-order recipe in the starter comments.)",
        "outputKeys": [
          {
            "key": "stage_count",
            "type": "int",
            "desc": "Total number of pure pipeline stage functions"
          },
          {
            "key": "leaf_stages",
            "type": "list[str]",
            "desc": "Sorted stage names with zero incoming dependencies"
          },
          {
            "key": "orchestrator",
            "type": "str",
            "desc": "Top-level orchestrator function name (run_pipeline)"
          },
          {
            "key": "has_cycle",
            "type": "bool",
            "desc": "True if a cyclic dependency edge exists in dataset.edges"
          },
          {
            "key": "topo_order",
            "type": "list[str]",
            "desc": "Lexicographic topological order of stages ([] if cyclic)"
          }
        ],
        "starterCode": "\"\"\"CP2 Project 12: Elevator Event Log Analyzer\nMilestone: w03_plan — Week 3: Decomposition plan\nStarter skeleton only — implement your pipeline functions and return all required keys.\n\"\"\"\n\n# Target pipeline stages: read_elevator_csv, clean_elevator_events, pair_call_wait_times, compute_service_metrics, summarize_floors_and_faults, plot_elevator_report, format_service_summary\n# Dataset keys: dataset[\"stages\"] (list of names), dataset[\"edges\"] (list of [src, dst] pairs), dataset[\"orchestrator\"]\n# 4-step dependency-order recipe (no graph library needed):\n#   1. Count incoming edges (in-degree) for every stage in dataset[\"stages\"].\n#   2. leaf_stages = sorted list of stages with in-degree == 0.\n#   3. Repeatedly pick the alphabetically first ready stage (in-degree == 0), append to topo_order,\n#      and subtract 1 from the in-degree of each stage it feeds.\n#   4. If len(topo_order) < len(stages): has_cycle = True and topo_order = []; else has_cycle = False.\n\ndef run_step(dataset):\n    \"\"\"Run w03_plan on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w03_plan): Replace None values with your computed results.\n    return {\n        \"stage_count\": None,  # int: Total number of pure pipeline stage functions\n        \"leaf_stages\": None,  # list[str]: Sorted stage names with zero incoming dependencies\n        \"orchestrator\": None,  # str: Top-level orchestrator function name (run_pipeline)\n        \"has_cycle\": None,  # bool: True if a cyclic dependency edge exists in dataset.edges\n        \"topo_order\": None,  # list[str]: Lexicographic topological order of stages ([] if cyclic)\n    }\n"
      },
      {
        "step_id": "w05_clean",
        "label": "Weeks 5–6: Read, validate, and clean",
        "week": 5,
        "due_week": 6,
        "order_idx": 2,
        "prompt": "Weeks 05–06 · Read, validate, and clean Validate all 7 CSV columns, check floor range (0..10 integer), check valid event types, filter negative or impossible passenger loads (> 2000 kg), enforce non-decreasing timestamps, and normalize event/fault codes cleanly without mutating raw rows.",
        "outputKeys": [
          {
            "key": "total_rows",
            "type": "int",
            "desc": "Raw elevator event CSV rows"
          },
          {
            "key": "valid_count",
            "type": "int",
            "desc": "Clean events passing floor, load, event_type, and time checks"
          },
          {
            "key": "rejected_count",
            "type": "int",
            "desc": "Total rejected rows"
          },
          {
            "key": "parse_error_count",
            "type": "int",
            "desc": "Rows rejected for non-numeric floor/load/timestamp"
          },
          {
            "key": "range_error_count",
            "type": "int",
            "desc": "Rows rejected for out-of-range floor/load, invalid event_type, or backward time"
          },
          {
            "key": "mean_clean_load_kg",
            "type": "float",
            "desc": "Mean load_kg across clean rows (4dp)"
          }
        ],
        "starterCode": "\"\"\"CP2 Project 12: Elevator Event Log Analyzer\nMilestone: w05_clean — Weeks 5–6: Read, validate, and clean\nStarter skeleton only — implement your pipeline functions and return all required keys.\n\"\"\"\n\nimport csv\nimport io\nimport numpy as np\n\n# Dataset keys: dataset[\"csv_text\"] (CSV string -> io.StringIO), dataset[\"config\"] (dict of limits)\n\ndef run_step(dataset):\n    \"\"\"Run w05_clean on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w05_clean): Replace None values with your computed results.\n    return {\n        \"total_rows\": None,  # int: Raw elevator event CSV rows\n        \"valid_count\": None,  # int: Clean events passing floor, load, event_type, and time checks\n        \"rejected_count\": None,  # int: Total rejected rows\n        \"parse_error_count\": None,  # int: Rows rejected for non-numeric floor/load/timestamp\n        \"range_error_count\": None,  # int: Rows rejected for out-of-range floor/load, invalid event_type, or backward time\n        \"mean_clean_load_kg\": None,  # float: Mean load_kg across clean rows (4dp)\n    }\n"
      },
      {
        "step_id": "w07_numpy_plot",
        "label": "Weeks 7–8: Compute with NumPy & plot with Matplotlib",
        "week": 7,
        "due_week": 8,
        "order_idx": 3,
        "prompt": "Weeks 07–08 · Compute with NumPy & plot with Matplotlib Required core: Pair hall calls to arrivals using the per-floor FIFO queue rule, compute wait-time mean and 95th percentile with NumPy, build floor-traffic and fault-frequency dictionaries, and save a labeled two-panel Matplotlib PNG (wait histogram + floor demand bar chart). (Optional extension: door dwell time stats.)",
        "outputKeys": [
          {
            "key": "valid_count",
            "type": "int",
            "desc": "Clean elevator events"
          },
          {
            "key": "rejected_count",
            "type": "int",
            "desc": "Rejected corrupt rows"
          },
          {
            "key": "paired_calls",
            "type": "int",
            "desc": "Hall CALL events paired to a subsequent same-floor ARRIVE"
          },
          {
            "key": "unmatched_calls",
            "type": "int",
            "desc": "Pending CALL events never served before EOF"
          },
          {
            "key": "mean_wait_s",
            "type": "float",
            "desc": "Mean passenger wait time in seconds (4dp)"
          },
          {
            "key": "p95_wait_s",
            "type": "float",
            "desc": "95th-percentile passenger wait time in seconds (4dp)"
          },
          {
            "key": "busiest_floor",
            "type": "int",
            "desc": "Floor with most ARRIVE events (tie-break lowest floor)"
          },
          {
            "key": "overload_count",
            "type": "int",
            "desc": "Clean events with load_kg > rated_load_kg"
          }
        ],
        "starterCode": "\"\"\"CP2 Project 12: Elevator Event Log Analyzer\nMilestone: w07_numpy_plot — Weeks 7–8: Compute with NumPy & plot with Matplotlib\nStarter skeleton only — implement your pipeline functions and return all required keys.\n\"\"\"\n\nimport csv\nimport io\nimport numpy as np\n\n# Dataset keys: dataset[\"csv_text\"] (CSV string -> io.StringIO), dataset[\"config\"] (dict of limits)\n# FIFO pairing: append CALL timestamp to pending[floor]; on ARRIVE pop(0) oldest pending call (wait = arrive_ts - call_ts); leftovers = unmatched_calls\n# Extended: floors_traveled_total = sum(|floor[k] - floor[k-1]|) across consecutive ARRIVEs per car_id; long_wait_pct = 100 * count(wait > long_wait_s) / len(waits)\n\ndef run_step(dataset):\n    \"\"\"Run w07_numpy_plot on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w07_numpy_plot): Replace None values with your computed results.\n    return {\n        \"valid_count\": None,  # int: Clean elevator events\n        \"rejected_count\": None,  # int: Rejected corrupt rows\n        \"paired_calls\": None,  # int: Hall CALL events paired to a subsequent same-floor ARRIVE\n        \"unmatched_calls\": None,  # int: Pending CALL events never served before EOF\n        \"mean_wait_s\": None,  # float: Mean passenger wait time in seconds (4dp)\n        \"p95_wait_s\": None,  # float: 95th-percentile passenger wait time in seconds (4dp)\n        \"busiest_floor\": None,  # int: Floor with most ARRIVE events (tie-break lowest floor)\n        \"overload_count\": None,  # int: Clean events with load_kg > rated_load_kg\n    }\n"
      },
      {
        "step_id": "w09_tests",
        "label": "Week 9: assert unit & invariant tests",
        "week": 9,
        "due_week": 9,
        "order_idx": 4,
        "prompt": "Week 09 · assert unit & invariant tests Write assert tests verifying exact call-to-arrival wait math, unmatched trailing CALL events counted without crashing, an ARRIVE with no pending CALL ignored safely, zero-fault logs returning empty fault dicts, and bad floors rejected.",
        "outputKeys": [
          {
            "key": "cases_total",
            "type": "int",
            "desc": "Total edge-case tests evaluated from dataset.cases"
          },
          {
            "key": "cases_passed",
            "type": "int",
            "desc": "Number of assertion/invariant cases that pass"
          },
          {
            "key": "invariants_ok",
            "type": "bool",
            "desc": "True when all stage invariants hold across all cases"
          },
          {
            "key": "corrupt_caught",
            "type": "int",
            "desc": "Total corrupt or invalid records caught across test cases"
          },
          {
            "key": "boundary_metric",
            "type": "float",
            "desc": "Passenger wait time (s) on the 'exact_wait_15s' case (4dp)"
          }
        ],
        "starterCode": "\"\"\"CP2 Project 12: Elevator Event Log Analyzer\nMilestone: w09_tests — Week 9: assert unit & invariant tests\nStarter skeleton only — implement your pipeline functions and return all required keys.\n\"\"\"\n\nimport csv\nimport io\nimport numpy as np\n\n# Dataset keys: dataset[\"cases\"] (list of test case dicts), dataset[\"config\"]\n\ndef run_step(dataset):\n    \"\"\"Run w09_tests on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w09_tests): Replace None values with your computed results.\n    return {\n        \"cases_total\": None,  # int: Total edge-case tests evaluated from dataset.cases\n        \"cases_passed\": None,  # int: Number of assertion/invariant cases that pass\n        \"invariants_ok\": None,  # bool: True when all stage invariants hold across all cases\n        \"corrupt_caught\": None,  # int: Total corrupt or invalid records caught across test cases\n        \"boundary_metric\": None,  # float: Passenger wait time (s) on the 'exact_wait_15s' case (4dp)\n    }\n"
      },
      {
        "step_id": "w10_modules",
        "label": "Weeks 10–11: Measure speed & split into modules",
        "week": 10,
        "due_week": 11,
        "order_idx": 5,
        "prompt": "Weeks 10–11 · Measure speed & split into modules Profile stages with time.perf_counter() on a full-day multi-car event log (compare nested-loop vs dictionary-assisted call pairing). Move stages into clean src/ modules with if __name__ == \"__main__\":.",
        "outputKeys": [
          {
            "key": "valid_count",
            "type": "int",
            "desc": "Valid cleaned records/runs on the scaled multi-batch log"
          },
          {
            "key": "rejected_count",
            "type": "int",
            "desc": "Rejected corrupt records/runs on the scaled log"
          },
          {
            "key": "module_count",
            "type": "int",
            "desc": "Number of src/ modules listed in dataset.modules"
          },
          {
            "key": "loop_numpy_match",
            "type": "bool",
            "desc": "True if loop and NumPy metrics match within 1e-6"
          },
          {
            "key": "primary_metric",
            "type": "float",
            "desc": "Mean passenger wait time mean_wait_s (s) on the scaled log (4dp)"
          }
        ],
        "starterCode": "\"\"\"CP2 Project 12: Elevator Event Log Analyzer\nMilestone: w10_modules — Weeks 10–11: Measure speed & split into modules\nStarter skeleton only — implement your pipeline functions and return all required keys.\n\"\"\"\n\nimport csv\nimport io\nimport numpy as np\n\n# Dataset keys: dataset[\"csv_text\"], dataset[\"config\"], dataset[\"modules\"] (list of src/ module names)\n\ndef run_step(dataset):\n    \"\"\"Run w10_modules on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w10_modules): Replace None values with your computed results.\n    return {\n        \"valid_count\": None,  # int: Valid cleaned records/runs on the scaled multi-batch log\n        \"rejected_count\": None,  # int: Rejected corrupt records/runs on the scaled log\n        \"module_count\": None,  # int: Number of src/ modules listed in dataset.modules\n        \"loop_numpy_match\": None,  # bool: True if loop and NumPy metrics match within 1e-6\n        \"primary_metric\": None,  # float: Mean passenger wait time mean_wait_s (s) on the scaled log (4dp)\n    }\n"
      },
      {
        "step_id": "w12_extend",
        "label": "Weeks 12–14: Extend & final live presentation",
        "week": 12,
        "due_week": 14,
        "order_idx": 6,
        "prompt": "Weeks 12–14 · Extend & final live presentation Required core: Extend the analyzer with total vertical floors traveled across all cars (floors_traveled_total), percentage of long waits (wait_s > CONFIG[\"long_wait_s\"]), and configurable CONFIG thresholds. (Optional extension: per-car utilization breakdown or CLI flags --car, --overload-kg.) Present and run live on an unseen building event log in Week 14 with one live change.",
        "outputKeys": [
          {
            "key": "valid_count",
            "type": "int",
            "desc": "Clean elevator events"
          },
          {
            "key": "rejected_count",
            "type": "int",
            "desc": "Rejected rows"
          },
          {
            "key": "paired_calls",
            "type": "int",
            "desc": "Paired hall calls"
          },
          {
            "key": "unmatched_calls",
            "type": "int",
            "desc": "Unmatched hall calls"
          },
          {
            "key": "mean_wait_s",
            "type": "float",
            "desc": "Mean wait time in seconds (4dp)"
          },
          {
            "key": "p95_wait_s",
            "type": "float",
            "desc": "95th-percentile wait time in seconds (4dp)"
          },
          {
            "key": "busiest_floor",
            "type": "int",
            "desc": "Busiest floor number"
          },
          {
            "key": "overload_count",
            "type": "int",
            "desc": "Events exceeding active rated_load_kg"
          },
          {
            "key": "floors_traveled_total",
            "type": "int",
            "desc": "Total floors traveled across consecutive ARRIVE events per car"
          },
          {
            "key": "long_wait_pct",
            "type": "float",
            "desc": "Percent of paired waits exceeding long_wait_s (4dp)"
          }
        ],
        "starterCode": "\"\"\"CP2 Project 12: Elevator Event Log Analyzer\nMilestone: w12_extend — Weeks 12–14: Extend & final live presentation\nStarter skeleton only — implement your pipeline functions and return all required keys.\n\"\"\"\n\nimport csv\nimport io\nimport numpy as np\n\n# Dataset keys: dataset[\"csv_text\"] (CSV string -> io.StringIO), dataset[\"config\"] (dict of limits)\n# FIFO pairing: append CALL timestamp to pending[floor]; on ARRIVE pop(0) oldest pending call (wait = arrive_ts - call_ts); leftovers = unmatched_calls\n# Extended: floors_traveled_total = sum(|floor[k] - floor[k-1]|) across consecutive ARRIVEs per car_id; long_wait_pct = 100 * count(wait > long_wait_s) / len(waits)\n\ndef run_step(dataset):\n    \"\"\"Run w12_extend on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w12_extend): Replace None values with your computed results.\n    return {\n        \"valid_count\": None,  # int: Clean elevator events\n        \"rejected_count\": None,  # int: Rejected rows\n        \"paired_calls\": None,  # int: Paired hall calls\n        \"unmatched_calls\": None,  # int: Unmatched hall calls\n        \"mean_wait_s\": None,  # float: Mean wait time in seconds (4dp)\n        \"p95_wait_s\": None,  # float: 95th-percentile wait time in seconds (4dp)\n        \"busiest_floor\": None,  # int: Busiest floor number\n        \"overload_count\": None,  # int: Events exceeding active rated_load_kg\n        \"floors_traveled_total\": None,  # int: Total floors traveled across consecutive ARRIVE events per car\n        \"long_wait_pct\": None,  # float: Percent of paired waits exceeding long_wait_s (4dp)\n    }\n"
      }
    ],
    "stages": [
      "read_elevator_csv",
      "clean_elevator_events",
      "pair_call_wait_times",
      "compute_service_metrics",
      "summarize_floors_and_faults",
      "plot_elevator_report",
      "format_service_summary"
    ]
  }
]);

  const packData = globalThis.__PQ_PACK_DATA__ || (globalThis.__PQ_PACK_DATA__ = {});
  packData.cp2 = packData.cp2 || {};
  packData.cp2.projects = PROJECTS;
  packData.cp2.inClassSchedule = IN_CLASS_SCHEDULE;

  try {
    Object.defineProperty(globalThis, "PQ_CP2_PROJECTS", {
      value: PROJECTS,
      writable: false,
      configurable: false,
      enumerable: true
    });
  } catch {
    globalThis["PQ_CP2_PROJECTS"] = PROJECTS;
  }
})();
