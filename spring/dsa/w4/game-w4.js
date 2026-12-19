/* ==========================================================================
   DSA Week 4 Game — "Sort by Hand"
   Mechanic IS the three sorting algorithms:
   - Level 1 (Untimed): Selection Sort (pick true min in [i..n-1] to place at i)
   - Level 2: Insertion Sort (shift a[j] right while > key, then drop key)
   - Level 3 (Extra): Bubble Sort (adjacent swap vs advance pass cursor j)
   Illegal moves explain the algorithm rule immediately and cost a star;
   3 mistakes lose the round (Rule 5).
   ========================================================================== */
(function (global) {
  "use strict";

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function starsText(s) {
    if (s <= 0) return "☆☆☆ (0/3)";
    var out = "";
    for (var k = 0; k < 3; k++) out += k < s ? "★" : "☆";
    return out + " (" + s + "/3)";
  }

  function mountAll() {
    if (!global.DSAGame) return;
    var hosts = document.querySelectorAll('[data-game="w4-sort-by-hand"]');
    if (!hosts.length) return;
    hosts.forEach(function (host) {
      mountOne(host);
    });
  }

  function mountOne(host) {

    global.DSAGame.mount(host, {
      week: 4,
      id: "w4-sort-by-hand",
      title: 'Game · "Sort by Hand" (Execute the Algorithm Strictly)',
      levels: [1, 2, 3],
      renderLevel: function (stage, levelNum, onWin) {
        stage.innerHTML = "";
        var stars = 3;
        var mistakes = 0;
        var done = false;
        var lost = false;

        var hdrRow = el("div", "viz-head");
        var titleEl = el("p", "", "");
        titleEl.style.fontWeight = "700";
        titleEl.style.margin = "0";
        var starChip = el("span", "chip chip-accent", "Stars: " + starsText(stars));
        hdrRow.append(titleEl, starChip);
        stage.appendChild(hdrRow);

        var descEl = el("p", "");
        stage.appendChild(descEl);

        var statusEl = el("p", "viz-stat", "");
        stage.appendChild(statusEl);

        var board = el("div", "");
        board.style.cssText = "display:flex;flex-wrap:wrap;gap:0.55rem;align-items:flex-end;margin:0.75rem 0;padding:0.75rem;background:var(--bg-soft);border:1px solid var(--border);border-radius:8px;min-height:110px;";
        stage.appendChild(board);

        var actionRow = el("div", "btn-row");
        stage.appendChild(actionRow);

        var fb = el("div", "q-fb");
        fb.hidden = true;
        stage.appendChild(fb);

        function showFb(ok, msg) {
          fb.hidden = false;
          fb.className = "q-fb " + (ok ? "ok" : "bad");
          fb.textContent = msg;
        }

        function penalize(reason) {
          mistakes += 1;
          stars = Math.max(0, 3 - mistakes);
          starChip.textContent = "Stars: " + starsText(stars);
          if (stars === 0) {
            lost = true;
            showFb(false, reason + " — 0 stars remaining! Level failed; click Reset Level to retry.");
          } else {
            showFb(false, reason + " (" + stars + " star" + (stars === 1 ? "" : "s") + " left)");
          }
        }

        function makeCrateCard(idx, val, stateCls, badgeText) {
          var card = el("button", "btn btn-secondary");
          card.type = "button";
          card.setAttribute("data-crate-idx", String(idx));
          card.style.cssText = "display:flex;flex-direction:column;align-items:center;justify-content:flex-end;min-width:62px;padding:0.5rem 0.45rem;border-radius:6px;";
          if (stateCls === "done") {
            card.style.background = "var(--sem-done-bg)";
            card.style.borderColor = "var(--sem-done)";
          } else if (stateCls === "active") {
            card.style.background = "var(--sem-active-bg)";
            card.style.borderColor = "var(--sem-active)";
          } else if (stateCls === "compare") {
            card.style.background = "var(--sem-compare-bg)";
            card.style.borderColor = "var(--sem-compare)";
          } else if (stateCls === "pivot") {
            card.style.background = "var(--sem-pivot-bg)";
            card.style.borderColor = "var(--sem-pivot)";
          }
          var bar = el("div", "");
          bar.style.cssText = "width:28px;border-radius:3px 3px 0 0;background:" +
            (stateCls === "done" ? "var(--sem-done)" : stateCls === "compare" ? "var(--sem-compare)" : stateCls === "pivot" ? "var(--sem-pivot)" : "var(--sem-active)") +
            ";height:" + Math.max(14, Math.round(val * 1.15)) + "px;margin-bottom:0.35rem;";
          var lbl = el("strong", "", String(val));
          lbl.style.fontFamily = "var(--font-mono)";
          var sub = el("span", "", badgeText || "[" + idx + "]");
          sub.style.cssText = "font-size:0.75rem;color:var(--dim);font-family:var(--font-mono);";
          card.append(bar, lbl, sub);
          return card;
        }

        function addResetBtn() {
          var resetBtn = el("button", "btn btn-ghost", "↺ Reset Level");
          resetBtn.type = "button";
          resetBtn.addEventListener("click", function () {
            renderGame();
          });
          actionRow.appendChild(resetBtn);
        }

        function renderGame() {
          if (levelNum === 1) runSelectionLevel();
          else if (levelNum === 2) runInsertionLevel();
          else runBubbleLevel();
        }

        /* ----- LEVEL 1: BUBBLE SORT ----- */
        function runBubbleLevel() {
          var arr = [36, 14, 28, 19];
          var n = arr.length;
          var p = 0;
          var j = 0;
          var swappedInPass = false;
          var ops = 0;
          stars = 3;
          mistakes = 0;
          done = false;
          lost = false;
          starChip.textContent = "Stars: " + starsText(stars);
          fb.hidden = true;

          titleEl.textContent = "Level 3 (Extra) · Bubble Sort on 4 Crates";
          descEl.textContent = "Inspect the highlighted adjacent pair [j] and [j+1]. Swap them ONLY when arr[j] > arr[j+1]; otherwise click Keep Order.";

          function drawBubble() {
            board.innerHTML = "";
            actionRow.innerHTML = "";
            var sortedFrom = done ? 0 : n - p;
            statusEl.textContent = done
              ? "Sorted! [" + arr.join(", ") + "] in " + ops + " decisions."
              : "Pass p=" + p + ", cursor j=" + j + " (comparing [" + j + "]=" + arr[j] + " and [" + (j + 1) + "]=" + arr[j + 1] + ") | Moves: " + ops;

            for (var k = 0; k < n; k++) {
              var st = k >= sortedFrom ? "done" : (!done && (k === j || k === j + 1) ? "compare" : "neutral");
              var bdg = "[" + k + "]" + (!done && k === j ? " j" : !done && k === j + 1 ? " j+1" : "");
              var c = makeCrateCard(k, arr[k], st, bdg);
              c.disabled = true;
              board.appendChild(c);
            }

            if (!done && !lost) {
              var btnSwap = el("button", "btn", "⇄ Swap [" + j + "] & [" + (j + 1) + "]");
              btnSwap.type = "button";
              btnSwap.setAttribute("data-action", "bubble-swap");
              btnSwap.addEventListener("click", function () {
                if (done || lost) return;
                if (arr[j] <= arr[j + 1]) {
                  penalize("Illegal Bubble swap: arr[" + j + "] (" + arr[j] + ") <= arr[" + (j + 1) + "] (" + arr[j + 1] + "), so swapping breaks stability/order");
                  if (lost) drawBubble();
                  return;
                }
                var t = arr[j]; arr[j] = arr[j + 1]; arr[j + 1] = t;
                swappedInPass = true;
                ops += 1;
                showFb(true, "Swapped " + arr[j + 1] + " right past " + arr[j] + "!");
                advanceBubble();
              });

              var btnKeep = el("button", "btn btn-secondary", "→ Keep Order");
              btnKeep.type = "button";
              btnKeep.setAttribute("data-action", "bubble-keep");
              btnKeep.addEventListener("click", function () {
                if (done || lost) return;
                if (arr[j] > arr[j + 1]) {
                  penalize("Wait! arr[" + j + "] (" + arr[j] + ") > arr[" + (j + 1) + "] (" + arr[j + 1] + ") — Bubble Sort MUST swap this out-of-order pair");
                  if (lost) drawBubble();
                  return;
                }
                ops += 1;
                showFb(true, arr[j] + " <= " + arr[j + 1] + ": kept order and stepped right.");
                advanceBubble();
              });
              actionRow.append(btnSwap, btnKeep);
            }
            addResetBtn();
          }

          function advanceBubble() {
            j += 1;
            if (j >= n - 1 - p) {
              if (!swappedInPass || p + 1 >= n - 1) {
                done = true;
                drawBubble();
                showFb(true, "Level 3 complete! Bubble Sort locked every crate into [" + arr.join(", ") + "].");
                onWin(stars);
                return;
              }
              p += 1;
              j = 0;
              swappedInPass = false;
            }
            drawBubble();
          }

          drawBubble();
        }

        /* ----- LEVEL 2: SELECTION SORT ----- */
        function runSelectionLevel() {
          var arr = [44, 19, 32, 11, 26];
          var n = arr.length;
          var i = 0;
          var swaps = 0;
          stars = 3;
          mistakes = 0;
          done = false;
          lost = false;
          starChip.textContent = "Stars: " + starsText(stars);
          fb.hidden = true;

          titleEl.textContent = "Level 1 (Untimed) · Selection Sort on 5 Crates";
          descEl.textContent = "For each pass i = 0.." + (n - 2) + ", click the crate holding the MINIMUM value in the unsorted suffix [i.." + (n - 1) + "] to swap it into slot [i].";

          function drawSelection() {
            board.innerHTML = "";
            actionRow.innerHTML = "";
            var doneEnd = done ? n : i;
            statusEl.textContent = done
              ? "Sorted! [" + arr.join(", ") + "] with " + swaps + " pass swaps."
              : "Pass i=" + i + ": click the minimum in [" + i + ".." + (n - 1) + "] to place into slot [" + i + "].";

            for (var k = 0; k < n; k++) {
              var st = k < doneEnd ? "done" : (k === i ? "active" : "neutral");
              var bdg = "[" + k + "]" + (!done && k === i ? " i" : "");
              var c = makeCrateCard(k, arr[k], st, bdg);
              if (done || lost || k < i) c.disabled = true;
              (function (slot) {
                c.addEventListener("click", function () {
                  if (done || lost || slot < i) return;
                  var trueMin = i;
                  for (var q = i + 1; q < n; q++) {
                    if (arr[q] < arr[trueMin]) trueMin = q;
                  }
                  if (arr[slot] !== arr[trueMin] || slot !== trueMin) {
                    penalize("Not the minimum! Slot [" + slot + "] is " + arr[slot] + ", while the smallest in [" + i + ".." + (n - 1) + "] is " + arr[trueMin] + " at [" + trueMin + "]");
                    if (lost) drawSelection();
                    return;
                  }
                  var t = arr[i]; arr[i] = arr[slot]; arr[slot] = t;
                  swaps += 1;
                  showFb(true, "Placed minimum " + arr[i] + " into locked slot [" + i + "]!");
                  i += 1;
                  if (i >= n - 1) {
                    done = true;
                    drawSelection();
                    showFb(true, "Level 1 complete! Selection Sort finished in " + swaps + " swaps: [" + arr.join(", ") + "].");
                    onWin(stars);
                    return;
                  }
                  drawSelection();
                });
              })(k);
              board.appendChild(c);
            }
            addResetBtn();
          }

          drawSelection();
        }

        /* ----- LEVEL 3: INSERTION SORT ----- */
        function runInsertionLevel() {
          var arr = [30, 15, 25, 10, 20];
          var n = arr.length;
          var i = 1;
          var key = arr[1];
          var j = 0;
          var gap = 1;
          var writes = 0;
          stars = 3;
          mistakes = 0;
          done = false;
          lost = false;
          starChip.textContent = "Stars: " + starsText(stars);
          fb.hidden = true;

          titleEl.textContent = "Level 2 · Insertion Sort on 5 Crates";
          descEl.textContent = "key = arr[i] is lifted out! While j >= 0 and arr[j] > key, shift arr[j] right into the gap; otherwise drop key into [j+1].";

          function drawInsertion() {
            board.innerHTML = "";
            actionRow.innerHTML = "";
            statusEl.textContent = done
              ? "Sorted! [" + arr.join(", ") + "] in " + writes + " writes."
              : "i=" + i + ", key=" + key + ", j=" + j + " | Prefix [0.." + (i - 1) + "] sorted | Writes: " + writes;

            for (var k = 0; k < n; k++) {
              var isGap = !done && k === gap;
              var st = done ? "done" : (isGap ? "pivot" : (k < i ? (k === j ? "compare" : "done") : "neutral"));
              var valTxt = isGap ? "_" : arr[k];
              var bdg = "[" + k + "]" + (isGap ? " gap" : (!done && k === j ? " j" : ""));
              var c = el("div", "card");
              c.style.cssText = "display:flex;flex-direction:column;align-items:center;justify-content:flex-end;min-width:62px;padding:0.5rem 0.45rem;border-radius:6px;border:2px solid " +
                (st === "done" ? "var(--sem-done)" : st === "compare" ? "var(--sem-compare)" : st === "pivot" ? "var(--sem-pivot)" : "var(--border)") +
                ";background:" +
                (st === "done" ? "var(--sem-done-bg)" : st === "compare" ? "var(--sem-compare-bg)" : st === "pivot" ? "var(--sem-pivot-bg)" : "var(--surface)") + ";";
              var bar = el("div", "");
              bar.style.cssText = "width:28px;border-radius:3px 3px 0 0;background:" +
                (isGap ? "transparent" : (st === "done" ? "var(--sem-done)" : st === "compare" ? "var(--sem-compare)" : "var(--sem-active)")) +
                ";height:" + (isGap ? 14 : Math.max(14, Math.round(arr[k] * 1.15))) + "px;margin-bottom:0.35rem;";
              var lbl = el("strong", "", String(valTxt));
              lbl.style.fontFamily = "var(--font-mono)";
              var sub = el("span", "", bdg);
              sub.style.cssText = "font-size:0.75rem;color:var(--dim);font-family:var(--font-mono);";
              c.append(bar, lbl, sub);
              board.appendChild(c);
            }

            if (!done) {
              var keyBox = el("div", "card");
              keyBox.style.cssText = "margin-left:auto;padding:0.5rem 0.75rem;border:2px solid var(--sem-pivot);background:var(--sem-pivot-bg);border-radius:6px;";
              keyBox.innerHTML = "<div style='font-size:0.75rem;font-family:var(--font-mono);color:var(--sem-pivot);font-weight:700'>HELD KEY</div><div style='font-size:1.15rem;font-family:var(--font-mono);font-weight:700'>" + key + "</div>";
              board.appendChild(keyBox);
            }

            if (!done && !lost) {
              var shouldShift = j >= 0 && arr[j] > key;
              var btnShift = el("button", "btn", "⇒ Shift arr[" + Math.max(0, j) + "] Right");
              btnShift.type = "button";
              btnShift.setAttribute("data-action", "ins-shift");
              btnShift.addEventListener("click", function () {
                if (done || lost) return;
                if (!shouldShift) {
                  penalize(j < 0 ? "Cannot shift: j = -1 (reached left wall)! Drop key into [0]" : "Illegal shift: arr[" + j + "] (" + arr[j] + ") <= key (" + key + "), so key belongs in gap [" + (j + 1) + "]");
                  if (lost) drawInsertion();
                  return;
                }
                arr[j + 1] = arr[j];
                writes += 1;
                gap = j;
                j -= 1;
                showFb(true, "Shifted " + arr[gap + 1] + " right into [" + (gap + 1) + "].");
                drawInsertion();
              });

              var btnDrop = el("button", "btn btn-secondary", "↓ Drop key=" + key + " into [" + (j + 1) + "]");
              btnDrop.type = "button";
              btnDrop.setAttribute("data-action", "ins-drop");
              btnDrop.addEventListener("click", function () {
                if (done || lost) return;
                if (shouldShift) {
                  penalize("Too early to drop! arr[" + j + "] (" + arr[j] + ") > key (" + key + "), so you MUST shift " + arr[j] + " right first");
                  if (lost) drawInsertion();
                  return;
                }
                arr[j + 1] = key;
                writes += 1;
                showFb(true, "Inserted key=" + key + " at slot [" + (j + 1) + "].");
                i += 1;
                if (i >= n) {
                  done = true;
                  drawInsertion();
                  showFb(true, "Level 2 complete! Insertion Sort sorted [" + arr.join(", ") + "] in " + writes + " writes.");
                  onWin(stars);
                  return;
                }
                key = arr[i];
                j = i - 1;
                gap = i;
                drawInsertion();
              });
              actionRow.append(btnShift, btnDrop);
            }
            addResetBtn();
          }

          drawInsertion();
        }

        renderGame();
      }
    });
  }

  if (typeof global.document !== "undefined") {
    global.document.addEventListener("DOMContentLoaded", mountAll);
  }
})(typeof window !== "undefined" ? window : globalThis);
