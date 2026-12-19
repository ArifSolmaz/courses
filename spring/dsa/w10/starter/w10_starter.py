# Week 10 Assignment — Starter File (Heaps, Priority Queues, Tuples, heapq)
# Do NOT use sorted(), .sort(), sum(), min(), max().
import heapq

STUDENT_ID = ""

# --- Part A (40 pts): Hand trace from last 4 digits d1, d2, d3, d4 ---
# keys = [40 + d1, 20 + d2, 35 + d3, 10 + d4, 25 + d1, 15 + d2]
PART_A_HEAP_AFTER_INSERTS = []
PART_A_FIRST_MIN = -1
PART_A_SECOND_MIN = -1
PART_A_HEAP_AFTER_TWO_POPS = []


# --- Part B (60 pts): One core function using heapq ---
def kth_largest_reading(nums, k):
    """Return the k-th largest integer (1-indexed) using a min-heap of size at most k."""
    # TODO: Return None if k < 1 or k > len(nums); push into pq, pop if len(pq) > k
    return -999999


# --- Part C (Optional bonus, up to +10 pts; total capped at 100) ---
class MinHeap:
    """Optional bonus helper."""

    def __init__(self):
        self.h = []

    def size(self):
        return -1

    def peek(self):
        return -999999

    def push(self, val):
        return None

    def pop_min(self):
        return -999999


def heapsort_descending(nums):
    """Optional bonus helper."""
    return [-999999]


def schedule_controller_alarms(events):
    """Optional bonus: dispatch controller alarms FIFO on priority ties."""
    return None
