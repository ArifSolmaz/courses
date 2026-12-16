# ==============================================================================
# DSA Week 2 Assignment — Starter File (Python 3, Week 1–2 features only)
# Allowed: Week 1 + import time/math, //, **, round(). Do NOT use built-in abs().
# ==============================================================================

# --- PART A: Fill in your Student ID and your hand-traced results ---
STUDENT_ID = ""
PART_A_MIXED_OPS = -1
PART_A_HALVING_STEPS = -1
PART_A_BIG_O = ""
PART_A_FITS_1MS = None


# --- PART B: Implement these three functions ---
def count_close_pairs(readings, max_gap):
    """Count distinct index pairs i < j whose difference is <= max_gap."""
    # TODO: Use nested loops (for i ... for j in range(i + 1, ...)) without abs()
    return -1


def steps_to_threshold(start_val, divisor, stop_val):
    """Count cur = cur // divisor steps while cur > stop_val (assume divisor >= 2)."""
    # TODO: Use while cur > stop_val and //
    return -1


def max_sensors_in_budget(op_budget, mode):
    """Return largest integer n >= 0 fitting within op_budget for mode ('linear', 'quadratic', 'exponential')."""
    # TODO: Compute largest n where cost(n) <= op_budget (return 0 if op_budget < 1)
    return -1


# --- PART C: Embedded Controller Bus Batch Sizing ---
CONTROLLER_BATCH_SIZES = [4, 8, 12, 16, 20, 24, 32, 48, 64, 96, 128, 256]


def controller_feasibility_report(sensor_counts, us_per_op, deadline_us):
    """Return [linear_pass_count, quad_pass_count, max_quad_n]."""
    # TODO: Count feasible batch sizes for linear (5*n) and quadratic (n*n) + reuse max_sensors_in_budget
    return [-1, -1, -1]
