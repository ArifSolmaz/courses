# ==============================================================================
# DSA Week 5 Assignment — Starter File (Python 3, Week 1–5 features only)
# Allowed: class/__init__/self, [0]*n, %, deque, raise IndexError.
# Do NOT use 'in', string loops, slicing, or break.
# ==============================================================================
from collections import deque

# --- PART A (40 pts): Fill in your Student ID and hand-traced results ---
STUDENT_ID = ""
PART_A_POP_SEQUENCE = []
PART_A_STACK_LEFT = []
PART_A_DEQUE_OUT = []


# --- PART B (60 pts): Implement this one core function ---
def drain_until_stop(cmd_deque):
    """Pop left from cmd_deque until empty or 'STOP' (discard 'STOP', keep trailing)."""
    # TODO: Execute without using break (use a boolean flag in while condition)
    return ["UNIMPLEMENTED"]


# --- PART C (Optional bonus, up to +10 pts; total capped at 100) ---
def evaluate_rpn(tokens):
    """Optional bonus helper: evaluate integer RPN tokens supporting '+', '-', '*'."""
    # TODO (optional bonus)
    return -999


class CommandRingQueue:
    """Optional bonus helper: fixed-capacity FIFO queue with refuse-when-full policy."""

    def __init__(self, cap):
        self.cap = cap

    def enqueue(self, cmd):
        return None

    def dequeue(self):
        return None

    def size(self):
        return -1


CNC_FLOW_W5 = [20, 40, 60, 80, 100, 60, 80, 120]


def smooth_distance_stream(samples, cap):
    """Optional bonus: overwrite ring buffer; return average after each sample."""
    # TODO (optional bonus)
    return [-1.0]
