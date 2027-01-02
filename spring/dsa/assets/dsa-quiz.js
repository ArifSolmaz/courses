/* ==========================================================================
   DSA Quiz Engine — Draws 10 Questions from External Data Bank (file:// safe)
   - Shuffles options on every draw while preserving per-option misconceptions.
   - Two-stage feedback: first wrong attempt gives a hint (not the answer);
     second wrong attempt (or "Show explanation") reveals the worked answer.
   - Whitespace-insensitive output comparison ([10,99,30] == [10, 99, 30]).
   ========================================================================== */
(function (global) {
  "use strict";

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  function shuffle(arr) {
    var copy = arr.slice();
    for (var i = copy.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = copy[i];
      copy[i] = copy[j];
      copy[j] = t;
    }
    return copy;
  }

  function drawQuestions(bank, count, prevIds) {
    var fresh = bank.filter(function (q) { return prevIds.indexOf(q.id) === -1; });
    var rest = bank.filter(function (q) { return prevIds.indexOf(q.id) !== -1; });
    return shuffle(fresh).concat(shuffle(rest)).slice(0, Math.min(count, bank.length));
  }

  function normOutput(s) {
    return String(s == null ? "" : s)
      .trim()
      .replace(/\s+/g, " ")
      .replace(/\s*([,\[\]()])\s*/g, "$1");
  }

  function formatText(node, text) {
    node.textContent = "";
    String(text).split(/(`[^`]+`)/g).forEach(function (part, i) {
      node.appendChild(i % 2 ? el("code", "", part.slice(1, -1)) : document.createTextNode(part));
    });
    return node;
  }

  function mount(host, opts) {
    if (!host) return;
    var rawBank = opts.bank || [];
    var bank = rawBank;
    if (opts.filter === "core") {
      bank = rawBank.filter(function (q) { return !q.extra; });
    } else if (opts.filter === "extra") {
      bank = rawBank.filter(function (q) { return Boolean(q.extra); });
    }
    var weekNum = opts.week || 1;
    var count = opts.count || 6;
    var lastIds = [];

    function renderSet() {
      var currentSet = drawQuestions(bank, count, lastIds);
      lastIds = currentSet.map(function (q) { return q.id; });
      host.innerHTML = "";
      host.className = "quiz-wrap";

      var head = el("div", "quiz-head");
      head.appendChild(
        el("h3", "", opts.title || ("Practice Quiz (" + currentSet.length + " drawn from " + bank.length + "-question bank)"))
      );
      if (!opts.hideRedraw) {
        var redrawBtn = el("button", "btn btn-secondary", "↻ New " + currentSet.length + "-question set");
        redrawBtn.type = "button";
        redrawBtn.addEventListener("click", renderSet);
        head.appendChild(redrawBtn);
      }
      host.appendChild(head);

      var listEl = el("div", "");
      host.appendChild(listEl);

      var checkers = [];

      currentSet.forEach(function (q, idx) {
        var card = el("article", "q-card");
        card.setAttribute("data-qid", q.id);
        card.appendChild(
          el("div", "q-meta", "Q" + (idx + 1) + " · Week " + q.week + " · " + q.clo + " · " + q.difficulty + " · " + q.type.toUpperCase())
        );
        var prompt = formatText(el("p", ""), q.prompt);
        prompt.style.fontWeight = "600";
        card.appendChild(prompt);

        if (q.code) {
          var pre = el("pre", "");
          pre.appendChild(el("code", "", q.code));
          card.appendChild(pre);
        }

        var getAnswer;
        var optEntries = null;
        if (q.options && (q.type === "mcq" || q.type === "bug" || q.type === "trace")) {
          optEntries = shuffle(q.options.map(function (label, origIdx) {
            return { label: label, origIdx: origIdx };
          }));
          var optsWrap = el("div", "q-opts");
          optEntries.forEach(function (entry, dispIdx) {
            var lab = el("label", "q-opt");
            var radio = el("input", "");
            radio.type = "radio";
            radio.name = "q_" + q.id + "_" + idx;
            radio.value = String(entry.origIdx);
            lab.append(radio, formatText(el("span", ""), entry.label));
            optsWrap.appendChild(lab);
          });
          card.appendChild(optsWrap);
          getAnswer = function () {
            var checked = card.querySelector('input[type="radio"]:checked');
            return checked ? Number(checked.value) : null;
          };
        } else if (q.type === "order") {
          var items = shuffle((q.items || []).slice());
          var orderList = el("div", "q-opts");
          function drawOrder() {
            orderList.innerHTML = "";
            items.forEach(function (itemText, pos) {
              var row = el("div", "q-order-item");
              row.appendChild(formatText(el("span", ""), (pos + 1) + ". " + itemText));
              var btns = el("div", "q-order-btns");
              var up = el("button", "", "↑");
              up.type = "button";
              up.setAttribute("aria-label", "Move item up");
              up.disabled = pos === 0;
              up.addEventListener("click", function () {
                var tmp = items[pos - 1]; items[pos - 1] = items[pos]; items[pos] = tmp;
                drawOrder();
              });
              var dn = el("button", "", "↓");
              dn.type = "button";
              dn.setAttribute("aria-label", "Move item down");
              dn.disabled = pos === items.length - 1;
              dn.addEventListener("click", function () {
                var tmp = items[pos + 1]; items[pos + 1] = items[pos]; items[pos] = tmp;
                drawOrder();
              });
              btns.append(up, dn);
              row.appendChild(btns);
              orderList.appendChild(row);
            });
          }
          drawOrder();
          card.appendChild(orderList);
          getAnswer = function () { return items.slice(); };
        } else {
          var inEl = el(q.type === "numeric" ? "input" : "textarea", "");
          if (inEl.tagName === "TEXTAREA") inEl.rows = 3;
          inEl.placeholder = q.placeholder || (q.type === "numeric" ? "Enter number" : "Enter exact output");
          inEl.style.cssText = "width:100%;padding:0.55rem;border:1px solid var(--border-strong);border-radius:6px;background:var(--surface);color:var(--text);font-family:var(--font-mono);margin:0.4rem 0;";
          inEl.setAttribute("aria-label", "Answer for question " + (idx + 1));
          card.appendChild(inEl);
          getAnswer = function () { return inEl.value; };
        }

        var btnRow = el("div", "btn-row");
        btnRow.style.marginTop = "0.4rem";
        var checkBtn = el("button", "btn btn-secondary", "Check");
        checkBtn.type = "button";
        var revealBtn = el("button", "btn btn-ghost", "Show explanation");
        revealBtn.type = "button";
        revealBtn.hidden = true;
        btnRow.append(checkBtn, revealBtn);

        var fb = el("div", "q-fb");
        fb.hidden = true;
        var wrongAttempts = 0;

        revealBtn.addEventListener("click", function () {
          fb.hidden = false;
          fb.className = "q-fb bad";
          formatText(fb, "Explanation: " + (q.explain || ""));
        });

        function evaluate() {
          var ans = getAnswer();
          if (ans === null || (typeof ans === "string" && ans.trim() === "")) {
            fb.hidden = false;
            fb.className = "q-fb hint";
            fb.textContent = "? Please enter or select an answer first.";
            return false;
          }

          var ok = false;
          var hintMsg = q.hint || "Trace line by line and try once more.";
          if (typeof q.answer === "number" && q.options) {
            ok = Number(ans) === q.answer;
            if (!ok && q.misconceptions && q.misconceptions[String(ans)]) {
              hintMsg = q.misconceptions[String(ans)];
            }
          } else if (q.type === "numeric") {
            var num = Number(String(ans).trim());
            ok = isFinite(num) && Math.abs(num - Number(q.answer)) <= (q.tolerance || 1e-6);
          } else if (q.type === "order") {
            var expOrder = (Array.isArray(q.answer) && typeof q.answer[0] === "number" && q.items)
              ? q.answer.map(function (idx) { return q.items[idx]; })
              : q.answer;
            ok = JSON.stringify(ans) === JSON.stringify(expOrder);
          } else {
            var expected = Array.isArray(q.answer) ? q.answer : [q.answer];
            var userNorm = normOutput(ans);
            ok = expected.some(function (e) { return normOutput(e) === userNorm; });
          }

          fb.hidden = false;
          if (ok) {
            fb.className = "q-fb ok";
            formatText(fb, "✓ Correct! " + (q.explain || ""));
            revealBtn.hidden = true;
            return true;
          }

          wrongAttempts++;
          revealBtn.hidden = false;
          if (wrongAttempts === 1) {
            fb.className = "q-fb hint";
            formatText(fb, "? Hint: " + hintMsg);
          } else {
            fb.className = "q-fb bad";
            formatText(fb, "✕ " + hintMsg + " — " + (q.explain || ""));
          }
          return false;
        }

        checkBtn.addEventListener("click", evaluate);
        card.append(btnRow, fb);
        listEl.appendChild(card);
        checkers.push(evaluate);
      });

      var footer = el("div", "btn-row");
      var checkAllBtn = el("button", "btn", "Check all answers");
      checkAllBtn.type = "button";
      var scoreEl = el("span", "chip chip-accent", "Score: not checked yet");
      checkAllBtn.addEventListener("click", function () {
        var right = 0;
        checkers.forEach(function (fn) {
          if (fn()) right++;
        });
        scoreEl.textContent = "Score: " + right + " / " + checkers.length;
        if (global.DSACore && opts.saveScore !== false) {
          global.DSACore.saveQuiz(weekNum, right, checkers.length);
        }
      });
      footer.append(checkAllBtn, scoreEl);
      host.appendChild(footer);
    }

    renderSet();
  }

  global.DSAQuiz = { mount: mount, normOutput: normOutput };
})(window);
