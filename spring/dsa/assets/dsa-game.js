/* ==========================================================================
   DSA Game Shell — Shared 3-Level Algorithmic Game Wrapper
   Level 1 is always untimed; tracks moves, par, wrong-move feedback, and
   saves wins locally via DSACore.
   ========================================================================== */
(function (global) {
  "use strict";

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function mount(host, spec) {
    if (!host || !spec) return null;
    host.innerHTML = "";
    host.className = "game-shell";

    var bar = el("div", "game-bar");
    bar.appendChild(el("h3", "viz-title", spec.title));

    var lvWrap = el("div", "game-levels");
    var statusChip = el("span", "chip chip-accent", "Level 1 (Untimed)");
    bar.append(lvWrap, statusChip);
    host.appendChild(bar);

    var stage = el("div", "");
    host.appendChild(stage);

    var currentLevel = 1;
    var buttons = [];

    function selectLevel(lv) {
      currentLevel = lv;
      buttons.forEach(function (b, i) {
        b.setAttribute("aria-pressed", String(i + 1 === lv));
      });
      statusChip.textContent = lv === 1 ? "Level 1 (Untimed)" : "Level " + lv;
      spec.renderLevel(stage, lv, function onWin(moves) {
        if (global.DSACore) {
          global.DSACore.saveGameLevel(spec.week, spec.id, lv, moves);
        }
        statusChip.textContent = "✓ Level " + lv + " solved (" + moves + " steps)";
      });
    }

    (spec.levels || [1, 2, 3]).forEach(function (lv, idx) {
      var label = idx === 0 ? "Level 1 (Untimed)" : "Level " + (idx + 1);
      var btn = el("button", "", label);
      btn.type = "button";
      btn.addEventListener("click", function () { selectLevel(idx + 1); });
      buttons.push(btn);
      lvWrap.appendChild(btn);
    });

    selectLevel(1);
    return { selectLevel: selectLevel };
  }

  global.DSAGame = { mount: mount };
})(window);
