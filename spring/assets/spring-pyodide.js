/* ==========================================================================
   Spring Courses — Shared Pyodide Interactive Python Runner
   Lazy-loads Pyodide in a Web Worker on first Run, captures stdout/stderr,
   auto-loads numpy & matplotlib on demand, renders matplotlib figures as
   inline PNGs, and keeps a print-ready <pre> mirror in sync.
   ========================================================================== */
(function () {
  "use strict";

  var PYODIDE_BASE = "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/";

  var WORKER_SOURCE = [
    '"use strict";',
    'var pyodide = null;',
    'var loadedPkgs = Object.create(null);',
    'var mplHooked = false;',
    '',
    'async function ensureRuntime(baseUrl) {',
    '  if (pyodide) return pyodide;',
    '  importScripts(baseUrl + "pyodide.js");',
    '  pyodide = await loadPyodide({ indexURL: baseUrl });',
    '  return pyodide;',
    '}',
    '',
    'var RUNNER_PY = ' + JSON.stringify([
      'import sys, io, traceback, base64',
      'class _Stream:',
      '    def __init__(self, emit): self._emit = emit',
      '    def write(self, s):',
      '        if s: self._emit(str(s))',
      '        return len(s)',
      '    def flush(self): pass',
      'def _spring_exec(code, emit_out, emit_err, emit_plot, has_mpl):',
      '    old_out, old_err = sys.stdout, sys.stderr',
      '    sys.stdout = _Stream(emit_out)',
      '    sys.stderr = _Stream(emit_err)',
      '    def _flush_plots():',
      '        if not has_mpl: return',
      '        try:',
      '            import matplotlib.pyplot as plt',
      '            for num in list(plt.get_fignums()):',
      '                fig = plt.figure(num)',
      '                buf = io.BytesIO()',
      '                fig.savefig(buf, format="png", dpi=130, bbox_inches="tight", facecolor="white")',
      '                emit_plot("data:image/png;base64," + base64.b64encode(buf.getvalue()).decode("ascii"))',
      '                plt.close(fig)',
      '        except Exception as exc:',
      '            emit_err("Plot render error: " + str(exc) + "\\n")',
      '    if has_mpl:',
      '        import matplotlib',
      '        matplotlib.use("agg")',
      '        import matplotlib.pyplot as plt',
      '        plt.close("all")',
      '        plt.show = lambda *a, **kw: _flush_plots()',
      '    ns = {"__name__": "__main__"}',
      '    try:',
      '        compiled = compile(code, "<cell>", "exec")',
      '        exec(compiled, ns)',
      '        _flush_plots()',
      '    except BaseException as exc:',
      '        tb = traceback.extract_tb(exc.__traceback__)',
      '        trimmed = [f for f in tb if f.filename == "<cell>" or not f.filename.startswith("<")]',
      '        lines = ["Traceback (most recent call last):\\n"]',
      '        if trimmed:',
      '            lines.extend(traceback.format_list(trimmed))',
      '        lines.extend(traceback.format_exception_only(type(exc), exc))',
      '        emit_err("".join(lines))',
      '        return False',
      '    finally:',
      '        sys.stdout, sys.stderr = old_out, old_err',
      '    return True'
    ].join('\n')) + ';',
    '',
    'var runnerReady = false;',
    '',
    'self.onmessage = async function (ev) {',
    '  var msg = ev.data;',
    '  if (!msg || msg.type !== "run") return;',
    '  var id = msg.id;',
    '  try {',
    '    if (!pyodide) {',
    '      self.postMessage({ type: "status", id: id, text: "Loading Python runtime (first run only)..." });',
    '      await ensureRuntime(msg.baseUrl);',
    '    }',
    '    if (!runnerReady) {',
    '      pyodide.runPython(RUNNER_PY);',
    '      runnerReady = true;',
    '    }',
    '    var pkgs = (msg.packages || []).filter(function (p) { return p && !loadedPkgs[p]; });',
    '    if (pkgs.length) {',
    '      self.postMessage({ type: "status", id: id, text: "Loading packages (" + pkgs.join(", ") + ")..." });',
    '      await pyodide.loadPackage(pkgs);',
    '      pkgs.forEach(function (p) { loadedPkgs[p] = true; });',
    '    }',
    '    self.postMessage({ type: "status", id: id, text: "Running..." });',
    '    var hasMpl = !!(loadedPkgs["matplotlib"] || (msg.packages || []).indexOf("matplotlib") >= 0);',
    '    var fn = pyodide.globals.get("_spring_exec");',
    '    var ok = fn(',
    '      msg.code,',
    '      function (s) { self.postMessage({ type: "stdout", id: id, text: s }); },',
    '      function (s) { self.postMessage({ type: "stderr", id: id, text: s }); },',
    '      function (url) { self.postMessage({ type: "plot", id: id, dataUrl: url }); },',
    '      hasMpl',
    '    );',
    '    fn.destroy();',
    '    self.postMessage({ type: "done", id: id, ok: !!ok });',
    '  } catch (err) {',
    '    self.postMessage({ type: "fatal", id: id, text: String(err && err.message ? err.message : err) });',
    '  }',
    '};'
  ].join("\n");

  var worker = null;
  var nextId = 1;
  var queue = [];
  var current = null;

  function detectPackages(code, explicit) {
    var set = Object.create(null);
    (explicit || []).forEach(function (p) {
      var k = String(p || "").trim().toLowerCase();
      if (k) set[k] = true;
    });
    if (/(?:^|\n)\s*(?:import\s+numpy\b|from\s+numpy\b)/.test(code)) set.numpy = true;
    if (/(?:^|\n)\s*(?:import\s+matplotlib\b|from\s+matplotlib\b)/.test(code)) {
      set.matplotlib = true;
      set.numpy = true;
    }
    if (/(?:^|\n)\s*(?:import\s+scipy\b|from\s+scipy\b)/.test(code)) {
      set.scipy = true;
      set.numpy = true;
    }
    return Object.keys(set);
  }

  function ensureWorker() {
    if (worker) return worker;
    var blob = new Blob([WORKER_SOURCE], { type: "text/javascript" });
    var url = URL.createObjectURL(blob);
    worker = new Worker(url);
    URL.revokeObjectURL(url);
    worker.onmessage = function (ev) {
      var m = ev.data;
      if (!current || m.id !== current.id) return;
      if (m.type === "status") {
        if (current.onStatus) current.onStatus(m.text);
        if (m.text === "Running...") resetTimer(current, current.runTimeoutMs);
      } else if (m.type === "stdout") {
        current.stdout += m.text;
        if (current.onStdout) current.onStdout(m.text);
      } else if (m.type === "stderr") {
        current.stderr += m.text;
        if (current.onStderr) current.onStderr(m.text);
      } else if (m.type === "plot") {
        current.plots.push(m.dataUrl);
        if (current.onPlot) current.onPlot(m.dataUrl);
      } else if (m.type === "done") {
        var job = finishCurrent();
        job.resolve({ ok: m.ok, stdout: job.stdout, stderr: job.stderr, plots: job.plots });
        pumpQueue();
      } else if (m.type === "fatal") {
        var fjob = finishCurrent();
        fjob.reject(new Error(m.text));
        pumpQueue();
      }
    };
    worker.onerror = function (err) {
      terminateWorker("Python worker error: " + (err && err.message ? err.message : "failed to start"));
    };
    return worker;
  }

  function resetTimer(job, ms) {
    clearTimeout(job.timer);
    job.timer = setTimeout(function () {
      terminateWorker("Execution timed out after " + Math.round(ms / 1000) + " s. Check for an infinite loop and run again.");
    }, ms);
  }

  function finishCurrent() {
    var job = current;
    current = null;
    if (job) clearTimeout(job.timer);
    return job;
  }

  function terminateWorker(reason) {
    if (worker) {
      try { worker.terminate(); } catch (e) {}
      worker = null;
    }
    var job = finishCurrent();
    if (job) job.reject(new Error(reason || "Stopped by user."));
    pumpQueue();
  }

  function pumpQueue() {
    if (current || !queue.length) return;
    current = queue.shift();
    var w = ensureWorker();
    resetTimer(current, current.loadTimeoutMs);
    w.postMessage({
      type: "run",
      id: current.id,
      baseUrl: PYODIDE_BASE,
      code: current.code,
      packages: current.packages
    });
  }

  function run(code, opts) {
    opts = opts || {};
    var packages = detectPackages(code, opts.packages);
    return new Promise(function (resolve, reject) {
      queue.push({
        id: nextId++,
        code: String(code || ""),
        packages: packages,
        stdout: "",
        stderr: "",
        plots: [],
        onStatus: opts.onStatus || null,
        onStdout: opts.onStdout || null,
        onStderr: opts.onStderr || null,
        onPlot: opts.onPlot || null,
        loadTimeoutMs: opts.loadTimeoutMs || 90000,
        runTimeoutMs: opts.runTimeoutMs || 25000,
        timer: null,
        resolve: resolve,
        reject: reject
      });
      pumpQueue();
    });
  }

  function stop() {
    terminateWorker("Execution stopped. Select Run to start again.");
  }

  /* ---------- Editor UX Helper ---------- */
  function attachCodeEditorKeys(ta, onRun) {
    ta.addEventListener("keydown", function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        if (onRun) onRun();
        return;
      }
      if (e.key === "Tab") {
        e.preventDefault();
        var start = ta.selectionStart;
        var end = ta.selectionEnd;
        var val = ta.value;
        if (!e.shiftKey) {
          ta.value = val.slice(0, start) + "    " + val.slice(end);
          ta.selectionStart = ta.selectionEnd = start + 4;
        } else {
          var lineStart = val.lastIndexOf("\n", start - 1) + 1;
          var chunk = val.slice(lineStart, start);
          var remove = chunk.startsWith("    ") ? 4 : (chunk.startsWith("\t") ? 1 : 0);
          if (remove) {
            ta.value = val.slice(0, lineStart) + val.slice(lineStart + remove);
            ta.selectionStart = Math.max(lineStart, start - remove);
            ta.selectionEnd = Math.max(lineStart, end - remove);
          }
        }
        ta.dispatchEvent(new Event("input"));
      }
    });
  }

  function autoHeight(ta) {
    var lines = Math.max(4, Math.min(26, ta.value.split("\n").length + 1));
    ta.style.height = (lines * 21.5 + 22) + "px";
  }

  /* ---------- Upgrade [data-py-cell] Elements ---------- */
  function initCells(root) {
    (root || document).querySelectorAll("[data-py-cell]").forEach(function (host, idx) {
      if (host.dataset.pyReady === "1") return;
      host.dataset.pyReady = "1";
      host.dataset.pyState = "idle";
      host.classList.add("py-cell");

      var codeSrcEl = host.querySelector("pre code") || host.querySelector("pre") || host.querySelector("textarea");
      var original = codeSrcEl ? codeSrcEl.textContent.replace(/^\n+|\n+$/g, "") : "";
      var title = host.getAttribute("data-title") || ("Python cell " + (idx + 1));
      var explicitPkgs = (host.getAttribute("data-packages") || "").split(",").map(function (s) { return s.trim(); }).filter(Boolean);

      host.innerHTML = "";

      var toolbar = document.createElement("div");
      toolbar.className = "py-toolbar";
      var titleEl = document.createElement("span");
      titleEl.className = "py-title";
      titleEl.textContent = title;

      var actions = document.createElement("div");
      actions.className = "py-actions";
      var runBtn = document.createElement("button");
      runBtn.type = "button";
      runBtn.className = "py-run";
      runBtn.textContent = "Run";
      var resetBtn = document.createElement("button");
      resetBtn.type = "button";
      resetBtn.className = "py-reset";
      resetBtn.textContent = "Reset";
      var clearBtn = document.createElement("button");
      clearBtn.type = "button";
      clearBtn.className = "py-clear";
      clearBtn.textContent = "Clear";
      var stopBtn = document.createElement("button");
      stopBtn.type = "button";
      stopBtn.className = "py-stop";
      stopBtn.textContent = "Stop";
      stopBtn.disabled = true;

      actions.append(runBtn, resetBtn, clearBtn, stopBtn);
      toolbar.append(titleEl, actions);

      var editor = document.createElement("textarea");
      editor.className = "py-editor";
      editor.spellcheck = false;
      editor.setAttribute("aria-label", title + " Python code");
      editor.value = original;
      autoHeight(editor);

      var printPre = document.createElement("pre");
      printPre.className = "py-print-code";
      var printCode = document.createElement("code");
      printCode.textContent = original;
      printPre.appendChild(printCode);

      var statusEl = document.createElement("div");
      statusEl.className = "py-status";
      statusEl.setAttribute("role", "status");
      statusEl.setAttribute("aria-live", "polite");

      var outputEl = document.createElement("pre");
      outputEl.className = "py-output is-empty";
      outputEl.textContent = "Click Run (or Ctrl+Enter) to execute.";

      var plotsEl = document.createElement("div");
      plotsEl.className = "py-plots";

      host.append(toolbar, editor, printPre, statusEl, outputEl, plotsEl);

      editor.addEventListener("input", function () {
        printCode.textContent = editor.value;
        autoHeight(editor);
      });

      function doRun() {
        if (runBtn.disabled) return;
        host.dataset.pyState = "running";
        runBtn.disabled = true;
        stopBtn.disabled = false;
        outputEl.textContent = "";
        outputEl.classList.remove("is-empty", "has-error");
        plotsEl.innerHTML = "";
        statusEl.textContent = "Queued...";

        var hadOutput = false;
        var hadError = false;

        run(editor.value, {
          packages: explicitPkgs,
          onStatus: function (txt) { statusEl.textContent = txt; },
          onStdout: function (txt) {
            hadOutput = true;
            outputEl.textContent += txt;
          },
          onStderr: function (txt) {
            hadOutput = true;
            hadError = true;
            outputEl.classList.add("has-error");
            outputEl.textContent += txt;
          },
          onPlot: function (dataUrl) {
            var img = document.createElement("img");
            img.src = dataUrl;
            img.alt = title + " plot output";
            plotsEl.appendChild(img);
          }
        }).then(function (res) {
          runBtn.disabled = false;
          stopBtn.disabled = true;
          if (!res.ok || hadError) {
            host.dataset.pyState = "error";
            statusEl.textContent = "Error — edit code and run again.";
          } else {
            host.dataset.pyState = "done";
            if (!hadOutput && !res.plots.length) {
              outputEl.classList.add("is-empty");
              outputEl.textContent = "(Finished with no printed output.)";
            }
            statusEl.textContent = "Finished.";
          }
        }).catch(function (err) {
          runBtn.disabled = false;
          stopBtn.disabled = true;
          host.dataset.pyState = "error";
          outputEl.classList.add("has-error");
          outputEl.textContent = String(err && err.message ? err.message : err);
          statusEl.textContent = "Stopped.";
        });
      }

      attachCodeEditorKeys(editor, doRun);
      runBtn.addEventListener("click", doRun);

      resetBtn.addEventListener("click", function () {
        editor.value = original;
        printCode.textContent = original;
        autoHeight(editor);
        outputEl.className = "py-output is-empty";
        outputEl.textContent = "Code restored. Click Run to execute.";
        plotsEl.innerHTML = "";
        statusEl.textContent = "";
        host.dataset.pyState = "idle";
      });

      clearBtn.addEventListener("click", function () {
        outputEl.className = "py-output is-empty";
        outputEl.textContent = "Output cleared.";
        plotsEl.innerHTML = "";
        statusEl.textContent = "";
      });

      stopBtn.addEventListener("click", function () {
        stop();
      });
    });
  }

  window.SpringPyodide = {
    run: run,
    stop: stop,
    initCells: initCells,
    attachCodeEditorKeys: attachCodeEditorKeys,
    autoHeight: autoHeight
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { initCells(document); });
  } else {
    initCells(document);
  }
})();
