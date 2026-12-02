/* ==========================================================================
   Spring Courses — DSA Operation-Counting & Growth Comparison Widget
   Runs a student-editable Python function at multiple input sizes n via
   window.SpringPyodide, plots measured counts on a responsive SVG chart
   alongside normalized reference curves (1, log n, n, n log n, n^2),
   supports Linear and Log-Log scales, and renders a growth data table.
   ========================================================================== */
(function () {
  "use strict";

  var SVG_NS = "http://www.w3.org/2000/svg";

  var REF_DEFS = [
    { id: "1",     label: "1",       color: "#64748b", fn: function ()  { return 1; } },
    { id: "logn",  label: "log n",   color: "#0f766e", fn: function (n) { return Math.max(1, Math.log2(n)); } },
    { id: "n",     label: "n",       color: "#2563eb", fn: function (n) { return n; } },
    { id: "nlogn", label: "n log n", color: "#d97706", fn: function (n) { return n * Math.max(1, Math.log2(n)); } },
    { id: "n2",    label: "n\u00b2", color: "#dc2626", fn: function (n) { return n * n; } }
  ];

  var SERIES_COLORS = ["#6d28d9", "#0369a1", "#15803d", "#c2410c", "#be185d"];

  function svgEl(tag, attrs, text) {
    var el = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) { el.setAttribute(k, String(attrs[k])); });
    }
    if (text != null) el.textContent = String(text);
    return el;
  }

  function cssVar(name, fallback) {
    var v = getComputedStyle(document.documentElement).getPropertyValue(name);
    v = (v || "").trim();
    return v || fallback;
  }

  function fmtNum(v) {
    if (!isFinite(v)) return "\u2014";
    var av = Math.abs(v);
    if (av >= 1e6) return (v / 1e6).toFixed(1).replace(/\.0$/, "") + "M";
    if (av >= 1e4) return (v / 1e3).toFixed(0) + "k";
    if (av >= 1e3) return (v / 1e3).toFixed(1).replace(/\.0$/, "") + "k";
    if (Math.abs(v - Math.round(v)) < 1e-6) return String(Math.round(v));
    return v.toFixed(1);
  }

  function parseSizes(raw) {
    var nums = String(raw || "")
      .split(/[\s,;]+/)
      .map(function (s) { return parseInt(s, 10); })
      .filter(function (n) { return isFinite(n) && n >= 1; });
    var unique = [];
    nums.forEach(function (n) { if (unique.indexOf(n) < 0) unique.push(n); });
    unique.sort(function (a, b) { return a - b; });
    return unique;
  }

  function initOpCounts(root) {
    (root || document).querySelectorAll("[data-opcount]").forEach(function (host, idx) {
      if (host.dataset.opcountReady === "1") return;
      host.dataset.opcountReady = "1";
      host.dataset.opcountState = "idle";
      host.classList.add("opcount-widget");

      var codeSrcEl = host.querySelector("pre code") || host.querySelector("pre") || host.querySelector("textarea");
      var originalCode = codeSrcEl ? codeSrcEl.textContent.replace(/^\n+|\n+$/g, "") : "";
      var title = host.getAttribute("data-title") || ("Operation count experiment " + (idx + 1));
      var fnName = host.getAttribute("data-fn") || "count_ops";
      var defaultSizes = host.getAttribute("data-sizes") || "10, 25, 50, 100, 200, 400";
      var defaultRefs = (host.getAttribute("data-default-refs") || "1,logn,n,nlogn,n2")
        .split(",").map(function (s) { return s.trim().toLowerCase(); });
      var previewRaw = host.getAttribute("data-preview");

      host.innerHTML = "";

      /* Toolbar */
      var toolbar = document.createElement("div");
      toolbar.className = "py-toolbar";
      var titleEl = document.createElement("span");
      titleEl.className = "py-title";
      titleEl.textContent = title;

      var actions = document.createElement("div");
      actions.className = "py-actions";
      var runBtn = document.createElement("button");
      runBtn.type = "button";
      runBtn.className = "py-run opcount-run";
      runBtn.textContent = "Run & Plot";
      var resetBtn = document.createElement("button");
      resetBtn.type = "button";
      resetBtn.className = "py-reset";
      resetBtn.textContent = "Reset";
      var stopBtn = document.createElement("button");
      stopBtn.type = "button";
      stopBtn.className = "py-stop";
      stopBtn.textContent = "Stop";
      stopBtn.disabled = true;
      actions.append(runBtn, resetBtn, stopBtn);
      toolbar.append(titleEl, actions);

      /* Code editor + print mirror */
      var editor = document.createElement("textarea");
      editor.className = "py-editor";
      editor.spellcheck = false;
      editor.setAttribute("aria-label", title + " Python code");
      editor.value = originalCode;
      if (window.SpringPyodide) window.SpringPyodide.autoHeight(editor);

      var printPre = document.createElement("pre");
      printPre.className = "py-print-code";
      var printCode = document.createElement("code");
      printCode.textContent = originalCode;
      printPre.appendChild(printCode);

      /* Controls bar: sizes + scale + reference curve checkboxes */
      var controls = document.createElement("div");
      controls.className = "opcount-controls";

      var sizesWrap = document.createElement("label");
      sizesWrap.className = "opcount-sizes";
      sizesWrap.textContent = "n = ";
      var sizesInput = document.createElement("input");
      sizesInput.type = "text";
      sizesInput.value = defaultSizes;
      sizesInput.setAttribute("aria-label", "Input sizes n (comma-separated)");
      sizesWrap.appendChild(sizesInput);

      var scaleSeg = document.createElement("span");
      scaleSeg.className = "phy-seg";
      scaleSeg.setAttribute("role", "group");
      scaleSeg.setAttribute("aria-label", "Axis scale");
      var linBtn = document.createElement("button");
      linBtn.type = "button";
      linBtn.textContent = "Linear";
      linBtn.setAttribute("aria-pressed", "true");
      var logBtn = document.createElement("button");
      logBtn.type = "button";
      logBtn.textContent = "Log-Log";
      logBtn.setAttribute("aria-pressed", "false");
      scaleSeg.append(linBtn, logBtn);

      var refsWrap = document.createElement("div");
      refsWrap.className = "opcount-refs";
      var refLabel = document.createElement("span");
      refLabel.textContent = "Refs:";
      refsWrap.appendChild(refLabel);
      var refBoxes = {};
      REF_DEFS.forEach(function (r) {
        var lab = document.createElement("label");
        var cb = document.createElement("input");
        cb.type = "checkbox";
        cb.value = r.id;
        cb.checked = defaultRefs.indexOf(r.id) >= 0;
        refBoxes[r.id] = cb;
        lab.append(cb, document.createTextNode(r.label));
        refsWrap.appendChild(lab);
      });

      controls.append(sizesWrap, scaleSeg, refsWrap);

      var statusEl = document.createElement("div");
      statusEl.className = "py-status";
      statusEl.setAttribute("role", "status");
      statusEl.setAttribute("aria-live", "polite");

      var chartWrap = document.createElement("div");
      chartWrap.className = "opcount-chart-wrap";
      var legendEl = document.createElement("div");
      legendEl.className = "opcount-legend";
      var tableWrap = document.createElement("div");
      tableWrap.className = "opcount-table-wrap";

      host.append(toolbar, editor, printPre, controls, statusEl, chartWrap, legendEl, tableWrap);

      var state = {
        scale: "linear",
        data: null // { sizes: [...], series: { name: [...] } }
      };

      function drawEmpty() {
        chartWrap.innerHTML = "";
        legendEl.innerHTML = "";
        var svg = svgEl("svg", {
          class: "opcount-svg", viewBox: "0 0 680 120", role: "img",
          "aria-label": title + " — not yet run"
        });
        svg.appendChild(svgEl("rect", {
          x: 1, y: 1, width: 678, height: 118, rx: 8,
          fill: cssVar("--bg-soft", "#f5f4f0"), stroke: cssVar("--border", "#dcd8cf")
        }));
        svg.appendChild(svgEl("text", {
          x: 340, y: 64, "text-anchor": "middle",
          fill: cssVar("--muted", "#57534d"),
          "font-family": cssVar("--font-mono", "monospace"), "font-size": 13
        }, "Click Run & Plot to measure " + fnName + "(n) and compare with reference curves."));
        chartWrap.appendChild(svg);
      }

      function renderChart() {
        if (!state.data || !state.data.sizes.length) {
          drawEmpty();
          return;
        }
        var sizes = state.data.sizes;
        var seriesNames = Object.keys(state.data.series);
        if (!seriesNames.length) { drawEmpty(); return; }

        var isLog = state.scale === "log";
        var W = 680, H = 340;
        var pad = { l: 64, r: 72, t: 22, b: 46 };
        var pw = W - pad.l - pad.r;
        var ph = H - pad.t - pad.b;

        var xMin = Math.min.apply(null, sizes);
        var xMax = Math.max.apply(null, sizes);
        if (xMin === xMax) { xMin = Math.max(1, xMin - 1); xMax = xMax + 1; }

        var allY = [];
        seriesNames.forEach(function (name) {
          state.data.series[name].forEach(function (v) {
            if (isFinite(v)) allY.push(v);
          });
        });
        var yMin = isLog
          ? Math.max(0.5, Math.min.apply(null, allY.filter(function (v) { return v > 0; }).concat([1])) * 0.6)
          : 0;
        var yMax = Math.max.apply(null, allY.concat([1])) * (isLog ? 1.8 : 1.15);
        if (yMax <= yMin) yMax = yMin + 1;

        function X(x) {
          if (isLog) {
            var lx0 = Math.log10(Math.max(1e-6, xMin));
            var lx1 = Math.log10(Math.max(1e-6, xMax));
            return pad.l + ((Math.log10(Math.max(1e-6, x)) - lx0) / ((lx1 - lx0) || 1)) * pw;
          }
          return pad.l + ((x - xMin) / (xMax - xMin)) * pw;
        }
        function Y(y) {
          if (isLog) {
            var ly0 = Math.log10(Math.max(1e-6, yMin));
            var ly1 = Math.log10(Math.max(1e-6, yMax));
            var clamped = Math.max(yMin * 0.25, y);
            return pad.t + ph - ((Math.log10(clamped) - ly0) / ((ly1 - ly0) || 1)) * ph;
          }
          return pad.t + ph - ((y - yMin) / (yMax - yMin)) * ph;
        }

        var ink = cssVar("--fig-ink", "#2c2925");
        var grid = cssVar("--fig-grid", "#d4cfc5");
        var muted = cssVar("--muted", "#57534d");
        var mono = cssVar("--font-mono", "monospace").replace(/['"]/g, "");

        var clipId = "opclip-" + idx + "-" + Math.random().toString(36).slice(2, 7);
        var svg = svgEl("svg", {
          class: "opcount-svg", viewBox: "0 0 " + W + " " + H, role: "img",
          "aria-label": title + " (" + (isLog ? "log-log" : "linear") + " scale)"
        });
        var defs = svgEl("defs");
        var clip = svgEl("clipPath", { id: clipId });
        clip.appendChild(svgEl("rect", { x: pad.l, y: pad.t, width: pw, height: ph }));
        defs.appendChild(clip);
        svg.appendChild(defs);

        /* Grid & axes */
        var yTicks = [];
        if (isLog) {
          var p0 = Math.floor(Math.log10(yMin));
          var p1 = Math.ceil(Math.log10(yMax));
          for (var p = p0; p <= p1; p++) {
            var tv = Math.pow(10, p);
            if (tv >= yMin * 0.99 && tv <= yMax * 1.01) yTicks.push(tv);
          }
          if (yTicks.length < 2) yTicks = [yMin, yMax];
        } else {
          for (var i = 0; i <= 5; i++) yTicks.push(yMin + (yMax - yMin) * (i / 5));
        }
        yTicks.forEach(function (v) {
          var py = Y(v);
          svg.appendChild(svgEl("line", { x1: pad.l, y1: py, x2: pad.l + pw, y2: py, stroke: grid, "stroke-width": 1 }));
          svg.appendChild(svgEl("text", {
            x: pad.l - 8, y: py + 4, "text-anchor": "end",
            fill: muted, "font-family": mono, "font-size": 11
          }, fmtNum(v)));
        });

        sizes.forEach(function (nVal) {
          var px = X(nVal);
          svg.appendChild(svgEl("line", { x1: px, y1: pad.t, x2: px, y2: pad.t + ph, stroke: grid, "stroke-width": 1, "stroke-dasharray": "3 3" }));
          svg.appendChild(svgEl("text", {
            x: px, y: pad.t + ph + 18, "text-anchor": "middle",
            fill: muted, "font-family": mono, "font-size": 11
          }, fmtNum(nVal)));
        });

        svg.appendChild(svgEl("rect", {
          x: pad.l, y: pad.t, width: pw, height: ph,
          fill: "none", stroke: ink, "stroke-width": 1.2
        }));
        svg.appendChild(svgEl("text", {
          x: pad.l + pw / 2, y: H - 8, "text-anchor": "middle",
          fill: ink, "font-family": mono, "font-size": 12
        }, "Input size n" + (isLog ? " (log scale)" : "")));
        svg.appendChild(svgEl("text", {
          x: 16, y: pad.t + ph / 2, "text-anchor": "middle",
          transform: "rotate(-90 16 " + (pad.t + ph / 2) + ")",
          fill: ink, "font-family": mono, "font-size": 12
        }, "Operations" + (isLog ? " (log scale)" : "")));

        /* Anchor index for reference curves (midpoint of sizes) */
        var primaryVals = state.data.series[seriesNames[0]];
        var anchorIdx = Math.floor(sizes.length / 2);
        if (!(primaryVals[anchorIdx] > 0)) {
          for (var a = 0; a < primaryVals.length; a++) {
            if (primaryVals[a] > 0) { anchorIdx = a; break; }
          }
        }
        var anchorN = sizes[anchorIdx];
        var anchorY = primaryVals[anchorIdx] > 0 ? primaryVals[anchorIdx] : 1;

        var plotGroup = svgEl("g", { "clip-path": "url(#" + clipId + ")" });
        var labelLayer = svgEl("g");

        /* Reference curves */
        var sampleNs = [];
        var steps = 60;
        for (var s = 0; s <= steps; s++) {
          var t = s / steps;
          var sn = isLog
            ? Math.pow(10, Math.log10(xMin) + t * (Math.log10(xMax) - Math.log10(xMin)))
            : xMin + t * (xMax - xMin);
          sampleNs.push(sn);
        }

        var activeRefs = [];
        REF_DEFS.forEach(function (ref) {
          if (!refBoxes[ref.id] || !refBoxes[ref.id].checked) return;
          activeRefs.push(ref);
          var base = ref.fn(anchorN) || 1;
          var scale = anchorY / base;
          var pts = sampleNs.map(function (nVal) {
            return X(nVal).toFixed(1) + "," + Y(ref.fn(nVal) * scale).toFixed(1);
          }).join(" ");
          plotGroup.appendChild(svgEl("polyline", {
            points: pts, fill: "none", stroke: ref.color,
            "stroke-width": 1.6, "stroke-dasharray": "5 4", opacity: 0.78
          }));

          // Place inline label near where curve exits right edge or top edge
          var endYVal = ref.fn(xMax) * scale;
          var ly = Y(endYVal);
          var lx = pad.l + pw + 6;
          if (ly < pad.t + 10) {
            ly = pad.t + 12;
          } else if (ly > pad.t + ph - 4) {
            ly = pad.t + ph - 4;
          }
          labelLayer.appendChild(svgEl("text", {
            x: lx, y: ly + 3, fill: ref.color,
            "font-family": mono, "font-size": 10.5, "font-weight": 600
          }, ref.label));
        });

        /* Measured series */
        seriesNames.forEach(function (name, sIdx) {
          var col = SERIES_COLORS[sIdx % SERIES_COLORS.length];
          var vals = state.data.series[name];
          var pts = sizes.map(function (nVal, i) {
            return X(nVal).toFixed(1) + "," + Y(vals[i]).toFixed(1);
          }).join(" ");
          plotGroup.appendChild(svgEl("polyline", {
            points: pts, fill: "none", stroke: col, "stroke-width": 2.6
          }));
          sizes.forEach(function (nVal, i) {
            var dot = svgEl("circle", {
              cx: X(nVal), cy: Y(vals[i]), r: 4.5,
              fill: col, stroke: "#ffffff", "stroke-width": 1.4
            });
            dot.appendChild(svgEl("title", {}, name + "(n=" + nVal + ") = " + vals[i]));
            plotGroup.appendChild(dot);
          });
        });

        svg.appendChild(plotGroup);
        svg.appendChild(labelLayer);

        chartWrap.innerHTML = "";
        chartWrap.appendChild(svg);

        /* Legend */
        legendEl.innerHTML = "";
        seriesNames.forEach(function (name, sIdx) {
          var item = document.createElement("span");
          item.className = "opcount-legend-item";
          var sw = document.createElement("span");
          sw.className = "opcount-swatch";
          sw.style.background = SERIES_COLORS[sIdx % SERIES_COLORS.length];
          item.append(sw, document.createTextNode(name + " (measured)"));
          legendEl.appendChild(item);
        });
        if (activeRefs.length) {
          var note = document.createElement("span");
          note.className = "opcount-legend-item";
          note.textContent = "Dashed refs anchored at n = " + anchorN;
          legendEl.appendChild(note);
        }

        /* Data table */
        var tbl = document.createElement("table");
        var thead = document.createElement("thead");
        var hrow = document.createElement("tr");
        var thN = document.createElement("th");
        thN.textContent = "n";
        thN.className = "num";
        hrow.appendChild(thN);
        seriesNames.forEach(function (name) {
          var th = document.createElement("th");
          th.className = "num";
          th.textContent = name;
          hrow.appendChild(th);
          var thR = document.createElement("th");
          thR.className = "num";
          thR.textContent = "Ratio";
          hrow.appendChild(thR);
        });
        thead.appendChild(hrow);
        tbl.appendChild(thead);

        var tbody = document.createElement("tbody");
        sizes.forEach(function (nVal, i) {
          var tr = document.createElement("tr");
          var tdN = document.createElement("td");
          tdN.className = "num";
          tdN.textContent = String(nVal);
          tr.appendChild(tdN);
          seriesNames.forEach(function (name) {
            var v = state.data.series[name][i];
            var tdV = document.createElement("td");
            tdV.className = "num";
            tdV.textContent = String(v);
            tr.appendChild(tdV);
            var tdR = document.createElement("td");
            tdR.className = "num";
            if (i === 0 || !(state.data.series[name][i - 1] > 0)) {
              tdR.textContent = "\u2014";
            } else {
              tdR.textContent = "\u00d7" + (v / state.data.series[name][i - 1]).toFixed(2);
            }
            tr.appendChild(tdR);
          });
          tbody.appendChild(tr);
        });
        tbl.appendChild(tbody);

        tableWrap.innerHTML = "";
        var wrap = document.createElement("div");
        wrap.className = "table-wrap";
        wrap.appendChild(tbl);
        tableWrap.appendChild(wrap);
      }

      function runExperiment() {
        if (!window.SpringPyodide) {
          statusEl.textContent = "Error: spring-pyodide.js must be loaded before spring-opcount.js.";
          return;
        }
        var sizes = parseSizes(sizesInput.value);
        if (sizes.length < 2) {
          statusEl.textContent = "Enter at least two positive integer sizes, e.g. 10, 25, 50, 100.";
          return;
        }
        host.dataset.opcountState = "running";
        runBtn.disabled = true;
        stopBtn.disabled = false;
        statusEl.textContent = "Running " + fnName + "(n) across " + sizes.length + " sizes...";

        var harness = [
          editor.value,
          "",
          "import json as _spring_json",
          "_spring_sizes = " + JSON.stringify(sizes),
          "_spring_fn = globals().get(" + JSON.stringify(fnName) + ")",
          "if not callable(_spring_fn):",
          "    raise NameError('Expected a function named " + fnName + "(n)')",
          "_spring_series = {}",
          "for _n in _spring_sizes:",
          "    _res = _spring_fn(_n)",
          "    if isinstance(_res, dict):",
          "        for _k, _v in _res.items():",
          "            _spring_series.setdefault(str(_k), []).append(float(_v))",
          "    elif isinstance(_res, (int, float)):",
          "        _spring_series.setdefault(" + JSON.stringify(fnName) + ", []).append(float(_res))",
          "    else:",
          "        raise TypeError('" + fnName + "(n) must return a number or dict of numbers')",
          "print('__OPCOUNT_JSON__:' + _spring_json.dumps({'sizes': _spring_sizes, 'series': _spring_series}))"
        ].join("\n");

        window.SpringPyodide.run(harness, {
          onStatus: function (txt) { statusEl.textContent = txt; }
        }).then(function (res) {
          runBtn.disabled = false;
          stopBtn.disabled = true;
          if (!res.ok || res.stderr) {
            host.dataset.opcountState = "error";
            statusEl.textContent = res.stderr.trim() || "Python error while measuring.";
            return;
          }
          var lines = res.stdout.split("\n");
          var markerLine = lines.find(function (l) { return l.indexOf("__OPCOUNT_JSON__:") === 0; });
          if (!markerLine) {
            host.dataset.opcountState = "error";
            statusEl.textContent = "No measurement data returned.";
            return;
          }
          state.data = JSON.parse(markerLine.slice("__OPCOUNT_JSON__:".length));
          host.dataset.opcountState = "done";
          statusEl.textContent = "Measured " + sizes.length + " input sizes.";
          renderChart();
        }).catch(function (err) {
          runBtn.disabled = false;
          stopBtn.disabled = true;
          host.dataset.opcountState = "error";
          statusEl.textContent = String(err && err.message ? err.message : err);
        });
      }

      editor.addEventListener("input", function () {
        printCode.textContent = editor.value;
        if (window.SpringPyodide) window.SpringPyodide.autoHeight(editor);
      });
      if (window.SpringPyodide) {
        window.SpringPyodide.attachCodeEditorKeys(editor, runExperiment);
      }

      runBtn.addEventListener("click", runExperiment);
      resetBtn.addEventListener("click", function () {
        editor.value = originalCode;
        printCode.textContent = originalCode;
        sizesInput.value = defaultSizes;
        if (window.SpringPyodide) window.SpringPyodide.autoHeight(editor);
        statusEl.textContent = "Restored default code.";
      });
      stopBtn.addEventListener("click", function () {
        if (window.SpringPyodide) window.SpringPyodide.stop();
      });

      linBtn.addEventListener("click", function () {
        state.scale = "linear";
        linBtn.setAttribute("aria-pressed", "true");
        logBtn.setAttribute("aria-pressed", "false");
        renderChart();
      });
      logBtn.addEventListener("click", function () {
        state.scale = "log";
        linBtn.setAttribute("aria-pressed", "false");
        logBtn.setAttribute("aria-pressed", "true");
        renderChart();
      });
      Object.keys(refBoxes).forEach(function (k) {
        refBoxes[k].addEventListener("change", renderChart);
      });
      window.addEventListener("spring:theme", renderChart);

      if (previewRaw) {
        try {
          state.data = JSON.parse(previewRaw);
          renderChart();
        } catch (e) {
          drawEmpty();
        }
      } else {
        drawEmpty();
      }
    });
  }

  window.SpringOpCount = { initOpCounts: initOpCounts };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { initOpCounts(document); });
  } else {
    initOpCounts(document);
  }
})();
