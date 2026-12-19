/* ==========================================================================
   DSA Week 7 Games
   1. w7-hanoi: "Tower of Hanoi" (3, 4, 5 calibration discs; minimum 2ⁿ - 1)
   2. w7-partition: "Be the Partition" (step through Lomuto partition decisions)
   Both have 3 levels, win + loss conditions, instant feedback, and local save.
   ========================================================================== */
(function (global) {
  "use strict";

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  function svgEl(tag, attrs, text) {
    var node = document.createElementNS("http://www.w3.org/2000/svg", tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (attrs[k] != null) node.setAttribute(k, String(attrs[k]));
      });
    }
    if (text != null) node.textContent = text;
    return node;
  }

  /* --------------------------------------------------------------------------
     Game 1: Tower of Hanoi (Calibration Disc Rig)
     -------------------------------------------------------------------------- */
  function initHanoi(host) {
    var levels = [
      { n: 3, par: 7, limit: 10, label: "Level 1 (3 discs · par 7)" },
      { n: 4, par: 15, limit: 20, label: "Level 2 (4 discs · par 15)" },
      { n: 5, par: 31, limit: 38, label: "Level 3 (5 discs · par 31)" }
    ];
    var lvIdx = 0;
    var pegs = [[], [], []];
    var selectedPeg = null;
    var moves = 0;
    var mistakes = 0;
    var finished = false;
    var pegColors = ["var(--sem-active)", "var(--sem-pivot)", "var(--sem-done)", "var(--sem-compare)", "var(--sem-swap)"];

    host.innerHTML = "";
    host.classList.add("game-box");

    var head = el("div", "viz-head");
    head.appendChild(el("h3", "viz-title", "Game 1 · Tower of Hanoi (Minimum Moves = 2ⁿ - 1)"));
    var stats = el("div", "viz-counters");
    head.appendChild(stats);
    host.appendChild(head);

    var rawLv = host.getAttribute("data-levels");
    var allowed = levels.map(function (_lv, idx) { return idx; });
    if (rawLv) {
      var parsed = rawLv.split(",").map(function (s) { return Number(s.trim()) - 1; }).filter(function (i) { return i >= 0 && i < levels.length; });
      if (parsed.length) allowed = parsed;
    }

    var lvlBar = el("div", "game-levels");
    var lvlBtns = [];
    levels.forEach(function (lv, idx) {
      var b = el("button", "", lv.label);
      b.type = "button";
      b.addEventListener("click", function () { startLevel(idx); });
      lvlBtns.push(b);
      if (allowed.indexOf(idx) !== -1) lvlBar.appendChild(b);
    });
    if (allowed.length === 1) {
      var chip = el("span", "chip chip-accent", "Challenge " + levels[allowed[0]].label + " (Optional)");
      lvlBar.innerHTML = "";
      lvlBar.appendChild(chip);
    }
    host.appendChild(lvlBar);

    var svgWrap = el("div", "viz-stage");
    svgWrap.style.marginTop = "0.5rem";
    var svg = svgEl("svg", { viewBox: "0 0 600 185", role: "img", "aria-label": "Tower of Hanoi pegs and calibration discs" });
    svgWrap.appendChild(svg);
    host.appendChild(svgWrap);

    var btnRow = el("div", "btn-row");
    btnRow.style.marginTop = "0.55rem";
    var pegBtns = ["Peg A (Source)", "Peg B (Buffer)", "Peg C (Target)"].map(function (lbl, pi) {
      var b = el("button", "btn btn-secondary", lbl);
      b.type = "button";
      b.setAttribute("data-hanoi-peg", String(pi));
      b.addEventListener("click", function () { onPegClick(pi); });
      btnRow.appendChild(b);
      return b;
    });
    var resetBtn = el("button", "btn btn-ghost", "↺ Reset Level");
    resetBtn.type = "button";
    resetBtn.addEventListener("click", function () { startLevel(lvIdx); });
    btnRow.appendChild(resetBtn);
    host.appendChild(btnRow);

    var fb = el("div", "q-fb hint");
    fb.textContent = "Click a peg to pick up its top disc, then click a destination peg. Never stack a larger disc on a smaller one!";
    host.appendChild(fb);

    function render() {
      var lv = levels[lvIdx];
      lvlBtns.forEach(function (b, i) { b.setAttribute("aria-pressed", String(i === lvIdx)); });
      pegBtns.forEach(function (b, i) {
        b.disabled = finished;
        b.setAttribute("aria-pressed", String(selectedPeg === i));
      });
      stats.innerHTML = "";
      stats.append(
        el("span", "viz-stat", "Moves: " + moves + " / par " + lv.par),
        el("span", "viz-stat", "Max allowed: " + lv.limit),
        el("span", "viz-stat", "Illegal attempts: " + mistakes + " / 3")
      );

      svg.innerHTML = "";
      svg.appendChild(svgEl("rect", { x: 24, y: 156, width: 552, height: 10, rx: 4, fill: "var(--border-strong)" }));
      var xs = [116, 300, 484];
      var labels = ["A (Start)", "B (Helper)", "C (Goal)"];
      xs.forEach(function (px, pi) {
        var isSel = selectedPeg === pi;
        svg.appendChild(svgEl("rect", {
          x: px - 5, y: 34, width: 10, height: 124, rx: 4,
          fill: isSel ? "var(--sem-swap)" : "var(--border-strong)"
        }));
        svg.appendChild(svgEl("text", {
          x: px, y: 180, "text-anchor": "middle", "font-size": 10.5, "font-weight": 700,
          "font-family": "var(--font-mono)", fill: pi === 2 ? "var(--sem-done)" : "var(--muted)"
        }, labels[pi]));

        pegs[pi].forEach(function (discSize, heightIdx) {
          var dw = 28 + discSize * 22;
          var dh = 18;
          var topMost = heightIdx === pegs[pi].length - 1;
          var dy = (isSel && topMost) ? 18 : (156 - (heightIdx + 1) * (dh + 2));
          var col = pegColors[(discSize - 1) % pegColors.length];
          svg.appendChild(svgEl("rect", {
            x: px - dw / 2, y: dy, width: dw, height: dh, rx: 5,
            fill: "var(--surface)", stroke: isSel && topMost ? "var(--sem-swap)" : col, "stroke-width": 2.4
          }));
          svg.appendChild(svgEl("text", {
            x: px, y: dy + 13, "text-anchor": "middle", "font-size": 10, "font-weight": 700,
            "font-family": "var(--font-mono)", fill: isSel && topMost ? "var(--sem-swap)" : col
          }, "D" + discSize));
        });
      });
    }

    function onPegClick(pi) {
      if (finished) return;
      var lv = levels[lvIdx];
      if (selectedPeg === null) {
        if (pegs[pi].length === 0) {
          fb.className = "q-fb hint";
          fb.textContent = "That peg is empty — pick up a disc from a non-empty peg first.";
          return;
        }
        selectedPeg = pi;
        fb.className = "q-fb hint";
        fb.textContent = "Picked up disc D" + pegs[pi][pegs[pi].length - 1] + " from Peg " + ["A", "B", "C"][pi] + ". Choose a target peg.";
        render();
        return;
      }

      if (selectedPeg === pi) {
        selectedPeg = null;
        fb.className = "q-fb hint";
        fb.textContent = "Placed disc back down. Select a source peg.";
        render();
        return;
      }

      var srcStack = pegs[selectedPeg];
      var dstStack = pegs[pi];
      var movingDisc = srcStack[srcStack.length - 1];
      var topDest = dstStack.length ? dstStack[dstStack.length - 1] : 999;

      if (movingDisc > topDest) {
        mistakes += 1;
        selectedPeg = null;
        if (mistakes >= 3) {
          finished = true;
          fb.className = "q-fb bad";
          fb.textContent = "✕ Level failed (3 illegal stacking attempts): disc D" + movingDisc + " cannot sit on smaller disc D" + topDest + ". Click Reset Level to retry.";
        } else {
          fb.className = "q-fb hint";
          fb.textContent = "✕ Illegal move (" + mistakes + "/3): D" + movingDisc + " is heavier than D" + topDest + "! Remember smaller discs must always sit above larger ones.";
        }
        render();
        return;
      }

      srcStack.pop();
      dstStack.push(movingDisc);
      moves += 1;
      selectedPeg = null;

      if (pegs[2].length === lv.n) {
        finished = true;
        var stars = moves <= lv.par ? 3 : 2;
        fb.className = "q-fb ok";
        fb.textContent = "✓ Level " + (lvIdx + 1) + " solved in " + moves + " moves (minimum 2ⁿ - 1 = " + lv.par + ")! Earned " + stars + "/3 stars.";
        if (global.DSACore) global.DSACore.saveGameLevel(7, "w7-hanoi", lvIdx + 1, moves);
      } else if (moves >= lv.limit) {
        finished = true;
        fb.className = "q-fb bad";
        fb.textContent = "✕ Move budget exceeded (" + moves + " >= " + lv.limit + ") before completing Peg C! Reset Level and follow the recursive split (move top n-1 to buffer first).";
      } else {
        fb.className = "q-fb hint";
        fb.textContent = "Moved D" + movingDisc + " to Peg " + ["A", "B", "C"][pi] + " (move " + moves + ").";
      }
      render();
    }

    function startLevel(idx) {
      lvIdx = idx;
      var n = levels[idx].n;
      pegs = [[], [], []];
      for (var d = n; d >= 1; d--) pegs[0].push(d);
      selectedPeg = null;
      moves = 0;
      mistakes = 0;
      finished = false;
      fb.className = "q-fb hint";
      fb.textContent = "Level " + (idx + 1) + ": move all " + n + " discs to Peg C in at most " + levels[idx].limit + " moves (par = " + levels[idx].par + ").";
      render();
    }

    startLevel(allowed[0]);
  }

  /* --------------------------------------------------------------------------
     Game 2: Be the Partition (Lomuto Algorithm Role-Play)
     -------------------------------------------------------------------------- */
  function initPartition(host) {
    var levels = [
      { arr: [35, 14, 42, 25], label: "Level 1 (4 readings · pivot 25)" },
      { arr: [48, 19, 36, 12, 30], label: "Level 2 (5 readings · pivot 30)" },
      { arr: [55, 22, 61, 18, 40, 33], label: "Level 3 (6 readings · pivot 33)" }
    ];
    var lvIdx = 0;
    var a = [];
    var pivot = 0;
    var iIdx = -1;
    var jIdx = 0;
    var swaps = 0;
    var mistakes = 0;
    var done = false;

    host.innerHTML = "";
    host.classList.add("game-box");

    var head = el("div", "viz-head");
    head.appendChild(el("h3", "viz-title", "Game 2 · Be the Partition (Lomuto Scan & Boundary i)"));
    var stats = el("div", "viz-counters");
    head.appendChild(stats);
    host.appendChild(head);

    var rawLv = host.getAttribute("data-levels");
    var allowed = levels.map(function (_lv, idx) { return idx; });
    if (rawLv) {
      var parsed = rawLv.split(",").map(function (s) { return Number(s.trim()) - 1; }).filter(function (i) { return i >= 0 && i < levels.length; });
      if (parsed.length) allowed = parsed;
    }

    var lvlBar = el("div", "game-levels");
    var lvlBtns = [];
    levels.forEach(function (lv, idx) {
      var b = el("button", "", lv.label);
      b.type = "button";
      b.addEventListener("click", function () { startLevel(idx); });
      lvlBtns.push(b);
      if (allowed.indexOf(idx) !== -1) lvlBar.appendChild(b);
    });
    if (allowed.length === 1) {
      var chip = el("span", "chip chip-accent", "Challenge " + levels[allowed[0]].label + " (Optional)");
      lvlBar.innerHTML = "";
      lvlBar.appendChild(chip);
    }
    host.appendChild(lvlBar);

    var svgWrap = el("div", "viz-stage");
    svgWrap.style.marginTop = "0.5rem";
    var svg = svgEl("svg", { viewBox: "0 0 600 130", role: "img", "aria-label": "Lomuto partition array and pointers" });
    var strip = global.DSAViz.createArrayStrip(svg, { x: 40, y: 42, width: 520, cellH: 44, showIndices: true });
    svgWrap.appendChild(svg);
    host.appendChild(svgWrap);

    var controls = el("div", "btn-row");
    controls.style.marginTop = "0.55rem";
    var btnSwap = el("button", "btn btn-secondary", "a[j] <= pivot: Advance i & Swap");
    btnSwap.setAttribute("data-action", "part-swap");
    var btnSkip = el("button", "btn btn-secondary", "a[j] > pivot: Keep & Advance j");
    btnSkip.setAttribute("data-action", "part-skip");
    var btnPlace = el("button", "btn", "j done: Place Pivot at a[i + 1]");
    btnPlace.setAttribute("data-action", "part-place");
    var btnReset = el("button", "btn btn-ghost", "↺ Reset Level");
    [btnSwap, btnSkip, btnPlace, btnReset].forEach(function (b) { b.type = "button"; });
    btnSwap.addEventListener("click", function () { act("swap"); });
    btnSkip.addEventListener("click", function () { act("skip"); });
    btnPlace.addEventListener("click", function () { act("place"); });
    btnReset.addEventListener("click", function () { startLevel(lvIdx); });
    controls.append(btnSwap, btnSkip, btnPlace, btnReset);
    host.appendChild(controls);

    var fb = el("div", "q-fb hint");
    host.appendChild(fb);

    function render() {
      lvlBtns.forEach(function (b, idx) { b.setAttribute("aria-pressed", String(idx === lvIdx)); });
      var high = a.length - 1;
      [btnSwap, btnSkip, btnPlace].forEach(function (b) { b.disabled = done; });
      stats.innerHTML = "";
      stats.append(
        el("span", "viz-stat", "pivot: " + pivot),
        el("span", "viz-stat", "i: " + iIdx),
        el("span", "viz-stat", "j: " + jIdx + " / " + high),
        el("span", "viz-stat", "Mistakes: " + mistakes + " / 3")
      );

      var roles = {};
      for (var k = 0; k < a.length; k++) {
        if (done) {
          roles[k] = k === iIdx + 1 ? "pivot" : "done";
        } else if (k === high) {
          roles[k] = "pivot";
        } else if (k <= iIdx) {
          roles[k] = "done";
        } else if (k === jIdx) {
          roles[k] = "compare";
        } else {
          roles[k] = "neutral";
        }
      }
      var ptrs = {};
      if (!done) {
        if (iIdx >= 0) ptrs.i = iIdx;
        if (jIdx < high) ptrs.j = jIdx;
        ptrs.pivot = high;
      } else {
        ptrs.p = iIdx + 1;
      }
      strip.update(a, { roles: roles, pointers: ptrs });
    }

    function fail(msg) {
      mistakes += 1;
      if (mistakes >= 3) {
        done = true;
        fb.className = "q-fb bad";
        fb.textContent = "✕ Level failed (3 mistakes): " + msg + " Click Reset Level to try again.";
      } else {
        fb.className = "q-fb hint";
        fb.textContent = "✕ Mistake (" + mistakes + "/3): " + msg;
      }
      render();
    }

    function act(kind) {
      if (done) return;
      var high = a.length - 1;
      if (jIdx < high) {
        if (kind === "place") {
          fail("Scan j must finish checking all items up to index " + (high - 1) + " before placing the pivot!");
          return;
        }
        var shouldSwap = a[jIdx] <= pivot;
        if (kind === "swap" && !shouldSwap) {
          fail("a[" + jIdx + "] = " + a[jIdx] + " is > pivot (" + pivot + "). Leave large items right of boundary i!");
          return;
        }
        if (kind === "skip" && shouldSwap) {
          fail("a[" + jIdx + "] = " + a[jIdx] + " is <= pivot (" + pivot + "). You must advance i and swap it left!");
          return;
        }
        if (shouldSwap) {
          iIdx += 1;
          var t = a[iIdx];
          a[iIdx] = a[jIdx];
          a[jIdx] = t;
          swaps += 1;
          fb.className = "q-fb hint";
          fb.textContent = "✓ Moved " + a[iIdx] + " <= " + pivot + " into <= region (i=" + iIdx + "). Now check next j.";
        } else {
          fb.className = "q-fb hint";
          fb.textContent = "✓ Kept " + a[jIdx] + " > " + pivot + " on the right side (i stays " + iIdx + ").";
        }
        jIdx += 1;
        render();
        return;
      }

      // jIdx === high: only "place" is valid
      if (kind !== "place") {
        fail("All items 0.." + (high - 1) + " are partitioned! Now swap pivot a[" + high + "] into a[i + 1] = a[" + (iIdx + 1) + "].");
        return;
      }
      var finalP = iIdx + 1;
      var tp = a[finalP];
      a[finalP] = a[high];
      a[high] = tp;
      swaps += 1;
      done = true;
      var stars = Math.max(1, 3 - mistakes);
      fb.className = "q-fb ok";
      fb.textContent = "✓ Partition complete! Pivot " + pivot + " landed at final sorted index " + finalP + " (" + swaps + " swaps, " + stars + "/3 stars).";
      if (global.DSACore) global.DSACore.saveGameLevel(7, "w7-partition", lvIdx + 1, swaps);
      render();
    }

    function startLevel(idx) {
      lvIdx = idx;
      a = levels[idx].arr.slice();
      pivot = a[a.length - 1];
      iIdx = -1;
      jIdx = 0;
      swaps = 0;
      mistakes = 0;
      done = false;
      fb.className = "q-fb hint";
      fb.textContent = "Pivot is a[" + (a.length - 1) + "] = " + pivot + ". Inspect a[0] = " + a[0] + " and pick the right Lomuto step.";
      render();
    }

    startLevel(allowed[0]);
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll('[data-game="w7-hanoi"]').forEach(function (hHost) {
      initHanoi(hHost);
    });
    document.querySelectorAll('[data-game="w7-partition"]').forEach(function (pHost) {
      initPartition(pHost);
    });
  });
})(window);
