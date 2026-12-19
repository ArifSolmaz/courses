/* ==========================================================================
   DSA Week 8 Game — "Hash It" (Chaining, Linear Probing & Load-Factor Rehash)
   3 progressive levels with instant misconception feedback, 3-mistake loss,
   no time pressure, and localStorage score persistence.
   ========================================================================== */
(function (global) {
  "use strict";

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function svgEl(tag, attrs, text) {
    var n = document.createElementNS("http://www.w3.org/2000/svg", tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (attrs[k] != null) n.setAttribute(k, String(attrs[k]));
      });
    }
    if (text != null) n.textContent = text;
    return n;
  }

  function initHashGame(host) {
    var levels = [
      {
        title: "Level 1 · Chaining (m = 5)",
        mode: "chaining",
        cap: 5,
        keys: [13, 22, 18, 30, 27],
        prompt: "Compute bucket = key % 5 and click the target bucket!"
      },
      {
        title: "Level 2 · Chaining Collisions (m = 7)",
        mode: "chaining",
        cap: 7,
        keys: [14, 21, 9, 28, 35],
        prompt: "Compute bucket = key % 7 and stack colliding keys in the same chain!"
      },
      {
        title: "Level 3 (Extra) · Load Factor Rehash (m = 4 -> 8)",
        mode: "rehash",
        cap: 4,
        keys: [9, 14, 17, 22, 25],
        prompt: "Insert until inserting the next item would push α = (count + 1) / cap > 0.70 — then click Resize & Rehash (m = 8) FIRST!"
      }
    ];

    var lvIdx = 0;
    var cap = 5;
    var table = [];
    var kIdx = 0;
    var mistakes = 0;
    var done = false;

    host.innerHTML = "";
    host.classList.add("game-box");

    var head = el("div", "viz-head");
    head.appendChild(el("h3", "viz-title", "Game · Hash It! (Buckets, Collisions & Load Factor α)"));
    var stats = el("div", "viz-counters");
    head.appendChild(stats);
    host.appendChild(head);

    var rawLv = host.getAttribute("data-levels");
    var allowed = levels.map(function (_lv, idx) { return idx; });
    if (rawLv) {
      var parsed = rawLv.split(",").map(function (s) { return Number(s.trim()) - 1; }).filter(function (i) { return i >= 0 && i < levels.length; });
      if (parsed.length) allowed = parsed;
    }

    var lvlBar = el("div", "game-levels");
    var lvlBtns = [];
    levels.forEach(function (lv, idx) {
      var b = el("button", "", lv.title);
      b.type = "button";
      b.addEventListener("click", function () { startLevel(idx); });
      lvlBtns.push(b);
      if (allowed.indexOf(idx) !== -1) lvlBar.appendChild(b);
    });
    if (allowed.length === 1) {
      var chip = el("span", "chip chip-accent", "Challenge " + levels[allowed[0]].title + " (Optional)");
      lvlBar.innerHTML = "";
      lvlBar.appendChild(chip);
    }
    host.appendChild(lvlBar);

    var promptBar = el("p", "");
    promptBar.style.cssText = "margin:0.55rem 0 0.35rem;font-weight:700;";
    host.appendChild(promptBar);

    var stageWrap = el("div", "viz-stage");
    var svg = svgEl("svg", { viewBox: "0 0 600 220", role: "img", "aria-label": "Interactive hash table" });
    var htView = global.DSAViz.createHashTableView(svg, { x: 24, y: 36, rowH: 30, bucketW: 54, nodeW: 62, gapX: 18, slotStep: 78, alphaX: 420, alphaY: 18 });
    stageWrap.appendChild(svg);
    host.appendChild(stageWrap);

    var btnRow = el("div", "btn-row");
    btnRow.style.marginTop = "0.55rem";
    var bucketBtnsWrap = el("div", "btn-row");
    bucketBtnsWrap.style.marginTop = "0.35rem";
    host.appendChild(bucketBtnsWrap);

    var rehashBtn = el("button", "btn", "⚡ Resize & Rehash (cap × 2)");
    rehashBtn.type = "button";
    rehashBtn.setAttribute("data-action", "hash-rehash");
    rehashBtn.addEventListener("click", onRehash);
    var resetBtn = el("button", "btn btn-ghost", "↺ Reset Level");
    resetBtn.type = "button";
    resetBtn.addEventListener("click", function () { startLevel(lvIdx); });
    btnRow.append(rehashBtn, resetBtn);
    host.appendChild(btnRow);

    var fb = el("div", "q-fb hint");
    host.appendChild(fb);

    function currentKey() {
      var keys = levels[lvIdx].keys;
      return kIdx < keys.length ? keys[kIdx] : null;
    }

    function itemCount() {
      if (levels[lvIdx].mode === "probing") {
        return table.filter(function (x) { return x !== null; }).length;
      }
      return table.reduce(function (acc, c) { return acc + c.length; }, 0);
    }

    function needRehashNow() {
      if (levels[lvIdx].mode !== "rehash") return false;
      var k = currentKey();
      return k !== null && ((itemCount() + 1) / cap) > 0.7;
    }

    function expectedBucketFor(k) {
      var lv = levels[lvIdx];
      if (lv.mode !== "probing") return k % cap;
      var idx = k % cap;
      while (table[idx] !== null) idx = (idx + 1) % cap;
      return idx;
    }

    function rebuildButtons() {
      bucketBtnsWrap.innerHTML = "";
      for (var bi = 0; bi < cap; bi++) {
        (function (bIdx) {
          var b = el("button", "btn btn-secondary", "Slot / Bucket [" + bIdx + "]");
          b.type = "button";
          b.setAttribute("data-hash-bucket", String(bIdx));
          b.disabled = done;
          b.addEventListener("click", function () { onPickBucket(bIdx); });
          bucketBtnsWrap.appendChild(b);
        })(bi);
      }
    }

    function render() {
      var lv = levels[lvIdx];
      lvlBtns.forEach(function (b, idx) { b.setAttribute("aria-pressed", String(idx === lvIdx)); });
      rehashBtn.style.display = lv.mode === "rehash" ? "" : "none";
      rehashBtn.disabled = done;

      var cnt = itemCount();
      var ratio = cnt / cap;
      var incoming = currentKey();
      promptBar.textContent = incoming !== null
        ? ("Incoming key: " + incoming + "  —  " + lv.prompt)
        : "All keys placed cleanly!";

      stats.innerHTML = "";
      stats.append(
        el("span", "viz-stat", "Placed: " + kIdx + " / " + lv.keys.length),
        el("span", "viz-stat", "Capacity m = " + cap),
        el("span", "viz-stat", "α = " + cnt + "/" + cap + " (" + ratio.toFixed(2) + ")"),
        el("span", "viz-stat", "Mistakes: " + mistakes + " / 3")
      );

      if (lv.mode === "probing") {
        svg.setAttribute("viewBox", "0 0 600 150");
        htView.update({
          mode: "probing",
          buckets: table.slice(),
          alphaRatio: ratio,
          alphaOver: ratio > 0.7,
          alphaText: "alpha = " + cnt + "/" + cap + " (" + ratio.toFixed(2) + ")",
          hashBanner: incoming !== null ? ("Compute probe slot for key " + incoming + " (% " + cap + ")") : "Complete!"
        });
      } else {
        svg.setAttribute("viewBox", "0 0 600 " + (cap > 5 ? 280 : 210));
        htView.update({
          mode: "chaining",
          buckets: table.map(function (c) { return c.slice(); }),
          alphaRatio: lv.mode === "rehash" ? ratio : null,
          alphaOver: (cnt + (incoming !== null ? 1 : 0)) / cap > 0.7,
          alphaText: "alpha = " + cnt + "/" + cap + " (" + ratio.toFixed(2) + ")",
          hashBanner: incoming !== null ? ("Incoming key " + incoming + " -> mod " + cap) : "Complete!"
        });
      }
      rebuildButtons();
    }

    function recordMistake(msg) {
      mistakes += 1;
      if (mistakes >= 3) {
        done = true;
        fb.className = "q-fb bad";
        fb.textContent = "✕ Level failed (3 mistakes): " + msg + " Click Reset Level to retry.";
      } else {
        fb.className = "q-fb hint";
        fb.textContent = "✕ Mistake (" + mistakes + "/3): " + msg;
      }
      render();
    }

    function checkWin() {
      var lv = levels[lvIdx];
      if (kIdx >= lv.keys.length) {
        done = true;
        var stars = Math.max(1, 3 - mistakes);
        fb.className = "q-fb ok";
        fb.textContent = "✓ Level " + (lvIdx + 1) + " complete (" + stars + "/3 stars)! Load factor stayed controlled at α = " + (itemCount() / cap).toFixed(2) + ".";
        if (global.DSACore) global.DSACore.saveGameLevel(8, "w8-hash-it", lvIdx + 1, lv.keys.length);
      }
    }

    function onRehash() {
      if (done) return;
      if (!needRehashNow()) {
        recordMistake("Not yet! Next key keeps α = " + ((itemCount() + 1) / cap).toFixed(2) + " <= 0.70. Place the key first!");
        return;
      }
      var newCap = cap * 2;
      var newTbl = [];
      for (var z = 0; z < newCap; z++) newTbl.push([]);
      table.forEach(function (chain) {
        chain.forEach(function (item) {
          newTbl[item % newCap].push(item);
        });
      });
      cap = newCap;
      table = newTbl;
      fb.className = "q-fb ok";
      fb.textContent = "✓ Resized to m = " + cap + " and rehashed existing items! Now hash " + currentKey() + " % " + cap + ".";
      render();
    }

    function onPickBucket(picked) {
      if (done) return;
      var k = currentKey();
      if (k === null) return;
      if (needRehashNow()) {
        recordMistake("Inserting " + k + " now would push α = " + ((itemCount() + 1) / cap).toFixed(2) + " > 0.70! Click Resize & Rehash FIRST!");
        return;
      }
      var exp = expectedBucketFor(k);
      if (picked !== exp) {
        var home = k % cap;
        var hint = levels[lvIdx].mode === "probing"
          ? ("Home slot is " + k + " % " + cap + " = " + home + "; scan linearly modulo " + cap + " until the FIRST empty slot (" + exp + ").")
          : ("Hash is " + k + " % " + cap + " = " + exp + " (not " + picked + ").");
        recordMistake(hint);
        return;
      }
      if (levels[lvIdx].mode === "probing") table[picked] = k;
      else table[picked].push(k);
      kIdx += 1;
      fb.className = "q-fb hint";
      fb.textContent = "✓ Placed key " + k + " into slot [" + picked + "].";
      checkWin();
      render();
    }

    function startLevel(idx) {
      lvIdx = idx;
      var lv = levels[idx];
      cap = lv.cap;
      kIdx = 0;
      mistakes = 0;
      done = false;
      table = [];
      for (var z = 0; z < cap; z++) table.push(lv.mode === "probing" ? null : []);
      fb.className = "q-fb hint";
      fb.textContent = "Ready: hash key " + lv.keys[0] + " mod " + cap + ".";
      render();
    }

    startLevel(allowed[0]);
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll('[data-game="w8-hash-it"]').forEach(function (host) {
      initHashGame(host);
    });
  });
})(window);
