# ==============================================================================
# DSA Week 3 Assignment — Starter File (Python 3, Week 1–3 features only)
# Allowed: Week 1–2 + list.insert() / list.pop(). Do NOT use sorted(), sort(), abs(), or slicing.
# ==============================================================================

# --- PART A: Fill in your Student ID and your hand-traced results ---
STUDENT_ID = ""
PART_A_MID_SEQUENCE = []
PART_A_FINAL_LOW = -1
PART_A_FINAL_HIGH = -1
PART_A_RETURN_INDEX = -99


# --- PART B: Implement these three functions ---
def count_in_range_linear(vals, low_v, high_v):
    """Count items in vals satisfying low_v <= val <= high_v."""
    # TODO: Single linear scan
    return -1


def binary_search_descending(desc_vals, target):
    """Return index of target in descending sorted list, or -1 if missing."""
    # TODO: Flip comparison branch for descending order!
    return -99


def first_ge_index(sorted_vals, target):
    """Return [first_index_with_val_ge_target, comparisons] using binary search."""
    # TODO: Narrow [low, high], track candidate answer, count mid inspections
    return [-1, -1]


# --- PART C: NTC Thermistor Calibration Lookup Table ---
THERMISTOR_OHMS = [
    32650, 25390, 19900, 15710, 12490,
    10000, 8057, 6531, 5327, 4369,
    3603, 2986, 2488, 2083, 1752,
    1481, 1258, 1072, 918, 789
]
THERMISTOR_TEMPS_C = [
    0, 5, 10, 15, 20,
    25, 30, 35, 40, 45,
    50, 55, 60, 65, 70,
    75, 80, 85, 90, 95
]


def lookup_thermistor_temp(resistances, temps_c, measured_r):
    """Find temperature for exact or nearest resistance in descending calibration table."""
    # TODO: Use binary search to bracket measured_r, then pick closest neighbor (ties -> lower index)
    return -999
