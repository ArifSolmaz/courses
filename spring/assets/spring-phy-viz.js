/* ==========================================================================
   Spring Courses — PHY102 Interactive Physics Plot & Calculator Helpers
   Lightweight Canvas/SVG utilities for E&M, circuits, fields, waveforms,
   and optics: sliders, readouts, axes, vector fields, heatmaps, contours,
   circuit schematic primitives, ray tracing, and numerical integration/ODEs.
   ========================================================================== */
(function () {
  "use strict";

  var CONSTANTS = {
    K_E: 8.9875517923e9,       // N m^2 / C^2
    EPS0: 8.8541878128e-12,    // F / m
    MU0: 4e-7 * Math.PI,       // T m / A
    E_CHARGE: 1.602176634e-19, // C
    M_E: 9.1093837015e-31,     // kg
    M_P: 1.67262192369e-27,    // kg
    C: 2.99792458e8,           // m / s
    G: 9.81                    // m / s^2
  };

  var printLightMode = false;

  function cssVar(name, fallback) {
    if (printLightMode || (document.body && document.body.classList.contains("print-preview"))) {
      var lightMap = {
        "--surface": "#ffffff", "--bg": "#ffffff", "--bg-soft": "#f5f5f5",
        "--text": "#111111", "--heading": "#000000", "--muted": "#444444",
        "--border": "#cccccc", "--border-strong": "#888888",
        "--fig-ink": "#111111", "--fig-grid": "#cccccc",
        "--accent": "#0369a1", "--accent-2": "#c2410c",
        "--blue": "#1d4ed8", "--green": "#15803d", "--red": "#b91c1c", "--purple": "#6d28d9"
      };
      if (lightMap[name]) return lightMap[name];
    }
    var v = getComputedStyle(document.documentElement).getPropertyValue(name);
    v = (v || "").trim();
    return v || fallback || "#666";
  }

  function fmt(n, digits) {
    if (!isFinite(n)) return "\u2014";
    var d = digits == null ? 2 : digits;
    var s = Number(n).toFixed(d);
    if (Math.abs(Number(s)) === 0) s = (0).toFixed(d);
    return s;
  }

  function fmtSI(val, unit, sig) {
    if (!isFinite(val)) return "\u2014";
    var u = unit || "";
    var s = sig == null ? 3 : sig;
    if (val === 0) return "0" + (u ? " " + u : "");
    var av = Math.abs(val);
    var prefixes = [
      [1e9, "G"], [1e6, "M"], [1e3, "k"], [1, ""],
      [1e-3, "m"], [1e-6, "\u00b5"], [1e-9, "n"], [1e-12, "p"]
    ];
    for (var i = 0; i < prefixes.length; i++) {
      if (av >= prefixes[i][0] * 0.999) {
        var scaled = val / prefixes[i][0];
        return Number(scaled.toPrecision(s)) + " " + prefixes[i][1] + u;
      }
    }
    return val.toExponential(Math.max(1, s - 1)) + (u ? " " + u : "");
  }

  function linspace(a, b, n) {
    var out = [];
    if (n <= 1) return [a];
    var step = (b - a) / (n - 1);
    for (var i = 0; i < n; i++) out.push(a + i * step);
    return out;
  }

  /* Simpson's rule numerical integration */
  function integrate(fn, a, b, n) {
    var steps = Math.max(2, (n || 100));
    if (steps % 2 === 1) steps += 1;
    var h = (b - a) / steps;
    var sum = fn(a) + fn(b);
    for (var i = 1; i < steps; i++) {
      sum += (i % 2 === 0 ? 2 : 4) * fn(a + i * h);
    }
    return sum * h / 3;
  }

  /* 4th-order Runge-Kutta ODE solver: y is array of state variables */
  function rk4(deriv, y0, t0, t1, steps) {
    var n = Math.max(10, steps || 200);
    var dt = (t1 - t0) / n;
    var y = y0.slice();
    var out = [{ t: t0, y: y.slice() }];
    function add(a, b, k) {
      return a.map(function (v, idx) { return v + k * b[idx]; });
    }
    for (var i = 0; i < n; i++) {
      var t = t0 + i * dt;
      var k1 = deriv(t, y);
      var k2 = deriv(t + dt * 0.5, add(y, k1, dt * 0.5));
      var k3 = deriv(t + dt * 0.5, add(y, k2, dt * 0.5));
      var k4 = deriv(t + dt, add(y, k3, dt));
      y = y.map(function (v, idx) {
        return v + (dt / 6) * (k1[idx] + 2 * k2[idx] + 2 * k3[idx] + k4[idx]);
      });
      out.push({ t: t + dt, y: y.slice() });
    }
    return out;
  }

  /* ---------- Marching Squares Contour Helper ---------- */
  function contourSegments(grid, nx, ny, level) {
    var segs = [];
    function interp(v1, v2) {
      var d = v2 - v1;
      if (Math.abs(d) < 1e-12) return 0.5;
      return Math.max(0, Math.min(1, (level - v1) / d));
    }
    for (var j = 0; j < ny - 1; j++) {
      for (var i = 0; i < nx - 1; i++) {
        var v0 = grid[j * nx + i];
        var v1 = grid[j * nx + (i + 1)];
        var v2 = grid[(j + 1) * nx + (i + 1)];
        var v3 = grid[(j + 1) * nx + i];
        if (!isFinite(v0) || !isFinite(v1) || !isFinite(v2) || !isFinite(v3)) continue;
        var pts = [];
        if ((v0 < level) !== (v1 < level)) pts.push([i + interp(v0, v1), j]);
        if ((v1 < level) !== (v2 < level)) pts.push([i + 1, j + interp(v1, v2)]);
        if ((v2 < level) !== (v3 < level)) pts.push([i + 1 - interp(v2, v3), j + 1]);
        if ((v3 < level) !== (v0 < level)) pts.push([i, j + 1 - interp(v3, v0)]);
        if (pts.length === 2) {
          segs.push([pts[0], pts[1]]);
        } else if (pts.length === 4) {
          segs.push([pts[0], pts[1]]);
          segs.push([pts[2], pts[3]]);
        }
      }
    }
    return segs;
  }

  /* ---------- Color Ramps for Heatmaps ---------- */
  function sampleColor(t, palette) {
    var c = Math.max(0, Math.min(1, t));
    if (palette === "amber" || palette === "intensity") {
      // Cream -> orange -> deep indigo
      var r = Math.round(252 - c * 180);
      var g = Math.round(244 - c * 195);
      var b = Math.round(220 - c * 110);
      return [r, g, b];
    }
    // Default "diverging": blue (-1) -> white (0) -> red (+1)
    if (c < 0.5) {
      var u = c * 2;
      return [Math.round(37 + u * 213), Math.round(99 + u * 151), Math.round(235 + u * 15)];
    }
    var w = (c - 0.5) * 2;
    return [Math.round(250 - w * 40), Math.round(250 - w * 185), Math.round(250 - w * 195)];
  }

  /* ---------- Canvas Scene ---------- */
  function createScene(parent, opts) {
    opts = opts || {};
    var cv = document.createElement("canvas");
    cv.setAttribute("role", "img");
    if (opts.alt) cv.setAttribute("aria-label", opts.alt);
    parent.appendChild(cv);

    var ctx = cv.getContext("2d");
    var baseH = opts.height || 290;
    var self = { canvas: cv, ctx: ctx, w: 600, h: baseH, drawFn: null };

    function resize() {
      var style = getComputedStyle(parent);
      var cssW = Math.max(240, (parent.clientWidth || 640)
        - (parseFloat(style.paddingLeft) || 0)
        - (parseFloat(style.paddingRight) || 0));
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      self.w = cssW;
      self.h = typeof opts.responsiveHeight === "function" ? opts.responsiveHeight(cssW) : baseH;
      cv.width = Math.round(cssW * dpr);
      cv.height = Math.round(self.h * dpr);
      cv.style.height = self.h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    self.col = cssVar;
    self.clear = function () {
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = cssVar("--surface", "#ffffff");
      ctx.fillRect(0, 0, cv.width, cv.height);
      ctx.restore();
    };
    self.onDraw = function (fn) { self.drawFn = fn; return self; };
    self.draw = function () {
      if (!self.drawFn) return;
      self.clear();
      self.drawFn(self);
    };

    self.plot = function (p) {
      p = p || {};
      var pad = p.pad || { l: 50, r: 18, t: 22, b: 36 };
      var x0 = p.x || 0, y0 = p.y || 0;
      var totalW = p.w || self.w;
      var totalH = p.h || self.h;
      var pw = Math.max(40, totalW - pad.l - pad.r);
      var ph = Math.max(40, totalH - pad.t - pad.b);
      var xl = p.xlim || [0, 1];
      var yl = p.ylim || [0, 1];

      var P = { w: pw, h: ph, xlim: xl, ylim: yl, x0: x0 + pad.l, y0: y0 + pad.t };
      P.X = function (v) { return x0 + pad.l + ((v - xl[0]) / (xl[1] - xl[0])) * pw; };
      P.Y = function (v) { return y0 + pad.t + ph - ((v - yl[0]) / (yl[1] - yl[0])) * ph; };
      P.invX = function (px) { return xl[0] + ((px - (x0 + pad.l)) / pw) * (xl[1] - xl[0]); };
      P.invY = function (py) { return yl[0] + ((y0 + pad.t + ph - py) / ph) * (yl[1] - yl[0]); };

      P.clip = function (fn) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(P.x0, P.y0, pw, ph);
        ctx.clip();
        fn();
        ctx.restore();
      };

      P.frame = function () {
        var grid = cssVar("--fig-grid", "#d4cfc5");
        var ink = cssVar("--fig-ink", "#2c2925");
        var muted = cssVar("--muted", "#57534d");
        var mono = cssVar("--font-mono", "monospace").replace(/['"]/g, "");

        ctx.save();
        ctx.font = "11px " + mono;
        if (p.grid !== false) {
          ctx.strokeStyle = grid;
          ctx.lineWidth = 0.8;
          (p.xticks || []).forEach(function (v) {
            ctx.beginPath(); ctx.moveTo(P.X(v), P.y0); ctx.lineTo(P.X(v), P.y0 + ph); ctx.stroke();
          });
          (p.yticks || []).forEach(function (v) {
            ctx.beginPath(); ctx.moveTo(P.x0, P.Y(v)); ctx.lineTo(P.x0 + pw, P.Y(v)); ctx.stroke();
          });
        }
        if (yl[0] < 0 && yl[1] > 0) {
          ctx.save();
          ctx.setLineDash([4, 3]);
          ctx.strokeStyle = cssVar("--border-strong", "#999");
          ctx.beginPath(); ctx.moveTo(P.x0, P.Y(0)); ctx.lineTo(P.x0 + pw, P.Y(0)); ctx.stroke();
          ctx.restore();
        }
        if (xl[0] < 0 && xl[1] > 0) {
          ctx.save();
          ctx.setLineDash([4, 3]);
          ctx.strokeStyle = cssVar("--border-strong", "#999");
          ctx.beginPath(); ctx.moveTo(P.X(0), P.y0); ctx.lineTo(P.X(0), P.y0 + ph); ctx.stroke();
          ctx.restore();
        }
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1.1;
        ctx.strokeRect(P.x0, P.y0, pw, ph);

        ctx.fillStyle = muted;
        (p.yticks || []).forEach(function (v) {
          ctx.textAlign = "right"; ctx.textBaseline = "middle";
          ctx.fillText(String(v), P.x0 - 6, P.Y(v));
        });
        (p.xticks || []).forEach(function (v) {
          ctx.textAlign = "center"; ctx.textBaseline = "top";
          ctx.fillText(String(v), P.X(v), P.y0 + ph + 5);
        });
        if (p.ylabel) {
          ctx.save();
          ctx.translate(x0 + 13, P.y0 + ph / 2);
          ctx.rotate(-Math.PI / 2);
          ctx.textAlign = "center"; ctx.textBaseline = "middle";
          ctx.fillStyle = ink;
          ctx.fillText(p.ylabel, 0, 0);
          ctx.restore();
        }
        if (p.xlabel) {
          ctx.textAlign = "center"; ctx.textBaseline = "top";
          ctx.fillStyle = ink;
          ctx.fillText(p.xlabel, P.x0 + pw / 2, P.y0 + ph + 19);
        }
        if (p.title) {
          ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
          ctx.fillStyle = cssVar("--heading", "#111");
          ctx.font = "600 12px " + cssVar("--font-sans", "sans-serif").replace(/['"]/g, "");
          ctx.fillText(p.title, P.x0, P.y0 - 6);
        }
        ctx.restore();
      };

      P.curve = function (pts, opt) {
        opt = opt || {};
        if (!pts || !pts.length) return;
        P.clip(function () {
          ctx.strokeStyle = opt.color || cssVar("--accent", "#0369a1");
          ctx.lineWidth = opt.width || 2.2;
          if (opt.dash) ctx.setLineDash(opt.dash);
          ctx.beginPath();
          var pen = false;
          pts.forEach(function (q) {
            if (!isFinite(q[0]) || !isFinite(q[1])) { pen = false; return; }
            var px = P.X(q[0]), py = P.Y(q[1]);
            if (!pen) { ctx.moveTo(px, py); pen = true; } else { ctx.lineTo(px, py); }
          });
          ctx.stroke();
        });
      };

      P.fillUnder = function (pts, opt) {
        opt = opt || {};
        if (!pts || pts.length < 2) return;
        var base = opt.base == null ? 0 : opt.base;
        P.clip(function () {
          ctx.fillStyle = opt.color || cssVar("--fig-fill", "rgba(3,105,161,0.14)");
          ctx.beginPath();
          ctx.moveTo(P.X(pts[0][0]), P.Y(base));
          pts.forEach(function (q) {
            if (isFinite(q[0]) && isFinite(q[1])) ctx.lineTo(P.X(q[0]), P.Y(q[1]));
          });
          ctx.lineTo(P.X(pts[pts.length - 1][0]), P.Y(base));
          ctx.closePath();
          ctx.fill();
        });
      };

      P.arrow = function (x1, y1, x2, y2, opt) {
        opt = opt || {};
        var ax = P.X(x1), ay = P.Y(y1), bx = P.X(x2), by = P.Y(y2);
        var len = Math.hypot(bx - ax, by - ay);
        if (len < 1) return;
        var ang = Math.atan2(by - ay, bx - ax);
        var head = Math.min(opt.head || 8, len * 0.45);
        ctx.save();
        ctx.strokeStyle = ctx.fillStyle = opt.color || cssVar("--accent-2", "#c2410c");
        ctx.lineWidth = opt.width || 2;
        ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(bx - head * Math.cos(ang - 0.42), by - head * Math.sin(ang - 0.42));
        ctx.lineTo(bx - head * Math.cos(ang + 0.42), by - head * Math.sin(ang + 0.42));
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      };

      P.dot = function (x, y, opt) {
        opt = opt || {};
        ctx.save();
        ctx.fillStyle = opt.color || cssVar("--accent-2", "#c2410c");
        ctx.beginPath();
        ctx.arc(P.X(x), P.Y(y), opt.r || 4.5, 0, Math.PI * 2);
        ctx.fill();
        if (opt.stroke) {
          ctx.strokeStyle = opt.stroke;
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
        if (opt.label) {
          P.text(x, y, opt.label, { dx: 7, dy: -4, color: opt.labelColor || cssVar("--heading", "#111") });
        }
        ctx.restore();
      };

      P.vline = function (x, opt) {
        opt = opt || {};
        ctx.save();
        ctx.strokeStyle = opt.color || cssVar("--accent-2", "#c2410c");
        ctx.lineWidth = opt.width || 1.4;
        if (opt.dash !== false) ctx.setLineDash(opt.dash || [4, 3]);
        ctx.beginPath(); ctx.moveTo(P.X(x), P.y0); ctx.lineTo(P.X(x), P.y0 + ph); ctx.stroke();
        ctx.restore();
      };

      P.hline = function (y, opt) {
        opt = opt || {};
        ctx.save();
        ctx.strokeStyle = opt.color || cssVar("--accent", "#0369a1");
        ctx.lineWidth = opt.width || 1.4;
        if (opt.dash !== false) ctx.setLineDash(opt.dash || [4, 3]);
        ctx.beginPath(); ctx.moveTo(P.x0, P.Y(y)); ctx.lineTo(P.x0 + pw, P.Y(y)); ctx.stroke();
        ctx.restore();
      };

      P.text = function (x, y, str, opt) {
        opt = opt || {};
        ctx.save();
        ctx.fillStyle = opt.color || cssVar("--fig-ink", "#2c2925");
        ctx.font = (opt.weight ? opt.weight + " " : "") + (opt.size || 11) + "px " + cssVar("--font-mono", "monospace").replace(/['"]/g, "");
        ctx.textAlign = opt.align || "left";
        ctx.textBaseline = opt.baseline || "middle";
        ctx.fillText(str, P.X(x) + (opt.dx || 0), P.Y(y) + (opt.dy || 0));
        ctx.restore();
      };

      P.legend = function (items) {
        if (!items || !items.length) return;
        ctx.save();
        var mono = cssVar("--font-mono", "monospace").replace(/['"]/g, "");
        ctx.font = "11px " + mono;
        var x = P.x0 + 10, y = P.y0 + 14;
        items.forEach(function (it) {
          ctx.strokeStyle = it.color || cssVar("--accent", "#0369a1");
          ctx.lineWidth = 2.5;
          if (it.dash) ctx.setLineDash(it.dash); else ctx.setLineDash([]);
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 16, y); ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = cssVar("--fig-ink", "#2c2925");
          ctx.textAlign = "left"; ctx.textBaseline = "middle";
          ctx.fillText(it.label, x + 22, y);
          y += 16;
        });
        ctx.restore();
      };

      /* 2D Scalar Field Heatmap (e.g., electric potential V(x,y) or intensity) */
      P.heatmap = function (fn, opt) {
        opt = opt || {};
        var nx = opt.nx || 64, ny = opt.ny || 48;
        var vmin = opt.min != null ? opt.min : -1;
        var vmax = opt.max != null ? opt.max : 1;
        var palette = opt.palette || "diverging";
        var cw = pw / nx, ch = ph / ny;
        P.clip(function () {
          for (var j = 0; j < ny; j++) {
            var yVal = yl[0] + ((j + 0.5) / ny) * (yl[1] - yl[0]);
            for (var i = 0; i < nx; i++) {
              var xVal = xl[0] + ((i + 0.5) / nx) * (xl[1] - xl[0]);
              var val = fn(xVal, yVal);
              if (!isFinite(val)) continue;
              var t = (val - vmin) / ((vmax - vmin) || 1);
              var rgb = sampleColor(t, palette);
              ctx.fillStyle = "rgba(" + rgb[0] + "," + rgb[1] + "," + rgb[2] + "," + (opt.alpha || 0.55) + ")";
              ctx.fillRect(P.x0 + i * cw, P.y0 + ph - (j + 1) * ch, cw + 0.7, ch + 0.7);
            }
          }
        });
      };

      /* 2D Equipotential / Scalar Contours via Marching Squares */
      P.contours = function (fn, levels, opt) {
        opt = opt || {};
        var nx = opt.nx || 44, ny = opt.ny || 34;
        var grid = new Float64Array(nx * ny);
        for (var j = 0; j < ny; j++) {
          var yv = yl[0] + (j / (ny - 1)) * (yl[1] - yl[0]);
          for (var i = 0; i < nx; i++) {
            var xv = xl[0] + (i / (nx - 1)) * (xl[1] - xl[0]);
            grid[j * nx + i] = fn(xv, yv);
          }
        }
        P.clip(function () {
          ctx.strokeStyle = opt.color || cssVar("--fig-ink", "#2c2925");
          ctx.lineWidth = opt.width || 1.1;
          if (opt.dash) ctx.setLineDash(opt.dash);
          (levels || []).forEach(function (lvl) {
            var segs = contourSegments(grid, nx, ny, lvl);
            ctx.beginPath();
            segs.forEach(function (s) {
              var x1 = P.x0 + (s[0][0] / (nx - 1)) * pw;
              var y1 = P.y0 + ph - (s[0][1] / (ny - 1)) * ph;
              var x2 = P.x0 + (s[1][0] / (nx - 1)) * pw;
              var y2 = P.y0 + ph - (s[1][1] / (ny - 1)) * ph;
              ctx.moveTo(x1, y1);
              ctx.lineTo(x2, y2);
            });
            ctx.stroke();
          });
        });
      };

      /* 2D Vector Field Arrows (e.g., E(x,y) or B(x,y)) */
      P.vectorField = function (fn, opt) {
        opt = opt || {};
        var nx = opt.nx || 13, ny = opt.ny || 9;
        var color = opt.color || cssVar("--accent", "#0369a1");
        var maxPx = opt.maxLen || Math.min(pw / nx, ph / ny) * 0.72;
        var normalize = opt.normalize !== false;
        var samples = [];
        var maxMag = 1e-12;
        for (var j = 0; j < ny; j++) {
          var yv = yl[0] + ((j + 0.5) / ny) * (yl[1] - yl[0]);
          for (var i = 0; i < nx; i++) {
            var xv = xl[0] + ((i + 0.5) / nx) * (xl[1] - xl[0]);
            var v = fn(xv, yv);
            if (!v || !isFinite(v[0]) || !isFinite(v[1])) continue;
            var mag = Math.hypot(v[0], v[1]);
            if (mag > 1e-12) {
              samples.push([xv, yv, v[0], v[1], mag]);
              if (mag > maxMag) maxMag = mag;
            }
          }
        }
        P.clip(function () {
          samples.forEach(function (s) {
            var cx = P.X(s[0]), cy = P.Y(s[1]);
            var ux = s[2] / s[4], uy = -s[3] / s[4]; // canvas Y is inverted
            var scale = normalize
              ? maxPx * (0.45 + 0.55 * Math.min(1, Math.log1p(s[4] / (maxMag * 0.08)) / Math.log1p(12.5)))
              : maxPx * Math.min(1, s[4] / maxMag);
            var ax = cx - ux * scale * 0.45, ay = cy - uy * scale * 0.45;
            var bx = cx + ux * scale * 0.55, by = cy + uy * scale * 0.55;
            var ang = Math.atan2(by - ay, bx - ax);
            var head = Math.min(6, scale * 0.42);
            ctx.strokeStyle = ctx.fillStyle = color;
            ctx.lineWidth = 1.4;
            ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(bx, by);
            ctx.lineTo(bx - head * Math.cos(ang - 0.45), by - head * Math.sin(ang - 0.45));
            ctx.lineTo(bx - head * Math.cos(ang + 0.45), by - head * Math.sin(ang + 0.45));
            ctx.closePath(); ctx.fill();
          });
        });
      };

      /* Point Charge Marker */
      P.charge = function (x, y, q, opt) {
        opt = opt || {};
        var px = P.X(x), py = P.Y(y), r = opt.r || 10;
        var pos = q >= 0;
        ctx.save();
        ctx.fillStyle = pos ? cssVar("--red", "#b91c1c") : cssVar("--blue", "#1d4ed8");
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#ffffff";
        ctx.font = "700 13px " + cssVar("--font-mono", "monospace").replace(/['"]/g, "");
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(pos ? "+" : "\u2212", px, py + 0.5);
        if (opt.label) {
          P.text(x, y, opt.label, { dx: r + 5, dy: 0, color: cssVar("--heading", "#111"), weight: 600 });
        }
        ctx.restore();
      };

      /* Thin Lens & Ray Tracing Helpers (Week 12) */
      P.drawLens = function (x, yCenter, height, focalLength) {
        var px = P.X(x);
        var pyTop = P.Y(yCenter + height / 2);
        var pyBot = P.Y(yCenter - height / 2);
        var col = cssVar("--accent", "#0369a1");
        ctx.save();
        ctx.strokeStyle = col;
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(px, pyTop); ctx.lineTo(px, pyBot); ctx.stroke();
        var s = focalLength >= 0 ? 1 : -1;
        // Converging: outward arrows; Diverging: inward V tips
        ctx.beginPath();
        ctx.moveTo(px - 7, pyTop + s * 8); ctx.lineTo(px, pyTop); ctx.lineTo(px + 7, pyTop + s * 8);
        ctx.moveTo(px - 7, pyBot - s * 8); ctx.lineTo(px, pyBot); ctx.lineTo(px + 7, pyBot - s * 8);
        ctx.stroke();
        ctx.restore();
      };

      P.ray = function (pts, opt) {
        P.curve(pts, opt);
      };

      /* Schematic Circuit Element Drawer (in plot coordinates) */
      P.drawCircuitElement = function (type, x1, y1, x2, y2, label) {
        var ax = P.X(x1), ay = P.Y(y1), bx = P.X(x2), by = P.Y(y2);
        var len = Math.hypot(bx - ax, by - ay);
        var ang = Math.atan2(by - ay, bx - ax);
        var ink = cssVar("--fig-ink", "#2c2925");
        ctx.save();
        ctx.translate(ax, ay);
        ctx.rotate(ang);
        ctx.strokeStyle = ink;
        ctx.lineWidth = 2;
        var mid = len / 2, span = Math.min(34, len * 0.45);
        ctx.beginPath();
        ctx.moveTo(0, 0); ctx.lineTo(mid - span / 2, 0);
        ctx.moveTo(mid + span / 2, 0); ctx.lineTo(len, 0);
        ctx.stroke();

        if (type === "resistor") {
          ctx.beginPath();
          var n = 6, step = span / n;
          ctx.moveTo(mid - span / 2, 0);
          for (var i = 0; i < n; i++) {
            ctx.lineTo(mid - span / 2 + (i + 0.5) * step, i % 2 === 0 ? -7 : 7);
          }
          ctx.lineTo(mid + span / 2, 0);
          ctx.stroke();
        } else if (type === "capacitor") {
          ctx.beginPath();
          ctx.moveTo(mid - 4, -12); ctx.lineTo(mid - 4, 12);
          ctx.moveTo(mid + 4, -12); ctx.lineTo(mid + 4, 12);
          ctx.moveTo(mid - span / 2, 0); ctx.lineTo(mid - 4, 0);
          ctx.moveTo(mid + 4, 0); ctx.lineTo(mid + span / 2, 0);
          ctx.stroke();
        } else if (type === "inductor") {
          ctx.beginPath();
          var loops = 4, r = span / (loops * 2);
          for (var k = 0; k < loops; k++) {
            ctx.arc(mid - span / 2 + r * (2 * k + 1), 0, r, Math.PI, 0, false);
          }
          ctx.stroke();
        } else if (type === "battery") {
          ctx.beginPath();
          ctx.moveTo(mid - 4, -13); ctx.lineTo(mid - 4, 13);
          ctx.moveTo(mid + 4, -7); ctx.lineTo(mid + 4, 7);
          ctx.moveTo(mid - span / 2, 0); ctx.lineTo(mid - 4, 0);
          ctx.moveTo(mid + 4, 0); ctx.lineTo(mid + span / 2, 0);
          ctx.stroke();
        } else if (type === "ac") {
          ctx.beginPath(); ctx.arc(mid, 0, 12, 0, Math.PI * 2); ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(mid - 7, 0);
          ctx.bezierCurveTo(mid - 3, -8, mid + 3, 8, mid + 7, 0);
          ctx.stroke();
        }
        ctx.restore();
        if (label) {
          P.text((x1 + x2) / 2, (y1 + y2) / 2, label, { align: "center", dy: -16, weight: 600 });
        }
      };

      return P;
    };

    resize();
    if (window.ResizeObserver) {
      new ResizeObserver(function () { resize(); self.draw(); }).observe(parent);
    } else {
      window.addEventListener("resize", function () { resize(); self.draw(); });
    }
    window.addEventListener("spring:theme", function () { self.draw(); });
    window.addEventListener("beforeprint", function () { printLightMode = true; self.draw(); });
    window.addEventListener("afterprint", function () { printLightMode = false; self.draw(); });
    return self;
  }

  /* ---------- Widget Shell ---------- */
  function createWidget(target, opts) {
    opts = opts || {};
    var host = typeof target === "string" ? document.getElementById(target) : target;
    if (!host) throw new Error("SpringPhy: target container not found");
    host.classList.add("phy-widget");
    host.innerHTML = "";

    if (opts.title || opts.description) {
      var head = document.createElement("div");
      head.className = "phy-head";
      if (opts.tag) {
        var tag = document.createElement("span");
        tag.className = "phy-tag";
        tag.textContent = opts.tag;
        head.appendChild(tag);
      }
      if (opts.title) {
        var h4 = document.createElement("h4");
        h4.textContent = opts.title;
        head.appendChild(h4);
      }
      if (opts.description) {
        var p = document.createElement("p");
        p.textContent = opts.description;
        head.appendChild(p);
      }
      host.appendChild(head);
    }

    var stage = document.createElement("div");
    stage.className = "phy-stage";
    var controls = document.createElement("div");
    controls.className = "phy-controls";
    var readouts = document.createElement("div");
    readouts.className = "phy-readouts";

    host.append(stage, controls, readouts);

    if (opts.caption) {
      var cap = document.createElement("div");
      cap.className = "phy-caption";
      cap.textContent = opts.caption;
      host.appendChild(cap);
    }

    var resetters = [];
    var updateFns = [];
    function triggerUpdate() {
      updateFns.forEach(function (fn) { fn(); });
    }

    var w = {
      el: host,
      stage: stage,
      controls: controls,
      readouts: readouts,
      onUpdate: function (fn) { updateFns.push(fn); return w; },
      update: triggerUpdate,
      reset: function () { resetters.forEach(function (fn) { fn(); }); triggerUpdate(); },
      canvas: function (cOpts) {
        var sc = createScene(stage, cOpts);
        updateFns.push(function () { sc.draw(); });
        return sc;
      },
      slider: function (o) {
        var id = "phy-sl-" + Math.random().toString(36).slice(2, 8);
        var wrap = document.createElement("span");
        wrap.className = "phy-ctl";
        var lab = document.createElement("label");
        lab.setAttribute("for", id);
        lab.textContent = o.label;
        var inp = document.createElement("input");
        inp.type = "range";
        inp.id = id;
        inp.min = o.min; inp.max = o.max;
        inp.step = o.step == null ? "any" : o.step;
        inp.value = o.value;
        var out = document.createElement("span");
        out.className = "phy-ctl-val";
        function formatVal(v) {
          if (o.fmt) return o.fmt(v);
          return fmt(v, o.digits != null ? o.digits : 2) + (o.unit ? " " + o.unit : "");
        }
        out.textContent = formatVal(parseFloat(inp.value));
        inp.addEventListener("input", function () {
          var v = parseFloat(inp.value);
          out.textContent = formatVal(v);
          if (o.onChange) o.onChange(v);
          triggerUpdate();
        });
        wrap.append(lab, inp, out);
        controls.appendChild(wrap);
        resetters.push(function () {
          inp.value = o.value;
          out.textContent = formatVal(parseFloat(o.value));
          if (o.onChange) o.onChange(parseFloat(o.value));
        });
        return {
          el: inp,
          value: function () { return parseFloat(inp.value); },
          set: function (v) { inp.value = v; out.textContent = formatVal(v); }
        };
      },
      number: function (o) {
        var id = "phy-num-" + Math.random().toString(36).slice(2, 8);
        var wrap = document.createElement("span");
        wrap.className = "phy-ctl";
        var lab = document.createElement("label");
        lab.setAttribute("for", id);
        lab.textContent = o.label;
        var inp = document.createElement("input");
        inp.type = "number";
        inp.id = id;
        if (o.min != null) inp.min = o.min;
        if (o.max != null) inp.max = o.max;
        if (o.step != null) inp.step = o.step;
        inp.value = o.value;
        wrap.append(lab, inp);
        if (o.unit) {
          var u = document.createElement("span");
          u.className = "phy-ctl-val";
          u.textContent = o.unit;
          wrap.appendChild(u);
        }
        inp.addEventListener("input", function () {
          var v = parseFloat(inp.value);
          if (!isNaN(v)) {
            if (o.onChange) o.onChange(v);
            triggerUpdate();
          }
        });
        controls.appendChild(wrap);
        resetters.push(function () {
          inp.value = o.value;
          if (o.onChange) o.onChange(parseFloat(o.value));
        });
        return {
          el: inp,
          value: function () { return parseFloat(inp.value); },
          set: function (v) { inp.value = v; }
        };
      },
      segmented: function (o) {
        var wrap = document.createElement("span");
        wrap.className = "phy-ctl";
        if (o.label) {
          var lab = document.createElement("span");
          lab.className = "phy-ctl-label";
          lab.textContent = o.label;
          wrap.appendChild(lab);
        }
        var seg = document.createElement("span");
        seg.className = "phy-seg";
        seg.setAttribute("role", "group");
        var cur = o.value;
        var btns = (o.options || []).map(function (pair) {
          var b = document.createElement("button");
          b.type = "button";
          b.textContent = pair[1];
          b.setAttribute("aria-pressed", String(pair[0] === cur));
          b.addEventListener("click", function () {
            cur = pair[0];
            btns.forEach(function (x) { x.b.setAttribute("aria-pressed", String(x.v === cur)); });
            if (o.onChange) o.onChange(cur);
            triggerUpdate();
          });
          seg.appendChild(b);
          return { v: pair[0], b: b };
        });
        wrap.appendChild(seg);
        controls.appendChild(wrap);
        resetters.push(function () {
          cur = o.value;
          btns.forEach(function (x) { x.b.setAttribute("aria-pressed", String(x.v === cur)); });
          if (o.onChange) o.onChange(cur);
        });
        return { value: function () { return cur; } };
      },
      checkbox: function (o) {
        var wrap = document.createElement("label");
        wrap.className = "phy-ctl";
        var cb = document.createElement("input");
        cb.type = "checkbox";
        cb.checked = !!o.checked;
        cb.addEventListener("change", function () {
          if (o.onChange) o.onChange(cb.checked);
          triggerUpdate();
        });
        wrap.append(cb, document.createTextNode(o.label));
        controls.appendChild(wrap);
        resetters.push(function () {
          cb.checked = !!o.checked;
          if (o.onChange) o.onChange(cb.checked);
        });
        return { el: cb, checked: function () { return cb.checked; } };
      },
      button: function (label, onClick, cls) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = cls || "btn btn-ghost btn-sm";
        b.textContent = label;
        b.addEventListener("click", function () { if (onClick) onClick(); });
        controls.appendChild(b);
        return b;
      },
      readout: function (label, initial) {
        var pill = document.createElement("span");
        pill.className = "phy-readout";
        var b = document.createElement("b");
        b.textContent = initial == null ? "\u2014" : String(initial);
        pill.append(document.createTextNode(label + ": "), b);
        readouts.appendChild(pill);
        return {
          el: pill,
          set: function (val) { b.textContent = String(val); },
          setHtml: function (html) { b.innerHTML = html; }
        };
      }
    };
    return w;
  }

  window.SpringPhy = {
    constants: CONSTANTS,
    fmt: fmt,
    fmtSI: fmtSI,
    linspace: linspace,
    integrate: integrate,
    rk4: rk4,
    createWidget: createWidget,
    createScene: createScene
  };
})();
