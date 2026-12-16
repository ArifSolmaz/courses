/* ==========================================================================
   DSA Week 2 Game — "Will It Finish?" (1 ms Controller Deadline Race)
   - Mechanic IS complexity growth: inspect real Python routines, predict which
     ones beat the deadline as n grows, then watch the clock bars race.
   - Level 1 untimed; Levels 2 & 3 tighten deadlines and introduce constant
     factors vs. growth rates, log halving, n log n, triangular, and 2**n.
   ========================================================================== */
(function (global) {
  "use strict";

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  var LEVELS = {
    1: {
      title: "Level 1 (Untimed) · Linear vs. Quadratic & Exponential",
      desc: "Each primitive operation takes 1 µs. The control loop must finish within 1 ms (1000 µs). Check EVERY routine that finishes on time.",
      deadlineUs: 1000,
      usPerOp: 1,
      rounds: [
        {
          n: 40,
          routines: [
            {
              name: "Routine A · Single scan",
              code: "ops = 0\nfor i in range(n):\n    ops = ops + 1",
              opsFn: function (n) { return n; },
              bigO: "O(n)"
            },
            {
              name: "Routine B · All pairs",
              code: "ops = 0\nfor i in range(n):\n    for j in range(n):\n        ops = ops + 1",
              opsFn: function (n) { return n * n; },
              bigO: "O(n²)"
            }
          ]
        },
        {
          n: 12,
          routines: [
            {
              name: "Routine A · Halving search",
              code: "ops = 0\ncur = n\nwhile cur > 1:\n    cur = cur // 2\n    ops = ops + 1",
              opsFn: function (n) { return Math.floor(Math.log2(n)); },
              bigO: "O(log n)"
            },
            {
              name: "Routine B · Exponential check",
              code: "# Checks 2 ** n states\nops = 2 ** n",
              opsFn: function (n) { return Math.pow(2, n); },
              bigO: "O(2ⁿ)"
            }
          ]
        },
        {
          n: 50,
          routines: [
            {
              name: "Routine A · Linear filter (10 ops/sensor)",
              code: "ops = 0\nfor i in range(n):\n    ops = ops + 10",
              opsFn: function (n) { return 10 * n; },
              bigO: "O(n)"
            },
            {
              name: "Routine B · Neighbor grid",
              code: "ops = 0\nfor i in range(n):\n    for j in range(n):\n        ops = ops + 1",
              opsFn: function (n) { return n * n; },
              bigO: "O(n²)"
            }
          ]
        }
      ]
    },
    2: {
      title: "Level 2 · Constant Factors vs. Growth Rate",
      desc: "Watch closely: large constants can lose at tiny n, or win easily once n grows. Check EVERY routine finishing <= 1000 µs.",
      deadlineUs: 1000,
      usPerOp: 1,
      rounds: [
        {
          n: 16,
          routines: [
            {
              name: "Routine A · Heavy linear (30*n)",
              code: "# 30 calibration steps per sensor\nops = 30 * n",
              opsFn: function (n) { return 30 * n; },
              bigO: "O(n)"
            },
            {
              name: "Routine B · Lightweight pairs (n²)",
              code: "# n * n ops\nops = n * n",
              opsFn: function (n) { return n * n; },
              bigO: "O(n²)"
            },
            {
              name: "Routine C · Subset search (2ⁿ)",
              code: "ops = 2 ** n",
              opsFn: function (n) { return Math.pow(2, n); },
              bigO: "O(2ⁿ)"
            }
          ]
        },
        {
          n: 60,
          routines: [
            {
              name: "Routine A · Heavy linear (15*n)",
              code: "ops = 15 * n",
              opsFn: function (n) { return 15 * n; },
              bigO: "O(n)"
            },
            {
              name: "Routine B · Triangular pairs i < j",
              code: "# n*(n-1)//2 = 1770 ops\nfor i in range(n):\n    for j in range(i + 1, n): ...",
              opsFn: function (n) { return (n * (n - 1)) / 2; },
              bigO: "O(n²)"
            },
            {
              name: "Routine C · n * log2(n) pass",
              code: "# n * floor(log2(n))",
              opsFn: function (n) { return n * Math.floor(Math.log2(n)); },
              bigO: "O(n log n)"
            }
          ]
        },
        {
          n: 20,
          routines: [
            {
              name: "Routine A · Constant init + log2",
              code: "ops = 250 + int(math.log2(n))",
              opsFn: function (n) { return 250 + Math.floor(Math.log2(n)); },
              bigO: "O(log n)"
            },
            {
              name: "Routine B · Triangular i < j",
              code: "# n*(n-1)//2",
              opsFn: function (n) { return (n * (n - 1)) / 2; },
              bigO: "O(n²)"
            },
            {
              name: "Routine C · 3 * n² pass",
              code: "ops = 3 * n * n",
              opsFn: function (n) { return 3 * n * n; },
              bigO: "O(n²)"
            }
          ]
        }
      ]
    },
    3: {
      title: "Level 3 · High-Frequency 500 µs Tight Controller Budget",
      desc: "Half-millisecond (500 µs) deadline at 1 µs/op. Predict precisely before hitting Run Deadline Race!",
      deadlineUs: 500,
      usPerOp: 1,
      rounds: [
        {
          n: 30,
          routines: [
            {
              name: "Routine A · Binary halving + 20",
              code: "ops = 20 + int(math.log2(n))",
              opsFn: function (n) { return 20 + Math.floor(Math.log2(n)); },
              bigO: "O(log n)"
            },
            {
              name: "Routine B · Triangular i < j",
              code: "# n*(n-1)//2",
              opsFn: function (n) { return (n * (n - 1)) / 2; },
              bigO: "O(n²)"
            },
            {
              name: "Routine C · 20 * n linear",
              code: "ops = 20 * n",
              opsFn: function (n) { return 20 * n; },
              bigO: "O(n)"
            }
          ]
        },
        {
          n: 100,
          routines: [
            {
              name: "Routine A · Constant lookup + 50",
              code: "ops = 50",
              opsFn: function () { return 50; },
              bigO: "O(1)"
            },
            {
              name: "Routine B · n * floor(log2(n))",
              code: "ops = n * int(math.log2(n))",
              opsFn: function (n) { return n * Math.floor(Math.log2(n)); },
              bigO: "O(n log n)"
            },
            {
              name: "Routine C · Linear 4*n",
              code: "ops = 4 * n",
              opsFn: function (n) { return 4 * n; },
              bigO: "O(n)"
            }
          ]
        },
        {
          n: 10,
          routines: [
            {
              name: "Routine A · n * log2(n)",
              code: "ops = n * round(math.log2(n))",
              opsFn: function (n) { return n * Math.round(Math.log2(n)); },
              bigO: "O(n log n)"
            },
            {
              name: "Routine B · Full n² grid",
              code: "ops = n * n",
              opsFn: function (n) { return n * n; },
              bigO: "O(n²)"
            },
            {
              name: "Routine C · Exponential 2ⁿ",
              code: "ops = 2 ** n",
              opsFn: function (n) { return Math.pow(2, n); },
              bigO: "O(2ⁿ)"
            }
          ]
        }
      ]
    }
  };

  function mountAll() {
    if (!global.DSAGame) return;
    var host = document.querySelector('[data-game="w2-deadline"]');
    if (!host) return;

    global.DSAGame.mount(host, {
      week: 2,
      id: "w2-deadline",
      title: 'Game · "Will It Finish?" (1 ms Controller Race)',
      levels: [1, 2, 3],
      renderLevel: function (stage, levelNum, onWin) {
        var cfg = LEVELS[levelNum];
        var roundIdx = 0;

        function drawRound() {
          stage.innerHTML = "";
          var rd = cfg.rounds[roundIdx];
          var deadline = cfg.deadlineUs;

          var hdr = el("p", "", cfg.title + " — Round " + (roundIdx + 1) + " of " + cfg.rounds.length + " · Sensors n = " + rd.n + " · Deadline = " + deadline + " µs (" + cfg.usPerOp + " µs/op)");
          hdr.className = "game-round-meta";
          hdr.style.fontWeight = "700";
          stage.appendChild(hdr);
          stage.appendChild(el("p", "", cfg.desc));

          var listWrap = el("div", "q-opts");
          var checkboxes = [];
          var bars = [];
          var badges = [];

          rd.routines.forEach(function (rt, idx) {
            var card = el("div", "q-card");
            card.style.marginBottom = "0.55rem";

            var lab = el("label", "q-opt");
            lab.style.marginBottom = "0.4rem";
            var cb = el("input", "");
            cb.type = "checkbox";
            cb.setAttribute("data-routine-idx", String(idx));
            lab.append(cb, el("strong", "", rt.name + " (" + rt.bigO + ")"));
            card.appendChild(lab);

            var pre = el("pre", "");
            pre.style.margin = "0 0 0.45rem";
            pre.appendChild(el("code", "game-routine-code", rt.code));
            card.appendChild(pre);

            // Animated clock bar against deadline redline
            var barWrap = el("div", "");
            barWrap.style.cssText = "position:relative;height:22px;background:var(--surface);border:1px solid var(--border-strong);border-radius:4px;overflow:hidden;";
            var deadlinePct = 80; // 80% of bar width represents deadline
            var redline = el("div", "");
            redline.style.cssText = "position:absolute;top:0;bottom:0;left:" + deadlinePct + "%;width:2px;background:var(--sem-error);z-index:2;";
            var fill = el("div", "");
            fill.style.cssText = "height:100%;width:0%;background:var(--sem-active);transition:width var(--viz-dur) ease, background-color var(--viz-dur) ease;";
            barWrap.append(fill, redline);

            var statRow = el("div", "");
            statRow.style.cssText = "display:flex;justify-content:space-between;font-family:var(--font-mono);font-size:0.78rem;margin-top:0.25rem;";
            var statusSpan = el("span", "", "Not run yet (deadline at redline = " + deadline + " µs)");
            statRow.appendChild(statusSpan);

            card.append(barWrap, statRow);
            listWrap.appendChild(card);
            checkboxes.push(cb);
            bars.push(fill);
            badges.push(statusSpan);
          });

          stage.appendChild(listWrap);

          var btnRow = el("div", "btn-row");
          var bRun = el("button", "btn", "▶ Run Deadline Race");
          var bNext = el("button", "btn btn-secondary", "Next Round →");
          bNext.hidden = true;
          bRun.type = "button";
          bNext.type = "button";
          btnRow.append(bRun, bNext);
          stage.appendChild(btnRow);

          var fb = el("div", "q-fb");
          fb.hidden = true;
          stage.appendChild(fb);

          bRun.addEventListener("click", function () {
            var allRight = true;
            var wrongReasons = [];

            rd.routines.forEach(function (rt, i) {
              var ops = rt.opsFn(rd.n);
              var us = ops * cfg.usPerOp;
              var fits = us <= deadline;
              var picked = checkboxes[i].checked;
              var pct = Math.min(100, Math.round((us / deadline) * 80));
              bars[i].style.width = Math.max(4, pct) + "%";
              bars[i].style.background = fits ? "var(--sem-done)" : "var(--sem-error)";
              badges[i].textContent = (fits ? "✓ " : "✕ ") + rt.name + ": " + ops + " ops = " + us + " µs (" + (fits ? "ON TIME" : "OVERRUN > " + deadline + " µs") + ")";
              badges[i].style.color = fits ? "var(--sem-done)" : "var(--sem-error)";

              if (picked !== fits) {
                allRight = false;
                if (picked && !fits) {
                  wrongReasons.push(rt.name + " takes " + us + " µs (> " + deadline + " µs), so it misses the deadline.");
                } else {
                  wrongReasons.push(rt.name + " only takes " + us + " µs (<= " + deadline + " µs), so it finishes on time.");
                }
              }
            });

            fb.hidden = false;
            if (allRight) {
              if (roundIdx === cfg.rounds.length - 1) {
                fb.className = "q-fb ok";
                fb.textContent = "✓ Level " + levelNum + " cleared! Every complexity prediction matched the clock.";
                bRun.disabled = true;
                onWin(cfg.rounds.length);
              } else {
                fb.className = "q-fb ok";
                fb.textContent = "✓ Correct bet! Every timing check matched your prediction.";
                bRun.disabled = true;
                bNext.hidden = false;
              }
            } else {
              fb.className = "q-fb bad";
              fb.textContent = "✕ Missed deadline call: " + wrongReasons.join(" ") + " Adjust your checkboxes and run again.";
            }
          });

          bNext.addEventListener("click", function () {
            roundIdx++;
            drawRound();
          });
        }

        drawRound();
      }
    });
  }

  if (typeof document !== "undefined") {
    document.addEventListener("DOMContentLoaded", mountAll);
  }
})(window);
