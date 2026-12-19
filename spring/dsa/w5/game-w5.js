/* ==========================================================================
   DSA Week 5 Game — "Train Shunting" (LIFO Siding Rail Yard)
   Mechanic IS a LIFO stack:
   - Input wagons arrive strictly in order [1, 2, ...].
   - You can Push the front input wagon onto the LIFO Siding stack,
     Send the front input wagon Direct to Output, or Pop the TOP of Siding.
   - Sending or popping the wrong wagon for the next target slot costs a star;
     3 mistakes lose the level cleanly (Rule 5).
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

  var LEVELS = {
    1: {
      title: "Level 1 (Untimed) · 3-Wagon Siding Puzzle",
      input: [1, 2, 3],
      target: [2, 1, 3],
      hint: "Target starts with 2, so hold 1 on the siding while 2 passes!"
    },
    2: {
      title: "Level 2 · 4-Wagon CNC Feed Sequencing",
      input: [1, 2, 3, 4],
      target: [2, 4, 3, 1],
      hint: "Keep 1 and 3 on the siding as 2 and 4 leave cleanly."
    },
    3: {
      title: "Level 3 · 5-Wagon Stacked Deadlock Trap",
      input: [1, 2, 3, 4, 5],
      target: [3, 2, 5, 4, 1],
      hint: "Never push a wagon you already need before an earlier wagon is buried beneath!"
    }
  };

  function mountAll() {
    if (!global.DSAGame) return;
    var hosts = document.querySelectorAll('[data-game="w5-train-shunting"]');
    if (!hosts.length) return;
    hosts.forEach(function (host) {
      mountOne(host);
    });
  }

  function mountOne(host) {

    global.DSAGame.mount(host, {
      week: 5,
      id: "w5-train-shunting",
      title: 'Game · "Train Shunting" (LIFO Siding Yard)',
      levels: [1, 2, 3],
      renderLevel: function (stage, levelNum, onWin) {
        var cfg = LEVELS[levelNum];
        var inputTrack = [];
        var siding = [];
        var outputTrack = [];
        var ops = 0;
        var mistakes = 0;
        var stars = 3;
        var done = false;
        var lost = false;

        stage.innerHTML = "";
        var hdrRow = el("div", "viz-head");
        var titleEl = el("p", "", cfg.title);
        titleEl.style.fontWeight = "700";
        titleEl.style.margin = "0";
        var starChip = el("span", "chip chip-accent", "Stars: " + starsText(stars));
        hdrRow.append(titleEl, starChip);
        stage.appendChild(hdrRow);

        var descEl = el("p", "", "Target output order (left to right): [" + cfg.target.join(", ") + "]. " + cfg.hint);
        stage.appendChild(descEl);

        var statusEl = el("p", "viz-stat", "");
        stage.appendChild(statusEl);

        var yard = el("div", "grid-3");
        yard.style.margin = "0.65rem 0";
        stage.appendChild(yard);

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
            showFb(false, reason + " — 0 stars remaining! Level failed; click Reset Level.");
          } else {
            showFb(false, reason + " (" + stars + " star" + (stars === 1 ? "" : "s") + " left)");
          }
          draw();
        }

        function renderTrackCard(titleText, list, accentCss, emptyText) {
          var box = el("div", "card");
          box.style.cssText = "padding:0.65rem;background:var(--bg-soft);border-color:" + accentCss;
          var h = el("div", "", titleText);
          h.style.cssText = "font-size:0.82rem;font-weight:700;font-family:var(--font-mono);margin-bottom:0.45rem;";
          box.appendChild(h);
          var wrap = el("div", "");
          wrap.style.cssText = "display:flex;flex-wrap:wrap;gap:6px;min-height:36px;align-items:center;";
          if (!list.length) {
            var em = el("span", "", emptyText);
            em.style.cssText = "font-size:0.85rem;color:var(--dim);font-family:var(--font-mono);";
            wrap.appendChild(em);
          } else {
            list.forEach(function (w, idx) {
              var pill = el("span", "chip", "W" + w);
              pill.style.fontFamily = "var(--font-mono)";
              pill.style.fontWeight = "700";
              if ((titleText.indexOf("Input") !== -1 && idx === 0) || (titleText.indexOf("Siding") !== -1 && idx === list.length - 1)) {
                pill.classList.add("chip-accent");
              }
              wrap.appendChild(pill);
            });
          }
          box.appendChild(wrap);
          return box;
        }

        function resetState() {
          inputTrack = cfg.input.slice();
          siding = [];
          outputTrack = [];
          ops = 0;
          mistakes = 0;
          stars = 3;
          done = false;
          lost = false;
          starChip.textContent = "Stars: " + starsText(stars);
          fb.hidden = true;
          draw();
        }

        function checkWin() {
          if (outputTrack.length === cfg.target.length) {
            done = true;
            showFb(true, "Level " + levelNum + " complete! Output [" + outputTrack.join(", ") + "] delivered cleanly in " + ops + " steps.");
            onWin(stars);
            draw();
            return true;
          }
          return false;
        }

        function draw() {
          var nextNeed = outputTrack.length < cfg.target.length ? cfg.target[outputTrack.length] : null;
          statusEl.textContent = done
            ? "Delivered target sequence [" + outputTrack.join(", ") + "]! Moves: " + ops
            : "Next needed output wagon: W" + nextNeed + " | Moves: " + ops;

          yard.innerHTML = "";
          yard.appendChild(renderTrackCard("1. Input Track (Front=left)", inputTrack, "var(--border-strong)", "(none left)"));
          yard.appendChild(renderTrackCard("2. LIFO Siding (Top=right)", siding, "var(--sem-pivot)", "(empty siding)"));
          yard.appendChild(renderTrackCard("3. Output vs Target [" + cfg.target.join(",") + "]", outputTrack, done ? "var(--sem-done)" : "var(--sem-active)", "(no output yet)"));

          actionRow.innerHTML = "";
          if (!done && !lost) {
            var bPush = el("button", "btn btn-secondary", "↓ Push Input → Siding");
            bPush.type = "button";
            bPush.setAttribute("data-action", "shunt-push");
            bPush.disabled = inputTrack.length === 0;
            bPush.addEventListener("click", function () {
              if (done || lost || inputTrack.length === 0) return;
              var w = inputTrack.shift();
              siding.push(w);
              ops += 1;
              showFb(true, "Pushed W" + w + " onto the LIFO siding stack.");
              draw();
            });

            var bDirect = el("button", "btn", "→ Send Input Direct");
            bDirect.type = "button";
            bDirect.setAttribute("data-action", "shunt-direct");
            bDirect.disabled = inputTrack.length === 0;
            bDirect.addEventListener("click", function () {
              if (done || lost || inputTrack.length === 0) return;
              var w = inputTrack[0];
              if (w !== nextNeed) {
                penalize("Wrong output! Front input is W" + w + ", but target slot requires W" + nextNeed + " (push W" + w + " to siding or pop siding top first)");
                return;
              }
              inputTrack.shift();
              outputTrack.push(w);
              ops += 1;
              showFb(true, "Sent W" + w + " straight to output.");
              if (!checkWin()) draw();
            });

            var bPop = el("button", "btn btn-secondary", "↑ Pop Siding → Output");
            bPop.type = "button";
            bPop.setAttribute("data-action", "shunt-pop");
            bPop.disabled = siding.length === 0;
            bPop.addEventListener("click", function () {
              if (done || lost || siding.length === 0) return;
              var topW = siding[siding.length - 1];
              if (topW !== nextNeed) {
                penalize("Wrong LIFO pop! Siding top is W" + topW + ", but target slot requires W" + nextNeed);
                return;
              }
              siding.pop();
              outputTrack.push(topW);
              ops += 1;
              showFb(true, "Popped W" + topW + " from top of siding to output.");
              if (!checkWin()) draw();
            });

            actionRow.append(bPush, bDirect, bPop);
          }

          var bReset = el("button", "btn btn-ghost", "↺ Reset Level");
          bReset.type = "button";
          bReset.addEventListener("click", resetState);
          actionRow.appendChild(bReset);
        }

        resetState();
      }
    });
  }

  if (typeof global.document !== "undefined") {
    global.document.addEventListener("DOMContentLoaded", mountAll);
  }
})(typeof window !== "undefined" ? window : globalThis);
