# Week 7 Assignment — Starter File (Recursion and Fast Sorting)
# Allowed Python constructs: Weeks 1-7 only (recursion, arr[:mid]/arr[mid:], lists, loops, ints).
# Do NOT use tuples, dict comprehensions, set, or sorted() in your solutions.

STUDENT_ID = ""  # Put your student ID string here, e.g. "20241234"

# --- Part A: Hand Trace (fill in from your own student ID) ---
# Let d1, d2, d3, d4 be the last 4 digits of STUDENT_ID.
# Initial list: arr = [30 + d1, 12 + d2, 45 + d3, 18 + d4, 25 + d1, 10 + d2]
#
# Trace:
# 1. Splitting arr in half at mid = len(arr) // 2 = 3:
#    Write the sorted left half and sorted right half right BEFORE the final merge:
PART_A_LEFT_SORTED = []        # sorted 3-item list from arr[:3]
PART_A_RIGHT_SORTED = []       # sorted 3-item list from arr[3:]
# 2. Run ONE Lomuto partition on the ORIGINAL arr using pivot = arr[5] (last element):
#    Write the list state after partition finishes and the final pivot index:
PART_A_LOMUTO_AFTER = []       # 6-item list after partition(arr, 0, 5)
PART_A_LOMUTO_PIVOT_IDX = -1   # integer index returned by partition(arr, 0, 5)


# --- Part B: Core Variations (do NOT use loops in B1; do NOT call sorted()) ---

def count_occurrences_rec(arr, idx, target):
    """Return how many elements in arr[idx:] equal target using recursion (no loops, no slicing)."""
    # TODO: write your code here (return -1 is a placeholder)
    return -1


def merge_sort_descending(arr):
    """Return a NEW list containing arr's elements sorted in DESCENDING order using Merge Sort.

    Must NOT mutate the caller's list arr.
    """
    # TODO: write your code here
    return []


def partition_descending(a, low, high):
    """Partition a[low..high] IN PLACE around pivot = a[high] for descending order.

    All elements >= pivot move to the left side of the pivot, and < pivot move to the right side.
    Return the final index where the pivot lands.
    """
    # TODO: write your code here
    return -1


# --- Part C: Application — Multi-Sensor Time-Stamped Logs ---

def merge_k_streams(streams):
    """Merge a list of already-sorted timestamp lists into ONE sorted ascending list.

    Use your two-way merge logic (either dividing streams recursively in half or merging pairs)
    without calling Python's sorted() or .sort().
    """
    # TODO: write your code here
    return []


def max_silence_gap(timestamps):
    """Given an UNSORTED combined timestamp list, sort it with merge_sort_descending or ascending
    merge sort and return the largest time difference (int) between consecutive timestamps.
    Return 0 if fewer than 2 timestamps exist.
    """
    # TODO: write your code here
    return -1
