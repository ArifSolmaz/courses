/* ==========================================================================
   DSA Week 1 — Truthful Step-by-Step Animation Builders & SVG Renderers
   Animations:
     1) w1-memory        : b = a (alias) vs b = a.copy() (separate object)
     2) w1-loop-tracer   : temperature log scan (min, max, total, above limit)
     3) w1-function-flow : passing a list to a function & returning a new copy
   Exported for Node verification (verify_animations.cjs) AND mounted in browser.
   ========================================================================== */
(function (global) {
  "use strict";

  function cloneArr(arr) {
    return arr.slice();
  }

  function svgEsc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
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
  var MEMORY_CODE = [
    "a = [22, 25, 29]",
    "b = a          # alias: same list object",
    "b[1] = 99      # changes both a and b",
    "c = a.copy()   # new list object in memory",
    "c[0] = 15      # only c changes"
  ];

  function buildMemoryTrace(inputArr) {
    var src = cloneArr(inputArr && inputArr.length >= 3 ? inputArr : [22, 25, 29]);
    var steps = [];
    var reads = 0;
    var writes = 0;
    var obj1 = null;
    var obj2 = null;
    var refs = {};

    function snap(line, op, caption, predict, highlightObj) {
      steps.push({
        line: line,
        op: op,
        indices: {},
        vars: { a: refs.a || null, b: refs.b || null, c: refs.c || null },
        counters: { Steps: steps.length + 1, Writes: writes },
        caption: caption,
        predict: predict || null,
        state: {
          refs: { a: refs.a || null, b: refs.b || null, c: refs.c || null },
          objects: {
            obj1: obj1 ? obj1.slice() : null,
            obj2: obj2 ? obj2.slice() : null
          },
          highlightObj: highlightObj || null
        }
      });
    }

    // Line 1: a = [...]
    obj1 = cloneArr(src);
    refs.a = "obj1";
    writes += 1;
    snap(1, "alloc_bind", "Line 1 creates list object #1 in memory and binds name a to it.", null, "obj1");

    // Line 2: b = a
    refs.b = "obj1";
    writes += 1;
    snap(
      2,
      "alias_bind",
      "Line 2 copies the reference, not the numbers: both a and b point to object #1.",
      {
        prompt: "Line 3 will run b[1] = 99. What will a[1] become?",
        options: ["Still " + obj1[1], "99 (because a and b share object #1)", "Error"],
        answer: 1,
        explain: "Because b = a made b an alias of the same list object, editing b[1] mutates object #1, which a also reads."
      },
      "obj1"
    );

    // Line 3: b[1] = 99
    obj1[1] = 99;
    writes += 1;
    snap(
      3,
      "mutate_alias",
      "Line 3 writes 99 into slot 1 of object #1, so both a[1] and b[1] are now 99.",
      null,
      "obj1"
    );

    // Line 4: c = a.copy()
    obj2 = cloneArr(obj1);
    refs.c = "obj2";
    writes += 1;
    snap(
      4,
      "copy_bind",
      "Line 4 allocates a separate list object #2 with a.copy() and binds c to it.",
      {
        prompt: "Line 5 will run c[0] = 15. What happens to a[0]?",
        options: ["a[0] changes to 15", "a[0] stays " + obj1[0] + " (separate object)", "Both become empty"],
        answer: 1,
        explain: "a.copy() built a brand-new list object #2, so changing c[0] leaves object #1 untouched."
      },
      "obj2"
    );

    // Line 5: c[0] = 15
    obj2[0] = 15;
    writes += 1;
    snap(
      5,
      "mutate_copy",
      "Line 5 modifies only object #2: c[0] is 15 while a and b remain [" + obj1.join(", ") + "].",
      null,
      "obj2"
    );

    return steps;
  }

  function renderMemoryStage(stage, frame) {
    var st = frame.state;
    var refs = st.refs;
    var objs = st.objects;

    var w = 520;
    var h = 210;
    var parts = [
      '<svg viewBox="0 0 ' + w + " " + h + '" role="img" aria-label="Memory names and list objects diagram">'
    ];
    parts.push('<text x="20" y="22" font-size="12" font-family="var(--font-mono)" fill="var(--muted)">NAMES (labels)</text>');
    parts.push('<text x="220" y="22" font-size="12" font-family="var(--font-mono)" fill="var(--muted)">OBJECT MEMORY</text>');

    var names = [
      { key: "a", y: 50, color: "var(--sem-active)", bg: "var(--sem-active-bg)" },
      { key: "b", y: 105, color: "var(--sem-swap)", bg: "var(--sem-swap-bg)" },
      { key: "c", y: 160, color: "var(--sem-done)", bg: "var(--sem-done-bg)" }
    ];

    var objPositions = { obj1: { x: 220, y: 45 }, obj2: { x: 220, y: 135 } };

    names.forEach(function (nm) {
      var bound = refs[nm.key];
      parts.push(
        '<rect x="20" y="' + nm.y + '" width="76" height="34" rx="6" fill="' +
          (bound ? nm.bg : "var(--surface)") + '" stroke="' +
          (bound ? nm.color : "var(--border)") + '" stroke-width="2"/>'
      );
      parts.push(
        '<text x="58" y="' + (nm.y + 22) + '" text-anchor="middle" font-size="13" font-weight="700" font-family="var(--font-mono)" fill="' +
          (bound ? nm.color : "var(--dim)") + '">' + nm.key + (bound ? "" : " (unset)") + "</text>"
      );
      if (bound && objPositions[bound]) {
        var tgt = objPositions[bound];
        var dash = nm.key === "b" ? ' stroke-dasharray="5 3"' : "";
        parts.push(
          '<line x1="96" y1="' + (nm.y + 17) + '" x2="' + (tgt.x - 6) + '" y2="' + (tgt.y + 22) +
            '" stroke="' + nm.color + '" stroke-width="2.5"' + dash + "/>"
        );
        parts.push('<circle cx="' + (tgt.x - 4) + '" cy="' + (tgt.y + 22) + '" r="4" fill="' + nm.color + '"/>');
      }
    });

    ["obj1", "obj2"].forEach(function (oid, oi) {
      var arr = objs[oid];
      if (!arr) return;
      var pos = objPositions[oid];
      var isHl = st.highlightObj === oid;
      var stroke = isHl ? "var(--sem-active)" : "var(--border-strong)";
      parts.push(
        '<text x="' + pos.x + '" y="' + (pos.y - 6) + '" font-size="11" font-family="var(--font-mono)" fill="var(--muted)">Object #' + (oi + 1) + "</text>"
      );
      var cellW = Math.min(54, Math.floor(270 / arr.length));
      arr.forEach(function (val, ci) {
        var cx = pos.x + ci * cellW;
        parts.push(
          '<rect x="' + cx + '" y="' + pos.y + '" width="' + cellW + '" height="44" fill="var(--surface)" stroke="' + stroke + '" stroke-width="2"/>'
        );
        parts.push(
          '<text x="' + (cx + cellW / 2) + '" y="' + (pos.y + 27) + '" text-anchor="middle" font-size="13" font-weight="700" font-family="var(--font-mono)" fill="var(--heading)">' + svgEsc(val) + "</text>"
        );
        parts.push(
          '<text x="' + (cx + cellW / 2) + '" y="' + (pos.y + 58) + '" text-anchor="middle" font-size="10" font-family="var(--font-mono)" fill="var(--dim)">[' + ci + "]</text>"
        );
      });
    });

    parts.push("</svg>");
    stage.innerHTML = parts.join("");
  }

  /* --------------------------------------------------------------------------
     2. Loop & Accumulator Tracer (temperature sensor log)
     -------------------------------------------------------------------------- */
  var LOOP_CODE = [
    "temps = [22, 28, 25, 31, 24]",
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

  function buildLoopTrace(inputArr) {
    var temps = cloneArr(inputArr && inputArr.length >= 2 ? inputArr : [22, 28, 25, 31, 24]);
    var limit = 26;
    var steps = [];
    var comps = 0;
    var reads = 0;

    var bestMax = temps[0];
    reads += 1;
    var aboveCount = 0;
    var activeIdx = null;
    var val = null;

    function snap(line, op, caption, predict, phase) {
      steps.push({
        line: line,
        op: op,
        indices: { i: activeIdx },
        vars: { best_max: bestMax, above_count: aboveCount, val: val, limit: limit },
        counters: { Comparisons: comps, Reads: reads },
        caption: caption,
        predict: predict || null,
        state: { temps: temps.slice(), i: activeIdx, val: val, best_max: bestMax, above_count: aboveCount, limit: limit, phase: phase || "active" }
      });
    }

    snap(3, "init_max", "Initialize best_max to the first reading temps[0] = " + bestMax + " so negative logs still work.", null, "active");
    snap(4, "init_count", "Initialize above_count = 0 before scanning any sensor readings.", null, "active");

    for (var i = 0; i < temps.length; i++) {
      activeIdx = i;
      val = temps[i];
      reads += 1;
      snap(
        6,
        "read_item",
        "Iteration i = " + i + ": read val = temps[" + i + "] = " + val + ".",
        i === 1 ? {
          prompt: "At i = 1, val is " + val + " and best_max is " + bestMax + ". Will best_max change?",
          options: [val > bestMax ? "Yes, update best_max to " + val : "No, keep " + bestMax, val > bestMax ? "No, keep " + bestMax : "Yes, update best_max to " + val],
          answer: 0,
          explain: val > bestMax ? val + " > " + bestMax + " is True, so line 8 updates best_max." : val + " > " + bestMax + " is False, so line 8 is skipped."
        } : null,
        "active"
      );

      comps += 1;
      if (val > bestMax) {
        bestMax = val;
        snap(8, "update_max", "val (" + val + ") exceeds best_max, so best_max updates to " + bestMax + ".", null, "done");
      } else {
        snap(7, "keep_max", "val (" + val + ") is not greater than best_max (" + bestMax + "), so best_max stays.", null, "compare");
      }

      comps += 1;
      if (val > limit) {
        aboveCount = aboveCount + 1;
        snap(10, "inc_above", "val (" + val + ") > limit (" + limit + "), so above_count becomes " + aboveCount + ".", null, "done");
      } else {
        snap(9, "skip_above", "val (" + val + ") <= limit (" + limit + "), so above_count stays " + aboveCount + ".", null, "compare");
      }
    }

    activeIdx = null;
    snap(11, "loop_done", "Loop finished! Peak reading best_max = " + bestMax + ", readings above " + limit + " = " + aboveCount + ".", null, "done");
    return steps;
  }

  function renderLoopStage(stage, frame) {
    var st = frame.state;
    var arr = st.temps;
    var w = 520;
    var h = 195;
    var cellW = Math.min(72, Math.floor(460 / arr.length));
    var startX = Math.floor((w - cellW * arr.length) / 2);

    var parts = ['<svg viewBox="0 0 ' + w + " " + h + '" role="img" aria-label="Loop traversal over temperature readings">'];
    arr.forEach(function (v, idx) {
      var x = startX + idx * cellW;
      var isCur = st.i === idx;
      var fill = "var(--surface)";
      var stroke = "var(--border-strong)";
      if (isCur) {
        if (st.phase === "done") { fill = "var(--sem-done-bg)"; stroke = "var(--sem-done)"; }
        else if (st.phase === "compare") { fill = "var(--sem-compare-bg)"; stroke = "var(--sem-compare)"; }
        else { fill = "var(--sem-active-bg)"; stroke = "var(--sem-active)"; }
      }
      if (isCur) {
        parts.push('<text x="' + (x + cellW / 2) + '" y="24" text-anchor="middle" font-size="12" font-weight="700" font-family="var(--font-mono)" fill="' + stroke + '">i=' + idx + " ▼</text>");
      }
      parts.push('<rect x="' + x + '" y="34" width="' + cellW + '" height="46" fill="' + fill + '" stroke="' + stroke + '" stroke-width="2"/>');
      parts.push('<text x="' + (x + cellW / 2) + '" y="62" text-anchor="middle" font-size="14" font-weight="700" font-family="var(--font-mono)" fill="var(--heading)">' + svgEsc(v) + "</text>");
      parts.push('<text x="' + (x + cellW / 2) + '" y="96" text-anchor="middle" font-size="11" font-family="var(--font-mono)" fill="var(--dim)">[' + idx + "]</text>");
    });

    var boxes = [
      ["val", st.val === null ? "—" : st.val, 40],
      ["best_max", st.best_max, 160],
      ["above_count", st.above_count, 290],
      ["limit", st.limit, 415]
    ];
    boxes.forEach(function (b) {
      parts.push('<rect x="' + b[2] + '" y="120" width="96" height="52" rx="6" fill="var(--surface)" stroke="var(--border-strong)"/>');
      parts.push('<text x="' + (b[2] + 48) + '" y="139" text-anchor="middle" font-size="11" font-family="var(--font-mono)" fill="var(--muted)">' + b[0] + "</text>");
      parts.push('<text x="' + (b[2] + 48) + '" y="161" text-anchor="middle" font-size="14" font-weight="700" font-family="var(--font-mono)" fill="var(--heading)">' + svgEsc(b[1]) + "</text>");
    });

    parts.push("</svg>");
    stage.innerHTML = parts.join("");
  }

  /* --------------------------------------------------------------------------
     3. Function Call Flow (copy + transform without mutating caller list)
     -------------------------------------------------------------------------- */
  var FN_CODE = [
    "def apply_gain_copy(raw, gain):",
    "    scaled = []",
    "    for x in raw:",
    "        scaled.append(x * gain)",
    "    return scaled",
    "readings = [10, 20, 30]",
    "calibrated = apply_gain_copy(readings, 2)"
  ];

  function buildFunctionTrace(inputArr) {
    var readings = cloneArr(inputArr && inputArr.length >= 2 ? inputArr : [10, 20, 30]);
    var gain = 2;
    var steps = [];
    var writes = 0;
    var scaled = null;
    var activeX = null;
    var calibrated = null;

    function snap(line, op, caption, predict) {
      steps.push({
        line: line,
        op: op,
        indices: {},
        vars: { readings: readings.slice(), scaled: scaled ? scaled.slice() : null, x: activeX, calibrated: calibrated ? calibrated.slice() : null },
        counters: { Writes: writes },
        caption: caption,
        predict: predict || null,
        state: {
          readings: readings.slice(),
          scaled: scaled ? scaled.slice() : null,
          x: activeX,
          calibrated: calibrated ? calibrated.slice() : null,
          gain: gain
        }
      });
    }

    snap(6, "caller_list", "Caller creates readings = [" + readings.join(", ") + "] before calling the function.", null);
    scaled = [];
    writes += 1;
    snap(2, "fn_init", "Inside apply_gain_copy, scaled = [] allocates a fresh empty list for the output.", {
      prompt: "When apply_gain_copy appends values to scaled, will readings change?",
      options: ["No — scaled is a separate list object", "Yes — readings doubles too"],
      answer: 0,
      explain: "scaled = [] created a brand-new list, so appending to scaled leaves readings unchanged."
    });

    for (var k = 0; k < readings.length; k++) {
      activeX = readings[k];
      scaled.push(activeX * gain);
      writes += 1;
      snap(4, "fn_append", "Loop takes x = " + activeX + " and appends x * 2 = " + (activeX * gain) + " to scaled.", null);
    }

    activeX = null;
    calibrated = scaled.slice();
    writes += 1;
    snap(5, "fn_return", "return scaled hands the new list [" + calibrated.join(", ") + "] back to calibrated; readings is untouched.", null);
    return steps;
  }

  function renderFunctionStage(stage, frame) {
    var st = frame.state;
    var w = 520;
    var h = 200;
    var parts = ['<svg viewBox="0 0 ' + w + " " + h + '" role="img" aria-label="Function call data flow">'];

    parts.push('<rect x="16" y="18" width="225" height="162" rx="8" fill="var(--surface)" stroke="var(--border-strong)"/>');
    parts.push('<text x="28" y="38" font-size="12" font-weight="700" font-family="var(--font-mono)" fill="var(--muted)">CALLER SCOPE</text>');
    parts.push('<text x="28" y="72" font-size="12" font-family="var(--font-mono)" fill="var(--sem-active)">readings:</text>');
    parts.push('<text x="28" y="92" font-size="13" font-weight="700" font-family="var(--font-mono)" fill="var(--heading)">[' + st.readings.join(", ") + "]</text>");
    parts.push('<text x="28" y="130" font-size="12" font-family="var(--font-mono)" fill="var(--sem-done)">calibrated:</text>');
    parts.push('<text x="28" y="150" font-size="13" font-weight="700" font-family="var(--font-mono)" fill="var(--heading)">' + (st.calibrated ? "[" + st.calibrated.join(", ") + "]" : "(waiting for return)") + "</text>");

    parts.push('<rect x="275" y="18" width="229" height="162" rx="8" fill="var(--sem-active-bg)" stroke="var(--sem-active)"/>');
    parts.push('<text x="288" y="38" font-size="12" font-weight="700" font-family="var(--font-mono)" fill="var(--sem-active)">apply_gain_copy(raw, 2)</text>');
    parts.push('<text x="288" y="72" font-size="12" font-family="var(--font-mono)" fill="var(--muted)">x = ' + (st.x === null ? "—" : st.x) + "</text>");
    parts.push('<text x="288" y="108" font-size="12" font-family="var(--font-mono)" fill="var(--sem-swap)">scaled (new list):</text>');
    parts.push('<text x="288" y="130" font-size="13" font-weight="700" font-family="var(--font-mono)" fill="var(--heading)">' + (st.scaled ? "[" + st.scaled.join(", ") + "]" : "(not created)") + "</text>");
    parts.push("</svg>");
    stage.innerHTML = parts.join("");
  }

  function mountAll() {
    if (!global.DSAViz) return;
    var h1 = document.querySelector('[data-anim="w1-memory"]');
    if (h1) {
      global.DSAViz.mount(h1, {
        title: "Animation 1 · Names, Aliases & Copies",
        code: MEMORY_CODE,
        defaultInputText: "22, 25, 29",
        defaultValue: [22, 25, 29],
        getCode: function (vals) {
          var c = MEMORY_CODE.slice();
          c[0] = "a = [" + vals.join(", ") + "]";
          return c;
        },
        parseInput: function (s) { return parseNumList(s, 3, 5); },
        randomInput: function () {
          var arr = [18 + Math.floor(Math.random() * 10), 20 + Math.floor(Math.random() * 10), 25 + Math.floor(Math.random() * 10)];
          return { text: arr.join(", "), value: arr };
        },
        buildFrames: buildMemoryTrace,
        renderStage: renderMemoryStage
      });
    }

    var h2 = document.querySelector('[data-anim="w1-loop-tracer"]');
    if (h2) {
      global.DSAViz.mount(h2, {
        title: "Animation 2 · Loop Tracer on a Temperature Log",
        code: LOOP_CODE,
        defaultInputText: "22, 28, 25, 31, 24",
        defaultValue: [22, 28, 25, 31, 24],
        getCode: function (vals) {
          var c = LOOP_CODE.slice();
          c[0] = "temps = [" + vals.join(", ") + "]";
          return c;
        },
        parseInput: function (s) { return parseNumList(s, 2, 7); },
        randomInput: function () {
          var arr = [];
          for (var i = 0; i < 5; i++) arr.push(19 + Math.floor(Math.random() * 16));
          return { text: arr.join(", "), value: arr };
        },
        buildFrames: buildLoopTrace,
        renderStage: renderLoopStage
      });
    }

    var h3 = document.querySelector('[data-anim="w1-function-flow"]');
    if (h3) {
      global.DSAViz.mount(h3, {
        title: "Animation 3 · Function Parameters & Safe Return Copy",
        code: FN_CODE,
        defaultInputText: "10, 20, 30",
        defaultValue: [10, 20, 30],
        getCode: function (vals) {
          var c = FN_CODE.slice();
          c[5] = "readings = [" + vals.join(", ") + "]";
          return c;
        },
        parseInput: function (s) { return parseNumList(s, 2, 5); },
        randomInput: function () {
          var arr = [];
          for (var i = 0; i < 3; i++) arr.push(5 + Math.floor(Math.random() * 25));
          return { text: arr.join(", "), value: arr };
        },
        buildFrames: buildFunctionTrace,
        renderStage: renderFunctionStage
      });
    }
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = {
      buildMemoryTrace: buildMemoryTrace,
      buildLoopTrace: buildLoopTrace,
      buildFunctionTrace: buildFunctionTrace
    };
  }
  if (typeof document !== "undefined") {
    document.addEventListener("DOMContentLoaded", mountAll);
  }
})(typeof window !== "undefined" ? window : globalThis);
