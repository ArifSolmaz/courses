# Week 11 Assignment — Starter File (Graphs, BFS, DFS, Dijkstra)
# Allowed Python constructs: Weeks 1-11 only (deque, heapq, dict, set, tuple, float("inf")).
# Do NOT use list/dict comprehensions, sorted(), .sort(), sum(), min(), max().
from collections import deque
import heapq

STUDENT_ID = ""  # Put your student ID string here, e.g. "20241234"

# --- Part A: Personalized Hand Trace (fill in from your own student ID) ---
# Let d1, d2, d3, d4 be the last 4 digits of STUDENT_ID.
# Directed graph on nodes 0..4 with fixed edges: 1->3 (w=8), 3->4 (w=2), 1->4 (w=11)
# and personalized weights:
#   w01 = 2 + (d1 % 4)
#   w02 = 6 + (d2 % 5)
#   w12 = 1 + (d3 % 3)
#   w24 = 3 + (d4 % 4)
# Underlying sorted neighbor lists for BFS from 0:
#   {0: [1, 2], 1: [2, 3, 4], 2: [4], 3: [4], 4: []}
#
# 1. Record BFS node visit order list and minimum edge count 0 -> 4:
PART_A_BFS_ORDER = []
PART_A_MIN_HOPS = -1
# 2. Record Dijkstra's shortest total cost dist[4] and cheapest path list from 0 -> 4:
PART_A_DIJKSTRA_DIST_4 = -1
PART_A_DIJKSTRA_PATH_4 = []


# --- Part B: Components, Unweighted Shortest Path, Weighted Grid ---

def count_connected_components(n, edges):
    """Return number of connected components in undirected graph on vertices 0..n-1."""
    # TODO: write your code here
    return -1


def bfs_shortest_path(adj, start, goal):
    """Return shortest unweighted path list [start, ..., goal], or [] if unreachable."""
    # TODO: write your code here
    return [-999]


def weighted_grid_min_cost(cost_grid):
    """Return minimum 4-directional travel cost from (0,0) to (R-1,C-1), or -1 if blocked.

    Cells equal to 0 are walls; start cell (0,0) has initial cost 0; every move into
    passable neighbor (nr, nc) adds cost_grid[nr][nc]. Return -1 if start or goal is 0.
    """
    # TODO: write your code here
    return -999


# --- Part C: Warehouse Weighted Corridor Router ---

def route_agv_with_cost(nodes, directed_edges, start, goal):
    """Run Dijkstra with heapq on weighted directed triples [u, v, weight].

    Return (min_cost, path_list) from start to goal, or (-1, []) if unreachable.
    """
    # TODO: write your code here
    return (-999, [])
