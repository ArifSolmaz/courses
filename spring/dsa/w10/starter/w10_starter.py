# Week 10 Assignment — Starter File (Heaps, Priority Queues, Tuples, heapq)
# Allowed Python constructs: Weeks 1-10 only (tuples, heapq).
# Do NOT use list/dict comprehensions, sorted(), .sort(), sum(), min(), max().
import heapq

STUDENT_ID = ""  # Put your student ID string here, e.g. "20241234"

# --- Part A: Personalized Hand Trace (fill in from your own student ID) ---
# Let d1, d2, d3, d4 be the last 4 digits of STUDENT_ID.
# Insert the 6 priorities IN ORDER into an empty 0-indexed min-heap via sift-up:
#   keys = [40 + d1, 20 + d2, 35 + d3, 10 + d4, 25 + d1, 15 + d2]
#
# 1. Record the final 6-element heap list after all 6 insertions:
PART_A_HEAP_AFTER_INSERTS = []
# 2. Perform TWO consecutive extract_min() calls on that heap.
#    Record the two returned minimum values and the remaining 4-element heap list:
PART_A_FIRST_MIN = -1
PART_A_SECOND_MIN = -1
PART_A_HEAP_AFTER_TWO_POPS = []


# --- Part B: MinHeap & Priority Queue Variations ---

class MinHeap:
    """Array-backed 0-indexed binary min-heap built from scratch (no heapq here)."""

    def __init__(self):
        self.h = []

    def size(self):
        # TODO: return current number of stored elements
        return -1

    def peek(self):
        """Return minimum element without removing it; raise IndexError if empty."""
        # TODO: write your code here
        return -999999

    def push(self, val):
        """Insert val and sift up to maintain min-heap invariant."""
        # TODO: write your code here
        return None

    def pop_min(self):
        """Remove and return minimum element (sift down); raise IndexError if empty."""
        # TODO: write your code here
        return -999999


def heapsort_descending(nums):
    """Return a NEW list sorted in descending order using MinHeap or heapq (no sorted()/.sort())."""
    # TODO: write your code here
    return [-999999]


def kth_largest_reading(nums, k):
    """Return the k-th largest integer (1-indexed) in nums using a min-heap of size at most k.

    Return None if k < 1 or k > len(nums).
    """
    # TODO: write your code here
    return -999999


# --- Part C: Controller Alarm Dispatcher ---

def schedule_controller_alarms(events):
    """Process a list of events: ["PUSH", priority_int, name_str] or ["POP"].

    Use heapq with (priority, seq, name) tuples so ties dispatch in FIFO arrival order.
    Ignore ["POP"] when the queue is empty. Return list of dispatched alarm names.
    """
    # TODO: write your code here
    return None
