/* ==========================================================================
   DSA Core — Safe Storage, Theme Toggle, Shared Nav & Progress Tracking
   Works identically from file:// and hosted HTTP/HTTPS, even if localStorage is blocked.
   ========================================================================== */
(function (global) {
  "use strict";

  var memStore = Object.create(null);
  var THEME_KEY = "dsa_theme";
  var PROG_KEY = "dsa_progress_v1";

  var storage = {
    available: (function () {
      try {
        var k = "__dsa_test__";
        global.localStorage.setItem(k, "1");
        global.localStorage.removeItem(k);
        return true;
      } catch (e) {
        return false;
      }
    })(),
    get: function (key, fallback) {
      try {
        var raw = this.available ? global.localStorage.getItem(key) : memStore[key];
        return raw == null ? fallback : JSON.parse(raw);
      } catch (e) {
        return key in memStore ? JSON.parse(memStore[key]) : fallback;
      }
    },
    set: function (key, val) {
      var raw = JSON.stringify(val);
      memStore[key] = raw;
      try {
        if (this.available) global.localStorage.setItem(key, raw);
      } catch (e) {}
    },
    getRaw: function (key, fallback) {
      try {
        var raw = this.available ? global.localStorage.getItem(key) : memStore[key];
        return raw == null ? fallback : raw;
      } catch (e) {
        return key in memStore ? memStore[key] : fallback;
      }
    },
    setRaw: function (key, str) {
      memStore[key] = String(str);
      try {
        if (this.available) global.localStorage.setItem(key, String(str));
      } catch (e) {}
    }
  };

  function emptyProgress() {
    return { sections: {}, exercises: {}, quizzes: {}, games: {} };
  }

  function loadProgress() {
    var p = storage.get(PROG_KEY, null);
    if (!p || typeof p !== "object") return emptyProgress();
    p.sections = p.sections || {};
    p.exercises = p.exercises || {};
    p.quizzes = p.quizzes || {};
    p.games = p.games || {};
    return p;
  }

  var listeners = [];
  function notify() {
    var prog = loadProgress();
    listeners.forEach(function (fn) {
      try { fn(prog); } catch (e) {}
    });
  }

  function applyTheme(t) {
    document.documentElement.setAttribute("data-theme", t);
    storage.setRaw(THEME_KEY, t);
    document.querySelectorAll("[data-theme-toggle]").forEach(function (b) {
      b.textContent = t === "dark" ? "Light mode" : "Dark mode";
      b.setAttribute("aria-pressed", String(t === "dark"));
    });
  }

  function initTheme() {
    var saved = storage.getRaw(THEME_KEY, "");
    if (saved !== "dark" && saved !== "light") {
      saved = "light";
    }
    applyTheme(saved);
  }

  function buildChrome() {
    var body = document.body;
    var root = body.getAttribute("data-root") || "./";
    var page = body.getAttribute("data-page") || "";
    var header = document.querySelector("header.topbar");
    if (header) {
      var navItems = [
        ["home", "Home", root + "index.html"],
        ["syllabus", "Syllabus", root + "syllabus.html"],
        ["glossary", "Visual Glossary", root + "glossary.html"],
        ["bigo", "Big-O Table", root + "big-o.html"],
        ["refresher", "Python Refresher", root + "python-refresher.html"]
      ];
      var linksHtml = navItems
        .map(function (it) {
          var cur = page === it[0] ? ' aria-current="page"' : "";
          return '<a class="nav-link" href="' + it[2] + '"' + cur + ">" + it[1] + "</a>";
        })
        .join("");
      header.innerHTML =
        '<div class="topbar-inner">' +
        '<a class="brand" href="' + root + 'index.html">' +
        '<span class="brand-mark" aria-hidden="true">DSA</span>' +
        '<span>Data Structures &amp; Algorithms <span class="brand-sub">/ Mechatronics</span></span></a>' +
        '<nav class="topbar-nav" aria-label="Course navigation">' +
        linksHtml +
        '<button class="nav-btn" type="button" data-print-page>Print</button>' +
        '<button class="nav-btn" type="button" data-theme-toggle aria-pressed="false">Dark mode</button>' +
        "</nav></div>";
    }

    document.querySelectorAll("[data-theme-toggle]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var cur = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
        applyTheme(cur === "dark" ? "light" : "dark");
      });
    });

    document.querySelectorAll("[data-print-page]").forEach(function (btn) {
      btn.addEventListener("click", function () { global.print(); });
    });

    applyTheme(document.documentElement.getAttribute("data-theme") || "light");
  }

  function initSectionChecks() {
    var prog = loadProgress();
    document.querySelectorAll("[data-section-done]").forEach(function (btn) {
      var id = btn.getAttribute("data-section-done");
      var isDone = Boolean(prog.sections[id]);
      btn.setAttribute("aria-pressed", String(isDone));
      btn.textContent = isDone ? "✓ Completed" : "Mark section done";
      btn.addEventListener("click", function () {
        var p = loadProgress();
        var next = !p.sections[id];
        p.sections[id] = next;
        storage.set(PROG_KEY, p);
        btn.setAttribute("aria-pressed", String(next));
        btn.textContent = next ? "✓ Completed" : "Mark section done";
        notify();
      });
    });
  }

  var api = {
    storage: storage,
    onProgress: function (fn) { listeners.push(fn); },
    getProgress: loadProgress,
    markExercise: function (weekNum, exId, passed) {
      var p = loadProgress();
      p.exercises["w" + weekNum + ":" + exId] = Boolean(passed);
      storage.set(PROG_KEY, p);
      notify();
    },
    saveQuiz: function (weekNum, correct, total) {
      var p = loadProgress();
      var key = "w" + weekNum;
      var prev = p.quizzes[key];
      var pct = total > 0 ? Math.round((correct / total) * 100) : 0;
      p.quizzes[key] = {
        lastCorrect: correct,
        lastTotal: total,
        bestPct: prev ? Math.max(prev.bestPct || 0, pct) : pct
      };
      storage.set(PROG_KEY, p);
      notify();
    },
    saveGameLevel: function (weekNum, gameId, level, moves) {
      var p = loadProgress();
      var key = "w" + weekNum + ":" + gameId + ":L" + level;
      var prev = p.games[key];
      p.games[key] = {
        won: true,
        bestMoves: prev && prev.bestMoves != null ? Math.min(prev.bestMoves, moves) : moves
      };
      storage.set(PROG_KEY, p);
      notify();
    },
    weekSummary: function (weekNum) {
      var p = loadProgress();
      var prefix = "w" + weekNum + ":";
      var secDone = Object.keys(p.sections).filter(function (k) { return k.indexOf(prefix) === 0 && p.sections[k]; }).length;
      var exDone = Object.keys(p.exercises).filter(function (k) { return k.indexOf(prefix) === 0 && p.exercises[k]; }).length;
      var gameDone = Object.keys(p.games).filter(function (k) { return k.indexOf(prefix) === 0 && p.games[k] && p.games[k].won; }).length;
      var quiz = p.quizzes["w" + weekNum] || null;
      return { sections: secDone, exercises: exDone, games: gameDone, quiz: quiz };
    },
    resetProgress: function () {
      storage.set(PROG_KEY, emptyProgress());
      notify();
    }
  };

  global.DSACore = api;

  // Restore the fit control when an animation replaces its SVG.
  function prepareDiagram(stage) {
    var svg = stage.querySelector("svg");
    if (!svg || stage.dataset.zoomReady) return;
    stage.dataset.zoomReady = "true";
    stage.tabIndex = 0;
    stage.setAttribute("aria-label", "Diagram. Scroll horizontally to explore.");
    var width = svg.viewBox.baseVal.width || 620;
    stage.style.setProperty("--diagram-width", width + "px");
    var button = document.createElement("button");
    button.type = "button";
    button.className = "btn btn-secondary diagram-toggle";
    button.textContent = "Fit diagram to panel";
    button.addEventListener("click", function () {
      var fit = stage.classList.toggle("fit-diagram");
      button.textContent = fit ? "Enlarge diagram" : "Fit diagram to panel";
      stage.scrollLeft = 0;
    });
    button.style.position = "sticky";
    button.style.left = "0";
    function attach() {
      var current = stage.querySelector("svg");
      if (!current || stage.contains(button)) return;
      width = current.viewBox.baseVal.width || 620;
      stage.style.setProperty("--diagram-width", width + "px");
      stage.insertBefore(button, stage.firstChild);
      resize();
    }
    attach();
    new MutationObserver(attach).observe(stage, {childList: true});
    function resize() { button.hidden = stage.clientWidth >= width + 18; }
    resize();
    if (global.ResizeObserver) new ResizeObserver(resize).observe(stage);
    else global.addEventListener("resize", resize);
  }

  global.addEventListener("load", function () {
    document.querySelectorAll(".viz-stage").forEach(prepareDiagram);
    document.querySelectorAll("[data-game]").forEach(function (game) {
      function prepareGame() {
        game.querySelectorAll("svg[viewBox]").forEach(function (svg) {
          if (svg.closest(".viz-stage") || svg.viewBox.baseVal.width < 250) return;
          var panel = document.createElement("div");
          panel.className = "viz-stage";
          svg.parentNode.insertBefore(panel, svg);
          panel.appendChild(svg);
        });
        game.querySelectorAll(".viz-stage").forEach(prepareDiagram);
      }
      prepareGame();
      new MutationObserver(function (changes) {
        if (changes.some(function (change) {
          return Array.from(change.addedNodes).some(function (node) {
            return node.nodeType === 1 && (node.matches("svg") || node.querySelector("svg"));
          });
        })) prepareGame();
      }).observe(game, {childList: true, subtree: true});
    });
  });

  initTheme();
  document.addEventListener("DOMContentLoaded", function () {
    buildChrome();
    initSectionChecks();
  });
})(window);
