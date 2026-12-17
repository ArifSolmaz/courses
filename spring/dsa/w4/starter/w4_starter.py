# ==============================================================================
# DSA Week 4 Assignment — Starter File (Python 3, Week 1–4 features only)
# Do NOT use sort(), sorted(), tuple swap, slicing, or ^ for exponentiation.
# ==============================================================================

# --- PART A: Fill in your Student ID and your hand-traced results ---
STUDENT_ID = ""
PART_A_SELECTION_AFTER_P1 = []
PART_A_INSERTION_AFTER_I3 = []
PART_A_INSERTION_TOTAL_SHIFTS = -1


# --- PART B: Implement these three variations ---
def selection_sort_stats(vals):
    """Sort copy ascending via Selection Sort; return [sorted_list, comparisons, swaps].
    Only swap (and count swap) when min_idx != i. Never mutate vals.
    """
    # TODO: Implement Selection Sort with operation counters on vals.copy()
    return [[], -1, -1]


def window_median(window):
    """Return median of odd-length list window without mutating it (None if empty)."""
    # TODO: Sort window.copy() with Insertion Sort and return middle element
    return -1


def sort_above_threshold(vals, threshold):
    """Return new ascending list of readings >= threshold without mutating vals."""
    # TODO: Collect items >= threshold, then sort with Insertion Sort
    return [-1]


# --- PART C: Ultrasonic Distance Sensor Log With Echo Spikes (cm) ---
DISTANCE_SPIKES_W4 = [
    104, 106, 890, 105, 107,
    108, 110, 915, 109, 111,
    112, 114, 115, 12, 116,
    118, 860, 119, 120, 121
]


def median_filter_signal(readings, window_size):
    """Apply sliding-window median filter of width window_size over readings."""
    # TODO: Return [] if window_size < 1 or window_size > len(readings);
    # otherwise slide from start = 0 to len(readings) - window_size and use window_median.
    return []
