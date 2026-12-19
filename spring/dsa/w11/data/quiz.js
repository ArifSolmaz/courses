window.DSA_QUIZ_W11 = [
  {
    id: "w11-q1",
    extra: true,
    week: 11,
    clo: "CLO6",
    difficulty: "easy",
    type: "mcq",
    prompt: "A factory AGV track connects 80 stations, and each station only connects to at most 3 neighboring stations (`V = 80, E = 110`). Which graph representation saves memory and loops faster over neighbors?",
    options: [
      "Adjacency list (dictionary or list of neighbor lists), storing O(V + E) space",
      "Adjacency matrix (`80 x 80` grid), because sparse graphs have mostly 1s",
      "A single binary heap storing vertices only without edges",
      "An unweighted FIFO queue storing every cell coordinate once"
    ],
    answer: 0,
    misconceptions: {
      "1": "A sparse graph's `V x V` matrix is mostly zeros (6,400 entries vs ~220 entries) and scanning neighbors still takes O(V).",
      "2": "A heap orders items by priority; it does not store graph connectivity edges.",
      "3": "A queue is a traversal frontier structure, not a persistent graph representation."
    },
    hint: "Compare O(V + E) for sparse connections vs O(V^2) when most vertex pairs have no edge.",
    explain: "An adjacency list stores only the existing edges in O(V + E) space and iterates over `adj[u]` in O(degree(u)) time."
  },
  {
    id: "w11-q2",
    extra: true,
    week: 11,
    clo: "CLO2",
    difficulty: "easy",
    type: "mcq",
    prompt: "Given an adjacency matrix `mat` of size `V x V`, what is the time cost to check whether a direct edge `(u, v)` exists vs listing ALL neighbors of `u`?",
    options: [
      "Check `(u, v)`: O(1) — list all neighbors of `u`: O(V)",
      "Check `(u, v)`: O(V) — list all neighbors of `u`: O(1)",
      "Both operations cost O(1)",
      "Both operations cost O(E)"
    ],
    answer: 0,
    misconceptions: {
      "1": "Reading `mat[u][v]` is direct array indexing in O(1), while finding neighbors requires scanning row `u` across all `V` columns.",
      "2": "Listing all neighbors of `u` must inspect all `V` entries in row `u` to see which columns are nonzero.",
      "3": "Adjacency matrix operations depend on row/column indexing (`1` or `V`), not `E`."
    },
    hint: "Think about reading one matrix slot `mat[u][v]` compared with scanning all columns in row `mat[u]`.",
    explain: "Matrix lookup `mat[u][v]` is O(1), whereas finding every neighbor of `u` scans all `V` columns in row `u` in O(V)."
  },
  {
    id: "w11-q3",
    week: 11,
    clo: "CLO1",
    difficulty: "easy",
    type: "numeric",
    prompt: "An UNDIRECTED graph has `V = 5` vertices and `E = 4` edges: `(0,1), (0,2), (1,3), (2,4)`. What is the sum of the lengths of all lists inside `adj` (`len(adj[0]) + len(adj[1]) + ... + len(adj[4])`)?",
    answer: 8,
    hint: "Each undirected edge `(u, v)` adds `v` to `adj[u]` AND `u` to `adj[v]`.",
    explain: "By the handshaking lemma for undirected adjacency lists, every edge is stored twice, so the total neighbor entries equal `2 * E = 8`."
  },
  {
    id: "w11-q4",
    week: 11,
    clo: "CLO6",
    difficulty: "easy",
    type: "mcq",
    prompt: "Which core data structure turns BFS from an unordered walk into a level-by-level breadth-first search?",
    options: [
      "A FIFO queue (`collections.deque` with `append` and `popleft`)",
      "A LIFO stack (`list` with `append` and `pop`)",
      "A binary search tree ordered by vertex ID",
      "A static unsorted tuple"
    ],
    answer: 0,
    misconceptions: {
      "1": "A LIFO stack dives deep down the latest neighbor first — that produces DFS, not BFS!",
      "2": "BFS processes vertices in discovery wave order (FIFO), not sorted ID order.",
      "3": "Tuples are immutable and cannot push/pop frontier nodes dynamically."
    },
    hint: "Wait in line: vertices discovered at distance `d` must ALL be expanded before vertices at distance `d + 1`.",
    explain: "FIFO queuing (`append` at back, `popleft` at front in O(1)) processes distance `0`, then all distance `1`, then distance `2`, etc."
  },
  {
    id: "w11-q5",
    week: 11,
    clo: "CLO1",
    difficulty: "medium",
    type: "output",
    prompt: "Trace BFS starting at `0` using `collections.deque` (`adj` neighbors in listed ascending order). What does this print?",
    code: "from collections import deque\nadj = {0: [1, 2], 1: [0, 3], 2: [0, 3], 3: [1, 2, 4], 4: [3]}\nq = deque([0])\nvisited = {0}\norder = []\nwhile len(q) > 0:\n    u = q.popleft()\n    order.append(u)\n    for v in adj[u]:\n        if v not in visited:\n            visited.add(v)\n            q.append(v)\nprint(order)",
    answer: "[0, 1, 2, 3, 4]",
    verify: { mode: "stdout" },
    hint: "At node 0, enqueue 1 and 2 (`visited = {0, 1, 2}`). Next pop 1 (enqueue 3 -> `visited = {0, 1, 2, 3}`), then pop 2 (neighbor 3 already in `visited`!), then pop 3 (enqueue 4).",
    explain: "BFS marks neighbors visited AT ENQUEUE TIME, preventing node 3 from entering the queue twice."
  },
  {
    id: "w11-q6",
    week: 11,
    clo: "CLO2",
    difficulty: "medium",
    type: "mcq",
    prompt: "Why must BFS mark `visited.add(v)` RIGHT WHEN ENQUEUING `v` (instead of waiting until `v` is popped from `q`)?",
    options: [
      "Without marking at enqueue time, two earlier parents can both enqueue `v`, causing duplicate work and blowing up queue size",
      "Because Python sets raise `KeyError` if added after `popleft()`",
      "To convert BFS into Depth-First Search automatically",
      "Wait until popleft gives O(log V) instead of O(V + E)"
    ],
    answer: 0,
    misconceptions: {
      "1": "`set.add()` works regardless of when it is called; the bug is algorithmic duplication.",
      "2": "BFS vs DFS depends on queue vs stack, not when `visited` is updated.",
      "3": "Postponing `visited.add` makes runtime strictly worse (repeated expansions), never O(log V)."
    },
    hint: "Look at a diamond graph `0 -> 1`, `0 -> 2`, and `1 -> 3`, `2 -> 3`: what happens when `1` checks `3` if `2` hasn't popped yet?",
    explain: "In a diamond graph both `1` and `2` see `3` unvisited if `3` isn't marked on discovery, putting `3` in the queue multiple times (exponentially in deep grids!)."
  },
  {
    id: "w11-q7",
    week: 11,
    clo: "CLO1",
    difficulty: "medium",
    type: "trace",
    prompt: "On an unweighted graph `adj = {0: [1, 2], 1: [0, 3], 2: [0, 4], 3: [1, 4], 4: [2, 3, 5], 5: [4]}`, what is the shortest-path edge count (BFS distance) from `0` to `5`?",
    answer: "3",
    hint: "Distance 0: {0}. Distance 1: {1, 2}. Distance 2: {3, 4}. From 4 we reach...",
    explain: "One shortest path is `0 -> 2 -> 4 -> 5`, which uses 3 edges (dist[5] = 3)."
  },
  {
    id: "w11-q8",
    week: 11,
    clo: "CLO6",
    difficulty: "medium",
    type: "mcq",
    prompt: "An AGV warehouse grid has ONLY unit-cost moves (`1` second per cell, `0` = wall). Which statement compares BFS and DFS accurately?",
    options: [
      "BFS is guaranteed to find a minimum-step path to the goal; DFS may reach the goal via a much longer winding detour first",
      "Both BFS and DFS always find the shortest path on unweighted grids",
      "DFS is always O(V^2) while BFS is O(1)",
      "DFS requires negative edge weights to terminate"
    ],
    answer: 0,
    misconceptions: {
      "1": "DFS follows one branch as deep as possible; the first path it finds to the target need not be shortest.",
      "2": "Both standard BFS and DFS run in O(V + E) when tracking `visited`.",
      "3": "DFS uses a `visited` set to terminate cleanly on cyclic unweighted/positive graphs."
    },
    hint: "Which search explores all paths of length `k` before touching any cell at distance `k + 1`?",
    explain: "BFS explores strictly in non-decreasing edge distance order, guaranteeing the first visit to `goal` on an unweighted graph is shortest."
  },
  {
    id: "w11-q9",
    extra: true,
    week: 11,
    clo: "CLO1",
    difficulty: "medium",
    type: "output",
    prompt: "Trace RECURSIVE DFS on this directed graph (`0 -> [1, 2]`, `1 -> [3]`, `2 -> [3]`). What does `print(order)` output?",
    code: "adj = {0: [1, 2], 1: [3], 2: [3], 3: []}\nvisited = set()\norder = []\ndef dfs(u):\n    visited.add(u)\n    order.append(u)\n    for v in adj[u]:\n        if v not in visited:\n            dfs(v)\ndfs(0)\nprint(order)",
    answer: "[0, 1, 3, 2]",
    verify: { mode: "stdout" },
    hint: "dfs(0) recurses into 1 BEFORE looping to 2; dfs(1) recurses into 3; then control unwinds back to dfs(0)'s loop and visits 2.",
    explain: "Recursion goes deep along `0 -> 1 -> 3`, backtracks to `0`, and finally visits `2` (skipping already-visited `3`)."
  },
  {
    id: "w11-q10",
    week: 11,
    clo: "CLO7",
    difficulty: "medium",
    type: "bug",
    prompt: "Look at the BFS function below on a graph that CONTAINS A CYCLE (`0-1-2-0`). Why does the loop never stop or re-visit nodes forever?\n```python\nq = deque([0])\nwhile len(q) > 0:\n    u = q.popleft()\n    for v in adj[u]:\n        q.append(v)\n```",
    options: [
      "There is NO `visited` set tracking already-discovered vertices, so cycle edges re-enqueue nodes endlessly",
      "`deque.popleft()` does not remove `u` from `q`",
      "`for v in adj[u]` loops over all nodes in the entire graph instead of neighbors",
      "`len(q)` should be compared with `0` using `<`"
    ],
    answer: 0,
    misconceptions: {
      "1": "`popleft()` does remove and return the front element.",
      "2": "`adj[u]` holds only the neighbors of `u`.",
      "3": "`len(q) > 0` is the standard non-empty loop condition."
    },
    hint: "When `0` pushes `1`, `1` sees neighbor `0` again! What stops `1` from pushing `0` back into `q`?",
    explain: "Graphs (unlike trees) can have cycles! Without `if v not in visited:`, every edge `(u, v)` cycles nodes back into the queue indefinitely."
  },
  {
    id: "w11-q11",
    week: 11,
    clo: "CLO1",
    difficulty: "medium",
    type: "trace",
    prompt: "Iterative DFS uses a LIFO Python `list` stack on `adj = {0: [1, 2], 1: [3], 2: [4], 3: [], 4: []}`: `stack = [0]`, and when `u` is popped (if unvisited), neighbors in `adj[u]` are pushed in list order `[1, 2]` -> so `2` sits on top of `1`. Write the EXACT `pop` order list `[a, b, c, d, e]`:",
    answer: "[0, 2, 4, 1, 3]",
    hint: "Pop 0 -> push 1, then push 2 (stack=[1, 2]). Next pop is the LAST pushed item (top = 2)!",
    explain: "LIFO stack pops the most recently pushed neighbor first (`2 -> 4`), then backtracks to `1 -> 3` -> `[0, 2, 4, 1, 3]`."
  },
  {
    id: "w11-q12",
    week: 11,
    clo: "CLO6",
    difficulty: "hard",
    type: "mcq",
    prompt: "In BFS shortest-path reconstruction (`parent = {start: None}`), once `goal` is reached, how do you build the path from `start` to `goal`?",
    options: [
      "Walk backwards `cur = goal`, `cur = parent[cur]` until `cur is None`, appending nodes then reversing the list (`path[::-1]`)",
      "Loop `for k in visited:` and return `list(visited)`",
      "Return the entire `deque` contents at the moment `goal` is found",
      "Scan `parent.values()` in dictionary key order"
    ],
    answer: 0,
    misconceptions: {
      "1": "`visited` contains explored side-branches too (and sets have no guaranteed path order).",
      "2": "The `deque` holds frontier candidates, not the ancestral chain of parents.",
      "3": "`parent` stores back-pointers for every reached vertex, including dead ends off the shortest path."
    },
    hint: "Follow back-pointers from `goal` up to `start`, then flip direction.",
    explain: "Following `parent[cur]` walks from `goal` back to `start` along the unique BFS parent chain; reversing via `path[::-1]` puts `start` first and `goal` last."
  },
  {
    id: "w11-q13",
    week: 11,
    clo: "CLO2",
    difficulty: "easy",
    type: "mcq",
    prompt: "When treating a `R x C` warehouse floor grid as an implicit graph (up/down/left/right moves, ignoring walls), why don't we need to build a separate `adj` dictionary beforehand?",
    options: [
      "Each cell `(r, c)` has at most 4 neighbors computed directly in O(1) via offsets `[(-1,0), (1,0), (0,-1), (0,1)]`",
      "Grids have zero edges (`E = 0`) so BFS never uses neighbors",
      "Python's `set` automatically generates 4-neighbor links",
      "Grids are always weighted directed trees"
    ],
    answer: 0,
    misconceptions: {
      "1": "Valid adjacent passable cells form edges dynamically; there can be up to `~2*R*C` edges.",
      "2": "Sets track visited `(r, c)` tuples; they do not synthesize grid geometry.",
      "3": "Grids normally contain 4-cell cycles and undirected orthogonal moves."
    },
    hint: "Think about how `(r + dr, c + dc)` finds neighbors on demand without storing an explicit list.",
    explain: "Checking bounds (`0 <= nr < R and 0 <= nc < C`) and `grid[nr][nc] != wall` generates a cell's neighbors directly in O(1) without extra edge memory."
  },
  {
    id: "w11-q14",
    week: 11,
    clo: "CLO2",
    difficulty: "medium",
    type: "mcq",
    prompt: "What is the time complexity of BFS or DFS on a connected graph stored as an adjacency list with `V` vertices and `E` edges?",
    options: [
      "O(V + E)",
      "O(V * E)",
      "O(V^2 log V)",
      "O(log E)"
    ],
    answer: 0,
    misconceptions: {
      "1": "Each vertex is expanded once (`O(V)`) and each edge is inspected at most once (directed) or twice (undirected) (`O(E)`), so additive `O(V + E)`, NOT multiplicative!",
      "2": "Adjacency-list BFS/DFS does NOT scan all vertices per edge.",
      "3": "Every reachable vertex/edge must be visited at least once, taking linear O(V + E) time."
    },
    hint: "Each vertex enters the queue/stack at most once, and each adjacency list `adj[u]` is scanned once.",
    explain: "With O(1) `visited` lookup in a `set`, BFS/DFS visits each vertex once and traverses each edge once (twice if undirected): O(V + E)."
  },
  {
    id: "w11-q15",
    extra: true,
    week: 11,
    clo: "CLO6",
    difficulty: "easy",
    type: "mcq",
    prompt: "Why does plain BFS FAIL to find the cheapest-time path on a weighted warehouse floor where wet tiles cost `5` seconds and dry tiles cost `1` second?",
    options: [
      "BFS minimizes the NUMBER OF EDGES (hops), so it picks a 2-hop heavy path (`5 + 5 = 10`) over a 4-hop light path (`1 + 1 + 1 + 1 = 4`)",
      "BFS refuses to run when edges have integers attached",
      "BFS always chooses the heaviest edge first",
      "A `deque` cannot hold vertex numbers"
    ],
    answer: 0,
    misconceptions: {
      "1": "Code can ignore weights and still run BFS — the problem is that minimum hop count != minimum total weight.",
      "2": "BFS inspects neighbors in queue order regardless of weight values.",
      "3": "`deque` stores any Python object; it just lacks priority ordering by cumulative path cost."
    },
    hint: "Compare a 1-edge path of weight `10` with a 3-edge path of weights `1 + 1 + 1 = 3`.",
    explain: "BFS finds minimum edge count, whereas Dijkstra's algorithm uses a min-heap priority queue to always expand the vertex with smallest cumulative weight `dist`."
  },
  {
    id: "w11-q16",
    extra: true,
    week: 11,
    clo: "CLO1",
    difficulty: "medium",
    type: "numeric",
    prompt: "Weighted directed graph from node `0` to `3`: `0 -> 1 (cost 2)`, `0 -> 2 (cost 8)`, `1 -> 2 (cost 3)`, `1 -> 3 (cost 9)`, `2 -> 3 (cost 2)`. What is Dijkstra's shortest total cost `dist[3]` from source `0`?",
    answer: 7,
    hint: "Step 1: settle 0 (dist: 1->2, 2->8). Step 2: pop min 1 (dist 2): relax `2` down from `8` to `2+3=5` and `3` to `2+9=11`. Step 3: pop min 2 (dist 5): relax `3` to...",
    explain: "The shortest weighted path is `0 -> 1 -> 2 -> 3` with total weight `2 + 3 + 2 = 7`."
  },
  {
    id: "w11-q17",
    extra: true,
    week: 11,
    clo: "CLO6",
    difficulty: "medium",
    type: "mcq",
    prompt: "In Python's `heapq`-based Dijkstra implementation, why do we keep an `if d > dist[u]: continue` (or `if d != dist[u]:`) guard right after `d, u = heapq.heappop(pq)`?",
    options: [
      "Because relaxing `v` twice pushes a newer, smaller `(new_d, v)` pair without deleting the older, larger `(old_d, v)` pair already inside `pq`",
      "Because `heapq.heappop` pops the LARGEST element instead of the smallest",
      "Because `float('inf')` is smaller than `0` in Python",
      "Because negative edge weights are pushed onto `pq`"
    ],
    answer: 0,
    misconceptions: {
      "1": "`heapq` is always a min-heap (smallest first).",
      "2": "`float('inf')` is strictly greater than every finite integer or float.",
      "3": "Dijkstra assumes non-negative edge weights (`>= 0`); stale entries happen due to lazy updates in `heapq`."
    },
    hint: "`heapq` has no O(log V) decrease-key operation, so we simply push the improved distance and skip the outdated entry when popped later.",
    explain: "Lazy-deletion in `heapq` skips outdated tuple `(d, u)` entries whenever a strictly better distance `dist[u]` has already been finalized and expanded."
  },
  {
    id: "w11-q18",
    extra: true,
    week: 11,
    clo: "CLO2",
    difficulty: "hard",
    type: "mcq",
    prompt: "What happens if an edge has a NEGATIVE weight (say `-10`), and why does Dijkstra's greedy settlement step break?",
    options: [
      "Once Dijkstra pops and settles vertex `u` as final, a later negative edge could discover an even cheaper path into `u` AFTER `u`'s neighbors were already relaxed",
      "`float('inf') + (-10)` raises `ValueError` in Python",
      "`heapq` cannot compare negative numbers inside tuples",
      "Negative weights make DFS faster than BFS"
    ],
    answer: 0,
    misconceptions: {
      "1": "`float('inf') + (-10)` evaluates fine in Python.",
      "2": "`heapq` compares negative numbers cleanly without error.",
      "3": "DFS does not solve shortest weighted paths either."
    },
    hint: "Dijkstra assumes once vertex `u` is popped at minimum `dist[u]`, NO future path through unvisited nodes can lower `dist[u]` because future weights are `>= 0`.",
    explain: "Dijkstra relies on non-negative weights (`w >= 0`) so extending any remaining frontier path only adds `>= 0`; a negative edge can undercut an already-settled vertex."
  },
  {
    id: "w11-q19",
    extra: true,
    week: 11,
    clo: "CLO6",
    difficulty: "easy",
    type: "output",
    prompt: "Why does `w11` use `float('inf')` for initial `dist[node]` values before relaxation? What does this print?",
    code: "d = float('inf')\ncand = 12\nprint(cand < d, cand + float('inf') == float('inf'))",
    answer: "True True",
    verify: { mode: "stdout" },
    hint: "Compare any finite number `12` with `float('inf')`.",
    explain: "`float('inf')` compares strictly greater than every finite number, so the very first finite `cand` always beats `float('inf')` cleanly without magic placeholder integers like `999999`."
  },
  {
    id: "w11-q20",
    extra: true,
    week: 11,
    clo: "CLO1",
    difficulty: "medium",
    type: "order",
    prompt: "Put the 4 core actions of ONE Dijkstra relaxation iteration (`heapq`) in exact execution order:",
    items: [
      "Pop `(d, u) = heapq.heappop(pq)` — lowest candidate distance first",
      "Skip stale entries if `d > dist[u]`",
      "For each neighbor `(v, w)` of `u`, compute `cand = d + w`",
      "If `cand < dist[v]`, set `dist[v] = cand` and push `(cand, v)` onto `pq`"
    ],
    answer: [0, 1, 2, 3],
    hint: "Pop first -> guard stale -> compute candidate cost -> update & push if strictly better.",
    explain: "Each Dijkstra step pops the minimum frontier candidate, drops stale duplicates, evaluates `d + w`, and updates/pushes improved distances."
  },
  {
    id: "w11-q21",
    extra: true,
    week: 11,
    clo: "CLO2",
    difficulty: "medium",
    type: "mcq",
    prompt: "With an adjacency list and Python's binary min-heap (`heapq`), what is the standard Big-O running time of Dijkstra's algorithm?",
    options: [
      "O((V + E) log V) — each edge triggers at most one O(log V) heap push",
      "O(V + E) linear time, identical to unweighted BFS",
      "O(V^3) always",
      "O(log V) regardless of graph size"
    ],
    answer: 0,
    misconceptions: {
      "1": "Heap push and pop cost O(log V) each, unlike BFS's O(1) `deque` operations.",
      "2": "`O((V + E) log V)` is much faster than `O(V^3)` on sparse graphs.",
      "3": "Every reachable vertex and edge must still be examined."
    },
    hint: "Think of BFS's `O(V + E)` work multiplied by `O(log V)` for heap operations (up to `E` pushes of size `<= E <= V^2`, and `log(V^2) = 2 log V`).",
    explain: "Maintaining the min-heap frontier adds an `O(log V)` factor per push/pop across `V` vertices and `E` relaxations: `O((V + E) log V)`."
  },
  {
    id: "w11-q22",
    extra: true,
    week: 11,
    clo: "CLO7",
    difficulty: "hard",
    type: "bug",
    prompt: "Spot the subtle Dijkstra initialization bug in this code for source `s = 0` on nodes `0..3`:\n```python\ndist = {0: 0, 1: 0, 2: 0, 3: 0}\npq = [(0, 0)]\n```",
    options: [
      "Non-source nodes start at distance `0` instead of `float('inf')`, so `cand < dist[v]` is NEVER true for positive weights!",
      "`pq` should start empty `[]` instead of `[(0, 0)]`",
      "`dist` must be a `set` instead of a `dict`",
      "Source node `0` must start at `float('inf')`"
    ],
    answer: 0,
    misconceptions: {
      "1": "`pq = [(0, s)]` is required to seed Dijkstra at source `s`.",
      "2": "`dist` maps each node ID to its numeric best distance, requiring a `dict` (or list indexed `0..V-1`).",
      "3": "Only non-source nodes start at infinity; the source starts at `dist[s] = 0`."
    },
    hint: "Check `cand = d + w` against `dist[v] = 0` when edge weight `w = 4`.",
    explain: "Because `cand = 0 + 4 = 4` is not `< 0`, initializing every distance to `0` freezes the relaxation check completely."
  },
  {
    id: "w11-q23",
    extra: true,
    week: 11,
    clo: "CLO6",
    difficulty: "medium",
    type: "mcq",
    prompt: "Match the three mechatronics navigation tasks to the right algorithm: (A) check whether a sensor node can reach power bus at all, (B) fewest grid hops for an AGV on uniform floor tiles, (C) fastest route across warehouse zones with travel times 1s, 3s, 8s:",
    options: [
      "(A) DFS or BFS · (B) BFS · (C) Dijkstra",
      "(A) Dijkstra · (B) DFS · (C) BFS",
      "(A) Binary Search · (B) Heapsort · (C) DFS",
      "(A) BFS · (B) Dijkstra · (C) Insertion Sort"
    ],
    answer: 0,
    misconceptions: {
      "1": "DFS is NOT guaranteed shortest hops on unweighted tiles, and BFS ignores differing zone travel times.",
      "2": "Binary search and sorting operate on arrays, not graph routing.",
      "3": "Dijkstra works for (B) at extra log factor, but DFS/Insertion Sort don't match (C)."
    },
    hint: "Reachability = DFS/BFS; unweighted shortest path = BFS; non-negative weighted shortest path = Dijkstra.",
    explain: "DFS or BFS checks reachability in O(V+E); BFS finds unweighted fewest steps in O(V+E); Dijkstra finds weighted shortest cost in O((V+E) log V)."
  },
  {
    id: "w11-q24",
    week: 11,
    clo: "CLO1",
    difficulty: "medium",
    type: "trace",
    prompt: "In an UNDIRECTED graph `adj = {0: [1, 2], 1: [0], 2: [0], 3: [4], 4: [3]}`, starting one BFS/DFS from vertex `0` leaves which sorted list of UNREACHABLE vertices (`[a, b]`)?",
    answer: "[3, 4]",
    hint: "Follow every edge from `0`: `{0, 1, 2}` form Component 1; `{3, 4}` have no edge connecting back to `{0, 1, 2}`.",
    explain: "Vertices `3` and `4` sit in a separate disconnected component, so any traversal started at `0` never visits `[3, 4]`."
  }
];
