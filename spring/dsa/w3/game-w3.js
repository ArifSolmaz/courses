/* ==========================================================================
   DSA Week 3 Game — "Calibration Duel" (Binary Search Number-Guessing Duel)
   - Mechanic IS binary search: student probes sorted calibration table slots
     against the computer's target within log2(n) par guesses.
   - Rejects illogical out-of-window probes with instant explanation and deducts
     first-try star (Rule 5: wrong/illogical moves lose!).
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
      title: "Level 1 (Untimed) · 15-Slot Thermistor Table (Par: 4 probes)",
      desc: "Target resistance is hidden inside a sorted 15-slot table (indices 0..14). Probe slots using binary search so you ALWAYS stay inside [low, high] and finish in <= 4 probes.",
      size: 15,
      par: 4,
      targetIdx: 11 // binary search path: 7 -> 11 (2 steps!) or edge within 4
    },
    2: {
      title: "Level 2 · 31-Slot Lookup Table (Par: 5 probes)",
      desc: "Sorted 31-slot table (0..30). Probing an index already eliminated as TOO LOW or TOO HIGH wastes a guess and costs a star!",
      size: 31,
      par: 5,
      targetIdx: 6 // path: 15 -> 7 -> 3 -> 5 -> 6 (5 probes!)
    },
    3: {
      title: "Level 3 · 63-Slot Full Range Duel (Par: 6 probes)",
      desc: "Sorted 63-slot calibration array (0..62). Find the target temperature slot in at most 6 probes without stepping outside [low, high].",
      size: 63,
      par: 6,
      targetIdx: 42 // path: 31 -> 47 -> 39 -> 43 -> 41 -> 42 (6 probes!)
    }
  };

  function mountAll() {
    if (!global.DSAGame) return;
    var hosts = document.querySelectorAll('[data-game="w3-duel"]');
    if (!hosts.length) return;
    hosts.forEach(function (host) {
      mountOne(host);
    });
  }

  function mountOne(host) {

    global.DSAGame.mount(host, {
      week: 3,
      id: "w3-duel",
      title: 'Game · "Calibration Duel" (Binary Search)',
      levels: [1, 2, 3],
      renderLevel: function (stage, levelNum, onWin) {
        var cfg = LEVELS[levelNum];
        var vals = [];
        for (var i = 0; i < cfg.size; i++) vals.push(100 + i * 15);
        var targetVal = vals[cfg.targetIdx];

        var low = 0;
        var high = cfg.size - 1;
        var guesses = 0;
        var stars = 3;
        var finished = false;

        stage.innerHTML = "";
        var hdrRow = el("div", "viz-head");
        var hdr = el("p", "", cfg.title + " · Find resistance " + targetVal + " Ω");
        hdr.style.fontWeight = "700";
        hdr.style.margin = "0";
        var starChip = el("span", "chip chip-accent", "Stars: ★★★ (3/3)");
        hdrRow.append(hdr, starChip);
        stage.appendChild(hdrRow);
        stage.appendChild(el("p", "", cfg.desc));

        var infoChip = el("p", "viz-stat", "Active range: low = 0, high = " + (cfg.size - 1) + " | Probes: 0 / " + cfg.par + " | Target: " + targetVal + " Ω");
        stage.appendChild(infoChip);

        var gridWrap = el("div", "");
        gridWrap.style.cssText = "display:flex;flex-wrap:wrap;gap:4px;margin:0.65rem 0;";
        var btns = [];

        function refreshGrid() {
          for (var i = 0; i < cfg.size; i++) {
            var b = btns[i];
            var inWindow = i >= low && i <= high;
            b.style.background = finished && i === cfg.targetIdx
              ? "var(--sem-done-bg)"
              : (inWindow ? "var(--surface)" : "var(--bg-soft)");
            b.style.borderColor = finished && i === cfg.targetIdx
              ? "var(--sem-done)"
              : (inWindow ? "var(--sem-active)" : "var(--border)");
            b.style.opacity = inWindow || (finished && i === cfg.targetIdx) ? "1" : "0.45";
          }
        }

        var fb = el("div", "q-fb");
        fb.hidden = true;

        function probeSlot(slot) {
          if (finished) return;
          if (slot < low || slot > high) {
            stars = Math.max(0, stars - 1);
            var st = "";
            for (var s = 0; s < 3; s++) st += s < stars ? "★" : "☆";
            starChip.textContent = "Stars: " + st + " (" + stars + "/3)";
            guesses++;
            fb.hidden = false;
            fb.className = "q-fb bad";
            fb.textContent = "✕ Wasted probe at [" + slot + "]: it was already outside active window [" + low + ", " + high + "]!";
            infoChip.textContent = "Active range: low = " + low + ", high = " + high + " | Probes: " + guesses + " / " + cfg.par + " | Target: " + targetVal + " Ω";
            return;
          }

          guesses++;
          var val = vals[slot];
          if (val === targetVal) {
            finished = true;
            refreshGrid();
            fb.hidden = false;
            if (guesses <= cfg.par) {
              fb.className = "q-fb ok";
              fb.textContent = "✓ Found " + targetVal + " Ω at index [" + slot + "] in " + guesses + " probe(s) (par " + cfg.par + ")! Stars: " + stars + "/3.";
              onWin(stars);
            } else {
              stars = 0;
              starChip.textContent = "Stars: ☆☆☆ (0/3)";
              fb.className = "q-fb bad";
              fb.textContent = "✕ Found [" + slot + "], but used " + guesses + " probes (over par " + cfg.par + "). Click Restart Duel to beat par with binary halving!";
            }
          } else if (val < targetVal) {
            low = slot + 1;
            fb.hidden = false;
            fb.className = "q-fb hint";
            fb.textContent = "Slot [" + slot + "] holds " + val + " Ω (TOO LOW for " + targetVal + " Ω) -> low becomes " + low + ".";
          } else {
            high = slot - 1;
            fb.hidden = false;
            fb.className = "q-fb hint";
            fb.textContent = "Slot [" + slot + "] holds " + val + " Ω (TOO HIGH for " + targetVal + " Ω) -> high becomes " + high + ".";
          }
          refreshGrid();
          infoChip.textContent = "Active range: low = " + low + ", high = " + high + " | Probes: " + guesses + " / " + cfg.par + " | Target: " + targetVal + " Ω";
          if (!finished && guesses >= cfg.par) {
            stars = 0;
            starChip.textContent = "Stars: ☆☆☆ (0/3)";
          }
        }

        for (var idx = 0; idx < cfg.size; idx++) {
          (function (slotIdx) {
            var btn = el("button", "", "[" + slotIdx + "]");
            btn.type = "button";
            btn.setAttribute("data-duel-slot", String(slotIdx));
            btn.style.cssText = "font-family:var(--font-mono);font-size:0.74rem;min-width:42px;min-height:32px;padding:2px 4px;border:1.5px solid var(--sem-active);border-radius:4px;cursor:pointer;color:var(--heading);background:var(--surface);";
            btn.addEventListener("click", function () { probeSlot(slotIdx); });
            btns.push(btn);
            gridWrap.appendChild(btn);
          })(idx);
        }

        var resetBtn = el("button", "btn btn-secondary", "↺ Restart Duel");
        resetBtn.type = "button";
        resetBtn.addEventListener("click", function () {
          low = 0;
          high = cfg.size - 1;
          guesses = 0;
          stars = 3;
          finished = false;
          starChip.textContent = "Stars: ★★★ (3/3)";
          fb.hidden = true;
          refreshGrid();
          infoChip.textContent = "Active range: low = 0, high = " + (cfg.size - 1) + " | Probes: 0 / " + cfg.par + " | Target: " + targetVal + " Ω";
        });

        stage.append(gridWrap, resetBtn, fb);
        refreshGrid();
      }
    });
  }

  if (typeof document !== "undefined") {
    document.addEventListener("DOMContentLoaded", mountAll);
  }
})(window);
