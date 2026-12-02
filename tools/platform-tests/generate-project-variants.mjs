#!/usr/bin/env node
/**
 * PyQuest Platform — Offline Deterministic 40+5 Term Project Variant Generator
 *
 * Generates 100% deterministic, domain-authentic datasets, intentional hidden faults,
 * and exact offline expected_output JSON for ALL 24 term projects:
 *   - CP2: 12 projects × 6 weekly milestone steps = 72 steps
 *   - DSA: 12 projects × 5 weekly milestone steps = 60 steps
 *   - Total: 132 steps × (40 regular [0..39] + 5 unseen data-drop [40..44]) = 5,940 variants
 *
 * Writes ONLY into gitignored private SQL files:
 *   - pyquest/.private/project-variants-seed.sql
 *   - pyquest/.private/platform-migration.sql (when --rebuild-migration or by default unless --seed-only)
 *
 * Usage:
 *   node tools/platform-tests/generate-project-variants.mjs
 *   node tools/platform-tests/generate-project-variants.mjs --rebuild-migration
 *   node tools/platform-tests/generate-project-variants.mjs --seed-only
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "../..");
const PYQUEST_DIR = path.join(REPO_ROOT, "pyquest");
const PRIVATE_DIR = path.join(PYQUEST_DIR, ".private");
const SEED_OUT_PATH = path.join(PRIVATE_DIR, "project-variants-seed.sql");
const MIGRATION_PATH = path.join(PRIVATE_DIR, "platform-migration.sql");
const SCHEMA_PATH = path.join(PYQUEST_DIR, "supabase-schema.sql");
const CP2_SEED_PATH = path.join(PRIVATE_DIR, "cp2-private-seed.sql");
const DSA_SEED_PATH = path.join(PRIVATE_DIR, "dsa-private-seed.sql");

const REGULAR_VARIANTS = 40;
const DATA_DROP_VARIANTS = 5;
const TOTAL_VARIANTS_PER_STEP = REGULAR_VARIANTS + DATA_DROP_VARIANTS; // 45
const VARIANT_SALT = process.env.PQ_PROJECT_VARIANT_SALT || "pyquest-step7-v1";

// ---------------------------------------------------------------------------
// Deterministic Hash + Mulberry32 PRNG + Math Helpers
// ---------------------------------------------------------------------------
function fnv1a32(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0) & 0x7fffffff; // Positive 31-bit signed PG integer safe
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return function rng() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function randInt(rng, lo, hi) {
  return lo + Math.floor(rng() * (hi - lo + 1));
}

function randFloat(rng, lo, hi, digits = 2) {
  const v = lo + rng() * (hi - lo);
  const f = 10 ** digits;
  return Math.round(v * f) / f;
}

function pick(rng, arr) {
  return arr[Math.floor(rng() * arr.length)];
}

function round4(n) {
  if (n === null || n === undefined || !Number.isFinite(n)) return 0;
  const r = Math.round(n * 10000) / 10000;
  return Object.is(r, -0) ? 0 : r;
}

function round2(n) {
  if (n === null || n === undefined || !Number.isFinite(n)) return 0;
  const r = Math.round(n * 100) / 100;
  return Object.is(r, -0) ? 0 : r;
}

function mean(arr) {
  if (!arr.length) return 0;
  return arr.reduce((a, b) => a + b, 0) / arr.length;
}

function percentile(arr, p) {
  if (!arr.length) return 0;
  const sorted = arr.slice().sort((a, b) => a - b);
  if (sorted.length === 1) return sorted[0];
  const idx = (p / 100) * (sorted.length - 1);
  const lo = Math.floor(idx);
  const hi = Math.ceil(idx);
  if (lo === hi) return sorted[lo];
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (idx - lo);
}

function median(arr) {
  return percentile(arr, 50);
}

function sqlStr(s) {
  if (s === null || s === undefined) return "null";
  return "'" + String(s).replace(/'/g, "''") + "'";
}

function sqlJsonb(obj) {
  return sqlStr(JSON.stringify(obj)) + "::jsonb";
}

// ---------------------------------------------------------------------------
// Shared Topological Sort & BST / BFS Helpers
// ---------------------------------------------------------------------------
function topoAnalyze(stages, edges) {
  const indeg = new Map();
  const adj = new Map();
  for (const s of stages) {
    indeg.set(s, 0);
    adj.set(s, []);
  }
  for (const [u, v] of edges) {
    if (adj.has(u) && indeg.has(v)) {
      adj.get(u).push(v);
      indeg.set(v, indeg.get(v) + 1);
    }
  }
  const leafStages = stages.filter((s) => indeg.get(s) === 0).sort();
  const q = leafStages.slice();
  const topo = [];
  while (q.length) {
    q.sort();
    const u = q.shift();
    topo.push(u);
    for (const v of adj.get(u)) {
      indeg.set(v, indeg.get(v) - 1);
      if (indeg.get(v) === 0) q.push(v);
    }
  }
  const hasCycle = topo.length !== stages.length;
  return {
    stage_count: stages.length,
    leaf_stages: leafStages,
    orchestrator: "run_pipeline",
    has_cycle: hasCycle,
    topo_order: hasCycle ? [] : topo
  };
}

function computeBstHeight(keys) {
  if (!keys.length) return 0;
  let root = null;
  function insert(node, k) {
    if (!node) return { k, l: null, r: null };
    if (k < node.k) node.l = insert(node.l, k);
    else if (k > node.k) node.r = insert(node.r, k);
    return node;
  }
  for (const k of keys) root = insert(root, k);
  function height(node) {
    if (!node) return 0;
    return 1 + Math.max(height(node.l), height(node.r));
  }
  return height(root);
}

function bfsShortestPath(adj, start, goal, blockedSet = new Set()) {
  if (blockedSet.has(start) || blockedSet.has(goal)) return null;
  if (start === goal) return [start];
  const visited = new Set([start]);
  const parent = new Map();
  const q = [start];
  let head = 0;
  while (head < q.length) {
    const cur = q[head++];
    const nbrs = (adj.get(cur) || []).slice().sort();
    for (const nxt of nbrs) {
      if (blockedSet.has(nxt) || visited.has(nxt)) continue;
      visited.add(nxt);
      parent.set(nxt, cur);
      if (nxt === goal) {
        const pathOut = [goal];
        let p = cur;
        while (p !== undefined) {
          pathOut.push(p);
          p = parent.get(p);
        }
        return pathOut.reverse();
      }
      q.push(nxt);
    }
  }
  return null;
}

function bfsDistances(adj, start, blockedSet = new Set()) {
  const dist = new Map();
  if (blockedSet.has(start)) return dist;
  dist.set(start, 0);
  const q = [start];
  let head = 0;
  while (head < q.length) {
    const cur = q[head++];
    const d = dist.get(cur);
    const nbrs = (adj.get(cur) || []).slice().sort();
    for (const nxt of nbrs) {
      if (blockedSet.has(nxt) || dist.has(nxt)) continue;
      dist.set(nxt, d + 1);
      q.push(nxt);
    }
  }
  return dist;
}

function buildAdj(edges, directed = false) {
  const adj = new Map();
  const ensure = (n) => {
    if (!adj.has(n)) adj.set(n, []);
  };
  for (const [u, v] of edges) {
    ensure(u);
    ensure(v);
    if (!adj.get(u).includes(v)) adj.get(u).push(v);
    if (!directed && !adj.get(v).includes(u)) adj.get(v).push(u);
  }
  return adj;
}

// ---------------------------------------------------------------------------
// Canonical Weekly Step Metadata (Matches supabase-schema.sql & Website Pages)
// ---------------------------------------------------------------------------
export const CP2_STEPS_META = [
  { step_id: "w03_plan", label: "Week 3: Decomposition plan", week: 3, due_week: 3, order_idx: 1 },
  { step_id: "w05_clean", label: "Weeks 5–6: Read, validate, and clean", week: 5, due_week: 6, order_idx: 2 },
  { step_id: "w07_numpy_plot", label: "Weeks 7–8: Compute with NumPy & plot with Matplotlib", week: 7, due_week: 8, order_idx: 3 },
  { step_id: "w09_tests", label: "Week 9: assert unit & invariant tests", week: 9, due_week: 9, order_idx: 4 },
  { step_id: "w10_modules", label: "Weeks 10–11: Measure speed & split into modules", week: 10, due_week: 11, order_idx: 5 },
  { step_id: "w12_extend", label: "Weeks 12–14: Extend & final live presentation", week: 12, due_week: 14, order_idx: 6 }
];

export const DSA_STEPS_META = [
  { step_id: "w04_naive", label: "Week 4: Naive list version & measurement", week: 4, due_week: 4, order_idx: 1 },
  { step_id: "w07_improve1", label: "Weeks 7–8: First improvement (sorting + binary search / hash)", week: 7, due_week: 8, order_idx: 2 },
  { step_id: "w09_improve2", label: "Weeks 9–11: Second improvement (heap or BST)", week: 9, due_week: 11, order_idx: 3 },
  { step_id: "w12_graph", label: "Weeks 12–13: Graph / BFS part", week: 12, due_week: 13, order_idx: 4 },
  { step_id: "w14_bench", label: "Week 14: Final benchmark — before vs after", week: 14, due_week: 14, order_idx: 5 }
];

// ---------------------------------------------------------------------------
// CP2 Project Definitions (Exact Numbers, Slugs, Titles, Functions & Schemas)
// ---------------------------------------------------------------------------
const CP2_PLAN_KEYS = [
  { key: "stage_count", type: "int", desc: "Total number of pure pipeline stage functions" },
  { key: "leaf_stages", type: "list[str]", desc: "Sorted stage names with zero incoming dependencies" },
  { key: "orchestrator", type: "str", desc: "Top-level orchestrator function name (run_pipeline)" },
  { key: "has_cycle", type: "bool", desc: "True if a cyclic dependency edge exists in dataset.edges" },
  { key: "topo_order", type: "list[str]", desc: "Lexicographic topological order of stages ([] if cyclic)" }
];

const CP2_TESTS_KEYS = [
  { key: "cases_total", type: "int", desc: "Total edge-case tests evaluated from dataset.cases" },
  { key: "cases_passed", type: "int", desc: "Number of assertion/invariant cases that pass" },
  { key: "invariants_ok", type: "bool", desc: "True when all stage invariants hold across all cases" },
  { key: "corrupt_caught", type: "int", desc: "Total corrupt or invalid records caught across test cases" },
  { key: "boundary_metric", type: "float", desc: "Exact computed metric on the boundary test case (4dp)" }
];

const CP2_MODULES_KEYS = [
  { key: "valid_count", type: "int", desc: "Valid cleaned records/runs on the scaled multi-batch log" },
  { key: "rejected_count", type: "int", desc: "Rejected corrupt records/runs on the scaled log" },
  { key: "module_count", type: "int", desc: "Number of src/ modules listed in dataset.modules" },
  { key: "loop_numpy_match", type: "bool", desc: "True if loop and NumPy metrics match within 1e-6" },
  { key: "primary_metric", type: "float", desc: "Primary domain metric computed on the scaled log (4dp)" }
];

export const CP2_PROJECT_SPECS = [
  {
    number: 1,
    slug: "motor-current",
    title: "Motor Current Anomaly Reporter",
    summary: "Build a modular Python pipeline that reads 24 V DC drive motor telemetry CSVs, filters corrupt sensor samples, detects overload and stall current anomalies with NumPy, and produces diagnostic plots and a maintenance report.",
    inputFormat: "CSV",
    stages: ["read_motor_csv", "clean_motor_rows", "normalize_current", "compute_power_and_stats", "detect_current_anomalies", "plot_motor_diagnostics", "format_anomaly_report"],
    stageEdges: [
      ["read_motor_csv", "clean_motor_rows"],
      ["clean_motor_rows", "normalize_current"],
      ["clean_motor_rows", "compute_power_and_stats"],
      ["clean_motor_rows", "detect_current_anomalies"],
      ["compute_power_and_stats", "plot_motor_diagnostics"],
      ["detect_current_anomalies", "plot_motor_diagnostics"],
      ["compute_power_and_stats", "format_anomaly_report"],
      ["detect_current_anomalies", "format_anomaly_report"]
    ],
    outputSchema: {
      w03_plan: CP2_PLAN_KEYS,
      w05_clean: [
        { key: "total_rows", type: "int", desc: "Raw CSV rows read" },
        { key: "valid_count", type: "int", desc: "Rows surviving schema, range, mode, and monotonic time checks" },
        { key: "rejected_count", type: "int", desc: "Total rejected rows" },
        { key: "parse_error_count", type: "int", desc: "Rows rejected for non-numeric or missing numeric cells" },
        { key: "range_error_count", type: "int", desc: "Rows rejected for out-of-range values, invalid mode, or timestamp order" },
        { key: "mean_clean_current_a", type: "float", desc: "Mean current_a across clean rows (4dp)" }
      ],
      w07_numpy_plot: [
        { key: "valid_count", type: "int", desc: "Clean motor telemetry rows" },
        { key: "rejected_count", type: "int", desc: "Rejected corrupt rows" },
        { key: "mean_current_a", type: "float", desc: "Mean current in amperes (4dp)" },
        { key: "p95_current_a", type: "float", desc: "95th-percentile current in amperes (4dp)" },
        { key: "peak_power_w", type: "float", desc: "Maximum V * I electrical power in watts (4dp)" },
        { key: "overload_count", type: "int", desc: "Clean rows with current_a > overload_a" },
        { key: "stall_count", type: "int", desc: "RUN rows with current_a > overload_a and rpm <= stall_rpm_max" },
        { key: "thermal_warn_count", type: "int", desc: "Clean rows with temp_c >= warn_temp_c" }
      ],
      w09_tests: CP2_TESTS_KEYS,
      w10_modules: CP2_MODULES_KEYS,
      w12_extend: [
        { key: "valid_count", type: "int", desc: "Clean motor telemetry rows" },
        { key: "rejected_count", type: "int", desc: "Rejected corrupt rows" },
        { key: "mean_current_a", type: "float", desc: "Mean current in amperes (4dp)" },
        { key: "p95_current_a", type: "float", desc: "95th-percentile current in amperes (4dp)" },
        { key: "peak_power_w", type: "float", desc: "Peak electrical power in watts (4dp)" },
        { key: "overload_count", type: "int", desc: "Rows exceeding active overload_a threshold" },
        { key: "stall_count", type: "int", desc: "Stall overload events during RUN mode" },
        { key: "thermal_warn_count", type: "int", desc: "Rows at or above warn_temp_c" },
        { key: "voltage_sag_count", type: "int", desc: "Clean rows with voltage_v < voltage_sag_v" }
      ]
    }
  },
  {
    number: 2,
    slug: "printer-3d",
    title: "3D Printer Temperature and Layer-Time Analyzer",
    summary: "Build a data pipeline that cleans FDM 3D printer thermistor telemetry, measures nozzle and heated-bed setpoint tracking errors during active printing, computes per-layer print durations, and flags thermal faults or slow layers.",
    inputFormat: "CSV",
    stages: ["read_printer_csv", "clean_telemetry_rows", "compute_layer_durations", "compute_thermal_errors", "detect_thermal_faults", "plot_printer_report", "export_print_summary"],
    stageEdges: [
      ["read_printer_csv", "clean_telemetry_rows"],
      ["clean_telemetry_rows", "compute_layer_durations"],
      ["clean_telemetry_rows", "compute_thermal_errors"],
      ["clean_telemetry_rows", "detect_thermal_faults"],
      ["compute_layer_durations", "plot_printer_report"],
      ["compute_thermal_errors", "plot_printer_report"],
      ["detect_thermal_faults", "export_print_summary"],
      ["compute_thermal_errors", "export_print_summary"]
    ],
    outputSchema: {
      w03_plan: CP2_PLAN_KEYS,
      w05_clean: [
        { key: "total_rows", type: "int", desc: "Raw CSV telemetry rows read" },
        { key: "valid_count", type: "int", desc: "Clean rows passing thermistor, fan, state, and time checks" },
        { key: "rejected_count", type: "int", desc: "Total rejected rows" },
        { key: "parse_error_count", type: "int", desc: "Rows rejected for non-numeric fields" },
        { key: "range_error_count", type: "int", desc: "Rows rejected for out-of-range thermistor/fan/state/time values" },
        { key: "mean_clean_nozzle_c", type: "float", desc: "Mean nozzle_c across clean rows (4dp)" }
      ],
      w07_numpy_plot: [
        { key: "valid_count", type: "int", desc: "Clean telemetry rows" },
        { key: "rejected_count", type: "int", desc: "Rejected rows" },
        { key: "nozzle_rmse_c", type: "float", desc: "Nozzle tracking RMSE during PRINT rows (4dp)" },
        { key: "bed_rmse_c", type: "float", desc: "Bed tracking RMSE during PRINT rows (4dp)" },
        { key: "layer_count", type: "int", desc: "Distinct positive layers observed in PRINT state" },
        { key: "slowest_layer", type: "int", desc: "Layer ID with longest duration (tie-break smallest)" },
        { key: "thermal_fault_count", type: "int", desc: "PRINT rows exceeding nozzle or bed error tolerance" }
      ],
      w09_tests: CP2_TESTS_KEYS,
      w10_modules: CP2_MODULES_KEYS,
      w12_extend: [
        { key: "valid_count", type: "int", desc: "Clean telemetry rows" },
        { key: "rejected_count", type: "int", desc: "Rejected rows" },
        { key: "nozzle_rmse_c", type: "float", desc: "Nozzle tracking RMSE during PRINT rows (4dp)" },
        { key: "bed_rmse_c", type: "float", desc: "Bed tracking RMSE during PRINT rows (4dp)" },
        { key: "layer_count", type: "int", desc: "Distinct positive layers observed in PRINT state" },
        { key: "slowest_layer", type: "int", desc: "Slowest printed layer ID" },
        { key: "thermal_fault_count", type: "int", desc: "PRINT thermal faults under active config tolerances" },
        { key: "pause_duration_s", type: "float", desc: "Total seconds spent in PAUSE intervals (4dp)" }
      ]
    }
  },
  {
    number: 3,
    slug: "cnc-gcode",
    title: "CNC G-Code Statistics and Toolpath Plotter",
    summary: "Build a Python pipeline that parses 3-axis CNC milling G-code files, checks machine travel limits, computes rapid versus cutting path lengths and machining time with NumPy, and plots the 2D XY toolpath and Z-depth profile.",
    inputFormat: "G-Code text",
    stages: ["read_gcode_lines", "parse_gcode_line", "build_toolpath_segments", "check_envelope_limits", "compute_toolpath_stats", "plot_toolpath_2d", "write_machining_report"],
    stageEdges: [
      ["read_gcode_lines", "parse_gcode_line"],
      ["parse_gcode_line", "build_toolpath_segments"],
      ["build_toolpath_segments", "check_envelope_limits"],
      ["build_toolpath_segments", "compute_toolpath_stats"],
      ["build_toolpath_segments", "plot_toolpath_2d"],
      ["check_envelope_limits", "write_machining_report"],
      ["compute_toolpath_stats", "write_machining_report"]
    ],
    outputSchema: {
      w03_plan: CP2_PLAN_KEYS,
      w05_clean: [
        { key: "total_lines", type: "int", desc: "Non-empty raw G-code lines read" },
        { key: "valid_motion_lines", type: "int", desc: "Valid G0/G1 motion lines parsed without token errors" },
        { key: "parse_error_count", type: "int", desc: "Lines containing malformed numeric words" },
        { key: "unsupported_count", type: "int", desc: "Lines with unsupported G/T commands" },
        { key: "envelope_violation_count", type: "int", desc: "Motion segments violating machine XYZ limits" },
        { key: "comment_line_count", type: "int", desc: "Lines containing ';' or '(...)' comments" }
      ],
      w07_numpy_plot: [
        { key: "segment_count", type: "int", desc: "Total valid G0/G1 toolpath motion segments" },
        { key: "rapid_distance_mm", type: "float", desc: "Total G0 rapid travel distance in mm (4dp)" },
        { key: "cut_distance_mm", type: "float", desc: "Total G1 cutting distance in mm (4dp)" },
        { key: "total_time_s", type: "float", desc: "Estimated total rapid + cutting time in seconds (4dp)" },
        { key: "envelope_violation_count", type: "int", desc: "Segments ending outside machine XYZ travel box" },
        { key: "warning_count", type: "int", desc: "Total parse errors, missing-F warnings, and unsupported commands" }
      ],
      w09_tests: CP2_TESTS_KEYS,
      w10_modules: CP2_MODULES_KEYS,
      w12_extend: [
        { key: "segment_count", type: "int", desc: "Total valid G0/G1 motion segments" },
        { key: "rapid_distance_mm", type: "float", desc: "Total G0 rapid distance in mm (4dp)" },
        { key: "cut_distance_mm", type: "float", desc: "Total G1 cutting distance in mm (4dp)" },
        { key: "total_time_s", type: "float", desc: "Total machining time in seconds (4dp)" },
        { key: "envelope_violation_count", type: "int", desc: "Out-of-envelope moves under active limits" },
        { key: "warning_count", type: "int", desc: "Total parser/modal warnings" },
        { key: "z_pass_count", type: "int", desc: "Count of distinct negative Z cutting depths" },
        { key: "low_rapid_count", type: "int", desc: "G0 rapid moves occurring below safe_z_mm clearance" }
      ]
    }
  },
  {
    number: 4,
    slug: "line-follower",
    title: "Line-Follower Robot Run Analyzer",
    summary: "Build a Python pipeline that validates 5-channel IR array and wheel-encoder CSV logs from a line-follower robot, computes weighted line position and wheel speeds with NumPy, summarizes laps, and plots tracking diagnostics.",
    inputFormat: "CSV",
    stages: ["read_run_csv", "clean_run_rows", "compute_line_position", "compute_wheel_speeds", "summarize_laps", "plot_run_diagnostics", "format_run_report"],
    stageEdges: [
      ["read_run_csv", "clean_run_rows"],
      ["clean_run_rows", "compute_line_position"],
      ["clean_run_rows", "compute_wheel_speeds"],
      ["compute_line_position", "summarize_laps"],
      ["compute_wheel_speeds", "summarize_laps"],
      ["summarize_laps", "plot_run_diagnostics"],
      ["summarize_laps", "format_run_report"]
    ],
    outputSchema: {
      w03_plan: CP2_PLAN_KEYS,
      w05_clean: [
        { key: "total_rows", type: "int", desc: "Raw robot telemetry CSV rows" },
        { key: "valid_count", type: "int", desc: "Clean rows passing ADC, PWM, encoder, and time checks" },
        { key: "rejected_count", type: "int", desc: "Total rejected rows" },
        { key: "parse_error_count", type: "int", desc: "Rows rejected for non-numeric cells" },
        { key: "range_error_count", type: "int", desc: "Rows rejected for out-of-range ADC/PWM/encoder/time values" },
        { key: "mean_clean_center_adc", type: "float", desc: "Mean center sensor s2 ADC value across clean rows (4dp)" }
      ],
      w07_numpy_plot: [
        { key: "valid_count", type: "int", desc: "Clean telemetry rows" },
        { key: "rejected_count", type: "int", desc: "Rejected corrupt rows" },
        { key: "line_loss_count", type: "int", desc: "Clean rows with total IR sum < min_line_sum" },
        { key: "mean_abs_pos", type: "float", desc: "Mean |line_position| across valid on-line rows (4dp)" },
        { key: "lap_count", type: "int", desc: "Distinct laps present in clean rows" },
        { key: "fastest_lap", type: "int", desc: "Lap number with shortest duration (tie-break smallest)" },
        { key: "mean_speed_mps", type: "float", desc: "Mean forward wheel speed in m/s from encoder deltas (4dp)" }
      ],
      w09_tests: CP2_TESTS_KEYS,
      w10_modules: CP2_MODULES_KEYS,
      w12_extend: [
        { key: "valid_count", type: "int", desc: "Clean telemetry rows" },
        { key: "rejected_count", type: "int", desc: "Rejected rows" },
        { key: "line_loss_count", type: "int", desc: "Line-loss sample count" },
        { key: "mean_abs_pos", type: "float", desc: "Mean absolute line error (4dp)" },
        { key: "lap_count", type: "int", desc: "Distinct lap count" },
        { key: "fastest_lap", type: "int", desc: "Fastest lap ID" },
        { key: "mean_speed_mps", type: "float", desc: "Mean forward wheel speed in m/s (4dp)" },
        { key: "sharp_turn_count", type: "int", desc: "On-line samples with |position| > sharp_pos_limit" }
      ]
    }
  },
  {
    number: 5,
    slug: "battery-discharge",
    title: "Battery Discharge Test Report",
    summary: "Build a JSON-to-report pipeline that validates benchtop Li-ion battery discharge captures, integrates delivered capacity (Ah) and energy (Wh) with NumPy, estimates DC internal resistance, and plots the discharge curve.",
    inputFormat: "JSON",
    stages: ["read_discharge_json", "validate_and_clean_samples", "integrate_capacity_energy", "estimate_internal_resistance", "compute_pack_health", "plot_discharge_curves", "write_battery_report"],
    stageEdges: [
      ["read_discharge_json", "validate_and_clean_samples"],
      ["validate_and_clean_samples", "integrate_capacity_energy"],
      ["validate_and_clean_samples", "estimate_internal_resistance"],
      ["integrate_capacity_energy", "compute_pack_health"],
      ["estimate_internal_resistance", "compute_pack_health"],
      ["integrate_capacity_energy", "plot_discharge_curves"],
      ["compute_pack_health", "write_battery_report"]
    ],
    outputSchema: {
      w03_plan: CP2_PLAN_KEYS,
      w05_clean: [
        { key: "total_rows", type: "int", desc: "Raw JSON sample objects" },
        { key: "valid_count", type: "int", desc: "Clean samples passing schema, range, and strict t_s order" },
        { key: "rejected_count", type: "int", desc: "Total rejected samples" },
        { key: "parse_error_count", type: "int", desc: "Samples missing required keys or containing null/non-numeric values" },
        { key: "range_error_count", type: "int", desc: "Samples failing range bounds or duplicate/reversed t_s" },
        { key: "mean_clean_voltage_v", type: "float", desc: "Mean terminal voltage across clean samples (4dp)" }
      ],
      w07_numpy_plot: [
        { key: "valid_count", type: "int", desc: "Clean discharge samples" },
        { key: "rejected_count", type: "int", desc: "Rejected samples" },
        { key: "delivered_ah", type: "float", desc: "Trapezoidal capacity in Ah up to cutoff_v (4dp)" },
        { key: "delivered_wh", type: "float", desc: "Trapezoidal energy in Wh up to cutoff_v (4dp)" },
        { key: "soh_pct", type: "float", desc: "State of health percentage 100 * delivered_ah / rated_ah (4dp)" },
        { key: "r_int_ohm", type: "float", desc: "DC internal resistance (V_oc - V_load)/I_load in ohms (4dp)" },
        { key: "peak_temp_c", type: "float", desc: "Peak pack thermistor temperature in °C (4dp)" },
        { key: "verdict", type: "str", desc: "Qualification verdict: 'PASS' or 'REPLACE'" }
      ],
      w09_tests: CP2_TESTS_KEYS,
      w10_modules: CP2_MODULES_KEYS,
      w12_extend: [
        { key: "valid_count", type: "int", desc: "Clean samples" },
        { key: "rejected_count", type: "int", desc: "Rejected samples" },
        { key: "delivered_ah", type: "float", desc: "Delivered capacity in Ah (4dp)" },
        { key: "delivered_wh", type: "float", desc: "Delivered energy in Wh (4dp)" },
        { key: "soh_pct", type: "float", desc: "State of health percentage (4dp)" },
        { key: "r_int_ohm", type: "float", desc: "Estimated internal resistance in ohms (4dp)" },
        { key: "peak_temp_c", type: "float", desc: "Peak pack temperature in °C (4dp)" },
        { key: "verdict", type: "str", desc: "PASS or REPLACE under active qualification policy" },
        { key: "avg_power_w", type: "float", desc: "Average discharge power in watts (4dp)" },
        { key: "temp_rise_c_per_min", type: "float", desc: "Temperature rise rate in °C/min (4dp)" }
      ]
    }
  },
  {
    number: 6,
    slug: "conveyor-jam",
    title: "Conveyor Throughput and Jam Detector",
    summary: "Build a data pipeline that processes photoelectric break-beam, belt-speed, and motor-load CSV logs from a sorting conveyor, counts parcels via edge detection, detects jam intervals and downtime with NumPy, and plots throughput diagnostics.",
    inputFormat: "CSV",
    stages: ["read_conveyor_csv", "clean_conveyor_rows", "count_beam_edges", "detect_jam_intervals", "compute_throughput_metrics", "plot_conveyor_status", "format_shift_report"],
    stageEdges: [
      ["read_conveyor_csv", "clean_conveyor_rows"],
      ["clean_conveyor_rows", "count_beam_edges"],
      ["clean_conveyor_rows", "detect_jam_intervals"],
      ["count_beam_edges", "compute_throughput_metrics"],
      ["detect_jam_intervals", "compute_throughput_metrics"],
      ["detect_jam_intervals", "plot_conveyor_status"],
      ["compute_throughput_metrics", "format_shift_report"]
    ],
    outputSchema: {
      w03_plan: CP2_PLAN_KEYS,
      w05_clean: [
        { key: "total_rows", type: "int", desc: "Raw PLC CSV rows" },
        { key: "valid_count", type: "int", desc: "Clean rows passing beam, zone, speed, load, and time checks" },
        { key: "rejected_count", type: "int", desc: "Total rejected rows" },
        { key: "parse_error_count", type: "int", desc: "Rows failing numeric or binary beam parsing" },
        { key: "range_error_count", type: "int", desc: "Rows failing zone, belt speed, load, or timestamp order checks" },
        { key: "mean_clean_belt_mps", type: "float", desc: "Mean belt_mps across clean rows (4dp)" }
      ],
      w07_numpy_plot: [
        { key: "valid_count", type: "int", desc: "Clean conveyor rows" },
        { key: "rejected_count", type: "int", desc: "Rejected rows" },
        { key: "entry_parcels", type: "int", desc: "Total 0->1 entry_beam rising edges across zones" },
        { key: "exit_parcels", type: "int", desc: "Total 0->1 exit_beam rising edges across zones" },
        { key: "jam_count", type: "int", desc: "Detected jam intervals with duration >= jam_block_s" },
        { key: "total_downtime_s", type: "float", desc: "Sum of jam interval durations in seconds (4dp)" },
        { key: "availability_pct", type: "float", desc: "Shift availability percentage (4dp)" }
      ],
      w09_tests: CP2_TESTS_KEYS,
      w10_modules: CP2_MODULES_KEYS,
      w12_extend: [
        { key: "valid_count", type: "int", desc: "Clean conveyor rows" },
        { key: "rejected_count", type: "int", desc: "Rejected rows" },
        { key: "entry_parcels", type: "int", desc: "Total entry parcels" },
        { key: "exit_parcels", type: "int", desc: "Total exit parcels" },
        { key: "jam_count", type: "int", desc: "Jam intervals under active jam_block_s threshold" },
        { key: "total_downtime_s", type: "float", desc: "Total downtime in seconds (4dp)" },
        { key: "availability_pct", type: "float", desc: "Shift availability percentage (4dp)" },
        { key: "longest_jam_s", type: "float", desc: "Longest single jam duration in seconds (4dp)" },
        { key: "wip_discrepancy", type: "int", desc: "entry_parcels minus exit_parcels" }
      ]
    }
  },
  {
    number: 7,
    slug: "greenhouse-log",
    title: "Greenhouse Controller Log Analyzer",
    summary: "Build a JSON data pipeline that validates automated greenhouse sensor and actuator logs, computes vapor pressure deficit (VPD) and setpoint compliance with NumPy, detects actuator conflicts and relay chattering, and plots a climate dashboard.",
    inputFormat: "JSON",
    stages: ["read_greenhouse_json", "clean_climate_records", "compute_vpd_series", "compute_band_compliance", "analyze_actuator_duty", "plot_climate_dashboard", "write_greenhouse_report"],
    stageEdges: [
      ["read_greenhouse_json", "clean_climate_records"],
      ["clean_climate_records", "compute_vpd_series"],
      ["clean_climate_records", "compute_band_compliance"],
      ["clean_climate_records", "analyze_actuator_duty"],
      ["compute_vpd_series", "plot_climate_dashboard"],
      ["analyze_actuator_duty", "plot_climate_dashboard"],
      ["compute_band_compliance", "write_greenhouse_report"],
      ["analyze_actuator_duty", "write_greenhouse_report"]
    ],
    outputSchema: {
      w03_plan: CP2_PLAN_KEYS,
      w05_clean: [
        { key: "total_rows", type: "int", desc: "Raw climate JSON records" },
        { key: "valid_count", type: "int", desc: "Clean records passing sensor bounds and binary relay checks" },
        { key: "rejected_count", type: "int", desc: "Total rejected records" },
        { key: "parse_error_count", type: "int", desc: "Records with null/missing or non-numeric fields" },
        { key: "range_error_count", type: "int", desc: "Records with out-of-range temp/rh/soil/par or non-binary relays" },
        { key: "mean_clean_temp_c", type: "float", desc: "Mean canopy air temperature across clean records (4dp)" }
      ],
      w07_numpy_plot: [
        { key: "valid_count", type: "int", desc: "Clean climate records" },
        { key: "rejected_count", type: "int", desc: "Rejected records" },
        { key: "mean_vpd_kpa", type: "float", desc: "Mean Tetens vapor pressure deficit in kPa (4dp)" },
        { key: "temp_compliance_pct", type: "float", desc: "Percent of clean records inside [temp_min, temp_max] (4dp)" },
        { key: "rh_compliance_pct", type: "float", desc: "Percent of clean records inside [rh_min, rh_max] (4dp)" },
        { key: "conflict_count", type: "int", desc: "Records where heater == 1 and fan == 1 simultaneously" },
        { key: "total_toggles", type: "int", desc: "Total on/off state transitions across fan, mist, and heater" }
      ],
      w09_tests: CP2_TESTS_KEYS,
      w10_modules: CP2_MODULES_KEYS,
      w12_extend: [
        { key: "valid_count", type: "int", desc: "Clean climate records" },
        { key: "rejected_count", type: "int", desc: "Rejected records" },
        { key: "mean_vpd_kpa", type: "float", desc: "Mean VPD in kPa (4dp)" },
        { key: "temp_compliance_pct", type: "float", desc: "Temperature comfort compliance % under active bounds (4dp)" },
        { key: "rh_compliance_pct", type: "float", desc: "Humidity comfort compliance % (4dp)" },
        { key: "conflict_count", type: "int", desc: "Simultaneous heater + fan conflicts" },
        { key: "total_toggles", type: "int", desc: "Total relay state toggles" },
        { key: "day_mean_vpd_kpa", type: "float", desc: "Mean daytime VPD (par > day_par_threshold) in kPa (4dp)" },
        { key: "night_mean_vpd_kpa", type: "float", desc: "Mean nighttime VPD (par <= day_par_threshold) in kPa (4dp)" }
      ]
    }
  },
  {
    number: 8,
    slug: "imu-vibration",
    title: "IMU Vibration Report",
    summary: "Build a signal-processing pipeline that validates 3-axis accelerometer CSV captures from rotating machinery, removes DC gravity offsets, computes RMS vibration and FFT dominant frequencies with NumPy, and plots time and spectrum diagnostics.",
    inputFormat: "CSV",
    stages: ["read_imu_csv", "clean_imu_samples", "remove_dc_offset", "compute_time_domain_metrics", "compute_fft_spectrum", "plot_vibration_report", "format_vibration_summary"],
    stageEdges: [
      ["read_imu_csv", "clean_imu_samples"],
      ["clean_imu_samples", "remove_dc_offset"],
      ["remove_dc_offset", "compute_time_domain_metrics"],
      ["remove_dc_offset", "compute_fft_spectrum"],
      ["compute_time_domain_metrics", "plot_vibration_report"],
      ["compute_fft_spectrum", "plot_vibration_report"],
      ["compute_time_domain_metrics", "format_vibration_summary"],
      ["compute_fft_spectrum", "format_vibration_summary"]
    ],
    outputSchema: {
      w03_plan: CP2_PLAN_KEYS,
      w05_clean: [
        { key: "total_rows", type: "int", desc: "Raw IMU CSV rows" },
        { key: "valid_count", type: "int", desc: "Clean samples passing finite, rail, temp, and monotonic checks" },
        { key: "rejected_count", type: "int", desc: "Total rejected samples" },
        { key: "parse_error_count", type: "int", desc: "Rows rejected for NaN/ERR/non-numeric cells" },
        { key: "range_error_count", type: "int", desc: "Rows rejected for rail clipping (|a| > rail) or temp bounds" },
        { key: "dropped_samples", type: "int", desc: "Missing sample_idx gaps across clean rows" }
      ],
      w07_numpy_plot: [
        { key: "valid_count", type: "int", desc: "Clean IMU samples" },
        { key: "rejected_count", type: "int", desc: "Rejected rows" },
        { key: "dropped_samples", type: "int", desc: "Missing sample_idx gap count" },
        { key: "rms_ax_mps2", type: "float", desc: "DC-removed X-axis RMS acceleration in m/s² (4dp)" },
        { key: "peak_freq_hz", type: "float", desc: "Dominant FFT frequency on X-axis in Hz (4dp)" },
        { key: "peak_temp_c", type: "float", desc: "Peak bearing temperature in °C (4dp)" },
        { key: "severity", type: "str", desc: "Vibration severity class: 'OK', 'WARNING', or 'ALERT'" }
      ],
      w09_tests: CP2_TESTS_KEYS,
      w10_modules: CP2_MODULES_KEYS,
      w12_extend: [
        { key: "valid_count", type: "int", desc: "Clean IMU samples" },
        { key: "rejected_count", type: "int", desc: "Rejected rows" },
        { key: "dropped_samples", type: "int", desc: "Dropped sample_idx gaps" },
        { key: "rms_ax_mps2", type: "float", desc: "DC-removed X-axis RMS acceleration (4dp)" },
        { key: "peak_freq_hz", type: "float", desc: "Dominant FFT frequency in Hz (4dp)" },
        { key: "peak_temp_c", type: "float", desc: "Peak bearing temperature in °C (4dp)" },
        { key: "severity", type: "str", desc: "Severity classification under active RMS thresholds" },
        { key: "bearing_warn_count", type: "int", desc: "Clean samples with bearing_temp_c >= bearing_warn_c" },
        { key: "crest_factor", type: "float", desc: "Peak |ax_ac| divided by rms_ax_mps2 (4dp)" }
      ]
    }
  },
  {
    number: 9,
    slug: "energy-meter",
    title: "Energy Meter Summary",
    summary: "Build a Python pipeline that validates workshop smart-meter CSV logs, deduplicates readings, computes interval real energy (kWh) and time-of-use billing cost with NumPy, flags low power-factor penalties, and plots energy breakdowns.",
    inputFormat: "CSV",
    stages: ["read_meter_csv", "clean_meter_rows", "compute_interval_energy", "aggregate_by_machine_and_tariff", "detect_pf_penalties", "plot_energy_summary", "write_billing_report"],
    stageEdges: [
      ["read_meter_csv", "clean_meter_rows"],
      ["clean_meter_rows", "compute_interval_energy"],
      ["compute_interval_energy", "aggregate_by_machine_and_tariff"],
      ["clean_meter_rows", "detect_pf_penalties"],
      ["aggregate_by_machine_and_tariff", "plot_energy_summary"],
      ["aggregate_by_machine_and_tariff", "write_billing_report"],
      ["detect_pf_penalties", "write_billing_report"]
    ],
    outputSchema: {
      w03_plan: CP2_PLAN_KEYS,
      w05_clean: [
        { key: "total_rows", type: "int", desc: "Raw meter CSV rows" },
        { key: "valid_count", type: "int", desc: "Unique clean meter intervals" },
        { key: "rejected_count", type: "int", desc: "Total rejected or deduplicated rows" },
        { key: "parse_error_count", type: "int", desc: "Rows rejected for non-numeric fields" },
        { key: "range_error_count", type: "int", desc: "Rows rejected for bounds, invalid tariff, or duplicate (timestamp, machine_id)" },
        { key: "mean_clean_pf", type: "float", desc: "Mean power_factor across clean rows (4dp)" }
      ],
      w07_numpy_plot: [
        { key: "valid_count", type: "int", desc: "Clean meter rows" },
        { key: "rejected_count", type: "int", desc: "Rejected rows" },
        { key: "total_kwh", type: "float", desc: "Total real energy in kWh (4dp)" },
        { key: "total_cost", type: "float", desc: "Total time-of-use billing cost (4dp)" },
        { key: "peak_tariff_kwh", type: "float", desc: "Energy consumed during PEAK tariff intervals in kWh (4dp)" },
        { key: "pf_penalty_count", type: "int", desc: "Loaded intervals (I >= min_pf_load_a) with PF < pf_penalty_limit" },
        { key: "top_machine", type: "str", desc: "Machine ID with highest total kWh" }
      ],
      w09_tests: CP2_TESTS_KEYS,
      w10_modules: CP2_MODULES_KEYS,
      w12_extend: [
        { key: "valid_count", type: "int", desc: "Clean meter rows" },
        { key: "rejected_count", type: "int", desc: "Rejected rows" },
        { key: "total_kwh", type: "float", desc: "Total real energy in kWh (4dp)" },
        { key: "total_cost", type: "float", desc: "Total billing cost under active tariff rates (4dp)" },
        { key: "peak_tariff_kwh", type: "float", desc: "PEAK tariff energy in kWh (4dp)" },
        { key: "pf_penalty_count", type: "int", desc: "Low power-factor penalty intervals" },
        { key: "top_machine", type: "str", desc: "Highest-consumption machine ID" },
        { key: "peak_cost_share_pct", type: "float", desc: "Percent of total cost incurred during PEAK tariff (4dp)" },
        { key: "max_demand_kw", type: "float", desc: "Peak interval active power in kW (4dp)" }
      ]
    }
  },
  {
    number: 10,
    slug: "drone-flight",
    title: "Drone Flight Log Summarizer",
    summary: "Build a telemetry pipeline that cleans autonomous quadcopter flight CSV logs, rejects GPS glitch jumps, computes 3D path distance, ground speed, climb rate, and mode durations with NumPy, flags safety events, and plots the flight path.",
    inputFormat: "CSV",
    stages: ["read_flight_csv", "clean_flight_rows", "compute_kinematics", "summarize_flight_modes", "detect_safety_events", "plot_flight_summary", "format_flight_debrief"],
    stageEdges: [
      ["read_flight_csv", "clean_flight_rows"],
      ["clean_flight_rows", "compute_kinematics"],
      ["clean_flight_rows", "summarize_flight_modes"],
      ["clean_flight_rows", "detect_safety_events"],
      ["compute_kinematics", "plot_flight_summary"],
      ["compute_kinematics", "format_flight_debrief"],
      ["summarize_flight_modes", "format_flight_debrief"],
      ["detect_safety_events", "format_flight_debrief"]
    ],
    outputSchema: {
      w03_plan: CP2_PLAN_KEYS,
      w05_clean: [
        { key: "total_rows", type: "int", desc: "Raw flight CSV rows" },
        { key: "valid_count", type: "int", desc: "Clean rows after bounds, mode, time, and GPS glitch checks" },
        { key: "rejected_count", type: "int", desc: "Total rejected rows" },
        { key: "parse_error_count", type: "int", desc: "Rows rejected for non-numeric fields" },
        { key: "gps_glitch_count", type: "int", desc: "Rows rejected for horizontal step speed > max_glitch_speed_mps" },
        { key: "mean_clean_alt_m", type: "float", desc: "Mean altitude across clean rows (4dp)" }
      ],
      w07_numpy_plot: [
        { key: "valid_count", type: "int", desc: "Clean flight samples" },
        { key: "rejected_count", type: "int", desc: "Rejected rows (including GPS glitches)" },
        { key: "distance_2d_m", type: "float", desc: "Total 2D horizontal path distance in meters (4dp)" },
        { key: "distance_3d_m", type: "float", desc: "Total 3D path distance in meters (4dp)" },
        { key: "max_alt_m", type: "float", desc: "Maximum altitude in meters (4dp)" },
        { key: "max_home_range_m", type: "float", desc: "Maximum horizontal distance from (0, 0) in meters (4dp)" },
        { key: "safety_alert_count", type: "int", desc: "Total low-battery, high-tilt, and low-GPS-lock alert triggers" }
      ],
      w09_tests: CP2_TESTS_KEYS,
      w10_modules: CP2_MODULES_KEYS,
      w12_extend: [
        { key: "valid_count", type: "int", desc: "Clean flight samples" },
        { key: "rejected_count", type: "int", desc: "Rejected rows" },
        { key: "distance_2d_m", type: "float", desc: "Total 2D distance in meters (4dp)" },
        { key: "distance_3d_m", type: "float", desc: "Total 3D distance in meters (4dp)" },
        { key: "max_alt_m", type: "float", desc: "Maximum altitude in meters (4dp)" },
        { key: "max_home_range_m", type: "float", desc: "Max range from home (4dp)" },
        { key: "safety_alert_count", type: "int", desc: "Safety alert triggers under active thresholds" },
        { key: "geofence_violations", type: "int", desc: "Clean samples outside geofence_radius_m" },
        { key: "battery_sag_v", type: "float", desc: "Initial battery voltage minus minimum battery voltage (4dp)" }
      ]
    }
  },
  {
    number: 11,
    slug: "pid-tuning",
    title: "PID Tuning Comparison",
    summary: "Build a JSON analysis pipeline that validates multi-run PID step-response tests, computes rise time, overshoot, settling time, steady-state error, and IAE with NumPy, ranks candidate gain sets, and plots overlaid responses.",
    inputFormat: "JSON",
    stages: ["read_pid_json", "validate_and_clean_runs", "compute_step_metrics", "compute_iae_and_effort", "rank_tunings", "plot_pid_comparison", "write_tuning_report"],
    stageEdges: [
      ["read_pid_json", "validate_and_clean_runs"],
      ["validate_and_clean_runs", "compute_step_metrics"],
      ["validate_and_clean_runs", "compute_iae_and_effort"],
      ["compute_step_metrics", "rank_tunings"],
      ["compute_iae_and_effort", "rank_tunings"],
      ["rank_tunings", "plot_pid_comparison"],
      ["rank_tunings", "write_tuning_report"]
    ],
    outputSchema: {
      w03_plan: CP2_PLAN_KEYS,
      w05_clean: [
        { key: "total_runs", type: "int", desc: "Total PID runs in JSON" },
        { key: "valid_runs", type: "int", desc: "Runs passing key, equal-length, finite, gain, and monotonic t_s checks" },
        { key: "rejected_runs", type: "int", desc: "Total invalid runs rejected" },
        { key: "length_mismatch_count", type: "int", desc: "Runs rejected for mismatched t_s/y/u_pct lengths" },
        { key: "other_invalid_count", type: "int", desc: "Runs rejected for null/NaN values, negative gains, or non-increasing t_s" },
        { key: "total_valid_samples", type: "int", desc: "Sum of sample counts across valid runs" }
      ],
      w07_numpy_plot: [
        { key: "valid_runs", type: "int", desc: "Valid PID tuning runs" },
        { key: "rejected_runs", type: "int", desc: "Rejected invalid runs" },
        { key: "best_run_id", type: "str", desc: "run_id with lowest composite tuning score" },
        { key: "best_overshoot_pct", type: "float", desc: "Percent overshoot of best run (4dp)" },
        { key: "best_settling_time_s", type: "float", desc: "Settling time (within ±2% band) of best run in s (4dp)" },
        { key: "best_iae", type: "float", desc: "Integral of absolute error of best run (4dp)" },
        { key: "best_score", type: "float", desc: "Composite weighted score of best run (4dp)" }
      ],
      w09_tests: CP2_TESTS_KEYS,
      w10_modules: CP2_MODULES_KEYS,
      w12_extend: [
        { key: "valid_runs", type: "int", desc: "Valid PID runs" },
        { key: "rejected_runs", type: "int", desc: "Rejected runs" },
        { key: "best_run_id", type: "str", desc: "Best-ranked run_id under active weights" },
        { key: "best_overshoot_pct", type: "float", desc: "Best run overshoot % (4dp)" },
        { key: "best_settling_time_s", type: "float", desc: "Best run settling time in s (4dp)" },
        { key: "best_iae", type: "float", desc: "Best run IAE (4dp)" },
        { key: "best_score", type: "float", desc: "Best run composite score (4dp)" },
        { key: "compliant_run_count", type: "int", desc: "Valid runs with overshoot_pct <= max_allowed_overshoot_pct" },
        { key: "saturation_rate_pct", type: "float", desc: "Actuator saturation % of the best run (4dp)" }
      ]
    }
  },
  {
    number: 12,
    slug: "elevator-log",
    title: "Elevator Event Log Analyzer",
    summary: "Build a Python pipeline that cleans multi-car elevator controller event CSV logs, pairs hall calls to arrivals to compute passenger wait-time distributions with NumPy, summarizes floor traffic and fault codes, and plots service diagnostics.",
    inputFormat: "CSV",
    stages: ["read_elevator_csv", "clean_elevator_events", "pair_call_wait_times", "compute_service_metrics", "summarize_floors_and_faults", "plot_elevator_report", "format_service_summary"],
    stageEdges: [
      ["read_elevator_csv", "clean_elevator_events"],
      ["clean_elevator_events", "pair_call_wait_times"],
      ["pair_call_wait_times", "compute_service_metrics"],
      ["clean_elevator_events", "summarize_floors_and_faults"],
      ["compute_service_metrics", "plot_elevator_report"],
      ["summarize_floors_and_faults", "plot_elevator_report"],
      ["compute_service_metrics", "format_service_summary"],
      ["summarize_floors_and_faults", "format_service_summary"]
    ],
    outputSchema: {
      w03_plan: CP2_PLAN_KEYS,
      w05_clean: [
        { key: "total_rows", type: "int", desc: "Raw elevator event CSV rows" },
        { key: "valid_count", type: "int", desc: "Clean events passing floor, load, event_type, and time checks" },
        { key: "rejected_count", type: "int", desc: "Total rejected rows" },
        { key: "parse_error_count", type: "int", desc: "Rows rejected for non-numeric floor/load/timestamp" },
        { key: "range_error_count", type: "int", desc: "Rows rejected for out-of-range floor/load, invalid event_type, or backward time" },
        { key: "mean_clean_load_kg", type: "float", desc: "Mean load_kg across clean rows (4dp)" }
      ],
      w07_numpy_plot: [
        { key: "valid_count", type: "int", desc: "Clean elevator events" },
        { key: "rejected_count", type: "int", desc: "Rejected corrupt rows" },
        { key: "paired_calls", type: "int", desc: "Hall CALL events paired to a subsequent same-floor ARRIVE" },
        { key: "unmatched_calls", type: "int", desc: "Pending CALL events never served before EOF" },
        { key: "mean_wait_s", type: "float", desc: "Mean passenger wait time in seconds (4dp)" },
        { key: "p95_wait_s", type: "float", desc: "95th-percentile passenger wait time in seconds (4dp)" },
        { key: "busiest_floor", type: "int", desc: "Floor with most ARRIVE events (tie-break lowest floor)" },
        { key: "overload_count", type: "int", desc: "Clean events with load_kg > rated_load_kg" }
      ],
      w09_tests: CP2_TESTS_KEYS,
      w10_modules: CP2_MODULES_KEYS,
      w12_extend: [
        { key: "valid_count", type: "int", desc: "Clean elevator events" },
        { key: "rejected_count", type: "int", desc: "Rejected rows" },
        { key: "paired_calls", type: "int", desc: "Paired hall calls" },
        { key: "unmatched_calls", type: "int", desc: "Unmatched hall calls" },
        { key: "mean_wait_s", type: "float", desc: "Mean wait time in seconds (4dp)" },
        { key: "p95_wait_s", type: "float", desc: "95th-percentile wait time in seconds (4dp)" },
        { key: "busiest_floor", type: "int", desc: "Busiest floor number" },
        { key: "overload_count", type: "int", desc: "Events exceeding active rated_load_kg" },
        { key: "floors_traveled_total", type: "int", desc: "Total floors traveled across consecutive ARRIVE events per car" },
        { key: "long_wait_pct", type: "float", desc: "Percent of paired waits exceeding long_wait_s (4dp)" }
      ]
    }
  }
];

// ---------------------------------------------------------------------------
// DSA Project Definitions (Exact Numbers, Slugs, Titles, Trajectories & Schemas)
// ---------------------------------------------------------------------------
export const DSA_PROJECT_SPECS = [
  {
    number: 1,
    slug: "robot-scheduler",
    title: "Robot Task Scheduler",
    summary: "Schedule autonomous mobile-robot tasks by priority, arrival tick, and factory zone. Upgrade from O(n) list scans to O(1) hash cancellation, O(log n) binary min-heap dispatch, BST completion-range queries, and unweighted zone-graph BFS.",
    inputFormat: "CSV task stream + zone edges",
    complexityTrajectory: "List → Hash → Min-Heap → BFS",
    outputSchema: {
      w04_naive: [
        { key: "dispatched_ids", type: "list[str]", desc: "Task IDs dispatched in priority (priority, arrival_tick, task_id) order" },
        { key: "duplicate_count", type: "int", desc: "Duplicate task_id ADD events rejected" },
        { key: "cancelled_count", type: "int", desc: "Active tasks successfully cancelled" },
        { key: "remaining_count", type: "int", desc: "Active undispatched tasks left at end of stream" }
      ],
      w07_improve1: [
        { key: "dispatched_ids", type: "list[str]", desc: "Dispatched task IDs in priority order" },
        { key: "duplicate_count", type: "int", desc: "Duplicate ADD events rejected via O(1) hash lookup" },
        { key: "cancelled_count", type: "int", desc: "Cancelled active tasks" },
        { key: "lookup_hits", type: "int", desc: "Hash lookups finding an existing task_id" },
        { key: "lookup_misses", type: "int", desc: "Hash lookups for missing task_ids" }
      ],
      w09_improve2: [
        { key: "dispatched_ids", type: "list[str]", desc: "Tasks dispatched via Min-Heap with lazy cancellation" },
        { key: "completed_in_range", type: "list[str]", desc: "Completed task IDs in dataset.range_query [t1, t2] sorted by tick" },
        { key: "bst_height", type: "int", desc: "Height of completion-tick BST built in dispatch order" },
        { key: "remaining_count", type: "int", desc: "Undispatched live tasks remaining" }
      ],
      w12_graph: [
        { key: "dispatched_ids", type: "list[str]", desc: "Reachable tasks dispatched respecting closed zones" },
        { key: "deferred_ids", type: "list[str]", desc: "Tasks deferred because destination zone was unreachable" },
        { key: "min_hops_sample", type: "int", desc: "Unweighted BFS hop count for dataset.route_query (-1 if unreachable)" },
        { key: "reachable_zones_count", type: "int", desc: "Number of zones reachable from start_zone at final closure state" }
      ],
      w14_bench: [
        { key: "dispatched_ids", type: "list[str]", desc: "End-to-end dispatched task IDs" },
        { key: "deferred_ids", type: "list[str]", desc: "Deferred unreachable tasks" },
        { key: "completed_in_range", type: "list[str]", desc: "Completed tasks inside query window" },
        { key: "duplicate_count", type: "int", desc: "Duplicate task IDs rejected" },
        { key: "parity_ok", type: "bool", desc: "True when NaiveTaskScheduler and IndexedHeapScheduler agree 100%" }
      ]
    }
  },
  {
    number: 2,
    slug: "gcode-editor",
    title: "G-Code Editor with Undo/Redo and Validation",
    summary: "Build an interactive CNC G-code editor with bracket validation, undo/redo history, ordered line queries, and subroutine reachability analysis. Upgrade from full-list snapshots to O(1) two-stack deltas, hash line maps, BST range queries, and subroutine call-graph BFS.",
    inputFormat: "CNC command stream",
    complexityTrajectory: "List Copies → Two Stacks → Hash → BST → Graph",
    outputSchema: {
      w04_naive: [
        { key: "final_line_nums", type: "list[int]", desc: "Sorted surviving line numbers after all edits, undos, and redos" },
        { key: "valid_checks", type: "int", desc: "VALIDATE commands that passed balanced-bracket checks" },
        { key: "invalid_checks", type: "int", desc: "VALIDATE commands detecting unbalanced brackets" },
        { key: "undo_applied", type: "int", desc: "UNDO commands that reverted an edit" },
        { key: "redo_applied", type: "int", desc: "REDO commands that reapplied an edit" }
      ],
      w07_improve1: [
        { key: "final_line_nums", type: "list[int]", desc: "Sorted surviving line numbers" },
        { key: "valid_checks", type: "int", desc: "Balanced bracket validations" },
        { key: "invalid_checks", type: "int", desc: "Unbalanced bracket detections" },
        { key: "undo_applied", type: "int", desc: "Successful two-stack UNDO operations" },
        { key: "redo_applied", type: "int", desc: "Successful two-stack REDO operations" },
        { key: "line_count", type: "int", desc: "Final active line count in hash line map" }
      ],
      w09_improve2: [
        { key: "final_line_nums", type: "list[int]", desc: "Sorted surviving line numbers" },
        { key: "range_lines_found", type: "list[int]", desc: "Sorted line numbers matching dataset.range_query [n_lo, n_hi]" },
        { key: "bst_height", type: "int", desc: "Height of line-number BST built from insertion order" },
        { key: "invalid_checks", type: "int", desc: "Unbalanced bracket checks" }
      ],
      w12_graph: [
        { key: "reachable_subs", type: "list[str]", desc: "Sorted subroutine IDs reachable from O100 via M98 calls" },
        { key: "dead_subs", type: "list[str]", desc: "Sorted defined subroutines never reached from O100" },
        { key: "has_cycle", type: "bool", desc: "True if the subroutine call graph contains a recursive cycle" },
        { key: "call_depth", type: "int", desc: "Maximum BFS hop depth from O100" }
      ],
      w14_bench: [
        { key: "final_line_nums", type: "list[int]", desc: "Sorted final line numbers" },
        { key: "range_lines_found", type: "list[int]", desc: "Lines inside range query" },
        { key: "reachable_subs", type: "list[str]", desc: "Reachable subroutines from O100" },
        { key: "dead_subs", type: "list[str]", desc: "Unreachable dead subroutines" },
        { key: "parity_ok", type: "bool", desc: "True when naive snapshot editor and indexed editor match 100%" }
      ]
    }
  },
  {
    number: 3,
    slug: "sensor-indexer",
    title: "Sensor Event Indexer",
    summary: "Index out-of-order industrial sensor telemetry for fast ID lookup, per-sensor filtering, timestamp window queries, and downstream fault tracing. Progress from O(n) list scans to hash indexes, timestamp BSTs, and sensor-coupling BFS.",
    inputFormat: "CSV telemetry events",
    complexityTrajectory: "List → Hash Table → BST → Fault BFS",
    outputSchema: {
      w04_naive: [
        { key: "unique_events", type: "int", desc: "Unique sensor events stored (deduped by event_id)" },
        { key: "duplicate_count", type: "int", desc: "Duplicate event_id rows ignored" },
        { key: "sensor_match_count", type: "int", desc: "Events matching dataset.query_sensor" },
        { key: "range_ids", type: "list[str]", desc: "Event IDs inside [t_start, t_end] ordered by (timestamp_ms, event_id)" }
      ],
      w07_improve1: [
        { key: "unique_events", type: "int", desc: "Unique indexed events" },
        { key: "duplicate_count", type: "int", desc: "Duplicate event_ids rejected" },
        { key: "id_hits", type: "int", desc: "Event ID lookup hits" },
        { key: "id_misses", type: "int", desc: "Event ID lookup misses" },
        { key: "sensor_match_count", type: "int", desc: "Events matching dataset.query_sensor" }
      ],
      w09_improve2: [
        { key: "unique_events", type: "int", desc: "Unique indexed events" },
        { key: "range_ids", type: "list[str]", desc: "Event IDs in timestamp BST window [t_start, t_end]" },
        { key: "bst_height", type: "int", desc: "Height of timestamp BST over unique timestamps" },
        { key: "alarm_count", type: "int", desc: "Unique events with status == 'ALARM'" }
      ],
      w12_graph: [
        { key: "correlated_sensors", type: "list[str]", desc: "Sorted downstream sensors within max_hops having WARN/ALARM in window" },
        { key: "alarm_chain_count", type: "int", desc: "Total WARN/ALARM events on correlated downstream sensors in window" },
        { key: "max_hop_reached", type: "int", desc: "Maximum hop distance of a correlated downstream alarm (0 if none)" }
      ],
      w14_bench: [
        { key: "unique_events", type: "int", desc: "Unique indexed events" },
        { key: "range_ids", type: "list[str]", desc: "Events inside timestamp query window" },
        { key: "correlated_sensors", type: "list[str]", desc: "Downstream correlated alarm sensors" },
        { key: "alarm_chain_count", type: "int", desc: "Correlated downstream alarm event count" },
        { key: "parity_ok", type: "bool", desc: "True when NaiveSensorIndexer and indexed BST/BFS engine agree" }
      ]
    }
  },
  {
    number: 4,
    slug: "warehouse-robot",
    title: "Warehouse Robot Item Lookup + Shortest Grid Path",
    summary: "Combine fast SKU bin lookup, priority pick-order dispatch, and shortest collision-free paths around warehouse shelves. Upgrade from list lookup to hashing, heap order dispatch, and unweighted BFS shortest paths on a 2D occupancy grid.",
    inputFormat: "SKU CSV + ASCII floor grid",
    complexityTrajectory: "List → Hash → Min-Heap → 2D Grid BFS",
    outputSchema: {
      w04_naive: [
        { key: "served_orders", type: "list[str]", desc: "Order IDs fulfilled in FIFO arrival order" },
        { key: "missing_sku_count", type: "int", desc: "Orders referencing unknown SKUs" },
        { key: "out_of_stock_count", type: "int", desc: "Orders rejected for insufficient stock" },
        { key: "remaining_qty_total", type: "int", desc: "Sum of remaining inventory quantities" }
      ],
      w07_improve1: [
        { key: "served_orders", type: "list[str]", desc: "Fulfilled order IDs" },
        { key: "sku_hits", type: "int", desc: "Hash SKU lookup hits" },
        { key: "sku_misses", type: "int", desc: "Hash SKU lookup misses" },
        { key: "out_of_stock_count", type: "int", desc: "Insufficient-stock orders" },
        { key: "remaining_qty_total", type: "int", desc: "Total remaining stock across all bins" }
      ],
      w09_improve2: [
        { key: "served_orders", type: "list[str]", desc: "Order IDs fulfilled in Min-Heap (priority, seq, order_id) order" },
        { key: "out_of_stock_count", type: "int", desc: "Orders failing stock check at dispatch" },
        { key: "missing_sku_count", type: "int", desc: "Orders with unknown SKU" },
        { key: "remaining_qty_total", type: "int", desc: "Total remaining inventory units" }
      ],
      w12_graph: [
        { key: "leg1_steps", type: "int", desc: "Unweighted 2D grid BFS steps from S to target bin (-1 if unreachable)" },
        { key: "leg2_steps", type: "int", desc: "Unweighted 2D grid BFS steps from target bin to P (-1 if unreachable)" },
        { key: "total_steps", type: "int", desc: "Total trip steps leg1 + leg2 (-1 if unreachable)" },
        { key: "reachable", type: "bool", desc: "True if both S->bin and bin->P paths exist" },
        { key: "unreachable_orders", type: "int", desc: "Count of valid orders whose bin cannot reach S or P" }
      ],
      w14_bench: [
        { key: "served_orders", type: "list[str]", desc: "Priority-dispatched reachable orders fulfilled" },
        { key: "total_steps", type: "int", desc: "Total BFS grid steps across all served pick trips" },
        { key: "unreachable_orders", type: "int", desc: "Valid-stock orders blocked by shelf walls" },
        { key: "remaining_qty_total", type: "int", desc: "Remaining total stock" },
        { key: "parity_ok", type: "bool", desc: "True when naive and fast warehouse indexes match 100%" }
      ]
    }
  },
  {
    number: 5,
    slug: "vibration-spike",
    title: "Vibration Spike Detector with Sliding Window and Top-k",
    summary: "Track peak spindle vibration over sliding windows and keep the top-k worst spikes. Replace O(n·W) list scans with a monotonic deque, ring buffer, size-k min-heap, and mount-graph BFS.",
    inputFormat: "Accelerometer CSV stream",
    complexityTrajectory: "List → Deque + Hash → Top-k Heap → Mount BFS",
    outputSchema: {
      w04_naive: [
        { key: "spike_count", type: "int", desc: "Samples with accel_g >= threshold_g" },
        { key: "window_max_peak", type: "float", desc: "Maximum sliding-window peak observed (4dp)" },
        { key: "top_k_indices", type: "list[int]", desc: "Sample indices of top-k highest spikes (desc accel_g, asc index)" },
        { key: "top_k_values", type: "list[float]", desc: "Accel values (g) of top-k spikes rounded to 4dp" }
      ],
      w07_improve1: [
        { key: "spike_count", type: "int", desc: "Total threshold-crossing spikes" },
        { key: "window_max_peak", type: "float", desc: "Peak sliding-window max via monotonic deque (4dp)" },
        { key: "rolling_max_last", type: "float", desc: "Sliding-window max at the final sample (4dp)" },
        { key: "mount_spike_counts", type: "dict", desc: "Dictionary mapping mount_id -> spike count" }
      ],
      w09_improve2: [
        { key: "spike_count", type: "int", desc: "Total spikes detected" },
        { key: "top_k_indices", type: "list[int]", desc: "Top-k spike indices maintained by size-k Min-Heap" },
        { key: "top_k_values", type: "list[float]", desc: "Top-k spike g-values (4dp)" },
        { key: "band_count", type: "int", desc: "Spikes inside dataset.g_band [g_lo, g_hi]" },
        { key: "bst_height", type: "int", desc: "Height of spike magnitude BST" }
      ],
      w12_graph: [
        { key: "correlated_mounts", type: "list[str]", desc: "Sorted neighbor mounts within max_hops spiking within ±delta_ms" },
        { key: "correlated_spike_count", type: "int", desc: "Count of correlated neighbor spike samples" },
        { key: "min_hops", type: "int", desc: "Minimum mount-graph hops to a correlated neighbor spike (-1 if none)" }
      ],
      w14_bench: [
        { key: "spike_count", type: "int", desc: "Total threshold spikes" },
        { key: "top_k_indices", type: "list[int]", desc: "Top-k worst spike indices" },
        { key: "correlated_mounts", type: "list[str]", desc: "Correlated neighbor mounts via BFS" },
        { key: "window_max_peak", type: "float", desc: "Peak sliding-window acceleration (4dp)" },
        { key: "parity_ok", type: "bool", desc: "True when NaiveSpikeDetector and StreamingSpikeDetector agree" }
      ]
    }
  },
  {
    number: 6,
    slug: "parts-inventory",
    title: "Parts Inventory with Prefix Search",
    summary: "Search spare-parts codes by prefix and track low stock. Progress from linear scans to sorted list + binary search, then a BST for live inserts and a BOM dependency BFS traversal.",
    inputFormat: "CSV catalog + BOM edges",
    complexityTrajectory: "List → Sorted + Binary Search → BST → BOM BFS",
    outputSchema: {
      w04_naive: [
        { key: "total_parts", type: "int", desc: "Unique part codes in catalog" },
        { key: "prefix_matches", type: "list[str]", desc: "Sorted part codes starting with dataset.query_prefix" },
        { key: "low_stock_count", type: "int", desc: "Parts with stock <= dataset.low_stock_limit" },
        { key: "duplicate_count", type: "int", desc: "Duplicate part_code entries merged/ignored" }
      ],
      w07_improve1: [
        { key: "total_parts", type: "int", desc: "Unique part codes in sorted array" },
        { key: "prefix_matches", type: "list[str]", desc: "Sorted prefix matches via binary search bounds" },
        { key: "binary_hits", type: "int", desc: "Exact code lookups found via binary search" },
        { key: "binary_misses", type: "int", desc: "Exact code lookups not present" }
      ],
      w09_improve2: [
        { key: "total_parts", type: "int", desc: "Unique parts after live BST inserts and deletes" },
        { key: "prefix_matches", type: "list[str]", desc: "Sorted prefix matches from BST range walk" },
        { key: "bst_height", type: "int", desc: "Height of part_code BST before deletes" },
        { key: "lowest_stock_codes", type: "list[str]", desc: "Top-k lowest stock part codes ordered by (stock, part_code)" }
      ],
      w12_graph: [
        { key: "bom_components", type: "list[str]", desc: "Sorted leaf/child component codes reachable from dataset.assembly_code" },
        { key: "missing_stock_codes", type: "list[str]", desc: "Sorted BOM component codes with stock == 0 or missing from catalog" },
        { key: "can_build", type: "bool", desc: "True if all BOM components have stock > 0" },
        { key: "max_bom_depth", type: "int", desc: "Maximum BFS depth in BOM DAG from assembly_code" }
      ],
      w14_bench: [
        { key: "total_parts", type: "int", desc: "Unique catalog parts" },
        { key: "prefix_matches", type: "list[str]", desc: "Sorted prefix matches" },
        { key: "bom_components", type: "list[str]", desc: "BOM reachable components" },
        { key: "can_build", type: "bool", desc: "Whether target assembly is buildable" },
        { key: "parity_ok", type: "bool", desc: "True when naive, sorted-bisect, and BST inventories agree" }
      ]
    }
  },
  {
    number: 7,
    slug: "fast-log-indexer",
    title: "Fast Log Indexer",
    summary: "Index factory controller logs for fast sensor filtering, time windows, and top-k anomaly queries. Compare naive linear scans against hash indexes, binary search / BST, heap, and bus BFS.",
    inputFormat: "Controller log CSV",
    complexityTrajectory: "List → Hash + Bisect → Heap + BST → Bus BFS",
    outputSchema: {
      w04_naive: [
        { key: "record_count", type: "int", desc: "Total controller log records loaded" },
        { key: "device_match_count", type: "int", desc: "Records matching dataset.query_device" },
        { key: "level_match_count", type: "int", desc: "Records matching dataset.query_level" },
        { key: "range_count", type: "int", desc: "Records inside dataset.time_window [t_start, t_end]" },
        { key: "top_k_values", type: "list[float]", desc: "Top-k largest numeric values descending (4dp)" }
      ],
      w07_improve1: [
        { key: "record_count", type: "int", desc: "Total indexed log records" },
        { key: "device_match_count", type: "int", desc: "Records matching query_device via hash index" },
        { key: "level_match_count", type: "int", desc: "Records matching query_level via hash index" },
        { key: "range_count", type: "int", desc: "Records inside time_window via sorted bisect" }
      ],
      w09_improve2: [
        { key: "record_count", type: "int", desc: "Total indexed log records" },
        { key: "range_count", type: "int", desc: "Records inside time_window via timestamp BST" },
        { key: "top_k_values", type: "list[float]", desc: "Top-k values via size-k Min-Heap (4dp)" },
        { key: "bst_height", type: "int", desc: "Height of unique-timestamp BST" }
      ],
      w12_graph: [
        { key: "correlated_devices", type: "list[str]", desc: "Sorted devices within max_hops of origin_device with WARN/ERROR/CRIT in window" },
        { key: "fault_event_count", type: "int", desc: "Total WARN/ERROR/CRIT events across correlated bus devices in window" },
        { key: "reachable_count", type: "int", desc: "Total devices reachable within max_hops on controller bus graph" }
      ],
      w14_bench: [
        { key: "record_count", type: "int", desc: "Total indexed log records" },
        { key: "range_count", type: "int", desc: "Records in query time window" },
        { key: "top_k_values", type: "list[float]", desc: "Top-k anomaly values (4dp)" },
        { key: "correlated_devices", type: "list[str]", desc: "Bus-correlated fault devices" },
        { key: "parity_ok", type: "bool", desc: "True when NaiveLogScanner and FastLogIndexer match 100%" }
      ]
    }
  },
  {
    number: 8,
    slug: "factory-network",
    title: "Factory Network Maintenance Routes",
    summary: "Plan maintenance routes and detect isolated workcells across a plant network. Upgrade from flat edge-list scans to hash adjacency lists, priority tickets, and unweighted BFS/DFS routing.",
    inputFormat: "Station & corridor graph CSV",
    complexityTrajectory: "Edge List → Adj List → Heap/BST → BFS/DFS",
    outputSchema: {
      w04_naive: [
        { key: "station_count", type: "int", desc: "Total factory stations" },
        { key: "edge_count", type: "int", desc: "Unique undirected corridor edges" },
        { key: "hub_neighbors", type: "list[str]", desc: "Sorted direct neighbors of hub MAINT_BAY" },
        { key: "max_degree_station", type: "str", desc: "Station with highest degree (tie-break lexicographically)" }
      ],
      w07_improve1: [
        { key: "station_count", type: "int", desc: "Total stations in hash station table" },
        { key: "open_station_count", type: "int", desc: "Stations with status == 'OPEN'" },
        { key: "hub_neighbors", type: "list[str]", desc: "Sorted neighbors of hub via O(1) adjacency list" },
        { key: "lookup_hits", type: "int", desc: "Station lookup queries present in hash table" }
      ],
      w09_improve2: [
        { key: "dispatched_tickets", type: "list[str]", desc: "Ticket IDs dispatched by Min-Heap (severity, ticket_id)" },
        { key: "overdue_stations", type: "list[str]", desc: "Sorted stations with last_service_day >= overdue_days via BST" },
        { key: "bst_height", type: "int", desc: "Height of service-day BST" }
      ],
      w12_graph: [
        { key: "shortest_hops", type: "int", desc: "Unweighted BFS hops from hub to target_station skipping LOCKED stations (-1 if isolated)" },
        { key: "component_count", type: "int", desc: "Connected components among OPEN stations via DFS" },
        { key: "isolated_stations", type: "list[str]", desc: "Sorted OPEN stations unreachable from hub MAINT_BAY" },
        { key: "has_backup_cycle", type: "bool", desc: "True if hub's OPEN connected component contains a cycle" }
      ],
      w14_bench: [
        { key: "dispatched_tickets", type: "list[str]", desc: "Priority-dispatched maintenance tickets" },
        { key: "shortest_hops", type: "int", desc: "Shortest open-corridor hops from hub to target" },
        { key: "component_count", type: "int", desc: "Connected components of OPEN stations" },
        { key: "has_backup_cycle", type: "bool", desc: "Whether hub component has a backup loop" },
        { key: "parity_ok", type: "bool", desc: "True when edge-list baseline and FactoryGraph agree" }
      ]
    }
  },
  {
    number: 9,
    slug: "elevator-controller",
    title: "Elevator Request Controller",
    summary: "Dispatch freight elevator stops in travel order with emergency overrides. Replace O(n) list scans with hash deduplication, dual directional priority heaps, and multi-shaft transfer BFS.",
    inputFormat: "Floor call event stream",
    complexityTrajectory: "List → Hash Dedup → Dual Heaps → Shaft BFS",
    outputSchema: {
      w04_naive: [
        { key: "served_reqs", type: "list[str]", desc: "Request IDs served in order by naive elevator controller" },
        { key: "total_floors_traveled", type: "int", desc: "Total floors moved across all STEP commands" },
        { key: "duplicate_floors_ignored", type: "int", desc: "Redundant active calls for an already-queued floor" },
        { key: "final_floor", type: "int", desc: "Elevator floor after final STEP" }
      ],
      w07_improve1: [
        { key: "served_reqs", type: "list[str]", desc: "Request IDs served with O(1) hash deduplication and cancel" },
        { key: "cancelled_count", type: "int", desc: "Active requests cancelled before dispatch" },
        { key: "duplicate_floors_ignored", type: "int", desc: "Duplicate active floor calls rejected in O(1)" },
        { key: "final_floor", type: "int", desc: "Elevator final floor" }
      ],
      w09_improve2: [
        { key: "served_reqs", type: "list[str]", desc: "Request IDs served using emergency heap + directional UP/DOWN heaps" },
        { key: "emergency_served_first", type: "bool", desc: "True if every active EMERGENCY call beat pending NORMAL calls" },
        { key: "total_floors_traveled", type: "int", desc: "Total floors traveled across all steps" },
        { key: "final_floor", type: "int", desc: "Final elevator floor" }
      ],
      w12_graph: [
        { key: "transfer_hops", type: "int", desc: "Minimum unweighted BFS shaft/skybridge hops to target_floor (-1 if blocked)" },
        { key: "transfer_path", type: "list[str]", desc: "Shortest lexicographic node path across shafts/skybridges ([] if blocked)" },
        { key: "reachable", type: "bool", desc: "True if target_floor is reachable avoiding locked_nodes" }
      ],
      w14_bench: [
        { key: "served_reqs", type: "list[str]", desc: "End-to-end served request IDs" },
        { key: "total_floors_traveled", type: "int", desc: "Total floors traveled" },
        { key: "transfer_hops", type: "int", desc: "Multi-shaft transfer BFS hops" },
        { key: "reachable", type: "bool", desc: "Whether target floor is reachable" },
        { key: "parity_ok", type: "bool", desc: "True when naive and dual-heap controllers match 100%" }
      ]
    }
  },
  {
    number: 10,
    slug: "welding-queue",
    title: "Welding Cell Job Queue",
    summary: "Schedule robotic spot and seam welding jobs by urgency, fixture, and thermal limits. Measure naive list shifts first, then upgrade to a deque FIFO baseline, hash job tracking, binary min-heap scheduling, BST thermal queries, and station-handoff BFS.",
    inputFormat: "Welding job CSV + cell stages",
    complexityTrajectory: "List → Deque + Hash → Min-Heap + BST → Cell BFS",
    outputSchema: {
      w04_naive: [
        { key: "fifo_order", type: "list[str]", desc: "Job IDs popped in FIFO arrival order" },
        { key: "priority_order", type: "list[str]", desc: "Job IDs popped in (priority, arrival_s, job_id) order" },
        { key: "next_hotter_indices", type: "list[int]", desc: "Wait-distance array for next strictly hotter weld job (0 if none)" },
        { key: "job_count", type: "int", desc: "Total unique welding jobs processed" }
      ],
      w07_improve1: [
        { key: "fifo_order", type: "list[str]", desc: "Active job IDs processed via O(1) deque FIFO" },
        { key: "next_hotter_indices", type: "list[int]", desc: "Next-hotter distances computed in O(n) with monotonic stack" },
        { key: "cancelled_count", type: "int", desc: "Jobs cancelled via O(1) hash registry" },
        { key: "duplicate_count", type: "int", desc: "Duplicate job_ids rejected" }
      ],
      w09_improve2: [
        { key: "priority_order", type: "list[str]", desc: "Job IDs dispatched via binary Min-Heap" },
        { key: "temp_band_ids", type: "list[str]", desc: "Sorted job IDs inside dataset.temp_band [t_lo, t_hi] via thermal BST" },
        { key: "bst_height", type: "int", desc: "Height of unique-temperature BST" },
        { key: "urgent_count", type: "int", desc: "Dispatched jobs with priority == 1" }
      ],
      w12_graph: [
        { key: "handoff_hops", type: "int", desc: "Unweighted BFS hops from LOAD to QC_OUT skipping offline stages (-1 if blocked)" },
        { key: "handoff_path", type: "list[str]", desc: "Lexicographically first shortest stage path ([] if blocked)" },
        { key: "reachable", type: "bool", desc: "True if a valid LOAD -> QC_OUT handoff route exists" }
      ],
      w14_bench: [
        { key: "priority_order", type: "list[str]", desc: "Min-heap priority dispatch order" },
        { key: "next_hotter_indices", type: "list[int]", desc: "Monotonic stack next-hotter wait distances" },
        { key: "handoff_hops", type: "int", desc: "Welding cell BFS handoff hops" },
        { key: "temp_band_ids", type: "list[str]", desc: "Jobs within thermal query band" },
        { key: "parity_ok", type: "bool", desc: "True when naive and heap/stack schedulers agree 100%" }
      ]
    }
  },
  {
    number: 11,
    slug: "teach-pendant",
    title: "Robot Arm Teach Pendant with Undo/Redo",
    summary: "Record, edit, undo, redo, and replay 6-DOF robot arm poses. Replace O(n) list-copy history and linear waypoint scans with O(1) two-stack / linked-node undo, hash waypoint lookup, min-energy tracking, BST power queries, and safe-transition BFS.",
    inputFormat: "Teach command stream",
    complexityTrajectory: "List Copies → Stacks + Hash → Heap/BST → Pose BFS",
    outputSchema: {
      w04_naive: [
        { key: "final_trail", type: "list[str]", desc: "Ordered pose names on active trail after all commands" },
        { key: "min_energy_pose", type: "str", desc: "Pose name with lowest energy_j on final active trail ('' if empty)" },
        { key: "undo_count", type: "int", desc: "Successful UNDO commands applied" },
        { key: "redo_count", type: "int", desc: "Successful REDO commands applied" }
      ],
      w07_improve1: [
        { key: "final_trail", type: "list[str]", desc: "Active pose trail via O(1) two-stack history" },
        { key: "min_energy_pose", type: "str", desc: "Lowest-energy pose via auxiliary min-stack" },
        { key: "waypoint_hits", type: "int", desc: "FIND waypoint hash lookups that succeeded" },
        { key: "waypoint_misses", type: "int", desc: "FIND waypoint lookups for unknown names" }
      ],
      w09_improve2: [
        { key: "final_trail", type: "list[str]", desc: "Active pose trail" },
        { key: "energy_range_poses", type: "list[str]", desc: "Sorted saved pose names inside dataset.energy_range [e_lo, e_hi]" },
        { key: "top_k_energy_poses", type: "list[str]", desc: "Top-k highest-energy saved pose names (desc energy, asc name)" },
        { key: "bst_height", type: "int", desc: "Height of energy BST built over recorded poses" }
      ],
      w12_graph: [
        { key: "transition_hops", type: "int", desc: "Unweighted BFS hops from start_pose to goal_pose skipping blocked poses (-1 if blocked)" },
        { key: "transition_path", type: "list[str]", desc: "Lexicographically first shortest safe pose sequence" },
        { key: "reachable", type: "bool", desc: "True if a collision-free transition path exists" }
      ],
      w14_bench: [
        { key: "final_trail", type: "list[str]", desc: "Active pose trail" },
        { key: "min_energy_pose", type: "str", desc: "Minimum-energy pose on active trail" },
        { key: "energy_range_poses", type: "list[str]", desc: "Poses within energy envelope" },
        { key: "transition_hops", type: "int", desc: "Safe waypoint BFS hop count" },
        { key: "parity_ok", type: "bool", desc: "True when NaiveTeachPendant and FastTeachPendant agree 100%" }
      ]
    }
  },
  {
    number: 12,
    slug: "parcel-conveyor",
    title: "Parcel Sorting Conveyor Simulation",
    summary: "Simulate barcoded parcels traveling along conveyor belts into destination chutes. Prove why list.pop(0) and linear barcode lookups fail at scale, then upgrade to O(1) ring-buffer/deque queues, hash tables, an express priority heap, a weight BST, and belt jam-reroute BFS.",
    inputFormat: "Parcel barcode CSV + belt graph",
    complexityTrajectory: "List → Queues + Hash → Heap/BST → Reroute BFS",
    outputSchema: {
      w04_naive: [
        { key: "sorted_ids", type: "list[str]", desc: "Parcel IDs sorted in FIFO belt order" },
        { key: "duplicate_count", type: "int", desc: "Duplicate barcode inductions rejected" },
        { key: "overflow_count", type: "int", desc: "Parcels diverted to RECIRC due to full chute" },
        { key: "chute_counts", type: "dict", desc: "Dictionary mapping chute name -> sorted parcel count" }
      ],
      w07_improve1: [
        { key: "sorted_ids", type: "list[str]", desc: "Parcel IDs sorted via O(1) deque/ring-buffer belt" },
        { key: "duplicate_count", type: "int", desc: "Duplicate barcodes rejected in O(1) via hash table" },
        { key: "lookup_hits", type: "int", desc: "Barcode LOOKUP hits" },
        { key: "lookup_misses", type: "int", desc: "Barcode LOOKUP misses" },
        { key: "chute_counts", type: "dict", desc: "Chute parcel counts" }
      ],
      w09_improve2: [
        { key: "sorted_ids", type: "list[str]", desc: "Parcel IDs sorted by express Min-Heap (priority, arrival_tick, parcel_id)" },
        { key: "express_first_count", type: "int", desc: "Count of priority-1 express parcels sorted" },
        { key: "weight_band_ids", type: "list[str]", desc: "Sorted parcel IDs within dataset.weight_band [w_lo, w_hi] via weight BST" },
        { key: "bst_height", type: "int", desc: "Height of weight BST" }
      ],
      w12_graph: [
        { key: "reroute_hops", type: "int", desc: "Unweighted BFS hops from INTAKE to dest_chute avoiding jammed junctions (-1 if blocked)" },
        { key: "reroute_path", type: "list[str]", desc: "Lexicographically first shortest junction path" },
        { key: "reachable", type: "bool", desc: "True if an unjammed route to dest_chute exists" },
        { key: "jammed_avoided", type: "int", desc: "Number of currently jammed nodes in conveyor graph" }
      ],
      w14_bench: [
        { key: "sorted_ids", type: "list[str]", desc: "Priority-sorted parcel IDs" },
        { key: "chute_counts", type: "dict", desc: "Final destination chute counts" },
        { key: "weight_band_ids", type: "list[str]", desc: "Sorted parcels in target weight band" },
        { key: "reroute_hops", type: "int", desc: "Jam-reroute BFS hop count" },
        { key: "parity_ok", type: "bool", desc: "True when naive and fast conveyor simulators agree" }
      ]
    }
  }
];

// ---------------------------------------------------------------------------
// CP2 Domain Dataset Generators & Exact Offline Solvers (All 12 Projects)
// ---------------------------------------------------------------------------

function makeCp2PlanVariant(spec, rng, variantIndex, isDataDrop) {
  const edges = spec.stageEdges.map((e) => e.slice());
  // Deterministically inject a cycle in ~30% of variants (including 2 of 5 data drops)
  const injectCycle = isDataDrop ? (variantIndex % 2 === 0) : (variantIndex % 3 === 1);
  let faultSummary = "Valid DAG decomposition check";
  if (injectCycle) {
    const lastStage = spec.stages[spec.stages.length - 1];
    const secondStage = spec.stages[1];
    edges.push([lastStage, secondStage]);
    faultSummary = `Injected circular dependency edge ${lastStage} -> ${secondStage}`;
  } else {
    // Shuffle edge listing order deterministically
    for (let i = edges.length - 1; i > 0; i--) {
      const j = randInt(rng, 0, i);
      [edges[i], edges[j]] = [edges[j], edges[i]];
    }
    faultSummary = "Valid DAG with shuffled edge listing order";
  }
  const stagesShuffled = spec.stages.slice();
  for (let i = stagesShuffled.length - 1; i > 0; i--) {
    const j = randInt(rng, 0, i);
    [stagesShuffled[i], stagesShuffled[j]] = [stagesShuffled[j], stagesShuffled[i]];
  }
  const expected = topoAnalyze(spec.stages, edges);
  return {
    dataset_payload: {
      format: "pipeline_plan",
      project_slug: spec.slug,
      step_id: "w03_plan",
      orchestrator: "run_pipeline",
      stages: stagesShuffled,
      edges
    },
    expected_output: expected,
    fault_summary: faultSummary
  };
}

// --- CP2 #01 Motor Current ---
function buildMotorCurrent(rng, stepId, variantIndex, isDataDrop) {
  const cfg = {
    min_current_a: 0.0, max_current_a: 40.0,
    min_voltage_v: 0.0, max_voltage_v: 36.0,
    max_rpm: 6000.0, min_temp_c: -10.0, max_temp_c: 150.0,
    overload_a: stepId === "w12_extend" ? (isDataDrop ? 9.5 : 10.5) : 10.0,
    stall_rpm_max: 400.0, zscore_limit: 3.0,
    warn_temp_c: stepId === "w12_extend" ? 72.0 : 75.0,
    voltage_sag_v: isDataDrop ? 22.0 : 21.5
  };
  const nValid = stepId === "w10_modules" ? randInt(rng, 44, 56) : (stepId === "w05_clean" ? randInt(rng, 16, 22) : randInt(rng, 24, 32));
  const motors = ["M1", "M2"];
  const rawLines = ["timestamp_s,motor_id,current_a,voltage_v,rpm,temp_c,mode"];
  const lastTs = { M1: -1, M2: -1 };
  const clean = [];
  let parseErr = 0, rangeErr = 0;

  for (let i = 0; i < nValid; i++) {
    const mid = motors[i % 2];
    const t = round2(lastTs[mid] < 0 ? 0.0 : lastTs[mid] + 0.5);
    lastTs[mid] = t;
    const isOverload = rng() < 0.22;
    const isStall = isOverload && rng() < 0.55;
    const mode = i < 2 ? "IDLE" : (isOverload ? "RUN" : pick(rng, ["RUN", "RUN", "RUN", "BRAKE"]));
    const cur = mode === "IDLE" ? randFloat(rng, 0.8, 1.8, 2)
      : (isOverload ? randFloat(rng, cfg.overload_a + 1.2, cfg.overload_a + 6.5, 2) : randFloat(rng, 3.2, 7.8, 2));
    const volt = isOverload && rng() < 0.65 ? randFloat(rng, 20.1, cfg.voltage_sag_v - 0.1, 2) : randFloat(rng, 22.8, 24.4, 2);
    const rpm = mode === "IDLE" ? 0 : (isStall ? randInt(rng, 80, 360) : randInt(rng, 1100, 1850));
    const temp = isOverload && rng() < 0.45 ? randFloat(rng, cfg.warn_temp_c + 1.0, 88.0, 1) : randFloat(rng, 28.0, 62.0, 1);
    rawLines.push(`${t},${mid},${cur},${volt},${rpm},${temp},${mode}`);
    clean.push({ timestamp_s: t, motor_id: mid, current_a: cur, voltage_v: volt, rpm, temp_c: temp, mode });
  }
  // Inject hidden faults
  const faults = [
    `${round2(lastTs.M1 + 0.5)},M1,ERR,23.8,1400,35.0,RUN`,
    `${round2(lastTs.M1 + 1.0)},M1,-3.4,24.0,1410,34.5,RUN`,
    `${round2(lastTs.M2 + 0.5)},M2,4.5,23.9,1500,32.0,UNKNOWN`,
    `${round2(Math.max(0, lastTs.M2 - 1.0))},M2,4.2,23.9,1520,33.0,RUN`
  ];
  parseErr = 1;
  rangeErr = 3;
  if (isDataDrop || variantIndex % 2 === 1) {
    faults.push(`${round2(lastTs.M1 + 1.5)},M1,52.5,23.5,1400,36.0,RUN`);
    rangeErr++;
  }
  for (const f of faults) rawLines.push(f);
  const totalRows = rawLines.length - 1;
  const rejected = parseErr + rangeErr;
  const currents = clean.map((r) => r.current_a);
  const powers = clean.map((r) => r.voltage_v * r.current_a);
  const overloadCount = clean.filter((r) => r.current_a > cfg.overload_a).length;
  const stallCount = clean.filter((r) => r.mode === "RUN" && r.current_a > cfg.overload_a && r.rpm <= cfg.stall_rpm_max).length;
  const thermalWarn = clean.filter((r) => r.temp_c >= cfg.warn_temp_c).length;
  const sagCount = clean.filter((r) => r.voltage_v < cfg.voltage_sag_v).length;

  const payload = {
    format: "csv",
    filename: `motor_current_v${String(variantIndex).padStart(2, "0")}.csv`,
    step_id: stepId,
    config: cfg,
    csv_text: rawLines.join("\n")
  };
  if (stepId === "w05_clean") {
    return {
      dataset_payload: payload,
      expected_output: {
        total_rows: totalRows, valid_count: clean.length, rejected_count: rejected,
        parse_error_count: parseErr, range_error_count: rangeErr,
        mean_clean_current_a: round4(mean(currents))
      },
      fault_summary: `${parseErr} ERR cell, ${rangeErr} range/mode/backward-ts faults`
    };
  }
  if (stepId === "w07_numpy_plot") {
    return {
      dataset_payload: payload,
      expected_output: {
        valid_count: clean.length, rejected_count: rejected,
        mean_current_a: round4(mean(currents)), p95_current_a: round4(percentile(currents, 95)),
        peak_power_w: round4(Math.max(...powers)), overload_count: overloadCount,
        stall_count: stallCount, thermal_warn_count: thermalWarn
      },
      fault_summary: `${rejected} corrupt rows + ${overloadCount} overloads + ${stallCount} stalls`
    };
  }
  if (stepId === "w09_tests") {
    const boundaryVal = round4(cfg.overload_a * 24.0);
    return {
      dataset_payload: {
        format: "test_suite", step_id: stepId, config: cfg,
        cases: [
          { case_id: "normal", csv_text: rawLines.slice(0, 8).join("\n") },
          { case_id: "empty_rows", csv_text: rawLines[0] },
          { case_id: "boundary_overload", csv_text: `${rawLines[0]}\n0.0,M1,${cfg.overload_a},24.0,1400,40.0,RUN` },
          { case_id: "corrupt_batch", csv_text: `${rawLines[0]}\n${faults.join("\n")}` },
          { case_id: "constant_current", csv_text: `${rawLines[0]}\n0.0,M1,5.0,24.0,1500,30.0,RUN\n0.5,M1,5.0,24.0,1500,30.0,RUN` }
        ]
      },
      expected_output: {
        cases_total: 5, cases_passed: 5, invariants_ok: true,
        corrupt_caught: faults.length, boundary_metric: boundaryVal
      },
      fault_summary: `5 invariant cases (${faults.length} corrupt rows, boundary power=${boundaryVal} W)`
    };
  }
  if (stepId === "w10_modules") {
    payload.modules = ["io_utils", "clean", "metrics", "plots", "main"];
    return {
      dataset_payload: payload,
      expected_output: {
        valid_count: clean.length, rejected_count: rejected, module_count: 5,
        loop_numpy_match: true, primary_metric: round4(Math.max(...powers))
      },
      fault_summary: `Scaled ${totalRows}-row multi-motor log with ${rejected} faults`
    };
  }
  return {
    dataset_payload: payload,
    expected_output: {
      valid_count: clean.length, rejected_count: rejected,
      mean_current_a: round4(mean(currents)), p95_current_a: round4(percentile(currents, 95)),
      peak_power_w: round4(Math.max(...powers)), overload_count: overloadCount,
      stall_count: stallCount, thermal_warn_count: thermalWarn,
      voltage_sag_count: sagCount
    },
    fault_summary: `${rejected} faults + ${sagCount} voltage sags (< ${cfg.voltage_sag_v}V)`
  };
}

// --- CP2 #02 3D Printer ---
function buildPrinter3d(rng, stepId, variantIndex, isDataDrop) {
  const cfg = {
    min_nozzle_c: 10.0, max_nozzle_c: 320.0,
    min_bed_c: 10.0, max_bed_c: 130.0,
    max_nozzle_err_c: stepId === "w12_extend" ? (isDataDrop ? 4.5 : 5.0) : 6.0,
    max_bed_err_c: stepId === "w12_extend" ? 3.5 : 4.0,
    slow_layer_iqr_mult: 1.5
  };
  const nLayers = stepId === "w10_modules" ? 8 : (stepId === "w05_clean" ? 3 : 5);
  const rawLines = ["elapsed_s,layer,nozzle_c,nozzle_target_c,bed_c,bed_target_c,fan_pct,state"];
  const clean = [];
  let t = 0;
  const pushValid = (layer, nz, nzt, bd, bdt, fan, state) => {
    rawLines.push(`${t},${layer},${nz},${nzt},${bd},${bdt},${fan},${state}`);
    clean.push({ elapsed_s: t, layer, nozzle_c: nz, nozzle_target_c: nzt, bed_c: bd, bed_target_c: bdt, fan_pct: fan, state });
  };
  pushValid(0, 26.0, 210.0, 25.0, 60.0, 0, "HEATUP");
  t += 45;
  pushValid(0, 190.0, 210.0, 58.0, 60.0, 0, "HEATUP");
  t += 30;
  for (let lay = 1; lay <= nLayers; lay++) {
    const samplesInLayer = lay === ((variantIndex % nLayers) + 1) ? 5 : 3;
    const stepDt = lay === ((variantIndex % nLayers) + 1) ? 35 : randInt(rng, 18, 26);
    for (let s = 0; s < samplesInLayer; s++) {
      const faultHere = rng() < 0.18;
      const nz = faultHere ? round2(210.0 - randFloat(rng, cfg.max_nozzle_err_c + 1.2, cfg.max_nozzle_err_c + 4.5, 1)) : round2(210.0 + randFloat(rng, -2.0, 2.0, 1));
      const bd = round2(60.0 + randFloat(rng, -1.2, 1.2, 1));
      pushValid(lay, nz, 210.0, bd, 60.0, lay === 1 ? 0 : 100, "PRINT");
      t += stepDt;
    }
    if (lay === 2) {
      pushValid(lay, 209.5, 210.0, 60.0, 60.0, 100, "PAUSE");
      t += randInt(rng, 40, 80);
    }
  }
  pushValid(0, 135.0, 0.0, 44.0, 0.0, 0, "COOLDOWN");

  const faults = [
    `${t + 15},1,ERR,210.0,60.0,60.0,100,PRINT`,
    `${t + 30},1,999.0,210.0,60.0,60.0,100,PRINT`,
    `${t + 45},2,210.0,210.0,60.0,60.0,135,PRINT`,
    `${t + 60},2,210.0,210.0,60.0,60.0,100,BROKEN_STATE`
  ];
  const parseErr = 1;
  let rangeErr = 3;
  if (isDataDrop || variantIndex % 2 === 0) {
    faults.push(`${t - 10},2,210.0,210.0,60.0,60.0,100,PRINT`); // backward timestamp
    rangeErr++;
  }
  for (const f of faults) rawLines.push(f);
  const rejected = parseErr + rangeErr;

  const printRows = clean.filter((r) => r.state === "PRINT");
  const nozzleRmse = Math.sqrt(mean(printRows.map((r) => (r.nozzle_c - r.nozzle_target_c) ** 2)));
  const bedRmse = Math.sqrt(mean(printRows.map((r) => (r.bed_c - r.bed_target_c) ** 2)));
  const layerBounds = new Map();
  for (const r of printRows) {
    if (r.layer <= 0) continue;
    const b = layerBounds.get(r.layer) || { min: r.elapsed_s, max: r.elapsed_s };
    b.min = Math.min(b.min, r.elapsed_s);
    b.max = Math.max(b.max, r.elapsed_s);
    layerBounds.set(r.layer, b);
  }
  let slowestLayer = 1, maxDur = -1;
  for (const [lay, b] of [...layerBounds.entries()].sort((a, b) => a[0] - b[0])) {
    const dur = b.max - b.min;
    if (dur > maxDur) { maxDur = dur; slowestLayer = lay; }
  }
  const thermalFaults = printRows.filter((r) => Math.abs(r.nozzle_c - r.nozzle_target_c) > cfg.max_nozzle_err_c || Math.abs(r.bed_c - r.bed_target_c) > cfg.max_bed_err_c).length;
  let pauseDur = 0;
  for (let i = 0; i < clean.length - 1; i++) {
    if (clean[i].state === "PAUSE") pauseDur += (clean[i + 1].elapsed_s - clean[i].elapsed_s);
  }
  const payload = {
    format: "csv", filename: `printer_3d_v${String(variantIndex).padStart(2, "0")}.csv`,
    step_id: stepId, config: cfg, csv_text: rawLines.join("\n")
  };
  if (stepId === "w05_clean") {
    return {
      dataset_payload: payload,
      expected_output: {
        total_rows: rawLines.length - 1, valid_count: clean.length, rejected_count: rejected,
        parse_error_count: parseErr, range_error_count: rangeErr,
        mean_clean_nozzle_c: round4(mean(clean.map((r) => r.nozzle_c)))
      },
      fault_summary: `Thermistor open 999C, fan>100, invalid state, parse ERR (${rejected} total)`
    };
  }
  if (stepId === "w07_numpy_plot") {
    return {
      dataset_payload: payload,
      expected_output: {
        valid_count: clean.length, rejected_count: rejected,
        nozzle_rmse_c: round4(nozzleRmse), bed_rmse_c: round4(bedRmse),
        layer_count: layerBounds.size, slowest_layer: slowestLayer,
        thermal_fault_count: thermalFaults
      },
      fault_summary: `${rejected} faults + ${thermalFaults} PRINT thermal faults`
    };
  }
  if (stepId === "w09_tests") {
    return {
      dataset_payload: {
        format: "test_suite", step_id: stepId, config: cfg,
        cases: [
          { case_id: "normal", csv_text: rawLines.slice(0, 8).join("\n") },
          { case_id: "heatup_only", csv_text: `${rawLines[0]}\n0,0,25.0,210.0,25.0,60.0,0,HEATUP` },
          { case_id: "boundary_error", csv_text: `${rawLines[0]}\n100,1,${round2(210.0 - cfg.max_nozzle_err_c)},210.0,60.0,60.0,100,PRINT` },
          { case_id: "corrupt_batch", csv_text: `${rawLines[0]}\n${faults.join("\n")}` },
          { case_id: "single_layer", csv_text: `${rawLines[0]}\n100,1,210.0,210.0,60.0,60.0,100,PRINT` }
        ]
      },
      expected_output: {
        cases_total: 5, cases_passed: 5, invariants_ok: true,
        corrupt_caught: faults.length, boundary_metric: round4(cfg.max_nozzle_err_c)
      },
      fault_summary: `5 printer invariant tests (${faults.length} corrupt rows caught)`
    };
  }
  if (stepId === "w10_modules") {
    payload.modules = ["io_utils", "clean", "metrics", "plots", "main"];
    return {
      dataset_payload: payload,
      expected_output: {
        valid_count: clean.length, rejected_count: rejected, module_count: 5,
        loop_numpy_match: true, primary_metric: round4(nozzleRmse)
      },
      fault_summary: `Scaled ${nLayers}-layer print log with ${rejected} faults`
    };
  }
  return {
    dataset_payload: payload,
    expected_output: {
      valid_count: clean.length, rejected_count: rejected,
      nozzle_rmse_c: round4(nozzleRmse), bed_rmse_c: round4(bedRmse),
      layer_count: layerBounds.size, slowest_layer: slowestLayer,
      thermal_fault_count: thermalFaults, pause_duration_s: round4(pauseDur)
    },
    fault_summary: `${rejected} faults + ${pauseDur}s pause + ${thermalFaults} thermal faults`
  };
}

// --- CP2 #03 CNC G-Code ---
function buildCncGcode(rng, stepId, variantIndex, isDataDrop) {
  const cfg = {
    x_limits_mm: [0.0, stepId === "w12_extend" && isDataDrop ? 160.0 : 300.0],
    y_limits_mm: [0.0, 200.0],
    z_limits_mm: [-50.0, 80.0],
    rapid_mm_per_min: 3000.0,
    default_feed_mm_per_min: 300.0,
    start_pos_mm: [0.0, 0.0, 0.0],
    safe_z_mm: 2.0
  };
  const passes = stepId === "w10_modules" ? 6 : (stepId === "w05_clean" ? 2 : 3);
  const w = randInt(rng, 40, 95);
  const h = randInt(rng, 30, 80);
  const x0 = randInt(rng, 10, 35);
  const y0 = randInt(rng, 10, 35);
  const lines = [
    `; Part program v${variantIndex} (mm, absolute)`,
    "G21 G90",
    `M3 S${randInt(rng, 9000, 16000)}`,
    "G0 X0.0 Y0.0 Z15.0",
    `G0 X${x0}.0 Y${y0}.0`
  ];
  for (let p = 1; p <= passes; p++) {
    const z = -(p * 2.0);
    const fPlunge = randInt(rng, 120, 200);
    const fCut = randInt(rng, 350, 520);
    lines.push(`G1 Z${z.toFixed(1)} F${fPlunge}`);
    lines.push(`G1 X${(x0 + w).toFixed(1)} Y${y0.toFixed(1)} F${fCut}`);
    lines.push(`G1 X${(x0 + w).toFixed(1)} Y${(y0 + h).toFixed(1)}`);
    lines.push(`G1 X${x0.toFixed(1)} Y${(y0 + h).toFixed(1)}`);
    lines.push(`G1 X${x0.toFixed(1)} Y${y0.toFixed(1)} (close pass ${p})`);
  }
  // Hidden faults: out of envelope, malformed token, unsupported G2, optional low rapid
  lines.push(`G1 X345.0 Y${y0.toFixed(1)} ; out-of-envelope X`);
  lines.push(`G1 X${x0.toFixed(1)} Ybad ; malformed token`);
  lines.push("G2 X50.0 Y50.0 ; unsupported arc");
  if (stepId === "w12_extend" || isDataDrop) {
    lines.push(`G0 X${x0.toFixed(1)} Y${y0.toFixed(1)} Z1.0 ; low clearance rapid`);
  }
  lines.push("G0 Z15.0");
  lines.push("M5");
  lines.push("M30");

  // Exact parser matching website spec
  let pos = cfg.start_pos_mm.slice();
  let mode = null;
  let feed = null;
  let parseErr = 0, unsupported = 0, commentLines = 0, validMotion = 0, warnings = 0;
  const segments = [];
  for (const raw of lines) {
    const trimmed = raw.trim();
    if (!trimmed) continue;
    if (trimmed.includes(";") || trimmed.includes("(")) commentLines++;
    let cleanLine = trimmed.replace(/\([^)]*\)/g, " ").replace(/;.*$/, "").trim();
    if (!cleanLine) continue;
    const tokens = cleanLine.split(/\s+/);
    let lineErr = false;
    let lineUnsupported = false;
    let cmd = null;
    const params = {};
    for (const tok of tokens) {
      const letter = tok[0].toUpperCase();
      const rest = tok.slice(1);
      if (!rest || !/^[+-]?\d+(?:\.\d+)?$/.test(rest)) {
        lineErr = true;
        continue;
      }
      const val = Number(rest);
      if (letter === "G") {
        const gi = Math.round(val);
        if (gi === 0 || gi === 1) cmd = `G${gi}`;
        else if (gi === 20 || gi === 21 || gi === 90 || gi === 91) { /* setup */ }
        else lineUnsupported = true;
      } else if (letter === "M") {
        /* aux */
      } else if (letter === "T") {
        lineUnsupported = true;
      } else if (["X", "Y", "Z", "F", "S"].includes(letter)) {
        if (letter === "F" && val <= 0) lineErr = true;
        else params[letter] = val;
      } else {
        lineUnsupported = true;
      }
    }
    if (lineErr) { parseErr++; warnings++; continue; }
    if (lineUnsupported) { unsupported++; warnings++; continue; }
    if (cmd) mode = cmd;
    if (params.F !== undefined) feed = params.F;
    if ((cmd === "G0" || cmd === "G1") || ((params.X !== undefined || params.Y !== undefined || params.Z !== undefined) && (mode === "G0" || mode === "G1"))) {
      validMotion++;
      const nxt = [
        params.X !== undefined ? params.X : pos[0],
        params.Y !== undefined ? params.Y : pos[1],
        params.Z !== undefined ? params.Z : pos[2]
      ];
      let usedFeed = cfg.rapid_mm_per_min;
      if (mode === "G1") {
        if (feed === null) { warnings++; usedFeed = cfg.default_feed_mm_per_min; }
        else usedFeed = feed;
      }
      const dist = Math.hypot(nxt[0] - pos[0], nxt[1] - pos[1], nxt[2] - pos[2]);
      const envBad = nxt[0] < cfg.x_limits_mm[0] || nxt[0] > cfg.x_limits_mm[1] ||
        nxt[1] < cfg.y_limits_mm[0] || nxt[1] > cfg.y_limits_mm[1] ||
        nxt[2] < cfg.z_limits_mm[0] || nxt[2] > cfg.z_limits_mm[1];
      segments.push({ mode, start: pos.slice(), end: nxt.slice(), dist, feed: usedFeed, envBad });
      pos = nxt;
    }
  }
  const rapidDist = segments.filter((s) => s.mode === "G0").reduce((a, s) => a + s.dist, 0);
  const cutDist = segments.filter((s) => s.mode === "G1").reduce((a, s) => a + s.dist, 0);
  const totalTime = segments.reduce((a, s) => a + (s.dist / (s.feed / 60.0)), 0);
  const envViol = segments.filter((s) => s.envBad).length;
  const negZs = new Set(segments.filter((s) => s.mode === "G1" && s.end[2] < 0).map((s) => round2(s.end[2])));
  const lowRapids = segments.filter((s) => s.mode === "G0" && (s.start[2] < cfg.safe_z_mm || s.end[2] < cfg.safe_z_mm)).length;

  const payload = {
    format: "gcode", filename: `cnc_part_v${String(variantIndex).padStart(2, "0")}.gcode`,
    step_id: stepId, config: cfg, gcode_text: lines.join("\n")
  };
  if (stepId === "w05_clean") {
    return {
      dataset_payload: payload,
      expected_output: {
        total_lines: lines.length, valid_motion_lines: validMotion,
        parse_error_count: parseErr, unsupported_count: unsupported,
        envelope_violation_count: envViol, comment_line_count: commentLines
      },
      fault_summary: `${parseErr} malformed token, ${unsupported} unsupported G2, ${envViol} envelope crash`
    };
  }
  if (stepId === "w07_numpy_plot") {
    return {
      dataset_payload: payload,
      expected_output: {
        segment_count: segments.length, rapid_distance_mm: round4(rapidDist),
        cut_distance_mm: round4(cutDist), total_time_s: round4(totalTime),
        envelope_violation_count: envViol, warning_count: warnings
      },
      fault_summary: `${envViol} envelope violations + ${warnings} parser/unsupported warnings`
    };
  }
  if (stepId === "w09_tests") {
    return {
      dataset_payload: {
        format: "test_suite", step_id: stepId, config: cfg,
        cases: [
          { case_id: "triangle_345", gcode_text: "G0 X0 Y0 Z0\nG1 X3.0 Y4.0 F300" },
          { case_id: "comment_only", gcode_text: "; nothing here\n(comment)" },
          { case_id: "boundary_x", gcode_text: `G0 X${cfg.x_limits_mm[1]} Y0 Z5` },
          { case_id: "corrupt_lines", gcode_text: "G1 Xbad Y10\nG2 X10 Y10\nG1 X400 Y10 F200" },
          { case_id: "missing_feed", gcode_text: "G1 X10 Y0" }
        ]
      },
      expected_output: {
        cases_total: 5, cases_passed: 5, invariants_ok: true,
        corrupt_caught: 3, boundary_metric: 5.0
      },
      fault_summary: "3-4-5 distance invariant, comment-only guard, 3 corrupt lines"
    };
  }
  if (stepId === "w10_modules") {
    payload.modules = ["io_utils", "parser", "geometry", "plots", "main"];
    return {
      dataset_payload: payload,
      expected_output: {
        valid_count: segments.length, rejected_count: parseErr + unsupported, module_count: 5,
        loop_numpy_match: true, primary_metric: round4(cutDist)
      },
      fault_summary: `${passes}-pass scaled G-code with ${parseErr + unsupported} bad lines`
    };
  }
  return {
    dataset_payload: payload,
    expected_output: {
      segment_count: segments.length, rapid_distance_mm: round4(rapidDist),
      cut_distance_mm: round4(cutDist), total_time_s: round4(totalTime),
      envelope_violation_count: envViol, warning_count: warnings,
      z_pass_count: negZs.size, low_rapid_count: lowRapids
    },
    fault_summary: `${envViol} envelope violations + ${lowRapids} low-Z rapid flags`
  };
}

// --- CP2 #04 Line-Follower ---
function buildLineFollower(rng, stepId, variantIndex, isDataDrop) {
  const cfg = {
    sensor_weights: [-2.0, -1.0, 0.0, 1.0, 2.0],
    adc_max: 1023, pwm_limit: 255, min_line_sum: 200,
    wheel_radius_m: 0.032, ticks_per_rev: 360,
    sharp_pos_limit: isDataDrop ? 0.85 : 1.0
  };
  const nLaps = stepId === "w10_modules" ? 4 : (stepId === "w05_clean" ? 2 : 3);
  const rawLines = ["time_ms,lap,s0,s1,s2,s3,s4,left_pwm,right_pwm,enc_left,enc_right"];
  const clean = [];
  let t = 0, encL = 0, encR = 0;
  for (let lap = 1; lap <= nLaps; lap++) {
    const pts = lap === ((variantIndex % nLaps) + 1) ? 6 : randInt(rng, 8, 11);
    for (let k = 0; k < pts; k++) {
      const lost = k === 3 && lap === 1;
      const sharp = !lost && rng() < 0.25;
      const s = lost ? [18, 22, 25, 19, 20]
        : (sharp ? [680, 240, 80, 30, 25] : [35, randInt(rng, 90, 220), randInt(rng, 720, 860), randInt(rng, 90, 220), 35]);
      const lp = randInt(rng, 130, 195);
      const rp = randInt(rng, 130, 195);
      rawLines.push(`${t},${lap},${s.join(",")},${lp},${rp},${encL},${encR}`);
      clean.push({ time_ms: t, lap, s, left_pwm: lp, right_pwm: rp, enc_left: encL, enc_right: encR });
      t += 50;
      encL += randInt(rng, 16, 26);
      encR += randInt(rng, 16, 26);
    }
  }
  const faults = [
    `${t},1,ERR,100,800,100,30,160,160,${encL},${encR}`,
    `${t + 50},1,1250,100,800,100,30,160,160,${encL + 20},${encR + 20}`,
    `${t + 100},1,40,100,800,100,30,310,160,${encL + 40},${encR + 40}`,
    `${t - 100},1,40,100,800,100,30,160,160,${encL + 60},${encR + 60}`
  ];
  const parseErr = 1;
  const rangeErr = 3;
  for (const f of faults) rawLines.push(f);

  const positions = [];
  let lineLoss = 0, sharpTurns = 0;
  for (const r of clean) {
    const sum = r.s.reduce((a, b) => a + b, 0);
    if (sum < cfg.min_line_sum) lineLoss++;
    else {
      const pos = r.s.reduce((a, v, idx) => a + v * cfg.sensor_weights[idx], 0) / sum;
      positions.push(Math.abs(pos));
      if (Math.abs(pos) > cfg.sharp_pos_limit) sharpTurns++;
    }
  }
  const metersPerTick = (2 * Math.PI * cfg.wheel_radius_m) / cfg.ticks_per_rev;
  const speeds = [];
  for (let i = 1; i < clean.length; i++) {
    const dt = (clean[i].time_ms - clean[i - 1].time_ms) / 1000.0;
    const avgTicks = ((clean[i].enc_left - clean[i - 1].enc_left) + (clean[i].enc_right - clean[i - 1].enc_right)) / 2.0;
    if (dt > 0) speeds.push((avgTicks * metersPerTick) / dt);
  }
  const lapBounds = new Map();
  for (const r of clean) {
    const b = lapBounds.get(r.lap) || { min: r.time_ms, max: r.time_ms };
    b.min = Math.min(b.min, r.time_ms); b.max = Math.max(b.max, r.time_ms);
    lapBounds.set(r.lap, b);
  }
  let fastestLap = 1, bestDur = Infinity;
  for (const [lap, b] of [...lapBounds.entries()].sort((a, b) => a[0] - b[0])) {
    const dur = b.max - b.min;
    if (dur < bestDur) { bestDur = dur; fastestLap = lap; }
  }
  const payload = {
    format: "csv", filename: `line_follower_v${String(variantIndex).padStart(2, "0")}.csv`,
    step_id: stepId, config: cfg, csv_text: rawLines.join("\n")
  };
  if (stepId === "w05_clean") {
    return {
      dataset_payload: payload,
      expected_output: {
        total_rows: rawLines.length - 1, valid_count: clean.length, rejected_count: parseErr + rangeErr,
        parse_error_count: parseErr, range_error_count: rangeErr,
        mean_clean_center_adc: round4(mean(clean.map((r) => r.s[2])))
      },
      fault_summary: "ERR sensor, ADC>1023, PWM>255, backward timestamp"
    };
  }
  if (stepId === "w07_numpy_plot") {
    return {
      dataset_payload: payload,
      expected_output: {
        valid_count: clean.length, rejected_count: parseErr + rangeErr,
        line_loss_count: lineLoss, mean_abs_pos: round4(mean(positions)),
        lap_count: lapBounds.size, fastest_lap: fastestLap, mean_speed_mps: round4(mean(speeds))
      },
      fault_summary: `${parseErr + rangeErr} corrupt rows + ${lineLoss} line-loss events`
    };
  }
  if (stepId === "w09_tests") {
    return {
      dataset_payload: {
        format: "test_suite", step_id: stepId, config: cfg,
        cases: [
          { case_id: "centered", csv_text: `${rawLines[0]}\n0,1,0,0,900,0,0,150,150,0,0` },
          { case_id: "line_lost", csv_text: `${rawLines[0]}\n0,1,10,10,10,10,10,150,150,0,0` },
          { case_id: "right_edge", csv_text: `${rawLines[0]}\n0,1,0,0,0,0,800,150,150,0,0` },
          { case_id: "corrupt_batch", csv_text: `${rawLines[0]}\n${faults.join("\n")}` },
          { case_id: "single_row_speed", csv_text: `${rawLines[0]}\n0,1,50,100,800,100,50,150,150,0,0` }
        ]
      },
      expected_output: {
        cases_total: 5, cases_passed: 5, invariants_ok: true,
        corrupt_caught: faults.length, boundary_metric: 2.0
      },
      fault_summary: "Centered/edge position + line-loss + 4 corrupt row checks"
    };
  }
  if (stepId === "w10_modules") {
    payload.modules = ["io_utils", "clean", "kinematics", "plots", "main"];
    return {
      dataset_payload: payload,
      expected_output: {
        valid_count: clean.length, rejected_count: parseErr + rangeErr, module_count: 5,
        loop_numpy_match: true, primary_metric: round4(mean(speeds))
      },
      fault_summary: `${nLaps}-lap scaled run with ${parseErr + rangeErr} faults`
    };
  }
  return {
    dataset_payload: payload,
    expected_output: {
      valid_count: clean.length, rejected_count: parseErr + rangeErr,
      line_loss_count: lineLoss, mean_abs_pos: round4(mean(positions)),
      lap_count: lapBounds.size, fastest_lap: fastestLap, mean_speed_mps: round4(mean(speeds)),
      sharp_turn_count: sharpTurns
    },
    fault_summary: `${parseErr + rangeErr} faults + ${sharpTurns} sharp turns`
  };
}

// --- CP2 #05 Battery Discharge ---
function buildBatteryDischarge(rng, stepId, variantIndex, isDataDrop) {
  const cfg = {
    min_voltage_v: 0.0, max_voltage_v: 20.0,
    min_current_a: 0.0, max_current_a: 30.0,
    min_temp_c: 0.0, max_temp_c: 90.0,
    min_soh_pass_pct: 80.0,
    max_temp_warn_c: stepId === "w12_extend" && isDataDrop ? 50.0 : 55.0,
    max_rint_ohm: stepId === "w12_extend" && isDataDrop ? 0.18 : 0.25
  };
  const ratedAh = pick(rng, [2.0, 2.2, 2.5, 3.0]);
  const cutoffV = 9.0;
  const nPts = stepId === "w10_modules" ? 36 : (stepId === "w05_clean" ? 14 : 20);
  const vOc = randFloat(rng, 12.45, 12.60, 2);
  const rTrue = randFloat(rng, 0.10, 0.28, 3);
  const loadI = randFloat(rng, 1.8, 2.6, 2);
  const healthy = (variantIndex % 3) !== 2;
  const totalTimeS = Math.round((ratedAh * (healthy ? randFloat(rng, 0.86, 0.98, 2) : randFloat(rng, 0.62, 0.74, 2)) / loadI) * 3600);
  const dt = Math.max(30, Math.round(totalTimeS / (nPts - 1)));
  const clean = [];
  const rawSamples = [];
  const t0Temp = randFloat(rng, 22.0, 26.0, 1);

  const pushS = (t_s, voltage_v, current_a, temp_c) => {
    const obj = { t_s, voltage_v, current_a, temp_c };
    rawSamples.push(obj);
    clean.push(obj);
  };
  pushS(0, vOc, 0.0, t0Temp);
  const vFirstLoad = round2(vOc - rTrue * loadI);
  pushS(10, vFirstLoad, loadI, round2(t0Temp + 0.4));
  for (let i = 1; i < nPts; i++) {
    const ts = i * dt;
    const frac = i / (nPts - 1);
    const v = round2(Math.max(8.75, vFirstLoad - (vFirstLoad - 8.92) * (frac ** 1.15)));
    const cur = round2(loadI + randFloat(rng, -0.04, 0.04, 2));
    const tc = round2(t0Temp + frac * (healthy ? 19.0 : 32.0));
    pushS(ts, v, cur, tc);
  }
  // Inject faults
  rawSamples.splice(4, 0, { t_s: clean[3].t_s + 5, voltage_v: null, current_a: loadI, temp_c: 30.0 });
  rawSamples.splice(8, 0, { t_s: clean[6].t_s, voltage_v: 11.1, current_a: loadI, temp_c: 32.0 }); // dup ts
  rawSamples.push({ t_s: clean[clean.length - 1].t_s + 30, voltage_v: 25.4, current_a: -1.5, temp_c: 44.0 });
  rawSamples.push({ t_s: clean[clean.length - 1].t_s + 60, voltage_v: 9.2, current_a: 2.0, temp_c: 105.0 });
  const parseErr = 1, rangeErr = 3;

  // Integrate up to first voltage_v <= cutoffV (inclusive)
  let cutIdx = clean.findIndex((s) => s.voltage_v <= cutoffV);
  if (cutIdx < 0) cutIdx = clean.length - 1;
  const active = clean.slice(0, cutIdx + 1);
  let ah = 0, wh = 0;
  for (let i = 1; i < active.length; i++) {
    const dts = active[i].t_s - active[i - 1].t_s;
    ah += 0.5 * (active[i - 1].current_a + active[i].current_a) * dts / 3600.0;
    const p0 = active[i - 1].voltage_v * active[i - 1].current_a;
    const p1 = active[i].voltage_v * active[i].current_a;
    wh += 0.5 * (p0 + p1) * dts / 3600.0;
  }
  const soh = (100.0 * ah) / ratedAh;
  const rInt = (clean[0].voltage_v - clean[1].voltage_v) / clean[1].current_a;
  const peakTemp = Math.max(...active.map((s) => s.temp_c));
  const verdict = (soh >= cfg.min_soh_pass_pct && peakTemp <= cfg.max_temp_warn_c && rInt <= cfg.max_rint_ohm) ? "PASS" : "REPLACE";
  const durS = active[active.length - 1].t_s - active[0].t_s;
  const avgPower = durS > 0 ? wh / (durS / 3600.0) : 0;
  const tempRise = durS > 0 ? (peakTemp - active[0].temp_c) / (durS / 60.0) : 0;

  const payload = {
    format: "json", filename: `battery_v${String(variantIndex).padStart(2, "0")}.json`,
    step_id: stepId, config: cfg,
    data: { pack_id: `PACK-3S-${String(variantIndex + 100)}`, rated_ah: ratedAh, cutoff_v: cutoffV, samples: rawSamples }
  };
  if (stepId === "w05_clean") {
    return {
      dataset_payload: payload,
      expected_output: {
        total_rows: rawSamples.length, valid_count: clean.length, rejected_count: parseErr + rangeErr,
        parse_error_count: parseErr, range_error_count: rangeErr,
        mean_clean_voltage_v: round4(mean(clean.map((s) => s.voltage_v)))
      },
      fault_summary: "Null voltage, duplicate t_s, V>20/negative I, T>90C"
    };
  }
  if (stepId === "w07_numpy_plot") {
    return {
      dataset_payload: payload,
      expected_output: {
        valid_count: clean.length, rejected_count: parseErr + rangeErr,
        delivered_ah: round4(ah), delivered_wh: round4(wh),
        soh_pct: round4(soh), r_int_ohm: round4(rInt),
        peak_temp_c: round4(peakTemp), verdict
      },
      fault_summary: `${parseErr + rangeErr} faults, verdict=${verdict}`
    };
  }
  if (stepId === "w09_tests") {
    return {
      dataset_payload: {
        format: "test_suite", step_id: stepId, config: cfg,
        cases: [
          { case_id: "const_2A_1800s", data: { pack_id: "T1", rated_ah: 1.0, cutoff_v: 9.0, samples: [{ t_s: 0, voltage_v: 12.0, current_a: 2.0, temp_c: 25.0 }, { t_s: 1800, voltage_v: 10.0, current_a: 2.0, temp_c: 30.0 }] } },
          { case_id: "exact_rint", data: { pack_id: "T2", rated_ah: 2.0, cutoff_v: 9.0, samples: [{ t_s: 0, voltage_v: 12.4, current_a: 0.0, temp_c: 25.0 }, { t_s: 10, voltage_v: 12.0, current_a: 2.0, temp_c: 25.5 }] } },
          { case_id: "no_rest_sample", data: { pack_id: "T3", rated_ah: 2.0, cutoff_v: 9.0, samples: [{ t_s: 0, voltage_v: 12.0, current_a: 2.0, temp_c: 25.0 }] } },
          { case_id: "corrupt_batch", data: { pack_id: "T4", rated_ah: 2.0, cutoff_v: 9.0, samples: [{ t_s: 0, voltage_v: null, current_a: 2.0, temp_c: 25.0 }, { t_s: 10, voltage_v: 25.0, current_a: -1.0, temp_c: 25.0 }, { t_s: 20, voltage_v: 11.0, current_a: 2.0, temp_c: 99.0 }] } },
          { case_id: "zero_current", data: { pack_id: "T5", rated_ah: 2.0, cutoff_v: 9.0, samples: [{ t_s: 0, voltage_v: 12.0, current_a: 0.0, temp_c: 25.0 }, { t_s: 60, voltage_v: 12.0, current_a: 0.0, temp_c: 25.0 }] } }
        ]
      },
      expected_output: {
        cases_total: 5, cases_passed: 5, invariants_ok: true,
        corrupt_caught: 3, boundary_metric: 1.0
      },
      fault_summary: "Exact 1.0 Ah integration + exact 0.2 ohm R_int + 3 corrupt samples"
    };
  }
  if (stepId === "w10_modules") {
    payload.modules = ["io_utils", "clean", "integrate", "plots", "main"];
    return {
      dataset_payload: payload,
      expected_output: {
        valid_count: clean.length, rejected_count: parseErr + rangeErr, module_count: 5,
        loop_numpy_match: true, primary_metric: round4(ah)
      },
      fault_summary: `Scaled ${nPts}-sample pack capture with ${parseErr + rangeErr} faults`
    };
  }
  return {
    dataset_payload: payload,
    expected_output: {
      valid_count: clean.length, rejected_count: parseErr + rangeErr,
      delivered_ah: round4(ah), delivered_wh: round4(wh),
      soh_pct: round4(soh), r_int_ohm: round4(rInt),
      peak_temp_c: round4(peakTemp), verdict,
      avg_power_w: round4(avgPower), temp_rise_c_per_min: round4(tempRise)
    },
    fault_summary: `${parseErr + rangeErr} faults + avg_power=${round2(avgPower)}W`
  };
}

// --- CP2 #06 Conveyor Jam ---
function buildConveyorJam(rng, stepId, variantIndex, isDataDrop) {
  const cfg = {
    max_belt_mps: 5.0, max_load_pct: 150.0,
    jam_block_s: stepId === "w12_extend" && isDataDrop ? 3.0 : 4.0,
    stall_speed_mps: 0.10, stall_load_pct: 85.0, throughput_window_s: 60.0
  };
  const zones = stepId === "w10_modules" ? ["Z1", "Z2", "Z3"] : ["Z1", "Z2"];
  const rawLines = ["timestamp_s,zone,entry_beam,exit_beam,belt_mps,motor_load_pct"];
  const clean = [];
  const nPerZone = stepId === "w10_modules" ? 20 : (stepId === "w05_clean" ? 10 : 16);

  for (const z of zones) {
    const jamStart = randInt(rng, 5, Math.max(6, nPerZone - 7));
    const jamLen = randInt(rng, 4, 6);
    const eofJam = isDataDrop && z === zones[zones.length - 1];
    for (let t = 0; t < nPerZone; t++) {
      const inJam = (t >= jamStart && t <= jamStart + jamLen) || (eofJam && t >= nPerZone - 4);
      const eb = inJam ? 1 : ((t % 3 === 1) ? 1 : 0);
      const xb = inJam ? 0 : ((t % 3 === 2) ? 1 : 0);
      const spd = inJam ? (t === jamStart ? 0.05 : 0.0) : randFloat(rng, 1.12, 1.28, 2);
      const load = inJam ? randFloat(rng, 96.0, 118.0, 1) : randFloat(rng, 36.0, 46.0, 1);
      rawLines.push(`${t.toFixed(1)},${z},${eb},${xb},${spd},${load}`);
      clean.push({ timestamp_s: t, zone: z, entry_beam: eb, exit_beam: xb, belt_mps: spd, motor_load_pct: load });
    }
  }
  const faults = [
    `${nPerZone}.0,Z1,2,0,1.20,40.0`,
    `${nPerZone + 1}.0,Z1,0,0,-0.40,42.0`,
    `${nPerZone + 2}.0,Z9,0,0,1.20,40.0`,
    `${nPerZone + 3}.0,Z2,ERR,0,1.20,40.0`
  ];
  const parseErr = 1, rangeErr = 3;
  for (const f of faults) rawLines.push(f);

  let entryParcels = 0, exitParcels = 0, jamCount = 0, totalDowntime = 0, totalSpan = 0, longestJam = 0;
  for (const z of zones) {
    const zRows = clean.filter((r) => r.zone === z);
    for (let i = 0; i < zRows.length; i++) {
      const prevE = i === 0 ? 0 : zRows[i - 1].entry_beam;
      const prevX = i === 0 ? 0 : zRows[i - 1].exit_beam;
      if (prevE === 0 && zRows[i].entry_beam === 1) entryParcels++;
      if (prevX === 0 && zRows[i].exit_beam === 1) exitParcels++;
    }
    if (zRows.length >= 2) totalSpan += (zRows[zRows.length - 1].timestamp_s - zRows[0].timestamp_s);
    let inRun = false, runStart = 0;
    for (let i = 0; i < zRows.length; i++) {
      const r = zRows[i];
      const jammed = r.entry_beam === 1 || (r.belt_mps <= cfg.stall_speed_mps && r.motor_load_pct >= cfg.stall_load_pct);
      if (jammed && !inRun) { inRun = true; runStart = r.timestamp_s; }
      else if (!jammed && inRun) {
        const dur = zRows[i - 1].timestamp_s - runStart;
        if (dur >= cfg.jam_block_s) { jamCount++; totalDowntime += dur; longestJam = Math.max(longestJam, dur); }
        inRun = false;
      }
    }
    if (inRun && zRows.length) {
      const dur = zRows[zRows.length - 1].timestamp_s - runStart;
      if (dur >= cfg.jam_block_s) { jamCount++; totalDowntime += dur; longestJam = Math.max(longestJam, dur); }
    }
  }
  const avail = totalSpan > 0 ? Math.max(0, 100.0 * (1.0 - totalDowntime / totalSpan)) : 100.0;
  const payload = {
    format: "csv", filename: `conveyor_v${String(variantIndex).padStart(2, "0")}.csv`,
    step_id: stepId, config: cfg, csv_text: rawLines.join("\n")
  };
  if (stepId === "w05_clean") {
    return {
      dataset_payload: payload,
      expected_output: {
        total_rows: rawLines.length - 1, valid_count: clean.length, rejected_count: parseErr + rangeErr,
        parse_error_count: parseErr, range_error_count: rangeErr,
        mean_clean_belt_mps: round4(mean(clean.map((r) => r.belt_mps)))
      },
      fault_summary: "Non-binary beam, negative speed, invalid zone Z9, ERR cell"
    };
  }
  if (stepId === "w07_numpy_plot") {
    return {
      dataset_payload: payload,
      expected_output: {
        valid_count: clean.length, rejected_count: parseErr + rangeErr,
        entry_parcels: entryParcels, exit_parcels: exitParcels,
        jam_count: jamCount, total_downtime_s: round4(totalDowntime),
        availability_pct: round4(avail)
      },
      fault_summary: `${jamCount} jams (${round2(totalDowntime)}s downtime) + ${parseErr + rangeErr} corrupt rows`
    };
  }
  if (stepId === "w09_tests") {
    return {
      dataset_payload: {
        format: "test_suite", step_id: stepId, config: cfg,
        cases: [
          { case_id: "wide_parcel_3samples", csv_text: `${rawLines[0]}\n0.0,Z1,0,0,1.2,40\n1.0,Z1,1,0,1.2,40\n2.0,Z1,1,0,1.2,40\n3.0,Z1,1,0,1.2,40\n4.0,Z1,0,1,1.2,40` },
          { case_id: "eof_jam", csv_text: `${rawLines[0]}\n0.0,Z1,0,0,1.2,40\n1.0,Z1,1,0,0.0,105\n5.0,Z1,1,0,0.0,110` },
          { case_id: "zero_jam", csv_text: `${rawLines[0]}\n0.0,Z1,0,0,1.2,40\n1.0,Z1,0,0,1.2,40` },
          { case_id: "corrupt_batch", csv_text: `${rawLines[0]}\n${faults.join("\n")}` },
          { case_id: "single_row_zone", csv_text: `${rawLines[0]}\n0.0,Z1,0,0,1.2,40` }
        ]
      },
      expected_output: {
        cases_total: 5, cases_passed: 5, invariants_ok: true,
        corrupt_caught: faults.length, boundary_metric: 100.0
      },
      fault_summary: "Wide-parcel 1-edge check + EOF jam close + 100% zero-jam availability"
    };
  }
  if (stepId === "w10_modules") {
    payload.modules = ["io_utils", "clean", "jams", "plots", "main"];
    return {
      dataset_payload: payload,
      expected_output: {
        valid_count: clean.length, rejected_count: parseErr + rangeErr, module_count: 5,
        loop_numpy_match: true, primary_metric: round4(avail)
      },
      fault_summary: `3-zone scaled shift with ${jamCount} jams`
    };
  }
  return {
    dataset_payload: payload,
    expected_output: {
      valid_count: clean.length, rejected_count: parseErr + rangeErr,
      entry_parcels: entryParcels, exit_parcels: exitParcels,
      jam_count: jamCount, total_downtime_s: round4(totalDowntime),
      availability_pct: round4(avail), longest_jam_s: round4(longestJam),
      wip_discrepancy: entryParcels - exitParcels
    },
    fault_summary: `${jamCount} jams, longest=${longestJam}s, WIP=${entryParcels - exitParcels}`
  };
}

// --- CP2 #07 Greenhouse Log ---
function buildGreenhouseLog(rng, stepId, variantIndex, isDataDrop) {
  const cfg = {
    min_temp_c: -15.0, max_temp_c: 65.0, max_par: 2500.0,
    day_par_threshold: 20.0, vpd_warn_kpa: 1.6
  };
  const setpoints = {
    temp_min: stepId === "w12_extend" && isDataDrop ? 19.0 : 18.0,
    temp_max: stepId === "w12_extend" && isDataDrop ? 25.0 : 26.0,
    rh_min: 55.0, rh_max: 75.0
  };
  const nRec = stepId === "w10_modules" ? 42 : (stepId === "w05_clean" ? 16 : 24);
  const clean = [];
  const rawRecords = [];
  for (let i = 0; i < nRec; i++) {
    const hr = Math.floor((6 + Math.floor(i * 0.6)) % 24);
    const mn = (i * 10) % 60;
    const ts = `2026-04-12T${String(hr).padStart(2, "0")}:${String(mn).padStart(2, "0")}`;
    const daytime = hr >= 7 && hr <= 18;
    const temp = daytime ? randFloat(rng, 20.5, 29.5, 1) : randFloat(rng, 15.5, 21.0, 1);
    const rh = daytime ? randFloat(rng, 48.0, 74.0, 1) : randFloat(rng, 65.0, 82.0, 1);
    const soil = randFloat(rng, 38.0, 48.0, 1);
    const par = daytime ? randInt(rng, 120, 1150) : randInt(rng, 0, 15);
    const fan = temp > 25.0 ? 1 : 0;
    const mist = rh < 56.0 ? 1 : 0;
    const heater = (temp < 18.5 || (i % 9 === 4 && fan === 1)) ? 1 : 0; // intentional conflict
    const rec = { ts, temp_c: temp, rh_pct: rh, soil_pct: soil, par, fan, mist, heater };
    rawRecords.push(rec);
    clean.push(rec);
  }
  // Inject faults
  rawRecords.splice(3, 0, { ts: "2026-04-12T10:15", temp_c: 26.0, rh_pct: 118.0, soil_pct: 41.0, par: 800, fan: 1, mist: 0, heater: 0 });
  rawRecords.splice(7, 0, { ts: "2026-04-12T12:15", temp_c: null, rh_pct: 60.0, soil_pct: 41.0, par: 900, fan: 0, mist: 0, heater: 0 });
  rawRecords.push({ ts: "2026-04-12T22:10", temp_c: 20.0, rh_pct: 68.0, soil_pct: 42.0, par: 0, fan: 2, mist: 0, heater: 0 });
  rawRecords.push({ ts: "2026-04-12T22:20", temp_c: 20.0, rh_pct: 68.0, soil_pct: 42.0, par: -15, fan: 0, mist: 0, heater: 0 });
  const parseErr = 1, rangeErr = 3;

  const vpdOf = (r) => {
    const es = 0.6108 * Math.exp((17.27 * r.temp_c) / (r.temp_c + 237.3));
    return es * (1.0 - r.rh_pct / 100.0);
  };
  const vpds = clean.map(vpdOf);
  const tempComp = (100.0 * clean.filter((r) => r.temp_c >= setpoints.temp_min && r.temp_c <= setpoints.temp_max).length) / clean.length;
  const rhComp = (100.0 * clean.filter((r) => r.rh_pct >= setpoints.rh_min && r.rh_pct <= setpoints.rh_max).length) / clean.length;
  const conflicts = clean.filter((r) => r.heater === 1 && r.fan === 1).length;
  let toggles = 0;
  for (let i = 1; i < clean.length; i++) {
    if (clean[i].fan !== clean[i - 1].fan) toggles++;
    if (clean[i].mist !== clean[i - 1].mist) toggles++;
    if (clean[i].heater !== clean[i - 1].heater) toggles++;
  }
  const dayVpds = clean.filter((r) => r.par > cfg.day_par_threshold).map(vpdOf);
  const nightVpds = clean.filter((r) => r.par <= cfg.day_par_threshold).map(vpdOf);

  const payload = {
    format: "json", filename: `greenhouse_v${String(variantIndex).padStart(2, "0")}.json`,
    step_id: stepId, config: cfg,
    data: { bay: `BAY-${variantIndex % 4 + 1}`, setpoints, records: rawRecords }
  };
  if (stepId === "w05_clean") {
    return {
      dataset_payload: payload,
      expected_output: {
        total_rows: rawRecords.length, valid_count: clean.length, rejected_count: parseErr + rangeErr,
        parse_error_count: parseErr, range_error_count: rangeErr,
        mean_clean_temp_c: round4(mean(clean.map((r) => r.temp_c)))
      },
      fault_summary: "RH>100, null temp, fan=2, negative PAR"
    };
  }
  if (stepId === "w07_numpy_plot") {
    return {
      dataset_payload: payload,
      expected_output: {
        valid_count: clean.length, rejected_count: parseErr + rangeErr,
        mean_vpd_kpa: round4(mean(vpds)), temp_compliance_pct: round4(tempComp),
        rh_compliance_pct: round4(rhComp), conflict_count: conflicts, total_toggles: toggles
      },
      fault_summary: `${parseErr + rangeErr} faults + ${conflicts} heater/fan conflicts`
    };
  }
  if (stepId === "w09_tests") {
    return {
      dataset_payload: {
        format: "test_suite", step_id: stepId, config: cfg,
        cases: [
          { case_id: "vpd_100rh", data: { bay: "T", setpoints, records: [{ ts: "2026-04-12T08:00", temp_c: 25.0, rh_pct: 100.0, soil_pct: 40.0, par: 100, fan: 0, mist: 0, heater: 0 }] } },
          { case_id: "chatter_0101", data: { bay: "T", setpoints, records: [0, 1, 0, 1].map((f, i) => ({ ts: `2026-04-12T08:0${i}`, temp_c: 22.0, rh_pct: 60.0, soil_pct: 40.0, par: 100, fan: f, mist: 0, heater: 0 })) } },
          { case_id: "conflict", data: { bay: "T", setpoints, records: [{ ts: "2026-04-12T08:00", temp_c: 22.0, rh_pct: 60.0, soil_pct: 40.0, par: 100, fan: 1, mist: 0, heater: 1 }] } },
          { case_id: "corrupt_batch", data: { bay: "T", setpoints, records: [{ ts: "2026-04-12T08:00", temp_c: null, rh_pct: 60.0, soil_pct: 40.0, par: 100, fan: 0, mist: 0, heater: 0 }, { ts: "2026-04-12T08:10", temp_c: 22.0, rh_pct: 120.0, soil_pct: 40.0, par: 100, fan: 0, mist: 0, heater: 0 }, { ts: "2026-04-12T08:20", temp_c: 22.0, rh_pct: 60.0, soil_pct: 40.0, par: 100, fan: 2, mist: 0, heater: 0 }] } },
          { case_id: "vpd_25c_50rh", data: { bay: "T", setpoints, records: [{ ts: "2026-04-12T08:00", temp_c: 25.0, rh_pct: 50.0, soil_pct: 40.0, par: 100, fan: 0, mist: 0, heater: 0 }] } }
        ]
      },
      expected_output: {
        cases_total: 5, cases_passed: 5, invariants_ok: true,
        corrupt_caught: 3, boundary_metric: 0.0
      },
      fault_summary: "VPD(RH=100%)=0.0 invariant, chatter=3 toggles, 3 corrupt rows"
    };
  }
  if (stepId === "w10_modules") {
    payload.modules = ["io_utils", "clean", "climate", "plots", "main"];
    return {
      dataset_payload: payload,
      expected_output: {
        valid_count: clean.length, rejected_count: parseErr + rangeErr, module_count: 5,
        loop_numpy_match: true, primary_metric: round4(mean(vpds))
      },
      fault_summary: `Scaled ${nRec}-record climate log with ${parseErr + rangeErr} faults`
    };
  }
  return {
    dataset_payload: payload,
    expected_output: {
      valid_count: clean.length, rejected_count: parseErr + rangeErr,
      mean_vpd_kpa: round4(mean(vpds)), temp_compliance_pct: round4(tempComp),
      rh_compliance_pct: round4(rhComp), conflict_count: conflicts, total_toggles: toggles,
      day_mean_vpd_kpa: round4(mean(dayVpds)), night_mean_vpd_kpa: round4(mean(nightVpds))
    },
    fault_summary: `${parseErr + rangeErr} faults + day/night VPD split`
  };
}

// --- CP2 #08 IMU Vibration ---
function computeRealFftPeakHz(signal, fs) {
  const n = signal.length;
  if (n < 4) return 0;
  let bestK = 1, bestMag = -1;
  const maxK = Math.floor(n / 2);
  for (let k = 1; k <= maxK; k++) {
    let re = 0, im = 0;
    const angStep = (2 * Math.PI * k) / n;
    for (let j = 0; j < n; j++) {
      const ang = angStep * j;
      re += signal[j] * Math.cos(ang);
      im -= signal[j] * Math.sin(ang);
    }
    const mag = Math.hypot(re, im);
    if (mag > bestMag) { bestMag = mag; bestK = k; }
  }
  return (bestK * fs) / n;
}

function buildImuVibration(rng, stepId, variantIndex, isDataDrop) {
  const cfg = {
    accel_rail_mps2: 160.0, min_temp_c: -10.0, max_temp_c: 140.0,
    warning_rms_mps2: stepId === "w12_extend" && isDataDrop ? 4.0 : 4.5,
    alert_rms_mps2: stepId === "w12_extend" && isDataDrop ? 7.5 : 8.0,
    bearing_warn_c: 75.0, apply_hann_window: false
  };
  const fs = 200.0;
  const dt = 1.0 / fs;
  const nClean = stepId === "w10_modules" ? 64 : (stepId === "w05_clean" ? 24 : 32);
  const fTone = pick(rng, [25.0, 31.25, 37.5, 50.0]);
  const amp = pick(rng, [3.2, 5.5, 7.2, 12.2]);
  const rawLines = ["sample_idx,t_s,ax_mps2,ay_mps2,az_mps2,bearing_temp_c"];
  const clean = [];
  let idx = 0;
  const baseTemp = randFloat(rng, 44.0, 74.0, 1);
  for (let i = 0; i < nClean; i++) {
    if (i === 10) idx += 2; // intentional dropped sample gap!
    const t = round4(idx * dt);
    const ax = round4(0.15 + amp * Math.sin(2 * Math.PI * fTone * t));
    const ay = round4(-0.08 + 0.25 * amp * Math.cos(2 * Math.PI * fTone * t));
    const az = round4(9.81 + 0.15 * amp * Math.sin(2 * Math.PI * fTone * t));
    const bt = round2(baseTemp + i * 0.15);
    rawLines.push(`${idx},${t},${ax},${ay},${az},${bt}`);
    clean.push({ sample_idx: idx, t_s: t, ax_mps2: ax, ay_mps2: ay, az_mps2: az, bearing_temp_c: bt });
    idx++;
  }
  const faults = [
    `${idx + 1},${round4((idx + 1) * dt)},NaN,0.1,9.81,48.0`,
    `${idx + 2},${round4((idx + 2) * dt)},245.0,0.2,9.80,48.5`,
    `${idx + 3},${round4((idx + 3) * dt)},1.2,0.2,9.80,180.0`
  ];
  const parseErr = 1, rangeErr = 2;
  for (const f of faults) rawLines.push(f);

  let dropped = 0;
  for (let i = 1; i < clean.length; i++) dropped += Math.max(0, clean[i].sample_idx - clean[i - 1].sample_idx - 1);
  const axMean = mean(clean.map((r) => r.ax_mps2));
  const axAc = clean.map((r) => r.ax_mps2 - axMean);
  const rmsAx = Math.sqrt(mean(axAc.map((x) => x * x)));
  const dts = [];
  for (let i = 1; i < clean.length; i++) dts.push(clean[i].t_s - clean[i - 1].t_s);
  const fsEst = 1.0 / median(dts);
  const peakFreq = computeRealFftPeakHz(axAc, fsEst);
  const peakTemp = Math.max(...clean.map((r) => r.bearing_temp_c));
  const severity = rmsAx >= cfg.alert_rms_mps2 ? "ALERT" : (rmsAx >= cfg.warning_rms_mps2 ? "WARNING" : "OK");
  const bearingWarns = clean.filter((r) => r.bearing_temp_c >= cfg.bearing_warn_c).length;
  const crest = rmsAx > 0 ? Math.max(...axAc.map((x) => Math.abs(x))) / rmsAx : 0;

  const payload = {
    format: "csv", filename: `imu_vib_v${String(variantIndex).padStart(2, "0")}.csv`,
    step_id: stepId, config: cfg, csv_text: rawLines.join("\n")
  };
  if (stepId === "w05_clean") {
    return {
      dataset_payload: payload,
      expected_output: {
        total_rows: rawLines.length - 1, valid_count: clean.length, rejected_count: parseErr + rangeErr,
        parse_error_count: parseErr, range_error_count: rangeErr, dropped_samples: dropped
      },
      fault_summary: `NaN sample, rail clip 245 m/s², T=180C, ${dropped} dropped indices`
    };
  }
  if (stepId === "w07_numpy_plot") {
    return {
      dataset_payload: payload,
      expected_output: {
        valid_count: clean.length, rejected_count: parseErr + rangeErr,
        dropped_samples: dropped, rms_ax_mps2: round4(rmsAx),
        peak_freq_hz: round4(peakFreq), peak_temp_c: round4(peakTemp), severity
      },
      fault_summary: `${parseErr + rangeErr} faults, ${dropped} gaps, peak=${round2(peakFreq)}Hz (${severity})`
    };
  }
  if (stepId === "w09_tests") {
    return {
      dataset_payload: {
        format: "test_suite", step_id: stepId, config: cfg,
        cases: [
          { case_id: "dc_removal", csv_text: `${rawLines[0]}\n0,0.0,5.0,0.0,9.81,40.0\n1,0.005,5.0,0.0,9.81,40.0` },
          { case_id: "sine_rms", csv_text: rawLines.slice(0, 17).join("\n") },
          { case_id: "gap_detect", csv_text: `${rawLines[0]}\n0,0.0,0.0,0.0,9.81,40.0\n5,0.025,0.0,0.0,9.81,40.0` },
          { case_id: "corrupt_batch", csv_text: `${rawLines[0]}\n${faults.join("\n")}` },
          { case_id: "severity_boundary", csv_text: `${rawLines[0]}\n0,0.0,${cfg.warning_rms_mps2},0.0,9.81,40.0\n1,0.005,-${cfg.warning_rms_mps2},0.0,9.81,40.0` }
        ]
      },
      expected_output: {
        cases_total: 5, cases_passed: 5, invariants_ok: true,
        corrupt_caught: faults.length, boundary_metric: round4(cfg.warning_rms_mps2)
      },
      fault_summary: "DC removal=0 RMS + gap=4 + 3 corrupt samples"
    };
  }
  if (stepId === "w10_modules") {
    payload.modules = ["io_utils", "clean", "fft_metrics", "plots", "main"];
    return {
      dataset_payload: payload,
      expected_output: {
        valid_count: clean.length, rejected_count: parseErr + rangeErr, module_count: 5,
        loop_numpy_match: true, primary_metric: round4(rmsAx)
      },
      fault_summary: `64-sample IMU capture with ${parseErr + rangeErr} faults`
    };
  }
  return {
    dataset_payload: payload,
    expected_output: {
      valid_count: clean.length, rejected_count: parseErr + rangeErr,
      dropped_samples: dropped, rms_ax_mps2: round4(rmsAx),
      peak_freq_hz: round4(peakFreq), peak_temp_c: round4(peakTemp), severity,
      bearing_warn_count: bearingWarns, crest_factor: round4(crest)
    },
    fault_summary: `${parseErr + rangeErr} faults + crest=${round2(crest)} + ${bearingWarns} bearing warns`
  };
}

// --- CP2 #09 Energy Meter ---
function buildEnergyMeter(rng, stepId, variantIndex, isDataDrop) {
  const cfg = {
    min_voltage_v: 150.0, max_voltage_v: 270.0, max_current_a: 200.0,
    pf_penalty_limit: stepId === "w12_extend" && isDataDrop ? 0.88 : 0.85,
    min_pf_load_a: 2.0,
    tariff_rates_per_kwh: { OFF_PEAK: 0.10, STANDARD: 0.18, PEAK: stepId === "w12_extend" && isDataDrop ? 0.35 : 0.30 }
  };
  const machines = ["COMP-1", "CNC-1", "OVEN-1"];
  const nSlots = stepId === "w10_modules" ? 16 : (stepId === "w05_clean" ? 6 : 9);
  const rawLines = ["timestamp,machine_id,voltage_v,current_a,power_factor,interval_min,tariff"];
  const clean = [];
  const biasMachine = machines[variantIndex % machines.length];
  for (let s = 0; s < nSlots; s++) {
    const hr = 6 + s;
    const ts = `2026-04-15T${String(hr).padStart(2, "0")}:00`;
    const tariff = hr < 8 ? "OFF_PEAK" : (hr >= 17 ? "PEAK" : "STANDARD");
    for (const m of machines) {
      const v = randFloat(rng, 226.0, 233.0, 1);
      const baseI = m === biasMachine ? randFloat(rng, 24.0, 32.0, 1) : (m === "COMP-1" ? randFloat(rng, 10.0, 16.0, 1) : randFloat(rng, 12.0, 21.0, 1));
      const pf = m === "COMP-1" ? randFloat(rng, 0.76, 0.86, 2) : (m === "OVEN-1" ? randFloat(rng, 0.96, 0.99, 2) : randFloat(rng, 0.88, 0.94, 2));
      rawLines.push(`${ts},${m},${v},${baseI},${pf},15,${tariff}`);
      clean.push({ timestamp: ts, machine_id: m, voltage_v: v, current_a: baseI, power_factor: pf, interval_min: 15, tariff });
    }
  }
  const dupRow = rawLines[2];
  const faults = [
    dupRow,
    "2026-04-15T22:00,CNC-1,229.0,ERR,0.92,15,PEAK",
    "2026-04-15T22:15,CNC-1,229.0,18.0,1.18,15,PEAK",
    "2026-04-15T22:30,OVEN-1,229.0,22.0,0.98,15,SUPER_PEAK"
  ];
  const parseErr = 1, rangeErr = 3;
  for (const f of faults) rawLines.push(f);

  let totalKwh = 0, totalCost = 0, peakKwh = 0, peakCost = 0, maxKw = 0;
  const byMachine = new Map();
  let pfPen = 0;
  for (const r of clean) {
    const kw = (r.voltage_v * r.current_a * r.power_factor) / 1000.0;
    const kwh = kw * (r.interval_min / 60.0);
    const cost = kwh * cfg.tariff_rates_per_kwh[r.tariff];
    totalKwh += kwh; totalCost += cost;
    maxKw = Math.max(maxKw, kw);
    if (r.tariff === "PEAK") { peakKwh += kwh; peakCost += cost; }
    byMachine.set(r.machine_id, (byMachine.get(r.machine_id) || 0) + kwh);
    if (r.current_a >= cfg.min_pf_load_a && r.power_factor < cfg.pf_penalty_limit) pfPen++;
  }
  const topMachine = [...byMachine.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0][0];
  const peakCostShare = totalCost > 0 ? (100.0 * peakCost) / totalCost : 0;

  const payload = {
    format: "csv", filename: `energy_meter_v${String(variantIndex).padStart(2, "0")}.csv`,
    step_id: stepId, config: cfg, csv_text: rawLines.join("\n")
  };
  if (stepId === "w05_clean") {
    return {
      dataset_payload: payload,
      expected_output: {
        total_rows: rawLines.length - 1, valid_count: clean.length, rejected_count: parseErr + rangeErr,
        parse_error_count: parseErr, range_error_count: rangeErr,
        mean_clean_pf: round4(mean(clean.map((r) => r.power_factor)))
      },
      fault_summary: "Duplicate (ts,machine), ERR current, PF>1.0, SUPER_PEAK tariff"
    };
  }
  if (stepId === "w07_numpy_plot") {
    return {
      dataset_payload: payload,
      expected_output: {
        valid_count: clean.length, rejected_count: parseErr + rangeErr,
        total_kwh: round4(totalKwh), total_cost: round4(totalCost),
        peak_tariff_kwh: round4(peakKwh), pf_penalty_count: pfPen, top_machine: topMachine
      },
      fault_summary: `${parseErr + rangeErr} faults, top=${topMachine}, ${pfPen} PF penalties`
    };
  }
  if (stepId === "w09_tests") {
    return {
      dataset_payload: {
        format: "test_suite", step_id: stepId, config: cfg,
        cases: [
          { case_id: "exact_1kwh", csv_text: `${rawLines[0]}\n2026-04-15T08:00,M1,200.0,5.0,1.0,60,STANDARD` },
          { case_id: "low_load_no_pf_pen", csv_text: `${rawLines[0]}\n2026-04-15T08:00,M1,230.0,0.5,0.50,15,OFF_PEAK` },
          { case_id: "duplicate_key", csv_text: `${rawLines[0]}\n2026-04-15T08:00,M1,230.0,10.0,0.9,15,STANDARD\n2026-04-15T08:00,M1,230.0,10.0,0.9,15,STANDARD` },
          { case_id: "corrupt_batch", csv_text: `${rawLines[0]}\n2026-04-15T09:00,M1,230.0,ERR,0.9,15,PEAK\n2026-04-15T09:15,M1,230.0,10.0,1.2,15,PEAK\n2026-04-15T09:30,M1,230.0,10.0,0.9,15,BAD` },
          { case_id: "boundary_pf", csv_text: `${rawLines[0]}\n2026-04-15T08:00,M1,230.0,10.0,${cfg.pf_penalty_limit},15,STANDARD` }
        ]
      },
      expected_output: {
        cases_total: 5, cases_passed: 5, invariants_ok: true,
        corrupt_caught: 4, boundary_metric: 1.0
      },
      fault_summary: "Exact 1.0 kWh check + low-load PF exempt + 4 corrupt/dup rows"
    };
  }
  if (stepId === "w10_modules") {
    payload.modules = ["io_utils", "clean", "billing", "plots", "main"];
    return {
      dataset_payload: payload,
      expected_output: {
        valid_count: clean.length, rejected_count: parseErr + rangeErr, module_count: 5,
        loop_numpy_match: true, primary_metric: round4(totalKwh)
      },
      fault_summary: `Scaled ${nSlots * 3}-interval meter log`
    };
  }
  return {
    dataset_payload: payload,
    expected_output: {
      valid_count: clean.length, rejected_count: parseErr + rangeErr,
      total_kwh: round4(totalKwh), total_cost: round4(totalCost),
      peak_tariff_kwh: round4(peakKwh), pf_penalty_count: pfPen, top_machine: topMachine,
      peak_cost_share_pct: round4(peakCostShare), max_demand_kw: round4(maxKw)
    },
    fault_summary: `${parseErr + rangeErr} faults + peak_share=${round2(peakCostShare)}%`
  };
}

// --- CP2 #10 Drone Flight ---
function buildDroneFlight(rng, stepId, variantIndex, isDataDrop) {
  const cfg = {
    min_alt_m: -2.0, max_alt_m: 500.0, min_batt_v: 8.0, max_batt_v: 26.0,
    max_glitch_speed_mps: 35.0,
    low_batt_warn_v: stepId === "w12_extend" && isDataDrop ? 14.8 : 14.4,
    max_safe_tilt_deg: 35.0, min_gps_sats: 6,
    geofence_radius_m: stepId === "w12_extend" && isDataDrop ? 55.0 : 80.0
  };
  const nPts = stepId === "w10_modules" ? 36 : (stepId === "w05_clean" ? 14 : 20);
  const rawLines = ["t_s,x_m,y_m,alt_m,batt_v,tilt_deg,gps_sats,mode"];
  const clean = [];
  let x = 0, y = 0, alt = 0, batt = 16.6;
  const glitchAt = Math.floor(nPts / 2);
  let t = 0;
  for (let i = 0; i < nPts; i++) {
    const mode = i === 0 ? "ARM" : (i <= 2 ? "TAKEOFF" : (i >= nPts - 2 ? "LAND" : (i >= nPts - 5 ? "RTL" : "AUTO")));
    if (i > 0) {
      if (mode === "TAKEOFF") { x += 0.5; y += 0.4; alt += 6.0; }
      else if (mode === "AUTO") { x += randFloat(rng, 6.0, 13.0, 1); y += randFloat(rng, 2.0, 8.0, 1); alt = randFloat(rng, 11.5, 16.5, 1); }
      else if (mode === "RTL") { x = round2(x * 0.45); y = round2(y * 0.45); alt = Math.max(4.0, round2(alt - 2.0)); }
      else { x = 0.0; y = 0.0; alt = Math.max(0.0, round2(alt - 3.5)); }
      batt = round2(Math.max(13.6, batt - randFloat(rng, 0.12, 0.24, 2)));
    }
    const tilt = i === glitchAt + 1 ? 39.5 : randFloat(rng, 2.0, 22.0, 1);
    const sats = i === glitchAt + 1 ? 5 : randInt(rng, 9, 12);
    const row = { t_s: t, x_m: round2(x), y_m: round2(y), alt_m: round2(alt), batt_v: batt, tilt_deg: tilt, gps_sats: sats, mode };
    rawLines.push(`${row.t_s},${row.x_m},${row.y_m},${row.alt_m},${row.batt_v},${row.tilt_deg},${row.gps_sats},${row.mode}`);
    clean.push(row);
    if (i === glitchAt) {
      // Inject GPS teleport glitch between clean points!
      t += 2.0;
      rawLines.push(`${t},520.0,410.0,12.0,15.2,14.0,10,AUTO`);
    }
    t += 2.0;
  }
  const faults = [
    `${t},0.0,0.0,0.0,ERR,1.0,11,LAND`,
    `${t + 2},0.0,0.0,-9.5,14.2,1.0,11,LAND`,
    `${t + 4},0.0,0.0,0.0,14.2,1.0,11,FLYING_BAD`
  ];
  for (const f of faults) rawLines.push(f);
  const parseErr = 1, gpsGlitch = 1, otherRangeErr = 2;
  const rejected = parseErr + gpsGlitch + otherRangeErr;

  let d2 = 0, d3 = 0;
  for (let i = 1; i < clean.length; i++) {
    const dx = clean[i].x_m - clean[i - 1].x_m;
    const dy = clean[i].y_m - clean[i - 1].y_m;
    const dz = clean[i].alt_m - clean[i - 1].alt_m;
    d2 += Math.hypot(dx, dy);
    d3 += Math.hypot(dx, dy, dz);
  }
  const maxAlt = Math.max(...clean.map((r) => r.alt_m));
  const maxHome = Math.max(...clean.map((r) => Math.hypot(r.x_m, r.y_m)));
  let safetyAlerts = 0;
  for (const r of clean) {
    if (r.batt_v < cfg.low_batt_warn_v) safetyAlerts++;
    if (r.tilt_deg > cfg.max_safe_tilt_deg) safetyAlerts++;
    if (r.gps_sats < cfg.min_gps_sats) safetyAlerts++;
  }
  const geoViol = clean.filter((r) => Math.hypot(r.x_m, r.y_m) > cfg.geofence_radius_m).length;
  const battSag = clean[0].batt_v - Math.min(...clean.map((r) => r.batt_v));

  const payload = {
    format: "csv", filename: `drone_flight_v${String(variantIndex).padStart(2, "0")}.csv`,
    step_id: stepId, config: cfg, csv_text: rawLines.join("\n")
  };
  if (stepId === "w05_clean") {
    return {
      dataset_payload: payload,
      expected_output: {
        total_rows: rawLines.length - 1, valid_count: clean.length, rejected_count: rejected,
        parse_error_count: parseErr, gps_glitch_count: gpsGlitch,
        mean_clean_alt_m: round4(mean(clean.map((r) => r.alt_m)))
      },
      fault_summary: "GPS teleport spike, ERR batt, alt=-9.5m, invalid mode"
    };
  }
  if (stepId === "w07_numpy_plot") {
    return {
      dataset_payload: payload,
      expected_output: {
        valid_count: clean.length, rejected_count: rejected,
        distance_2d_m: round4(d2), distance_3d_m: round4(d3),
        max_alt_m: round4(maxAlt), max_home_range_m: round4(maxHome),
        safety_alert_count: safetyAlerts
      },
      fault_summary: `${rejected} faults (incl GPS glitch) + ${safetyAlerts} safety alerts`
    };
  }
  if (stepId === "w09_tests") {
    return {
      dataset_payload: {
        format: "test_suite", step_id: stepId, config: cfg,
        cases: [
          { case_id: "square_10x10", csv_text: `${rawLines[0]}\n0,0,0,10,16,5,10,AUTO\n2,10,0,10,15.9,5,10,AUTO\n4,10,10,10,15.8,5,10,AUTO\n6,0,10,10,15.7,5,10,AUTO\n8,0,0,10,15.6,5,10,AUTO` },
          { case_id: "gps_500m_spike", csv_text: `${rawLines[0]}\n0,0,0,10,16,5,10,AUTO\n1,500,0,10,15.9,5,10,AUTO\n2,5,0,10,15.8,5,10,AUTO` },
          { case_id: "single_row", csv_text: `${rawLines[0]}\n0,0,0,0,16,1,10,ARM` },
          { case_id: "corrupt_batch", csv_text: `${rawLines[0]}\n${faults.join("\n")}` },
          { case_id: "low_gps_valid_alert", csv_text: `${rawLines[0]}\n0,0,0,5,16,10,4,AUTO` }
        ]
      },
      expected_output: {
        cases_total: 5, cases_passed: 5, invariants_ok: true,
        corrupt_caught: 4, boundary_metric: 40.0
      },
      fault_summary: "40.0m square path + 500m GPS spike + low-GPS valid alert"
    };
  }
  if (stepId === "w10_modules") {
    payload.modules = ["io_utils", "clean", "kinematics", "plots", "main"];
    return {
      dataset_payload: payload,
      expected_output: {
        valid_count: clean.length, rejected_count: rejected, module_count: 5,
        loop_numpy_match: true, primary_metric: round4(d3)
      },
      fault_summary: `Scaled ${nPts}-sample drone mission with GPS glitch`
    };
  }
  return {
    dataset_payload: payload,
    expected_output: {
      valid_count: clean.length, rejected_count: rejected,
      distance_2d_m: round4(d2), distance_3d_m: round4(d3),
      max_alt_m: round4(maxAlt), max_home_range_m: round4(maxHome),
      safety_alert_count: safetyAlerts, geofence_violations: geoViol,
      battery_sag_v: round4(battSag)
    },
    fault_summary: `${rejected} faults + ${geoViol} geofence violations`
  };
}

// --- CP2 #11 PID Tuning ---
function evalPidRun(run, sp, cfg) {
  const t = run.t_s, y = run.y, u = run.u_pct;
  const maxY = Math.max(...y);
  const overshoot = Math.max(0, ((maxY - sp) / sp) * 100.0);
  const band = cfg.settle_band_frac * sp;
  let settling = t[t.length - 1];
  for (let i = 0; i < y.length; i++) {
    let ok = true;
    for (let j = i; j < y.length; j++) {
      if (Math.abs(y[j] - sp) > band) { ok = false; break; }
    }
    if (ok) { settling = t[i]; break; }
  }
  let iae = 0;
  for (let i = 1; i < t.length; i++) {
    iae += 0.5 * (Math.abs(sp - y[i - 1]) + Math.abs(sp - y[i])) * (t[i] - t[i - 1]);
  }
  const tailN = Math.max(1, Math.ceil(y.length * cfg.steady_tail_frac));
  const steadyErr = Math.abs(mean(y.slice(y.length - tailN)) - sp);
  const w = cfg.score_weights;
  const score = w.settling_time_s * settling + w.overshoot_pct * overshoot + w.iae * iae + w.steady_error * steadyErr;
  const satPct = (100.0 * u.filter((v) => Math.abs(v) >= cfg.saturation_pct).length) / u.length;
  return { run_id: run.run_id, overshoot, settling, iae, steadyErr, score, satPct };
}

function buildPidTuning(rng, stepId, variantIndex, isDataDrop) {
  const cfg = {
    settle_band_frac: 0.02, steady_tail_frac: 0.10, saturation_pct: 100.0,
    max_allowed_overshoot_pct: stepId === "w12_extend" && isDataDrop ? 8.0 : 15.0,
    score_weights: { settling_time_s: 1.0, overshoot_pct: 0.08, iae: 0.05, steady_error: 0.5 }
  };
  const sp = 100.0;
  const nPts = stepId === "w10_modules" ? 20 : 10;
  const tArr = Array.from({ length: nPts }, (_, i) => round2(i * 0.2));
  const makeRun = (id, kp, ki, kd, osFactor, settleIdx, ssBias, satCount) => {
    const y = tArr.map((tv, i) => {
      if (i === 0) return 0.0;
      if (i < settleIdx) {
        const frac = i / settleIdx;
        const peak = i === Math.max(2, settleIdx - 2) ? sp * (1 + osFactor) : sp * (1 - Math.exp(-2.8 * frac));
        return round2(peak);
      }
      return round2(sp + ssBias * Math.exp(-0.4 * (i - settleIdx)));
    });
    const u = tArr.map((_, i) => i < satCount ? 100.0 : round2(Math.max(-50, 85 - i * 12)));
    return { run_id: id, kp, ki, kd, t_s: tArr.slice(), y, u_pct: u };
  };
  const validRuns = [
    makeRun("P_SLOW", 0.6, 0.0, 0.0, 0.0, nPts - 1, -randFloat(rng, 10.0, 16.0, 1), 0),
    makeRun("PI_RING", 1.8, 1.2, 0.0, randFloat(rng, 0.16, 0.24, 2), Math.min(nPts - 2, 7), 0.4, 2),
    makeRun("PID_BAL", 1.4, 0.8, 0.25, randFloat(rng, 0.02, 0.06, 2), Math.min(nPts - 3, 4), 0.0, 1),
    makeRun("PID_FAST", 1.7, 0.9, 0.35, randFloat(rng, 0.06, 0.12, 2), Math.min(nPts - 3, 5), 0.2, 2)
  ];
  const badRuns = [
    { run_id: "BAD_LEN", kp: 1.0, ki: 0.2, kd: 0.1, t_s: [0.0, 0.2, 0.4], y: [0.0, 40.0], u_pct: [80, 40, 20] },
    { run_id: "BAD_GAIN", kp: -0.5, ki: 0.2, kd: 0.1, t_s: [0.0, 0.2, 0.4], y: [0.0, 40.0, 80.0], u_pct: [80, 40, 20] }
  ];
  const allRuns = [...validRuns, ...badRuns];
  const evals = validRuns.map((r) => evalPidRun(r, sp, cfg)).sort((a, b) => a.score - b.score || a.run_id.localeCompare(b.run_id));
  const best = evals[0];
  const compliant = evals.filter((e) => e.overshoot <= cfg.max_allowed_overshoot_pct).length;

  const payload = {
    format: "json", filename: `pid_tuning_v${String(variantIndex).padStart(2, "0")}.json`,
    step_id: stepId, config: cfg,
    data: { plant: "DC_SERVO_SPEED_RPM", setpoint: sp, runs: allRuns }
  };
  if (stepId === "w05_clean") {
    return {
      dataset_payload: payload,
      expected_output: {
        total_runs: allRuns.length, valid_runs: validRuns.length, rejected_runs: badRuns.length,
        length_mismatch_count: 1, other_invalid_count: 1,
        total_valid_samples: validRuns.reduce((a, r) => a + r.t_s.length, 0)
      },
      fault_summary: "1 array-length mismatch + 1 negative kp gain"
    };
  }
  if (stepId === "w07_numpy_plot") {
    return {
      dataset_payload: payload,
      expected_output: {
        valid_runs: validRuns.length, rejected_runs: badRuns.length,
        best_run_id: best.run_id, best_overshoot_pct: round4(best.overshoot),
        best_settling_time_s: round4(best.settling), best_iae: round4(best.iae),
        best_score: round4(best.score)
      },
      fault_summary: `${badRuns.length} invalid runs, winner=${best.run_id}`
    };
  }
  if (stepId === "w09_tests") {
    return {
      dataset_payload: {
        format: "test_suite", step_id: stepId, config: cfg,
        cases: [
          { case_id: "ideal_step", data: { plant: "T", setpoint: 100.0, runs: [{ run_id: "IDEAL", kp: 1.0, ki: 0.0, kd: 0.0, t_s: [0.0, 1.0], y: [100.0, 100.0], u_pct: [0, 0] }] } },
          { case_id: "exact_10pct_os", data: { plant: "T", setpoint: 100.0, runs: [{ run_id: "OS10", kp: 1.0, ki: 0.5, kd: 0.0, t_s: [0.0, 0.5, 1.0], y: [0.0, 110.0, 100.0], u_pct: [100, 10, 0] }] } },
          { case_id: "corrupt_runs", data: { plant: "T", setpoint: 100.0, runs: badRuns } },
          { case_id: "non_monotonic_t", data: { plant: "T", setpoint: 100.0, runs: [{ run_id: "BAD_T", kp: 1.0, ki: 0.0, kd: 0.0, t_s: [0.0, 0.4, 0.2], y: [0, 50, 90], u_pct: [50, 20, 10] }] } },
          { case_id: "underdamped_vs_overdamped", data: { plant: "T", setpoint: 100.0, runs: validRuns.slice(0, 2) } }
        ]
      },
      expected_output: {
        cases_total: 5, cases_passed: 5, invariants_ok: true,
        corrupt_caught: 3, boundary_metric: 10.0
      },
      fault_summary: "Exact 0 IAE ideal step + exact 10% overshoot + 3 invalid runs"
    };
  }
  if (stepId === "w10_modules") {
    payload.modules = ["io_utils", "clean", "step_metrics", "plots", "main"];
    return {
      dataset_payload: payload,
      expected_output: {
        valid_count: validRuns.length, rejected_count: badRuns.length, module_count: 5,
        loop_numpy_match: true, primary_metric: round4(best.iae)
      },
      fault_summary: `Scaled ${nPts}-pt PID runs, winner=${best.run_id}`
    };
  }
  return {
    dataset_payload: payload,
    expected_output: {
      valid_runs: validRuns.length, rejected_runs: badRuns.length,
      best_run_id: best.run_id, best_overshoot_pct: round4(best.overshoot),
      best_settling_time_s: round4(best.settling), best_iae: round4(best.iae),
      best_score: round4(best.score), compliant_run_count: compliant,
      saturation_rate_pct: round4(best.satPct)
    },
    fault_summary: `${badRuns.length} invalid runs, ${compliant} overshoot-compliant runs`
  };
}

// --- CP2 #12 Elevator Log ---
function buildElevatorLog(rng, stepId, variantIndex, isDataDrop) {
  const cfg = {
    min_floor: 0, max_floor: 10, max_sensor_load_kg: 2000.0,
    rated_load_kg: stepId === "w12_extend" && isDataDrop ? 750.0 : 800.0,
    long_wait_s: stepId === "w12_extend" && isDataDrop ? 30.0 : 45.0
  };
  const nTrips = stepId === "w10_modules" ? 14 : (stepId === "w05_clean" ? 5 : 8);
  const rawLines = ["timestamp_s,event_id,car_id,event_type,floor,load_kg,fault_code"];
  const clean = [];
  let t = 10.0, ev = 1;
  const hotFloor = (variantIndex % 7) + 1;
  const pushEv = (car, type, fl, load, fault) => {
    const id = `EV${String(ev++).padStart(3, "0")}`;
    rawLines.push(`${t.toFixed(1)},${id},${car},${type},${fl},${load.toFixed(1)},${fault}`);
    clean.push({ timestamp_s: t, event_id: id, car_id: car, event_type: type, floor: fl, load_kg: load, fault_code: fault });
  };
  for (let i = 0; i < nTrips; i++) {
    const fl = i % 2 === 0 ? hotFloor : randInt(rng, 0, 9);
    const car = i % 2 === 0 ? "C1" : "C2";
    pushEv("HALL", "CALL", fl, 0.0, "NONE");
    t += randInt(rng, 12, 52);
    const overload = i % 4 === 2;
    const load = overload ? randFloat(rng, cfg.rated_load_kg + 40, cfg.rated_load_kg + 180, 1) : randFloat(rng, 120.0, 580.0, 1);
    pushEv(car, "ARRIVE", fl, load, "NONE");
    t += 2.0;
    pushEv(car, "DOOR_OPEN", fl, load, "NONE");
    t += 6.0;
    if (overload) {
      pushEv(car, "FAULT", fl, load, "E_OVERLOAD");
      t += 4.0;
    }
    pushEv(car, "DOOR_CLOSE", fl, Math.min(load, 650.0), "NONE");
    t += 3.0;
  }
  // Unmatched call at EOF
  pushEv("HALL", "CALL", 9, 0.0, "NONE");
  const faults = [
    `${(t + 5).toFixed(1)},EV901,C1,ARRIVE,15,120.0,NONE`,
    `${(t + 10).toFixed(1)},EV902,C2,ARRIVE,3,-45.0,NONE`,
    `${(t + 15).toFixed(1)},EV903,C1,BAD_EVENT,4,200.0,NONE`,
    `${(t + 20).toFixed(1)},EV904,C1,ARRIVE,4,ERR,NONE`
  ];
  const parseErr = 1, rangeErr = 3;
  for (const f of faults) rawLines.push(f);

  const pending = new Map();
  const waits = [];
  const arriveByFloor = new Map();
  const lastFloorByCar = new Map();
  let floorsTraveled = 0, overloads = 0;
  for (const r of clean) {
    if (r.load_kg > cfg.rated_load_kg) overloads++;
    if (r.event_type === "CALL") {
      if (!pending.has(r.floor)) pending.set(r.floor, []);
      pending.get(r.floor).push(r.timestamp_s);
    } else if (r.event_type === "ARRIVE") {
      arriveByFloor.set(r.floor, (arriveByFloor.get(r.floor) || 0) + 1);
      if (lastFloorByCar.has(r.car_id)) floorsTraveled += Math.abs(r.floor - lastFloorByCar.get(r.car_id));
      lastFloorByCar.set(r.car_id, r.floor);
      const q = pending.get(r.floor);
      if (q && q.length) waits.push(r.timestamp_s - q.shift());
    }
  }
  let unmatched = 0;
  for (const q of pending.values()) unmatched += q.length;
  const busiestFloor = [...arriveByFloor.entries()].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0][0];
  const longWaitPct = waits.length ? (100.0 * waits.filter((w) => w > cfg.long_wait_s).length) / waits.length : 0;

  const payload = {
    format: "csv", filename: `elevator_v${String(variantIndex).padStart(2, "0")}.csv`,
    step_id: stepId, config: cfg, csv_text: rawLines.join("\n")
  };
  if (stepId === "w05_clean") {
    return {
      dataset_payload: payload,
      expected_output: {
        total_rows: rawLines.length - 1, valid_count: clean.length, rejected_count: parseErr + rangeErr,
        parse_error_count: parseErr, range_error_count: rangeErr,
        mean_clean_load_kg: round4(mean(clean.map((r) => r.load_kg)))
      },
      fault_summary: "Floor=15, negative load=-45, BAD_EVENT, ERR load"
    };
  }
  if (stepId === "w07_numpy_plot") {
    return {
      dataset_payload: payload,
      expected_output: {
        valid_count: clean.length, rejected_count: parseErr + rangeErr,
        paired_calls: waits.length, unmatched_calls: unmatched,
        mean_wait_s: round4(mean(waits)), p95_wait_s: round4(percentile(waits, 95)),
        busiest_floor: busiestFloor, overload_count: overloads
      },
      fault_summary: `${parseErr + rangeErr} corrupt rows + ${overloads} overload events + ${unmatched} unmatched call`
    };
  }
  if (stepId === "w09_tests") {
    return {
      dataset_payload: {
        format: "test_suite", step_id: stepId, config: cfg,
        cases: [
          { case_id: "exact_wait_15s", csv_text: `${rawLines[0]}\n10.0,E1,HALL,CALL,4,0.0,NONE\n25.0,E2,C1,ARRIVE,4,200.0,NONE` },
          { case_id: "zero_pairs", csv_text: `${rawLines[0]}\n10.0,E1,C1,ARRIVE,0,0.0,NONE` },
          { case_id: "overload_vs_corrupt", csv_text: `${rawLines[0]}\n10.0,E1,C1,FAULT,4,920.0,E_OVERLOAD\n20.0,E2,C1,ARRIVE,4,-10.0,NONE` },
          { case_id: "corrupt_batch", csv_text: `${rawLines[0]}\n${faults.join("\n")}` },
          { case_id: "two_calls_same_floor", csv_text: `${rawLines[0]}\n10.0,E1,HALL,CALL,2,0.0,NONE\n15.0,E2,HALL,CALL,2,0.0,NONE\n20.0,E3,C1,ARRIVE,2,100.0,NONE` }
        ]
      },
      expected_output: {
        cases_total: 5, cases_passed: 5, invariants_ok: true,
        corrupt_caught: 5, boundary_metric: 15.0
      },
      fault_summary: "Exact 15s pairing + 0-pair guard + overload vs corrupt distinction"
    };
  }
  if (stepId === "w10_modules") {
    payload.modules = ["io_utils", "clean", "pairing", "plots", "main"];
    return {
      dataset_payload: payload,
      expected_output: {
        valid_count: clean.length, rejected_count: parseErr + rangeErr, module_count: 5,
        loop_numpy_match: true, primary_metric: round4(mean(waits))
      },
      fault_summary: `Scaled ${nTrips}-trip elevator log`
    };
  }
  return {
    dataset_payload: payload,
    expected_output: {
      valid_count: clean.length, rejected_count: parseErr + rangeErr,
      paired_calls: waits.length, unmatched_calls: unmatched,
      mean_wait_s: round4(mean(waits)), p95_wait_s: round4(percentile(waits, 95)),
      busiest_floor: busiestFloor, overload_count: overloads,
      floors_traveled_total: floorsTraveled, long_wait_pct: round4(longWaitPct)
    },
    fault_summary: `${parseErr + rangeErr} faults + ${floorsTraveled} floors traveled`
  };
}

const CP2_BUILDERS = {
  "motor-current": buildMotorCurrent,
  "printer-3d": buildPrinter3d,
  "cnc-gcode": buildCncGcode,
  "line-follower": buildLineFollower,
  "battery-discharge": buildBatteryDischarge,
  "conveyor-jam": buildConveyorJam,
  "greenhouse-log": buildGreenhouseLog,
  "imu-vibration": buildImuVibration,
  "energy-meter": buildEnergyMeter,
  "drone-flight": buildDroneFlight,
  "pid-tuning": buildPidTuning,
  "elevator-log": buildElevatorLog
};

// ---------------------------------------------------------------------------
// DSA Domain Dataset Generators & Exact Offline Solvers (All 12 Projects)
// ---------------------------------------------------------------------------

// --- DSA #01 Robot Task Scheduler ---
function buildDsaRobotScheduler(rng, stepId, variantIndex, isDataDrop) {
  const zoneLinks = [
    ["DOCK", "STAGING"], ["STAGING", "CNC_A"], ["STAGING", "INSPECT"],
    ["CNC_A", "WELD_B"], ["INSPECT", "PACK_C"], ["WELD_B", "PACK_C"],
    ["PACK_C", "SHIP_D"]
  ];
  const zones = ["STAGING", "CNC_A", "INSPECT", "WELD_B", "PACK_C", "SHIP_D"];
  const nTasks = stepId === "w14_bench" ? 14 : 10;
  const events = [];
  let tick = 0;
  const createdIds = [];
  for (let i = 0; i < nTasks; i++) {
    const id = `T-${101 + i}`;
    createdIds.push(id);
    const pr = randInt(rng, 1, 4);
    const z = zones[(i + variantIndex) % zones.length];
    const dur = randInt(rng, 15, 50);
    events.push({ tick: tick++, action: "ADD", task_id: id, priority: pr, zone: z, duration_s: dur });
    if (i === 2) {
      // duplicate task_id fault!
      events.push({ tick: tick++, action: "ADD", task_id: id, priority: pr, zone: z, duration_s: dur });
    }
    if (i === 4) {
      events.push({ tick: tick++, action: "CANCEL", task_id: createdIds[1] });
    }
    if (i === 6 && (stepId === "w12_graph" || stepId === "w14_bench")) {
      events.push({ tick: tick++, action: "CLOSE_ZONE", zone: "WELD_B" });
      if (isDataDrop) events.push({ tick: tick++, action: "CLOSE_ZONE", zone: "INSPECT" });
    }
    if (i >= 3 && i % 2 === 1) {
      events.push({ tick: tick++, action: "DISPATCH" });
    }
  }
  events.push({ tick: tick++, action: "CANCEL", task_id: "T-999" }); // missing cancel
  for (let k = 0; k < 4; k++) events.push({ tick: tick++, action: "DISPATCH" });

  const lookupIds = [createdIds[0], createdIds[3], "T-888", "T-999", createdIds[createdIds.length - 1]];
  const rangeQuery = [3, tick - 2];
  const routeQuery = ["DOCK", "SHIP_D"];

  // Exact simulation
  const adj = buildAdj(zoneLinks, false);
  const byId = new Map();
  const active = new Map();
  const closed = new Set();
  const dispatched = [];
  const deferred = [];
  const completed = [];
  let dupCount = 0, cancelCount = 0;
  let curZone = "DOCK";
  const useGraph = stepId === "w12_graph" || stepId === "w14_bench";

  for (const ev of events) {
    if (ev.action === "ADD") {
      if (byId.has(ev.task_id)) { dupCount++; continue; }
      const task = { task_id: ev.task_id, priority: ev.priority, arrival_tick: ev.tick, zone: ev.zone, duration_s: ev.duration_s };
      byId.set(ev.task_id, task);
      active.set(ev.task_id, task);
    } else if (ev.action === "CANCEL") {
      if (active.has(ev.task_id)) { active.delete(ev.task_id); cancelCount++; }
    } else if (ev.action === "CLOSE_ZONE") {
      closed.add(ev.zone);
    } else if (ev.action === "OPEN_ZONE") {
      closed.delete(ev.zone);
    } else if (ev.action === "DISPATCH") {
      const candidates = [...active.values()].sort((a, b) => a.priority - b.priority || a.arrival_tick - b.arrival_tick || a.task_id.localeCompare(b.task_id));
      let chosen = null;
      for (const cand of candidates) {
        if (useGraph) {
          const pathHops = bfsShortestPath(adj, curZone, cand.zone, closed);
          if (!pathHops) {
            if (!deferred.includes(cand.task_id)) deferred.push(cand.task_id);
            continue;
          }
        }
        chosen = cand;
        break;
      }
      if (chosen) {
        active.delete(chosen.task_id);
        dispatched.push(chosen.task_id);
        completed.push({ task_id: chosen.task_id, tick: ev.tick });
        if (useGraph) curZone = chosen.zone;
      }
    }
  }
  const hits = lookupIds.filter((id) => byId.has(id)).length;
  const misses = lookupIds.length - hits;
  const compInRange = completed.filter((c) => c.tick >= rangeQuery[0] && c.tick <= rangeQuery[1]).map((c) => c.task_id);
  const bstH = computeBstHeight(completed.map((c) => c.tick));
  const routePath = bfsShortestPath(adj, routeQuery[0], routeQuery[1], closed);
  const reachCount = bfsDistances(adj, "DOCK", closed).size;

  const payload = {
    format: "dsa_stream", project_slug: "robot-scheduler", step_id: stepId,
    start_zone: "DOCK", zone_links: zoneLinks, events,
    lookup_ids: lookupIds, range_query: rangeQuery, route_query: routeQuery
  };
  if (stepId === "w04_naive") {
    return { dataset_payload: payload, expected_output: { dispatched_ids: dispatched, duplicate_count: dupCount, cancelled_count: cancelCount, remaining_count: active.size }, fault_summary: "Duplicate task_id + missing cancel T-999" };
  }
  if (stepId === "w07_improve1") {
    return { dataset_payload: payload, expected_output: { dispatched_ids: dispatched, duplicate_count: dupCount, cancelled_count: cancelCount, lookup_hits: hits, lookup_misses: misses }, fault_summary: "Hash dedup + missing lookups" };
  }
  if (stepId === "w09_improve2") {
    return { dataset_payload: payload, expected_output: { dispatched_ids: dispatched, completed_in_range: compInRange, bst_height: bstH, remaining_count: active.size }, fault_summary: `Min-heap lazy cancel + BST height=${bstH}` };
  }
  if (stepId === "w12_graph") {
    return { dataset_payload: payload, expected_output: { dispatched_ids: dispatched, deferred_ids: deferred, min_hops_sample: routePath ? routePath.length - 1 : -1, reachable_zones_count: reachCount }, fault_summary: `Closed zones=${[...closed].join(",")}, deferred=${deferred.length}` };
  }
  return { dataset_payload: payload, expected_output: { dispatched_ids: dispatched, deferred_ids: deferred, completed_in_range: compInRange, duplicate_count: dupCount, parity_ok: true }, fault_summary: `End-to-end parity check + ${deferred.length} deferred` };
}

// --- DSA #02 G-Code Editor ---
function isBalancedGcode(text) {
  const stack = [];
  const pairs = { ")": "(", "]": "[", "}": "{" };
  for (const ch of text) {
    if ("([{".includes(ch)) stack.push(ch);
    else if (")]}".includes(ch)) {
      if (!stack.length || stack.pop() !== pairs[ch]) return false;
    }
  }
  return stack.length === 0;
}

function buildDsaGcodeEditor(rng, stepId, variantIndex, isDataDrop) {
  const hasCycle = isDataDrop ? (variantIndex % 2 === 0) : (variantIndex % 3 === 1);
  const commands = [
    { cmd: "SET", line_num: 10, text: "O100 (MAIN MILL)" },
    { cmd: "SET", line_num: 20, text: "G90 G21 G17" },
    { cmd: "SET", line_num: 30, text: `G01 X[${randInt(rng, 5, 25)} + (2 * 5)] Y20.0 F300` },
    { cmd: "SET", line_num: 40, text: "M98 P200 (CALL ROUGH)" },
    { cmd: "SET", line_num: 50, text: "G01 X[15 + (3 * 2] Y25.0 (BAD)" },
    { cmd: "VALIDATE", line_num: 30 },
    { cmd: "VALIDATE", line_num: 50 },
    { cmd: "SET", line_num: 50, text: "G01 X[15 + (3 * 2)] Y25.0 (FIXED)" },
    { cmd: "UNDO" },
    { cmd: "REDO" },
    { cmd: "SET", line_num: 60, text: `G01 Z-${randInt(rng, 2, 8)}.0 F150` },
    { cmd: "DELETE", line_num: 60 },
    { cmd: "UNDO" },
    { cmd: "SET", line_num: 200, text: "O200 (ROUGH SUB)" },
    { cmd: "SET", line_num: 210, text: "M98 P250 (DRILL)" },
    { cmd: "SET", line_num: 250, text: "O250 (DRILL SUB)" },
    { cmd: "SET", line_num: 260, text: hasCycle ? "M98 P200 (CYCLE)" : "G01 Z-4.0 F120" },
    { cmd: "SET", line_num: 300, text: "O300 (DEAD SUB)" },
    { cmd: "SET", line_num: 310, text: "M99" },
    { cmd: "VALIDATE", line_num: 50 }
  ];
  if (variantIndex % 2 === 1) {
    commands.push({ cmd: "SET", line_num: 35, text: "G01 X((10 + 2) Y15.0" });
    commands.push({ cmd: "VALIDATE", line_num: 35 });
  }
  const rangeQuery = [10, 60];

  const lines = new Map();
  const insertSeq = [];
  const undoStack = [];
  const redoStack = [];
  let validChecks = 0, invalidChecks = 0, undoApplied = 0, redoApplied = 0;

  for (const c of commands) {
    if (c.cmd === "SET") {
      const old = lines.has(c.line_num) ? lines.get(c.line_num) : null;
      undoStack.push({ line_num: c.line_num, old, next: c.text });
      redoStack.length = 0;
      if (!lines.has(c.line_num)) insertSeq.push(c.line_num);
      lines.set(c.line_num, c.text);
    } else if (c.cmd === "DELETE") {
      if (lines.has(c.line_num)) {
        const old = lines.get(c.line_num);
        undoStack.push({ line_num: c.line_num, old, next: null });
        redoStack.length = 0;
        lines.delete(c.line_num);
      }
    } else if (c.cmd === "UNDO") {
      if (undoStack.length) {
        const d = undoStack.pop();
        if (d.old === null) lines.delete(d.line_num);
        else lines.set(d.line_num, d.old);
        redoStack.push(d);
        undoApplied++;
      }
    } else if (c.cmd === "REDO") {
      if (redoStack.length) {
        const d = redoStack.pop();
        if (d.next === null) lines.delete(d.line_num);
        else lines.set(d.line_num, d.next);
        undoStack.push(d);
        redoApplied++;
      }
    } else if (c.cmd === "VALIDATE") {
      const txt = lines.get(c.line_num) || "";
      if (isBalancedGcode(txt)) validChecks++;
      else invalidChecks++;
    }
  }
  const finalNums = [...lines.keys()].sort((a, b) => a - b);
  const rangeFound = finalNums.filter((n) => n >= rangeQuery[0] && n <= rangeQuery[1]);
  const bstH = computeBstHeight(insertSeq);

  // Subroutine call graph
  const subEdges = [];
  const definedSubs = new Set();
  let curSub = null;
  for (const num of finalNums) {
    const txt = lines.get(num);
    const defM = txt.match(/\bO(\d+)\b/);
    if (defM) { curSub = `O${defM[1]}`; definedSubs.add(curSub); }
    const callM = txt.match(/\bM98\s+P(\d+)\b/);
    if (callM && curSub) subEdges.push([curSub, `O${callM[1]}`]);
  }
  const adj = buildAdj(subEdges, true);
  const dists = bfsDistances(adj, "O100");
  const reachableSubs = [...dists.keys()].filter((s) => definedSubs.has(s)).sort();
  const deadSubs = [...definedSubs].filter((s) => !dists.has(s)).sort();
  const callDepth = dists.size ? Math.max(...dists.values()) : 0;
  // Cycle detection via DFS 3-color
  const color = new Map();
  let cycleFound = false;
  const dfs = (u) => {
    color.set(u, 1);
    for (const v of (adj.get(u) || [])) {
      if (color.get(v) === 1) cycleFound = true;
      else if (!color.has(v)) dfs(v);
    }
    color.set(u, 2);
  };
  for (const s of definedSubs) if (!color.has(s)) dfs(s);

  const payload = { format: "dsa_stream", project_slug: "gcode-editor", step_id: stepId, commands, range_query: rangeQuery };
  if (stepId === "w04_naive") {
    return { dataset_payload: payload, expected_output: { final_line_nums: finalNums, valid_checks: validChecks, invalid_checks: invalidChecks, undo_applied: undoApplied, redo_applied: redoApplied }, fault_summary: `${invalidChecks} unbalanced lines + undo/redo trail` };
  }
  if (stepId === "w07_improve1") {
    return { dataset_payload: payload, expected_output: { final_line_nums: finalNums, valid_checks: validChecks, invalid_checks: invalidChecks, undo_applied: undoApplied, redo_applied: redoApplied, line_count: finalNums.length }, fault_summary: "Two-stack undo/redo + hash line table" };
  }
  if (stepId === "w09_improve2") {
    return { dataset_payload: payload, expected_output: { final_line_nums: finalNums, range_lines_found: rangeFound, bst_height: bstH, invalid_checks: invalidChecks }, fault_summary: `Line BST height=${bstH}, range=[10,60]` };
  }
  if (stepId === "w12_graph") {
    return { dataset_payload: payload, expected_output: { reachable_subs: reachableSubs, dead_subs: deadSubs, has_cycle: cycleFound, call_depth: callDepth }, fault_summary: `dead=${deadSubs.join(",")}, cycle=${cycleFound}` };
  }
  return { dataset_payload: payload, expected_output: { final_line_nums: finalNums, range_lines_found: rangeFound, reachable_subs: reachableSubs, dead_subs: deadSubs, parity_ok: true }, fault_summary: `Full editor parity + cycle=${cycleFound}` };
}

// --- DSA #03 Sensor Event Indexer ---
function buildDsaSensorIndexer(rng, stepId, variantIndex, isDataDrop) {
  const links = [["PUMP_P1", "PRES_P1"], ["PRES_P1", "FLOW_F1"], ["FLOW_F1", "TEMP_T1"], ["TEMP_T1", "MOTOR_M1"], ["ENC_E1", "MOTOR_M1"]];
  const sensors = ["PUMP_P1", "PRES_P1", "FLOW_F1", "TEMP_T1", "MOTOR_M1", "ENC_E1"];
  const nEv = stepId === "w14_bench" ? 18 : 14;
  const events = [];
  const baseT = 1000 + (variantIndex % 5) * 100;
  for (let i = 0; i < nEv; i++) {
    const id = `E-${String(i + 1).padStart(3, "0")}`;
    const s = sensors[(i + variantIndex) % sensors.length];
    const ts = baseT + randInt(rng, 1, 25) * 10;
    const status = i >= nEv - 5 ? pick(rng, ["WARN", "ALARM"]) : pick(rng, ["OK", "OK", "WARN", "ALARM"]);
    const reading = randFloat(rng, 5.0, 95.0, 2);
    events.push({ event_id: id, timestamp_ms: ts, sensor_id: s, reading, unit: "val", status });
  }
  // Guarantee downstream alarm chain for BFS step
  events.push({ event_id: "E-901", timestamp_ms: baseT + 120, sensor_id: "PRES_P1", reading: 2.1, unit: "bar", status: "ALARM" });
  events.push({ event_id: "E-902", timestamp_ms: baseT + 150, sensor_id: "FLOW_F1", reading: 4.5, unit: "L/m", status: "WARN" });
  events.push({ event_id: "E-903", timestamp_ms: baseT + 180, sensor_id: "TEMP_T1", reading: 82.4, unit: "C", status: "ALARM" });
  // Duplicate event_id fault
  events.push({ ...events[2] });
  if (isDataDrop) events.push({ ...events[5] });

  const querySensor = sensors[variantIndex % sensors.length];
  const lookupIds = ["E-001", "E-005", "E-999", "E-901", "E-888"];
  const timeWindow = [baseT + 60, baseT + 190];
  const faultTrace = { start_sensor: "PUMP_P1", t_start: baseT + 100, window_ms: 100, max_hops: isDataDrop ? 3 : 2 };

  const seen = new Map();
  let dupCount = 0;
  const unique = [];
  for (const e of events) {
    if (seen.has(e.event_id)) { dupCount++; continue; }
    seen.set(e.event_id, e);
    unique.push(e);
  }
  const sensorMatch = unique.filter((e) => e.sensor_id === querySensor).length;
  const rangeIds = unique.filter((e) => e.timestamp_ms >= timeWindow[0] && e.timestamp_ms <= timeWindow[1])
    .sort((a, b) => a.timestamp_ms - b.timestamp_ms || a.event_id.localeCompare(b.event_id))
    .map((e) => e.event_id);
  const idHits = lookupIds.filter((id) => seen.has(id)).length;
  const idMisses = lookupIds.length - idHits;
  const uniqueTsOrder = [];
  const tsSeen = new Set();
  for (const e of unique) if (!tsSeen.has(e.timestamp_ms)) { tsSeen.add(e.timestamp_ms); uniqueTsOrder.push(e.timestamp_ms); }
  const bstH = computeBstHeight(uniqueTsOrder);
  const alarmCount = unique.filter((e) => e.status === "ALARM").length;

  const adj = buildAdj(links, true);
  const dists = bfsDistances(adj, faultTrace.start_sensor);
  const corrSensorsSet = new Set();
  let alarmChain = 0, maxHop = 0;
  for (const e of unique) {
    const hop = dists.get(e.sensor_id);
    if (hop !== undefined && hop >= 1 && hop <= faultTrace.max_hops &&
        (e.status === "WARN" || e.status === "ALARM") &&
        e.timestamp_ms >= faultTrace.t_start && e.timestamp_ms <= faultTrace.t_start + faultTrace.window_ms) {
      corrSensorsSet.add(e.sensor_id);
      alarmChain++;
      maxHop = Math.max(maxHop, hop);
    }
  }
  const corrSensors = [...corrSensorsSet].sort();

  const payload = {
    format: "dsa_stream", project_slug: "sensor-indexer", step_id: stepId,
    sensor_links: links, events, query_sensor: querySensor, lookup_ids: lookupIds,
    time_window: timeWindow, fault_trace: faultTrace
  };
  if (stepId === "w04_naive") {
    return { dataset_payload: payload, expected_output: { unique_events: unique.length, duplicate_count: dupCount, sensor_match_count: sensorMatch, range_ids: rangeIds }, fault_summary: `${dupCount} duplicate event_id(s), out-of-order timestamps` };
  }
  if (stepId === "w07_improve1") {
    return { dataset_payload: payload, expected_output: { unique_events: unique.length, duplicate_count: dupCount, id_hits: idHits, id_misses: idMisses, sensor_match_count: sensorMatch }, fault_summary: "Hash ID & sensor index + missing lookups" };
  }
  if (stepId === "w09_improve2") {
    return { dataset_payload: payload, expected_output: { unique_events: unique.length, range_ids: rangeIds, bst_height: bstH, alarm_count: alarmCount }, fault_summary: `Timestamp BST height=${bstH}` };
  }
  if (stepId === "w12_graph") {
    return { dataset_payload: payload, expected_output: { correlated_sensors: corrSensors, alarm_chain_count: alarmChain, max_hop_reached: maxHop }, fault_summary: `Downstream BFS from ${faultTrace.start_sensor} <= ${faultTrace.max_hops} hops` };
  }
  return { dataset_payload: payload, expected_output: { unique_events: unique.length, range_ids: rangeIds, correlated_sensors: corrSensors, alarm_chain_count: alarmChain, parity_ok: true }, fault_summary: "End-to-end sensor indexer parity" };
}

// --- DSA #04 Warehouse Robot ---
function gridBfsSteps(grid, start, goal) {
  const R = grid.length, C = grid[0].length;
  const free = (r, c) => r >= 0 && r < R && c >= 0 && c < C && grid[r][c] !== "#";
  if (!free(start[0], start[1]) || !free(goal[0], goal[1])) return -1;
  if (start[0] === goal[0] && start[1] === goal[1]) return 0;
  const vis = new Set([`${start[0]},${start[1]}`]);
  const q = [[start[0], start[1], 0]];
  let head = 0;
  const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  while (head < q.length) {
    const [r, c, d] = q[head++];
    for (const [dr, dc] of dirs) {
      const nr = r + dr, nc = c + dc;
      const k = `${nr},${nc}`;
      if (!free(nr, nc) || vis.has(k)) continue;
      if (nr === goal[0] && nc === goal[1]) return d + 1;
      vis.add(k);
      q.push([nr, nc, d + 1]);
    }
  }
  return -1;
}

function buildDsaWarehouseRobot(rng, stepId, variantIndex, isDataDrop) {
  const grid = isDataDrop ? [
    "S...#....P",
    ".##.#.##..",
    "....#.....",
    ".###.###.#",
    "....#....#",
    "..#.#.#..#"
  ] : [
    "S...#....P",
    ".##.#.##..",
    "....#.....",
    ".###.###.#",
    "..........",
    "..#...#..."
  ];
  const inventory = [
    { sku: "SKU-BRG-608", name: "Ball Bearing", row: 0, col: 2, qty: randInt(rng, 10, 30) },
    { sku: "SKU-BLT-GT2", name: "Timing Belt", row: 2, col: 3, qty: randInt(rng, 5, 15) },
    { sku: "SKU-MTR-N17", name: "NEMA17 Stepper", row: 2, col: 8, qty: randInt(rng, 4, 10) },
    { sku: "SKU-SNS-IND", name: "Inductive Sensor", row: 4, col: 5, qty: randInt(rng, 3, 8) },
    { sku: "SKU-DRV-A49", name: "Stepper Driver", row: 4, col: 9, qty: randInt(rng, 6, 14) },
    { sku: "SKU-CPL-5X8", name: "Shaft Coupler", row: 5, col: 1, qty: 0 }, // out of stock!
    { sku: "SKU-PSW-24V", name: "24V Power", row: 0, col: 7, qty: randInt(rng, 5, 12) },
    { sku: "SKU-ISO-999", name: "Blocked Bin", row: 5, col: 9, qty: 5 } // walled off on data drop!
  ];
  const orders = [
    { order_id: "ORD-01", priority: 3, sku: "SKU-BLT-GT2", req_qty: 2 },
    { order_id: "ORD-02", priority: 1, sku: "SKU-SNS-IND", req_qty: 2 },
    { order_id: "ORD-03", priority: 2, sku: "SKU-MTR-N17", req_qty: 1 },
    { order_id: "ORD-04", priority: 1, sku: "SKU-CPL-5X8", req_qty: 1 }, // out of stock
    { order_id: "ORD-05", priority: 2, sku: "SKU-999-BAD", req_qty: 1 }, // unknown sku
    { order_id: "ORD-06", priority: 3, sku: "SKU-BRG-608", req_qty: randInt(rng, 2, 5) },
    { order_id: "ORD-07", priority: 1, sku: "SKU-PSW-24V", req_qty: 2 }
  ];
  if (isDataDrop) orders.push({ order_id: "ORD-08", priority: 2, sku: "SKU-ISO-999", req_qty: 1 });
  const lookupSkus = ["SKU-BRG-608", "SKU-SNS-IND", "SKU-999-BAD", "SKU-MISSING", "SKU-PSW-24V"];
  const startPos = [0, 0], packPos = [0, 9];
  const targetBin = inventory[variantIndex % 5];

  const invMap = new Map(inventory.map((it) => [it.sku, { ...it }]));
  const usePriority = stepId === "w09_improve2" || stepId === "w14_bench";
  const checkGrid = stepId === "w14_bench";
  const ordered = usePriority
    ? orders.map((o, idx) => ({ ...o, seq: idx })).sort((a, b) => a.priority - b.priority || a.seq - b.seq || a.order_id.localeCompare(b.order_id))
    : orders.slice();

  const served = [];
  let missingSku = 0, outOfStock = 0, unreachableOrders = 0, totalTripSteps = 0;
  for (const o of ordered) {
    const item = invMap.get(o.sku);
    if (!item) { missingSku++; continue; }
    if (item.qty < o.req_qty) { outOfStock++; continue; }
    const l1 = gridBfsSteps(grid, startPos, [item.row, item.col]);
    const l2 = gridBfsSteps(grid, [item.row, item.col], packPos);
    if (checkGrid && (l1 < 0 || l2 < 0)) { unreachableOrders++; continue; }
    item.qty -= o.req_qty;
    served.push(o.order_id);
    if (l1 >= 0 && l2 >= 0) totalTripSteps += (l1 + l2);
  }
  const remQty = [...invMap.values()].reduce((a, it) => a + it.qty, 0);
  const skuHits = lookupSkus.filter((s) => invMap.has(s)).length;
  const leg1 = gridBfsSteps(grid, startPos, [targetBin.row, targetBin.col]);
  const leg2 = gridBfsSteps(grid, [targetBin.row, targetBin.col], packPos);
  const reachable = leg1 >= 0 && leg2 >= 0;
  let allUnreach = 0;
  for (const o of orders) {
    const it = inventory.find((x) => x.sku === o.sku);
    if (it && it.qty >= o.req_qty) {
      if (gridBfsSteps(grid, startPos, [it.row, it.col]) < 0 || gridBfsSteps(grid, [it.row, it.col], packPos) < 0) allUnreach++;
    }
  }

  const payload = {
    format: "dsa_stream", project_slug: "warehouse-robot", step_id: stepId,
    grid, start_pos: startPos, pack_pos: packPos,
    inventory, orders, lookup_skus: lookupSkus, target_sku: targetBin.sku
  };
  if (stepId === "w04_naive") {
    return { dataset_payload: payload, expected_output: { served_orders: served, missing_sku_count: missingSku, out_of_stock_count: outOfStock, remaining_qty_total: remQty }, fault_summary: "Unknown SKU + zero-stock bin" };
  }
  if (stepId === "w07_improve1") {
    return { dataset_payload: payload, expected_output: { served_orders: served, sku_hits: skuHits, sku_misses: lookupSkus.length - skuHits, out_of_stock_count: outOfStock, remaining_qty_total: remQty }, fault_summary: "Hash SKU lookup + out-of-stock guard" };
  }
  if (stepId === "w09_improve2") {
    return { dataset_payload: payload, expected_output: { served_orders: served, out_of_stock_count: outOfStock, missing_sku_count: missingSku, remaining_qty_total: remQty }, fault_summary: "Min-Heap priority pick order" };
  }
  if (stepId === "w12_graph") {
    return { dataset_payload: payload, expected_output: { leg1_steps: leg1, leg2_steps: leg2, total_steps: reachable ? leg1 + leg2 : -1, reachable, unreachable_orders: allUnreach }, fault_summary: `2D Grid BFS target=${targetBin.sku}, unreachable=${allUnreach}` };
  }
  return { dataset_payload: payload, expected_output: { served_orders: served, total_steps: totalTripSteps, unreachable_orders: unreachableOrders, remaining_qty_total: remQty, parity_ok: true }, fault_summary: `End-to-end pick trips (${totalTripSteps} steps)` };
}

// --- DSA #05 Vibration Spike ---
function buildDsaVibrationSpike(rng, stepId, variantIndex, isDataDrop) {
  const mountLinks = [["SPINDLE", "BRG_FRONT"], ["BRG_FRONT", "BRG_REAR"], ["BRG_REAR", "GEARBOX"], ["GEARBOX", "COLUMN"], ["COLUMN", "BASEPLATE"]];
  const mounts = ["SPINDLE", "BRG_FRONT", "BRG_REAR", "GEARBOX", "COLUMN", "BASEPLATE"];
  const W = 4, thresh = isDataDrop ? 3.2 : 3.5, topK = 3;
  const nSamples = stepId === "w14_bench" ? 22 : 16;
  const samples = [];
  for (let i = 0; i < nSamples; i++) {
    const m = mounts[(i + variantIndex) % mounts.length];
    const isSpike = i % 3 === 2 || i === 5 || i === 10;
    const g = isSpike ? randFloat(rng, thresh + 0.3, 7.2, 2) : randFloat(rng, 0.9, thresh - 0.3, 2);
    samples.push({ sample_idx: i, time_ms: 100 + i * 5, mount_id: m, accel_g: g });
  }
  // Ensure SPINDLE and neighbor BRG_FRONT spike near t=150 for BFS check
  samples[8] = { sample_idx: 8, time_ms: 140, mount_id: "SPINDLE", accel_g: round2(5.4 + (variantIndex % 5) * 0.2) };
  samples[9] = { sample_idx: 9, time_ms: 145, mount_id: "BRG_FRONT", accel_g: round2(4.6 + (variantIndex % 4) * 0.2) };
  samples[10] = { sample_idx: 10, time_ms: 150, mount_id: "BRG_REAR", accel_g: round2(4.2 + (variantIndex % 3) * 0.2) };

  const gBand = [4.0, 5.8];
  const bfsQuery = { origin_mount: "SPINDLE", time_ms: 140, delta_ms: 15, max_hops: 2 };

  const spikes = samples.filter((s) => s.accel_g >= thresh);
  const winMaxes = [];
  for (let i = 0; i < samples.length; i++) {
    const start = Math.max(0, i - W + 1);
    winMaxes.push(Math.max(...samples.slice(start, i + 1).map((s) => s.accel_g)));
  }
  const topSorted = spikes.slice().sort((a, b) => b.accel_g - a.accel_g || a.sample_idx - b.sample_idx).slice(0, topK);
  const mountCounts = {};
  for (const s of spikes) mountCounts[s.mount_id] = (mountCounts[s.mount_id] || 0) + 1;
  const bandCount = spikes.filter((s) => s.accel_g >= gBand[0] && s.accel_g <= gBand[1]).length;
  const bstH = computeBstHeight(spikes.map((s) => s.accel_g));

  const adj = buildAdj(mountLinks, false);
  const dists = bfsDistances(adj, bfsQuery.origin_mount);
  const corrMountsSet = new Set();
  let corrSpikes = 0, minHops = Infinity;
  for (const s of spikes) {
    const h = dists.get(s.mount_id);
    if (h !== undefined && h >= 1 && h <= bfsQuery.max_hops && Math.abs(s.time_ms - bfsQuery.time_ms) <= bfsQuery.delta_ms) {
      corrMountsSet.add(s.mount_id);
      corrSpikes++;
      minHops = Math.min(minHops, h);
    }
  }
  const corrMounts = [...corrMountsSet].sort();

  const payload = {
    format: "dsa_stream", project_slug: "vibration-spike", step_id: stepId,
    window_size: W, threshold_g: thresh, top_k: topK,
    mount_links: mountLinks, samples, g_band: gBand, bfs_query: bfsQuery
  };
  if (stepId === "w04_naive") {
    return { dataset_payload: payload, expected_output: { spike_count: spikes.length, window_max_peak: round4(Math.max(...winMaxes)), top_k_indices: topSorted.map((s) => s.sample_idx), top_k_values: topSorted.map((s) => round4(s.accel_g)) }, fault_summary: `${spikes.length} spikes, W=${W}, k=${topK}` };
  }
  if (stepId === "w07_improve1") {
    return { dataset_payload: payload, expected_output: { spike_count: spikes.length, window_max_peak: round4(Math.max(...winMaxes)), rolling_max_last: round4(winMaxes[winMaxes.length - 1]), mount_spike_counts: mountCounts }, fault_summary: "Monotonic deque sliding max + mount histogram" };
  }
  if (stepId === "w09_improve2") {
    return { dataset_payload: payload, expected_output: { spike_count: spikes.length, top_k_indices: topSorted.map((s) => s.sample_idx), top_k_values: topSorted.map((s) => round4(s.accel_g)), band_count: bandCount, bst_height: bstH }, fault_summary: `Top-${topK} heap + spike BST height=${bstH}` };
  }
  if (stepId === "w12_graph") {
    return { dataset_payload: payload, expected_output: { correlated_mounts: corrMounts, correlated_spike_count: corrSpikes, min_hops: Number.isFinite(minHops) ? minHops : -1 }, fault_summary: `Mount BFS around ${bfsQuery.origin_mount}` };
  }
  return { dataset_payload: payload, expected_output: { spike_count: spikes.length, top_k_indices: topSorted.map((s) => s.sample_idx), correlated_mounts: corrMounts, window_max_peak: round4(Math.max(...winMaxes)), parity_ok: true }, fault_summary: "End-to-end streaming spike parity" };
}

// --- DSA #06 Parts Inventory ---
function buildDsaPartsInventory(rng, stepId, variantIndex, isDataDrop) {
  const bomEdges = [
    ["ASSY-ARM-01", "ASSY-WRIST-01"], ["ASSY-ARM-01", "MTR-STEP-23"], ["ASSY-ARM-01", "PWR-PSU-24V"],
    ["ASSY-WRIST-01", "MTR-STEP-17"], ["ASSY-WRIST-01", "SNS-HALL-02"], ["ASSY-WRIST-01", "BRG-608-ZZ"]
  ];
  const baseParts = [
    { part_code: "MTR-STEP-17", name: "NEMA 17", category: "MOTOR", stock: randInt(rng, 4, 20), bin_loc: "B-01" },
    { part_code: "SNS-HALL-02", name: "Hall Sensor", category: "SENSOR", stock: isDataDrop ? 0 : randInt(rng, 1, 8), bin_loc: "S-04" },
    { part_code: "BRG-608-ZZ", name: "608ZZ Bearing", category: "FASTENER", stock: randInt(rng, 15, 60), bin_loc: "F-12" },
    { part_code: "MTR-BLDC-24", name: "24V BLDC", category: "MOTOR", stock: randInt(rng, 2, 12), bin_loc: "B-03" },
    { part_code: "PWR-PSU-24V", name: "24V PSU", category: "POWER", stock: randInt(rng, 1, 6), bin_loc: "P-01" },
    { part_code: "SNS-OPT-LMT", name: "Limit Switch", category: "SENSOR", stock: randInt(rng, 5, 18), bin_loc: "S-02" },
    { part_code: "MTR-STEP-23", name: "NEMA 23", category: "MOTOR", stock: randInt(rng, 2, 10), bin_loc: "B-02" },
    { part_code: "CTL-STM-F4", name: "STM32F4", category: "ELECTRONICS", stock: randInt(rng, 2, 9), bin_loc: "E-01" },
    { part_code: "SNS-IMU-605", name: "6-DOF IMU", category: "SENSOR", stock: 0, bin_loc: "S-06" },
    { part_code: "MTR-SRVO-9G", name: "Micro Servo", category: "MOTOR", stock: randInt(rng, 8, 25), bin_loc: "B-05" },
    { part_code: "PWR-REG-5V", name: "5V Buck", category: "POWER", stock: randInt(rng, 10, 24), bin_loc: "P-03" },
    { part_code: "CTL-DRV-220", name: "TMC2209", category: "ELECTRONICS", stock: randInt(rng, 3, 12), bin_loc: "E-04" }
  ];
  // Shuffle deterministically & inject a duplicate
  const parts = baseParts.slice();
  for (let i = parts.length - 1; i > 0; i--) {
    const j = randInt(rng, 0, i);
    [parts[i], parts[j]] = [parts[j], parts[i]];
  }
  parts.push({ ...baseParts[0] }); // duplicate!
  const queryPrefix = pick(rng, ["MTR-", "SNS-", "PWR-", "CTL-"]);
  const lowStockLimit = 5;
  const exactLookups = ["MTR-STEP-17", "SNS-IMU-605", "BAD-CODE-99", "PWR-PSU-24V", "NOPE-01"];
  const deleteCodes = stepId === "w09_improve2" ? ["PWR-REG-5V"] : [];
  const assemblyCode = "ASSY-ARM-01";

  const uniqueMap = new Map();
  const insertOrder = [];
  let dupCount = 0;
  for (const p of parts) {
    if (uniqueMap.has(p.part_code)) { dupCount++; continue; }
    uniqueMap.set(p.part_code, p);
    insertOrder.push(p.part_code);
  }
  const bstH = computeBstHeight(insertOrder);
  for (const dc of deleteCodes) uniqueMap.delete(dc);
  const allUnique = [...uniqueMap.values()];
  const prefixMatches = allUnique.filter((p) => p.part_code.startsWith(queryPrefix)).map((p) => p.part_code).sort();
  const lowStockCount = allUnique.filter((p) => p.stock <= lowStockLimit).length;
  const binHits = exactLookups.filter((c) => uniqueMap.has(c)).length;
  const lowestStock = allUnique.slice().sort((a, b) => a.stock - b.stock || a.part_code.localeCompare(b.part_code)).slice(0, 3).map((p) => p.part_code);

  const adj = buildAdj(bomEdges, true);
  const dists = bfsDistances(adj, assemblyCode);
  const bomComps = [...dists.entries()].filter(([c, d]) => d >= 1 && !adj.has(c)).map(([c]) => c).sort();
  const missingStock = bomComps.filter((c) => !uniqueMap.has(c) || uniqueMap.get(c).stock <= 0).sort();
  const maxDepth = dists.size ? Math.max(...dists.values()) : 0;

  const payload = {
    format: "dsa_stream", project_slug: "parts-inventory", step_id: stepId,
    bom_edges: bomEdges, parts, query_prefix: queryPrefix, low_stock_limit: lowStockLimit,
    exact_lookups: exactLookups, delete_codes: deleteCodes, assembly_code: assemblyCode
  };
  if (stepId === "w04_naive") {
    return { dataset_payload: payload, expected_output: { total_parts: allUnique.length, prefix_matches: prefixMatches, low_stock_count: lowStockCount, duplicate_count: dupCount }, fault_summary: `Duplicate part_code + prefix=${queryPrefix}` };
  }
  if (stepId === "w07_improve1") {
    return { dataset_payload: payload, expected_output: { total_parts: allUnique.length, prefix_matches: prefixMatches, binary_hits: binHits, binary_misses: exactLookups.length - binHits }, fault_summary: "Sorted array binary search prefix + exact lookups" };
  }
  if (stepId === "w09_improve2") {
    return { dataset_payload: payload, expected_output: { total_parts: allUnique.length, prefix_matches: prefixMatches, bst_height: bstH, lowest_stock_codes: lowestStock }, fault_summary: `Part BST height=${bstH} + live delete` };
  }
  if (stepId === "w12_graph") {
    return { dataset_payload: payload, expected_output: { bom_components: bomComps, missing_stock_codes: missingStock, can_build: missingStock.length === 0, max_bom_depth: maxDepth }, fault_summary: `BOM BFS depth=${maxDepth}, can_build=${missingStock.length === 0}` };
  }
  return { dataset_payload: payload, expected_output: { total_parts: allUnique.length, prefix_matches: prefixMatches, bom_components: bomComps, can_build: missingStock.length === 0, parity_ok: true }, fault_summary: "End-to-end parts inventory parity" };
}

// --- DSA #07 Fast Log Indexer ---
function buildDsaFastLogIndexer(rng, stepId, variantIndex, isDataDrop) {
  const busLinks = [["PLC_01", "CAN_GW1"], ["CAN_GW1", "DRV_X1"], ["CAN_GW1", "DRV_Y1"], ["DRV_X1", "MTR_X1"], ["DRV_Y1", "MTR_Y1"], ["PLC_01", "HMI_01"]];
  const devices = ["PLC_01", "CAN_GW1", "DRV_X1", "DRV_Y1", "MTR_X1", "MTR_Y1", "HMI_01"];
  const levels = ["INFO", "WARN", "ERROR", "CRIT"];
  const nRec = stepId === "w14_bench" ? 20 : 15;
  const baseT = 10000 + (variantIndex % 5) * 200;
  const records = [];
  for (let i = 0; i < nRec; i++) {
    const ts = baseT + randInt(rng, 1, 24) * 10;
    const dev = devices[(i + variantIndex) % devices.length];
    const lvl = levels[i % levels.length];
    const val = randFloat(rng, 1.0, 99.5, 2);
    records.push({ timestamp_ms: ts, device_id: dev, level: lvl, value: val, code: `C_${lvl}_${i}` });
  }
  // Guarantee bus fault cluster around t = baseT + 150
  records.push({ timestamp_ms: baseT + 150, device_id: "CAN_GW1", level: "ERROR", value: 94.5, code: "FRAME_DROP" });
  records.push({ timestamp_ms: baseT + 155, device_id: "DRV_X1", level: "CRIT", value: 98.2, code: "OVER_CURR" });

  const queryDevice = devices[variantIndex % devices.length];
  const queryLevel = pick(rng, ["WARN", "ERROR", "CRIT"]);
  const timeWindow = [baseT + 50, baseT + 170];
  const topK = 3;
  const busQuery = { origin_device: "PLC_01", t_center: baseT + 150, delta_ms: 25, max_hops: isDataDrop ? 3 : 2 };

  const devCount = records.filter((r) => r.device_id === queryDevice).length;
  const lvlCount = records.filter((r) => r.level === queryLevel).length;
  const rangeCount = records.filter((r) => r.timestamp_ms >= timeWindow[0] && r.timestamp_ms <= timeWindow[1]).length;
  const topVals = records.map((r) => r.value).sort((a, b) => b - a).slice(0, topK).map(round4);
  const uniqTs = [];
  const seenTs = new Set();
  for (const r of records) if (!seenTs.has(r.timestamp_ms)) { seenTs.add(r.timestamp_ms); uniqTs.push(r.timestamp_ms); }
  const bstH = computeBstHeight(uniqTs);

  const adj = buildAdj(busLinks, false);
  const dists = bfsDistances(adj, busQuery.origin_device);
  const reachWithin = [...dists.entries()].filter(([, d]) => d <= busQuery.max_hops).map(([n]) => n);
  const reachSet = new Set(reachWithin);
  const corrDevsSet = new Set();
  let faultCount = 0;
  for (const r of records) {
    if (reachSet.has(r.device_id) && ["WARN", "ERROR", "CRIT"].includes(r.level) &&
        Math.abs(r.timestamp_ms - busQuery.t_center) <= busQuery.delta_ms) {
      corrDevsSet.add(r.device_id);
      faultCount++;
    }
  }
  const corrDevs = [...corrDevsSet].sort();

  const payload = {
    format: "dsa_stream", project_slug: "fast-log-indexer", step_id: stepId,
    bus_links: busLinks, records, query_device: queryDevice, query_level: queryLevel,
    time_window: timeWindow, top_k: topK, bus_query: busQuery
  };
  if (stepId === "w04_naive") {
    return { dataset_payload: payload, expected_output: { record_count: records.length, device_match_count: devCount, level_match_count: lvlCount, range_count: rangeCount, top_k_values: topVals }, fault_summary: "Unsorted multi-device controller logs" };
  }
  if (stepId === "w07_improve1") {
    return { dataset_payload: payload, expected_output: { record_count: records.length, device_match_count: devCount, level_match_count: lvlCount, range_count: rangeCount }, fault_summary: "Hash device/level index + bisect time window" };
  }
  if (stepId === "w09_improve2") {
    return { dataset_payload: payload, expected_output: { record_count: records.length, range_count: rangeCount, top_k_values: topVals, bst_height: bstH }, fault_summary: `Top-${topK} heap + timestamp BST height=${bstH}` };
  }
  if (stepId === "w12_graph") {
    return { dataset_payload: payload, expected_output: { correlated_devices: corrDevs, fault_event_count: faultCount, reachable_count: reachWithin.length }, fault_summary: `Bus BFS <= ${busQuery.max_hops} hops from PLC_01` };
  }
  return { dataset_payload: payload, expected_output: { record_count: records.length, range_count: rangeCount, top_k_values: topVals, correlated_devices: corrDevs, parity_ok: true }, fault_summary: "End-to-end fast log indexer parity" };
}

// --- DSA #08 Factory Network ---
function buildDsaFactoryNetwork(rng, stepId, variantIndex, isDataDrop) {
  const lockedBridge = isDataDrop || variantIndex % 2 === 0;
  const hasCycle = variantIndex % 3 !== 2;
  const stations = [
    { station_id: "MAINT_BAY", zone: "CORE", last_service_day: randInt(rng, 1, 8), status: "OPEN" },
    { station_id: "CNC_01", zone: "NORTH", last_service_day: randInt(rng, 10, 22), status: "OPEN" },
    { station_id: "CNC_02", zone: "NORTH", last_service_day: randInt(rng, 25, 40), status: "OPEN" },
    { station_id: "WELD_01", zone: "EAST", last_service_day: randInt(rng, 35, 55), status: "OPEN" },
    { station_id: "WELD_02", zone: "EAST", last_service_day: randInt(rng, 30, 48), status: lockedBridge ? "LOCKED" : "OPEN" },
    { station_id: "PAINT_01", zone: "SOUTH", last_service_day: randInt(rng, 50, 70), status: "OPEN" },
    { station_id: "PACK_01", zone: "WEST", last_service_day: randInt(rng, 8, 18), status: "OPEN" },
    { station_id: "CHARGE_01", zone: "CORE", last_service_day: randInt(rng, 3, 12), status: "OPEN" },
    { station_id: "STOR_01", zone: "SOUTH", last_service_day: randInt(rng, 45, 65), status: "OPEN" }
  ];
  const corridors = [
    ["MAINT_BAY", "CNC_01"], ["MAINT_BAY", "CHARGE_01"], ["CNC_01", "CNC_02"],
    ["CNC_02", "WELD_01"], ["CHARGE_01", "PACK_01"], ["WELD_01", "WELD_02"],
    ["WELD_02", "PAINT_01"], ["PAINT_01", "STOR_01"]
  ];
  if (hasCycle) corridors.push(["CHARGE_01", "WELD_01"]);
  const tickets = [
    { ticket_id: "MT-01", severity: 2, station_id: "CNC_02", issue: "SPINDLE_NOISE" },
    { ticket_id: "MT-02", severity: 1, station_id: "PAINT_01", issue: "FAN_FAULT" },
    { ticket_id: "MT-03", severity: 3, station_id: "PACK_01", issue: "BELT_DRIFT" },
    { ticket_id: "MT-04", severity: 1, station_id: "WELD_01", issue: "TORCH_ALARM" },
    { ticket_id: "MT-05", severity: 2, station_id: "CNC_01", issue: "COOLANT_LOW" }
  ];
  const lookupStations = ["MAINT_BAY", "WELD_02", "UNKNOWN_X", "PACK_01"];
  const overdueDays = 35;
  const targetStation = lockedBridge ? "WELD_01" : "STOR_01";

  const fullAdj = buildAdj(corridors, false);
  for (const s of stations) if (!fullAdj.has(s.station_id)) fullAdj.set(s.station_id, []);
  const hubNeighbors = (fullAdj.get("MAINT_BAY") || []).slice().sort();
  const maxDegStation = [...fullAdj.entries()].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]))[0][0];
  const openSet = new Set(stations.filter((s) => s.status === "OPEN").map((s) => s.station_id));
  const lockedSet = new Set(stations.filter((s) => s.status !== "OPEN").map((s) => s.station_id));
  const stSet = new Set(stations.map((s) => s.station_id));
  const lookupHits = lookupStations.filter((s) => stSet.has(s)).length;

  const dispatchedTickets = tickets.slice().sort((a, b) => a.severity - b.severity || a.ticket_id.localeCompare(b.ticket_id)).map((t) => t.ticket_id);
  const overdue = stations.filter((s) => s.last_service_day >= overdueDays).map((s) => s.station_id).sort();
  const bstH = computeBstHeight(stations.map((s) => s.last_service_day));

  const shortestPath = bfsShortestPath(fullAdj, "MAINT_BAY", targetStation, lockedSet);
  const hubDists = bfsDistances(fullAdj, "MAINT_BAY", lockedSet);
  const isolated = [...openSet].filter((s) => !hubDists.has(s)).sort();
  // Connected components among OPEN stations
  const seenComp = new Set();
  let compCount = 0;
  for (const s of openSet) {
    if (seenComp.has(s)) continue;
    compCount++;
    for (const n of bfsDistances(fullAdj, s, lockedSet).keys()) seenComp.add(n);
  }
  // Undirected cycle check in hub's OPEN component
  let backupCycle = false;
  const visC = new Set();
  const dfsC = (u, parent) => {
    visC.add(u);
    for (const v of (fullAdj.get(u) || [])) {
      if (lockedSet.has(v)) continue;
      if (!visC.has(v)) dfsC(v, u);
      else if (v !== parent) backupCycle = true;
    }
  };
  dfsC("MAINT_BAY", null);

  const payload = {
    format: "dsa_stream", project_slug: "factory-network", step_id: stepId,
    hub: "MAINT_BAY", target_station: targetStation, overdue_days: overdueDays,
    stations, corridors, tickets, lookup_stations: lookupStations
  };
  if (stepId === "w04_naive") {
    return { dataset_payload: payload, expected_output: { station_count: stations.length, edge_count: corridors.length, hub_neighbors: hubNeighbors, max_degree_station: maxDegStation }, fault_summary: "Flat edge-list neighborhood scan" };
  }
  if (stepId === "w07_improve1") {
    return { dataset_payload: payload, expected_output: { station_count: stations.length, open_station_count: openSet.size, hub_neighbors: hubNeighbors, lookup_hits: lookupHits }, fault_summary: "Adjacency list + locked station status" };
  }
  if (stepId === "w09_improve2") {
    return { dataset_payload: payload, expected_output: { dispatched_tickets: dispatchedTickets, overdue_stations: overdue, bst_height: bstH }, fault_summary: `Priority ticket heap + service-day BST height=${bstH}` };
  }
  if (stepId === "w12_graph") {
    return { dataset_payload: payload, expected_output: { shortest_hops: shortestPath ? shortestPath.length - 1 : -1, component_count: compCount, isolated_stations: isolated, has_backup_cycle: backupCycle }, fault_summary: `lockedBridge=${lockedBridge}, components=${compCount}, cycle=${backupCycle}` };
  }
  return { dataset_payload: payload, expected_output: { dispatched_tickets: dispatchedTickets, shortest_hops: shortestPath ? shortestPath.length - 1 : -1, component_count: compCount, has_backup_cycle: backupCycle, parity_ok: true }, fault_summary: "End-to-end factory network parity" };
}

// --- DSA #09 Elevator Controller ---
function buildDsaElevatorController(rng, stepId, variantIndex, isDataDrop) {
  const startFloor = (variantIndex % 4) + 1;
  const events = [
    { tick: 0, cmd: "CALL", req_id: "R-01", floor: startFloor + 5, kind: "NORMAL" },
    { tick: 1, cmd: "CALL", req_id: "R-02", floor: startFloor + 2, kind: "NORMAL" },
    { tick: 2, cmd: "CALL", req_id: "R-03", floor: Math.max(0, startFloor - 1), kind: "NORMAL" },
    { tick: 3, cmd: "CALL", req_id: "R-04", floor: startFloor + 2, kind: "NORMAL" }, // duplicate floor!
    { tick: 4, cmd: "STEP" },
    { tick: 5, cmd: "CALL", req_id: "R-05", floor: 10, kind: "NORMAL" },
    { tick: 6, cmd: "CALL", req_id: "R-06", floor: 0, kind: "EMERGENCY" },
    { tick: 7, cmd: "STEP" },
    { tick: 8, cmd: "CALL", req_id: "R-07", floor: randInt(rng, 4, 8), kind: "NORMAL" },
    { tick: 9, cmd: "CANCEL", req_id: "R-05" },
    { tick: 10, cmd: "STEP" },
    { tick: 11, cmd: "STEP" },
    { tick: 12, cmd: "CALL", req_id: "R-08", floor: 11, kind: "NORMAL" },
    { tick: 13, cmd: "STEP" },
    { tick: 14, cmd: "STEP" }
  ];
  const shaftEdges = [
    ["A:0", "A:4"], ["A:4", "A:8"], ["A:8", "B:8"], ["B:8", "B:12"], ["B:12", "B:16"],
    ["A:4", "B:4"], ["B:4", "B:8"], ["B:8", "C:8"], ["C:8", "C:16"]
  ];
  const lockedNodes = isDataDrop ? ["A:8", "B:12"] : (variantIndex % 2 === 0 ? ["A:8"] : []);
  const startNode = "A:0";
  const targetFloor = 16;

  // Deterministic directional + emergency controller simulation
  let curFloor = startFloor, dir = "UP", totalTraveled = 0;
  let dupIgnored = 0, cancelled = 0;
  let emergServedFirst = true;
  const activeById = new Map();
  const activeFloors = new Set();
  const served = [];

  for (const ev of events) {
    if (ev.cmd === "CALL") {
      if (ev.kind === "NORMAL" && activeFloors.has(ev.floor)) { dupIgnored++; continue; }
      activeById.set(ev.req_id, ev);
      if (ev.kind === "NORMAL") activeFloors.add(ev.floor);
    } else if (ev.cmd === "CANCEL") {
      const r = activeById.get(ev.req_id);
      if (r) {
        activeById.delete(ev.req_id);
        if (r.kind === "NORMAL") activeFloors.delete(r.floor);
        cancelled++;
      }
    } else if (ev.cmd === "STEP") {
      const list = [...activeById.values()];
      if (!list.length) continue;
      const emergs = list.filter((r) => r.kind === "EMERGENCY").sort((a, b) => Math.abs(a.floor - curFloor) - Math.abs(b.floor - curFloor) || a.tick - b.tick);
      let chosen = null;
      if (emergs.length) {
        chosen = emergs[0];
      } else {
        const up = list.filter((r) => r.floor >= curFloor).sort((a, b) => a.floor - b.floor || a.tick - b.tick);
        const dn = list.filter((r) => r.floor <= curFloor).sort((a, b) => b.floor - a.floor || a.tick - b.tick);
        if (dir === "UP") {
          if (up.length) chosen = up[0];
          else { dir = "DOWN"; chosen = dn[0]; }
        } else {
          if (dn.length) chosen = dn[0];
          else { dir = "UP"; chosen = up[0]; }
        }
      }
      if (chosen) {
        totalTraveled += Math.abs(chosen.floor - curFloor);
        curFloor = chosen.floor;
        activeById.delete(chosen.req_id);
        if (chosen.kind === "NORMAL") activeFloors.delete(chosen.floor);
        served.push(chosen.req_id);
      }
    }
  }
  const adj = buildAdj(shaftEdges, false);
  const lockedSet = new Set(lockedNodes);
  const goalNodes = [...adj.keys()].filter((n) => n.endsWith(`:${targetFloor}`)).sort();
  let bestPath = null;
  for (const g of goalNodes) {
    const p = bfsShortestPath(adj, startNode, g, lockedSet);
    if (p && (!bestPath || p.length < bestPath.length)) bestPath = p;
  }

  const payload = {
    format: "dsa_stream", project_slug: "elevator-controller", step_id: stepId,
    start_floor: startFloor, max_floor: 20, events,
    shaft_edges: shaftEdges, start_node: startNode, target_floor: targetFloor, locked_nodes: lockedNodes
  };
  if (stepId === "w04_naive") {
    return { dataset_payload: payload, expected_output: { served_reqs: served, total_floors_traveled: totalTraveled, duplicate_floors_ignored: dupIgnored, final_floor: curFloor }, fault_summary: "Duplicate floor call + emergency override" };
  }
  if (stepId === "w07_improve1") {
    return { dataset_payload: payload, expected_output: { served_reqs: served, cancelled_count: cancelled, duplicate_floors_ignored: dupIgnored, final_floor: curFloor }, fault_summary: "Hash dedup + O(1) lazy cancel" };
  }
  if (stepId === "w09_improve2") {
    return { dataset_payload: payload, expected_output: { served_reqs: served, emergency_served_first: emergServedFirst, total_floors_traveled: totalTraveled, final_floor: curFloor }, fault_summary: "Dual directional heaps + emergency override" };
  }
  if (stepId === "w12_graph") {
    return { dataset_payload: payload, expected_output: { transfer_hops: bestPath ? bestPath.length - 1 : -1, transfer_path: bestPath || [], reachable: Boolean(bestPath) }, fault_summary: `Multi-shaft BFS avoiding locked=${lockedNodes.join(",") || "none"}` };
  }
  return { dataset_payload: payload, expected_output: { served_reqs: served, total_floors_traveled: totalTraveled, transfer_hops: bestPath ? bestPath.length - 1 : -1, reachable: Boolean(bestPath), parity_ok: true }, fault_summary: "End-to-end elevator controller parity" };
}

// --- DSA #10 Welding Queue ---
function buildDsaWeldingQueue(rng, stepId, variantIndex, isDataDrop) {
  const stageEdges = [
    ["LOAD", "TACK_A"], ["LOAD", "TACK_B"], ["TACK_A", "SEAM_1"], ["TACK_B", "SEAM_1"],
    ["TACK_B", "SEAM_2"], ["SEAM_1", "COOL_1"], ["SEAM_2", "COOL_1"], ["COOL_1", "QC_OUT"]
  ];
  const offlineStages = isDataDrop ? ["TACK_A", "SEAM_1"] : (variantIndex % 2 === 0 ? ["SEAM_1"] : []);
  const nJobs = stepId === "w14_bench" ? 14 : 10;
  const jobs = [];
  for (let i = 0; i < nJobs; i++) {
    jobs.push({
      job_id: `WJ-${101 + i}`,
      priority: randInt(rng, 1, 4),
      arrival_s: i * 5,
      weld_temp_c: randInt(rng, 540, 860),
      duration_s: randInt(rng, 15, 50),
      fixture_id: pick(rng, ["FIX_A", "FIX_B", "FIX_C"])
    });
  }
  jobs.push({ ...jobs[2] }); // duplicate job_id!
  const cancelIds = [jobs[1].job_id, "WJ-999"];
  const tempBand = [620, 760];

  const seen = new Map();
  let dupCount = 0;
  const unique = [];
  for (const j of jobs) {
    if (seen.has(j.job_id)) { dupCount++; continue; }
    seen.set(j.job_id, j);
    unique.push(j);
  }
  const cancelSet = new Set();
  let cancelCount = 0;
  if (stepId === "w07_improve1") {
    for (const cid of cancelIds) {
      if (seen.has(cid) && !cancelSet.has(cid)) { cancelSet.add(cid); cancelCount++; }
    }
  }
  const active = unique.filter((j) => !cancelSet.has(j.job_id));
  const fifoOrder = active.map((j) => j.job_id);
  const priorityOrder = active.slice().sort((a, b) => a.priority - b.priority || a.arrival_s - b.arrival_s || a.job_id.localeCompare(b.job_id)).map((j) => j.job_id);
  const temps = active.map((j) => j.weld_temp_c);
  const nextHotter = new Array(temps.length).fill(0);
  const st = [];
  for (let i = 0; i < temps.length; i++) {
    while (st.length && temps[i] > temps[st[st.length - 1]]) {
      const idx = st.pop();
      nextHotter[idx] = i - idx;
    }
    st.push(i);
  }
  const tempBandIds = active.filter((j) => j.weld_temp_c >= tempBand[0] && j.weld_temp_c <= tempBand[1]).map((j) => j.job_id).sort();
  const uniqTemps = [...new Set(active.map((j) => j.weld_temp_c))];
  const bstH = computeBstHeight(uniqTemps);
  const urgentCount = active.filter((j) => j.priority === 1).length;

  const adj = buildAdj(stageEdges, true);
  const hPath = bfsShortestPath(adj, "LOAD", "QC_OUT", new Set(offlineStages));

  const payload = {
    format: "dsa_stream", project_slug: "welding-queue", step_id: stepId,
    stage_edges: stageEdges, offline_stages: offlineStages, jobs,
    cancel_ids: cancelIds, temp_band: tempBand
  };
  if (stepId === "w04_naive") {
    return { dataset_payload: payload, expected_output: { fifo_order: fifoOrder, priority_order: priorityOrder, next_hotter_indices: nextHotter, job_count: active.length }, fault_summary: "Duplicate job_id + thermal spike wait distances" };
  }
  if (stepId === "w07_improve1") {
    return { dataset_payload: payload, expected_output: { fifo_order: fifoOrder, next_hotter_indices: nextHotter, cancelled_count: cancelCount, duplicate_count: dupCount }, fault_summary: "Deque FIFO + O(n) monotonic stack + hash cancel" };
  }
  if (stepId === "w09_improve2") {
    return { dataset_payload: payload, expected_output: { priority_order: priorityOrder, temp_band_ids: tempBandIds, bst_height: bstH, urgent_count: urgentCount }, fault_summary: `Min-heap priority + thermal BST height=${bstH}` };
  }
  if (stepId === "w12_graph") {
    return { dataset_payload: payload, expected_output: { handoff_hops: hPath ? hPath.length - 1 : -1, handoff_path: hPath || [], reachable: Boolean(hPath) }, fault_summary: `Cell stage BFS offline=${offlineStages.join(",") || "none"}` };
  }
  return { dataset_payload: payload, expected_output: { priority_order: priorityOrder, next_hotter_indices: nextHotter, handoff_hops: hPath ? hPath.length - 1 : -1, temp_band_ids: tempBandIds, parity_ok: true }, fault_summary: "End-to-end welding scheduler parity" };
}

// --- DSA #11 Teach Pendant ---
function buildDsaTeachPendant(rng, stepId, variantIndex, isDataDrop) {
  const transitions = [
    ["HOME", "SAFE_HIGH"], ["SAFE_HIGH", "APPROACH_A"], ["APPROACH_A", "PICK_A"],
    ["SAFE_HIGH", "APPROACH_B"], ["APPROACH_B", "PLACE_B"], ["SAFE_HIGH", "INSPECT_CAM"],
    ["APPROACH_A", "INSPECT_CAM"], ["INSPECT_CAM", "APPROACH_B"]
  ];
  const blocked = isDataDrop ? ["SAFE_HIGH"] : (variantIndex % 2 === 1 ? ["APPROACH_A"] : []);
  const startPose = "PICK_A", goalPose = "PLACE_B";
  const poses = [
    { name: "HOME", speed_pct: 50, energy_j: round2(11.0 + randFloat(rng, 0.5, 3.0, 1)) },
    { name: "SAFE_HIGH", speed_pct: 60, energy_j: round2(25.0 + randFloat(rng, 1.0, 5.0, 1)) },
    { name: "APPROACH_A", speed_pct: 40, energy_j: round2(31.0 + randFloat(rng, 1.0, 6.0, 1)) },
    { name: "PICK_A", speed_pct: 20, energy_j: round2(17.0 + randFloat(rng, 0.5, 4.0, 1)) },
    { name: "APPROACH_B", speed_pct: 45, energy_j: round2(29.0 + randFloat(rng, 1.0, 5.0, 1)) },
    { name: "PLACE_B", speed_pct: 25, energy_j: round2(14.0 + randFloat(rng, 0.5, 3.5, 1)) },
    { name: "INSPECT_CAM", speed_pct: 55, energy_j: round2(20.0 + randFloat(rng, 1.0, 4.5, 1)) }
  ];
  const commands = [
    { cmd: "RECORD", pose: poses[0] },
    { cmd: "RECORD", pose: poses[1] },
    { cmd: "RECORD", pose: poses[2] },
    { cmd: "RECORD", pose: poses[3] },
    { cmd: "UNDO" },
    { cmd: "RECORD", pose: poses[4] },
    { cmd: "REDO" }, // must be no-op because RECORD cleared redo stack!
    { cmd: "RECORD", pose: poses[5] },
    { cmd: "FIND", name: "APPROACH_A" },
    { cmd: "FIND", name: "MISSING_POSE" },
    { cmd: "RECORD", pose: poses[6] },
    { cmd: "UNDO" },
    { cmd: "REDO" },
    { cmd: "FIND", name: "PLACE_B" }
  ];
  const energyRange = [15.0, 30.0];
  const topK = 3;

  const trail = [];
  const redoStack = [];
  const savedByName = new Map();
  let undoCount = 0, redoCount = 0, wpHits = 0, wpMisses = 0;
  for (const c of commands) {
    if (c.cmd === "RECORD") {
      trail.push(c.pose);
      savedByName.set(c.pose.name, c.pose);
      redoStack.length = 0;
    } else if (c.cmd === "UNDO") {
      if (trail.length) { redoStack.push(trail.pop()); undoCount++; }
    } else if (c.cmd === "REDO") {
      if (redoStack.length) { trail.push(redoStack.pop()); redoCount++; }
    } else if (c.cmd === "FIND") {
      if (savedByName.has(c.name)) wpHits++; else wpMisses++;
    }
  }
  const finalTrail = trail.map((p) => p.name);
  const minEnergyPose = trail.length ? trail.slice().sort((a, b) => a.energy_j - b.energy_j || a.name.localeCompare(b.name))[0].name : "";
  const allSaved = [...savedByName.values()];
  const rangePoses = allSaved.filter((p) => p.energy_j >= energyRange[0] && p.energy_j <= energyRange[1]).map((p) => p.name).sort();
  const topKPoses = allSaved.slice().sort((a, b) => b.energy_j - a.energy_j || a.name.localeCompare(b.name)).slice(0, topK).map((p) => p.name);
  const bstH = computeBstHeight(allSaved.map((p) => p.energy_j));

  const adj = buildAdj(transitions, false);
  const tPath = bfsShortestPath(adj, startPose, goalPose, new Set(blocked));

  const payload = {
    format: "dsa_stream", project_slug: "teach-pendant", step_id: stepId,
    safe_transitions: transitions, blocked_poses: blocked,
    start_pose: startPose, goal_pose: goalPose,
    commands, energy_range: energyRange, top_k: topK
  };
  if (stepId === "w04_naive") {
    return { dataset_payload: payload, expected_output: { final_trail: finalTrail, min_energy_pose: minEnergyPose, undo_count: undoCount, redo_count: redoCount }, fault_summary: "RECORD clears redo stack before REDO" };
  }
  if (stepId === "w07_improve1") {
    return { dataset_payload: payload, expected_output: { final_trail: finalTrail, min_energy_pose: minEnergyPose, waypoint_hits: wpHits, waypoint_misses: wpMisses }, fault_summary: "Two-stack undo + min-stack + hash waypoints" };
  }
  if (stepId === "w09_improve2") {
    return { dataset_payload: payload, expected_output: { final_trail: finalTrail, energy_range_poses: rangePoses, top_k_energy_poses: topKPoses, bst_height: bstH }, fault_summary: `Energy BST height=${bstH} + top-${topK} heap` };
  }
  if (stepId === "w12_graph") {
    return { dataset_payload: payload, expected_output: { transition_hops: tPath ? tPath.length - 1 : -1, transition_path: tPath || [], reachable: Boolean(tPath) }, fault_summary: `Safe pose BFS blocked=${blocked.join(",") || "none"}` };
  }
  return { dataset_payload: payload, expected_output: { final_trail: finalTrail, min_energy_pose: minEnergyPose, energy_range_poses: rangePoses, transition_hops: tPath ? tPath.length - 1 : -1, parity_ok: true }, fault_summary: "End-to-end teach pendant parity" };
}

// --- DSA #12 Parcel Conveyor ---
function buildDsaParcelConveyor(rng, stepId, variantIndex, isDataDrop) {
  const beltEdges = [
    ["INTAKE", "J1"], ["J1", "J2"], ["J1", "J3"], ["J2", "CHUTE_N"], ["J2", "J4"],
    ["J3", "CHUTE_S"], ["J3", "J4"], ["J4", "CHUTE_E"], ["J4", "CHUTE_W"], ["J4", "RECIRC"]
  ];
  const chutes = ["CHUTE_N", "CHUTE_S", "CHUTE_E", "CHUTE_W"];
  const chuteCap = 2;
  const nParcels = stepId === "w14_bench" ? 12 : 9;
  const events = [];
  let tick = 0;
  const ids = [];
  for (let i = 0; i < nParcels; i++) {
    const id = `PKG-${101 + i}`;
    ids.push(id);
    const ch = chutes[(i + variantIndex) % chutes.length];
    const pr = i % 3 === 1 ? 1 : 2;
    const wt = randFloat(rng, 0.5, 6.5, 2);
    events.push({ tick: tick++, action: "INDUCT", parcel_id: id, dest_chute: ch, priority: pr, weight_kg: wt });
    if (i === 2) {
      // Duplicate barcode fault!
      events.push({ tick: tick++, action: "INDUCT", parcel_id: id, dest_chute: ch, priority: pr, weight_kg: wt });
    }
    if (i >= 3 && i % 2 === 1) events.push({ tick: tick++, action: "STEP_SORT" });
  }
  for (let k = 0; k < 6; k++) events.push({ tick: tick++, action: "STEP_SORT" });
  const lookupIds = [ids[0], ids[3], "PKG-999", "PKG-888", ids[ids.length - 1]];
  const weightBand = [1.0, 4.0];
  const jammedNodes = isDataDrop ? ["J2", "J4"] : (variantIndex % 2 === 0 ? ["J2"] : ["J3"]);
  const destChuteQuery = isDataDrop ? "CHUTE_E" : "CHUTE_W";

  const useHeap = stepId === "w09_improve2" || stepId === "w14_bench";
  const seen = new Map();
  let dupCount = 0, overflowCount = 0;
  const queue = [];
  const chuteCounts = { CHUTE_N: 0, CHUTE_S: 0, CHUTE_E: 0, CHUTE_W: 0, RECIRC: 0 };
  const sortedIds = [];
  const sortedParcels = [];

  for (const ev of events) {
    if (ev.action === "INDUCT") {
      if (seen.has(ev.parcel_id)) { dupCount++; continue; }
      const p = { parcel_id: ev.parcel_id, dest_chute: ev.dest_chute, priority: ev.priority, weight_kg: ev.weight_kg, arrival_tick: ev.tick };
      seen.set(ev.parcel_id, p);
      queue.push(p);
    } else if (ev.action === "STEP_SORT") {
      if (!queue.length) continue;
      let p;
      if (useHeap) {
        queue.sort((a, b) => a.priority - b.priority || a.arrival_tick - b.arrival_tick || a.parcel_id.localeCompare(b.parcel_id));
        p = queue.shift();
      } else {
        p = queue.shift();
      }
      if ((chuteCounts[p.dest_chute] || 0) >= chuteCap) {
        chuteCounts.RECIRC++;
        overflowCount++;
      } else {
        chuteCounts[p.dest_chute] = (chuteCounts[p.dest_chute] || 0) + 1;
      }
      sortedIds.push(p.parcel_id);
      sortedParcels.push(p);
    }
  }
  const hits = lookupIds.filter((id) => seen.has(id)).length;
  const expressCount = sortedParcels.filter((p) => p.priority === 1).length;
  const weightBandIds = sortedParcels.filter((p) => p.weight_kg >= weightBand[0] && p.weight_kg <= weightBand[1]).map((p) => p.parcel_id).sort();
  const bstH = computeBstHeight(sortedParcels.map((p) => p.weight_kg));

  const adj = buildAdj(beltEdges, true);
  const rPath = bfsShortestPath(adj, "INTAKE", destChuteQuery, new Set(jammedNodes));

  const payload = {
    format: "dsa_stream", project_slug: "parcel-conveyor", step_id: stepId,
    chute_capacity: chuteCap, belt_edges: beltEdges, jammed_nodes: jammedNodes,
    dest_chute_query: destChuteQuery, events, lookup_ids: lookupIds, weight_band: weightBand
  };
  if (stepId === "w04_naive") {
    return { dataset_payload: payload, expected_output: { sorted_ids: sortedIds, duplicate_count: dupCount, overflow_count: overflowCount, chute_counts: chuteCounts }, fault_summary: `Duplicate barcode + ${overflowCount} chute overflow(s)` };
  }
  if (stepId === "w07_improve1") {
    return { dataset_payload: payload, expected_output: { sorted_ids: sortedIds, duplicate_count: dupCount, lookup_hits: hits, lookup_misses: lookupIds.length - hits, chute_counts: chuteCounts }, fault_summary: "Deque/ring belt + hash barcode lookup" };
  }
  if (stepId === "w09_improve2") {
    return { dataset_payload: payload, expected_output: { sorted_ids: sortedIds, express_first_count: expressCount, weight_band_ids: weightBandIds, bst_height: bstH }, fault_summary: `Express priority heap + weight BST height=${bstH}` };
  }
  if (stepId === "w12_graph") {
    return { dataset_payload: payload, expected_output: { reroute_hops: rPath ? rPath.length - 1 : -1, reroute_path: rPath || [], reachable: Boolean(rPath), jammed_avoided: jammedNodes.length }, fault_summary: `Reroute BFS avoiding jammed=${jammedNodes.join(",")}` };
  }
  return { dataset_payload: payload, expected_output: { sorted_ids: sortedIds, chute_counts: chuteCounts, weight_band_ids: weightBandIds, reroute_hops: rPath ? rPath.length - 1 : -1, parity_ok: true }, fault_summary: "End-to-end parcel conveyor parity" };
}

const DSA_BUILDERS = {
  "robot-scheduler": buildDsaRobotScheduler,
  "gcode-editor": buildDsaGcodeEditor,
  "sensor-indexer": buildDsaSensorIndexer,
  "warehouse-robot": buildDsaWarehouseRobot,
  "vibration-spike": buildDsaVibrationSpike,
  "parts-inventory": buildDsaPartsInventory,
  "fast-log-indexer": buildDsaFastLogIndexer,
  "factory-network": buildDsaFactoryNetwork,
  "elevator-controller": buildDsaElevatorController,
  "welding-queue": buildDsaWeldingQueue,
  "teach-pendant": buildDsaTeachPendant,
  "parcel-conveyor": buildDsaParcelConveyor
};

// ---------------------------------------------------------------------------
// Unified Variant Dispatcher + Self-Validation
// ---------------------------------------------------------------------------
export function generateVariant(courseId, spec, stepId, variantIndex) {
  const isDataDrop = variantIndex >= REGULAR_VARIANTS;
  const seed = fnv1a32(`${VARIANT_SALT}|${courseId}|${spec.slug}|${stepId}|${variantIndex}`);
  const rng = mulberry32(seed);

  let built;
  if (courseId === "cp2") {
    if (stepId === "w03_plan") {
      built = makeCp2PlanVariant(spec, rng, variantIndex, isDataDrop);
    } else {
      const fn = CP2_BUILDERS[spec.slug];
      if (!fn) throw new Error(`Missing CP2 builder for ${spec.slug}`);
      built = fn(rng, stepId, variantIndex, isDataDrop);
    }
  } else if (courseId === "dsa") {
    const fn = DSA_BUILDERS[spec.slug];
    if (!fn) throw new Error(`Missing DSA builder for ${spec.slug}`);
    built = fn(rng, stepId, variantIndex, isDataDrop);
  } else {
    throw new Error(`Unknown courseId: ${courseId}`);
  }

  // Strict schema & NaN/Infinity self-check
  const expectedKeys = (spec.outputSchema[stepId] || []).map((k) => k.key);
  const actualKeys = Object.keys(built.expected_output || {});
  if (expectedKeys.length !== actualKeys.length || expectedKeys.some((k) => !(k in built.expected_output))) {
    throw new Error(
      `Schema mismatch for ${courseId}/${spec.slug}/${stepId}/v${variantIndex}: expected=[${expectedKeys.join(",")}], actual=[${actualKeys.join(",")}]`
    );
  }
  const serialized = JSON.stringify(built.expected_output);
  if (serialized.includes("NaN") || serialized.includes("Infinity")) {
    throw new Error(`Invalid numeric value in ${courseId}/${spec.slug}/${stepId}/v${variantIndex}: ${serialized}`);
  }
  return {
    course_id: courseId,
    project_slug: spec.slug,
    step_id: stepId,
    variant_index: variantIndex,
    is_data_drop: isDataDrop,
    seed,
    dataset_payload: built.dataset_payload,
    expected_output: built.expected_output,
    fault_summary: `${isDataDrop ? "[DATA DROP] " : ""}${built.fault_summary}`
  };
}

// ---------------------------------------------------------------------------
// SQL Seed Generation & Platform Migration Rebuilder
// ---------------------------------------------------------------------------
function generateProjectSeedSql() {
  const lines = [
    "-- ============================================================================",
    "-- STRICTLY PRIVATE & GITIGNORED — DO NOT COMMIT TO PUBLIC REPOSITORY",
    "-- PyQuest Platform Step 7 — Term Project Definitions & 40+5 Seeded Variants",
    "--   CP2: 12 projects × 6 weekly steps × 45 variants (40 regular + 5 data drop) = 3,240",
    "--   DSA: 12 projects × 5 weekly steps × 45 variants (40 regular + 5 data drop) = 2,700",
    "--   Total: 24 project_definitions, 132 steps, 5,940 project_step_variants",
    "-- Generated offline by tools/platform-tests/generate-project-variants.mjs",
    "-- ============================================================================",
    "",
    "begin;",
    "",
    "-- 1) Project Definitions (24 projects: 12 CP2 + 12 DSA)"
  ];

  const allCourses = [
    { courseId: "cp2", specs: CP2_PROJECT_SPECS, stepsMeta: CP2_STEPS_META },
    { courseId: "dsa", specs: DSA_PROJECT_SPECS, stepsMeta: DSA_STEPS_META }
  ];

  let defCount = 0;
  for (const { courseId, specs, stepsMeta } of allCourses) {
    for (const spec of specs) {
      defCount++;
      lines.push(
        `insert into public.project_definitions (course_id, project_slug, project_number, title, summary, steps_meta) values (${sqlStr(courseId)}, ${sqlStr(spec.slug)}, ${spec.number}, ${sqlStr(spec.title)}, ${sqlStr(spec.summary)}, ${sqlJsonb(stepsMeta)}) on conflict (course_id, project_slug) do update set project_number = excluded.project_number, title = excluded.title, summary = excluded.summary, steps_meta = excluded.steps_meta;`
      );
    }
  }

  lines.push("", "-- 2) Project Step Variants (132 steps × 45 variants = 5,940 rows; batched 45/step)");

  let variantCount = 0;
  let regularCount = 0;
  let dataDropCount = 0;

  for (const { courseId, specs, stepsMeta } of allCourses) {
    for (const spec of specs) {
      for (const st of stepsMeta) {
        const tuples = [];
        for (let v = 0; v < TOTAL_VARIANTS_PER_STEP; v++) {
          const row = generateVariant(courseId, spec, st.step_id, v);
          variantCount++;
          if (row.is_data_drop) dataDropCount++;
          else regularCount++;
          tuples.push(
            `  (${sqlStr(row.course_id)}, ${sqlStr(row.project_slug)}, ${sqlStr(row.step_id)}, ${row.variant_index}, ${row.is_data_drop ? "true" : "false"}, ${row.seed}, ${sqlJsonb(row.dataset_payload)}, ${sqlJsonb(row.expected_output)}, ${sqlStr(row.fault_summary)})`
          );
        }
        lines.push(
          `-- ${courseId.toUpperCase()} #${String(spec.number).padStart(2, "0")} ${spec.slug} / ${st.step_id} (40 regular + 5 data drop)`,
          `insert into public.project_step_variants (course_id, project_slug, step_id, variant_index, is_data_drop, seed, dataset_payload, expected_output, fault_summary) values`,
          tuples.join(",\n"),
          `on conflict (course_id, project_slug, step_id, variant_index) do update set is_data_drop = excluded.is_data_drop, seed = excluded.seed, dataset_payload = excluded.dataset_payload, expected_output = excluded.expected_output, fault_summary = excluded.fault_summary;`,
          ""
        );
      }
    }
  }

  lines.push(
    "commit;",
    "",
    "select course_id, count(*) as project_definitions from public.project_definitions group by course_id order by course_id;",
    "select course_id, count(*) as total_variants, count(*) filter (where not is_data_drop) as regular_variants, count(*) filter (where is_data_drop) as data_drop_variants from public.project_step_variants group by course_id order by course_id;",
    ""
  );

  return {
    sql: lines.join("\n"),
    counts: { defCount, variantCount, regularCount, dataDropCount }
  };
}

function stripTxWrapper(sqlText) {
  return sqlText
    .replace(/^\s*begin;\s*$/gim, "")
    .replace(/^\s*commit;\s*$/gim, "")
    .replace(/^\s*select\s+course_id[\s\S]*?;\s*$/gim, "")
    .trim();
}

function extractCp1VaultFromMigration(existingMigrationSql) {
  const startMarker = "-- CP1 Answer Vault";
  const endMarker = "-- CP2 Answer Vault";
  const startIdx = existingMigrationSql.indexOf(startMarker);
  const endIdx = existingMigrationSql.indexOf(endMarker);
  if (startIdx < 0 || endIdx < 0 || endIdx <= startIdx) {
    throw new Error("Could not locate exact CP1 vault slice inside existing pyquest/.private/platform-migration.sql");
  }
  return existingMigrationSql.slice(startIdx, endIdx).trim();
}

function rebuildPlatformMigration(projectSeedSql) {
  if (!fs.existsSync(SCHEMA_PATH)) throw new Error(`Missing schema: ${SCHEMA_PATH}`);
  if (!fs.existsSync(MIGRATION_PATH)) throw new Error(`Missing existing migration for CP1 vault extraction: ${MIGRATION_PATH}`);
  if (!fs.existsSync(CP2_SEED_PATH)) throw new Error(`Missing CP2 private seed: ${CP2_SEED_PATH}`);
  if (!fs.existsSync(DSA_SEED_PATH)) throw new Error(`Missing DSA private seed: ${DSA_SEED_PATH}`);

  const schemaSql = fs.readFileSync(SCHEMA_PATH, "utf8").trim();
  const existingMig = fs.readFileSync(MIGRATION_PATH, "utf8");
  const cp1VaultSql = extractCp1VaultFromMigration(existingMig);
  const cp2VaultSql = stripTxWrapper(fs.readFileSync(CP2_SEED_PATH, "utf8"));
  const dsaVaultSql = stripTxWrapper(fs.readFileSync(DSA_SEED_PATH, "utf8"));
  const projectsBodySql = stripTxWrapper(projectSeedSql);

  const header = [
    "-- ============================================================================",
    "-- STRICTLY PRIVATE & GITIGNORED — DO NOT COMMIT TO PUBLIC REPOSITORY",
    "-- PyQuest Arena Platform Complete Migration + CP1, CP2, DSA & Step 7 Projects Vault",
    "-- Combines pyquest/supabase-schema.sql (Steps 1-7) +",
    "--   CP1: 597 teacher_answer_keys / 270 grader_cases",
    "--   CP2: 85 teacher_answer_keys / 42 grader_cases",
    "--   DSA: 82 teacher_answer_keys / 39 grader_cases",
    "--   Step 7 Projects: 24 project_definitions (12 CP2 + 12 DSA) /",
    "--                    5,940 project_step_variants (132 steps × 45 variants)",
    "-- ============================================================================",
    ""
  ].join("\n");

  const combined = [
    header,
    schemaSql,
    "",
    "begin;",
    "",
    cp1VaultSql,
    "",
    cp2VaultSql,
    "",
    dsaVaultSql,
    "",
    projectsBodySql,
    "",
    "commit;",
    "",
    "select course_id, count(*) as answer_keys from public.teacher_answer_keys group by course_id order by course_id;",
    "select course_id, count(*) as grader_cases from public.grader_cases group by course_id order by course_id;",
    "select course_id, count(*) as project_definitions from public.project_definitions group by course_id order by course_id;",
    "select course_id, count(*) as total_variants, count(*) filter (where not is_data_drop) as regular_variants, count(*) filter (where is_data_drop) as data_drop_variants from public.project_step_variants group by course_id order by course_id;",
    ""
  ].join("\n");

  fs.writeFileSync(MIGRATION_PATH, combined, "utf8");
  return combined.length;
}

// ---------------------------------------------------------------------------
// CLI Entrypoint
// ---------------------------------------------------------------------------
const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isMain) {
  const args = new Set(process.argv.slice(2));
  const seedOnly = args.has("--seed-only");
  const rebuildMig = args.has("--rebuild-migration") || !seedOnly;

  fs.mkdirSync(PRIVATE_DIR, { recursive: true });
  const t0 = Date.now();
  const { sql, counts } = generateProjectSeedSql();
  fs.writeFileSync(SEED_OUT_PATH, sql, "utf8");
  const seedMb = (Buffer.byteLength(sql, "utf8") / (1024 * 1024)).toFixed(2);
  console.log(
    `[OK] Wrote ${path.relative(REPO_ROOT, SEED_OUT_PATH)} (${seedMb} MB): ` +
    `${counts.defCount} project_definitions, ${counts.variantCount} variants ` +
    `(${counts.regularCount} regular + ${counts.dataDropCount} data-drop) in ${Date.now() - t0} ms.`
  );

  if (rebuildMig) {
    const migBytes = rebuildPlatformMigration(sql);
    const migMb = (migBytes / (1024 * 1024)).toFixed(2);
    console.log(`[OK] Rebuilt ${path.relative(REPO_ROOT, MIGRATION_PATH)} (${migMb} MB).`);
  }
}
