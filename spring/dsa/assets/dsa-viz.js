/* ==========================================================================
   DSA Viz — Shared Interactive SVG/Code-Synced Animation Engine
   Controls: Play/Pause, Step Back, Step Forward, Speed, Reset, Random Input,
   Custom Input, Predict Mode, Fullscreen.
   Keyboard: Space (Play/Pause), ArrowLeft/ArrowRight (Step), R (Reset).
   ========================================================================== */
(function (global) {
  "use strict";

  var REDUCED = Boolean(
    global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)").matches
  );

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  function renderLegend(parent) {
    var leg = el("div", "sem-legend");
    leg.setAttribute("aria-label", "Visual color and symbol legend");
    var items = [
      ["sem-active", "▸ Active / Pointer"],
      ["sem-compare", "? Compare / Predict"],
      ["sem-swap", "⇄ Swap / Copy / Move"],
      ["sem-done", "✓ Sorted / Done"],
      ["sem-pivot", "◆ Pivot / Visited"],
      ["sem-error", "✕ Mistake / Error"]
    ];
    items.forEach(function (it) {
      leg.appendChild(el("span", "sem-pill " + it[0], it[1]));
    });
    parent.appendChild(leg);
  }

  function mount(host, spec) {
    if (!host || !spec) return null;
    host.innerHTML = "";
    host.classList.add("viz-box");

    var head = el("div", "viz-head");
    head.appendChild(el("h3", "viz-title", spec.title));
    var fsBtn = el("button", "btn btn-ghost", "⛶ Full screen");
    fsBtn.type = "button";
    fsBtn.setAttribute("aria-label", "Toggle full screen for " + spec.title);
    head.appendChild(fsBtn);
    host.appendChild(head);

    renderLegend(host);

    var controls = el("div", "viz-controls");
    var bReset = el("button", "", "↺ Reset");
    var bBack = el("button", "", "‹ Step");
    var bPlay = el("button", "", "▶ Play");
    var bFwd = el("button", "", "Step ›");
    var bRand = el("button", "", "🎲 Random");
    var bPredict = el("button", "", "Predict: ON");
    bPredict.setAttribute("aria-pressed", "true");

    [bReset, bBack, bPlay, bFwd, bRand, bPredict].forEach(function (b) {
      b.type = "button";
    });
    bReset.setAttribute("aria-label", "Reset animation");
    bBack.setAttribute("aria-label", "Step backward");
    bPlay.setAttribute("aria-label", "Play or pause animation");
    bFwd.setAttribute("aria-label", "Step forward");
    bRand.setAttribute("aria-label", "Generate random input");
    bPredict.setAttribute("aria-label", "Toggle predict mode");

    var speedSel = el("select", "");
    speedSel.setAttribute("aria-label", "Playback speed");
    [["0.5", "0.5×"], ["1", "1×"], ["2", "2×"]].forEach(function (o) {
      var opt = el("option", "", o[1]);
      opt.value = o[0];
      if (o[0] === "1") opt.selected = true;
      speedSel.appendChild(opt);
    });

    controls.append(bReset, bBack, bPlay, bFwd, speedSel, bRand, bPredict);
    host.appendChild(controls);

    var customWrap = el("div", "viz-custom");
    var customInput = el("input", "");
    customInput.type = "text";
    customInput.value = spec.defaultInputText || "";
    customInput.placeholder = spec.inputPlaceholder || "Type comma-separated numbers";
    customInput.setAttribute("aria-label", spec.inputLabel || "Custom input");
    var applyBtn = el("button", "btn btn-secondary", "Load input");
    applyBtn.type = "button";
    customWrap.append(customInput, applyBtn);
    host.appendChild(customWrap);

    var errMsg = el("p", "viz-err");
    errMsg.hidden = true;
    host.appendChild(errMsg);

    var grid = el("div", "viz-grid");
    var stage = el("div", "viz-stage");
    var codeWrap = el("div", "viz-code");
    grid.append(stage, codeWrap);
    host.appendChild(grid);

    var countersWrap = el("div", "viz-counters");
    host.appendChild(countersWrap);

    var caption = el("div", "viz-caption");
    caption.setAttribute("aria-live", "polite");
    host.appendChild(caption);

    var predictBox = el("div", "viz-predict");
    predictBox.hidden = true;
    host.appendChild(predictBox);

    var codeLines = [];
    function renderCode(lines) {
      codeWrap.innerHTML = "";
      codeLines = lines.map(function (txt, idx) {
        var row = el("div", "viz-code-line");
        var num = el("span", "viz-code-num", String(idx + 1));
        var code = el("span", "", txt || " ");
        row.append(num, code);
        codeWrap.appendChild(row);
        return row;
      });
    }
    renderCode(spec.code || []);

    var frames = [];
    var idx = 0;
    var timer = null;
    var predictMode = true;
    var unlocked = {};

    function stop() {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
      bPlay.textContent = "▶ Play";
      bPlay.setAttribute("aria-pressed", "false");
    }

    function needsPredict(stepIndex) {
      if (!predictMode) return false;
      var f = frames[stepIndex];
      return Boolean(f && f.predict && !unlocked[stepIndex]);
    }

    function renderPredict(stepIndex) {
      var f = frames[stepIndex];
      if (!needsPredict(stepIndex)) {
        predictBox.hidden = true;
        predictBox.innerHTML = "";
        return;
      }
      stop();
      predictBox.hidden = false;
      predictBox.innerHTML = "";
      predictBox.appendChild(el("strong", "", "Predict next step: " + f.predict.prompt));
      var opts = el("div", "viz-predict-opts");
      var fb = el("div", "viz-predict-fb");
      f.predict.options.forEach(function (label, optIdx) {
        var btn = el("button", "", label);
        btn.type = "button";
        btn.addEventListener("click", function () {
          var ok = optIdx === f.predict.answer;
          fb.textContent = (ok ? "✓ Correct! " : "✕ Not quite. ") + f.predict.explain;
          fb.style.color = ok ? "var(--sem-done)" : "var(--sem-error)";
          if (ok) {
            unlocked[stepIndex] = true;
            opts.querySelectorAll("button").forEach(function (b) { b.disabled = true; });
            bFwd.disabled = idx >= frames.length - 1;
          }
        });
        opts.appendChild(btn);
      });
      predictBox.append(opts, fb);
    }

    function draw() {
      if (!frames.length) return;
      var f = frames[idx];
      codeLines.forEach(function (row, i) {
        row.classList.toggle("active", f.line === i + 1);
      });

      countersWrap.innerHTML = "";
      countersWrap.appendChild(el("span", "viz-stat", "Step: " + (idx + 1) + " / " + frames.length));
      if (f.counters) {
        Object.keys(f.counters).forEach(function (k) {
          countersWrap.appendChild(el("span", "viz-stat", k + ": " + f.counters[k]));
        });
      }

      caption.textContent = f.caption || "";
      spec.renderStage(stage, f, idx, frames);
      renderPredict(idx);

      bBack.disabled = idx <= 0;
      bFwd.disabled = idx >= frames.length - 1 || needsPredict(idx);
    }

    function rebuild(inputVal) {
      stop();
      unlocked = {};
      if (typeof spec.getCode === "function") {
        renderCode(spec.getCode(inputVal));
      }
      frames = spec.buildFrames(inputVal) || [];
      idx = 0;
      draw();
    }

    function stepForward() {
      if (needsPredict(idx)) {
        renderPredict(idx);
        return false;
      }
      if (idx < frames.length - 1) {
        idx++;
        draw();
        return true;
      }
      stop();
      return false;
    }

    bReset.addEventListener("click", function () {
      stop();
      idx = 0;
      unlocked = {};
      draw();
    });
    bBack.addEventListener("click", function () {
      stop();
      if (idx > 0) {
        idx--;
        draw();
      }
    });
    bFwd.addEventListener("click", function () {
      stop();
      stepForward();
    });
    bPlay.addEventListener("click", function () {
      if (timer) {
        stop();
        return;
      }
      if (idx >= frames.length - 1) {
        idx = 0;
        unlocked = {};
      }
      if (needsPredict(idx)) {
        renderPredict(idx);
        return;
      }
      bPlay.textContent = "⏸ Pause";
      bPlay.setAttribute("aria-pressed", "true");
      var baseMs = REDUCED ? 1100 : 850;
      var ms = Math.round(baseMs / Number(speedSel.value || 1));
      timer = setInterval(function () {
        if (!stepForward()) stop();
      }, ms);
    });
    speedSel.addEventListener("change", function () {
      if (timer) {
        bPlay.click();
        bPlay.click();
      }
    });
    bPredict.addEventListener("click", function () {
      predictMode = !predictMode;
      bPredict.textContent = predictMode ? "Predict: ON" : "Predict: OFF";
      bPredict.setAttribute("aria-pressed", String(predictMode));
      draw();
    });
    bRand.addEventListener("click", function () {
      var rnd = spec.randomInput();
      customInput.value = rnd.text;
      errMsg.hidden = true;
      rebuild(rnd.value);
    });
    applyBtn.addEventListener("click", function () {
      var parsed = spec.parseInput(customInput.value);
      if (!parsed.ok) {
        errMsg.textContent = "✕ " + parsed.error;
        errMsg.hidden = false;
        return;
      }
      errMsg.hidden = true;
      rebuild(parsed.value);
    });
    fsBtn.addEventListener("click", function () {
      if (document.fullscreenElement === host) {
        document.exitFullscreen().catch(function () {});
        host.classList.remove("viz-fs");
      } else if (host.requestFullscreen) {
        host.requestFullscreen().catch(function () {
          host.classList.toggle("viz-fs");
        });
      } else {
        host.classList.toggle("viz-fs");
      }
    });

    host.tabIndex = 0;
    host.addEventListener("keydown", function (ev) {
      if (ev.target && /INPUT|TEXTAREA|SELECT/.test(ev.target.tagName)) return;
      if (ev.key === "ArrowRight") { ev.preventDefault(); bFwd.click(); }
      else if (ev.key === "ArrowLeft") { ev.preventDefault(); bBack.click(); }
      else if (ev.key === " ") { ev.preventDefault(); bPlay.click(); }
      else if (ev.key === "r" || ev.key === "R") { ev.preventDefault(); bReset.click(); }
    });

    var initial = spec.parseInput(customInput.value);
    rebuild(initial.ok ? initial.value : spec.defaultValue);
    return { rebuild: rebuild, stepForward: stepForward };
  }

  global.DSAViz = { mount: mount, renderLegend: renderLegend };
})(window);
