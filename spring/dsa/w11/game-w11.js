/* ==========================================================================
   DSA Week 11 Game — "Warehouse Robot" (Draw Obstacles, Pick Algorithm & Race!)
   3 progressive levels on shared DSAViz.createGridView:
     Level 1: Unweighted Open Warehouse (race BFS)
     Level 2: Partitioned Corridor Maze (race BFS / DFS)
     Level 3: Weighted Congested Floor [1 vs cost 4 tiles] (race Dijkstra)
   3 mistakes -> Level failed; optimal path beat/tie -> Win!
   ========================================================================== */
(function (global) {
  "use strict";

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function svgEl(tag, attrs) {
    var n = document.createElementNS("http://www.w3.org/2000/svg", tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { n.setAttribute(k, String(attrs[k])); });
    return n;
  }

  function solveGrid(costs, algo) {
    var R = costs.length;
    var C = costs[0].length;
    var start = "0,0";
    var goal = (R - 1) + "," + (C - 1);
    var dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];

    if (algo === "dijkstra") {
      var dist = {};
      dist[start] = 0;
      var pq = [[0, 0, 0]];
      var parD = {};
      while (pq.length > 0) {
        pq.sort(function (a, b) { return a[0] - b[0]; });
        var cur = pq.shift();
        var d = cur[0], r = cur[1], c = cur[2];
        var ck = r + "," + c;
        if (d !== dist[ck]) continue;
        if (ck === goal) break;
        for (var i = 0; i < 4; i++) {
          var nr = r + dirs[i][0], nc = c + dirs[i][1];
          if (nr < 0 || nr >= R || nc < 0 || nc >= C || costs[nr][nc] === 0) continue;
          var nk = nr + "," + nc;
          var cand = d + costs[nr][nc];
          if (dist[nk] === undefined || cand < dist[nk]) {
            dist[nk] = cand;
            parD[nk] = ck;
            pq.push([cand, nr, nc]);
          }
        }
      }
      if (dist[goal] === undefined) return null;
      var pathD = [];
      var p = goal;
      while (p) { pathD.push(p); p = parD[p]; }
      pathD.reverse();
      return { cost: dist[goal], path: pathD };
    }

    if (algo === "dfs") {
      var st = [[0, 0]];
      var vis = {};
      var parS = {};
      var found = false;
      while (st.length > 0 && !found) {
        var curS = st.pop();
        var rk = curS[0] + "," + curS[1];
        if (vis[rk]) continue;
        vis[rk] = true;
        if (rk === goal) { found = true; break; }
        for (var j = 0; j < 4; j++) {
          var nr2 = curS[0] + dirs[j][0], nc2 = curS[1] + dirs[j][1];
          if (nr2 < 0 || nr2 >= R || nc2 < 0 || nc2 >= C || costs[nr2][nc2] === 0) continue;
          var nk2 = nr2 + "," + nc2;
          if (!vis[nk2]) {
            if (parS[nk2] === undefined) parS[nk2] = rk;
            st.push([nr2, nc2]);
          }
        }
      }
      if (!found) return null;
      var pathS = [];
      var ps = goal;
      while (ps && pathS.length < 30) { pathS.push(ps); ps = parS[ps]; }
      pathS.reverse();
      var costS = pathS.slice(1).reduce(function (a, k) {
        var rc = k.split(",").map(Number); return a + costs[rc[0]][rc[1]];
      }, 0);
      return { cost: costS, path: pathS };
    }

    // BFS
    var q = [[0, 0]];
    var visB = {};
    visB[start] = true;
    var parB = {};
    var reached = false;
    while (q.length > 0 && !reached) {
      var curB = q.shift();
      var bk = curB[0] + "," + curB[1];
      if (bk === goal) { reached = true; break; }
      for (var k = 0; k < 4; k++) {
        var nr3 = curB[0] + dirs[k][0], nc3 = curB[1] + dirs[k][1];
        if (nr3 < 0 || nr3 >= R || nc3 < 0 || nc3 >= C || costs[nr3][nc3] === 0) continue;
        var nk3 = nr3 + "," + nc3;
        if (!visB[nk3]) {
          visB[nk3] = true;
          parB[nk3] = bk;
          q.push([nr3, nc3]);
        }
      }
    }
    if (!reached) return null;
    var pathB = [];
    var pb = goal;
    while (pb) { pathB.push(pb); pb = parB[pb]; }
    pathB.reverse();
    var costB = pathB.slice(1).reduce(function (a, x) {
      var rc = x.split(",").map(Number); return a + costs[rc[0]][rc[1]];
    }, 0);
    return { cost: costB, path: pathB };
  }

  function initWarehouseRobot(host) {
    var levels = [
      {
        title: "Level 1 · Warehouse Floor (BFS Shortest Hop)",
        algo: "bfs",
        costs: [
          [1, 1, 0, 1, 1],
          [1, 1, 0, 1, 1],
          [1, 1, 1, 1, 1],
          [1, 0, 1, 0, 1]
        ],
        prompt: "Steer the AGV from S (0,0) to G (3,4) clicking adjacent cells (or draw extra obstacles first!). Match BFS shortest steps, then click Race!"
      },
      {
        title: "Level 2 · Corridor Maze (BFS vs. DFS)",
        algo: "bfs",
        costs: [
          [1, 1, 1, 0, 1],
          [0, 0, 1, 0, 1],
          [1, 1, 1, 1, 1],
          [1, 0, 1, 0, 1]
        ],
        prompt: "Navigate the narrow corridor maze from S (0,0) to G (3,4) cleanly, then pick BFS or DFS and Race!"
      },
      {
        title: "Level 3 · Congested Floor Costs (Race Dijkstra)",
        algo: "dijkstra",
        costs: [
          [1, 4, 4, 4, 1],
          [1, 1, 4, 1, 1],
          [4, 1, 1, 1, 4],
          [4, 4, 1, 1, 1]
        ],
        prompt: "Tiles show travel cost (1 = clear, 4 = slow lane). Beat congestion by matching Dijkstra's minimum-cost path from S (0,0) to G (3,4)!"
      }
    ];

    var rawLevels = host.getAttribute("data-levels");
    var allowed = rawLevels
      ? rawLevels.split(",").map(function (s) { return parseInt(s.trim(), 10) - 1; }).filter(function (n) { return n >= 0 && n < levels.length; })
      : [0, 1, 2];
    if (!allowed.length) allowed = [0, 1, 2];

    var lvIdx = allowed[0];
    var costs = [];
    var algo = "bfs";
    var drawMode = false;
    var playerPath = [[0, 0]];
    var algoPathSet = {};
    var mistakes = 0;
    var done = false;

    host.innerHTML = "";
    host.classList.add("game-box");

    var head = el("div", "game-head");
    var title = el("strong", null, "Game · Warehouse Robot (Draw Obstacles, Pick Algorithm & Race AGV)");
    var stats = el("div", "viz-stats");
    head.append(title, stats);
    host.appendChild(head);

    var lvlRow = el("div", "game-levels");
    var lvlBtns = levels.map(function (lv, i) {
      var b = el("button", "btn btn-secondary", lv.title);
      b.type = "button";
      b.addEventListener("click", function () { startLevel(i); });
      if (allowed.indexOf(i) === -1) b.hidden = true;
      lvlRow.appendChild(b);
      return b;
    });
    if (allowed.length === 1) lvlRow.hidden = true;
    host.appendChild(lvlRow);

    var modeRow = el("div", "btn-row");
    modeRow.style.marginTop = "0.45rem";
    var wallToggle = el("button", "btn btn-secondary", "✎ Draw Obstacles: OFF");
    wallToggle.type = "button";
    wallToggle.setAttribute("data-action", "w11-wall-toggle");
    wallToggle.addEventListener("click", function () {
      if (done) return;
      drawMode = !drawMode;
      wallToggle.textContent = drawMode ? "✎ Draw Obstacles: ON" : "✎ Draw Obstacles: OFF";
      wallToggle.setAttribute("aria-pressed", String(drawMode));
    });
    var algoSel = el("select", "btn btn-secondary");
    algoSel.setAttribute("aria-label", "Pathfinding algorithm");
    var allowDijkstra = allowed.indexOf(2) !== -1;
    var algoOpts = allowDijkstra
      ? [["bfs", "Algorithm: BFS"], ["dfs", "Algorithm: DFS"], ["dijkstra", "Algorithm: Dijkstra"]]
      : [["bfs", "Algorithm: BFS"], ["dfs", "Algorithm: DFS"]];
    algoOpts.forEach(function (pair) {
      var opt = document.createElement("option");
      opt.value = pair[0];
      opt.textContent = pair[1];
      algoSel.appendChild(opt);
    });
    algoSel.addEventListener("change", function () {
      algo = algoSel.value;
      render();
    });
    modeRow.append(wallToggle, algoSel);
    host.appendChild(modeRow);

    var promptP = el("p", null, "");
    promptP.style.fontWeight = "600";
    promptP.style.margin = "0.55rem 0";
    host.appendChild(promptP);

    var stage = el("div", "viz-stage");
    var svg = svgEl("svg", { viewBox: "0 0 600 225" });
    stage.appendChild(svg);
    host.appendChild(stage);

    var btnRow = el("div", "btn-row");
    btnRow.style.marginTop = "0.55rem";
    var raceBtn = el("button", "btn", "⚡ Race Algorithm!");
    raceBtn.type = "button";
    raceBtn.setAttribute("data-action", "w11-race");
    raceBtn.addEventListener("click", onRace);
    var resetBtn = el("button", "btn btn-ghost", "↺ Reset Level");
    resetBtn.type = "button";
    resetBtn.addEventListener("click", function () { startLevel(lvIdx); });
    btnRow.append(raceBtn, resetBtn);
    host.appendChild(btnRow);

    var fb = el("div", "q-fb hint");
    host.appendChild(fb);

    var gridView = global.DSAViz.createGridView(svg, { width: 600, x: 145, y: 42, cellW: 58, cellH: 38 });

    function playerCost() {
      var sum = 0;
      for (var i = 1; i < playerPath.length; i++) {
        sum += costs[playerPath[i][0]][playerPath[i][1]];
      }
      return sum;
    }

    function recordMistake(msg) {
      mistakes += 1;
      if (mistakes >= 3) {
        done = true;
        fb.className = "q-fb bad";
        fb.textContent = "✕ Level failed (3 mistakes): " + msg + " Click Reset Level to retry.";
      } else {
        fb.className = "q-fb hint";
        fb.textContent = "✕ Mistake (" + mistakes + "/3): " + msg;
      }
      render();
    }

    function onCellClick(r, c) {
      if (done) return;
      var R = costs.length, C = costs[0].length;
      if (drawMode) {
        if ((r === 0 && c === 0) || (r === R - 1 && c === C - 1)) {
          recordMistake("Cannot place an obstacle on Start (0,0) or Goal (" + (R - 1) + "," + (C - 1) + ")!");
          return;
        }
        var old = costs[r][c];
        costs[r][c] = old === 0 ? (levels[lvIdx].costs[r][c] || 1) : 0;
        if (!solveGrid(costs, "bfs")) {
          costs[r][c] = old;
          recordMistake("Blocking (" + r + "," + c + ") cuts off ALL paths to Goal!");
          return;
        }
        playerPath = [[0, 0]];
        algoPathSet = {};
        fb.className = "q-fb hint";
        fb.textContent = "Updated obstacle at (" + r + "," + c + ") and reset route to S.";
        render();
        return;
      }

      if (costs[r][c] === 0) {
        recordMistake("Cell (" + r + "," + c + ") is an obstacle wall (#)! Pick an open neighbor.");
        return;
      }
      var prev = playerPath[playerPath.length - 1];
      var manh = Math.abs(r - prev[0]) + Math.abs(c - prev[1]);
      if (manh !== 1) {
        recordMistake("Step one orthogonal cell at a time from (" + prev[0] + "," + prev[1] + ") — no diagonal or teleport jumps!");
        return;
      }
      playerPath.push([r, c]);
      if (r === R - 1 && c === C - 1) {
        fb.className = "q-fb hint";
        fb.textContent = "Reached Goal G! Click Race Algorithm to test your route (cost " + playerCost() + ").";
      } else {
        fb.className = "q-fb hint";
        fb.textContent = "Moved to (" + r + "," + c + "). Current cost = " + playerCost() + ".";
      }
      render();
    }

    function onRace() {
      if (done) return;
      var R = costs.length, C = costs[0].length;
      var last = playerPath[playerPath.length - 1];
      if (last[0] !== R - 1 || last[1] !== C - 1) {
        recordMistake("Reach Goal G (" + (R - 1) + "," + (C - 1) + ") with your route BEFORE racing!");
        return;
      }
      var sol = solveGrid(costs, algo);
      var opt = solveGrid(costs, levels[lvIdx].algo === "dijkstra" ? "dijkstra" : "bfs");
      algoPathSet = {};
      if (sol) sol.path.forEach(function (k) { algoPathSet[k] = true; });
      var myC = playerCost();
      if (myC > opt.cost) {
        playerPath = [[0, 0]];
        recordMistake("Your path cost " + myC + ", but optimal shortest path costs " + opt.cost + "! Route reset — find the " + opt.cost + "-cost path.");
        return;
      }
      done = true;
      var stars = Math.max(1, 3 - mistakes);
      fb.className = "q-fb ok";
      fb.textContent = "✓ Level " + (lvIdx + 1) + " won (" + stars + "/3 stars)! Your cost = " + myC + " vs " + algo.toUpperCase() + " cost = " + sol.cost + ".";
      if (global.DSACore) global.DSACore.saveGameLevel(11, "w11-warehouse-robot", lvIdx + 1, myC);
      render();
    }

    function render() {
      var lv = levels[lvIdx];
      var R = costs.length, C = costs[0].length;
      lvlBtns.forEach(function (b, idx) { b.setAttribute("aria-pressed", String(idx === lvIdx)); });
      algoSel.value = algo;
      raceBtn.disabled = done;
      promptP.textContent = lv.prompt;

      var myC = playerCost();
      stats.innerHTML = "";
      stats.append(
        el("span", "viz-stat", "Steps: " + (playerPath.length - 1)),
        el("span", "viz-stat", "Cost: " + myC),
        el("span", "viz-stat", "Mistakes: " + mistakes + " / 3")
      );

      var pSet = {};
      playerPath.forEach(function (rc) { pSet[rc[0] + "," + rc[1]] = true; });
      var headRC = playerPath[playerPath.length - 1];

      var rows = costs.map(function (rw, rr) {
        return rw.map(function (cost, cc) {
          var k = rr + "," + cc;
          var isWall = cost === 0;
          var isS = rr === 0 && cc === 0;
          var isG = rr === R - 1 && cc === C - 1;
          var isHead = headRC[0] === rr && headRC[1] === cc;
          var role = isHead ? "active" : (pSet[k] ? "done" : (algoPathSet[k] ? "move" : (cost > 1 ? "compare" : "neutral")));
          var lbl = isWall ? "#" : (isS ? "S" : (isG ? "G" : (lv.algo === "dijkstra" ? String(cost) : ".")));
          return { wall: isWall, role: role, label: lbl };
        });
      });

      gridView.update({
        rows: rows,
        onCellClick: done ? null : onCellClick,
        banner: "AGV at (" + headRC[0] + "," + headRC[1] + ") — Goal (" + (R - 1) + "," + (C - 1) + ")",
        subBanner: "Algo: " + algo.toUpperCase() + (drawMode ? " | Click cells to toggle walls" : " | Click neighbor to steer"),
        badge: "Cost = " + myC
      });
    }

    function startLevel(idx) {
      lvIdx = idx;
      var lv = levels[idx];
      costs = lv.costs.map(function (r) { return r.slice(); });
      algo = lv.algo;
      drawMode = false;
      wallToggle.textContent = "✎ Draw Obstacles: OFF";
      wallToggle.setAttribute("aria-pressed", "false");
      playerPath = [[0, 0]];
      algoPathSet = {};
      mistakes = 0;
      done = false;
      fb.className = "q-fb hint";
      fb.textContent = "Start at S (0,0). Click orthogonal neighbors toward G (" + (costs.length - 1) + "," + (costs[0].length - 1) + ").";
      render();
    }

    startLevel(allowed[0]);
  }

  document.addEventListener("DOMContentLoaded", function () {
    var hosts = document.querySelectorAll('[data-game="w11-warehouse-robot"]');
    Array.prototype.forEach.call(hosts, function (host) {
      initWarehouseRobot(host);
    });
  });
})(window);
