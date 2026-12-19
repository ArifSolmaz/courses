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

    var allLevels = (spec.levels || [1, 2, 3]).slice();
    var lvAttr = (host.getAttribute("data-levels") || "").trim();
    var shownLevels = allLevels;
    if (lvAttr) {
      var wanted = lvAttr.split(",").map(function (s) { return Number(s.trim()); }).filter(Boolean);
      var f = allLevels.filter(function (lv) { return wanted.indexOf(lv) !== -1; });
      if (f.length) shownLevels = f;
    }

    var currentLevel = shownLevels[0];
    var buttons = [];

    function selectLevel(lv) {
      currentLevel = lv;
      buttons.forEach(function (b) {
        b.setAttribute("aria-pressed", String(Number(b.getAttribute("data-lv")) === lv));
      });
      statusChip.textContent = lv === 1 ? "Level 1 (Untimed)" : (lv === 3 ? "Challenge Level 3" : "Level " + lv);
      spec.renderLevel(stage, lv, function onWin(moves) {
        if (global.DSACore) {
          global.DSACore.saveGameLevel(spec.week, spec.id, lv, moves);
        }
        statusChip.textContent = "✓ Level " + lv + " solved (" + moves + " steps)";
      });
    }

    if (shownLevels.length > 1) {
      shownLevels.forEach(function (lv) {
        var label = lv === 1 ? "Level 1 (Untimed)" : "Level " + lv;
        var btn = el("button", "", label);
        btn.type = "button";
        btn.setAttribute("data-lv", String(lv));
        btn.addEventListener("click", function () { selectLevel(lv); });
        buttons.push(btn);
        lvWrap.appendChild(btn);
      });
    } else {
      var soleBadge = el("span", "chip", "Challenge Level " + shownLevels[0] + " (Optional)");
      lvWrap.appendChild(soleBadge);
    }

    selectLevel(shownLevels[0]);
    return { selectLevel: selectLevel };
  }

  global.DSAGame = { mount: mount };
})(window);
