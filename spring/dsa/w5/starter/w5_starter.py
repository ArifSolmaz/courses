# ==============================================================================
# DSA Week 5 Assignment — Starter File (Python 3, Week 1–5 features only)
# Allowed: class/__init__/self, [0]*n, %, deque, raise IndexError.
# Do NOT use 'in', string loops, slicing, or break.
# ==============================================================================
from collections import deque

# --- PART A: Fill in your Student ID and your hand-traced results ---
STUDENT_ID = ""
PART_A_POP_SEQUENCE = []
PART_A_STACK_LEFT = []
PART_A_RING_BUF = []
PART_A_RING_HEAD = -1


# --- PART B: Implement these functions / classes ---
def evaluate_rpn(tokens):
    """Evaluate integer RPN token list supporting '+', '-', '*' using a stack."""
    # TODO: Return None if len(tokens) == 0, else integer result
    return -999


class CommandRingQueue:
    """Fixed-capacity FIFO queue with refuse-when-full policy."""

    def __init__(self, cap):
        # TODO: Initialize buf = [0] * cap, cap, head, tail, count
        self.cap = cap

    def enqueue(self, cmd):
        """Return False if full without overwriting; otherwise store cmd and return True."""
        # TODO: Guard count == cap first
        return None

    def dequeue(self):
        """Raise IndexError if empty; otherwise remove and return oldest command."""
        # TODO: Raise IndexError if count == 0, else wrap head % cap
        return None

    def size(self):
        """Return active count of queued commands."""
        return -1


def drain_until_stop(cmd_deque):
    """Pop left from cmd_deque until empty or 'STOP' (discard 'STOP', keep trailing)."""
    # TODO: Execute without using break (use a boolean flag in while condition)
    return ["UNIMPLEMENTED"]


# --- PART C: Ultrasonic Distance Stream Through Overwrite Moving-Average Ring ---
CNC_FLOW_W5 = [20, 40, 60, 80, 100, 60, 80, 120]


def smooth_distance_stream(samples, cap):
    """Feed samples into cap-sized overwrite ring buffer; return average after each sample."""
    # TODO: Return [] if cap < 1; average ONLY active count samples after each push
    return [-1.0]
