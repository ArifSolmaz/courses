/* ==========================================================================
   DSA Week 11 — Graphs & Path Finding Animations
   1. w11-graph-repr (modes: adj_list | adj_matrix)
   2. w11-bfs (modes: graph_shortest | grid_maze)
   3. w11-dfs (modes: iterative_stack | recursive_call)
   4. w11-dijkstra (mode: default — weighted shortest path with heapq + inf)
   Every step verified 1:1 against CPython sys.settrace (lines, vars, aliases, call_stack).
   ========================================================================== */
(function (global) {
  "use strict";

  var BASE_COORDS = [
    { id: 0, x: 74, y: 84 },
    { id: 1, x: 184, y: 58 },
    { id: 2, x: 158, y: 168 },
    { id: 3, x: 268, y: 132 },
    { id: 4, x: 282, y: 204 }
  ];

  function parseEdgeInput(raw, expectW) {
    var segs = String(raw || "").split(",").map(function (s) { return s.trim(); }).filter(Boolean);
    if (segs.length < 3 || segs.length > 6) {
      return { ok: false, error: "Enter 3 to 6 edges (e.g. 0-1, 0-2, 1-3, 2-3)" };
    }
    var out = [];
    for (var i = 0; i < segs.length; i++) {
      var parts = segs[i].split("-");
      if (parts.length < 2) return { ok: false, error: "Bad edge: " + segs[i] };
      var u = Number(parts[0].trim());
      var v = Number(parts[1].trim());
      var w = parts.length > 2 ? Number(parts[2].trim()) : 1;
      if (!Number.isInteger(u) || !Number.isInteger(v) || u < 0 || u > 4 || v < 0 || v > 4 || u === v) {
        return { ok: false, error: "Nodes must be distinct integers in 0..4" };
      }
      if (expectW && (!Number.isInteger(w) || w < 1 || w > 20)) {
        return { ok: false, error: "Weight must be integer 1..20" };
      }
      out.push(expectW ? [u, v, w] : [u, v]);
    }
    return { ok: true, value: out };
  }

  function cloneAdj(adj) {
    var o = {};
    Object.keys(adj).forEach(function (k) { o[k] = adj[k].slice(); });
    return o;
  }

  /* --------------------------------------------------------------------------
     1. w11-graph-repr (adj_list | adj_matrix)
     -------------------------------------------------------------------------- */
  function getReprCode(edges, mode) {
    var arr = Array.isArray(edges) ? edges : [[0, 1], [0, 2], [1, 3], [2, 3]];
    var lit = arr.map(function (e) { return "[" + e[0] + ", " + e[1] + "]"; }).join(", ");
    if (mode === "adj_matrix") {
      return [
        "n = 4",
        "mat = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]",
        "for edge in [" + lit + "]:",
        "    u = edge[0]",
        "    v = edge[1]",
        "    mat[u][v] = 1",
        "    mat[v][u] = 1",
        "print(mat[0][2], mat[1][2])"
      ];
    }
    return [
      "adj = {0: [], 1: [], 2: [], 3: []}",
      "for edge in [" + lit + "]:",
      "    u = edge[0]",
      "    v = edge[1]",
      "    adj[u].append(v)",
      "    adj[v].append(u)",
      "print(adj[0], adj[3])"
    ];
  }

  function buildReprTrace(origEdges, mode) {
    var edges = (Array.isArray(origEdges) ? origEdges : [[0, 1], [0, 2], [1, 3], [2, 3]]).map(function (e) { return [e[0] % 4, e[1] % 4]; });
    var steps = [];
    var coords = [
      { id: 0, x: 74, y: 74 },
      { id: 1, x: 196, y: 74 },
      { id: 2, x: 74, y: 176 },
      { id: 3, x: 196, y: 176 }
    ];

    if (mode === "adj_matrix") {
      var mat = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]];
      var matB = false, edgeVal = undefined, uVal = undefined, vVal = undefined;
      var drawn = [];
      var snapM = function (line, cap, hl, nHl, pred) {
        var vars = { n: 4 };
        var aliases = {};
        if (matB) { vars.mat = mat.map(function (r) { return r.slice(); }); aliases.mat = "mat1"; }
        if (edgeVal !== undefined) { vars.edge = edgeVal.slice(); aliases.edge = "eCur"; }
        if (uVal !== undefined) vars.u = uVal;
        if (vVal !== undefined) vars.v = vVal;
        steps.push({
          line: line, scope: "<module>", vars: vars, aliases: aliases,
          counters: { Vertices: 4, Edges: drawn.length, Steps: steps.length + 1 },
          caption: cap, predict: pred || null,
          view: {
            kind: "graph",
            banner: "Undirected 4x4 Adjacency Matrix (O(V²) space)",
            badge: "4x4 Matrix",
            nodes: coords.map(function (c) { return { id: c.id, x: c.x, y: c.y, label: c.id, role: (nHl && nHl[c.id]) || "neutral" }; }),
            edges: drawn.map(function (e, i) { return { from: e[0], to: e[1], role: i === drawn.length - 1 && hl ? "done" : "neutral" }; }),
            reprPanel: {
              x: 332, y: 42, title: "mat[u][v] (1 = edge)",
              matrix: { labels: [0, 1, 2, 3], grid: mat.map(function (r) { return r.slice(); }), hl: hl }
            }
          }
        });
      };
      snapM(1, "Line 1 sets V = 4 stations.");
      matB = true;
      snapM(2, "Line 2 allocates 4 x 4 zero matrix (16 cells even before adding edges).");
      for (var i = 0; i < edges.length; i++) {
        edgeVal = edges[i].slice();
        snapM(3, "Line 3 reads undirected edge [" + edgeVal[0] + ", " + edgeVal[1] + "].");
        uVal = edgeVal[0]; snapM(4, "Line 4 sets u = " + uVal + ".", null, { [uVal]: "active" });
        vVal = edgeVal[1]; snapM(5, "Line 5 sets v = " + vVal + ".", null, { [uVal]: "active", [vVal]: "compare" }, i === 0 ? {
          prompt: "Adding undirected edge (" + uVal + ", " + vVal + ") into an adjacency matrix updates how many entries?",
          options: ["TWO symmetric entries: mat[u][v] = 1 AND mat[v][u] = 1", "Only mat[u][v] = 1 (one entry)"],
          answer: 0,
          explain: "Undirected graphs go both ways, so both row u col v and row v col u become 1."
        } : null);
        mat[uVal][vVal] = 1;
        snapM(6, "Line 6 sets mat[" + uVal + "][" + vVal + "] = 1.", [uVal, vVal], { [uVal]: "done", [vVal]: "done" });
        mat[vVal][uVal] = 1;
        drawn.push([uVal, vVal]);
        snapM(7, "Line 7 sets symmetric mat[" + vVal + "][" + uVal + "] = 1.", [vVal, uVal], { [uVal]: "done", [vVal]: "done" });
      }
      snapM(3, "Line 3 finishes loading all edges.");
      snapM(8, "Line 8 checks mat[0][2] and mat[1][2] in O(1) time.");
      return steps;
    }

    // adj_list mode
    var adj = { "0": [], "1": [], "2": [], "3": [] };
    var edgeV = undefined, uV = undefined, vV = undefined;
    var drawnL = [];
    function snapL(line, cap, activeRow, nHl, pred) {
      var vars = { adj: cloneAdj(adj) };
      var aliases = { adj: "adj1" };
      if (edgeV !== undefined) { vars.edge = edgeV.slice(); aliases.edge = "eCur"; }
      if (uV !== undefined) vars.u = uV;
      if (vV !== undefined) vars.v = vV;
      steps.push({
        line: line, scope: "<module>", vars: vars, aliases: aliases,
        counters: { Vertices: 4, Edges: drawnL.length, Steps: steps.length + 1 },
        caption: cap, predict: pred || null,
        view: {
          kind: "graph",
          banner: "Adjacency List dict (O(V + E) sparse storage)",
          badge: "Adj List",
          nodes: coords.map(function (c) { return { id: c.id, x: c.x, y: c.y, label: c.id, role: (nHl && nHl[c.id]) || "neutral" }; }),
          edges: drawnL.map(function (e, idx) { return { from: e[0], to: e[1], role: idx === drawnL.length - 1 && activeRow != null ? "done" : "neutral" }; }),
          reprPanel: {
            x: 326, y: 44, title: "adj[vertex] = [neighbors]",
            rows: [0, 1, 2, 3].map(function (k) {
              return { text: "adj[" + k + "]: [" + adj[String(k)].join(", ") + "]", role: activeRow === k ? "active" : "neutral" };
            })
          }
        }
      });
    }
    snapL(1, "Line 1 creates empty neighbor lists for stations 0..3.");
    for (var j = 0; j < edges.length; j++) {
      edgeV = edges[j].slice();
      snapL(2, "Line 2 picks edge [" + edgeV[0] + ", " + edgeV[1] + "].");
      uV = edgeV[0]; snapL(3, "Line 3 sets u = " + uV + ".", null, { [uV]: "active" });
      vV = edgeV[1]; snapL(4, "Line 4 sets v = " + vV + ".", null, { [uV]: "active", [vV]: "compare" }, j === 0 ? {
        prompt: "For a sparse factory network with 500 nodes and 700 corridors (avg degree ~3), why do we prefer an adjacency list over a 500x500 matrix?",
        options: ["Adj list uses O(V + E) space (~1,900 slots) vs matrix O(V²) (250,000 mostly zeros!)", "Adj list forbids loops and cycles"],
        answer: 0,
        explain: "Sparsity makes adjacency lists far smaller and faster to iterate over neighbors."
      } : null);
      adj[String(uV)].push(vV);
      snapL(5, "Line 5 appends " + vV + " to adj[" + uV + "].", uV, { [uV]: "done" });
      adj[String(vV)].push(uV);
      drawnL.push([uV, vV]);
      snapL(6, "Line 6 appends " + uV + " to adj[" + vV + "] (undirected mirror).", vV, { [uV]: "done", [vV]: "done" });
    }
    snapL(2, "Line 2 finishes building adj.");
    snapL(7, "Line 7 prints neighbors of stations 0 and 3.");
    return steps;
  }

  /* --------------------------------------------------------------------------
     2. w11-bfs (graph_shortest | grid_maze)
     -------------------------------------------------------------------------- */
  function getBfsCode(inp, mode) {
    if (mode === "grid_maze") {
      return [
        "from collections import deque",
        "grid = [[0, 1, 0, 0], [0, 0, 0, 1], [1, 0, 0, 0]]",
        "q = deque()",
        "q.append([0, 0])",
        "dist = {\"0,0\": 0}",
        "while len(q) > 0:",
        "    cell = q.popleft()",
        "    r = cell[0]",
        "    c = cell[1]",
        "    for step in [[-1, 0], [1, 0], [0, -1], [0, 1]]:",
        "        nr = r + step[0]",
        "        nc = c + step[1]",
        "        if 0 <= nr and nr < 3 and 0 <= nc and nc < 4 and grid[nr][nc] == 0:",
        "            key = str(nr) + \",\" + str(nc)",
        "            if key not in dist:",
        "                dist[key] = dist[str(r) + \",\" + str(c)] + 1",
        "                q.append([nr, nc])",
        "print(dist.get(\"2,3\", -1))"
      ];
    }
    var arr = Array.isArray(inp) ? inp : [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4]];
    var adj = { 0: [], 1: [], 2: [], 3: [], 4: [] };
    arr.forEach(function (e) {
      if (adj[e[0]].indexOf(e[1]) === -1) adj[e[0]].push(e[1]);
      if (adj[e[1]].indexOf(e[0]) === -1) adj[e[1]].push(e[0]);
    });
    return [
      "from collections import deque",
      "adj = {0: [" + adj[0].join(", ") + "], 1: [" + adj[1].join(", ") + "], 2: [" + adj[2].join(", ") + "], 3: [" + adj[3].join(", ") + "], 4: [" + adj[4].join(", ") + "]}",
      "q = deque()",
      "q.append(0)",
      "visited = set()",
      "visited.add(0)",
      "parent = {0: None}",
      "while len(q) > 0:",
      "    cur = q.popleft()",
      "    for nxt in adj[cur]:",
      "        if nxt not in visited:",
      "            visited.add(nxt)",
      "            parent[nxt] = cur",
      "            q.append(nxt)",
      "print(parent)"
    ];
  }

  function buildBfsTrace(origInp, mode) {
    var steps = [];
    if (mode === "grid_maze") {
      var grid = [[0, 1, 0, 0], [0, 0, 0, 1], [1, 0, 0, 0]];
      var q = [], dist = {}, cellV = undefined, rV = undefined, cV = undefined, stepV = undefined, nrV = undefined, ncV = undefined, keyV = undefined;
      var gridB = false, qB = false, dB = false;
      function snapG(line, cap, pred) {
        var vars = {}, aliases = {};
        if (gridB) { vars.grid = grid.map(function (rw) { return rw.slice(); }); aliases.grid = "g1"; }
        if (qB) { vars.q = q.map(function (x) { return x.slice(); }); aliases.q = "q1"; }
        if (dB) { vars.dist = Object.assign({}, dist); aliases.dist = "dist1"; }
        if (cellV !== undefined) { vars.cell = cellV.slice(); aliases.cell = "cCur"; }
        if (rV !== undefined) vars.r = rV;
        if (cV !== undefined) vars.c = cV;
        if (stepV !== undefined) { vars.step = stepV.slice(); aliases.step = "stCur"; }
        if (nrV !== undefined) vars.nr = nrV;
        if (ncV !== undefined) vars.nc = ncV;
        if (keyV !== undefined) vars.key = keyV;
        var rows = grid.map(function (rw, rr) {
          return rw.map(function (val, cc) {
            var k = rr + "," + cc;
            var isWall = val === 1;
            var inDist = dist[k] != null;
            var isCur = rV === rr && cV === cc;
            var isCand = nrV === rr && ncV === cc;
            var inQ = q.some(function (x) { return x[0] === rr && x[1] === cc; });
            var role = isCur ? "active" : (isCand && !isWall ? "compare" : (inQ ? "move" : (inDist ? "done" : "neutral")));
            var lbl = isWall ? "#" : (inDist ? String(dist[k]) : (rr === 0 && cc === 0 ? "S" : (rr === 2 && cc === 3 ? "G" : ".")));
            return { wall: isWall, role: role, label: lbl };
          });
        });
        steps.push({
          line: line, scope: "<module>", vars: vars, aliases: aliases,
          counters: { Queue: q.length, Reached: Object.keys(dist).length, Steps: steps.length + 1 },
          caption: cap, predict: pred || null,
          view: {
            kind: "grid",
            banner: "Grid-as-Graph BFS Wavefront (Numbers = Shortest Steps from S)",
            subBanner: "Queue = [" + q.map(function (x) { return "(" + x[0] + "," + x[1] + ")"; }).join(" ") + "]",
            badge: "Goal (2,3)=" + (dist["2,3"] != null ? dist["2,3"] : "?"),
            rows: rows
          }
        });
      }
      snapG(1, "Line 1 imports collections.deque.");
      gridB = true; snapG(2, "Line 2 loads 3x4 warehouse grid (1 = wall obstacle).");
      qB = true; snapG(3, "Line 3 initializes FIFO deque q.");
      q.push([0, 0]); snapG(4, "Line 4 enqueues start cell [0, 0].");
      dB = true; dist["0,0"] = 0; snapG(5, "Line 5 sets dist['0,0'] = 0.");
      var dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
      while (q.length > 0) {
        snapG(6, "Line 6 checks queue non-empty -> True.");
        cellV = q.shift();
        snapG(7, "Line 7 pops front cell [" + cellV[0] + ", " + cellV[1] + "].");
        rV = cellV[0]; snapG(8, "Line 8 sets r = " + rV + ".");
        cV = cellV[1]; snapG(9, "Line 9 sets c = " + cV + ".");
        for (var di = 0; di < dirs.length; di++) {
          stepV = dirs[di].slice();
          snapG(10, "Line 10 tries neighbor offset [" + stepV[0] + ", " + stepV[1] + "].");
          nrV = rV + stepV[0]; snapG(11, "Line 11 sets nr = " + nrV + ".");
          ncV = cV + stepV[1]; snapG(12, "Line 12 sets nc = " + ncV + ".");
          var ok = nrV >= 0 && nrV < 3 && ncV >= 0 && ncV < 4 && grid[nrV][ncV] === 0;
          snapG(13, "Line 13 checks bounds & open floor -> " + (ok ? "True" : "False") + ".");
          if (ok) {
            keyV = nrV + "," + ncV;
            snapG(14, "Line 14 builds cell key '" + keyV + "'.");
            var unseen = dist[keyV] === undefined;
            snapG(15, "Line 15 checks key not in dist -> " + (unseen ? "True (new discovery!)" : "False (already discovered)") + ".");
            if (unseen) {
              dist[keyV] = dist[rV + "," + cV] + 1;
              snapG(16, "Line 16 sets dist['" + keyV + "'] = " + dist[keyV] + " steps.");
              q.push([nrV, ncV]);
              snapG(17, "Line 17 enqueues [" + nrV + ", " + ncV + "].");
            }
          }
        }
        snapG(10, "Line 10 finishes 4-neighbor scan for (" + rV + "," + cV + ").");
      }
      snapG(6, "Line 6 queue empty — all reachable cells leveled!");
      snapG(18, "Line 18 prints shortest step count to goal (2,3) = " + dist["2,3"] + ".");
      return steps;
    }

    // graph_shortest mode
    var edges = (Array.isArray(origInp) ? origInp : [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4]]).map(function (e) { return [e[0], e[1]]; });
    var adj = { 0: [], 1: [], 2: [], 3: [], 4: [] };
    edges.forEach(function (e) {
      if (adj[e[0]].indexOf(e[1]) === -1) adj[e[0]].push(e[1]);
      if (adj[e[1]].indexOf(e[0]) === -1) adj[e[1]].push(e[0]);
    });
    var qArr = [], vis = new Set(), par = {};
    var adjB = false, qBound = false, visBound = false, parBound = false;
    var curV = undefined, nxtV = undefined;

    function snapB(line, cap, pred) {
      var vars = {}, aliases = {};
      if (adjB) { vars.adj = cloneAdj(adj); aliases.adj = "adj1"; }
      if (qBound) { vars.q = qArr.slice(); aliases.q = "q1"; }
      if (visBound) { vars.visited = Array.from(vis).sort(function (a, b) { return a - b; }); aliases.visited = "vis1"; }
      if (parBound) {
        var po = {};
        Object.keys(par).forEach(function (k) { po[k] = par[k]; });
        vars.parent = po;
        aliases.parent = "par1";
      }
      if (curV !== undefined) vars.cur = curV;
      if (nxtV !== undefined) vars.nxt = nxtV;

      steps.push({
        line: line, scope: "<module>", vars: vars, aliases: aliases,
        counters: { Visited: vis.size, Queue: qArr.length, Steps: steps.length + 1 },
        caption: cap, predict: pred || null,
        view: {
          kind: "graph",
          banner: "BFS Queue Frontier (Unweighted Shortest Hop Tree)",
          frontierText: "q = deque([" + qArr.join(", ") + "]) | visited = {" + Array.from(vis).join(", ") + "}",
          badge: "BFS FIFO",
          nodes: BASE_COORDS.map(function (c) {
            var role = curV === c.id ? "active" : (nxtV === c.id ? "compare" : (qArr.indexOf(c.id) !== -1 ? "move" : (vis.has(c.id) ? "done" : "neutral")));
            var pTxt = par[String(c.id)] !== undefined ? ("p=" + par[String(c.id)]) : "";
            return { id: c.id, x: c.x, y: c.y, label: c.id, sublabel: pTxt, role: role };
          }),
          edges: edges.map(function (e) {
            var onTree = (par[String(e[1])] === e[0]) || (par[String(e[0])] === e[1]);
            var activeE = (curV === e[0] && nxtV === e[1]) || (curV === e[1] && nxtV === e[0]);
            return { from: e[0], to: e[1], role: activeE ? "compare" : (onTree ? "done" : "neutral") };
          })
        }
      });
    }

    snapB(1, "Line 1 imports collections.deque.");
    adjB = true; snapB(2, "Line 2 builds graph adjacency lists.");
    qBound = true; snapB(3, "Line 3 initializes empty FIFO deque.");
    qArr.push(0); snapB(4, "Line 4 enqueues start station 0.");
    visBound = true; snapB(5, "Line 5 creates visited set.");
    vis.add(0); snapB(6, "Line 6 marks 0 visited immediately BEFORE popping (prevents duplicate enqueues!).");
    parBound = true; par["0"] = null; snapB(7, "Line 7 initializes parent = {0: None} for path reconstruction.");

    var bfsPred = false;
    while (qArr.length > 0) {
      snapB(8, "Line 8 checks queue length > 0 -> True.");
      curV = qArr.shift();
      snapB(9, "Line 9 pops station cur = " + curV + " from left of deque.");
      var nbrs = adj[curV];
      for (var ni = 0; ni < nbrs.length; ni++) {
        nxtV = nbrs[ni];
        snapB(10, "Line 10 inspects neighbor nxt = " + nxtV + " of cur = " + curV + ".");
        var un = !vis.has(nxtV);
        var pObj = (!bfsPred && curV === 0 && ni === 1) ? {
          prompt: "Why do we call `visited.add(nxt)` right when ENQUEUING `nxt`, rather than waiting until `nxt` pops later?",
          options: ["Marking visited upon enqueue prevents multiple neighbors from pushing duplicate copies of nxt into the queue!", "Because sets cannot store values popped from a deque"],
          answer: 0,
          explain: "If you wait until pop time to mark visited, a shared neighbor gets pushed multiple times!"
        } : null;
        if (pObj) bfsPred = true;
        snapB(11, "Line 11 tests " + nxtV + " not in visited -> " + (un ? "True" : "False") + ".", pObj);
        if (un) {
          vis.add(nxtV); snapB(12, "Line 12 marks " + nxtV + " visited.");
          par[String(nxtV)] = curV; snapB(13, "Line 13 records shortest-path parent[" + nxtV + "] = " + curV + ".");
          qArr.push(nxtV); snapB(14, "Line 14 pushes " + nxtV + " to back of FIFO queue.");
        }
      }
      snapB(10, "Line 10 finishes neighbors of " + curV + ".");
    }
    snapB(8, "Line 8 queue empty -> BFS complete.");
    snapB(15, "Line 15 prints reconstructed parent map.");
    return steps;
  }

  /* --------------------------------------------------------------------------
     3. w11-dfs (iterative_stack | recursive_call)
     -------------------------------------------------------------------------- */
  function getDfsCode(inp, mode) {
    var arr = Array.isArray(inp) ? inp : [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4]];
    var adj = { 0: [], 1: [], 2: [], 3: [], 4: [] };
    arr.forEach(function (e) {
      if (adj[e[0]].indexOf(e[1]) === -1) adj[e[0]].push(e[1]);
      if (adj[e[1]].indexOf(e[0]) === -1) adj[e[1]].push(e[0]);
    });
    var prefix = "adj = {0: [" + adj[0].join(", ") + "], 1: [" + adj[1].join(", ") + "], 2: [" + adj[2].join(", ") + "], 3: [" + adj[3].join(", ") + "], 4: [" + adj[4].join(", ") + "]}";
    if (mode === "recursive_call") {
      return [
        prefix,
        "def dfs(u, visited, order):",
        "    visited.add(u)",
        "    order.append(u)",
        "    for nxt in adj[u]:",
        "        if nxt not in visited:",
        "            dfs(nxt, visited, order)",
        "visited = set()",
        "order = []",
        "dfs(0, visited, order)",
        "print(order)"
      ];
    }
    return [
      prefix,
      "stack = [0]",
      "visited = set()",
      "order = []",
      "while len(stack) > 0:",
      "    cur = stack.pop()",
      "    if cur not in visited:",
      "        visited.add(cur)",
      "        order.append(cur)",
      "        for nxt in adj[cur]:",
      "            if nxt not in visited:",
      "                stack.append(nxt)",
      "print(order)"
    ];
  }

  function buildDfsTrace(origInp, mode) {
    var edges = (Array.isArray(origInp) ? origInp : [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4]]).map(function (e) { return [e[0], e[1]]; });
    var adj = { 0: [], 1: [], 2: [], 3: [], 4: [] };
    edges.forEach(function (e) {
      if (adj[e[0]].indexOf(e[1]) === -1) adj[e[0]].push(e[1]);
      if (adj[e[1]].indexOf(e[0]) === -1) adj[e[1]].push(e[0]);
    });
    var steps = [];

    if (mode === "recursive_call") {
      var vis = new Set(), order = [];
      var visB = false, ordB = false;
      var recStack = []; // { u, nxt }
      function snapR(line, scope, cap, pred) {
        var modV = { adj: cloneAdj(adj) }, modA = { adj: "adj1" };
        if (visB) { modV.visited = Array.from(vis).sort(function (a, b) { return a - b; }); modA.visited = "vis1"; }
        if (ordB) { modV.order = order.slice(); modA.order = "ord1"; }
        var cs = [{ scope: "<module>", vars: modV, aliases: modA }];
        recStack.forEach(function (rf) {
          var rv = {
            u: rf.u,
            visited: Array.from(vis).sort(function (a, b) { return a - b; }),
            order: order.slice()
          };
          if (rf.nxt !== undefined) rv.nxt = rf.nxt;
          cs.push({ scope: "dfs", vars: rv, aliases: { visited: "vis1", order: "ord1" } });
        });
        var mv = {}, ma = {};
        cs.forEach(function (fr) {
          Object.keys(fr.vars).forEach(function (k) {
            mv[k] = fr.vars[k];
            if (fr.aliases[k]) ma[k] = fr.aliases[k]; else delete ma[k];
          });
        });
        var topU = recStack.length > 0 ? recStack[recStack.length - 1].u : null;
        var topNxt = recStack.length > 0 ? recStack[recStack.length - 1].nxt : undefined;
        steps.push({
          line: line, scope: scope, vars: mv, aliases: ma, call_stack: cs,
          counters: { Visited: vis.size, Depth: recStack.length, Steps: steps.length + 1 },
          caption: cap, predict: pred || null,
          view: {
            kind: "graph",
            banner: "Recursive DFS (Call Stack Dive & Backtracking)",
            frontierText: "order = [" + order.join(", ") + "]",
            badge: "Depth: " + recStack.length,
            nodes: BASE_COORDS.map(function (c) {
              var role = topU === c.id ? "active" : (topNxt === c.id ? "compare" : (vis.has(c.id) ? "done" : "neutral"));
              return { id: c.id, x: c.x, y: c.y, label: c.id, sublabel: vis.has(c.id) ? ("#" + (order.indexOf(c.id) + 1)) : "", role: role };
            }),
            edges: edges.map(function (e) {
              var act = (topU === e[0] && topNxt === e[1]) || (topU === e[1] && topNxt === e[0]);
              return { from: e[0], to: e[1], role: act ? "compare" : "neutral" };
            })
          }
        });
      }
      snapR(1, "<module>", "Line 1 builds cyclic warehouse graph.");
      snapR(2, "<module>", "Line 2 defines recursive dfs(u, visited, order).");
      visB = true; snapR(8, "<module>", "Line 8 creates visited set (stops infinite cycles!).");
      ordB = true; snapR(9, "<module>", "Line 9 initializes order = [].");

      function runDfs(u, callLine, callerScope) {
        var rf = { u: u, nxt: undefined };
        recStack.push(rf);
        snapR(callLine, callerScope, "Enters dfs(" + u + ").");
        vis.add(u); snapR(3, "dfs", "Line 3 marks node " + u + " visited.");
        order.push(u); snapR(4, "dfs", "Line 4 records " + u + " -> order = [" + order.join(", ") + "].");
        var nbrs = adj[u];
        for (var i = 0; i < nbrs.length; i++) {
          rf.nxt = nbrs[i];
          snapR(5, "dfs", "Line 5 checks neighbor nxt = " + rf.nxt + " of u = " + u + ".");
          var un = !vis.has(rf.nxt);
          snapR(6, "dfs", "Line 6 tests " + rf.nxt + " not in visited -> " + (un ? "True (dive!)" : "False (skip cycle!)") + ".");
          if (un) runDfs(rf.nxt, 7, "dfs");
        }
        snapR(5, "dfs", "Line 5 finishes neighbors of " + u + " -> backtracks to caller.");
        recStack.pop();
      }
      runDfs(0, 10, "<module>");
      snapR(11, "<module>", "Line 11 prints full DFS visit order [" + order.join(", ") + "].");
      return steps;
    }

    // iterative_stack mode
    var st = [], visI = new Set(), ordI = [];
    var stB = false, visIB = false, ordIB = false, curI = undefined, nxtI = undefined;
    function snapS(line, cap, pred) {
      var vars = { adj: cloneAdj(adj) }, aliases = { adj: "adj1" };
      if (stB) { vars.stack = st.slice(); aliases.stack = "st1"; }
      if (visIB) { vars.visited = Array.from(visI).sort(function (a, b) { return a - b; }); aliases.visited = "vis1"; }
      if (ordIB) { vars.order = ordI.slice(); aliases.order = "ord1"; }
      if (curI !== undefined) vars.cur = curI;
      if (nxtI !== undefined) vars.nxt = nxtI;
      steps.push({
        line: line, scope: "<module>", vars: vars, aliases: aliases,
        counters: { Visited: visI.size, Stack: st.length, Steps: steps.length + 1 },
        caption: cap, predict: pred || null,
        view: {
          kind: "graph",
          banner: "Iterative DFS With LIFO Stack (Dives Deep First)",
          frontierText: "stack = [" + st.join(", ") + "] | order = [" + ordI.join(", ") + "]",
          badge: "DFS LIFO",
          nodes: BASE_COORDS.map(function (c) {
            var role = curI === c.id ? "active" : (nxtI === c.id ? "compare" : (st.indexOf(c.id) !== -1 ? "move" : (visI.has(c.id) ? "done" : "neutral")));
            return { id: c.id, x: c.x, y: c.y, label: c.id, sublabel: visI.has(c.id) ? ("#" + (ordI.indexOf(c.id) + 1)) : "", role: role };
          }),
          edges: edges.map(function (e) {
            var act = (curI === e[0] && nxtI === e[1]) || (curI === e[1] && nxtI === e[0]);
            return { from: e[0], to: e[1], role: act ? "compare" : "neutral" };
          })
        }
      });
    }
    snapS(1, "Line 1 builds graph adjacency lists.");
    stB = true; st.push(0); snapS(2, "Line 2 pushes start vertex 0 onto LIFO stack.");
    visIB = true; snapS(3, "Line 3 initializes empty visited set.");
    ordIB = true; snapS(4, "Line 4 initializes empty order list.");
    var dfsPred = false;
    while (st.length > 0) {
      snapS(5, "Line 5 checks stack non-empty -> True.");
      curI = st.pop();
      var pObj = (!dfsPred && st.length > 0 && !visI.has(curI) && ordI.length === 1) ? {
        prompt: "Stack popped " + curI + " cleanly (LIFO top). If two neighbors push to stack, which one gets explored NEXT?",
        options: ["The LAST neighbor pushed onto top of stack (LIFO)", "The FIRST neighbor pushed earlier"],
        answer: 0,
        explain: "A stack pops its top (most recently pushed) neighbor first, diving deep before backtracking."
      } : null;
      if (pObj) dfsPred = true;
      snapS(6, "Line 6 pops top node cur = " + curI + " from stack.", pObj);
      var unI = !visI.has(curI);
      snapS(7, "Line 7 checks " + curI + " not in visited -> " + (unI ? "True" : "False (stale stack copy)") + ".");
      if (unI) {
        visI.add(curI); snapS(8, "Line 8 marks " + curI + " visited.");
        ordI.push(curI); snapS(9, "Line 9 appends " + curI + " -> order = [" + ordI.join(", ") + "].");
        var nbrs = adj[curI];
        for (var j = 0; j < nbrs.length; j++) {
          nxtI = nbrs[j];
          snapS(10, "Line 10 scans neighbor nxt = " + nxtI + ".");
          var unN = !visI.has(nxtI);
          snapS(11, "Line 11 tests " + nxtI + " not in visited -> " + (unN ? "True" : "False") + ".");
          if (unN) {
            st.push(nxtI); snapS(12, "Line 12 pushes " + nxtI + " onto stack.");
          }
        }
        snapS(10, "Line 10 finishes neighbors of " + curI + ".");
      }
    }
    snapS(5, "Line 5 stack empty -> DFS finishes.");
    snapS(13, "Line 13 prints DFS visit order [" + ordI.join(", ") + "].");
    return steps;
  }

  /* --------------------------------------------------------------------------
     4. w11-dijkstra (weighted shortest path via heapq + float("inf") + path!)
     -------------------------------------------------------------------------- */
  function jsHeappushD(pq, item) {
    pq.push(item);
    var p = pq.length - 1;
    while (p > 0) {
      var par = (p - 1) >> 1;
      if (pq[p][0] < pq[par][0] || (pq[p][0] === pq[par][0] && pq[p][1] < pq[par][1])) {
        var t = pq[p]; pq[p] = pq[par]; pq[par] = t; p = par;
      } else break;
    }
  }
  function jsHeappopD(pq) {
    var last = pq.pop();
    if (pq.length === 0) return last;
    var ret = pq[0]; pq[0] = last;
    var i = 0, n = pq.length;
    while (true) {
      var l = 2 * i + 1, r = 2 * i + 2, b = i;
      if (l < n && (pq[l][0] < pq[b][0] || (pq[l][0] === pq[b][0] && pq[l][1] < pq[b][1]))) b = l;
      if (r < n && (pq[r][0] < pq[b][0] || (pq[r][0] === pq[b][0] && pq[r][1] < pq[b][1]))) b = r;
      if (b !== i) { var t = pq[i]; pq[i] = pq[b]; pq[b] = t; i = b; } else break;
    }
    return ret;
  }

  function getDijkstraCode(wEdges) {
    var arr = Array.isArray(wEdges) ? wEdges : [[0, 1, 2], [0, 2, 6], [1, 2, 3], [1, 3, 5], [2, 3, 1], [3, 4, 2]];
    var wad = { 0: [], 1: [], 2: [], 3: [], 4: [] };
    arr.forEach(function (e) {
      wad[e[0]].push("(" + e[1] + ", " + e[2] + ")");
      wad[e[1]].push("(" + e[0] + ", " + e[2] + ")");
    });
    return [
      "import heapq",
      "wadj = {0: [" + wad[0].join(", ") + "], 1: [" + wad[1].join(", ") + "], 2: [" + wad[2].join(", ") + "], 3: [" + wad[3].join(", ") + "], 4: [" + wad[4].join(", ") + "]}",
      "dist = {0: 0, 1: float(\"inf\"), 2: float(\"inf\"), 3: float(\"inf\"), 4: float(\"inf\")}",
      "parent = {0: None}",
      "pq = [(0, 0)]",
      "while len(pq) > 0:",
      "    top = heapq.heappop(pq)",
      "    d = top[0]",
      "    u = top[1]",
      "    if d == dist[u]:",
      "        for edge in wadj[u]:",
      "            v = edge[0]",
      "            cand = d + edge[1]",
      "            if cand < dist[v]:",
      "                dist[v] = cand",
      "                parent[v] = u",
      "                heapq.heappush(pq, (cand, v))",
      "print(dist[4])"
    ];
  }

  function buildDijkstraTrace(origEdges) {
    var arr = (Array.isArray(origEdges) ? origEdges : [[0, 1, 2], [0, 2, 6], [1, 2, 3], [1, 3, 5], [2, 3, 1], [3, 4, 2]]).slice();
    var wadj = { 0: [], 1: [], 2: [], 3: [], 4: [] };
    arr.forEach(function (e) {
      wadj[e[0]].push([e[1], e[2]]);
      wadj[e[1]].push([e[0], e[2]]);
    });
    var steps = [];
    var wadjB = false, dist = {}, distB = false, par = {}, parB = false, pq = [], pqB = false;
    var topV = undefined, dV = undefined, uV = undefined, edgeV = undefined, vV = undefined, candV = undefined;
    var settled = new Set();

    function serDist(obj) {
      var o = {};
      Object.keys(obj).forEach(function (k) { o[k] = obj[k] === Infinity ? "inf" : obj[k]; });
      return o;
    }

    function snap(line, cap, pred) {
      var vars = {}, aliases = {};
      if (wadjB) {
        var wa = {};
        Object.keys(wadj).forEach(function (k) { wa[k] = wadj[k].map(function (p) { return p.slice(); }); });
        vars.wadj = wa; aliases.wadj = "wa1";
      }
      if (distB) { vars.dist = serDist(dist); aliases.dist = "dist1"; }
      if (parB) {
        var po = {}; Object.keys(par).forEach(function (k) { po[k] = par[k]; });
        vars.parent = po; aliases.parent = "par1";
      }
      if (pqB) { vars.pq = pq.map(function (p) { return p.slice(); }); aliases.pq = "pq1"; }
      if (topV !== undefined) vars.top = topV.slice();
      if (dV !== undefined) vars.d = dV;
      if (uV !== undefined) vars.u = uV;
      if (edgeV !== undefined) vars.edge = edgeV.slice();
      if (vV !== undefined) vars.v = vV;
      if (candV !== undefined) vars.cand = candV;

      steps.push({
        line: line, scope: "<module>", vars: vars, aliases: aliases,
        counters: { Settled: settled.size, Heap: pq.length, Steps: steps.length + 1 },
        caption: cap, predict: pred || null,
        view: {
          kind: "graph",
          banner: "Dijkstra's Shortest Path (Min-Heap Edge Relaxation)",
          frontierText: "pq = [" + pq.map(function (p) { return "(" + p[0] + ",v" + p[1] + ")"; }).join(", ") + "]",
          badge: "Goal d[4]=" + (dist["4"] != null && dist["4"] !== Infinity ? dist["4"] : "∞"),
          nodes: BASE_COORDS.map(function (c) {
            var dStr = dist[String(c.id)] != null ? (dist[String(c.id)] === Infinity ? "∞" : String(dist[String(c.id)])) : "";
            var role = uV === c.id ? "active" : (vV === c.id ? "compare" : (settled.has(c.id) ? "done" : "neutral"));
            return { id: c.id, x: c.x, y: c.y, label: c.id, sublabel: dStr ? ("d=" + dStr) : "", role: role };
          }),
          edges: arr.map(function (e) {
            var onTree = (par[String(e[1])] === e[0]) || (par[String(e[0])] === e[1]);
            var actE = (uV === e[0] && vV === e[1]) || (uV === e[1] && vV === e[0]);
            return { from: e[0], to: e[1], weight: e[2], role: actE ? "compare" : (onTree ? "done" : "neutral") };
          })
        }
      });
    }

    snap(1, "Line 1 imports Python's min-heap module heapq.");
    wadjB = true; snap(2, "Line 2 loads weighted graph edges (neighbor, travel_cost).");
    distB = true; dist = { "0": 0, "1": Infinity, "2": Infinity, "3": Infinity, "4": Infinity };
    snap(3, "Line 3 initializes dist[0] = 0 and all others to float('inf').");
    parB = true; par = { "0": null }; snap(4, "Line 4 starts parent map with 0: None.");
    pqB = true; pq = [[0, 0]]; snap(5, "Line 5 seeds priority queue pq with (0, 0).");

    var dijPred = false;
    while (pq.length > 0) {
      snap(6, "Line 6 checks pq non-empty -> True.");
      topV = jsHeappopD(pq);
      snap(7, "Line 7 pops smallest tuple (" + topV[0] + ", station " + topV[1] + ").");
      dV = topV[0]; snap(8, "Line 8 extracts candidate cost d = " + dV + ".");
      uV = topV[1]; snap(9, "Line 9 extracts station u = " + uV + ".");
      var fresh = dV === dist[String(uV)];
      snap(10, "Line 10 checks d == dist[" + uV + "] (" + dV + " == " + (dist[String(uV)] === Infinity ? "inf" : dist[String(uV)]) + ") -> " + (fresh ? "True (settle best!)" : "False (stale tuple, skip!)") + ".");
      if (fresh) {
        settled.add(uV);
        var nbs = wadj[uV];
        for (var k = 0; k < nbs.length; k++) {
          edgeV = nbs[k].slice();
          snap(11, "Line 11 tests edge to neighbor (" + edgeV[0] + ", cost=" + edgeV[1] + ").");
          vV = edgeV[0]; snap(12, "Line 12 sets v = " + vV + ".");
          candV = dV + edgeV[1];
          var better = candV < dist[String(vV)];
          var pObj = (!dijPred && uV === 1 && vV === 2 && better) ? {
            prompt: "From 1 (d=2) across edge cost 3, candidate path to 2 has cost 2 + 3 = 5 < old dist[2] = 6! What happens?",
            options: ["Relax dist[2] = 5, update parent[2] = 1, and push (5, 2) onto pq!", "Keep dist[2] = 6 because station 2 was seen earlier"],
            answer: 0,
            explain: "Edge relaxation replaces a longer path whenever `d + w < dist[v]`."
          } : null;
          if (pObj) dijPred = true;
          snap(13, "Line 13 computes candidate total cost " + dV + " + " + edgeV[1] + " = " + candV + ".", pObj);
          snap(14, "Line 14 checks " + candV + " < dist[" + vV + "] -> " + (better ? "True (RELAX!)" : "False") + ".");
          if (better) {
            dist[String(vV)] = candV;
            snap(15, "Line 15 relaxes dist[" + vV + "] = " + candV + ".");
            par[String(vV)] = uV;
            snap(16, "Line 16 sets parent[" + vV + "] = " + uV + ".");
            jsHeappushD(pq, [candV, vV]);
            snap(17, "Line 17 pushes (" + candV + ", " + vV + ") into priority queue.");
          }
        }
        snap(11, "Line 11 finishes relaxing all edges out of station " + uV + ".");
      }
    }
    snap(6, "Line 6 pq empty -> all reachable shortest costs finalized!");
    snap(18, "Line 18 prints shortest weighted cost to station 4 = " + (dist["4"] === Infinity ? "inf" : dist["4"]) + ".");
    return steps;
  }

  var ANIMS = [
    {
      id: "w11-graph-repr",
      title: "1. Graph Representations — Adjacency List dict vs. Adjacency Matrix",
      roles: ["neutral", "active", "compare", "done"],
      modes: [
        { id: "adj_list", label: "Adjacency List (dict)" },
        { id: "adj_matrix", label: "Adjacency Matrix (4x4)" }
      ],
      defaultInputText: "0-1, 0-2, 1-3, 2-3",
      defaultInput: [[0, 1], [0, 2], [1, 3], [2, 3]],
      defaultValue: [[0, 1], [0, 2], [1, 3], [2, 3]],
      inputPlaceholder: "Edges u-v (nodes 0..3), e.g. 0-1, 0-2, 1-3",
      getCode: getReprCode,
      parseInput: function (s) {
        var r = parseEdgeInput(s, false);
        if (!r.ok) return r;
        return { ok: true, value: r.value.map(function (e) { return [e[0] % 4, e[1] % 4]; }).filter(function (e) { return e[0] !== e[1]; }) };
      },
      randomInput: function (_m, rng) {
        var r = rng || Math.random;
        var a = [[0, 1 + Math.floor(r() * 3)], [1, 2], [2, 3], [0, 3]];
        return { text: a.map(function (e) { return e[0] + "-" + e[1]; }).join(", "), value: a };
      },
      buildFrames: buildReprTrace,
      initStage: function (stage) {
        var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("viewBox", "0 0 600 225");
        stage.appendChild(svg);
        return { gv: global.DSAViz.createGraphView(svg, { width: 600 }) };
      },
      updateStage: function (api, frame) {
        api.gv.update(frame.view);
      }
    },
    {
      id: "w11-bfs",
      title: "2. Breadth-First Search (BFS) — Shortest Unweighted Path & Grid Frontier",
      roles: ["neutral", "active", "compare", "move", "done"],
      modes: [
        { id: "graph_shortest", label: "Station Graph BFS" },
        { id: "grid_maze", label: "Warehouse Grid Maze" }
      ],
      defaultInputText: "0-1, 0-2, 1-3, 2-3, 3-4",
      defaultInput: [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4]],
      defaultValue: [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4]],
      inputPlaceholder: "Edges u-v (nodes 0..4), e.g. 0-1, 0-2, 1-3, 3-4",
      getCode: getBfsCode,
      parseInput: function (s) { return parseEdgeInput(s, false); },
      randomInput: function (_m, rng) {
        var r = rng || Math.random;
        var mid = 1 + Math.floor(r() * 2);
        var a = [[0, 1], [0, 2], [1, 3], [2, 3], [mid, 4]];
        return { text: a.map(function (e) { return e[0] + "-" + e[1]; }).join(", "), value: a };
      },
      buildFrames: buildBfsTrace,
      initStage: function (stage) {
        var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("viewBox", "0 0 600 228");
        stage.appendChild(svg);
        return {
          gv: global.DSAViz.createGraphView(svg, { width: 600 }),
          gridSvg: svg,
          gridV: null
        };
      },
      updateStage: function (api, frame) {
        if (frame.view.kind === "grid") {
          if (!api.gridV) {
            api.gridSvg.innerHTML = "";
            api.gridV = global.DSAViz.createGridView(api.gridSvg, { width: 600, x: 185, y: 46, cellW: 54, cellH: 46 });
            api.gv = null;
          }
          api.gridV.update(frame.view);
        } else {
          if (!api.gv) {
            api.gridSvg.innerHTML = "";
            api.gv = global.DSAViz.createGraphView(api.gridSvg, { width: 600 });
            api.gridV = null;
          }
          api.gv.update(frame.view);
        }
      }
    },
    {
      id: "w11-dfs",
      title: "3. Depth-First Search (DFS) — Dive, Cycle Guard & Backtracking",
      roles: ["neutral", "active", "compare", "move", "done"],
      modes: [
        { id: "iterative_stack", label: "Iterative Stack" },
        { id: "recursive_call", label: "Recursive Call Stack" }
      ],
      defaultInputText: "0-1, 0-2, 1-3, 2-3, 3-4",
      defaultInput: [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4]],
      defaultValue: [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4]],
      inputPlaceholder: "Edges u-v (nodes 0..4), e.g. 0-1, 0-2, 1-3, 3-4",
      getCode: getDfsCode,
      parseInput: function (s) { return parseEdgeInput(s, false); },
      randomInput: function (_m, rng) {
        var r = rng || Math.random;
        var a = [[0, 1], [0, 2], [1, 3], [2, 4], [3, 4]];
        if (r() > 0.5) a[3] = [1, 4];
        return { text: a.map(function (e) { return e[0] + "-" + e[1]; }).join(", "), value: a };
      },
      buildFrames: buildDfsTrace,
      initStage: function (stage) {
        var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("viewBox", "0 0 600 228");
        stage.appendChild(svg);
        return { gv: global.DSAViz.createGraphView(svg, { width: 600 }) };
      },
      updateStage: function (api, frame) {
        api.gv.update(frame.view);
      }
    },
    {
      id: "w11-dijkstra",
      title: "4. Dijkstra's Algorithm — Weighted Shortest Paths With heapq & float('inf')",
      roles: ["neutral", "active", "compare", "done"],
      defaultInputText: "0-1-2, 0-2-6, 1-2-3, 1-3-5, 2-3-1, 3-4-2",
      defaultInput: [[0, 1, 2], [0, 2, 6], [1, 2, 3], [1, 3, 5], [2, 3, 1], [3, 4, 2]],
      defaultValue: [[0, 1, 2], [0, 2, 6], [1, 2, 3], [1, 3, 5], [2, 3, 1], [3, 4, 2]],
      inputPlaceholder: "Weighted edges u-v-w, e.g. 0-1-2, 0-2-6, 1-3-4",
      getCode: getDijkstraCode,
      parseInput: function (s) { return parseEdgeInput(s, true); },
      randomInput: function (_m, rng) {
        var r = rng || Math.random;
        var a = [
          [0, 1, 1 + Math.floor(r() * 4)],
          [0, 2, 4 + Math.floor(r() * 5)],
          [1, 2, 1 + Math.floor(r() * 4)],
          [1, 3, 3 + Math.floor(r() * 5)],
          [2, 3, 1 + Math.floor(r() * 3)],
          [3, 4, 1 + Math.floor(r() * 4)]
        ];
        return { text: a.map(function (e) { return e[0] + "-" + e[1] + "-" + e[2]; }).join(", "), value: a };
      },
      buildFrames: buildDijkstraTrace,
      initStage: function (stage) {
        var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("viewBox", "0 0 600 228");
        stage.appendChild(svg);
        return { gv: global.DSAViz.createGraphView(svg, { width: 600 }) };
      },
      updateStage: function (api, frame) {
        api.gv.update(frame.view);
      }
    }
  ];

  function mountAll() {
    if (!global.DSAViz) return;
    ANIMS.forEach(function (spec) {
      var hosts = global.document ? global.document.querySelectorAll('[data-anim="' + spec.id + '"]') : [];
      Array.prototype.forEach.call(hosts, function (host) {
        global.DSAViz.mount(host, spec);
      });
    });
  }

  if (typeof global.document !== "undefined") {
    global.document.addEventListener("DOMContentLoaded", mountAll);
  }
  if (typeof module !== "undefined" && module.exports) {
    module.exports = { ANIMATIONS: ANIMS };
  }
})(typeof window !== "undefined" ? window : globalThis);
