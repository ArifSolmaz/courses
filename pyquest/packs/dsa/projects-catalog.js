// PyQuest Platform — DSA Semester Projects Public Catalog (12 Projects)
// Matches exact project numbering, titles, weekly steps, public practice samples,
// and # TODO starter skeletons from spring/dsa-14w/projects/*.html.
// PUBLIC REPOSITORY FILE: ZERO solutions, expected variant outputs, or hidden fault details.
(() => {
  "use strict";

  const deepFreeze = (obj) => {
    if (obj && typeof obj === "object" && !Object.isFrozen(obj)) {
      Object.freeze(obj);
      for (const k of Object.keys(obj)) deepFreeze(obj[k]);
    }
    return obj;
  };

  const IN_CLASS_SCHEDULE = "3 h / week: 1 h lecture · 1 h PyQuest CORE · 1 h project studio with random demos. Midterm week and Week 14: ~2 h of live presentations for everyone.";

  const PROJECTS = deepFreeze([
  {
    "slug": "robot-scheduler",
    "number": 1,
    "title": "Robot Task Scheduler",
    "course_id": "dsa",
    "summary": "Schedule autonomous workcell robot jobs by priority and arrival tick. REQUIRED CORE: plain list baseline, hash task index + lazy-cancel status flag, single binary min-heap + simple completion BST (insert & in-order filter), and unweighted zone BFS. OPTIONAL BONUS: pruned BST walk, static bisect comparison, and heap compaction.",
    "websiteUrl": "../../spring/dsa-14w/projects/robot-scheduler.html",
    "inputFormat": "CSV task stream + zone edges",
    "chips": [
      "List → Hash → Min-Heap → BFS",
      "CSV task stream + zone edges",
      "Graded in PyQuest"
    ],
    "publicSample": "# zone_links.csv (zone_u,zone_v)\nDOCK,STAGING\nSTAGING,CNC_A\nSTAGING,INSPECT\nCNC_A,WELD_B\nINSPECT,PACK_C\nWELD_B,PACK_C\n\n# task_events.csv (tick,action,task_id,priority,zone,duration_s)\n0,ADD,T-101,3,CNC_A,45\n1,ADD,T-102,1,WELD_B,30\n2,ADD,T-103,2,INSPECT,20\n3,ADD,T-102,1,WELD_B,30\n4,ADD,T-104,2,PACK_C,25\n5,DISPATCH,,,,\n6,CANCEL,T-103,,,\n7,ADD,T-105,1,CNC_A,15\n8,CLOSE_ZONE,,,CNC_A,\n9,DISPATCH,,,,\n10,OPEN_ZONE,,,CNC_A,\n11,DISPATCH,,,,\n12,CANCEL,T-999,,,\n13,DISPATCH,,,,",
    "starterCode": "\"\"\"DSA Project 01: Robot Task Scheduler — Starter Skeleton (No Solutions).\"\"\"\n\nfrom collections import deque\n\n\nclass RobotTask:\n    \"\"\"Single task record for the workcell robot.\"\"\"\n\n    def __init__(self, task_id, priority, arrival_tick, zone, duration_s):\n        self.task_id = task_id\n        self.priority = int(priority)\n        self.arrival_tick = int(arrival_tick)\n        self.zone = zone\n        self.duration_s = int(duration_s)\n        self.status = \"PENDING\"  # PENDING | DONE | CANCELLED\n\n    def sort_key(self):\n        return (self.priority, self.arrival_tick, self.task_id)\n\n    def __repr__(self):\n        return (\n            f\"RobotTask(id={self.task_id!r}, prio={self.priority}, \"\n            f\"tick={self.arrival_tick}, zone={self.zone!r}, status={self.status!r})\"\n        )\n\n\nclass NaiveTaskScheduler:\n    \"\"\"Week 4 baseline using plain Python lists only.\"\"\"\n\n    def __init__(self):\n        self.pending = []\n        self.completed = []\n        self.ops = 0\n\n    def reset_ops(self):\n        self.ops = 0\n\n    def add_task(self, task):\n        \"\"\"Reject duplicate task_id via list scan; otherwise append.\"\"\"\n        # TODO (Week 4): scan self.pending and self.completed, increment self.ops\n        raise NotImplementedError\n\n    def cancel_task(self, task_id):\n        \"\"\"Find task_id in self.pending by linear scan and remove it.\"\"\"\n        # TODO (Week 4): scan and shift elements, count comparisons + shifts\n        raise NotImplementedError\n\n    def dispatch_next(self, current_tick):\n        \"\"\"Scan self.pending for smallest sort_key(), pop it, log completion.\"\"\"\n        # TODO (Week 4): linear min scan + pop(idx), count all ops\n        raise NotImplementedError\n\n    def completed_in_range(self, t_start, t_end):\n        \"\"\"Return completed tasks with t_start <= completion_tick <= t_end.\"\"\"\n        # TODO (Week 4): linear scan over self.completed\n        raise NotImplementedError\n\n    def __repr__(self):\n        return f\"NaiveTaskScheduler(pending={len(self.pending)}, ops={self.ops})\"\n\n\nclass IndexedHeapScheduler:\n    \"\"\"Upgraded scheduler: hash table (W8) + MinHeap/BST (W9-11) + Zone BFS (W12-13).\"\"\"\n\n    def __init__(self, zone_edges=None, start_zone=\"DOCK\"):\n        self.tasks_by_id = {}       # Hash map: task_id -> RobotTask\n        self.heap = []              # Binary min-heap array (implement push/pop)\n        self.completed_bst = None   # BST root keyed by completion_tick\n        self.graph = {}             # Adjacency list: zone -> list of neighbor zones\n        self.closed_zones = set()\n        self.current_zone = start_zone\n        self.ops = 0\n        if zone_edges:\n            for u, v in zone_edges:\n                self.add_zone_link(u, v)\n\n    def reset_ops(self):\n        self.ops = 0\n\n    def add_zone_link(self, zone_u, zone_v):\n        \"\"\"Register an undirected aisle between two workcell zones.\"\"\"\n        # TODO (Week 12): populate self.graph adjacency list\n        raise NotImplementedError\n\n    def add_task(self, task):\n        \"\"\"O(1) expected hash duplicate check + O(log n) binary min-heap push.\"\"\"\n        # TODO (Weeks 8-9): insert into self.tasks_by_id and sift up in self.heap\n        raise NotImplementedError\n\n    def cancel_task(self, task_id):\n        \"\"\"O(1) expected lazy cancellation via hash map status flag.\"\"\"\n        # TODO (Week 8): mark task status = \"CANCELLED\" without scanning heap\n        raise NotImplementedError\n\n    def shortest_hops(self, src_zone, dst_zone):\n        \"\"\"Return min unweighted hops via BFS skipping closed_zones, or None.\"\"\"\n        # TODO (Weeks 12-13): BFS with collections.deque, increment self.ops\n        raise NotImplementedError\n\n    def dispatch_next(self, current_tick):\n        \"\"\"Pop highest-priority active & reachable task; insert into BST.\"\"\"\n        # TODO (Weeks 9-13): heap pop, skip cancelled, check shortest_hops, log BST\n        raise NotImplementedError\n\n    def completed_in_range(self, t_start, t_end):\n        \"\"\"In-order BST walk returning completed tasks in [t_start, t_end].\"\"\"\n        # TODO (Week 11 CORE): in-order walk filtered to [t_start, t_end] (Bonus: prune subtrees)\n        raise NotImplementedError\n\n    def __repr__(self):\n        return (\n            f\"IndexedHeapScheduler(heap_len={len(self.heap)}, \"\n            f\"zone={self.current_zone!r}, ops={self.ops})\"\n        )\n\n\ndef run_benchmark(sizes):\n    \"\"\"Week 14 harness: compare NaiveTaskScheduler vs IndexedHeapScheduler.\"\"\"\n    # TODO (Week 14): generate workloads for each n in sizes, return op-count dict\n    raise NotImplementedError\n\n# --- PyQuest Entry Point ---\ndef run_step(dataset):\n    \"\"\"Entry point invoked by PyQuest Project Lab on your variant dataset.\"\"\"\n    # TODO: Implement and return the output dict for your active weekly milestone step.\n    raise NotImplementedError(\"Implement run_step(dataset) for your current project step\")\n",
    "outputSchema": {
      "w04_naive": [
        {
          "key": "dispatched_ids",
          "type": "list[str]",
          "desc": "Task IDs dispatched in priority (priority, arrival_tick, task_id) order"
        },
        {
          "key": "duplicate_count",
          "type": "int",
          "desc": "Duplicate task_id ADD events rejected"
        },
        {
          "key": "cancelled_count",
          "type": "int",
          "desc": "Active tasks successfully cancelled"
        },
        {
          "key": "remaining_count",
          "type": "int",
          "desc": "Active undispatched tasks left at end of stream"
        }
      ],
      "w07_improve1": [
        {
          "key": "dispatched_ids",
          "type": "list[str]",
          "desc": "Dispatched task IDs in priority order"
        },
        {
          "key": "duplicate_count",
          "type": "int",
          "desc": "Duplicate ADD events rejected via O(1) expected hash lookup"
        },
        {
          "key": "cancelled_count",
          "type": "int",
          "desc": "Cancelled active tasks"
        },
        {
          "key": "lookup_hits",
          "type": "int",
          "desc": "Hash lookups finding an existing task_id"
        },
        {
          "key": "lookup_misses",
          "type": "int",
          "desc": "Hash lookups for missing task_ids"
        }
      ],
      "w09_improve2": [
        {
          "key": "dispatched_ids",
          "type": "list[str]",
          "desc": "Tasks dispatched via Min-Heap with lazy cancellation"
        },
        {
          "key": "completed_in_range",
          "type": "list[str]",
          "desc": "Completed task IDs in dataset.range_query [t1, t2] sorted by tick"
        },
        {
          "key": "bst_height",
          "type": "int",
          "desc": "Height of completion-tick BST built in dispatch order (node-count height: empty=0, single node=1)"
        },
        {
          "key": "remaining_count",
          "type": "int",
          "desc": "Undispatched live tasks remaining"
        }
      ],
      "w12_graph": [
        {
          "key": "dispatched_ids",
          "type": "list[str]",
          "desc": "Reachable tasks dispatched respecting closed zones"
        },
        {
          "key": "deferred_ids",
          "type": "list[str]",
          "desc": "Tasks deferred because destination zone was unreachable"
        },
        {
          "key": "min_hops_sample",
          "type": "int",
          "desc": "Unweighted BFS hop count for dataset.route_query (-1 if unreachable)"
        },
        {
          "key": "reachable_zones_count",
          "type": "int",
          "desc": "Number of zones reachable from start_zone at final closure state"
        }
      ],
      "w14_bench": [
        {
          "key": "dispatched_ids",
          "type": "list[str]",
          "desc": "End-to-end dispatched task IDs"
        },
        {
          "key": "deferred_ids",
          "type": "list[str]",
          "desc": "Deferred unreachable tasks"
        },
        {
          "key": "completed_in_range",
          "type": "list[str]",
          "desc": "Completed tasks inside query window"
        },
        {
          "key": "duplicate_count",
          "type": "int",
          "desc": "Duplicate task IDs rejected"
        },
        {
          "key": "parity_ok",
          "type": "bool",
          "desc": "True when NaiveTaskScheduler and IndexedHeapScheduler agree 100%"
        }
      ]
    },
    "steps": [
      {
        "step_id": "w04_naive",
        "label": "Week 4: Naive list version & measurement",
        "week": 4,
        "due_week": 4,
        "order_idx": 1,
        "prompt": "Week 04 · Naive List Baseline Implement NaiveTaskScheduler backed only by Python lists. Support FIFO baseline dispatch ( list.pop(0) ) and priority dispatch (scan the list for minimum (priority, arrival_tick, task_id) and remove it). Count every comparison and list shift in self.ops and measure growth across n = 100, 300, 600, 1200 to show the O(n²) bottleneck.",
        "outputKeys": [
          {
            "key": "dispatched_ids",
            "type": "list[str]",
            "desc": "Task IDs dispatched in priority (priority, arrival_tick, task_id) order"
          },
          {
            "key": "duplicate_count",
            "type": "int",
            "desc": "Duplicate task_id ADD events rejected"
          },
          {
            "key": "cancelled_count",
            "type": "int",
            "desc": "Active tasks successfully cancelled"
          },
          {
            "key": "remaining_count",
            "type": "int",
            "desc": "Active undispatched tasks left at end of stream"
          }
        ],
        "starterCode": "\"\"\"DSA Project 01: Robot Task Scheduler\nMilestone: w04_naive — Week 4: Naive list version & measurement\nStarter skeleton only — implement your data structures and return all required keys.\n\"\"\"\n\n\ndef run_step(dataset):\n    \"\"\"Run w04_naive on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w04_naive): Replace None values with your computed results.\n    return {\n        \"dispatched_ids\": None,  # list[str]: Task IDs dispatched in priority (priority, arrival_tick, task_id) order\n        \"duplicate_count\": None,  # int: Duplicate task_id ADD events rejected\n        \"cancelled_count\": None,  # int: Active tasks successfully cancelled\n        \"remaining_count\": None,  # int: Active undispatched tasks left at end of stream\n    }\n"
      },
      {
        "step_id": "w07_improve1",
        "label": "Weeks 7–8: First improvement (sorting + binary search / hash)",
        "week": 7,
        "due_week": 8,
        "order_idx": 2,
        "prompt": "Week 07 – Week 08 · First Improvement (Hash Index — CORE) Add a hash table (ChainingHashTable or dict) keyed by task_id so duplicate rejection, status lookup, and task cancellation drop from O(n) to O(1) expected, recording operation-count ratios for your midterm live demo. (Optional Distinction / Bonus: also compare static Week 07 merge sort + Week 06 binary search backlog queries against the naive list baseline.)",
        "outputKeys": [
          {
            "key": "dispatched_ids",
            "type": "list[str]",
            "desc": "Dispatched task IDs in priority order"
          },
          {
            "key": "duplicate_count",
            "type": "int",
            "desc": "Duplicate ADD events rejected via O(1) expected hash lookup"
          },
          {
            "key": "cancelled_count",
            "type": "int",
            "desc": "Cancelled active tasks"
          },
          {
            "key": "lookup_hits",
            "type": "int",
            "desc": "Hash lookups finding an existing task_id"
          },
          {
            "key": "lookup_misses",
            "type": "int",
            "desc": "Hash lookups for missing task_ids"
          }
        ],
        "starterCode": "\"\"\"DSA Project 01: Robot Task Scheduler\nMilestone: w07_improve1 — Weeks 7–8: First improvement (sorting + binary search / hash)\nStarter skeleton only — implement your data structures and return all required keys.\n\"\"\"\n\nfrom collections import deque\nimport heapq\n\ndef run_step(dataset):\n    \"\"\"Run w07_improve1 on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w07_improve1): Replace None values with your computed results.\n    return {\n        \"dispatched_ids\": None,  # list[str]: Dispatched task IDs in priority order\n        \"duplicate_count\": None,  # int: Duplicate ADD events rejected via O(1) expected hash lookup\n        \"cancelled_count\": None,  # int: Cancelled active tasks\n        \"lookup_hits\": None,  # int: Hash lookups finding an existing task_id\n        \"lookup_misses\": None,  # int: Hash lookups for missing task_ids\n    }\n"
      },
      {
        "step_id": "w09_improve2",
        "label": "Weeks 9–11: Second improvement (heap or BST)",
        "week": 9,
        "due_week": 11,
        "order_idx": 3,
        "prompt": "Week 09 – Week 11 · Second Improvement (Single Min-Heap & Simple BST — CORE) Replace linear priority scans with a single binary MinHeap (Week 09, custom or heapq) ordering keys by (priority, arrival_tick, task_id) with lazy cancellation via the hash table so push/pop cost O(log n). Store completed tasks in a BST (Week 11) keyed by completion tick using CORE insert, in-order walk filtered to [t1, t2], and node-count bst_height (empty=0, single node=1). (Optional Bonus: pruned BST subtree skipping.)",
        "outputKeys": [
          {
            "key": "dispatched_ids",
            "type": "list[str]",
            "desc": "Tasks dispatched via Min-Heap with lazy cancellation"
          },
          {
            "key": "completed_in_range",
            "type": "list[str]",
            "desc": "Completed task IDs in dataset.range_query [t1, t2] sorted by tick"
          },
          {
            "key": "bst_height",
            "type": "int",
            "desc": "Height of completion-tick BST built in dispatch order (node-count height: empty=0, single node=1)"
          },
          {
            "key": "remaining_count",
            "type": "int",
            "desc": "Undispatched live tasks remaining"
          }
        ],
        "starterCode": "\"\"\"DSA Project 01: Robot Task Scheduler\nMilestone: w09_improve2 — Weeks 9–11: Second improvement (heap or BST)\nStarter skeleton only — implement your data structures and return all required keys.\n\"\"\"\n\nfrom collections import deque\nimport heapq\n\ndef run_step(dataset):\n    \"\"\"Run w09_improve2 on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w09_improve2): Replace None values with your computed results.\n    return {\n        \"dispatched_ids\": None,  # list[str]: Tasks dispatched via Min-Heap with lazy cancellation\n        \"completed_in_range\": None,  # list[str]: Completed task IDs in dataset.range_query [t1, t2] sorted by tick\n        \"bst_height\": None,  # int: Height of completion-tick BST built in dispatch order (node-count height: empty=0, single node=1)\n        \"remaining_count\": None,  # int: Undispatched live tasks remaining\n    }\n"
      },
      {
        "step_id": "w12_graph",
        "label": "Weeks 12–13: Graph / BFS part",
        "week": 12,
        "due_week": 13,
        "order_idx": 4,
        "prompt": "Week 12 – Week 13 · Zone Reachability Graph (BFS) Model workcell zones and connecting aisles as an unweighted adjacency-list Graph ( Week 12 ). Before dispatching a popped task, run unweighted BFS ( W12 / W13 ) using collections.deque from the robot's current zone to compute minimum aisle hops while skipping closed zones. Defer tasks in disconnected zones instead of dispatching impossible moves. (Unweighted hops only; weighted travel-time shortest paths belong to third-year Algorithm Analysis .)",
        "outputKeys": [
          {
            "key": "dispatched_ids",
            "type": "list[str]",
            "desc": "Reachable tasks dispatched respecting closed zones"
          },
          {
            "key": "deferred_ids",
            "type": "list[str]",
            "desc": "Tasks deferred because destination zone was unreachable"
          },
          {
            "key": "min_hops_sample",
            "type": "int",
            "desc": "Unweighted BFS hop count for dataset.route_query (-1 if unreachable)"
          },
          {
            "key": "reachable_zones_count",
            "type": "int",
            "desc": "Number of zones reachable from start_zone at final closure state"
          }
        ],
        "starterCode": "\"\"\"DSA Project 01: Robot Task Scheduler\nMilestone: w12_graph — Weeks 12–13: Graph / BFS part\nStarter skeleton only — implement your data structures and return all required keys.\n\"\"\"\n\nfrom collections import deque\nimport heapq\n\ndef run_step(dataset):\n    \"\"\"Run w12_graph on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w12_graph): Replace None values with your computed results.\n    return {\n        \"dispatched_ids\": None,  # list[str]: Reachable tasks dispatched respecting closed zones\n        \"deferred_ids\": None,  # list[str]: Tasks deferred because destination zone was unreachable\n        \"min_hops_sample\": None,  # int: Unweighted BFS hop count for dataset.route_query (-1 if unreachable)\n        \"reachable_zones_count\": None,  # int: Number of zones reachable from start_zone at final closure state\n    }\n"
      },
      {
        "step_id": "w14_bench",
        "label": "Week 14: Final benchmark — before vs after",
        "week": 14,
        "due_week": 14,
        "order_idx": 5,
        "prompt": "Week 14 · Final Benchmark Report & Live Presentation Produce before-vs-after operation-count plots (linear and log-log) across growing n comparing NaiveTaskScheduler and IndexedHeapScheduler . Present live on an unseen dataset given in class and apply one live code modification.",
        "outputKeys": [
          {
            "key": "dispatched_ids",
            "type": "list[str]",
            "desc": "End-to-end dispatched task IDs"
          },
          {
            "key": "deferred_ids",
            "type": "list[str]",
            "desc": "Deferred unreachable tasks"
          },
          {
            "key": "completed_in_range",
            "type": "list[str]",
            "desc": "Completed tasks inside query window"
          },
          {
            "key": "duplicate_count",
            "type": "int",
            "desc": "Duplicate task IDs rejected"
          },
          {
            "key": "parity_ok",
            "type": "bool",
            "desc": "True when NaiveTaskScheduler and IndexedHeapScheduler agree 100%"
          }
        ],
        "starterCode": "\"\"\"DSA Project 01: Robot Task Scheduler\nMilestone: w14_bench — Week 14: Final benchmark — before vs after\nStarter skeleton only — implement your data structures and return all required keys.\n\"\"\"\n\nfrom collections import deque\nimport heapq\n\ndef run_step(dataset):\n    \"\"\"Run w14_bench on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w14_bench): Replace None values with your computed results.\n    return {\n        \"dispatched_ids\": None,  # list[str]: End-to-end dispatched task IDs\n        \"deferred_ids\": None,  # list[str]: Deferred unreachable tasks\n        \"completed_in_range\": None,  # list[str]: Completed tasks inside query window\n        \"duplicate_count\": None,  # int: Duplicate task IDs rejected\n        \"parity_ok\": None,  # bool: True when NaiveTaskScheduler and IndexedHeapScheduler agree 100%\n    }\n"
      }
    ],
    "complexityTrajectory": "List → Hash → Min-Heap → BFS"
  },
  {
    "slug": "gcode-editor",
    "number": 2,
    "title": "G-Code Editor with Undo/Redo and Validation",
    "course_id": "dsa",
    "summary": "Build a CNC G-code editor validating balanced brackets with a Stack. REQUIRED CORE: two-stack EditDelta undo/redo, hash line/subroutine maps, insert-only line BST (in-order filtered by active lines, zero BST deletion), and unweighted call-graph BFS (incl. BFS-from-neighbors cycle check). OPTIONAL BONUS: 3-color DFS cycle check, 3-case BST delete, macro expression tree, and MinHeap warnings.",
    "websiteUrl": "../../spring/dsa-14w/projects/gcode-editor.html",
    "inputFormat": "CNC command stream",
    "chips": [
      "List Copies → Two Stacks → Hash → BST → Graph",
      "CNC command stream",
      "Graded in PyQuest"
    ],
    "publicSample": "# gcode_edit_script.txt (cmd|arg1|arg2)\nSET|10|O100 (MAIN POCKET MILL)\nSET|20|G90 G21 G17\nSET|30|G01 X[10 + (2 * 5)] Y20.0 F300\nSET|40|M98 P200 (CALL ROUGHING)\nSET|50|G01 X[15 + (3 * 2] Y25.0 (BAD BRACKET)\nVALIDATE|30\nVALIDATE|50\nSET|50|G01 X[15 + (3 * 2)] Y25.0 (FIXED)\nUNDO\nREDO\nSET|200|O200 (ROUGHING SUB)\nSET|210|G01 Z-2.0 F120\nSET|220|M99\nSET|300|O300 (DEAD SUB NEVER CALLED)\nRANGE|10|50\nCHECK_CALLS",
    "starterCode": "\"\"\"DSA Project 02: G-Code Editor — Starter Skeleton (No Solutions).\"\"\"\n\nfrom collections import deque\n\n\nclass EditDelta:\n    \"\"\"Reversible single-line edit for two-stack undo/redo.\"\"\"\n\n    def __init__(self, line_num, old_text, new_text):\n        self.line_num = int(line_num)\n        self.old_text = old_text  # None if line did not exist before\n        self.new_text = new_text  # None if line was deleted\n\n    def __repr__(self):\n        return f\"EditDelta(N={self.line_num}, old={self.old_text!r}, new={self.new_text!r})\"\n\n\nclass NaiveGCodeEditor:\n    \"\"\"Week 4 baseline: list of (line_num, text) + full-list undo snapshots.\"\"\"\n\n    def __init__(self):\n        self.lines = []\n        self.undo_snapshots = []\n        self.redo_snapshots = []\n        self.ops = 0\n\n    def reset_ops(self):\n        self.ops = 0\n\n    def set_line(self, line_num, text):\n        \"\"\"Snapshot full list, scan for line_num, insert or replace.\"\"\"\n        # TODO (Week 4): copy self.lines, increment self.ops by copied length + scan\n        raise NotImplementedError\n\n    def delete_line(self, line_num):\n        \"\"\"Snapshot full list and remove line_num if found.\"\"\"\n        # TODO (Week 4): linear scan + snapshot copy\n        raise NotImplementedError\n\n    def undo(self):\n        \"\"\"Restore previous full-list snapshot.\"\"\"\n        # TODO (Week 4): pop snapshot and count copy cost\n        raise NotImplementedError\n\n    def redo(self):\n        \"\"\"Restore next full-list snapshot.\"\"\"\n        # TODO (Week 4): pop redo snapshot and count copy cost\n        raise NotImplementedError\n\n    def validate_line(self, text):\n        \"\"\"Return (is_valid, error_col_or_None) checking (), [], {}.\"\"\"\n        # TODO (Week 4): implement stack-based single-pass delimiter check\n        raise NotImplementedError\n\n    def __repr__(self):\n        return f\"NaiveGCodeEditor(lines={len(self.lines)}, ops={self.ops})\"\n\n\nclass IndexedGCodeEditor:\n    \"\"\"Upgraded editor: two-stack deltas + hash index + BST + call graph.\"\"\"\n\n    def __init__(self):\n        self.line_map = {}       # Hash map: line_num -> text\n        self.sub_headers = {}    # Hash map: \"P200\" -> line_num\n        self.undo_stack = []     # Stack of EditDelta\n        self.redo_stack = []     # Stack of EditDelta\n        self.line_bst = None     # BST keyed by line_num\n        self.ops = 0\n\n    def reset_ops(self):\n        self.ops = 0\n\n    def set_line(self, line_num, text):\n        \"\"\"Update hash map and BST (insert only in CORE); push O(1) amortized EditDelta.\"\"\"\n        # TODO (Weeks 8 & 11 CORE): update line_map, sub_headers, BST insert, undo_stack\n        raise NotImplementedError\n\n    def delete_line(self, line_num):\n        \"\"\"Delete existing line from line_map; push O(1) amortized EditDelta if existed.\"\"\"\n        # TODO (Week 8 CORE): remove from line_map (Bonus W11: in-place 3-case BST delete)\n        raise NotImplementedError\n\n    def undo(self):\n        \"\"\"Pop one EditDelta from undo_stack and apply its inverse to line_map.\"\"\"\n        # TODO (Week 8 CORE): O(1) amortized delta undo (Bonus: live BST sync)\n        raise NotImplementedError\n\n    def redo(self):\n        \"\"\"Pop one EditDelta from redo_stack and reapply to line_map.\"\"\"\n        # TODO (Week 8 CORE): O(1) amortized delta redo (Bonus: live BST sync)\n        raise NotImplementedError\n\n    def range_lines(self, n_lo, n_hi):\n        \"\"\"Return sorted [(line_num, text)] in [n_lo, n_hi] via BST walk filtered by line_map.\"\"\"\n        # TODO (Week 11 CORE): in-order BST walk skipping keys removed from line_map (Bonus: prune subtrees)\n        raise NotImplementedError\n\n    def analyze_subroutines(self, entry=\"O100\"):\n        \"\"\"Return dict with 'reachable', 'dead', 'missing', 'has_cycle'.\"\"\"\n        # TODO (Weeks 12-13 CORE): build adjacency list from M98 calls, run BFS for reachability\n        # and BFS-from-neighbors cycle check (Bonus: O(V + E) 3-color DFS cycle detection)\n        raise NotImplementedError\n\n    def __repr__(self):\n        return f\"IndexedGCodeEditor(lines={len(self.line_map)}, ops={self.ops})\"\n\n# --- PyQuest Entry Point ---\ndef run_step(dataset):\n    \"\"\"Entry point invoked by PyQuest Project Lab on your variant dataset.\"\"\"\n    # TODO: Implement and return the output dict for your active weekly milestone step.\n    raise NotImplementedError(\"Implement run_step(dataset) for your current project step\")\n",
    "outputSchema": {
      "w04_naive": [
        {
          "key": "final_line_nums",
          "type": "list[int]",
          "desc": "Sorted surviving line numbers after all edits, undos, and redos"
        },
        {
          "key": "valid_checks",
          "type": "int",
          "desc": "VALIDATE commands that passed balanced-bracket checks"
        },
        {
          "key": "invalid_checks",
          "type": "int",
          "desc": "VALIDATE commands detecting unbalanced brackets"
        },
        {
          "key": "undo_applied",
          "type": "int",
          "desc": "UNDO commands that reverted an edit"
        },
        {
          "key": "redo_applied",
          "type": "int",
          "desc": "REDO commands that reapplied an edit"
        }
      ],
      "w07_improve1": [
        {
          "key": "final_line_nums",
          "type": "list[int]",
          "desc": "Sorted surviving line numbers"
        },
        {
          "key": "valid_checks",
          "type": "int",
          "desc": "Balanced bracket validations"
        },
        {
          "key": "invalid_checks",
          "type": "int",
          "desc": "Unbalanced bracket detections"
        },
        {
          "key": "undo_applied",
          "type": "int",
          "desc": "Successful two-stack UNDO operations"
        },
        {
          "key": "redo_applied",
          "type": "int",
          "desc": "Successful two-stack REDO operations"
        },
        {
          "key": "line_count",
          "type": "int",
          "desc": "Final active line count in hash line map"
        }
      ],
      "w09_improve2": [
        {
          "key": "final_line_nums",
          "type": "list[int]",
          "desc": "Sorted surviving line numbers"
        },
        {
          "key": "range_lines_found",
          "type": "list[int]",
          "desc": "Sorted line numbers matching dataset.range_query [n_lo, n_hi]"
        },
        {
          "key": "bst_height",
          "type": "int",
          "desc": "Height of line-number BST built from insertion order (node-count height: empty=0, single node=1)"
        },
        {
          "key": "invalid_checks",
          "type": "int",
          "desc": "Unbalanced bracket checks"
        }
      ],
      "w12_graph": [
        {
          "key": "reachable_subs",
          "type": "list[str]",
          "desc": "Sorted subroutine IDs reachable from O100 via M98 calls"
        },
        {
          "key": "dead_subs",
          "type": "list[str]",
          "desc": "Sorted defined subroutines never reached from O100"
        },
        {
          "key": "has_cycle",
          "type": "bool",
          "desc": "True if any subroutine reaches itself via directed calls (CORE: BFS from outgoing neighbors; Bonus: 3-color DFS)"
        },
        {
          "key": "call_depth",
          "type": "int",
          "desc": "Maximum BFS hop depth from O100"
        }
      ],
      "w14_bench": [
        {
          "key": "final_line_nums",
          "type": "list[int]",
          "desc": "Sorted final line numbers"
        },
        {
          "key": "range_lines_found",
          "type": "list[int]",
          "desc": "Lines inside range query"
        },
        {
          "key": "reachable_subs",
          "type": "list[str]",
          "desc": "Reachable subroutines from O100"
        },
        {
          "key": "dead_subs",
          "type": "list[str]",
          "desc": "Unreachable dead subroutines"
        },
        {
          "key": "parity_ok",
          "type": "bool",
          "desc": "True when naive snapshot editor and indexed editor match 100%"
        }
      ]
    },
    "steps": [
      {
        "step_id": "w04_naive",
        "label": "Week 4: Naive list version & measurement",
        "week": 4,
        "due_week": 4,
        "order_idx": 1,
        "prompt": "Week 04 · Naive List Baseline & Stack Validator Build NaiveGCodeEditor using plain Python lists: save a copy of all lines on every SET / DELETE for undo/redo, look up Nxxx blocks by scanning the list, and compare naive repeated-pair removal against a single-pass Stack bracket validator ( Week 04 ). Count copies and comparisons in self.ops across program sizes n = 100..2000 .",
        "outputKeys": [
          {
            "key": "final_line_nums",
            "type": "list[int]",
            "desc": "Sorted surviving line numbers after all edits, undos, and redos"
          },
          {
            "key": "valid_checks",
            "type": "int",
            "desc": "VALIDATE commands that passed balanced-bracket checks"
          },
          {
            "key": "invalid_checks",
            "type": "int",
            "desc": "VALIDATE commands detecting unbalanced brackets"
          },
          {
            "key": "undo_applied",
            "type": "int",
            "desc": "UNDO commands that reverted an edit"
          },
          {
            "key": "redo_applied",
            "type": "int",
            "desc": "REDO commands that reapplied an edit"
          }
        ],
        "starterCode": "\"\"\"DSA Project 02: G-Code Editor with Undo/Redo and Validation\nMilestone: w04_naive — Week 4: Naive list version & measurement\nStarter skeleton only — implement your data structures and return all required keys.\n\"\"\"\n\n\ndef run_step(dataset):\n    \"\"\"Run w04_naive on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w04_naive): Replace None values with your computed results.\n    return {\n        \"final_line_nums\": None,  # list[int]: Sorted surviving line numbers after all edits, undos, and redos\n        \"valid_checks\": None,  # int: VALIDATE commands that passed balanced-bracket checks\n        \"invalid_checks\": None,  # int: VALIDATE commands detecting unbalanced brackets\n        \"undo_applied\": None,  # int: UNDO commands that reverted an edit\n        \"redo_applied\": None,  # int: REDO commands that reapplied an edit\n    }\n"
      },
      {
        "step_id": "w07_improve1",
        "label": "Weeks 7–8: First improvement (sorting + binary search / hash)",
        "week": 7,
        "due_week": 8,
        "order_idx": 2,
        "prompt": "Week 07 – Week 08 · Two-Stack Deltas & Hash Lookup (CORE) Replace full-list snapshots with two Stacks storing lightweight edit deltas (line_num, old_text, new_text) so undo and redo run in O(1) amortized. Add a hash table (Week 08) mapping line numbers Nxxx and subroutine headers Oxxxx to block entries in O(1) expected. Validate (), [], {} uniformly across each line. (Optional Bonus: sorted macro-variable lookup via binary search / merge sort.)",
        "outputKeys": [
          {
            "key": "final_line_nums",
            "type": "list[int]",
            "desc": "Sorted surviving line numbers"
          },
          {
            "key": "valid_checks",
            "type": "int",
            "desc": "Balanced bracket validations"
          },
          {
            "key": "invalid_checks",
            "type": "int",
            "desc": "Unbalanced bracket detections"
          },
          {
            "key": "undo_applied",
            "type": "int",
            "desc": "Successful two-stack UNDO operations"
          },
          {
            "key": "redo_applied",
            "type": "int",
            "desc": "Successful two-stack REDO operations"
          },
          {
            "key": "line_count",
            "type": "int",
            "desc": "Final active line count in hash line map"
          }
        ],
        "starterCode": "\"\"\"DSA Project 02: G-Code Editor with Undo/Redo and Validation\nMilestone: w07_improve1 — Weeks 7–8: First improvement (sorting + binary search / hash)\nStarter skeleton only — implement your data structures and return all required keys.\n\"\"\"\n\nfrom collections import deque\nimport heapq\n\ndef run_step(dataset):\n    \"\"\"Run w07_improve1 on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w07_improve1): Replace None values with your computed results.\n    return {\n        \"final_line_nums\": None,  # list[int]: Sorted surviving line numbers\n        \"valid_checks\": None,  # int: Balanced bracket validations\n        \"invalid_checks\": None,  # int: Unbalanced bracket detections\n        \"undo_applied\": None,  # int: Successful two-stack UNDO operations\n        \"redo_applied\": None,  # int: Successful two-stack REDO operations\n        \"line_count\": None,  # int: Final active line count in hash line map\n    }\n"
      },
      {
        "step_id": "w09_improve2",
        "label": "Weeks 9–11: Second improvement (heap or BST)",
        "week": 9,
        "due_week": 11,
        "order_idx": 3,
        "prompt": "Week 09 – Week 11 · BST Line Index (CORE — Insert Only, No BST Deletion Required) Store SET block numbers N in a BST (Week 11) using CORE insert in insertion order to measure node-count bst_height (empty=0, single node=1). Answer sorted exports and range extracts [N_lo, N_hi] via a CORE in-order BST walk keeping only lines still active in line_map. (Optional Distinction / Bonus: in-place 3-case BST deletion synced with undo/redo, binary TreeNode macro expression tree, and MinHeap top-k syntax warnings.)",
        "outputKeys": [
          {
            "key": "final_line_nums",
            "type": "list[int]",
            "desc": "Sorted surviving line numbers"
          },
          {
            "key": "range_lines_found",
            "type": "list[int]",
            "desc": "Sorted line numbers matching dataset.range_query [n_lo, n_hi]"
          },
          {
            "key": "bst_height",
            "type": "int",
            "desc": "Height of line-number BST built from insertion order (node-count height: empty=0, single node=1)"
          },
          {
            "key": "invalid_checks",
            "type": "int",
            "desc": "Unbalanced bracket checks"
          }
        ],
        "starterCode": "\"\"\"DSA Project 02: G-Code Editor with Undo/Redo and Validation\nMilestone: w09_improve2 — Weeks 9–11: Second improvement (heap or BST)\nStarter skeleton only — implement your data structures and return all required keys.\n\"\"\"\n\nfrom collections import deque\nimport heapq\n\ndef run_step(dataset):\n    \"\"\"Run w09_improve2 on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w09_improve2): Replace None values with your computed results.\n    return {\n        \"final_line_nums\": None,  # list[int]: Sorted surviving line numbers\n        \"range_lines_found\": None,  # list[int]: Sorted line numbers matching dataset.range_query [n_lo, n_hi]\n        \"bst_height\": None,  # int: Height of line-number BST built from insertion order (node-count height: empty=0, single node=1)\n        \"invalid_checks\": None,  # int: Unbalanced bracket checks\n    }\n"
      },
      {
        "step_id": "w12_graph",
        "label": "Weeks 12–13: Graph / BFS part",
        "week": 12,
        "due_week": 13,
        "order_idx": 4,
        "prompt": "Week 12 – Week 13 · Subroutine Call Graph (CORE BFS Reachability & Cycle Check) Construct a directed adjacency-list Graph (Week 12) where O100 → O200 means subroutine O100 invokes M98 P200. Run CORE unweighted deque BFS from O100 to list reachable_subs, dead_subs, and max call_depth. Compute has_cycle using ONLY CORE BFS: check whether any defined subroutine s can reach s again when starting standard BFS from s's outgoing neighbors adj[s]. (Optional Distinction / Bonus: O(V + E) 3-color DFS recursion-stack cycle detection.)",
        "outputKeys": [
          {
            "key": "reachable_subs",
            "type": "list[str]",
            "desc": "Sorted subroutine IDs reachable from O100 via M98 calls"
          },
          {
            "key": "dead_subs",
            "type": "list[str]",
            "desc": "Sorted defined subroutines never reached from O100"
          },
          {
            "key": "has_cycle",
            "type": "bool",
            "desc": "True if any subroutine reaches itself via directed calls (CORE: BFS from outgoing neighbors; Bonus: 3-color DFS)"
          },
          {
            "key": "call_depth",
            "type": "int",
            "desc": "Maximum BFS hop depth from O100"
          }
        ],
        "starterCode": "\"\"\"DSA Project 02: G-Code Editor with Undo/Redo and Validation\nMilestone: w12_graph — Weeks 12–13: Graph / BFS part\nStarter skeleton only — implement your data structures and return all required keys.\n\"\"\"\n\nfrom collections import deque\nimport heapq\n\ndef run_step(dataset):\n    \"\"\"Run w12_graph on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w12_graph): Replace None values with your computed results.\n    return {\n        \"reachable_subs\": None,  # list[str]: Sorted subroutine IDs reachable from O100 via M98 calls\n        \"dead_subs\": None,  # list[str]: Sorted defined subroutines never reached from O100\n        \"has_cycle\": None,  # bool: True if any subroutine reaches itself via directed calls (CORE: BFS from outgoing neighbors; Bonus: 3-color DFS)\n        \"call_depth\": None,  # int: Maximum BFS hop depth from O100\n    }\n"
      },
      {
        "step_id": "w14_bench",
        "label": "Week 14: Final benchmark — before vs after",
        "week": 14,
        "due_week": 14,
        "order_idx": 5,
        "prompt": "Week 14 · Final Benchmark Report & Live Presentation Plot operation counts across growing program lengths n and edit counts m comparing snapshot-list undo + linear scan vs two-stack deltas + hash + BST. Run live on a fresh G-code edit script and complete one live code change.",
        "outputKeys": [
          {
            "key": "final_line_nums",
            "type": "list[int]",
            "desc": "Sorted final line numbers"
          },
          {
            "key": "range_lines_found",
            "type": "list[int]",
            "desc": "Lines inside range query"
          },
          {
            "key": "reachable_subs",
            "type": "list[str]",
            "desc": "Reachable subroutines from O100"
          },
          {
            "key": "dead_subs",
            "type": "list[str]",
            "desc": "Unreachable dead subroutines"
          },
          {
            "key": "parity_ok",
            "type": "bool",
            "desc": "True when naive snapshot editor and indexed editor match 100%"
          }
        ],
        "starterCode": "\"\"\"DSA Project 02: G-Code Editor with Undo/Redo and Validation\nMilestone: w14_bench — Week 14: Final benchmark — before vs after\nStarter skeleton only — implement your data structures and return all required keys.\n\"\"\"\n\nfrom collections import deque\nimport heapq\n\ndef run_step(dataset):\n    \"\"\"Run w14_bench on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w14_bench): Replace None values with your computed results.\n    return {\n        \"final_line_nums\": None,  # list[int]: Sorted final line numbers\n        \"range_lines_found\": None,  # list[int]: Lines inside range query\n        \"reachable_subs\": None,  # list[str]: Reachable subroutines from O100\n        \"dead_subs\": None,  # list[str]: Unreachable dead subroutines\n        \"parity_ok\": None,  # bool: True when naive snapshot editor and indexed editor match 100%\n    }\n"
      }
    ],
    "complexityTrajectory": "List Copies → Two Stacks → Hash → BST → Graph"
  },
  {
    "slug": "sensor-indexer",
    "number": 3,
    "title": "Sensor Event Indexer",
    "course_id": "dsa",
    "summary": "Index test-rig sensor events for instant ID lookups and live time-window queries. REQUIRED CORE: plain list baseline, hash tables (by_id, by_sensor) + static binary search, timestamp BST (insert, in-order range filter, node-count height — no deletion), and fault-propagation BFS. OPTIONAL BONUS: size-k peak MinHeap, pruned BST walk, and midpoint BST build.",
    "websiteUrl": "../../spring/dsa-14w/projects/sensor-indexer.html",
    "inputFormat": "CSV telemetry events",
    "chips": [
      "List → Hash Table → BST → Fault BFS",
      "CSV telemetry events",
      "Graded in PyQuest"
    ],
    "publicSample": "# sensor_links.csv (src_sensor,dst_sensor)\nPUMP_P1,PRES_P1\nPRES_P1,FLOW_F1\nFLOW_F1,TEMP_T1\nTEMP_T1,MOTOR_M1\nENC_E1,MOTOR_M1\n\n# sensor_events.csv (event_id,timestamp_ms,sensor_id,reading,unit,status)\nE-001,1050,TEMP_T1,48.2,C,OK\nE-002,1010,PRES_P1,5.10,bar,OK\nE-003,1080,FLOW_F1,12.4,L/m,OK\nE-004,1030,PUMP_P1,24.8,bar,WARN\nE-005,1050,ENC_E1,1480.0,rpm,OK\nE-006,1120,PRES_P1,3.20,bar,ALARM\nE-007,1120,PRES_P1,3.20,bar,ALARM\nE-008,1140,FLOW_F1,6.1,L/m,WARN\nE-009,1175,TEMP_T1,79.6,C,ALARM\nE-010,1200,MOTOR_M1,18.9,A,ALARM\nE-011,1095,ENC_E1,1475.0,rpm,OK\nE-012,1250,TEMP_T1,61.0,C,WARN",
    "starterCode": "\"\"\"DSA Project 03: Sensor Event Indexer — Starter Skeleton (No Solutions).\"\"\"\n\nfrom collections import deque\n\n\nclass SensorEvent:\n    \"\"\"Single timestamped event from a test-rig sensor.\"\"\"\n\n    def __init__(self, event_id, timestamp_ms, sensor_id, reading, unit, status):\n        self.event_id = event_id\n        self.timestamp_ms = int(timestamp_ms)\n        self.sensor_id = sensor_id\n        self.reading = float(reading)\n        self.unit = unit\n        self.status = status\n\n    def __repr__(self):\n        return (\n            f\"SensorEvent(id={self.event_id!r}, t={self.timestamp_ms}, \"\n            f\"sensor={self.sensor_id!r}, val={self.reading}{self.unit}, {self.status})\"\n        )\n\n\nclass TimeBSTNode:\n    \"\"\"BST node keyed by timestamp_ms, holding all events at that exact tick.\"\"\"\n\n    def __init__(self, timestamp_ms, event):\n        self.key = int(timestamp_ms)\n        self.events = [event]\n        self.left = None\n        self.right = None\n\n\nclass NaiveSensorIndexer:\n    \"\"\"Week 4 baseline backed by a plain Python list.\"\"\"\n\n    def __init__(self):\n        self.events = []\n        self.ops = 0\n\n    def reset_ops(self):\n        self.ops = 0\n\n    def add_event(self, event):\n        \"\"\"Append event if event_id is not already present (O(n) scan).\"\"\"\n        # TODO (Week 4): linear duplicate scan + append\n        raise NotImplementedError\n\n    def get_by_id(self, event_id):\n        \"\"\"Return matching SensorEvent or None via linear scan.\"\"\"\n        # TODO (Week 4): linear scan\n        raise NotImplementedError\n\n    def get_by_sensor(self, sensor_id):\n        \"\"\"Return all events for sensor_id via linear scan.\"\"\"\n        # TODO (Week 4): linear scan\n        raise NotImplementedError\n\n    def range_query(self, t_start, t_end):\n        \"\"\"Return all events with t_start <= timestamp_ms <= t_end.\"\"\"\n        # TODO (Week 4): linear scan + sort by timestamp_ms\n        raise NotImplementedError\n\n    def __repr__(self):\n        return f\"NaiveSensorIndexer(count={len(self.events)}, ops={self.ops})\"\n\n\nclass FastSensorIndexer:\n    \"\"\"Hash table (W8) + Time BST (W11) + Fault-Propagation BFS (W12-13).\"\"\"\n\n    def __init__(self, coupling_edges=None):\n        self.by_id = {}          # Hash map: event_id -> SensorEvent\n        self.by_sensor = {}      # Hash map: sensor_id -> list[SensorEvent]\n        self.root = None         # TimeBSTNode root keyed by timestamp_ms\n        self.graph = {}          # Adjacency list: src_sensor -> list[dst_sensor]\n        self.ops = 0\n        if coupling_edges:\n            for src, dst in coupling_edges:\n                self.add_coupling(src, dst)\n\n    def reset_ops(self):\n        self.ops = 0\n\n    def add_coupling(self, src_sensor, dst_sensor):\n        \"\"\"Register directed fault link src_sensor -> dst_sensor.\"\"\"\n        # TODO (Week 12): add edge to self.graph\n        raise NotImplementedError\n\n    def add_event(self, event):\n        \"\"\"O(1) expected hash insert + O(h) BST insert (group equal timestamps).\"\"\"\n        # TODO (Weeks 8 & 11): deduplicate by_id, append by_sensor, insert into BST\n        raise NotImplementedError\n\n    def get_by_id(self, event_id):\n        \"\"\"O(1) expected hash lookup.\"\"\"\n        # TODO (Week 8): lookup in self.by_id, increment self.ops\n        raise NotImplementedError\n\n    def get_by_sensor(self, sensor_id):\n        \"\"\"O(1) expected hash bucket lookup.\"\"\"\n        # TODO (Week 8): lookup in self.by_sensor, increment self.ops\n        raise NotImplementedError\n\n    def range_query(self, t_start, t_end):\n        \"\"\"Pruned in-order BST walk returning events in [t_start, t_end].\"\"\"\n        # TODO (Week 11): only recurse left if node.key > t_start, right if < t_end\n        raise NotImplementedError\n\n    def bst_height(self):\n        \"\"\"Return current BST height (to diagnose balanced vs degenerate shape).\"\"\"\n        # TODO (Week 11): iterative or recursive height measurement\n        raise NotImplementedError\n\n    def trace_downstream_alarms(self, start_sensor, t_start, window_ms, max_hops=2):\n        \"\"\"BFS downstream sensors within max_hops; return their events in window.\"\"\"\n        # TODO (Weeks 12-13): BFS with deque + filter events in [t_start, t_start+window_ms]\n        raise NotImplementedError\n\n    def __repr__(self):\n        return f\"FastSensorIndexer(events={len(self.by_id)}, ops={self.ops})\"\n\n# --- PyQuest Entry Point ---\ndef run_step(dataset):\n    \"\"\"Entry point invoked by PyQuest Project Lab on your variant dataset.\"\"\"\n    # TODO: Implement and return the output dict for your active weekly milestone step.\n    raise NotImplementedError(\"Implement run_step(dataset) for your current project step\")\n",
    "outputSchema": {
      "w04_naive": [
        {
          "key": "unique_events",
          "type": "int",
          "desc": "Unique sensor events stored (deduped by event_id)"
        },
        {
          "key": "duplicate_count",
          "type": "int",
          "desc": "Duplicate event_id rows ignored"
        },
        {
          "key": "sensor_match_count",
          "type": "int",
          "desc": "Events matching dataset.query_sensor"
        },
        {
          "key": "range_ids",
          "type": "list[str]",
          "desc": "Event IDs inside [t_start, t_end] ordered by (timestamp_ms, event_id)"
        }
      ],
      "w07_improve1": [
        {
          "key": "unique_events",
          "type": "int",
          "desc": "Unique indexed events"
        },
        {
          "key": "duplicate_count",
          "type": "int",
          "desc": "Duplicate event_ids rejected"
        },
        {
          "key": "id_hits",
          "type": "int",
          "desc": "Event ID lookup hits"
        },
        {
          "key": "id_misses",
          "type": "int",
          "desc": "Event ID lookup misses"
        },
        {
          "key": "sensor_match_count",
          "type": "int",
          "desc": "Events matching dataset.query_sensor"
        }
      ],
      "w09_improve2": [
        {
          "key": "unique_events",
          "type": "int",
          "desc": "Unique indexed events"
        },
        {
          "key": "range_ids",
          "type": "list[str]",
          "desc": "Event IDs in timestamp BST window [t_start, t_end]"
        },
        {
          "key": "bst_height",
          "type": "int",
          "desc": "Height of timestamp BST over unique timestamps (node-count height: empty=0, single node=1)"
        },
        {
          "key": "alarm_count",
          "type": "int",
          "desc": "Unique events with status == 'ALARM'"
        }
      ],
      "w12_graph": [
        {
          "key": "correlated_sensors",
          "type": "list[str]",
          "desc": "Sorted downstream sensors within max_hops having WARN/ALARM in window"
        },
        {
          "key": "alarm_chain_count",
          "type": "int",
          "desc": "Total WARN/ALARM events on correlated downstream sensors in window"
        },
        {
          "key": "max_hop_reached",
          "type": "int",
          "desc": "Maximum hop distance of a correlated downstream alarm (0 if none)"
        }
      ],
      "w14_bench": [
        {
          "key": "unique_events",
          "type": "int",
          "desc": "Unique indexed events"
        },
        {
          "key": "range_ids",
          "type": "list[str]",
          "desc": "Events inside timestamp query window"
        },
        {
          "key": "correlated_sensors",
          "type": "list[str]",
          "desc": "Downstream correlated alarm sensors"
        },
        {
          "key": "alarm_chain_count",
          "type": "int",
          "desc": "Correlated downstream alarm event count"
        },
        {
          "key": "parity_ok",
          "type": "bool",
          "desc": "True when NaiveSensorIndexer and indexed BST/BFS engine agree"
        }
      ]
    },
    "steps": [
      {
        "step_id": "w04_naive",
        "label": "Week 4: Naive list version & measurement",
        "week": 4,
        "due_week": 4,
        "order_idx": 1,
        "prompt": "Week 04 · Naive List Baseline Implement NaiveSensorIndexer storing all SensorEvent objects in a single Python list. Implement duplicate event_id check, get_by_sensor , and range_query(t1, t2) by linear scans. Measure total operations for q = 200 mixed queries across n = 200, 500, 1000, 2000 events.",
        "outputKeys": [
          {
            "key": "unique_events",
            "type": "int",
            "desc": "Unique sensor events stored (deduped by event_id)"
          },
          {
            "key": "duplicate_count",
            "type": "int",
            "desc": "Duplicate event_id rows ignored"
          },
          {
            "key": "sensor_match_count",
            "type": "int",
            "desc": "Events matching dataset.query_sensor"
          },
          {
            "key": "range_ids",
            "type": "list[str]",
            "desc": "Event IDs inside [t_start, t_end] ordered by (timestamp_ms, event_id)"
          }
        ],
        "starterCode": "\"\"\"DSA Project 03: Sensor Event Indexer\nMilestone: w04_naive — Week 4: Naive list version & measurement\nStarter skeleton only — implement your data structures and return all required keys.\n\"\"\"\n\n\ndef run_step(dataset):\n    \"\"\"Run w04_naive on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w04_naive): Replace None values with your computed results.\n    return {\n        \"unique_events\": None,  # int: Unique sensor events stored (deduped by event_id)\n        \"duplicate_count\": None,  # int: Duplicate event_id rows ignored\n        \"sensor_match_count\": None,  # int: Events matching dataset.query_sensor\n        \"range_ids\": None,  # list[str]: Event IDs inside [t_start, t_end] ordered by (timestamp_ms, event_id)\n    }\n"
      },
      {
        "step_id": "w07_improve1",
        "label": "Weeks 7–8: First improvement (sorting + binary search / hash)",
        "week": 7,
        "due_week": 8,
        "order_idx": 2,
        "prompt": "Week 07 – Week 08 · Hash Table Index & Binary Search Build a hash index ( Week 08 , using ChainingHashTable or dict ) for event_id and sensor_id , plus a sorted timestamp list built with merge sort ( Week 07 ) and queried via binary search ( Week 06 ). Compare static batch range query counts against the Week 4 list and measure the cost of inserting one new out-of-order event into a sorted list.",
        "outputKeys": [
          {
            "key": "unique_events",
            "type": "int",
            "desc": "Unique indexed events"
          },
          {
            "key": "duplicate_count",
            "type": "int",
            "desc": "Duplicate event_ids rejected"
          },
          {
            "key": "id_hits",
            "type": "int",
            "desc": "Event ID lookup hits"
          },
          {
            "key": "id_misses",
            "type": "int",
            "desc": "Event ID lookup misses"
          },
          {
            "key": "sensor_match_count",
            "type": "int",
            "desc": "Events matching dataset.query_sensor"
          }
        ],
        "starterCode": "\"\"\"DSA Project 03: Sensor Event Indexer\nMilestone: w07_improve1 — Weeks 7–8: First improvement (sorting + binary search / hash)\nStarter skeleton only — implement your data structures and return all required keys.\n\"\"\"\n\nfrom collections import deque\nimport heapq\n\ndef run_step(dataset):\n    \"\"\"Run w07_improve1 on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w07_improve1): Replace None values with your computed results.\n    return {\n        \"unique_events\": None,  # int: Unique indexed events\n        \"duplicate_count\": None,  # int: Duplicate event_ids rejected\n        \"id_hits\": None,  # int: Event ID lookup hits\n        \"id_misses\": None,  # int: Event ID lookup misses\n        \"sensor_match_count\": None,  # int: Events matching dataset.query_sensor\n    }\n"
      },
      {
        "step_id": "w09_improve2",
        "label": "Weeks 9–11: Second improvement (heap or BST)",
        "week": 9,
        "due_week": 11,
        "order_idx": 3,
        "prompt": "Week 09 – Week 11 · BST for Live Time Ranges (CORE) Replace the static sorted list with a BST (Week 11) keyed by timestamp_ms (storing a list of events at each node for duplicate timestamps). Implement in-order range queries [t1, t2] and report node-count bst_height (empty=0, single node=1) comparing out-of-order vs strictly sorted timestamps. (Optional Distinction / Bonus: pruned BST subtree skipping and a size-k MinHeap for top-k highest readings.)",
        "outputKeys": [
          {
            "key": "unique_events",
            "type": "int",
            "desc": "Unique indexed events"
          },
          {
            "key": "range_ids",
            "type": "list[str]",
            "desc": "Event IDs in timestamp BST window [t_start, t_end]"
          },
          {
            "key": "bst_height",
            "type": "int",
            "desc": "Height of timestamp BST over unique timestamps (node-count height: empty=0, single node=1)"
          },
          {
            "key": "alarm_count",
            "type": "int",
            "desc": "Unique events with status == 'ALARM'"
          }
        ],
        "starterCode": "\"\"\"DSA Project 03: Sensor Event Indexer\nMilestone: w09_improve2 — Weeks 9–11: Second improvement (heap or BST)\nStarter skeleton only — implement your data structures and return all required keys.\n\"\"\"\n\nfrom collections import deque\nimport heapq\n\ndef run_step(dataset):\n    \"\"\"Run w09_improve2 on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w09_improve2): Replace None values with your computed results.\n    return {\n        \"unique_events\": None,  # int: Unique indexed events\n        \"range_ids\": None,  # list[str]: Event IDs in timestamp BST window [t_start, t_end]\n        \"bst_height\": None,  # int: Height of timestamp BST over unique timestamps (node-count height: empty=0, single node=1)\n        \"alarm_count\": None,  # int: Unique events with status == 'ALARM'\n    }\n"
      },
      {
        "step_id": "w12_graph",
        "label": "Weeks 12–13: Graph / BFS part",
        "week": 12,
        "due_week": 13,
        "order_idx": 4,
        "prompt": "Week 12 – Week 13 · Fault-Propagation Graph (BFS) Model physical/electrical coupling between sensors and subsystems as a directed unweighted Graph ( Week 12 , e.g., PUMP_P1 → FLOW_F1 → TEMP_T2 ). Given a fault event at time t0 on sensor s , run BFS up to hop limit max_hops to find affected downstream sensors, then pull their events from [t0, t0 + window_ms] via the BST + hash index.",
        "outputKeys": [
          {
            "key": "correlated_sensors",
            "type": "list[str]",
            "desc": "Sorted downstream sensors within max_hops having WARN/ALARM in window"
          },
          {
            "key": "alarm_chain_count",
            "type": "int",
            "desc": "Total WARN/ALARM events on correlated downstream sensors in window"
          },
          {
            "key": "max_hop_reached",
            "type": "int",
            "desc": "Maximum hop distance of a correlated downstream alarm (0 if none)"
          }
        ],
        "starterCode": "\"\"\"DSA Project 03: Sensor Event Indexer\nMilestone: w12_graph — Weeks 12–13: Graph / BFS part\nStarter skeleton only — implement your data structures and return all required keys.\n\"\"\"\n\nfrom collections import deque\nimport heapq\n\ndef run_step(dataset):\n    \"\"\"Run w12_graph on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w12_graph): Replace None values with your computed results.\n    return {\n        \"correlated_sensors\": None,  # list[str]: Sorted downstream sensors within max_hops having WARN/ALARM in window\n        \"alarm_chain_count\": None,  # int: Total WARN/ALARM events on correlated downstream sensors in window\n        \"max_hop_reached\": None,  # int: Maximum hop distance of a correlated downstream alarm (0 if none)\n    }\n"
      },
      {
        "step_id": "w14_bench",
        "label": "Week 14: Final benchmark — before vs after",
        "week": 14,
        "due_week": 14,
        "order_idx": 5,
        "prompt": "Week 14 · Final Benchmark Report & Live Presentation Plot operation counts across growing n for list scan vs hash table vs BST (showing both shuffled and sorted insertion orders). Run live on an unseen dataset and apply one live code modification.",
        "outputKeys": [
          {
            "key": "unique_events",
            "type": "int",
            "desc": "Unique indexed events"
          },
          {
            "key": "range_ids",
            "type": "list[str]",
            "desc": "Events inside timestamp query window"
          },
          {
            "key": "correlated_sensors",
            "type": "list[str]",
            "desc": "Downstream correlated alarm sensors"
          },
          {
            "key": "alarm_chain_count",
            "type": "int",
            "desc": "Correlated downstream alarm event count"
          },
          {
            "key": "parity_ok",
            "type": "bool",
            "desc": "True when NaiveSensorIndexer and indexed BST/BFS engine agree"
          }
        ],
        "starterCode": "\"\"\"DSA Project 03: Sensor Event Indexer\nMilestone: w14_bench — Week 14: Final benchmark — before vs after\nStarter skeleton only — implement your data structures and return all required keys.\n\"\"\"\n\nfrom collections import deque\nimport heapq\n\ndef run_step(dataset):\n    \"\"\"Run w14_bench on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w14_bench): Replace None values with your computed results.\n    return {\n        \"unique_events\": None,  # int: Unique indexed events\n        \"range_ids\": None,  # list[str]: Events inside timestamp query window\n        \"correlated_sensors\": None,  # list[str]: Downstream correlated alarm sensors\n        \"alarm_chain_count\": None,  # int: Correlated downstream alarm event count\n        \"parity_ok\": None,  # bool: True when NaiveSensorIndexer and indexed BST/BFS engine agree\n    }\n"
      }
    ],
    "complexityTrajectory": "List → Hash Table → BST → Fault BFS"
  },
  {
    "slug": "warehouse-robot",
    "number": 4,
    "title": "Warehouse Robot Item Lookup + Shortest Grid Path",
    "course_id": "dsa",
    "summary": "Locate warehouse SKUs in O(1) expected time, prioritize pick orders, and route a mobile robot around shelves. REQUIRED CORE: plain list baseline, hash SKU table, single binary MinHeap order dispatch, and unweighted 4-neighbor 2D occupancy-grid BFS. OPTIONAL BONUS: live stock-decrement BST and multi-source packing-station BFS.",
    "websiteUrl": "../../spring/dsa-14w/projects/warehouse-robot.html",
    "inputFormat": "SKU CSV + ASCII floor grid",
    "chips": [
      "List → Hash → Min-Heap → 2D Grid BFS",
      "SKU CSV + ASCII floor grid",
      "Graded in PyQuest"
    ],
    "publicSample": "# warehouse_grid.txt (6 rows x 10 cols, 0-indexed)\nS...#....P\n.##.#.##..\n....#.....\n.###.###.#\n..........\n..#...#...\n\n# inventory.csv (sku,name,row,col,qty)\nSKU-BRG-608,Ball Bearing 608,0,2,40\nSKU-BLT-GT2,GT2 Timing Belt,2,3,12\nSKU-MTR-N17,NEMA17 Stepper,2,8,6\nSKU-SNS-IND,Inductive Sensor,4,5,3\nSKU-DRV-A49,Stepper Driver,4,9,18\nSKU-CPL-5X8,Shaft Coupler 5x8,5,1,0\nSKU-PSW-24V,24V Power Supply,0,7,9\nSKU-LMT-SW1,Limit Switch,5,8,15\n\n# orders.csv (order_id,priority,sku,req_qty)\nORD-01,3,SKU-BLT-GT2,2\nORD-02,1,SKU-SNS-IND,2\nORD-03,2,SKU-MTR-N17,1\nORD-04,1,SKU-CPL-5X8,1\nORD-05,2,SKU-999-BAD,1\nORD-06,3,SKU-BRG-608,5",
    "starterCode": "\"\"\"DSA Project 04: Warehouse Robot Lookup & Grid BFS — Starter Skeleton.\"\"\"\n\nfrom collections import deque\n\n\nclass BinItem:\n    \"\"\"Warehouse SKU entry with pickup coordinates and stock count.\"\"\"\n\n    def __init__(self, sku, name, row, col, qty):\n        self.sku = sku\n        self.name = name\n        self.row = int(row)\n        self.col = int(col)\n        self.qty = int(qty)\n\n    def __repr__(self):\n        return f\"BinItem({self.sku!r}, pos=({self.row},{self.col}), qty={self.qty})\"\n\n\nclass WarehouseIndex:\n    \"\"\"SKU lookup + order priority dispatch (naive list vs hash + heap).\"\"\"\n\n    def __init__(self, use_fast=True):\n        self.use_fast = use_fast\n        self.items_list = []     # Week 4 naive store\n        self.items_by_sku = {}   # Week 8 hash store\n        self.order_heap = []     # Week 9 binary min-heap\n        self.ops = 0\n\n    def reset_ops(self):\n        self.ops = 0\n\n    def add_item(self, item):\n        \"\"\"Insert BinItem into naive list or hash table.\"\"\"\n        # TODO (Weeks 4 & 8): store item and count ops\n        raise NotImplementedError\n\n    def find_sku(self, sku):\n        \"\"\"Return BinItem for sku, or None if missing.\"\"\"\n        # TODO (Weeks 4 & 8): linear scan if not use_fast, else O(1) expected hash lookup\n        raise NotImplementedError\n\n    def submit_order(self, order_id, priority, sku, req_qty):\n        \"\"\"Enqueue a pick order ordered by (priority, order_id).\"\"\"\n        # TODO (Weeks 4 & 9): list append (naive) or min-heap push (fast)\n        raise NotImplementedError\n\n    def pop_next_order(self):\n        \"\"\"Remove and return highest-priority order, or None if empty.\"\"\"\n        # TODO (Weeks 4 & 9): linear min scan (naive) or min-heap pop (fast)\n        raise NotImplementedError\n\n    def __repr__(self):\n        mode = \"fast\" if self.use_fast else \"naive\"\n        return f\"WarehouseIndex(mode={mode}, ops={self.ops})\"\n\n\nclass WarehouseRobotGrid:\n    \"\"\"2D occupancy grid with unweighted 4-neighbor BFS pathfinding.\"\"\"\n\n    DIRS = [(-1, 0), (1, 0), (0, -1), (0, 1)]\n\n    def __init__(self, grid_lines):\n        self.grid = [list(line.strip()) for line in grid_lines if line.strip()]\n        self.rows = len(self.grid)\n        self.cols = len(self.grid[0]) if self.rows else 0\n        self.ops = 0\n\n    def reset_ops(self):\n        self.ops = 0\n\n    def is_free(self, r, c):\n        \"\"\"Return True if (r, c) is inside bounds and not '#'.\"\"\"\n        # TODO (Week 13): bounds check + obstacle check\n        raise NotImplementedError\n\n    def shortest_path(self, start, goal):\n        \"\"\"Return shortest list of (r, c) from start to goal via BFS, or None.\"\"\"\n        # TODO (Week 13): BFS using collections.deque + parent map + path rebuild\n        raise NotImplementedError\n\n    def plan_pick_trip(self, robot_pos, bin_pos, pack_pos):\n        \"\"\"Plan robot_pos -> bin_pos -> pack_pos; return combined path or None.\"\"\"\n        # TODO (Week 13): run two BFS legs and join without duplicating bin_pos\n        raise NotImplementedError\n\n    def __repr__(self):\n        return f\"WarehouseRobotGrid({self.rows}x{self.cols}, ops={self.ops})\"\n\n# --- PyQuest Entry Point ---\ndef run_step(dataset):\n    \"\"\"Entry point invoked by PyQuest Project Lab on your variant dataset.\"\"\"\n    # TODO: Implement and return the output dict for your active weekly milestone step.\n    raise NotImplementedError(\"Implement run_step(dataset) for your current project step\")\n",
    "outputSchema": {
      "w04_naive": [
        {
          "key": "served_orders",
          "type": "list[str]",
          "desc": "Order IDs fulfilled in FIFO arrival order"
        },
        {
          "key": "missing_sku_count",
          "type": "int",
          "desc": "Orders referencing unknown SKUs"
        },
        {
          "key": "out_of_stock_count",
          "type": "int",
          "desc": "Orders rejected for insufficient stock"
        },
        {
          "key": "remaining_qty_total",
          "type": "int",
          "desc": "Sum of remaining inventory quantities"
        }
      ],
      "w07_improve1": [
        {
          "key": "served_orders",
          "type": "list[str]",
          "desc": "Fulfilled order IDs"
        },
        {
          "key": "sku_hits",
          "type": "int",
          "desc": "Hash SKU lookup hits"
        },
        {
          "key": "sku_misses",
          "type": "int",
          "desc": "Hash SKU lookup misses"
        },
        {
          "key": "out_of_stock_count",
          "type": "int",
          "desc": "Insufficient-stock orders"
        },
        {
          "key": "remaining_qty_total",
          "type": "int",
          "desc": "Total remaining stock across all bins"
        }
      ],
      "w09_improve2": [
        {
          "key": "served_orders",
          "type": "list[str]",
          "desc": "Order IDs fulfilled in Min-Heap (priority, seq, order_id) order"
        },
        {
          "key": "out_of_stock_count",
          "type": "int",
          "desc": "Orders failing stock check at dispatch"
        },
        {
          "key": "missing_sku_count",
          "type": "int",
          "desc": "Orders with unknown SKU"
        },
        {
          "key": "remaining_qty_total",
          "type": "int",
          "desc": "Total remaining inventory units"
        }
      ],
      "w12_graph": [
        {
          "key": "leg1_steps",
          "type": "int",
          "desc": "Unweighted 2D grid BFS steps from S to target bin (-1 if unreachable)"
        },
        {
          "key": "leg2_steps",
          "type": "int",
          "desc": "Unweighted 2D grid BFS steps from target bin to P (-1 if unreachable)"
        },
        {
          "key": "total_steps",
          "type": "int",
          "desc": "Total trip steps leg1 + leg2 (-1 if unreachable)"
        },
        {
          "key": "reachable",
          "type": "bool",
          "desc": "True if both S->bin and bin->P paths exist"
        },
        {
          "key": "unreachable_orders",
          "type": "int",
          "desc": "Count of valid orders whose bin cannot reach S or P"
        }
      ],
      "w14_bench": [
        {
          "key": "served_orders",
          "type": "list[str]",
          "desc": "Priority-dispatched reachable orders fulfilled"
        },
        {
          "key": "total_steps",
          "type": "int",
          "desc": "Total BFS grid steps across all served pick trips"
        },
        {
          "key": "unreachable_orders",
          "type": "int",
          "desc": "Valid-stock orders blocked by shelf walls"
        },
        {
          "key": "remaining_qty_total",
          "type": "int",
          "desc": "Remaining total stock"
        },
        {
          "key": "parity_ok",
          "type": "bool",
          "desc": "True when naive and fast warehouse indexes match 100%"
        }
      ]
    },
    "steps": [
      {
        "step_id": "w04_naive",
        "label": "Week 4: Naive list version & measurement",
        "week": 4,
        "due_week": 4,
        "order_idx": 1,
        "prompt": "Week 04 · Naive List Catalog & Queue Shift Baseline Implement NaiveWarehouseIndex storing BinItem records and incoming pick orders in plain Python lists. Measure O(n) SKU lookups and O(m²) priority/FIFO order dispatch with list.pop(0) across growing catalog sizes n = 200..3000 .",
        "outputKeys": [
          {
            "key": "served_orders",
            "type": "list[str]",
            "desc": "Order IDs fulfilled in FIFO arrival order"
          },
          {
            "key": "missing_sku_count",
            "type": "int",
            "desc": "Orders referencing unknown SKUs"
          },
          {
            "key": "out_of_stock_count",
            "type": "int",
            "desc": "Orders rejected for insufficient stock"
          },
          {
            "key": "remaining_qty_total",
            "type": "int",
            "desc": "Sum of remaining inventory quantities"
          }
        ],
        "starterCode": "\"\"\"DSA Project 04: Warehouse Robot Item Lookup + Shortest Grid Path\nMilestone: w04_naive — Week 4: Naive list version & measurement\nStarter skeleton only — implement your data structures and return all required keys.\n\"\"\"\n\n\ndef run_step(dataset):\n    \"\"\"Run w04_naive on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w04_naive): Replace None values with your computed results.\n    return {\n        \"served_orders\": None,  # list[str]: Order IDs fulfilled in FIFO arrival order\n        \"missing_sku_count\": None,  # int: Orders referencing unknown SKUs\n        \"out_of_stock_count\": None,  # int: Orders rejected for insufficient stock\n        \"remaining_qty_total\": None,  # int: Sum of remaining inventory quantities\n    }\n"
      },
      {
        "step_id": "w07_improve1",
        "label": "Weeks 7–8: First improvement (sorting + binary search / hash)",
        "week": 7,
        "due_week": 8,
        "order_idx": 2,
        "prompt": "Week 07 – Week 08 · Hash SKU Table & Sorted Aisle Search Replace linear SKU search with a hash table ( Week 08 ) mapping sku → BinItem in O(1) expected. Sort items by stock quantity ( Week 07 ) and query low-stock SKUs via binary search ( Week 06 ), comparing measured operations against Week 4.",
        "outputKeys": [
          {
            "key": "served_orders",
            "type": "list[str]",
            "desc": "Fulfilled order IDs"
          },
          {
            "key": "sku_hits",
            "type": "int",
            "desc": "Hash SKU lookup hits"
          },
          {
            "key": "sku_misses",
            "type": "int",
            "desc": "Hash SKU lookup misses"
          },
          {
            "key": "out_of_stock_count",
            "type": "int",
            "desc": "Insufficient-stock orders"
          },
          {
            "key": "remaining_qty_total",
            "type": "int",
            "desc": "Total remaining stock across all bins"
          }
        ],
        "starterCode": "\"\"\"DSA Project 04: Warehouse Robot Item Lookup + Shortest Grid Path\nMilestone: w07_improve1 — Weeks 7–8: First improvement (sorting + binary search / hash)\nStarter skeleton only — implement your data structures and return all required keys.\n\"\"\"\n\nfrom collections import deque\nimport heapq\n\ndef run_step(dataset):\n    \"\"\"Run w07_improve1 on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w07_improve1): Replace None values with your computed results.\n    return {\n        \"served_orders\": None,  # list[str]: Fulfilled order IDs\n        \"sku_hits\": None,  # int: Hash SKU lookup hits\n        \"sku_misses\": None,  # int: Hash SKU lookup misses\n        \"out_of_stock_count\": None,  # int: Insufficient-stock orders\n        \"remaining_qty_total\": None,  # int: Total remaining stock across all bins\n    }\n"
      },
      {
        "step_id": "w09_improve2",
        "label": "Weeks 9–11: Second improvement (heap or BST)",
        "week": 9,
        "due_week": 11,
        "order_idx": 3,
        "prompt": "Week 09 – Week 11 · Priority Pick Heap (CORE) Add a single binary MinHeap (Week 09) to dispatch pick orders by (priority, seq, order_id) in O(log m). (Optional Distinction / Bonus: maintain a live stock-quantity BST keyed by qty with delete/re-insert updates for low-stock range alerts.)",
        "outputKeys": [
          {
            "key": "served_orders",
            "type": "list[str]",
            "desc": "Order IDs fulfilled in Min-Heap (priority, seq, order_id) order"
          },
          {
            "key": "out_of_stock_count",
            "type": "int",
            "desc": "Orders failing stock check at dispatch"
          },
          {
            "key": "missing_sku_count",
            "type": "int",
            "desc": "Orders with unknown SKU"
          },
          {
            "key": "remaining_qty_total",
            "type": "int",
            "desc": "Total remaining inventory units"
          }
        ],
        "starterCode": "\"\"\"DSA Project 04: Warehouse Robot Item Lookup + Shortest Grid Path\nMilestone: w09_improve2 — Weeks 9–11: Second improvement (heap or BST)\nStarter skeleton only — implement your data structures and return all required keys.\n\"\"\"\n\nfrom collections import deque\nimport heapq\n\ndef run_step(dataset):\n    \"\"\"Run w09_improve2 on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w09_improve2): Replace None values with your computed results.\n    return {\n        \"served_orders\": None,  # list[str]: Order IDs fulfilled in Min-Heap (priority, seq, order_id) order\n        \"out_of_stock_count\": None,  # int: Orders failing stock check at dispatch\n        \"missing_sku_count\": None,  # int: Orders with unknown SKU\n        \"remaining_qty_total\": None,  # int: Total remaining inventory units\n    }\n"
      },
      {
        "step_id": "w12_graph",
        "label": "Weeks 12–13: Graph / BFS part",
        "week": 12,
        "due_week": 13,
        "order_idx": 4,
        "prompt": "Week 12 – Week 13 · Occupancy Grid Shortest Path (BFS) Build WarehouseRobotGrid ( Week 13 ) over the 2D occupancy map using 4-neighbor moves (Up, Down, Left, Right). Implement unweighted BFS with collections.deque and a parent dictionary to reconstruct the shortest collision-free path from robot pose → target bin → packing station P . Also benchmark deque.popleft() vs list.pop(0) on large grids to empirically compare O(R · C) vs O((R · C)²) worst-case.",
        "outputKeys": [
          {
            "key": "leg1_steps",
            "type": "int",
            "desc": "Unweighted 2D grid BFS steps from S to target bin (-1 if unreachable)"
          },
          {
            "key": "leg2_steps",
            "type": "int",
            "desc": "Unweighted 2D grid BFS steps from target bin to P (-1 if unreachable)"
          },
          {
            "key": "total_steps",
            "type": "int",
            "desc": "Total trip steps leg1 + leg2 (-1 if unreachable)"
          },
          {
            "key": "reachable",
            "type": "bool",
            "desc": "True if both S->bin and bin->P paths exist"
          },
          {
            "key": "unreachable_orders",
            "type": "int",
            "desc": "Count of valid orders whose bin cannot reach S or P"
          }
        ],
        "starterCode": "\"\"\"DSA Project 04: Warehouse Robot Item Lookup + Shortest Grid Path\nMilestone: w12_graph — Weeks 12–13: Graph / BFS part\nStarter skeleton only — implement your data structures and return all required keys.\n\"\"\"\n\nfrom collections import deque\nimport heapq\n\ndef run_step(dataset):\n    \"\"\"Run w12_graph on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w12_graph): Replace None values with your computed results.\n    return {\n        \"leg1_steps\": None,  # int: Unweighted 2D grid BFS steps from S to target bin (-1 if unreachable)\n        \"leg2_steps\": None,  # int: Unweighted 2D grid BFS steps from target bin to P (-1 if unreachable)\n        \"total_steps\": None,  # int: Total trip steps leg1 + leg2 (-1 if unreachable)\n        \"reachable\": None,  # bool: True if both S->bin and bin->P paths exist\n        \"unreachable_orders\": None,  # int: Count of valid orders whose bin cannot reach S or P\n    }\n"
      },
      {
        "step_id": "w14_bench",
        "label": "Week 14: Final benchmark — before vs after",
        "week": 14,
        "due_week": 14,
        "order_idx": 5,
        "prompt": "Week 14 · Final Benchmark Report & Live Presentation Plot operation counts across growing catalog sizes n and grid dimensions R × C . Run your full lookup + dispatch + BFS planner live on a new warehouse map and order batch, and perform one live code change.",
        "outputKeys": [
          {
            "key": "served_orders",
            "type": "list[str]",
            "desc": "Priority-dispatched reachable orders fulfilled"
          },
          {
            "key": "total_steps",
            "type": "int",
            "desc": "Total BFS grid steps across all served pick trips"
          },
          {
            "key": "unreachable_orders",
            "type": "int",
            "desc": "Valid-stock orders blocked by shelf walls"
          },
          {
            "key": "remaining_qty_total",
            "type": "int",
            "desc": "Remaining total stock"
          },
          {
            "key": "parity_ok",
            "type": "bool",
            "desc": "True when naive and fast warehouse indexes match 100%"
          }
        ],
        "starterCode": "\"\"\"DSA Project 04: Warehouse Robot Item Lookup + Shortest Grid Path\nMilestone: w14_bench — Week 14: Final benchmark — before vs after\nStarter skeleton only — implement your data structures and return all required keys.\n\"\"\"\n\nfrom collections import deque\nimport heapq\n\ndef run_step(dataset):\n    \"\"\"Run w14_bench on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w14_bench): Replace None values with your computed results.\n    return {\n        \"served_orders\": None,  # list[str]: Priority-dispatched reachable orders fulfilled\n        \"total_steps\": None,  # int: Total BFS grid steps across all served pick trips\n        \"unreachable_orders\": None,  # int: Valid-stock orders blocked by shelf walls\n        \"remaining_qty_total\": None,  # int: Remaining total stock\n        \"parity_ok\": None,  # bool: True when naive and fast warehouse indexes match 100%\n    }\n"
      }
    ],
    "complexityTrajectory": "List → Hash → Min-Heap → 2D Grid BFS"
  },
  {
    "slug": "vibration-spike",
    "number": 5,
    "title": "Vibration Spike Detector with Sliding Window and Top-k",
    "course_id": "dsa",
    "summary": "Monitor spindle accelerometer streams in bounded memory. REQUIRED CORE: list baseline, bounded deque/RingBuffer sliding window (O(1) eviction + window-max scan), hash mount spike index, size-k MinHeap for top-k spikes, simple amplitude BST, and mount-graph BFS. OPTIONAL BONUS: O(n) monotonic deque sliding-window optimization.",
    "websiteUrl": "../../spring/dsa-14w/projects/vibration-spike.html",
    "inputFormat": "Accelerometer CSV stream",
    "chips": [
      "List → Deque + Hash → Top-k Heap → Mount BFS",
      "Accelerometer CSV stream",
      "Graded in PyQuest"
    ],
    "publicSample": "# mount_links.csv (mount_a,mount_b)\nSPINDLE,BRG_FRONT\nBRG_FRONT,BRG_REAR\nBRG_REAR,GEARBOX\nGEARBOX,COLUMN\nCOLUMN,BASEPLATE\n\n# vibration_stream.csv (sample_idx,time_ms,mount_id,accel_g)\n# Practice params: window W=4, threshold=3.5 g, top k=3\n0,100,SPINDLE,1.20\n1,105,BRG_FRONT,1.45\n2,110,SPINDLE,4.10\n3,115,BRG_FRONT,3.85\n4,120,GEARBOX,2.10\n5,125,SPINDLE,5.60\n6,130,BRG_REAR,4.25\n7,135,SPINDLE,2.40\n8,140,COLUMN,1.15\n9,145,GEARBOX,4.90\n10,150,SPINDLE,6.30\n11,155,BRG_FRONT,5.10\n12,160,BASEPLATE,1.05\n13,165,SPINDLE,2.80\n14,170,BRG_REAR,3.60",
    "starterCode": "\"\"\"DSA Project 05: Vibration Spike Detector — Starter Skeleton (No Solutions).\"\"\"\n\nfrom collections import deque\n\n\nclass AccelSample:\n    \"\"\"Single accelerometer reading from a machine mount.\"\"\"\n\n    def __init__(self, sample_idx, time_ms, mount_id, accel_g):\n        self.sample_idx = int(sample_idx)\n        self.time_ms = int(time_ms)\n        self.mount_id = mount_id\n        self.accel_g = float(accel_g)\n\n    def __repr__(self):\n        return (\n            f\"AccelSample(i={self.sample_idx}, t={self.time_ms}ms, \"\n            f\"mount={self.mount_id!r}, g={self.accel_g:.2f})\"\n        )\n\n\nclass NaiveSpikeDetector:\n    \"\"\"Week 4 baseline: plain list window + full scan + full sort for top-k.\"\"\"\n\n    def __init__(self, window_size, threshold_g, top_k=5):\n        self.window_size = int(window_size)\n        self.threshold_g = float(threshold_g)\n        self.top_k = int(top_k)\n        self.window = []\n        self.spikes = []\n        self.ops = 0\n\n    def reset_ops(self):\n        self.ops = 0\n\n    def push_sample(self, sample):\n        \"\"\"Update sliding window (list.pop(0)), scan for window max, log spike.\"\"\"\n        # TODO (Week 4): append, pop(0) if over window_size, scan max, count ops\n        raise NotImplementedError\n\n    def get_top_k_spikes(self):\n        \"\"\"Return top-k spikes descending by accel_g via naive sort.\"\"\"\n        # TODO (Week 4): sort self.spikes and slice [:self.top_k], count ops\n        raise NotImplementedError\n\n    def __repr__(self):\n        return f\"NaiveSpikeDetector(W={self.window_size}, spikes={len(self.spikes)}, ops={self.ops})\"\n\n\nclass StreamingSpikeDetector:\n    \"\"\"Deque/RingBuffer (W4) + hash index (W8) + size-k MinHeap (W9) + BST (W11) + BFS (W12).\"\"\"\n\n    def __init__(self, window_size, threshold_g, top_k=5, mount_edges=None):\n        self.window_size = int(window_size)\n        self.threshold_g = float(threshold_g)\n        self.top_k = int(top_k)\n        self.window_deque = deque() # CORE W4: bounded sliding window (O(1) eviction)\n        self.mono_deque = deque()   # Optional Bonus: monotonic decreasing deque of indices\n        self.spikes_by_mount = {}   # Hash map: mount_id -> list[AccelSample]\n        self.top_k_heap = []        # Binary min-heap of size <= top_k\n        self.amp_bst = None         # BST keyed by accel_g (Week 11)\n        self.mount_graph = {}       # Adjacency list of frame mounts (Week 12)\n        self.ops = 0\n        if mount_edges:\n            for a, b in mount_edges:\n                self.add_mount_link(a, b)\n\n    def reset_ops(self):\n        self.ops = 0\n\n    def add_mount_link(self, mount_a, mount_b):\n        \"\"\"Register an undirected structural vibration link between two mounts.\"\"\"\n        # TODO (Week 12): update self.mount_graph\n        raise NotImplementedError\n\n    def push_sample(self, sample):\n        \"\"\"Update bounded deque window (Bonus: monotonic deque); update hash/heap/BST on spike.\"\"\"\n        # TODO (Weeks 4, 8, 9, 11 CORE): append to window_deque, popleft if len > window_size,\n        # compute window max, and update hash/heap/BST on spikes (Bonus: use mono_deque)\n        raise NotImplementedError\n\n    def get_top_k_spikes(self):\n        \"\"\"Return the top-k highest spikes from self.top_k_heap in descending order.\"\"\"\n        # TODO (Week 9): extract/sort the k items in self.top_k_heap\n        raise NotImplementedError\n\n    def spikes_in_band(self, g_lo, g_hi):\n        \"\"\"Pruned BST range query returning spikes with g_lo <= accel_g <= g_hi.\"\"\"\n        # TODO (Week 11): pruned in-order walk on self.amp_bst\n        raise NotImplementedError\n\n    def correlated_neighbor_spikes(self, origin_mount, time_ms, delta_ms, max_hops=2):\n        \"\"\"BFS neighboring mounts within max_hops; return spikes near time_ms.\"\"\"\n        # TODO (Weeks 12-13): BFS on self.mount_graph + check self.spikes_by_mount\n        raise NotImplementedError\n\n    def __repr__(self):\n        return f\"StreamingSpikeDetector(W={self.window_size}, k={self.top_k}, ops={self.ops})\"\n\n# --- PyQuest Entry Point ---\ndef run_step(dataset):\n    \"\"\"Entry point invoked by PyQuest Project Lab on your variant dataset.\"\"\"\n    # TODO: Implement and return the output dict for your active weekly milestone step.\n    raise NotImplementedError(\"Implement run_step(dataset) for your current project step\")\n",
    "outputSchema": {
      "w04_naive": [
        {
          "key": "spike_count",
          "type": "int",
          "desc": "Samples with accel_g >= threshold_g"
        },
        {
          "key": "window_max_peak",
          "type": "float",
          "desc": "Maximum sliding-window peak observed (4dp)"
        },
        {
          "key": "top_k_indices",
          "type": "list[int]",
          "desc": "Sample indices of top-k highest spikes (desc accel_g, asc index)"
        },
        {
          "key": "top_k_values",
          "type": "list[float]",
          "desc": "Accel values (g) of top-k spikes rounded to 4dp"
        }
      ],
      "w07_improve1": [
        {
          "key": "spike_count",
          "type": "int",
          "desc": "Total threshold-crossing spikes"
        },
        {
          "key": "window_max_peak",
          "type": "float",
          "desc": "Peak sliding-window max via deque sliding window (4dp; optional monotonic deque bonus)"
        },
        {
          "key": "rolling_max_last",
          "type": "float",
          "desc": "Sliding-window max at the final sample (4dp)"
        },
        {
          "key": "mount_spike_counts",
          "type": "dict",
          "desc": "Dictionary mapping mount_id -> spike count"
        }
      ],
      "w09_improve2": [
        {
          "key": "spike_count",
          "type": "int",
          "desc": "Total spikes detected"
        },
        {
          "key": "top_k_indices",
          "type": "list[int]",
          "desc": "Top-k spike indices maintained by size-k Min-Heap"
        },
        {
          "key": "top_k_values",
          "type": "list[float]",
          "desc": "Top-k spike g-values (4dp)"
        },
        {
          "key": "band_count",
          "type": "int",
          "desc": "Spikes inside dataset.g_band [g_lo, g_hi]"
        },
        {
          "key": "bst_height",
          "type": "int",
          "desc": "Height of spike magnitude BST (node-count height: empty=0, single node=1)"
        }
      ],
      "w12_graph": [
        {
          "key": "correlated_mounts",
          "type": "list[str]",
          "desc": "Sorted neighbor mounts within max_hops spiking within ±delta_ms"
        },
        {
          "key": "correlated_spike_count",
          "type": "int",
          "desc": "Count of correlated neighbor spike samples"
        },
        {
          "key": "min_hops",
          "type": "int",
          "desc": "Minimum mount-graph hops to a correlated neighbor spike (-1 if none)"
        }
      ],
      "w14_bench": [
        {
          "key": "spike_count",
          "type": "int",
          "desc": "Total threshold spikes"
        },
        {
          "key": "top_k_indices",
          "type": "list[int]",
          "desc": "Top-k worst spike indices"
        },
        {
          "key": "correlated_mounts",
          "type": "list[str]",
          "desc": "Correlated neighbor mounts via BFS"
        },
        {
          "key": "window_max_peak",
          "type": "float",
          "desc": "Peak sliding-window acceleration (4dp)"
        },
        {
          "key": "parity_ok",
          "type": "bool",
          "desc": "True when NaiveSpikeDetector and StreamingSpikeDetector agree"
        }
      ]
    },
    "steps": [
      {
        "step_id": "w04_naive",
        "label": "Week 4: Naive list version & measurement",
        "week": 4,
        "due_week": 4,
        "order_idx": 1,
        "prompt": "Week 04 · Naive Sliding List & Fixed RingBuffer Implement NaiveSpikeDetector using plain Python lists: maintain the active window with append + pop(0) , scan all W items on every step to find the window maximum, and sort all flagged spikes to find the top- k . Measure self.ops as n and window width W grow (e.g., W = 10, 50, 200 ) to verify empirically the O(n · W) cost.",
        "outputKeys": [
          {
            "key": "spike_count",
            "type": "int",
            "desc": "Samples with accel_g >= threshold_g"
          },
          {
            "key": "window_max_peak",
            "type": "float",
            "desc": "Maximum sliding-window peak observed (4dp)"
          },
          {
            "key": "top_k_indices",
            "type": "list[int]",
            "desc": "Sample indices of top-k highest spikes (desc accel_g, asc index)"
          },
          {
            "key": "top_k_values",
            "type": "list[float]",
            "desc": "Accel values (g) of top-k spikes rounded to 4dp"
          }
        ],
        "starterCode": "\"\"\"DSA Project 05: Vibration Spike Detector with Sliding Window and Top-k\nMilestone: w04_naive — Week 4: Naive list version & measurement\nStarter skeleton only — implement your data structures and return all required keys.\n\"\"\"\n\n\ndef run_step(dataset):\n    \"\"\"Run w04_naive on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w04_naive): Replace None values with your computed results.\n    return {\n        \"spike_count\": None,  # int: Samples with accel_g >= threshold_g\n        \"window_max_peak\": None,  # float: Maximum sliding-window peak observed (4dp)\n        \"top_k_indices\": None,  # list[int]: Sample indices of top-k highest spikes (desc accel_g, asc index)\n        \"top_k_values\": None,  # list[float]: Accel values (g) of top-k spikes rounded to 4dp\n    }\n"
      },
      {
        "step_id": "w07_improve1",
        "label": "Weeks 7–8: First improvement (sorting + binary search / hash)",
        "week": 7,
        "due_week": 8,
        "order_idx": 2,
        "prompt": "Week 07 – Week 08 · Deque / RingBuffer Sliding Window & Hash Spike Index (CORE) Replace list.pop(0) shifts with a bounded collections.deque or fixed-capacity RingBuffer (W04) for O(1) eviction and scan the active W-element window for each step's maximum. Index flagged spikes by mount_id in a hash table (Week 08) for O(1) expected mount counts. (Optional Distinction / Bonus: upgrade window max to an O(n) monotonic decreasing deque of indices.)",
        "outputKeys": [
          {
            "key": "spike_count",
            "type": "int",
            "desc": "Total threshold-crossing spikes"
          },
          {
            "key": "window_max_peak",
            "type": "float",
            "desc": "Peak sliding-window max via deque sliding window (4dp; optional monotonic deque bonus)"
          },
          {
            "key": "rolling_max_last",
            "type": "float",
            "desc": "Sliding-window max at the final sample (4dp)"
          },
          {
            "key": "mount_spike_counts",
            "type": "dict",
            "desc": "Dictionary mapping mount_id -> spike count"
          }
        ],
        "starterCode": "\"\"\"DSA Project 05: Vibration Spike Detector with Sliding Window and Top-k\nMilestone: w07_improve1 — Weeks 7–8: First improvement (sorting + binary search / hash)\nStarter skeleton only — implement your data structures and return all required keys.\n\"\"\"\n\nfrom collections import deque\nimport heapq\n\ndef run_step(dataset):\n    \"\"\"Run w07_improve1 on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w07_improve1): Replace None values with your computed results.\n    return {\n        \"spike_count\": None,  # int: Total threshold-crossing spikes\n        \"window_max_peak\": None,  # float: Peak sliding-window max via deque sliding window (4dp; optional monotonic deque bonus)\n        \"rolling_max_last\": None,  # float: Sliding-window max at the final sample (4dp)\n        \"mount_spike_counts\": None,  # dict: Dictionary mapping mount_id -> spike count\n    }\n"
      },
      {
        "step_id": "w09_improve2",
        "label": "Weeks 9–11: Second improvement (heap or BST)",
        "week": 9,
        "due_week": 11,
        "order_idx": 3,
        "prompt": "Week 09 – Week 11 · Size-k Min-Heap & Amplitude BST (CORE) Maintain a single binary MinHeap (Week 09) capped at size k to track the top-k highest vibration spikes in O(log k) per spike. Add a simple BST (Week 11) keyed by peak amplitude accel_g using CORE insert, in-order band filter for [g_lo, g_hi], and node-count bst_height (empty=0, single node=1). (Optional Bonus: pruned BST subtree skipping.)",
        "outputKeys": [
          {
            "key": "spike_count",
            "type": "int",
            "desc": "Total spikes detected"
          },
          {
            "key": "top_k_indices",
            "type": "list[int]",
            "desc": "Top-k spike indices maintained by size-k Min-Heap"
          },
          {
            "key": "top_k_values",
            "type": "list[float]",
            "desc": "Top-k spike g-values (4dp)"
          },
          {
            "key": "band_count",
            "type": "int",
            "desc": "Spikes inside dataset.g_band [g_lo, g_hi]"
          },
          {
            "key": "bst_height",
            "type": "int",
            "desc": "Height of spike magnitude BST (node-count height: empty=0, single node=1)"
          }
        ],
        "starterCode": "\"\"\"DSA Project 05: Vibration Spike Detector with Sliding Window and Top-k\nMilestone: w09_improve2 — Weeks 9–11: Second improvement (heap or BST)\nStarter skeleton only — implement your data structures and return all required keys.\n\"\"\"\n\nfrom collections import deque\nimport heapq\n\ndef run_step(dataset):\n    \"\"\"Run w09_improve2 on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w09_improve2): Replace None values with your computed results.\n    return {\n        \"spike_count\": None,  # int: Total spikes detected\n        \"top_k_indices\": None,  # list[int]: Top-k spike indices maintained by size-k Min-Heap\n        \"top_k_values\": None,  # list[float]: Top-k spike g-values (4dp)\n        \"band_count\": None,  # int: Spikes inside dataset.g_band [g_lo, g_hi]\n        \"bst_height\": None,  # int: Height of spike magnitude BST (node-count height: empty=0, single node=1)\n    }\n"
      },
      {
        "step_id": "w12_graph",
        "label": "Weeks 12–13: Graph / BFS part",
        "week": 12,
        "due_week": 13,
        "order_idx": 4,
        "prompt": "Week 12 – Week 13 · Machine-Frame Mount Graph (BFS) Model the physical machine frame (spindle, front bearing, rear bearing, gearbox, column, baseplate) as an unweighted undirected Graph ( Week 12 ). When a spike exceeds threshold on a mount at time t0 , run BFS up to max_hops structural hops and query the hash spike index to report whether neighboring mounts saw correlated spikes within ±delta_ms .",
        "outputKeys": [
          {
            "key": "correlated_mounts",
            "type": "list[str]",
            "desc": "Sorted neighbor mounts within max_hops spiking within ±delta_ms"
          },
          {
            "key": "correlated_spike_count",
            "type": "int",
            "desc": "Count of correlated neighbor spike samples"
          },
          {
            "key": "min_hops",
            "type": "int",
            "desc": "Minimum mount-graph hops to a correlated neighbor spike (-1 if none)"
          }
        ],
        "starterCode": "\"\"\"DSA Project 05: Vibration Spike Detector with Sliding Window and Top-k\nMilestone: w12_graph — Weeks 12–13: Graph / BFS part\nStarter skeleton only — implement your data structures and return all required keys.\n\"\"\"\n\nfrom collections import deque\nimport heapq\n\ndef run_step(dataset):\n    \"\"\"Run w12_graph on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w12_graph): Replace None values with your computed results.\n    return {\n        \"correlated_mounts\": None,  # list[str]: Sorted neighbor mounts within max_hops spiking within ±delta_ms\n        \"correlated_spike_count\": None,  # int: Count of correlated neighbor spike samples\n        \"min_hops\": None,  # int: Minimum mount-graph hops to a correlated neighbor spike (-1 if none)\n    }\n"
      },
      {
        "step_id": "w14_bench",
        "label": "Week 14: Final benchmark — before vs after",
        "week": 14,
        "due_week": 14,
        "order_idx": 5,
        "prompt": "Week 14 · Final Benchmark Report & Live Presentation Plot operation counts across growing n comparing NaiveSpikeDetector (list.pop(0) + full sort) vs StreamingSpikeDetector (deque + hash + size-k min-heap). (Optional Bonus: add a window-width W curve comparing window scan vs monotonic deque.) Present live on an unseen vibration stream and make one live code change.",
        "outputKeys": [
          {
            "key": "spike_count",
            "type": "int",
            "desc": "Total threshold spikes"
          },
          {
            "key": "top_k_indices",
            "type": "list[int]",
            "desc": "Top-k worst spike indices"
          },
          {
            "key": "correlated_mounts",
            "type": "list[str]",
            "desc": "Correlated neighbor mounts via BFS"
          },
          {
            "key": "window_max_peak",
            "type": "float",
            "desc": "Peak sliding-window acceleration (4dp)"
          },
          {
            "key": "parity_ok",
            "type": "bool",
            "desc": "True when NaiveSpikeDetector and StreamingSpikeDetector agree"
          }
        ],
        "starterCode": "\"\"\"DSA Project 05: Vibration Spike Detector with Sliding Window and Top-k\nMilestone: w14_bench — Week 14: Final benchmark — before vs after\nStarter skeleton only — implement your data structures and return all required keys.\n\"\"\"\n\nfrom collections import deque\nimport heapq\n\ndef run_step(dataset):\n    \"\"\"Run w14_bench on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w14_bench): Replace None values with your computed results.\n    return {\n        \"spike_count\": None,  # int: Total threshold spikes\n        \"top_k_indices\": None,  # list[int]: Top-k worst spike indices\n        \"correlated_mounts\": None,  # list[str]: Correlated neighbor mounts via BFS\n        \"window_max_peak\": None,  # float: Peak sliding-window acceleration (4dp)\n        \"parity_ok\": None,  # bool: True when NaiveSpikeDetector and StreamingSpikeDetector agree\n    }\n"
      }
    ],
    "complexityTrajectory": "List → Deque + Hash → Top-k Heap → Mount BFS"
  },
  {
    "slug": "parts-inventory",
    "number": 6,
    "title": "Parts Inventory with Prefix Search",
    "course_id": "dsa",
    "summary": "Search spare-parts codes by prefix and check assembly Bills of Materials (BOM). REQUIRED CORE: list baseline, sorted list + lower_bound binary search + hash map, insert-only BST (node-count height before deletes + hash-filtered active prefix walk, zero 3-case BST deletion) + low-stock heap/sort, and BOM leaf BFS. OPTIONAL BONUS: in-place 3-case BST delete, prefix upper-bound pruning, and circular BOM cycle check.",
    "websiteUrl": "../../spring/dsa-14w/projects/parts-inventory.html",
    "inputFormat": "CSV catalog + BOM edges",
    "chips": [
      "List → Sorted + Binary Search → BST → BOM BFS",
      "CSV catalog + BOM edges",
      "Graded in PyQuest"
    ],
    "publicSample": "# bom_edges.csv (parent_code,child_code)\nASSY-ARM-01,ASSY-WRIST-01\nASSY-ARM-01,MTR-STEP-23\nASSY-ARM-01,PWR-PSU-24V\nASSY-WRIST-01,MTR-STEP-17\nASSY-WRIST-01,SNS-HALL-02\nASSY-WRIST-01,BRG-608-ZZ\n\n# parts_catalog.csv (part_code,name,category,stock,bin_loc)\nMTR-STEP-17,NEMA 17 Stepper Motor,MOTOR,14,B-01\nSNS-HALL-02,Hall Effect Sensor,SENSOR,3,S-04\nBRG-608-ZZ,608ZZ Ball Bearing,FASTENER,48,F-12\nMTR-BLDC-24,24V Brushless Motor,MOTOR,5,B-03\nPWR-PSU-24V,24V 10A Power Supply,POWER,2,P-01\nSNS-OPT-LMT,Optical Limit Switch,SENSOR,11,S-02\nMTR-STEP-23,NEMA 23 Stepper Motor,MOTOR,6,B-02\nCTL-STM-F4,STM32F4 Controller,ELECTRONICS,4,E-01\nSNS-IMU-605,6-DOF IMU Module,SENSOR,0,S-06\nMTR-SRVO-9G,Micro Servo 9g,MOTOR,22,B-05\nPWR-REG-5V,5V Buck Converter,POWER,19,P-03\nCTL-DRV-220,TMC2209 Stepper Driver,ELECTRONICS,7,E-04\nFST-M3-12,M3x12 Socket Screw,FASTENER,120,F-01",
    "starterCode": "\"\"\"DSA Project 06: Parts Inventory with Prefix Search — Starter Skeleton.\"\"\"\n\nfrom collections import deque\n\n\nclass PartRecord:\n    \"\"\"Single spare part in the mechatronics inventory.\"\"\"\n\n    def __init__(self, part_code, name, category, stock, bin_loc):\n        self.part_code = part_code.strip().upper()\n        self.name = name\n        self.category = category\n        self.stock = int(stock)\n        self.bin_loc = bin_loc\n\n    def __repr__(self):\n        return f\"PartRecord({self.part_code!r}, stock={self.stock}, bin={self.bin_loc!r})\"\n\n\nclass PartBSTNode:\n    \"\"\"BST node keyed by uppercase part_code.\"\"\"\n\n    def __init__(self, part):\n        self.key = part.part_code\n        self.part = part\n        self.left = None\n        self.right = None\n\n\nclass NaivePartsInventory:\n    \"\"\"Week 4 baseline using an unsorted Python list.\"\"\"\n\n    def __init__(self):\n        self.parts = []\n        self.ops = 0\n\n    def reset_ops(self):\n        self.ops = 0\n\n    def add_part(self, part):\n        \"\"\"Update existing part_code or append to list (linear scan).\"\"\"\n        # TODO (Week 4): scan self.parts, count comparisons\n        raise NotImplementedError\n\n    def prefix_search(self, prefix):\n        \"\"\"Return sorted list of PartRecord whose code starts with prefix.\"\"\"\n        # TODO (Week 4): scan all parts, count ops\n        raise NotImplementedError\n\n    def __repr__(self):\n        return f\"NaivePartsInventory(count={len(self.parts)}, ops={self.ops})\"\n\n\nclass SortedArrayInventory:\n    \"\"\"Week 7-8 improvement: sorted list + binary search + hash exact lookup.\"\"\"\n\n    def __init__(self):\n        self.sorted_parts = []\n        self.by_code = {}\n        self.ops = 0\n\n    def reset_ops(self):\n        self.ops = 0\n\n    def bulk_load(self, parts):\n        \"\"\"Sort parts by part_code (merge sort) and populate hash map.\"\"\"\n        # TODO (Weeks 7-8): sort once and count comparisons\n        raise NotImplementedError\n\n    def insert_live(self, part):\n        \"\"\"Insert part into sorted_parts keeping order (measure O(n) shift).\"\"\"\n        # TODO (Week 7): binary search position + list insert (count shifts!)\n        raise NotImplementedError\n\n    def prefix_search(self, prefix):\n        \"\"\"Find lower bound via binary search, collect matching prefix slice.\"\"\"\n        # TODO (Week 6/7): custom binary search lower bound + scan k matches\n        raise NotImplementedError\n\n    def __repr__(self):\n        return f\"SortedArrayInventory(count={len(self.sorted_parts)}, ops={self.ops})\"\n\n\nclass BSTPartsInventory:\n    \"\"\"Week 9-13 upgrade: BST prefix search + hash exact map + BOM BFS.\"\"\"\n\n    def __init__(self, bom_edges=None):\n        self.root = None\n        self.by_code = {}\n        self.bom_graph = {}\n        self.ops = 0\n        if bom_edges:\n            for parent, child in bom_edges:\n                self.add_bom_edge(parent, child)\n\n    def reset_ops(self):\n        self.ops = 0\n\n    def add_bom_edge(self, parent_code, child_code):\n        \"\"\"Register directed BOM dependency parent_code -> child_code.\"\"\"\n        # TODO (Week 12): populate self.bom_graph\n        raise NotImplementedError\n\n    def insert(self, part):\n        \"\"\"Insert or update part in BST and hash map.\"\"\"\n        # TODO (Week 11): BST insert + by_code update, count comparisons\n        raise NotImplementedError\n\n    def delete(self, part_code):\n        \"\"\"Remove part_code from by_code hash map (Bonus: in-place 3-case BST delete).\"\"\"\n        # TODO (Week 11 CORE): remove from self.by_code so in-order walk skips it\n        # (Optional Bonus: implement 0/1/2-child BST delete with in-order successor)\n        raise NotImplementedError\n\n    def prefix_search(self, prefix):\n        \"\"\"In-order BST walk returning active PartRecords matching prefix.\"\"\"\n        # TODO (Week 11 CORE): in-order BST walk checking part_code in by_code & startswith(prefix)\n        # (Optional Bonus: prune left/right subtrees outside prefix bounds)\n        raise NotImplementedError\n\n    def check_assembly_bom(self, assembly_code):\n        \"\"\"BFS all required parts under assembly_code; report available vs missing.\"\"\"\n        # TODO (Weeks 12-13): BFS on self.bom_graph + O(1) expected stock check in by_code\n        raise NotImplementedError\n\n    def __repr__(self):\n        return f\"BSTPartsInventory(count={len(self.by_code)}, ops={self.ops})\"\n\n# --- PyQuest Entry Point ---\ndef run_step(dataset):\n    \"\"\"Entry point invoked by PyQuest Project Lab on your variant dataset.\"\"\"\n    # TODO: Implement and return the output dict for your active weekly milestone step.\n    raise NotImplementedError(\"Implement run_step(dataset) for your current project step\")\n",
    "outputSchema": {
      "w04_naive": [
        {
          "key": "total_parts",
          "type": "int",
          "desc": "Unique part codes in catalog"
        },
        {
          "key": "prefix_matches",
          "type": "list[str]",
          "desc": "Sorted part codes starting with dataset.query_prefix"
        },
        {
          "key": "low_stock_count",
          "type": "int",
          "desc": "Parts with stock <= dataset.low_stock_limit"
        },
        {
          "key": "duplicate_count",
          "type": "int",
          "desc": "Duplicate part_code entries merged/ignored"
        }
      ],
      "w07_improve1": [
        {
          "key": "total_parts",
          "type": "int",
          "desc": "Unique part codes in sorted array"
        },
        {
          "key": "prefix_matches",
          "type": "list[str]",
          "desc": "Sorted prefix matches via binary search bounds"
        },
        {
          "key": "binary_hits",
          "type": "int",
          "desc": "Exact code lookups found via binary search"
        },
        {
          "key": "binary_misses",
          "type": "int",
          "desc": "Exact code lookups not present"
        }
      ],
      "w09_improve2": [
        {
          "key": "total_parts",
          "type": "int",
          "desc": "Unique parts after live inserts and hash-filtered deletes (optional in-place BST delete)"
        },
        {
          "key": "prefix_matches",
          "type": "list[str]",
          "desc": "Sorted prefix matches from BST range walk"
        },
        {
          "key": "bst_height",
          "type": "int",
          "desc": "Height of part_code BST before deletes (node-count height: empty=0, single node=1)"
        },
        {
          "key": "lowest_stock_codes",
          "type": "list[str]",
          "desc": "Top-k lowest stock part codes ordered by (stock, part_code)"
        }
      ],
      "w12_graph": [
        {
          "key": "bom_components",
          "type": "list[str]",
          "desc": "Sorted leaf/child component codes reachable from dataset.assembly_code"
        },
        {
          "key": "missing_stock_codes",
          "type": "list[str]",
          "desc": "Sorted BOM component codes with stock == 0 or missing from catalog"
        },
        {
          "key": "can_build",
          "type": "bool",
          "desc": "True if all BOM components have stock > 0"
        },
        {
          "key": "max_bom_depth",
          "type": "int",
          "desc": "Maximum BFS depth in BOM DAG from assembly_code"
        }
      ],
      "w14_bench": [
        {
          "key": "total_parts",
          "type": "int",
          "desc": "Unique catalog parts"
        },
        {
          "key": "prefix_matches",
          "type": "list[str]",
          "desc": "Sorted prefix matches"
        },
        {
          "key": "bom_components",
          "type": "list[str]",
          "desc": "BOM reachable components"
        },
        {
          "key": "can_build",
          "type": "bool",
          "desc": "Whether target assembly is buildable"
        },
        {
          "key": "parity_ok",
          "type": "bool",
          "desc": "True when naive, sorted-bisect, and BST inventories agree"
        }
      ]
    },
    "steps": [
      {
        "step_id": "w04_naive",
        "label": "Week 4: Naive list version & measurement",
        "week": 4,
        "due_week": 4,
        "order_idx": 1,
        "prompt": "Week 04 · Naive List Baseline Build NaivePartsInventory using an unsorted Python list. Implement add_part , find_exact , prefix_search ( code.startswith(prefix) ), and lowest_stock(k) by linear scans. Measure total comparisons across q = 300 prefix queries for catalog sizes n = 200, 600, 1500, 3000 .",
        "outputKeys": [
          {
            "key": "total_parts",
            "type": "int",
            "desc": "Unique part codes in catalog"
          },
          {
            "key": "prefix_matches",
            "type": "list[str]",
            "desc": "Sorted part codes starting with dataset.query_prefix"
          },
          {
            "key": "low_stock_count",
            "type": "int",
            "desc": "Parts with stock <= dataset.low_stock_limit"
          },
          {
            "key": "duplicate_count",
            "type": "int",
            "desc": "Duplicate part_code entries merged/ignored"
          }
        ],
        "starterCode": "\"\"\"DSA Project 06: Parts Inventory with Prefix Search\nMilestone: w04_naive — Week 4: Naive list version & measurement\nStarter skeleton only — implement your data structures and return all required keys.\n\"\"\"\n\n\ndef run_step(dataset):\n    \"\"\"Run w04_naive on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w04_naive): Replace None values with your computed results.\n    return {\n        \"total_parts\": None,  # int: Unique part codes in catalog\n        \"prefix_matches\": None,  # list[str]: Sorted part codes starting with dataset.query_prefix\n        \"low_stock_count\": None,  # int: Parts with stock <= dataset.low_stock_limit\n        \"duplicate_count\": None,  # int: Duplicate part_code entries merged/ignored\n    }\n"
      },
      {
        "step_id": "w07_improve1",
        "label": "Weeks 7–8: First improvement (sorting + binary search / hash)",
        "week": 7,
        "due_week": 8,
        "order_idx": 2,
        "prompt": "Week 07 – Week 08 · Sorted List + Binary Search & Hash Map Sort the catalog once using merge sort ( Week 07 ) and implement custom lower-bound binary search ( Week 06 ) so prefix_search jumps straight to the first matching code in O(log n) and reads only the k matches. Add a hash table ( Week 08 ) for O(1) expected exact lookup. Also measure the O(n) shift penalty when inserting new parts into a sorted list.",
        "outputKeys": [
          {
            "key": "total_parts",
            "type": "int",
            "desc": "Unique part codes in sorted array"
          },
          {
            "key": "prefix_matches",
            "type": "list[str]",
            "desc": "Sorted prefix matches via binary search bounds"
          },
          {
            "key": "binary_hits",
            "type": "int",
            "desc": "Exact code lookups found via binary search"
          },
          {
            "key": "binary_misses",
            "type": "int",
            "desc": "Exact code lookups not present"
          }
        ],
        "starterCode": "\"\"\"DSA Project 06: Parts Inventory with Prefix Search\nMilestone: w07_improve1 — Weeks 7–8: First improvement (sorting + binary search / hash)\nStarter skeleton only — implement your data structures and return all required keys.\n\"\"\"\n\nfrom collections import deque\nimport heapq\n\ndef run_step(dataset):\n    \"\"\"Run w07_improve1 on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w07_improve1): Replace None values with your computed results.\n    return {\n        \"total_parts\": None,  # int: Unique part codes in sorted array\n        \"prefix_matches\": None,  # list[str]: Sorted prefix matches via binary search bounds\n        \"binary_hits\": None,  # int: Exact code lookups found via binary search\n        \"binary_misses\": None,  # int: Exact code lookups not present\n    }\n"
      },
      {
        "step_id": "w09_improve2",
        "label": "Weeks 9–11: Second improvement (heap or BST)",
        "week": 9,
        "due_week": 11,
        "order_idx": 3,
        "prompt": "Week 09 – Week 11 · BST Prefix Search & Low-Stock Heap (CORE — No 3-Case BST Delete Required) Build a BST (Week 11) ordered lexicographically by part_code using CORE insert and measure node-count bst_height (empty=0, single node=1) BEFORE deletes. Handle delete_codes in CORE by removing them from the by_code hash map and skipping deleted codes during a CORE in-order BST walk matching startswith(prefix). Report lowest_stock_codes with a single MinHeap (Week 09) or W7 sort. (Optional Distinction / Bonus: in-place 3-case BST deletion with successor replacement and right-subtree prefix upper-bound pruning.)",
        "outputKeys": [
          {
            "key": "total_parts",
            "type": "int",
            "desc": "Unique parts after live inserts and hash-filtered deletes (optional in-place BST delete)"
          },
          {
            "key": "prefix_matches",
            "type": "list[str]",
            "desc": "Sorted prefix matches from BST range walk"
          },
          {
            "key": "bst_height",
            "type": "int",
            "desc": "Height of part_code BST before deletes (node-count height: empty=0, single node=1)"
          },
          {
            "key": "lowest_stock_codes",
            "type": "list[str]",
            "desc": "Top-k lowest stock part codes ordered by (stock, part_code)"
          }
        ],
        "starterCode": "\"\"\"DSA Project 06: Parts Inventory with Prefix Search\nMilestone: w09_improve2 — Weeks 9–11: Second improvement (heap or BST)\nStarter skeleton only — implement your data structures and return all required keys.\n\"\"\"\n\nfrom collections import deque\nimport heapq\n\ndef run_step(dataset):\n    \"\"\"Run w09_improve2 on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w09_improve2): Replace None values with your computed results.\n    return {\n        \"total_parts\": None,  # int: Unique parts after live inserts and hash-filtered deletes (optional in-place BST delete)\n        \"prefix_matches\": None,  # list[str]: Sorted prefix matches from BST range walk\n        \"bst_height\": None,  # int: Height of part_code BST before deletes (node-count height: empty=0, single node=1)\n        \"lowest_stock_codes\": None,  # list[str]: Top-k lowest stock part codes ordered by (stock, part_code)\n    }\n"
      },
      {
        "step_id": "w12_graph",
        "label": "Weeks 12–13: Graph / BFS part",
        "week": 12,
        "due_week": 13,
        "order_idx": 4,
        "prompt": "Week 12 – Week 13 · Bill-of-Materials Dependency Graph (CORE BFS) Model assembly-to-part dependencies as a directed adjacency-list Graph (Week 12, e.g., ASSY-ARM → ASSY-WRIST → MTR-STEP-17). Run CORE BFS from assembly_code to expand all required leaf spare parts (reachable nodes with no outgoing BOM edges), verify stock in O(1) expected via by_code, and record max_bom_depth. (Optional Distinction / Bonus: circular BOM cycle detection via DFS.)",
        "outputKeys": [
          {
            "key": "bom_components",
            "type": "list[str]",
            "desc": "Sorted leaf/child component codes reachable from dataset.assembly_code"
          },
          {
            "key": "missing_stock_codes",
            "type": "list[str]",
            "desc": "Sorted BOM component codes with stock == 0 or missing from catalog"
          },
          {
            "key": "can_build",
            "type": "bool",
            "desc": "True if all BOM components have stock > 0"
          },
          {
            "key": "max_bom_depth",
            "type": "int",
            "desc": "Maximum BFS depth in BOM DAG from assembly_code"
          }
        ],
        "starterCode": "\"\"\"DSA Project 06: Parts Inventory with Prefix Search\nMilestone: w12_graph — Weeks 12–13: Graph / BFS part\nStarter skeleton only — implement your data structures and return all required keys.\n\"\"\"\n\nfrom collections import deque\nimport heapq\n\ndef run_step(dataset):\n    \"\"\"Run w12_graph on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w12_graph): Replace None values with your computed results.\n    return {\n        \"bom_components\": None,  # list[str]: Sorted leaf/child component codes reachable from dataset.assembly_code\n        \"missing_stock_codes\": None,  # list[str]: Sorted BOM component codes with stock == 0 or missing from catalog\n        \"can_build\": None,  # bool: True if all BOM components have stock > 0\n        \"max_bom_depth\": None,  # int: Maximum BFS depth in BOM DAG from assembly_code\n    }\n"
      },
      {
        "step_id": "w14_bench",
        "label": "Week 14: Final benchmark — before vs after",
        "week": 14,
        "due_week": 14,
        "order_idx": 5,
        "prompt": "Week 14 · Final Benchmark Report & Live Presentation Plot operation counts across growing catalog sizes n comparing: (1) naive list, (2) sorted list + binary search (read-heavy vs insert-heavy workloads), and (3) BST. Run live on a fresh parts catalog and apply one live code change.",
        "outputKeys": [
          {
            "key": "total_parts",
            "type": "int",
            "desc": "Unique catalog parts"
          },
          {
            "key": "prefix_matches",
            "type": "list[str]",
            "desc": "Sorted prefix matches"
          },
          {
            "key": "bom_components",
            "type": "list[str]",
            "desc": "BOM reachable components"
          },
          {
            "key": "can_build",
            "type": "bool",
            "desc": "Whether target assembly is buildable"
          },
          {
            "key": "parity_ok",
            "type": "bool",
            "desc": "True when naive, sorted-bisect, and BST inventories agree"
          }
        ],
        "starterCode": "\"\"\"DSA Project 06: Parts Inventory with Prefix Search\nMilestone: w14_bench — Week 14: Final benchmark — before vs after\nStarter skeleton only — implement your data structures and return all required keys.\n\"\"\"\n\nfrom collections import deque\nimport heapq\n\ndef run_step(dataset):\n    \"\"\"Run w14_bench on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w14_bench): Replace None values with your computed results.\n    return {\n        \"total_parts\": None,  # int: Unique catalog parts\n        \"prefix_matches\": None,  # list[str]: Sorted prefix matches\n        \"bom_components\": None,  # list[str]: BOM reachable components\n        \"can_build\": None,  # bool: Whether target assembly is buildable\n        \"parity_ok\": None,  # bool: True when naive, sorted-bisect, and BST inventories agree\n    }\n"
      }
    ],
    "complexityTrajectory": "List → Sorted + Binary Search → BST → BOM BFS"
  },
  {
    "slug": "fast-log-indexer",
    "number": 7,
    "title": "Fast Log Indexer",
    "course_id": "dsa",
    "summary": "Build a multi-index diagnostic engine for factory controller logs. REQUIRED CORE: plain list baseline, hash inverted indexes (by_device, by_level) + sorted binary search, size-k anomaly MinHeap + simple timestamp BST (insert, in-order filter, node-count height), and bus-correlation BFS with unified self.ops. OPTIONAL BONUS: separate build_ops/query_ops break-even curves and midpoint balanced BST build.",
    "websiteUrl": "../../spring/dsa-14w/projects/fast-log-indexer.html",
    "inputFormat": "Controller log CSV",
    "chips": [
      "List → Hash + Bisect → Heap + BST → Bus BFS",
      "Controller log CSV",
      "Graded in PyQuest"
    ],
    "publicSample": "# bus_links.csv (dev_a,dev_b)\nPLC_01,CAN_GW1\nCAN_GW1,DRV_X1\nCAN_GW1,DRV_Y1\nDRV_X1,MTR_X1\nDRV_Y1,MTR_Y1\nPLC_01,HMI_01\n\n# controller_logs.csv (timestamp_ms,device_id,level,value,code)\n10050,PLC_01,INFO,12.4,CYCLE_OK\n10010,DRV_X1,INFO,4.2,CURR_NOM\n10090,CAN_GW1,WARN,78.5,BUS_LOAD\n10120,DRV_X1,WARN,11.8,CURR_HIGH\n10150,MTR_X1,ERROR,84.2,OVER_TEMP\n10075,HMI_01,INFO,1.0,SCREEN_OK\n10160,DRV_X1,CRIT,18.9,OVER_CURR\n10165,CAN_GW1,ERROR,96.0,FRAME_DROP\n10170,PLC_01,CRIT,99.1,ESTOP_TRIP\n10130,DRV_Y1,INFO,4.6,CURR_NOM\n10185,MTR_Y1,WARN,63.0,TEMP_RISE\n10210,PLC_01,INFO,0.0,SAFE_HALT\n10150,DRV_X1,ERROR,15.2,TORQUE_LIM",
    "starterCode": "\"\"\"DSA Project 07: Fast Log Indexer — Starter Skeleton (No Solutions).\"\"\"\n\nfrom collections import deque\n\n\nclass LogRecord:\n    \"\"\"Single controller telemetry/fault log entry.\"\"\"\n\n    def __init__(self, timestamp_ms, device_id, level, value, code):\n        self.timestamp_ms = int(timestamp_ms)\n        self.device_id = device_id\n        self.level = level.strip().upper()\n        self.value = float(value)\n        self.code = code\n\n    def __repr__(self):\n        return (\n            f\"LogRecord(t={self.timestamp_ms}, dev={self.device_id!r}, \"\n            f\"{self.level}, val={self.value}, code={self.code!r})\"\n        )\n\n\nclass NaiveLogScanner:\n    \"\"\"Week 4 baseline: flat list scanned on every query.\"\"\"\n\n    def __init__(self, records=None):\n        self.records = list(records) if records else []\n        self.ops = 0\n\n    def reset_ops(self):\n        self.ops = 0\n\n    def by_device(self, device_id):\n        # TODO (Week 4): linear scan over self.records\n        raise NotImplementedError\n\n    def by_level(self, level):\n        # TODO (Week 4): linear scan over self.records\n        raise NotImplementedError\n\n    def in_time_range(self, t_start, t_end):\n        # TODO (Week 4): linear scan over self.records\n        raise NotImplementedError\n\n    def top_k_values(self, k):\n        # TODO (Week 4): sort all records descending by value and return top k\n        raise NotImplementedError\n\n    def __repr__(self):\n        return f\"NaiveLogScanner(records={len(self.records)}, ops={self.ops})\"\n\n\nclass FastLogIndexer:\n    \"\"\"Hash buckets (W8) + sorted bisect (W6-7) + MinHeap/BST (W9-11) + Bus BFS (W12).\"\"\"\n\n    def __init__(self, records=None, bus_edges=None):\n        self.by_device_map = {}   # device_id -> list[LogRecord]\n        self.by_level_map = {}    # level -> list[LogRecord]\n        self.sorted_records = []  # Sorted by timestamp_ms\n        self.time_bst = None      # Dynamic BST keyed by timestamp_ms\n        self.bus_graph = {}       # Adjacency list: dev -> list[neighbor_dev]\n        self.build_ops = 0\n        self.query_ops = 0\n        self.ops = 0              # Total operations: keep equal to build_ops + query_ops\n        if bus_edges:\n            for a, b in bus_edges:\n                self.add_bus_link(a, b)\n        if records:\n            self.build(records)\n\n    def reset_query_ops(self):\n        self.query_ops = 0\n        self.ops = self.build_ops\n\n    def add_bus_link(self, dev_a, dev_b):\n        # TODO (Week 12): add undirected edge to self.bus_graph\n        raise NotImplementedError\n\n    def build(self, records):\n        \"\"\"Populate hash maps, sorted timestamp list, and dynamic BST.\"\"\"\n        # TODO (Weeks 7, 8, 11): build indexes, count self.build_ops, update self.ops\n        raise NotImplementedError\n\n    def by_device(self, device_id):\n        # TODO (Week 8): O(1) expected hash lookup, increment self.query_ops & self.ops\n        raise NotImplementedError\n\n    def by_level(self, level):\n        # TODO (Week 8): O(1) expected hash lookup, increment self.query_ops & self.ops\n        raise NotImplementedError\n\n    def in_time_range(self, t_start, t_end):\n        \"\"\"Binary search bounds on sorted_records (W6-7) or in-order BST walk (W11).\"\"\"\n        # TODO (Weeks 6-7 / 11 CORE): return records in [t_start, t_end] (Bonus: pruned BST walk)\n        raise NotImplementedError\n\n    def top_k_values(self, k):\n        \"\"\"Return top-k records by value using a size-k MinHeap.\"\"\"\n        # TODO (Week 9): O(n log k) binary min-heap pass\n        raise NotImplementedError\n\n    def correlate_fault(self, origin_device, t_center, delta_ms, max_hops=2):\n        \"\"\"BFS connected devices within max_hops; return WARN/ERROR/CRIT logs in window.\"\"\"\n        # TODO (Weeks 12-13): BFS on self.bus_graph + intersect with time window\n        raise NotImplementedError\n\n    def __repr__(self):\n        return (\n            f\"FastLogIndexer(records={len(self.sorted_records)}, \"\n            f\"build_ops={self.build_ops}, query_ops={self.query_ops})\"\n        )\n\n# --- PyQuest Entry Point ---\ndef run_step(dataset):\n    \"\"\"Entry point invoked by PyQuest Project Lab on your variant dataset.\"\"\"\n    # TODO: Implement and return the output dict for your active weekly milestone step.\n    raise NotImplementedError(\"Implement run_step(dataset) for your current project step\")\n",
    "outputSchema": {
      "w04_naive": [
        {
          "key": "record_count",
          "type": "int",
          "desc": "Total controller log records loaded"
        },
        {
          "key": "device_match_count",
          "type": "int",
          "desc": "Records matching dataset.query_device"
        },
        {
          "key": "level_match_count",
          "type": "int",
          "desc": "Records matching dataset.query_level"
        },
        {
          "key": "range_count",
          "type": "int",
          "desc": "Records inside dataset.time_window [t_start, t_end]"
        },
        {
          "key": "top_k_values",
          "type": "list[float]",
          "desc": "Top-k largest numeric values descending (4dp)"
        }
      ],
      "w07_improve1": [
        {
          "key": "record_count",
          "type": "int",
          "desc": "Total indexed log records"
        },
        {
          "key": "device_match_count",
          "type": "int",
          "desc": "Records matching query_device via hash index"
        },
        {
          "key": "level_match_count",
          "type": "int",
          "desc": "Records matching query_level via hash index"
        },
        {
          "key": "range_count",
          "type": "int",
          "desc": "Records inside time_window via sorted bisect"
        }
      ],
      "w09_improve2": [
        {
          "key": "record_count",
          "type": "int",
          "desc": "Total indexed log records"
        },
        {
          "key": "range_count",
          "type": "int",
          "desc": "Records inside time_window via timestamp BST"
        },
        {
          "key": "top_k_values",
          "type": "list[float]",
          "desc": "Top-k values via size-k Min-Heap (4dp)"
        },
        {
          "key": "bst_height",
          "type": "int",
          "desc": "Height of unique-timestamp BST (node-count height: empty=0, single node=1)"
        }
      ],
      "w12_graph": [
        {
          "key": "correlated_devices",
          "type": "list[str]",
          "desc": "Sorted devices within max_hops of origin_device with WARN/ERROR/CRIT in window"
        },
        {
          "key": "fault_event_count",
          "type": "int",
          "desc": "Total WARN/ERROR/CRIT events across correlated bus devices in window"
        },
        {
          "key": "reachable_count",
          "type": "int",
          "desc": "Total devices reachable within max_hops on controller bus graph"
        }
      ],
      "w14_bench": [
        {
          "key": "record_count",
          "type": "int",
          "desc": "Total indexed log records"
        },
        {
          "key": "range_count",
          "type": "int",
          "desc": "Records in query time window"
        },
        {
          "key": "top_k_values",
          "type": "list[float]",
          "desc": "Top-k anomaly values (4dp)"
        },
        {
          "key": "correlated_devices",
          "type": "list[str]",
          "desc": "Bus-correlated fault devices"
        },
        {
          "key": "parity_ok",
          "type": "bool",
          "desc": "True when NaiveLogScanner and FastLogIndexer match 100%"
        }
      ]
    },
    "steps": [
      {
        "step_id": "w04_naive",
        "label": "Week 4: Naive list version & measurement",
        "week": 4,
        "due_week": 4,
        "order_idx": 1,
        "prompt": "Week 04 · Naive Linear Log Scanner Implement NaiveLogScanner storing every LogRecord in a plain Python list. Answer by_device , by_level , in_time_range , and top_k_values by scanning all n entries. Measure total operations for q = 100 queries as n grows from 200 to 4000 .",
        "outputKeys": [
          {
            "key": "record_count",
            "type": "int",
            "desc": "Total controller log records loaded"
          },
          {
            "key": "device_match_count",
            "type": "int",
            "desc": "Records matching dataset.query_device"
          },
          {
            "key": "level_match_count",
            "type": "int",
            "desc": "Records matching dataset.query_level"
          },
          {
            "key": "range_count",
            "type": "int",
            "desc": "Records inside dataset.time_window [t_start, t_end]"
          },
          {
            "key": "top_k_values",
            "type": "list[float]",
            "desc": "Top-k largest numeric values descending (4dp)"
          }
        ],
        "starterCode": "\"\"\"DSA Project 07: Fast Log Indexer\nMilestone: w04_naive — Week 4: Naive list version & measurement\nStarter skeleton only — implement your data structures and return all required keys.\n\"\"\"\n\n\ndef run_step(dataset):\n    \"\"\"Run w04_naive on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w04_naive): Replace None values with your computed results.\n    return {\n        \"record_count\": None,  # int: Total controller log records loaded\n        \"device_match_count\": None,  # int: Records matching dataset.query_device\n        \"level_match_count\": None,  # int: Records matching dataset.query_level\n        \"range_count\": None,  # int: Records inside dataset.time_window [t_start, t_end]\n        \"top_k_values\": None,  # list[float]: Top-k largest numeric values descending (4dp)\n    }\n"
      },
      {
        "step_id": "w07_improve1",
        "label": "Weeks 7–8: First improvement (sorting + binary search / hash)",
        "week": 7,
        "due_week": 8,
        "order_idx": 2,
        "prompt": "Week 07 – Week 08 · Inverted Hash Indexes & Binary Search (CORE) Build FastLogIndexer with two hash inverted indexes (by_device, by_level, Week 08) plus a timestamp-sorted array (Week 07) queried with binary search (Week 06). Track total operations in self.ops. (Optional Bonus: split build_ops vs query_ops to plot exact break-even query count q*.)",
        "outputKeys": [
          {
            "key": "record_count",
            "type": "int",
            "desc": "Total indexed log records"
          },
          {
            "key": "device_match_count",
            "type": "int",
            "desc": "Records matching query_device via hash index"
          },
          {
            "key": "level_match_count",
            "type": "int",
            "desc": "Records matching query_level via hash index"
          },
          {
            "key": "range_count",
            "type": "int",
            "desc": "Records inside time_window via sorted bisect"
          }
        ],
        "starterCode": "\"\"\"DSA Project 07: Fast Log Indexer\nMilestone: w07_improve1 — Weeks 7–8: First improvement (sorting + binary search / hash)\nStarter skeleton only — implement your data structures and return all required keys.\n\"\"\"\n\nfrom collections import deque\nimport heapq\n\ndef run_step(dataset):\n    \"\"\"Run w07_improve1 on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w07_improve1): Replace None values with your computed results.\n    return {\n        \"record_count\": None,  # int: Total indexed log records\n        \"device_match_count\": None,  # int: Records matching query_device via hash index\n        \"level_match_count\": None,  # int: Records matching query_level via hash index\n        \"range_count\": None,  # int: Records inside time_window via sorted bisect\n    }\n"
      },
      {
        "step_id": "w09_improve2",
        "label": "Weeks 9–11: Second improvement (heap or BST)",
        "week": 9,
        "due_week": 11,
        "order_idx": 3,
        "prompt": "Week 09 – Week 11 · Top-k Min-Heap & Live Timestamp BST (CORE) Add a single binary MinHeap (Week 09) of capacity k to maintain top-k peak values in O(n log k), and a simple unique-timestamp BST (Week 11) using CORE insert, in-order range filter for [t_start, t_end], and node-count bst_height (empty=0, single node=1). (Optional Bonus: midpoint balanced BST build and pruned subtree skipping.)",
        "outputKeys": [
          {
            "key": "record_count",
            "type": "int",
            "desc": "Total indexed log records"
          },
          {
            "key": "range_count",
            "type": "int",
            "desc": "Records inside time_window via timestamp BST"
          },
          {
            "key": "top_k_values",
            "type": "list[float]",
            "desc": "Top-k values via size-k Min-Heap (4dp)"
          },
          {
            "key": "bst_height",
            "type": "int",
            "desc": "Height of unique-timestamp BST (node-count height: empty=0, single node=1)"
          }
        ],
        "starterCode": "\"\"\"DSA Project 07: Fast Log Indexer\nMilestone: w09_improve2 — Weeks 9–11: Second improvement (heap or BST)\nStarter skeleton only — implement your data structures and return all required keys.\n\"\"\"\n\nfrom collections import deque\nimport heapq\n\ndef run_step(dataset):\n    \"\"\"Run w09_improve2 on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w09_improve2): Replace None values with your computed results.\n    return {\n        \"record_count\": None,  # int: Total indexed log records\n        \"range_count\": None,  # int: Records inside time_window via timestamp BST\n        \"top_k_values\": None,  # list[float]: Top-k values via size-k Min-Heap (4dp)\n        \"bst_height\": None,  # int: Height of unique-timestamp BST (node-count height: empty=0, single node=1)\n    }\n"
      },
      {
        "step_id": "w12_graph",
        "label": "Weeks 12–13: Graph / BFS part",
        "week": 12,
        "due_week": 13,
        "order_idx": 4,
        "prompt": "Week 12 – Week 13 · Controller Bus Topology Graph (BFS) Model the factory communication bus (PLC, CAN gateways, motor drives, I/O modules) as an unweighted adjacency-list Graph ( Week 12 ). Given a CRIT log on device d at time t0 , run BFS up to max_hops to locate electrically connected devices and fetch all their WARN / ERROR / CRIT logs inside [t0 - delta, t0 + delta] .",
        "outputKeys": [
          {
            "key": "correlated_devices",
            "type": "list[str]",
            "desc": "Sorted devices within max_hops of origin_device with WARN/ERROR/CRIT in window"
          },
          {
            "key": "fault_event_count",
            "type": "int",
            "desc": "Total WARN/ERROR/CRIT events across correlated bus devices in window"
          },
          {
            "key": "reachable_count",
            "type": "int",
            "desc": "Total devices reachable within max_hops on controller bus graph"
          }
        ],
        "starterCode": "\"\"\"DSA Project 07: Fast Log Indexer\nMilestone: w12_graph — Weeks 12–13: Graph / BFS part\nStarter skeleton only — implement your data structures and return all required keys.\n\"\"\"\n\nfrom collections import deque\nimport heapq\n\ndef run_step(dataset):\n    \"\"\"Run w12_graph on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w12_graph): Replace None values with your computed results.\n    return {\n        \"correlated_devices\": None,  # list[str]: Sorted devices within max_hops of origin_device with WARN/ERROR/CRIT in window\n        \"fault_event_count\": None,  # int: Total WARN/ERROR/CRIT events across correlated bus devices in window\n        \"reachable_count\": None,  # int: Total devices reachable within max_hops on controller bus graph\n    }\n"
      },
      {
        "step_id": "w14_bench",
        "label": "Week 14: Final benchmark — before vs after",
        "week": 14,
        "due_week": 14,
        "order_idx": 5,
        "prompt": "Week 14 · Final Benchmark Report & Live Presentation Produce a complete benchmark report (matching Week 14 ) with operation-count curves across n and query count q , showing upfront build cost vs total query cost. Run live on an unseen log file and complete one live code change.",
        "outputKeys": [
          {
            "key": "record_count",
            "type": "int",
            "desc": "Total indexed log records"
          },
          {
            "key": "range_count",
            "type": "int",
            "desc": "Records in query time window"
          },
          {
            "key": "top_k_values",
            "type": "list[float]",
            "desc": "Top-k anomaly values (4dp)"
          },
          {
            "key": "correlated_devices",
            "type": "list[str]",
            "desc": "Bus-correlated fault devices"
          },
          {
            "key": "parity_ok",
            "type": "bool",
            "desc": "True when NaiveLogScanner and FastLogIndexer match 100%"
          }
        ],
        "starterCode": "\"\"\"DSA Project 07: Fast Log Indexer\nMilestone: w14_bench — Week 14: Final benchmark — before vs after\nStarter skeleton only — implement your data structures and return all required keys.\n\"\"\"\n\nfrom collections import deque\nimport heapq\n\ndef run_step(dataset):\n    \"\"\"Run w14_bench on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w14_bench): Replace None values with your computed results.\n    return {\n        \"record_count\": None,  # int: Total indexed log records\n        \"range_count\": None,  # int: Records in query time window\n        \"top_k_values\": None,  # list[float]: Top-k anomaly values (4dp)\n        \"correlated_devices\": None,  # list[str]: Bus-correlated fault devices\n        \"parity_ok\": None,  # bool: True when NaiveLogScanner and FastLogIndexer match 100%\n    }\n"
      }
    ],
    "complexityTrajectory": "List → Hash + Bisect → Heap + BST → Bus BFS"
  },
  {
    "slug": "factory-network",
    "number": 8,
    "title": "Factory Network Maintenance Routes",
    "course_id": "dsa",
    "summary": "Model a plant floor as an unweighted graph. REQUIRED CORE: flat edge list, hash adjacency list + locked set, single ticket MinHeap + simple service-day BST, and unweighted BFS reused for shortest routes, open components, and the 3-line E_comp >= V_comp backup-loop check. OPTIONAL BONUS: parent-tracking DFS cycle detection and O(V²) adjacency-matrix benchmark.",
    "websiteUrl": "../../spring/dsa-14w/projects/factory-network.html",
    "inputFormat": "Station & corridor graph CSV",
    "chips": [
      "Edge List → Adj List → Heap/BST → BFS/DFS",
      "Station & corridor graph CSV",
      "Graded in PyQuest"
    ],
    "publicSample": "# stations.csv (station_id,zone,last_service_day,status)\nMAINT_BAY,CORE,2,OPEN\nCNC_01,NORTH,14,OPEN\nCNC_02,NORTH,29,OPEN\nWELD_01,EAST,45,OPEN\nWELD_02,EAST,38,LOCKED\nPAINT_01,SOUTH,60,OPEN\nPACK_01,WEST,10,OPEN\nCHARGE_01,CORE,5,OPEN\nSTOR_01,SOUTH,52,OPEN\n\n# corridors.csv (station_u,station_v)\nMAINT_BAY,CNC_01\nMAINT_BAY,CHARGE_01\nCNC_01,CNC_02\nCNC_02,WELD_01\nCHARGE_01,PACK_01\nCHARGE_01,WELD_01\nWELD_01,WELD_02\nWELD_02,PAINT_01\nPAINT_01,STOR_01\n\n# tickets.csv (ticket_id,severity,station_id,issue)\nMT-01,2,CNC_02,SPINDLE_NOISE\nMT-02,1,PAINT_01,FAN_FAULT\nMT-03,3,PACK_01,BELT_DRIFT\nMT-04,1,WELD_01,TORCH_ALARM",
    "starterCode": "\"\"\"DSA Project 08: Factory Network Maintenance Routes — Starter Skeleton.\"\"\"\n\nfrom collections import deque\n\n\nclass MaintenanceTicket:\n    \"\"\"Repair work order targeting a factory station.\"\"\"\n\n    def __init__(self, ticket_id, severity, station_id, issue):\n        self.ticket_id = ticket_id\n        self.severity = int(severity)\n        self.station_id = station_id\n        self.issue = issue\n\n    def sort_key(self):\n        return (self.severity, self.ticket_id)\n\n    def __repr__(self):\n        return f\"MaintenanceTicket({self.ticket_id!r}, sev={self.severity}, at={self.station_id!r})\"\n\n\nclass NaiveEdgeListNetwork:\n    \"\"\"Week 4 baseline storing corridors in a flat Python list of pairs.\"\"\"\n\n    def __init__(self):\n        self.stations = []\n        self.edges = []\n        self.ops = 0\n\n    def reset_ops(self):\n        self.ops = 0\n\n    def add_edge(self, u, v):\n        # TODO (Week 4): append undirected corridor pair\n        raise NotImplementedError\n\n    def neighbors(self, station_id):\n        \"\"\"Scan all E edges to collect neighbors of station_id (O(E)).\"\"\"\n        # TODO (Week 4): linear scan over self.edges, increment self.ops\n        raise NotImplementedError\n\n    def __repr__(self):\n        return f\"NaiveEdgeListNetwork(E={len(self.edges)}, ops={self.ops})\"\n\n\nclass FactoryGraph:\n    \"\"\"Adjacency-list graph (W8/W12) + Ticket Heap (W9) + Service BST (W11).\"\"\"\n\n    def __init__(self):\n        self.adj = {}           # station_id -> set[neighbor_id]\n        self.locked = set()     # locked-out station IDs\n        self.ticket_heap = []   # Binary min-heap of MaintenanceTicket\n        self.service_bst = None # BST keyed by last_service_day\n        self.ops = 0\n\n    def reset_ops(self):\n        self.ops = 0\n\n    def add_station(self, station_id, last_service_day=0, locked=False):\n        \"\"\"Register station in adjacency map, lock set, and service BST.\"\"\"\n        # TODO (Weeks 8 & 11): initialize adj[station_id], update locked & BST\n        raise NotImplementedError\n\n    def add_corridor(self, u, v):\n        \"\"\"Add undirected corridor ignoring self-loops.\"\"\"\n        # TODO (Week 12): add v to adj[u] and u to adj[v]\n        raise NotImplementedError\n\n    def shortest_route_bfs(self, start, goal):\n        \"\"\"Return fewest-hop open path [start, ..., goal] via BFS, or None.\"\"\"\n        # TODO (Week 12): deque BFS skipping self.locked, rebuild path from parent\n        raise NotImplementedError\n\n    def connected_components_dfs(self):\n        \"\"\"Return list of open-station components via DFS (O(V + E)).\"\"\"\n        # TODO (Week 12): iterative or recursive DFS across all unvisited open stations\n        raise NotImplementedError\n\n    def has_backup_cycle(self, start):\n        \"\"\"Return True if the open component containing start has a cycle.\"\"\"\n        # TODO (Week 12 CORE): BFS open component comp from start, count undirected edges\n        # E_comp inside comp, return E_comp >= len(comp) (Bonus: parent-tracking DFS)\n        raise NotImplementedError\n\n    def add_ticket(self, ticket):\n        \"\"\"Push MaintenanceTicket onto binary min-heap.\"\"\"\n        # TODO (Week 9): O(log m) heap push\n        raise NotImplementedError\n\n    def dispatch_next_ticket(self, hub=\"MAINT_BAY\"):\n        \"\"\"Pop highest-severity ticket and pair it with shortest_route_bfs.\"\"\"\n        # TODO (Weeks 9 & 12): pop min-heap and compute route from hub\n        raise NotImplementedError\n\n    def __repr__(self):\n        return f\"FactoryGraph(V={len(self.adj)}, locked={len(self.locked)}, ops={self.ops})\"\n\n# --- PyQuest Entry Point ---\ndef run_step(dataset):\n    \"\"\"Entry point invoked by PyQuest Project Lab on your variant dataset.\"\"\"\n    # TODO: Implement and return the output dict for your active weekly milestone step.\n    raise NotImplementedError(\"Implement run_step(dataset) for your current project step\")\n",
    "outputSchema": {
      "w04_naive": [
        {
          "key": "station_count",
          "type": "int",
          "desc": "Total factory stations"
        },
        {
          "key": "edge_count",
          "type": "int",
          "desc": "Unique undirected corridor edges"
        },
        {
          "key": "hub_neighbors",
          "type": "list[str]",
          "desc": "Sorted direct neighbors of hub MAINT_BAY"
        },
        {
          "key": "max_degree_station",
          "type": "str",
          "desc": "Station with highest degree (tie-break lexicographically)"
        }
      ],
      "w07_improve1": [
        {
          "key": "station_count",
          "type": "int",
          "desc": "Total stations in hash station table"
        },
        {
          "key": "open_station_count",
          "type": "int",
          "desc": "Stations with status == 'OPEN'"
        },
        {
          "key": "hub_neighbors",
          "type": "list[str]",
          "desc": "Sorted neighbors of hub via O(1) expected adjacency-list lookup + O(deg(u) log deg(u)) sort"
        },
        {
          "key": "lookup_hits",
          "type": "int",
          "desc": "Station lookup queries present in hash table"
        }
      ],
      "w09_improve2": [
        {
          "key": "dispatched_tickets",
          "type": "list[str]",
          "desc": "Ticket IDs dispatched by Min-Heap (severity, ticket_id)"
        },
        {
          "key": "overdue_stations",
          "type": "list[str]",
          "desc": "Sorted stations with last_service_day >= overdue_days via BST"
        },
        {
          "key": "bst_height",
          "type": "int",
          "desc": "Height of service-day BST (node-count height: empty=0, single node=1)"
        }
      ],
      "w12_graph": [
        {
          "key": "shortest_hops",
          "type": "int",
          "desc": "Unweighted BFS hops from hub to target_station skipping LOCKED stations (-1 if isolated)"
        },
        {
          "key": "component_count",
          "type": "int",
          "desc": "Connected components among OPEN stations via DFS"
        },
        {
          "key": "isolated_stations",
          "type": "list[str]",
          "desc": "Sorted OPEN stations unreachable from hub MAINT_BAY"
        },
        {
          "key": "has_backup_cycle",
          "type": "bool",
          "desc": "True if hub's OPEN connected component has a cycle (CORE: BFS component E_comp >= V_comp; Bonus: DFS)"
        }
      ],
      "w14_bench": [
        {
          "key": "dispatched_tickets",
          "type": "list[str]",
          "desc": "Priority-dispatched maintenance tickets"
        },
        {
          "key": "shortest_hops",
          "type": "int",
          "desc": "Shortest open-corridor hops from hub to target"
        },
        {
          "key": "component_count",
          "type": "int",
          "desc": "Connected components of OPEN stations"
        },
        {
          "key": "has_backup_cycle",
          "type": "bool",
          "desc": "Whether hub component has a backup loop (CORE: E_comp >= V_comp; Bonus: DFS)"
        },
        {
          "key": "parity_ok",
          "type": "bool",
          "desc": "True when edge-list baseline and FactoryGraph agree"
        }
      ]
    },
    "steps": [
      {
        "step_id": "w04_naive",
        "label": "Week 4: Naive list version & measurement",
        "week": 4,
        "due_week": 4,
        "order_idx": 1,
        "prompt": "Week 04 · Naive Flat Edge-List Baseline Implement NaiveEdgeListNetwork storing stations, corridors (u, v) , and repair tickets in plain Python lists. Implement neighbor lookup by scanning all E edges and ticket dispatch by scanning all tickets. Measure how total neighbor-scan operations grow as V and E increase ( O(V · E) ).",
        "outputKeys": [
          {
            "key": "station_count",
            "type": "int",
            "desc": "Total factory stations"
          },
          {
            "key": "edge_count",
            "type": "int",
            "desc": "Unique undirected corridor edges"
          },
          {
            "key": "hub_neighbors",
            "type": "list[str]",
            "desc": "Sorted direct neighbors of hub MAINT_BAY"
          },
          {
            "key": "max_degree_station",
            "type": "str",
            "desc": "Station with highest degree (tie-break lexicographically)"
          }
        ],
        "starterCode": "\"\"\"DSA Project 08: Factory Network Maintenance Routes\nMilestone: w04_naive — Week 4: Naive list version & measurement\nStarter skeleton only — implement your data structures and return all required keys.\n\"\"\"\n\n\ndef run_step(dataset):\n    \"\"\"Run w04_naive on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w04_naive): Replace None values with your computed results.\n    return {\n        \"station_count\": None,  # int: Total factory stations\n        \"edge_count\": None,  # int: Unique undirected corridor edges\n        \"hub_neighbors\": None,  # list[str]: Sorted direct neighbors of hub MAINT_BAY\n        \"max_degree_station\": None,  # str: Station with highest degree (tie-break lexicographically)\n    }\n"
      },
      {
        "step_id": "w07_improve1",
        "label": "Weeks 7–8: First improvement (sorting + binary search / hash)",
        "week": 7,
        "due_week": 8,
        "order_idx": 2,
        "prompt": "Week 07 – Week 08 · Hash Adjacency List & Station Registry Convert the edge list into a hash-backed adjacency list ( Week 08 , dict[station, set[neighbor]] ) plus a set of locked-out stations so neighbor iteration drops from O(E) to O(deg(u)) and corridor membership checks drop to O(1) expected. Compare sorted-station binary search ( W06 / W07 ) by last_service_day against linear scans.",
        "outputKeys": [
          {
            "key": "station_count",
            "type": "int",
            "desc": "Total stations in hash station table"
          },
          {
            "key": "open_station_count",
            "type": "int",
            "desc": "Stations with status == 'OPEN'"
          },
          {
            "key": "hub_neighbors",
            "type": "list[str]",
            "desc": "Sorted neighbors of hub via O(1) expected adjacency-list lookup + O(deg(u) log deg(u)) sort"
          },
          {
            "key": "lookup_hits",
            "type": "int",
            "desc": "Station lookup queries present in hash table"
          }
        ],
        "starterCode": "\"\"\"DSA Project 08: Factory Network Maintenance Routes\nMilestone: w07_improve1 — Weeks 7–8: First improvement (sorting + binary search / hash)\nStarter skeleton only — implement your data structures and return all required keys.\n\"\"\"\n\nfrom collections import deque\nimport heapq\n\ndef run_step(dataset):\n    \"\"\"Run w07_improve1 on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w07_improve1): Replace None values with your computed results.\n    return {\n        \"station_count\": None,  # int: Total stations in hash station table\n        \"open_station_count\": None,  # int: Stations with status == 'OPEN'\n        \"hub_neighbors\": None,  # list[str]: Sorted neighbors of hub via O(1) expected adjacency-list lookup + O(deg(u) log deg(u)) sort\n        \"lookup_hits\": None,  # int: Station lookup queries present in hash table\n    }\n"
      },
      {
        "step_id": "w09_improve2",
        "label": "Weeks 9–11: Second improvement (heap or BST)",
        "week": 9,
        "due_week": 11,
        "order_idx": 3,
        "prompt": "Week 09 – Week 11 · Ticket Min-Heap & Service-Schedule BST Use a binary MinHeap ( Week 09 ) to dispatch maintenance work orders by (severity, ticket_id) in O(log m) . Store station maintenance dates in a BST ( Week 11 ) keyed by last_service_day so technicians can pull all overdue stations within any day window [d1, d2] .",
        "outputKeys": [
          {
            "key": "dispatched_tickets",
            "type": "list[str]",
            "desc": "Ticket IDs dispatched by Min-Heap (severity, ticket_id)"
          },
          {
            "key": "overdue_stations",
            "type": "list[str]",
            "desc": "Sorted stations with last_service_day >= overdue_days via BST"
          },
          {
            "key": "bst_height",
            "type": "int",
            "desc": "Height of service-day BST (node-count height: empty=0, single node=1)"
          }
        ],
        "starterCode": "\"\"\"DSA Project 08: Factory Network Maintenance Routes\nMilestone: w09_improve2 — Weeks 9–11: Second improvement (heap or BST)\nStarter skeleton only — implement your data structures and return all required keys.\n\"\"\"\n\nfrom collections import deque\nimport heapq\n\ndef run_step(dataset):\n    \"\"\"Run w09_improve2 on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w09_improve2): Replace None values with your computed results.\n    return {\n        \"dispatched_tickets\": None,  # list[str]: Ticket IDs dispatched by Min-Heap (severity, ticket_id)\n        \"overdue_stations\": None,  # list[str]: Sorted stations with last_service_day >= overdue_days via BST\n        \"bst_height\": None,  # int: Height of service-day BST (node-count height: empty=0, single node=1)\n    }\n"
      },
      {
        "step_id": "w12_graph",
        "label": "Weeks 12–13: Graph / BFS part",
        "week": 12,
        "due_week": 13,
        "order_idx": 4,
        "prompt": "Week 12 – Week 13 · Shortest-Hop BFS, Connected Components & Backup-Loop Check (CORE) Implement FactoryGraph (Week 12) using CORE unweighted deque BFS: (1) shortest open route skipping LOCKED stations, (2) component_count & isolated_stations by running the same CORE BFS across unvisited OPEN stations, and (3) has_backup_cycle via the 3-line CORE edge-vs-vertex rule on MAINT_BAY's BFS open component comp (in a connected simple undirected graph, a cycle exists iff E_comp >= V_comp). (Optional Distinction / Bonus: parent-tracking DFS cycle detection and O(V²) adjacency-matrix comparison.)",
        "outputKeys": [
          {
            "key": "shortest_hops",
            "type": "int",
            "desc": "Unweighted BFS hops from hub to target_station skipping LOCKED stations (-1 if isolated)"
          },
          {
            "key": "component_count",
            "type": "int",
            "desc": "Connected components among OPEN stations via DFS"
          },
          {
            "key": "isolated_stations",
            "type": "list[str]",
            "desc": "Sorted OPEN stations unreachable from hub MAINT_BAY"
          },
          {
            "key": "has_backup_cycle",
            "type": "bool",
            "desc": "True if hub's OPEN connected component has a cycle (CORE: BFS component E_comp >= V_comp; Bonus: DFS)"
          }
        ],
        "starterCode": "\"\"\"DSA Project 08: Factory Network Maintenance Routes\nMilestone: w12_graph — Weeks 12–13: Graph / BFS part\nStarter skeleton only — implement your data structures and return all required keys.\n\"\"\"\n\nfrom collections import deque\nimport heapq\n\ndef run_step(dataset):\n    \"\"\"Run w12_graph on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w12_graph): Replace None values with your computed results.\n    return {\n        \"shortest_hops\": None,  # int: Unweighted BFS hops from hub to target_station skipping LOCKED stations (-1 if isolated)\n        \"component_count\": None,  # int: Connected components among OPEN stations via DFS\n        \"isolated_stations\": None,  # list[str]: Sorted OPEN stations unreachable from hub MAINT_BAY\n        \"has_backup_cycle\": None,  # bool: True if hub's OPEN connected component has a cycle (CORE: BFS component E_comp >= V_comp; Bonus: DFS)\n    }\n"
      },
      {
        "step_id": "w14_bench",
        "label": "Week 14: Final benchmark — before vs after",
        "week": 14,
        "due_week": 14,
        "order_idx": 5,
        "prompt": "Week 14 · Final Benchmark Report & Live Presentation Plot operation counts across growing sparse factory networks comparing flat edge list (O(V · E)) and hash adjacency list (O(V + E)). (Optional Bonus: add an O(V²) adjacency-matrix curve.) Run live on an unseen factory layout and apply one live code modification.",
        "outputKeys": [
          {
            "key": "dispatched_tickets",
            "type": "list[str]",
            "desc": "Priority-dispatched maintenance tickets"
          },
          {
            "key": "shortest_hops",
            "type": "int",
            "desc": "Shortest open-corridor hops from hub to target"
          },
          {
            "key": "component_count",
            "type": "int",
            "desc": "Connected components of OPEN stations"
          },
          {
            "key": "has_backup_cycle",
            "type": "bool",
            "desc": "Whether hub component has a backup loop (CORE: E_comp >= V_comp; Bonus: DFS)"
          },
          {
            "key": "parity_ok",
            "type": "bool",
            "desc": "True when edge-list baseline and FactoryGraph agree"
          }
        ],
        "starterCode": "\"\"\"DSA Project 08: Factory Network Maintenance Routes\nMilestone: w14_bench — Week 14: Final benchmark — before vs after\nStarter skeleton only — implement your data structures and return all required keys.\n\"\"\"\n\nfrom collections import deque\nimport heapq\n\ndef run_step(dataset):\n    \"\"\"Run w14_bench on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w14_bench): Replace None values with your computed results.\n    return {\n        \"dispatched_tickets\": None,  # list[str]: Priority-dispatched maintenance tickets\n        \"shortest_hops\": None,  # int: Shortest open-corridor hops from hub to target\n        \"component_count\": None,  # int: Connected components of OPEN stations\n        \"has_backup_cycle\": None,  # bool: Whether hub component has a backup loop (CORE: E_comp >= V_comp; Bonus: DFS)\n        \"parity_ok\": None,  # bool: True when edge-list baseline and FactoryGraph agree\n    }\n"
      }
    ],
    "complexityTrajectory": "Edge List → Adj List → Heap/BST → BFS/DFS"
  },
  {
    "slug": "elevator-controller",
    "number": 9,
    "title": "Elevator Request Controller",
    "course_id": "dsa",
    "summary": "Dispatch freight elevator stops in sweep order with emergency overrides. REQUIRED CORE: plain list baseline, hash deduplication & cancel (by_id, active_floors), single emergency MinHeap + hash-backed directional floor sweep, and multi-shaft transfer BFS. OPTIONAL BONUS: dual directional heaps (with emergency re-partitioning) and floor BST.",
    "websiteUrl": "../../spring/dsa-14w/projects/elevator-controller.html",
    "inputFormat": "Floor call event stream",
    "chips": [
      "List → Hash Dedup → Priority Heap → Shaft BFS",
      "Floor call event stream",
      "Graded in PyQuest"
    ],
    "publicSample": "# elevator_events.csv (tick,cmd,req_id,floor,kind)\n# Practice setup: floors 0..12, start floor=2, initial dir=UP\n0,CALL,R-01,7,NORMAL\n1,CALL,R-02,4,NORMAL\n2,CALL,R-03,1,NORMAL\n3,CALL,R-04,4,NORMAL\n4,STEP,,,\n5,CALL,R-05,9,NORMAL\n6,CALL,R-06,0,EMERGENCY\n7,STEP,,,\n8,CALL,R-07,6,NORMAL\n9,CANCEL,R-05,9,\n10,STEP,,,\n11,STEP,,,\n12,CALL,R-08,11,NORMAL\n13,STEP,,,\n14,STEP,,,",
    "starterCode": "\"\"\"DSA Project 09: Elevator Request Controller — Starter Skeleton.\"\"\"\n\nfrom collections import deque\n\n\nclass FloorRequest:\n    \"\"\"Single elevator floor stop request.\"\"\"\n\n    def __init__(self, req_id, floor, kind, tick):\n        self.req_id = req_id\n        self.floor = int(floor)\n        self.kind = kind.strip().upper()  # NORMAL | EMERGENCY\n        self.tick = int(tick)\n        self.active = True\n\n    def __repr__(self):\n        return f\"FloorRequest({self.req_id!r}, fl={self.floor}, {self.kind}, t={self.tick})\"\n\n\nclass NaiveElevatorController:\n    \"\"\"Week 4 baseline using a plain Python list for all active calls.\"\"\"\n\n    def __init__(self, start_floor=0, max_floor=20):\n        self.current_floor = int(start_floor)\n        self.max_floor = int(max_floor)\n        self.direction = \"UP\"\n        self.pending = []\n        self.total_travel = 0\n        self.ops = 0\n\n    def reset_ops(self):\n        self.ops = 0\n\n    def add_request(self, req):\n        \"\"\"Validate floor range, deduplicate by linear scan, append.\"\"\"\n        # TODO (Week 4): linear duplicate scan + append, count ops\n        raise NotImplementedError\n\n    def cancel_request(self, req_id):\n        \"\"\"Find req_id by linear scan and pop(i) with shift cost.\"\"\"\n        # TODO (Week 4): scan + remove, count ops\n        raise NotImplementedError\n\n    def step_next(self):\n        \"\"\"Select next emergency or sweep-direction stop by scanning self.pending.\"\"\"\n        # TODO (Week 4): linear scan + pop(i), update current_floor & total_travel\n        raise NotImplementedError\n\n    def __repr__(self):\n        return (\n            f\"NaiveElevatorController(fl={self.current_floor}, dir={self.direction}, \"\n            f\"pending={len(self.pending)}, ops={self.ops})\"\n        )\n\n\nclass PriorityElevatorController:\n    \"\"\"Hash dedup (W8) + Emergency MinHeap & directional sweep (W9) + Shaft BFS (W12).\"\"\"\n\n    def __init__(self, start_floor=0, max_floor=20):\n        self.current_floor = int(start_floor)\n        self.max_floor = int(max_floor)\n        self.direction = \"UP\"\n        self.by_id = {}           # req_id -> FloorRequest\n        self.active_floors = set()# active normal floors for O(1) expected dedup\n        self.normal_by_floor = {} # CORE: floor -> active normal FloorRequest\n        self.emerg_heap = []      # CORE W9: Min-heap keyed by (tick, req_id)\n        # Optional Bonus: self.up_heap = [] and self.down_heap = []\n        self.transfer_graph = {}  # node_id -> list[neighbor_node_id]\n        self.total_travel = 0\n        self.ops = 0\n\n    def reset_ops(self):\n        self.ops = 0\n\n    def add_request(self, req):\n        \"\"\"O(1) expected dedup + O(log n) push to emerg_heap or O(1) expected normal_by_floor insert.\"\"\"\n        # TODO (Weeks 8-9 CORE): validate, dedup, route EMERGENCY to emerg_heap and NORMAL to normal_by_floor\n        raise NotImplementedError\n\n    def cancel_request(self, req_id):\n        \"\"\"O(1) expected cancellation via self.by_id, self.active_floors, and normal_by_floor.\"\"\"\n        # TODO (Week 8 CORE): mark req.active = False and remove normal floor from active sets\n        raise NotImplementedError\n\n    def step_next(self):\n        \"\"\"Pop highest-priority active request (emerg_heap -> sweep current dir -> flip).\"\"\"\n        # TODO (Week 9 CORE): pop active emergency if any, else pick closest normal floor in sweep direction\n        raise NotImplementedError\n\n    def transfer_route_bfs(self, start_node, target_floor, locked_nodes=None):\n        \"\"\"BFS fewest-hop multi-shaft path from (shaft, floor) to any (_, target_floor).\"\"\"\n        # TODO (Weeks 12-13): deque BFS over self.transfer_graph skipping locked_nodes\n        raise NotImplementedError\n\n    def __repr__(self):\n        return (\n            f\"PriorityElevatorController(fl={self.current_floor}, dir={self.direction}, \"\n            f\"travel={self.total_travel}, ops={self.ops})\"\n        )\n\n# --- PyQuest Entry Point ---\ndef run_step(dataset):\n    \"\"\"Entry point invoked by PyQuest Project Lab on your variant dataset.\"\"\"\n    # TODO: Implement and return the output dict for your active weekly milestone step.\n    raise NotImplementedError(\"Implement run_step(dataset) for your current project step\")\n",
    "outputSchema": {
      "w04_naive": [
        {
          "key": "served_reqs",
          "type": "list[str]",
          "desc": "Request IDs served in order by naive elevator controller"
        },
        {
          "key": "total_floors_traveled",
          "type": "int",
          "desc": "Total floors moved across all STEP commands"
        },
        {
          "key": "duplicate_floors_ignored",
          "type": "int",
          "desc": "Redundant active calls for an already-queued floor"
        },
        {
          "key": "final_floor",
          "type": "int",
          "desc": "Elevator floor after final STEP"
        }
      ],
      "w07_improve1": [
        {
          "key": "served_reqs",
          "type": "list[str]",
          "desc": "Request IDs served with O(1) expected hash deduplication and cancel"
        },
        {
          "key": "cancelled_count",
          "type": "int",
          "desc": "Active requests cancelled before dispatch"
        },
        {
          "key": "duplicate_floors_ignored",
          "type": "int",
          "desc": "Duplicate active floor calls rejected in O(1) expected"
        },
        {
          "key": "final_floor",
          "type": "int",
          "desc": "Elevator final floor"
        }
      ],
      "w09_improve2": [
        {
          "key": "served_reqs",
          "type": "list[str]",
          "desc": "Request IDs served using emergency Min-Heap + directional floor sweep (optional dual-heaps bonus)"
        },
        {
          "key": "emergency_served_first",
          "type": "bool",
          "desc": "True if every active EMERGENCY call beat pending NORMAL calls"
        },
        {
          "key": "total_floors_traveled",
          "type": "int",
          "desc": "Total floors traveled across all steps"
        },
        {
          "key": "final_floor",
          "type": "int",
          "desc": "Final elevator floor"
        }
      ],
      "w12_graph": [
        {
          "key": "transfer_hops",
          "type": "int",
          "desc": "Minimum unweighted BFS shaft/skybridge hops to target_floor (-1 if blocked)"
        },
        {
          "key": "transfer_path",
          "type": "list[str]",
          "desc": "Shortest lexicographic node path across shafts/skybridges ([] if blocked)"
        },
        {
          "key": "reachable",
          "type": "bool",
          "desc": "True if target_floor is reachable avoiding locked_nodes"
        }
      ],
      "w14_bench": [
        {
          "key": "served_reqs",
          "type": "list[str]",
          "desc": "End-to-end served request IDs"
        },
        {
          "key": "total_floors_traveled",
          "type": "int",
          "desc": "Total floors traveled"
        },
        {
          "key": "transfer_hops",
          "type": "int",
          "desc": "Multi-shaft transfer BFS hops"
        },
        {
          "key": "reachable",
          "type": "bool",
          "desc": "Whether target floor is reachable"
        },
        {
          "key": "parity_ok",
          "type": "bool",
          "desc": "True when naive and priority-heap controllers match 100%"
        }
      ]
    },
    "steps": [
      {
        "step_id": "w04_naive",
        "label": "Week 4: Naive list version & measurement",
        "week": 4,
        "due_week": 4,
        "order_idx": 1,
        "prompt": "Week 04 · Naive List Controller Baseline Implement NaiveElevatorController storing active requests in a Python list. Scan the list on every REQUEST to prevent duplicate (floor, emergency) entries, scan again on every STEP to find the next emergency or directional stop, and remove it via list.pop(i) . Measure self.ops over request bursts of n = 100..2500 .",
        "outputKeys": [
          {
            "key": "served_reqs",
            "type": "list[str]",
            "desc": "Request IDs served in order by naive elevator controller"
          },
          {
            "key": "total_floors_traveled",
            "type": "int",
            "desc": "Total floors moved across all STEP commands"
          },
          {
            "key": "duplicate_floors_ignored",
            "type": "int",
            "desc": "Redundant active calls for an already-queued floor"
          },
          {
            "key": "final_floor",
            "type": "int",
            "desc": "Elevator floor after final STEP"
          }
        ],
        "starterCode": "\"\"\"DSA Project 09: Elevator Request Controller\nMilestone: w04_naive — Week 4: Naive list version & measurement\nStarter skeleton only — implement your data structures and return all required keys.\n\"\"\"\n\n\ndef run_step(dataset):\n    \"\"\"Run w04_naive on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w04_naive): Replace None values with your computed results.\n    return {\n        \"served_reqs\": None,  # list[str]: Request IDs served in order by naive elevator controller\n        \"total_floors_traveled\": None,  # int: Total floors moved across all STEP commands\n        \"duplicate_floors_ignored\": None,  # int: Redundant active calls for an already-queued floor\n        \"final_floor\": None,  # int: Elevator floor after final STEP\n    }\n"
      },
      {
        "step_id": "w07_improve1",
        "label": "Weeks 7–8: First improvement (sorting + binary search / hash)",
        "week": 7,
        "due_week": 8,
        "order_idx": 2,
        "prompt": "Week 07 – Week 08 · Hash Deduplication & Sorted Floor Search Add a hash set / dict ( Week 08 ) for O(1) expected duplicate-button suppression and O(1) expected cancellation. Compare a sorted floor list with binary search ( W06 / W07 ) to locate the successor/predecessor floor against the Week 4 scan, explicitly counting the O(n) list-shift cost on insert and remove.",
        "outputKeys": [
          {
            "key": "served_reqs",
            "type": "list[str]",
            "desc": "Request IDs served with O(1) expected hash deduplication and cancel"
          },
          {
            "key": "cancelled_count",
            "type": "int",
            "desc": "Active requests cancelled before dispatch"
          },
          {
            "key": "duplicate_floors_ignored",
            "type": "int",
            "desc": "Duplicate active floor calls rejected in O(1) expected"
          },
          {
            "key": "final_floor",
            "type": "int",
            "desc": "Elevator final floor"
          }
        ],
        "starterCode": "\"\"\"DSA Project 09: Elevator Request Controller\nMilestone: w07_improve1 — Weeks 7–8: First improvement (sorting + binary search / hash)\nStarter skeleton only — implement your data structures and return all required keys.\n\"\"\"\n\nfrom collections import deque\nimport heapq\n\ndef run_step(dataset):\n    \"\"\"Run w07_improve1 on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w07_improve1): Replace None values with your computed results.\n    return {\n        \"served_reqs\": None,  # list[str]: Request IDs served with O(1) expected hash deduplication and cancel\n        \"cancelled_count\": None,  # int: Active requests cancelled before dispatch\n        \"duplicate_floors_ignored\": None,  # int: Duplicate active floor calls rejected in O(1) expected\n        \"final_floor\": None,  # int: Elevator final floor\n    }\n"
      },
      {
        "step_id": "w09_improve2",
        "label": "Weeks 9–11: Second improvement (heap or BST)",
        "week": 9,
        "due_week": 11,
        "order_idx": 3,
        "prompt": "Week 09 – Week 11 · Emergency Priority Heap & Directional Sweep (CORE) Implement PriorityElevatorController using a single CORE binary MinHeap (Week 09, emerg_heap keyed by (tick, req_id)) for immediate EMERGENCY overrides, paired with a CORE active-floor hash map / sorted list picking the closest active normal floor in the current sweep direction (cleanly handling emergency floor jumps without breaking dual-heap invariants!). (Optional Distinction / Bonus: dual directional heaps up_heap/down_heap with post-emergency re-partitioning and a Floor BST for [f1, f2] queries.)",
        "outputKeys": [
          {
            "key": "served_reqs",
            "type": "list[str]",
            "desc": "Request IDs served using emergency Min-Heap + directional floor sweep (optional dual-heaps bonus)"
          },
          {
            "key": "emergency_served_first",
            "type": "bool",
            "desc": "True if every active EMERGENCY call beat pending NORMAL calls"
          },
          {
            "key": "total_floors_traveled",
            "type": "int",
            "desc": "Total floors traveled across all steps"
          },
          {
            "key": "final_floor",
            "type": "int",
            "desc": "Final elevator floor"
          }
        ],
        "starterCode": "\"\"\"DSA Project 09: Elevator Request Controller\nMilestone: w09_improve2 — Weeks 9–11: Second improvement (heap or BST)\nStarter skeleton only — implement your data structures and return all required keys.\n\"\"\"\n\nfrom collections import deque\nimport heapq\n\ndef run_step(dataset):\n    \"\"\"Run w09_improve2 on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w09_improve2): Replace None values with your computed results.\n    return {\n        \"served_reqs\": None,  # list[str]: Request IDs served using emergency Min-Heap + directional floor sweep (optional dual-heaps bonus)\n        \"emergency_served_first\": None,  # bool: True if every active EMERGENCY call beat pending NORMAL calls\n        \"total_floors_traveled\": None,  # int: Total floors traveled across all steps\n        \"final_floor\": None,  # int: Final elevator floor\n    }\n"
      },
      {
        "step_id": "w12_graph",
        "label": "Weeks 12–13: Graph / BFS part",
        "week": 12,
        "due_week": 13,
        "order_idx": 4,
        "prompt": "Week 12 – Week 13 · Multi-Shaft Transfer Graph (BFS) Model a plant with two freight shafts ( SHAFT_A serving floors 0..10 , SHAFT_B serving 0..12 , connected by skybridge transfer corridors on floors 0, 5, 10 ) as an unweighted Graph ( Week 12 ) whose nodes are (shaft, floor) . When a floor door or shaft segment is locked out, run BFS to find the fewest-hop transfer sequence from (start_shaft, start_floor) to target_floor .",
        "outputKeys": [
          {
            "key": "transfer_hops",
            "type": "int",
            "desc": "Minimum unweighted BFS shaft/skybridge hops to target_floor (-1 if blocked)"
          },
          {
            "key": "transfer_path",
            "type": "list[str]",
            "desc": "Shortest lexicographic node path across shafts/skybridges ([] if blocked)"
          },
          {
            "key": "reachable",
            "type": "bool",
            "desc": "True if target_floor is reachable avoiding locked_nodes"
          }
        ],
        "starterCode": "\"\"\"DSA Project 09: Elevator Request Controller\nMilestone: w12_graph — Weeks 12–13: Graph / BFS part\nStarter skeleton only — implement your data structures and return all required keys.\n\"\"\"\n\nfrom collections import deque\nimport heapq\n\ndef run_step(dataset):\n    \"\"\"Run w12_graph on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w12_graph): Replace None values with your computed results.\n    return {\n        \"transfer_hops\": None,  # int: Minimum unweighted BFS shaft/skybridge hops to target_floor (-1 if blocked)\n        \"transfer_path\": None,  # list[str]: Shortest lexicographic node path across shafts/skybridges ([] if blocked)\n        \"reachable\": None,  # bool: True if target_floor is reachable avoiding locked_nodes\n    }\n"
      },
      {
        "step_id": "w14_bench",
        "label": "Week 14: Final benchmark — before vs after",
        "week": 14,
        "due_week": 14,
        "order_idx": 5,
        "prompt": "Week 14 · Final Benchmark Report & Live Presentation Plot operation counts across growing request counts n comparing naive list vs hash-indexed priority-heap controller (plus total floors traveled vs FIFO baseline). (Optional Bonus: include a dual-heap comparison curve.) Run live on a new request script and make one live code change.",
        "outputKeys": [
          {
            "key": "served_reqs",
            "type": "list[str]",
            "desc": "End-to-end served request IDs"
          },
          {
            "key": "total_floors_traveled",
            "type": "int",
            "desc": "Total floors traveled"
          },
          {
            "key": "transfer_hops",
            "type": "int",
            "desc": "Multi-shaft transfer BFS hops"
          },
          {
            "key": "reachable",
            "type": "bool",
            "desc": "Whether target floor is reachable"
          },
          {
            "key": "parity_ok",
            "type": "bool",
            "desc": "True when naive and priority-heap controllers match 100%"
          }
        ],
        "starterCode": "\"\"\"DSA Project 09: Elevator Request Controller\nMilestone: w14_bench — Week 14: Final benchmark — before vs after\nStarter skeleton only — implement your data structures and return all required keys.\n\"\"\"\n\nfrom collections import deque\nimport heapq\n\ndef run_step(dataset):\n    \"\"\"Run w14_bench on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w14_bench): Replace None values with your computed results.\n    return {\n        \"served_reqs\": None,  # list[str]: End-to-end served request IDs\n        \"total_floors_traveled\": None,  # int: Total floors traveled\n        \"transfer_hops\": None,  # int: Multi-shaft transfer BFS hops\n        \"reachable\": None,  # bool: Whether target floor is reachable\n        \"parity_ok\": None,  # bool: True when naive and priority-heap controllers match 100%\n    }\n"
      }
    ],
    "complexityTrajectory": "List → Hash Dedup → Priority Heap → Shaft BFS"
  },
  {
    "slug": "welding-queue",
    "number": 10,
    "title": "Welding Cell Job Queue",
    "course_id": "dsa",
    "summary": "Schedule robotic welding jobs by urgency and thermal limits. REQUIRED CORE: plain list baseline + nested-loop next-hotter wait distances (j - i, 0 if none), O(1) deque FIFO + hash job registry, single binary MinHeap + simple thermal BST, and cell-handoff BFS. OPTIONAL BONUS: O(n) monotonic stack optimization and Floyd bulk heapify.",
    "websiteUrl": "../../spring/dsa-14w/projects/welding-queue.html",
    "inputFormat": "Welding job CSV + cell stages",
    "chips": [
      "List → Deque + Hash → Min-Heap + BST → Cell BFS",
      "Welding job CSV + cell stages",
      "Graded in PyQuest"
    ],
    "publicSample": "# cell_stages.csv (stage_from,stage_to)\nLOAD,TACK_A\nLOAD,TACK_B\nTACK_A,SEAM_1\nTACK_B,SEAM_1\nTACK_B,SEAM_2\nSEAM_1,COOL_1\nSEAM_2,COOL_1\nCOOL_1,QC_OUT\n\n# welding_jobs.csv (job_id,priority,arrival_s,weld_temp_c,duration_s,fixture_id)\nWJ-101,3,0,620,40,FIX_A\nWJ-102,1,5,780,25,FIX_B\nWJ-103,2,10,690,30,FIX_A\nWJ-104,4,15,540,50,FIX_C\nWJ-105,1,20,810,20,FIX_A\nWJ-106,2,25,690,35,FIX_B\nWJ-107,3,30,740,45,FIX_C\nWJ-108,1,35,850,15,FIX_B\nWJ-109,2,40,600,30,FIX_A\nWJ-110,4,45,580,40,FIX_C\nWJ-111,3,50,720,25,FIX_A\nWJ-112,1,55,795,20,FIX_B",
    "starterCode": "\"\"\"DSA Project 10: Welding Cell Job Queue — Starter Skeleton (No Solutions).\"\"\"\n\nfrom collections import deque\n\n\nclass WeldJob:\n    \"\"\"Single robotic welding job.\"\"\"\n\n    def __init__(self, job_id, priority, arrival_s, weld_temp_c, duration_s, fixture_id):\n        self.job_id = job_id\n        self.priority = int(priority)\n        self.arrival_s = int(arrival_s)\n        self.weld_temp_c = int(weld_temp_c)\n        self.duration_s = int(duration_s)\n        self.fixture_id = fixture_id\n        self.cancelled = False\n\n    def sort_key(self):\n        return (self.priority, self.arrival_s, self.job_id)\n\n    def __repr__(self):\n        return (\n            f\"WeldJob({self.job_id!r}, prio={self.priority}, \"\n            f\"t={self.arrival_s}s, {self.weld_temp_c}C, {self.fixture_id!r})\"\n        )\n\n\nclass NaiveWeldingQueue:\n    \"\"\"Week 4 baseline using Python lists (O(n^2) shifts and scans).\"\"\"\n\n    def __init__(self):\n        self.jobs = []\n        self.ops = 0\n\n    def reset_ops(self):\n        self.ops = 0\n\n    def enqueue(self, job):\n        # TODO (Week 4): duplicate scan + append\n        raise NotImplementedError\n\n    def pop_fifo(self):\n        # TODO (Week 4): list.pop(0) and add len(self.jobs) shift ops\n        raise NotImplementedError\n\n    def pop_highest_priority(self):\n        # TODO (Week 4): linear min scan + pop(idx) with shift ops\n        raise NotImplementedError\n\n    def next_hotter_naive(self, temps):\n        \"\"\"Return wait-distance array (j - i) to next strictly hotter pass, or 0 if none (O(n^2) loops).\"\"\"\n        # TODO (Week 4 CORE): nested loop returning j - i (0 if none), counting comparisons\n        raise NotImplementedError\n\n    def __repr__(self):\n        return f\"NaiveWeldingQueue(len={len(self.jobs)}, ops={self.ops})\"\n\n\nclass HeapWeldingScheduler:\n    \"\"\"Deque/Stack + Hash (W8) + Binary MinHeap (W9) + Thermal BST (W11) + Cell BFS (W12).\"\"\"\n\n    def __init__(self, stage_edges=None):\n        self.by_id = {}         # job_id -> WeldJob\n        self.by_fixture = {}    # fixture_id -> list[WeldJob]\n        self.heap = []          # Binary min-heap array\n        self.temp_bst = None    # BST keyed by weld_temp_c\n        self.stage_graph = {}   # Adjacency list of welding cell stages\n        self.offline_stages = set()\n        self.ops = 0\n        if stage_edges:\n            for u, v in stage_edges:\n                self.add_stage_edge(u, v)\n\n    def reset_ops(self):\n        self.ops = 0\n\n    def add_stage_edge(self, src, dst):\n        # TODO (Week 12): add directed handoff link src -> dst\n        raise NotImplementedError\n\n    def enqueue(self, job):\n        \"\"\"O(1) expected hash insert + O(log n) min-heap push + BST insert.\"\"\"\n        # TODO (Weeks 8, 9, 11): insert job cleanly\n        raise NotImplementedError\n\n    def cancel(self, job_id):\n        \"\"\"O(1) expected lazy cancellation via self.by_id.\"\"\"\n        # TODO (Week 8): mark job.cancelled = True\n        raise NotImplementedError\n\n    def pop_next_job(self):\n        \"\"\"Pop highest-priority active job from binary min-heap.\"\"\"\n        # TODO (Week 9): sift-down pop skipping cancelled jobs\n        raise NotImplementedError\n\n    def next_hotter_monotonic(self, temps):\n        \"\"\"Optional Bonus: O(n) monotonic stack returning wait distance (j - i) or 0 if none.\"\"\"\n        # TODO (Optional Bonus): single pass with index stack (CORE may reuse next_hotter_naive)\n        raise NotImplementedError\n\n    def jobs_in_temp_band(self, t_lo, t_hi):\n        \"\"\"In-order BST walk returning jobs with t_lo <= weld_temp_c <= t_hi.\"\"\"\n        # TODO (Week 11 CORE): in-order BST walk filtered to [t_lo, t_hi] (Bonus: prune subtrees)\n        raise NotImplementedError\n\n    def handoff_route_bfs(self, start=\"LOAD\", goal=\"QC_OUT\"):\n        \"\"\"BFS fewest-stage active route skipping self.offline_stages, or None.\"\"\"\n        # TODO (Weeks 12-13): deque BFS on self.stage_graph\n        raise NotImplementedError\n\n    def __repr__(self):\n        return f\"HeapWeldingScheduler(heap={len(self.heap)}, ops={self.ops})\"\n\n# --- PyQuest Entry Point ---\ndef run_step(dataset):\n    \"\"\"Entry point invoked by PyQuest Project Lab on your variant dataset.\"\"\"\n    # TODO: Implement and return the output dict for your active weekly milestone step.\n    raise NotImplementedError(\"Implement run_step(dataset) for your current project step\")\n",
    "outputSchema": {
      "w04_naive": [
        {
          "key": "fifo_order",
          "type": "list[str]",
          "desc": "Job IDs popped in FIFO arrival order"
        },
        {
          "key": "priority_order",
          "type": "list[str]",
          "desc": "Job IDs popped in (priority, arrival_s, job_id) order"
        },
        {
          "key": "next_hotter_indices",
          "type": "list[int]",
          "desc": "Wait-distance array (j - i) for next strictly hotter weld job (0 if none)"
        },
        {
          "key": "job_count",
          "type": "int",
          "desc": "Total unique welding jobs processed"
        }
      ],
      "w07_improve1": [
        {
          "key": "fifo_order",
          "type": "list[str]",
          "desc": "Active job IDs processed via O(1) deque FIFO"
        },
        {
          "key": "next_hotter_indices",
          "type": "list[int]",
          "desc": "Wait-distance array (j - i, 0 if none; CORE nested scan or optional O(n) monotonic stack)"
        },
        {
          "key": "cancelled_count",
          "type": "int",
          "desc": "Jobs cancelled via O(1) expected hash registry"
        },
        {
          "key": "duplicate_count",
          "type": "int",
          "desc": "Duplicate job_ids rejected"
        }
      ],
      "w09_improve2": [
        {
          "key": "priority_order",
          "type": "list[str]",
          "desc": "Job IDs dispatched via binary Min-Heap"
        },
        {
          "key": "temp_band_ids",
          "type": "list[str]",
          "desc": "Sorted job IDs inside dataset.temp_band [t_lo, t_hi] via thermal BST"
        },
        {
          "key": "bst_height",
          "type": "int",
          "desc": "Height of unique-temperature BST (node-count height: empty=0, single node=1)"
        },
        {
          "key": "urgent_count",
          "type": "int",
          "desc": "Dispatched jobs with priority == 1"
        }
      ],
      "w12_graph": [
        {
          "key": "handoff_hops",
          "type": "int",
          "desc": "Unweighted BFS hops from LOAD to QC_OUT skipping offline stages (-1 if blocked)"
        },
        {
          "key": "handoff_path",
          "type": "list[str]",
          "desc": "Lexicographically first shortest stage path ([] if blocked)"
        },
        {
          "key": "reachable",
          "type": "bool",
          "desc": "True if a valid LOAD -> QC_OUT handoff route exists"
        }
      ],
      "w14_bench": [
        {
          "key": "priority_order",
          "type": "list[str]",
          "desc": "Min-heap priority dispatch order"
        },
        {
          "key": "next_hotter_indices",
          "type": "list[int]",
          "desc": "Next-hotter wait distances (j - i, 0 if none; CORE scan or optional monotonic stack)"
        },
        {
          "key": "handoff_hops",
          "type": "int",
          "desc": "Welding cell BFS handoff hops"
        },
        {
          "key": "temp_band_ids",
          "type": "list[str]",
          "desc": "Jobs within thermal query band"
        },
        {
          "key": "parity_ok",
          "type": "bool",
          "desc": "True when naive and fast welding schedulers agree 100%"
        }
      ]
    },
    "steps": [
      {
        "step_id": "w04_naive",
        "label": "Week 4: Naive list version & measurement",
        "week": 4,
        "due_week": 4,
        "order_idx": 1,
        "prompt": "Week 04 · Naive List FIFO & Priority Baseline Implement NaiveWeldingQueue using plain Python lists: compare FIFO (list.pop(0)) and priority dispatch (linear min scan + pop(i)), plus a nested-loop next-hotter wait-distance check returning j - i to the first strictly hotter active job (0 if none). Measure self.ops across shift sizes n = 100, 300, 600, 1200.",
        "outputKeys": [
          {
            "key": "fifo_order",
            "type": "list[str]",
            "desc": "Job IDs popped in FIFO arrival order"
          },
          {
            "key": "priority_order",
            "type": "list[str]",
            "desc": "Job IDs popped in (priority, arrival_s, job_id) order"
          },
          {
            "key": "next_hotter_indices",
            "type": "list[int]",
            "desc": "Wait-distance array (j - i) for next strictly hotter weld job (0 if none)"
          },
          {
            "key": "job_count",
            "type": "int",
            "desc": "Total unique welding jobs processed"
          }
        ],
        "starterCode": "\"\"\"DSA Project 10: Welding Cell Job Queue\nMilestone: w04_naive — Week 4: Naive list version & measurement\nStarter skeleton only — implement your data structures and return all required keys.\n\"\"\"\n\n\ndef run_step(dataset):\n    \"\"\"Run w04_naive on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w04_naive): Replace None values with your computed results.\n    return {\n        \"fifo_order\": None,  # list[str]: Job IDs popped in FIFO arrival order\n        \"priority_order\": None,  # list[str]: Job IDs popped in (priority, arrival_s, job_id) order\n        \"next_hotter_indices\": None,  # list[int]: Wait-distance array (j - i) for next strictly hotter weld job (0 if none)\n        \"job_count\": None,  # int: Total unique welding jobs processed\n    }\n"
      },
      {
        "step_id": "w07_improve1",
        "label": "Weeks 7–8: First improvement (sorting + binary search / hash)",
        "week": 7,
        "due_week": 8,
        "order_idx": 2,
        "prompt": "Week 07 – Week 08 · Deque FIFO & Hash Job Registry (CORE) Upgrade FIFO to collections.deque (W04) and add a hash table (Week 08) indexed by job_id and fixture_id for O(1) expected duplicate rejection and cancellation. Keep your CORE nested loop for next_hotter_indices (wait distance j - i, 0 if none). (Optional Distinction / Bonus: upgrade next_hotter_indices to an O(n) monotonic Stack and compare Week 07 merge-sort batch schedules.)",
        "outputKeys": [
          {
            "key": "fifo_order",
            "type": "list[str]",
            "desc": "Active job IDs processed via O(1) deque FIFO"
          },
          {
            "key": "next_hotter_indices",
            "type": "list[int]",
            "desc": "Wait-distance array (j - i, 0 if none; CORE nested scan or optional O(n) monotonic stack)"
          },
          {
            "key": "cancelled_count",
            "type": "int",
            "desc": "Jobs cancelled via O(1) expected hash registry"
          },
          {
            "key": "duplicate_count",
            "type": "int",
            "desc": "Duplicate job_ids rejected"
          }
        ],
        "starterCode": "\"\"\"DSA Project 10: Welding Cell Job Queue\nMilestone: w07_improve1 — Weeks 7–8: First improvement (sorting + binary search / hash)\nStarter skeleton only — implement your data structures and return all required keys.\n\"\"\"\n\nfrom collections import deque\nimport heapq\n\ndef run_step(dataset):\n    \"\"\"Run w07_improve1 on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w07_improve1): Replace None values with your computed results.\n    return {\n        \"fifo_order\": None,  # list[str]: Active job IDs processed via O(1) deque FIFO\n        \"next_hotter_indices\": None,  # list[int]: Wait-distance array (j - i, 0 if none; CORE nested scan or optional O(n) monotonic stack)\n        \"cancelled_count\": None,  # int: Jobs cancelled via O(1) expected hash registry\n        \"duplicate_count\": None,  # int: Duplicate job_ids rejected\n    }\n"
      },
      {
        "step_id": "w09_improve2",
        "label": "Weeks 9–11: Second improvement (heap or BST)",
        "week": 9,
        "due_week": 11,
        "order_idx": 3,
        "prompt": "Week 09 – Week 11 · Binary Min-Heap Scheduler & Thermal BST (CORE) Build a single binary MinHeap (Week 09) ordering live jobs by (priority, arrival_s, job_id) in O(log n) per push/pop, and store unique temperatures in a simple BST (Week 11) using CORE insert, in-order filter for temp_band_ids, and node-count bst_height (empty=0, single node=1). (Optional Bonus: pruned BST walk.)",
        "outputKeys": [
          {
            "key": "priority_order",
            "type": "list[str]",
            "desc": "Job IDs dispatched via binary Min-Heap"
          },
          {
            "key": "temp_band_ids",
            "type": "list[str]",
            "desc": "Sorted job IDs inside dataset.temp_band [t_lo, t_hi] via thermal BST"
          },
          {
            "key": "bst_height",
            "type": "int",
            "desc": "Height of unique-temperature BST (node-count height: empty=0, single node=1)"
          },
          {
            "key": "urgent_count",
            "type": "int",
            "desc": "Dispatched jobs with priority == 1"
          }
        ],
        "starterCode": "\"\"\"DSA Project 10: Welding Cell Job Queue\nMilestone: w09_improve2 — Weeks 9–11: Second improvement (heap or BST)\nStarter skeleton only — implement your data structures and return all required keys.\n\"\"\"\n\nfrom collections import deque\nimport heapq\n\ndef run_step(dataset):\n    \"\"\"Run w09_improve2 on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w09_improve2): Replace None values with your computed results.\n    return {\n        \"priority_order\": None,  # list[str]: Job IDs dispatched via binary Min-Heap\n        \"temp_band_ids\": None,  # list[str]: Sorted job IDs inside dataset.temp_band [t_lo, t_hi] via thermal BST\n        \"bst_height\": None,  # int: Height of unique-temperature BST (node-count height: empty=0, single node=1)\n        \"urgent_count\": None,  # int: Dispatched jobs with priority == 1\n    }\n"
      },
      {
        "step_id": "w12_graph",
        "label": "Weeks 12–13: Graph / BFS part",
        "week": 12,
        "due_week": 13,
        "order_idx": 4,
        "prompt": "Week 12 – Week 13 · Welding Cell Station Handoff Graph (BFS) Model the welding cell's stage handoffs ( LOAD → TACK_A / TACK_B → SEAM_1 / SEAM_2 → COOL → QC_OUT ) as a directed unweighted Graph ( Week 12 ). When a torch bay goes offline for tip dressing, run BFS to find the fewest-stage valid handoff route from LOAD to QC_OUT skipping offline bays, and flag if no path remains.",
        "outputKeys": [
          {
            "key": "handoff_hops",
            "type": "int",
            "desc": "Unweighted BFS hops from LOAD to QC_OUT skipping offline stages (-1 if blocked)"
          },
          {
            "key": "handoff_path",
            "type": "list[str]",
            "desc": "Lexicographically first shortest stage path ([] if blocked)"
          },
          {
            "key": "reachable",
            "type": "bool",
            "desc": "True if a valid LOAD -> QC_OUT handoff route exists"
          }
        ],
        "starterCode": "\"\"\"DSA Project 10: Welding Cell Job Queue\nMilestone: w12_graph — Weeks 12–13: Graph / BFS part\nStarter skeleton only — implement your data structures and return all required keys.\n\"\"\"\n\nfrom collections import deque\nimport heapq\n\ndef run_step(dataset):\n    \"\"\"Run w12_graph on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w12_graph): Replace None values with your computed results.\n    return {\n        \"handoff_hops\": None,  # int: Unweighted BFS hops from LOAD to QC_OUT skipping offline stages (-1 if blocked)\n        \"handoff_path\": None,  # list[str]: Lexicographically first shortest stage path ([] if blocked)\n        \"reachable\": None,  # bool: True if a valid LOAD -> QC_OUT handoff route exists\n    }\n"
      },
      {
        "step_id": "w14_bench",
        "label": "Week 14: Final benchmark — before vs after",
        "week": 14,
        "due_week": 14,
        "order_idx": 5,
        "prompt": "Week 14 · Final Benchmark Report & Live Presentation Plot operation counts across growing job counts n for naive list vs deque FIFO vs binary min-heap. (Optional Bonus: add nested-loop vs monotonic-stack thermal wait curves.) Run live on an unseen job schedule and complete one live code change.",
        "outputKeys": [
          {
            "key": "priority_order",
            "type": "list[str]",
            "desc": "Min-heap priority dispatch order"
          },
          {
            "key": "next_hotter_indices",
            "type": "list[int]",
            "desc": "Next-hotter wait distances (j - i, 0 if none; CORE scan or optional monotonic stack)"
          },
          {
            "key": "handoff_hops",
            "type": "int",
            "desc": "Welding cell BFS handoff hops"
          },
          {
            "key": "temp_band_ids",
            "type": "list[str]",
            "desc": "Jobs within thermal query band"
          },
          {
            "key": "parity_ok",
            "type": "bool",
            "desc": "True when naive and fast welding schedulers agree 100%"
          }
        ],
        "starterCode": "\"\"\"DSA Project 10: Welding Cell Job Queue\nMilestone: w14_bench — Week 14: Final benchmark — before vs after\nStarter skeleton only — implement your data structures and return all required keys.\n\"\"\"\n\nfrom collections import deque\nimport heapq\n\ndef run_step(dataset):\n    \"\"\"Run w14_bench on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w14_bench): Replace None values with your computed results.\n    return {\n        \"priority_order\": None,  # list[str]: Min-heap priority dispatch order\n        \"next_hotter_indices\": None,  # list[int]: Next-hotter wait distances (j - i, 0 if none; CORE scan or optional monotonic stack)\n        \"handoff_hops\": None,  # int: Welding cell BFS handoff hops\n        \"temp_band_ids\": None,  # list[str]: Jobs within thermal query band\n        \"parity_ok\": None,  # bool: True when naive and fast welding schedulers agree 100%\n    }\n"
      }
    ],
    "complexityTrajectory": "List → Deque + Hash → Min-Heap + BST → Cell BFS"
  },
  {
    "slug": "teach-pendant",
    "number": 11,
    "title": "Robot Arm Teach Pendant with Undo/Redo",
    "course_id": "dsa",
    "summary": "Record, undo, redo, and replay 6-DOF robot arm poses. REQUIRED CORE: list snapshots, Two-Stack undo/redo (O(1) amortized) + hash waypoint lookup + active-trail min-energy scan, Energy BST + sorted/heap top-k poses, and safe-transition BFS. OPTIONAL BONUS: auxiliary synchronized O(1) min_stack, linked PoseNode trail, and streaming size-k heap.",
    "websiteUrl": "../../spring/dsa-14w/projects/teach-pendant.html",
    "inputFormat": "Teach command stream",
    "chips": [
      "List Copies → Stacks + Hash → Heap/BST → Pose BFS",
      "Teach command stream",
      "Graded in PyQuest"
    ],
    "publicSample": "# safe_transitions.csv (pose_a,pose_b)\nHOME,SAFE_HIGH\nSAFE_HIGH,APPROACH_A\nAPPROACH_A,PICK_A\nSAFE_HIGH,APPROACH_B\nAPPROACH_B,PLACE_B\nSAFE_HIGH,INSPECT_CAM\n\n# pendant_commands.csv (cmd,pose_name,j1,j2,j3,j4,j5,j6,speed_pct,energy_j)\nRECORD,HOME,0,0,0,0,0,0,50,12.0\nRECORD,SAFE_HIGH,0,-25,45,0,20,0,60,28.5\nRECORD,APPROACH_A,35,-30,55,0,25,10,40,34.0\nRECORD,PICK_A,35,-48,70,0,42,10,20,19.5\nMIN_ENERGY,,,,,,,,\nUNDO,,,,,,,,\nRECORD,APPROACH_B,-40,-28,50,0,22,-15,45,31.2\nREDO,,,,,,,,\nRECORD,PLACE_B,-40,-45,68,0,40,-15,25,16.8\nFIND,APPROACH_A,,,,,,,,\nRECORD,INSPECT_CAM,15,-10,30,90,15,0,55,22.4\nUNDO,,,,,,,,\nREDO,,,,,,,,\nENERGY_RANGE,,15.0,30.0,,,,,,",
    "starterCode": "\"\"\"DSA Project 11: Robot Arm Teach Pendant — Starter Skeleton (No Solutions).\"\"\"\n\nfrom collections import deque\n\n\nclass ArmPose:\n    \"\"\"6-DOF robot arm pose with speed and estimated move energy.\"\"\"\n\n    def __init__(self, name, joints, speed_pct, energy_j):\n        self.name = name\n        self.joints = tuple(float(a) for a in joints)\n        self.speed_pct = int(speed_pct)\n        self.energy_j = float(energy_j)\n\n    def __repr__(self):\n        return f\"ArmPose({self.name!r}, speed={self.speed_pct}%, E={self.energy_j:.1f}J)\"\n\n\nclass NaiveTeachPendant:\n    \"\"\"Week 4 baseline: list snapshots for undo/redo + linear scans.\"\"\"\n\n    def __init__(self):\n        self.trail = []\n        self.undo_snaps = []\n        self.redo_snaps = []\n        self.ops = 0\n\n    def reset_ops(self):\n        self.ops = 0\n\n    def record(self, pose):\n        \"\"\"Validate joints [-180, 180], copy trail snapshot, append pose.\"\"\"\n        # TODO (Week 4): snapshot list copy, increment self.ops by copied length\n        raise NotImplementedError\n\n    def undo(self):\n        # TODO (Week 4): pop snapshot copy, increment self.ops\n        raise NotImplementedError\n\n    def redo(self):\n        # TODO (Week 4): pop redo snapshot copy, increment self.ops\n        raise NotImplementedError\n\n    def min_energy_pose(self):\n        \"\"\"Scan self.trail for lowest energy_j (O(n)).\"\"\"\n        # TODO (Week 4): linear scan counting comparisons\n        raise NotImplementedError\n\n    def __repr__(self):\n        return f\"NaiveTeachPendant(len={len(self.trail)}, ops={self.ops})\"\n\n\nclass FastTeachPendant:\n    \"\"\"Two stacks (W4) + hash waypoints (W8) + energy BST (W11) + BFS (W12); optional min_stack.\"\"\"\n\n    def __init__(self, transition_edges=None):\n        self.undo_stack = []     # Active trail stack of ArmPose\n        self.redo_stack = []     # Undone poses waiting for redo\n        self.min_stack = []      # Optional Bonus: auxiliary O(1) min-energy stack\n        self.waypoints = {}      # Hash map: pose_name -> ArmPose\n        self.energy_bst = None   # BST keyed by energy_j\n        self.pose_graph = {}     # Adjacency list of collision-free transitions\n        self.ops = 0\n        if transition_edges:\n            for a, b in transition_edges:\n                self.add_transition(a, b)\n\n    def reset_ops(self):\n        self.ops = 0\n\n    def add_transition(self, pose_a, pose_b):\n        # TODO (Week 12): add undirected collision-free edge to self.pose_graph\n        raise NotImplementedError\n\n    def record(self, pose):\n        \"\"\"O(1) amortized stack push, clear redo_stack, update hash & BST.\"\"\"\n        # TODO (Weeks 4, 8, 11 CORE): validate joints, push undo_stack, update waypoints & BST\n        raise NotImplementedError\n\n    def undo(self):\n        \"\"\"O(1) amortized pop from undo_stack, push onto redo_stack.\"\"\"\n        # TODO (Week 4/8 CORE): pop undo_stack & push redo_stack (Bonus: sync min_stack)\n        raise NotImplementedError\n\n    def redo(self):\n        \"\"\"O(1) amortized pop from redo_stack, push back onto undo_stack.\"\"\"\n        # TODO (Week 4/8 CORE): restore pose to undo_stack (Bonus: sync min_stack)\n        raise NotImplementedError\n\n    def min_energy_pose(self):\n        \"\"\"Return lowest-energy pose on active trail (CORE scan or Bonus O(1) min_stack).\"\"\"\n        # TODO (Week 4/8 CORE): scan self.undo_stack for min energy_j (Bonus: peek self.min_stack)\n        raise NotImplementedError\n\n    def find_waypoint(self, pose_name):\n        \"\"\"O(1) expected hash lookup of named pose.\"\"\"\n        # TODO (Week 8): lookup in self.waypoints\n        raise NotImplementedError\n\n    def poses_in_energy_range(self, e_lo, e_hi):\n        \"\"\"Pruned BST range query returning poses with e_lo <= energy_j <= e_hi.\"\"\"\n        # TODO (Week 11): pruned in-order walk on self.energy_bst\n        raise NotImplementedError\n\n    def safe_transition_bfs(self, start_pose, goal_pose, blocked=None):\n        \"\"\"Return fewest-waypoint safe path [start_pose, ..., goal_pose], or None.\"\"\"\n        # TODO (Weeks 12-13): deque BFS on self.pose_graph skipping blocked poses\n        raise NotImplementedError\n\n    def __repr__(self):\n        return f\"FastTeachPendant(trail={len(self.undo_stack)}, redo={len(self.redo_stack)}, ops={self.ops})\"\n\n# --- PyQuest Entry Point ---\ndef run_step(dataset):\n    \"\"\"Entry point invoked by PyQuest Project Lab on your variant dataset.\"\"\"\n    # TODO: Implement and return the output dict for your active weekly milestone step.\n    raise NotImplementedError(\"Implement run_step(dataset) for your current project step\")\n",
    "outputSchema": {
      "w04_naive": [
        {
          "key": "final_trail",
          "type": "list[str]",
          "desc": "Ordered pose names on active trail after all commands"
        },
        {
          "key": "min_energy_pose",
          "type": "str",
          "desc": "Pose name with lowest energy_j on final active trail ('' if empty)"
        },
        {
          "key": "undo_count",
          "type": "int",
          "desc": "Successful UNDO commands applied"
        },
        {
          "key": "redo_count",
          "type": "int",
          "desc": "Successful REDO commands applied"
        }
      ],
      "w07_improve1": [
        {
          "key": "final_trail",
          "type": "list[str]",
          "desc": "Active pose trail via O(1) two-stack history"
        },
        {
          "key": "min_energy_pose",
          "type": "str",
          "desc": "Lowest-energy pose on active trail (CORE scan or optional auxiliary min-stack)"
        },
        {
          "key": "waypoint_hits",
          "type": "int",
          "desc": "FIND waypoint hash lookups that succeeded"
        },
        {
          "key": "waypoint_misses",
          "type": "int",
          "desc": "FIND waypoint lookups for unknown names"
        }
      ],
      "w09_improve2": [
        {
          "key": "final_trail",
          "type": "list[str]",
          "desc": "Active pose trail"
        },
        {
          "key": "energy_range_poses",
          "type": "list[str]",
          "desc": "Sorted saved pose names inside dataset.energy_range [e_lo, e_hi]"
        },
        {
          "key": "top_k_energy_poses",
          "type": "list[str]",
          "desc": "Top-k highest-energy saved pose names (desc energy, asc name)"
        },
        {
          "key": "bst_height",
          "type": "int",
          "desc": "Height of energy BST built over recorded poses (node-count height: empty=0, single node=1)"
        }
      ],
      "w12_graph": [
        {
          "key": "transition_hops",
          "type": "int",
          "desc": "Unweighted BFS hops from start_pose to goal_pose skipping blocked poses (-1 if blocked)"
        },
        {
          "key": "transition_path",
          "type": "list[str]",
          "desc": "Lexicographically first shortest safe pose sequence"
        },
        {
          "key": "reachable",
          "type": "bool",
          "desc": "True if a collision-free transition path exists"
        }
      ],
      "w14_bench": [
        {
          "key": "final_trail",
          "type": "list[str]",
          "desc": "Active pose trail"
        },
        {
          "key": "min_energy_pose",
          "type": "str",
          "desc": "Minimum-energy pose on active trail"
        },
        {
          "key": "energy_range_poses",
          "type": "list[str]",
          "desc": "Poses within energy envelope"
        },
        {
          "key": "transition_hops",
          "type": "int",
          "desc": "Safe waypoint BFS hop count"
        },
        {
          "key": "parity_ok",
          "type": "bool",
          "desc": "True when NaiveTeachPendant and FastTeachPendant agree 100%"
        }
      ]
    },
    "steps": [
      {
        "step_id": "w04_naive",
        "label": "Week 4: Naive list version & measurement",
        "week": 4,
        "due_week": 4,
        "order_idx": 1,
        "prompt": "Week 04 · Naive List History Baseline Implement NaiveTeachPendant storing poses in a Python list: clone the trail on every RECORD / UNDO / REDO , scan all active poses for find_waypoint and min_energy_pose , and count every copied item and comparison in self.ops over command scripts of length m = 100..2000 .",
        "outputKeys": [
          {
            "key": "final_trail",
            "type": "list[str]",
            "desc": "Ordered pose names on active trail after all commands"
          },
          {
            "key": "min_energy_pose",
            "type": "str",
            "desc": "Pose name with lowest energy_j on final active trail ('' if empty)"
          },
          {
            "key": "undo_count",
            "type": "int",
            "desc": "Successful UNDO commands applied"
          },
          {
            "key": "redo_count",
            "type": "int",
            "desc": "Successful REDO commands applied"
          }
        ],
        "starterCode": "\"\"\"DSA Project 11: Robot Arm Teach Pendant with Undo/Redo\nMilestone: w04_naive — Week 4: Naive list version & measurement\nStarter skeleton only — implement your data structures and return all required keys.\n\"\"\"\n\n\ndef run_step(dataset):\n    \"\"\"Run w04_naive on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w04_naive): Replace None values with your computed results.\n    return {\n        \"final_trail\": None,  # list[str]: Ordered pose names on active trail after all commands\n        \"min_energy_pose\": None,  # str: Pose name with lowest energy_j on final active trail ('' if empty)\n        \"undo_count\": None,  # int: Successful UNDO commands applied\n        \"redo_count\": None,  # int: Successful REDO commands applied\n    }\n"
      },
      {
        "step_id": "w07_improve1",
        "label": "Weeks 7–8: First improvement (sorting + binary search / hash)",
        "week": 7,
        "due_week": 8,
        "order_idx": 2,
        "prompt": "Week 07 – Week 08 · Two-Stack Trail & Hash Waypoints (CORE) Replace full-list snapshots with CORE Two-Stack undo/redo (undo_stack & redo_stack, Week 04) so record, undo, and redo run in O(1) amortized. Add a hash table (Week 08) mapping pose_name → ArmPose for O(1) expected waypoint lookup, and compute min_energy_pose via a CORE scan of undo_stack. (Optional Distinction / Bonus: auxiliary synchronized O(1) min_stack or linked PoseNode alternative from Week 03.)",
        "outputKeys": [
          {
            "key": "final_trail",
            "type": "list[str]",
            "desc": "Active pose trail via O(1) two-stack history"
          },
          {
            "key": "min_energy_pose",
            "type": "str",
            "desc": "Lowest-energy pose on active trail (CORE scan or optional auxiliary min-stack)"
          },
          {
            "key": "waypoint_hits",
            "type": "int",
            "desc": "FIND waypoint hash lookups that succeeded"
          },
          {
            "key": "waypoint_misses",
            "type": "int",
            "desc": "FIND waypoint lookups for unknown names"
          }
        ],
        "starterCode": "\"\"\"DSA Project 11: Robot Arm Teach Pendant with Undo/Redo\nMilestone: w07_improve1 — Weeks 7–8: First improvement (sorting + binary search / hash)\nStarter skeleton only — implement your data structures and return all required keys.\n\"\"\"\n\nfrom collections import deque\nimport heapq\n\ndef run_step(dataset):\n    \"\"\"Run w07_improve1 on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w07_improve1): Replace None values with your computed results.\n    return {\n        \"final_trail\": None,  # list[str]: Active pose trail via O(1) two-stack history\n        \"min_energy_pose\": None,  # str: Lowest-energy pose on active trail (CORE scan or optional auxiliary min-stack)\n        \"waypoint_hits\": None,  # int: FIND waypoint hash lookups that succeeded\n        \"waypoint_misses\": None,  # int: FIND waypoint lookups for unknown names\n    }\n"
      },
      {
        "step_id": "w09_improve2",
        "label": "Weeks 9–11: Second improvement (heap or BST)",
        "week": 9,
        "due_week": 11,
        "order_idx": 3,
        "prompt": "Week 09 – Week 11 · Energy BST & Top-k High-Load Poses (CORE) Store recorded waypoints in a simple BST (Week 11) keyed by energy_j using CORE insert, in-order filter for [e_lo, e_hi], and node-count bst_height (empty=0, single node=1). Return top_k_energy_poses via standard W7 sorting or a single W9 MinHeap. (Optional Distinction / Bonus: streaming size-k MinHeap and pruned BST walk.)",
        "outputKeys": [
          {
            "key": "final_trail",
            "type": "list[str]",
            "desc": "Active pose trail"
          },
          {
            "key": "energy_range_poses",
            "type": "list[str]",
            "desc": "Sorted saved pose names inside dataset.energy_range [e_lo, e_hi]"
          },
          {
            "key": "top_k_energy_poses",
            "type": "list[str]",
            "desc": "Top-k highest-energy saved pose names (desc energy, asc name)"
          },
          {
            "key": "bst_height",
            "type": "int",
            "desc": "Height of energy BST built over recorded poses (node-count height: empty=0, single node=1)"
          }
        ],
        "starterCode": "\"\"\"DSA Project 11: Robot Arm Teach Pendant with Undo/Redo\nMilestone: w09_improve2 — Weeks 9–11: Second improvement (heap or BST)\nStarter skeleton only — implement your data structures and return all required keys.\n\"\"\"\n\nfrom collections import deque\nimport heapq\n\ndef run_step(dataset):\n    \"\"\"Run w09_improve2 on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w09_improve2): Replace None values with your computed results.\n    return {\n        \"final_trail\": None,  # list[str]: Active pose trail\n        \"energy_range_poses\": None,  # list[str]: Sorted saved pose names inside dataset.energy_range [e_lo, e_hi]\n        \"top_k_energy_poses\": None,  # list[str]: Top-k highest-energy saved pose names (desc energy, asc name)\n        \"bst_height\": None,  # int: Height of energy BST built over recorded poses (node-count height: empty=0, single node=1)\n    }\n"
      },
      {
        "step_id": "w12_graph",
        "label": "Weeks 12–13: Graph / BFS part",
        "week": 12,
        "due_week": 13,
        "order_idx": 4,
        "prompt": "Week 12 – Week 13 · Safe Waypoint Transition Graph (BFS) Model verified collision-free moves between named waypoints as an unweighted undirected Graph ( Week 12 , e.g., PICK_A — SAFE_HIGH — PLACE_B ). Given two poses, run BFS to find the fewest-waypoint safe transition path avoiding any temporarily blocked fixture waypoint. (Unweighted hop count only; joint-energy weighted shortest paths belong to third-year Algorithm Analysis .)",
        "outputKeys": [
          {
            "key": "transition_hops",
            "type": "int",
            "desc": "Unweighted BFS hops from start_pose to goal_pose skipping blocked poses (-1 if blocked)"
          },
          {
            "key": "transition_path",
            "type": "list[str]",
            "desc": "Lexicographically first shortest safe pose sequence"
          },
          {
            "key": "reachable",
            "type": "bool",
            "desc": "True if a collision-free transition path exists"
          }
        ],
        "starterCode": "\"\"\"DSA Project 11: Robot Arm Teach Pendant with Undo/Redo\nMilestone: w12_graph — Weeks 12–13: Graph / BFS part\nStarter skeleton only — implement your data structures and return all required keys.\n\"\"\"\n\nfrom collections import deque\nimport heapq\n\ndef run_step(dataset):\n    \"\"\"Run w12_graph on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w12_graph): Replace None values with your computed results.\n    return {\n        \"transition_hops\": None,  # int: Unweighted BFS hops from start_pose to goal_pose skipping blocked poses (-1 if blocked)\n        \"transition_path\": None,  # list[str]: Lexicographically first shortest safe pose sequence\n        \"reachable\": None,  # bool: True if a collision-free transition path exists\n    }\n"
      },
      {
        "step_id": "w14_bench",
        "label": "Week 14: Final benchmark — before vs after",
        "week": 14,
        "due_week": 14,
        "order_idx": 5,
        "prompt": "Week 14 · Final Benchmark Report & Live Presentation Plot operation counts across growing teach-session lengths m comparing list-snapshot undo + linear scan vs two-stack + hash + BST (optional min-stack bonus). Present live on a new pose command log and make one live code change.",
        "outputKeys": [
          {
            "key": "final_trail",
            "type": "list[str]",
            "desc": "Active pose trail"
          },
          {
            "key": "min_energy_pose",
            "type": "str",
            "desc": "Minimum-energy pose on active trail"
          },
          {
            "key": "energy_range_poses",
            "type": "list[str]",
            "desc": "Poses within energy envelope"
          },
          {
            "key": "transition_hops",
            "type": "int",
            "desc": "Safe waypoint BFS hop count"
          },
          {
            "key": "parity_ok",
            "type": "bool",
            "desc": "True when NaiveTeachPendant and FastTeachPendant agree 100%"
          }
        ],
        "starterCode": "\"\"\"DSA Project 11: Robot Arm Teach Pendant with Undo/Redo\nMilestone: w14_bench — Week 14: Final benchmark — before vs after\nStarter skeleton only — implement your data structures and return all required keys.\n\"\"\"\n\nfrom collections import deque\nimport heapq\n\ndef run_step(dataset):\n    \"\"\"Run w14_bench on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w14_bench): Replace None values with your computed results.\n    return {\n        \"final_trail\": None,  # list[str]: Active pose trail\n        \"min_energy_pose\": None,  # str: Minimum-energy pose on active trail\n        \"energy_range_poses\": None,  # list[str]: Poses within energy envelope\n        \"transition_hops\": None,  # int: Safe waypoint BFS hop count\n        \"parity_ok\": None,  # bool: True when NaiveTeachPendant and FastTeachPendant agree 100%\n    }\n"
      }
    ],
    "complexityTrajectory": "List Copies → Stacks + Hash → Heap/BST → Pose BFS"
  },
  {
    "slug": "parcel-conveyor",
    "number": 12,
    "title": "Parcel Sorting Conveyor Simulation",
    "course_id": "dsa",
    "summary": "Simulate barcoded parcels moving across conveyor belts into chutes. REQUIRED CORE: list.pop(0) baseline, O(1) collections.deque belts/chutes + hash barcode routing, single Express MinHeap + simple weight BST (insert, in-order filter, node-count height), and jam-reroute BFS. OPTIONAL BONUS: custom RingBuffer/ChainingHashTable drop-ins and pruned BST walk.",
    "websiteUrl": "../../spring/dsa-14w/projects/parcel-conveyor.html",
    "inputFormat": "Parcel barcode CSV + belt graph",
    "chips": [
      "List → Queues + Hash → Heap/BST → Reroute BFS",
      "Parcel barcode CSV + belt graph",
      "Graded in PyQuest"
    ],
    "publicSample": "# conveyor_graph.csv (node_from,node_to)\nINTAKE,J1\nJ1,J2\nJ1,J3\nJ2,CHUTE_N\nJ2,J4\nJ3,CHUTE_S\nJ3,J4\nJ4,CHUTE_E\nJ4,CHUTE_W\nJ4,RECIRC\n\n# parcel_events.csv (tick,action,parcel_id,dest_chute,priority,weight_kg)\n0,INDUCT,PKG-101,CHUTE_N,2,2.4\n1,INDUCT,PKG-102,CHUTE_E,1,0.8\n2,INDUCT,PKG-103,CHUTE_S,2,5.6\n3,INDUCT,PKG-102,CHUTE_E,1,0.8\n4,INDUCT,PKG-104,CHUTE_W,1,1.5\n5,STEP_SORT,,,,\n6,JAM,,J2,,\n7,INDUCT,PKG-105,CHUTE_N,2,3.1\n8,STEP_SORT,,,,\n9,STEP_SORT,,,,\n10,LOOKUP,PKG-102,,,\n11,CLEAR_JAM,,J2,,\n12,STEP_SORT,,,,\n13,STEP_SORT,,,,",
    "starterCode": "\"\"\"DSA Project 12: Parcel Sorting Conveyor Simulation — Starter Skeleton.\"\"\"\n\nfrom collections import deque\n\n\nclass Parcel:\n    \"\"\"Single barcoded parcel on the sorting conveyor.\"\"\"\n\n    def __init__(self, parcel_id, dest_chute, priority, weight_kg, arrival_tick):\n        self.parcel_id = parcel_id\n        self.dest_chute = dest_chute\n        self.priority = int(priority)  # 1 = express, 2 = standard\n        self.weight_kg = float(weight_kg)\n        self.arrival_tick = int(arrival_tick)\n        self.status = \"ON_BELT\"        # ON_BELT | SORTED | RECIRC | REJECTED\n\n    def __repr__(self):\n        return (\n            f\"Parcel({self.parcel_id!r}, dst={self.dest_chute!r}, \"\n            f\"prio={self.priority}, {self.weight_kg:.1f}kg, {self.status})\"\n        )\n\n\nclass NaiveConveyorSim:\n    \"\"\"Week 4 baseline using Python lists (O(n^2) pop(0) and linear barcode checks).\"\"\"\n\n    def __init__(self, chute_capacity=10):\n        self.chute_capacity = int(chute_capacity)\n        self.belt = []\n        self.seen_parcels = []\n        self.chutes = []  # list of (chute_name, list[Parcel])\n        self.ops = 0\n\n    def reset_ops(self):\n        self.ops = 0\n\n    def induct(self, parcel):\n        \"\"\"Scan self.seen_parcels for duplicate barcode; append to belt.\"\"\"\n        # TODO (Week 4): linear duplicate scan + append, count ops\n        raise NotImplementedError\n\n    def step_sort(self):\n        \"\"\"Pop front parcel via belt.pop(0) (count shifts!) and scan chutes.\"\"\"\n        # TODO (Week 4): pop(0) with shift count + linear chute lookup\n        raise NotImplementedError\n\n    def lookup(self, parcel_id):\n        \"\"\"Linear scan over self.seen_parcels.\"\"\"\n        # TODO (Week 4): linear scan counting comparisons\n        raise NotImplementedError\n\n    def __repr__(self):\n        return f\"NaiveConveyorSim(belt={len(self.belt)}, seen={len(self.seen_parcels)}, ops={self.ops})\"\n\n\nclass FastConveyorSim:\n    \"\"\"Deque/RingBuffer + Hash (W8) + Express Heap/Weight BST (W9-11) + Jam BFS (W12).\"\"\"\n\n    def __init__(self, chute_capacity=10, belt_edges=None):\n        self.chute_capacity = int(chute_capacity)\n        self.std_belt = deque()     # O(1) FIFO standard belt\n        self.express_heap = []      # Binary min-heap for priority=1 parcels\n        self.by_id = {}             # Hash map: parcel_id -> Parcel\n        self.chutes = {}            # Hash map: chute_name -> deque[Parcel]\n        self.recirc = deque()       # Overflow / blocked-route loop\n        self.weight_bst = None      # BST keyed by weight_kg\n        self.belt_graph = {}        # Directed adjacency list of junctions\n        self.jammed = set()         # Currently jammed junction IDs\n        self.ops = 0\n        if belt_edges:\n            for u, v in belt_edges:\n                self.add_belt_edge(u, v)\n\n    def reset_ops(self):\n        self.ops = 0\n\n    def add_belt_edge(self, src, dst):\n        # TODO (Week 12): add directed conveyor edge src -> dst\n        raise NotImplementedError\n\n    def induct(self, parcel):\n        \"\"\"O(1) expected hash dup check; route priority=1 to heap, priority=2 to deque.\"\"\"\n        # TODO (Weeks 4, 8, 9): reject duplicate, push to express_heap or std_belt\n        raise NotImplementedError\n\n    def route_to_chute_bfs(self, dest_chute, start=\"INTAKE\"):\n        \"\"\"BFS fewest-junction active path skipping self.jammed, or None.\"\"\"\n        # TODO (Weeks 12-13): deque BFS on self.belt_graph\n        raise NotImplementedError\n\n    def step_sort(self):\n        \"\"\"Sort next parcel (express_heap before std_belt); check route & capacity.\"\"\"\n        # TODO (Weeks 8, 9, 11, 12): pop next parcel, check BFS route, enqueue chute or recirc\n        raise NotImplementedError\n\n    def lookup(self, parcel_id):\n        \"\"\"O(1) expected barcode tracking lookup.\"\"\"\n        # TODO (Week 8): lookup in self.by_id\n        raise NotImplementedError\n\n    def parcels_in_weight_range(self, w_lo, w_hi):\n        \"\"\"In-order BST walk returning sorted parcels in [w_lo, w_hi].\"\"\"\n        # TODO (Week 11 CORE): in-order walk on self.weight_bst filtered to [w_lo, w_hi] (Bonus: prune subtrees)\n        raise NotImplementedError\n\n    def __repr__(self):\n        return (\n            f\"FastConveyorSim(std={len(self.std_belt)}, exp={len(self.express_heap)}, \"\n            f\"tracked={len(self.by_id)}, ops={self.ops})\"\n        )\n\n# --- PyQuest Entry Point ---\ndef run_step(dataset):\n    \"\"\"Entry point invoked by PyQuest Project Lab on your variant dataset.\"\"\"\n    # TODO: Implement and return the output dict for your active weekly milestone step.\n    raise NotImplementedError(\"Implement run_step(dataset) for your current project step\")\n",
    "outputSchema": {
      "w04_naive": [
        {
          "key": "sorted_ids",
          "type": "list[str]",
          "desc": "Parcel IDs sorted in FIFO belt order"
        },
        {
          "key": "duplicate_count",
          "type": "int",
          "desc": "Duplicate barcode inductions rejected"
        },
        {
          "key": "overflow_count",
          "type": "int",
          "desc": "Parcels diverted to RECIRC due to full chute"
        },
        {
          "key": "chute_counts",
          "type": "dict",
          "desc": "Dictionary mapping chute name -> sorted parcel count"
        }
      ],
      "w07_improve1": [
        {
          "key": "sorted_ids",
          "type": "list[str]",
          "desc": "Parcel IDs sorted via O(1) deque/ring-buffer belt"
        },
        {
          "key": "duplicate_count",
          "type": "int",
          "desc": "Duplicate barcodes rejected in O(1) expected via hash table"
        },
        {
          "key": "lookup_hits",
          "type": "int",
          "desc": "Barcode LOOKUP hits"
        },
        {
          "key": "lookup_misses",
          "type": "int",
          "desc": "Barcode LOOKUP misses"
        },
        {
          "key": "chute_counts",
          "type": "dict",
          "desc": "Chute parcel counts"
        }
      ],
      "w09_improve2": [
        {
          "key": "sorted_ids",
          "type": "list[str]",
          "desc": "Parcel IDs sorted by express Min-Heap (priority, arrival_tick, parcel_id)"
        },
        {
          "key": "express_first_count",
          "type": "int",
          "desc": "Count of priority-1 express parcels sorted"
        },
        {
          "key": "weight_band_ids",
          "type": "list[str]",
          "desc": "Sorted parcel IDs within dataset.weight_band [w_lo, w_hi] via weight BST"
        },
        {
          "key": "bst_height",
          "type": "int",
          "desc": "Height of weight BST (node-count height: empty=0, single node=1)"
        }
      ],
      "w12_graph": [
        {
          "key": "reroute_hops",
          "type": "int",
          "desc": "Unweighted BFS hops from INTAKE to dest_chute avoiding jammed junctions (-1 if blocked)"
        },
        {
          "key": "reroute_path",
          "type": "list[str]",
          "desc": "Lexicographically first shortest junction path"
        },
        {
          "key": "reachable",
          "type": "bool",
          "desc": "True if an unjammed route to dest_chute exists"
        },
        {
          "key": "jammed_avoided",
          "type": "int",
          "desc": "Number of currently jammed nodes in conveyor graph"
        }
      ],
      "w14_bench": [
        {
          "key": "sorted_ids",
          "type": "list[str]",
          "desc": "Priority-sorted parcel IDs"
        },
        {
          "key": "chute_counts",
          "type": "dict",
          "desc": "Final destination chute counts"
        },
        {
          "key": "weight_band_ids",
          "type": "list[str]",
          "desc": "Sorted parcels in target weight band"
        },
        {
          "key": "reroute_hops",
          "type": "int",
          "desc": "Jam-reroute BFS hop count"
        },
        {
          "key": "parity_ok",
          "type": "bool",
          "desc": "True when naive and fast conveyor simulators agree"
        }
      ]
    },
    "steps": [
      {
        "step_id": "w04_naive",
        "label": "Week 4: Naive list version & measurement",
        "week": 4,
        "due_week": 4,
        "order_idx": 1,
        "prompt": "Week 04 · Naive List Conveyor & Duplicate Scan Implement NaiveConveyorSim using plain Python lists for the intake belt ( list.pop(0) ), seen-barcode list ( O(n) duplicate scan), and chute lists. Measure total shift + comparison operations across batches of n = 200, 600, 1500, 3000 parcels to verify empirically the O(n²) cliff.",
        "outputKeys": [
          {
            "key": "sorted_ids",
            "type": "list[str]",
            "desc": "Parcel IDs sorted in FIFO belt order"
          },
          {
            "key": "duplicate_count",
            "type": "int",
            "desc": "Duplicate barcode inductions rejected"
          },
          {
            "key": "overflow_count",
            "type": "int",
            "desc": "Parcels diverted to RECIRC due to full chute"
          },
          {
            "key": "chute_counts",
            "type": "dict",
            "desc": "Dictionary mapping chute name -> sorted parcel count"
          }
        ],
        "starterCode": "\"\"\"DSA Project 12: Parcel Sorting Conveyor Simulation\nMilestone: w04_naive — Week 4: Naive list version & measurement\nStarter skeleton only — implement your data structures and return all required keys.\n\"\"\"\n\n\ndef run_step(dataset):\n    \"\"\"Run w04_naive on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w04_naive): Replace None values with your computed results.\n    return {\n        \"sorted_ids\": None,  # list[str]: Parcel IDs sorted in FIFO belt order\n        \"duplicate_count\": None,  # int: Duplicate barcode inductions rejected\n        \"overflow_count\": None,  # int: Parcels diverted to RECIRC due to full chute\n        \"chute_counts\": None,  # dict: Dictionary mapping chute name -> sorted parcel count\n    }\n"
      },
      {
        "step_id": "w07_improve1",
        "label": "Weeks 7–8: First improvement (sorting + binary search / hash)",
        "week": 7,
        "due_week": 8,
        "order_idx": 2,
        "prompt": "Week 07 – Week 08 · Deque Belts & Hash Barcode Routing (CORE) Replace belt lists with collections.deque queues (W04) so belt advance and chute enqueue run in O(1), and build hash maps (Week 08, dict or ChainingHashTable) for parcel_id and dest_chute giving O(1) expected duplicate rejection and tracking lookups. (Optional Bonus: fixed-capacity custom RingBuffer drop-in and W6–7 sorted weight-manifest bisect comparison.)",
        "outputKeys": [
          {
            "key": "sorted_ids",
            "type": "list[str]",
            "desc": "Parcel IDs sorted via O(1) deque/ring-buffer belt"
          },
          {
            "key": "duplicate_count",
            "type": "int",
            "desc": "Duplicate barcodes rejected in O(1) expected via hash table"
          },
          {
            "key": "lookup_hits",
            "type": "int",
            "desc": "Barcode LOOKUP hits"
          },
          {
            "key": "lookup_misses",
            "type": "int",
            "desc": "Barcode LOOKUP misses"
          },
          {
            "key": "chute_counts",
            "type": "dict",
            "desc": "Chute parcel counts"
          }
        ],
        "starterCode": "\"\"\"DSA Project 12: Parcel Sorting Conveyor Simulation\nMilestone: w07_improve1 — Weeks 7–8: First improvement (sorting + binary search / hash)\nStarter skeleton only — implement your data structures and return all required keys.\n\"\"\"\n\nfrom collections import deque\nimport heapq\n\ndef run_step(dataset):\n    \"\"\"Run w07_improve1 on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w07_improve1): Replace None values with your computed results.\n    return {\n        \"sorted_ids\": None,  # list[str]: Parcel IDs sorted via O(1) deque/ring-buffer belt\n        \"duplicate_count\": None,  # int: Duplicate barcodes rejected in O(1) expected via hash table\n        \"lookup_hits\": None,  # int: Barcode LOOKUP hits\n        \"lookup_misses\": None,  # int: Barcode LOOKUP misses\n        \"chute_counts\": None,  # dict: Chute parcel counts\n    }\n"
      },
      {
        "step_id": "w09_improve2",
        "label": "Weeks 9–11: Second improvement (heap or BST)",
        "week": 9,
        "due_week": 11,
        "order_idx": 3,
        "prompt": "Week 09 – Week 11 · Express Priority Heap & Weight-Band BST (CORE) Add a single binary MinHeap (Week 09) at the express diverter so priority=1 parcels leave ahead of standard parcels in O(log n). Index dispatched parcels in a simple BST (Week 11) keyed by weight_kg using CORE insert, in-order filter for [w_lo, w_hi], and node-count bst_height (empty=0, single node=1). (Optional Bonus: pruned BST walk.)",
        "outputKeys": [
          {
            "key": "sorted_ids",
            "type": "list[str]",
            "desc": "Parcel IDs sorted by express Min-Heap (priority, arrival_tick, parcel_id)"
          },
          {
            "key": "express_first_count",
            "type": "int",
            "desc": "Count of priority-1 express parcels sorted"
          },
          {
            "key": "weight_band_ids",
            "type": "list[str]",
            "desc": "Sorted parcel IDs within dataset.weight_band [w_lo, w_hi] via weight BST"
          },
          {
            "key": "bst_height",
            "type": "int",
            "desc": "Height of weight BST (node-count height: empty=0, single node=1)"
          }
        ],
        "starterCode": "\"\"\"DSA Project 12: Parcel Sorting Conveyor Simulation\nMilestone: w09_improve2 — Weeks 9–11: Second improvement (heap or BST)\nStarter skeleton only — implement your data structures and return all required keys.\n\"\"\"\n\nfrom collections import deque\nimport heapq\n\ndef run_step(dataset):\n    \"\"\"Run w09_improve2 on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w09_improve2): Replace None values with your computed results.\n    return {\n        \"sorted_ids\": None,  # list[str]: Parcel IDs sorted by express Min-Heap (priority, arrival_tick, parcel_id)\n        \"express_first_count\": None,  # int: Count of priority-1 express parcels sorted\n        \"weight_band_ids\": None,  # list[str]: Sorted parcel IDs within dataset.weight_band [w_lo, w_hi] via weight BST\n        \"bst_height\": None,  # int: Height of weight BST (node-count height: empty=0, single node=1)\n    }\n"
      },
      {
        "step_id": "w12_graph",
        "label": "Weeks 12–13: Graph / BFS part",
        "week": 12,
        "due_week": 13,
        "order_idx": 4,
        "prompt": "Week 12 – Week 13 · Conveyor Junction Reroute Graph (BFS) Model intake scanners, diverter junctions ( J1..J4 ), recirculation loops, and destination chutes as a directed unweighted Graph ( Week 12 ). When a junction jams (added to jammed_nodes ), run BFS from INTAKE to compute the fewest-diverter active path to dest_chute , or send the parcel to RECIRC if no open path exists.",
        "outputKeys": [
          {
            "key": "reroute_hops",
            "type": "int",
            "desc": "Unweighted BFS hops from INTAKE to dest_chute avoiding jammed junctions (-1 if blocked)"
          },
          {
            "key": "reroute_path",
            "type": "list[str]",
            "desc": "Lexicographically first shortest junction path"
          },
          {
            "key": "reachable",
            "type": "bool",
            "desc": "True if an unjammed route to dest_chute exists"
          },
          {
            "key": "jammed_avoided",
            "type": "int",
            "desc": "Number of currently jammed nodes in conveyor graph"
          }
        ],
        "starterCode": "\"\"\"DSA Project 12: Parcel Sorting Conveyor Simulation\nMilestone: w12_graph — Weeks 12–13: Graph / BFS part\nStarter skeleton only — implement your data structures and return all required keys.\n\"\"\"\n\nfrom collections import deque\nimport heapq\n\ndef run_step(dataset):\n    \"\"\"Run w12_graph on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w12_graph): Replace None values with your computed results.\n    return {\n        \"reroute_hops\": None,  # int: Unweighted BFS hops from INTAKE to dest_chute avoiding jammed junctions (-1 if blocked)\n        \"reroute_path\": None,  # list[str]: Lexicographically first shortest junction path\n        \"reachable\": None,  # bool: True if an unjammed route to dest_chute exists\n        \"jammed_avoided\": None,  # int: Number of currently jammed nodes in conveyor graph\n    }\n"
      },
      {
        "step_id": "w14_bench",
        "label": "Week 14: Final benchmark — before vs after",
        "week": 14,
        "due_week": 14,
        "order_idx": 5,
        "prompt": "Week 14 · Final Benchmark Report & Live Presentation Plot operation counts across growing parcel counts n = 200..10,000 comparing naive list.pop(0) + linear scan vs deque /ring-buffer + hash table + heap. Present live on a fresh parcel stream and apply one live code change.",
        "outputKeys": [
          {
            "key": "sorted_ids",
            "type": "list[str]",
            "desc": "Priority-sorted parcel IDs"
          },
          {
            "key": "chute_counts",
            "type": "dict",
            "desc": "Final destination chute counts"
          },
          {
            "key": "weight_band_ids",
            "type": "list[str]",
            "desc": "Sorted parcels in target weight band"
          },
          {
            "key": "reroute_hops",
            "type": "int",
            "desc": "Jam-reroute BFS hop count"
          },
          {
            "key": "parity_ok",
            "type": "bool",
            "desc": "True when naive and fast conveyor simulators agree"
          }
        ],
        "starterCode": "\"\"\"DSA Project 12: Parcel Sorting Conveyor Simulation\nMilestone: w14_bench — Week 14: Final benchmark — before vs after\nStarter skeleton only — implement your data structures and return all required keys.\n\"\"\"\n\nfrom collections import deque\nimport heapq\n\ndef run_step(dataset):\n    \"\"\"Run w14_bench on your assigned PyQuest variant dataset.\n\n    Args:\n        dataset: dict loaded by PyQuest for your fixed variant.\n    Returns:\n        dict with the exact keys listed below for server grading.\n    \"\"\"\n    # TODO (w14_bench): Replace None values with your computed results.\n    return {\n        \"sorted_ids\": None,  # list[str]: Priority-sorted parcel IDs\n        \"chute_counts\": None,  # dict: Final destination chute counts\n        \"weight_band_ids\": None,  # list[str]: Sorted parcels in target weight band\n        \"reroute_hops\": None,  # int: Jam-reroute BFS hop count\n        \"parity_ok\": None,  # bool: True when naive and fast conveyor simulators agree\n    }\n"
      }
    ],
    "complexityTrajectory": "List → Queues + Hash → Heap/BST → Reroute BFS"
  }
]);

  const packData = globalThis.__PQ_PACK_DATA__ || (globalThis.__PQ_PACK_DATA__ = {});
  packData.dsa = packData.dsa || {};
  packData.dsa.projects = PROJECTS;
  packData.dsa.inClassSchedule = IN_CLASS_SCHEDULE;

  try {
    Object.defineProperty(globalThis, "PQ_DSA_PROJECTS", {
      value: PROJECTS,
      writable: false,
      configurable: false,
      enumerable: true
    });
  } catch {
    globalThis["PQ_DSA_PROJECTS"] = PROJECTS;
  }
})();
