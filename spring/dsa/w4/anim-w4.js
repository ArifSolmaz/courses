/* ==========================================================================
   DSA Week 4 — Animations Built on Shared DSAViz Persistent Components
   1. w4-bubble-sort: Adjacent comparisons & swaps with early exit
   2. w4-selection-sort: Minimum scan & 1 swap per pass
   3. w4-insertion-sort: Key extraction, right-shifting, and insertion
   4. w4-sort-race: 3-Way Comparison (random, nearly_sorted, reversed)
   All animations match CPython sys.settrace line-for-line!
   ========================================================================== */
(function (global) {
  "use strict";

  function parseListInput(raw, minLen, maxLen) {
    var nums = String(raw || "")
      .split(",")
      .map(function (s) { return s.trim(); })
      .filter(Boolean)
      .map(Number);
    if (nums.length < (minLen || 4) || nums.length > (maxLen || 7) || nums.some(function (x) { return !Number.isInteger(x) || x < 0 || x > 99; })) {
      return { ok: false, error: "Enter " + (minLen || 4) + " to " + (maxLen || 7) + " integers between 0 and 99." };
    }
    return { ok: true, value: nums };
  }

  function makeTaggedItems(arr) {
    var seen = Object.create(null);
    var totalCount = Object.create(null);
    arr.forEach(function (v) { totalCount[v] = (totalCount[v] || 0) + 1; });
    var letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    return arr.map(function (v, idx) {
      var occ = seen[v] || 0;
      seen[v] = occ + 1;
      return {
        id: "bar-" + idx,
        value: v,
        tag: totalCount[v] > 1 ? letters[occ % letters.length] : ""
      };
    });
  }

  function cloneTagged(items) {
    return items.map(function (it) { return { id: it.id, value: it.value, tag: it.tag }; });
  }

  function swapTagged(items, i, j) {
    var tmp = items[i];
    items[i] = items[j];
    items[j] = tmp;
  }

  function predictTwo(prompt, rightText, wrongText, rightFirst, explain) {
    return {
      prompt: prompt,
      options: rightFirst ? [rightText, wrongText] : [wrongText, rightText],
      answer: rightFirst ? 0 : 1,
      explain: explain
    };
  }

  /* --------------------------------------------------------------------------
     1. Bubble Sort
     -------------------------------------------------------------------------- */
  function getBubbleCode(arr) {
    return [
      "def bubble_sort(a):",
      "    n = len(a)",
      "    for p in range(n - 1):",
      "        swapped = False",
      "        for j in range(n - 1 - p):",
      "            if a[j] > a[j + 1]:",
      "                temp = a[j]",
      "                a[j] = a[j + 1]",
      "                a[j + 1] = temp",
      "                swapped = True",
      "        if not swapped:",
      "            return a",
      "    return a",
      "readings = [" + arr.join(", ") + "]",
      "res = bubble_sort(readings)",
      "print(res)"
    ];
  }

  function buildBubbleTrace(orig) {
    var initArr = orig.slice();
    var a = orig.slice();
    var bars = makeTaggedItems(orig);
    var n = a.length;
    var steps = [];

    var hasReadings = false;
    var hasRes = false;
    var inFn = false;
    var nVar = null;
    var pVar = null;
    var jVar = null;
    var swappedVar = null;
    var tempVar = null;
    var comps = 0;
    var swaps = 0;

    function snap(line, scope, caption, predict, opts) {
      opts = opts || {};
      var vars = {};
      var aliases = {};
      if (hasReadings) {
        vars.readings = a.slice();
        aliases.readings = "obj1";
      }
      if (hasRes) {
        vars.res = a.slice();
        aliases.res = "obj1";
      }
      if (inFn) {
        vars.a = a.slice();
        aliases.a = "obj1";
        if (nVar !== null) vars.n = nVar;
        if (pVar !== null) vars.p = pVar;
        if (swappedVar !== null) vars.swapped = swappedVar;
        if (jVar !== null) vars.j = jVar;
        if (tempVar !== null) vars.temp = tempVar;
      }

      var roles = {};
      var doneStart = opts.allDone ? 0 : (opts.sortedFrom != null ? opts.sortedFrom : n);
      for (var k = 0; k < n; k++) {
        if (k >= doneStart) roles[k] = "done";
        else roles[k] = "neutral";
      }
      if (opts.comparePair) {
        roles[opts.comparePair[0]] = "compare";
        roles[opts.comparePair[1]] = "compare";
      }
      if (opts.movePair) {
        roles[opts.movePair[0]] = "move";
        roles[opts.movePair[1]] = "move";
      }

      var ptrs = {};
      if (opts.showJ && jVar !== null) ptrs.j = jVar;

      steps.push({
        line: line,
        scope: scope,
        vars: vars,
        aliases: aliases,
        counters: { Comparisons: comps, Swaps: swaps },
        caption: caption,
        predict: predict || null,
        view: {
          bars: cloneTagged(bars),
          roles: roles,
          ptrs: ptrs,
          vars: opts.viewVars || null
        }
      });
    }

    snap(1, "<module>", "Line 1 defines bubble_sort(a).");
    hasReadings = true;
    snap(14, "<module>", "Line 14 creates sensor readings = [" + a.join(", ") + "].");
    inFn = true;
    snap(15, "<module>", "Line 15 calls bubble_sort(readings).", null, {
      viewVars: [{ name: "n", value: "?", role: "neutral" }]
    });
    nVar = n;
    snap(2, "bubble_sort", "Line 2 stores n = len(a) = " + n + ".");

    var returnedEarly = false;
    for (var p = 0; p < n - 1; p++) {
      var sortedFrom = n - p;
      pVar = p;
      snap(3, "bubble_sort", "Line 3 starts outer pass p = " + p + " (sorting up to index " + (n - 1 - p) + ").", null, {
        sortedFrom: sortedFrom
      });
      swappedVar = false;
      snap(4, "bubble_sort", "Line 4 resets swapped = False.", null, { sortedFrom: sortedFrom });

      for (var j = 0; j < n - 1 - p; j++) {
        jVar = j;
        snap(5, "bubble_sort", "Line 5 advances neighbor index j = " + j + ".", null, {
          sortedFrom: sortedFrom,
          showJ: true
        });
        comps += 1;
        var doSwap = a[j] > a[j + 1];
        var pred = null;
        if (p === 0 && (j === 0 || j === 1)) {
          pred = predictTwo(
            "Comparing a[" + j + "] = " + a[j] + " and a[" + (j + 1) + "] = " + a[j + 1] + ". What happens next?",
            doSwap ? "Swap them (" + a[j] + " > " + a[j + 1] + ")" : "Keep order (" + a[j] + " <= " + a[j + 1] + ")",
            doSwap ? "Keep order (no swap needed)" : "Swap them anyway",
            (p + j) % 2 === 0,
            doSwap ? a[j] + " > " + a[j + 1] + " is True, so the larger reading bubbles right." : a[j] + " <= " + a[j + 1] + ", so no swap is needed."
          );
        }
        snap(6, "bubble_sort", "Line 6 checks a[" + j + "] > a[" + (j + 1) + "] (" + a[j] + " > " + a[j + 1] + ") -> " + (doSwap ? "True" : "False") + ".", pred, {
          sortedFrom: sortedFrom,
          comparePair: [j, j + 1],
          showJ: true
        });
        if (doSwap) {
          tempVar = a[j];
          snap(7, "bubble_sort", "Line 7 saves temp = a[" + j + "] = " + tempVar + ".", null, {
            sortedFrom: sortedFrom,
            movePair: [j, j + 1],
            showJ: true
          });
          a[j] = a[j + 1];
          snap(8, "bubble_sort", "Line 8 copies a[" + (j + 1) + "] (" + a[j] + ") into a[" + j + "].", null, {
            sortedFrom: sortedFrom,
            movePair: [j, j + 1],
            showJ: true
          });
          a[j + 1] = tempVar;
          swapTagged(bars, j, j + 1);
          swaps += 1;
          snap(9, "bubble_sort", "Line 9 writes temp (" + tempVar + ") into a[" + (j + 1) + "], completing the swap.", null, {
            sortedFrom: sortedFrom,
            movePair: [j, j + 1],
            showJ: true
          });
          swappedVar = true;
          snap(10, "bubble_sort", "Line 10 marks swapped = True.", null, {
            sortedFrom: sortedFrom,
            showJ: true
          });
        }
      }
      if (n - 1 - p > 0) {
        snap(5, "bubble_sort", "Line 5 inner loop finishes pass p = " + p + "; slot [" + (n - 1 - p) + "] is locked.", null, {
          sortedFrom: n - 1 - p
        });
      }

      var noSwap = !swappedVar;
      snap(11, "bubble_sort", "Line 11 checks not swapped -> " + (noSwap ? "True (early exit!)" : "False (keep sorting)") + ".", p === 1 && noSwap ? {
        prompt: "Zero swaps happened in this entire pass. Why can Bubble Sort stop early?",
        options: [
          "Every adjacent pair was in order, so the whole list is sorted",
          "It needs one more pass just to check index 0"
        ],
        answer: 0,
        explain: "Zero swaps in a pass guarantees a[0] <= a[1] <= ... <= a[k]."
      } : null, {
        sortedFrom: noSwap ? 0 : n - 1 - p,
        allDone: noSwap
      });

      if (noSwap) {
        snap(12, "bubble_sort", "Line 12 returns sorted a early!", null, { allDone: true });
        returnedEarly = true;
        break;
      }
    }

    if (!returnedEarly) {
      snap(3, "bubble_sort", "Line 3 outer loop finishes after all passes.", null, { allDone: true });
      snap(13, "bubble_sort", "Line 13 returns sorted a.", null, { allDone: true });
    }

    inFn = false;
    hasRes = true;
    snap(16, "<module>", "Line 16 prints sorted res = [" + a.join(", ") + "] (" + comps + " comparisons, " + swaps + " swaps).", null, {
      allDone: true
    });
    return steps;
  }

  /* --------------------------------------------------------------------------
     2. Selection Sort
     -------------------------------------------------------------------------- */
  function getSelectionCode(arr) {
    return [
      "def selection_sort(a):",
      "    n = len(a)",
      "    for i in range(n - 1):",
      "        min_idx = i",
      "        for j in range(i + 1, n):",
      "            if a[j] < a[min_idx]:",
      "                min_idx = j",
      "        temp = a[i]",
      "        a[i] = a[min_idx]",
      "        a[min_idx] = temp",
      "    return a",
      "readings = [" + arr.join(", ") + "]",
      "res = selection_sort(readings)",
      "print(res)"
    ];
  }

  function buildSelectionTrace(orig) {
    var a = orig.slice();
    var bars = makeTaggedItems(orig);
    var n = a.length;
    var steps = [];

    var hasReadings = false;
    var hasRes = false;
    var inFn = false;
    var nVar = null;
    var iVar = null;
    var minVar = null;
    var jVar = null;
    var tempVar = null;
    var comps = 0;
    var swaps = 0;

    function snap(line, scope, caption, predict, opts) {
      opts = opts || {};
      var vars = {};
      var aliases = {};
      if (hasReadings) {
        vars.readings = a.slice();
        aliases.readings = "obj1";
      }
      if (hasRes) {
        vars.res = a.slice();
        aliases.res = "obj1";
      }
      if (inFn) {
        vars.a = a.slice();
        aliases.a = "obj1";
        if (nVar !== null) vars.n = nVar;
        if (iVar !== null) vars.i = iVar;
        if (minVar !== null) vars.min_idx = minVar;
        if (jVar !== null) vars.j = jVar;
        if (tempVar !== null) vars.temp = tempVar;
      }

      var roles = {};
      var doneEnd = opts.allDone ? n : (opts.donePrefix != null ? opts.donePrefix : 0);
      for (var k = 0; k < n; k++) {
        roles[k] = k < doneEnd ? "done" : "neutral";
      }
      if (!opts.allDone && minVar !== null && minVar >= doneEnd) roles[minVar] = "pivot";
      if (!opts.allDone && iVar !== null && iVar >= doneEnd && minVar !== iVar) roles[iVar] = "active";
      if (opts.compareJ != null) roles[opts.compareJ] = "compare";
      if (opts.movePair) {
        roles[opts.movePair[0]] = "move";
        roles[opts.movePair[1]] = "move";
      }

      var ptrs = {};
      if (!opts.allDone && iVar !== null) ptrs.i = iVar;
      if (!opts.allDone && minVar !== null) ptrs.min_idx = minVar;
      if (opts.showJ && jVar !== null) ptrs.j = jVar;

      steps.push({
        line: line,
        scope: scope,
        vars: vars,
        aliases: aliases,
        counters: { Comparisons: comps, Swaps: swaps },
        caption: caption,
        predict: predict || null,
        view: {
          bars: cloneTagged(bars),
          roles: roles,
          ptrs: ptrs
        }
      });
    }

    snap(1, "<module>", "Line 1 defines selection_sort(a).");
    hasReadings = true;
    snap(12, "<module>", "Line 12 creates readings = [" + a.join(", ") + "].");
    inFn = true;
    snap(13, "<module>", "Line 13 calls selection_sort(readings).");
    nVar = n;
    snap(2, "selection_sort", "Line 2 stores n = " + n + ".");

    for (var i = 0; i < n - 1; i++) {
      iVar = i;
      snap(3, "selection_sort", "Line 3 starts pass i = " + i + " to fill slot [" + i + "].", null, {
        donePrefix: i
      });
      minVar = i;
      snap(4, "selection_sort", "Line 4 guesses min_idx = " + i + " (value " + a[i] + ").", null, {
        donePrefix: i
      });

      for (var j = i + 1; j < n; j++) {
        jVar = j;
        snap(5, "selection_sort", "Line 5 advances scan index j = " + j + ".", null, {
          donePrefix: i,
          showJ: true
        });
        comps += 1;
        var smaller = a[j] < a[minVar];
        snap(6, "selection_sort", "Line 6 checks a[" + j + "] < a[" + minVar + "] (" + a[j] + " < " + a[minVar] + ") -> " + (smaller ? "True" : "False") + ".", null, {
          donePrefix: i,
          compareJ: j,
          showJ: true
        });
        if (smaller) {
          minVar = j;
          snap(7, "selection_sort", "Line 7 updates min_idx = " + j + " (new minimum " + a[j] + ").", null, {
            donePrefix: i,
            showJ: true
          });
        }
      }
      snap(5, "selection_sort", "Line 5 inner scan ends: true minimum in [" + i + ".." + (n - 1) + "] is " + a[minVar] + " at index " + minVar + ".", null, {
        donePrefix: i
      });

      tempVar = a[i];
      var swapPred = null;
      if (i === 0 || i === 1) {
        var altIdx = minVar === i ? Math.min(n - 1, i + 1) : i;
        swapPred = predictTwo(
          "Scan for pass i = " + i + " finished with min_idx = " + minVar + " (value " + a[minVar] + "). Which indices swap now?",
          "Swap slot [" + i + "] with slot [" + minVar + "]",
          "Swap slot [" + i + "] with slot [" + altIdx + "]",
          i % 2 === 0,
          "Selection Sort performs one swap per pass, placing the minimum at index " + i + "."
        );
      }
      snap(8, "selection_sort", "Line 8 saves temp = a[" + i + "] = " + tempVar + ".", swapPred, {
        donePrefix: i,
        movePair: [i, minVar]
      });
      a[i] = a[minVar];
      snap(9, "selection_sort", "Line 9 copies minimum a[" + minVar + "] = " + a[i] + " into slot [" + i + "].", null, {
        donePrefix: i,
        movePair: [i, minVar]
      });
      a[minVar] = tempVar;
      swapTagged(bars, i, minVar);
      swaps += 1;
      snap(10, "selection_sort", "Line 10 finishes swap: slot [" + i + "] now holds " + a[i] + " permanently.", null, {
        donePrefix: i + 1
      });
    }

    snap(3, "selection_sort", "Line 3 outer loop finishes; last slot [" + (n - 1) + "] is automatically sorted.", null, {
      allDone: true
    });
    snap(11, "selection_sort", "Line 11 returns sorted a.", null, { allDone: true });
    inFn = false;
    hasRes = true;
    snap(14, "<module>", "Line 14 prints sorted res = [" + a.join(", ") + "] (" + comps + " comparisons, " + swaps + " swaps).", null, {
      allDone: true
    });
    return steps;
  }

  /* --------------------------------------------------------------------------
     3. Insertion Sort
     -------------------------------------------------------------------------- */
  function getInsertionCode(arr) {
    return [
      "def insertion_sort(a):",
      "    for i in range(1, len(a)):",
      "        key = a[i]",
      "        j = i - 1",
      "        while j >= 0 and a[j] > key:",
      "            a[j + 1] = a[j]",
      "            j = j - 1",
      "        a[j + 1] = key",
      "    return a",
      "readings = [" + arr.join(", ") + "]",
      "res = insertion_sort(readings)",
      "print(res)"
    ];
  }

  function buildInsertionTrace(orig) {
    var a = orig.slice();
    var bars = makeTaggedItems(orig);
    var n = a.length;
    var steps = [];

    var hasReadings = false;
    var hasRes = false;
    var inFn = false;
    var iVar = null;
    var keyVar = null;
    var jVar = null;
    var keyBar = null;
    var comps = 0;
    var writes = 0;

    function snap(line, scope, caption, predict, opts) {
      opts = opts || {};
      var vars = {};
      var aliases = {};
      if (hasReadings) {
        vars.readings = a.slice();
        aliases.readings = "obj1";
      }
      if (hasRes) {
        vars.res = a.slice();
        aliases.res = "obj1";
      }
      if (inFn) {
        vars.a = a.slice();
        aliases.a = "obj1";
        if (iVar !== null) vars.i = iVar;
        if (keyVar !== null) vars.key = keyVar;
        if (jVar !== null) vars.j = jVar;
      }

      var roles = {};
      var doneEnd = opts.allDone ? n : (opts.sortedPrefix != null ? opts.sortedPrefix : 1);
      for (var k = 0; k < n; k++) {
        roles[k] = k < doneEnd ? "done" : "neutral";
      }
      if (opts.keySlot != null) roles[opts.keySlot] = "pivot";
      if (opts.compareJ != null && opts.compareJ >= 0) roles[opts.compareJ] = "compare";
      if (opts.shiftedSlot != null) roles[opts.shiftedSlot] = "move";
      if (opts.placedSlot != null) roles[opts.placedSlot] = "pivot";

      var ptrs = {};
      if (!opts.allDone && iVar !== null) ptrs.i = iVar;
      if (!opts.allDone && jVar !== null && jVar >= 0) ptrs.j = jVar;

      steps.push({
        line: line,
        scope: scope,
        vars: vars,
        aliases: aliases,
        counters: { Comparisons: comps, Writes: writes },
        caption: caption,
        predict: predict || null,
        view: {
          bars: cloneTagged(bars),
          roles: roles,
          ptrs: ptrs,
          keyVal: opts.showKey ? keyVar : null
        }
      });
    }

    snap(1, "<module>", "Line 1 defines insertion_sort(a).");
    hasReadings = true;
    snap(10, "<module>", "Line 10 creates readings = [" + a.join(", ") + "].");
    inFn = true;
    snap(11, "<module>", "Line 11 calls insertion_sort(readings).", null, { sortedPrefix: 1 });

    for (var i = 1; i < n; i++) {
      iVar = i;
      snap(2, "insertion_sort", "Line 2 picks index i = " + i + " to insert into sorted prefix [0.." + (i - 1) + "].", null, {
        sortedPrefix: i,
        keySlot: i
      });
      keyVar = a[i];
      keyBar = { id: bars[i].id, value: bars[i].value, tag: bars[i].tag };
      snap(3, "insertion_sort", "Line 3 extracts key = a[" + i + "] = " + keyVar + ".", null, {
        sortedPrefix: i,
        keySlot: i,
        showKey: true
      });
      jVar = i - 1;
      snap(4, "insertion_sort", "Line 4 starts scanning leftward at j = " + jVar + ".", null, {
        sortedPrefix: i,
        showKey: true
      });

      while (true) {
        var inBounds = jVar >= 0;
        var cond = false;
        if (inBounds) {
          comps += 1;
          cond = a[jVar] > keyVar;
        }
        var wPred = null;
        if ((i === 1 || i === 2) && jVar === i - 1) {
          wPred = predictTwo(
            "key = " + keyVar + " and neighbor a[" + jVar + "] = " + a[jVar] + ". Does the while loop shift right?",
            cond ? "Yes — " + a[jVar] + " > " + keyVar + ", shift right" : "No — " + a[jVar] + " <= " + keyVar + ", stop shifting",
            cond ? "No — stop immediately" : "Yes — shift right anyway",
            i % 2 === 1,
            cond ? "Since " + a[jVar] + " > " + keyVar + ", " + a[jVar] + " moves right to make room for key." : "Since " + a[jVar] + " <= " + keyVar + ", key fits right at j + 1 = " + (jVar + 1) + "."
          );
        }
        snap(
          5,
          "insertion_sort",
          inBounds
            ? "Line 5 checks j >= 0 and a[" + jVar + "] > key (" + a[jVar] + " > " + keyVar + ") -> " + (cond ? "True" : "False") + "."
            : "Line 5 checks j >= 0 (-1 >= 0) -> False; reached left wall!",
          wPred,
          {
            sortedPrefix: i,
            compareJ: inBounds ? jVar : null,
            showKey: true
          }
        );
        if (!cond) break;

        a[jVar + 1] = a[jVar];
        bars[jVar + 1] = { id: bars[jVar].id, value: bars[jVar].value, tag: bars[jVar].tag };
        bars[jVar] = { id: keyBar.id, value: keyBar.value, tag: keyBar.tag };
        writes += 1;
        snap(6, "insertion_sort", "Line 6 shifts a[" + jVar + "] (" + a[jVar] + ") right into slot [" + (jVar + 1) + "].", null, {
          sortedPrefix: i,
          shiftedSlot: jVar + 1,
          showKey: true
        });
        jVar = jVar - 1;
        snap(7, "insertion_sort", "Line 7 steps j backward to " + jVar + ".", null, {
          sortedPrefix: i,
          showKey: true
        });
      }

      a[jVar + 1] = keyVar;
      bars[jVar + 1] = keyBar;
      writes += 1;
      snap(8, "insertion_sort", "Line 8 drops key = " + keyVar + " into slot [" + (jVar + 1) + "]; prefix [0.." + i + "] is sorted.", null, {
        sortedPrefix: i + 1,
        placedSlot: jVar + 1
      });
    }

    snap(2, "insertion_sort", "Line 2 loop finishes; every reading is in sorted order.", null, { allDone: true });
    snap(9, "insertion_sort", "Line 9 returns sorted a.", null, { allDone: true });
    inFn = false;
    hasRes = true;
    snap(12, "<module>", "Line 12 prints sorted res = [" + a.join(", ") + "] (" + comps + " comparisons, " + writes + " writes).", null, {
      allDone: true
    });
    return steps;
  }

  /* --------------------------------------------------------------------------
     4. 3-Way Algorithm Race (Random vs Nearly Sorted vs Reversed)
     -------------------------------------------------------------------------- */
  var RACE_MODES = [
    { id: "random", label: "Random Data" },
    { id: "nearly_sorted", label: "Nearly Sorted Data" },
    { id: "reversed", label: "Reversed Data" }
  ];

  var RACE_DEFAULTS = {
    random: [42, 16, 35, 12, 28],
    nearly_sorted: [12, 24, 18, 36, 48],
    reversed: [50, 40, 30, 20, 10]
  };

  function getRaceCode(arr) {
    return [
      "def bubble_race(a):",
      "    n = len(a)",
      "    for p in range(n - 1):",
      "        swapped = False",
      "        for j in range(n - 1 - p):",
      "            if a[j] > a[j + 1]:",
      "                t = a[j]",
      "                a[j] = a[j + 1]",
      "                a[j + 1] = t",
      "                swapped = True",
      "        if not swapped:",
      "            return a",
      "    return a",
      "def selection_race(a):",
      "    n = len(a)",
      "    for i in range(n - 1):",
      "        m = i",
      "        for j in range(i + 1, n):",
      "            if a[j] < a[m]:",
      "                m = j",
      "        t = a[i]",
      "        a[i] = a[m]",
      "        a[m] = t",
      "    return a",
      "def insertion_race(a):",
      "    for i in range(1, len(a)):",
      "        key = a[i]",
      "        j = i - 1",
      "        while j >= 0 and a[j] > key:",
      "            a[j + 1] = a[j]",
      "            j = j - 1",
      "        a[j + 1] = key",
      "    return a",
      "base = [" + arr.join(", ") + "]",
      "b_out = bubble_race(base.copy())",
      "s_out = selection_race(base.copy())",
      "i_out = insertion_race(base.copy())",
      "print(b_out, s_out, i_out)"
    ];
  }

  function buildRaceTrace(orig, mode) {
    var base = orig.slice();
    var n = base.length;

    var bArr = base.slice();
    var sArr = base.slice();
    var iArr = base.slice();
    var bBars = makeTaggedItems(base);
    var sBars = makeTaggedItems(base);
    var iBars = makeTaggedItems(base);

    var bComps = 0;
    var bWrites = 0;
    var sComps = 0;
    var sWrites = 0;
    var iComps = 0;
    var iWrites = 0;

    var bDone = false;
    var sDone = false;
    var iDone = false;

    var hasBase = false;
    var hasBOut = false;
    var hasSOut = false;
    var hasIOut = false;

    var scopeMode = "none"; // "bubble" | "selection" | "insertion" | "none"
    var localVars = {};
    var bRoles = {};
    var sRoles = {};
    var iRoles = {};

    var steps = [];

    function snap(line, scope, caption, predict) {
      var vars = {};
      var aliases = {};
      var nextObj = 1;
      var baseId = null;
      if (hasBase) {
        baseId = "obj" + nextObj++;
        vars.base = base.slice();
        aliases.base = baseId;
      }
      var bId = null;
      if (hasBOut) {
        bId = "obj" + nextObj++;
        vars.b_out = bArr.slice();
        aliases.b_out = bId;
      }
      var sId = null;
      if (hasSOut) {
        sId = "obj" + nextObj++;
        vars.s_out = sArr.slice();
        aliases.s_out = sId;
      }
      var iId = null;
      if (hasIOut) {
        iId = "obj" + nextObj++;
        vars.i_out = iArr.slice();
        aliases.i_out = iId;
      }

      if (scopeMode !== "none") {
        var copyId = "obj" + nextObj++;
        if (scopeMode === "bubble") {
          vars.a = bArr.slice();
          aliases.a = copyId;
        } else if (scopeMode === "selection") {
          vars.a = sArr.slice();
          aliases.a = copyId;
        } else if (scopeMode === "insertion") {
          vars.a = iArr.slice();
          aliases.a = copyId;
        }
        Object.keys(localVars).forEach(function (k) {
          vars[k] = localVars[k];
        });
      }

      steps.push({
        line: line,
        scope: scope,
        vars: vars,
        aliases: aliases,
        counters: {
          Bubble: bComps + "+" + bWrites + "w",
          Selection: sComps + "+" + sWrites + "w",
          Insertion: iComps + "+" + iWrites + "w"
        },
        caption: caption,
        predict: predict || null,
        view: {
          bBars: cloneTagged(bBars),
          sBars: cloneTagged(sBars),
          iBars: cloneTagged(iBars),
          bRoles: Object.assign({}, bRoles),
          sRoles: Object.assign({}, sRoles),
          iRoles: Object.assign({}, iRoles),
          bStat: "cmp=" + bComps + " wr=" + bWrites + (bDone ? " ✓" : ""),
          sStat: "cmp=" + sComps + " wr=" + sWrites + (sDone ? " ✓" : ""),
          iStat: "cmp=" + iComps + " wr=" + iWrites + (iDone ? " ✓" : "")
        }
      });
    }

    function markAllDone(rolesObj) {
      for (var k = 0; k < n; k++) rolesObj[k] = "done";
    }

    snap(1, "<module>", "Line 1 defines bubble_race(a).");
    snap(14, "<module>", "Line 14 defines selection_race(a).");
    snap(25, "<module>", "Line 25 defines insertion_race(a).");
    hasBase = true;
    snap(34, "<module>", "Line 34 sets base = [" + base.join(", ") + "] (" + (mode || "random") + ").", {
      prompt: "Before running the 3 sorts on [" + base.join(", ") + "], which one makes the FEWEST element writes?",
      options: mode === "nearly_sorted"
        ? ["Selection Sort OR Insertion Sort (both tiny writes on nearly sorted!)", "Bubble Sort always makes zero writes"]
        : ["Selection Sort (at most n - 1 = " + (n - 1) + " swaps)", "Bubble Sort (always swaps once per pass)"],
      answer: 0,
      explain: "Selection Sort performs at most n - 1 swaps on ANY input; on nearly sorted data Insertion Sort only shifts inverted elements."
    });

    // Run Bubble
    scopeMode = "bubble";
    localVars = {};
    snap(35, "<module>", "Line 35 starts Bubble Sort on base.copy().");
    localVars.n = n;
    snap(2, "bubble_race", "Bubble: n = " + n + ".");
    var bReturnedEarly = false;
    for (var p = 0; p < n - 1; p++) {
      localVars.p = p;
      bRoles = {};
      for (var d = n - p; d < n; d++) bRoles[d] = "done";
      snap(3, "bubble_race", "Bubble pass p = " + p + ".");
      localVars.swapped = false;
      snap(4, "bubble_race", "Bubble: swapped = False.");
      for (var j = 0; j < n - 1 - p; j++) {
        localVars.j = j;
        bRoles = {};
        for (var d2 = n - p; d2 < n; d2++) bRoles[d2] = "done";
        snap(5, "bubble_race", "Bubble j = " + j + ".");
        bComps += 1;
        bRoles[j] = "compare";
        bRoles[j + 1] = "compare";
        var doSwap = bArr[j] > bArr[j + 1];
        snap(6, "bubble_race", "Bubble compares a[" + j + "] > a[" + (j + 1) + "] -> " + (doSwap ? "True" : "False") + ".");
        if (doSwap) {
          localVars.t = bArr[j];
          bRoles[j] = "move";
          bRoles[j + 1] = "move";
          snap(7, "bubble_race", "Bubble: t = " + localVars.t + ".");
          bArr[j] = bArr[j + 1];
          bWrites += 1;
          snap(8, "bubble_race", "Bubble shifts smaller left.");
          bArr[j + 1] = localVars.t;
          swapTagged(bBars, j, j + 1);
          bWrites += 1;
          snap(9, "bubble_race", "Bubble places larger right.");
          localVars.swapped = true;
          snap(10, "bubble_race", "Bubble: swapped = True.");
        }
      }
      if (n - 1 - p > 0) snap(5, "bubble_race", "Bubble inner scan finishes pass " + p + ".");
      snap(11, "bubble_race", "Bubble checks early exit: not swapped -> " + (!localVars.swapped ? "True" : "False") + ".");
      if (!localVars.swapped) {
        markAllDone(bRoles);
        bDone = true;
        snap(12, "bubble_race", "Bubble returns early!");
        bReturnedEarly = true;
        break;
      }
    }
    if (!bReturnedEarly) {
      markAllDone(bRoles);
      bDone = true;
      snap(3, "bubble_race", "Bubble outer loop completes.");
      snap(13, "bubble_race", "Bubble returns sorted list.");
    }
    hasBOut = true;
    scopeMode = "selection";
    localVars = {};
    snap(36, "<module>", "Line 36 starts Selection Sort on base.copy().");
    localVars.n = n;
    snap(15, "selection_race", "Selection: n = " + n + ".");
    for (var si = 0; si < n - 1; si++) {
      localVars.i = si;
      sRoles = {};
      for (var sd = 0; sd < si; sd++) sRoles[sd] = "done";
      snap(16, "selection_race", "Selection pass i = " + si + ".");
      localVars.m = si;
      sRoles[si] = "pivot";
      snap(17, "selection_race", "Selection: m = " + si + ".");
      for (var sj = si + 1; sj < n; sj++) {
        localVars.j = sj;
        sRoles = {};
        for (var sd2 = 0; sd2 < si; sd2++) sRoles[sd2] = "done";
        sRoles[localVars.m] = "pivot";
        snap(18, "selection_race", "Selection j = " + sj + ".");
        sComps += 1;
        sRoles[sj] = "compare";
        var smaller = sArr[sj] < sArr[localVars.m];
        snap(19, "selection_race", "Selection compares a[" + sj + "] < a[" + localVars.m + "] -> " + (smaller ? "True" : "False") + ".");
        if (smaller) {
          localVars.m = sj;
          sRoles = {};
          for (var sd3 = 0; sd3 < si; sd3++) sRoles[sd3] = "done";
          sRoles[sj] = "pivot";
          snap(20, "selection_race", "Selection updates m = " + sj + ".");
        }
      }
      snap(18, "selection_race", "Selection scan finds min index m = " + localVars.m + ".");
      localVars.t = sArr[si];
      sRoles = {};
      for (var sd4 = 0; sd4 < si; sd4++) sRoles[sd4] = "done";
      sRoles[si] = "move";
      sRoles[localVars.m] = "move";
      snap(21, "selection_race", "Selection: t = a[" + si + "] = " + localVars.t + ".");
      sArr[si] = sArr[localVars.m];
      sWrites += 1;
      snap(22, "selection_race", "Selection writes minimum to slot " + si + ".");
      sArr[localVars.m] = localVars.t;
      swapTagged(sBars, si, localVars.m);
      sWrites += 1;
      snap(23, "selection_race", "Selection completes swap for slot " + si + ".");
    }
    markAllDone(sRoles);
    sDone = true;
    snap(16, "selection_race", "Selection outer loop ends.");
    snap(24, "selection_race", "Selection returns sorted list.");

    hasSOut = true;
    scopeMode = "insertion";
    localVars = {};
    snap(37, "<module>", "Line 37 starts Insertion Sort on base.copy().");
    for (var ii = 1; ii < n; ii++) {
      localVars.i = ii;
      iRoles = {};
      for (var id = 0; id < ii; id++) iRoles[id] = "done";
      snap(26, "insertion_race", "Insertion picks i = " + ii + ".");
      localVars.key = iArr[ii];
      var kBar = { id: iBars[ii].id, value: iBars[ii].value, tag: iBars[ii].tag };
      iRoles[ii] = "pivot";
      snap(27, "insertion_race", "Insertion saves key = " + localVars.key + ".");
      localVars.j = ii - 1;
      snap(28, "insertion_race", "Insertion sets j = " + localVars.j + ".");
      while (true) {
        var inB = localVars.j >= 0;
        var condI = false;
        if (inB) {
          iComps += 1;
          condI = iArr[localVars.j] > localVars.key;
        }
        iRoles = {};
        for (var id2 = 0; id2 < ii; id2++) iRoles[id2] = "done";
        if (inB) iRoles[localVars.j] = "compare";
        snap(29, "insertion_race", inB ? "Insertion tests a[" + localVars.j + "] > key -> " + (condI ? "True" : "False") + "." : "Insertion hits left edge j = -1 -> False.");
        if (!condI) break;
        iArr[localVars.j + 1] = iArr[localVars.j];
        iBars[localVars.j + 1] = { id: iBars[localVars.j].id, value: iBars[localVars.j].value, tag: iBars[localVars.j].tag };
        iBars[localVars.j] = { id: kBar.id, value: kBar.value, tag: kBar.tag };
        iWrites += 1;
        iRoles[localVars.j + 1] = "move";
        snap(30, "insertion_race", "Insertion shifts a[" + localVars.j + "] right.");
        localVars.j = localVars.j - 1;
        snap(31, "insertion_race", "Insertion steps j to " + localVars.j + ".");
      }
      iArr[localVars.j + 1] = localVars.key;
      iBars[localVars.j + 1] = kBar;
      iWrites += 1;
      for (var id3 = 0; id3 <= ii; id3++) iRoles[id3] = "done";
      snap(32, "insertion_race", "Insertion drops key = " + localVars.key + " at index " + (localVars.j + 1) + ".");
    }
    markAllDone(iRoles);
    iDone = true;
    snap(26, "insertion_race", "Insertion outer loop finishes.");
    snap(33, "insertion_race", "Insertion returns sorted list.");

    scopeMode = "none";
    hasIOut = true;
    snap(
      38,
      "<module>",
      "Race complete! Bubble: " + bComps + " cmp / " + bWrites + " wr | Selection: " + sComps + " cmp / " + sWrites + " wr | Insertion: " + iComps + " cmp / " + iWrites + " wr."
    );
    return steps;
  }

  /* --------------------------------------------------------------------------
     Specs & Mount
     -------------------------------------------------------------------------- */
  var ANIMS = [
    {
      id: "w4-bubble-sort",
      title: "1. Bubble Sort — Adjacent Swaps & Early Exit",
      roles: ["neutral", "compare", "move", "done"],
      defaultInputText: "38, 15, 29, 12, 24",
      defaultInput: [38, 15, 29, 12, 24],
      defaultValue: [38, 15, 29, 12, 24],
      inputPlaceholder: "4 to 7 ints, e.g. 38, 15, 29, 12, 24",
      getCode: getBubbleCode,
      parseInput: function (s) { return parseListInput(s, 4, 7); },
      randomInput: function (mode, rng) {
        var r = rng || Math.random;
        var len = 4 + Math.floor(r() * 3);
        var arr = [];
        for (var k = 0; k < len; k++) arr.push(10 + Math.floor(r() * 80));
        return { text: arr.join(", "), value: arr };
      },
      buildFrames: buildBubbleTrace,
      initStage: function (stage) {
        var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("viewBox", "0 0 650 252");
        stage.appendChild(svg);
        return {
          bars: global.DSAViz.createBarChart(svg, { x: 40, y: 26, width: 570, height: 132 }),
          vars: global.DSAViz.createVarStrip(svg, { x: 40, y: 196 })
        };
      },
      updateStage: function (api, frame) {
        var v = frame.view;
        api.bars.update(v.bars, {
          roles: v.roles,
          pointers: v.ptrs,
          statText: "cmp=" + frame.counters.Comparisons + " swaps=" + frame.counters.Swaps
        });
        var chips = [];
        ["n", "p", "j", "swapped", "temp"].forEach(function (nm) {
          if (Object.prototype.hasOwnProperty.call(frame.vars, nm)) {
            chips.push({ name: nm, value: String(frame.vars[nm]), role: nm === "temp" ? "move" : (nm === "j" ? "compare" : "active") });
          }
        });
        api.vars.update(chips);
      }
    },
    {
      id: "w4-selection-sort",
      title: "2. Selection Sort — Minimum Scan & Single Swap Per Pass",
      roles: ["neutral", "active", "pivot", "compare", "move", "done"],
      defaultInputText: "42, 18, 36, 11, 25",
      defaultInput: [42, 18, 36, 11, 25],
      defaultValue: [42, 18, 36, 11, 25],
      inputPlaceholder: "4 to 7 ints, e.g. 42, 18, 36, 11, 25",
      getCode: getSelectionCode,
      parseInput: function (s) { return parseListInput(s, 4, 7); },
      randomInput: function (mode, rng) {
        var r = rng || Math.random;
        var len = 4 + Math.floor(r() * 3);
        var arr = [];
        for (var k = 0; k < len; k++) arr.push(10 + Math.floor(r() * 80));
        return { text: arr.join(", "), value: arr };
      },
      buildFrames: buildSelectionTrace,
      initStage: function (stage) {
        var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("viewBox", "0 0 650 264");
        stage.appendChild(svg);
        return {
          bars: global.DSAViz.createBarChart(svg, { x: 40, y: 26, width: 570, height: 132 }),
          vars: global.DSAViz.createVarStrip(svg, { x: 40, y: 208 })
        };
      },
      updateStage: function (api, frame) {
        var v = frame.view;
        api.bars.update(v.bars, {
          roles: v.roles,
          pointers: v.ptrs,
          statText: "cmp=" + frame.counters.Comparisons + " swaps=" + frame.counters.Swaps
        });
        var chips = [];
        ["n", "i", "min_idx", "j", "temp"].forEach(function (nm) {
          if (Object.prototype.hasOwnProperty.call(frame.vars, nm)) {
            var r = nm === "min_idx" ? "pivot" : (nm === "temp" ? "move" : (nm === "j" ? "compare" : "active"));
            chips.push({ name: nm, value: String(frame.vars[nm]), role: r });
          }
        });
        api.vars.update(chips);
      }
    },
    {
      id: "w4-insertion-sort",
      title: "3. Insertion Sort — Key Extraction & Rightward Shift",
      roles: ["neutral", "pivot", "compare", "move", "done"],
      defaultInputText: "32, 16, 32, 12, 26",
      defaultInput: [32, 16, 32, 12, 26],
      defaultValue: [32, 16, 32, 12, 26],
      inputPlaceholder: "4 to 7 ints (duplicates get A/B tags!)",
      getCode: getInsertionCode,
      parseInput: function (s) { return parseListInput(s, 4, 7); },
      randomInput: function (mode, rng) {
        var r = rng || Math.random;
        var len = 4 + Math.floor(r() * 3);
        var arr = [];
        for (var k = 0; k < len; k++) arr.push(10 + Math.floor(r() * 50));
        return { text: arr.join(", "), value: arr };
      },
      buildFrames: buildInsertionTrace,
      initStage: function (stage) {
        var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("viewBox", "0 0 650 256");
        stage.appendChild(svg);
        return {
          bars: global.DSAViz.createBarChart(svg, { x: 40, y: 26, width: 570, height: 132 }),
          vars: global.DSAViz.createVarStrip(svg, { x: 40, y: 200 })
        };
      },
      updateStage: function (api, frame) {
        var v = frame.view;
        api.bars.update(v.bars, {
          roles: v.roles,
          pointers: v.ptrs,
          statText: "cmp=" + frame.counters.Comparisons + " writes=" + frame.counters.Writes
        });
        var chips = [];
        ["i", "key", "j"].forEach(function (nm) {
          if (Object.prototype.hasOwnProperty.call(frame.vars, nm)) {
            chips.push({ name: nm, value: String(frame.vars[nm]), role: nm === "key" ? "pivot" : "active" });
          }
        });
        api.vars.update(chips);
      }
    },
    {
      id: "w4-sort-race",
      title: "4. 3-Way Algorithm Race — Random vs. Nearly Sorted vs. Reversed",
      roles: ["neutral", "compare", "move", "pivot", "done"],
      modes: RACE_MODES,
      defaultInputText: "42, 16, 35, 12, 28",
      defaultInput: [42, 16, 35, 12, 28],
      defaultValue: [42, 16, 35, 12, 28],
      inputPlaceholder: "4 to 6 ints, e.g. 12, 24, 18, 36, 48",
      getCode: getRaceCode,
      parseInput: function (s, mode) {
        if (!s || s === RACE_DEFAULTS.random.join(", ") || s === RACE_DEFAULTS.nearly_sorted.join(", ") || s === RACE_DEFAULTS.reversed.join(", ")) {
          var preset = RACE_DEFAULTS[mode || "random"] || RACE_DEFAULTS.random;
          return { ok: true, value: preset.slice() };
        }
        return parseListInput(s, 4, 6);
      },
      randomInput: function (mode, rng) {
        var r = rng || Math.random;
        var arr = [];
        for (var k = 0; k < 5; k++) arr.push(10 + Math.floor(r() * 55));
        if (mode === "nearly_sorted") {
          arr.sort(function (a, b) { return a - b; });
          var tmp = arr[1]; arr[1] = arr[2]; arr[2] = tmp;
        } else if (mode === "reversed") {
          arr.sort(function (a, b) { return b - a; });
        }
        return { text: arr.join(", "), value: arr };
      },
      buildFrames: buildRaceTrace,
      initStage: function (stage) {
        var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("viewBox", "0 0 650 375");
        stage.appendChild(svg);
        return {
          bubble: global.DSAViz.createBarChart(svg, { x: 40, y: 24, width: 570, height: 82, label: "Bubble Sort" }),
          selection: global.DSAViz.createBarChart(svg, { x: 40, y: 144, width: 570, height: 82, label: "Selection Sort" }),
          insertion: global.DSAViz.createBarChart(svg, { x: 40, y: 264, width: 570, height: 82, label: "Insertion Sort" })
        };
      },
      updateStage: function (api, frame) {
        var v = frame.view;
        api.bubble.update(v.bBars, { roles: v.bRoles, statText: v.bStat });
        api.selection.update(v.sBars, { roles: v.sRoles, statText: v.sStat });
        api.insertion.update(v.iBars, { roles: v.iRoles, statText: v.iStat });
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
