/* ==========================================================================
   DSA Week 1 Game — "Program the Gripper"
   Write a finite step list for a pick-and-place robot that can only compare
   and swap two crate slots, ordering the tray lightest-to-heaviest.
   3 levels:
     Level 1 (Untimed): 3 crates [30, 10, 20] — direct COMPARE + SWAP instructions
     Level 2 (Par <= 6): 4 crates [40, 20, 30, 10] — build clean swap sequence
     Level 3 (Algorithmic): write ONE conditional program (IF a > b: SWAP(a, b))
                            that sorts BOTH test trays automatically!
   ========================================================================== */
(function (global) {
  "use strict";

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function isSorted(arr) {
    for (var i = 0; i < arr.length - 1; i++) {
      if (arr[i] > arr[i + 1]) return false;
    }
    return true;
  }

  function renderTraySvg(arr, hlA, hlB, sorted) {
    var w = 460;
    var h = 140;
    var boxW = 72;
    var gap = 22;
    var startX = Math.floor((w - (arr.length * boxW + (arr.length - 1) * gap)) / 2);
    var svg = ['<svg viewBox="0 0 ' + w + " " + h + '" role="img" aria-label="Robot gripper tray" style="width:100%;max-width:480px;height:auto;background:var(--bg-soft);border:1px solid var(--border);border-radius:8px">'];
    svg.push('<line x1="20" y1="112" x2="' + (w - 20) + '" y2="112" stroke="var(--border-strong)" stroke-width="3"/>');
    arr.forEach(function (val, idx) {
      var x = startX + idx * (boxW + gap);
      var isHl = idx === hlA || idx === hlB;
      var fill = sorted ? "var(--sem-done-bg)" : isHl ? "var(--sem-swap-bg)" : "var(--surface)";
      var stroke = sorted ? "var(--sem-done)" : isHl ? "var(--sem-swap)" : "var(--border-strong)";
      if (isHl) {
        svg.push('<text x="' + (x + boxW / 2) + '" y="22" text-anchor="middle" font-size="11" font-weight="700" font-family="var(--font-mono)" fill="' + stroke + '">GRIPPER ▼</text>');
      }
      svg.push('<rect x="' + x + '" y="36" width="' + boxW + '" height="68" rx="6" fill="' + fill + '" stroke="' + stroke + '" stroke-width="2.2"/>');
      svg.push('<text x="' + (x + boxW / 2) + '" y="76" text-anchor="middle" font-size="16" font-weight="700" font-family="var(--font-mono)" fill="var(--heading)">' + val + " kg</text>");
      svg.push('<text x="' + (x + boxW / 2) + '" y="128" text-anchor="middle" font-size="11" font-family="var(--font-mono)" fill="var(--muted)">slot ' + idx + "</text>");
    });
    svg.push("</svg>");
    return svg.join("");
  }

  function mountGame() {
    var host = document.querySelector('[data-game="w1-gripper"]');
    if (!host || !global.DSAGame) return;

    var configs = {
      1: {
        desc: "Level 1 (Untimed): Build a step list of SWAP(i, j) commands to order the 3 boxes from lightest (left) to heaviest (right).",
        trays: [[30, 10, 20]],
        par: 3,
        conditionalOnly: false
      },
      2: {
        desc: "Level 2 (Par: 4 swaps): Order all 4 boxes using as few SWAP(i, j) steps as possible.",
        trays: [[40, 20, 30, 10]],
        par: 4,
        conditionalOnly: false
      },
      3: {
        desc: "Level 3 (General Algorithm): Build ONE program of IF slot[i] > slot[j]: SWAP(i, j) rules that sorts BOTH unseen trays!",
        trays: [[35, 15, 25], [12, 42, 18]],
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
        var program = [];
        var trayIdx = 0;
        var simArr = cfg.trays[0].slice();
        var hlA = -1, hlB = -1;

        stage.innerHTML = "";
        stage.appendChild(el("p", "", cfg.desc));

        var trayWrap = el("div", "");
        var fb = el("div", "q-fb");
        fb.hidden = true;

        var builder = el("div", "viz-controls");
        var selA = el("select", "");
        selA.setAttribute("aria-label", "First slot index");
        var selB = el("select", "");
        selB.setAttribute("aria-label", "Second slot index");
        for (var i = 0; i < simArr.length; i++) {
          var o1 = el("option", "", "slot " + i); o1.value = String(i);
          var o2 = el("option", "", "slot " + i); o2.value = String(i);
          selA.appendChild(o1);
          selB.appendChild(o2);
        }
        selB.value = "1";

        var addBtn = el("button", "btn btn-secondary", cfg.conditionalOnly ? "+ Add IF > SWAP" : "+ Add SWAP");
        addBtn.type = "button";
        var undoBtn = el("button", "", "↶ Undo");
        undoBtn.type = "button";
        var runBtn = el("button", "btn", "▶ Run Program");
        runBtn.type = "button";
        var clearBtn = el("button", "", "↺ Clear");
        clearBtn.type = "button";

        builder.append(selA, el("span", "", "⇄"), selB, addBtn, undoBtn, clearBtn, runBtn);

        var progList = el("ol", "");
        progList.style.fontFamily = "var(--font-mono)";

        function redraw(sorted) {
          trayWrap.innerHTML = renderTraySvg(simArr, hlA, hlB, sorted);
          progList.innerHTML = "";
          if (!program.length) {
            progList.appendChild(el("li", "", "(No instructions yet — add compare/swap steps above)"));
          } else {
            program.forEach(function (ins) {
              var txt = ins.cond
                ? "IF tray[" + ins.a + "] > tray[" + ins.b + "]: SWAP(" + ins.a + ", " + ins.b + ")"
                : "SWAP(" + ins.a + ", " + ins.b + ")";
              progList.appendChild(el("li", "", txt));
            });
          }
        }

        addBtn.addEventListener("click", function () {
          var a = Number(selA.value);
          var b = Number(selB.value);
          fb.hidden = false;
          if (a === b) {
            fb.className = "q-fb bad";
            fb.textContent = "✕ Pick two different slots (swapping slot " + a + " with itself does nothing).";
            return;
          }
          if (cfg.conditionalOnly && a > b) {
            fb.className = "q-fb bad";
            fb.textContent = "✕ To sort left-to-right, put the smaller index on the left (e.g., IF tray[0] > tray[1]).";
            return;
          }
          fb.hidden = true;
          program.push({ a: a, b: b, cond: cfg.conditionalOnly });
          redraw(false);
        });

        undoBtn.addEventListener("click", function () {
          program.pop();
          simArr = cfg.trays[0].slice();
          hlA = -1; hlB = -1;
          fb.hidden = true;
          redraw(false);
        });

        clearBtn.addEventListener("click", function () {
          program = [];
          simArr = cfg.trays[0].slice();
          hlA = -1; hlB = -1;
          fb.hidden = true;
          redraw(false);
        });

        runBtn.addEventListener("click", function () {
          if (!program.length) {
            fb.hidden = false;
            fb.className = "q-fb bad";
            fb.textContent = "✕ Your instruction list is empty. Add at least one step first.";
            return;
          }
          var allOk = true;
          var failMsg = "";
          for (var t = 0; t < cfg.trays.length; t++) {
            var arr = cfg.trays[t].slice();
            for (var p = 0; p < program.length; p++) {
              var ins = program[p];
              hlA = ins.a; hlB = ins.b;
              if (!ins.cond || arr[ins.a] > arr[ins.b]) {
                var tmp = arr[ins.a]; arr[ins.a] = arr[ins.b]; arr[ins.b] = tmp;
              }
            }
            if (t === 0) simArr = arr;
            if (!isSorted(arr)) {
              allOk = false;
              failMsg = "Tray #" + (t + 1) + " ended as [" + arr.join(", ") + "], which is not sorted ascending. Check which pair is still out of order!";
              break;
            }
          }
          fb.hidden = false;
          if (allOk) {
            var parNote = program.length <= cfg.par ? " Within par (" + cfg.par + ")!" : " Sorted! Try shortening to ≤ " + cfg.par + " steps.";
            fb.className = "q-fb ok";
            fb.textContent = "✓ Success! Every tray finished sorted in " + program.length + " steps." + parNote;
            redraw(true);
            onWin(program.length);
          } else {
            fb.className = "q-fb bad";
            fb.textContent = "✕ " + failMsg;
            redraw(false);
          }
        });

        stage.append(trayWrap, builder, progList, fb);
        redraw(false);
      }
    });
  }

  document.addEventListener("DOMContentLoaded", mountGame);
})(window);
