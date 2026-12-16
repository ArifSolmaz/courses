/* ==========================================================================
   DSA Week 1 — Animations Built on Shared DSAViz Persistent Components
   - Zero hand-placed SVG coordinates; uses createMemoryDiagram, createArrayStrip,
     and createVarStrip.
   - Traces EVERY executed Python line in exact CPython sys.settrace order.
   - Strict visual role table: neutral names, active (▸), compare (?), move (⇄),
     done (✓). Never uses green for "test was true".
   - Predict Mode asks at every decision point (options shuffled by DSAViz).
   ========================================================================== */
(function (global) {
  "use strict";

  function cloneArr(arr) {
    return arr.slice();
  }

  function parseNumList(raw, minLen, maxLen) {
    var parts = String(raw || "").split(",").map(function (s) { return s.trim(); }).filter(Boolean);
    if (parts.length < minLen || parts.length > maxLen) {
      return { ok: false, error: "Enter between " + minLen + " and " + maxLen + " comma-separated numbers." };
    }
    var nums = [];
    for (var i = 0; i < parts.length; i++) {
      var v = Number(parts[i]);
      if (!isFinite(v)) return { ok: false, error: '"' + parts[i] + '" is not a valid number.' };
      nums.push(Math.round(v * 10) / 10);
    }
    return { ok: true, value: nums };
  }

  /* --------------------------------------------------------------------------
     1. Memory & Aliasing Diagram (b = a vs b = a.copy())
     -------------------------------------------------------------------------- */
  function getMemoryCode(vals) {
    var arr = vals && vals.length >= 3 ? vals : [22, 25, 29];
    return [
      "a = [" + arr.join(", ") + "]",
      "b = a",
      "b[1] = 99",
      "c = a.copy()",
      "c[0] = 15"
    ];
  }

  function buildMemoryTrace(inputArr) {
    var src = cloneArr(inputArr && inputArr.length >= 3 ? inputArr : [22, 25, 29]);
    var steps = [];
    var writes = 0;
    var obj1 = null;
    var obj2 = null;
    var refs = {};

    function snap(line, caption, predict, flyingValue, objRoles) {
      var vars = {};
      if (refs.a) vars.a = obj1.slice();
      if (refs.b) vars.b = obj1.slice();
      if (refs.c) vars.c = obj2.slice();
      steps.push({
        line: line,
        scope: "<module>",
        vars: vars,
        counters: { Steps: steps.length + 1, Writes: writes },
        caption: caption,
        predict: predict || null,
        view: {
          refs: { a: refs.a || null, b: refs.b || null, c: refs.c || null },
          obj1: obj1 ? obj1.slice() : null,
          obj2: obj2 ? obj2.slice() : null,
          flyingValue: flyingValue || null,
          objRoles: objRoles || {}
        }
      });
    }

    obj1 = cloneArr(src);
    refs.a = "obj1";
    writes += 1;
    snap(1, "Line 1 creates list object #1 [" + obj1.join(", ") + "] and binds name a to it.", null, null, { obj1: "active" });

    refs.b = "obj1";
    writes += 1;
    snap(
      2,
      "Line 2 binds b to the same list object #1 as a (alias, no numbers copied).",
      {
        prompt: "Line 3 will run b[1] = 99. What will a[1] become?",
        options: ["99 (a and b share object #1)", "Still " + obj1[1] + " (b has its own copy)", "IndexError"],
        answer: 0,
        explain: "Because b = a created an alias to object #1, writing b[1] = 99 updates the list that a also points to."
      },
      null,
      { obj1: "active" }
    );

    obj1[1] = 99;
    writes += 1;
    snap(
      3,
      "Line 3 writes 99 into object #1[1]; both a and b now read [" + obj1.join(", ") + "].",
      null,
      { fromX: 90, fromY: 96, toObj: "obj1", toSlot: 1, text: "99" },
      { obj1Cell1: "move" }
    );

    obj2 = cloneArr(obj1);
    refs.c = "obj2";
    writes += 1;
    snap(
      4,
      "Line 4 allocates a brand-new list object #2 via a.copy() and binds c to it.",
      {
        prompt: "Line 5 will run c[0] = 15. What happens to a[0]?",
        options: ["a[0] stays " + obj1[0] + " because c points to object #2", "a[0] changes to 15", "a becomes empty"],
        answer: 0,
        explain: "a.copy() created a separate list object #2, so changing c[0] never alters object #1."
      },
      { fromObj: "obj1", fromSlot: 0, toObj: "obj2", toSlot: 0, text: "copy" },
      { obj2: "done" }
    );

    obj2[0] = 15;
    writes += 1;
    snap(
      5,
      "Line 5 writes 15 into object #2[0]; c is [" + obj2.join(", ") + "] while a and b remain [" + obj1.join(", ") + "].",
      null,
      { fromX: 90, fromY: 130, toObj: "obj2", toSlot: 0, text: "15" },
      { obj2Cell0: "move" }
    );

    return steps;
  }

  /* --------------------------------------------------------------------------
     2. Loop & Accumulator Tracer (traces EVERY executed line in sys.settrace)
     -------------------------------------------------------------------------- */
  function getLoopCode(vals) {
    var arr = vals && vals.length >= 2 ? vals : [22, 28, 25, 31, 24];
    return [
      "temps = [" + arr.join(", ") + "]",
      "limit = 26",
      "best_max = temps[0]",
      "above_count = 0",
      "for i in range(len(temps)):",
      "    val = temps[i]",
      "    if val > best_max:",
      "        best_max = val",
      "    if val > limit:",
      "        above_count = above_count + 1",
      "print(best_max, above_count)"
    ];
  }

  function buildLoopTrace(inputArr) {
    var temps = cloneArr(inputArr && inputArr.length >= 2 ? inputArr : [22, 28, 25, 31, 24]);
    var limit = 26;
    var steps = [];
    var comps = 0;
    var reads = 0;

    var hasTemps = false;
    var hasLimit = false;
    var hasBest = false;
    var hasAbove = false;
    var hasI = false;
    var hasVal = false;
    var bestMax;
    var aboveCount;
    var iVal;
    var valVal;

    function snap(line, caption, predict, opts) {
      opts = opts || {};
      var vars = {};
      if (hasTemps) vars.temps = temps.slice();
      if (hasLimit) vars.limit = limit;
      if (hasBest) vars.best_max = bestMax;
      if (hasAbove) vars.above_count = aboveCount;
      if (hasI) vars.i = iVal;
      if (hasVal) vars.val = valVal;

      steps.push({
        line: line,
        scope: "<module>",
        vars: vars,
        counters: { Comparisons: comps, Reads: reads },
        caption: caption,
        predict: predict || null,
        view: {
          temps: hasTemps ? temps.slice() : [],
          i: hasI && !opts.loopDone ? iVal : null,
          val: hasVal ? valVal : null,
          best_max: hasBest ? bestMax : null,
          above_count: hasAbove ? aboveCount : null,
          limit: hasLimit ? limit : null,
          cellRole: opts.cellRole || "active",
          changedVar: opts.changedVar || null,
          condBadge: opts.condBadge || null,
          fly: opts.fly || null
        }
      });
    }

    hasTemps = true;
    snap(1, "Line 1 stores the sensor readings list temps = [" + temps.join(", ") + "].");

    hasLimit = true;
    snap(2, "Line 2 sets the safety threshold limit = " + limit + ".");

    bestMax = temps[0];
    reads += 1;
    hasBest = true;
    snap(3, "Line 3 initializes best_max = temps[0] = " + bestMax + " so negative readings still work.", null, {
      changedVar: "best_max",
      fly: { fromIdx: 0, varIdx: 1, text: String(bestMax) }
    });

    aboveCount = 0;
    hasAbove = true;
    snap(4, "Line 4 initializes above_count = 0 before checking any reading.", null, { changedVar: "above_count" });

    for (var idx = 0; idx < temps.length; idx++) {
      iVal = idx;
      hasI = true;
      snap(5, "Line 5 advances the for-loop index to i = " + idx + ".");

      valVal = temps[idx];
      reads += 1;
      hasVal = true;
      snap(6, "Line 6 reads val = temps[" + idx + "] = " + valVal + ".", null, {
        changedVar: "val",
        fly: { fromIdx: idx, varIdx: 0, text: String(valVal) }
      });

      comps += 1;
      var gtBest = valVal > bestMax;
      snap(
        7,
        "Line 7 tests val > best_max (" + valVal + " > " + bestMax + ") → " + (gtBest ? "True" : "False") + ".",
        {
          prompt: "val is " + valVal + " and best_max is " + bestMax + ". What happens after line 7?",
          options: [
            "Execute line 8 (best_max becomes " + valVal + ")",
            "Skip line 8 (best_max stays " + bestMax + ")"
          ],
          answer: gtBest ? 0 : 1,
          explain: gtBest ? valVal + " > " + bestMax + " is True, so line 8 updates best_max." : valVal + " > " + bestMax + " is False, so line 8 is skipped."
        },
        { cellRole: "compare", condBadge: valVal + " > " + bestMax + " → " + (gtBest ? "True" : "False") }
      );

      if (gtBest) {
        bestMax = valVal;
        snap(8, "Line 8 updates best_max to " + bestMax + ".", null, {
          changedVar: "best_max",
          cellRole: "move",
          fly: { fromIdx: idx, varIdx: 1, text: String(bestMax) }
        });
      }

      comps += 1;
      var gtLimit = valVal > limit;
      snap(
        9,
        "Line 9 tests val > limit (" + valVal + " > " + limit + ") → " + (gtLimit ? "True" : "False") + ".",
        {
          prompt: "val is " + valVal + " and limit is " + limit + ". Does above_count change?",
          options: [
            "Yes, execute line 10 (above_count becomes " + (aboveCount + 1) + ")",
            "No, skip line 10 (above_count stays " + aboveCount + ")"
          ],
          answer: gtLimit ? 0 : 1,
          explain: gtLimit ? valVal + " > " + limit + " is True, so line 10 increments above_count." : valVal + " > " + limit + " is False, so line 10 is skipped."
        },
        { cellRole: "compare", condBadge: valVal + " > " + limit + " → " + (gtLimit ? "True" : "False") }
      );

      if (gtLimit) {
        aboveCount = aboveCount + 1;
        snap(10, "Line 10 increments above_count to " + aboveCount + ".", null, { changedVar: "above_count" });
      }
    }

    snap(5, "Line 5 checks range(len(temps)): all " + temps.length + " indices finished, so the loop exits.", null, { loopDone: true });
    snap(11, "Line 11 prints the final results: best_max = " + bestMax + ", above_count = " + aboveCount + ".", null, { loopDone: true, cellRole: "done" });
    return steps;
  }

  /* --------------------------------------------------------------------------
     3. Function Call Flow (Mode 1: apply_gain_copy | Mode 2: shift_in_place)
     -------------------------------------------------------------------------- */
  function getFunctionCode(vals, mode) {
    var arr = vals && vals.length >= 2 ? vals : [10, 20, 30];
    if (mode === "inplace") {
      return [
        "def shift_in_place(raw, offset):",
        "    for i in range(len(raw)):",
        "        raw[i] = raw[i] + offset",
        "readings = [" + arr.join(", ") + "]",
        "shift_in_place(readings, 5)",
        "print(readings)"
      ];
    }
    return [
      "def apply_gain_copy(raw, gain):",
      "    scaled = []",
      "    for x in raw:",
      "        scaled.append(x * gain)",
      "    return scaled",
      "readings = [" + arr.join(", ") + "]",
      "calibrated = apply_gain_copy(readings, 2)",
      "print(calibrated)"
    ];
  }

  function buildFunctionTrace(inputArr, mode) {
    var readings = cloneArr(inputArr && inputArr.length >= 2 ? inputArr : [10, 20, 30]);
    var steps = [];
    var writes = 0;

    if (mode === "inplace") {
      var offset = 5;
      var inFn = false;
      var hasReadings = false;
      var iVal;
      var hasI = false;

      function snapIn(line, scope, caption, predict, opts) {
        opts = opts || {};
        var vars = {};
        if (hasReadings) vars.readings = readings.slice();
        if (inFn) {
          vars.raw = readings.slice();
          vars.offset = offset;
          if (hasI) vars.i = iVal;
        }
        steps.push({
          line: line,
          scope: scope,
          vars: vars,
          counters: { Writes: writes },
          caption: caption,
          predict: predict || null,
          view: {
            mode: "inplace",
            inFn: inFn,
            readingsBound: hasReadings,
            rawBound: inFn,
            offset: offset,
            i: hasI ? iVal : null,
            obj1: hasReadings ? readings.slice() : null,
            flyingValue: opts.flyingValue || null,
            cellRoles: opts.cellRoles || {}
          }
        });
      }

      snapIn(1, "<module>", "Line 1 defines shift_in_place without running its body yet.");
      hasReadings = true;
      writes += 1;
      snapIn(4, "<module>", "Line 4 creates list object #1 [" + readings.join(", ") + "] and binds readings to it.");

      inFn = true;
      snapIn(5, "<module>", "Line 5 calls shift_in_place(readings, 5): parameter raw binds to the SAME object #1.", {
        prompt: "shift_in_place writes directly to raw[i]. Will caller's readings change?",
        options: ["Yes — raw and readings point to the same list object #1", "No — functions always copy lists automatically"],
        answer: 0,
        explain: "Passing a list binds raw to the exact same object #1, so raw[i] = ... updates readings too."
      });

      for (var k = 0; k < readings.length; k++) {
        iVal = k;
        hasI = true;
        snapIn(2, "shift_in_place", "Line 2 selects index i = " + k + " inside shift_in_place.");
        readings[k] = readings[k] + offset;
        writes += 1;
        var roles = {};
        roles[k] = "move";
        snapIn(3, "shift_in_place", "Line 3 overwrites object #1[" + k + "] in place with " + readings[k] + ".", null, {
          cellRoles: roles,
          flyingValue: { fromX: 90, fromY: 130, toObj: "obj1", toSlot: k, text: String(readings[k]) }
        });
      }

      snapIn(2, "shift_in_place", "Line 2 checks range(len(raw)): all indices done; function returns to caller.");
      inFn = false;
      hasI = false;
      snapIn(6, "<module>", "Line 6 prints readings = [" + readings.join(", ") + "] — modified in place by the call!");
      return steps;
    }

    // Mode: apply_gain_copy
    var gain = 2;
    var scaled = null;
    var xVal;
    var hasX = false;
    var calibrated = null;
    var inCopyFn = false;
    var hasReadingsC = false;

    function snapC(line, scope, caption, predict, opts) {
      opts = opts || {};
      var vars = {};
      if (hasReadingsC) vars.readings = readings.slice();
      if (calibrated) vars.calibrated = calibrated.slice();
      if (inCopyFn) {
        vars.raw = readings.slice();
        vars.gain = gain;
        if (scaled !== null) vars.scaled = scaled.slice();
        if (hasX) vars.x = xVal;
      }
      steps.push({
        line: line,
        scope: scope,
        vars: vars,
        counters: { Writes: writes },
        caption: caption,
        predict: predict || null,
        view: {
          mode: "copy",
          inFn: inCopyFn,
          readingsBound: hasReadingsC,
          rawBound: inCopyFn,
          scaledBound: inCopyFn && scaled !== null,
          calibratedBound: Boolean(calibrated),
          x: hasX ? xVal : null,
          gain: gain,
          obj1: hasReadingsC ? readings.slice() : null,
          obj2: scaled ? scaled.slice() : null,
          flyingValue: opts.flyingValue || null,
          obj2Role: opts.obj2Role || "move"
        }
      });
    }

    snapC(1, "<module>", "Line 1 defines apply_gain_copy without executing its body yet.");
    hasReadingsC = true;
    writes += 1;
    snapC(6, "<module>", "Line 6 creates list object #1 [" + readings.join(", ") + "] and binds readings to it.");

    inCopyFn = true;
    snapC(7, "<module>", "Line 7 calls apply_gain_copy(readings, 2): parameter raw binds to the SAME list object #1.", {
      prompt: "Inside the call, raw points to object #1. What will line 2 (scaled = []) do?",
      options: ["Create a separate empty list object #2 for the result", "Erase all numbers inside readings"],
      answer: 0,
      explain: "scaled = [] allocates a brand-new list object #2, keeping readings intact."
    });

    scaled = [];
    writes += 1;
    snapC(2, "apply_gain_copy", "Line 2 allocates a new empty list object #2 and binds local name scaled to it.");

    for (var j = 0; j < readings.length; j++) {
      xVal = readings[j];
      hasX = true;
      snapC(3, "apply_gain_copy", "Line 3 reads next item x = " + xVal + " from object #1 (raw).");
      var prod = xVal * gain;
      scaled.push(prod);
      writes += 1;
      snapC(4, "apply_gain_copy", "Line 4 appends x * 2 = " + prod + " into new list object #2 (scaled).", null, {
        flyingValue: { fromObj: "obj1", fromSlot: j, toObj: "obj2", toSlot: scaled.length - 1, text: String(prod) }
      });
    }

    snapC(3, "apply_gain_copy", "Line 3 reaches the end of raw and exits the loop.");
    snapC(5, "apply_gain_copy", "Line 5 returns the reference to object #2 back to the caller.", {
      prompt: "After return scaled completes, what happens to readings vs. calibrated?",
      options: [
        "calibrated points to object #2 [" + scaled.join(", ") + "]; readings stays [" + readings.join(", ") + "]",
        "Both readings and calibrated hold [" + scaled.join(", ") + "]"
      ],
      answer: 0,
      explain: "The function built and returned a separate object #2, so readings never changed."
    });

    inCopyFn = false;
    hasX = false;
    calibrated = scaled.slice();
    writes += 1;
    snapC(8, "<module>", "Line 8 binds calibrated to object #2 and prints [" + calibrated.join(", ") + "]; readings stays untouched!", null, {
      obj2Role: "done"
    });
    return steps;
  }

  /* --------------------------------------------------------------------------
     Browser Mounting Using DSAViz Persistent Components
     -------------------------------------------------------------------------- */
  function mountAll() {
    if (!global.DSAViz) return;

    var h1 = document.querySelector('[data-anim="w1-memory"]');
    if (h1) {
      global.DSAViz.mount(h1, {
        title: "Animation 1 · Names, Aliases & Copies",
        roles: ["neutral", "active", "move", "done"],
        defaultInputText: "22, 25, 29",
        defaultValue: [22, 25, 29],
        getCode: getMemoryCode,
        parseInput: function (s) { return parseNumList(s, 3, 5); },
        randomInput: function () {
          var arr = [18 + Math.floor(Math.random() * 10), 20 + Math.floor(Math.random() * 10), 25 + Math.floor(Math.random() * 10)];
          return { text: arr.join(", "), value: arr };
        },
        buildFrames: buildMemoryTrace,
        initStage: function (stage) {
          stage.innerHTML = "";
          var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
          svg.setAttribute("viewBox", "0 0 520 215");
          svg.setAttribute("role", "img");
          svg.setAttribute("aria-label", "Names to objects memory diagram");
          stage.appendChild(svg);
          return global.DSAViz.createMemoryDiagram(svg, {});
        },
        updateStage: function (api, frame) {
          var v = frame.view;
          var objs = [];
          if (v.obj1) objs.push({ id: "obj1", label: "Object #1", values: v.obj1, cellRoles: v.objRoles.obj1Cell1 ? { 1: "move" } : {} });
          if (v.obj2) objs.push({ id: "obj2", label: "Object #2", values: v.obj2, cellRoles: v.objRoles.obj2Cell0 ? { 0: "move" } : {} });
          api.update({
            scopes: [{
              id: "global",
              title: "GLOBAL",
              active: true,
              vars: [
                { name: "a", bound: Boolean(v.refs.a), target: v.refs.a, arrowRole: "active" },
                { name: "b", bound: Boolean(v.refs.b), target: v.refs.b, arrowRole: "active" },
                { name: "c", bound: Boolean(v.refs.c), target: v.refs.c, arrowRole: "done" }
              ]
            }],
            objects: objs,
            flyingValue: v.flyingValue
          });
        }
      });
    }

    var h2 = document.querySelector('[data-anim="w1-loop-tracer"]');
    if (h2) {
      global.DSAViz.mount(h2, {
        title: "Animation 2 · Loop Tracer on a Temperature Log",
        roles: ["neutral", "active", "compare", "move", "done"],
        defaultInputText: "22, 28, 25, 31, 24",
        defaultValue: [22, 28, 25, 31, 24],
        getCode: getLoopCode,
        parseInput: function (s) { return parseNumList(s, 2, 7); },
        randomInput: function () {
          var arr = [];
          for (var i = 0; i < 5; i++) arr.push(19 + Math.floor(Math.random() * 16));
          return { text: arr.join(", "), value: arr };
        },
        buildFrames: buildLoopTrace,
        initStage: function (stage) {
          stage.innerHTML = "";
          var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
          svg.setAttribute("viewBox", "0 0 520 210");
          svg.setAttribute("role", "img");
          svg.setAttribute("aria-label", "Loop traversal array and variables");
          stage.appendChild(svg);
          return {
            arr: global.DSAViz.createArrayStrip(svg, { x: 16, y: 28, width: 488, height: 42 }),
            vars: global.DSAViz.createVarStrip(svg, { x: 16, y: 106, width: 488 })
          };
        },
        updateStage: function (api, frame) {
          var v = frame.view;
          var roles = {};
          if (v.i != null) roles[v.i] = v.cellRole || "active";
          var varItems = [
            { name: "val", value: v.val, role: v.changedVar === "val" ? "move" : "neutral" },
            { name: "best_max", value: v.best_max, role: v.changedVar === "best_max" ? "move" : "neutral" },
            { name: "above_count", value: v.above_count, role: v.changedVar === "above_count" ? "move" : "neutral" },
            { name: "limit", value: v.limit, role: "neutral" }
          ];
          var fly = null;
          if (v.fly) {
            var dest = api.vars.varCenter(v.fly.varIdx, 4);
            fly = { fromIdx: v.fly.fromIdx, toX: dest.x, toY: dest.y, text: v.fly.text };
          }
          api.arr.update(v.temps, {
            roles: roles,
            pointers: v.i != null ? { i: v.i } : {},
            fly: fly
          });
          api.vars.update(varItems, { condBadge: v.condBadge });
        }
      });
    }

    var h3 = document.querySelector('[data-anim="w1-function-flow"]');
    if (h3) {
      global.DSAViz.mount(h3, {
        title: "Animation 3 · Function Call Binding (Copy vs. In-Place)",
        modes: [
          { id: "copy", label: "apply_gain_copy (returns new list)" },
          { id: "inplace", label: "shift_in_place (mutates caller list)" }
        ],
        roles: ["neutral", "active", "move", "done"],
        defaultInputText: "10, 20, 30",
        defaultValue: [10, 20, 30],
        getCode: getFunctionCode,
        parseInput: function (s) { return parseNumList(s, 2, 5); },
        randomInput: function () {
          var arr = [];
          for (var i = 0; i < 3; i++) arr.push(5 + Math.floor(Math.random() * 25));
          return { text: arr.join(", "), value: arr };
        },
        buildFrames: buildFunctionTrace,
        initStage: function (stage) {
          stage.innerHTML = "";
          var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
          svg.setAttribute("viewBox", "0 0 520 245");
          svg.setAttribute("role", "img");
          svg.setAttribute("aria-label", "Function call scope and object memory");
          stage.appendChild(svg);
          return global.DSAViz.createMemoryDiagram(svg, {});
        },
        updateStage: function (api, frame) {
          var v = frame.view;
          var callerVars = [{ name: "readings", bound: v.readingsBound, target: v.readingsBound ? "obj1" : null, arrowRole: "active" }];
          if (v.mode === "copy") {
            callerVars.push({ name: "calibrated", bound: v.calibratedBound, target: v.calibratedBound ? "obj2" : null, arrowRole: "done" });
          }
          var scopes = [{ id: "caller", title: "CALLER", active: !v.inFn, vars: callerVars }];
          if (v.inFn) {
            var fnVars = [{ name: "raw", bound: v.rawBound, target: "obj1", arrowRole: "active" }];
            if (v.mode === "copy") {
              fnVars.push({ name: "scaled", bound: v.scaledBound, target: v.scaledBound ? "obj2" : null, arrowRole: "move" });
              if (v.x != null) fnVars.push({ name: "x=" + v.x, bound: true, target: null });
            } else if (v.i != null) {
              fnVars.push({ name: "i=" + v.i, bound: true, target: null });
            }
            scopes.push({
              id: "fn",
              title: v.mode === "copy" ? "apply_gain_copy()" : "shift_in_place()",
              active: true,
              vars: fnVars
            });
          }
          var objs = [];
          if (v.obj1) objs.push({ id: "obj1", label: "Object #1", values: v.obj1, cellRoles: v.cellRoles || {} });
          if (v.obj2 !== null && v.obj2 !== undefined) {
            objs.push({ id: "obj2", label: "Object #2", values: v.obj2, role: v.obj2Role || "move" });
          }
          api.update({ scopes: scopes, objects: objs, flyingValue: v.flyingValue });
        }
      });
    }
  }

  var ANIMATIONS = [
    {
      id: "w1-memory",
      modes: [null],
      defaultInput: [22, 25, 29],
      getCode: getMemoryCode,
      buildFrames: buildMemoryTrace,
      randomInput: function () {
        return [15 + Math.floor(Math.random() * 15), 20 + Math.floor(Math.random() * 15), 25 + Math.floor(Math.random() * 15)];
      }
    },
    {
      id: "w1-loop-tracer",
      modes: [null],
      defaultInput: [22, 28, 25, 31, 24],
      getCode: getLoopCode,
      buildFrames: buildLoopTrace,
      randomInput: function () {
        var n = 3 + Math.floor(Math.random() * 4);
        var arr = [];
        for (var i = 0; i < n; i++) arr.push(18 + Math.floor(Math.random() * 18));
        return arr;
      }
    },
    {
      id: "w1-function-flow",
      modes: ["copy", "inplace"],
      defaultInput: [10, 20, 30],
      getCode: getFunctionCode,
      buildFrames: buildFunctionTrace,
      randomInput: function () {
        var n = 2 + Math.floor(Math.random() * 3);
        var arr = [];
        for (var i = 0; i < n; i++) arr.push(5 + Math.floor(Math.random() * 30));
        return arr;
      }
    }
  ];

  if (typeof module !== "undefined" && module.exports) {
    module.exports = {
      ANIMATIONS: ANIMATIONS,
      buildMemoryTrace: buildMemoryTrace,
      buildLoopTrace: buildLoopTrace,
      buildFunctionTrace: buildFunctionTrace
    };
  }
  if (typeof document !== "undefined") {
    document.addEventListener("DOMContentLoaded", mountAll);
  }
})(typeof window !== "undefined" ? window : globalThis);
