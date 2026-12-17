# Week 8 Assignment — Starter File (Hash Tables, dict, set, ord)
# Allowed Python constructs: Weeks 1-8 only (dict, set, in, ord(), string char loop).
# Do NOT use tuples, list/dict comprehensions, sorted(), sum(), min(), max().

STUDENT_ID = ""  # Put your student ID string here, e.g. "20241234"

# --- Part A: Personalized Hand Trace (fill in from your own student ID) ---
# Let d1, d2, d3, d4 be the last 4 digits of STUDENT_ID.
# Insert the 5 keys IN ORDER: keys = [7 + d1, 14 + d2, 21 + d1, 8 + d3, 15 + d4]
# Hash function: h(k) = k % 7  into a table of capacity m = 7 (slots 0..6):
#
# 1. With Chaining into 7 bucket lists, which bucket list equals buckets[(7 + d1) % 7]
#    at the end? Record that bucket's final list of keys in order of insertion:
PART_A_CHAIN_BUCKET = []         # list of ints in bucket [(7 + d1) % 7] after all 5 inserts
# 2. With Linear Probing (starting empty [None]*7, step (idx + 1) % 7, NO tombstones):
#    Record the final 7-slot list and total probes needed when searching for key (21 + d1):
PART_A_PROBE_SLOTS = []          # 7-element list of ints and/or None
PART_A_SEARCH_PROBES = -1        # integer probe count to find (21 + d1) in PART_A_PROBE_SLOTS


# --- Part B: Core Hash & Dict/Set Functions ---

def has_duplicate_can_id(ids):
    """Return True if any CAN-bus integer ID appears more than once in ids, else False.

    Use a set for O(n) average time (do not use nested loops or sorting).
    """
    # TODO: write your code here
    return None


def invert_unique_handlers(id_to_handler):
    """Given a dict mapping CAN_id -> handler_name (all handler names distinct),
    return a NEW dict mapping handler_name -> CAN_id.
    Remember: iterate keys with `for k in id_to_handler:` (do not use tuple unpacking).
    """
    # TODO: write your code here
    return None


class LinearProbeTable:
    """Open-addressing hash table supporting insert and search ONLY (no tombstones)."""

    def __init__(self, cap):
        self.cap = cap
        self.slots = [None] * cap

    def put(self, key):
        """Insert integer key using h(k) = key % self.cap and linear probing.

        Ignore duplicate if key is already stored; raise ValueError if table is full.
        Return the slot index where key is stored.
        """
        # TODO: write your code here
        return -1

    def search(self, key):
        """Search for integer key starting at key % self.cap, stopping early on None.

        Return a 2-element list [found_bool, probes_checked] (NO tuple!).
        """
        # TODO: write your code here
        return [None, -1]


# --- Part C: CAN-Bus Error & Known-ID Log Analysis ---

def analyze_can_log(frames, known_ids):
    """Analyze a list of [can_id_int, status_str] entries against allowed set/dict known_ids.

    Return a dict with keys:
      "error_counts": dict mapping can_id_int -> count of frames where status == "ERR"
      "unknown_ids":  list of distinct can_id_int values NOT in known_ids (order of first sighting)
    """
    # TODO: write your code here
    return None
