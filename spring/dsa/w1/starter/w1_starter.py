# ==============================================================================
# DSA Week 1 Assignment — Starter File (Python 3, Week 1 features only)
# Do NOT use import, //, class, dict, set, tuple, or list slicing.
# ==============================================================================

# --- PART A (40 pts): Fill in your Student ID and hand-traced results ---
STUDENT_ID = ""
PART_A_RAW_AFTER = []
PART_A_COPY_AFTER = []
PART_A_ALERT_COUNT = -1
PART_A_PEAK_INDEX = -1


# --- PART B (60 pts): Implement this one core function ---
def clamp_readings_copy(temps, low, high):
    """Return a new list with values clamped to [low, high]; keep temps unchanged."""
    # TODO: Build and return a fresh list (about 10 lines)
    return ["TODO"]


# --- PART C (Optional bonus, up to +10 pts; total capped at 100) ---
BIOREACTOR_LOG_C = [
    36.8, 37.1, 37.4, 38.9, 39.4, 40.1, 39.6, 38.8,
    37.5, 37.2, 34.6, 34.2, 35.5, 36.9, 39.2, 39.8,
    40.3, 40.5, 38.1, 37.0, 36.8, 39.5, 37.0, 36.9
]


def longest_overheat_streak(temps, limit):
    """Optional bonus helper: length of longest consecutive run > limit."""
    # TODO (optional bonus)
    return -1


def count_sudden_jumps(temps, max_step):
    """Optional bonus helper: count adjacent pairs with |diff| > max_step."""
    # TODO (optional bonus)
    return -1


def bioreactor_report(temps, low_ok, high_ok, max_jump):
    """Optional bonus: return [out_of_range_count, longest_high_streak, jump_count]."""
    # TODO (optional bonus)
    return [-1, -1, -1]
