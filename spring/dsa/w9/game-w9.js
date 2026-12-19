/* ==========================================================================
   DSA Week 9 Games — Built on Shared DSAViz.createBinaryTreeView
   1. "Plant the Tree" (data-game="w9-plant-tree"): click the exact BST child slot
   2. "Traversal Runner" (data-game="w9-traversal-runner"): click nodes in exact order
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
    if (attrs) {
      Object.keys(attrs).forEach(function (k) { n.setAttribute(k, String(attrs[k])); });
    }
    return n;
  }

  function initPlantTree(host) {
    var levels = [
      { title: "Level 1 · 5-Node BST", keys: [30, 15, 45, 10, 22] },
      { title: "Level 2 · Asymmetric Insert", keys: [40, 20, 60, 25, 50, 70] },
      { title: "Level 3 · Full 7-Node Calibration BST", keys: [50, 30, 70, 20, 40, 60, 80] }
    ];

    var lvIdx = 0;
    var nodes = [];
    var kIdx = 0;
    var mistakes = 0;
    var done = false;

    host.innerHTML = "";
    host.classList.add("game-box");

    var head = el("div", "game-head");
    var title = el("strong", null, "Game 1 · Plant the Tree (Click the Exact BST Child Slot)");
    var stats = el("div", "viz-stats");
    head.append(title, stats);
    host.appendChild(head);

    var rawLv = host.getAttribute("data-levels");
    var allowed = levels.map(function (_lv, idx) { return idx; });
    if (rawLv) {
      var parsed = rawLv.split(",").map(function (s) { return Number(s.trim()) - 1; }).filter(function (i) { return i >= 0 && i < levels.length; });
      if (parsed.length) allowed = parsed;
    }

    var lvlRow = el("div", "game-levels");
    var lvlBtns = levels.map(function (lv, idx) {
      var b = el("button", "btn btn-secondary", lv.title);
      b.type = "button";
      b.addEventListener("click", function () { startLevel(idx); });
      if (allowed.indexOf(idx) !== -1) lvlRow.appendChild(b);
      return b;
    });
    if (allowed.length === 1) {
      var chip = el("span", "chip chip-accent", "Challenge " + levels[allowed[0]].title + " (Optional)");
      lvlRow.innerHTML = "";
      lvlRow.appendChild(chip);
    }
    host.appendChild(lvlRow);

    var promptP = el("p", null, "");
    promptP.style.fontWeight = "600";
    promptP.style.margin = "0.55rem 0";
    host.appendChild(promptP);

    var stage = el("div", "viz-stage");
    var svg = svgEl("svg", { viewBox: "0 0 600 245" });
    stage.appendChild(svg);
    host.appendChild(stage);

    var btnRow = el("div", "btn-row");
    btnRow.style.marginTop = "0.55rem";
    var resetBtn = el("button", "btn btn-ghost", "↺ Reset Level");
    resetBtn.type = "button";
    resetBtn.addEventListener("click", function () { startLevel(lvIdx); });
    btnRow.appendChild(resetBtn);
    host.appendChild(btnRow);

    var fb = el("div", "q-fb hint");
    host.appendChild(fb);

    var btView = global.DSAViz.createBinaryTreeView(svg, { width: 600, height: 245, rootY: 34, dy: 52, rootSpread: 132 });

    function findTargetSlot(val) {
      if (nodes.length === 0) return { key: "ROOT:root", parentVal: null, side: "root" };
      var cur = nodes[0];
      var byId = Object.create(null);
      nodes.forEach(function (n) { byId[n.id] = n; });
      while (cur) {
        if (val < cur.val) {
          if (!cur.leftId) return { key: cur.id + ":left", parentVal: cur.val, side: "left" };
          cur = byId[cur.leftId];
        } else {
          if (!cur.rightId) return { key: cur.id + ":right", parentVal: cur.val, side: "right" };
          cur = byId[cur.rightId];
        }
      }
      return null;
    }

    function onSlotClick(sl) {
      if (done) return;
      var keys = levels[lvIdx].keys;
      if (kIdx >= keys.length) return;
      var k = keys[kIdx];
      var expected = findTargetSlot(k);
      if (sl.key !== expected.key) {
        mistakes += 1;
        var hint = expected.side === "root"
          ? ("Tree is empty — click the root slot first for " + k + ".")
          : ("Compare " + k + " down from root " + nodes[0].val + ": it belongs on the " + expected.side.toUpperCase() + " of " + expected.parentVal + " (" + (expected.side === "left" ? k + " < " + expected.parentVal : k + " > " + expected.parentVal) + ").");
        if (mistakes >= 3) {
          done = true;
          fb.className = "q-fb bad";
          fb.textContent = "✕ Level failed (3 mistakes): " + hint + " Click Reset Level to retry.";
        } else {
          fb.className = "q-fb hint";
          fb.textContent = "✕ Mistake (" + mistakes + "/3): " + hint;
        }
        render();
        return;
      }

      var newNode = {
        id: "t" + nodes.length,
        val: k,
        label: k,
        leftId: null,
        rightId: null,
        role: "done",
        sublabel: ""
      };
      if (sl.parentId) {
        var par = nodes.find(function (n) { return n.id === sl.parentId; });
        if (par) {
          if (sl.side === "left") par.leftId = newNode.id;
          else par.rightId = newNode.id;
        }
      }
      nodes.push(newNode);
      kIdx += 1;
      if (kIdx >= keys.length) {
        done = true;
        var stars = Math.max(1, 3 - mistakes);
        fb.className = "q-fb ok";
        fb.textContent = "✓ Level " + (lvIdx + 1) + " complete (" + stars + "/3 stars)! Valid BST built cleanly.";
        if (global.DSACore) global.DSACore.saveGameLevel(9, "w9-plant-tree", lvIdx + 1, keys.length);
      } else {
        fb.className = "q-fb hint";
        fb.textContent = "✓ Placed " + k + "! Now insert " + keys[kIdx] + ".";
      }
      render();
    }

    function render() {
      var lv = levels[lvIdx];
      lvlBtns.forEach(function (b, i) { b.setAttribute("aria-pressed", String(i === lvIdx)); });
      stats.innerHTML = "";
      stats.append(
        el("span", "viz-stat", "Inserted: " + kIdx + " / " + lv.keys.length),
        el("span", "viz-stat", "Mistakes: " + mistakes + " / 3")
      );
      var incoming = kIdx < lv.keys.length ? lv.keys[kIdx] : null;
      promptP.textContent = incoming !== null
        ? ("Incoming key: " + incoming + " — Click the dashed child slot (+L or +R) where " + incoming + " belongs in this BST.")
        : "All keys planted in valid BST order!";

      btView.update({
        rootId: nodes.length > 0 ? nodes[0].id : null,
        nodes: nodes,
        pointers: nodes.length > 0 ? [{ name: "root", targetId: nodes[0].id, color: "var(--sem-active)" }] : [],
        showNullSlots: !done && incoming !== null,
        onSlotClick: onSlotClick,
        banner: incoming !== null ? ("Incoming key = " + incoming) : "BST Complete!"
      });
    }

    function startLevel(idx) {
      lvIdx = idx;
      nodes = [];
      kIdx = 0;
      mistakes = 0;
      done = false;
      fb.className = "q-fb hint";
      fb.textContent = "Click the root slot to insert " + levels[idx].keys[0] + ".";
      render();
    }

    startLevel(allowed[0]);
  }

  function initTraversalRunner(host) {
    var levels = [
      {
        title: "Level 1 · In-Order (L-N-R)",
        mode: "inorder",
        keys: [40, 20, 60, 10, 30, 50, 70],
        expectedVals: [10, 20, 30, 40, 50, 60, 70]
      },
      {
        title: "Level 2 · Pre-Order (N-L-R)",
        mode: "preorder",
        keys: [50, 25, 75, 15, 35, 65, 85],
        expectedVals: [50, 25, 15, 35, 75, 65, 85]
      },
      {
        title: "Level 3 · Post-Order (L-R-N)",
        mode: "postorder",
        keys: [35, 18, 52, 10, 24, 44, 60],
        expectedVals: [10, 24, 18, 44, 60, 52, 35]
      }
    ];

    var lvIdx = 0;
    var nodes = [];
    var pickedOrder = [];
    var mistakes = 0;
    var done = false;

    host.innerHTML = "";
    host.classList.add("game-box");

    var head = el("div", "game-head");
    var title = el("strong", null, "Game 2 · Traversal Runner (Click Nodes in Visit Order)");
    var stats = el("div", "viz-stats");
    head.append(title, stats);
    host.appendChild(head);

    var rawLv = host.getAttribute("data-levels");
    var allowed = levels.map(function (_lv, idx) { return idx; });
    if (rawLv) {
      var parsed = rawLv.split(",").map(function (s) { return Number(s.trim()) - 1; }).filter(function (i) { return i >= 0 && i < levels.length; });
      if (parsed.length) allowed = parsed;
    }

    var lvlRow = el("div", "game-levels");
    var lvlBtns = levels.map(function (lv, idx) {
      var b = el("button", "btn btn-secondary", lv.title);
      b.type = "button";
      b.addEventListener("click", function () { startLevel(idx); });
      if (allowed.indexOf(idx) !== -1) lvlRow.appendChild(b);
      return b;
    });
    if (allowed.length === 1) {
      var chip = el("span", "chip chip-accent", "Challenge " + levels[allowed[0]].title + " (Optional)");
      lvlRow.innerHTML = "";
      lvlRow.appendChild(chip);
    }
    host.appendChild(lvlRow);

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
    var resetBtn = el("button", "btn btn-ghost", "↺ Reset Level");
    resetBtn.type = "button";
    resetBtn.addEventListener("click", function () { startLevel(lvIdx); });
    btnRow.appendChild(resetBtn);
    host.appendChild(btnRow);

    var fb = el("div", "q-fb hint");
    host.appendChild(fb);

    var btView = global.DSAViz.createBinaryTreeView(svg, { width: 600, height: 225, rootY: 36, dy: 56, rootSpread: 132 });

    function buildTreeNodes(keys) {
      var arr = [];
      function ins(nodeId, val) {
        if (nodeId === null) {
          var n = { id: "t" + arr.length, val: val, label: val, leftId: null, rightId: null, role: "neutral", sublabel: "" };
          arr.push(n);
          return n.id;
        }
        var cur = arr.find(function (x) { return x.id === nodeId; });
        if (val < cur.val) cur.leftId = ins(cur.leftId, val);
        else cur.rightId = ins(cur.rightId, val);
        return nodeId;
      }
      var rId = null;
      keys.forEach(function (k) { rId = ins(rId, k); });
      return arr;
    }

    function onNodeClick(nd) {
      if (done) return;
      var lv = levels[lvIdx];
      var expVal = lv.expectedVals[pickedOrder.length];
      if (nd.val !== expVal) {
        mistakes += 1;
        var hint = lv.mode === "inorder"
          ? ("In-Order visits Left subtree completely BEFORE node, then Right — next node is " + expVal + ".")
          : (lv.mode === "preorder"
            ? ("Pre-Order visits Node FIRST, then entire Left subtree, then Right — next node is " + expVal + ".")
            : ("Post-Order finishes BOTH Left and Right subtrees before visiting the parent — next node is " + expVal + "."));
        if (mistakes >= 3) {
          done = true;
          fb.className = "q-fb bad";
          fb.textContent = "✕ Level failed (3 mistakes): " + hint + " Click Reset Level to retry.";
        } else {
          fb.className = "q-fb hint";
          fb.textContent = "✕ Mistake (" + mistakes + "/3): You clicked " + nd.val + ". " + hint;
        }
        render();
        return;
      }
      pickedOrder.push(nd.val);
      nd.role = "done";
      nd.sublabel = "#" + pickedOrder.length;
      if (pickedOrder.length >= lv.expectedVals.length) {
        done = true;
        var stars = Math.max(1, 3 - mistakes);
        fb.className = "q-fb ok";
        fb.textContent = "✓ Level " + (lvIdx + 1) + " complete (" + stars + "/3 stars)! Order: [" + pickedOrder.join(", ") + "].";
        if (global.DSACore) global.DSACore.saveGameLevel(9, "w9-traversal-runner", lvIdx + 1, pickedOrder.length);
      } else {
        fb.className = "q-fb hint";
        fb.textContent = "✓ Visited " + nd.val + " (#" + pickedOrder.length + ").";
      }
      render();
    }

    function render() {
      var lv = levels[lvIdx];
      lvlBtns.forEach(function (b, i) { b.setAttribute("aria-pressed", String(i === lvIdx)); });
      stats.innerHTML = "";
      stats.append(
        el("span", "viz-stat", "Visited: " + pickedOrder.length + " / " + lv.expectedVals.length),
        el("span", "viz-stat", "Mistakes: " + mistakes + " / 3")
      );
      promptP.textContent = "Mode: " + lv.title + " — Click each node in exact visit order.";
      btView.update({
        rootId: nodes[0] ? nodes[0].id : null,
        nodes: nodes,
        pointers: nodes[0] ? [{ name: "root", targetId: nodes[0].id, color: "var(--sem-active)" }] : [],
        onNodeClick: onNodeClick,
        banner: "order = [" + pickedOrder.join(", ") + "]"
      });
    }

    function startLevel(idx) {
      lvIdx = idx;
      nodes = buildTreeNodes(levels[idx].keys);
      pickedOrder = [];
      mistakes = 0;
      done = false;
      fb.className = "q-fb hint";
      fb.textContent = "Click the first node visited by " + levels[idx].title + ".";
      render();
    }

    startLevel(allowed[0]);
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll('[data-game="w9-plant-tree"]').forEach(function (h1) {
      initPlantTree(h1);
    });
    document.querySelectorAll('[data-game="w9-traversal-runner"]').forEach(function (h2) {
      initTraversalRunner(h2);
    });
  });
})(window);
