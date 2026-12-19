/* ==========================================================================
   DSA Viz — Shared Persistent SVG Component Library & Animation Engine
   - Zero full-SVG replacements between steps (keeps DOM nodes alive for real
     CSS transform / arrow-draw / travelling-value motion scaled by Speed).
   - Strict visual role table: neutral, active, compare, move, done, pivot, error.
   - Reusable components: createMemoryDiagram, createArrayStrip, createVarStrip.
   - Predict mode shuffles options and triggers at every decision point.
   - Mobile <= 640px collapses Legend & Custom Input so diagram + active line +
     caption are simultaneously visible.
   ========================================================================== */
(function (global) {
  "use strict";

  var SVG_NS = "http://www.w3.org/2000/svg";
  var REDUCED = Boolean(
    global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)").matches
  );

  var ROLE_META = {
    neutral: ["sem-neutral", "□ Neutral / Name"],
    active: ["sem-active", "▸ Active / Pointer"],
    compare: ["sem-compare", "? Compare / Test"],
    move: ["sem-move", "⇄ Move / Copy / Write"],
    done: ["sem-done", "✓ Sorted / Done"],
    pivot: ["sem-pivot", "◆ Pivot / Visited"],
    error: ["sem-error", "✕ Mistake / Error"],
    within: ["sem-done", "✓ Within budget"],
    over: ["sem-error", "▲ Over budget"]
  };

  var ROLE_COLORS = {
    neutral: { fill: "var(--surface)", stroke: "var(--border-strong)", text: "var(--heading)", dash: "" },
    active: { fill: "var(--sem-active-bg)", stroke: "var(--sem-active)", text: "var(--sem-active)", dash: "" },
    compare: { fill: "var(--sem-compare-bg)", stroke: "var(--sem-compare)", text: "var(--sem-compare)", dash: "" },
    move: { fill: "var(--sem-swap-bg)", stroke: "var(--sem-swap)", text: "var(--sem-swap)", dash: "4 2" },
    done: { fill: "var(--sem-done-bg)", stroke: "var(--sem-done)", text: "var(--sem-done)", dash: "" },
    pivot: { fill: "var(--sem-pivot-bg)", stroke: "var(--sem-pivot)", text: "var(--sem-pivot)", dash: "" },
    error: { fill: "var(--sem-error-bg)", stroke: "var(--sem-error)", text: "var(--sem-error)", dash: "" },
    within: { fill: "var(--sem-done-bg)", stroke: "var(--sem-done)", text: "var(--sem-done)", dash: "" },
    over: { fill: "var(--sem-error-bg)", stroke: "var(--sem-error)", text: "var(--sem-error)", dash: "" }
  };

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function svgEl(tag, attrs, text) {
    var n = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (attrs[k] != null) n.setAttribute(k, String(attrs[k]));
      });
    }
    if (text != null) n.textContent = String(text);
    return n;
  }

  function shuffledOptions(predict) {
    var opts = (predict.options || []).map(function (label, idx) {
      return { label: label, isRight: idx === predict.answer };
    });
    for (var i = opts.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = opts[i];
      opts[i] = opts[j];
      opts[j] = tmp;
    }
    return opts;
  }

  function renderLegend(parent, roles) {
    var list = roles && roles.length ? roles : ["active", "compare", "move", "done", "error"];
    var leg = el("div", "sem-legend");
    leg.setAttribute("aria-label", "Visual color and symbol legend");
    list.forEach(function (r) {
      var meta = ROLE_META[r];
      if (meta) leg.appendChild(el("span", "sem-pill " + meta[0], meta[1]));
    });
    parent.appendChild(leg);
  }

  /* --------------------------------------------------------------------------
     Reusable Component 1: Persistent Array Strip (Cells + Pointers + Motion)
     -------------------------------------------------------------------------- */
  function createArrayStrip(svg, opts) {
    var cfg = opts || {};
    var x0 = cfg.x || 16;
    var y0 = cfg.y || 34;
    var totalW = cfg.width || 488;
    var cellH = cfg.height || 44;

    var layer = svgEl("g", { class: "viz-array-layer" });
    var ptrLayer = svgEl("g", { class: "viz-ptr-layer" });
    var flyLayer = svgEl("g", { class: "viz-fly-layer" });
    var defs = svg.querySelector("defs") || svgEl("defs", {});
    if (!defs.parentNode) svg.appendChild(defs);
    if (!defs.querySelector("#viz-err-hatch")) {
      var pat = svgEl("pattern", { id: "viz-err-hatch", width: 8, height: 8, patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)" });
      pat.appendChild(svgEl("rect", { width: 8, height: 8, fill: "var(--sem-error-bg)" }));
      pat.appendChild(svgEl("line", { x1: 0, y1: 0, x2: 0, y2: 8, stroke: "var(--sem-error)", "stroke-width": 2 }));
      defs.appendChild(pat);
    }
    var errGroup = svgEl("g", { class: "viz-anim-g", style: "opacity:0" });
    errGroup.appendChild(svgEl("rect", { x: 0, y: 0, width: 52, height: cellH, rx: 5, fill: "url(#viz-err-hatch)", stroke: "var(--sem-error)", "stroke-width": 2, "stroke-dasharray": "4 2" }));
    errGroup.appendChild(svgEl("text", { x: 26, y: cellH / 2 + 5, "text-anchor": "middle", "font-size": 12, "font-weight": 700, "font-family": "var(--font-mono)", fill: "var(--sem-error)" }, "✕ OOB"));
    errGroup.appendChild(svgEl("text", { x: 26, y: cellH + 15, "text-anchor": "middle", "font-size": 10, "font-weight": 700, "font-family": "var(--font-mono)", fill: "var(--sem-error)" }, ""));
    svg.appendChild(layer);
    svg.appendChild(errGroup);
    svg.appendChild(ptrLayer);
    svg.appendChild(flyLayer);

    var cellMap = Object.create(null);
    var ptrMap = Object.create(null);
    var lastSlots = {};

    return {
      update: function (items, state) {
        state = state || {};
        var n = Math.max(1, items.length + (state.errorSlot ? 1 : 0));
        var cellW = Math.min(70, Math.floor(totalW / n));
        var startX = x0 + Math.floor((totalW - cellW * n) / 2);
        var seen = Object.create(null);

        items.forEach(function (item, idx) {
          var key = typeof item === "object" && item !== null ? String(item.id) : "slot-" + idx;
          var val = typeof item === "object" && item !== null ? item.value : item;
          var role = (state.roles && state.roles[idx]) || "neutral";
          var rc = ROLE_COLORS[role] || ROLE_COLORS.neutral;
          seen[key] = true;

          var g = cellMap[key];
          if (!g) {
            g = svgEl("g", { class: "viz-cell-g", "data-cell-key": key });
            var rect = svgEl("rect", {
              class: "viz-cell-box",
              x: 0,
              y: 0,
              width: cellW - 4,
              height: cellH,
              rx: 5,
              "stroke-width": 2
            });
            var txt = svgEl("text", {
              x: (cellW - 4) / 2,
              y: cellH / 2 + 5,
              "text-anchor": "middle",
              "font-size": 14,
              "font-weight": 700,
              "font-family": "var(--font-mono)"
            });
            var idxTxt = svgEl("text", {
              x: (cellW - 4) / 2,
              y: cellH + 15,
              "text-anchor": "middle",
              "font-size": 11,
              "font-family": "var(--font-mono)",
              fill: "var(--dim)"
            });
            var negTxt = svgEl("text", {
              x: (cellW - 4) / 2,
              y: cellH + 28,
              "text-anchor": "middle",
              "font-size": 10,
              "font-family": "var(--font-mono)",
              fill: "var(--sem-done)"
            });
            g.appendChild(rect);
            g.appendChild(txt);
            g.appendChild(idxTxt);
            g.appendChild(negTxt);
            layer.appendChild(g);
            cellMap[key] = g;
          }

          var tx = startX + idx * cellW + 2;
          g.style.transform = "translate(" + tx + "px, " + y0 + "px)";
          var rEl = g.children[0];
          var vEl = g.children[1];
          var iEl = g.children[2];
          var nEl = g.children[3];
          rEl.setAttribute("width", String(cellW - 4));
          rEl.setAttribute("fill", rc.fill);
          rEl.setAttribute("stroke", rc.stroke);
          rEl.setAttribute("stroke-dasharray", rc.dash);
          vEl.setAttribute("x", String((cellW - 4) / 2));
          vEl.setAttribute("fill", role === "neutral" ? "var(--heading)" : rc.text);
          vEl.textContent = String(val);
          iEl.setAttribute("x", String((cellW - 4) / 2));
          iEl.textContent = "[" + idx + "]";
          if (cfg.showNegIdx) {
            nEl.setAttribute("x", String((cellW - 4) / 2));
            nEl.textContent = "[" + (idx - items.length) + "]";
          } else {
            nEl.textContent = "";
          }
          lastSlots[idx] = { x: tx + (cellW - 4) / 2, y: y0 + cellH / 2 };
        });

        if (state.errorSlot) {
          var exIdx = items.length;
          var exTx = startX + exIdx * cellW + 2;
          errGroup.style.opacity = "1";
          errGroup.style.transform = "translate(" + exTx + "px, " + y0 + "px)";
          errGroup.children[0].setAttribute("width", String(cellW - 4));
          errGroup.children[1].setAttribute("x", String((cellW - 4) / 2));
          errGroup.children[1].textContent = "✕ ERR";
          errGroup.children[2].setAttribute("x", String((cellW - 4) / 2));
          errGroup.children[2].textContent = state.errorSlot.label || "[" + exIdx + "]";
        } else {
          errGroup.style.opacity = "0";
        }

        Object.keys(cellMap).forEach(function (k) {
          if (!seen[k]) {
            cellMap[k].remove();
            delete cellMap[k];
          }
        });

        // Named pointers above cells
        var pointers = state.pointers || {};
        var seenPtr = Object.create(null);
        Object.keys(pointers).forEach(function (pname) {
          var pIdx = pointers[pname];
          if (pIdx == null || pIdx < 0 || pIdx >= items.length) return;
          seenPtr[pname] = true;
          var pg = ptrMap[pname];
          if (!pg) {
            pg = svgEl("g", { class: "viz-ptr-g", "data-ptr-key": pname });
            var pt = svgEl("text", {
              x: 0,
              y: 0,
              "text-anchor": "middle",
              "font-size": 12,
              "font-weight": 700,
              "font-family": "var(--font-mono)",
              fill: "var(--sem-active)"
            });
            pg.appendChild(pt);
            ptrLayer.appendChild(pg);
            ptrMap[pname] = pg;
          }
          var cx = startX + pIdx * cellW + cellW / 2;
          pg.style.transform = "translate(" + cx + "px, " + (y0 - 8) + "px)";
          pg.children[0].textContent = "▸ " + pname + "=" + pIdx;
        });
        Object.keys(ptrMap).forEach(function (k) {
          if (!seenPtr[k]) {
            ptrMap[k].remove();
            delete ptrMap[k];
          }
        });

        // Optional flying value badge from cell -> var/target
        flyLayer.innerHTML = "";
        if (state.fly && lastSlots[state.fly.fromIdx] && state.fly.toX != null) {
          var srcPos = lastSlots[state.fly.fromIdx];
          var chip = svgEl("g", { class: "viz-fly-chip" });
          chip.style.transform = "translate(" + srcPos.x + "px, " + srcPos.y + "px)";
          chip.appendChild(
            svgEl("rect", {
              x: -22,
              y: -12,
              width: 44,
              height: 24,
              rx: 5,
              fill: "var(--sem-swap-bg)",
              stroke: "var(--sem-swap)",
              "stroke-width": 2,
              "stroke-dasharray": "4 2"
            })
          );
          chip.appendChild(
            svgEl("text", {
              x: 0,
              y: 4,
              "text-anchor": "middle",
              "font-size": 12,
              "font-weight": 700,
              "font-family": "var(--font-mono)",
              fill: "var(--sem-swap)"
            }, state.fly.text)
          );
          flyLayer.appendChild(chip);
          requestAnimationFrame(function () {
            requestAnimationFrame(function () {
              chip.style.transform = "translate(" + state.fly.toX + "px, " + state.fly.toY + "px)";
            });
          });
        }
      },
      slotCenter: function (idx) {
        return lastSlots[idx] || { x: x0, y: y0 };
      }
    };
  }

  /* --------------------------------------------------------------------------
     Reusable Component 2: Persistent Variable Boxes + Condition Test Badge
     -------------------------------------------------------------------------- */
  function createVarStrip(svg, opts) {
    var cfg = opts || {};
    var x0 = cfg.x || 16;
    var y0 = cfg.y || 112;
    var totalW = cfg.width || 488;
    var boxH = 50;

    var layer = svgEl("g", { class: "viz-var-layer" });
    var condGroup = svgEl("g", { class: "viz-anim-g" });
    var condRect = svgEl("rect", { x: x0, y: y0 + 62, width: totalW, height: 28, rx: 5, "stroke-width": 1.5 });
    var condText = svgEl("text", {
      x: x0 + totalW / 2,
      y: y0 + 80,
      "text-anchor": "middle",
      "font-size": 12,
      "font-weight": 700,
      "font-family": "var(--font-mono)"
    });
    condGroup.appendChild(condRect);
    condGroup.appendChild(condText);
    svg.appendChild(layer);
    svg.appendChild(condGroup);

    var varMap = Object.create(null);

    return {
      update: function (varsList, state) {
        state = state || {};
        var n = Math.max(1, varsList.length);
        var gap = 10;
        var boxW = Math.floor((totalW - gap * (n - 1)) / n);
        var seen = Object.create(null);

        varsList.forEach(function (v, idx) {
          seen[v.name] = true;
          var role = v.role || "neutral";
          var rc = ROLE_COLORS[role] || ROLE_COLORS.neutral;
          var g = varMap[v.name];
          if (!g) {
            g = svgEl("g", { class: "viz-var-g", "data-var-key": v.name });
            g.appendChild(svgEl("rect", { class: "viz-var-box", x: 0, y: 0, width: boxW, height: boxH, rx: 6, "stroke-width": 1.8 }));
            g.appendChild(svgEl("text", { x: boxW / 2, y: 17, "text-anchor": "middle", "font-size": 11, "font-family": "var(--font-mono)", fill: "var(--muted)" }));
            g.appendChild(svgEl("text", { x: boxW / 2, y: 38, "text-anchor": "middle", "font-size": 14, "font-weight": 700, "font-family": "var(--font-mono)" }));
            layer.appendChild(g);
            varMap[v.name] = g;
          }
          var tx = x0 + idx * (boxW + gap);
          g.style.transform = "translate(" + tx + "px, " + y0 + "px)";
          g.children[0].setAttribute("width", String(boxW));
          g.children[0].setAttribute("fill", rc.fill);
          g.children[0].setAttribute("stroke", rc.stroke);
          g.children[0].setAttribute("stroke-dasharray", rc.dash);
          g.children[1].setAttribute("x", String(boxW / 2));
          g.children[1].textContent = v.name;
          g.children[2].setAttribute("x", String(boxW / 2));
          g.children[2].setAttribute("fill", role === "neutral" ? "var(--heading)" : rc.text);
          g.children[2].textContent = v.value == null ? "—" : String(v.value);
        });

        Object.keys(varMap).forEach(function (k) {
          if (!seen[k]) {
            varMap[k].remove();
            delete varMap[k];
          }
        });

        if (state.condBadge) {
          condGroup.style.opacity = "1";
          var cc = ROLE_COLORS.compare;
          condRect.setAttribute("fill", cc.fill);
          condRect.setAttribute("stroke", cc.stroke);
          condText.setAttribute("fill", cc.text);
          condText.textContent = "? " + state.condBadge;
        } else {
          condGroup.style.opacity = "0";
        }
      },
      varCenter: function (idx, total) {
        var n = Math.max(1, total);
        var gap = 10;
        var boxW = Math.floor((totalW - gap * (n - 1)) / n);
        return { x: x0 + idx * (boxW + gap) + boxW / 2, y: y0 + boxH / 2 };
      }
    };
  }

  /* --------------------------------------------------------------------------
     Reusable Component 3: Persistent Names-to-Objects Memory Diagram
     - Neutral name labels in scopes, persistent list objects in object memory,
       animated growing arrows on binding, travelling value chips on copy/write.
     -------------------------------------------------------------------------- */
  function createMemoryDiagram(svg, opts) {
    var cfg = opts || {};
    var leftW = cfg.leftW || 175;
    var objX = cfg.objX || 215;
    var objW = cfg.objW || 285;

    var hdrLayer = svgEl("g", {});
    hdrLayer.appendChild(svgEl("text", { x: 16, y: 20, "font-size": 11, "font-weight": 700, "font-family": "var(--font-mono)", fill: "var(--muted)" }, "NAMES (scopes)"));
    hdrLayer.appendChild(svgEl("text", { x: objX, y: 20, "font-size": 11, "font-weight": 700, "font-family": "var(--font-mono)", fill: "var(--muted)" }, "OBJECT MEMORY"));
    svg.appendChild(hdrLayer);

    var scopeLayer = svgEl("g", {});
    var objLayer = svgEl("g", {});
    var arrowLayer = svgEl("g", {});
    var flyLayer = svgEl("g", {});
    svg.appendChild(scopeLayer);
    svg.appendChild(objLayer);
    svg.appendChild(arrowLayer);
    svg.appendChild(flyLayer);

    var nameMap = Object.create(null);
    var objMap = Object.create(null);
    var arrowMap = Object.create(null);
    var prevBindings = Object.create(null);

    return {
      update: function (model) {
        model = model || {};
        var scopes = model.scopes || [];
        var objects = model.objects || [];

        // Layout scopes & neutral name cards on left
        scopeLayer.innerHTML = "";
        var curY = 30;
        var nameCoords = Object.create(null);
        var seenNames = Object.create(null);

        scopes.forEach(function (sc) {
          var activeScope = sc.active;
          var scRows = sc.vars || [];
          var scH = 26 + scRows.length * 36;
          scopeLayer.appendChild(
            svgEl("rect", {
              x: 14,
              y: curY,
              width: leftW,
              height: scH,
              rx: 7,
              fill: activeScope ? "var(--sem-active-bg)" : "var(--surface)",
              stroke: activeScope ? "var(--sem-active)" : "var(--border)",
              "stroke-width": activeScope ? 1.8 : 1.2
            })
          );
          scopeLayer.appendChild(
            svgEl("text", {
              x: 24,
              y: curY + 17,
              "font-size": 10,
              "font-weight": 700,
              "font-family": "var(--font-mono)",
              fill: activeScope ? "var(--sem-active)" : "var(--muted)"
            }, sc.title)
          );

          scRows.forEach(function (vr, ri) {
            var fullKey = sc.id + ":" + vr.name;
            seenNames[fullKey] = true;
            var ny = curY + 24 + ri * 34;
            var ng = nameMap[fullKey];
            if (!ng) {
              ng = svgEl("g", { class: "viz-var-g", "data-mem-name": fullKey });
              ng.appendChild(svgEl("rect", { class: "viz-var-box", x: 0, y: 0, width: leftW - 20, height: 28, rx: 5, "stroke-width": 1.6 }));
              ng.appendChild(svgEl("text", { x: 10, y: 18, "font-size": 12, "font-weight": 700, "font-family": "var(--font-mono)" }));
              nameMap[fullKey] = ng;
            }
            // Names always keep neutral identity styling!
            var nc = ROLE_COLORS.neutral;
            ng.style.transform = "translate(24px, " + ny + "px)";
            ng.children[0].setAttribute("fill", vr.bound ? nc.fill : "var(--bg-soft)");
            ng.children[0].setAttribute("stroke", vr.bound ? nc.stroke : "var(--border)");
            ng.children[1].setAttribute("fill", vr.bound ? nc.text : "var(--dim)");
            ng.children[1].textContent = vr.label || (vr.bound ? vr.name : vr.name + " (unset)");
            scopeLayer.appendChild(ng);
            nameCoords[fullKey] = { x: 24 + leftW - 20, y: ny + 14, target: vr.target, role: vr.arrowRole || "active" };
          });
          curY += scH + 10;
        });

        Object.keys(nameMap).forEach(function (k) {
          if (!seenNames[k]) delete nameMap[k];
        });

        // Persistent list objects on right
        var objCoords = Object.create(null);
        var seenObjs = Object.create(null);
        var oy = 38;
        objects.forEach(function (obj) {
          seenObjs[obj.id] = true;
          var og = objMap[obj.id];
          var arr = obj.values || [];
          var cellW = Math.min(54, Math.floor(objW / Math.max(1, arr.length)));
          if (!og) {
            og = svgEl("g", { class: "viz-obj-g", "data-mem-obj": obj.id });
            og.appendChild(svgEl("text", { x: 0, y: -6, "font-size": 11, "font-family": "var(--font-mono)", fill: "var(--muted)" }));
            og.appendChild(svgEl("g", {}));
            objLayer.appendChild(og);
            objMap[obj.id] = og;
          }
          og.style.transform = "translate(" + objX + "px, " + oy + "px)";
          og.children[0].textContent = obj.label;
          var cellsWrap = og.children[1];
          cellsWrap.innerHTML = "";
          if (arr.length === 0) {
            cellsWrap.appendChild(svgEl("rect", { x: 0, y: 0, width: 96, height: 38, rx: 5, fill: "var(--surface)", stroke: "var(--border-strong)", "stroke-width": 1.6 }));
            cellsWrap.appendChild(svgEl("text", { x: 48, y: 24, "text-anchor": "middle", "font-size": 12, "font-family": "var(--font-mono)", fill: "var(--dim)" }, "[] (empty)"));
          } else {
            arr.forEach(function (val, ci) {
              var role = (obj.cellRoles && obj.cellRoles[ci]) || obj.role || "neutral";
              var cc = ROLE_COLORS[role] || ROLE_COLORS.neutral;
              var cx = ci * cellW;
              cellsWrap.appendChild(svgEl("rect", {
                class: "viz-cell-box",
                x: cx,
                y: 0,
                width: cellW,
                height: 40,
                fill: cc.fill,
                stroke: cc.stroke,
                "stroke-dasharray": cc.dash,
                "stroke-width": 1.8
              }));
              cellsWrap.appendChild(svgEl("text", {
                x: cx + cellW / 2,
                y: 25,
                "text-anchor": "middle",
                "font-size": 13,
                "font-weight": 700,
                "font-family": "var(--font-mono)",
                fill: role === "neutral" ? "var(--heading)" : cc.text
              }, String(val)));
              cellsWrap.appendChild(svgEl("text", {
                x: cx + cellW / 2,
                y: 54,
                "text-anchor": "middle",
                "font-size": 10,
                "font-family": "var(--font-mono)",
                fill: "var(--dim)"
              }, "[" + ci + "]"));
            });
          }
          objCoords[obj.id] = { x: objX - 6, y: oy + 20, cellW: cellW, topY: oy };
          oy += 86;
        });

        Object.keys(objMap).forEach(function (k) {
          if (!seenObjs[k]) {
            objMap[k].remove();
            delete objMap[k];
          }
        });

        // Persistent arrows with animated draw-in when newly bound/rebound
        var seenArrows = Object.create(null);
        Object.keys(nameCoords).forEach(function (fullKey) {
          var nc = nameCoords[fullKey];
          if (!nc.target || !objCoords[nc.target]) return;
          seenArrows[fullKey] = true;
          var oc = objCoords[nc.target];
          var rc = ROLE_COLORS[nc.role] || ROLE_COLORS.active;
          var dx = oc.x - nc.x;
          var dy = oc.y - nc.y;
          var len = Math.ceil(Math.hypot(dx, dy)) + 10;
          var ag = arrowMap[fullKey];
          if (!ag) {
            ag = svgEl("g", { class: "viz-anim-g" });
            ag.appendChild(svgEl("line", { class: "viz-arrow-line", "stroke-width": 2.4 }));
            ag.appendChild(svgEl("circle", { r: 4 }));
            arrowLayer.appendChild(ag);
            arrowMap[fullKey] = ag;
          }
          var lineEl = ag.children[0];
          var dotEl = ag.children[1];
          lineEl.setAttribute("x1", String(nc.x));
          lineEl.setAttribute("y1", String(nc.y));
          lineEl.setAttribute("x2", String(oc.x));
          lineEl.setAttribute("y2", String(oc.y));
          lineEl.setAttribute("stroke", rc.stroke);
          dotEl.setAttribute("cx", String(oc.x + 2));
          dotEl.setAttribute("cy", String(oc.y));
          dotEl.setAttribute("fill", rc.stroke);

          if (prevBindings[fullKey] !== nc.target) {
            lineEl.setAttribute("stroke-dasharray", String(len));
            lineEl.setAttribute("stroke-dashoffset", String(len));
            requestAnimationFrame(function () {
              requestAnimationFrame(function () {
                lineEl.setAttribute("stroke-dashoffset", "0");
              });
            });
          } else {
            lineEl.setAttribute("stroke-dasharray", rc.dash || "");
            lineEl.setAttribute("stroke-dashoffset", "0");
          }
          prevBindings[fullKey] = nc.target;
        });

        Object.keys(arrowMap).forEach(function (k) {
          if (!seenArrows[k]) {
            arrowMap[k].remove();
            delete arrowMap[k];
            delete prevBindings[k];
          }
        });

        // Travelling value chip on copy or write
        flyLayer.innerHTML = "";
        if (model.flyingValue && objCoords[model.flyingValue.toObj]) {
          var fv = model.flyingValue;
          var destObj = objCoords[fv.toObj];
          var destX = objX + (fv.toSlot || 0) * destObj.cellW + destObj.cellW / 2;
          var destY = destObj.topY + 20;
          var startX = fv.fromX != null ? fv.fromX : 90;
          var startY = fv.fromY != null ? fv.fromY : destY;
          if (fv.fromObj && objCoords[fv.fromObj]) {
            var srcObj = objCoords[fv.fromObj];
            startX = objX + (fv.fromSlot || 0) * srcObj.cellW + srcObj.cellW / 2;
            startY = srcObj.topY + 20;
          }
          var chip = svgEl("g", { class: "viz-fly-chip" });
          chip.style.transform = "translate(" + startX + "px, " + startY + "px)";
          chip.appendChild(svgEl("rect", {
            x: -20, y: -12, width: 40, height: 24, rx: 5,
            fill: "var(--sem-swap-bg)", stroke: "var(--sem-swap)", "stroke-width": 2, "stroke-dasharray": "4 2"
          }));
          chip.appendChild(svgEl("text", {
            x: 0, y: 4, "text-anchor": "middle", "font-size": 12, "font-weight": 700, "font-family": "var(--font-mono)", fill: "var(--sem-swap)"
          }, String(fv.text)));
          flyLayer.appendChild(chip);
          requestAnimationFrame(function () {
            requestAnimationFrame(function () {
              chip.style.transform = "translate(" + destX + "px, " + destY + "px)";
            });
          });
        }
      }
    };
  }

  /* --------------------------------------------------------------------------
     Reusable Component 4: Persistent Branch Diagram (if / elif / else cards)
     -------------------------------------------------------------------------- */
  function createBranchDiagram(svg, opts) {
    var cfg = opts || {};
    var x0 = cfg.x || 16;
    var y0 = cfg.y || 14;
    var totalW = cfg.width || 488;
    var rowH = cfg.rowHeight || 38;
    var gap = cfg.gap || 8;

    var layer = svgEl("g", { class: "viz-branch-layer" });
    svg.appendChild(layer);
    var rowMap = Object.create(null);

    return {
      update: function (branches) {
        branches = branches || [];
        var seen = Object.create(null);
        branches.forEach(function (b, idx) {
          var key = String(b.id || "b-" + idx);
          seen[key] = true;
          var role = b.role || "neutral";
          var rc = ROLE_COLORS[role] || ROLE_COLORS.neutral;
          var g = rowMap[key];
          if (!g) {
            g = svgEl("g", { class: "viz-anim-g", "data-branch-key": key });
            g.appendChild(svgEl("rect", { class: "viz-cell-box", x: 0, y: 0, width: totalW, height: rowH, rx: 6, "stroke-width": 1.8 }));
            g.appendChild(svgEl("text", { x: 12, y: rowH / 2 + 4, "font-size": 12, "font-weight": 700, "font-family": "var(--font-mono)" }));
            g.appendChild(svgEl("text", { x: totalW - 12, y: rowH / 2 + 4, "text-anchor": "end", "font-size": 12, "font-weight": 700, "font-family": "var(--font-mono)" }));
            layer.appendChild(g);
            rowMap[key] = g;
          }
          var ty = y0 + idx * (rowH + gap);
          g.style.transform = "translate(" + x0 + "px, " + ty + "px)";
          g.style.opacity = b.dimmed ? "0.48" : "1";
          g.children[0].setAttribute("fill", rc.fill);
          g.children[0].setAttribute("stroke", rc.stroke);
          g.children[0].setAttribute("stroke-dasharray", rc.dash);
          g.children[1].setAttribute("fill", role === "neutral" ? "var(--heading)" : rc.text);
          g.children[1].textContent = b.label || "";
          g.children[2].setAttribute("fill", role === "neutral" ? "var(--muted)" : rc.text);
          g.children[2].textContent = b.badge || "";
        });
        Object.keys(rowMap).forEach(function (k) {
          if (!seen[k]) {
            rowMap[k].remove();
            delete rowMap[k];
          }
        });
      }
    };
  }

  /* --------------------------------------------------------------------------
     Reusable Component 5: Persistent Dot Grid (Nested Loops & Halving)
     -------------------------------------------------------------------------- */
  function createDotGrid(svg, opts) {
    var cfg = opts || {};
    var x0 = cfg.x || 56;
    var y0 = cfg.y || 28;
    var gridW = cfg.width || 420;
    var gridH = cfg.height || 148;

    var axisLayer = svgEl("g", {});
    var dotLayer = svgEl("g", {});
    svg.appendChild(axisLayer);
    svg.appendChild(dotLayer);
    var dotMap = Object.create(null);

    return {
      update: function (model) {
        model = model || {};
        var cols = Math.max(1, model.cols || 1);
        var rows = Math.max(1, model.rows || 1);
        var stepX = Math.min(48, Math.floor(gridW / cols));
        var stepY = Math.min(34, Math.floor(gridH / rows));
        var startX = x0 + Math.floor((gridW - stepX * cols) / 2);
        var startY = y0 + Math.floor((gridH - stepY * rows) / 2);
        var radius = Math.max(4, Math.min(11, Math.floor(Math.min(stepX, stepY) * 0.34)));

        axisLayer.innerHTML = "";
        (model.colLabels || []).forEach(function (lbl, ci) {
          axisLayer.appendChild(svgEl("text", {
            x: startX + ci * stepX + stepX / 2,
            y: startY - 8,
            "text-anchor": "middle",
            "font-size": 10,
            "font-family": "var(--font-mono)",
            fill: "var(--muted)"
          }, lbl));
        });
        (model.rowLabels || []).forEach(function (lbl, ri) {
          axisLayer.appendChild(svgEl("text", {
            x: startX - 8,
            y: startY + ri * stepY + stepY / 2 + 4,
            "text-anchor": "end",
            "font-size": 10,
            "font-family": "var(--font-mono)",
            fill: "var(--muted)"
          }, lbl));
        });

        var seen = Object.create(null);
        (model.dots || []).forEach(function (d) {
          var key = String(d.key);
          seen[key] = true;
          var role = d.role || "neutral";
          var rc = ROLE_COLORS[role] || ROLE_COLORS.neutral;
          var cx = startX + d.c * stepX + stepX / 2;
          var cy = startY + d.r * stepY + stepY / 2;
          var g = dotMap[key];
          if (!g) {
            g = svgEl("g", { class: "viz-dot-g", "data-dot-key": key });
            g.appendChild(svgEl("circle", { class: "viz-dot-node", cx: 0, cy: 0, r: radius, "stroke-width": 1.8 }));
            g.appendChild(svgEl("text", { x: 0, y: 3, "text-anchor": "middle", "font-size": 9, "font-weight": 700, "font-family": "var(--font-mono)" }));
            dotLayer.appendChild(g);
            dotMap[key] = g;
          }
          g.style.transform = "translate(" + cx + "px, " + cy + "px)";
          g.children[0].setAttribute("r", String(role === "active" ? radius + 2 : radius));
          g.children[0].setAttribute("fill", rc.fill);
          g.children[0].setAttribute("stroke", rc.stroke);
          g.children[0].setAttribute("stroke-dasharray", rc.dash);
          g.children[1].setAttribute("fill", role === "neutral" ? "var(--dim)" : rc.text);
          g.children[1].textContent = d.mark || (role === "done" ? "✓" : role === "active" ? "▸" : "");
        });

        Object.keys(dotMap).forEach(function (k) {
          if (!seen[k]) {
            dotMap[k].remove();
            delete dotMap[k];
          }
        });
      }
    };
  }

  /* --------------------------------------------------------------------------
     Reusable Component 6: Persistent Growth-Rate Chart with 1 ms Budget Line
     -------------------------------------------------------------------------- */
  function createGrowthChart(svg, opts) {
    var cfg = opts || {};
    var x0 = cfg.x || 54;
    var y0 = cfg.y || 18;
    var w = cfg.width || 440;
    var h = cfg.height || 148;
    var maxN = cfg.maxN || 40;
    var maxOpsDefault = cfg.maxOps || 1200;
    var budgetOps = cfg.budgetOps || 1000;

    var gridLayer = svgEl("g", {});
    var curveLayer = svgEl("g", {});
    var exitLayer = svgEl("g", {});
    var cursorLine = svgEl("line", { x1: x0, y1: y0, x2: x0, y2: y0 + h, stroke: "var(--sem-active)", "stroke-width": 1.6, "stroke-dasharray": "3 3" });
    var leaderLayer = svgEl("g", {});
    var markerLayer = svgEl("g", {});
    var readoutLayer = svgEl("g", {});
    svg.appendChild(gridLayer);
    svg.appendChild(curveLayer);
    svg.appendChild(exitLayer);
    svg.appendChild(cursorLine);
    svg.appendChild(leaderLayer);
    svg.appendChild(markerLayer);
    svg.appendChild(readoutLayer);

    function pxX(nVal) {
      return x0 + ((Math.max(1, Math.min(maxN, nVal)) - 1) / Math.max(1, maxN - 1)) * w;
    }

    var lastScaleKey = null;
    var markerMap = Object.create(null);
    var leaderMap = Object.create(null);
    var readoutMap = Object.create(null);

    return {
      update: function (seriesList, curN, scaleMode) {
        seriesList = seriesList || [];
        var mode = scaleMode || "linear";
        var capOps = mode === "zoom" ? 150 : maxOpsDefault;

        function mapValY(opsVal) {
          if (mode === "log") {
            var lv = Math.log10(Math.max(1, opsVal));
            var maxLog = 12.5;
            return y0 + h - (Math.min(maxLog, Math.max(0, lv)) / maxLog) * h;
          }
          var clamped = Math.max(0, Math.min(capOps, opsVal));
          return y0 + h - (clamped / capOps) * h;
        }

        if (lastScaleKey !== mode) {
          lastScaleKey = mode;
          gridLayer.innerHTML = "";
          curveLayer.innerHTML = "";
          exitLayer.innerHTML = "";

          gridLayer.appendChild(svgEl("rect", { x: x0, y: y0, width: w, height: h, fill: "var(--surface)", stroke: "var(--border)", "stroke-width": 1 }));
          if (mode === "zoom") {
            gridLayer.appendChild(svgEl("text", { x: x0 + 6, y: y0 + 13, "font-size": 10, "font-weight": 700, "font-family": "var(--font-mono)", fill: "var(--muted)" }, "Zoom 0–150 ops (1 ms = 1000 ops above top)"));
            gridLayer.appendChild(svgEl("text", { x: x0 - 6, y: y0 + 10, "text-anchor": "end", "font-size": 9, "font-family": "var(--font-mono)", fill: "var(--muted)" }, "150"));
            gridLayer.appendChild(svgEl("text", { x: x0 - 6, y: y0 + h, "text-anchor": "end", "font-size": 9, "font-family": "var(--font-mono)", fill: "var(--muted)" }, "0"));
          } else {
            var budY = mapValY(budgetOps);
            gridLayer.appendChild(svgEl("line", { x1: x0, y1: budY, x2: x0 + w, y2: budY, stroke: "var(--sem-error)", "stroke-width": 2, "stroke-dasharray": "6 3" }));
            gridLayer.appendChild(svgEl("text", { x: x0 + 6, y: mode === "log" ? budY - 6 : budY + 13, "font-size": 10, "font-weight": 700, "font-family": "var(--font-mono)", fill: "var(--sem-error)" }, "▲ 1 ms deadline (" + budgetOps + " ops)"));
            gridLayer.appendChild(svgEl("text", { x: x0 - 6, y: y0 + 10, "text-anchor": "end", "font-size": 9, "font-family": "var(--font-mono)", fill: "var(--muted)" }, mode === "log" ? "10¹²" : capOps));
            gridLayer.appendChild(svgEl("text", { x: x0 - 6, y: y0 + h, "text-anchor": "end", "font-size": 9, "font-family": "var(--font-mono)", fill: "var(--muted)" }, mode === "log" ? "1" : "0"));
          }
          gridLayer.appendChild(svgEl("text", { x: x0, y: y0 + h + 14, "font-size": 10, "font-family": "var(--font-mono)", fill: "var(--muted)" }, "n = 1"));
          gridLayer.appendChild(svgEl("text", { x: x0 + w, y: y0 + h + 14, "text-anchor": "end", "font-size": 10, "font-family": "var(--font-mono)", fill: "var(--muted)" }, "n = " + maxN));

          var exitIndex = 0;
          seriesList.forEach(function (s) {
            var pts = [];
            var exitedAt = null;
            for (var n = 1; n <= maxN; n++) {
              var val = s.fn(n);
              if (mode !== "log" && val > capOps) {
                var prevN = n - 1;
                if (prevN >= 1) {
                  var prevVal = s.fn(prevN);
                  var frac = (capOps - prevVal) / Math.max(1e-9, val - prevVal);
                  frac = Math.max(0, Math.min(1, frac));
                  var xExit = pxX(prevN + frac);
                  pts.push(xExit.toFixed(1) + "," + y0);
                  exitedAt = { x: xExit, n: n, val: val };
                } else {
                  exitedAt = { x: pxX(1), n: 1, val: val };
                }
                break;
              }
              pts.push(pxX(n).toFixed(1) + "," + mapValY(val).toFixed(1));
            }
            if (pts.length >= 2) {
              curveLayer.appendChild(svgEl("polyline", {
                points: pts.join(" "),
                fill: "none",
                stroke: s.color || "var(--sem-active)",
                "stroke-width": 2.2,
                "stroke-dasharray": s.dash || ""
              }));
            }
            if (exitedAt) {
              var ex = exitedAt.x;
              exitLayer.appendChild(svgEl("polygon", {
                points: ex.toFixed(1) + "," + (y0 - 2) + " " + (ex - 4).toFixed(1) + "," + (y0 + 7) + " " + (ex + 4).toFixed(1) + "," + (y0 + 7),
                fill: s.color || "var(--sem-error)"
              }));
              var lblTxt = "↑ " + s.label + " > " + capOps + " (n=" + exitedAt.n + ")";
              var rowIdx = exitIndex % 2;
              var lblY = Math.max(11, y0 - 28 + rowIdx * 15);
              var anchor = ex < x0 + w * 0.62 ? "start" : "end";
              var lblX = anchor === "start" ? Math.min(x0 + w - 115, ex + 4) : Math.max(x0 + 115, ex - 4);
              exitLayer.appendChild(svgEl("line", {
                x1: ex.toFixed(1),
                y1: (y0 - 2).toFixed(1),
                x2: ex.toFixed(1),
                y2: (lblY + 3).toFixed(1),
                stroke: s.color || "var(--sem-error)",
                "stroke-width": 1,
                "stroke-dasharray": "2 2"
              }));
              exitLayer.appendChild(svgEl("text", {
                x: lblX.toFixed(1),
                y: String(lblY),
                "text-anchor": anchor,
                "font-size": 9,
                "font-weight": 700,
                "font-family": "var(--font-mono)",
                fill: s.color || "var(--sem-error)"
              }, lblTxt));
              exitIndex++;
            }
          });
        }

        var cx = pxX(curN);
        cursorLine.setAttribute("x1", String(cx));
        cursorLine.setAttribute("x2", String(cx));

        var items = seriesList.map(function (s) {
          var ops = s.fn(curN);
          var clipped = mode !== "log" && ops > capOps;
          return { s: s, ops: ops, clipped: clipped, rawY: clipped ? y0 : mapValY(ops) };
        });
        items.sort(function (a, b) { return a.ops - b.ops; });

        var labelYById = Object.create(null);
        var minGap = 22;
        var prevLabelY = y0 + h + minGap;
        items.forEach(function (it) {
          var targetY = Math.min(y0 + h - 2, it.rawY);
          if (targetY > prevLabelY - minGap) {
            targetY = prevLabelY - minGap;
          }
          labelYById[it.s.id] = targetY;
          prevLabelY = targetY;
        });
        // Push downward from top ceiling if highest label went above plot top
        var sortedDesc = items.slice().sort(function (a, b) { return labelYById[a.s.id] - labelYById[b.s.id]; });
        var floorTop = y0 + 8;
        sortedDesc.forEach(function (it) {
          if (labelYById[it.s.id] < floorTop) {
            labelYById[it.s.id] = floorTop;
          }
          floorTop = labelYById[it.s.id] + minGap;
        });

        var readoutX = x0 + w + 10;
        seriesList.forEach(function (s) {
          var ops = s.fn(curN);
          var over = ops > budgetOps;
          var clipped = mode !== "log" && ops > capOps;
          var mx = cx;
          var my = clipped ? y0 : mapValY(ops);
          var ly = labelYById[s.id];

          var dot = markerMap[s.id];
          if (!dot) {
            dot = svgEl("g", { class: "viz-anim-g", "data-curve-key": s.id });
            dot.appendChild(svgEl("circle", { cx: 0, cy: 0, r: 4.5, stroke: "var(--surface)", "stroke-width": 1.5 }));
            markerLayer.appendChild(dot);
            markerMap[s.id] = dot;
          }
          dot.style.transform = "translate(" + mx.toFixed(1) + "px, " + my.toFixed(1) + "px)";
          dot.children[0].setAttribute("fill", over ? "var(--sem-error)" : s.color || "var(--sem-done)");
          dot.children[0].style.opacity = clipped ? "0.45" : "1";

          var rg = readoutMap[s.id];
          if (!rg) {
            rg = svgEl("g", { class: "viz-anim-g", "data-readout-key": s.id });
            rg.appendChild(svgEl("text", { x: 0, y: 3.5, "font-size": 9.5, "font-weight": 700, "font-family": "var(--font-mono)", "text-anchor": "start" }));
            readoutLayer.appendChild(rg);
            readoutMap[s.id] = rg;
          }
          rg.style.transform = "translate(" + readoutX.toFixed(1) + "px, " + ly.toFixed(1) + "px)";
          rg.children[0].setAttribute("fill", over ? "var(--sem-error)" : s.color || "var(--heading)");
          var fmtOps = ops > 999999 ? ops.toExponential(1) : String(ops);
          rg.children[0].textContent = (over ? "▲ " : "✓ ") + s.label + "=" + fmtOps + (clipped ? " ↑" : "");

          var ld = leaderMap[s.id];
          if (!ld) {
            ld = svgEl("polyline", { fill: "none", "stroke-width": 1, "stroke-dasharray": "2 2" });
            leaderLayer.appendChild(ld);
            leaderMap[s.id] = ld;
          }
          var midX = Math.max(mx + 4, x0 + w);
          ld.setAttribute(
            "points",
            (mx + 4).toFixed(1) + "," + my.toFixed(1) + " " + midX.toFixed(1) + "," + my.toFixed(1) + " " + (readoutX - 3).toFixed(1) + "," + ly.toFixed(1)
          );
          ld.setAttribute("stroke", over ? "var(--sem-error)" : s.color || "var(--dim)");
          ld.style.opacity = "0.55";
        });
      }
    };
  }

  /* --------------------------------------------------------------------------
     Persistent Bar Chart (Week 4 Sorting)
     -------------------------------------------------------------------------- */
  function createBarChart(svg, opts) {
    var cfg = opts || {};
    var x0 = cfg.x != null ? cfg.x : 36;
    var y0 = cfg.y != null ? cfg.y : 26;
    var totalW = cfg.width != null ? cfg.width : 580;
    var maxBarH = cfg.height != null ? cfg.height : 120;
    var baseY = y0 + maxBarH;

    var frameLayer = svgEl("g", { class: "viz-bar-frame" });
    var barLayer = svgEl("g", { class: "viz-bar-layer" });
    var slotLayer = svgEl("g", { class: "viz-bar-slots" });
    var ptrLayer = svgEl("g", { class: "viz-ptr-layer" });

    var baseLine = svgEl("line", {
      x1: x0,
      y1: baseY,
      x2: x0 + totalW,
      y2: baseY,
      stroke: "var(--border-strong)",
      "stroke-width": 1.5
    });
    frameLayer.appendChild(baseLine);

    var titleTxt = null;
    if (cfg.label) {
      titleTxt = svgEl("text", {
        x: x0,
        y: y0 - 10,
        "font-size": 11,
        "font-weight": 700,
        "font-family": "var(--font-mono)",
        fill: "var(--heading)"
      }, cfg.label);
      frameLayer.appendChild(titleTxt);
    }

    var statTxt = svgEl("text", {
      x: x0 + totalW,
      y: y0 - 10,
      "text-anchor": "end",
      "font-size": 11,
      "font-family": "var(--font-mono)",
      fill: "var(--dim)"
    }, "");
    frameLayer.appendChild(statTxt);

    svg.appendChild(frameLayer);
    svg.appendChild(barLayer);
    svg.appendChild(slotLayer);
    svg.appendChild(ptrLayer);

    var barMap = Object.create(null);
    var ptrMap = Object.create(null);
    var slotLabels = [];

    return {
      update: function (items, state) {
        state = state || {};
        var n = Math.max(1, items.length);
        var slotW = Math.min(72, Math.floor(totalW / n));
        var barW = Math.max(20, slotW - 10);
        var startX = x0 + Math.floor((totalW - slotW * n) / 2);

        var maxVal = cfg.maxVal != null ? cfg.maxVal : 1;
        items.forEach(function (it) {
          var v = typeof it === "object" && it !== null ? Number(it.value) : Number(it);
          if (Math.abs(v) > maxVal) maxVal = Math.abs(v);
        });
        if (state.maxVal != null && state.maxVal > maxVal) maxVal = state.maxVal;
        if (maxVal <= 0) maxVal = 1;

        if (titleTxt && state.label != null) titleTxt.textContent = state.label;
        statTxt.textContent = state.statText || "";

        while (slotLabels.length < items.length) {
          var st = svgEl("text", {
            x: 0,
            y: baseY + 14,
            "text-anchor": "middle",
            "font-size": 10.5,
            "font-family": "var(--font-mono)",
            fill: "var(--dim)"
          });
          slotLayer.appendChild(st);
          slotLabels.push(st);
        }
        slotLabels.forEach(function (st, si) {
          if (si < items.length) {
            st.style.display = "";
            st.setAttribute("x", String(startX + si * slotW + slotW / 2));
            st.textContent = "[" + si + "]";
          } else {
            st.style.display = "none";
          }
        });

        var seen = Object.create(null);
        items.forEach(function (it, idx) {
          var isObj = typeof it === "object" && it !== null;
          var key = isObj && it.id != null ? String(it.id) : (state.ids && state.ids[idx] != null ? String(state.ids[idx]) : "bar-" + idx);
          var val = isObj ? Number(it.value) : Number(it);
          var tag = isObj && it.tag ? String(it.tag) : "";
          var role = (state.roles && state.roles[idx]) || "neutral";
          var rc = ROLE_COLORS[role] || ROLE_COLORS.neutral;
          seen[key] = true;

          var h = Math.max(14, Math.round((Math.max(0, val) / maxVal) * (maxBarH - 18)));
          var tx = startX + idx * slotW + Math.floor((slotW - barW) / 2);
          var ty = baseY - h;

          var g = barMap[key];
          if (!g) {
            g = svgEl("g", { class: "viz-cell-g", "data-bar-key": key });
            g.appendChild(svgEl("rect", {
              x: 0,
              y: 0,
              width: barW,
              height: h,
              rx: 4,
              "stroke-width": 2
            }));
            g.appendChild(svgEl("text", {
              x: barW / 2,
              y: -5,
              "text-anchor": "middle",
              "font-size": 11.5,
              "font-weight": 700,
              "font-family": "var(--font-mono)"
            }));
            g.appendChild(svgEl("text", {
              x: barW / 2,
              y: 13,
              "text-anchor": "middle",
              "font-size": 10,
              "font-weight": 700,
              "font-family": "var(--font-mono)"
            }));
            barLayer.appendChild(g);
            barMap[key] = g;
          }

          g.style.transform = "translate(" + tx + "px, " + ty + "px)";
          g.style.opacity = state.dimIndices && state.dimIndices[idx] ? "0.35" : "1";
          var rEl = g.children[0];
          var vEl = g.children[1];
          var tEl = g.children[2];
          rEl.setAttribute("width", String(barW));
          rEl.setAttribute("height", String(h));
          rEl.setAttribute("fill", rc.fill);
          rEl.setAttribute("stroke", rc.stroke);
          rEl.setAttribute("stroke-dasharray", rc.dash);
          vEl.setAttribute("x", String(barW / 2));
          vEl.setAttribute("fill", role === "neutral" ? "var(--heading)" : rc.text);
          vEl.textContent = String(val);
          tEl.setAttribute("x", String(barW / 2));
          tEl.setAttribute("fill", rc.text);
          tEl.textContent = h >= 18 ? tag : "";
        });

        Object.keys(barMap).forEach(function (k) {
          if (!seen[k]) {
            barMap[k].remove();
            delete barMap[k];
          }
        });

        var pointers = state.pointers || {};
        var stackCountByIdx = Object.create(null);
        var seenPtr = Object.create(null);
        var ptrColor = {
          i: "var(--sem-active)",
          j: "var(--sem-compare)",
          min_idx: "var(--sem-pivot)",
          min: "var(--sem-pivot)",
          key: "var(--sem-swap)"
        };
        Object.keys(pointers).forEach(function (pname) {
          var pIdx = pointers[pname];
          if (pIdx == null || pIdx < 0 || pIdx >= items.length) return;
          seenPtr[pname] = true;
          var stackPos = stackCountByIdx[pIdx] || 0;
          stackCountByIdx[pIdx] = stackPos + 1;
          var pg = ptrMap[pname];
          if (!pg) {
            pg = svgEl("g", { class: "viz-ptr-g", "data-ptr-key": pname });
            pg.appendChild(svgEl("text", {
              x: 0,
              y: 0,
              "text-anchor": "middle",
              "font-size": 10.5,
              "font-weight": 700,
              "font-family": "var(--font-mono)",
              fill: ptrColor[pname] || "var(--sem-active)"
            }));
            ptrLayer.appendChild(pg);
            ptrMap[pname] = pg;
          }
          var cx = startX + pIdx * slotW + slotW / 2;
          var py = baseY + 28 + stackPos * 13;
          pg.style.transform = "translate(" + cx + "px, " + py + "px)";
          pg.children[0].setAttribute("fill", ptrColor[pname] || "var(--sem-active)");
          pg.children[0].textContent = "▲ " + pname + "=" + pIdx;
        });

        Object.keys(ptrMap).forEach(function (k) {
          if (!seenPtr[k]) {
            ptrMap[k].remove();
            delete ptrMap[k];
          }
        });
      }
    };
  }

  /* --------------------------------------------------------------------------
     Persistent Stack View (Week 5 LIFO Stack of Plates)
     -------------------------------------------------------------------------- */
  function createStackView(svg, opts) {
    var cfg = opts || {};
    var x0 = cfg.x != null ? cfg.x : 40;
    var y0 = cfg.y != null ? cfg.y : 22;
    var boxW = cfg.width != null ? cfg.width : 190;
    var boxH = cfg.height != null ? cfg.height : 176;
    var slotH = cfg.slotH != null ? cfg.slotH : 28;
    var plateW = boxW - 24;
    var bottomY = y0 + boxH;

    var frameLayer = svgEl("g", { class: "viz-stack-frame" });
    var plateLayer = svgEl("g", { class: "viz-stack-plates" });
    var ptrLayer = svgEl("g", { class: "viz-ptr-layer" });

    frameLayer.appendChild(svgEl("text", {
      x: x0 + boxW / 2,
      y: y0 - 7,
      "text-anchor": "middle",
      "font-size": 11,
      "font-weight": 700,
      "font-family": "var(--font-mono)",
      fill: "var(--heading)"
    }, cfg.label || "LIFO Stack (top is open)"));

    frameLayer.appendChild(svgEl("path", {
      d: "M " + x0 + " " + (y0 + 6) + " L " + x0 + " " + bottomY + " L " + (x0 + boxW) + " " + bottomY + " L " + (x0 + boxW) + " " + (y0 + 6),
      fill: "none",
      stroke: "var(--border-strong)",
      "stroke-width": 2.5,
      "stroke-linecap": "round",
      "stroke-linejoin": "round"
    }));

    var emptyTxt = svgEl("text", {
      x: x0 + boxW / 2,
      y: bottomY - boxH / 2 + 4,
      "text-anchor": "middle",
      "font-size": 11,
      "font-family": "var(--font-mono)",
      fill: "var(--dim)"
    }, "(empty stack)");
    frameLayer.appendChild(emptyTxt);

    var topPtr = svgEl("g", { class: "viz-ptr-g" });
    topPtr.appendChild(svgEl("text", {
      x: 0,
      y: 0,
      "text-anchor": "start",
      "font-size": 11,
      "font-weight": 700,
      "font-family": "var(--font-mono)",
      fill: "var(--sem-active)"
    }, "◀ top"));
    topPtr.style.opacity = "0";
    ptrLayer.appendChild(topPtr);

    svg.appendChild(frameLayer);
    svg.appendChild(plateLayer);
    svg.appendChild(ptrLayer);

    var plateMap = Object.create(null);

    return {
      update: function (items, state) {
        state = state || {};
        emptyTxt.style.opacity = items.length === 0 ? "1" : "0";
        var seen = Object.create(null);
        var maxVis = Math.max(1, Math.floor((boxH - 10) / (slotH + 4)));
        var stepY = items.length > maxVis ? Math.floor((boxH - 10 - slotH) / Math.max(1, items.length - 1)) : (slotH + 4);

        items.forEach(function (it, idx) {
          var isObj = typeof it === "object" && it !== null;
          var key = isObj && it.id != null ? String(it.id) : "plate-" + idx;
          var val = isObj ? it.value : it;
          var role = (state.roles && state.roles[idx]) || (idx === items.length - 1 ? "active" : "neutral");
          var rc = ROLE_COLORS[role] || ROLE_COLORS.neutral;
          seen[key] = true;

          var g = plateMap[key];
          if (!g) {
            g = svgEl("g", { class: "viz-cell-g", "data-plate-key": key });
            g.appendChild(svgEl("rect", {
              x: 0,
              y: 0,
              width: plateW,
              height: slotH,
              rx: 5,
              "stroke-width": 2
            }));
            g.appendChild(svgEl("text", {
              x: plateW / 2,
              y: slotH / 2 + 4,
              "text-anchor": "middle",
              "font-size": 12.5,
              "font-weight": 700,
              "font-family": "var(--font-mono)"
            }));
            g.appendChild(svgEl("text", {
              x: 8,
              y: slotH / 2 + 4,
              "text-anchor": "start",
              "font-size": 9.5,
              "font-family": "var(--font-mono)",
              fill: "var(--dim)"
            }));
            plateLayer.appendChild(g);
            plateMap[key] = g;
          }

          var tx = x0 + 12;
          var ty = bottomY - 6 - slotH - idx * stepY;
          g.style.transform = "translate(" + tx + "px, " + ty + "px)";
          var rEl = g.children[0];
          var tEl = g.children[1];
          var iEl = g.children[2];
          rEl.setAttribute("fill", rc.fill);
          rEl.setAttribute("stroke", rc.stroke);
          rEl.setAttribute("stroke-dasharray", rc.dash);
          tEl.setAttribute("fill", role === "neutral" ? "var(--heading)" : rc.text);
          tEl.textContent = String(val);
          iEl.textContent = "[" + idx + "]";
        });

        Object.keys(plateMap).forEach(function (k) {
          if (!seen[k]) {
            plateMap[k].remove();
            delete plateMap[k];
          }
        });

        if (state.errorBadge) {
          topPtr.style.opacity = "1";
          topPtr.style.transform = "translate(" + (x0 + boxW + 8) + "px, " + (bottomY - 12) + "px)";
          topPtr.children[0].setAttribute("fill", "var(--sem-error)");
          topPtr.children[0].textContent = state.errorBadge;
        } else if (items.length > 0) {
          var topY = bottomY - 6 - slotH - (items.length - 1) * stepY + slotH / 2 + 4;
          topPtr.style.opacity = "1";
          topPtr.style.transform = "translate(" + (x0 + boxW + 8) + "px, " + topY + "px)";
          topPtr.children[0].setAttribute("fill", "var(--sem-active)");
          topPtr.children[0].textContent = "◀ top=[" + (items.length - 1) + "]";
        } else {
          topPtr.style.opacity = "0";
        }
      }
    };
  }

  /* --------------------------------------------------------------------------
     Persistent Circular Ring Buffer View (Week 5 Fixed-Size Ring Buffer)
     -------------------------------------------------------------------------- */
  function createRingBufferView(svg, opts) {
    var cfg = opts || {};
    var cx = cfg.cx != null ? cfg.cx : 165;
    var cy = cfg.cy != null ? cfg.cy : 112;
    var r = cfg.radius != null ? cfg.radius : 76;

    var ringLayer = svgEl("g", { class: "viz-ring-bg" });
    var slotLayer = svgEl("g", { class: "viz-ring-slots" });
    var ptrLayer = svgEl("g", { class: "viz-ptr-layer" });

    ringLayer.appendChild(svgEl("circle", {
      cx: cx,
      cy: cy,
      r: r,
      fill: "none",
      stroke: "var(--border-strong)",
      "stroke-width": 1.5,
      "stroke-dasharray": "4 4"
    }));
    var centerTitle = svgEl("text", {
      x: cx,
      y: cy - 3,
      "text-anchor": "middle",
      "font-size": 11.5,
      "font-weight": 700,
      "font-family": "var(--font-mono)",
      fill: "var(--heading)"
    }, "");
    var centerSub = svgEl("text", {
      x: cx,
      y: cy + 14,
      "text-anchor": "middle",
      "font-size": 10,
      "font-family": "var(--font-mono)",
      fill: "var(--dim)"
    }, "");
    ringLayer.append(centerTitle, centerSub);

    svg.appendChild(ringLayer);
    svg.appendChild(slotLayer);
    svg.appendChild(ptrLayer);

    var slotMap = Object.create(null);
    var ptrMap = Object.create(null);

    return {
      update: function (state) {
        state = state || {};
        var cap = Math.max(1, state.cap || 5);
        var buf = state.buf || [];
        var occupied = state.occupied || {};
        var roles = state.roles || {};
        centerTitle.textContent = state.centerTitle != null ? state.centerTitle : ("count " + (state.count || 0) + "/" + cap);
        centerSub.textContent = state.centerSub || "";

        var boxW = 46;
        var boxH = 34;
        var seen = Object.create(null);

        for (var idx = 0; idx < cap; idx++) {
          var key = "ring-" + idx;
          seen[key] = true;
          var angle = -Math.PI / 2 + (idx * 2 * Math.PI) / cap;
          var sx = cx + r * Math.cos(angle);
          var sy = cy + r * Math.sin(angle);

          var g = slotMap[key];
          if (!g) {
            g = svgEl("g", { class: "viz-cell-g", "data-ring-slot": key });
            g.appendChild(svgEl("rect", {
              x: -boxW / 2,
              y: -boxH / 2,
              width: boxW,
              height: boxH,
              rx: 6,
              "stroke-width": 2
            }));
            g.appendChild(svgEl("text", {
              x: 0,
              y: 3,
              "text-anchor": "middle",
              "font-size": 12,
              "font-weight": 700,
              "font-family": "var(--font-mono)"
            }));
            g.appendChild(svgEl("text", {
              x: 0,
              y: boxH / 2 + 12,
              "text-anchor": "middle",
              "font-size": 9.5,
              "font-family": "var(--font-mono)",
              fill: "var(--dim)"
            }));
            slotLayer.appendChild(g);
            slotMap[key] = g;
          }

          g.style.transform = "translate(" + sx.toFixed(1) + "px, " + sy.toFixed(1) + "px)";
          var isOcc = Boolean(occupied[idx]);
          var role = roles[idx] || (isOcc ? "active" : "neutral");
          var rc = ROLE_COLORS[role] || ROLE_COLORS.neutral;

          var rect = g.children[0];
          var valTxt = g.children[1];
          var idxTxt = g.children[2];
          rect.setAttribute("fill", isOcc ? rc.fill : "var(--bg-soft)");
          rect.setAttribute("stroke", isOcc ? rc.stroke : "var(--border-strong)");
          rect.setAttribute("stroke-dasharray", isOcc ? rc.dash : "4 3");
          valTxt.setAttribute("fill", isOcc ? (role === "neutral" ? "var(--heading)" : rc.text) : "var(--dim)");
          // Unused slots visibly empty even when backing Python list holds 0
          valTxt.textContent = isOcc ? String(buf[idx]) : "—";
          idxTxt.textContent = "[" + idx + "]";
        }

        Object.keys(slotMap).forEach(function (k) {
          if (!seen[k]) {
            slotMap[k].remove();
            delete slotMap[k];
          }
        });

        // Pointers: head & tail outside slots
        var pointers = state.pointers || {};
        var stackByIdx = Object.create(null);
        var seenPtr = Object.create(null);
        Object.keys(pointers).forEach(function (pname) {
          var pIdx = pointers[pname];
          if (pIdx == null || pIdx < 0 || pIdx >= cap) return;
          seenPtr[pname] = true;
          var stackPos = stackByIdx[pIdx] || 0;
          stackByIdx[pIdx] = stackPos + 1;

          var pg = ptrMap[pname];
          if (!pg) {
            pg = svgEl("g", { class: "viz-ptr-g", "data-ring-ptr": pname });
            pg.appendChild(svgEl("text", {
              x: 0,
              y: 0,
              "text-anchor": "middle",
              "font-size": 10.5,
              "font-weight": 700,
              "font-family": "var(--font-mono)"
            }));
            ptrLayer.appendChild(pg);
            ptrMap[pname] = pg;
          }
          var ang = -Math.PI / 2 + (pIdx * 2 * Math.PI) / cap;
          var pr = r + 35 + stackPos * 14;
          var px = cx + pr * Math.cos(ang);
          var py = cy + pr * Math.sin(ang) + 3;
          pg.style.transform = "translate(" + px.toFixed(1) + "px, " + py.toFixed(1) + "px)";
          pg.children[0].setAttribute("fill", pname === "head" ? "var(--sem-active)" : "var(--sem-pivot)");
          pg.children[0].textContent = pname + "=" + pIdx;
        });

        Object.keys(ptrMap).forEach(function (k) {
          if (!seenPtr[k]) {
            ptrMap[k].remove();
            delete ptrMap[k];
          }
        });
      }
    };
  }

  /* --------------------------------------------------------------------------
     Pure Edge Planner + Persistent Linked List View (Week 6+ Self/Back Loops)
     -------------------------------------------------------------------------- */
  function planLinkedListEdges(state, opts) {
    state = state || {};
    var cfg = opts || {};
    var x0 = cfg.x != null ? cfg.x : 44;
    var rowY = cfg.y != null ? cfg.y : 102;
    var nodeW = cfg.nodeW != null ? cfg.nodeW : 76;
    var nodeH = cfg.nodeH != null ? cfg.nodeH : 40;
    var spacingX = cfg.spacingX != null ? cfg.spacingX : 114;

    var nodes = state.nodes || [];
    var doubly = Boolean(state.doubly);
    var posById = Object.create(null);
    var mainIdx = 0;
    var nullAnchor = null;
    nodes.forEach(function (nd) {
      var nx = nd.x != null ? nd.x : (x0 + mainIdx * spacingX);
      var ny = nd.y != null ? nd.y : rowY;
      if (nd.x == null) mainIdx += 1;
      posById[nd.id] = { x: nx, y: ny, nd: nd };
      if (!nd.lost && nd.nextId === null && nd.pointToNone) {
        nullAnchor = { x: nx + spacingX, y: ny };
      }
    });

    var maxMainX = nullAnchor ? nullAnchor.x : (nodes.length ? (x0 + Math.max(0, mainIdx) * spacingX) : x0);
    var nullY = nullAnchor ? nullAnchor.y : rowY;
    var edges = [];

    nodes.forEach(function (nd) {
      var src = posById[nd.id];
      if (nd.nextId != null && posById[nd.nextId]) {
        var dst = posById[nd.nextId];
        var isHighlight = state.highlightEdge === ("next:" + nd.id);
        var isSelf = nd.nextId === nd.id;
        var isBack = !isSelf && dst.x < src.x - 1;
        var sameRow = Math.abs(src.y - dst.y) < 10;
        var d, kind, markerId, colorCss;
        if (isSelf) {
          kind = "self";
          var sx1 = src.x + nodeW;
          var sy1 = src.y + nodeH * 0.35;
          var ex1 = src.x + nodeW * 0.72;
          var ey1 = src.y + nodeH + 3;
          d = "M " + sx1 + " " + sy1 + " C " + (sx1 + 30) + " " + (src.y + nodeH * 0.15) + ", " + (sx1 + 28) + " " + (src.y + nodeH + 24) + ", " + ex1 + " " + ey1;
          markerId = isHighlight ? "viz-ll-arr-move" : "viz-ll-arr-err";
          colorCss = isHighlight ? "var(--sem-swap)" : "var(--sem-error)";
        } else if (isBack) {
          kind = "back";
          var bx1 = src.x + nodeW * 0.65;
          var by1 = src.y + nodeH;
          var bx2 = dst.x + nodeW * 0.35;
          var by2 = dst.y + nodeH + 3;
          var midY = Math.max(src.y, dst.y) + nodeH + 32;
          d = "M " + bx1 + " " + by1 + " C " + bx1 + " " + midY + ", " + bx2 + " " + midY + ", " + bx2 + " " + by2;
          markerId = isHighlight ? "viz-ll-arr-move" : "viz-ll-arr-active";
          colorCss = isHighlight ? "var(--sem-swap)" : "var(--sem-active)";
        } else {
          kind = "forward";
          var yOff = doubly ? nodeH * 0.34 : nodeH / 2;
          var fx1 = src.x + nodeW;
          var fy1 = src.y + yOff;
          var fx2 = dst.x - 3;
          var fy2 = dst.y + yOff;
          if (!sameRow) {
            var mx = (fx1 + fx2) / 2;
            d = "M " + fx1 + " " + fy1 + " Q " + mx + " " + ((fy1 + fy2) / 2 - 22) + " " + fx2 + " " + fy2;
          } else {
            d = "M " + fx1 + " " + fy1 + " L " + fx2 + " " + fy2;
          }
          markerId = isHighlight ? "viz-ll-arr-move" : "viz-ll-arr-active";
          colorCss = isHighlight ? "var(--sem-swap)" : "var(--sem-active)";
        }
        edges.push({
          key: "next:" + nd.id,
          attr: "next",
          from: nd.id,
          to: nd.nextId,
          kind: kind,
          d: d,
          markerId: markerId,
          colorCss: colorCss,
          dashed: false
        });
      } else if (nd.nextId === null && nd.pointToNone) {
        edges.push({
          key: "none:" + nd.id,
          attr: "next",
          from: nd.id,
          to: null,
          kind: "none",
          d: "M " + (src.x + nodeW) + " " + (src.y + nodeH / 2) + " L " + (maxMainX - 3) + " " + (nullY + nodeH / 2),
          markerId: "viz-ll-arr-dim",
          colorCss: "var(--dim)",
          dashed: true
        });
      }
      if (doubly && nd.prevId != null && posById[nd.prevId]) {
        var pdst = posById[nd.prevId];
        var pHigh = state.highlightEdge === ("prev:" + nd.id);
        var pSelf = nd.prevId === nd.id;
        var pBack = !pSelf && pdst.x > src.x + 1;
        var yPrev = nodeH * 0.72;
        var pd, pKind;
        if (pSelf) {
          pKind = "self";
          pd = "M " + src.x + " " + (src.y + yPrev) + " C " + (src.x - 28) + " " + (src.y + yPrev) + ", " + (src.x - 26) + " " + (src.y + nodeH + 24) + ", " + (src.x + nodeW * 0.28) + " " + (src.y + nodeH + 3);
        } else if (pBack) {
          pKind = "back";
          var pbx1 = src.x + nodeW * 0.35;
          var pby1 = src.y + nodeH;
          var pbx2 = pdst.x + nodeW * 0.65;
          var pby2 = pdst.y + nodeH + 3;
          var pMidY = Math.max(src.y, pdst.y) + nodeH + 36;
          pd = "M " + pbx1 + " " + pby1 + " C " + pbx1 + " " + pMidY + ", " + pbx2 + " " + pMidY + ", " + pbx2 + " " + pby2;
        } else {
          pKind = "forward";
          var px1 = src.x;
          var py1 = src.y + yPrev;
          var px2 = pdst.x + nodeW + 3;
          var py2 = pdst.y + yPrev;
          var curveP = Math.abs(src.y - pdst.y) < 10 ? 18 : 24;
          var pmx = (px1 + px2) / 2;
          pd = "M " + px1 + " " + py1 + " Q " + pmx + " " + ((py1 + py2) / 2 + curveP) + " " + px2 + " " + py2;
        }
        edges.push({
          key: "prev:" + nd.id,
          attr: "prev",
          from: nd.id,
          to: nd.prevId,
          kind: pKind,
          d: pd,
          markerId: pHigh ? "viz-ll-arr-move" : (pSelf ? "viz-ll-arr-err" : "viz-ll-arr-prev"),
          colorCss: pHigh ? "var(--sem-swap)" : (pSelf ? "var(--sem-error)" : "var(--sem-pivot)"),
          dashed: false
        });
      }
    });

    return { edges: edges, posById: posById, maxMainX: maxMainX, nullY: nullY };
  }

  function createLinkedListView(svg, opts) {
    var cfg = opts || {};
    var x0 = cfg.x != null ? cfg.x : 44;
    var rowY = cfg.y != null ? cfg.y : 102;
    var nodeW = cfg.nodeW != null ? cfg.nodeW : 76;
    var nodeH = cfg.nodeH != null ? cfg.nodeH : 40;
    var spacingX = cfg.spacingX != null ? cfg.spacingX : 114;

    var defs = svg.querySelector("defs") || svgEl("defs", {});
    if (!defs.parentNode) svg.appendChild(defs);
    if (!defs.querySelector("#viz-err-hatch")) {
      var pat = svgEl("pattern", { id: "viz-err-hatch", width: 8, height: 8, patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)" });
      pat.appendChild(svgEl("rect", { width: 8, height: 8, fill: "var(--sem-error-bg)" }));
      pat.appendChild(svgEl("line", { x1: 0, y1: 0, x2: 0, y2: 8, stroke: "var(--sem-error)", "stroke-width": 2 }));
      defs.appendChild(pat);
    }
    function ensureMarker(id, fill) {
      if (defs.querySelector("#" + id)) return;
      var mk = svgEl("marker", { id: id, viewBox: "0 0 10 10", refX: 8, refY: 5, markerWidth: 6, markerHeight: 6, orient: "auto-start-reverse" });
      mk.appendChild(svgEl("path", { d: "M 0 1.5 L 8.5 5 L 0 8.5 z", fill: fill }));
      defs.appendChild(mk);
    }
    ensureMarker("viz-ll-arr-active", "var(--sem-active)");
    ensureMarker("viz-ll-arr-move", "var(--sem-swap)");
    ensureMarker("viz-ll-arr-prev", "var(--sem-pivot)");
    ensureMarker("viz-ll-arr-err", "var(--sem-error)");
    ensureMarker("viz-ll-arr-dim", "var(--dim)");

    var nodeLayer = svgEl("g", { class: "viz-ll-nodes" });
    var nullLayer = svgEl("g", { class: "viz-ll-nulls" });
    var edgeLayer = svgEl("g", { class: "viz-ll-edges" });
    var ptrLayer = svgEl("g", { class: "viz-ptr-layer" });

    var emptyNull = svgEl("g", { class: "viz-anim-g" });
    emptyNull.appendChild(svgEl("rect", { x: 0, y: 0, width: 46, height: 26, rx: 5, fill: "var(--bg-soft)", stroke: "var(--border-strong)", "stroke-dasharray": "3 2" }));
    emptyNull.appendChild(svgEl("text", { x: 23, y: 17, "text-anchor": "middle", "font-size": 10.5, "font-weight": 700, "font-family": "var(--font-mono)", fill: "var(--dim)" }, "⊥ None"));
    nullLayer.appendChild(emptyNull);

    svg.appendChild(nodeLayer);
    svg.appendChild(nullLayer);
    svg.appendChild(edgeLayer);
    svg.appendChild(ptrLayer);

    var nodeMap = Object.create(null);
    var edgeMap = Object.create(null);
    var ptrMap = Object.create(null);

    return {
      update: function (state) {
        state = state || {};
        var nodes = state.nodes || [];
        var pointers = state.pointers || {};
        var planned = planLinkedListEdges(state, { x: x0, y: rowY, nodeW: nodeW, nodeH: nodeH, spacingX: spacingX });
        var posById = planned.posById;
        var maxMainX = planned.maxMainX;
        var nullY = planned.nullY;
        var seenNodes = Object.create(null);

        emptyNull.style.transform = "translate(" + maxMainX + "px, " + (nullY + (nodeH - 26) / 2) + "px)";

        nodes.forEach(function (nd) {
          var pos = posById[nd.id];
          seenNodes[nd.id] = true;
          var role = nd.lost ? "error" : (nd.role || "neutral");
          var rc = ROLE_COLORS[role] || ROLE_COLORS.neutral;

          var g = nodeMap[nd.id];
          if (!g) {
            g = svgEl("g", { class: "viz-cell-g", "data-ll-node": nd.id });
            g.appendChild(svgEl("rect", { x: 0, y: 0, width: nodeW, height: nodeH, rx: 6, "stroke-width": 2 }));
            g.appendChild(svgEl("line", { x1: nodeW * 0.62, y1: 0, x2: nodeW * 0.62, y2: nodeH, "stroke-width": 1.2 }));
            g.appendChild(svgEl("text", { x: nodeW * 0.31, y: nodeH / 2 + 5, "text-anchor": "middle", "font-size": 12.5, "font-weight": 700, "font-family": "var(--font-mono)" }));
            g.appendChild(svgEl("text", { x: nodeW * 0.81, y: nodeH / 2 + 4, "text-anchor": "middle", "font-size": 9.5, "font-weight": 700, "font-family": "var(--font-mono)" }));
            g.appendChild(svgEl("text", { x: nodeW / 2, y: nodeH + 14, "text-anchor": "middle", "font-size": 9.5, "font-weight": 700, "font-family": "var(--font-mono)", fill: "var(--sem-error)" }));
            nodeLayer.appendChild(g);
            nodeMap[nd.id] = g;
          }

          g.style.transform = "translate(" + pos.x + "px, " + pos.y + "px)";
          var box = g.children[0];
          var div = g.children[1];
          var valT = g.children[2];
          var ptrT = g.children[3];
          var lostT = g.children[4];
          box.setAttribute("fill", nd.lost ? "url(#viz-err-hatch)" : rc.fill);
          box.setAttribute("stroke", rc.stroke);
          box.setAttribute("stroke-dasharray", rc.dash);
          div.setAttribute("stroke", rc.stroke);
          valT.setAttribute("fill", role === "neutral" ? "var(--heading)" : rc.text);
          valT.textContent = String(nd.val);
          ptrT.setAttribute("fill", nd.nextId == null ? "var(--dim)" : rc.text);
          ptrT.textContent = nd.nextId == null ? "⊥" : "•";
          lostT.textContent = nd.lost ? "✕ Lost" : "";
        });

        Object.keys(nodeMap).forEach(function (k) {
          if (!seenNodes[k]) {
            nodeMap[k].remove();
            delete nodeMap[k];
          }
        });

        // Draw planned pointer edges (including self-loops and back-links)
        var seenEdges = Object.create(null);
        planned.edges.forEach(function (edge) {
          seenEdges[edge.key] = true;
          var eg = edgeMap[edge.key];
          if (!eg) {
            eg = svgEl("path", { fill: "none", "stroke-width": 2 });
            edgeLayer.appendChild(eg);
            edgeMap[edge.key] = eg;
          }
          eg.setAttribute("data-ll-edge", edge.key);
          eg.setAttribute("data-edge-attr", edge.attr);
          eg.setAttribute("data-edge-from", edge.from);
          eg.setAttribute("data-edge-to", edge.to === null ? "null" : edge.to);
          eg.setAttribute("data-edge-kind", edge.kind);
          eg.setAttribute("d", edge.d);
          eg.setAttribute("stroke", edge.colorCss);
          eg.setAttribute("stroke-dasharray", edge.dashed ? "4 3" : "none");
          eg.setAttribute("marker-end", "url(#" + edge.markerId + ")");
        });

        Object.keys(edgeMap).forEach(function (k) {
          if (!seenEdges[k]) {
            edgeMap[k].remove();
            delete edgeMap[k];
          }
        });

        // Named pointer badges above nodes (or beside None if target === null)
        var stackByNode = Object.create(null);
        var nullPtrCount = 0;
        var seenPtr = Object.create(null);
        var ptrColor = {
          head: "var(--sem-active)",
          cur: "var(--sem-compare)",
          prev: "var(--sem-pivot)",
          new_node: "var(--sem-swap)",
          tail: "var(--sem-done)"
        };

        Object.keys(pointers).forEach(function (pname) {
          var targetId = pointers[pname];
          if (targetId === undefined) return;
          seenPtr[pname] = true;
          var pg = ptrMap[pname];
          if (!pg) {
            pg = svgEl("g", { class: "viz-ptr-g", "data-ll-ptr": pname });
            pg.appendChild(svgEl("text", {
              x: 0,
              y: 0,
              "text-anchor": "middle",
              "font-size": 10.5,
              "font-weight": 700,
              "font-family": "var(--font-mono)"
            }));
            ptrLayer.appendChild(pg);
            ptrMap[pname] = pg;
          }
          var px, py;
          if (targetId !== null && posById[targetId]) {
            var nPos = posById[targetId];
            var stPos = stackByNode[targetId] || 0;
            stackByNode[targetId] = stPos + 1;
            px = nPos.x + nodeW / 2;
            py = nPos.y - 9 - stPos * 13;
          } else {
            px = maxMainX + 23;
            py = rowY - 8 - nullPtrCount * 13;
            nullPtrCount += 1;
          }
          pg.style.transform = "translate(" + px + "px, " + py + "px)";
          pg.children[0].setAttribute("fill", ptrColor[pname] || "var(--sem-active)");
          pg.children[0].textContent = pname + (targetId === null ? "=None" : " ▼");
        });

        Object.keys(ptrMap).forEach(function (k) {
          if (!seenPtr[k]) {
            ptrMap[k].remove();
            delete ptrMap[k];
          }
        });
      }
    };
  }

  /* --------------------------------------------------------------------------
     Persistent Call-Stack View (Week 7 Recursion & Quicksort/Merge Sort)
     Each frame renders scope header + local values/object IDs (bottom-to-top LIFO).
     -------------------------------------------------------------------------- */
  function createCallStackView(svg, opts) {
    var cfg = opts || {};
    var x0 = cfg.x != null ? cfg.x : 16;
    var baseY = cfg.bottomY != null ? cfg.bottomY : 204;
    var w = cfg.width != null ? cfg.width : 210;
    var frameH = cfg.frameH != null ? cfg.frameH : 32;
    var gap = cfg.gap != null ? cfg.gap : 6;
    var title = cfg.title || "Call Stack (LIFO)";

    var chrome = svgEl("g", {});
    chrome.appendChild(svgEl("text", {
      x: x0,
      y: cfg.titleY != null ? cfg.titleY : 16,
      "font-size": 10.5,
      "font-weight": 700,
      "font-family": "var(--font-mono)",
      fill: "var(--muted)"
    }, title));
    chrome.appendChild(svgEl("line", {
      x1: x0,
      y1: baseY + 4,
      x2: x0 + w,
      y2: baseY + 4,
      stroke: "var(--border-strong)",
      "stroke-width": 2
    }));
    var frameLayer = svgEl("g", { class: "viz-cs-frames" });
    svg.appendChild(chrome);
    svg.appendChild(frameLayer);

    var frameMap = Object.create(null);

    return {
      update: function (frames) {
        frames = frames || [];
        var seen = Object.create(null);
        // Scale step height down smoothly if stack grows tall so frames stay in viewBox
        var maxSpan = Math.max(80, baseY - 24);
        var stepH = frameH + gap;
        if (frames.length * stepH > maxSpan) {
          stepH = Math.max(20, Math.floor(maxSpan / Math.max(1, frames.length)));
        }
        var drawH = Math.max(18, Math.min(frameH, stepH - 3));

        frames.forEach(function (fr, idx) {
          var key = String(fr.key || (idx + "_" + fr.scope));
          seen[key] = true;
          var isTop = idx === frames.length - 1;
          var role = fr.role || (isTop ? "active" : "neutral");
          var rc = ROLE_COLORS[role] || ROLE_COLORS.neutral;

          var g = frameMap[key];
          if (!g) {
            g = svgEl("g", { class: "viz-cell-g", "data-cs-frame": key });
            g.appendChild(svgEl("rect", { x: 0, y: 0, width: w, height: drawH, rx: 5, "stroke-width": 1.8 }));
            g.appendChild(svgEl("text", { x: 7, y: 12, "font-size": 9.5, "font-weight": 700, "font-family": "var(--font-mono)" }));
            g.appendChild(svgEl("text", { x: w - 7, y: 12, "text-anchor": "end", "font-size": 9, "font-weight": 700, "font-family": "var(--font-mono)" }));
            g.appendChild(svgEl("text", { x: 7, y: drawH - 5, "font-size": 8.8, "font-family": "var(--font-mono)" }));
            frameLayer.appendChild(g);
            frameMap[key] = g;
          }

          var fy = baseY - (idx + 1) * stepH;
          g.style.transform = "translate(" + x0 + "px, " + fy + "px)";
          var box = g.children[0];
          var scopeT = g.children[1];
          var badgeT = g.children[2];
          var detailT = g.children[3];

          box.setAttribute("height", String(drawH));
          box.setAttribute("fill", rc.fill);
          box.setAttribute("stroke", rc.stroke);
          box.setAttribute("stroke-dasharray", rc.dash);

          scopeT.setAttribute("fill", role === "neutral" ? "var(--heading)" : rc.text);
          scopeT.textContent = (isTop ? "▸ " : "") + fr.scope;

          badgeT.setAttribute("fill", fr.ret != null ? "var(--sem-done)" : (fr.objTag ? "var(--sem-active)" : "var(--dim)"));
          badgeT.textContent = fr.ret != null ? ("→ " + fr.ret) : (fr.objTag || "");

          detailT.setAttribute("y", String(drawH - 4));
          detailT.setAttribute("fill", "var(--muted)");
          detailT.textContent = fr.detail || "";
        });

        Object.keys(frameMap).forEach(function (k) {
          if (!seen[k]) {
            frameMap[k].remove();
            delete frameMap[k];
          }
        });
      }
    };
  }

  /* --------------------------------------------------------------------------
     Persistent Tree View (Week 7 Recursion Tree, Week 9 BST, Week 10 Heap)
     Expects { nodes: [{ id, x, y, parentId, label, sublabel, role }] }.
     -------------------------------------------------------------------------- */
  function createTreeView(svg, opts) {
    var cfg = opts || {};
    var rx = cfg.rx != null ? cfg.rx : 22;
    var ry = cfg.ry != null ? cfg.ry : 14;
    var edgeLayer = svgEl("g", { class: "viz-tree-edges" });
    var nodeLayer = svgEl("g", { class: "viz-tree-nodes" });
    svg.appendChild(edgeLayer);
    svg.appendChild(nodeLayer);

    var edgeMap = Object.create(null);
    var nodeMap = Object.create(null);

    return {
      update: function (state) {
        state = state || {};
        var nodes = state.nodes || [];
        var byId = Object.create(null);
        nodes.forEach(function (n) { byId[n.id] = n; });

        var seenEdges = Object.create(null);
        nodes.forEach(function (n) {
          if (n.parentId == null || !byId[n.parentId]) return;
          var p = byId[n.parentId];
          var ek = p.id + "->" + n.id;
          seenEdges[ek] = true;
          var ln = edgeMap[ek];
          if (!ln) {
            ln = svgEl("line", { "stroke-width": 1.8, "data-tree-edge": ek });
            edgeLayer.appendChild(ln);
            edgeMap[ek] = ln;
          }
          var role = n.edgeRole || n.role || "neutral";
          var rc = ROLE_COLORS[role] || ROLE_COLORS.neutral;
          ln.setAttribute("x1", String(p.x));
          ln.setAttribute("y1", String(p.y + ry));
          ln.setAttribute("x2", String(n.x));
          ln.setAttribute("y2", String(n.y - ry));
          ln.setAttribute("stroke", role === "neutral" ? "var(--border-strong)" : rc.stroke);
          ln.setAttribute("stroke-dasharray", n.dashed ? "4 3" : "none");
        });
        Object.keys(edgeMap).forEach(function (k) {
          if (!seenEdges[k]) {
            edgeMap[k].remove();
            delete edgeMap[k];
          }
        });

        var seenNodes = Object.create(null);
        nodes.forEach(function (n) {
          seenNodes[n.id] = true;
          var role = n.role || "neutral";
          var rc = ROLE_COLORS[role] || ROLE_COLORS.neutral;
          var nr = n.rx != null ? n.rx : rx;
          var nh = n.ry != null ? n.ry : ry;

          var g = nodeMap[n.id];
          if (!g) {
            g = svgEl("g", { class: "viz-cell-g", "data-tree-node": String(n.id) });
            g.appendChild(svgEl("rect", { x: -nr, y: -nh, width: nr * 2, height: nh * 2, rx: 8, "stroke-width": 1.8 }));
            g.appendChild(svgEl("text", { x: 0, y: 3.5, "text-anchor": "middle", "font-size": 9.5, "font-weight": 700, "font-family": "var(--font-mono)" }));
            g.appendChild(svgEl("text", { x: 0, y: nh + 11, "text-anchor": "middle", "font-size": 8.5, "font-weight": 700, "font-family": "var(--font-mono)" }));
            nodeLayer.appendChild(g);
            nodeMap[n.id] = g;
          }
          g.style.transform = "translate(" + n.x + "px, " + n.y + "px)";
          g.children[0].setAttribute("x", String(-nr));
          g.children[0].setAttribute("y", String(-nh));
          g.children[0].setAttribute("width", String(nr * 2));
          g.children[0].setAttribute("height", String(nh * 2));
          g.children[0].setAttribute("fill", rc.fill);
          g.children[0].setAttribute("stroke", rc.stroke);
          g.children[0].setAttribute("stroke-dasharray", rc.dash);

          g.children[1].setAttribute("fill", role === "neutral" ? "var(--heading)" : rc.text);
          g.children[1].textContent = String(n.label != null ? n.label : n.id);

          g.children[2].setAttribute("y", String(nh + 11));
          g.children[2].setAttribute("fill", n.subRole ? (ROLE_COLORS[n.subRole]?.text || "var(--sem-done)") : "var(--sem-done)");
          g.children[2].textContent = n.sublabel ? String(n.sublabel) : "";
        });
        Object.keys(nodeMap).forEach(function (k) {
          if (!seenNodes[k]) {
            nodeMap[k].remove();
            delete nodeMap[k];
          }
        });
      }
    };
  }

  /* --------------------------------------------------------------------------
     Persistent Binary Tree View (Week 9 Trees & BSTs)
     Pure layout planner + animated node, left/right edge, null slot, & pointer view.
     -------------------------------------------------------------------------- */
  function planBinaryTreeLayout(state, cfg) {
    state = state || {};
    cfg = cfg || {};
    var width = cfg.width != null ? cfg.width : 600;
    var height = cfg.height != null ? cfg.height : 250;
    var rootY = cfg.rootY != null ? cfg.rootY : 36;
    var baseDy = cfg.dy != null ? cfg.dy : 48;
    var rx = cfg.rx != null ? cfg.rx : 20;
    var ry = cfg.ry != null ? cfg.ry : 14;
    var marginX = cfg.marginX != null ? cfg.marginX : 32;
    var rootSpread = cfg.rootSpread != null ? cfg.rootSpread : Math.min(140, (width - 2 * marginX) * 0.27);
    var minDx = cfg.minDx != null ? cfg.minDx : 26;

    var nodes = state.nodes || [];
    var byId = Object.create(null);
    nodes.forEach(function (n) { byId[n.id] = n; });

    function maxDepthOf(id, seen) {
      if (!id || !byId[id] || seen[id]) return 0;
      seen[id] = true;
      var nd = byId[id];
      var ld = maxDepthOf(nd.leftId, seen);
      var rd = maxDepthOf(nd.rightId, seen);
      return 1 + Math.max(ld, rd);
    }

    var treeDepth = maxDepthOf(state.rootId, Object.create(null));
    var needLevels = Math.max(1, treeDepth + (state.showNullSlots ? 1 : 0) - 1);
    var dy = needLevels > 0 ? Math.min(baseDy, Math.max(30, Math.floor((height - rootY - 26) / needLevels))) : baseDy;

    var posById = Object.create(null);
    var placedOrder = [];
    var visited = Object.create(null);

    function walkPlace(id, x, y, depth) {
      if (!id || !byId[id] || visited[id]) return;
      visited[id] = true;
      var cx = Math.max(marginX, Math.min(width - marginX, Math.round(x)));
      var nd = byId[id];
      posById[id] = { x: cx, y: Math.round(y), depth: depth };
      placedOrder.push(nd);
      var stepDx = Math.max(minDx, rootSpread / Math.pow(2, depth));
      if (nd.leftId && byId[nd.leftId]) walkPlace(nd.leftId, cx - stepDx, y + dy, depth + 1);
      if (nd.rightId && byId[nd.rightId]) walkPlace(nd.rightId, cx + stepDx, y + dy, depth + 1);
    }

    if (state.rootId && byId[state.rootId]) {
      walkPlace(state.rootId, cfg.rootX != null ? cfg.rootX : width / 2, rootY, 0);
    }

    var stagedIdx = 0;
    nodes.forEach(function (nd) {
      if (!posById[nd.id]) {
        var sx = width - marginX - 18 - stagedIdx * (rx * 2 + 16);
        var sy = rootY;
        posById[nd.id] = { x: sx, y: sy, depth: 0, detached: true };
        placedOrder.push(nd);
        stagedIdx += 1;
      }
    });

    var edges = [];
    placedOrder.forEach(function (nd) {
      var p = posById[nd.id];
      if (!p) return;
      if (nd.leftId && posById[nd.leftId]) {
        var lc = posById[nd.leftId];
        var lChild = byId[nd.leftId];
        edges.push({
          key: nd.id + ":left->" + nd.leftId,
          from: nd.id,
          to: nd.leftId,
          attr: "left",
          x1: p.x - Math.round(rx * 0.35),
          y1: p.y + ry,
          x2: lc.x,
          y2: lc.y - ry,
          role: (lChild && lChild.edgeRole) || nd.leftEdgeRole || (lChild && lChild.role) || "neutral",
          dashed: Boolean(lChild && lChild.dashed)
        });
      }
      if (nd.rightId && posById[nd.rightId]) {
        var rc = posById[nd.rightId];
        var rChild = byId[nd.rightId];
        edges.push({
          key: nd.id + ":right->" + nd.rightId,
          from: nd.id,
          to: nd.rightId,
          attr: "right",
          x1: p.x + Math.round(rx * 0.35),
          y1: p.y + ry,
          x2: rc.x,
          y2: rc.y - ry,
          role: (rChild && rChild.edgeRole) || nd.rightEdgeRole || (rChild && rChild.role) || "neutral",
          dashed: Boolean(rChild && rChild.dashed)
        });
      }
    });

    var slots = [];
    if (state.showNullSlots) {
      if (!state.rootId || !byId[state.rootId]) {
        slots.push({
          key: "ROOT:root",
          parentId: null,
          side: "root",
          x: Math.round(width / 2),
          y: rootY,
          x1: Math.round(width / 2),
          y1: rootY
        });
      } else {
        placedOrder.forEach(function (nd) {
          var p = posById[nd.id];
          if (!p || p.detached) return;
          var stepDx = Math.max(minDx, rootSpread / Math.pow(2, p.depth));
          if (!nd.leftId || !byId[nd.leftId]) {
            slots.push({
              key: nd.id + ":left",
              parentId: nd.id,
              side: "left",
              x: Math.max(marginX, Math.round(p.x - stepDx)),
              y: Math.round(p.y + dy),
              x1: p.x - Math.round(rx * 0.35),
              y1: p.y + ry
            });
          }
          if (!nd.rightId || !byId[nd.rightId]) {
            slots.push({
              key: nd.id + ":right",
              parentId: nd.id,
              side: "right",
              x: Math.min(width - marginX, Math.round(p.x + stepDx)),
              y: Math.round(p.y + dy),
              x1: p.x + Math.round(rx * 0.35),
              y1: p.y + ry
            });
          }
        });
      }
    }

    return {
      posById: posById,
      edges: edges,
      slots: slots,
      nodes: placedOrder,
      rx: rx,
      ry: ry,
      width: width,
      height: height
    };
  }

  function createBinaryTreeView(svg, opts) {
    var cfg = opts || {};
    var edgeLayer = svgEl("g", { class: "viz-bt-edges" });
    var slotLayer = svgEl("g", { class: "viz-bt-slots" });
    var nodeLayer = svgEl("g", { class: "viz-bt-nodes" });
    var ptrLayer = svgEl("g", { class: "viz-bt-ptrs" });
    var bannerText = svgEl("text", {
      x: 12,
      y: 18,
      "font-size": 10.5,
      "font-weight": 700,
      "font-family": "var(--font-mono)",
      fill: "var(--sem-active)"
    }, "");
    svg.appendChild(edgeLayer);
    svg.appendChild(slotLayer);
    svg.appendChild(nodeLayer);
    svg.appendChild(ptrLayer);
    svg.appendChild(bannerText);

    var edgeMap = Object.create(null);
    var slotMap = Object.create(null);
    var nodeMap = Object.create(null);
    var ptrMap = Object.create(null);

    return {
      update: function (state) {
        state = state || {};
        svg._onSlotClick = state.onSlotClick || null;
        svg._onNodeClick = state.onNodeClick || null;
        bannerText.textContent = state.banner || "";
        var plan = planBinaryTreeLayout(state, cfg);
        var rx = plan.rx;
        var ry = plan.ry;

        var seenEdges = Object.create(null);
        plan.edges.forEach(function (e) {
          seenEdges[e.key] = true;
          var rc = ROLE_COLORS[e.role] || ROLE_COLORS.neutral;
          var ln = edgeMap[e.key];
          if (!ln) {
            ln = svgEl("line", {
              "stroke-width": 1.9,
              "data-bt-edge": e.key,
              "data-edge-from": String(e.from),
              "data-edge-to": String(e.to),
              "data-edge-attr": e.attr
            });
            edgeLayer.appendChild(ln);
            edgeMap[e.key] = ln;
          }
          ln.setAttribute("x1", String(e.x1));
          ln.setAttribute("y1", String(e.y1));
          ln.setAttribute("x2", String(e.x2));
          ln.setAttribute("y2", String(e.y2));
          ln.setAttribute("stroke", e.role === "neutral" ? "var(--border-strong)" : rc.stroke);
          ln.setAttribute("stroke-dasharray", e.dashed ? "4 3" : "none");
        });
        Object.keys(edgeMap).forEach(function (k) {
          if (!seenEdges[k]) { edgeMap[k].remove(); delete edgeMap[k]; }
        });

        var seenSlots = Object.create(null);
        plan.slots.forEach(function (sl) {
          seenSlots[sl.key] = true;
          var sg = slotMap[sl.key];
          if (!sg) {
            sg = svgEl("g", {
              "data-bst-slot": sl.key,
              style: state.onSlotClick ? "cursor:pointer" : ""
            });
            var line = svgEl("line", { stroke: "var(--border-strong)", "stroke-width": 1.4, "stroke-dasharray": "4 3" });
            var box = svgEl("rect", {
              x: -16, y: -12, width: 32, height: 24, rx: 6,
              fill: "var(--bg-soft)", stroke: "var(--sem-active)", "stroke-width": 1.5, "stroke-dasharray": "4 3"
            });
            var txt = svgEl("text", {
              x: 0, y: 4, "text-anchor": "middle",
              "font-size": 9.5, "font-weight": 700, "font-family": "var(--font-mono)",
              fill: "var(--sem-active)"
            }, sl.side === "root" ? "root" : (sl.side === "left" ? "+L" : "+R"));
            sg.appendChild(box);
            sg.appendChild(txt);
            sg._line = line;
            sg._sl = sl;
            sg.addEventListener("click", function () { if (svg._onSlotClick) svg._onSlotClick(this._sl); });
            slotLayer.appendChild(line);
            slotLayer.appendChild(sg);
            slotMap[sl.key] = sg;
          }
          sg._sl = sl;
          sg.style.cursor = svg._onSlotClick ? "pointer" : "";
          if (sl.side === "root") {
            sg._line.setAttribute("opacity", "0");
          } else {
            sg._line.setAttribute("opacity", "1");
            sg._line.setAttribute("x1", String(sl.x1));
            sg._line.setAttribute("y1", String(sl.y1));
            sg._line.setAttribute("x2", String(sl.x));
            sg._line.setAttribute("y2", String(sl.y - 12));
          }
          sg.setAttribute("transform", "translate(" + sl.x + ", " + sl.y + ")");
        });
        Object.keys(slotMap).forEach(function (k) {
          if (!seenSlots[k]) {
            if (slotMap[k]._line) slotMap[k]._line.remove();
            slotMap[k].remove();
            delete slotMap[k];
          }
        });

        var seenNodes = Object.create(null);
        plan.nodes.forEach(function (nd) {
          var p = plan.posById[nd.id];
          seenNodes[nd.id] = true;
          var role = nd.role || "neutral";
          var rc = ROLE_COLORS[role] || ROLE_COLORS.neutral;
          var nr = nd.rx != null ? nd.rx : rx;
          var nh = nd.ry != null ? nd.ry : ry;

          var g = nodeMap[nd.id];
          if (!g) {
            g = svgEl("g", {
              class: "viz-cell-g",
              "data-tree-node": String(nd.id),
              style: state.onNodeClick ? "cursor:pointer" : ""
            });
            g.appendChild(svgEl("rect", { x: -nr, y: -nh, width: nr * 2, height: nh * 2, rx: 8, "stroke-width": 1.8 }));
            g.appendChild(svgEl("text", { x: 0, y: 3.5, "text-anchor": "middle", "font-size": 10.5, "font-weight": 700, "font-family": "var(--font-mono)" }));
            g.appendChild(svgEl("text", { x: 0, y: nh + 11, "text-anchor": "middle", "font-size": 8.5, "font-weight": 700, "font-family": "var(--font-mono)" }));
            g._nd = nd;
            g.addEventListener("click", function () { if (svg._onNodeClick) svg._onNodeClick(this._nd); });
            nodeLayer.appendChild(g);
            nodeMap[nd.id] = g;
          }
          g._nd = nd;
          g.style.cursor = svg._onNodeClick ? "pointer" : "";
          g.style.transform = "translate(" + p.x + "px, " + p.y + "px)";
          g.children[0].setAttribute("x", String(-nr));
          g.children[0].setAttribute("y", String(-nh));
          g.children[0].setAttribute("width", String(nr * 2));
          g.children[0].setAttribute("height", String(nh * 2));
          g.children[0].setAttribute("fill", rc.fill);
          g.children[0].setAttribute("stroke", rc.stroke);
          g.children[0].setAttribute("stroke-dasharray", rc.dash);

          g.children[1].setAttribute("fill", role === "neutral" ? "var(--heading)" : rc.text);
          g.children[1].textContent = String(nd.label != null ? nd.label : nd.id);

          g.children[2].setAttribute("y", String(nh + 11));
          g.children[2].setAttribute("fill", nd.subRole ? ((ROLE_COLORS[nd.subRole] && ROLE_COLORS[nd.subRole].text) || "var(--sem-done)") : "var(--sem-done)");
          g.children[2].textContent = nd.sublabel ? String(nd.sublabel) : "";
        });
        Object.keys(nodeMap).forEach(function (k) {
          if (!seenNodes[k]) { nodeMap[k].remove(); delete nodeMap[k]; }
        });

        var seenPtrs = Object.create(null);
        var stackAtNode = Object.create(null);
        var noneCount = 0;
        (state.pointers || []).forEach(function (pt) {
          seenPtrs[pt.name] = true;
          var pg = ptrMap[pt.name];
          if (!pg) {
            pg = svgEl("g", { class: "viz-cell-g", "data-bt-ptr": pt.name });
            pg.appendChild(svgEl("text", { x: 0, y: 0, "text-anchor": "middle", "font-size": 9.5, "font-weight": 700, "font-family": "var(--font-mono)" }));
            ptrLayer.appendChild(pg);
            ptrMap[pt.name] = pg;
          }
          var px, py;
          if (pt.targetId && plan.posById[pt.targetId]) {
            var tp = plan.posById[pt.targetId];
            var st = stackAtNode[pt.targetId] || 0;
            stackAtNode[pt.targetId] = st + 1;
            px = tp.x;
            py = tp.y - ry - 6 - st * 12;
          } else {
            px = 62;
            py = plan.height - 10 - noneCount * 13;
            noneCount += 1;
          }
          pg.style.transform = "translate(" + px + "px, " + py + "px)";
          pg.children[0].setAttribute("fill", pt.color || "var(--sem-active)");
          pg.children[0].textContent = pt.name + (pt.targetId && plan.posById[pt.targetId] ? " ▼" : "=None");
        });
        Object.keys(ptrMap).forEach(function (k) {
          if (!seenPtrs[k]) { ptrMap[k].remove(); delete ptrMap[k]; }
        });
      }
    };
  }

  /* --------------------------------------------------------------------------
     Persistent Heap Dual View (Week 10 Heaps & Priority Queues)
     Syncs complete binary tree (top) + flat Python array h[0..n-1] (bottom)
     moving together, plus optional sorted `out` array for ascending heapsort.
     -------------------------------------------------------------------------- */
  function createHeapDualView(svg, opts) {
    var cfg = opts || {};
    var width = cfg.width != null ? cfg.width : 600;
    var treeTopY = cfg.treeTopY != null ? cfg.treeTopY : 40;
    var dy = cfg.dy != null ? cfg.dy : 44;
    var marginX = cfg.marginX != null ? cfg.marginX : 34;
    var listY = cfg.listY != null ? cfg.listY : 190;
    var outY = cfg.outY != null ? cfg.outY : 242;

    var chromeLayer = svgEl("g", {});
    var bannerText = svgEl("text", { x: 14, y: 17, "font-size": 10.5, "font-weight": 700, "font-family": "var(--font-mono)", fill: "var(--sem-active)" }, "");
    var listTitle = svgEl("text", { x: 14, y: listY - 8, "font-size": 9.5, "font-weight": 700, "font-family": "var(--font-mono)", fill: "var(--muted)" }, "List view h[0..n-1]");
    var sizeBadgeG = svgEl("g", { class: "viz-cell-g", "data-heap-meta": "size", transform: "translate(" + (width - 96) + ", 6)" });
    sizeBadgeG.appendChild(svgEl("rect", { x: 0, y: 0, width: 82, height: 19, rx: 5, fill: "var(--surface)", stroke: "var(--border-strong)" }));
    sizeBadgeG.appendChild(svgEl("text", { x: 41, y: 13, "text-anchor": "middle", "font-size": 9.5, "font-weight": 700, "font-family": "var(--font-mono)", fill: "var(--muted)" }, "size = 0"));
    chromeLayer.appendChild(bannerText);
    chromeLayer.appendChild(listTitle);
    chromeLayer.appendChild(sizeBadgeG);

    var edgeLayer = svgEl("g", { class: "viz-heap-edges" });
    var treeLayer = svgEl("g", { class: "viz-heap-tree" });
    var listLayer = svgEl("g", { class: "viz-heap-list" });
    var ptrLayer = svgEl("g", { class: "viz-heap-ptrs" });
    var outLayer = svgEl("g", { class: "viz-heap-out" });

    svg.appendChild(chromeLayer);
    svg.appendChild(edgeLayer);
    svg.appendChild(treeLayer);
    svg.appendChild(listLayer);
    svg.appendChild(ptrLayer);
    svg.appendChild(outLayer);

    var edgeMap = Object.create(null);
    var treeMap = Object.create(null);
    var cellMap = Object.create(null);
    var ptrMap = Object.create(null);
    var outTitle = svgEl("text", { x: 14, y: outY - 7, "font-size": 9.5, "font-weight": 700, "font-family": "var(--font-mono)", fill: "var(--sem-done)" }, "");
    outLayer.appendChild(outTitle);
    var outCellMap = Object.create(null);

    function formatItem(v) {
      if (Array.isArray(v)) return "(" + v.join(",") + ")";
      return String(v);
    }

    return {
      update: function (state) {
        state = state || {};
        svg._onNodeClick = state.onNodeClick || null;
        var items = state.items || [];
        var roles = state.roles || {};
        var pointers = state.pointers || [];
        var n = items.length;
        bannerText.textContent = state.banner || "";
        sizeBadgeG.children[1].textContent = "len = " + n;

        var usableW = width - 2 * marginX;
        var treePos = [];
        for (var i = 0; i < n; i++) {
          var depth = Math.floor(Math.log2(i + 1));
          var rowCount = Math.pow(2, depth);
          var posInRow = i - (rowCount - 1);
          var tx = Math.round(marginX + (posInRow + 0.5) * (usableW / rowCount));
          var ty = Math.round(treeTopY + depth * dy);
          treePos.push({ x: tx, y: ty });
        }

        // 1. Tree edges (child i -> parent (i-1)//2)
        var seenEdges = Object.create(null);
        for (var ei = 1; ei < n; ei++) {
          var pi = Math.floor((ei - 1) / 2);
          var ek = pi + "-" + ei;
          seenEdges[ek] = true;
          var ln = edgeMap[ek];
          if (!ln) {
            ln = svgEl("line", { "stroke-width": 1.8, "data-heap-edge": ek });
            edgeLayer.appendChild(ln);
            edgeMap[ek] = ln;
          }
          var er = roles[ei] || "neutral";
          var pr = roles[pi] || "neutral";
          var edgeRc = (er === "move" && pr === "move") ? ROLE_COLORS.move : (er === "compare" && pr === "compare" ? ROLE_COLORS.compare : ROLE_COLORS.neutral);
          ln.setAttribute("x1", String(treePos[pi].x));
          ln.setAttribute("y1", String(treePos[pi].y + 13));
          ln.setAttribute("x2", String(treePos[ei].x));
          ln.setAttribute("y2", String(treePos[ei].y - 13));
          ln.setAttribute("stroke", edgeRc === ROLE_COLORS.neutral ? "var(--border-strong)" : edgeRc.stroke);
        }
        Object.keys(edgeMap).forEach(function (k) {
          if (!seenEdges[k]) { edgeMap[k].remove(); delete edgeMap[k]; }
        });

        // 2. Tree nodes & flat array cells synced
        var maxCellStep = n > 0 ? Math.min(72, Math.floor((width - 28) / Math.max(n, 1))) : 60;
        var cellW = Math.max(36, maxCellStep - 6);
        var cellX0 = 14 + Math.max(0, Math.floor(((width - 28) - n * maxCellStep) / 2));
        var nodeRx = n > 7 ? 20 : (typeof items[0] !== "number" ? 30 : 22);

        var seenNodes = Object.create(null);
        for (var k = 0; k < n; k++) {
          var key = String(k);
          seenNodes[key] = true;
          var lbl = formatItem(items[k]);
          var role = roles[k] || "neutral";
          var rc = ROLE_COLORS[role] || ROLE_COLORS.neutral;

          var tg = treeMap[key];
          if (!tg) {
            tg = svgEl("g", { class: "viz-cell-g", "data-heap-idx": key });
            tg.appendChild(svgEl("rect", { x: -nodeRx, y: -13, width: nodeRx * 2, height: 26, rx: 7, "stroke-width": 1.8 }));
            tg.appendChild(svgEl("text", { x: 0, y: 3.5, "text-anchor": "middle", "font-size": 9.5, "font-weight": 700, "font-family": "var(--font-mono)" }));
            tg.appendChild(svgEl("text", { x: 0, y: 22, "text-anchor": "middle", "font-size": 8, "font-family": "var(--font-mono)" }));
            tg._idx = k;
            tg.addEventListener("click", function () { if (svg._onNodeClick) svg._onNodeClick(this._idx); });
            treeLayer.appendChild(tg);
            treeMap[key] = tg;
          }
          tg._idx = k;
          tg.style.cursor = svg._onNodeClick ? "pointer" : "";
          tg.style.transform = "translate(" + treePos[k].x + "px, " + treePos[k].y + "px)";
          tg.children[0].setAttribute("x", String(-nodeRx));
          tg.children[0].setAttribute("width", String(nodeRx * 2));
          tg.children[0].setAttribute("fill", rc.fill);
          tg.children[0].setAttribute("stroke", rc.stroke);
          tg.children[0].setAttribute("stroke-dasharray", rc.dash);
          tg.children[1].setAttribute("fill", role === "neutral" ? "var(--heading)" : rc.text);
          tg.children[1].textContent = lbl;
          tg.children[2].setAttribute("fill", "var(--muted)");
          tg.children[2].textContent = "[" + k + "]";

          var cg = cellMap[key];
          if (!cg) {
            cg = svgEl("g", { class: "viz-cell-g", "data-heap-cell": key });
            cg.appendChild(svgEl("rect", { x: 0, y: 0, width: cellW, height: 28, rx: 5, "stroke-width": 1.6 }));
            cg.appendChild(svgEl("text", { x: cellW / 2, y: 18, "text-anchor": "middle", "font-size": 9.5, "font-weight": 700, "font-family": "var(--font-mono)" }));
            cg.appendChild(svgEl("text", { x: cellW / 2, y: 40, "text-anchor": "middle", "font-size": 8.5, "font-family": "var(--font-mono)" }));
            cg._idx = k;
            cg.addEventListener("click", function () { if (svg._onNodeClick) svg._onNodeClick(this._idx); });
            listLayer.appendChild(cg);
            cellMap[key] = cg;
          }
          cg._idx = k;
          cg.style.cursor = svg._onNodeClick ? "pointer" : "";
          var cx = cellX0 + k * maxCellStep;
          cg.style.transform = "translate(" + cx + "px, " + listY + "px)";
          cg.children[0].setAttribute("width", String(cellW));
          cg.children[0].setAttribute("fill", rc.fill);
          cg.children[0].setAttribute("stroke", rc.stroke);
          cg.children[0].setAttribute("stroke-dasharray", rc.dash);
          cg.children[1].setAttribute("x", String(cellW / 2));
          cg.children[1].setAttribute("fill", role === "neutral" ? "var(--heading)" : rc.text);
          cg.children[1].textContent = lbl;
          cg.children[2].setAttribute("x", String(cellW / 2));
          cg.children[2].setAttribute("fill", "var(--muted)");
          cg.children[2].textContent = String(k);
        }
        Object.keys(treeMap).forEach(function (k) {
          if (!seenNodes[k]) { treeMap[k].remove(); delete treeMap[k]; }
        });
        Object.keys(cellMap).forEach(function (k) {
          if (!seenNodes[k]) { cellMap[k].remove(); delete cellMap[k]; }
        });

        // 3. Pointers above tree nodes
        var seenPtrs = Object.create(null);
        var stackAtIdx = Object.create(null);
        pointers.forEach(function (pt) {
          if (pt.idx == null || pt.idx < 0 || pt.idx >= n) return;
          seenPtrs[pt.name] = true;
          var pg = ptrMap[pt.name];
          if (!pg) {
            pg = svgEl("g", { class: "viz-cell-g", "data-heap-ptr": pt.name });
            pg.appendChild(svgEl("text", { x: 0, y: 0, "text-anchor": "middle", "font-size": 9, "font-weight": 700, "font-family": "var(--font-mono)" }));
            ptrLayer.appendChild(pg);
            ptrMap[pt.name] = pg;
          }
          var st = stackAtIdx[pt.idx] || 0;
          stackAtIdx[pt.idx] = st + 1;
          pg.style.transform = "translate(" + treePos[pt.idx].x + "px, " + (treePos[pt.idx].y - 17 - st * 11) + "px)";
          pg.children[0].setAttribute("fill", pt.color || "var(--sem-active)");
          pg.children[0].textContent = pt.name + " ▼";
        });
        Object.keys(ptrMap).forEach(function (k) {
          if (!seenPtrs[k]) { ptrMap[k].remove(); delete ptrMap[k]; }
        });

        // 4. Optional output strip (ascending heapsort)
        var outArr = state.out;
        var seenOut = Object.create(null);
        if (Array.isArray(outArr)) {
          outTitle.textContent = "Sorted out = [" + outArr.join(", ") + "]";
          var outStep = outArr.length > 0 ? Math.min(54, Math.floor((width - 28) / outArr.length)) : 48;
          outArr.forEach(function (ov, oi) {
            var ok = String(oi);
            seenOut[ok] = true;
            var og = outCellMap[ok];
            if (!og) {
              og = svgEl("g", { class: "viz-cell-g" });
              og.appendChild(svgEl("rect", { x: 0, y: 0, width: Math.max(30, outStep - 6), height: 22, rx: 4, fill: ROLE_COLORS.done.fill, stroke: ROLE_COLORS.done.stroke, "stroke-width": 1.5 }));
              og.appendChild(svgEl("text", { x: Math.max(30, outStep - 6) / 2, y: 15, "text-anchor": "middle", "font-size": 9.5, "font-weight": 700, "font-family": "var(--font-mono)", fill: ROLE_COLORS.done.text }));
              outLayer.appendChild(og);
              outCellMap[ok] = og;
            }
            var ow = Math.max(30, outStep - 6);
            og.style.transform = "translate(" + (14 + oi * outStep) + "px, " + outY + "px)";
            og.children[0].setAttribute("width", String(ow));
            og.children[1].setAttribute("x", String(ow / 2));
            og.children[1].textContent = String(ov);
          });
        } else {
          outTitle.textContent = "";
        }
        Object.keys(outCellMap).forEach(function (k) {
          if (!seenOut[k]) { outCellMap[k].remove(); delete outCellMap[k]; }
        });
      }
    };
  }

  /* --------------------------------------------------------------------------
     Persistent Graph View (Week 11 Graphs, BFS, DFS, Dijkstra, Adj List/Matrix)
     -------------------------------------------------------------------------- */
  function createGraphView(svg, opts) {
    var cfg = opts || {};
    var width = cfg.width != null ? cfg.width : 600;
    var r = cfg.radius != null ? cfg.radius : 18;

    var defs = svg.querySelector("defs") || svgEl("defs", {});
    if (!defs.parentNode) svg.appendChild(defs);
    if (!defs.querySelector("#viz-graph-arr")) {
      var mk = svgEl("marker", { id: "viz-graph-arr", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 6, markerHeight: 6, orient: "auto" });
      mk.appendChild(svgEl("path", { d: "M 0 1.5 L 9 5 L 0 8.5 z", fill: "var(--sem-active)" }));
      defs.appendChild(mk);
    }

    var bannerText = svgEl("text", { x: 14, y: 17, "font-size": 10.5, "font-weight": 700, "font-family": "var(--font-mono)", fill: "var(--sem-active)" }, "");
    var frontierText = svgEl("text", { x: 14, y: 33, "font-size": 9.5, "font-weight": 700, "font-family": "var(--font-mono)", fill: "var(--muted)" }, "");
    var badgeG = svgEl("g", { class: "viz-cell-g", "data-graph-badge": "top", transform: "translate(" + (width - 114) + ", 6)" });
    badgeG.appendChild(svgEl("rect", { x: 0, y: 0, width: 100, height: 19, rx: 5, fill: "var(--surface)", stroke: "var(--border-strong)" }));
    badgeG.appendChild(svgEl("text", { x: 50, y: 13, "text-anchor": "middle", "font-size": 9, "font-weight": 700, "font-family": "var(--font-mono)", fill: "var(--muted)" }, "Graph"));

    var edgeLayer = svgEl("g", { class: "viz-graph-edges" });
    var nodeLayer = svgEl("g", { class: "viz-graph-nodes" });
    var panelLayer = svgEl("g", { class: "viz-graph-panel" });

    svg.appendChild(bannerText);
    svg.appendChild(frontierText);
    svg.appendChild(badgeG);
    svg.appendChild(edgeLayer);
    svg.appendChild(nodeLayer);
    svg.appendChild(panelLayer);

    var edgeMap = Object.create(null);
    var nodeMap = Object.create(null);

    return {
      update: function (state) {
        state = state || {};
        bannerText.textContent = state.banner || "";
        frontierText.textContent = state.frontierText || "";
        badgeG.children[1].textContent = state.badge || ("Nodes: " + (state.nodes ? state.nodes.length : 0));

        var nodes = state.nodes || [];
        var edges = state.edges || [];
        var byId = Object.create(null);
        nodes.forEach(function (n) { byId[n.id] = n; });

        var seenEdges = Object.create(null);
        edges.forEach(function (e, idx) {
          var a = byId[e.from];
          var b = byId[e.to];
          if (!a || !b) return;
          var key = (e.directed ? "D:" : "U:") + e.from + "->" + e.to + "_" + idx;
          seenEdges[key] = true;
          var eg = edgeMap[key];
          if (!eg) {
            eg = svgEl("g", { "data-graph-edge": key });
            eg.appendChild(svgEl("path", { fill: "none", "stroke-width": 2 }));
            eg.appendChild(svgEl("rect", { x: 0, y: 0, width: 18, height: 14, rx: 3, fill: "var(--surface)", stroke: "var(--border)" }));
            eg.appendChild(svgEl("text", { x: 0, y: 0, "text-anchor": "middle", "font-size": 9, "font-weight": 700, "font-family": "var(--font-mono)" }));
            edgeLayer.appendChild(eg);
            edgeMap[key] = eg;
          }
          var dx = b.x - a.x;
          var dy = b.y - a.y;
          var dist = Math.hypot(dx, dy) || 1;
          var ux = dx / dist;
          var uy = dy / dist;
          var sx = a.x + ux * (r + 1);
          var sy = a.y + uy * (r + 1);
          var ex = b.x - ux * (r + (e.directed ? 4 : 1));
          var ey = b.y - uy * (r + (e.directed ? 4 : 1));
          var curve = e.curve || 0;
          var mx = (sx + ex) / 2 - uy * curve;
          var my = (sy + ey) / 2 + ux * curve;
          var dPath = curve !== 0
            ? ("M " + sx.toFixed(1) + " " + sy.toFixed(1) + " Q " + mx.toFixed(1) + " " + my.toFixed(1) + " " + ex.toFixed(1) + " " + ey.toFixed(1))
            : ("M " + sx.toFixed(1) + " " + sy.toFixed(1) + " L " + ex.toFixed(1) + " " + ey.toFixed(1));

          var role = e.role || "neutral";
          var rc = ROLE_COLORS[role] || ROLE_COLORS.neutral;
          var pEl = eg.children[0];
          pEl.setAttribute("d", dPath);
          pEl.setAttribute("stroke", role === "neutral" ? "var(--border-strong)" : rc.stroke);
          pEl.setAttribute("stroke-width", role === "neutral" ? "1.8" : "2.8");
          pEl.setAttribute("marker-end", e.directed ? "url(#viz-graph-arr)" : "");

          var wRect = eg.children[1];
          var wTxt = eg.children[2];
          if (e.weight != null) {
            var lx = curve !== 0 ? ((sx + 2 * mx + ex) / 4) : ((sx + ex) / 2);
            var ly = curve !== 0 ? ((sy + 2 * my + ey) / 4) : ((sy + ey) / 2);
            wRect.setAttribute("opacity", "1");
            wRect.setAttribute("x", String(Math.round(lx - 9)));
            wRect.setAttribute("y", String(Math.round(ly - 7)));
            wRect.setAttribute("stroke", role === "neutral" ? "var(--border-strong)" : rc.stroke);
            wTxt.setAttribute("opacity", "1");
            wTxt.setAttribute("x", String(Math.round(lx)));
            wTxt.setAttribute("y", String(Math.round(ly + 3)));
            wTxt.setAttribute("fill", role === "neutral" ? "var(--heading)" : rc.text);
            wTxt.textContent = String(e.weight);
          } else {
            wRect.setAttribute("opacity", "0");
            wTxt.setAttribute("opacity", "0");
          }
        });
        Object.keys(edgeMap).forEach(function (k) {
          if (!seenEdges[k]) { edgeMap[k].remove(); delete edgeMap[k]; }
        });

        var seenNodes = Object.create(null);
        nodes.forEach(function (nd) {
          var key = String(nd.id);
          seenNodes[key] = true;
          var role = nd.role || "neutral";
          var rc = ROLE_COLORS[role] || ROLE_COLORS.neutral;
          var ng = nodeMap[key];
          if (!ng) {
            ng = svgEl("g", { class: "viz-cell-g", "data-graph-node": key });
            ng.appendChild(svgEl("circle", { cx: 0, cy: 0, r: r, "stroke-width": 2 }));
            ng.appendChild(svgEl("text", { x: 0, y: 4, "text-anchor": "middle", "font-size": 11, "font-weight": 700, "font-family": "var(--font-mono)" }));
            ng.appendChild(svgEl("text", { x: 0, y: r + 12, "text-anchor": "middle", "font-size": 9, "font-weight": 700, "font-family": "var(--font-mono)" }));
            nodeLayer.appendChild(ng);
            nodeMap[key] = ng;
          }
          ng.style.transform = "translate(" + nd.x + "px, " + nd.y + "px)";
          ng.children[0].setAttribute("fill", rc.fill);
          ng.children[0].setAttribute("stroke", rc.stroke);
          ng.children[0].setAttribute("stroke-dasharray", rc.dash);
          ng.children[1].setAttribute("fill", role === "neutral" ? "var(--heading)" : rc.text);
          ng.children[1].textContent = String(nd.label != null ? nd.label : nd.id);
          ng.children[2].setAttribute("fill", nd.subRole ? ((ROLE_COLORS[nd.subRole] && ROLE_COLORS[nd.subRole].text) || "var(--sem-done)") : "var(--sem-active)");
          ng.children[2].textContent = nd.sublabel ? String(nd.sublabel) : "";
        });
        Object.keys(nodeMap).forEach(function (k) {
          if (!seenNodes[k]) { nodeMap[k].remove(); delete nodeMap[k]; }
        });

        panelLayer.innerHTML = "";
        if (state.reprPanel) {
          var rp = state.reprPanel;
          var px = rp.x != null ? rp.x : 338;
          var py = rp.y != null ? rp.y : 42;
          panelLayer.appendChild(svgEl("text", { x: px, y: py, "font-size": 10, "font-weight": 700, "font-family": "var(--font-mono)", fill: "var(--heading)" }, rp.title || ""));
          if (Array.isArray(rp.rows)) {
            rp.rows.forEach(function (row, ri) {
              var ry = py + 12 + ri * 26;
              var rRole = row.role || "neutral";
              var rRc = ROLE_COLORS[rRole] || ROLE_COLORS.neutral;
              panelLayer.appendChild(svgEl("rect", { x: px, y: ry, width: 244, height: 22, rx: 4, fill: rRc.fill, stroke: rRc.stroke, "stroke-width": 1.3 }));
              panelLayer.appendChild(svgEl("text", { x: px + 8, y: ry + 14.5, "font-size": 9.5, "font-weight": 700, "font-family": "var(--font-mono)", fill: rRole === "neutral" ? "var(--heading)" : rRc.text }, row.text));
            });
          } else if (rp.matrix) {
            var mat = rp.matrix;
            var cw = 28;
            mat.labels.forEach(function (lb, ci) {
              panelLayer.appendChild(svgEl("text", { x: px + 36 + ci * cw, y: py + 22, "text-anchor": "middle", "font-size": 9.5, "font-weight": 700, "font-family": "var(--font-mono)", fill: "var(--muted)" }, String(lb)));
            });
            mat.grid.forEach(function (rowArr, ri) {
              var ry = py + 30 + ri * cw;
              panelLayer.appendChild(svgEl("text", { x: px + 10, y: ry + 17, "font-size": 9.5, "font-weight": 700, "font-family": "var(--font-mono)", fill: "var(--muted)" }, String(mat.labels[ri])));
              rowArr.forEach(function (val, ci) {
                var isHl = mat.hl && mat.hl[0] === ri && mat.hl[1] === ci;
                var mRole = isHl ? "active" : (val > 0 ? "done" : "neutral");
                var mRc = ROLE_COLORS[mRole] || ROLE_COLORS.neutral;
                panelLayer.appendChild(svgEl("rect", { x: px + 24 + ci * cw, y: ry, width: cw - 3, height: cw - 3, rx: 4, fill: mRc.fill, stroke: mRc.stroke, "stroke-width": isHl ? 2 : 1.2 }));
                panelLayer.appendChild(svgEl("text", { x: px + 24 + ci * cw + (cw - 3) / 2, y: ry + 16, "text-anchor": "middle", "font-size": 9.5, "font-weight": 700, "font-family": "var(--font-mono)", fill: mRole === "neutral" ? "var(--heading)" : mRc.text }, String(val)));
              });
            });
          }
        }
      }
    };
  }

  /* --------------------------------------------------------------------------
     Persistent Grid-as-Graph View (Week 11 Maze BFS/DFS & Warehouse Robot)
     -------------------------------------------------------------------------- */
  function createGridView(svg, opts) {
    var cfg = opts || {};
    var width = cfg.width != null ? cfg.width : 600;
    var x0 = cfg.x != null ? cfg.x : 18;
    var y0 = cfg.y != null ? cfg.y : 42;
    var cellW = cfg.cellW != null ? cfg.cellW : 44;
    var cellH = cfg.cellH != null ? cfg.cellH : 36;
    var gap = cfg.gap != null ? cfg.gap : 4;

    var bannerText = svgEl("text", { x: 14, y: 17, "font-size": 10.5, "font-weight": 700, "font-family": "var(--font-mono)", fill: "var(--sem-active)" }, "");
    var badgeG = svgEl("g", { class: "viz-cell-g", "data-grid-badge": "top", transform: "translate(" + (width - 130) + ", 6)" });
    badgeG.appendChild(svgEl("rect", { x: 0, y: 0, width: 116, height: 19, rx: 5, fill: "var(--surface)", stroke: "var(--border-strong)" }));
    badgeG.appendChild(svgEl("text", { x: 58, y: 13, "text-anchor": "middle", "font-size": 9, "font-weight": 700, "font-family": "var(--font-mono)", fill: "var(--muted)" }, "Grid"));
    var gridLayer = svgEl("g", { class: "viz-grid-cells" });
    var sideText = svgEl("text", { x: 14, y: 31, "font-size": 9.5, "font-weight": 700, "font-family": "var(--font-mono)", fill: "var(--muted)" }, "");

    svg.appendChild(bannerText);
    svg.appendChild(sideText);
    svg.appendChild(badgeG);
    svg.appendChild(gridLayer);

    var cellMap = Object.create(null);

    return {
      update: function (state) {
        state = state || {};
        svg._onCellClick = state.onCellClick || null;
        bannerText.textContent = state.banner || "";
        sideText.textContent = state.subBanner || "";
        badgeG.children[1].textContent = state.badge || "Grid Map";

        var rows = state.rows || [];
        var cw = state.cellW || cellW;
        var ch = state.cellH || cellH;
        var gx0 = state.x0 != null ? state.x0 : x0;
        var gy0 = state.y0 != null ? state.y0 : y0;
        var seen = Object.create(null);

        rows.forEach(function (rowArr, r) {
          rowArr.forEach(function (cell, c) {
            var k = r + "," + c;
            seen[k] = true;
            var g = cellMap[k];
            if (!g) {
              g = svgEl("g", { class: "viz-cell-g", "data-grid-cell": k });
              g.appendChild(svgEl("rect", { x: 0, y: 0, width: cw, height: ch, rx: 5, "stroke-width": 1.6 }));
              g.appendChild(svgEl("text", { x: cw / 2, y: ch / 2 + 4, "text-anchor": "middle", "font-size": 10, "font-weight": 700, "font-family": "var(--font-mono)" }));
              g._rc = [r, c];
              g.addEventListener("click", function () { if (svg._onCellClick) svg._onCellClick(this._rc[0], this._rc[1]); });
              gridLayer.appendChild(g);
              cellMap[k] = g;
            }
            g._rc = [r, c];
            g.style.cursor = svg._onCellClick ? "pointer" : "";
            g.style.transform = "translate(" + (gx0 + c * (cw + gap)) + "px, " + (gy0 + r * (ch + gap)) + "px)";

            var role = cell.role || "neutral";
            var isWall = cell.wall === true;
            var rc = isWall ? { fill: "var(--heading)", stroke: "var(--heading)", text: "var(--surface)", dash: "none" } : (ROLE_COLORS[role] || ROLE_COLORS.neutral);
            g.children[0].setAttribute("width", String(cw));
            g.children[0].setAttribute("height", String(ch));
            g.children[0].setAttribute("fill", rc.fill);
            g.children[0].setAttribute("stroke", rc.stroke);
            g.children[0].setAttribute("stroke-dasharray", rc.dash || "none");
            g.children[1].setAttribute("x", String(cw / 2));
            g.children[1].setAttribute("y", String(ch / 2 + 4));
            g.children[1].setAttribute("fill", isWall ? "var(--surface)" : (role === "neutral" ? "var(--heading)" : rc.text));
            g.children[1].textContent = cell.label != null ? String(cell.label) : (isWall ? "#" : "");
          });
        });

        Object.keys(cellMap).forEach(function (k) {
          if (!seen[k]) { cellMap[k].remove(); delete cellMap[k]; }
        });
      }
    };
  }

  /* --------------------------------------------------------------------------
     Persistent Hash Table View (Week 8 Chaining, Linear Probing, & Rehash)
     Supports mode="chaining" (bucket indices + linked chain nodes) and
     mode="probing" (indexed slots + probe pointers + load factor bar).
     -------------------------------------------------------------------------- */
  function createHashTableView(svg, opts) {
    var cfg = opts || {};
    var x0 = cfg.x != null ? cfg.x : 24;
    var y0 = cfg.y != null ? cfg.y : 34;
    var rowH = cfg.rowH != null ? cfg.rowH : 34;
    var bucketW = cfg.bucketW != null ? cfg.bucketW : 56;
    var nodeW = cfg.nodeW != null ? cfg.nodeW : 72;
    var gapX = cfg.gapX != null ? cfg.gapX : 26;
    var slotW = cfg.slotW != null ? cfg.slotW : 64;
    var slotH = cfg.slotH != null ? cfg.slotH : 44;

    var defs = svg.querySelector("defs") || svgEl("defs", {});
    if (!defs.parentNode) svg.appendChild(defs);
    if (!defs.querySelector("#viz-hash-arr")) {
      var mk = svgEl("marker", { id: "viz-hash-arr", viewBox: "0 0 10 10", refX: 8, refY: 5, markerWidth: 6, markerHeight: 6, orient: "auto-start-reverse" });
      mk.appendChild(svgEl("path", { d: "M 0 1.5 L 8.5 5 L 0 8.5 z", fill: "var(--sem-active)" }));
      defs.appendChild(mk);
    }

    var bannerText = svgEl("text", { x: x0, y: Math.max(15, y0 - 14), "font-size": 10.5, "font-weight": 700, "font-family": "var(--font-mono)", fill: "var(--sem-active)" }, "");
    var alphaGroup = svgEl("g", {});
    var alphaBg = svgEl("rect", { x: 0, y: 0, width: 150, height: 10, rx: 4, fill: "var(--bg-soft)", stroke: "var(--border)" });
    var alphaFill = svgEl("rect", { x: 0, y: 0, width: 0, height: 10, rx: 4, fill: "var(--sem-done)" });
    var alphaLbl = svgEl("text", { x: 0, y: -4, "font-size": 9.5, "font-weight": 700, "font-family": "var(--font-mono)", fill: "var(--muted)" }, "");
    alphaGroup.append(alphaBg, alphaFill, alphaLbl);
    alphaGroup.style.display = "none";

    var bucketLayer = svgEl("g", { class: "viz-ht-buckets" });
    var edgeLayer = svgEl("g", { class: "viz-ht-edges" });
    var nodeLayer = svgEl("g", { class: "viz-ht-nodes" });
    var ptrLayer = svgEl("g", { class: "viz-ptr-layer" });
    svg.append(bannerText, alphaGroup, bucketLayer, nodeLayer, edgeLayer, ptrLayer);

    var bMap = Object.create(null);
    var nMap = Object.create(null);
    var eMap = Object.create(null);
    var pMap = Object.create(null);

    return {
      update: function (state) {
        state = state || {};
        var mode = state.mode || cfg.mode || "chaining";
        var buckets = state.buckets || [];
        var bRoles = state.bucketRoles || {};
        var iRoles = state.itemRoles || {};
        var pointers = state.pointers || {};

        bannerText.textContent = state.hashBanner || "";

        if (state.alphaRatio != null) {
          alphaGroup.style.display = "";
          alphaGroup.style.transform = "translate(" + (cfg.alphaX != null ? cfg.alphaX : 420) + "px, " + (cfg.alphaY != null ? cfg.alphaY : 18) + "px)";
          var clampedR = Math.max(0, Math.min(1, Number(state.alphaRatio)));
          alphaFill.setAttribute("width", String(Math.round(150 * clampedR)));
          alphaFill.setAttribute("fill", state.alphaOver ? "var(--sem-error)" : "var(--sem-done)");
          alphaLbl.setAttribute("fill", state.alphaOver ? "var(--sem-error)" : "var(--heading)");
          alphaLbl.textContent = state.alphaText || ("alpha = " + clampedR.toFixed(2));
        } else {
          alphaGroup.style.display = "none";
        }

        var seenB = Object.create(null);
        var seenN = Object.create(null);
        var seenE = Object.create(null);
        var seenP = Object.create(null);

        if (mode === "chaining") {
          buckets.forEach(function (chain, bi) {
            var bKey = "b" + bi;
            seenB[bKey] = true;
            var role = bRoles[bi] || "neutral";
            var rc = ROLE_COLORS[role] || ROLE_COLORS.neutral;
            var by = y0 + bi * rowH;

            var bg = bMap[bKey];
            if (!bg) {
              bg = svgEl("g", { class: "viz-cell-g", "data-ht-bucket": String(bi) });
              bg.appendChild(svgEl("rect", { x: 0, y: 0, width: bucketW, height: rowH - 5, rx: 5, "stroke-width": 1.8 }));
              bg.appendChild(svgEl("text", { x: bucketW / 2, y: (rowH - 5) / 2 + 4, "text-anchor": "middle", "font-size": 10.5, "font-weight": 700, "font-family": "var(--font-mono)" }));
              bucketLayer.appendChild(bg);
              bMap[bKey] = bg;
            }
            bg.style.transform = "translate(" + x0 + "px, " + by + "px)";
            bg.children[0].setAttribute("fill", rc.fill);
            bg.children[0].setAttribute("stroke", rc.stroke);
            bg.children[1].setAttribute("fill", role === "neutral" ? "var(--heading)" : rc.text);
            bg.children[1].textContent = "[" + bi + "] " + ((chain && chain.length) ? "•" : "⊥");

            var list = Array.isArray(chain) ? chain : [];
            list.forEach(function (item, ii) {
              var nKey = bi + "_" + ii + "_" + (item && item.id ? item.id : String(item && item.label != null ? item.label : item));
              seenN[nKey] = true;
              var iRole = (item && item.role) || iRoles[bi + ":" + ii] || "neutral";
              var irc = ROLE_COLORS[iRole] || ROLE_COLORS.neutral;
              var nx = x0 + bucketW + gapX + ii * (nodeW + gapX);
              var ng = nMap[nKey];
              if (!ng) {
                ng = svgEl("g", { class: "viz-cell-g", "data-ht-item": nKey });
                ng.appendChild(svgEl("rect", { x: 0, y: 0, width: nodeW, height: rowH - 5, rx: 5, "stroke-width": 1.8 }));
                ng.appendChild(svgEl("text", { x: nodeW / 2, y: (rowH - 5) / 2 + 4, "text-anchor": "middle", "font-size": 10, "font-weight": 700, "font-family": "var(--font-mono)" }));
                nodeLayer.appendChild(ng);
                nMap[nKey] = ng;
              }
              ng.style.transform = "translate(" + nx + "px, " + by + "px)";
              ng.children[0].setAttribute("fill", irc.fill);
              ng.children[0].setAttribute("stroke", irc.stroke);
              ng.children[0].setAttribute("stroke-dasharray", irc.dash);
              ng.children[1].setAttribute("fill", iRole === "neutral" ? "var(--heading)" : irc.text);
              ng.children[1].textContent = item && item.label != null ? String(item.label) : String(item);

              var ek = "e_" + bi + "_" + ii;
              seenE[ek] = true;
              var eg = eMap[ek];
              if (!eg) {
                eg = svgEl("line", { stroke: "var(--sem-active)", "stroke-width": 1.7, "marker-end": "url(#viz-hash-arr)" });
                edgeLayer.appendChild(eg);
                eMap[ek] = eg;
              }
              var startX = ii === 0 ? (x0 + bucketW) : (x0 + bucketW + gapX + (ii - 1) * (nodeW + gapX) + nodeW);
              var midY = by + (rowH - 5) / 2;
              eg.setAttribute("x1", String(startX));
              eg.setAttribute("y1", String(midY));
              eg.setAttribute("x2", String(nx - 3));
              eg.setAttribute("y2", String(midY));
            });
          });
        } else {
          // Probing mode: horizontal slots laid cleanly left to right
          var stepX = cfg.slotStep != null ? cfg.slotStep : Math.min(76, Math.floor((cfg.width || 560) / Math.max(1, buckets.length)));
          var sw = Math.max(36, Math.min(slotW, stepX - 6));
          buckets.forEach(function (val, si) {
            var sKey = "p" + si;
            seenB[sKey] = true;
            var isObj = val && typeof val === "object";
            var role = bRoles[si] || (isObj && val.role) || (val == null ? "neutral" : "active");
            var rc = ROLE_COLORS[role] || ROLE_COLORS.neutral;
            var sx = x0 + si * stepX;

            var sg = bMap[sKey];
            if (!sg) {
              sg = svgEl("g", { class: "viz-cell-g", "data-ht-slot": String(si) });
              sg.appendChild(svgEl("rect", { x: 0, y: 0, width: sw, height: slotH, rx: 6, "stroke-width": 1.8 }));
              sg.appendChild(svgEl("text", { x: sw / 2, y: slotH / 2 + 4, "text-anchor": "middle", "font-size": 10.5, "font-weight": 700, "font-family": "var(--font-mono)" }));
              sg.appendChild(svgEl("text", { x: sw / 2, y: slotH + 14, "text-anchor": "middle", "font-size": 9.5, "font-family": "var(--font-mono)", fill: "var(--muted)" }));
              bucketLayer.appendChild(sg);
              bMap[sKey] = sg;
            }
            sg.style.transform = "translate(" + sx + "px, " + y0 + "px)";
            sg.children[0].setAttribute("width", String(sw));
            sg.children[0].setAttribute("fill", val == null && !bRoles[si] ? "var(--bg-soft)" : rc.fill);
            sg.children[0].setAttribute("stroke", rc.stroke);
            sg.children[0].setAttribute("stroke-dasharray", rc.dash);
            sg.children[1].setAttribute("x", String(sw / 2));
            sg.children[1].setAttribute("fill", val == null ? "var(--dim)" : (role === "neutral" ? "var(--heading)" : rc.text));
            sg.children[1].textContent = val == null ? "—" : (isObj && val.label != null ? String(val.label) : String(val));
            sg.children[2].setAttribute("x", String(sw / 2));
            sg.children[2].textContent = "[" + si + "]";
          });

          var stackCount = Object.create(null);
          Object.keys(pointers).forEach(function (pname) {
            var idx = pointers[pname];
            if (idx == null || idx < 0 || idx >= buckets.length) return;
            seenP[pname] = true;
            var pg = pMap[pname];
            if (!pg) {
              pg = svgEl("g", { class: "viz-ptr-g" });
              pg.appendChild(svgEl("text", { x: 0, y: 0, "text-anchor": "middle", "font-size": 10, "font-weight": 700, "font-family": "var(--font-mono)" }));
              ptrLayer.appendChild(pg);
              pMap[pname] = pg;
            }
            var lvl = stackCount[idx] || 0;
            stackCount[idx] = lvl + 1;
            var stepXNow = cfg.slotStep != null ? cfg.slotStep : Math.min(76, Math.floor((cfg.width || 560) / Math.max(1, buckets.length)));
            var swNow = Math.max(36, Math.min(slotW, stepXNow - 6));
            pg.style.transform = "translate(" + (x0 + idx * stepXNow + swNow / 2) + "px, " + (y0 - 8 - lvl * 13) + "px)";
            pg.children[0].setAttribute("fill", pname === "err" ? "var(--sem-error)" : "var(--sem-compare)");
            pg.children[0].textContent = pname + " ▼";
          });
        }

        [
          [bMap, seenB],
          [nMap, seenN],
          [eMap, seenE],
          [pMap, seenP]
        ].forEach(function (pair) {
          Object.keys(pair[0]).forEach(function (k) {
            if (!pair[1][k]) {
              pair[0][k].remove();
              delete pair[0][k];
            }
          });
        });
      }
    };
  }

  /* --------------------------------------------------------------------------
     Main Mount Controller
     -------------------------------------------------------------------------- */
  function mount(host, spec) {
    if (!host || !spec) return null;
    host.innerHTML = "";
    host.classList.add("viz-box");

    // Optional subset filtering via data-modes="m1,m2" (keeps full spec intact for tests)
    var allowedModesAttr = (host.getAttribute("data-modes") || "").trim();
    var activeModes = spec.modes && spec.modes.length ? spec.modes.slice() : [];
    if (allowedModesAttr && activeModes.length) {
      var wanted = allowedModesAttr.split(",").map(function (s) { return s.trim(); }).filter(Boolean);
      var filtered = activeModes.filter(function (m) { return wanted.indexOf(m.id) !== -1; });
      if (filtered.length) activeModes = filtered;
    }

    var isMobile = global.innerWidth <= 640;

    var head = el("div", "viz-head");
    head.appendChild(el("h3", "viz-title", spec.title));
    var fsBtn = el("button", "btn btn-ghost", "⛶ Full screen");
    fsBtn.type = "button";
    fsBtn.setAttribute("aria-label", "Toggle full screen for " + spec.title);
    head.appendChild(fsBtn);
    host.appendChild(head);

    // Optional Mode Switcher (omitted when filtered down to a single mode)
    var currentMode = activeModes.length ? activeModes[0].id : null;
    var modeButtons = [];
    if (activeModes.length > 1) {
      var modeBar = el("div", "viz-modes");
      activeModes.forEach(function (m, mi) {
        var mb = el("button", "", m.label);
        mb.type = "button";
        mb.setAttribute("aria-pressed", String(mi === 0));
        mb.addEventListener("click", function () {
          currentMode = m.id;
          modeButtons.forEach(function (b, bi) { b.setAttribute("aria-pressed", String(bi === mi)); });
          var parsed = spec.parseInput(customInput.value, currentMode);
          rebuild(parsed.ok ? parsed.value : spec.defaultValue);
        });
        modeButtons.push(mb);
        modeBar.appendChild(mb);
      });
      host.appendChild(modeBar);
    }

    // Collapsible Legend (open on desktop, collapsed by default on 360px phone)
    var legFold = el("details", "viz-fold");
    if (!isMobile) legFold.open = true;
    legFold.appendChild(el("summary", "", "Visual legend"));
    renderLegend(legFold, spec.roles);
    host.appendChild(legFold);

    var controls = el("div", "viz-controls");
    var bReset = el("button", "", "↺");
    var bBack = el("button", "", "‹ Step");
    var bPlay = el("button", "", "▶ Play");
    var bFwd = el("button", "", "Step ›");
    var bRand = el("button", "", "🎲 Random");
    var bPredict = el("button", "", "Predict: ON");
    bPredict.setAttribute("aria-pressed", "true");

    [bReset, bBack, bPlay, bFwd, bRand, bPredict].forEach(function (b) { b.type = "button"; });
    bReset.setAttribute("aria-label", "Reset animation");
    bBack.setAttribute("aria-label", "Step backward");
    bPlay.setAttribute("aria-label", "Play or pause animation");
    bFwd.setAttribute("aria-label", "Step forward");
    bRand.setAttribute("aria-label", "Generate random input");
    bPredict.setAttribute("aria-label", "Toggle predict mode");

    var speedSel = el("select", "");
    speedSel.setAttribute("aria-label", "Playback speed");
    [["0.5", "0.5×"], ["1", "1×"], ["2", "2×"]].forEach(function (o) {
      var opt = el("option", "", o[1]);
      opt.value = o[0];
      if (o[0] === "1") opt.selected = true;
      speedSel.appendChild(opt);
    });

    controls.append(bReset, bBack, bPlay, bFwd, speedSel, bRand, bPredict);
    host.appendChild(controls);

    // Collapsible Custom Input
    var inputFold = el("details", "viz-fold");
    if (!isMobile) inputFold.open = true;
    inputFold.appendChild(el("summary", "", "Custom input"));
    if (global.matchMedia) {
      var mqMobile = global.matchMedia("(max-width: 640px)");
      var syncFolds = function (e) {
        legFold.open = !e.matches;
        inputFold.open = !e.matches;
      };
      if (mqMobile.addEventListener) mqMobile.addEventListener("change", syncFolds);
    }
    var customWrap = el("div", "viz-custom");
    var customInput = el("input", "");
    customInput.type = "text";
    customInput.value = spec.defaultInputText || "";
    customInput.placeholder = spec.inputPlaceholder || "Type comma-separated numbers";
    customInput.setAttribute("aria-label", spec.inputLabel || "Custom input");
    var applyBtn = el("button", "btn btn-secondary", "Load input");
    applyBtn.type = "button";
    customWrap.append(customInput, applyBtn);
    inputFold.appendChild(customWrap);
    host.appendChild(inputFold);

    var errMsg = el("p", "viz-err");
    errMsg.hidden = true;
    host.appendChild(errMsg);

    // Core visual stack: Diagram + Code + Caption + Counters
    var grid = el("div", "viz-grid");
    var stage = el("div", "viz-stage");
    var codeWrap = el("div", "viz-code");
    grid.append(stage, codeWrap);
    host.appendChild(grid);

    var caption = el("div", "viz-caption");
    caption.setAttribute("aria-live", "polite");
    host.appendChild(caption);

    var countersWrap = el("div", "viz-counters");
    host.appendChild(countersWrap);

    var predictBox = el("div", "viz-predict");
    predictBox.hidden = true;
    host.appendChild(predictBox);

    var codeLines = [];
    function renderCode(lines) {
      codeWrap.innerHTML = "";
      codeLines = lines.map(function (txt, idx) {
        var row = el("div", "viz-code-line");
        var num = el("span", "viz-code-num", String(idx + 1));
        var code = el("span", "", txt || " ");
        row.append(num, code);
        codeWrap.appendChild(row);
        return row;
      });
    }

    var frames = [];
    var idx = 0;
    var prevIdx = -1;
    var timer = null;
    var predictMode = true;
    var unlocked = {};
    var stageApi = null;

    function updateDuration() {
      var spd = Number(speedSel.value || 1);
      var ms = REDUCED ? 0 : Math.round(340 / spd);
      host.style.setProperty("--viz-dur", ms + "ms");
    }
    updateDuration();

    function stop() {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
      bPlay.textContent = "▶ Play";
      bPlay.setAttribute("aria-pressed", "false");
    }

    function needsPredict(stepIndex) {
      if (!predictMode) return false;
      var f = frames[stepIndex];
      return Boolean(f && f.predict && !unlocked[stepIndex]);
    }

    function renderPredict(stepIndex) {
      var f = frames[stepIndex];
      if (!needsPredict(stepIndex)) {
        predictBox.hidden = true;
        predictBox.innerHTML = "";
        return;
      }
      stop();
      predictBox.hidden = false;
      predictBox.innerHTML = "";
      predictBox.appendChild(el("strong", "", "Predict next step: " + f.predict.prompt));
      var optsWrap = el("div", "viz-predict-opts");
      var fb = el("div", "viz-predict-fb");
      var shuffled = f.predict._shuffled || (f.predict._shuffled = shuffledOptions(f.predict));
      shuffled.forEach(function (opt) {
        var btn = el("button", "", opt.label);
        btn.type = "button";
        btn.addEventListener("click", function () {
          if (opt.isRight) {
            fb.textContent = "✓ Correct! " + f.predict.explain;
            fb.style.color = "var(--sem-done)";
            unlocked[stepIndex] = true;
            optsWrap.querySelectorAll("button").forEach(function (b) { b.disabled = true; });
            bFwd.disabled = idx >= frames.length - 1;
          } else {
            fb.textContent = "✕ Not quite — trace the variables above and try another option.";
            fb.style.color = "var(--sem-error)";
            btn.disabled = true;
          }
        });
        optsWrap.appendChild(btn);
      });
      predictBox.append(optsWrap, fb);
    }

    function draw() {
      if (!frames.length) return;
      var f = frames[idx];
      var pf = prevIdx >= 0 ? frames[prevIdx] : null;
      codeLines.forEach(function (row, i) {
        var active = f.line === i + 1;
        row.classList.toggle("active", active);
        if (active && codeWrap.scrollHeight > codeWrap.clientHeight) {
          var targetTop = row.offsetTop - Math.floor(codeWrap.clientHeight / 2) + 12;
          codeWrap.scrollTop = Math.max(0, targetTop);
        }
      });

      countersWrap.innerHTML = "";
      countersWrap.appendChild(el("span", "viz-stat", "Step: " + (idx + 1) + " / " + frames.length));
      if (f.counters) {
        Object.keys(f.counters).forEach(function (k) {
          countersWrap.appendChild(el("span", "viz-stat", k + ": " + f.counters[k]));
        });
      }

      caption.textContent = f.caption || "";
      spec.updateStage(stageApi, f, pf, idx, frames);
      renderPredict(idx);

      bBack.disabled = idx <= 0;
      bFwd.disabled = idx >= frames.length - 1 || needsPredict(idx);
      prevIdx = idx;
    }

    function rebuild(inputVal) {
      stop();
      unlocked = {};
      prevIdx = -1;
      var lines = spec.getCode(inputVal, currentMode);
      renderCode(lines);
      frames = spec.buildFrames(inputVal, currentMode) || [];
      stage.innerHTML = "";
      stageApi = spec.initStage(stage, inputVal, currentMode);
      idx = 0;
      draw();
    }

    function stepForward() {
      if (needsPredict(idx)) {
        renderPredict(idx);
        return false;
      }
      if (idx < frames.length - 1) {
        idx++;
        draw();
        return true;
      }
      stop();
      return false;
    }

    bReset.addEventListener("click", function () {
      stop();
      idx = 0;
      unlocked = {};
      draw();
    });
    bBack.addEventListener("click", function () {
      stop();
      if (idx > 0) {
        idx--;
        draw();
      }
    });
    bFwd.addEventListener("click", function () {
      stop();
      stepForward();
    });
    bPlay.addEventListener("click", function () {
      if (timer) {
        stop();
        return;
      }
      if (idx >= frames.length - 1) {
        idx = 0;
        unlocked = {};
      }
      if (needsPredict(idx)) {
        renderPredict(idx);
        return;
      }
      bPlay.textContent = "⏸ Pause";
      bPlay.setAttribute("aria-pressed", "true");
      var baseMs = REDUCED ? 1100 : 850;
      var ms = Math.round(baseMs / Number(speedSel.value || 1));
      timer = setInterval(function () {
        if (!stepForward()) stop();
      }, ms);
    });
    speedSel.addEventListener("change", function () {
      updateDuration();
      if (timer) {
        bPlay.click();
        bPlay.click();
      }
    });
    bPredict.addEventListener("click", function () {
      predictMode = !predictMode;
      bPredict.textContent = predictMode ? "Predict: ON" : "Predict: OFF";
      bPredict.setAttribute("aria-pressed", String(predictMode));
      draw();
    });
    bRand.addEventListener("click", function () {
      var rnd = spec.randomInput(currentMode);
      customInput.value = rnd.text;
      errMsg.hidden = true;
      rebuild(rnd.value);
    });
    applyBtn.addEventListener("click", function () {
      var parsed = spec.parseInput(customInput.value, currentMode);
      if (!parsed.ok) {
        errMsg.textContent = "✕ " + parsed.error;
        errMsg.hidden = false;
        return;
      }
      errMsg.hidden = true;
      rebuild(parsed.value);
    });
    fsBtn.addEventListener("click", function () {
      if (document.fullscreenElement === host) {
        document.exitFullscreen().catch(function () {});
        host.classList.remove("viz-fs");
      } else if (host.requestFullscreen) {
        host.requestFullscreen().catch(function () {
          host.classList.toggle("viz-fs");
        });
      } else {
        host.classList.toggle("viz-fs");
      }
    });

    host.tabIndex = 0;
    host.addEventListener("keydown", function (ev) {
      if (ev.target && /INPUT|TEXTAREA|SELECT/.test(ev.target.tagName)) return;
      if (ev.key === "ArrowRight") { ev.preventDefault(); bFwd.click(); }
      else if (ev.key === "ArrowLeft") { ev.preventDefault(); bBack.click(); }
      else if (ev.key === " ") { ev.preventDefault(); bPlay.click(); }
      else if (ev.key === "r" || ev.key === "R") { ev.preventDefault(); bReset.click(); }
    });

    var initial = spec.parseInput(customInput.value, currentMode);
    rebuild(initial.ok ? initial.value : spec.defaultValue);
    return { rebuild: rebuild, stepForward: stepForward };
  }

  global.DSAViz = {
    mount: mount,
    renderLegend: renderLegend,
    createArrayStrip: createArrayStrip,
    createVarStrip: createVarStrip,
    createMemoryDiagram: createMemoryDiagram,
    createBranchDiagram: createBranchDiagram,
    createDotGrid: createDotGrid,
    createGrowthChart: createGrowthChart,
    createBarChart: createBarChart,
    createStackView: createStackView,
    createRingBufferView: createRingBufferView,
    createLinkedListView: createLinkedListView,
    planLinkedListEdges: planLinkedListEdges,
    createCallStackView: createCallStackView,
    createTreeView: createTreeView,
    planBinaryTreeLayout: planBinaryTreeLayout,
    createBinaryTreeView: createBinaryTreeView,
    createHeapDualView: createHeapDualView,
    createGraphView: createGraphView,
    createGridView: createGridView,
    createHashTableView: createHashTableView,
    ROLE_COLORS: ROLE_COLORS
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = global.DSAViz;
  }
})(typeof window !== "undefined" ? window : globalThis);
