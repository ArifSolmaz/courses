/* ==========================================================================
   DSA Week 6 Game — "Rewire It" (Pointer Assignment Order Puzzle)
   Mechanic IS pointer rewiring order:
   - Level 1 (Untimed): Insert new_node at head
   - Level 2: Insert new_node after cur without orphaning the tail
   - Level 3: Delete head then delete middle node without losing nodes
   Clicking wrong assignment order visibly orphans nodes as "✕ Lost"
   on the shared DSAViz LinkedListView and deducts a star (3 mistakes = loss).
   ========================================================================== */
(function (global) {
  "use strict";

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function starsText(s) {
    if (s <= 0) return "☆☆☆ (0/3)";
    var out = "";
    for (var k = 0; k < 3; k++) out += k < s ? "★" : "☆";
    return out + " (" + s + "/3)";
  }

  function mountAll() {
    if (!global.DSAGame || !global.DSAViz) return;
    var host = document.querySelector('[data-game="w6-rewire-it"]');
    if (!host) return;

    global.DSAGame.mount(host, {
      week: 6,
      id: "w6-rewire-it",
      title: 'Game · "Rewire It" (Pointer Order Without Orphaned Nodes)',
      levels: [1, 2, 3],
      renderLevel: function (stage, levelNum, onWin) {
        stage.innerHTML = "";
        var stars = 3;
        var mistakes = 0;
        var done = false;
        var lost = false;

        var hdrRow = el("div", "viz-head");
        var titleEl = el("p", "", "");
        titleEl.style.fontWeight = "700";
        titleEl.style.margin = "0";
        var starChip = el("span", "chip chip-accent", "Stars: " + starsText(stars));
        hdrRow.append(titleEl, starChip);
        stage.appendChild(hdrRow);

        var descEl = el("p", "");
        stage.appendChild(descEl);

        var statusEl = el("p", "viz-stat", "");
        stage.appendChild(statusEl);

        var svgWrap = el("div", "viz-stage");
        svgWrap.style.margin = "0.65rem 0";
        var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("viewBox", "0 0 650 215");
        svgWrap.appendChild(svg);
        stage.appendChild(svgWrap);
        var llView = global.DSAViz.createLinkedListView(svg, { x: 28, y: 112, spacingX: 104 });

        var actionRow = el("div", "btn-row");
        stage.appendChild(actionRow);

        var fb = el("div", "q-fb");
        fb.hidden = true;
        stage.appendChild(fb);

        function showFb(ok, msg) {
          fb.hidden = false;
          fb.className = "q-fb " + (ok ? "ok" : "bad");
          fb.textContent = msg;
        }

        function buildState(stepMode) {
          if (levelNum === 1) {
            if (stepMode === "orphan") {
              return {
                nodes: [
                  { id: "new", val: 99, nextId: null, pointToNone: true, x: 42, y: 112, role: "move" },
                  { id: "a", val: 10, nextId: "b", lost: true, x: 156, y: 145 },
                  { id: "b", val: 25, nextId: "c", lost: true, x: 270, y: 145 },
                  { id: "c", val: 40, nextId: null, lost: true, x: 384, y: 145 }
                ],
                pointers: { head: "new", new_node: "new" }
              };
            }
            if (stepMode === "step1") {
              return {
                nodes: [
                  { id: "new", val: 99, nextId: "a", x: 42, y: 36, role: "move" },
                  { id: "a", val: 10, nextId: "b", role: "active" },
                  { id: "b", val: 25, nextId: "c" },
                  { id: "c", val: 40, nextId: null, pointToNone: true }
                ],
                pointers: { head: "a", new_node: "new" }
              };
            }
            if (stepMode === "win") {
              return {
                nodes: [
                  { id: "new", val: 99, nextId: "a", role: "done" },
                  { id: "a", val: 10, nextId: "b", role: "done" },
                  { id: "b", val: 25, nextId: "c", role: "done" },
                  { id: "c", val: 40, nextId: null, pointToNone: true, role: "done" }
                ],
                pointers: { head: "new" }
              };
            }
            return {
              nodes: [
                { id: "a", val: 10, nextId: "b", role: "active" },
                { id: "b", val: 25, nextId: "c" },
                { id: "c", val: 40, nextId: null, pointToNone: true },
                { id: "new", val: 99, nextId: null, x: 42, y: 36, role: "move" }
              ],
              pointers: { head: "a", new_node: "new" }
            };
          }

          if (levelNum === 2) {
            if (stepMode === "orphan") {
              return {
                nodes: [
                  { id: "a", val: 10, nextId: "b" },
                  { id: "b", val: 25, nextId: "new", role: "compare" },
                  { id: "new", val: 33, nextId: null, pointToNone: true, x: 245, y: 36, role: "move" },
                  { id: "c", val: 40, nextId: "d", lost: true, x: 270, y: 150 },
                  { id: "d", val: 55, nextId: null, lost: true, x: 384, y: 150 }
                ],
                pointers: { head: "a", cur: "b", new_node: "new" }
              };
            }
            if (stepMode === "step1") {
              return {
                nodes: [
                  { id: "a", val: 10, nextId: "b" },
                  { id: "b", val: 25, nextId: "c", role: "compare" },
                  { id: "c", val: 40, nextId: "d" },
                  { id: "d", val: 55, nextId: null, pointToNone: true },
                  { id: "new", val: 33, nextId: "c", x: 185, y: 36, role: "move" }
                ],
                pointers: { head: "a", cur: "b", new_node: "new" }
              };
            }
            if (stepMode === "win") {
              return {
                nodes: [
                  { id: "a", val: 10, nextId: "b", role: "done" },
                  { id: "b", val: 25, nextId: "new", role: "done" },
                  { id: "new", val: 33, nextId: "c", role: "done" },
                  { id: "c", val: 40, nextId: "d", role: "done" },
                  { id: "d", val: 55, nextId: null, pointToNone: true, role: "done" }
                ],
                pointers: { head: "a" }
              };
            }
            return {
              nodes: [
                { id: "a", val: 10, nextId: "b" },
                { id: "b", val: 25, nextId: "c", role: "compare" },
                { id: "c", val: 40, nextId: "d" },
                { id: "d", val: 55, nextId: null, pointToNone: true },
                { id: "new", val: 33, nextId: null, x: 185, y: 36, role: "move" }
              ],
              pointers: { head: "a", cur: "b", new_node: "new" }
            };
          }

          // Level 3: delete head (10), then delete middle (30 after prev=20)
          if (stepMode === "orphan") {
            return {
              nodes: [
                { id: "a", val: 10, nextId: "b", lost: true, x: 42, y: 150 },
                { id: "b", val: 20, nextId: "c", lost: true, x: 156, y: 150 },
                { id: "c", val: 30, nextId: "d", lost: true, x: 270, y: 150 },
                { id: "d", val: 40, nextId: null, lost: true, x: 384, y: 150 }
              ],
              pointers: { head: null }
            };
          }
          if (stepMode === "step1") {
            return {
              nodes: [
                { id: "b", val: 20, nextId: "c", role: "pivot" },
                { id: "c", val: 30, nextId: "d", role: "compare" },
                { id: "d", val: 40, nextId: null, pointToNone: true }
              ],
              pointers: { head: "b", prev: "b", cur: "c" }
            };
          }
          if (stepMode === "win") {
            return {
              nodes: [
                { id: "b", val: 20, nextId: "d", role: "done" },
                { id: "d", val: 40, nextId: null, pointToNone: true, role: "done" }
              ],
              pointers: { head: "b" }
            };
          }
          return {
            nodes: [
              { id: "a", val: 10, nextId: "b", role: "active" },
              { id: "b", val: 20, nextId: "c", role: "pivot" },
              { id: "c", val: 30, nextId: "d", role: "compare" },
              { id: "d", val: 40, nextId: null, pointToNone: true }
            ],
            pointers: { head: "a", prev: "b", cur: "c" }
          };
        }

        var stepIdx = 0;

        function penalize(reason, showOrphan) {
          mistakes += 1;
          stars = Math.max(0, 3 - mistakes);
          starChip.textContent = "Stars: " + starsText(stars);
          if (showOrphan) llView.update(buildState("orphan"));
          if (stars === 0) {
            lost = true;
            showFb(false, reason + " — 0 stars remaining! Level failed; click Reset Level.");
            renderButtons();
          } else {
            showFb(false, reason + " (" + stars + " star" + (stars === 1 ? "" : "s") + " left)");
          }
        }

        var LEVEL_CFG = {
          1: {
            title: "Level 1 (Untimed) · Insert Waypoint 99 at Head",
            desc: "Wire new_node (99) as the new first waypoint before [10 -> 25 -> 40] without losing node 10!",
            choices: [
              { id: "l1-save", label: "new_node.next = head", expectStep: 0 },
              { id: "l1-head", label: "head = new_node", expectStep: 1 }
            ],
            wrongMsg: function (cid) {
              return cid === "l1-head"
                ? "✕ Orphaned [10 -> 25 -> 40]! Moving head = new_node BEFORE setting new_node.next drops the entire chain!"
                : "new_node.next is already wired to 10; now update head = new_node.";
            }
          },
          2: {
            title: "Level 2 · Insert Waypoint 33 After cur (25)",
            desc: "Splice new_node (33) between cur (25) and 40 without losing [40 -> 55]!",
            choices: [
              { id: "l2-cur", label: "cur.next = new_node", expectStep: 1 },
              { id: "l2-save", label: "new_node.next = cur.next", expectStep: 0 },
              { id: "l2-bad", label: "head = new_node", expectStep: -1 }
            ],
            wrongMsg: function (cid) {
              if (cid === "l2-cur") return "✕ Orphaned [40 -> 55]! Overwriting cur.next first cuts off the rest of the route!";
              if (cid === "l2-bad") return "✕ Orphaned [10 -> 25 -> ...]! Never overwrite head when inserting in the middle!";
              return "new_node.next is already saved; now point cur.next = new_node.";
            }
          },
          3: {
            title: "Level 3 · Delete Head (10), Then Bypass cur (30)",
            desc: "Step 1: remove waypoint 10 from head. Step 2: unlink middle waypoint 30 (using prev=20, cur=30) so [20 -> 40] survives!",
            choices: [
              { id: "l3-delmid", label: "prev.next = cur.next", expectStep: 1 },
              { id: "l3-delhead", label: "head = head.next", expectStep: 0 },
              { id: "l3-null", label: "head = None", expectStep: -1 },
              { id: "l3-cut", label: "prev.next = None", expectStep: -1 }
            ],
            wrongMsg: function (cid) {
              if (cid === "l3-null") return "✕ head = None drops ALL waypoints in the path!";
              if (cid === "l3-cut") return "✕ prev.next = None cuts off 40 too instead of skipping only 30!";
              if (stepIdx === 0 && cid === "l3-delmid") return "Remove head (10) first before removing 30!";
              return "Head (10) is already removed; now bypass 30 with prev.next = cur.next.";
            }
          }
        };

        var cfg = LEVEL_CFG[levelNum];
        titleEl.textContent = cfg.title;
        descEl.textContent = cfg.desc;

        function resetState() {
          stepIdx = 0;
          stars = 3;
          mistakes = 0;
          done = false;
          lost = false;
          starChip.textContent = "Stars: " + starsText(stars);
          fb.hidden = true;
          llView.update(buildState("start"));
          statusEl.textContent = "Step 1 of 2: choose the first safe pointer assignment.";
          renderButtons();
        }

        function renderButtons() {
          actionRow.innerHTML = "";
          if (!done && !lost) {
            cfg.choices.forEach(function (ch) {
              var b = el("button", "btn btn-secondary", ch.label);
              b.type = "button";
              b.setAttribute("data-action", ch.id);
              b.addEventListener("click", function () {
                if (done || lost) return;
                if (ch.expectStep !== stepIdx) {
                  var isOrphanMistake = ch.expectStep === -1 || (ch.expectStep > stepIdx);
                  penalize(cfg.wrongMsg(ch.id), isOrphanMistake);
                  return;
                }
                stepIdx += 1;
                if (stepIdx === 1) {
                  llView.update(buildState("step1"));
                  statusEl.textContent = "Step 2 of 2: complete the second assignment.";
                  showFb(true, "Good! Pointer " + ch.label + " preserved all downstream waypoints.");
                } else {
                  done = true;
                  llView.update(buildState("win"));
                  statusEl.textContent = "Solved cleanly with zero orphaned nodes!";
                  showFb(true, "Level " + levelNum + " complete! Zero lost waypoints (" + stars + "/3 stars).");
                  onWin(stars);
                  renderButtons();
                }
              });
              actionRow.appendChild(b);
            });
          }
          var bReset = el("button", "btn btn-ghost", "↺ Reset Level");
          bReset.type = "button";
          bReset.addEventListener("click", resetState);
          actionRow.appendChild(bReset);
        }

        resetState();
      }
    });
  }

  if (typeof global.document !== "undefined") {
    global.document.addEventListener("DOMContentLoaded", mountAll);
  }
})(typeof window !== "undefined" ? window : globalThis);
