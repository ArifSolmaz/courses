/* ==========================================================================
   DSA Week 1 Game — "Program the Gripper" (Overhauled Interactive Simulator)
   - True minimum swaps computed via permutation cycle decomposition:
       Level 1 (Untimed, 3 crates [30, 10, 20]): min swaps = 2, par = 2.
       Level 2 (4 crates [40, 10, 20, 30]): 4-cycle -> min swaps = 3, par = 3.
       Level 3 (General algorithm, ALL 6 permutations of [10, 20, 30]): par = 3.
   - Direct crate clicking on gantry (plus slot buttons) builds the program.
   - Animated step-by-step playback: overhead gantry trolley moves over slots,
     crates slide horizontally to swap, active instruction highlights, stops on
     first wrong move or failing permutation with exact explanation.
   ========================================================================== */
(function (global) {
  "use strict";

  var SVG_NS = "http://www.w3.org/2000/svg";
  var REDUCED = Boolean(
    global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)").matches
  );

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function svgEl(tag, attrs, text) {
    var n = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (attrs[k] != null) n.setAttribute(k, String(attrs[k]));
      });
    }
    if (text != null) n.textContent = String(text);
    return n;
  }

  // Exact minimum swaps to sort an array of distinct numbers (cycle decomposition)
  function minSwaps(arr) {
    var sorted = arr.slice().sort(function (a, b) { return a - b; });
    var pos = Object.create(null);
    sorted.forEach(function (v, i) { pos[v] = i; });
    var visited = arr.map(function () { return false; });
    var swaps = 0;
    for (var i = 0; i < arr.length; i++) {
      if (visited[i] || pos[arr[i]] === i) continue;
      var cycleLen = 0;
      var j = i;
      while (!visited[j]) {
        visited[j] = true;
        j = pos[arr[j]];
        cycleLen++;
      }
      if (cycleLen > 1) swaps += cycleLen - 1;
    }
    return swaps;
  }

  function isSorted(arr) {
    for (var i = 0; i < arr.length - 1; i++) {
      if (arr[i] > arr[i + 1]) return false;
    }
    return true;
  }

  function mountGame() {
    var hosts = document.querySelectorAll('[data-game="w1-gripper"]');
    if (!hosts.length || !global.DSAGame) return;
    hosts.forEach(function (host) {
      mountGameInto(host);
    });
  }

  function mountGameInto(host) {
    if (!host || !global.DSAGame) return;

    var L1_TRAY = [30, 10, 20];
    var L2_TRAY = [40, 10, 20, 30];
    var L3_TRAYS = [
      [10, 20, 30],
      [10, 30, 20],
      [20, 10, 30],
      [20, 30, 10],
      [30, 10, 20],
      [30, 20, 10]
    ];

    var configs = {
      1: {
        desc: "Level 1 (Untimed): Click two crate slots on the conveyor to add SWAP(i, j) commands and sort [30, 10, 20]. Minimum possible: " + minSwaps(L1_TRAY) + " swaps.",
        trays: [L1_TRAY],
        par: minSwaps(L1_TRAY),
        conditionalOnly: false
      },
      2: {
        desc: "Level 2 (4-Crate Cycle): Sort [40, 10, 20, 30] in as few swaps as possible. Minimum possible: " + minSwaps(L2_TRAY) + " swaps.",
        trays: [L2_TRAY],
        par: minSwaps(L2_TRAY),
        conditionalOnly: false
      },
      3: {
        desc: "Level 3 (General Algorithm): Build ONE sequence of IF tray[i] > tray[j]: SWAP(i, j) rules that sorts ALL 6 possible orderings of [10, 20, 30]!",
        trays: L3_TRAYS,
        par: 3,
        conditionalOnly: true
      }
    };

    global.DSAGame.mount(host, {
      week: 1,
      id: "w1-gripper",
      title: 'Game · "Program the Gripper" (Compare & Swap Algorithm)',
      levels: [1, 2, 3],
      renderLevel: function (stage, lv, onWin) {
        var cfg = configs[lv];
        var nSlots = cfg.trays[0].length;
        var program = [];
        var selectedSlot = null;
        var animTimer = null;
        var playing = false;

        stage.innerHTML = "";
        stage.appendChild(el("p", "", cfg.desc));

        var statusRow = el("div", "viz-counters");
        var trayBadge = el("span", "viz-stat", "Tray: 1 / " + cfg.trays.length);
        var parBadge = el("span", "viz-stat", "Minimum par: " + cfg.par);
        var selBadge = el("span", "viz-stat", "Pick first crate slot");
        statusRow.append(trayBadge, parBadge, selBadge);
        stage.appendChild(statusRow);

        // Persistent SVG Gantry Stage
        var svgW = 480;
        var svgH = 165;
        var boxW = 74;
        var gap = nSlots === 4 ? 18 : 30;
        var startX = Math.floor((svgW - (nSlots * boxW + (nSlots - 1) * gap)) / 2);
        var slotX = function (idx) { return startX + idx * (boxW + gap); };

        var svg = svgEl("svg", {
          viewBox: "0 0 " + svgW + " " + svgH,
          role: "img",
          "aria-label": "Interactive robot gantry and crate slots",
          style: "width:100%;max-width:500px;height:auto;background:var(--bg-soft);border:1px solid var(--border);border-radius:8px;margin:0.5rem 0;display:block"
        });
        svg.appendChild(svgEl("line", { x1: 20, y1: 18, x2: svgW - 20, y2: 18, stroke: "var(--border-strong)", "stroke-width": 4 }));
        svg.appendChild(svgEl("line", { x1: 20, y1: 132, x2: svgW - 20, y2: 132, stroke: "var(--border-strong)", "stroke-width": 3 }));

        // Overhead gantry claws (move smoothly to slots a and b)
        var clawA = svgEl("g", { class: "viz-gantry-g", style: "opacity:0" });
        clawA.appendChild(svgEl("rect", { x: boxW / 2 - 14, y: 12, width: 28, height: 14, rx: 3, fill: "var(--sem-active)" }));
        clawA.appendChild(svgEl("line", { x1: boxW / 2, y1: 26, x2: boxW / 2, y2: 56, stroke: "var(--sem-active)", "stroke-width": 3 }));
        var clawB = svgEl("g", { class: "viz-gantry-g", style: "opacity:0" });
        clawB.appendChild(svgEl("rect", { x: boxW / 2 - 14, y: 12, width: 28, height: 14, rx: 3, fill: "var(--sem-swap)" }));
        clawB.appendChild(svgEl("line", { x1: boxW / 2, y1: 26, x2: boxW / 2, y2: 56, stroke: "var(--sem-swap)", "stroke-width": 3 }));
        svg.appendChild(clawA);
        svg.appendChild(clawB);

        // Slot labels underneath
        for (var s = 0; s < nSlots; s++) {
          svg.appendChild(svgEl("text", {
            x: slotX(s) + boxW / 2,
            y: 150,
            "text-anchor": "middle",
            "font-size": 11,
            "font-family": "var(--font-mono)",
            fill: "var(--muted)"
          }, "slot " + s));
        }

        // Persistent crate elements keyed by weight value so crates slide smoothly!
        var crateLayer = svgEl("g", {});
        svg.appendChild(crateLayer);
        var crateNodes = Object.create(null);
        cfg.trays[0].slice().sort(function (a, b) { return a - b; }).forEach(function (wt) {
          var cg = svgEl("g", { class: "viz-crate-g", style: "cursor:pointer" });
          cg.appendChild(svgEl("rect", { class: "viz-crate-box", x: 0, y: 0, width: boxW, height: 68, rx: 6, "stroke-width": 2.2 }));
          cg.appendChild(svgEl("text", { x: boxW / 2, y: 40, "text-anchor": "middle", "font-size": 15, "font-weight": 700, "font-family": "var(--font-mono)" }, wt + " kg"));
          crateLayer.appendChild(cg);
          crateNodes[wt] = cg;
        });

        var curArr = cfg.trays[0].slice();

        function positionCrates(arr, hlA, hlB, mode) {
          arr.forEach(function (wt, idx) {
            var cg = crateNodes[wt];
            cg.style.transform = "translate(" + slotX(idx) + "px, 58px)";
            var isSel = selectedSlot === idx;
            var isHl = idx === hlA || idx === hlB;
            var fill = "var(--surface)";
            var stroke = "var(--border-strong)";
            var textCol = "var(--heading)";
            var dash = "";
            if (mode === "done") {
              fill = "var(--sem-done-bg)"; stroke = "var(--sem-done)"; textCol = "var(--sem-done)";
            } else if (mode === "err" && isHl) {
              fill = "var(--sem-error-bg)"; stroke = "var(--sem-error)"; textCol = "var(--sem-error)";
            } else if (isSel) {
              fill = "var(--sem-active-bg)"; stroke = "var(--sem-active)"; textCol = "var(--sem-active)";
            } else if (isHl) {
              fill = mode === "compare" ? "var(--sem-compare-bg)" : "var(--sem-swap-bg)";
              stroke = mode === "compare" ? "var(--sem-compare)" : "var(--sem-swap)";
              textCol = stroke;
              dash = mode === "compare" ? "" : "4 2";
            }
            cg.children[0].setAttribute("fill", fill);
            cg.children[0].setAttribute("stroke", stroke);
            cg.children[0].setAttribute("stroke-dasharray", dash);
            cg.children[1].setAttribute("fill", textCol);
            cg.onclick = function () { pickSlot(idx); };
          });

          if (hlA != null && hlA >= 0) {
            clawA.style.opacity = "1";
            clawA.style.transform = "translateX(" + slotX(hlA) + "px)";
          } else {
            clawA.style.opacity = "0";
          }
          if (hlB != null && hlB >= 0) {
            clawB.style.opacity = "1";
            clawB.style.transform = "translateX(" + slotX(hlB) + "px)";
          } else {
            clawB.style.opacity = "0";
          }
        }

        // Slot Picker Buttons + Controls
        var slotBar = el("div", "viz-controls");
        var slotBtns = [];
        for (var k = 0; k < nSlots; k++) {
          (function (idx) {
            var b = el("button", "", "Slot " + idx);
            b.type = "button";
            b.setAttribute("data-slot-btn", String(idx));
            b.addEventListener("click", function () { pickSlot(idx); });
            slotBtns.push(b);
            slotBar.appendChild(b);
          })(k);
        }

        var undoBtn = el("button", "", "↶ Undo");
        var clearBtn = el("button", "", "↺ Clear");
        var runBtn = el("button", "btn", "▶ Play Program");
        var fastChkLabel = el("label", "", "");
        fastChkLabel.style.cssText = "display:inline-flex;align-items:center;gap:0.3rem;font-family:var(--font-mono);font-size:0.78rem;";
        var fastChk = el("input", "");
        fastChk.type = "checkbox";
        fastChkLabel.append(fastChk, document.createTextNode("Fast"));
        [undoBtn, clearBtn, runBtn].forEach(function (b) { b.type = "button"; });

        var ctrlBar = el("div", "viz-controls");
        ctrlBar.append(undoBtn, clearBtn, fastChkLabel, runBtn);

        var progList = el("ol", "game-prog-list");
        var fb = el("div", "q-fb");
        fb.hidden = true;

        function renderProgram(activeLine, errLine) {
          progList.innerHTML = "";
          if (!program.length) {
            progList.appendChild(el("li", "game-prog-item", "(Click two slots above to add your first instruction)"));
            return;
          }
          program.forEach(function (ins, idx) {
            var cls = "game-prog-item" + (idx === errLine ? " err" : idx === activeLine ? " running" : "");
            var txt = (idx + 1) + ". " + (ins.cond
              ? "IF tray[" + ins.a + "] > tray[" + ins.b + "]: SWAP(" + ins.a + ", " + ins.b + ")"
              : "SWAP(" + ins.a + ", " + ins.b + ")");
            progList.appendChild(el("li", cls, txt));
          });
        }

        function pickSlot(idx) {
          if (playing) return;
          fb.hidden = true;
          if (selectedSlot === null) {
            selectedSlot = idx;
            selBadge.textContent = "Picked slot " + idx + " — pick second slot";
            slotBtns.forEach(function (b, bi) { b.setAttribute("aria-pressed", String(bi === idx)); });
            positionCrates(curArr, idx, null, "compare");
            return;
          }
          if (selectedSlot === idx) {
            selectedSlot = null;
            selBadge.textContent = "Pick first crate slot";
            slotBtns.forEach(function (b) { b.setAttribute("aria-pressed", "false"); });
            fb.hidden = false;
            fb.className = "q-fb bad";
            fb.textContent = "✕ Pick two different slots (swapping slot " + idx + " with itself does nothing).";
            positionCrates(curArr, null, null, null);
            return;
          }
          var a = selectedSlot;
          var b = idx;
          selectedSlot = null;
          slotBtns.forEach(function (btn) { btn.setAttribute("aria-pressed", "false"); });
          if (cfg.conditionalOnly && a > b) {
            var tmp = a; a = b; b = tmp;
          }
          program.push({ a: a, b: b, cond: cfg.conditionalOnly });
          selBadge.textContent = "Added (" + a + ", " + b + ") — pick next slot";
          positionCrates(curArr, null, null, null);
          renderProgram(-1, -1);
        }

        function stopPlayback() {
          if (animTimer) { clearTimeout(animTimer); animTimer = null; }
          playing = false;
          runBtn.disabled = false;
        }

        undoBtn.addEventListener("click", function () {
          stopPlayback();
          program.pop();
          curArr = cfg.trays[0].slice();
          selectedSlot = null;
          fb.hidden = true;
          trayBadge.textContent = "Tray: 1 / " + cfg.trays.length;
          positionCrates(curArr, null, null, null);
          renderProgram(-1, -1);
        });

        clearBtn.addEventListener("click", function () {
          stopPlayback();
          program = [];
          curArr = cfg.trays[0].slice();
          selectedSlot = null;
          fb.hidden = true;
          trayBadge.textContent = "Tray: 1 / " + cfg.trays.length;
          positionCrates(curArr, null, null, null);
          renderProgram(-1, -1);
        });

        runBtn.addEventListener("click", function () {
          if (playing) return;
          if (!program.length) {
            fb.hidden = false;
            fb.className = "q-fb bad";
            fb.textContent = "✕ Your instruction list is empty. Add at least one step first.";
            return;
          }
          playing = true;
          runBtn.disabled = true;
          fb.hidden = true;

          // Build playback queue across all trays for this level
          var events = [];
          for (var t = 0; t < cfg.trays.length; t++) {
            var arr = cfg.trays[t].slice();
            events.push({ type: "tray_start", trayIdx: t, arr: arr.slice() });
            for (var p = 0; p < program.length; p++) {
              var ins = program[p];
              var shouldSwap = !ins.cond || arr[ins.a] > arr[ins.b];
              events.push({
                type: "step",
                trayIdx: t,
                progIdx: p,
                a: ins.a,
                b: ins.b,
                cond: ins.cond,
                before: arr.slice(),
                shouldSwap: shouldSwap
              });
              if (shouldSwap) {
                var tmp = arr[ins.a]; arr[ins.a] = arr[ins.b]; arr[ins.b] = tmp;
                events.push({
                  type: "swapped",
                  trayIdx: t,
                  progIdx: p,
                  a: ins.a,
                  b: ins.b,
                  after: arr.slice()
                });
              }
            }
            if (!isSorted(arr)) {
              events.push({
                type: "fail",
                trayIdx: t,
                initArr: cfg.trays[t].slice(),
                finalArr: arr.slice(),
                lastProg: program.length - 1
              });
              break;
            }
          }
          if (events.length && events[events.length - 1].type !== "fail") {
            events.push({ type: "win" });
          }

          var stepDelay = REDUCED || fastChk.checked ? 20 : 420;
          host.style.setProperty("--viz-dur", (REDUCED || fastChk.checked ? 0 : 280) + "ms");
          var ei = 0;

          function tick() {
            if (ei >= events.length) { stopPlayback(); return; }
            var ev = events[ei++];
            if (ev.type === "tray_start") {
              curArr = ev.arr;
              trayBadge.textContent = "Tray: " + (ev.trayIdx + 1) + " / " + cfg.trays.length;
              positionCrates(curArr, null, null, null);
              renderProgram(-1, -1);
            } else if (ev.type === "step") {
              renderProgram(ev.progIdx, -1);
              positionCrates(ev.before, ev.a, ev.b, ev.cond ? "compare" : "move");
              selBadge.textContent = ev.cond
                ? "Compare slot " + ev.a + " (" + ev.before[ev.a] + ") > slot " + ev.b + " (" + ev.before[ev.b] + ") → " + (ev.shouldSwap ? "True (swap)" : "False (keep)")
                : "Swapping slot " + ev.a + " and slot " + ev.b;
            } else if (ev.type === "swapped") {
              curArr = ev.after;
              positionCrates(curArr, ev.a, ev.b, "move");
            } else if (ev.type === "fail") {
              renderProgram(-1, ev.lastProg);
              positionCrates(ev.finalArr, 0, nSlots - 1, "err");
              fb.hidden = false;
              fb.className = "q-fb bad";
              fb.textContent =
                "✕ Stopped on Tray #" + (ev.trayIdx + 1) +
                " (started [" + ev.initArr.join(", ") + "]): finished as [" +
                ev.finalArr.join(", ") + "], which is not sorted ascending!";
              stopPlayback();
              return;
            } else if (ev.type === "win") {
              renderProgram(-1, -1);
              positionCrates(curArr, null, null, "done");
              fb.hidden = false;
              var parNote = program.length <= cfg.par
                ? " Matches true minimum par (" + cfg.par + ")!"
                : " Solved! Can you trim it down to par (" + cfg.par + ")?";
              fb.className = "q-fb ok";
              fb.textContent = "✓ Success! Every tray sorted in " + program.length + " steps." + parNote;
              stopPlayback();
              onWin(program.length);
              return;
            }
            animTimer = setTimeout(tick, stepDelay);
          }

          tick();
        });

        stage.append(svg, slotBar, ctrlBar, progList, fb);
        positionCrates(curArr, null, null, null);
        renderProgram(-1, -1);
      }
    });
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { minSwaps: minSwaps, isSorted: isSorted };
  }
  if (typeof document !== "undefined") {
    document.addEventListener("DOMContentLoaded", mountGame);
  }
})(typeof window !== "undefined" ? window : globalThis);
