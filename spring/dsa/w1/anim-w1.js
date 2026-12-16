/* ==========================================================================
   DSA Week 1 — Animations Built on Shared DSAViz Persistent Components
   - Zero hand-placed SVG coordinates; uses createBranchDiagram, createArrayStrip,
     createVarStrip, and createMemoryDiagram.
   - Traces EVERY executed Python line in exact CPython sys.settrace order,
     including object-identity aliases and expected IndexError frames.
   - Strict visual role table: neutral, active (▸), compare (?), move (⇄),
     done (✓), error (✕). Never uses green for "test was true".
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

  function parseSingleTemp(raw) {
    var v = Number(String(raw || "").trim());
    if (!String(raw || "").trim() || !isFinite(v)) {
      return { ok: false, error: "Enter a single numeric temperature such as 16, 26.5, or 34." };
    }
    return { ok: true, value: Math.round(v * 10) / 10 };
  }

  function parseRangeArgs(raw, mode) {
    var parts = String(raw || "").split(",").map(function (s) { return s.trim(); }).filter(Boolean);
    var ints = parts.map(function (p) { return Number(p); });
    if (ints.some(function (x) { return !Number.isInteger(x); })) {
      return { ok: false, error: "Enter whole integers separated by commas." };
    }
    if (mode === "range_n" || mode === "while_loop") {
      if (ints.length !== 1 || ints[0] < 1 || ints[0] > 7) {
        return { ok: false, error: "Enter one integer between 1 and 7." };
      }
      return { ok: true, value: [ints[0]] };
    }
    if (mode === "range_ab") {
      if (ints.length !== 2 || ints[1] <= ints[0] || ints[1] - ints[0] > 7) {
        return { ok: false, error: "Enter start, stop (integers with 1 <= stop - start <= 7)." };
      }
      return { ok: true, value: ints };
    }
    if (ints.length !== 3 || ints[2] <= 0 || ints[1] <= ints[0] || Math.ceil((ints[1] - ints[0]) / ints[2]) > 7) {
      return { ok: false, error: "Enter start, stop, step (step > 0, at most 7 outputs)." };
    }
    return { ok: true, value: ints };
  }

  /* --------------------------------------------------------------------------
     1. Branch Tracer (Unit 1: Values, Variables & if / elif / else)
     -------------------------------------------------------------------------- */
  function getBranchCode(tempVal) {
    var t = typeof tempVal === "number" && isFinite(tempVal) ? tempVal : 26.5;
    return [
      "temp_c = " + t,
      "low_limit = 20",
      "high_limit = 30",
      "if temp_c < low_limit:",
      '    status = "COLD"',
      "elif temp_c > high_limit:",
      '    status = "OVERHEAT"',
      "else:",
      '    status = "OK"'
    ];
  }

  function buildBranchTrace(tempVal) {
    var tempC = typeof tempVal === "number" && isFinite(tempVal) ? tempVal : 26.5;
    var low = 20;
    var high = 30;
    var steps = [];
    var comps = 0;

    var hasTemp = false;
    var hasLow = false;
    var hasHigh = false;
    var statusVal = null;

    function snap(line, caption, predict, branchState, condBadge, changedVar) {
      var vars = {};
      if (hasTemp) vars.temp_c = tempC;
      if (hasLow) vars.low_limit = low;
      if (hasHigh) vars.high_limit = high;
      if (statusVal !== null) vars.status = statusVal;
      steps.push({
        line: line,
        scope: "<module>",
        vars: vars,
        aliases: {},
        counters: { Comparisons: comps, BranchesTaken: statusVal ? 1 : 0 },
        caption: caption,
        predict: predict || null,
        view: {
          tempC: hasTemp ? tempC : null,
          low: hasLow ? low : null,
          high: hasHigh ? high : null,
          status: statusVal,
          branches: branchState,
          condBadge: condBadge || null,
          changedVar: changedVar || null
        }
      });
    }

    hasTemp = true;
    snap(1, "Line 1 stores sensor reading temp_c = " + tempC + ".", null, [
      { id: "b1", label: "if temp_c < 20:", badge: "pending", role: "neutral" },
      { id: "b2", label: "elif temp_c > 30:", badge: "pending", role: "neutral" },
      { id: "b3", label: "else:", badge: "pending", role: "neutral" }
    ], null, "temp_c");

    hasLow = true;
    snap(2, "Line 2 sets low_limit = 20.", null, [
      { id: "b1", label: "if temp_c < 20:", badge: "pending", role: "neutral" },
      { id: "b2", label: "elif temp_c > 30:", badge: "pending", role: "neutral" },
      { id: "b3", label: "else:", badge: "pending", role: "neutral" }
    ], null, "low_limit");

    hasHigh = true;
    snap(3, "Line 3 sets high_limit = 30.", null, [
      { id: "b1", label: "if temp_c < 20:", badge: "pending", role: "neutral" },
      { id: "b2", label: "elif temp_c > 30:", badge: "pending", role: "neutral" },
      { id: "b3", label: "else:", badge: "pending", role: "neutral" }
    ], null, "high_limit");

    comps += 1;
    var isCold = tempC < low;
    snap(
      4,
      "Line 4 evaluates temp_c < low_limit (" + tempC + " < 20) -> " + (isCold ? "True" : "False") + ".",
      {
        prompt: "temp_c is " + tempC + ". What does line 4 (temp_c < 20) do next?",
        options: [
          "True: enter line 5 (status = 'COLD') and skip elif/else",
          "False: skip line 5 and check line 6 (elif)"
        ],
        answer: isCold ? 0 : 1,
        explain: isCold
          ? tempC + " < 20 is True, so only the first branch runs."
          : tempC + " < 20 is False, so Python skips line 5 and tests elif."
      },
      [
        { id: "b1", label: "if temp_c < 20:", badge: isCold ? "? True" : "? False", role: "compare" },
        { id: "b2", label: "elif temp_c > 30:", badge: isCold ? "skipped" : "next", role: "neutral", dimmed: isCold },
        { id: "b3", label: "else:", badge: isCold ? "skipped" : "waiting", role: "neutral", dimmed: isCold }
      ],
      tempC + " < 20 -> " + (isCold ? "True" : "False")
    );

    if (isCold) {
      statusVal = "COLD";
      snap(5, 'Line 5 executes: status = "COLD". Remaining elif/else branches are skipped.', null, [
        { id: "b1", label: 'if temp_c < 20 -> "COLD"', badge: "✓ taken", role: "done" },
        { id: "b2", label: "elif temp_c > 30:", badge: "skipped", role: "neutral", dimmed: true },
        { id: "b3", label: "else:", badge: "skipped", role: "neutral", dimmed: true }
      ], null, "status");
      return steps;
    }

    comps += 1;
    var isHot = tempC > high;
    snap(
      6,
      "Line 6 evaluates elif temp_c > high_limit (" + tempC + " > 30) -> " + (isHot ? "True" : "False") + ".",
      {
        prompt: "Line 4 was False. With temp_c = " + tempC + ", what happens after line 6?",
        options: [
          "True: enter line 7 (status = 'OVERHEAT') and skip else",
          "False: fall into line 9 (else -> status = 'OK')"
        ],
        answer: isHot ? 0 : 1,
        explain: isHot
          ? tempC + " > 30 is True, so status becomes OVERHEAT and else is skipped."
          : tempC + " > 30 is False, so the fallback else branch runs."
      },
      [
        { id: "b1", label: "if temp_c < 20:", badge: "False", role: "neutral", dimmed: true },
        { id: "b2", label: "elif temp_c > 30:", badge: isHot ? "? True" : "? False", role: "compare" },
        { id: "b3", label: "else:", badge: isHot ? "skipped" : "next", role: "neutral", dimmed: isHot }
      ],
      tempC + " > 30 -> " + (isHot ? "True" : "False")
    );

    if (isHot) {
      statusVal = "OVERHEAT";
      snap(7, 'Line 7 executes: status = "OVERHEAT". The else branch is skipped.', null, [
        { id: "b1", label: "if temp_c < 20:", badge: "False", role: "neutral", dimmed: true },
        { id: "b2", label: 'elif temp_c > 30 -> "OVERHEAT"', badge: "✓ taken", role: "done" },
        { id: "b3", label: "else:", badge: "skipped", role: "neutral", dimmed: true }
      ], null, "status");
    } else {
      statusVal = "OK";
      snap(9, 'Both tests were False, so line 9 executes inside else: status = "OK".', null, [
        { id: "b1", label: "if temp_c < 20:", badge: "False", role: "neutral", dimmed: true },
        { id: "b2", label: "elif temp_c > 30:", badge: "False", role: "neutral", dimmed: true },
        { id: "b3", label: 'else -> status = "OK"', badge: "✓ taken", role: "done" }
      ], null, "status");
    }
    return steps;
  }

  /* --------------------------------------------------------------------------
     2. Indexing, len(), append() & IndexError Strip (Unit 2)
     -------------------------------------------------------------------------- */
  function getIndexCode(vals) {
    var arr = vals && vals.length >= 2 ? vals : [22, 25, 29];
    return [
      "temps = [" + arr.join(", ") + "]",
      "first = temps[0]",
      "last = temps[-1]",
      "count = len(temps)",
      "temps.append(31)",
      "bad = temps[len(temps)]"
    ];
  }

  function buildIndexTrace(inputArr) {
    var temps = cloneArr(inputArr && inputArr.length >= 2 ? inputArr : [22, 25, 29]);
    var steps = [];
    var ops = 0;

    var hasTemps = false;
    var firstVal = null;
    var lastVal = null;
    var countVal = null;

    function snap(line, caption, predict, opts) {
      opts = opts || {};
      var vars = {};
      var aliases = {};
      if (hasTemps) {
        vars.temps = temps.slice();
        aliases.temps = "obj1";
      }
      if (firstVal !== null) vars.first = firstVal;
      if (lastVal !== null) vars.last = lastVal;
      if (countVal !== null) vars.count = countVal;

      var entry = {
        line: line,
        scope: "<module>",
        vars: vars,
        aliases: aliases,
        counters: { Steps: steps.length + 1, Ops: ops },
        caption: caption,
        predict: predict || null,
        view: {
          temps: hasTemps ? temps.slice() : [],
          first: firstVal,
          last: lastVal,
          count: countVal,
          roles: opts.roles || {},
          pointers: opts.pointers || {},
          fly: opts.fly || null,
          condBadge: opts.condBadge || null,
          errorSlot: opts.errorSlot || null,
          changedVar: opts.changedVar || null
        }
      };
      if (opts.exception) entry.exception = opts.exception;
      steps.push(entry);
    }

    hasTemps = true;
    ops += 1;
    snap(1, "Line 1 builds list temps = [" + temps.join(", ") + "] with positive and negative indices.");

    firstVal = temps[0];
    ops += 1;
    snap(
      2,
      "Line 2 reads slot [0] (front): first = " + firstVal + ".",
      {
        prompt: "Line 3 reads temps[-1] on [" + temps.join(", ") + "]. Which value is at [-1]?",
        options: [String(temps[temps.length - 1]) + " (last element)", String(temps[0]) + " (first element)", "Raises IndexError"],
        answer: 0,
        explain: "Negative index -1 always refers to the last item in the list."
      },
      { roles: { 0: "active" }, pointers: { idx: 0 }, fly: { fromIdx: 0, varIdx: 0, text: String(firstVal) }, changedVar: "first" }
    );

    lastVal = temps[temps.length - 1];
    ops += 1;
    var lastIdx = temps.length - 1;
    var roles3 = {};
    roles3[lastIdx] = "active";
    snap(3, "Line 3 reads negative index [-1] (same slot as [" + lastIdx + "]): last = " + lastVal + ".", null, {
      roles: roles3,
      pointers: { "idx=-1": lastIdx },
      fly: { fromIdx: lastIdx, varIdx: 1, text: String(lastVal) },
      changedVar: "last"
    });

    countVal = temps.length;
    ops += 1;
    snap(
      4,
      "Line 4 sets count = len(temps) = " + countVal + ". Valid positive indices run 0.." + (countVal - 1) + ".",
      {
        prompt: "After line 5 (temps.append(31)), what will len(temps) and temps[-1] be?",
        options: [
          "len(temps) = " + (countVal + 1) + " and temps[-1] = 31",
          "len(temps) stays " + countVal + " and 31 replaces temps[0]",
          "31 is inserted before index 0"
        ],
        answer: 0,
        explain: "append(31) adds one new slot at the back, increasing len(temps) by 1."
      },
      { changedVar: "count" }
    );

    temps.push(31);
    ops += 1;
    var appIdx = temps.length - 1;
    var roles5 = {};
    roles5[appIdx] = "move";
    snap(
      5,
      "Line 5 appends 31 at slot [" + appIdx + "]; len(temps) grows to " + temps.length + ".",
      {
        prompt: "Line 6 reads temps[len(temps)] = temps[" + temps.length + "]. What happens?",
        options: [
          "Raises IndexError (slots stop at len(temps) - 1 = " + (temps.length - 1) + ")",
          "Returns 31 (the last element)",
          "Automatically appends a new slot with 0"
        ],
        answer: 0,
        explain: "A list of length " + temps.length + " has valid indices 0 through " + (temps.length - 1) + "; index " + temps.length + " is out of range."
      },
      { roles: roles5, pointers: { new: appIdx } }
    );

    ops += 1;
    snap(6, "Line 6 tries temps[" + temps.length + "]: there is no slot [" + temps.length + "] -> IndexError!", null, {
      condBadge: "IndexError: list index [" + temps.length + "] out of range (valid: 0.." + (temps.length - 1) + ")",
      errorSlot: { index: temps.length, label: "[" + temps.length + "]" },
      exception: "IndexError"
    });

    return steps;
  }

  /* --------------------------------------------------------------------------
     3. range() & while Modes Tracer (Unit 3)
     -------------------------------------------------------------------------- */
  function getRangeWhileCode(vals, mode) {
    var v = Array.isArray(vals) ? vals : [4];
    if (mode === "range_ab") {
      var a = v.length >= 2 ? v[0] : 1;
      var b = v.length >= 2 ? v[1] : 5;
      return [
        "out = []",
        "for i in range(" + a + ", " + b + "):",
        "    out.append(i)"
      ];
    }
    if (mode === "range_step") {
      var a2 = v.length >= 3 ? v[0] : 0;
      var b2 = v.length >= 3 ? v[1] : 8;
      var st = v.length >= 3 ? v[2] : 2;
      return [
        "out = []",
        "for i in range(" + a2 + ", " + b2 + ", " + st + "):",
        "    out.append(i)"
      ];
    }
    if (mode === "while_loop") {
      var lim = v.length >= 1 ? v[0] : 3;
      return [
        "out = []",
        "step = 0",
        "while step < " + lim + ":",
        "    out.append(step)",
        "    step = step + 1"
      ];
    }
    var n = v.length >= 1 ? v[0] : 4;
    return [
      "out = []",
      "for i in range(" + n + "):",
      "    out.append(i)"
    ];
  }

  function buildRangeWhileTrace(vals, mode) {
    var v = Array.isArray(vals) ? vals : [4];
    var m = mode || "range_n";
    var steps = [];
    var out = [];
    var comps = 0;

    if (m === "while_loop") {
      var lim = v.length >= 1 ? v[0] : 3;
      var stepVal = null;
      function snapW(line, caption, predict, badge, doneFlag) {
        var vars = { out: out.slice() };
        if (stepVal !== null) vars.step = stepVal;
        steps.push({
          line: line,
          scope: "<module>",
          vars: vars,
          aliases: { out: "obj1" },
          counters: { ConditionChecks: comps, ItemsAppended: out.length },
          caption: caption,
          predict: predict || null,
          view: {
            arr: out.slice(),
            varItems: [
              { name: "step", value: stepVal, role: doneFlag ? "done" : "active" },
              { name: "limit", value: lim, role: "neutral" },
              { name: "len(out)", value: out.length, role: "neutral" }
            ],
            condBadge: badge || null,
            doneFlag: Boolean(doneFlag)
          }
        });
      }

      snapW(1, "Line 1 creates empty list out = [].");
      stepVal = 0;
      snapW(2, "Line 2 initializes loop counter step = 0.");

      for (var iter = 0; iter < lim; iter++) {
        comps += 1;
        snapW(
          3,
          "Line 3 checks while condition step < " + lim + " (" + stepVal + " < " + lim + ") -> True.",
          iter === lim - 1
            ? {
                prompt: "step is " + stepVal + " right now. What happens after line 5 runs step = step + 1?",
                options: [
                  "step becomes " + (stepVal + 1) + ", then line 3 evaluates False and stops",
                  "The loop runs one more time with step = " + (stepVal + 1)
                ],
                answer: 0,
                explain: "Strict < excludes " + lim + ", so once step reaches " + lim + ", the while test is False."
              }
            : null,
          stepVal + " < " + lim + " -> True"
        );
        out.push(stepVal);
        snapW(4, "Line 4 appends step (" + stepVal + ") to out.");
        stepVal = stepVal + 1;
        snapW(5, "Line 5 advances step to " + stepVal + ".");
      }
      comps += 1;
      snapW(3, "Line 3 checks step < " + lim + " (" + stepVal + " < " + lim + ") -> False; loop exits!", null, stepVal + " < " + lim + " -> False (exit)", true);
      return steps;
    }

    var start = 0;
    var stop = v[0] || 4;
    var step = 1;
    if (m === "range_ab") {
      start = v.length >= 2 ? v[0] : 1;
      stop = v.length >= 2 ? v[1] : 5;
    } else if (m === "range_step") {
      start = v.length >= 3 ? v[0] : 0;
      stop = v.length >= 3 ? v[1] : 8;
      step = v.length >= 3 ? v[2] : 2;
    }

    var seq = [];
    for (var cur = start; cur < stop; cur += step) seq.push(cur);

    var hasI = false;
    var iCur = null;
    function snapR(line, caption, predict, badge, doneFlag) {
      var vars = { out: out.slice() };
      if (hasI) vars.i = iCur;
      steps.push({
        line: line,
        scope: "<module>",
        vars: vars,
        aliases: { out: "obj1" },
        counters: { RangeSteps: comps, ItemsAppended: out.length },
        caption: caption,
        predict: predict || null,
        view: {
          arr: out.slice(),
          varItems: [
            { name: "i", value: hasI ? iCur : null, role: doneFlag ? "done" : "active" },
            { name: "stop", value: stop, role: "neutral" },
            { name: "len(out)", value: out.length, role: "neutral" }
          ],
          condBadge: badge || null,
          doneFlag: Boolean(doneFlag)
        }
      });
    }

    snapR(1, "Line 1 creates empty list out = [].");
    for (var k = 0; k < seq.length; k++) {
      iCur = seq[k];
      hasI = true;
      comps += 1;
      snapR(
        2,
        "Line 2 pulls next value i = " + iCur + " from range(" + start + ", " + stop + (m === "range_step" ? ", " + step : "") + ").",
        k === seq.length - 1
          ? {
              prompt: "This is i = " + iCur + " with stop = " + stop + " (step = " + step + "). What happens after appending " + iCur + "?",
              options: [
                "Next candidate " + (iCur + step) + " >= " + stop + ", so the loop exits (stop is excluded)",
                "The loop runs once more with i = " + stop
              ],
              answer: 0,
              explain: "Python's range() always stops strictly before the stop value (" + stop + ")."
            }
          : null,
        "i = " + iCur + " (< " + stop + ")"
      );
      out.push(iCur);
      snapR(3, "Line 3 appends " + iCur + " -> out = [" + out.join(", ") + "].");
    }
    snapR(2, "Line 2 checks range(): no value < " + stop + " remains, so the loop finishes.", null, "range exhausted (stop " + stop + " excluded)", true);
    return steps;
  }

  /* --------------------------------------------------------------------------
     4. Loop & Accumulator Tracer (Unit 3: Sensor Log)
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
      var aliases = {};
      if (hasTemps) {
        vars.temps = temps.slice();
        aliases.temps = "obj1";
      }
      if (hasLimit) vars.limit = limit;
      if (hasBest) vars.best_max = bestMax;
      if (hasAbove) vars.above_count = aboveCount;
      if (hasI) vars.i = iVal;
      if (hasVal) vars.val = valVal;

      steps.push({
        line: line,
        scope: "<module>",
        vars: vars,
        aliases: aliases,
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
        "Line 7 tests val > best_max (" + valVal + " > " + bestMax + ") -> " + (gtBest ? "True" : "False") + ".",
        {
          prompt: "val is " + valVal + " and best_max is " + bestMax + ". What happens after line 7?",
          options: [
            "Execute line 8 (best_max becomes " + valVal + ")",
            "Skip line 8 (best_max stays " + bestMax + ")"
          ],
          answer: gtBest ? 0 : 1,
          explain: gtBest ? valVal + " > " + bestMax + " is True, so line 8 updates best_max." : valVal + " > " + bestMax + " is False, so line 8 is skipped."
        },
        { cellRole: "compare", condBadge: valVal + " > " + bestMax + " -> " + (gtBest ? "True" : "False") }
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
        "Line 9 tests val > limit (" + valVal + " > " + limit + ") -> " + (gtLimit ? "True" : "False") + ".",
        {
          prompt: "val is " + valVal + " and limit is " + limit + ". Does above_count change?",
          options: [
            "Yes, execute line 10 (above_count becomes " + (aboveCount + 1) + ")",
            "No, skip line 10 (above_count stays " + aboveCount + ")"
          ],
          answer: gtLimit ? 0 : 1,
          explain: gtLimit ? valVal + " > " + limit + " is True, so line 10 increments above_count." : valVal + " > " + limit + " is False, so line 10 is skipped."
        },
        { cellRole: "compare", condBadge: valVal + " > " + limit + " -> " + (gtLimit ? "True" : "False") }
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
     5. Memory & Aliasing Diagram (Unit 4: b = a vs b = a.copy())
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
      var aliases = {};
      if (refs.a) { vars.a = obj1.slice(); aliases.a = refs.a; }
      if (refs.b) { vars.b = obj1.slice(); aliases.b = refs.b; }
      if (refs.c) { vars.c = obj2.slice(); aliases.c = refs.c; }
      steps.push({
        line: line,
        scope: "<module>",
        vars: vars,
        aliases: aliases,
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
     6. Function Call Flow (Unit 5: apply_gain_copy vs. shift_in_place)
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
        var aliases = {};
        if (hasReadings) {
          vars.readings = readings.slice();
          aliases.readings = "obj1";
        }
        if (inFn) {
          vars.raw = readings.slice();
          aliases.raw = "obj1";
          vars.offset = offset;
          if (hasI) vars.i = iVal;
        }
        steps.push({
          line: line,
          scope: scope,
          vars: vars,
          aliases: aliases,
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
      var aliases = {};
      if (hasReadingsC) {
        vars.readings = readings.slice();
        aliases.readings = "obj1";
      }
      if (calibrated) {
        vars.calibrated = calibrated.slice();
        aliases.calibrated = "obj2";
      }
      if (inCopyFn) {
        vars.raw = readings.slice();
        aliases.raw = "obj1";
        vars.gain = gain;
        if (scaled !== null) {
          vars.scaled = scaled.slice();
          aliases.scaled = "obj2";
        }
        if (hasX) vars.x = xVal;
      }
      steps.push({
        line: line,
        scope: scope,
        vars: vars,
        aliases: aliases,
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

    var hb = document.querySelector('[data-anim="w1-branch-tracer"]');
    if (hb) {
      global.DSAViz.mount(hb, {
        title: "Animation 1 · Thermostat Branch Tracer (if / elif / else)",
        roles: ["neutral", "compare", "done"],
        defaultInputText: "26.5",
        defaultValue: 26.5,
        inputPlaceholder: "Enter temperature e.g. 16, 26.5, or 34",
        getCode: getBranchCode,
        parseInput: parseSingleTemp,
        randomInput: function () {
          var choices = [14.5, 18.0, 22.5, 26.5, 32.5, 36.0];
          var val = choices[Math.floor(Math.random() * choices.length)];
          return { text: String(val), value: val };
        },
        buildFrames: buildBranchTrace,
        initStage: function (stage) {
          stage.innerHTML = "";
          var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
          svg.setAttribute("viewBox", "0 0 520 235");
          svg.setAttribute("role", "img");
          svg.setAttribute("aria-label", "Thermostat if/elif/else branch diagram");
          stage.appendChild(svg);
          return {
            branches: global.DSAViz.createBranchDiagram(svg, { x: 16, y: 12, width: 488, rowHeight: 36, gap: 6 }),
            vars: global.DSAViz.createVarStrip(svg, { x: 16, y: 142, width: 488 })
          };
        },
        updateStage: function (api, frame) {
          var v = frame.view;
          api.branches.update(v.branches);
          api.vars.update([
            { name: "temp_c", value: v.tempC, role: v.changedVar === "temp_c" ? "move" : "neutral" },
            { name: "low_limit", value: v.low, role: "neutral" },
            { name: "high_limit", value: v.high, role: "neutral" },
            { name: "status", value: v.status, role: v.status ? "done" : "neutral" }
          ], { condBadge: v.condBadge });
        }
      });
    }

    var hi = document.querySelector('[data-anim="w1-index-strip"]');
    if (hi) {
      global.DSAViz.mount(hi, {
        title: "Animation 2 · List Indexing, .append() & IndexError",
        roles: ["neutral", "active", "move", "error"],
        defaultInputText: "22, 25, 29",
        defaultValue: [22, 25, 29],
        getCode: getIndexCode,
        parseInput: function (s) { return parseNumList(s, 2, 5); },
        randomInput: function () {
          var n = 2 + Math.floor(Math.random() * 3);
          var arr = [];
          for (var i = 0; i < n; i++) arr.push(15 + Math.floor(Math.random() * 20));
          return { text: arr.join(", "), value: arr };
        },
        buildFrames: buildIndexTrace,
        initStage: function (stage) {
          stage.innerHTML = "";
          var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
          svg.setAttribute("viewBox", "0 0 520 225");
          svg.setAttribute("role", "img");
          svg.setAttribute("aria-label", "Positive and negative list indexing strip");
          stage.appendChild(svg);
          return {
            arr: global.DSAViz.createArrayStrip(svg, { x: 16, y: 28, width: 488, height: 40, showNegIdx: true }),
            vars: global.DSAViz.createVarStrip(svg, { x: 16, y: 118, width: 488 })
          };
        },
        updateStage: function (api, frame) {
          var v = frame.view;
          var varItems = [
            { name: "first", value: v.first, role: v.changedVar === "first" ? "move" : "neutral" },
            { name: "last", value: v.last, role: v.changedVar === "last" ? "move" : "neutral" },
            { name: "count", value: v.count, role: v.changedVar === "count" ? "move" : "neutral" }
          ];
          var fly = null;
          if (v.fly) {
            var dest = api.vars.varCenter(v.fly.varIdx, 3);
            fly = { fromIdx: v.fly.fromIdx, toX: dest.x, toY: dest.y, text: v.fly.text };
          }
          api.arr.update(v.temps, { roles: v.roles, pointers: v.pointers, fly: fly, errorSlot: v.errorSlot });
          api.vars.update(varItems, { condBadge: v.condBadge });
        }
      });
    }

    var hrw = document.querySelector('[data-anim="w1-range-while"]');
    if (hrw) {
      global.DSAViz.mount(hrw, {
        title: "Animation 3 · range() Forms & while Loop Tracer",
        modes: [
          { id: "range_n", label: "range(n)" },
          { id: "range_ab", label: "range(a, b)" },
          { id: "range_step", label: "range(a, b, step)" },
          { id: "while_loop", label: "while step < n" }
        ],
        roles: ["neutral", "active", "compare", "done"],
        defaultInputText: "4",
        defaultValue: [4],
        inputPlaceholder: "range(n): e.g. 4 | range(a,b): 1,5 | step: 0,8,2",
        getCode: getRangeWhileCode,
        parseInput: parseRangeArgs,
        randomInput: function (mode) {
          if (mode === "range_ab") {
            var a = 1 + Math.floor(Math.random() * 3);
            return { text: a + ", " + (a + 3 + Math.floor(Math.random() * 3)), value: [a, a + 4] };
          }
          if (mode === "range_step") {
            return { text: "0, 9, 2", value: [0, 9, 2] };
          }
          var n = 2 + Math.floor(Math.random() * 4);
          return { text: String(n), value: [n] };
        },
        buildFrames: buildRangeWhileTrace,
        initStage: function (stage) {
          stage.innerHTML = "";
          var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
          svg.setAttribute("viewBox", "0 0 520 215");
          svg.setAttribute("role", "img");
          svg.setAttribute("aria-label", "range and while loop list builder");
          stage.appendChild(svg);
          return {
            arr: global.DSAViz.createArrayStrip(svg, { x: 16, y: 28, width: 488, height: 40 }),
            vars: global.DSAViz.createVarStrip(svg, { x: 16, y: 106, width: 488 })
          };
        },
        updateStage: function (api, frame) {
          var v = frame.view;
          var roles = {};
          if (v.arr.length) roles[v.arr.length - 1] = v.doneFlag ? "done" : "active";
          api.arr.update(v.arr, { roles: roles });
          api.vars.update(v.varItems, { condBadge: v.condBadge });
        }
      });
    }

    var h2 = document.querySelector('[data-anim="w1-loop-tracer"]');
    if (h2) {
      global.DSAViz.mount(h2, {
        title: "Animation 4 · Accumulator Loop Tracer on a Temperature Log",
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

    var h1 = document.querySelector('[data-anim="w1-memory"]');
    if (h1) {
      global.DSAViz.mount(h1, {
        title: "Animation 5 · Names, Aliases & Copies",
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

    var h3 = document.querySelector('[data-anim="w1-function-flow"]');
    if (h3) {
      global.DSAViz.mount(h3, {
        title: "Animation 6 · Function Call Binding (Copy vs. In-Place)",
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
      id: "w1-branch-tracer",
      modes: [null],
      defaultInput: 26.5,
      getCode: getBranchCode,
      buildFrames: buildBranchTrace,
      randomInput: function (_m, rng) {
        var r = rng || Math.random;
        return Math.round((10 + r() * 28) * 10) / 10;
      }
    },
    {
      id: "w1-index-strip",
      modes: [null],
      allowException: true,
      defaultInput: [22, 25, 29],
      getCode: getIndexCode,
      buildFrames: buildIndexTrace,
      randomInput: function (_m, rng) {
        var r = rng || Math.random;
        var n = 2 + Math.floor(r() * 4);
        var arr = [];
        for (var i = 0; i < n; i++) arr.push(15 + Math.floor(r() * 25));
        return arr;
      }
    },
    {
      id: "w1-range-while",
      modes: ["range_n", "range_ab", "range_step", "while_loop"],
      defaultInput: [4],
      getCode: getRangeWhileCode,
      buildFrames: buildRangeWhileTrace,
      randomInput: function (mode, rng) {
        var r = rng || Math.random;
        if (mode === "range_ab") {
          var a = Math.floor(r() * 4);
          return [a, a + 2 + Math.floor(r() * 4)];
        }
        if (mode === "range_step") {
          var a2 = Math.floor(r() * 3);
          var st = 2 + Math.floor(r() * 2);
          return [a2, a2 + 4 + Math.floor(r() * 5), st];
        }
        return [2 + Math.floor(r() * 4)];
      }
    },
    {
      id: "w1-memory",
      modes: [null],
      defaultInput: [22, 25, 29],
      getCode: getMemoryCode,
      buildFrames: buildMemoryTrace,
      randomInput: function (_m, rng) {
        var r = rng || Math.random;
        return [15 + Math.floor(r() * 15), 20 + Math.floor(r() * 15), 25 + Math.floor(r() * 15)];
      }
    },
    {
      id: "w1-loop-tracer",
      modes: [null],
      defaultInput: [22, 28, 25, 31, 24],
      getCode: getLoopCode,
      buildFrames: buildLoopTrace,
      randomInput: function (_m, rng) {
        var r = rng || Math.random;
        var n = 3 + Math.floor(r() * 4);
        var arr = [];
        for (var i = 0; i < n; i++) arr.push(18 + Math.floor(r() * 18));
        return arr;
      }
    },
    {
      id: "w1-function-flow",
      modes: ["copy", "inplace"],
      defaultInput: [10, 20, 30],
      getCode: getFunctionCode,
      buildFrames: buildFunctionTrace,
      randomInput: function (_m, rng) {
        var r = rng || Math.random;
        var n = 2 + Math.floor(r() * 3);
        var arr = [];
        for (var i = 0; i < n; i++) arr.push(5 + Math.floor(r() * 30));
        return arr;
      }
    }
  ];

  if (typeof module !== "undefined" && module.exports) {
    module.exports = {
      ANIMATIONS: ANIMATIONS,
      buildBranchTrace: buildBranchTrace,
      buildIndexTrace: buildIndexTrace,
      buildRangeWhileTrace: buildRangeWhileTrace,
      buildMemoryTrace: buildMemoryTrace,
      buildLoopTrace: buildLoopTrace,
      buildFunctionTrace: buildFunctionTrace
    };
  }
  if (typeof document !== "undefined") {
    document.addEventListener("DOMContentLoaded", mountAll);
  }
})(typeof window !== "undefined" ? window : globalThis);
