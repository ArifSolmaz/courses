/* ==========================================================================
   DSA Python Runner & Exercise Checker (100% Offline via python-runtime.js)
   - Line-number gutter synced with editor scroll.
   - Tab (+4 spaces), Shift+Tab (-4 spaces), Enter (auto-indent), Escape (blur).
   - Clean student-only error tracebacks (zero Pyodide internal frames).
   - Expected-output fallback always visible if runtime cannot load.
   ========================================================================== */
(function (global) {
  "use strict";

  var base = new URL(".", document.currentScript.src);
  var runtimePromise = null;
  var worker = null;
  var pending = null;
  var active = null;
  var timer = null;
  var runId = 0;

  // Python runner script executed inside Pyodide; hides Pyodide internals cleanly.
  var CLEAN_EXEC_PY = [
    "import traceback as _tb",
    "def _dsa_run(student_src, test_src=''):",
    "    ns = {'__name__': '__main__'}",
    "    lines = student_src.splitlines()",
    "    try:",
    "        code_obj = compile(student_src, '<your code>', 'exec')",
    "        exec(code_obj, ns)",
    "    except SyntaxError as exc:",
    "        ln = exc.lineno or 1",
    "        src_line = lines[ln - 1] if 1 <= ln <= len(lines) else (exc.text or '').rstrip()",
    "        caret = ' ' * max(0, (exc.offset or 1) - 1) + '^'",
    "        print('Line ' + str(ln) + ': ' + type(exc).__name__ + ': ' + str(exc.msg))",
    "        if src_line:",
    "            print('  ' + src_line)",
    "            print('  ' + caret)",
    "        return",
    "    except BaseException as exc:",
    "        frames = [f for f in _tb.extract_tb(exc.__traceback__) if f.filename == '<your code>']",
    "        for f in frames:",
    "            print('Line ' + str(f.lineno) + (': ' + f.line if f.line else ''))",
    "        print(type(exc).__name__ + ': ' + str(exc))",
    "        return",
    "    if test_src:",
    "        try:",
    "            exec(compile(test_src, '<tests>', 'exec'), ns)",
    "        except BaseException as exc:",
    "            print('Test error: ' + type(exc).__name__ + ': ' + str(exc))"
  ].join("\n");

  function loadRuntime() {
    if (!runtimePromise) {
      runtimePromise = new Promise(function (resolve, reject) {
        if (global.AA_PYTHON_RUNTIME) {
          resolve(global.AA_PYTHON_RUNTIME);
          return;
        }
        var s = document.createElement("script");
        s.src = new URL("python-runtime.js", base).href;
        s.onload = function () {
          if (global.AA_PYTHON_RUNTIME) resolve(global.AA_PYTHON_RUNTIME);
          else reject(new Error("Bundled Python runtime did not register."));
        };
        s.onerror = function () {
          s.remove();
          runtimePromise = null;
          reject(new Error("Could not load bundled python-runtime.js."));
        };
        document.head.appendChild(s);
      });
    }
    return runtimePromise;
  }

  function finish(msg) {
    clearTimeout(timer);
    if (active) {
      active.status.textContent = msg;
      active.runBtn.disabled = false;
      active.stopBtn.disabled = true;
    }
    active = null;
  }

  function killWorker(msg) {
    if (worker) {
      worker.terminate();
      worker = null;
    }
    if (pending) {
      pending.reject(new Error(msg));
      pending = null;
    }
    finish(msg);
  }

  async function ensureWorker() {
    if (worker) return;
    var bundle = await loadRuntime();
    var blobUrl = URL.createObjectURL(new Blob([bundle.worker], { type: "text/javascript" }));
    worker = new Worker(blobUrl);
    URL.revokeObjectURL(blobUrl);
    await new Promise(function (resolve, reject) {
      pending = { resolve: resolve, reject: reject };
      worker.onerror = function () {
        killWorker("Python worker stopped unexpectedly. Click Run to retry.");
      };
      worker.onmessage = function (ev) {
        var m = ev.data;
        if (m.type === "ready") {
          if (pending) { pending.resolve(); pending = null; }
        } else if (m.type === "fatal") {
          killWorker(m.text || "Python runtime initialization failed.");
        } else if (m.type === "stream" && active) {
          active.onStream(m.text || "");
        } else if (m.type === "error" && active) {
          active.onError(m.text || "Python execution error.");
          finish("Error — see output.");
        } else if (m.type === "done" && active) {
          active.onDone();
          finish("Finished.");
        }
      };
      worker.postMessage({ type: "init", files: bundle.files, config: { week: 4, packages: [], outputTrace: "" } });
    });
  }

  async function runCode(cell, studentSource, testSource) {
    if (active) return;
    active = cell;
    cell.runBtn.disabled = true;
    cell.stopBtn.disabled = false;
    cell.output.textContent = "";
    cell.status.textContent = "Starting offline Python runtime…";
    timer = setTimeout(function () {
      killWorker("Startup timed out (60 s).");
    }, 60000);
    try {
      await ensureWorker();
      if (active !== cell) return;
      clearTimeout(timer);
      timer = setTimeout(function () {
        killWorker("Stopped after 20 s time limit (check for an infinite loop).");
      }, 20000);
      cell.status.textContent = "Running…";
      var id = ++runId;
      var payload = CLEAN_EXEC_PY + "\n_dsa_run(" + JSON.stringify(studentSource) + ", " + JSON.stringify(testSource || "") + ")";
      worker.postMessage({
        type: "run",
        id: id,
        realm: "lesson",
        inputs: [],
        code: payload
      });
    } catch (err) {
      if (active === cell) {
        cell.output.textContent = "Runtime unavailable: " + (err.message || err) + "\nUse the Expected output box below.";
        finish("Fallback mode.");
      }
    }
  }

  function wireEditor(editor, gutter) {
    function syncGutter() {
      var count = Math.max(1, editor.value.split("\n").length);
      var nums = [];
      for (var i = 1; i <= count; i++) nums.push(String(i));
      gutter.textContent = nums.join("\n");
      gutter.scrollTop = editor.scrollTop;
    }

    editor.addEventListener("input", syncGutter);
    editor.addEventListener("scroll", function () {
      gutter.scrollTop = editor.scrollTop;
    });

    editor.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape") {
        editor.blur();
        return;
      }
      var start = editor.selectionStart;
      var end = editor.selectionEnd;
      var val = editor.value;

      if (ev.key === "Tab") {
        ev.preventDefault();
        if (start === end && !ev.shiftKey) {
          editor.value = val.slice(0, start) + "    " + val.slice(end);
          editor.selectionStart = editor.selectionEnd = start + 4;
        } else {
          var lineStart = val.lastIndexOf("\n", start - 1) + 1;
          var lineEndIdx = val.indexOf("\n", end);
          var blockEnd = lineEndIdx === -1 ? val.length : lineEndIdx;
          var block = val.slice(lineStart, blockEnd);
          var lines = block.split("\n");
          var changed = lines.map(function (ln) {
            if (ev.shiftKey) {
              return ln.replace(/^ {1,4}/, "");
            }
            return "    " + ln;
          });
          var newBlock = changed.join("\n");
          editor.value = val.slice(0, lineStart) + newBlock + val.slice(blockEnd);
          editor.selectionStart = lineStart;
          editor.selectionEnd = lineStart + newBlock.length;
        }
        syncGutter();
        return;
      }

      if (ev.key === "Enter") {
        ev.preventDefault();
        var curLineStart = val.lastIndexOf("\n", start - 1) + 1;
        var curLine = val.slice(curLineStart, start);
        var indentMatch = curLine.match(/^ */);
        var indent = indentMatch ? indentMatch[0] : "";
        if (curLine.trim().slice(-1) === ":") {
          indent += "    ";
        }
        var insert = "\n" + indent;
        editor.value = val.slice(0, start) + insert + val.slice(end);
        editor.selectionStart = editor.selectionEnd = start + insert.length;
        syncGutter();
      }
    });

    syncGutter();
    return syncGutter;
  }

  function enhanceExample(pre) {
    var original = pre.textContent.replace(/^\n+|\n+$/g, "");
    var expected = pre.getAttribute("data-expected-output") || "";
    var title = pre.getAttribute("data-title") || "Python Example";

    var box = document.createElement("div");
    box.className = "py-box";
    box.innerHTML =
      '<div class="py-head"><span class="py-title">' + title + '</span>' +
      '<div class="py-actions">' +
      '<button type="button" class="py-reset">Restore</button>' +
      '<button type="button" class="py-stop" disabled>Stop</button>' +
      '<button type="button" class="py-run">▶ Run Python</button>' +
      '</div></div>' +
      '<div class="py-panes">' +
      '<div class="py-editor-wrap"><pre class="py-gutter" aria-hidden="true">1</pre>' +
      '<textarea class="py-editor" spellcheck="false" aria-label="' + title + ' code editor"></textarea></div>' +
      '<pre class="py-output" aria-live="polite">Click "Run Python" to execute in the browser.</pre>' +
      '</div>' +
      '<p class="py-status" role="status"></p>' +
      (expected
        ? '<details class="py-expected"><summary>Expected output (offline fallback)</summary><pre>' +
          expected.replace(/</g, "&lt;") + "</pre></details>"
        : "");

    pre.replaceWith(box);

    var editor = box.querySelector(".py-editor");
    var gutter = box.querySelector(".py-gutter");
    var output = box.querySelector(".py-output");
    var status = box.querySelector(".py-status");
    var runBtn = box.querySelector(".py-run");
    var stopBtn = box.querySelector(".py-stop");
    var resetBtn = box.querySelector(".py-reset");

    editor.value = original;
    editor.rows = Math.max(5, Math.min(18, original.split("\n").length + 1));
    var syncGutter = wireEditor(editor, gutter);

    var cell = {
      runBtn: runBtn,
      stopBtn: stopBtn,
      output: output,
      status: status,
      onStream: function (txt) { output.textContent += txt; },
      onError: function (txt) { output.textContent += "\n" + txt; },
      onDone: function () { if (!output.textContent.trim()) output.textContent = "(Finished with no printed output.)"; }
    };

    runBtn.addEventListener("click", function () { runCode(cell, editor.value, ""); });
    stopBtn.addEventListener("click", function () { killWorker("Stopped by user."); });
    resetBtn.addEventListener("click", function () {
      editor.value = original;
      syncGutter();
      output.textContent = 'Restored original code. Click "Run Python" to run.';
      status.textContent = "";
    });
  }

  function enhanceExercise(host) {
    var exId = host.getAttribute("data-ex-id") || "ex";
    var weekNum = Number(host.getAttribute("data-week") || document.body.dataset.week || "1");
    var level = host.getAttribute("data-level") || "Core";
    var title = host.getAttribute("data-title") || "Exercise";
    var prefix = title.match(/^(Core|Stretch|Challenge)(?: Exercise)? · /);
    if (prefix) {
      level = host.getAttribute("data-level") || prefix[1];
      title = title.slice(prefix[0].length);
    }
    var starter = (host.querySelector("script.ex-starter")?.textContent || "").replace(/^\n+|\n+$/g, "");
    var tests = (host.querySelector("script.ex-tests")?.textContent || "").replace(/^\n+|\n+$/g, "");
    var hint = host.querySelector(".ex-hint")?.innerHTML || "";
    var promptHtml = (host.querySelector(".ex-prompt") || host.querySelector(":scope > p"))?.innerHTML || "";

    host.className = "py-box";
    host.innerHTML =
      '<div class="py-head">' +
      '<span class="py-title"><span class="step-tag">' + level + '</span> ' + title + '</span>' +
      '<div class="py-actions">' +
      '<button type="button" class="py-reset">Reset starter</button>' +
      '<button type="button" class="py-stop" disabled>Stop</button>' +
      '<button type="button" class="py-run">▶ Run &amp; Check</button>' +
      '</div></div>' +
      '<div class="ex-desc">' + promptHtml + '</div>' +
      '<div class="py-panes">' +
      '<div class="py-editor-wrap"><pre class="py-gutter" aria-hidden="true">1</pre>' +
      '<textarea class="py-editor" spellcheck="false" aria-label="' + title + ' code editor"></textarea></div>' +
      '<pre class="py-output" aria-live="polite">Write your Python function in the editor, then click "Run & Check".</pre>' +
      '</div>' +
      '<ul class="py-checks"></ul>' +
      '<p class="py-status" role="status"></p>' +
      (hint ? '<details class="py-expected"><summary>Hint</summary><div>' + hint + '</div></details>' : "");

    var editor = host.querySelector(".py-editor");
    var gutter = host.querySelector(".py-gutter");
    var output = host.querySelector(".py-output");
    var checksEl = host.querySelector(".py-checks");
    var status = host.querySelector(".py-status");
    var runBtn = host.querySelector(".py-run");
    var stopBtn = host.querySelector(".py-stop");
    var resetBtn = host.querySelector(".py-reset");

    editor.value = starter;
    editor.rows = Math.max(7, Math.min(20, starter.split("\n").length + 2));
    var syncGutter = wireEditor(editor, gutter);

    var buf = "";
    var cell = {
      runBtn: runBtn,
      stopBtn: stopBtn,
      output: output,
      status: status,
      onStream: function (txt) { buf += txt; output.textContent += txt; },
      onError: function (txt) {
        output.textContent += "\n" + txt;
        if (global.DSACore) global.DSACore.markExercise(weekNum, exId, false);
      },
      onDone: function () {
        var lines = buf.split("\n");
        var passCount = 0;
        var totalCount = 0;
        checksEl.innerHTML = "";
        lines.forEach(function (ln) {
          if (ln.indexOf("PASS:") === 0 || ln.indexOf("FAIL:") === 0) {
            totalCount++;
            var ok = ln.indexOf("PASS:") === 0;
            if (ok) passCount++;
            var li = document.createElement("li");
            li.className = ok ? "pass" : "fail";
            li.textContent = (ok ? "✓ " : "✕ ") + ln.slice(5).trim();
            checksEl.appendChild(li);
          }
        });
        var allPassed = totalCount > 0 && passCount === totalCount;
        if (global.DSACore) global.DSACore.markExercise(weekNum, exId, allPassed);
      }
    };

    runBtn.addEventListener("click", function () {
      buf = "";
      checksEl.innerHTML = "";
      runCode(cell, editor.value, tests);
    });
    stopBtn.addEventListener("click", function () { killWorker("Stopped by user."); });
    resetBtn.addEventListener("click", function () {
      editor.value = starter;
      syncGutter();
      output.textContent = "Starter restored.";
      checksEl.innerHTML = "";
      status.textContent = "";
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll("pre[data-py-example]").forEach(enhanceExample);
    document.querySelectorAll("[data-py-exercise]").forEach(enhanceExercise);
  });

  global.DSAPython = { ensureWorker: ensureWorker };
})(window);
