# ==============================================================================
# DSA Week 1 Assignment — Starter File (Python 3, Week 1 features only)
# Do NOT use import, //, class, dict, set, tuple, or list slicing.
# ==============================================================================

# --- PART A: Fill in your Student ID and your hand-traced results ---
STUDENT_ID = ""
PART_A_RAW_AFTER = []
PART_A_COPY_AFTER = []
PART_A_ALERT_COUNT = -1
PART_A_PEAK_INDEX = -1


# --- PART B: Implement these three functions ---
def longest_overheat_streak(temps, limit):
    """Return length of longest consecutive run of readings > limit."""
    # TODO: Track current streak and best streak in one pass
    return -1


def clamp_readings_copy(temps, low, high):
    """Return a new list with values clamped to [low, high]; keep temps unchanged."""
    # TODO: Build and return a fresh list
    return ["TODO"]


def count_sudden_jumps(temps, max_step):
    """Count adjacent pairs whose absolute difference is > max_step."""
    # TODO: Compute diff manually without abs() or imports
    return -1


# --- PART C: Bioreactor Thermal Log Application ---
BIOREACTOR_LOG_C = [
    36.8, 37.1, 37.4, 38.9, 39.4, 40.1, 39.6, 38.8,
    37.5, 37.2, 34.6, 34.2, 35.5, 36.9, 39.2, 39.8,
    40.3, 40.5, 38.1, 37.0, 36.8, 39.5, 37.0, 36.9
]


def bioreactor_report(temps, low_ok, high_ok, max_jump):
    """Return [out_of_range_count, longest_high_streak, jump_count]."""
    # TODO: Reuse your Part B functions for streak and jumps
    return [-1, -1, -1]
