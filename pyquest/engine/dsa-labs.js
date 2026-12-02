// PyQuest Arena — DSA Visual Mechanics Engine (BUILD Structure Lab, WATCH Trace It, MEASURE Complexity Lab)
// Loaded lazily ONLY after server-verified access via platform-shell.js (`ENGINE_SCRIPTS`).
// Exports frozen, non-writable `window.PQDsaLabs`.
// PUBLIC REPOSITORY FILE: ZERO answers, reference solutions, or hidden test expectations.
(() => {
  "use strict";

  const SVG_NS = "http://www.w3.org/2000/svg";
  const GROWTH_CLASSES = Object.freeze(["O(1)", "O(log n)", "O(n)", "O(n log n)", "O(n^2)"]);

  function svgEl(tag, attrs, ...kids) {
    const node = document.createElementNS(SVG_NS, tag);
    if (attrs && typeof attrs === "object") {
      for (const [k, v] of Object.entries(attrs)) {
        if (v === null || v === undefined || v === false) continue;
        node.setAttribute(k, String(v));
      }
    }
    for (const kid of kids) {
      if (kid === null || kid === undefined || kid === false) continue;
      if (Array.isArray(kid)) {
        for (const c of kid) if (c) node.appendChild(c instanceof Node ? c : document.createTextNode(String(c)));
      } else {
        node.appendChild(kid instanceof Node ? kid : document.createTextNode(String(kid)));
      }
    }
    return node;
  }

  function truncText(s, max = 14) {
    const str = String(s == null ? "" : s);
    return str.length > max ? str.slice(0, max - 1) + "…" : str;
  }

  function isSelfError(errOrMsg) {
    const txt = typeof errOrMsg === "string"
      ? errOrMsg
      : ((errOrMsg && (errOrMsg.msg || errOrMsg.tb || errOrMsg.err || errOrMsg.message || "")) || "");
    if (!txt) return false;
    return /name 'self' is not defined|missing 1 required positional argument|takes \d+ positional arguments? but \d+ (?:was|were) given|has no attribute/i.test(txt);
  }

  function getDsaItemsByType(types) {
    const set = new Set(Array.isArray(types) ? types : [types]);
    const pk = (globalThis.PQPlatform && typeof PQPlatform.getActivePack === "function")
      ? PQPlatform.getActivePack()
      : null;
    const raw = (pk && Array.isArray(pk.items))
      ? pk.items
      : (globalThis.PQC && Array.isArray(PQC.items) ? PQC.items : []);
    const out = [];
    const seen = new Set();
    for (const it of raw) {
      if (!it || !it.id || seen.has(it.id)) continue;
      const t = String(it.activity_type || it.kind || it.type || "").toLowerCase();
      if (!set.has(t)) continue;
      if (String(it.part || "").toLowerCase() === "checkpoint") continue;
      seen.add(it.id);
      out.push(it);
    }
    out.sort((a, b) => (Number(a.week || a.w || 1) - Number(b.week || b.w || 1)) || String(a.id).localeCompare(String(b.id)));
    return out;
  }

  function isSolved(itemId) {
    const st = globalThis.PQ && PQ.State && PQ.State.s;
    if (!st || !itemId) return false;
    return Boolean((st.done && st.done[itemId]) || (st.evidence && st.evidence[itemId] && st.evidence[itemId].solvedAt));
  }

  function addArrowMarker(defs, id, color) {
    defs.appendChild(
      svgEl("marker", {
        id,
        viewBox: "0 0 10 10",
        refX: "8.5",
        refY: "5",
        markerWidth: "6",
        markerHeight: "6",
        orient: "auto-start-reverse"
      }, svgEl("path", { d: "M 0 1 L 10 5 L 0 9 z", fill: color }))
    );
  }

  // ---------------------------------------------------------------------------
  // 1. Real-Object SVG Renderer (`renderStructureSVG`)
  // ---------------------------------------------------------------------------

  function renderArraySVG(snap) {
    const cells = Array.isArray(snap.cells) ? snap.cells : [];
    const n = Math.max(1, cells.length);
    const cellW = 68;
    const cellH = 44;
    const padX = 24;
    const topY = 48;
    const w = Math.max(420, padX * 2 + n * cellW + 16);
    const h = 136;

    const svg = svgEl("svg", {
      class: "pq-dsa-svg",
      viewBox: `0 0 ${w} ${h}`,
      role: "img",
      "aria-label": `${snap.typeName || "Array"} size ${snap.size} capacity ${snap.capacity}`
    });

    svg.appendChild(svgEl("text", { x: padX, y: 24, class: "pq-dsa-svg-title" },
      `${snap.typeName || "DynamicArray"}  ·  size = ${snap.size}  ·  capacity = ${snap.capacity}`
    ));
    if (snap.resized) {
      svg.appendChild(svgEl("rect", { x: w - 188, y: 8, width: 170, height: 22, rx: 11, class: "pq-dsa-svg-badge-warn" }));
      svg.appendChild(svgEl("text", { x: w - 103, y: 23, "text-anchor": "middle", class: "pq-dsa-svg-badge-txt" },
        `RESIZED ${snap.prevCapacity} → ${snap.capacity}`
      ));
    }

    if (!cells.length) {
      svg.appendChild(svgEl("text", { x: padX, y: 78, class: "pq-dsa-svg-muted" }, "(empty buffer)"));
      return svg;
    }

    cells.forEach((cell, i) => {
      const x = padX + i * cellW;
      const cls = cell.occupied ? "pq-dsa-svg-cell-occ" : "pq-dsa-svg-cell-empty";
      svg.appendChild(svgEl("rect", { x, y: topY, width: cellW - 4, height: cellH, rx: 6, class: cls }));
      svg.appendChild(svgEl("text", {
        x: x + (cellW - 4) / 2,
        y: topY + 27,
        "text-anchor": "middle",
        class: cell.occupied ? "pq-dsa-svg-val" : "pq-dsa-svg-muted"
      }, cell.occupied ? truncText(cell.value, 9) : "·"));
      svg.appendChild(svgEl("text", {
        x: x + (cellW - 4) / 2,
        y: topY + cellH + 17,
        "text-anchor": "middle",
        class: "pq-dsa-svg-idx"
      }, String(cell.index)));
    });

    // Logical size bracket
    if (snap.size > 0) {
      const endX = padX + Math.min(snap.size, cells.length) * cellW - 4;
      svg.appendChild(svgEl("line", { x1: padX, y1: topY + cellH + 26, x2: endX, y2: topY + cellH + 26, class: "pq-dsa-svg-accent-line" }));
      svg.appendChild(svgEl("text", { x: (padX + endX) / 2, y: topY + cellH + 39, "text-anchor": "middle", class: "pq-dsa-svg-label-accent" },
        `populated (0..${snap.size - 1})`
      ));
    }
    return svg;
  }

  function renderLinkedListSVG(snap) {
    const nodes = Array.isArray(snap.nodes) ? snap.nodes : [];
    const orphans = Array.isArray(snap.orphans) ? snap.orphans : [];
    const nodeW = 92;
    const nodeH = 42;
    const gap = 36;
    const startX = 92;
    const nodeY = 58;
    const hasOrphans = orphans.length > 0;
    const totalW = Math.max(480, startX + Math.max(1, nodes.length) * (nodeW + gap) + 92);
    const totalH = (snap.hasCycle ? 156 : 132) + (hasOrphans ? 74 : 0);

    const svg = svgEl("svg", {
      class: "pq-dsa-svg",
      viewBox: `0 0 ${totalW} ${totalH}`,
      role: "img",
      "aria-label": `Linked list with ${nodes.length} reachable nodes${snap.hasCycle ? " and a pointer cycle" : ""}`
    });

    const defs = svgEl("defs");
    addArrowMarker(defs, "pq-arr-main", "var(--accent, #6d28d9)");
    addArrowMarker(defs, "pq-arr-bad", "#dc2626");
    svg.appendChild(defs);

    const statusParts = [`${snap.typeName || "LinkedList"}  ·  reachable = ${nodes.length}`];
    if (snap.declaredSize != null) statusParts.push(`size attr = ${snap.declaredSize}`);
    svg.appendChild(svgEl("text", { x: 18, y: 22, class: "pq-dsa-svg-title" }, statusParts.join("  ·  ")));

    let badgeX = totalW - 16;
    const pushBadge = (label, cls) => {
      const bw = Math.max(108, label.length * 7 + 18);
      badgeX -= bw;
      svg.appendChild(svgEl("rect", { x: badgeX, y: 7, width: bw, height: 22, rx: 11, class: cls }));
      svg.appendChild(svgEl("text", { x: badgeX + bw / 2, y: 22, "text-anchor": "middle", class: "pq-dsa-svg-badge-txt" }, label));
      badgeX -= 8;
    };
    if (snap.hasCycle) pushBadge(`CYCLE → node #${snap.cycleTo}`, "pq-dsa-svg-badge-bad");
    if (snap.sizeMismatch) pushBadge(`SIZE MISMATCH (${snap.sizeMismatch.declared} ≠ ${snap.sizeMismatch.reachable})`, "pq-dsa-svg-badge-bad");
    if (hasOrphans) pushBadge(`DETACHED: ${orphans.length}`, "pq-dsa-svg-badge-warn");

    // Head pill
    svg.appendChild(svgEl("rect", { x: 16, y: nodeY + 8, width: 48, height: 26, rx: 6, class: "pq-dsa-svg-head-pill" }));
    svg.appendChild(svgEl("text", { x: 40, y: nodeY + 25, "text-anchor": "middle", class: "pq-dsa-svg-badge-txt" }, "head"));

    if (!nodes.length) {
      svg.appendChild(svgEl("line", { x1: 64, y1: nodeY + 21, x2: startX, y2: nodeY + 21, class: "pq-dsa-svg-arrow", "marker-end": "url(#pq-arr-main)" }));
      svg.appendChild(svgEl("rect", { x: startX + 4, y: nodeY + 6, width: 58, height: 30, rx: 6, class: "pq-dsa-svg-none" }));
      svg.appendChild(svgEl("text", { x: startX + 33, y: nodeY + 25, "text-anchor": "middle", class: "pq-dsa-svg-muted" }, "None"));
    } else {
      svg.appendChild(svgEl("line", { x1: 64, y1: nodeY + 21, x2: startX - 3, y2: nodeY + 21, class: "pq-dsa-svg-arrow", "marker-end": "url(#pq-arr-main)" }));

      nodes.forEach((nd, i) => {
        const x = startX + i * (nodeW + gap);
        const isCycleEnd = snap.hasCycle && i === nodes.length - 1;
        svg.appendChild(svgEl("rect", {
          x, y: nodeY, width: nodeW, height: nodeH, rx: 7,
          class: isCycleEnd ? "pq-dsa-svg-cell-bad" : "pq-dsa-svg-cell-occ"
        }));
        // Divider between value | next
        const splitX = x + nodeW - 24;
        svg.appendChild(svgEl("line", { x1: splitX, y1: nodeY, x2: splitX, y2: nodeY + nodeH, class: "pq-dsa-svg-divider" }));
        svg.appendChild(svgEl("text", { x: x + (nodeW - 24) / 2, y: nodeY + 26, "text-anchor": "middle", class: "pq-dsa-svg-val" }, truncText(nd.value, 9)));
        svg.appendChild(svgEl("circle", { cx: splitX + 12, cy: nodeY + nodeH / 2, r: 3.5, class: isCycleEnd ? "pq-dsa-svg-dot-bad" : "pq-dsa-svg-dot" }));
        svg.appendChild(svgEl("text", { x: x + nodeW / 2, y: nodeY - 7, "text-anchor": "middle", class: "pq-dsa-svg-idx" },
          `#${i}${nd.isTail ? " · tail" : ""}`
        ));

        if (i < nodes.length - 1) {
          svg.appendChild(svgEl("line", {
            x1: splitX + 16, y1: nodeY + nodeH / 2,
            x2: x + nodeW + gap - 3, y2: nodeY + nodeH / 2,
            class: "pq-dsa-svg-arrow",
            "marker-end": "url(#pq-arr-main)"
          }));
        } else if (snap.hasCycle) {
          const targetIdx = Math.max(0, Math.min(nodes.length - 1, Number(snap.cycleTo) || 0));
          const targetX = startX + targetIdx * (nodeW + gap) + nodeW / 2;
          const fromX = splitX + 12;
          const fromY = nodeY + nodeH;
          const loopY = nodeY + nodeH + 34;
          svg.appendChild(svgEl("path", {
            d: `M ${fromX} ${fromY} C ${fromX} ${loopY}, ${targetX} ${loopY}, ${targetX} ${nodeY + nodeH + 4}`,
            class: "pq-dsa-svg-cycle-arrow",
            fill: "none",
            "marker-end": "url(#pq-arr-bad)"
          }));
          svg.appendChild(svgEl("text", {
            x: (fromX + targetX) / 2, y: loopY + 14, "text-anchor": "middle", class: "pq-dsa-svg-label-bad"
          }, `cycle back to #${targetIdx}`));
        } else {
          const noneX = x + nodeW + gap;
          svg.appendChild(svgEl("line", {
            x1: splitX + 16, y1: nodeY + nodeH / 2,
            x2: noneX - 3, y2: nodeY + nodeH / 2,
            class: "pq-dsa-svg-arrow",
            "marker-end": "url(#pq-arr-main)"
          }));
          svg.appendChild(svgEl("rect", { x: noneX, y: nodeY + 6, width: 54, height: 30, rx: 6, class: "pq-dsa-svg-none" }));
          svg.appendChild(svgEl("text", { x: noneX + 27, y: nodeY + 25, "text-anchor": "middle", class: "pq-dsa-svg-muted" },
            snap.truncated ? "…" : "None"
          ));
        }
      });
    }

    if (hasOrphans) {
      const oy = (snap.hasCycle ? 156 : 126) + 12;
      svg.appendChild(svgEl("text", { x: 18, y: oy, class: "pq-dsa-svg-label-bad" }, "Detached / unreachable nodes (lost pointers):"));
      orphans.forEach((o, i) => {
        const ox = 18 + i * 102;
        svg.appendChild(svgEl("rect", { x: ox, y: oy + 10, width: 90, height: 34, rx: 6, class: "pq-dsa-svg-cell-orphan" }));
        svg.appendChild(svgEl("text", { x: ox + 45, y: oy + 31, "text-anchor": "middle", class: "pq-dsa-svg-val" },
          truncText((o.var ? o.var + ":" : "") + o.value, 11)
        ));
      });
    }

    return svg;
  }

  function renderRingBufferSVG(snap) {
    const slots = Array.isArray(snap.slots) ? snap.slots : [];
    const n = Math.max(1, slots.length);
    const cellW = 72;
    const cellH = 44;
    const padX = 28;
    const topY = 66;
    const w = Math.max(440, padX * 2 + n * cellW + 12);
    const h = 176;

    const svg = svgEl("svg", {
      class: "pq-dsa-svg",
      viewBox: `0 0 ${w} ${h}`,
      role: "img",
      "aria-label": `RingBuffer size ${snap.size} of ${snap.capacity}, head ${snap.head}, tail ${snap.tail}`
    });

    const defs = svgEl("defs");
    addArrowMarker(defs, "pq-arr-ring", "var(--ink2, #64748b)");
    svg.appendChild(defs);

    svg.appendChild(svgEl("text", { x: padX, y: 22, class: "pq-dsa-svg-title" },
      `${snap.typeName || "RingBuffer"}  ·  size = ${snap.size}/${snap.capacity}  ·  head = ${snap.head}  ·  tail = ${snap.tail}`
    ));

    if (snap.isFull) {
      svg.appendChild(svgEl("rect", { x: w - 92, y: 7, width: 72, height: 22, rx: 11, class: "pq-dsa-svg-badge-warn" }));
      svg.appendChild(svgEl("text", { x: w - 56, y: 22, "text-anchor": "middle", class: "pq-dsa-svg-badge-txt" }, "FULL"));
    } else if (snap.wrapped) {
      svg.appendChild(svgEl("rect", { x: w - 114, y: 7, width: 94, height: 22, rx: 11, class: "pq-dsa-svg-head-pill" }));
      svg.appendChild(svgEl("text", { x: w - 67, y: 22, "text-anchor": "middle", class: "pq-dsa-svg-badge-txt" }, "WRAPPED"));
    }

    slots.forEach((slot, i) => {
      const x = padX + i * cellW;
      const cx = x + (cellW - 4) / 2;
      svg.appendChild(svgEl("rect", {
        x, y: topY, width: cellW - 4, height: cellH, rx: 7,
        class: slot.occupied ? "pq-dsa-svg-cell-occ" : "pq-dsa-svg-cell-empty"
      }));
      svg.appendChild(svgEl("text", {
        x: cx, y: topY + 27, "text-anchor": "middle",
        class: slot.occupied ? "pq-dsa-svg-val" : "pq-dsa-svg-muted"
      }, slot.occupied ? truncText(slot.value, 9) : "·"));
      svg.appendChild(svgEl("text", { x: cx, y: topY + cellH + 16, "text-anchor": "middle", class: "pq-dsa-svg-idx" }, String(slot.index)));

      if (slot.isHead) {
        svg.appendChild(svgEl("text", { x: cx, y: topY - 12, "text-anchor": "middle", class: "pq-dsa-svg-label-ok" }, "HEAD ↓"));
      }
      if (slot.isTail) {
        svg.appendChild(svgEl("text", { x: cx, y: topY + cellH + 34, "text-anchor": "middle", class: "pq-dsa-svg-label-accent" }, "↑ TAIL"));
      }
    });

    // Circular wrap-around arc from last slot back to slot 0
    if (slots.length >= 2) {
      const xStart = padX + (slots.length - 1) * cellW + (cellW - 4) / 2;
      const xEnd = padX + (cellW - 4) / 2;
      const arcY = topY + cellH + 54;
      svg.appendChild(svgEl("path", {
        d: `M ${xStart} ${topY + cellH + 38} C ${xStart} ${arcY}, ${xEnd} ${arcY}, ${xEnd} ${topY + cellH + 38}`,
        fill: "none",
        class: "pq-dsa-svg-wrap-arc",
        "marker-end": "url(#pq-arr-ring)"
      }));
    }

    return svg;
  }

  function renderStackQueueSVG(snap) {
    const items = Array.isArray(snap.items) ? snap.items : [];
    const isStack = snap.kind === "stack";
    const cellW = 78;
    const cellH = 40;
    const padX = 36;
    const w = Math.max(420, padX * 2 + Math.max(1, items.length) * (cellW + 8) + 60);
    const h = 132;

    const svg = svgEl("svg", {
      class: "pq-dsa-svg",
      viewBox: `0 0 ${w} ${h}`,
      role: "img",
      "aria-label": `${isStack ? "Stack" : "Queue"} with ${snap.size} items`
    });

    svg.appendChild(svgEl("text", { x: 20, y: 22, class: "pq-dsa-svg-title" },
      `${snap.typeName || (isStack ? "Stack" : "Queue")}  ·  size = ${snap.size}${snap.capacity != null ? `  ·  capacity = ${snap.capacity}` : ""}`
    ));

    if (!items.length) {
      svg.appendChild(svgEl("text", { x: 20, y: 74, class: "pq-dsa-svg-muted" }, isStack ? "(empty stack)" : "(empty queue)"));
      return svg;
    }

    const y = 54;
    items.forEach((val, i) => {
      const x = padX + i * (cellW + 8);
      const isHighlight = isStack ? (i === items.length - 1) : (i === 0 || i === items.length - 1);
      svg.appendChild(svgEl("rect", {
        x, y, width: cellW, height: cellH, rx: 7,
        class: isHighlight ? "pq-dsa-svg-cell-hi" : "pq-dsa-svg-cell-occ"
      }));
      svg.appendChild(svgEl("text", { x: x + cellW / 2, y: y + 25, "text-anchor": "middle", class: "pq-dsa-svg-val" }, truncText(val, 10)));
      if (isStack && i === 0) {
        svg.appendChild(svgEl("text", { x: x + cellW / 2, y: y + cellH + 17, "text-anchor": "middle", class: "pq-dsa-svg-idx" }, "BOTTOM"));
      }
      if (isStack && i === items.length - 1) {
        svg.appendChild(svgEl("text", { x: x + cellW / 2, y: y - 8, "text-anchor": "middle", class: "pq-dsa-svg-label-accent" }, "TOP ↓"));
      }
      if (!isStack && i === 0) {
        svg.appendChild(svgEl("text", { x: x + cellW / 2, y: y - 8, "text-anchor": "middle", class: "pq-dsa-svg-label-ok" }, "FRONT ↓"));
      }
      if (!isStack && i === items.length - 1) {
        svg.appendChild(svgEl("text", { x: x + cellW / 2, y: y + cellH + 17, "text-anchor": "middle", class: "pq-dsa-svg-label-accent" }, "↑ REAR"));
      }
    });
    return svg;
  }

  function renderHashTableSVG(snap) {
    const slots = Array.isArray(snap.slots) ? snap.slots : [];
    const rowH = 30;
    const h = Math.max(120, 48 + Math.max(1, slots.length) * rowH + 14);
    const w = 520;
    const svg = svgEl("svg", {
      class: "pq-dsa-svg",
      viewBox: `0 0 ${w} ${h}`,
      role: "img",
      "aria-label": `Hash table (${snap.mode}) with ${snap.size} entries and ${snap.capacity} slots`
    });

    svg.appendChild(svgEl("text", { x: 16, y: 22, class: "pq-dsa-svg-title" },
      `${snap.typeName || "HashTable"} (${snap.mode})  ·  size = ${snap.size}/${snap.capacity}  ·  α = ${snap.loadFactor}${snap.tombstones ? `  ·  tombstones = ${snap.tombstones}` : ""}`
    ));

    slots.forEach((s, i) => {
      const y = 38 + i * rowH;
      svg.appendChild(svgEl("rect", { x: 16, y, width: 34, height: 24, rx: 4, class: "pq-dsa-svg-none" }));
      svg.appendChild(svgEl("text", { x: 33, y: y + 16, "text-anchor": "middle", class: "pq-dsa-svg-idx" }, String(s.index)));
      if (s.status === "empty") {
        svg.appendChild(svgEl("rect", { x: 58, y, width: 120, height: 24, rx: 4, class: "pq-dsa-svg-cell-empty" }));
        svg.appendChild(svgEl("text", { x: 118, y: y + 16, "text-anchor": "middle", class: "pq-dsa-svg-muted" }, "None"));
      } else if (s.status === "tombstone") {
        svg.appendChild(svgEl("rect", { x: 58, y, width: 120, height: 24, rx: 4, class: "pq-dsa-svg-cell-orphan" }));
        svg.appendChild(svgEl("text", { x: 118, y: y + 16, "text-anchor": "middle", class: "pq-dsa-svg-label-bad" }, "DEL (tombstone)"));
      } else {
        (s.entries || []).forEach((ent, j) => {
          const ex = 58 + j * 116;
          svg.appendChild(svgEl("rect", { x: ex, y, width: 108, height: 24, rx: 5, class: "pq-dsa-svg-cell-occ" }));
          const lbl = ent.value != null ? `${ent.key}: ${ent.value}` : String(ent.key);
          svg.appendChild(svgEl("text", { x: ex + 54, y: y + 16, "text-anchor": "middle", class: "pq-dsa-svg-val" }, truncText(lbl, 14)));
        });
      }
    });
    return svg;
  }

  function renderHeapOrTreeSVG(snap) {
    const w = 540;
    const h = snap.kind === "heap" ? 230 : 210;
    const svg = svgEl("svg", {
      class: "pq-dsa-svg",
      viewBox: `0 0 ${w} ${h}`,
      role: "img",
      "aria-label": `${snap.kind} visualization`
    });

    if (snap.kind === "heap") {
      const items = Array.isArray(snap.items) ? snap.items : [];
      const viol = new Set(Array.isArray(snap.violations) ? snap.violations : []);
      svg.appendChild(svgEl("text", { x: 16, y: 20, class: "pq-dsa-svg-title" },
        `${snap.typeName || "BinaryHeap"}  ·  size = ${snap.size}${viol.size ? `  ·  violations = ${viol.size}` : ""}`
      ));
      const coords = [];
      for (let i = 0; i < Math.min(items.length, 15); i++) {
        const level = Math.floor(Math.log2(i + 1));
        const posInLevel = i - ((1 << level) - 1);
        const slotsInLevel = 1 << level;
        const x = ((posInLevel + 0.5) / slotsInLevel) * (w - 40) + 20;
        const y = 48 + level * 42;
        coords.push({ x, y });
        if (i > 0) {
          const p = Math.floor((i - 1) / 2);
          svg.appendChild(svgEl("line", { x1: coords[p].x, y1: coords[p].y, x2: x, y2: y, class: "pq-dsa-svg-divider" }));
        }
      }
      coords.forEach((pt, i) => {
        svg.appendChild(svgEl("circle", { cx: pt.x, cy: pt.y, r: 16, class: viol.has(i) ? "pq-dsa-svg-cell-bad" : "pq-dsa-svg-cell-occ" }));
        svg.appendChild(svgEl("text", { x: pt.x, y: pt.y + 4, "text-anchor": "middle", class: "pq-dsa-svg-val" }, truncText(items[i], 6)));
      });
      return svg;
    }

    svg.appendChild(svgEl("text", { x: 16, y: 20, class: "pq-dsa-svg-title" },
      `${snap.typeName || "Tree"}  ·  nodes = ${snap.nodeCount || 0}  ·  height = ${snap.height || 0}${snap.hasCycle ? "  ·  CYCLE" : ""}`
    ));

    function drawNode(node, x, y, dx) {
      if (!node) return;
      const nextY = y + 44;
      if (node.left) {
        svg.appendChild(svgEl("line", { x1: x, y1: y, x2: x - dx, y2: nextY, class: "pq-dsa-svg-divider" }));
        drawNode(node.left, x - dx, nextY, Math.max(24, dx / 2));
      }
      if (node.right) {
        svg.appendChild(svgEl("line", { x1: x, y1: y, x2: x + dx, y2: nextY, class: "pq-dsa-svg-divider" }));
        drawNode(node.right, x + dx, nextY, Math.max(24, dx / 2));
      }
      svg.appendChild(svgEl("circle", { cx: x, cy: y, r: 16, class: node.cycle ? "pq-dsa-svg-cell-bad" : "pq-dsa-svg-cell-occ" }));
      svg.appendChild(svgEl("text", { x, y: y + 4, "text-anchor": "middle", class: "pq-dsa-svg-val" }, truncText(node.value, 6)));
    }

    if (snap.root) drawNode(snap.root, w / 2, 48, 120);
    else svg.appendChild(svgEl("text", { x: 20, y: 74, class: "pq-dsa-svg-muted" }, "(empty tree)"));
    return svg;
  }

  function renderGraphSVG(snap) {
    const nodes = Array.isArray(snap.nodes) ? snap.nodes : [];
    const edges = Array.isArray(snap.edges) ? snap.edges : [];
    const visited = new Set(Array.isArray(snap.visited) ? snap.visited : []);
    const frontier = new Set(Array.isArray(snap.frontier) ? snap.frontier : []);
    const w = 520;
    const h = 230;
    const svg = svgEl("svg", { class: "pq-dsa-svg", viewBox: `0 0 ${w} ${h}`, role: "img", "aria-label": `Graph with ${nodes.length} nodes` });

    svg.appendChild(svgEl("text", { x: 16, y: 20, class: "pq-dsa-svg-title" },
      `${snap.typeName || "Graph"}  ·  nodes = ${nodes.length}  ·  edges = ${edges.length}`
    ));
    if (!nodes.length) {
      svg.appendChild(svgEl("text", { x: 20, y: 74, class: "pq-dsa-svg-muted" }, "(empty graph)"));
      return svg;
    }

    const pos = new Map();
    const cx = w / 2, cy = 128, rx = 160, ry = 76;
    nodes.forEach((n, i) => {
      const ang = (2 * Math.PI * i) / nodes.length - Math.PI / 2;
      pos.set(n, { x: cx + rx * Math.cos(ang), y: cy + ry * Math.sin(ang) });
    });
    for (const e of edges) {
      const a = pos.get(e.from), b = pos.get(e.to);
      if (a && b) svg.appendChild(svgEl("line", { x1: a.x, y1: a.y, x2: b.x, y2: b.y, class: "pq-dsa-svg-divider" }));
    }
    for (const n of nodes) {
      const p = pos.get(n);
      const cls = visited.has(n) ? "pq-dsa-svg-cell-ok" : (frontier.has(n) ? "pq-dsa-svg-cell-hi" : "pq-dsa-svg-cell-occ");
      svg.appendChild(svgEl("circle", { cx: p.x, cy: p.y, r: 18, class: cls }));
      svg.appendChild(svgEl("text", { x: p.x, y: p.y + 4, "text-anchor": "middle", class: "pq-dsa-svg-val" }, truncText(n, 6)));
    }
    return svg;
  }

  function renderCallStackSVG(snap) {
    const stack = Array.isArray(snap.stack) ? snap.stack : [];
    const rowH = 38;
    const h = Math.max(132, 64 + Math.max(1, stack.length) * rowH + 16);
    const w = 520;
    const svg = svgEl("svg", {
      class: "pq-dsa-svg",
      viewBox: `0 0 ${w} ${h}`,
      role: "img",
      "aria-label": `Call stack depth ${stack.length}`
    });

    const isRet = snap.event === "return";
    svg.appendChild(svgEl("text", { x: 16, y: 22, class: "pq-dsa-svg-title" },
      `Call Stack  ·  depth = ${stack.length}  ·  ${isRet ? `return ${snap.func} → ${snap.returnValue}` : `call ${snap.func}`}`
    ));

    if (isRet) {
      svg.appendChild(svgEl("rect", { x: w - 168, y: 7, width: 152, height: 22, rx: 11, class: "pq-dsa-svg-badge-ok" }));
      svg.appendChild(svgEl("text", { x: w - 92, y: 22, "text-anchor": "middle", class: "pq-dsa-svg-badge-txt" },
        truncText(`return → ${snap.returnValue}`, 20)
      ));
    }

    if (!stack.length) {
      svg.appendChild(svgEl("text", { x: 20, y: 74, class: "pq-dsa-svg-muted" }, "(call stack empty — execution returned to caller)"));
      return svg;
    }

    // Draw top of stack first
    const rev = stack.slice().reverse();
    rev.forEach((fr, idx) => {
      const y = 42 + idx * rowH;
      const isTop = idx === 0;
      const argsTxt = Object.entries(fr.args || {}).map(([k, v]) => `${k}=${v}`).join(", ");
      svg.appendChild(svgEl("rect", {
        x: 20, y, width: w - 40, height: 30, rx: 6,
        class: isTop ? "pq-dsa-svg-cell-hi" : "pq-dsa-svg-cell-occ"
      }));
      svg.appendChild(svgEl("text", { x: 34, y: y + 19, class: "pq-dsa-svg-val" },
        truncText(`#${fr.depth}  ${fr.func}(${argsTxt})`, 52)
      ));
      svg.appendChild(svgEl("text", { x: w - 34, y: y + 19, "text-anchor": "end", class: "pq-dsa-svg-idx" },
        isTop ? "ACTIVE" : `line ${fr.line}`
      ));
    });
    return svg;
  }

  function renderStructureSVG(snapshot) {
    if (!snapshot || typeof snapshot !== "object") {
      const svg = svgEl("svg", { class: "pq-dsa-svg", viewBox: "0 0 420 90" });
      svg.appendChild(svgEl("text", { x: 18, y: 50, class: "pq-dsa-svg-muted" }, "Run a trace to inspect real object state."));
      return svg;
    }
    const kind = String(snapshot.kind || "").toLowerCase();
    if (kind === "linked_list") return renderLinkedListSVG(snapshot);
    if (kind === "ring_buffer") return renderRingBufferSVG(snapshot);
    if (kind === "stack" || kind === "queue") return renderStackQueueSVG(snapshot);
    if (kind === "hash_table") return renderHashTableSVG(snapshot);
    if (kind === "heap" || kind === "bst" || kind === "tree") return renderHeapOrTreeSVG(snapshot);
    if (kind === "graph") return renderGraphSVG(snapshot);
    if (kind === "call_stack" || kind === "recursion") return renderCallStackSVG(snapshot);
    return renderArraySVG(snapshot);
  }

  // ---------------------------------------------------------------------------
  // 2. Exact `count_ops` SVG Chart (`renderOpsChartSVG`)
  // ---------------------------------------------------------------------------

  function renderOpsChartSVG(seriesList, opts = {}) {
    const series = (Array.isArray(seriesList) ? seriesList : []).filter((s) => s && Array.isArray(s.points));
    const W = 540;
    const H = 240;
    const padL = 62, padR = 24, padT = 26, padB = 40;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const svg = svgEl("svg", {
      class: "pq-dsa-svg pq-dsa-chart",
      viewBox: `0 0 ${W} ${H}`,
      role: "img",
      "aria-label": "Operation count vs input size n chart"
    });

    const allPts = [];
    for (const s of series) {
      for (const p of s.points) {
        if (p && p.ok !== false && Number.isFinite(Number(p.n)) && Number.isFinite(Number(p.ops))) {
          allPts.push({ n: Number(p.n), ops: Number(p.ops) });
        }
      }
    }
    const budgetVal = opts.opBudget && Number(opts.opBudget.maxOps) > 0 ? Number(opts.opBudget.maxOps) : null;
    if (!allPts.length) {
      svg.appendChild(svgEl("text", { x: W / 2, y: H / 2, "text-anchor": "middle", class: "pq-dsa-svg-muted" },
        "Click Run & Measure to plot exact operation counts."
      ));
      return svg;
    }

    const minN = Math.min(...allPts.map((p) => p.n));
    const maxN = Math.max(...allPts.map((p) => p.n), minN + 1);
    const maxOps = Math.max(...allPts.map((p) => p.ops), budgetVal || 0, 10) * 1.12;

    const xOf = (n) => padL + ((n - minN) / Math.max(1, maxN - minN)) * plotW;
    const yOf = (ops) => padT + plotH - (ops / maxOps) * plotH;

    // Horizontal gridlines & Y ticks
    for (let i = 0; i <= 4; i++) {
      const val = (maxOps * i) / 4;
      const y = yOf(val);
      svg.appendChild(svgEl("line", { x1: padL, y1: y, x2: W - padR, y2: y, class: "pq-dsa-chart-grid" }));
      svg.appendChild(svgEl("text", { x: padL - 8, y: y + 4, "text-anchor": "end", class: "pq-dsa-svg-idx" },
        val >= 1000 ? (val / 1000).toFixed(1) + "k" : String(Math.round(val))
      ));
    }

    // Axes
    svg.appendChild(svgEl("line", { x1: padL, y1: padT, x2: padL, y2: padT + plotH, class: "pq-dsa-chart-axis" }));
    svg.appendChild(svgEl("line", { x1: padL, y1: padT + plotH, x2: W - padR, y2: padT + plotH, class: "pq-dsa-chart-axis" }));

    // X ticks
    const uniqueNs = [...new Set(allPts.map((p) => p.n))].sort((a, b) => a - b);
    for (const nv of uniqueNs) {
      const x = xOf(nv);
      svg.appendChild(svgEl("text", { x, y: padT + plotH + 16, "text-anchor": "middle", class: "pq-dsa-svg-idx" }, String(nv)));
    }
    svg.appendChild(svgEl("text", { x: padL + plotW / 2, y: H - 6, "text-anchor": "middle", class: "pq-dsa-svg-idx" }, "Input size n"));
    svg.appendChild(svgEl("text", {
      x: 14, y: padT + plotH / 2, "text-anchor": "middle",
      transform: `rotate(-90 14 ${padT + plotH / 2})`,
      class: "pq-dsa-svg-idx"
    }, "Operations (count_ops)"));

    // Reference op budget line
    if (budgetVal !== null) {
      const by = yOf(budgetVal);
      svg.appendChild(svgEl("line", { x1: padL, y1: by, x2: W - padR, y2: by, class: "pq-dsa-chart-budget" }));
      svg.appendChild(svgEl("text", { x: W - padR - 4, y: Math.max(padT + 12, by - 5), "text-anchor": "end", class: "pq-dsa-svg-label-bad" },
        (opts.opBudget.label || `Budget ≤ ${budgetVal} ops`)
      ));
    }

    // Plot series lines + points
    const defaultColors = ["#6d28d9", "#0f766e", "#d97706"];
    series.forEach((s, idx) => {
      const color = s.color || defaultColors[idx % defaultColors.length];
      const valid = s.points.filter((p) => p && p.ok !== false).sort((a, b) => Number(a.n) - Number(b.n));
      if (!valid.length) return;
      const d = valid.map((p, i) => `${i === 0 ? "M" : "L"} ${xOf(Number(p.n)).toFixed(1)} ${yOf(Number(p.ops)).toFixed(1)}`).join(" ");
      svg.appendChild(svgEl("path", { d, fill: "none", stroke: color, "stroke-width": "2.6", "stroke-linecap": "round", "stroke-linejoin": "round" }));
      for (const p of valid) {
        const cx = xOf(Number(p.n)), cy = yOf(Number(p.ops));
        const dot = svgEl("circle", { cx, cy, r: 4.5, fill: color, stroke: "var(--card, #fff)", "stroke-width": "1.5" });
        dot.appendChild(svgEl("title", {}, `${s.label || "Code"}: n=${p.n}, ops=${p.ops}`));
        svg.appendChild(dot);
      }
    });

    // Legend
    if (series.length > 1) {
      let lx = padL + 8;
      series.forEach((s, idx) => {
        const color = s.color || defaultColors[idx % defaultColors.length];
        svg.appendChild(svgEl("rect", { x: lx, y: 7, width: 12, height: 4, rx: 2, fill: color }));
        svg.appendChild(svgEl("text", { x: lx + 16, y: 12, class: "pq-dsa-svg-idx" }, truncText(s.label || `Series ${idx + 1}`, 22)));
        lx += Math.max(96, (s.label || "").length * 6.5 + 32);
      });
    }

    return svg;
  }

  // ---------------------------------------------------------------------------
  // 3. Reusable Trace Scrubber Player (`mountTracePlayer`)
  // ---------------------------------------------------------------------------

  function mountTracePlayer(container, traceRes, opts = {}) {
    const h = PQ.h;
    const steps = Array.isArray(traceRes && traceRes.steps) ? traceRes.steps : [];
    let idx = 0;
    let playing = false;
    let timer = null;
    let showRaw = false;

    const svgHost = h("div.pq-dsa-stage");
    const opLine = h("div.pq-dsa-op-caption");
    const stepCount = h("span.small.mono.dim");
    const slider = h("input", { type: "range", min: "0", max: String(Math.max(0, steps.length - 1)), value: "0", class: "pq-dsa-slider", "aria-label": "Trace step" });
    const rawPre = h("pre.pq-dsa-raw.hide");
    const prevBtn = h("button.btn.plain.sm", { type: "button" }, "Prev");
    const playBtn = h("button.btn.sm", { type: "button" }, "Play");
    const nextBtn = h("button.btn.plain.sm", { type: "button" }, "Next");
    const rawBtn = h("button.btn.plain.sm", { type: "button" }, "Raw state");

    const stopPlay = () => {
      playing = false;
      if (timer) { clearInterval(timer); timer = null; }
      playBtn.textContent = "Play";
    };

    const paint = () => {
      if (!steps.length) {
        svgHost.replaceChildren(renderStructureSVG(null));
        opLine.textContent = (traceRes && traceRes.error)
          ? ("Error: " + (traceRes.error.type || "Error") + (traceRes.error.msg ? (": " + traceRes.error.msg) : ""))
          : "No trace steps captured yet.";
        stepCount.textContent = "0 / 0";
        prevBtn.disabled = true;
        nextBtn.disabled = true;
        playBtn.disabled = true;
        slider.disabled = true;
        return;
      }
      idx = Math.max(0, Math.min(steps.length - 1, idx));
      const cur = steps[idx];
      svgHost.replaceChildren(renderStructureSVG(cur.snapshot));
      opLine.replaceChildren(
        h("span.pill.blue", "Step " + (idx + 1)),
        h("code.pq-dsa-op-code", cur.op || ("line " + cur.line))
      );
      stepCount.textContent = (idx + 1) + " / " + steps.length;
      slider.value = String(idx);
      slider.disabled = steps.length <= 1;
      prevBtn.disabled = idx <= 0;
      nextBtn.disabled = idx >= steps.length - 1;
      playBtn.disabled = steps.length <= 1;
      if (showRaw) {
        rawPre.textContent = JSON.stringify(cur.snapshot && (cur.snapshot.raw || cur.snapshot), null, 2);
      }
    };

    prevBtn.onclick = () => { stopPlay(); idx = Math.max(0, idx - 1); paint(); };
    nextBtn.onclick = () => { stopPlay(); idx = Math.min(steps.length - 1, idx + 1); paint(); };
    slider.oninput = () => { stopPlay(); idx = Number(slider.value) || 0; paint(); };
    playBtn.onclick = () => {
      if (playing) { stopPlay(); return; }
      if (idx >= steps.length - 1) idx = 0;
      playing = true;
      playBtn.textContent = "Pause";
      paint();
      timer = setInterval(() => {
        if (idx >= steps.length - 1) { stopPlay(); return; }
        idx++;
        paint();
      }, 650);
    };
    rawBtn.onclick = () => {
      showRaw = !showRaw;
      rawPre.classList.toggle("hide", !showRaw);
      rawBtn.textContent = showRaw ? "Hide raw" : "Raw state";
      paint();
    };

    const errBanner = (traceRes && traceRes.error)
      ? h("div.note.bad.small",
          (traceRes.error.type || "Error") + (traceRes.error.msg ? (": " + traceRes.error.msg) : ""),
          traceRes.error.line ? (" (line " + traceRes.error.line + ")") : ""
        )
      : null;

    container.replaceChildren(...[
      errBanner,
      opLine,
      svgHost,
      h("div.row.pq-dsa-scrubber",
        prevBtn,
        playBtn,
        nextBtn,
        slider,
        stepCount,
        rawBtn
      ),
      traceRes && traceRes.truncated ? h("div.small.dim", "Trace reached max step limit.") : null,
      rawPre
    ].filter(Boolean));

    paint();
    return {
      destroy: () => stopPlay()
    };
  }

  function renderClassesPrimerHelp(host, PQ) {
    const h = PQ.h;
    const items = (globalThis.PQReviewBridge && typeof PQReviewBridge.findClassesPrimerItems === "function")
      ? PQReviewBridge.findClassesPrimerItems({ limit: 3 })
      : [];
    host.replaceChildren(
      h("div.note.warn.stack", { data: { pqClassesPrimerTip: "true" } },
        h("div", h("b", "Python Classes tip (", h("code", "self"), ")"), ": Every method inside a class takes ", h("code", "self"), " as its first parameter and stores fields on ", h("code", "self.<name>"), "."),
        items.length
          ? h("div.row", { style: { gap: "6px", flexWrap: "wrap" } },
              items.map((it) => h("button.btn.plain.sm", {
                type: "button",
                onclick: () => PQ.go(it.route)
              }, "Review: " + it.title))
            )
          : null
      )
    );
  }

  // ---------------------------------------------------------------------------
  // 4. BUILD Task (`BuildStructureTask` — `build_structure`)
  // ---------------------------------------------------------------------------

  function BuildStructureTask(opt) {
    const h = PQ.h, St = PQ.State, Py = PQ.Py;
    const kind = "build_structure";
    const starterText = opt.starter !== undefined ? opt.starter : (opt.starter_code || "");
    const taskText = opt.task !== undefined ? opt.task : (opt.prompt || "");
    const S = St.s;
    const itemId = opt.answerKeyId || opt.draftKey || opt.id || null;
    const canonicalItemId = itemId ? St.canonicalActivityId(itemId, kind) : null;
    const initialVal = (!PQ.isTeacherDemo() && opt.draftKey && S.drafts[opt.draftKey] && S.drafts[opt.draftKey].trim())
      ? S.drafts[opt.draftKey]
      : (opt.initialCode !== undefined ? opt.initialCode : starterText);

    let tries = 0, hintsUsed = 0, busy = false, destroyed = false;
    let traceHandle = null;
    const startedAt = performance.now();
    if (canonicalItemId) {
      St.beginAttempt(canonicalItemId, kind, opt.variantId || null).catch(() => {});
      St.trackReviewActivity({ id: canonicalItemId, skills: opt.skills || [] }, { completed: false });
    }

    const isItemSolved = () => !PQ.isTeacherDemo() && Boolean(
      canonicalItemId && (S.done[canonicalItemId] || S.done[itemId] || St.isClaimed(canonicalItemId, "first_solve", 1, kind))
    );
    const practiceBadge = h("span.pill.pq-practice-badge" + (isItemSolved() ? "" : ".hide"), "COMPLETED · PRACTICE MODE");
    const syncPracticeBadge = () => practiceBadge.classList.toggle("hide", !isItemSolved());

    const ed = PQ.Editor({
      value: initialVal,
      minLines: opt.minLines || 12,
      label: "Python class editor",
      onChange: (v) => {
        if (PQ.isTeacherDemo() || !opt.draftKey) return;
        if (v.length < 6000) S.drafts[opt.draftKey] = v;
        clearTimeout(ed._t);
        ed._t = setTimeout(() => St.save(), 800);
      }
    });
    const con = PQ.Console();
    const status = h("span.small.dim", { role: "status", "aria-live": "polite" });
    const runBtn = h("button.btn", { type: "button", data: { pqRunBuild: "true" } }, opt.submitLabel || "Run & Check");
    const watchBtn = h("button.btn.blue", { type: "button", data: { pqWatchObject: "true" } }, "Watch My Object");
    const stopBtn = h("button.btn.danger.sm", { type: "button", disabled: true, onclick: () => { if (busy) Py.cancel(); } }, "Stop");
    const resetBtn = h("button.btn.plain.sm", {
      type: "button",
      onclick: () => {
        if (busy) return;
        ed.set(starterText);
        ed.clearMarks();
        if (!PQ.isTeacherDemo() && opt.draftKey) { delete S.drafts[opt.draftKey]; St.save(); }
        con.clear();
        con.sys("Implement the class contract, then click Run & Check or Watch My Object.");
        watchHost.textContent = "";
        watchHost.classList.add("hide");
        resultsHost.textContent = "";
        primerTipHost.textContent = "";
        panel.textContent = "";
        status.textContent = "Reset to starter code.";
      }
    }, "Reset code");

    const watchHost = h("div.card.flat.stack.pq-dsa-watch-panel.hide", { data: { pqWatchPanel: "true" } });
    const resultsHost = h("div.stack");
    const primerTipHost = h("div.stack");
    const prereqReviewHost = h("div.stack");
    const coachHost = h("div.stack");
    const panel = h("div.stack");
    const teacherHost = h("div.stack");

    const prereqReview = PQ.mountPrereqReviewCard(prereqReviewHost, {
      id: canonicalItemId || itemId,
      title: opt.title,
      skills: opt.skills || [],
      prerequisites: opt.prerequisites || opt.prereqs || [],
      review_prerequisites: opt.review_prerequisites || [],
      week: opt.week || opt.w
    });
    const coach = globalThis.PQCoach && PQCoach.mount
      ? PQCoach.mount(coachHost, {
          itemId: canonicalItemId || itemId,
          kind,
          skills: opt.skills || [],
          topicId: opt.topicId || opt.topic,
          week: opt.week || opt.w
        })
      : { onError: () => {}, onResult: () => {}, reset: () => {}, destroy: () => {} };

    function setBusy(v, msg) {
      busy = v;
      runBtn.disabled = v;
      watchBtn.disabled = v;
      resetBtn.disabled = v;
      stopBtn.disabled = !v;
      if (msg !== undefined) status.textContent = msg;
    }

    function renderTestRows(results) {
      if (!Array.isArray(results) || !results.length) { resultsHost.textContent = ""; return; }
      resultsHost.replaceChildren(
        h("div.card.flat.stack",
          h("div.eyebrow", "Test Results"),
          ...results.map((r) => h("div.row.pq-dsa-test-row",
            h("span", { class: "pill " + (r.ok ? "ok" : "bad") }, r.ok ? "PASS" : "FAIL"),
            h("div.grow",
              h("div", h("b", r.name || ("Test " + ((r.idx || 0) + 1)))),
              h("div.small.dim", r.message || (r.ok ? "Passed" : "Did not match"))
            )
          ))
        )
      );
    }

    async function watchMyObject() {
      if (busy) return;
      const code = ed.get();
      if (!code.trim()) { status.textContent = "Write your class first."; return; }
      setBusy(true, "Tracing real Python object…");
      primerTipHost.textContent = "";
      try {
        const drv = opt.watchDriver || opt.driver || "";
        const res = await Py.traceStructure(code, drv, opt.watchVar || "", opt.structureType || "dynamic_array", opt.maxSteps || 40);
        if (destroyed) return;
        if (traceHandle && traceHandle.destroy) traceHandle.destroy();
        watchHost.classList.remove("hide");
        traceHandle = mountTracePlayer(watchHost, res);
        if (res && res.error) {
          status.textContent = "Trace hit an error: " + (res.error.type || "Error");
          if (isSelfError(res.error)) {
            if (!PQ.isTeacherDemo()) St.mis("self_missing");
            renderClassesPrimerHelp(primerTipHost, PQ);
          }
          coach.onError(res.error);
        } else {
          status.textContent = `Captured ${(res && res.steps ? res.steps.length : 0)} real object step(s).`;
        }
      } catch (e) {
        if (!destroyed) status.textContent = (e && e.message) || "Trace failed.";
      }
      if (!destroyed) setBusy(false);
    }

    async function runAndCheck() {
      if (busy) return;
      const code = ed.get();
      if (!code.trim()) { status.textContent = "Write your solution before checking."; return; }
      if (!itemId || !globalThis.PQCloud || typeof PQCloud.getActivityTestHarness !== "function") {
        status.textContent = "Server grader is unavailable.";
        return;
      }
      tries++;
      setBusy(true, "Running hidden & visible tests…");
      con.clear();
      ed.clearMarks();
      primerTipHost.textContent = "";
      try {
        const harness = await PQCloud.getActivityTestHarness(itemId);
        if (destroyed) return;
        if (!harness || !harness.ok) {
          status.textContent = (harness && harness.error) || "Could not load test harness.";
          setBusy(false);
          return;
        }
        const runRes = await Py.runHarness({
          code,
          tests: harness.tests || [],
          files: harness.files || opt.files,
          ops: true
        });
        if (destroyed) return;
        if (runRes && runRes.cancelled) { status.textContent = "Stopped."; setBusy(false); return; }

        const results = (runRes && Array.isArray(runRes.results)) ? runRes.results : [];
        const firstErr = results.find((r) => r && (r.error || r.err));
        if (firstErr) {
          const errObj = firstErr.error || { type: "Error", msg: firstErr.err };
          if (errObj.line) ed.mark(errObj.line, "bad");
          con.err((errObj.type || "Error") + (errObj.msg ? (": " + errObj.msg) : ""));
          if (isSelfError(errObj)) {
            if (!PQ.isTeacherDemo()) St.mis("self_missing");
            renderClassesPrimerHelp(primerTipHost, PQ);
          }
          coach.onError(errObj);
        }

        const graded = await PQCloud.gradeCodeSubmission(itemId, results, runRes ? runRes.ops : 0);
        if (destroyed) return;
        if (!graded || !graded.ok) {
          status.textContent = (graded && graded.error) || "Grading failed.";
          setBusy(false);
          return;
        }
        renderTestRows(graded.results || []);
        const passed = Boolean(graded.all_passed);
        status.textContent = passed
          ? `All ${graded.total} tests passed.`
          : `Passed ${graded.passed} of ${graded.total} tests.`;
        if (!passed) {
          const failedMis = (graded.results || []).find((r) => !r.ok && r.mis);
          if (failedMis && !PQ.isTeacherDemo()) St.mis(failedMis.mis);
          if (failedMis && failedMis.mis === "self_missing") renderClassesPrimerHelp(primerTipHost, PQ);
          if (!PQ.isTeacherDemo() && canonicalItemId) {
            S.itemFailures = S.itemFailures || {};
            S.itemFailures[canonicalItemId] = (Number(S.itemFailures[canonicalItemId]) || 0) + 1;
            St.save();
            prereqReview.refresh();
          }
          coach.onResult({ passed: false, results: graded.results });
        } else {
          con.ok(`Passed all ${graded.total} server tests.`);
          if (opt.onSubmit) {
            await opt.onSubmit({
              passed: true,
              tries,
              hints: hintsUsed,
              mystery: (graded.results || []).filter((r) => r.hidden && r.ok).length,
              demo: Boolean(graded.demo),
              elapsedSec: (performance.now() - startedAt) / 1000
            }, api);
          }
        }
      } catch (e) {
        if (!destroyed) status.textContent = (e && e.message) || "Check failed.";
      }
      if (!destroyed) setBusy(false);
    }

    runBtn.onclick = runAndCheck;
    watchBtn.onclick = watchMyObject;

    // Class contract card
    const cc = opt.classContract && typeof opt.classContract === "object" ? opt.classContract : null;
    const contractCard = cc
      ? h("div.card.flat.stack.pq-dsa-contract",
          h("div.eyebrow", "Class Contract · " + (cc.className || "Class")),
          Array.isArray(cc.methods) && cc.methods.length
            ? h("ul.pq-dsa-method-list", cc.methods.map((m) =>
                h("li", h("code", m.sig || m.name || ""), " — ", PQ.rich(m.summary || m.desc || ""))
              ))
            : null,
          Array.isArray(cc.invariants) && cc.invariants.length
            ? h("div.small.dim", h("b", "Invariants: "), cc.invariants.join(" · "))
            : null
        )
      : null;

    // Hints
    const hints = Array.isArray(opt.hints) ? opt.hints : [];
    const hintBox = h("div.stack");
    const hintBtn = hints.length
      ? h("button.btn.plain.sm", {
          type: "button",
          onclick: () => {
            if (hintsUsed >= hints.length) return;
            hintBox.append(h("div.note.small", PQ.rich(hints[hintsUsed])));
            hintsUsed++;
            hintBtn.textContent = hintsUsed < hints.length ? ("Hint (" + hintsUsed + "/" + hints.length + ")") : "All hints shown";
            if (hintsUsed >= hints.length) hintBtn.disabled = true;
          }
        }, "Show hint (0/" + hints.length + ")")
      : null;

    const brief = h("div.stack",
      h("div.row", opt.eyebrow ? h("div.eyebrow.grow", opt.eyebrow) : null, practiceBadge),
      opt.title ? h("h1", opt.title) : null,
      h("p.story", PQ.rich(taskText)),
      contractCard,
      hintBtn ? h("div.row", hintBtn) : null,
      hintBox,
      coachHost,
      teacherHost
    );

    const work = h("div.stack",
      ed.el,
      h("div.row", runBtn, watchBtn, stopBtn, resetBtn, status),
      primerTipHost,
      watchHost,
      con.el,
      resultsHost,
      prereqReviewHost,
      panel
    );

    const el = h("div.bench", brief, work);
    con.sys("Implement the class contract, then click Run & Check or Watch My Object.");

    const teacherBar = globalThis.PQTeacher && PQTeacher.mountBar
      ? PQTeacher.mountBar(teacherHost, {
          itemId, kind, title: opt.title, prompt: taskText, starterCode: starterText,
          getEditorCode: () => ed.get(),
          onUseSolution: (sol) => ed.set(sol),
          onRunSolution: async (sol) => { ed.set(sol); await runAndCheck(); },
          onResetDemo: () => resetBtn.click(),
          projectRoot: el
        })
      : { destroy: () => {} };

    const api = {
      el, ed, con, panel, brief, work,
      tries: () => tries,
      hints: () => hintsUsed,
      isDestroyed: () => destroyed,
      markCompleted: syncPracticeBadge,
      destroy: () => {
        destroyed = true;
        if (busy) Py.cancel();
        clearTimeout(ed._t);
        if (ed.destroy) ed.destroy();
        if (traceHandle && traceHandle.destroy) traceHandle.destroy();
        prereqReview.destroy();
        coach.destroy();
        teacherBar.destroy();
      }
    };
    return api;
  }

  // ---------------------------------------------------------------------------
  // 5. WATCH Task (`TraceStructureTask` — `trace_structure`)
  // ---------------------------------------------------------------------------

  function TraceStructureTask(opt) {
    const h = PQ.h, St = PQ.State, Py = PQ.Py;
    const kind = "trace_structure";
    const itemId = opt.answerKeyId || opt.draftKey || opt.id || null;
    const canonicalItemId = itemId ? St.canonicalActivityId(itemId, kind) : null;
    const isQuizMode = Array.isArray(opt.options) && opt.options.length >= 2;
    const baseCode = opt.code !== undefined ? opt.code : (opt.starter !== undefined ? opt.starter : (opt.starter_code || ""));
    const driverCode = opt.driver || opt.watchDriver || "";
    const watchVar = opt.watchVar || "";
    const structureType = opt.structureType || "linked_list";

    let destroyed = false, busy = false, tries = 0, traceHandle = null, quizHandle = null, ed = null;
    const startedAt = performance.now();
    if (canonicalItemId) {
      St.beginAttempt(canonicalItemId, kind, opt.variantId || null).catch(() => {});
      St.trackReviewActivity({ id: canonicalItemId, skills: opt.skills || [] }, { completed: false });
    }

    const stageCard = h("div.card.stack.pq-dsa-trace-card",
      h("div.small.dim", "Running real Python trace…")
    );
    const status = h("span.small.dim", { role: "status", "aria-live": "polite" });
    const panel = h("div.stack");
    const resultsHost = h("div.stack");
    const quizHost = h("div.stack");
    const teacherHost = h("div.stack");

    async function runTrace(codeToTrace) {
      if (busy) return;
      busy = true;
      status.textContent = "Tracing real Python execution…";
      try {
        const res = await Py.traceStructure(codeToTrace, driverCode, watchVar, structureType, opt.maxSteps || 40);
        if (destroyed) return;
        if (traceHandle && traceHandle.destroy) traceHandle.destroy();
        traceHandle = mountTracePlayer(stageCard, res);
        status.textContent = res && res.error
          ? ("Trace error: " + (res.error.type || "Error"))
          : (`Captured ${(res && res.steps ? res.steps.length : 0)} step(s) from real Python execution.`);
      } catch (e) {
        if (!destroyed) status.textContent = (e && e.message) || "Trace failed.";
      }
      busy = false;
    }

    const brief = h("div.stack",
      opt.eyebrow ? h("div.eyebrow", opt.eyebrow) : null,
      opt.title ? h("h1", opt.title) : null,
      h("p.story", PQ.rich(opt.prompt || opt.q || opt.task || "Step through the real object trace and inspect every update.")),
      driverCode ? h("div.stack", h("div.eyebrow", "Driver operations"), PQ.CodeView(driverCode).el) : null,
      teacherHost
    );

    const work = h("div.stack", stageCard);

    if (isQuizMode) {
      if (baseCode.trim()) {
        brief.append(h("div.stack", h("div.eyebrow", "Python implementation"), PQ.CodeView(baseCode).el));
      }
      const rerunBtn = h("button.btn.plain.sm", { type: "button", onclick: () => runTrace(baseCode) }, "Re-run trace");
      work.append(h("div.row", rerunBtn, status), quizHost, panel);

      let attempt = 0;
      const drawQuiz = () => {
        if (quizHandle && quizHandle.destroy) quizHandle.destroy();
        quizHandle = PQ.Quiz({
          item: { ...opt, code: undefined },
          seed: attempt,
          mode: "trace_structure",
          onAnswer: async ({ correct, misconception, hintsUsed, ms, demo }) => {
            if (demo || PQ.isTeacherDemo()) return;
            const s = St.s;
            const first = !s.done[canonicalItemId] && !St.isClaimed(canonicalItemId, "first_solve", 1, kind);
            St.skill(opt.skills, correct ? (attempt === 0 ? 1 : 0.6) : 0);
            if (!correct && misconception) St.mis(misconception);
            St.recordLearningOutcome(opt, {
              solved: correct, attempts: attempt + 1, hintsUsed: hintsUsed || 0,
              misconception, firstSolve: first, elapsedSec: ms ? ms / 1000 : null, doneKey: canonicalItemId
            });
            if (correct) {
              const stars = attempt === 0 ? 3 : 2;
              const claim = await St.claimReward({
                activityId: canonicalItemId,
                activityFamily: kind,
                rewardType: "first_solve",
                week: opt.week || opt.w || 1,
                topic: opt.topicId || opt.topic || null,
                mode: "campaign",
                difficulty: opt.diff || opt.difficulty || 1,
                metadata: { attempts: attempt + 1 }
              });
              const gain = claim && claim.awarded ? (claim.awarded_xp || 0) : 0;
              if (claim && claim.ok) St.complete(canonicalItemId, { stars, tries: attempt + 1, rewardGain: gain });
              panel.replaceChildren(PQ.clearPanel({
                title: "Trace verified",
                stars,
                gain,
                practice: !first && gain === 0,
                actions: opt.onDone ? opt.onDone() : [h("button.btn.plain", { type: "button", onclick: () => PQ.go("home") }, "Back to Campaign")]
              }));
            } else {
              panel.replaceChildren(h("button.btn.plain", { type: "button", onclick: () => { attempt++; panel.textContent = ""; drawQuiz(); } }, "Try again"));
            }
          }
        });
        quizHost.replaceChildren(quizHandle.el);
      };
      drawQuiz();
    } else {
      ed = PQ.Editor({ value: baseCode, minLines: 10, label: "Python code to trace and fix" });
      const traceBtn = h("button.btn.blue", { type: "button", onclick: () => runTrace(ed.get()) }, "Trace My Code");
      const checkBtn = h("button.btn", {
        type: "button",
        onclick: async () => {
          if (busy || !itemId || !globalThis.PQCloud) return;
          tries++;
          await runTrace(ed.get());
          if (destroyed) return;
          busy = true;
          status.textContent = "Checking server tests…";
          try {
            const harness = await PQCloud.getActivityTestHarness(itemId);
            const runRes = await Py.runHarness({ code: ed.get(), tests: (harness && harness.tests) || [], ops: true });
            const graded = await PQCloud.gradeCodeSubmission(itemId, (runRes && runRes.results) || [], runRes ? runRes.ops : 0);
            if (destroyed) return;
            resultsHost.replaceChildren(
              h("div.card.flat.stack",
                h("div.eyebrow", "Server Checks"),
                ...(graded && Array.isArray(graded.results) ? graded.results : []).map((r) =>
                  h("div.row", h("span", { class: "pill " + (r.ok ? "ok" : "bad") }, r.ok ? "PASS" : "FAIL"), h("span.small", r.name + ": " + (r.message || "")))
                )
              )
            );
            status.textContent = graded && graded.all_passed ? "All checks passed." : `Passed ${graded ? graded.passed : 0} of ${graded ? graded.total : 0}.`;
            if (graded && graded.all_passed && opt.onSubmit) {
              await opt.onSubmit({ passed: true, tries, hints: 0, mystery: 0, demo: Boolean(graded.demo), elapsedSec: (performance.now() - startedAt) / 1000 }, api);
            }
          } catch (e) {
            if (!destroyed) status.textContent = (e && e.message) || "Check failed.";
          }
          busy = false;
        }
      }, "Run & Check");
      work.append(ed.el, h("div.row", traceBtn, checkBtn, status), resultsHost, panel);
    }

    const el = h("div.bench", brief, work);
    const teacherBar = globalThis.PQTeacher && PQTeacher.mountBar
      ? PQTeacher.mountBar(teacherHost, {
          itemId, kind, title: opt.title, prompt: opt.prompt || opt.q || "",
          starterCode: baseCode,
          getEditorCode: () => (ed ? ed.get() : baseCode),
          onUseSolution: (sol) => { if (ed) { ed.set(sol); runTrace(sol); } },
          projectRoot: el
        })
      : { destroy: () => {} };

    // Auto-run real Pyodide trace on open!
    setTimeout(() => { if (!destroyed) runTrace(baseCode); }, 20);

    const api = {
      el, panel, brief, work,
      isDestroyed: () => destroyed,
      destroy: () => {
        destroyed = true;
        if (traceHandle && traceHandle.destroy) traceHandle.destroy();
        if (quizHandle && quizHandle.destroy) quizHandle.destroy();
        if (ed && ed.destroy) ed.destroy();
        teacherBar.destroy();
      }
    };
    return api;
  }

  // ---------------------------------------------------------------------------
  // 6. MEASURE Task (`MeasureOpsTask` — `measure_ops`)
  // ---------------------------------------------------------------------------

  function MeasureOpsTask(opt) {
    const h = PQ.h, St = PQ.State, Py = PQ.Py;
    const kind = "measure_ops";
    const starterText = opt.starter !== undefined ? opt.starter : (opt.starter_code || "");
    const taskText = opt.task !== undefined ? opt.task : (opt.prompt || "");
    const S = St.s;
    const itemId = opt.answerKeyId || opt.draftKey || opt.id || null;
    const canonicalItemId = itemId ? St.canonicalActivityId(itemId, kind) : null;
    const sizes = Array.isArray(opt.sizes) && opt.sizes.length ? opt.sizes : [20, 40, 80, 160, 320];
    const driverTemplate = opt.driverTemplate || opt.driver_template || "";
    const askGrowth = opt.askGrowthClass !== false;
    const growthChoices = Array.isArray(opt.growthOptions) && opt.growthOptions.length ? opt.growthOptions : GROWTH_CLASSES;
    const readOnly = opt.readOnlyCode === true;

    let tries = 0, hintsUsed = 0, busy = false, destroyed = false;
    let selectedGrowth = "";
    let lastMeasure = null;
    let compareMeasure = null;
    const startedAt = performance.now();

    if (canonicalItemId) {
      St.beginAttempt(canonicalItemId, kind, opt.variantId || null).catch(() => {});
      St.trackReviewActivity({ id: canonicalItemId, skills: opt.skills || [] }, { completed: false });
    }

    const isItemSolved = () => !PQ.isTeacherDemo() && Boolean(
      canonicalItemId && (S.done[canonicalItemId] || S.done[itemId] || St.isClaimed(canonicalItemId, "first_solve", 1, kind))
    );
    const practiceBadge = h("span.pill.pq-practice-badge" + (isItemSolved() ? "" : ".hide"), "COMPLETED · PRACTICE MODE");
    const syncPracticeBadge = () => practiceBadge.classList.toggle("hide", !isItemSolved());

    const initialVal = (!readOnly && !PQ.isTeacherDemo() && opt.draftKey && S.drafts[opt.draftKey] && S.drafts[opt.draftKey].trim())
      ? S.drafts[opt.draftKey]
      : starterText;

    const ed = readOnly
      ? null
      : PQ.Editor({
          value: initialVal,
          minLines: opt.minLines || 10,
          label: "Python code to benchmark",
          onChange: (v) => {
            if (PQ.isTeacherDemo() || !opt.draftKey) return;
            if (v.length < 6000) S.drafts[opt.draftKey] = v;
            clearTimeout(ed._t);
            ed._t = setTimeout(() => St.save(), 800);
          }
        });

    const getCode = () => (ed ? ed.get() : starterText);

    const chartHost = h("div.card.flat.stack.pq-dsa-chart-card");
    const tableHost = h("div.scroll-x");
    const resultsHost = h("div.stack");
    const panel = h("div.stack");
    const teacherHost = h("div.stack");
    const status = h("span.small.dim", { role: "status", "aria-live": "polite" });

    const measureBtn = h("button.btn.blue", { type: "button", data: { pqMeasureOps: "true" } }, "Run & Measure");
    const submitBtn = h("button.btn", { type: "button", data: { pqSubmitMeasure: "true" } }, "Check Answer");
    const stopBtn = h("button.btn.danger.sm", { type: "button", disabled: true, onclick: () => { if (busy) Py.cancel(); } }, "Stop");
    const resetBtn = !readOnly
      ? h("button.btn.plain.sm", {
          type: "button",
          onclick: () => {
            if (busy || !ed) return;
            ed.set(starterText);
            if (!PQ.isTeacherDemo() && opt.draftKey) { delete S.drafts[opt.draftKey]; St.save(); }
            lastMeasure = null;
            paintChartAndTable();
            resultsHost.textContent = "";
            panel.textContent = "";
            status.textContent = "Reset to starter code.";
          }
        }, "Reset code")
      : null;

    // Growth-class picker
    const growthButtons = [];
    const growthPicker = askGrowth
      ? h("div.card.flat.stack.pq-dsa-growth-box",
          h("div.eyebrow", "Select growth class"),
          h("div.small.dim", "Look at how ops change when n doubles, then choose the Big-O class."),
          h("div.row.pq-dsa-growth-row",
            growthChoices.map((gc) => {
              const btn = h("button.btn.plain.sm.pq-dsa-growth-btn", {
                type: "button",
                "aria-pressed": "false",
                data: { pqGrowthChoice: gc },
                onclick: () => {
                  selectedGrowth = gc;
                  for (const b of growthButtons) {
                    const active = b.dataset.pqGrowthChoice === gc;
                    b.classList.toggle("active", active);
                    b.setAttribute("aria-pressed", active ? "true" : "false");
                  }
                }
              }, gc);
              growthButtons.push(btn);
              return btn;
            })
          )
        )
      : null;

    function paintChartAndTable() {
      const series = [];
      if (lastMeasure && Array.isArray(lastMeasure.points)) {
        series.push({ label: "Your code", color: "#6d28d9", points: lastMeasure.points });
      }
      if (compareMeasure && Array.isArray(compareMeasure.points)) {
        series.push({ label: (opt.compareSeries && opt.compareSeries.label) || "Baseline", color: "#d97706", points: compareMeasure.points });
      }
      chartHost.replaceChildren(
        h("div.row",
          h("div.eyebrow.grow", "Exact Operations vs Input Size (count_ops)"),
          opt.opBudget && opt.opBudget.maxOps
            ? h("span.pill.warn", opt.opBudget.label || ("Budget ≤ " + opt.opBudget.maxOps + " ops"))
            : null
        ),
        renderOpsChartSVG(series, { opBudget: opt.opBudget || null })
      );

      if (!lastMeasure || !Array.isArray(lastMeasure.points) || !lastMeasure.points.length) {
        tableHost.textContent = "";
        return;
      }
      const pts = lastMeasure.points;
      tableHost.replaceChildren(
        h("table.tbl",
          h("thead", h("tr", h("th", "n"), h("th", "ops"), h("th", "ratio vs prev n"), h("th", "status"))),
          h("tbody", pts.map((p, i) => {
            const prev = i > 0 ? pts[i - 1] : null;
            const ratio = (prev && prev.ok && p.ok && prev.ops > 0) ? ((p.ops / prev.ops).toFixed(2) + "×") : "—";
            return h("tr",
              h("td.mono", String(p.n)),
              h("td.mono", p.ok ? String(p.ops) : "—"),
              h("td.mono", ratio),
              h("td", p.ok ? h("span.pill.ok", "OK") : h("span.pill.bad", (p.error && p.error.type) || "Error"))
            );
          }))
        )
      );
    }

    function setBusy(v, msg) {
      busy = v;
      measureBtn.disabled = v;
      submitBtn.disabled = v;
      if (resetBtn) resetBtn.disabled = v;
      stopBtn.disabled = !v;
      if (msg !== undefined) status.textContent = msg;
    }

    async function runMeasure(overrideSizes, overrideDriver) {
      const targetSizes = Array.isArray(overrideSizes) && overrideSizes.length ? overrideSizes : sizes;
      const targetDriver = overrideDriver || driverTemplate;
      setBusy(true, "Counting exact operations across n = " + targetSizes.join(", ") + "…");
      try {
        const res = await Py.measureOps(getCode(), targetDriver, targetSizes);
        if (destroyed) return null;
        lastMeasure = res;
        if (opt.compareSeries && !compareMeasure) {
          compareMeasure = await Py.measureOps(
            opt.compareSeries.code || "",
            opt.compareSeries.driverTemplate || targetDriver,
            targetSizes
          );
        }
        if (destroyed) return null;
        paintChartAndTable();
        status.textContent = res && res.ok
          ? ("Measured up to n=" + targetSizes[targetSizes.length - 1] + ": " + res.max_n_ops + " ops.")
          : "Measurement encountered an error. Check the table below.";
        return res;
      } catch (e) {
        if (!destroyed) status.textContent = (e && e.message) || "Measurement failed.";
        return null;
      } finally {
        if (!destroyed) setBusy(false);
      }
    }

    measureBtn.onclick = () => runMeasure();

    submitBtn.onclick = async () => {
      if (busy) return;
      if (askGrowth && !selectedGrowth) {
        status.textContent = "Pick a Big-O growth class before checking.";
        return;
      }
      if (!itemId || !globalThis.PQCloud || typeof PQCloud.getActivityTestHarness !== "function") {
        status.textContent = "Server grader is unavailable.";
        return;
      }
      tries++;
      setBusy(true, "Running behavioral tests & exact op counts…");
      try {
        const harness = await PQCloud.getActivityTestHarness(itemId);
        if (destroyed) return;
        if (!harness || !harness.ok) {
          status.textContent = (harness && harness.error) || "Could not load test harness.";
          setBusy(false);
          return;
        }
        const effSizes = (Array.isArray(harness.sizes) && harness.sizes.length) ? harness.sizes : sizes;
        const effDriver = harness.driver_template || driverTemplate;

        // Always measure fresh on Submit so edits are accurately graded!
        const mRes = await Py.measureOps(getCode(), effDriver, effSizes);
        if (destroyed) return;
        lastMeasure = mRes;
        paintChartAndTable();

        let testRows = [];
        if (Array.isArray(harness.tests) && harness.tests.length) {
          const runRes = await Py.runHarness({ code: getCode(), tests: harness.tests, files: harness.files, ops: true });
          if (destroyed) return;
          testRows = (runRes && Array.isArray(runRes.results)) ? runRes.results : [];
        }

        const payload = [
          ...testRows,
          {
            kind: "measure_ops",
            id: "__measure__",
            growth_class: selectedGrowth || "",
            points: (mRes && Array.isArray(mRes.points)) ? mRes.points : [],
            max_n_ops: (mRes && mRes.max_n_ops) || 0
          }
        ];
        const graded = await PQCloud.gradeCodeSubmission(itemId, payload, (mRes && mRes.max_n_ops) || 0);
        if (destroyed) return;
        if (!graded || !graded.ok) {
          status.textContent = (graded && graded.error) || "Grading failed.";
          setBusy(false);
          return;
        }

        resultsHost.replaceChildren(
          h("div.card.flat.stack",
            h("div.eyebrow", "Server Checks"),
            ...(Array.isArray(graded.results) ? graded.results : []).map((r) =>
              h("div.row.pq-dsa-test-row",
                h("span", { class: "pill " + (r.ok ? "ok" : "bad") }, r.ok ? "PASS" : "FAIL"),
                h("div.grow", h("b", r.name || "Check"), " — ", h("span.small", r.message || ""))
              )
            )
          )
        );

        const passed = Boolean(graded.all_passed);
        status.textContent = passed
          ? `All ${graded.total} checks passed.`
          : `Passed ${graded.passed} of ${graded.total} checks.`;

        if (passed && opt.onSubmit) {
          await opt.onSubmit({
            passed: true,
            tries,
            hints: hintsUsed,
            mystery: (graded.results || []).filter((r) => r.hidden && r.ok).length,
            demo: Boolean(graded.demo),
            elapsedSec: (performance.now() - startedAt) / 1000
          }, api);
        }
      } catch (e) {
        if (!destroyed) status.textContent = (e && e.message) || "Submission failed.";
      }
      if (!destroyed) setBusy(false);
    };

    const brief = h("div.stack",
      h("div.row", opt.eyebrow ? h("div.eyebrow.grow", opt.eyebrow) : null, practiceBadge),
      opt.title ? h("h1", opt.title) : null,
      h("p.story", PQ.rich(taskText)),
      driverTemplate ? h("div.stack", h("div.eyebrow", "Benchmark driver (n = " + sizes.join(", ") + ")"), PQ.CodeView(driverTemplate).el) : null,
      teacherHost
    );

    const work = h("div.stack",
      readOnly ? PQ.CodeView(starterText).el : ed.el,
      h("div.row", measureBtn, submitBtn, stopBtn, resetBtn, status),
      chartHost,
      tableHost,
      growthPicker,
      resultsHost,
      panel
    );

    paintChartAndTable();
    const el = h("div.bench", brief, work);

    const teacherBar = globalThis.PQTeacher && PQTeacher.mountBar
      ? PQTeacher.mountBar(teacherHost, {
          itemId, kind, title: opt.title, prompt: taskText, starterCode: starterText,
          getEditorCode: getCode,
          onUseSolution: (sol) => { if (ed) ed.set(sol); },
          projectRoot: el
        })
      : { destroy: () => {} };

    const api = {
      el, panel, brief, work,
      tries: () => tries,
      hints: () => hintsUsed,
      isDestroyed: () => destroyed,
      markCompleted: syncPracticeBadge,
      destroy: () => {
        destroyed = true;
        if (busy) Py.cancel();
        if (ed) { clearTimeout(ed._t); if (ed.destroy) ed.destroy(); }
        teacherBar.destroy();
      }
    };
    return api;
  }

  // ---------------------------------------------------------------------------
  // 7. Standalone Hub Views (#structure-lab, #trace-it, #complexity-lab, #algo-arena, #graph-quest)
  // ---------------------------------------------------------------------------

  const TRACE_TEMPLATES = Object.freeze([
    {
      id: "dynamic_array",
      label: "DynamicArray (resize)",
      structureType: "dynamic_array",
      watchVar: "arr",
      code: [
        "class DynamicArray:",
        "    def __init__(self, capacity=2):",
        "        self._data = [None] * capacity",
        "        self._size = 0",
        "        self._capacity = capacity",
        "",
        "    def append(self, value):",
        "        if self._size == self._capacity:",
        "            new_cap = self._capacity * 2",
        "            new_data = [None] * new_cap",
        "            for i in range(self._size):",
        "                new_data[i] = self._data[i]",
        "            self._data = new_data",
        "            self._capacity = new_cap",
        "        self._data[self._size] = value",
        "        self._size += 1"
      ].join("\n"),
      driver: "arr = DynamicArray(2)\narr.append(10)\narr.append(20)\narr.append(30)\narr.append(40)\narr.append(50)"
    },
    {
      id: "linked_list",
      label: "LinkedList (pointers)",
      structureType: "linked_list",
      watchVar: "trail",
      code: [
        "class Node:",
        "    def __init__(self, value, next_node=None):",
        "        self.value = value",
        "        self.next = next_node",
        "",
        "class LinkedList:",
        "    def __init__(self):",
        "        self.head = None",
        "        self._size = 0",
        "",
        "    def prepend(self, value):",
        "        self.head = Node(value, self.head)",
        "        self._size += 1"
      ].join("\n"),
      driver: "trail = LinkedList()\ntrail.prepend('HOME')\ntrail.prepend('SCAN')\ntrail.prepend('GRIP')"
    },
    {
      id: "ring_buffer",
      label: "RingBuffer (wrap-around)",
      structureType: "ring_buffer",
      watchVar: "rb",
      code: [
        "class RingBuffer:",
        "    def __init__(self, capacity):",
        "        self._buf = [None] * capacity",
        "        self._cap = capacity",
        "        self._head = 0",
        "        self._tail = 0",
        "        self._size = 0",
        "",
        "    def enqueue(self, value):",
        "        self._buf[self._tail] = value",
        "        self._tail = (self._tail + 1) % self._cap",
        "        if self._size < self._cap:",
        "            self._size += 1",
        "        else:",
        "            self._head = (self._head + 1) % self._cap",
        "",
        "    def dequeue(self):",
        "        val = self._buf[self._head]",
        "        self._buf[self._head] = None",
        "        self._head = (self._head + 1) % self._cap",
        "        self._size -= 1",
        "        return val"
      ].join("\n"),
      driver: "rb = RingBuffer(3)\nrb.enqueue(10)\nrb.enqueue(20)\nrb.dequeue()\nrb.enqueue(30)\nrb.enqueue(40)"
    },
    {
      id: "recursion",
      label: "Recursion (call stack)",
      structureType: "recursion",
      watchVar: "",
      code: [
        "def factorial(n):",
        "    if n <= 1:",
        "        return 1",
        "    return n * factorial(n - 1)"
      ].join("\n"),
      driver: "result = factorial(4)"
    }
  ]);

  const COMPLEXITY_EXPERIMENTS = Object.freeze([
    {
      id: "list-vs-set",
      title: "list vs set lookup",
      desc: "Compare searching for the last element in a Python list (O(n)) vs a set (O(1)).",
      sizes: [20, 40, 80, 160, 320],
      seriesA: {
        label: "list lookup",
        color: "#dc2626",
        code: "def find_item(items, target):\n    return target in items\n",
        driverTemplate: "data = list(range(n))\nresult = find_item(data, n - 1)"
      },
      seriesB: {
        label: "set lookup",
        color: "#0f766e",
        code: "def find_item(items, target):\n    return target in items\n",
        driverTemplate: "data = set(range(n))\nresult = find_item(data, n - 1)"
      }
    },
    {
      id: "append-vs-insert0",
      title: "append() vs insert(0)",
      desc: "Compare building a list of n readings at the end (O(n)) vs inserting at index 0 (O(n^2)).",
      sizes: [20, 40, 80, 160],
      seriesA: {
        label: "list.insert(0)",
        color: "#dc2626",
        code: "def build_front(n):\n    buf = []\n    for i in range(n):\n        buf.insert(0, i)\n    return len(buf)\n",
        driverTemplate: "result = build_front(n)"
      },
      seriesB: {
        label: "list.append()",
        color: "#0f766e",
        code: "def build_back(n):\n    buf = []\n    for i in range(n):\n        buf.append(i)\n    return len(buf)\n",
        driverTemplate: "result = build_back(n)"
      }
    },
    {
      id: "pop0-vs-deque",
      title: "list.pop(0) vs deque.popleft()",
      desc: "Compare draining a queue of n jobs with list.pop(0) (O(n^2)) vs collections.deque.popleft() (O(n)).",
      sizes: [20, 40, 80, 160],
      seriesA: {
        label: "list.pop(0)",
        color: "#dc2626",
        code: "def drain_list(items):\n    total = 0\n    while items:\n        total += items.pop(0)\n    return total\n",
        driverTemplate: "q = list(range(n))\nresult = drain_list(q)"
      },
      seriesB: {
        label: "deque.popleft()",
        color: "#0f766e",
        code: "def drain_deque(q):\n    total = 0\n    while q:\n        total += q.popleft()\n    return total\n",
        driverTemplate: "from collections import deque\nq = deque(range(n))\nresult = drain_deque(q)"
      }
    }
  ]);

  function renderStructureLab(PQ) {
    const h = PQ.h;
    const items = getDsaItemsByType(["build_structure"]);
    const el = h("div.stack",
      h("div",
        h("div.eyebrow", "DSA · BUILD"),
        h("h1", "Structure Lab"),
        h("p.small.dim", "Build core data structures from scratch in Python, verify hidden edge cases, and inspect your real object in Trace It.")
      ),
      items.length
        ? h("div.grid2", items.map((it) => {
            const done = isSolved(it.id);
            const clsName = it.classContract && it.classContract.className ? it.classContract.className : (it.structureType || "Class");
            return h("div.card.stack",
              h("div.row",
                h("span.pill.blue", "Week " + (it.week || it.w || 1)),
                h("span.pill", clsName),
                done ? h("span.pill.ok", "Done") : null
              ),
              h("h3", it.title || it.id),
              h("p.small.dim", PQ.rich(it.prompt || it.task || "")),
              h("div.row",
                h("button.btn.sm", { type: "button", onclick: () => PQ.go("play-build-" + it.id) }, done ? "Practice again" : "Open Structure Lab")
              )
            );
          }))
        : h("div.card.stack",
            h("h3", "Structure Lab tasks load with DSA Weeks 1–4"),
            h("p.small.dim", "Use Sandbox or Trace It to prototype Python classes right now."),
            h("div.row",
              h("button.btn.blue", { type: "button", onclick: () => PQ.go("trace-it") }, "Open Trace It"),
              h("button.btn.plain", { type: "button", onclick: () => PQ.go("sandbox") }, "Open Sandbox")
            )
          )
    );
    return { el, crumbs: [["Structure Lab"]] };
  }

  function renderTraceIt(PQ) {
    const h = PQ.h, Py = PQ.Py;
    const items = getDsaItemsByType(["trace_structure"]);
    let destroyed = false, busy = false, traceHandle = null;
    let curTpl = TRACE_TEMPLATES[0];

    const typeSel = h("select.input", { "aria-label": "Structure type" },
      ["dynamic_array", "linked_list", "ring_buffer", "stack", "queue", "hash_table", "heap", "bst", "graph", "recursion"].map((t) =>
        h("option", { value: t, selected: t === curTpl.structureType }, t)
      )
    );
    const watchInput = h("input.input.mono", { type: "text", value: curTpl.watchVar, placeholder: "watch variable (e.g. arr)", "aria-label": "Variable to watch" });
    const codeEd = PQ.Editor({ value: curTpl.code, minLines: 10, label: "Python class or function code" });
    const drvEd = PQ.Editor({ value: curTpl.driver, minLines: 5, label: "Driver operations to trace" });
    const stageHost = h("div.card.stack.pq-dsa-trace-card");
    const status = h("span.small.dim", { role: "status", "aria-live": "polite" });

    const runSandboxTrace = async () => {
      if (busy) return;
      busy = true;
      status.textContent = "Tracing real Python execution…";
      try {
        const res = await Py.traceStructure(codeEd.get(), drvEd.get(), watchInput.value.trim(), typeSel.value, 50);
        if (destroyed) return;
        if (traceHandle && traceHandle.destroy) traceHandle.destroy();
        traceHandle = mountTracePlayer(stageHost, res);
        status.textContent = res && res.error
          ? ("Error: " + (res.error.type || "Error"))
          : (`Captured ${(res && res.steps ? res.steps.length : 0)} real object step(s).`);
      } catch (e) {
        if (!destroyed) status.textContent = (e && e.message) || "Trace failed.";
      }
      busy = false;
    };

    const traceBtn = h("button.btn.blue", { type: "button", data: { pqTraceRun: "true" }, onclick: runSandboxTrace }, "Trace my code");

    const tplRow = h("div.row", { style: { gap: "6px", flexWrap: "wrap" } },
      TRACE_TEMPLATES.map((tpl) => h("button.btn.plain.sm", {
        type: "button",
        onclick: () => {
          curTpl = tpl;
          typeSel.value = tpl.structureType;
          watchInput.value = tpl.watchVar;
          codeEd.set(tpl.code);
          drvEd.set(tpl.driver);
          runSandboxTrace();
        }
      }, tpl.label))
    );

    const missionsSection = items.length
      ? h("div.stack",
          h("div.eyebrow", "DSA Week Trace Missions"),
          h("div.grid2", items.map((it) => {
            const done = isSolved(it.id);
            return h("div.card.stack",
              h("div.row", h("span.pill.blue", "Week " + (it.week || it.w || 1)), h("span.pill", it.structureType || "trace"), done ? h("span.pill.ok", "Done") : null),
              h("h3", it.title || it.id),
              h("p.small.dim", PQ.rich(it.prompt || it.q || "")),
              h("div.row", h("button.btn.sm", { type: "button", onclick: () => PQ.go("play-trace-" + it.id) }, done ? "Review trace" : "Open Trace Mission"))
            );
          }))
        )
      : null;

    const el = h("div.stack",
      h("div",
        h("div.eyebrow", "DSA · WATCH"),
        h("h1", "Trace It"),
        h("p.small.dim", "Step through real Python object state after every operation. Break a pointer on purpose to see the broken link or cycle live.")
      ),
      h("div.card.stack",
        h("div.eyebrow", "Trace My Code · Live Python Visualizer"),
        tplRow,
        h("div.row", { style: { gap: "8px", flexWrap: "wrap" } },
          h("label.small.dim", "Structure ", typeSel),
          h("label.small.dim", "Watch var ", watchInput),
          traceBtn,
          status
        ),
        stageHost,
        h("div.grid2",
          h("div.stack", h("div.eyebrow", "Class / Function code"), codeEd.el),
          h("div.stack", h("div.eyebrow", "Driver steps"), drvEd.el)
        )
      ),
      missionsSection
    );

    setTimeout(() => { if (!destroyed) runSandboxTrace(); }, 25);

    return {
      el,
      crumbs: [["Trace It"]],
      destroy: () => {
        destroyed = true;
        if (traceHandle && traceHandle.destroy) traceHandle.destroy();
        if (codeEd.destroy) codeEd.destroy();
        if (drvEd.destroy) drvEd.destroy();
      }
    };
  }

  function renderComplexityLab(PQ) {
    const h = PQ.h, Py = PQ.Py;
    const items = getDsaItemsByType(["measure_ops"]);
    let destroyed = false, busy = false;
    let activeExp = COMPLEXITY_EXPERIMENTS[0];

    const chartHost = h("div.card.flat.stack");
    const tableHost = h("div.scroll-x");
    const status = h("span.small.dim", { role: "status", "aria-live": "polite" });

    async function runExperiment(exp) {
      if (busy) return;
      activeExp = exp;
      busy = true;
      status.textContent = "Running exact count_ops comparison…";
      try {
        const resA = await Py.measureOps(exp.seriesA.code, exp.seriesA.driverTemplate, exp.sizes);
        if (destroyed) return;
        const resB = await Py.measureOps(exp.seriesB.code, exp.seriesB.driverTemplate, exp.sizes);
        if (destroyed) return;
        chartHost.replaceChildren(
          h("div.eyebrow", exp.title + " · Exact count_ops"),
          h("p.small.dim", exp.desc),
          renderOpsChartSVG([
            { label: exp.seriesA.label, color: exp.seriesA.color, points: resA.points || [] },
            { label: exp.seriesB.label, color: exp.seriesB.color, points: resB.points || [] }
          ])
        );
        tableHost.replaceChildren(
          h("table.tbl",
            h("thead", h("tr", h("th", "n"), h("th", exp.seriesA.label + " (ops)"), h("th", exp.seriesB.label + " (ops)"), h("th", "ratio A/B"))),
            h("tbody", exp.sizes.map((nv, i) => {
              const pa = (resA.points || [])[i];
              const pb = (resB.points || [])[i];
              const ratio = (pa && pb && pb.ops > 0) ? ((pa.ops / pb.ops).toFixed(1) + "×") : "—";
              return h("tr",
                h("td.mono", String(nv)),
                h("td.mono", pa ? String(pa.ops) : "—"),
                h("td.mono", pb ? String(pb.ops) : "—"),
                h("td.mono", ratio)
              );
            }))
          )
        );
        status.textContent = "Exact operation counts ready.";
      } catch (e) {
        if (!destroyed) status.textContent = (e && e.message) || "Comparison failed.";
      }
      busy = false;
    }

    const expRow = h("div.row", { style: { gap: "6px", flexWrap: "wrap" } },
      COMPLEXITY_EXPERIMENTS.map((exp) => h("button.btn.plain.sm", {
        type: "button",
        onclick: () => runExperiment(exp)
      }, exp.title))
    );

    const missionsSection = items.length
      ? h("div.stack",
          h("div.eyebrow", "DSA Week Complexity Challenges"),
          h("div.grid2", items.map((it) => {
            const done = isSolved(it.id);
            return h("div.card.stack",
              h("div.row",
                h("span.pill.blue", "Week " + (it.week || it.w || 1)),
                it.opBudget ? h("span.pill.warn", "Op budget") : h("span.pill", "Big-O"),
                done ? h("span.pill.ok", "Done") : null
              ),
              h("h3", it.title || it.id),
              h("p.small.dim", PQ.rich(it.prompt || it.task || "")),
              h("div.row", h("button.btn.sm", { type: "button", onclick: () => PQ.go("play-measure-" + it.id) }, done ? "Measure again" : "Open Challenge"))
            );
          }))
        )
      : null;

    const el = h("div.stack",
      h("div",
        h("div.eyebrow", "DSA · MEASURE"),
        h("h1", "Complexity Lab"),
        h("p.small.dim", "Count exact Python operations across input sizes n, plot growth curves, and test Big-O predictions without wall-clock noise.")
      ),
      h("div.card.stack",
        h("div.eyebrow", "Live count_ops Explorer"),
        h("div.row", expRow, status),
        chartHost,
        tableHost
      ),
      missionsSection
    );

    setTimeout(() => { if (!destroyed) runExperiment(activeExp); }, 25);

    return {
      el,
      crumbs: [["Complexity Lab"]],
      destroy: () => { destroyed = true; }
    };
  }

  function renderAlgoArena(PQ) {
    const h = PQ.h;
    const mountHost = h("div.pq-dsa-arena-host", { data: { pqAlgoArenaHost: "true" } });
    let arenaHandle = null;

    if (globalThis.PQDsaArena && typeof PQDsaArena.mount === "function") {
      try {
        arenaHandle = PQDsaArena.mount(mountHost, {
          courseId: "dsa",
          navigate: (hash) => PQ.go(hash),
          h: PQ.h
        });
      } catch (e) {
        mountHost.replaceChildren(h("div.note.bad", "Algorithm Arena failed to initialize: " + ((e && e.message) || e)));
      }
    } else {
      mountHost.replaceChildren(
        h("div.card.stack",
          h("div.eyebrow", "DSA · Algorithm Arena"),
          h("h2", "Algorithm Arena"),
          h("p.small.dim", "Interactive Sorting Arena, Stack/Queue Command Centre, Hash Depot, and BST Sandbox are loading with the DSA pack."),
          h("div.row", h("button.btn.plain", { type: "button", onclick: () => PQ.go("home") }, "Back to DSA Campaign"))
        )
      );
    }

    return {
      el: mountHost,
      crumbs: [["Algorithm Arena"]],
      destroy: () => {
        if (arenaHandle && typeof arenaHandle.destroy === "function") {
          try { arenaHandle.destroy(); } catch {}
        }
      }
    };
  }

  function renderGraphQuest(PQ) {
    const h = PQ.h;
    const el = h("div.stack",
      h("div",
        h("div.eyebrow", "DSA · Graphs & Grids"),
        h("h1", "Graph Quest"),
        h("p.small.dim", "Opens in Week 12 — Graphs (BFS/DFS) & Week 13 Grid Paths")
      ),
      h("div.card.stack",
        h("div.row", h("span.pill.blue", "Opens in Week 12")),
        h("h2", "Opens in Week 12 — Graphs (BFS/DFS) & Week 13 Grid Paths"),
        h("p.small", "Graph Quest unlocks interactive network and occupancy-grid pathfinding once linear structures, trees, and queues are complete."),
        h("div.grid2",
          h("div.card.flat.stack",
            h("div.eyebrow", "Week 12 · Graphs"),
            h("h3", "Adjacency Lists, BFS & DFS"),
            h("p.small.dim", "Compare adjacency lists vs matrices, watch queue/stack frontiers expand, and detect connected components in sensor networks.")
          ),
          h("div.card.flat.stack",
            h("div.eyebrow", "Week 13 · Grid Paths"),
            h("h3", "Robot Occupancy-Grid BFS"),
            h("p.small.dim", "Find shortest unweighted obstacle-free paths with BFS and parent pointers. Weighted shortest paths are covered later in Algorithm Analysis (AA).")
          )
        ),
        h("div.row",
          h("button.btn.blue", { type: "button", onclick: () => PQ.go("algo-arena") }, "Open Algorithm Arena"),
          h("button.btn.plain", { type: "button", onclick: () => PQ.go("home") }, "Back to DSA Campaign")
        )
      )
    );
    return { el, crumbs: [["Graph Quest"]] };
  }

  function registerRoutes(addRoute, PQ) {
    const register = typeof addRoute === "function"
      ? addRoute
      : (PQ && typeof PQ.packRoute === "function" ? PQ.packRoute.bind(PQ) : null);
    if (!register || !PQ) return;

    register(/^structure-lab$/, "structure-lab", () => renderStructureLab(PQ));
    register(/^trace-it$/, "trace-it", () => renderTraceIt(PQ));
    register(/^complexity-lab$/, "complexity-lab", () => renderComplexityLab(PQ));
    register(/^algo-arena$/, "algo-arena", () => renderAlgoArena(PQ));
    register(/^graph-quest$/, "graph-quest", () => renderGraphQuest(PQ));
  }

  // ---------------------------------------------------------------------------
  // Frozen, Non-Writable Public Export (`window.PQDsaLabs`)
  // ---------------------------------------------------------------------------

  const api = Object.freeze({
    GROWTH_CLASSES,
    TRACE_TEMPLATES,
    COMPLEXITY_EXPERIMENTS,
    renderStructureSVG,
    renderOpsChartSVG,
    mountTracePlayer,
    BuildStructureTask,
    TraceStructureTask,
    MeasureOpsTask,
    renderStructureLab,
    renderTraceIt,
    renderComplexityLab,
    renderAlgoArena,
    renderGraphQuest,
    registerRoutes
  });

  try {
    Object.defineProperty(globalThis, "PQDsaLabs", {
      value: api,
      writable: false,
      configurable: false,
      enumerable: true
    });
  } catch {
    globalThis.PQDsaLabs = api;
  }
})();
