/* ==========================================================================
   Spring Courses — Shared UI & Self-Check Quiz Engine
   Theme toggle, print helpers, KaTeX math rendering, responsive tables,
   exercise level filters, and declarative Self-Check Quiz Engine.
   Zero dependencies (uses KaTeX auto-render when loaded).
   ========================================================================== */
(function () {
  "use strict";

  var THEME_KEY = "spring_theme";

  /* ---------- Theme ---------- */
  function applyTheme(theme) {
    var t = theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", t);
    try { localStorage.setItem(THEME_KEY, t); } catch (e) {}
    document.querySelectorAll("[data-theme-toggle]").forEach(function (btn) {
      btn.textContent = t === "light" ? "Dark mode" : "Light mode";
      btn.setAttribute("aria-pressed", String(t === "dark"));
      btn.setAttribute("aria-label", t === "light" ? "Switch to dark theme" : "Switch to light theme");
    });
    window.dispatchEvent(new CustomEvent("spring:theme", { detail: { theme: t } }));
  }

  function initTheme() {
    var saved = "light";
    try {
      var stored = localStorage.getItem(THEME_KEY);
      if (stored === "dark" || stored === "light") saved = stored;
    } catch (e) {}
    applyTheme(saved);
    document.querySelectorAll("[data-theme-toggle]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var cur = document.documentElement.getAttribute("data-theme");
        applyTheme(cur === "dark" ? "light" : "dark");
      });
    });
  }

  /* ---------- Math (KaTeX auto-render) ---------- */
  function renderMath(root) {
    if (typeof window.renderMathInElement !== "function") return;
    try {
      window.renderMathInElement(root || document.body, {
        delimiters: [
          { left: "$$", right: "$$", display: true },
          { left: "$", right: "$", display: false },
          { left: "\\[", right: "\\]", display: true },
          { left: "\\(", right: "\\)", display: false }
        ],
        ignoredTags: ["script", "noscript", "style", "textarea", "pre", "code", "option"],
        ignoredClasses: ["py-cell", "opcount-widget", "no-math"],
        throwOnError: false
      });
    } catch (e) {}
  }

  /* ---------- Print Helpers & Dedicated ?print=1 Per-Week Print View ---------- */
  function setIncludeSolutions(on) {
    document.body.classList.toggle("print-include-solutions", !!on);
    document.querySelectorAll("[data-print-solutions]").forEach(function (cb) {
      cb.checked = !!on;
    });
    if (document.body.classList.contains("print-preview")) {
      document.querySelectorAll("details.solution-toggle").forEach(function (d) {
        d.open = !!on;
      });
      document.querySelectorAll(".sc-solution").forEach(function (sol) {
        sol.hidden = !on;
        if (on) renderMath(sol);
      });
    }
  }

  function initPrintPreview() {
    var params;
    try { params = new URLSearchParams(window.location.search); } catch (e) { return; }
    if (params.get("print") !== "1") return;

    document.body.classList.add("print-preview");
    document.documentElement.setAttribute("data-theme", "light");
    document.querySelectorAll("details.wex-steps, details[data-print-open]").forEach(function (d) {
      d.open = true;
    });

    var bar = document.createElement("div");
    bar.className = "print-preview-bar";
    bar.setAttribute("role", "region");
    bar.setAttribute("aria-label", "Print view controls");

    var title = document.createElement("span");
    title.className = "pp-title";
    title.textContent = "Print view \u00b7 " + document.title;

    var actions = document.createElement("div");
    actions.className = "pp-actions";

    var printBtn = document.createElement("button");
    printBtn.type = "button";
    printBtn.className = "btn btn-sm";
    printBtn.textContent = "Print / Save PDF";
    printBtn.addEventListener("click", function () { window.print(); });

    var solLabel = document.createElement("label");
    var solCb = document.createElement("input");
    solCb.type = "checkbox";
    solCb.setAttribute("data-print-solutions", "");
    solCb.checked = params.get("solutions") === "1";
    solLabel.append(solCb, document.createTextNode("Include solutions"));

    var backUrl = window.location.pathname + window.location.hash;
    var backLink = document.createElement("a");
    backLink.className = "btn btn-ghost btn-sm";
    backLink.href = backUrl;
    backLink.textContent = "Back to interactive view";

    actions.append(printBtn, solLabel, backLink);
    bar.append(title, actions);
    document.body.insertBefore(bar, document.body.firstChild);

    setIncludeSolutions(solCb.checked);
    window.dispatchEvent(new CustomEvent("spring:theme", { detail: { theme: "light" } }));
  }

  function initPrint() {
    document.querySelectorAll("[data-print-page]").forEach(function (btn) {
      btn.addEventListener("click", function () { window.print(); });
    });

    initPrintPreview();

    document.querySelectorAll("[data-print-solutions]").forEach(function (cb) {
      cb.addEventListener("change", function () {
        setIncludeSolutions(cb.checked);
      });
    });

    var openedForPrint = [];
    window.addEventListener("beforeprint", function () {
      openedForPrint = [];
      var includeSol = document.body.classList.contains("print-include-solutions");
      document.querySelectorAll("details.wex-steps, details[data-print-open]").forEach(function (d) {
        if (!d.open) { d.open = true; openedForPrint.push(d); }
      });
      if (includeSol) {
        document.querySelectorAll("details.solution-toggle").forEach(function (d) {
          if (!d.open) { d.open = true; openedForPrint.push(d); }
        });
      }
    });
    window.addEventListener("afterprint", function () {
      openedForPrint.forEach(function (d) { d.open = false; });
      openedForPrint = [];
    });
  }

  /* ---------- Responsive Table Auto-Wrapper ---------- */
  function initTables() {
    document.querySelectorAll("main table").forEach(function (tbl) {
      if (tbl.closest(".table-wrap")) return;
      var wrap = document.createElement("div");
      wrap.className = "table-wrap";
      tbl.parentNode.insertBefore(wrap, tbl);
      wrap.appendChild(tbl);
    });
  }

  /* ---------- Exercise Level Filters ---------- */
  function initExerciseFilters() {
    document.querySelectorAll(".exercise-bank").forEach(function (bank) {
      var buttons = Array.prototype.slice.call(bank.querySelectorAll(".level-filter [data-filter]"));
      var items = Array.prototype.slice.call(bank.querySelectorAll(".exercise[data-level]"));
      var countEl = bank.querySelector(".exercise-count");
      if (!buttons.length || !items.length) return;

      function apply(level) {
        var shown = 0;
        items.forEach(function (ex) {
          var match = level === "all" || ex.getAttribute("data-level") === level;
          ex.hidden = !match;
          if (match) shown++;
        });
        buttons.forEach(function (b) {
          b.setAttribute("aria-pressed", String(b.getAttribute("data-filter") === level));
        });
        if (countEl) {
          countEl.textContent = "Showing " + shown + " of " + items.length;
        }
      }

      buttons.forEach(function (b) {
        b.addEventListener("click", function () { apply(b.getAttribute("data-filter")); });
      });
      apply("all");
    });
  }

  /* ---------- Self-Check Quiz Engine ---------- */
  function courseNumber(raw, unit) {
    if (!/\/spring\/cp2\//.test(location.pathname)) return parseNumber(raw);
    var value = String(raw).trim().replace(/−/g, "-");
    if (unit && value.endsWith(unit)) value = value.slice(0, -unit.length).trim();
    if (!/^[+-]?(?:\d+(?:[.,]\d*)?|[.,]\d+)(?:e[+-]?\d+)?$/i.test(value)) return NaN;
    var n = Number(value.replace(",", "."));
    return Number.isFinite(n) ? n : NaN;
  }

  function parseNumber(raw) {
    if (!raw) return NaN;
    var cleaned = String(raw).trim().replace(/,/g, ".").replace(/\u2212/g, "-");
    // Accept optional leading numeric token even if user appended a unit like "4.5 V"
    var m = cleaned.match(/^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/);
    return m ? parseFloat(m[0]) : NaN;
  }

  // Opt-in PHY102 grading. Never evaluate student-supplied code.
  function physicsNumber(raw, unit) {
    var s = String(raw).trim().replace(/−/g, "-").replace(/[μµ]/g, "u");
    var powers = "⁰¹²³⁴⁵⁶⁷⁸⁹";
    s = s.replace(/([×x*])\s*10([⁻⁺]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g, function (_, op, exponent) {
      return "e" + Array.from(exponent, function (c) {
        return c === "⁻" ? "-" : c === "⁺" ? "+" : powers.indexOf(c);
      }).join("");
    }).replace(/\s*[×x*]\s*10\s*\^\s*([+-]?\d+)/, "e$1").replace(/\s+e([+-]?\d+)/, "e$1");
    // A single comma followed by three digits can mean two different values.
    if (/^[+-]?[1-9]\d{0,2},\d{3}(?![\d.,])/.test(s)) return NaN;
    var m = s.match(/^([+-]?(?:\d+(?:[.,]\d*)?|[.,]\d+)(?:e[+-]?\d+)?)\s*(.*)$/i);
    if (!m) return NaN;
    var value = Number(m[1].replace(",", "."));
    if (!Number.isFinite(value)) return NaN;
    if (!m[2]) return value;
    if (unit === "×10¹⁰ electrons") return m[2] === "electrons" ? value / 1e10 : NaN;
    function decompose(u) {
      u = u.replace(/[μµ]/g,"u").replace(/\^2/g,"²").replace(/[⋅*]/g,"·").replace(/\s+/g,"");
      var parts = u.match(/^([pnumckMG]?)(N·m²\/C|N\/C|V\/m|W\/m²|A\/m²|m\/s|Hz|Ω|V|A|N|J|T|F|m|s|C|W|H)$/);
      if (!parts) return null;
      var scale = {"":1,p:1e-12,n:1e-9,u:1e-6,m:1e-3,c:0.01,k:1e3,M:1e6,G:1e9};
      return [parts[2] === "V/m" ? "N/C" : parts[2], scale[parts[1]]];
    }
    var from = decompose(m[2]), to = decompose(unit);
    return from && to && from[0] === to[0] ? value * from[1] / to[1] : NaN;
  }

  function physicsText(s) {
    var t = normText(s).replace(/−/g,"-").replace(/τ/g,"tau").replace(/π/g,"pi").replace(/°/g," degrees");
    var compact = t.replace(/\s/g,"");
    if (/^-(?:1\/(?:tau|\(tau\)|rc|\(r[·*×]?c\)|\(c[·*×]?r\))|(?:tau|\(r[·*×]?c\))(?:⁻¹|\^-1))$/.test(compact)) return "-1/tau";
    if (compact === "pi/2") return compact;
    return t;
  }


  function normText(s) {
    return String(s || "").trim().toLowerCase().replace(/\s+/g, " ");
  }

  function initSelfChecks(root) {
    var containers = (root || document).querySelectorAll("[data-self-check]");
    containers.forEach(function (box, boxIdx) {
      if (box.dataset.scReady === "1") return;
      box.dataset.scReady = "1";

      var items = Array.prototype.slice.call(box.querySelectorAll(".sc-item"));
      if (!items.length) return;

      var records = items.map(function (item, idx) {
        var type = (item.getAttribute("data-type") || "numeric").toLowerCase();
        var answer = item.getAttribute("data-answer") || "";
        var unit = item.getAttribute("data-unit") || "";
        var tolAttr = item.getAttribute("data-tol");
        var relAttr = item.getAttribute("data-rel-tol");
        var matchMode = (item.getAttribute("data-match") || "exact").toLowerCase();

        // Ensure solution box is hidden initially
        var sol = item.querySelector(".sc-solution");
        if (sol) {
          sol.hidden = true;
          if (!sol.querySelector(".sc-solution-label")) {
            var lbl = document.createElement("span");
            lbl.className = "sc-solution-label";
            lbl.textContent = "Worked solution";
            sol.insertBefore(lbl, sol.firstChild);
          }
        }

        // Ensure input exists for numeric/text if author only wrote .sc-prompt + .sc-solution
        var input = item.querySelector("input.sc-input, input[type='text'], input[type='number']");
        var radios = Array.prototype.slice.call(item.querySelectorAll("input[type='radio']"));

        if ((type === "numeric" || type === "text") && !input) {
          var row = document.createElement("div");
          row.className = "sc-input-row";
          input = document.createElement("input");
          input.type = "text";
          input.autocomplete = "off";
          input.className = type === "text" ? "sc-input sc-text-input" : "sc-input";
          if (type === "numeric" && !box.hasAttribute("data-physics")) input.inputMode = "decimal";
          input.placeholder = item.getAttribute("data-placeholder") || (type === "numeric" ? "Enter number" : "Enter answer");
          input.setAttribute("aria-label", "Answer for question " + (idx + 1));
          row.appendChild(input);
          if (unit) {
            var u = document.createElement("span");
            u.className = "sc-unit";
            u.textContent = unit;
            row.appendChild(u);
          }
          if (sol) item.insertBefore(row, sol);
          else item.appendChild(row);
        }

        if (type === "mcq" && radios.length) {
          var groupName = radios[0].name || ("sc_" + boxIdx + "_" + idx);
          radios.forEach(function (r) { if (!r.name) r.name = groupName; });
        }

        // Ensure per-question Check button & feedback badge
        var actions = item.querySelector(".sc-actions");
        if (!actions) {
          actions = document.createElement("div");
          actions.className = "sc-actions";
          if (sol) item.insertBefore(actions, sol);
          else item.appendChild(actions);
        }
        var checkBtn = actions.querySelector(".sc-check-btn");
        if (!checkBtn) {
          checkBtn = document.createElement("button");
          checkBtn.type = "button";
          checkBtn.className = "sc-check-btn";
          checkBtn.textContent = "Check";
          actions.appendChild(checkBtn);
        }
        var fb = actions.querySelector(".sc-feedback");
        if (!fb) {
          fb = document.createElement("span");
          fb.className = "sc-feedback";
          fb.setAttribute("role", "status");
          fb.setAttribute("aria-live", "polite");
          actions.appendChild(fb);
        }

        var rec = {
          item: item, type: type, answer: answer, unit: unit,
          tol: tolAttr != null ? parseFloat(tolAttr) : null,
          relTol: relAttr != null ? parseFloat(relAttr) : null,
          matchMode: matchMode, input: input, radios: radios,
          fb: fb, sol: sol, graded: false, correct: false
        };

        function gradeOne() {
          var userVal = "";
          var ok = false;
          var hasInput = false;

          if (type === "mcq") {
            var checked = radios.find(function (r) { return r.checked; });
            hasInput = !!checked;
            userVal = checked ? checked.value : "";
            ok = hasInput && normText(userVal) === normText(answer);
          } else if (type === "numeric") {
            userVal = input ? input.value.trim() : "";
            hasInput = userVal.length > 0;
            var got = box.hasAttribute("data-physics") ? physicsNumber(userVal, unit) : courseNumber(userVal, unit);
            var exp = parseNumber(answer);
            if (!isNaN(got) && !isNaN(exp)) {
              var absTol = rec.tol != null && !isNaN(rec.tol)
                ? rec.tol
                : (rec.relTol != null && !isNaN(rec.relTol)
                    ? Math.abs(exp) * rec.relTol
                    : (exp === 0 ? 1e-6 : Math.max(Math.abs(exp) * 0.02, 1e-6)));
              ok = Math.abs(got - exp) <= absTol + 1e-12;
            }
          } else {
            userVal = input ? input.value.trim() : "";
            hasInput = userVal.length > 0;
            var accepted = answer.split("|").map(normText).filter(Boolean);
            var gotNorm = box.hasAttribute("data-physics") ? physicsText(userVal) : normText(userVal);
            if (hasInput && accepted.length) {
              ok = accepted.some(function (cand) {
                return matchMode === "contains" ? gotNorm.indexOf(cand) >= 0 : gotNorm === cand;
              });
            }
          }

          rec.graded = true;
          rec.correct = ok;
          item.classList.remove("is-correct", "is-wrong");

          if (!hasInput) {
            item.classList.add("is-wrong");
            fb.className = "sc-feedback info";
            fb.textContent = "Enter or select an answer first.";
          } else if (ok) {
            item.classList.add("is-correct");
            fb.className = "sc-feedback ok";
            fb.textContent = "Correct";
          } else {
            item.classList.add("is-wrong");
            fb.className = "sc-feedback no";
            var displayAns = type === "mcq"
              ? answer.toUpperCase()
              : answer.split("|")[0] + (unit ? " " + unit : "");
            fb.textContent = type === "numeric" && box.hasAttribute("data-physics") && isNaN(got)
              ? "Check the number and unit. Use a decimal point, no thousands separator, and e notation if needed." + (unit ? " Expected unit: " + unit : " Enter a pure number.")
              : "Not quite — expected " + displayAns;
          }

          if (sol) {
            sol.hidden = false;
            renderMath(sol);
          }
          return ok;
        }

        rec.grade = gradeOne;
        rec.reset = function () {
          rec.graded = false;
          rec.correct = false;
          item.classList.remove("is-correct", "is-wrong");
          fb.className = "sc-feedback";
          fb.textContent = "";
          if (input) input.value = "";
          radios.forEach(function (r) { r.checked = false; });
          if (sol) sol.hidden = true;
        };

        checkBtn.addEventListener("click", function () {
          gradeOne();
          updateScore(false);
        });
        if (input) {
          input.addEventListener("keydown", function (e) {
            if (e.key === "Enter") {
              e.preventDefault();
              gradeOne();
              updateScore(false);
            }
          });
        }
        return rec;
      });

      // Footer with Check all, Reset, Score
      var footer = box.querySelector(".sc-footer");
      if (!footer) {
        footer = document.createElement("div");
        footer.className = "sc-footer";
        box.appendChild(footer);
      }
      var checkAllBtn = footer.querySelector(".sc-check-all");
      if (!checkAllBtn) {
        checkAllBtn = document.createElement("button");
        checkAllBtn.type = "button";
        checkAllBtn.className = "btn btn-sm sc-check-all";
        checkAllBtn.textContent = "Check all";
        footer.appendChild(checkAllBtn);
      }
      var resetAllBtn = footer.querySelector(".sc-reset-all");
      if (!resetAllBtn) {
        resetAllBtn = document.createElement("button");
        resetAllBtn.type = "button";
        resetAllBtn.className = "btn btn-ghost btn-sm sc-reset-all";
        resetAllBtn.textContent = "Reset";
        footer.appendChild(resetAllBtn);
      }
      var scoreEl = footer.querySelector(".sc-score");
      if (!scoreEl) {
        scoreEl = document.createElement("span");
        scoreEl.className = "sc-score";
        scoreEl.setAttribute("role", "status");
        scoreEl.setAttribute("aria-live", "polite");
        footer.appendChild(scoreEl);
      }

      function updateScore(forceShow) {
        var right = 0, attempted = 0;
        records.forEach(function (r) {
          if (r.graded) attempted++;
          if (r.correct) right++;
        });
        if (forceShow || attempted > 0) {
          scoreEl.textContent = "Score: " + right + " / " + records.length;
        } else {
          scoreEl.textContent = "";
        }
      }

      checkAllBtn.addEventListener("click", function () {
        records.forEach(function (r) { r.grade(); });
        updateScore(true);
      });
      resetAllBtn.addEventListener("click", function () {
        records.forEach(function (r) { r.reset(); });
        updateScore(false);
      });
    });
  }

  /* ---------- Public API & Boot ---------- */
  window.SpringUI = {
    applyTheme: applyTheme,
    renderMath: renderMath,
    initSelfChecks: initSelfChecks
  };

  function boot() {
    initTheme();
    initTables();
    initExerciseFilters();
    initSelfChecks(document);
    initPrint();
    renderMath(document.body);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
  // Catch late-loaded deferred KaTeX scripts
  window.addEventListener("load", function () { renderMath(document.body); });
})();
