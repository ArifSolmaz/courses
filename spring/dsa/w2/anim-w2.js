/* ==========================================================================
   DSA Week 2 — Animations Built on Shared DSAViz Persistent Components
   - Uses createArrayStrip, createVarStrip, createDotGrid, createGrowthChart.
   - Traces EVERY executed Python line matching CPython sys.settrace + seeded RNG.
   - Strict role table: neutral, active (▸), compare (?), move (⇄), done (✓), error (✕).
   ========================================================================== */
(function (global) {
  "use strict";

  function parseBestWorstInput(raw, mode) {
    var txt = String(raw || "").trim();
    var parts = txt.split("|");
    var nums = parts[0]
      .split(",")
      .map(function (s) { return s.trim(); })
      .filter(Boolean)
      .map(Number);
    if (nums.length < 3 || nums.length > 7 || nums.some(function (x) { return !Number.isInteger(x); })) {
      return { ok: false, error: "Enter 3 to 7 integer sensor IDs, optionally followed by | target." };
    }
    var target;
    if (parts.length > 1 && parts[1].trim() !== "") {
      target = Number(parts[1].trim());
      if (!Number.isInteger(target)) return { ok: false, error: "Target after | must be an integer." };
    } else {
      target = mode === "best" ? nums[0] : 999;
    }
    return { ok: true, value: { ids: nums, target: target } };
  }

  function parseN(raw, mode) {
    var v = Number(String(raw || "").trim());
    if (!Number.isInteger(v)) return { ok: false, error: "Enter a whole integer for n." };
    if (mode === "halving") {
      if (v < 2 || v > 32) return { ok: false, error: "For halving mode, enter n between 2 and 32." };
      return { ok: true, value: v };
    }
    if (v < 2 || v > 7) return { ok: false, error: "For grid mode, enter n between 2 and 7." };
    return { ok: true, value: v };
  }

  function parseNSeries(raw) {
    var parts = String(raw || "").split(",").map(function (s) { return s.trim(); }).filter(Boolean);
    if (parts.length < 3 || parts.length > 8) {
      return { ok: false, error: "Enter 3 to 8 ascending sensor counts between 1 and 24." };
    }
    var nums = [];
    for (var i = 0; i < parts.length; i++) {
      var x = Number(parts[i]);
      if (!Number.isInteger(x) || x < 1 || x > 24) {
        return { ok: false, error: "Each n must be an integer between 1 and 24." };
      }
      nums.push(x);
    }
    return { ok: true, value: nums };
  }

  /* --------------------------------------------------------------------------
     1. Best Case vs. Worst Case Sensor Scan
     -------------------------------------------------------------------------- */
  function normalizeScanInput(inp, mode) {
    if (inp && Array.isArray(inp.ids)) return { ids: inp.ids.slice(), target: inp.target };
    var ids = [104, 112, 118, 125, 131];
    return { ids: ids, target: mode === "worst" ? 999 : ids[0] };
  }

  function getScanCode(inp, mode) {
    var data = normalizeScanInput(inp, mode);
    return [
      "def scan_fault(sensor_ids, target):",
      "    steps = 0",
      "    for i in range(len(sensor_ids)):",
      "        steps = steps + 1",
      "        if sensor_ids[i] == target:",
      "            return i",
      "    return -1",
      "ids = [" + data.ids.join(", ") + "]",
      "ans = scan_fault(ids, " + data.target + ")"
    ];
  }

  function buildScanTrace(inp, mode) {
    var data = normalizeScanInput(inp, mode);
    var ids = data.ids;
    var target = data.target;
    var steps = [];
    var hasIds = false;
    var ans = null;
    var inFn = false;
    var fnSteps = null;
    var hasI = false;
    var iVal = null;

    function snap(line, scope, caption, predict, opts) {
      opts = opts || {};
      var vars = {};
      var aliases = {};
      if (hasIds) {
        vars.ids = ids.slice();
        aliases.ids = "obj1";
      }
      if (ans !== null) vars.ans = ans;
      if (inFn) {
        vars.sensor_ids = ids.slice();
        aliases.sensor_ids = "obj1";
        vars.target = target;
        if (fnSteps !== null) vars.steps = fnSteps;
        if (hasI) vars.i = iVal;
      }
      steps.push({
        line: line,
        scope: scope,
        vars: vars,
        aliases: aliases,
        counters: { Comparisons: fnSteps || 0, ListLen: ids.length },
        caption: caption,
        predict: predict || null,
        view: {
          ids: ids.slice(),
          target: target,
          steps: fnSteps,
          i: opts.showPtr ? iVal : null,
          foundIdx: ans !== null && ans >= 0 ? ans : null,
          roles: opts.roles || {},
          condBadge: opts.condBadge || null,
          ans: ans
        }
      });
    }

    snap(1, "<module>", "Line 1 defines scan_fault without executing its body yet.");
    hasIds = true;
    snap(8, "<module>", "Line 8 builds sensor_ids list of length n = " + ids.length + ".");

    inFn = true;
    snap(9, "<module>", "Line 9 calls scan_fault(ids, " + target + ") to locate sensor " + target + ".");

    fnSteps = 0;
    snap(2, "scan_fault", "Line 2 initializes comparison counter steps = 0.");

    var foundAt = -1;
    for (var k = 0; k < ids.length; k++) {
      iVal = k;
      hasI = true;
      var rolesScan = {};
      rolesScan[k] = "active";
      snap(3, "scan_fault", "Line 3 enters loop iteration i = " + k + " (slot [" + k + "] = " + ids[k] + ").", null, {
        showPtr: true,
        roles: rolesScan
      });

      fnSteps += 1;
      snap(4, "scan_fault", "Line 4 increments comparison count to steps = " + fnSteps + ".", null, {
        showPtr: true,
        roles: rolesScan
      });

      var hit = ids[k] === target;
      var rolesCmp = {};
      rolesCmp[k] = "compare";
      snap(
        5,
        "scan_fault",
        "Line 5 tests sensor_ids[" + k + "] == " + target + " (" + ids[k] + " == " + target + ") -> " + (hit ? "True" : "False") + ".",
        {
          prompt: "sensor_ids[" + k + "] is " + ids[k] + " and target is " + target + ". What happens next?",
          options: [
            "Return index " + k + " immediately after " + fnSteps + " step(s)",
            "Continue scanning slot [" + (k + 1) + "] (or finish with -1)"
          ],
          answer: hit ? 0 : 1,
          explain: hit
            ? ids[k] + " == " + target + " matches, so line 6 returns " + k + " early without checking the remaining slots!"
            : ids[k] + " != " + target + ", so the loop moves on."
        },
        { showPtr: true, roles: rolesCmp, condBadge: ids[k] + " == " + target + " -> " + (hit ? "True" : "False") }
      );

      if (hit) {
        foundAt = k;
        var rolesDone = {};
        rolesDone[k] = "done";
        snap(6, "scan_fault", "Line 6 returns index " + k + "! Search stopped in " + fnSteps + " comparison(s).", null, {
          showPtr: true,
          roles: rolesDone,
          condBadge: "Found at [" + k + "] in " + fnSteps + " step(s)"
        });
        inFn = false;
        ans = foundAt;
        return steps;
      }
    }

    snap(3, "scan_fault", "Line 3 finishes all n = " + ids.length + " slots without finding " + target + ".", null, {
      condBadge: "Loop finished (" + ids.length + " checks)"
    });
    snap(7, "scan_fault", "Line 7 returns -1 (worst case: checked every single slot!).", null, {
      condBadge: "Worst case: -1 after " + fnSteps + " comparisons"
    });
    return steps;
  }

  /* --------------------------------------------------------------------------
     2. Nested-Loop Dot Grid & Halving Tracer (O(n), O(n²), O(log n))
     -------------------------------------------------------------------------- */
  function defaultNForMode(mode) {
    if (mode === "halving") return 16;
    if (mode === "square") return 4;
    return 5;
  }

  function normalizeN(inp, mode) {
    return typeof inp === "number" && Number.isInteger(inp) ? inp : defaultNForMode(mode);
  }

  function getDotCode(inp, mode) {
    var n = normalizeN(inp, mode);
    if (mode === "square") {
      return [
        "n = " + n,
        "ops = 0",
        "for i in range(n):",
        "    for j in range(n):",
        "        ops = ops + 1"
      ];
    }
    if (mode === "triangular") {
      return [
        "n = " + n,
        "ops = 0",
        "for i in range(n):",
        "    for j in range(i + 1, n):",
        "        ops = ops + 1"
      ];
    }
    if (mode === "halving") {
      return [
        "n = " + n,
        "ops = 0",
        "cur = n",
        "while cur > 1:",
        "    cur = cur // 2",
        "    ops = ops + 1"
      ];
    }
    return [
      "n = " + n,
      "ops = 0",
      "for i in range(n):",
      "    ops = ops + 1"
    ];
  }

  function makeGridDots(rows, cols, doneKeys, activeKey, enabledFn) {
    var dots = [];
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        if (enabledFn && !enabledFn(r, c)) continue;
        var k = r + "_" + c;
        var role = "neutral";
        if (k === activeKey) role = "active";
        else if (doneKeys[k]) role = "done";
        dots.push({ key: k, r: r, c: c, role: role });
      }
    }
    return dots;
  }

  function buildDotTrace(inp, mode) {
    var n = normalizeN(inp, mode);
    var m = mode || "single";
    var steps = [];
    var ops = null;
    var hasI = false;
    var hasJ = false;
    var iVal = null;
    var jVal = null;
    var curVal = null;
    var doneKeys = {};

    function snap(line, caption, predict, activeKey, halvingHistory, condBadge, rowsOverride, colsOverride, enabledFn) {
      var vars = { n: n };
      if (ops !== null) vars.ops = ops;
      if (m === "halving") {
        if (curVal !== null) vars.cur = curVal;
      } else {
        if (hasI) vars.i = iVal;
        if (hasJ && (m === "square" || m === "triangular")) vars.j = jVal;
      }

      var dots;
      var rows = rowsOverride || 1;
      var cols = colsOverride || n;
      var colLabels = [];
      var rowLabels = [];
      if (m === "halving") {
        var hist = halvingHistory || [n];
        rows = hist.length;
        cols = Math.min(16, n);
        dots = [];
        for (var r = 0; r < hist.length; r++) {
          var rowCount = Math.min(cols, Math.max(1, Math.round((hist[r] / n) * cols)));
          rowLabels.push("cur=" + hist[r]);
          for (var c = 0; c < rowCount; c++) {
            dots.push({
              key: "h_" + r + "_" + c,
              r: r,
              c: c,
              role: r === hist.length - 1 ? "active" : "done"
            });
          }
        }
      } else {
        for (var ci = 0; ci < cols; ci++) colLabels.push(m === "single" ? "i=" + ci : "j=" + ci);
        for (var ri = 0; ri < rows; ri++) rowLabels.push(m === "single" ? "pass" : "i=" + ri);
        dots = makeGridDots(rows, cols, doneKeys, activeKey, enabledFn);
      }

      steps.push({
        line: line,
        scope: "<module>",
        vars: vars,
        aliases: {},
        counters: { n: n, Ops: ops || 0 },
        caption: caption,
        predict: predict || null,
        view: {
          mode: m,
          n: n,
          ops: ops,
          cur: curVal,
          i: hasI ? iVal : null,
          j: hasJ ? jVal : null,
          condBadge: condBadge || null,
          grid: {
            rows: rows,
            cols: cols,
            dots: dots,
            colLabels: colLabels,
            rowLabels: rowLabels
          }
        }
      });
    }

    if (m === "halving") {
      var hist = [n];
      snap(1, "Line 1 sets input size n = " + n + ".", null, null, hist);
      ops = 0;
      snap(2, "Line 2 initializes step counter ops = 0.", null, null, hist);
      curVal = n;
      snap(3, "Line 3 initializes working size cur = " + n + ".", null, null, hist);

      var iter = 0;
      while (curVal > 1) {
        snap(
          4,
          "Line 4 checks cur > 1 (" + curVal + " > 1) -> True.",
          iter === 0
            ? {
                prompt: "cur starts at " + n + " and divides by 2 each pass. Roughly how many passes until cur == 1?",
                options: [
                  String(Math.floor(Math.log2(n))) + " passes (logarithmic O(log n))",
                  String(n) + " passes (linear O(n))"
                ],
                answer: 0,
                explain: "Halving cuts cur by 2 each iteration, taking only floor(log2(" + n + ")) = " + Math.floor(Math.log2(n)) + " steps."
              }
            : null,
          null,
          hist,
          curVal + " > 1 -> True"
        );
        curVal = Math.floor(curVal / 2);
        hist = hist.concat([curVal]);
        snap(5, "Line 5 halves cur with integer division: cur = " + curVal + ".", null, null, hist);
        ops = ops + 1;
        snap(6, "Line 6 increments ops to " + ops + ".", null, null, hist);
        iter++;
      }
      snap(4, "Line 4 checks cur > 1 (" + curVal + " > 1) -> False; loop stops after only " + ops + " halving steps!", null, null, hist, curVal + " > 1 -> False (done)");
      return steps;
    }

    if (m === "square") {
      snap(1, "Line 1 sets grid side n = " + n + ".", null, null, null, null, n, n);
      ops = 0;
      snap(2, "Line 2 initializes ops = 0.", null, null, null, null, n, n);
      for (var r = 0; r < n; r++) {
        iVal = r;
        hasI = true;
        snap(
          3,
          "Line 3 starts outer row i = " + r + " (of " + n + ").",
          r === 1
            ? {
                prompt: "Row i = 0 just added " + n + " dots. Across all " + n + " rows, how many dots total?",
                options: [String(n * n) + " dots (" + n + " × " + n + ")", String(n * 2) + " dots (" + n + " + " + n + ")"],
                answer: 0,
                explain: "Each of the " + n + " outer iterations runs " + n + " inner steps: n × n = " + (n * n) + "."
              }
            : null,
          null,
          null,
          "outer i = " + r,
          n,
          n
        );
        for (var c = 0; c < n; c++) {
          jVal = c;
          hasJ = true;
          var keySq = r + "_" + c;
          snap(4, "Line 4 sets inner column j = " + c + ".", null, keySq, null, "dot (" + r + ", " + c + ")", n, n);
          ops = ops + 1;
          doneKeys[keySq] = true;
          snap(5, "Line 5 executes inner step (" + r + ", " + c + "): ops = " + ops + ".", null, null, null, null, n, n);
        }
        snap(4, "Line 4 finishes inner row j for i = " + r + ".", null, null, null, null, n, n);
      }
      snap(3, "Line 3 finishes all " + n + " outer rows; total ops = " + ops + " = n².", null, null, null, "Total: n² = " + ops + " ops", n, n);
      return steps;
    }

    if (m === "triangular") {
      var triEnabled = function (r, c) { return c > r; };
      snap(1, "Line 1 sets sensor count n = " + n + " (distinct pairs i < j).", null, null, null, null, n, n, triEnabled);
      ops = 0;
      snap(2, "Line 2 initializes ops = 0.", null, null, null, null, n, n, triEnabled);
      for (var rt = 0; rt < n; rt++) {
        iVal = rt;
        hasI = true;
        snap(
          3,
          "Line 3 sets first sensor i = " + rt + "; inner loop j starts at i + 1 = " + (rt + 1) + ".",
          rt === 0
            ? {
                prompt: "Notice j starts at i + 1 (half of the square). What is its Big-O class?",
                options: [
                  "Still O(n²) because n(n - 1)/2 drops the 1/2 constant",
                  "O(n) because the grid is only half full"
                ],
                answer: 0,
                explain: "n(n - 1)/2 = 0.5 n² - 0.5 n; Big-O drops constant 0.5 and lower term -0.5 n, leaving O(n²)."
              }
            : null,
          null,
          null,
          "outer i = " + rt + ", j from " + (rt + 1),
          n,
          n,
          triEnabled
        );
        for (var ct = rt + 1; ct < n; ct++) {
          jVal = ct;
          hasJ = true;
          var keyTri = rt + "_" + ct;
          snap(4, "Line 4 pairs (i=" + rt + ", j=" + ct + ").", null, keyTri, null, "pair (" + rt + ", " + ct + ")", n, n, triEnabled);
          ops = ops + 1;
          doneKeys[keyTri] = true;
          snap(5, "Line 5 counts pair (" + rt + ", " + ct + "): ops = " + ops + ".", null, null, null, null, n, n, triEnabled);
        }
        snap(4, "Line 4 finishes inner j loop for i = " + rt + ".", null, null, null, null, n, n, triEnabled);
      }
      snap(3, "Line 3 finishes all pairs: ops = n(n - 1)//2 = " + ops + ".", null, null, null, "Total: " + ops + " pairs = O(n²)", n, n, triEnabled);
      return steps;
    }

    // Default mode: single loop O(n)
    snap(1, "Line 1 sets sensor count n = " + n + ".", null, null, null, null, 1, n);
    ops = 0;
    snap(2, "Line 2 initializes ops = 0.", null, null, null, null, 1, n);
    for (var rs = 0; rs < n; rs++) {
      iVal = rs;
      hasI = true;
      var keySingle = "0_" + rs;
      snap(
        3,
        "Line 3 selects index i = " + rs + ".",
        rs === n - 1
          ? {
              prompt: "If n doubles from " + n + " to " + (2 * n) + ", how does this single loop's ops scale?",
              options: ["Doubles from " + n + " to " + (2 * n) + " (linear O(n))", "Quadruples to " + (4 * n * n)],
              answer: 0,
              explain: "A single loop over 0..n-1 executes one step per item, scaling linearly as O(n)."
            }
          : null,
        keySingle,
        null,
        "i = " + rs + " (< " + n + ")",
        1,
        n
      );
      ops = ops + 1;
      doneKeys[keySingle] = true;
      snap(4, "Line 4 increments ops to " + ops + ".", null, null, null, null, 1, n);
    }
    snap(3, "Line 3 finishes loop: total ops = " + ops + " = n.", null, null, null, "Total: n = " + ops + " ops", 1, n);
    return steps;
  }

  /* --------------------------------------------------------------------------
     3. Growth-Rate Race vs. 1 ms Controller Deadline
     -------------------------------------------------------------------------- */
  var DEFAULT_NS = [2, 4, 8, 12, 16, 20, 24];

  function getGrowthCode(nList) {
    var list = Array.isArray(nList) && nList.length >= 2 ? nList : DEFAULT_NS;
    return [
      "import math",
      "for n in [" + list.join(", ") + "]:",
      "    lin = n",
      "    quad = n * n",
      "    exp = 2 ** n",
      "    lg = round(math.log2(n), 1)"
    ];
  }

  function buildGrowthTrace(nList) {
    var list = Array.isArray(nList) && nList.length >= 2 ? nList : DEFAULT_NS;
    var steps = [];
    var nVal = null;
    var linVal = null;
    var quadVal = null;
    var expVal = null;
    var lgVal = null;
    var hasN = false;

    function snap(line, caption, predict) {
      var vars = {};
      if (hasN) vars.n = nVal;
      if (linVal !== null) vars.lin = linVal;
      if (quadVal !== null) vars.quad = quadVal;
      if (expVal !== null) vars.exp = expVal;
      if (lgVal !== null) vars.lg = lgVal;
      steps.push({
        line: line,
        scope: "<module>",
        vars: vars,
        aliases: {},
        counters: {
          "Sensors n": hasN ? nVal : 0,
          "1ms Budget": 1000
        },
        caption: caption,
        predict: predict || null,
        view: {
          n: hasN ? nVal : list[0],
          lin: linVal,
          quad: quadVal,
          exp: expVal,
          lg: lgVal
        }
      });
    }

    snap(1, "Line 1 imports math so we can evaluate math.log2(n) alongside n, n², and 2ⁿ.");
    for (var idx = 0; idx < list.length; idx++) {
      nVal = list[idx];
      hasN = true;
      snap(
        2,
        "Line 2 advances sensor count to n = " + nVal + ".",
        nVal >= 12 && idx > 0 && list[idx - 1] <= 10
          ? {
              prompt: "n reaches " + nVal + " (1 ms deadline = 1000 ops). Which curve already blasts past 1000?",
              options: [
                "2 ** " + nVal + " (" + Math.pow(2, nVal) + " ops) misses 1000, while " + nVal + "² (" + (nVal * nVal) + ") still fits",
                "Both n and n² exceed 1000 before 2ⁿ does"
              ],
              answer: 0,
              explain: "Exponential 2ⁿ explodes past 1000 as early as n = 10 (2¹⁰ = 1024)."
            }
          : null
      );
      linVal = nVal;
      snap(3, "Line 3 computes linear cost lin = " + linVal + " ops.");
      quadVal = nVal * nVal;
      snap(4, "Line 4 computes quadratic cost quad = n² = " + quadVal + (quadVal > 1000 ? " (✕ over 1 ms budget!)" : " (✓ fits 1 ms).") );
      expVal = Math.pow(2, nVal);
      snap(5, "Line 5 computes exponential cost exp = 2ⁿ = " + expVal + (expVal > 1000 ? " (✕ explodes past budget!)" : " (✓ fits).") );
      lgVal = Math.round(Math.log2(nVal) * 10) / 10;
      snap(6, "Line 6 computes logarithmic cost lg = round(math.log2(" + nVal + "), 1) = " + lgVal + ".");
    }
    snap(2, "Line 2 exits loop: O(1) and O(log n) stay near the bottom while O(n²) and O(2ⁿ) crash past the 1 ms redline.");
    return steps;
  }

  /* --------------------------------------------------------------------------
     Browser Mounting Using DSAViz Persistent Components
     -------------------------------------------------------------------------- */
  function mountAll() {
    if (!global.DSAViz) return;

    var h1 = document.querySelector('[data-anim="w2-best-worst"]');
    if (h1) {
      global.DSAViz.mount(h1, {
        title: "Animation 1 · Best Case vs. Worst Case Sensor Scan",
        modes: [
          { id: "best", label: "Best Case (hit at [0])" },
          { id: "worst", label: "Worst Case (target missing)" }
        ],
        roles: ["neutral", "active", "compare", "done"],
        defaultInputText: "104, 112, 118, 125, 131",
        defaultValue: { ids: [104, 112, 118, 125, 131], target: 104 },
        inputPlaceholder: "IDs e.g. 104, 112, 118, 125, 131 (optional | target)",
        getCode: getScanCode,
        parseInput: parseBestWorstInput,
        randomInput: function (mode) {
          var arr = [];
          var base = 100 + Math.floor(Math.random() * 20);
          for (var i = 0; i < 5; i++) arr.push(base + i * (3 + Math.floor(Math.random() * 5)));
          var tgt = mode === "best" ? arr[0] : 999;
          return { text: arr.join(", ") + " | " + tgt, value: { ids: arr, target: tgt } };
        },
        buildFrames: buildScanTrace,
        initStage: function (stage) {
          stage.innerHTML = "";
          var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
          svg.setAttribute("viewBox", "0 0 520 215");
          svg.setAttribute("role", "img");
          svg.setAttribute("aria-label", "Best vs worst case linear scan diagram");
          stage.appendChild(svg);
          return {
            arr: global.DSAViz.createArrayStrip(svg, { x: 16, y: 28, width: 488, height: 42 }),
            vars: global.DSAViz.createVarStrip(svg, { x: 16, y: 106, width: 488 })
          };
        },
        updateStage: function (api, frame) {
          var v = frame.view;
          api.arr.update(v.ids, {
            roles: v.roles,
            pointers: v.i != null ? { i: v.i } : {}
          });
          api.vars.update([
            { name: "target", value: v.target, role: "neutral" },
            { name: "steps", value: v.steps, role: v.steps ? "active" : "neutral" },
            { name: "ans", value: v.ans, role: v.ans != null ? "done" : "neutral" }
          ], { condBadge: v.condBadge });
        }
      });
    }

    var h2 = document.querySelector('[data-anim="w2-dot-grid"]');
    if (h2) {
      global.DSAViz.mount(h2, {
        title: "Animation 2 · Loop Operation Dot Grid",
        modes: [
          { id: "single", label: "Single Loop · O(n)" },
          { id: "square", label: "n × n Nested · O(n²)" },
          { id: "triangular", label: "i < j Pairs · O(n²)" },
          { id: "halving", label: "Halving while · O(log n)" }
        ],
        roles: ["neutral", "active", "done"],
        defaultInputText: "5",
        defaultValue: 5,
        inputPlaceholder: "Grid size n (2–7) or halving n (2–32)",
        getCode: getDotCode,
        parseInput: parseN,
        randomInput: function (mode) {
          if (mode === "halving") {
            var opts = [8, 12, 16, 24, 32];
            var v = opts[Math.floor(Math.random() * opts.length)];
            return { text: String(v), value: v };
          }
          var g = 3 + Math.floor(Math.random() * 3);
          return { text: String(g), value: g };
        },
        buildFrames: buildDotTrace,
        initStage: function (stage) {
          stage.innerHTML = "";
          var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
          svg.setAttribute("viewBox", "0 0 520 275");
          svg.setAttribute("role", "img");
          svg.setAttribute("aria-label", "Operation counting dot grid");
          stage.appendChild(svg);
          return {
            grid: global.DSAViz.createDotGrid(svg, { x: 64, y: 24, width: 430, height: 145 }),
            vars: global.DSAViz.createVarStrip(svg, { x: 16, y: 184, width: 488 })
          };
        },
        updateStage: function (api, frame) {
          var v = frame.view;
          api.grid.update(v.grid);
          var items = [
            { name: "n", value: v.n, role: "neutral" },
            { name: "ops", value: v.ops, role: v.ops != null ? "done" : "neutral" }
          ];
          if (v.mode === "halving") items.push({ name: "cur", value: v.cur, role: "active" });
          else {
            items.push({ name: "i", value: v.i, role: "active" });
            if (v.mode !== "single") items.push({ name: "j", value: v.j, role: "active" });
          }
          api.vars.update(items, { condBadge: v.condBadge });
        }
      });
    }

    var h3 = document.querySelector('[data-anim="w2-growth-race"]');
    if (h3) {
      global.DSAViz.mount(h3, {
        title: "Animation 3 · Growth-Rate Race vs. 1 ms Controller Deadline",
        roles: ["active", "compare", "done", "error"],
        defaultInputText: "2, 4, 8, 12, 16, 20, 24",
        defaultValue: DEFAULT_NS,
        inputPlaceholder: "Comma-separated n values (1–24)",
        getCode: getGrowthCode,
        parseInput: parseNSeries,
        randomInput: function () {
          var arr = [2, 5, 8 + Math.floor(Math.random() * 3), 13, 18, 22];
          return { text: arr.join(", "), value: arr };
        },
        buildFrames: buildGrowthTrace,
        initStage: function (stage) {
          stage.innerHTML = "";
          var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
          svg.setAttribute("viewBox", "0 0 520 245");
          svg.setAttribute("role", "img");
          svg.setAttribute("aria-label", "Big-O growth curve race against 1 ms budget");
          stage.appendChild(svg);

          var sliderRow = document.createElement("div");
          sliderRow.style.cssText = "display:flex;align-items:center;gap:0.6rem;padding:0.35rem 0.2rem 0.1rem;font-family:var(--font-mono);font-size:0.8rem;";
          var lbl = document.createElement("label");
          lbl.textContent = "Inspect n = 2";
          lbl.style.minWidth = "110px";
          var slider = document.createElement("input");
          slider.type = "range";
          slider.min = "1";
          slider.max = "24";
          slider.value = "2";
          slider.style.flex = "1";
          slider.setAttribute("aria-label", "Sensor count n slider");
          sliderRow.append(lbl, slider);
          stage.appendChild(sliderRow);

          var api = {
            chart: global.DSAViz.createGrowthChart(svg, { x: 54, y: 14, width: 444, height: 140, maxN: 24, maxOps: 1200, budgetOps: 1000 }),
            vars: global.DSAViz.createVarStrip(svg, { x: 16, y: 184, width: 488 }),
            slider: slider,
            sliderLabel: lbl
          };

          var series = [
            { id: "c1", label: "1", color: "var(--muted)", dash: "1 3", fn: function () { return 1; } },
            { id: "lg", label: "log2 n", color: "var(--sem-done)", fn: function (x) { return Math.round(Math.log2(x) * 10) / 10; } },
            { id: "lin", label: "n", color: "var(--sem-active)", fn: function (x) { return x; } },
            { id: "nlog", label: "n log2 n", color: "var(--sem-pivot)", dash: "4 2", fn: function (x) { return Math.round(x * Math.log2(x)); } },
            { id: "quad", label: "n²", color: "var(--sem-compare)", fn: function (x) { return x * x; } },
            { id: "exp", label: "2ⁿ", color: "var(--sem-swap)", dash: "2 2", fn: function (x) { return Math.pow(2, x); } }
          ];
          api.series = series;

          slider.addEventListener("input", function () {
            var nVal = Number(slider.value);
            lbl.textContent = "Inspect n = " + nVal;
            api.chart.update(series, nVal);
            api.vars.update([
              { name: "n", value: nVal, role: "active" },
              { name: "lg", value: Math.round(Math.log2(nVal) * 10) / 10, role: "done" },
              { name: "lin", value: nVal, role: "active" },
              { name: "quad", value: nVal * nVal, role: nVal * nVal > 1000 ? "error" : "compare" },
              { name: "exp", value: Math.pow(2, nVal), role: Math.pow(2, nVal) > 1000 ? "error" : "move" }
            ]);
          });
          return api;
        },
        updateStage: function (api, frame) {
          var v = frame.view;
          api.slider.value = String(v.n);
          api.sliderLabel.textContent = "Inspect n = " + v.n;
          api.chart.update(api.series, v.n);
          api.vars.update([
            { name: "n", value: v.n, role: "active" },
            { name: "lg", value: v.lg, role: "done" },
            { name: "lin", value: v.lin, role: "active" },
            { name: "quad", value: v.quad, role: v.quad > 1000 ? "error" : "compare" },
            { name: "exp", value: v.exp, role: v.exp > 1000 ? "error" : "move" }
          ]);
        }
      });
    }
  }

  var ANIMATIONS = [
    {
      id: "w2-best-worst",
      modes: ["best", "worst"],
      defaultInput: { ids: [104, 112, 118, 125, 131], target: 104 },
      getCode: getScanCode,
      buildFrames: buildScanTrace,
      randomInput: function (mode, rng) {
        var r = rng || Math.random;
        var n = 3 + Math.floor(r() * 4);
        var arr = [];
        var cur = 100 + Math.floor(r() * 20);
        for (var i = 0; i < n; i++) {
          cur += 2 + Math.floor(r() * 7);
          arr.push(cur);
        }
        return { ids: arr, target: mode === "best" ? arr[0] : 999 };
      }
    },
    {
      id: "w2-dot-grid",
      modes: ["single", "square", "triangular", "halving"],
      defaultInput: null,
      getCode: getDotCode,
      buildFrames: buildDotTrace,
      randomInput: function (mode, rng) {
        var r = rng || Math.random;
        if (mode === "halving") return 3 + Math.floor(r() * 28);
        return 2 + Math.floor(r() * 5);
      }
    },
    {
      id: "w2-growth-race",
      modes: [null],
      defaultInput: DEFAULT_NS,
      getCode: getGrowthCode,
      buildFrames: buildGrowthTrace,
      randomInput: function (_m, rng) {
        var r = rng || Math.random;
        var k = 3 + Math.floor(r() * 4);
        var arr = [];
        for (var i = 0; i < k; i++) arr.push(2 + i * 3 + Math.floor(r() * 3));
        return arr;
      }
    }
  ];

  if (typeof module !== "undefined" && module.exports) {
    module.exports = {
      ANIMATIONS: ANIMATIONS,
      buildScanTrace: buildScanTrace,
      buildDotTrace: buildDotTrace,
      buildGrowthTrace: buildGrowthTrace
    };
  }
  if (typeof document !== "undefined") {
    document.addEventListener("DOMContentLoaded", mountAll);
  }
})(typeof window !== "undefined" ? window : globalThis);
