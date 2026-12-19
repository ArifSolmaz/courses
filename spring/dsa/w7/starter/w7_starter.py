# Week 7 Assignment — Starter File (Recursion and Fast Sorting)
# Allowed Python constructs: Weeks 1-7 only. Do NOT use sorted() or .sort().

STUDENT_ID = ""

# --- Part A (40 pts): Hand Trace from last 4 digits d1, d2, d3, d4 ---
# arr = [30 + d1, 12 + d2, 45 + d3, 18 + d4, 25 + d1, 10 + d2]
# Split at mid = 3 and sort each half ascending right BEFORE the final merge:
PART_A_LEFT_SORTED = []
PART_A_RIGHT_SORTED = []


# --- Part B (60 pts): One core recursive function (no loops, no slicing) ---
def count_occurrences_rec(arr, idx, target):
    """Return how many elements in arr[idx:] equal target using recursion."""
    # TODO: Base case when idx >= len(arr)
    return -1


# --- Part C (Optional bonus, up to +10 pts; total capped at 100) ---
def merge_sort_descending(arr):
    """Optional bonus helper: descending Merge Sort without mutating arr."""
    return []


def partition_descending(a, low, high):
    """Optional bonus helper: descending Lomuto partition."""
    return -1


def merge_k_streams(streams):
    """Optional bonus: merge list of sorted ascending lists without sorted()."""
    return []


def max_silence_gap(timestamps):
    """Optional bonus: max gap between consecutive sorted timestamps."""
    return -1
