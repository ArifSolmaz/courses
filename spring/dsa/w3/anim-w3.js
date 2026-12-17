/* ==========================================================================
   DSA Week 3 — Animations Built on Shared DSAViz Persistent Components
   1. w3-array-memory: Contiguous memory address calculation (O(1) indexing)
   2. w3-shift-ops: Insert vs Delete manual cell shifts (O(n) shifts)
   3. w3-capacity-grow: Capacity doubling intuition (2 -> 4 -> 8 -> 16)
   4. w3-linear-search: Linear scan step by step
   5. w3-binary-search: Binary search with low, mid, high pointers (found/not_found)
   All animations match CPython sys.settrace line-for-line!
   ========================================================================== */
(function (global) {
  "use strict";

  function parseArrTarget(raw, defaultTarget) {
    var txt = String(raw || "").trim();
    var parts = txt.split("|");
    var nums = parts[0].split(",").map(function (s) { return s.trim(); }).filter(Boolean).map(Number);
    if (nums.length < 3 || nums.length > 8 || nums.some(function (x) { return !Number.isInteger(x); })) {
      return { ok: false, error: "Enter 3 to 8 integers, optionally followed by | target." };
    }
    var tgt = defaultTarget;
    if (parts.length > 1 && parts[1].trim() !== "") {
      tgt = Number(parts[1].trim());
      if (!Number.isInteger(tgt)) return { ok: false, error: "Target after | must be an integer." };
    }
    return { ok: true, value: { arr: nums, target: tgt } };
  }

  function parseSortedTarget(raw, mode) {
    var res = parseArrTarget(raw, mode === "not_found" ? 99 : 44);
    if (!res.ok) return res;
    res.value.arr.sort(function (a, b) { return a - b; });
    if (raw.indexOf("|") === -1) {
      res.value.target = mode === "not_found" ? 40 : 44;
      if (mode !== "not_found" && res.value.arr.indexOf(44) === -1) {
        res.value.target = res.value.arr[Math.min(res.value.arr.length - 1, Math.floor(res.value.arr.length * 0.75))];
      }
    }
    return res;
  }

  function parseSlot(raw) {
    var n = Number(String(raw || "").trim());
    if (!Number.isInteger(n) || n < 0 || n > 4) {
      return { ok: false, error: "Enter slot index 0, 1, 2, 3, or 4." };
    }
    return { ok: true, value: n };
  }

  function parseShiftList(raw) {
    var nums = String(raw || "").split(",").map(function (s) { return s.trim(); }).filter(Boolean).map(Number);
    if (nums.length < 3 || nums.length > 6 || nums.some(function (x) { return !Number.isInteger(x); })) {
      return { ok: false, error: "Enter 3 to 6 integers separated by commas." };
    }
    return { ok: true, value: nums };
  }

  /* --------------------------------------------------------------------------
     1. Contiguous Memory & O(1) Indexing
     -------------------------------------------------------------------------- */
  function getMemIdxCode(slot) {
    var s = Number.isInteger(slot) ? slot : 3;
    return [
      "temps = [22, 24, 29, 31, 35]",
      "slot = " + s,
      "byte_addr = 1000 + slot * 8",
      "reading = temps[slot]"
    ];
  }

  function buildMemIdxTrace(slotInp) {
    var temps = [22, 24, 29, 31, 35];
    var slot = Number.isInteger(slotInp) ? slotInp : 3;
    var steps = [];
    var hasTemps = false;
    var hasSlot = false;
    var byteAddr = null;
    var reading = null;

    function snap(line, caption, predict, opts) {
      opts = opts || {};
      var vars = {};
      var aliases = {};
      if (hasTemps) {
        vars.temps = temps.slice();
        aliases.temps = "obj1";
      }
      if (hasSlot) vars.slot = slot;
      if (byteAddr !== null) vars.byte_addr = byteAddr;
      if (reading !== null) vars.reading = reading;
      steps.push({
        line: line,
        scope: "<module>",
        vars: vars,
        aliases: aliases,
        counters: { ArithmeticOps: byteAddr !== null ? 2 : 0, Steps: steps.length + 1 },
        caption: caption,
        predict: predict || null,
        view: {
          temps: hasTemps ? temps.slice() : [],
          slot: hasSlot ? slot : null,
          byteAddr: byteAddr,
          reading: reading,
          roles: opts.roles || {},
          fly: opts.fly || null,
          condBadge: opts.condBadge || null
        }
      });
    }

    hasTemps = true;
    snap(1, "Line 1 places 5 readings side by side in contiguous memory starting at address 1000.");

    hasSlot = true;
    snap(2, "Line 2 chooses index slot = " + slot + ".", {
      prompt: "If each slot uses 8 bytes starting at 1000, what address formula jumps directly to temps[" + slot + "]?",
      options: [
        "1000 + " + slot + " * 8 = " + (1000 + slot * 8) + " (one calculation, O(1))",
        "Scan slots 0 through " + (slot - 1) + " one by one first"
      ],
      answer: 0,
      explain: "Contiguous layout means address = base + slot * 8 computes the exact address directly in O(1)."
    });

    byteAddr = 1000 + slot * 8;
    var r3 = {};
    r3[slot] = "active";
    snap(3, "Line 3 computes exact byte address 1000 + " + slot + " * 8 = " + byteAddr + " in O(1) without scanning earlier slots.", null, {
      roles: r3,
      condBadge: "addr = 1000 + " + slot + "*8 = " + byteAddr
    });

    reading = temps[slot];
    var r4 = {};
    r4[slot] = "done";
    snap(4, "Line 4 reads temps[" + slot + "] = " + reading + " directly from address " + byteAddr + ".", null, {
      roles: r4,
      fly: { fromIdx: slot, varIdx: 2, text: String(reading) }
    });
    return steps;
  }

  /* --------------------------------------------------------------------------
     2. Insert & Delete Shifting Cells (real shift loops under sys.settrace!)
     -------------------------------------------------------------------------- */
  function getShiftCode(vals, mode) {
    var arr = Array.isArray(vals) && vals.length >= 3 ? vals : [10, 20, 30, 40];
    if (mode === "delete") {
      return [
        "arr = [" + arr.join(", ") + "]",
        "idx = 1",
        "for k in range(idx, len(arr) - 1):",
        "    arr[k] = arr[k + 1]",
        "arr.pop()"
      ];
    }
    return [
      "arr = [" + arr.join(", ") + "]",
      "arr.append(0)",
      "idx = 1",
      "for k in range(len(arr) - 1, idx, -1):",
      "    arr[k] = arr[k - 1]",
      "arr[idx] = 99"
    ];
  }

  function buildShiftTrace(vals, mode) {
    var arr = (Array.isArray(vals) && vals.length >= 3 ? vals : [10, 20, 30, 40]).slice();
    var m = mode || "insert";
    var steps = [];
    var shifts = 0;
    var hasArr = false;
    var hasIdx = false;
    var hasK = false;
    var idxVal = 1;
    var kVal = null;

    function snap(line, caption, predict, roles, ptrs, badge) {
      var vars = {};
      var aliases = {};
      if (hasArr) {
        vars.arr = arr.slice();
        aliases.arr = "obj1";
      }
      if (hasIdx) vars.idx = idxVal;
      if (hasK) vars.k = kVal;
      steps.push({
        line: line,
        scope: "<module>",
        vars: vars,
        aliases: aliases,
        counters: { Shifts: shifts, Len: hasArr ? arr.length : 0 },
        caption: caption,
        predict: predict || null,
        view: {
          arr: hasArr ? arr.slice() : [],
          idx: hasIdx ? idxVal : null,
          k: hasK ? kVal : null,
          shifts: shifts,
          roles: roles || {},
          ptrs: ptrs || {},
          condBadge: badge || null
        }
      });
    }

    if (m === "delete") {
      hasArr = true;
      snap(1, "Line 1 starts with list arr = [" + arr.join(", ") + "].");
      hasIdx = true;
      snap(2, "Line 2 marks index idx = 1 for deletion (value " + arr[1] + ").", {
        prompt: "When deleting index 1, which direction must elements [2.." + (arr.length - 1) + "] shift?",
        options: [
          "Left by 1 slot (k from 1 to len-2 takes arr[k + 1])",
          "Right by 1 slot"
        ],
        answer: 0,
        explain: "Deleting a middle cell pulls trailing neighbors left so there is no gap."
      }, { 1: "compare" }, { idx: 1 });

      for (var k = 1; k < arr.length - 1; k++) {
        kVal = k;
        hasK = true;
        var pr = {};
        pr[k] = "active";
        pr[k + 1] = "compare";
        snap(3, "Line 3 moves pointer k = " + k + " to pull arr[" + (k + 1) + "] left.", null, pr, { k: k });
        arr[k] = arr[k + 1];
        shifts += 1;
        var mr = {};
        mr[k] = "move";
        snap(4, "Line 4 copies " + arr[k] + " into slot [" + k + "] (shift #" + shifts + ").", null, mr, { k: k }, "arr[" + k + "] <- arr[" + (k + 1) + "]");
      }
      snap(3, "Line 3 finishes shifting all elements right of idx left by one slot.");
      arr.pop();
      snap(5, "Line 5 pops the duplicate tail cell -> arr = [" + arr.join(", ") + "] after " + shifts + " shifts (O(n)).", null, { 1: "done" }, {}, "pop() dropped tail");
      return steps;
    }

    hasArr = true;
    snap(1, "Line 1 starts with arr = [" + arr.join(", ") + "].");
    arr.push(0);
    snap(2, "Line 2 opens one spare cell at the tail (arr.append(0)) so elements can shift right.", null, { [arr.length - 1]: "active" });
    hasIdx = true;
    snap(3, "Line 3 sets insertion target idx = 1 for value 99.", {
      prompt: "Why does the shift loop count DOWN from index " + (arr.length - 1) + " down to 2?",
      options: [
        "Copying right-to-left prevents overwriting an item before we move it",
        "Python forbids ascending range() inside loops"
      ],
      answer: 0,
      explain: "If we copied left-to-right starting at idx=1, arr[1] would overwrite arr[2] and erase the rest!"
    }, { 1: "compare" }, { idx: 1 });

    for (var kr = arr.length - 1; kr > 1; kr--) {
      kVal = kr;
      hasK = true;
      var pr2 = {};
      pr2[kr] = "active";
      pr2[kr - 1] = "compare";
      snap(4, "Line 4 sets k = " + kr + " (preparing to move arr[" + (kr - 1) + "] right).", null, pr2, { k: kr });
      arr[kr] = arr[kr - 1];
      shifts += 1;
      var mr2 = {};
      mr2[kr] = "move";
      snap(5, "Line 5 shifts " + arr[kr] + " right into slot [" + kr + "] (shift #" + shifts + ").", null, mr2, { k: kr }, "arr[" + kr + "] <- arr[" + (kr - 1) + "]");
    }
    snap(4, "Line 4 finishes shifting slots right; slot [1] is now safe to overwrite.");
    arr[1] = 99;
    snap(6, "Line 6 writes 99 into slot [1] -> arr = [" + arr.join(", ") + "] after " + shifts + " shifts (O(n)).", null, { 1: "done" }, { idx: 1 });
    return steps;
  }

  /* --------------------------------------------------------------------------
     3. Capacity Doubling Intuition
     -------------------------------------------------------------------------- */
  function getCapacityCode(vals) {
    var items = Array.isArray(vals) && vals.length >= 3 ? vals : [10, 20, 30, 40, 50];
    return [
      "cap = 2",
      "size = 0",
      "copies = 0",
      "for x in [" + items.join(", ") + "]:",
      "    if size == cap:",
      "        copies = copies + size",
      "        cap = cap * 2",
      "    size = size + 1"
    ];
  }

  function buildCapacityTrace(vals) {
    var items = (Array.isArray(vals) && vals.length >= 3 ? vals : [10, 20, 30, 40, 50]).slice();
    var steps = [];
    var cap = null;
    var size = null;
    var copies = null;
    var xVal = null;
    var hasX = false;
    var placed = [];

    function snap(line, caption, predict, badge, highlightLast) {
      var vars = {};
      if (cap !== null) vars.cap = cap;
      if (size !== null) vars.size = size;
      if (copies !== null) vars.copies = copies;
      if (hasX) vars.x = xVal;
      steps.push({
        line: line,
        scope: "<module>",
        vars: vars,
        aliases: {},
        counters: { Size: size || 0, Capacity: cap || 0, ResizesCopies: copies || 0 },
        caption: caption,
        predict: predict || null,
        view: {
          cap: cap || 2,
          size: size || 0,
          copies: copies || 0,
          x: xVal,
          placed: placed.slice(),
          condBadge: badge || null,
          highlightLast: highlightLast || null
        }
      });
    }

    cap = 2;
    snap(1, "Line 1 allocates an initial array buffer with capacity = 2.");
    size = 0;
    snap(2, "Line 2 sets logical length size = 0 (2 spare slots waiting).");
    copies = 0;
    snap(3, "Line 3 sets total copied elements copies = 0.");

    for (var i = 0; i < items.length; i++) {
      xVal = items[i];
      hasX = true;
      snap(4, "Line 4 prepares to append x = " + xVal + ".");
      var full = size === cap;
      snap(
        5,
        "Line 5 checks if size == cap (" + size + " == " + cap + ") -> " + (full ? "True (FULL!)" : "False (spare slot ready)") + ".",
        full
          ? {
              prompt: "Buffer is full (" + size + " / " + cap + "). What happens on resize?",
              options: [
                "Allocate capacity " + (cap * 2) + " and copy all " + size + " existing items over",
                "Reject x with IndexError"
              ],
              answer: 0,
              explain: "Python doubles capacity (" + cap + " -> " + (cap * 2) + ") so the next " + cap + " appends fit in 1 step each!"
            }
          : null,
        "size == cap (" + size + " == " + cap + ") -> " + (full ? "True" : "False")
      );
      if (full) {
        copies = copies + size;
        snap(6, "Line 6 copies all " + size + " existing items into a larger buffer (total copies = " + copies + ").", null, "Resizing: copying " + size + " items");
        cap = cap * 2;
        snap(7, "Line 7 doubles capacity to cap = " + cap + "!", null, "New capacity = " + cap);
      }
      size = size + 1;
      placed.push(xVal);
      snap(8, "Line 8 places " + xVal + " at slot [" + (size - 1) + "] in 1 step; size = " + size + " / " + cap + ".", null, null, "move");
    }
    snap(4, "Finished all " + items.length + " appends with only " + copies + " resize copies total -> O(1) amortized per append!");
    return steps;
  }

  /* --------------------------------------------------------------------------
     4. Linear Search Tracer (independent of binary search)
     -------------------------------------------------------------------------- */
  function normalizeSearchInp(inp, defaultTarget) {
    if (inp && Array.isArray(inp.arr)) return { arr: inp.arr.slice(), target: inp.target };
    return { arr: [240, 120, 415, 185, 310, 530], target: defaultTarget };
  }

  function getLinearCode(inp) {
    var d = normalizeSearchInp(inp, 310);
    return [
      "def linear_search(vals, target):",
      "    steps = 0",
      "    for i in range(len(vals)):",
      "        steps = steps + 1",
      "        if vals[i] == target:",
      "            return i",
      "    return -1",
      "vals = [" + d.arr.join(", ") + "]",
      "idx = linear_search(vals, " + d.target + ")",
      "print(idx)"
    ];
  }

  function buildLinearTrace(inp) {
    var d = normalizeSearchInp(inp, 310);
    var vals = d.arr;
    var target = d.target;
    var steps = [];
    var hasVals = false;
    var inFn = false;
    var fnSteps = null;
    var hasI = false;
    var iVal = null;
    var idxRes = null;

    function snap(line, scope, caption, predict, roles, ptrs, badge) {
      var vars = {};
      var aliases = {};
      if (hasVals) {
        vars.vals = vals.slice();
        aliases.vals = "obj1";
      }
      if (idxRes !== null) vars.idx = idxRes;
      if (inFn) {
        vars.vals = vals.slice();
        aliases.vals = "obj1";
        vars.target = target;
        if (fnSteps !== null) vars.steps = fnSteps;
        if (hasI) vars.i = iVal;
      }
      steps.push({
        line: line,
        scope: scope,
        vars: vars,
        aliases: aliases,
        counters: { Comparisons: fnSteps || 0, N: vals.length },
        caption: caption,
        predict: predict || null,
        view: {
          vals: vals.slice(),
          target: target,
          steps: fnSteps,
          idx: idxRes,
          i: hasI ? iVal : null,
          roles: roles || {},
          ptrs: ptrs || {},
          condBadge: badge || null
        }
      });
    }

    snap(1, "<module>", "Line 1 defines linear_search.");
    hasVals = true;
    snap(8, "<module>", "Line 8 creates unsorted sensor resistance list vals = [" + vals.join(", ") + "].");
    inFn = true;
    snap(9, "<module>", "Line 9 calls linear_search(vals, " + target + ").");
    fnSteps = 0;
    snap(2, "linear_search", "Line 2 initializes steps = 0.");

    for (var k = 0; k < vals.length; k++) {
      iVal = k;
      hasI = true;
      var r = {};
      r[k] = "active";
      snap(3, "linear_search", "Line 3 checks slot i = " + k + ".", null, r, { i: k });
      fnSteps += 1;
      snap(4, "linear_search", "Line 4 increments steps to " + fnSteps + ".", null, r, { i: k });
      var hit = vals[k] === target;
      var rc = {};
      rc[k] = "compare";
      snap(
        5,
        "linear_search",
        "Line 5 compares vals[" + k + "] == " + target + " (" + vals[k] + " == " + target + ") -> " + (hit ? "True" : "False") + ".",
        k === 0
          ? {
              prompt: "vals[" + k + "] is " + vals[k] + " and target is " + target + ". Does linear search finish now?",
              options: [
                hit ? "Yes — match found at [0]!" : "No — it moves sequentially to index 1",
                hit ? "No — it still scans the rest" : "Yes — returns -1 immediately"
              ],
              answer: 0,
              explain: hit ? "A match returns immediately." : "Unordered lists require scanning forward until found or exhausted."
            }
          : null,
        rc,
        { i: k },
        vals[k] + " == " + target + " -> " + (hit ? "True" : "False")
      );
      if (hit) {
        var rd = {};
        rd[k] = "done";
        snap(6, "linear_search", "Line 6 returns index " + k + " after " + fnSteps + " comparisons.", null, rd, { i: k });
        inFn = false;
        idxRes = k;
        snap(10, "<module>", "Line 10 prints idx = " + k + " returned to the caller.", null, rd, { i: k });
        return steps;
      }
    }
    snap(3, "linear_search", "Line 3 finishes all " + vals.length + " elements.");
    snap(7, "linear_search", "Line 7 returns -1 after checking every item (worst case O(n)).");
    inFn = false;
    idxRes = -1;
    snap(10, "<module>", "Line 10 prints idx = -1 (target missing).");
    return steps;
  }

  /* --------------------------------------------------------------------------
     5. Binary Search Tracer (low, mid, high markers)
     -------------------------------------------------------------------------- */
  function normalizeBinInp(inp, mode) {
    if (inp && Array.isArray(inp.arr)) {
      return { arr: inp.arr.slice().sort(function (a, b) { return a - b; }), target: inp.target };
    }
    var base = [12, 19, 25, 31, 44, 58, 72];
    return { arr: base, target: mode === "not_found" ? 40 : 44 };
  }

  function getBinaryCode(inp, mode) {
    var d = normalizeBinInp(inp, mode);
    return [
      "def binary_search(vals, target):",
      "    low = 0",
      "    high = len(vals) - 1",
      "    while low <= high:",
      "        mid = (low + high) // 2",
      "        if vals[mid] == target:",
      "            return mid",
      "        elif vals[mid] < target:",
      "            low = mid + 1",
      "        else:",
      "            high = mid - 1",
      "    return -1",
      "vals = [" + d.arr.join(", ") + "]",
      "idx = binary_search(vals, " + d.target + ")",
      "print(idx)"
    ];
  }

  function buildBinaryTrace(inp, mode) {
    var d = normalizeBinInp(inp, mode);
    var vals = d.arr;
    var target = d.target;
    var steps = [];
    var comps = 0;

    var hasVals = false;
    var inFn = false;
    var low = null;
    var high = null;
    var mid = null;
    var idxRes = null;

    function snap(line, scope, caption, predict, opts) {
      opts = opts || {};
      var vars = {};
      var aliases = {};
      if (hasVals) {
        vars.vals = vals.slice();
        aliases.vals = "obj1";
      }
      if (idxRes !== null) vars.idx = idxRes;
      if (inFn) {
        vars.vals = vals.slice();
        aliases.vals = "obj1";
        vars.target = target;
        if (low !== null) vars.low = low;
        if (high !== null) vars.high = high;
        if (mid !== null) vars.mid = mid;
      }

      var roles = {};
      if (low !== null && high !== null) {
        for (var i = 0; i < vals.length; i++) {
          if (i < low || i > high) roles[i] = "neutral";
          else roles[i] = "active";
        }
      }
      if (opts.foundIdx != null) roles[opts.foundIdx] = "done";
      else if (opts.compareMid && mid !== null) roles[mid] = "compare";

      var ptrs = {};
      if (low !== null && low >= 0 && low < vals.length) ptrs.low = low;
      if (high !== null && high >= 0 && high < vals.length) ptrs.high = high;
      if (mid !== null && mid >= 0 && mid < vals.length && !opts.hideMid) ptrs.mid = mid;

      steps.push({
        line: line,
        scope: scope,
        vars: vars,
        aliases: aliases,
        counters: { Comparisons: comps, ActiveRange: low !== null && high !== null ? Math.max(0, high - low + 1) : vals.length },
        caption: caption,
        predict: predict || null,
        view: {
          vals: vals.slice(),
          target: target,
          low: low,
          high: high,
          mid: mid,
          idx: idxRes,
          roles: roles,
          ptrs: ptrs,
          condBadge: opts.condBadge || null
        }
      });
    }

    snap(1, "<module>", "Line 1 defines binary_search (requires a sorted list).");
    hasVals = true;
    snap(13, "<module>", "Line 13 stores sorted table vals = [" + vals.join(", ") + "].");
    inFn = true;
    snap(14, "<module>", "Line 14 calls binary_search(vals, " + target + ").");
    low = 0;
    snap(2, "binary_search", "Line 2 sets low = 0.");
    high = vals.length - 1;
    snap(3, "binary_search", "Line 3 sets high = " + high + ".");

    while (low <= high) {
      snap(4, "binary_search", "Line 4 checks low <= high (" + low + " <= " + high + ") -> True.", null, { hideMid: true, condBadge: low + " <= " + high + " -> True" });
      mid = Math.floor((low + high) / 2);
      comps += 1;
      var mVal = vals[mid];
      snap(
        5,
        "binary_search",
        "Line 5 computes mid = (" + low + " + " + high + ") // 2 = " + mid + " (vals[" + mid + "] = " + mVal + ").",
        {
          prompt: "vals[" + mid + "] is " + mVal + " and target is " + target + ". Which half is searched next?",
          options:
            mVal === target
              ? ["Match! Return index " + mid + " right away", "Keep halving the remaining interval"]
              : mVal < target
                ? ["Right half: low = mid + 1 (" + (mid + 1) + ")", "Left half: high = mid - 1 (" + (mid - 1) + ")"]
                : ["Left half: high = mid - 1 (" + (mid - 1) + ")", "Right half: low = mid + 1 (" + (mid + 1) + ")"],
          answer: 0,
          explain: mVal === target ? "Exact match returns mid!" : (mVal < target ? mVal + " < " + target + ", so target must sit to the right (low = mid + 1)." : mVal + " > " + target + ", so target must sit to the left (high = mid - 1).")
        },
        { compareMid: true }
      );

      snap(6, "binary_search", "Line 6 tests vals[" + mid + "] == " + target + " (" + mVal + " == " + target + ") -> " + (mVal === target ? "True" : "False") + ".", null, {
        compareMid: true,
        condBadge: mVal + " == " + target + " -> " + (mVal === target ? "True" : "False")
      });
      if (mVal === target) {
        snap(7, "binary_search", "Line 7 returns index " + mid + " in only " + comps + " comparison(s)!", null, { foundIdx: mid });
        inFn = false;
        idxRes = mid;
        snap(15, "<module>", "Line 15 prints returned index idx = " + mid + ".", null, { foundIdx: mid, hideMid: true });
        return steps;
      }

      snap(8, "binary_search", "Line 8 tests elif vals[" + mid + "] < " + target + " -> " + (mVal < target ? "True" : "False") + ".", null, {
        compareMid: true,
        condBadge: mVal + " < " + target + " -> " + (mVal < target ? "True" : "False")
      });
      if (mVal < target) {
        low = mid + 1;
        snap(9, "binary_search", "Line 9 discards the left half: low = " + low + ".", null, { hideMid: true });
      } else {
        high = mid - 1;
        snap(11, "binary_search", "Line 11 discards the right half: high = " + high + ".", null, { hideMid: true });
      }
    }

    snap(4, "binary_search", "Line 4 checks low <= high (" + low + " <= " + high + ") -> False; interval is empty!", null, { hideMid: true, condBadge: low + " <= " + high + " -> False (not found)" });
    snap(12, "binary_search", "Line 12 returns -1 after only " + comps + " comparison(s) (O(log n)).", null, { hideMid: true });
    inFn = false;
    idxRes = -1;
    snap(15, "<module>", "Line 15 prints idx = -1 (target missing).", null, { hideMid: true });
    return steps;
  }

  /* --------------------------------------------------------------------------
     Browser Mounting Using DSAViz Persistent Components
     -------------------------------------------------------------------------- */
  function mountAll() {
    if (!global.DSAViz) return;

    var h1 = document.querySelector('[data-anim="w3-array-memory"]');
    if (h1) {
      global.DSAViz.mount(h1, {
        title: "Animation 1 · Contiguous Array Addressing (O(1) Indexing)",
        roles: ["neutral", "active", "done"],
        defaultInputText: "3",
        defaultValue: 3,
        inputPlaceholder: "Slot index 0..4",
        getCode: getMemIdxCode,
        parseInput: parseSlot,
        randomInput: function () {
          var s = Math.floor(Math.random() * 5);
          return { text: String(s), value: s };
        },
        buildFrames: buildMemIdxTrace,
        initStage: function (stage) {
          stage.innerHTML = "";
          var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
          svg.setAttribute("viewBox", "0 0 520 215");
          svg.setAttribute("role", "img");
          svg.setAttribute("aria-label", "Contiguous array O(1) indexing diagram");
          stage.appendChild(svg);
          return {
            arr: global.DSAViz.createArrayStrip(svg, { x: 16, y: 28, width: 488, height: 42 }),
            vars: global.DSAViz.createVarStrip(svg, { x: 16, y: 106, width: 488 })
          };
        },
        updateStage: function (api, frame) {
          var v = frame.view;
          api.arr.update(v.temps, { roles: v.roles, pointers: v.slot != null ? { slot: v.slot } : {}, fly: v.fly ? { fromIdx: v.fly.fromIdx, toX: api.vars.varCenter(2, 3).x, toY: api.vars.varCenter(2, 3).y, text: v.fly.text } : null });
          api.vars.update([
            { name: "slot", value: v.slot, role: "active" },
            { name: "byte_addr", value: v.byteAddr, role: v.byteAddr != null ? "active" : "neutral" },
            { name: "reading", value: v.reading, role: v.reading != null ? "done" : "neutral" }
          ], { condBadge: v.condBadge });
        }
      });
    }

    var h2 = document.querySelector('[data-anim="w3-shift-ops"]');
    if (h2) {
      global.DSAViz.mount(h2, {
        title: "Animation 2 · Why Middle Insert & Delete Shift Cells (O(n))",
        modes: [
          { id: "insert", label: "Insert at [1] (shift right)" },
          { id: "delete", label: "Delete at [1] (shift left)" }
        ],
        roles: ["neutral", "active", "compare", "move", "done"],
        defaultInputText: "10, 20, 30, 40",
        defaultValue: [10, 20, 30, 40],
        getCode: getShiftCode,
        parseInput: parseShiftList,
        randomInput: function () {
          var n = 4 + Math.floor(Math.random() * 2);
          var arr = [];
          for (var i = 0; i < n; i++) arr.push((i + 1) * 10 + Math.floor(Math.random() * 8));
          return { text: arr.join(", "), value: arr };
        },
        buildFrames: buildShiftTrace,
        initStage: function (stage) {
          stage.innerHTML = "";
          var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
          svg.setAttribute("viewBox", "0 0 520 215");
          svg.setAttribute("role", "img");
          svg.setAttribute("aria-label", "Array element shifting on insert and delete");
          stage.appendChild(svg);
          return {
            arr: global.DSAViz.createArrayStrip(svg, { x: 16, y: 28, width: 488, height: 42 }),
            vars: global.DSAViz.createVarStrip(svg, { x: 16, y: 106, width: 488 })
          };
        },
        updateStage: function (api, frame) {
          var v = frame.view;
          api.arr.update(v.arr, { roles: v.roles, pointers: v.ptrs });
          api.vars.update([
            { name: "idx", value: v.idx, role: "neutral" },
            { name: "k", value: v.k, role: "active" },
            { name: "shifts", value: v.shifts, role: v.shifts ? "move" : "neutral" }
          ], { condBadge: v.condBadge });
        }
      });
    }

    var h3 = document.querySelector('[data-anim="w3-capacity-grow"]');
    if (h3) {
      global.DSAViz.mount(h3, {
        title: "Animation 3 · Capacity Doubling Intuition (2 → 4 → 8)",
        roles: ["neutral", "active", "move", "done"],
        defaultInputText: "10, 20, 30, 40, 50",
        defaultValue: [10, 20, 30, 40, 50],
        getCode: getCapacityCode,
        parseInput: parseShiftList,
        randomInput: function () {
          return { text: "10, 20, 30, 40, 50, 60", value: [10, 20, 30, 40, 50, 60] };
        },
        buildFrames: buildCapacityTrace,
        initStage: function (stage) {
          stage.innerHTML = "";
          var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
          svg.setAttribute("viewBox", "0 0 520 215");
          svg.setAttribute("role", "img");
          svg.setAttribute("aria-label", "Dynamic array capacity doubling diagram");
          stage.appendChild(svg);
          return {
            arr: global.DSAViz.createArrayStrip(svg, { x: 16, y: 28, width: 488, height: 42 }),
            vars: global.DSAViz.createVarStrip(svg, { x: 16, y: 106, width: 488 })
          };
        },
        updateStage: function (api, frame) {
          var v = frame.view;
          var slots = [];
          var roles = {};
          for (var i = 0; i < v.cap; i++) {
            if (i < v.placed.length) {
              slots.push(v.placed[i]);
              roles[i] = i === v.placed.length - 1 && v.highlightLast ? v.highlightLast : "done";
            } else {
              slots.push("·");
              roles[i] = "neutral";
            }
          }
          api.arr.update(slots, { roles: roles, pointers: v.size > 0 ? { size: v.size - 1 } : {} });
          api.vars.update([
            { name: "size", value: v.size, role: "active" },
            { name: "cap", value: v.cap, role: "neutral" },
            { name: "copies", value: v.copies, role: v.copies ? "move" : "neutral" }
          ], { condBadge: v.condBadge });
        }
      });
    }

    var h4 = document.querySelector('[data-anim="w3-linear-search"]');
    if (h4) {
      global.DSAViz.mount(h4, {
        title: "Animation 4 · Linear Search (O(n))",
        roles: ["neutral", "active", "compare", "done"],
        defaultInputText: "240, 120, 415, 185, 310, 530 | 310",
        defaultValue: { arr: [240, 120, 415, 185, 310, 530], target: 310 },
        inputPlaceholder: "values | target",
        getCode: getLinearCode,
        parseInput: function (s) { return parseArrTarget(s, 310); },
        randomInput: function () {
          var arr = [120, 185, 240, 310, 415, 530];
          var tgt = Math.random() < 0.7 ? arr[Math.floor(Math.random() * arr.length)] : 999;
          return { text: arr.join(", ") + " | " + tgt, value: { arr: arr, target: tgt } };
        },
        buildFrames: buildLinearTrace,
        initStage: function (stage) {
          stage.innerHTML = "";
          var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
          svg.setAttribute("viewBox", "0 0 520 215");
          svg.setAttribute("role", "img");
          svg.setAttribute("aria-label", "Linear search diagram");
          stage.appendChild(svg);
          return {
            arr: global.DSAViz.createArrayStrip(svg, { x: 16, y: 28, width: 488, height: 42 }),
            vars: global.DSAViz.createVarStrip(svg, { x: 16, y: 106, width: 488 })
          };
        },
        updateStage: function (api, frame) {
          var v = frame.view;
          api.arr.update(v.vals, { roles: v.roles, pointers: v.ptrs });
          api.vars.update([
            { name: "target", value: v.target, role: "neutral" },
            { name: "steps", value: v.steps, role: "active" },
            { name: "idx", value: v.idx, role: v.idx != null ? "done" : "neutral" }
          ], { condBadge: v.condBadge });
        }
      });
    }

    var h5 = document.querySelector('[data-anim="w3-binary-search"]');
    if (h5) {
      global.DSAViz.mount(h5, {
        title: "Animation 5 · Binary Search (low, mid, high — O(log n))",
        modes: [
          { id: "found", label: "Target present (44)" },
          { id: "not_found", label: "Target missing (40)" }
        ],
        roles: ["neutral", "active", "compare", "done"],
        defaultInputText: "12, 19, 25, 31, 44, 58, 72",
        defaultValue: { arr: [12, 19, 25, 31, 44, 58, 72], target: 44 },
        inputPlaceholder: "sorted numbers | target",
        getCode: getBinaryCode,
        parseInput: parseSortedTarget,
        randomInput: function (mode) {
          var arr = [10, 18, 24, 33, 45, 57, 68];
          var tgt = mode === "not_found" ? 39 : arr[Math.floor(Math.random() * arr.length)];
          return { text: arr.join(", ") + " | " + tgt, value: { arr: arr, target: tgt } };
        },
        buildFrames: buildBinaryTrace,
        initStage: function (stage) {
          stage.innerHTML = "";
          var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
          svg.setAttribute("viewBox", "0 0 520 215");
          svg.setAttribute("role", "img");
          svg.setAttribute("aria-label", "Binary search with low, mid, high markers");
          stage.appendChild(svg);
          return {
            arr: global.DSAViz.createArrayStrip(svg, { x: 16, y: 28, width: 488, height: 42 }),
            vars: global.DSAViz.createVarStrip(svg, { x: 16, y: 106, width: 488 })
          };
        },
        updateStage: function (api, frame) {
          var v = frame.view;
          api.arr.update(v.vals, { roles: v.roles, pointers: v.ptrs });
          api.vars.update([
            { name: "target", value: v.target, role: "neutral" },
            { name: "low", value: v.low, role: "active" },
            { name: "mid", value: v.mid, role: "compare" },
            { name: "high", value: v.high, role: "active" }
          ], { condBadge: v.condBadge });
        }
      });
    }
  }

  var ANIMATIONS = [
    {
      id: "w3-array-memory",
      modes: [null],
      defaultInput: 3,
      getCode: getMemIdxCode,
      buildFrames: buildMemIdxTrace,
      randomInput: function (_m, rng) { return Math.floor((rng || Math.random)() * 5); }
    },
    {
      id: "w3-shift-ops",
      modes: ["insert", "delete"],
      defaultInput: [10, 20, 30, 40],
      getCode: getShiftCode,
      buildFrames: buildShiftTrace,
      randomInput: function (_m, rng) {
        var r = rng || Math.random;
        var n = 3 + Math.floor(r() * 4);
        var arr = [];
        for (var i = 0; i < n; i++) arr.push(10 + i * 10 + Math.floor(r() * 8));
        return arr;
      }
    },
    {
      id: "w3-capacity-grow",
      modes: [null],
      defaultInput: [10, 20, 30, 40, 50],
      getCode: getCapacityCode,
      buildFrames: buildCapacityTrace,
      randomInput: function (_m, rng) {
        var r = rng || Math.random;
        var n = 3 + Math.floor(r() * 5);
        var arr = [];
        for (var i = 0; i < n; i++) arr.push(10 + i * 10);
        return arr;
      }
    },
    {
      id: "w3-linear-search",
      modes: [null],
      defaultInput: { arr: [240, 120, 415, 185, 310, 530], target: 310 },
      getCode: getLinearCode,
      buildFrames: buildLinearTrace,
      randomInput: function (_m, rng) {
        var r = rng || Math.random;
        var n = 4 + Math.floor(r() * 3);
        var arr = [];
        for (var i = 0; i < n; i++) arr.push(100 + Math.floor(r() * 400));
        var tgt = r() < 0.7 ? arr[Math.floor(r() * n)] : 999;
        return { arr: arr, target: tgt };
      }
    },
    {
      id: "w3-binary-search",
      modes: ["found", "not_found"],
      defaultInput: null,
      getCode: getBinaryCode,
      buildFrames: buildBinaryTrace,
      randomInput: function (mode, rng) {
        var r = rng || Math.random;
        var n = 5 + Math.floor(r() * 4);
        var arr = [];
        var cur = 10;
        for (var i = 0; i < n; i++) {
          cur += 4 + Math.floor(r() * 9);
          arr.push(cur);
        }
        var tgt = mode === "not_found" ? cur - 1 : arr[Math.floor(r() * n)];
        return { arr: arr, target: tgt };
      }
    }
  ];

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { ANIMATIONS: ANIMATIONS };
  }
  if (typeof document !== "undefined") {
    document.addEventListener("DOMContentLoaded", mountAll);
  }
})(typeof window !== "undefined" ? window : globalThis);
