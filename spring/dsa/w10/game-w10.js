/* ==========================================================================
   DSA Week 10 Game — "Task Scheduler" (Keep the Min-Heap Valid)
   3 progressive levels using shared DSAViz.createHeapDualView:
     Level 1: Insert & Sift-Up urgent alarm
     Level 2: Extract-Min replacement & Sift-Down (smaller child choice!)
     Level 3: Mixed live arrival + dispatch scheduler
   Mistake limit: 3 -> Level failed; instant misconception feedback.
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

  function isMinHeap(h) {
    for (var i = 0; i < h.length; i++) {
      var l = 2 * i + 1;
      var r = 2 * i + 2;
      if (l < h.length && h[l] < h[i]) return false;
      if (r < h.length && h[r] < h[i]) return false;
    }
    return true;
  }

  function initTaskScheduler(host) {
    var levels = [
      {
        title: "Level 1 · Insert & Sift-Up (ESTOP = 5)",
        mode: "siftup",
        initial: [12, 20, 18, 35, 28, 40, 5],
        focus: 6,
        desc: "New ESTOP job priority 5 just appended at index [6]! Click two nodes that violate parent <= child to swap them upward until valid, then click Confirm Heap Valid."
      },
      {
        title: "Level 2 · Extract-Min Replacement Sift-Down",
        mode: "siftdown",
        initial: [45, 14, 19, 25, 30, 50],
        focus: 0,
        desc: "Root priority 8 was popped and leaf 45 moved to index [0]! Click two nodes to swap 45 down (always swap with the SMALLER child!), then click Confirm Heap Valid."
      },
      {
        title: "Level 3 · Live Repair Before Dispatch",
        mode: "mixed",
        initial: [50, 12, 22, 18, 40, 35, 9],
        focus: 0,
        desc: "Two alarms clashed after a root pop and a new arrival at [6] (priority 9). Repair EVERY parent > child violation via legal swaps, then click Confirm Heap Valid."
      }
    ];

    var lvIdx = 0;
    var heap = [];
    var selected = null;
    var swaps = 0;
    var mistakes = 0;
    var done = false;

    host.innerHTML = "";
    host.classList.add("game-box");

    var head = el("div", "game-head");
    var title = el("strong", null, "Game · Task Scheduler (Click Two Parent/Child Nodes to Swap, Then Confirm)");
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
    var lvlBtns = levels.map(function (lv, i) {
      var b = el("button", "btn btn-secondary", lv.title);
      b.type = "button";
      b.addEventListener("click", function () { startLevel(i); });
      if (allowed.indexOf(i) !== -1) lvlRow.appendChild(b);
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
    var confirmBtn = el("button", "btn", "✓ Confirm Heap Valid");
    confirmBtn.type = "button";
    confirmBtn.setAttribute("data-action", "heap-confirm");
    confirmBtn.addEventListener("click", onConfirm);
    var resetBtn = el("button", "btn btn-ghost", "↺ Reset Level");
    resetBtn.type = "button";
    resetBtn.addEventListener("click", function () { startLevel(lvIdx); });
    btnRow.append(confirmBtn, resetBtn);
    host.appendChild(btnRow);

    var fb = el("div", "q-fb hint");
    host.appendChild(fb);

    var hv = global.DSAViz.createHeapDualView(svg, { width: 600, treeTopY: 38, dy: 46, listY: 188 });

    function recordMistake(msg) {
      mistakes += 1;
      selected = null;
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

    function onNodeClick(idx) {
      if (done) return;
      if (selected === null) {
        selected = idx;
        fb.className = "q-fb hint";
        fb.textContent = "Selected node [" + idx + "] (value " + heap[idx] + "). Now click its violating parent or child to swap.";
        render();
        return;
      }
      if (selected === idx) {
        selected = null;
        render();
        return;
      }
      var a = Math.min(selected, idx); // higher (closer to root)
      var b = Math.max(selected, idx); // lower (child)
      if (Math.floor((b - 1) / 2) !== a) {
        recordMistake("In a heap, you can ONLY swap a direct parent [" + Math.floor((b - 1) / 2) + "] and child [" + b + "]! Nodes [" + a + "] and [" + b + "] are not parent-child.");
        return;
      }
      if (heap[a] <= heap[b]) {
        recordMistake("Parent h[" + a + "]=" + heap[a] + " <= child h[" + b + "]=" + heap[b] + " is ALREADY valid — no swap needed there!");
        return;
      }
      // Also enforce picking the SMALLER child when sifting a larger parent down!
      var lv = levels[lvIdx];
      var l = 2 * a + 1;
      var r = 2 * a + 2;
      var smallerChild = (r < heap.length && heap[r] < heap[l]) ? r : l;
      if (lv.mode !== "siftup" && b !== smallerChild && heap[smallerChild] < heap[a]) {
        // Only enforce smaller-child rule when sifting down (not when lifting an invalid leaf from bottom)
        var otherViol = Math.floor((b - 1) / 2) === a;
        if (otherViol && heap[smallerChild] < heap[b]) {
          recordMistake("Sift-down rule: if swapping parent h[" + a + "]=" + heap[a] + " down, you MUST swap with the SMALLER child h[" + smallerChild + "]=" + heap[smallerChild] + " (not " + heap[b] + ")!");
          return;
        }
      }

      var t = heap[a];
      heap[a] = heap[b];
      heap[b] = t;
      swaps += 1;
      selected = null;
      fb.className = "q-fb hint";
      fb.textContent = "✓ Swapped h[" + a + "] <-> h[" + b + "]. Keep repairing any remaining violations or click Confirm Heap Valid!";
      render();
    }

    function onConfirm() {
      if (done) return;
      if (!isMinHeap(heap)) {
        recordMistake("Not valid yet! At least one parent still has value > one of its children.");
        return;
      }
      done = true;
      var stars = Math.max(1, 3 - mistakes);
      fb.className = "q-fb ok";
      fb.textContent = "✓ Level " + (lvIdx + 1) + " complete (" + stars + "/3 stars) in " + swaps + " swaps! Highest priority alarm " + heap[0] + " sits at root [0].";
      if (global.DSACore) global.DSACore.saveGameLevel(10, "w10-task-scheduler", lvIdx + 1, swaps);
      render();
    }

    function render() {
      var lv = levels[lvIdx];
      lvlBtns.forEach(function (b, idx) { b.setAttribute("aria-pressed", String(idx === lvIdx)); });
      confirmBtn.disabled = done;
      promptP.textContent = lv.desc;
      stats.innerHTML = "";
      stats.append(
        el("span", "viz-stat", "Swaps: " + swaps),
        el("span", "viz-stat", "Heap Valid? " + (isMinHeap(heap) ? "Yes ✓" : "No")),
        el("span", "viz-stat", "Mistakes: " + mistakes + " / 3")
      );
      var roles = {};
      for (var i = 0; i < heap.length; i++) {
        var l = 2 * i + 1;
        var r = 2 * i + 2;
        if ((l < heap.length && heap[l] < heap[i]) || (r < heap.length && heap[r] < heap[i])) {
          roles[i] = "error";
        }
        var p = Math.floor((i - 1) / 2);
        if (i > 0 && heap[i] < heap[p]) roles[i] = "compare";
      }
      if (done && isMinHeap(heap)) {
        for (var j = 0; j < heap.length; j++) roles[j] = "done";
      }
      if (selected !== null) roles[selected] = "active";

      hv.update({
        items: heap,
        roles: roles,
        pointers: selected !== null ? [{ name: "sel", idx: selected }] : [],
        onNodeClick: done ? null : onNodeClick,
        banner: isMinHeap(heap) ? "Min-heap valid — click Confirm!" : "Orange/Red nodes violate parent <= child"
      });
    }

    function startLevel(idx) {
      lvIdx = idx;
      heap = levels[idx].initial.slice();
      selected = null;
      swaps = 0;
      mistakes = 0;
      done = false;
      fb.className = "q-fb hint";
      fb.textContent = "Click any node to start swapping parent and child.";
      render();
    }

    startLevel(allowed[0]);
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll('[data-game="w10-task-scheduler"]').forEach(function (host) {
      initTaskScheduler(host);
    });
  });
})(window);
