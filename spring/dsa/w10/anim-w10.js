/* ==========================================================================
   DSA Week 10 — Heaps & Priority Queues Animations (DSAViz.createHeapDualView)
   1. w10-min-heap (insert_sift_up | extract_sift_down)
   2. w10-heapsort (build min-heap then extract_min n times -> ASCENDING out list)
   3. w10-heapq-controller (import heapq with (priority, task_name) tuples)
   All steps verified 1:1 against CPython sys.settrace (lines, vars, aliases).
   ========================================================================== */
(function (global) {
  "use strict";

  function parseNums(raw, minLen, maxLen) {
    var nums = String(raw || "")
      .split(",")
      .map(function (s) { return s.trim(); })
      .filter(Boolean)
      .map(Number);
    if (nums.length < (minLen || 4) || nums.length > (maxLen || 7) || nums.some(function (x) { return !Number.isInteger(x); })) {
      return { ok: false, error: "Enter " + (minLen || 4) + " to " + (maxLen || 7) + " integers separated by commas." };
    }
    return { ok: true, value: nums };
  }

  /* --------------------------------------------------------------------------
     1. w10-min-heap (insert_sift_up | extract_sift_down)
     -------------------------------------------------------------------------- */
  function heapifyArray(arr) {
    var h = [];
    for (var idx = 0; idx < arr.length; idx++) {
      h.push(arr[idx]);
      var i = h.length - 1;
      while (i > 0) {
        var p = Math.floor((i - 1) / 2);
        if (h[i] < h[p]) {
          var t = h[i]; h[i] = h[p]; h[p] = t;
          i = p;
        } else {
          break;
        }
      }
    }
    return h;
  }

  function getHeapCode(inp, mode) {
    var arr = Array.isArray(inp) ? inp.slice() : [30, 20, 40, 10];
    if (mode === "extract_sift_down") {
      var hInit = heapifyArray(arr);
      return [
        "h = [" + hInit.join(", ") + "]",
        "min_val = h[0]",
        "last = h.pop()",
        "if len(h) > 0:",
        "    h[0] = last",
        "    i = 0",
        "    done = False",
        "    while not done:",
        "        left = 2 * i + 1",
        "        right = 2 * i + 2",
        "        best = i",
        "        if left < len(h) and h[left] < h[best]:",
        "            best = left",
        "        if right < len(h) and h[right] < h[best]:",
        "            best = right",
        "        if best != i:",
        "            tmp = h[i]",
        "            h[i] = h[best]",
        "            h[best] = tmp",
        "            i = best",
        "        else:",
        "            done = True",
        "print(min_val, h)"
      ];
    }
    return [
      "h = []",
      "for k in [" + arr.join(", ") + "]:",
      "    h.append(k)",
      "    i = len(h) - 1",
      "    p = (i - 1) // 2",
      "    while i > 0 and h[i] < h[p]:",
      "        tmp = h[i]",
      "        h[i] = h[p]",
      "        h[p] = tmp",
      "        i = p",
      "        p = (i - 1) // 2",
      "print(h)"
    ];
  }

  function buildHeapTrace(origArr, mode) {
    var arr = (Array.isArray(origArr) ? origArr : [30, 20, 40, 10]).slice(0, 7);
    var steps = [];
    var swaps = 0;

    if (mode === "extract_sift_down") {
      var h = heapifyArray(arr);
      var minVal = undefined, last = undefined, iVal = undefined, doneFlag = undefined;
      var lVal = undefined, rVal = undefined, bestVal = undefined, tmpVal = undefined;
      var snapDown = function (line, caption, roles, ptrs, pred) {
        var vars = { h: h.slice() };
        var aliases = { h: "h1" };
        if (minVal !== undefined) vars.min_val = minVal;
        if (last !== undefined) vars.last = last;
        if (iVal !== undefined) vars.i = iVal;
        if (doneFlag !== undefined) vars.done = doneFlag;
        if (lVal !== undefined) vars.left = lVal;
        if (rVal !== undefined) vars.right = rVal;
        if (bestVal !== undefined) vars.best = bestVal;
        if (tmpVal !== undefined) vars.tmp = tmpVal;
        steps.push({
          line: line, scope: "<module>", vars: vars, aliases: aliases,
          counters: { Size: h.length, Swaps: swaps, Steps: steps.length + 1 },
          caption: caption, predict: pred || null,
          view: { items: h.slice(), roles: roles || {}, pointers: ptrs || [], banner: "Extract-Min + Sift-Down" }
        });
      };

      snapDown(1, "Line 1 starts with valid min-heap h = [" + h.join(", ") + "].", { 0: "active" }, [{ name: "root", idx: 0 }]);
      minVal = h[0];
      snapDown(2, "Line 2 saves smallest root priority min_val = " + minVal + ".", { 0: "done" });
      last = h.pop();
      snapDown(3, "Line 3 pops rightmost bottom leaf last = " + last + " (keeps tree complete!).");
      snapDown(4, "Line 4 checks len(h) > 0 -> " + (h.length > 0 ? "True." : "False."));
      if (h.length > 0) {
        h[0] = last;
        snapDown(5, "Line 5 puts last = " + last + " temporarily into root h[0].", { 0: "move" }, [{ name: "i=0", idx: 0 }]);
        iVal = 0;
        snapDown(6, "Line 6 initializes index i = 0.", { 0: "active" }, [{ name: "i", idx: 0 }]);
        doneFlag = false;
        snapDown(7, "Line 7 initializes done = False.");
        var predShown = false;
        while (!doneFlag) {
          snapDown(8, "Line 8 checks while not done -> True.");
          lVal = 2 * iVal + 1;
          snapDown(9, "Line 9 computes left child index 2 * " + iVal + " + 1 = " + lVal + ".", { [iVal]: "active" }, [{ name: "i", idx: iVal }, lVal < h.length ? { name: "left", idx: lVal, color: "var(--sem-compare)" } : null].filter(Boolean));
          rVal = 2 * iVal + 2;
          snapDown(10, "Line 10 computes right child index 2 * " + iVal + " + 2 = " + rVal + ".", { [iVal]: "active" }, [{ name: "i", idx: iVal }, lVal < h.length ? { name: "left", idx: lVal, color: "var(--sem-compare)" } : null, rVal < h.length ? { name: "right", idx: rVal, color: "var(--sem-compare)" } : null].filter(Boolean));
          bestVal = iVal;
          snapDown(11, "Line 11 sets best = i = " + bestVal + ".");
          var lSmaller = lVal < h.length && h[lVal] < h[bestVal];
          snapDown(12, "Line 12 checks left (" + lVal + ") in bounds and smaller -> " + (lSmaller ? "True" : "False") + ".", lVal < h.length ? { [iVal]: "active", [lVal]: "compare" } : { [iVal]: "active" });
          if (lSmaller) {
            bestVal = lVal;
            snapDown(13, "Line 13 updates best = " + bestVal + " (value " + h[bestVal] + ").", { [bestVal]: "compare" });
          }
          var rSmaller = rVal < h.length && h[rVal] < h[bestVal];
          snapDown(14, "Line 14 checks right (" + rVal + ") in bounds and smaller -> " + (rSmaller ? "True" : "False") + ".", rVal < h.length ? { [bestVal]: "compare", [rVal]: "compare" } : {});
          if (rSmaller) {
            bestVal = rVal;
            snapDown(15, "Line 15 updates best = " + bestVal + " (smaller child value " + h[bestVal] + ").", { [bestVal]: "compare" });
          }
          var needSwap = bestVal !== iVal;
          var pObj = (!predShown && needSwap) ? {
            prompt: "Parent h[" + iVal + "] = " + h[iVal] + " is larger than smallest child h[" + bestVal + "] = " + h[bestVal] + ". Which swap repairs the min-heap?",
            options: ["Swap h[" + iVal + "] with the SMALLER child h[" + bestVal + "] (" + h[bestVal] + ")", "Always swap with left child regardless of right child"],
            answer: 0,
            explain: "Swapping with the SMALLER child ensures the new parent is <= BOTH children!"
          } : null;
          if (pObj) predShown = true;
          snapDown(16, "Line 16 checks best != i (" + bestVal + " != " + iVal + ") -> " + (needSwap ? "True (sift down!)" : "False (heap valid!)") + ".", needSwap ? { [iVal]: "swap", [bestVal]: "swap" } : { [iVal]: "done" }, [], pObj);
          if (needSwap) {
            tmpVal = h[iVal];
            snapDown(17, "Line 17 saves tmp = h[" + iVal + "] = " + tmpVal + ".", { [iVal]: "swap", [bestVal]: "swap" });
            h[iVal] = h[bestVal];
            snapDown(18, "Line 18 moves smaller child up: h[" + iVal + "] = " + h[iVal] + ".", { [iVal]: "swap", [bestVal]: "swap" });
            h[bestVal] = tmpVal;
            swaps += 1;
            snapDown(19, "Line 19 moves h[" + bestVal + "] = " + tmpVal + " down.", { [iVal]: "done", [bestVal]: "swap" });
            iVal = bestVal;
            snapDown(20, "Line 20 advances i = " + iVal + " to continue sifting down.", { [iVal]: "active" }, [{ name: "i", idx: iVal }]);
          } else {
            doneFlag = true;
            snapDown(22, "Line 22 sets done = True — min-heap property restored!", { [iVal]: "done" });
          }
        }
        snapDown(8, "Line 8 while condition is False.");
      }
      snapDown(23, "Line 23 prints extracted min_val=" + minVal + " and repaired heap [" + h.join(", ") + "].");
      return steps;
    }

    // Mode: insert_sift_up
    var hUp = [];
    var hUpBound = false;
    var kVal = undefined, iUp = undefined, pUp = undefined, tmpUp = undefined;
    var snapUp = function (line, caption, roles, ptrs, pred) {
      var vars = {};
      var aliases = {};
      if (hUpBound) { vars.h = hUp.slice(); aliases.h = "h1"; }
      if (kVal !== undefined) vars.k = kVal;
      if (iUp !== undefined) vars.i = iUp;
      if (pUp !== undefined) vars.p = pUp;
      if (tmpUp !== undefined) vars.tmp = tmpUp;
      steps.push({
        line: line, scope: "<module>", vars: vars, aliases: aliases,
        counters: { Size: hUp.length, Swaps: swaps, Steps: steps.length + 1 },
        caption: caption, predict: pred || null,
        view: { items: hUp.slice(), roles: roles || {}, pointers: ptrs || [], banner: "Insert & Sift-Up: p = (i - 1) // 2" }
      });
    };

    hUpBound = true;
    snapUp(1, "Line 1 starts empty heap list h = [].");
    var upPredShown = false;
    for (var ki = 0; ki < arr.length; ki++) {
      kVal = arr[ki];
      snapUp(2, "Line 2 picks next priority k = " + kVal + ".");
      hUp.push(kVal);
      var newIdx = hUp.length - 1;
      snapUp(3, "Line 3 appends " + kVal + " at the bottom-right complete position [" + newIdx + "].", { [newIdx]: "move" });
      iUp = newIdx;
      snapUp(4, "Line 4 sets i = " + iUp + ".", { [iUp]: "active" }, [{ name: "i", idx: iUp }]);
      pUp = Math.floor((iUp - 1) / 2);
      snapUp(5, "Line 5 computes parent index p = (" + iUp + " - 1) // 2 = " + pUp + ".", { [iUp]: "active" }, [{ name: "i", idx: iUp }, pUp >= 0 ? { name: "p", idx: pUp, color: "var(--sem-compare)" } : null].filter(Boolean));
      while (iUp > 0 && hUp[iUp] < hUp[pUp]) {
        var pred = (!upPredShown) ? {
          prompt: "New priority h[" + iUp + "] = " + hUp[iUp] + " < parent h[" + pUp + "] = " + hUp[pUp] + "! What must happen next?",
          options: ["Swap h[" + iUp + "] with parent h[" + pUp + "] (sift up toward root)", "Insert stops here because parent is larger"],
          answer: 0,
          explain: "A min-heap requires parent <= child; whenever child < parent, swap them and step i = p."
        } : null;
        if (pred) upPredShown = true;
        snapUp(6, "Line 6 sees i > 0 and h[" + iUp + "] (" + hUp[iUp] + ") < h[" + pUp + "] (" + hUp[pUp] + ") -> True (swap up!).", { [iUp]: "compare", [pUp]: "compare" }, [{ name: "i", idx: iUp }, { name: "p", idx: pUp, color: "var(--sem-compare)" }], pred);
        tmpUp = hUp[iUp];
        snapUp(7, "Line 7 saves tmp = h[" + iUp + "] = " + tmpUp + ".", { [iUp]: "swap", [pUp]: "swap" });
        hUp[iUp] = hUp[pUp];
        snapUp(8, "Line 8 shifts parent down: h[" + iUp + "] = " + hUp[iUp] + ".", { [iUp]: "swap", [pUp]: "swap" });
        hUp[pUp] = tmpUp;
        swaps += 1;
        snapUp(9, "Line 9 promotes tmp up: h[" + pUp + "] = " + tmpUp + ".", { [pUp]: "swap", [iUp]: "done" });
        iUp = pUp;
        snapUp(10, "Line 10 updates i = p = " + iUp + ".", { [iUp]: "active" }, [{ name: "i", idx: iUp }]);
        pUp = Math.floor((iUp - 1) / 2);
        snapUp(11, "Line 11 updates parent p = (" + iUp + " - 1) // 2 = " + pUp + ".", { [iUp]: "active" }, [{ name: "i", idx: iUp }, pUp >= 0 ? { name: "p", idx: pUp, color: "var(--sem-compare)" } : null].filter(Boolean));
      }
      snapUp(6, "Line 6 loop stops (" + (iUp === 0 ? "reached root i = 0" : "h[" + iUp + "] >= h[" + pUp + "]") + ") — heap valid!", { [iUp]: "done" });
    }
    snapUp(2, "Line 2 finishes all insertions.");
    snapUp(12, "Line 12 prints final min-heap [" + hUp.join(", ") + "].");
    return steps;
  }

  /* --------------------------------------------------------------------------
     2. w10-heapsort (Ascending Heapsort via extract_min n times into out!)
     -------------------------------------------------------------------------- */
  function getHeapsortCode(inp) {
    var arr = Array.isArray(inp) ? inp.slice() : [35, 12, 48, 20, 8];
    return [
      "nums = [" + arr.join(", ") + "]",
      "h = []",
      "for k in nums:",
      "    h.append(k)",
      "    i = len(h) - 1",
      "    while i > 0 and h[i] < h[(i - 1) // 2]:",
      "        p = (i - 1) // 2",
      "        tmp = h[i]",
      "        h[i] = h[p]",
      "        h[p] = tmp",
      "        i = p",
      "out = []",
      "while len(h) > 0:",
      "    out.append(h[0])",
      "    last = h.pop()",
      "    if len(h) > 0:",
      "        h[0] = last",
      "        i = 0",
      "        done = False",
      "        while not done:",
      "            best = i",
      "            l = 2 * i + 1",
      "            r = 2 * i + 2",
      "            if l < len(h) and h[l] < h[best]:",
      "                best = l",
      "            if r < len(h) and h[r] < h[best]:",
      "                best = r",
      "            if best != i:",
      "                tmp = h[i]",
      "                h[i] = h[best]",
      "                h[best] = tmp",
      "                i = best",
      "            else:",
      "                done = True",
      "print(out)"
    ];
  }

  function buildHeapsortTrace(origArr) {
    var nums = (Array.isArray(origArr) ? origArr : [35, 12, 48, 20, 8]).slice(0, 6);
    var steps = [];
    var h = [];
    var out = undefined;
    var hBound = false, numsBound = false;
    var kVal = undefined, iVal = undefined, pVal = undefined, tmpVal = undefined;
    var lastVal = undefined, doneFlag = undefined, bestVal = undefined, lVal = undefined, rVal = undefined;

    function snap(line, caption, roles, pred) {
      var vars = {};
      var aliases = {};
      if (numsBound) { vars.nums = nums.slice(); aliases.nums = "nums1"; }
      if (hBound) { vars.h = h.slice(); aliases.h = "h1"; }
      if (kVal !== undefined) vars.k = kVal;
      if (iVal !== undefined) vars.i = iVal;
      if (pVal !== undefined) vars.p = pVal;
      if (tmpVal !== undefined) vars.tmp = tmpVal;
      if (out !== undefined) { vars.out = out.slice(); aliases.out = "out1"; }
      if (lastVal !== undefined) vars.last = lastVal;
      if (doneFlag !== undefined) vars.done = doneFlag;
      if (bestVal !== undefined) vars.best = bestVal;
      if (lVal !== undefined) vars.l = lVal;
      if (rVal !== undefined) vars.r = rVal;
      steps.push({
        line: line, scope: "<module>", vars: vars, aliases: aliases,
        counters: { Heap: h.length, Sorted: out ? out.length : 0, Steps: steps.length + 1 },
        caption: caption, predict: pred || null,
        view: {
          items: h.slice(),
          roles: roles || {},
          pointers: (iVal != null && iVal >= 0 && iVal < h.length) ? [{ name: "i", idx: iVal }] : [],
          out: out ? out.slice() : undefined,
          banner: "Min-Heap Extract Sort -> Ascending"
        }
      });
    }

    numsBound = true;
    snap(1, "Line 1 loads unsorted telemetry readings nums = [" + nums.join(", ") + "].");
    hBound = true;
    snap(2, "Line 2 starts empty min-heap h = [].");
    for (var ni = 0; ni < nums.length; ni++) {
      kVal = nums[ni];
      snap(3, "Line 3 pushes k = " + kVal + " into min-heap.");
      h.push(kVal);
      snap(4, "Line 4 appends " + kVal + " at leaf index " + (h.length - 1) + ".", { [h.length - 1]: "move" });
      iVal = h.length - 1;
      snap(5, "Line 5 sets i = " + iVal + ".");
      while (iVal > 0 && h[iVal] < h[Math.floor((iVal - 1) / 2)]) {
        snap(6, "Line 6 sees h[" + iVal + "] < parent -> sift up.", { [iVal]: "compare" });
        pVal = Math.floor((iVal - 1) / 2);
        snap(7, "Line 7 sets p = " + pVal + ".");
        tmpVal = h[iVal];
        snap(8, "Line 8 sets tmp = " + tmpVal + ".");
        h[iVal] = h[pVal];
        snap(9, "Line 9 sets h[" + iVal + "] = " + h[iVal] + ".");
        h[pVal] = tmpVal;
        snap(10, "Line 10 puts " + tmpVal + " at parent index " + pVal + ".", { [pVal]: "swap" });
        iVal = pVal;
        snap(11, "Line 11 steps i = " + iVal + ".");
      }
      snap(6, "Line 6 finishes sift-up for " + kVal + ".");
    }
    snap(3, "Line 3 completes building min-heap [" + h.join(", ") + "].");

    out = [];
    snap(12, "Line 12 creates empty sorted result list out = [].", { 0: "done" }, {
      prompt: "We built a min-heap h. Repeatedly extracting the root h[0] n times fills `out` in which order?",
      options: ["Ascending order (smallest first -> largest last)", "Descending order (largest first)"],
      answer: 0,
      explain: "extract_min always pops the smallest remaining value, so appending to `out` builds ascending order!"
    });

    while (h.length > 0) {
      snap(13, "Line 13 checks len(h) > 0 -> True (" + h.length + " remaining).");
      out.push(h[0]);
      snap(14, "Line 14 appends minimum root " + h[0] + " to out -> [" + out.join(", ") + "].", { 0: "done" });
      lastVal = h.pop();
      snap(15, "Line 15 pops last element " + lastVal + ".");
      snap(16, "Line 16 checks len(h) > 0 -> " + (h.length > 0 ? "True." : "False."));
      if (h.length > 0) {
        h[0] = lastVal;
        snap(17, "Line 17 moves " + lastVal + " to root h[0].", { 0: "move" });
        iVal = 0;
        snap(18, "Line 18 resets i = 0.");
        doneFlag = false;
        snap(19, "Line 19 sets done = False.");
        while (!doneFlag) {
          snap(20, "Line 20 enters sift-down loop.");
          bestVal = iVal;
          snap(21, "Line 21 sets best = " + bestVal + ".");
          lVal = 2 * iVal + 1;
          snap(22, "Line 22 computes l = " + lVal + ".");
          rVal = 2 * iVal + 2;
          snap(23, "Line 23 computes r = " + rVal + ".");
          var cl = lVal < h.length && h[lVal] < h[bestVal];
          snap(24, "Line 24 tests left child smaller -> " + (cl ? "True" : "False") + ".");
          if (cl) { bestVal = lVal; snap(25, "Line 25 sets best = " + bestVal + "."); }
          var cr = rVal < h.length && h[rVal] < h[bestVal];
          snap(26, "Line 26 tests right child smaller -> " + (cr ? "True" : "False") + ".");
          if (cr) { bestVal = rVal; snap(27, "Line 27 sets best = " + bestVal + "."); }
          var sw = bestVal !== iVal;
          snap(28, "Line 28 tests best != i -> " + (sw ? "True" : "False") + ".");
          if (sw) {
            tmpVal = h[iVal]; snap(29, "Line 29 saves tmp = " + tmpVal + ".");
            h[iVal] = h[bestVal]; snap(30, "Line 30 lifts smaller child to h[" + iVal + "].");
            h[bestVal] = tmpVal; snap(31, "Line 31 lowers " + tmpVal + " to h[" + bestVal + "].", { [bestVal]: "swap" });
            iVal = bestVal; snap(32, "Line 32 steps i = " + iVal + ".");
          } else {
            doneFlag = true;
            snap(34, "Line 34 sets done = True.");
          }
        }
        snap(20, "Line 20 exits sift-down.");
      }
    }
    snap(13, "Line 13 sees len(h) == 0 -> all elements sorted!");
    snap(35, "Line 35 prints ascending sorted out = [" + out.join(", ") + "].");
    return steps;
  }

  /* --------------------------------------------------------------------------
     3. w10-heapq-controller (import heapq with (priority, task_name) tuples)
     -------------------------------------------------------------------------- */
  function parsePairs(raw) {
    var segs = String(raw || "").split(",").map(function (s) { return s.trim(); }).filter(Boolean);
    if (segs.length < 3 || segs.length > 5) {
      return { ok: false, error: "Enter 3 to 5 prio:NAME pairs, e.g. 3:TEMP, 1:ESTOP, 4:FAN, 2:TORQ" };
    }
    var out = [];
    for (var i = 0; i < segs.length; i++) {
      var pts = segs[i].split(":");
      if (pts.length !== 2) return { ok: false, error: "Each entry must be integer:TAG (e.g. 1:ESTOP)" };
      var p = Number(pts[0].trim());
      var tag = pts[1].trim().replace(/['"]/g, "");
      if (!Number.isInteger(p) || !tag) return { ok: false, error: "Invalid priority or tag in " + segs[i] };
      out.push([p, tag]);
    }
    return { ok: true, value: out };
  }

  function cmpPair(a, b) {
    if (a[0] !== b[0]) return a[0] - b[0];
    return a[1] < b[1] ? -1 : (a[1] > b[1] ? 1 : 0);
  }

  function jsHeappush(pq, item) {
    pq.push(item);
    var pos = pq.length - 1;
    while (pos > 0) {
      var parentpos = (pos - 1) >> 1;
      if (cmpPair(pq[pos], pq[parentpos]) < 0) {
        var tmp = pq[pos]; pq[pos] = pq[parentpos]; pq[parentpos] = tmp;
        pos = parentpos;
      } else {
        break;
      }
    }
  }

  function jsHeappop(pq) {
    var last = pq.pop();
    if (pq.length === 0) return last;
    var ret = pq[0];
    pq[0] = last;
    var pos = 0;
    var endpos = pq.length;
    var startpos = 0;
    var newitem = pq[0];
    var childpos = 2 * pos + 1;
    while (childpos < endpos) {
      var rightpos = childpos + 1;
      if (rightpos < endpos && cmpPair(pq[childpos], pq[rightpos]) >= 0) {
        childpos = rightpos;
      }
      pq[pos] = pq[childpos];
      pos = childpos;
      childpos = 2 * pos + 1;
    }
    pq[pos] = newitem;
    while (pos > startpos) {
      var parentpos = (pos - 1) >> 1;
      var parent = pq[parentpos];
      if (cmpPair(newitem, parent) < 0) {
        pq[pos] = parent;
        pos = parentpos;
        continue;
      }
      break;
    }
    pq[pos] = newitem;
    return ret;
  }

  function getHeapqCode(pairs) {
    var arr = Array.isArray(pairs) ? pairs : [[3, "TEMP"], [1, "ESTOP"], [4, "FAN"], [2, "TORQ"]];
    var lit = arr.map(function (p) { return "(" + p[0] + ", \"" + p[1] + "\")"; }).join(", ");
    return [
      "import heapq",
      "alarms = [" + lit + "]",
      "pq = []",
      "for item in alarms:",
      "    heapq.heappush(pq, item)",
      "dispatched = []",
      "while len(pq) > 0:",
      "    top = heapq.heappop(pq)",
      "    dispatched.append(top)",
      "print(dispatched)"
    ];
  }

  function buildHeapqTrace(origPairs) {
    var alarms = (Array.isArray(origPairs) ? origPairs : [[3, "TEMP"], [1, "ESTOP"], [4, "FAN"], [2, "TORQ"]]).map(function (p) { return [p[0], p[1]]; });
    var steps = [];
    var alarmsBound = false, pqBound = false, dispatchedBound = false;
    var pq = [];
    var dispatched = [];
    var itemVal = undefined, topVal = undefined;

    function clonePairs(a) { return a.map(function (x) { return [x[0], x[1]]; }); }

    function snap(line, caption, roles, pred) {
      var vars = {};
      var aliases = {};
      if (alarmsBound) { vars.alarms = clonePairs(alarms); aliases.alarms = "al1"; }
      if (pqBound) { vars.pq = clonePairs(pq); aliases.pq = "pq1"; }
      if (itemVal !== undefined) vars.item = itemVal.slice();
      if (dispatchedBound) { vars.dispatched = clonePairs(dispatched); aliases.dispatched = "d1"; }
      if (topVal !== undefined) vars.top = topVal.slice();
      steps.push({
        line: line, scope: "<module>", vars: vars, aliases: aliases,
        counters: { Queued: pq.length, Dispatched: dispatched.length, Steps: steps.length + 1 },
        caption: caption, predict: pred || null,
        view: {
          items: pq.map(function (x) { return x[0] + ":" + x[1]; }),
          roles: roles || {},
          pointers: pq.length > 0 ? [{ name: "min", idx: 0, color: "var(--sem-done)" }] : [],
          out: dispatchedBound ? dispatched.map(function (x) { return x[0] + ":" + x[1]; }) : undefined,
          banner: "import heapq — (priority, task_name)"
        }
      });
    }

    snap(1, "Line 1 imports Python's C-accelerated stdlib heapq module.");
    alarmsBound = true;
    snap(2, "Line 2 prepares alarm tuples (smaller number = higher urgency!).");
    pqBound = true;
    snap(3, "Line 3 starts empty heap list pq = [].");
    for (var ai = 0; ai < alarms.length; ai++) {
      itemVal = alarms[ai].slice();
      snap(4, "Line 4 selects alarm " + itemVal[0] + ":" + itemVal[1] + ".");
      jsHeappush(pq, itemVal.slice());
      snap(5, "Line 5 runs heapq.heappush(pq, (" + itemVal[0] + ", '" + itemVal[1] + "')) -> pq[0] = " + pq[0][0] + ":" + pq[0][1] + ".", { 0: "active" });
    }
    snap(4, "Line 4 finishes queueing all alarms.");
    dispatchedBound = true;
    snap(6, "Line 6 creates dispatched = [].", { 0: "done" }, {
      prompt: "pq holds " + pq.length + " alarm tuples. What does heapq.heappop(pq) remove and return NEXT?",
      options: ["The tuple at pq[0] (" + pq[0][0] + ":" + pq[0][1] + "), preserving min-heap order in O(log n)", "The tuple inserted most recently (" + itemVal[0] + ":" + itemVal[1] + ")"],
      answer: 0,
      explain: "A priority queue pops strictly by lowest tuple priority (pq[0]), NOT by insertion time!"
    });
    while (pq.length > 0) {
      snap(7, "Line 7 checks len(pq) > 0 -> True (" + pq.length + " queued).");
      topVal = jsHeappop(pq);
      snap(8, "Line 8 pops highest-priority alarm (" + topVal[0] + ", '" + topVal[1] + "').", pq.length > 0 ? { 0: "active" } : {});
      dispatched.push(topVal.slice());
      snap(9, "Line 9 appends (" + topVal[0] + ", '" + topVal[1] + "') to dispatched list.");
    }
    snap(7, "Line 7 queue empty -> loop finishes.");
    snap(10, "Line 10 prints all dispatched alarms in strict priority order.");
    return steps;
  }

  var ANIMS = [
    {
      id: "w10-min-heap",
      title: "1. Binary Min-Heap Tree + List Moving Together (Sift-Up & Sift-Down)",
      roles: ["neutral", "active", "compare", "swap", "done", "move"],
      modes: [
        { id: "insert_sift_up", label: "Insert & Sift-Up" },
        { id: "extract_sift_down", label: "Extract-Min & Sift-Down" }
      ],
      defaultInputText: "30, 20, 40, 10",
      defaultInput: [30, 20, 40, 10],
      defaultValue: [30, 20, 40, 10],
      inputPlaceholder: "4 to 7 integers separated by commas",
      getCode: getHeapCode,
      parseInput: function (s) { return parseNums(s, 4, 7); },
      randomInput: function (_m, rng) {
        var r = rng || Math.random;
        var len = 4 + Math.floor(r() * 3);
        var a = [];
        while (a.length < len) {
          var v = 5 + Math.floor(r() * 85);
          if (a.indexOf(v) === -1) a.push(v);
        }
        return { text: a.join(", "), value: a };
      },
      buildFrames: buildHeapTrace,
      initStage: function (stage) {
        var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("viewBox", "0 0 600 250");
        stage.appendChild(svg);
        return { hv: global.DSAViz.createHeapDualView(svg, { width: 600, treeTopY: 40, dy: 46, listY: 192 }) };
      },
      updateStage: function (api, frame) {
        api.hv.update(frame.view);
      }
    },
    {
      id: "w10-heapsort",
      title: "2. Heapsort (Build Min-Heap, Then extract_min n Times Into New Ascending List)",
      roles: ["neutral", "active", "compare", "swap", "done", "move"],
      defaultInputText: "35, 12, 48, 20, 8",
      defaultInput: [35, 12, 48, 20, 8],
      defaultValue: [35, 12, 48, 20, 8],
      inputPlaceholder: "4 to 6 integers separated by commas",
      getCode: getHeapsortCode,
      parseInput: function (s) { return parseNums(s, 4, 6); },
      randomInput: function (_m, rng) {
        var r = rng || Math.random;
        var a = [];
        while (a.length < 5) {
          var v = 5 + Math.floor(r() * 75);
          if (a.indexOf(v) === -1) a.push(v);
        }
        return { text: a.join(", "), value: a };
      },
      buildFrames: buildHeapsortTrace,
      initStage: function (stage) {
        var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("viewBox", "0 0 600 278");
        stage.appendChild(svg);
        return { hv: global.DSAViz.createHeapDualView(svg, { width: 600, treeTopY: 38, dy: 42, listY: 174, outY: 242 }) };
      },
      updateStage: function (api, frame) {
        api.hv.update(frame.view);
      }
    },
    {
      id: "w10-heapq-controller",
      title: "3. Machine Controller Scheduler — Python heapq With (priority, task_name) Tuples",
      roles: ["neutral", "active", "done"],
      defaultInputText: "3:TEMP, 1:ESTOP, 4:FAN, 2:TORQ",
      defaultInput: [[3, "TEMP"], [1, "ESTOP"], [4, "FAN"], [2, "TORQ"]],
      defaultValue: [[3, "TEMP"], [1, "ESTOP"], [4, "FAN"], [2, "TORQ"]],
      inputPlaceholder: "3 to 5 prio:NAME items (e.g. 3:TEMP, 1:ESTOP, 2:TORQ)",
      getCode: getHeapqCode,
      parseInput: parsePairs,
      randomInput: function (_m, rng) {
        var r = rng || Math.random;
        var tags = ["TEMP", "ESTOP", "FAN", "TORQ", "IMU"];
        var a = [];
        for (var k = 0; k < 4; k++) {
          a.push([1 + Math.floor(r() * 8), tags[k]]);
        }
        return {
          text: a.map(function (x) { return x[0] + ":" + x[1]; }).join(", "),
          value: a
        };
      },
      buildFrames: buildHeapqTrace,
      initStage: function (stage) {
        var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("viewBox", "0 0 600 272");
        stage.appendChild(svg);
        return { hv: global.DSAViz.createHeapDualView(svg, { width: 600, treeTopY: 40, dy: 44, listY: 174, outY: 240 }) };
      },
      updateStage: function (api, frame) {
        api.hv.update(frame.view);
      }
    }
  ];

  function mountAll() {
    if (!global.DSAViz) return;
    ANIMS.forEach(function (spec) {
      var host = global.document && global.document.querySelector('[data-anim="' + spec.id + '"]');
      if (host) global.DSAViz.mount(host, spec);
    });
  }

  if (typeof global.document !== "undefined") {
    global.document.addEventListener("DOMContentLoaded", mountAll);
  }
  if (typeof module !== "undefined" && module.exports) {
    module.exports = { ANIMATIONS: ANIMS };
  }
})(typeof window !== "undefined" ? window : globalThis);
