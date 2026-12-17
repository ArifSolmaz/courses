# ==============================================================================
# DSA Week 6 Assignment — Starter File (Python 3, Week 1–6 features only)
# Allowed: None, is None / is not None, default parameter next_node=None.
# Do NOT use Python lists as the internal container for Part B linked logic.
# ==============================================================================

# --- PART A: Fill in your Student ID and your hand-traced results ---
STUDENT_ID = ""
PART_A_FINAL_VALUES = []
PART_A_HOP_COUNT_TO_LAST = -1


class Node:
    def __init__(self, val, next_node=None):
        self.val = val
        self.next = next_node


# --- PART B: Implement these three pointer functions ---
def find_waypoint(head, target):
    """Return [index, val] of first node matching target, or [-1, None] if missing."""
    # TODO: Traverse with cur = head and step counter idx = 0
    return [-99, -99]


def insert_before_target(head, target, new_val):
    """Insert Node(new_val) before first node with val == target; return updated head."""
    # TODO: Handle empty list, head match, or walk with prev until prev.next.val == target
    return None


def remove_out_of_bounds(head, min_v, max_v):
    """Remove ALL nodes where val < min_v or val > max_v; return surviving head."""
    # TODO: First advance head while head is out of bounds, then filter interior/tail
    return Node(-999)


# --- PART C: Mobile Robot Editable Waypoint Path ---
WAYPOINTS_W6 = [105, 112, 999, 120, 128, -5, 135, 142]


def update_robot_route(waypoints_list, min_valid, max_valid, detour_after, detour_val):
    """Build chain from waypoints_list, drop out-of-range stops, splice detour_val after detour_after, return Python list."""
    # TODO: Build Node chain, call remove_out_of_bounds, insert detour after detour_after if present, return list
    return [-999]
