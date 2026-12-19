# Week 11 Assignment — Starter File (Graphs & BFS Core + Optional Dijkstra Bonus)
# Allowed Python constructs: Weeks 1-11 only (deque, heapq, dict, set, tuple, float("inf")).
# Do NOT use list/dict comprehensions, sorted(), .sort(), sum(), min(), max().
from collections import deque
import heapq

STUDENT_ID = ""  # Put your student ID string here, e.g. "20241234"

# --- Part A: Personalized BFS Hand Trace (40 pts) ---
# Let d1, d2, d3, d4 be the last 4 digits of STUDENT_ID.
# Undirected 5-node graph on vertices 0..4:
#   Base edges: (0, 1), (1, 2), (2, 3), (3, 4)
#   Plus 1 shortcut edge from d2 % 3:
#     0 -> (0, 2)
#     1 -> (1, 3)
#     2 -> (2, 4)
# Sort each neighbor list adj[u] ascending.
#   start = d1 % 5
#   goal  = (start + 2 + (d3 % 2)) % 5
#
# Trace BFS from start using a FIFO deque (marking visited on enqueue):
PART_A_BFS_ORDER = []       # 20 pts: pop order of all 5 nodes
PART_A_DIST_TO_GOAL = -1    # 10 pts: minimum number of edges start -> goal
PART_A_SHORTEST_PATH = []   # 10 pts: shortest path list [start, ..., goal]


# --- Part B: Core Function (60 pts) ---

def bfs_reachable_count(adj, start):
    """Return how many vertices are reachable from start (including start).

    Use collections.deque and a visited set. Return 0 if start not in adj.
    """
    # TODO: write your code here (about 12 lines)
    return -1


# --- Part C: Optional Bonus (+10 pts, total capped at 100) ---

def route_agv_with_cost(nodes, directed_edges, start, goal):
    """Optional bonus: run Dijkstra with heapq on weighted directed triples [u, v, weight].

    Return (min_cost, path_list) from start to goal, or (-1, []) if unreachable.
    """
    # TODO (optional bonus): write your code here
    return (-999, [])
