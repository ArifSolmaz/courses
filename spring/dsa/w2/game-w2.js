/* ==========================================================================
   DSA Week 2 Game — "Will It Finish?" (Scaling n -> 2n -> 4n Clock Race)
   - Every routine shows real Python loops (no formula-comment giveaways).
   - Level 1 mixes patterns: only one fits, ALL fit, and NONE fit.
   - Animates sensors growing n -> 2n -> 4n so students see which routines
     cross the deadline redline and drop out first.
   - First-attempt stars (0–3 ★ per level); wrong calls give hints without
     revealing the answer for every routine.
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
      title: "Level 1 (Untimed) · Linear, Quadratic, Logarithmic & Exponential Loops",
      desc: "Each loop step takes 1 µs; deadline is 1 ms (1000 µs). Check EVERY routine that STILL finishes within 1000 µs when sensors grow from n to 4n.",
      deadlineUs: 1000,
      usPerOp: 1,
      rounds: [
        {
          baseN: 10,
          routines: [
            {
              name: "Routine A · All-pairs grid",
              code: "ops = 0\nfor i in range(n):\n    for j in range(n):\n        ops = ops + 1",
              opsFn: function (n) { return n * n; },
              bigO: "O(n²)"
            },
            {
              name: "Routine B · Single pass",
              code: "ops = 0\nfor i in range(n):\n    ops = ops + 1",
              opsFn: function (n) { return n; },
              bigO: "O(n)"
            }
          ],
          hint: "Compare how fast the loops grow when n = 10 scales to 4n = 40: one scales to 40, the other to 40 × 40."
        },
        {
          baseN: 16,
          routines: [
            {
              name: "Routine A · Binary halving",
              code: "ops = 0\ncur = n\nwhile cur > 1:\n    cur = cur // 2\n    ops = ops + 1",
              opsFn: function (n) { return Math.floor(Math.log2(n)); },
              bigO: "O(log n)"
            },
            {
              name: "Routine B · Strided scan",
              code: "ops = 0\nfor i in range(n):\n    ops = ops + 5",
              opsFn: function (n) { return 5 * n; },
              bigO: "O(n)"
            }
          ],
          hint: "Check both counts at 4n = 64: neither routine hits 1000 µs!"
        },
        {
          baseN: 12,
          routines: [
            {
              name: "Routine A · Full n × n check",
              code: "ops = 0\nfor i in range(n):\n    for j in range(n):\n        ops = ops + 1",
              opsFn: function (n) { return n * n; },
              bigO: "O(n²)"
            },
            {
              name: "Routine B · Subset doubler",
              code: "states = 1\nfor i in range(n):\n    states = states * 2",
              opsFn: function (n) { return Math.pow(2, n); },
              bigO: "O(2ⁿ)"
            }
          ],
          hint: "At 4n = 48, check whether EITHER quadratic 48² or exponential 2⁴⁸ stays <= 1000."
        }
      ]
    },
    2: {
      title: "Level 2 · Constants vs. Growth Order",
      desc: "Watch carefully: high constants can finish on time or get overtaken by n² as n -> 2n -> 4n. Select every routine finishing <= 1000 µs at 4n.",
      deadlineUs: 1000,
      usPerOp: 1,
      rounds: [
        {
          baseN: 8,
          routines: [
            {
              name: "Routine A · Heavy linear (25 steps/item)",
              code: "ops = 0\nfor i in range(n):\n    for k in range(25):\n        ops = ops + 1",
              opsFn: function (n) { return 25 * n; },
              bigO: "O(n)"
            },
            {
              name: "Routine B · Light square",
              code: "ops = 0\nfor i in range(n):\n    for j in range(n):\n        ops = ops + 1",
              opsFn: function (n) { return n * n; },
              bigO: "O(n²)"
            },
            {
              name: "Routine C · 3 × triangular pairs",
              code: "ops = 0\nfor i in range(n):\n    for j in range(i + 1, n):\n        ops = ops + 3",
              opsFn: function (n) { return 3 * (n * (n - 1)) / 2; },
              bigO: "O(n²)"
            }
          ],
          hint: "Evaluate each loop count at 4n = 32: 25 × 32 vs. 32² vs. 3 × (32 × 31 // 2)."
        },
        {
          baseN: 15,
          routines: [
            {
              name: "Routine A · Linear + fixed setup",
              code: "ops = 100\nfor i in range(n):\n    ops = ops + 12",
              opsFn: function (n) { return 100 + 12 * n; },
              bigO: "O(n)"
            },
            {
              name: "Routine B · Triangular pairs (i < j)",
              code: "ops = 0\nfor i in range(n):\n    for j in range(i + 1, n):\n        ops = ops + 1",
              opsFn: function (n) { return (n * (n - 1)) / 2; },
              bigO: "O(n²)"
            },
            {
              name: "Routine C · Outer n + inner halving",
              code: "ops = 0\nfor i in range(n):\n    cur = n\n    while cur > 1:\n        cur = cur // 2\n        ops = ops + 1",
              opsFn: function (n) { return n * Math.floor(Math.log2(n)); },
              bigO: "O(n log n)"
            }
          ],
          hint: "At 4n = 60: 100 + 12*60 = 820, n*(n-1)//2 = 1770, and 60 * 5 = 300."
        },
        {
          baseN: 5,
          routines: [
            {
              name: "Routine A · Setup + halving",
              code: "ops = 300\ncur = n\nwhile cur > 1:\n    cur = cur // 2\n    ops = ops + 1",
              opsFn: function (n) { return 300 + Math.floor(Math.log2(n)); },
              bigO: "O(log n)"
            },
            {
              name: "Routine B · Triangular pairs",
              code: "ops = 0\nfor i in range(n):\n    for j in range(i + 1, n):\n        ops = ops + 1",
              opsFn: function (n) { return (n * (n - 1)) / 2; },
              bigO: "O(n²)"
            },
            {
              name: "Routine C · Power-of-two doubler",
              code: "ops = 1\nfor i in range(n):\n    ops = ops * 2",
              opsFn: function (n) { return Math.pow(2, n); },
              bigO: "O(2ⁿ)"
            }
          ],
          hint: "Trace all three at 4n = 20: 2²⁰ already exceeds 1,000,000, whereas 20 × 19 // 2 = 190."
        }
      ]
    },
    3: {
      title: "Level 3 · High-Frequency 500 µs Controller Budget",
      desc: "Tight half-millisecond (500 µs) deadline at 1 µs/op. Predict which routines survive when sensors quadruple to 4n.",
      deadlineUs: 500,
      usPerOp: 1,
      rounds: [
        {
          baseN: 8,
          routines: [
            {
              name: "Routine A · Halving + constant overhead",
              code: "ops = 40\ncur = n\nwhile cur > 1:\n    cur = cur // 2\n    ops = ops + 1",
              opsFn: function (n) { return 40 + Math.floor(Math.log2(n)); },
              bigO: "O(log n)"
            },
            {
              name: "Routine B · Triangular pairs",
              code: "ops = 0\nfor i in range(n):\n    for j in range(i + 1, n):\n        ops = ops + 1",
              opsFn: function (n) { return (n * (n - 1)) / 2; },
              bigO: "O(n²)"
            },
            {
              name: "Routine C · Heavy 18-step scan",
              code: "ops = 0\nfor i in range(n):\n    for k in range(18):\n        ops = ops + 1",
              opsFn: function (n) { return 18 * n; },
              bigO: "O(n)"
            }
          ],
          hint: "At 4n = 32: compare 45 vs. 32*31//2 = 496 vs. 18*32 = 576 against 500 µs."
        },
        {
          baseN: 25,
          routines: [
            {
              name: "Routine A · Fixed-size telemetry packet",
              code: "ops = 0\nfor k in range(50):\n    ops = ops + 1",
              opsFn: function () { return 50; },
              bigO: "O(1)"
            },
            {
              name: "Routine B · Outer n × inner halving",
              code: "ops = 0\nfor i in range(n):\n    cur = n\n    while cur > 1:\n        cur = cur // 2\n        ops = ops + 1",
              opsFn: function (n) { return n * Math.floor(Math.log2(n)); },
              bigO: "O(n log n)"
            },
            {
              name: "Routine C · 4-op linear filter",
              code: "ops = 0\nfor i in range(n):\n    ops = ops + 4",
              opsFn: function (n) { return 4 * n; },
              bigO: "O(n)"
            }
          ],
          hint: "Check 4n = 100 against the 500 µs ceiling: 100 * floor(log2(100)) = 600!"
        },
        {
          baseN: 3,
          routines: [
            {
              name: "Routine A · Outer n × inner halving",
              code: "ops = 0\nfor i in range(n):\n    cur = n\n    while cur > 1:\n        cur = cur // 2\n        ops = ops + 1",
              opsFn: function (n) { return n * Math.floor(Math.log2(n)); },
              bigO: "O(n log n)"
            },
            {
              name: "Routine B · Square grid",
              code: "ops = 0\nfor i in range(n):\n    for j in range(n):\n        ops = ops + 1",
              opsFn: function (n) { return n * n; },
              bigO: "O(n²)"
            },
            {
              name: "Routine C · Exponential doubler",
              code: "ops = 1\nfor i in range(n):\n    ops = ops * 2",
              opsFn: function (n) { return Math.pow(2, n); },
              bigO: "O(2ⁿ)"
            }
          ],
          hint: "At 4n = 12: compare 12*3 = 36, 12² = 144, and 2¹² = 4096."
        }
      ]
    }
  };

  function mountAll() {
    if (!global.DSAGame) return;
    var hosts = document.querySelectorAll('[data-game="w2-deadline"]');
    if (!hosts.length) return;
    hosts.forEach(function (host) {
      mountOne(host);
    });
  }

  function mountOne(host) {

    global.DSAGame.mount(host, {
      week: 2,
      id: "w2-deadline",
      title: 'Game · "Will It Finish?" (Scaling n → 2n → 4n)',
      levels: [1, 2, 3],
      renderLevel: function (stage, levelNum, onWin) {
        var cfg = LEVELS[levelNum];
        var roundIdx = 0;
        var stars = 3;
        var roundFailedFirst = [false, false, false];
        var timerId = null;

        function clearTimer() {
          if (timerId) {
            clearTimeout(timerId);
            timerId = null;
          }
        }

        function drawRound() {
          clearTimer();
          stage.innerHTML = "";
          var rd = cfg.rounds[roundIdx];
          var deadline = cfg.deadlineUs;
          var targetN = rd.baseN * 4;

          var topRow = el("div", "viz-head");
          var hdr = el(
            "p",
            "game-round-meta",
            cfg.title + " — Round " + (roundIdx + 1) + "/3 · Base n = " + rd.baseN + " (grows to 4n = " + targetN + ") · Deadline = " + deadline + " µs"
          );
          hdr.style.fontWeight = "700";
          hdr.style.margin = "0";
          var starText = "";
          for (var si = 0; si < 3; si++) starText += si < stars ? "★" : "☆";
          var starBadge = el("span", "chip chip-accent", "First-try stars: " + starText + " (" + stars + "/3)");
          topRow.append(hdr, starBadge);
          stage.appendChild(topRow);
          stage.appendChild(el("p", "", cfg.desc));

          var fastRow = el("label", "");
          fastRow.style.cssText = "display:inline-flex;align-items:center;gap:0.4rem;font-family:var(--font-mono);font-size:0.8rem;margin-bottom:0.45rem;";
          var fastCb = el("input", "");
          fastCb.type = "checkbox";
          fastRow.append(fastCb, el("span", "", "Fast clock playback"));
          stage.appendChild(fastRow);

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

            var barWrap = el("div", "");
            barWrap.style.cssText = "position:relative;height:22px;background:var(--surface);border:1px solid var(--border-strong);border-radius:4px;overflow:hidden;";
            var redline = el("div", "");
            redline.style.cssText = "position:absolute;top:0;bottom:0;left:80%;width:2px;background:var(--sem-error);z-index:2;";
            var fill = el("div", "");
            fill.style.cssText = "height:100%;width:0%;background:var(--sem-active);transition:width var(--viz-dur) ease, background-color var(--viz-dur) ease;";
            barWrap.append(fill, redline);

            var statRow = el("div", "");
            statRow.style.cssText = "display:flex;justify-content:space-between;font-family:var(--font-mono);font-size:0.78rem;margin-top:0.25rem;";
            var statusSpan = el("span", "", "Not run yet (check if this finishes <= " + deadline + " µs at 4n = " + targetN + ")");
            statRow.appendChild(statusSpan);

            card.append(barWrap, statRow);
            listWrap.appendChild(card);
            checkboxes.push(cb);
            bars.push(fill);
            badges.push(statusSpan);
          });

          stage.appendChild(listWrap);

          var btnRow = el("div", "btn-row");
          var bRun = el("button", "btn", "▶ Run Scaling Race (n → 2n → 4n)");
          var bNext = el("button", "btn btn-secondary", "Next Round →");
          var bRestart = el("button", "btn btn-ghost", "↺ Restart Level");
          bNext.hidden = true;
          bRun.type = "button";
          bNext.type = "button";
          bRestart.type = "button";
          bRestart.addEventListener("click", function () {
            clearTimer();
            roundIdx = 0;
            stars = 3;
            roundFailedFirst = [false, false, false];
            drawRound();
          });
          btnRow.append(bRun, bNext, bRestart);
          stage.appendChild(btnRow);

          var fb = el("div", "q-fb");
          fb.hidden = true;
          stage.appendChild(fb);

          bRun.addEventListener("click", function () {
            clearTimer();
            bRun.disabled = true;
            var stages = [rd.baseN, rd.baseN * 2, rd.baseN * 4];
            var stepDelay = fastCb.checked ? 20 : 420;
            var sIdx = 0;

            function showScaleStep() {
              var curN = stages[sIdx];
              var isFinal = sIdx === stages.length - 1;
              rd.routines.forEach(function (rt, i) {
                var ops = rt.opsFn(curN);
                var us = ops * cfg.usPerOp;
                var fits = us <= deadline;
                var pct = Math.min(100, Math.round((us / deadline) * 80));
                bars[i].style.width = Math.max(4, pct) + "%";
                bars[i].style.background = fits ? "var(--sem-done)" : "var(--sem-error)";
                badges[i].textContent =
                  (isFinal && !fits ? "▲ DROPPED OUT at n=" + curN : (fits ? "✓ n=" + curN : "▲ OVER at n=" + curN)) +
                  ": " + ops + " ops (" + us + " µs)";
                badges[i].style.color = fits ? "var(--sem-done)" : "var(--sem-error)";
              });

              if (!isFinal) {
                sIdx++;
                timerId = setTimeout(showScaleStep, stepDelay);
                return;
              }

              var allRight = true;
              var wrongCount = 0;
              rd.routines.forEach(function (rt, i) {
                var fitsFinal = rt.opsFn(targetN) * cfg.usPerOp <= deadline;
                if (checkboxes[i].checked !== fitsFinal) {
                  allRight = false;
                  wrongCount++;
                }
              });

              fb.hidden = false;
              if (allRight) {
                if (roundIdx === cfg.rounds.length - 1) {
                  fb.className = "q-fb ok";
                  fb.textContent = "✓ Level " + levelNum + " cleared with " + stars + "/3 first-try stars!";
                  onWin(stars);
                } else {
                  fb.className = "q-fb ok";
                  fb.textContent = "✓ Spot on! Your prediction held all the way to 4n = " + targetN + ".";
                  bNext.hidden = false;
                }
              } else {
                if (!roundFailedFirst[roundIdx]) {
                  roundFailedFirst[roundIdx] = true;
                  stars = Math.max(0, stars - 1);
                  var st2 = "";
                  for (var sj = 0; sj < 3; sj++) st2 += sj < stars ? "★" : "☆";
                  starBadge.textContent = "First-try stars: " + st2 + " (" + stars + "/3)";
                }
                fb.className = "q-fb bad";
                // Reset checkboxes visually back cleanly only after giving conceptual hint (no routine answer spoilers!)
                bars.forEach(function (b) { b.style.width = "0%"; });
                badges.forEach(function (bg) {
                  bg.textContent = "Try again: compute ops at 4n = " + targetN + " before running.";
                  bg.style.color = "var(--muted)";
                });
                fb.textContent =
                  "✕ " + wrongCount + " routine selection(s) missed the 4n = " + targetN + " outcome (first-try star lost). Hint: " + rd.hint;
                bRun.disabled = false;
              }
            }

            showScaleStep();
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
