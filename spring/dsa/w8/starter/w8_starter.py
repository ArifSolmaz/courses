# Week 8 Assignment — Starter File (Hash Tables, dict, set)
# Allowed Python constructs: Weeks 1-8 only (no tuples, comprehensions, sorted, sum, min, max).

STUDENT_ID = ""

# --- Part A (40 pts): Chaining trace from last 4 digits d1, d2, d3, d4 ---
# keys = [7 + d1, 14 + d2, 21 + d1, 8 + d3, 15 + d4], capacity m = 7, h(k) = k % 7
PART_A_BUCKET_INDEX = -1     # (7 + d1) % 7
PART_A_CHAIN_BUCKET = []     # final list of keys in bucket PART_A_BUCKET_INDEX


# --- Part B (60 pts): One core function using set ---
def has_duplicate_can_id(ids):
    """Return True if any CAN-bus ID appears more than once, else False."""
    # TODO: Use a set for O(n) average time (no nested loops or sorting)
    return None


# --- Part C (Optional bonus, up to +10 pts; total capped at 100) ---
def invert_unique_handlers(id_to_handler):
    """Optional bonus helper: invert a dict with unique values."""
    return None


class LinearProbeTable:
    """Optional bonus helper: linear probing table (insert and search only)."""

    def __init__(self, cap):
        self.cap = cap
        self.slots = [None] * cap

    def put(self, key):
        return -1

    def search(self, key):
        return [None, -1]


def analyze_can_log(frames, known_ids):
    """Optional bonus: return {'error_counts': dict, 'unknown_ids': list}."""
    return None
