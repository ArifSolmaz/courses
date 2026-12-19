# ==============================================================================
# DSA Week 6 Assignment — Starter File (Python 3, Week 1–6 features only)
# Allowed: None, is None / is not None, default parameter next_node=None.
# ==============================================================================

# --- PART A (40 pts): Fill in your Student ID and hand-traced results ---
STUDENT_ID = ""
PART_A_FINAL_VALUES = []
PART_A_HOP_COUNT_TO_LAST = -1


class Node:
    def __init__(self, val, next_node=None):
        self.val = val
        self.next = next_node


# --- PART B (60 pts): Implement this one core function ---
def find_waypoint(head, target):
    """Return [index, val] of first node matching target, or [-1, None] if missing."""
    # TODO: Traverse with cur = head and step counter idx = 0
    return [-99, -99]


# --- PART C (Optional bonus, up to +10 pts; total capped at 100) ---
def insert_before_target(head, target, new_val):
    """Optional bonus helper: insert Node(new_val) before target; return head."""
    return None


def remove_out_of_bounds(head, min_v, max_v):
    """Optional bonus helper: remove nodes outside [min_v, max_v]; return head."""
    return Node(-999)


WAYPOINTS_W6 = [105, 112, 999, 120, 128, -5, 135, 142]


def update_robot_route(waypoints_list, min_valid, max_valid, detour_after, detour_val):
    """Optional bonus: filter stops, splice detour after detour_after, return list."""
    return [-999]
