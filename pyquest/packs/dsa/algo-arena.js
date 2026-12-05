// PyQuest Platform — DSA Algorithm Arena (4 Interactive Visual Labs)
// Self-contained modular pack exporting frozen non-writable window.PQDsaArena.
// PUBLIC REPOSITORY FILE: ZERO answers, solutions, hidden tests, or class codes.
(() => {
  "use strict";

  const STYLE_ID = "pq-dsa-arena-style";
  const DEAD = "__DEL__";
  const HASH_SIZE = 11;
  const BST_MAX_NODES = 15;

  const LABS = Object.freeze([
    Object.freeze({
      id: "sorting-arena",
      shortTitle: "Sorting Arena",
      title: "Sorting Arena",
      week: 7,
      weekLabel: "Week 7",
      summary: "Race two sorting algorithms on identical sensor data and count comparisons and writes."
    }),
    Object.freeze({
      id: "stack-queue-command",
      shortTitle: "Stack / Queue",
      title: "Stack & Queue Command Centre",
      week: 4,
      weekLabel: "Week 4",
      summary: "Compare a LIFO Stack, a FIFO Queue, and a fixed-capacity Ring Buffer side by side."
    }),
    Object.freeze({
      id: "hash-depot",
      shortTitle: "Hash Depot",
      title: "Hash Depot (Linear Probing)",
      week: 8,
      weekLabel: "Week 8",
      summary: "Trace key % 11 home slots, linear probe chains, collisions, load factor, and DEL tombstones."
    }),
    Object.freeze({
      id: "bst-sandbox",
      shortTitle: "BST Sandbox",
      title: "BST Sandbox",
      week: 11,
      weekLabel: "Week 11",
      summary: "Compare balanced vs sorted insertion sequence and measure tree height, depth, and comparisons."
    })
  ]);

  const LAB_ALIASES = Object.freeze({
    "sorting-arena": "sorting-arena",
    sorting: "sorting-arena",
    sort: "sorting-arena",
    "stack-queue-command": "stack-queue-command",
    "stack-queue": "stack-queue-command",
    commands: "stack-queue-command",
    "ring-buffer": "stack-queue-command",
    "hash-depot": "hash-depot",
    hash: "hash-depot",
    depot: "hash-depot",
    "bst-sandbox": "bst-sandbox",
    bst: "bst-sandbox",
    tree: "bst-sandbox"
  });

  function resolveLabId(raw) {
    const key = String(raw || "").trim().toLowerCase();
    return LAB_ALIASES[key] || "sorting-arena";
  }

  // ---------------------------------------------------------------------------
  // Scoped Stylesheet (idempotent, strictly .pq-aa-* scoped)
  // ---------------------------------------------------------------------------

  const ARENA_CSS = `
.pq-aa-root {
  --aa-accent: var(--pq-course-accent, var(--accent, var(--blue, #6d28d9)));
  --aa-accent-fg: var(--aa-accent);
  --aa-accent-ink: #ffffff;
  --aa-accent-soft: color-mix(in srgb, var(--aa-accent) 14%, var(--card, #ffffff));
  --aa-card: var(--card, #ffffff);
  --aa-bg: var(--paper, var(--bg, #eef1f9));
  --aa-sunk: var(--sunk, #e2e7f4);
  --aa-ink: var(--ink, #17203b);
  --aa-ink2: var(--ink-2, var(--ink2, #55608a));
  --aa-line: var(--line, #cbd3e9);
  --aa-edge: var(--edge, #17203b);
  --aa-ok: var(--ok, #157a54);
  --aa-ok-soft: var(--ok-soft, #d9f2e6);
  --aa-bad: var(--bad, #c7362f);
  --aa-bad-soft: var(--bad-soft, #fbe2e0);
  --aa-warn: var(--warn, #a85f0d);
  --aa-warn-soft: var(--warn-soft, #fbebd3);
  --aa-yolk: var(--yolk, #f6c63c);
  --aa-yolk-ink: var(--yolk-ink, #2e2300);
  --aa-mono: var(--f-mono, var(--mono, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace));
  --aa-display: var(--f-display, system-ui, -apple-system, "Segoe UI", sans-serif);
  --aa-body: var(--f-body, system-ui, -apple-system, "Segoe UI", sans-serif);
  color: var(--aa-ink);
  font-family: var(--aa-body);
  display: flex;
  flex-direction: column;
  gap: 16px;
}
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) .pq-aa-root {
    --aa-accent-fg: color-mix(in srgb, var(--aa-accent) 42%, #ffffff);
  }
}
:root[data-theme="dark"] .pq-aa-root {
  --aa-accent-fg: color-mix(in srgb, var(--aa-accent) 42%, #ffffff);
}
.pq-aa-root *, .pq-aa-root *::before, .pq-aa-root *::after {
  box-sizing: border-box;
}
.pq-aa-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 12px;
  flex-wrap: wrap;
}
.pq-aa-eyebrow {
  font-family: var(--aa-display);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--aa-ink2);
  margin: 0 0 4px;
}
.pq-aa-title {
  font-family: var(--aa-display);
  font-size: 28px;
  font-weight: 750;
  line-height: 1.15;
  margin: 0;
}
.pq-aa-sub {
  margin: 6px 0 0;
  color: var(--aa-ink2);
  font-size: 15px;
  max-width: 72ch;
}
.pq-aa-nav-links {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}
.pq-aa-tabs {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
}
.pq-aa-tab {
  appearance: none;
  border: 2px solid var(--aa-line);
  background: var(--aa-card);
  color: var(--aa-ink);
  border-radius: 6px;
  padding: 10px 12px;
  text-align: left;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 3px;
  transition: border-color 0.12s ease, background-color 0.12s ease;
}
.pq-aa-tab:hover {
  border-color: var(--aa-accent);
  background: var(--aa-sunk);
}
.pq-aa-tab[aria-selected="true"] {
  border-color: var(--aa-accent);
  background: var(--aa-accent-soft);
  box-shadow: inset 0 0 0 1px var(--aa-accent);
}
.pq-aa-tab-week {
  font-family: var(--aa-mono);
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--aa-accent-fg);
}
.pq-aa-tab-name {
  font-family: var(--aa-display);
  font-size: 15px;
  font-weight: 700;
  line-height: 1.2;
}
.pq-aa-card {
  background: var(--aa-card);
  border: 2px solid var(--aa-line);
  border-radius: 6px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-width: 0;
}
.pq-aa-lab-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  flex-wrap: wrap;
}
.pq-aa-lab-title {
  font-family: var(--aa-display);
  font-size: 20px;
  font-weight: 750;
  margin: 0;
}
.pq-aa-lab-desc {
  margin: 4px 0 0;
  font-size: 14px;
  color: var(--aa-ink2);
}
.pq-aa-toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
  padding: 10px 12px;
  background: var(--aa-sunk);
  border: 1px solid var(--aa-line);
  border-radius: 6px;
}
.pq-aa-group {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}
.pq-aa-label {
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--aa-ink2);
}
.pq-aa-btn {
  appearance: none;
  border: 2px solid var(--aa-line);
  background: var(--aa-card);
  color: var(--aa-ink);
  font-family: var(--aa-display);
  font-size: 13px;
  font-weight: 700;
  padding: 6px 11px;
  border-radius: 4px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  line-height: 1.2;
}
.pq-aa-btn:hover:not(:disabled) {
  border-color: var(--aa-accent);
  background: var(--aa-accent-soft);
}
.pq-aa-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
.pq-aa-btn-primary {
  background: var(--aa-accent);
  color: var(--aa-accent-ink);
  border-color: var(--aa-edge);
  box-shadow: 0 2px 0 var(--aa-edge);
}
.pq-aa-btn-primary:hover:not(:disabled) {
  background: var(--aa-accent);
  filter: brightness(1.08);
  border-color: var(--aa-edge);
}
.pq-aa-btn-yolk {
  background: var(--aa-yolk);
  color: var(--aa-yolk-ink);
  border-color: var(--aa-edge);
  box-shadow: 0 2px 0 var(--aa-edge);
}
.pq-aa-btn-yolk:hover:not(:disabled) {
  background: var(--aa-yolk);
  filter: brightness(1.05);
  border-color: var(--aa-edge);
}
.pq-aa-btn-warn {
  background: var(--aa-warn-soft);
  color: var(--aa-warn);
  border-color: var(--aa-warn);
}
.pq-aa-btn-bad {
  background: var(--aa-bad-soft);
  color: var(--aa-bad);
  border-color: var(--aa-bad);
}
.pq-aa-btn[aria-pressed="true"] {
  background: var(--aa-accent);
  color: var(--aa-accent-ink);
  border-color: var(--aa-accent);
}
.pq-aa-select, .pq-aa-input {
  border: 2px solid var(--aa-line);
  background: var(--aa-card);
  color: var(--aa-ink);
  border-radius: 4px;
  padding: 5px 9px;
  font-size: 14px;
  font-family: var(--aa-body);
}
.pq-aa-input-num {
  width: 88px;
  font-family: var(--aa-mono);
  font-weight: 700;
}
.pq-aa-range {
  width: 110px;
  accent-color: var(--aa-accent);
}
.pq-aa-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 700;
  font-family: var(--aa-mono);
  background: var(--aa-sunk);
  color: var(--aa-ink2);
  border: 1px solid var(--aa-line);
  white-space: nowrap;
}
.pq-aa-pill-ok { background: var(--aa-ok-soft); color: var(--aa-ok); border-color: transparent; }
.pq-aa-pill-bad { background: var(--aa-bad-soft); color: var(--aa-bad); border-color: transparent; }
.pq-aa-pill-warn { background: var(--aa-warn-soft); color: var(--aa-warn); border-color: transparent; }
.pq-aa-pill-accent { background: var(--aa-accent-soft); color: var(--aa-accent-fg); border-color: transparent; }
.pq-aa-banner {
  border-left: 4px solid var(--aa-accent);
  background: var(--aa-accent-soft);
  padding: 10px 12px;
  border-radius: 0 6px 6px 0;
  font-size: 14px;
  line-height: 1.45;
}
.pq-aa-banner-ok { border-color: var(--aa-ok); background: var(--aa-ok-soft); }
.pq-aa-banner-warn { border-color: var(--aa-warn); background: var(--aa-warn-soft); }
.pq-aa-banner-bad { border-color: var(--aa-bad); background: var(--aa-bad-soft); }
.pq-aa-metrics {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 8px;
}
.pq-aa-metric {
  background: var(--aa-sunk);
  border: 1px solid var(--aa-line);
  border-radius: 5px;
  padding: 8px 10px;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.pq-aa-metric-k {
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--aa-ink2);
}
.pq-aa-metric-v {
  font-family: var(--aa-mono);
  font-size: 20px;
  font-weight: 750;
  font-variant-numeric: tabular-nums;
  line-height: 1.15;
}
.pq-aa-metric-s {
  font-size: 11px;
  color: var(--aa-ink2);
}
.pq-aa-footnote {
  font-size: 12px;
  color: var(--aa-ink2);
  margin: 0;
}

/* Lab 1: Sorting Arena */
.pq-aa-race-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}
.pq-aa-lane {
  border: 2px solid var(--aa-line);
  border-radius: 6px;
  padding: 12px;
  background: var(--aa-card);
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
}
.pq-aa-lane-win {
  border-color: var(--aa-ok);
}
.pq-aa-lane-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.pq-aa-lane-stats {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 6px;
}
.pq-aa-stat-box {
  background: var(--aa-sunk);
  border: 1px solid var(--aa-line);
  border-radius: 4px;
  padding: 6px 8px;
  display: flex;
  flex-direction: column;
}
.pq-aa-stat-box span {
  font-size: 11px;
  color: var(--aa-ink2);
  text-transform: uppercase;
  letter-spacing: 0.04em;
}
.pq-aa-stat-box strong {
  font-family: var(--aa-mono);
  font-size: 18px;
  font-variant-numeric: tabular-nums;
}
.pq-aa-bars {
  height: 190px;
  display: flex;
  align-items: flex-end;
  gap: 2px;
  padding: 10px 8px 6px;
  background: var(--aa-bg);
  border: 1px solid var(--aa-line);
  border-radius: 5px;
  position: relative;
}
.pq-aa-bar-col {
  flex: 1 1 0;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  align-items: center;
  gap: 2px;
  min-width: 0;
}
.pq-aa-bar-col-range {
  background: color-mix(in srgb, var(--aa-accent) 9%, transparent);
  border-radius: 3px;
}
.pq-aa-bar-fill {
  width: 100%;
  min-height: 4px;
  border-radius: 3px 3px 0 0;
  background: color-mix(in srgb, var(--aa-accent) 62%, var(--aa-ink2));
  transition: height 0.06s linear, background-color 0.08s linear;
}
.pq-aa-bar-active {
  background: var(--aa-yolk);
  box-shadow: inset 0 0 0 1px var(--aa-edge);
}
.pq-aa-bar-written {
  background: var(--aa-accent);
  box-shadow: inset 0 0 0 1px var(--aa-edge);
}
.pq-aa-bar-sorted {
  background: var(--aa-ok);
}
.pq-aa-bar-lbl {
  font-family: var(--aa-mono);
  font-size: 10px;
  line-height: 1;
  color: var(--aa-ink2);
  overflow: hidden;
  text-overflow: clip;
}
.pq-aa-caption {
  font-family: var(--aa-mono);
  font-size: 12px;
  color: var(--aa-ink2);
  min-height: 18px;
}
.pq-aa-legend {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  font-size: 12px;
  color: var(--aa-ink2);
}
.pq-aa-swatch {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}
.pq-aa-swatch i {
  width: 11px;
  height: 11px;
  border-radius: 2px;
  display: inline-block;
  border: 1px solid var(--aa-line);
}

/* Lab 2: Stack / Queue Command Centre */
.pq-aa-cmd-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
  align-items: stretch;
}
.pq-aa-struct {
  border: 2px solid var(--aa-line);
  border-radius: 6px;
  padding: 12px;
  background: var(--aa-card);
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
}
.pq-aa-struct-alert {
  border-color: var(--aa-bad);
}
.pq-aa-struct-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}
.pq-aa-struct-title {
  font-family: var(--aa-display);
  font-size: 16px;
  font-weight: 750;
  margin: 0;
}
.pq-aa-stack-box {
  min-height: 176px;
  border: 2px solid var(--aa-line);
  border-top: 2px dashed var(--aa-accent);
  border-radius: 0 0 6px 6px;
  background: var(--aa-bg);
  padding: 8px;
  display: flex;
  flex-direction: column-reverse;
  gap: 5px;
}
.pq-aa-queue-box {
  min-height: 92px;
  border: 2px solid var(--aa-line);
  border-left: 4px solid var(--aa-ok);
  border-right: 4px solid var(--aa-accent);
  border-radius: 6px;
  background: var(--aa-bg);
  padding: 8px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}
.pq-aa-cmd-item {
  font-family: var(--aa-mono);
  font-size: 12px;
  font-weight: 700;
  padding: 5px 8px;
  border-radius: 4px;
  border: 1.5px solid var(--aa-line);
  background: var(--aa-card);
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}
.pq-aa-cmd-top {
  border-color: var(--aa-accent);
  background: var(--aa-accent-soft);
}
.pq-aa-cmd-front {
  border-color: var(--aa-ok);
  background: var(--aa-ok-soft);
}
.pq-aa-ring-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}
.pq-aa-ring-svg {
  width: 100%;
  max-width: 230px;
  height: auto;
  display: block;
}
.pq-aa-ring-cells {
  width: 100%;
  display: grid;
  gap: 4px;
}
.pq-aa-ring-cell {
  border: 1.5px solid var(--aa-line);
  border-radius: 4px;
  background: var(--aa-bg);
  padding: 4px 3px;
  text-align: center;
  font-family: var(--aa-mono);
  font-size: 11px;
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}
.pq-aa-ring-cell-filled {
  background: var(--aa-card);
  border-color: var(--aa-accent);
}
.pq-aa-ring-cell-head {
  box-shadow: inset 0 3px 0 var(--aa-ok);
}
.pq-aa-ring-cell-tail {
  box-shadow: inset 0 -3px 0 var(--aa-warn);
}
.pq-aa-ring-cell-both {
  box-shadow: inset 0 3px 0 var(--aa-ok), inset 0 -3px 0 var(--aa-warn);
}
.pq-aa-exec-row {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  min-height: 26px;
  align-items: center;
}
.pq-aa-exec-chip {
  font-family: var(--aa-mono);
  font-size: 11px;
  padding: 2px 6px;
  border-radius: 3px;
  background: var(--aa-sunk);
  border: 1px solid var(--aa-line);
}
.pq-aa-empty-note {
  font-size: 12px;
  color: var(--aa-ink2);
  font-style: italic;
}

/* Lab 3: Hash Depot */
.pq-aa-hash-stage {
  background: var(--aa-bg);
  border: 1px solid var(--aa-line);
  border-radius: 6px;
  padding: 10px 10px 12px;
  overflow-x: auto;
}
.pq-aa-hash-inner {
  min-width: 640px;
}
.pq-aa-probe-svg {
  width: 100%;
  height: 76px;
  display: block;
}
.pq-aa-hash-slots {
  display: grid;
  grid-template-columns: repeat(11, minmax(0, 1fr));
  gap: 6px;
}
.pq-aa-slot {
  border: 2px solid var(--aa-line);
  border-radius: 5px;
  background: var(--aa-card);
  padding: 6px 4px;
  min-height: 86px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  text-align: center;
  position: relative;
}
.pq-aa-slot-idx {
  font-family: var(--aa-mono);
  font-size: 11px;
  font-weight: 700;
  color: var(--aa-ink2);
}
.pq-aa-slot-val {
  font-family: var(--aa-mono);
  font-size: 16px;
  font-weight: 750;
  line-height: 1.1;
}
.pq-aa-slot-meta {
  font-family: var(--aa-mono);
  font-size: 10px;
  color: var(--aa-ink2);
  line-height: 1.15;
  min-height: 12px;
}
.pq-aa-slot-empty .pq-aa-slot-val {
  color: var(--aa-ink2);
  font-weight: 500;
  font-size: 12px;
}
.pq-aa-slot-dead {
  border-style: dashed;
  border-color: var(--aa-warn);
  background: var(--aa-warn-soft);
}
.pq-aa-slot-dead .pq-aa-slot-val {
  color: var(--aa-warn);
  font-size: 13px;
}
.pq-aa-slot-visited {
  border-color: var(--aa-accent);
  background: var(--aa-accent-soft);
}
.pq-aa-slot-found {
  border-color: var(--aa-ok);
  background: var(--aa-ok-soft);
}
.pq-aa-slot-stop-bad {
  border-color: var(--aa-bad);
  background: var(--aa-bad-soft);
}
.pq-aa-slot-stranded {
  border-color: var(--aa-warn);
  box-shadow: 0 0 0 2px var(--aa-yolk);
}
.pq-aa-step-badge {
  position: absolute;
  top: -9px;
  right: -6px;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: var(--aa-accent);
  color: #ffffff;
  font-family: var(--aa-mono);
  font-size: 11px;
  font-weight: 700;
  display: grid;
  place-items: center;
}

/* Lab 4: BST Sandbox */
.pq-aa-bst-stage {
  background: var(--aa-bg);
  border: 1px solid var(--aa-line);
  border-radius: 6px;
  padding: 10px;
  overflow-x: auto;
}
.pq-aa-bst-svg {
  width: 100%;
  min-width: 440px;
  height: auto;
  display: block;
}
.pq-aa-bst-node {
  cursor: pointer;
}
.pq-aa-bst-node:hover circle {
  stroke-width: 3;
}
.pq-aa-trace-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  align-items: center;
  font-family: var(--aa-mono);
  font-size: 12px;
}
.pq-aa-chip-step {
  padding: 3px 8px;
  border-radius: 4px;
  background: var(--aa-sunk);
  border: 1px solid var(--aa-line);
}
.pq-aa-chip-hit {
  background: var(--aa-ok-soft);
  border-color: var(--aa-ok);
  color: var(--aa-ok);
  font-weight: 700;
}
.pq-aa-chip-miss {
  background: var(--aa-bad-soft);
  border-color: var(--aa-bad);
  color: var(--aa-bad);
  font-weight: 700;
}

@media (max-width: 960px) {
  .pq-aa-tabs { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .pq-aa-cmd-grid { grid-template-columns: 1fr; }
}
@media (max-width: 760px) {
  .pq-aa-race-grid { grid-template-columns: 1fr; }
}
@media (prefers-reduced-motion: reduce) {
  .pq-aa-root * { transition: none !important; animation: none !important; }
}
`;

  function ensureStyles() {
    if (typeof document === "undefined" || !document.head) return;
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = ARENA_CSS;
    document.head.appendChild(style);
  }

  // ---------------------------------------------------------------------------
  // Safe DOM & SVG Builders (zero raw HTML string injection)
  // ---------------------------------------------------------------------------

  function el(tag, attrs, ...children) {
    const node = document.createElement(tag);
    if (attrs && typeof attrs === "object") {
      for (const [k, v] of Object.entries(attrs)) {
        if (v === null || v === undefined || v === false) continue;
        if (k === "className") node.className = String(v);
        else if (k === "style" && typeof v === "object") Object.assign(node.style, v);
        else if (k.startsWith("on") && typeof v === "function") node.addEventListener(k.slice(2).toLowerCase(), v);
        else if (k === "disabled" || k === "checked" || k === "selected") node[k] = Boolean(v);
        else if (k === "value") node.value = String(v);
        else node.setAttribute(k, v === true ? "" : String(v));
      }
    }
    for (const child of children.flat(Infinity)) {
      if (child === null || child === undefined || child === false) continue;
      node.appendChild(typeof child === "object" && child.nodeType ? child : document.createTextNode(String(child)));
    }
    return node;
  }

  function svgEl(tag, attrs, ...children) {
    const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
    if (attrs && typeof attrs === "object") {
      for (const [k, v] of Object.entries(attrs)) {
        if (v === null || v === undefined || v === false) continue;
        if (k === "className") node.setAttribute("class", String(v));
        else if (k.startsWith("on") && typeof v === "function") node.addEventListener(k.slice(2).toLowerCase(), v);
        else node.setAttribute(k, String(v));
      }
    }
    for (const child of children.flat(Infinity)) {
      if (child === null || child === undefined || child === false) continue;
      node.appendChild(typeof child === "object" && child.nodeType ? child : document.createTextNode(String(child)));
    }
    return node;
  }

  // ---------------------------------------------------------------------------
  // Pure Deterministic Models (Sorting, Command Centre, Hash Depot, BST)
  // ---------------------------------------------------------------------------

  function makeRng(seed) {
    let s = (Number(seed) || 1) >>> 0;
    if (s === 0) s = 1337;
    return () => {
      s = (Math.imul(1664525, s) + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function generateDataset(kind, size, seed) {
    const n = Math.max(6, Math.min(48, Number(size) || 20));
    const rand = makeRng((Number(seed) || 1) * 97 + n * 13);
    const out = [];

    if (kind === "reversed") {
      for (let i = 0; i < n; i++) {
        out.push(Math.round(96 - (i * 86) / Math.max(1, n - 1)));
      }
      return out;
    }

    if (kind === "nearly") {
      for (let i = 0; i < n; i++) {
        out.push(Math.round(10 + (i * 86) / Math.max(1, n - 1)));
      }
      const swaps = Math.max(1, Math.min(4, Math.round(n * 0.12)));
      for (let s = 0; s < swaps; s++) {
        const idx = Math.floor(rand() * (n - 1));
        const tmp = out[idx];
        out[idx] = out[idx + 1];
        out[idx + 1] = tmp;
      }
      return out;
    }

    if (kind === "few_unique") {
      const levels = [18, 42, 68, 92];
      for (let i = 0; i < n; i++) {
        out.push(levels[Math.floor(rand() * levels.length)]);
      }
      return out;
    }

    // Default: random sensor readings in 10..98
    for (let i = 0; i < n; i++) {
      out.push(10 + Math.floor(rand() * 89));
    }
    return out;
  }

  const SORT_ALGORITHMS = Object.freeze({
    insertion: Object.freeze({
      id: "insertion",
      name: "Insertion Sort",
      badge: "O(n) best · O(n^2) worst"
    }),
    merge: Object.freeze({
      id: "merge",
      name: "Merge Sort",
      badge: "O(n log n) always"
    }),
    selection: Object.freeze({
      id: "selection",
      name: "Selection Sort (Optional)",
      badge: "O(n^2) compares · O(n) writes"
    }),
    bubble: Object.freeze({
      id: "bubble",
      name: "Bubble Sort (Optional)",
      badge: "O(n) best · O(n^2) worst"
    })
  });

  function buildSortFrames(algo, inputArr) {
    const a = inputArr.slice();
    const n = a.length;
    let comparisons = 0;
    let writes = 0;
    const frames = [{
      arr: a.slice(),
      active: [],
      written: [],
      range: null,
      sorted: [],
      comparisons: 0,
      writes: 0,
      done: false,
      caption: "Ready on " + n + " sensor readings."
    }];

    const pushFrame = (active, written, range, sorted, caption, done) => {
      frames.push({
        arr: a.slice(),
        active: active || [],
        written: written || [],
        range: range || null,
        sorted: sorted || [],
        comparisons,
        writes,
        done: Boolean(done),
        caption: caption || ""
      });
    };

    const rangeIndices = (start, end) => {
      const idx = [];
      for (let k = start; k <= end; k++) idx.push(k);
      return idx;
    };

    if (algo === "insertion") {
      for (let i = 1; i < n; i++) {
        const key = a[i];
        let j = i - 1;
        while (j >= 0) {
          comparisons++;
          pushFrame(
            [j, j + 1],
            [],
            [0, i],
            rangeIndices(0, i - 1),
            "Compare a[" + j + "]=" + a[j] + " with key=" + key + "."
          );
          if (a[j] > key) {
            a[j + 1] = a[j];
            writes++;
            pushFrame(
              [],
              [j + 1],
              [0, i],
              rangeIndices(0, i - 1),
              "Shift " + a[j] + " right to slot " + (j + 1) + "."
            );
            j--;
          } else {
            break;
          }
        }
        if (j + 1 !== i) {
          a[j + 1] = key;
          writes++;
          pushFrame(
            [],
            [j + 1],
            [0, i],
            rangeIndices(0, i),
            "Place key=" + key + " into slot " + (j + 1) + "."
          );
        }
      }
    } else if (algo === "merge") {
      const sortRange = (lo, hi) => {
        if (lo >= hi) return;
        const mid = (lo + hi) >> 1;
        sortRange(lo, mid);
        sortRange(mid + 1, hi);
        const left = a.slice(lo, mid + 1);
        const right = a.slice(mid + 1, hi + 1);
        let li = 0;
        let ri = 0;
        let k = lo;
        while (li < left.length && ri < right.length) {
          comparisons++;
          pushFrame(
            [lo + li, mid + 1 + ri],
            [],
            [lo, hi],
            [],
            "Merge [" + lo + ".." + hi + "]: compare " + left[li] + " and " + right[ri] + "."
          );
          if (left[li] <= right[ri]) {
            a[k] = left[li++];
          } else {
            a[k] = right[ri++];
          }
          writes++;
          pushFrame(
            [],
            [k],
            [lo, hi],
            [],
            "Write " + a[k] + " into slot " + k + "."
          );
          k++;
        }
        while (li < left.length) {
          a[k] = left[li++];
          writes++;
          pushFrame([], [k], [lo, hi], [], "Copy remaining left value " + a[k] + " to slot " + k + ".");
          k++;
        }
        while (ri < right.length) {
          a[k] = right[ri++];
          writes++;
          pushFrame([], [k], [lo, hi], [], "Copy remaining right value " + a[k] + " to slot " + k + ".");
          k++;
        }
      };
      sortRange(0, n - 1);
    } else if (algo === "selection") {
      for (let i = 0; i < n - 1; i++) {
        let minIdx = i;
        for (let j = i + 1; j < n; j++) {
          comparisons++;
          pushFrame(
            [minIdx, j],
            [],
            [i, n - 1],
            rangeIndices(0, i - 1),
            "Compare min a[" + minIdx + "]=" + a[minIdx] + " with a[" + j + "]=" + a[j] + "."
          );
          if (a[j] < a[minIdx]) minIdx = j;
        }
        if (minIdx !== i) {
          const tmp = a[i];
          a[i] = a[minIdx];
          a[minIdx] = tmp;
          writes += 2;
          pushFrame(
            [],
            [i, minIdx],
            [i, n - 1],
            rangeIndices(0, i),
            "Swap slot " + i + " and slot " + minIdx + " (2 writes)."
          );
        }
      }
    } else if (algo === "bubble") {
      for (let pass = 0; pass < n - 1; pass++) {
        let swapped = false;
        const limit = n - 1 - pass;
        for (let j = 0; j < limit; j++) {
          comparisons++;
          pushFrame(
            [j, j + 1],
            [],
            [0, limit],
            rangeIndices(n - pass, n - 1),
            "Compare a[" + j + "]=" + a[j] + " and a[" + (j + 1) + "]=" + a[j + 1] + "."
          );
          if (a[j] > a[j + 1]) {
            const tmp = a[j];
            a[j] = a[j + 1];
            a[j + 1] = tmp;
            writes += 2;
            swapped = true;
            pushFrame(
              [],
              [j, j + 1],
              [0, limit],
              rangeIndices(n - pass, n - 1),
              "Swap a[" + j + "] and a[" + (j + 1) + "] (2 writes)."
            );
          }
        }
        if (!swapped) break;
      }
    }

    pushFrame(
      [],
      [],
      null,
      rangeIndices(0, n - 1),
      "Sorted: " + comparisons + " comparisons, " + writes + " writes.",
      true
    );
    return frames;
  }

  // Lab 2 Model: Stack, Queue, Fixed-Capacity Ring Buffer
  function createCommandCentreState(capacity) {
    const cap = Math.max(3, Math.min(8, Number(capacity) || 5));
    return {
      nextSeq: 1,
      stack: [],
      stackDone: [],
      queue: [],
      queueDone: [],
      ring: {
        capacity: cap,
        slots: Array(cap).fill(null),
        head: 0,
        tail: 0,
        size: 0,
        wraps: 0,
        overwrites: 0,
        rejected: 0,
        lastFull: false,
        lastWrap: false,
        done: []
      },
      overflowMode: "reject",
      lastNote: "Push a robot command to enqueue it into all three structures."
    };
  }

  function dispatchEnqueueAll(state, cmdName) {
    const label = "#" + state.nextSeq + " " + cmdName;
    state.nextSeq++;
    state.stack.push(label);
    state.queue.push(label);

    const r = state.ring;
    r.lastFull = false;
    r.lastWrap = false;
    let ringDetail = "";

    if (r.size === r.capacity) {
      r.lastFull = true;
      if (state.overflowMode === "overwrite") {
        const dropped = r.slots[r.head];
        const prevTail = r.tail;
        r.slots[r.tail] = label;
        r.tail = (r.tail + 1) % r.capacity;
        r.head = (r.head + 1) % r.capacity;
        r.overwrites++;
        if (r.tail === 0 && prevTail === r.capacity - 1) {
          r.wraps++;
          r.lastWrap = true;
        }
        ringDetail = "Ring Buffer FULL: overwrote oldest (" + dropped + ") at slot " + prevTail + ", head -> " + r.head + ", tail -> " + r.tail + ".";
      } else {
        r.rejected++;
        ringDetail = "Ring Buffer FULL (" + r.size + "/" + r.capacity + "): rejected " + label + ".";
      }
    } else {
      const writeIdx = r.tail;
      r.slots[writeIdx] = label;
      r.tail = (r.tail + 1) % r.capacity;
      r.size++;
      if (r.tail === 0 && writeIdx === r.capacity - 1) {
        r.wraps++;
        r.lastWrap = true;
        ringDetail = "Ring Buffer wrote slot " + writeIdx + "; tail wrapped: (" + writeIdx + " + 1) % " + r.capacity + " = 0.";
      } else {
        ringDetail = "Ring Buffer wrote slot " + writeIdx + "; tail -> " + r.tail + ".";
      }
    }

    state.lastNote = "Added " + label + " to Stack & Queue. " + ringDetail;
    return label;
  }

  function popStack(state) {
    if (!state.stack.length) {
      state.lastNote = "LIFO Stack is empty.";
      return null;
    }
    const item = state.stack.pop();
    state.stackDone.push(item);
    state.lastNote = "LIFO Stack popped newest command: " + item + ".";
    return item;
  }

  function dequeueQueue(state) {
    if (!state.queue.length) {
      state.lastNote = "FIFO Queue is empty.";
      return null;
    }
    const item = state.queue.shift();
    state.queueDone.push(item);
    state.lastNote = "FIFO Queue dequeued oldest command: " + item + ".";
    return item;
  }

  function dequeueRing(state) {
    const r = state.ring;
    r.lastFull = false;
    r.lastWrap = false;
    if (r.size === 0) {
      state.lastNote = "Ring Buffer is empty.";
      return null;
    }
    const readIdx = r.head;
    const item = r.slots[readIdx];
    r.slots[readIdx] = null;
    r.head = (r.head + 1) % r.capacity;
    r.size--;
    r.done.push(item);
    if (r.head === 0 && readIdx === r.capacity - 1) {
      r.wraps++;
      r.lastWrap = true;
      state.lastNote = "Ring Buffer dequeued " + item + " from slot " + readIdx + "; head wrapped to 0.";
    } else {
      state.lastNote = "Ring Buffer dequeued " + item + " from slot " + readIdx + "; head -> " + r.head + ".";
    }
    return item;
  }

  // Lab 3 Model: Linear Probing Hash Table (m = 11)
  function createHashDepotState(size) {
    const m = Number(size) || HASH_SIZE;
    return {
      m,
      slots: Array(m).fill(null),
      collisions: 0,
      lastOp: null
    };
  }

  function hashProbe(slots, key) {
    const m = slots.length;
    const home = ((key % m) + m) % m;
    const visited = [];
    let firstDead = -1;
    for (let step = 0; step < m; step++) {
      const idx = (home + step) % m;
      visited.push(idx);
      const val = slots[idx];
      if (val === key) {
        return { home, visited, found: true, slot: idx, firstDead, stoppedAtNone: false };
      }
      if (val === DEAD && firstDead === -1) {
        firstDead = idx;
      }
      if (val === null) {
        return { home, visited, found: false, slot: idx, firstDead, stoppedAtNone: true };
      }
    }
    return { home, visited, found: false, slot: -1, firstDead, stoppedAtNone: false };
  }

  function hashInsert(state, key) {
    const res = hashProbe(state.slots, key);
    if (res.found) {
      state.lastOp = {
        kind: "insert-dup",
        key,
        home: res.home,
        visited: res.visited,
        targetSlot: res.slot,
        tone: "warn",
        text: "Key " + key + " is already in slot " + res.slot + " (" + res.visited.length + " probe" + (res.visited.length === 1 ? "" : "s") + ")."
      };
      return state.lastOp;
    }
    const target = res.firstDead !== -1 ? res.firstDead : res.slot;
    if (target < 0) {
      state.lastOp = {
        kind: "insert-full",
        key,
        home: res.home,
        visited: res.visited,
        targetSlot: -1,
        tone: "bad",
        text: "Table is full (" + state.m + "/" + state.m + "). Delete a key before inserting " + key + "."
      };
      return state.lastOp;
    }
    const reusedDead = res.firstDead !== -1;
    const opCollisions = target === res.home ? 0 : Math.max(1, res.visited.indexOf(target));
    state.collisions += opCollisions;
    state.slots[target] = key;
    state.lastOp = {
      kind: "insert",
      key,
      home: res.home,
      visited: res.visited,
      targetSlot: target,
      opCollisions,
      tone: opCollisions > 0 ? "warn" : "ok",
      text: key + " % " + state.m + " = " + res.home + ". " +
        (reusedDead
          ? "Checked " + res.visited.join(" -> ") + " to verify no duplicate, then reused DEL tombstone at slot " + target + "."
          : opCollisions === 0
            ? "Stored directly in home slot " + target + " (0 collisions)."
            : "Collision at slot " + res.home + ". Probed " + res.visited.join(" -> ") + " and stored in slot " + target + " (+" + opCollisions + " collision" + (opCollisions === 1 ? "" : "s") + ").")
    };
    return state.lastOp;
  }

  function hashSearch(state, key) {
    const res = hashProbe(state.slots, key);
    const strandedAt = !res.found ? state.slots.indexOf(key) : -1;
    if (res.found) {
      state.lastOp = {
        kind: "search-hit",
        key,
        home: res.home,
        visited: res.visited,
        targetSlot: res.slot,
        strandedSlot: -1,
        tone: "ok",
        text: "Found " + key + " in slot " + res.slot + " after " + res.visited.length + " probe" + (res.visited.length === 1 ? "" : "s") + " (" + res.visited.join(" -> ") + ")."
      };
      return state.lastOp;
    }
    if (strandedAt !== -1) {
      state.lastOp = {
        kind: "search-broken",
        key,
        home: res.home,
        visited: res.visited,
        targetSlot: res.slot,
        strandedSlot: strandedAt,
        tone: "bad",
        text: "BROKEN PROBE CHAIN! Search for " + key + " (" + key + " % " + state.m + " = " + res.home + ") stopped at empty slot " + res.slot + " and reported Not Found — even though " + key + " is still stored in slot " + strandedAt + "! Clearing to None broke linear probing; use DEL instead."
      };
      return state.lastOp;
    }
    state.lastOp = {
      kind: "search-miss",
      key,
      home: res.home,
      visited: res.visited,
      targetSlot: res.slot,
      strandedSlot: -1,
      tone: "warn",
      text: "Not found: " + key + " % " + state.m + " = " + res.home + ". Probed " + res.visited.join(" -> ") + (res.stoppedAtNone ? " and stopped at None (slot " + res.slot + ")." : " (checked all " + state.m + " slots).")
    };
    return state.lastOp;
  }

  function hashDelete(state, key, useTombstone) {
    const res = hashProbe(state.slots, key);
    if (!res.found) {
      const strandedAt = state.slots.indexOf(key);
      state.lastOp = {
        kind: "delete-miss",
        key,
        home: res.home,
        visited: res.visited,
        targetSlot: res.slot,
        strandedSlot: strandedAt,
        tone: "bad",
        text: strandedAt !== -1
          ? "Cannot reach " + key + " to delete it: search stopped early at None (slot " + res.slot + "), even though " + key + " is stranded in slot " + strandedAt + "."
          : "Key " + key + " was not found (" + res.visited.join(" -> ") + "). Nothing deleted."
      };
      return state.lastOp;
    }
    state.slots[res.slot] = useTombstone ? DEAD : null;
    state.lastOp = {
      kind: useTombstone ? "delete-del" : "delete-none",
      key,
      home: res.home,
      visited: res.visited,
      targetSlot: res.slot,
      strandedSlot: -1,
      tone: useTombstone ? "ok" : "warn",
      text: useTombstone
        ? "Deleted " + key + " from slot " + res.slot + " and left a DEL tombstone. Later searches will skip DEL and keep probing."
        : "Cleared slot " + res.slot + " (" + key + ") directly to None. Now try searching a colliding key stored after slot " + res.slot + "!"
    };
    return state.lastOp;
  }

  function hashMetrics(state) {
    let stored = 0;
    let tombstones = 0;
    for (const v of state.slots) {
      if (v === DEAD) tombstones++;
      else if (v !== null) stored++;
    }
    return {
      m: state.m,
      stored,
      tombstones,
      alpha: stored / state.m,
      effectiveAlpha: (stored + tombstones) / state.m,
      collisions: state.collisions
    };
  }

  // Lab 4 Model: Binary Search Tree
  function buildBst(keys) {
    let root = null;
    for (const key of keys) {
      if (!root) {
        root = { key, left: null, right: null };
        continue;
      }
      let cur = root;
      while (cur.key !== key) {
        if (key < cur.key) {
          if (!cur.left) {
            cur.left = { key, left: null, right: null };
            break;
          }
          cur = cur.left;
        } else {
          if (!cur.right) {
            cur.right = { key, left: null, right: null };
            break;
          }
          cur = cur.right;
        }
      }
    }
    return root;
  }

  function bstHeight(node) {
    if (!node) return -1;
    return 1 + Math.max(bstHeight(node.left), bstHeight(node.right));
  }

  function bstSearch(root, key) {
    const steps = [];
    let cur = root;
    let depth = 0;
    let missSide = null;
    while (cur) {
      if (key === cur.key) {
        steps.push({ key: cur.key, depth, dir: "hit" });
        return { found: true, comparisons: steps.length, depth, steps, missSide: null };
      }
      const dir = key < cur.key ? "left" : "right";
      steps.push({ key: cur.key, depth, dir });
      if (!cur[dir]) {
        missSide = dir;
        return { found: false, comparisons: steps.length, depth: -1, steps, missSide };
      }
      cur = cur[dir];
      depth++;
    }
    return { found: false, comparisons: 0, depth: -1, steps, missSide: null };
  }

  function bstLayout(root) {
    const nodes = [];
    const edges = [];
    let col = 0;
    const byKey = new Map();

    function inorder(node, depth) {
      if (!node) return;
      inorder(node.left, depth + 1);
      const entry = { key: node.key, col: col++, depth };
      nodes.push(entry);
      byKey.set(node.key, entry);
      inorder(node.right, depth + 1);
    }

    inorder(root, 0);
    const maxDepth = nodes.reduce((acc, n) => Math.max(acc, n.depth), 0);
    const width = Math.max(540, nodes.length * 56 + 60);
    const xPad = 58;
    const yPad = 42;
    const yStep = 56;
    const usableW = width - xPad * 2;

    for (const n of nodes) {
      n.x = nodes.length <= 1 ? width / 2 : xPad + (n.col * usableW) / (nodes.length - 1);
      n.y = yPad + n.depth * yStep;
    }

    function collectEdges(node) {
      if (!node) return;
      const from = byKey.get(node.key);
      if (node.left) {
        const to = byKey.get(node.left.key);
        edges.push({ from, to, side: "left" });
        collectEdges(node.left);
      }
      if (node.right) {
        const to = byKey.get(node.right.key);
        edges.push({ from, to, side: "right" });
        collectEdges(node.right);
      }
    }

    collectEdges(root);
    const height = Math.max(210, yPad * 2 + (maxDepth + 1) * yStep);
    return { nodes, edges, byKey, width, height, maxDepth };
  }

  // ---------------------------------------------------------------------------
  // Lab 1 View: Sorting Arena
  // ---------------------------------------------------------------------------

  const SPEED_TABLE = Object.freeze([
    { ms: 420, batch: 1 },
    { ms: 280, batch: 1 },
    { ms: 180, batch: 1 },
    { ms: 120, batch: 1 },
    { ms: 75, batch: 1 },
    { ms: 45, batch: 1 },
    { ms: 30, batch: 2 },
    { ms: 24, batch: 4 },
    { ms: 20, batch: 8 },
    { ms: 16, batch: 16 }
  ]);

  function mountSortingLab(host, lifecycle) {
    let leftAlgo = "insertion";
    let rightAlgo = "merge";
    let datasetKind = "reversed";
    let size = 20;
    let seed = 1;
    let speed = 5;
    let playing = false;
    let timerId = null;
    let stepIndex = 0;

    let baseData = [];
    let leftFrames = [];
    let rightFrames = [];
    let maxVal = 100;

    function stopTimer() {
      if (timerId !== null) {
        clearInterval(timerId);
        lifecycle.untrackTimer(timerId);
        timerId = null;
      }
      playing = false;
    }

    function rebuildRace() {
      stopTimer();
      baseData = generateDataset(datasetKind, size, seed);
      maxVal = Math.max(1, ...baseData);
      leftFrames = buildSortFrames(leftAlgo, baseData);
      rightFrames = buildSortFrames(rightAlgo, baseData);
      stepIndex = 0;
    }

    function maxRaceStep() {
      return Math.max(leftFrames.length - 1, rightFrames.length - 1);
    }

    function startTimer() {
      if (stepIndex >= maxRaceStep()) stepIndex = 0;
      stopTimer();
      playing = true;
      const cfg = SPEED_TABLE[Math.max(0, Math.min(SPEED_TABLE.length - 1, speed - 1))];
      timerId = setInterval(() => {
        if (lifecycle.isDestroyed()) {
          stopTimer();
          return;
        }
        stepIndex = Math.min(maxRaceStep(), stepIndex + cfg.batch);
        if (stepIndex >= maxRaceStep()) stopTimer();
        render();
      }, cfg.ms);
      lifecycle.trackTimer(timerId);
    }

    function getSummary() {
      const lf = leftFrames[Math.min(stepIndex, leftFrames.length - 1)];
      const rf = rightFrames[Math.min(stepIndex, rightFrames.length - 1)];
      const lName = SORT_ALGORITHMS[leftAlgo].name;
      const rName = SORT_ALGORITHMS[rightAlgo].name;

      if (!lf.done && !rf.done) {
        if (datasetKind === "reversed") {
          return {
            tone: "",
            text: "Reversed input is worst-case for Insertion Sort (O(n^2)). Press Play or Step to race against " + rName + "."
          };
        }
        if (datasetKind === "nearly") {
          return {
            tone: "",
            text: "Nearly sorted input lets Insertion Sort stop each scan early (near O(n)). Watch which lane finishes first."
          };
        }
        return {
          tone: "",
          text: "Both lanes start on identical " + size + " sensor values. Press Play or Step to compare work live."
        };
      }

      if (lf.done && !rf.done) {
        return {
          tone: "ok",
          text: lName + " finished first in " + lf.comparisons + " comparisons and " + lf.writes + " writes while " + rName + " is still running (" + rf.comparisons + " comparisons, " + rf.writes + " writes so far)."
        };
      }
      if (rf.done && !lf.done) {
        return {
          tone: "ok",
          text: rName + " finished first in " + rf.comparisons + " comparisons and " + rf.writes + " writes while " + lName + " is still running (" + lf.comparisons + " comparisons, " + lf.writes + " writes so far)."
        };
      }

      const lTotal = lf.comparisons + lf.writes;
      const rTotal = rf.comparisons + rf.writes;
      const winner = lTotal < rTotal ? lName : rTotal < lTotal ? rName : "Tie";
      const takeaway = datasetKind === "nearly"
        ? "On nearly sorted data, Insertion Sort checks each neighbor and exits early with very few shifts."
        : datasetKind === "reversed"
          ? "On reversed data, Merge Sort splits the input in half (O(n log n)), avoiding quadratic shifts."
          : "Try switching between Reversed and Nearly sorted at n=32 to see how input order changes total work.";

      return {
        tone: "ok",
        text: (winner === "Tie" ? "Tie: " : winner + " used fewer total ops: ") +
          lName + " (" + lf.comparisons + " cmp, " + lf.writes + " writes) vs " +
          rName + " (" + rf.comparisons + " cmp, " + rf.writes + " writes). " + takeaway
      };
    }

    function renderLane(side, algoId, frames, otherFrames) {
      const idx = Math.min(stepIndex, frames.length - 1);
      const frame = frames[idx];
      const otherDoneAt = otherFrames.length - 1;
      const myDoneAt = frames.length - 1;
      const wonFirst = frame.done && (myDoneAt < otherDoneAt || (myDoneAt === otherDoneAt && frames.length <= otherFrames.length));
      const statusText = frame.done
        ? (wonFirst && myDoneAt !== otherDoneAt ? "Finished #1" : "Finished")
        : playing ? "Running" : stepIndex > 0 ? "Paused" : "Ready";
      const statusClass = frame.done ? "pq-aa-pill pq-aa-pill-ok" : playing ? "pq-aa-pill pq-aa-pill-accent" : "pq-aa-pill";

      const algoSelect = el("select", {
        className: "pq-aa-select",
        "aria-label": (side === "left" ? "Left" : "Right") + " lane algorithm",
        onchange: (e) => {
          if (side === "left") leftAlgo = e.target.value;
          else rightAlgo = e.target.value;
          rebuildRace();
          render();
        }
      }, Object.values(SORT_ALGORITHMS).map((alg) =>
        el("option", { value: alg.id, selected: alg.id === algoId }, alg.name)
      ));

      const activeSet = new Set(frame.active);
      const writtenSet = new Set(frame.written);
      const sortedSet = new Set(frame.sorted);
      const showNumbers = frame.arr.length <= 24;

      const bars = el("div", {
        className: "pq-aa-bars",
        role: "img",
        "aria-label": SORT_ALGORITHMS[algoId].name + " array bars: " + frame.comparisons + " comparisons, " + frame.writes + " writes"
      }, frame.arr.map((val, i) => {
        const inRange = frame.range && i >= frame.range[0] && i <= frame.range[1];
        let barCls = "pq-aa-bar-fill";
        if (frame.done) barCls += " pq-aa-bar-sorted";
        else if (writtenSet.has(i)) barCls += " pq-aa-bar-written";
        else if (activeSet.has(i)) barCls += " pq-aa-bar-active";
        else if (sortedSet.has(i)) barCls += " pq-aa-bar-sorted";

        const pct = Math.max(6, Math.round((val / maxVal) * 92));
        return el("div", { className: "pq-aa-bar-col" + (inRange ? " pq-aa-bar-col-range" : "") },
          el("div", { className: barCls, style: { height: pct + "%" }, title: "a[" + i + "] = " + val }),
          showNumbers ? el("span", { className: "pq-aa-bar-lbl" }, String(val)) : null
        );
      }));

      return el("div", { className: "pq-aa-lane" + (wonFirst && frame.done ? " pq-aa-lane-win" : "") },
        el("div", { className: "pq-aa-lane-head" },
          el("div", { className: "pq-aa-group" },
            algoSelect,
            el("span", { className: "pq-aa-pill" }, SORT_ALGORITHMS[algoId].badge)
          ),
          el("span", { className: statusClass }, statusText)
        ),
        el("div", { className: "pq-aa-lane-stats" },
          el("div", { className: "pq-aa-stat-box" }, el("span", null, "Comparisons"), el("strong", null, String(frame.comparisons))),
          el("div", { className: "pq-aa-stat-box" }, el("span", null, "Writes"), el("strong", null, String(frame.writes))),
          el("div", { className: "pq-aa-stat-box" }, el("span", null, "Step"), el("strong", null, idx + " / " + myDoneAt))
        ),
        bars,
        el("div", { className: "pq-aa-caption" }, frame.caption)
      );
    }

    function render() {
      const datasets = [
        ["random", "Random"],
        ["nearly", "Nearly sorted"],
        ["reversed", "Reversed"],
        ["few_unique", "Few unique"]
      ];
      const sizes = [12, 20, 32, 48];
      const summary = getSummary();

      const speedBadge = el("span", { className: "pq-aa-pill" }, speed + "x");

      const card = el("div", { className: "pq-aa-card" },
        el("div", { className: "pq-aa-lab-head" },
          el("div", null,
            el("h2", { className: "pq-aa-lab-title" }, "Sorting Arena"),
            el("p", { className: "pq-aa-lab-desc" }, "Compare key comparisons and primary-array writes (note: Merge Sort also allocates an O(n) auxiliary buffer).")
          ),
          el("span", { className: "pq-aa-pill pq-aa-pill-accent" }, "Week 7 · Sorting")
        ),
        el("div", { className: "pq-aa-toolbar" },
          el("div", { className: "pq-aa-group" },
            el("span", { className: "pq-aa-label" }, "Dataset"),
            datasets.map(([id, lbl]) => el("button", {
              type: "button",
              className: "pq-aa-btn",
              "aria-pressed": datasetKind === id ? "true" : "false",
              onclick: () => {
                datasetKind = id;
                rebuildRace();
                render();
              }
            }, lbl))
          ),
          el("div", { className: "pq-aa-group" },
            el("span", { className: "pq-aa-label" }, "Size n"),
            el("select", {
              className: "pq-aa-select",
              "aria-label": "Input size n",
              onchange: (e) => {
                size = Number(e.target.value) || 20;
                rebuildRace();
                render();
              }
            }, sizes.map((nVal) => el("option", { value: String(nVal), selected: nVal === size }, "n = " + nVal)))
          ),
          el("button", {
            type: "button",
            className: "pq-aa-btn",
            onclick: () => {
              seed++;
              rebuildRace();
              render();
            }
          }, "New data")
        ),
        el("div", { className: "pq-aa-toolbar" },
          el("button", {
            type: "button",
            className: "pq-aa-btn pq-aa-btn-primary",
            onclick: () => {
              if (playing) {
                stopTimer();
                render();
              } else {
                startTimer();
                render();
              }
            }
          }, playing ? "Pause" : (stepIndex >= maxRaceStep() ? "Replay" : "Play")),
          el("button", {
            type: "button",
            className: "pq-aa-btn",
            disabled: playing || stepIndex >= maxRaceStep(),
            onclick: () => {
              stopTimer();
              if (stepIndex < maxRaceStep()) stepIndex++;
              render();
            }
          }, "Step"),
          el("button", {
            type: "button",
            className: "pq-aa-btn",
            onclick: () => {
              stopTimer();
              stepIndex = 0;
              render();
            }
          }, "Reset"),
          el("div", { className: "pq-aa-group" },
            el("label", { className: "pq-aa-label", for: "pq-aa-sort-speed" }, "Speed"),
            el("input", {
              id: "pq-aa-sort-speed",
              type: "range",
              className: "pq-aa-range",
              min: "1",
              max: "10",
              value: String(speed),
              oninput: (e) => {
                speed = Number(e.target.value) || 5;
                speedBadge.textContent = speed + "x";
                if (playing) startTimer();
              }
            }),
            speedBadge
          )
        ),
        el("div", { className: "pq-aa-race-grid" },
          renderLane("left", leftAlgo, leftFrames, rightFrames),
          renderLane("right", rightAlgo, rightFrames, leftFrames)
        ),
        el("div", { className: "pq-aa-legend" },
          el("span", { className: "pq-aa-swatch" }, el("i", { style: { background: "var(--aa-yolk)" } }), "Comparing"),
          el("span", { className: "pq-aa-swatch" }, el("i", { style: { background: "var(--aa-accent)" } }), "Written slot"),
          el("span", { className: "pq-aa-swatch" }, el("i", { style: { background: "var(--aa-ok)" } }), "In place / sorted")
        ),
        el("div", {
          className: "pq-aa-banner" + (summary.tone ? " pq-aa-banner-" + summary.tone : ""),
          role: "status",
          "aria-live": "polite"
        }, summary.text),
        el("p", { className: "pq-aa-footnote" }, "Counting rule: 1 comparison checks two array values; 1 write places a value into the primary array (a swap counts as 2 writes; Merge Sort also copies subarrays into an O(n) auxiliary buffer).")
      );

      host.replaceChildren(card);
    }

    rebuildRace();
    render();
    return { destroy: stopTimer };
  }

  // ---------------------------------------------------------------------------
  // Lab 2 View: Stack / Queue Command Centre
  // ---------------------------------------------------------------------------

  const ROBOT_COMMANDS = Object.freeze(["MOVE_X", "GRIP", "SCAN", "HOME", "WELD", "LIFT"]);

  function renderRingSvg(ring) {
    const cx = 120;
    const cy = 115;
    const radius = 70;
    const nodeR = 20;
    const svg = svgEl("svg", {
      className: "pq-aa-ring-svg",
      viewBox: "0 0 240 230",
      role: "img",
      "aria-label": "Ring buffer with capacity " + ring.capacity + ", head at " + ring.head + ", tail at " + ring.tail + ", size " + ring.size
    });

    svg.appendChild(svgEl("circle", {
      cx: String(cx),
      cy: String(cy),
      r: String(radius),
      fill: "none",
      stroke: "var(--aa-line)",
      "stroke-width": "3",
      "stroke-dasharray": "5 5"
    }));

    svg.appendChild(svgEl("text", {
      x: String(cx),
      y: String(cy - 6),
      "text-anchor": "middle",
      "font-size": "13",
      "font-weight": "700",
      "font-family": "var(--aa-mono)",
      fill: ring.size === ring.capacity ? "var(--aa-bad)" : "var(--aa-ink)"
    }, ring.size + " / " + ring.capacity));

    svg.appendChild(svgEl("text", {
      x: String(cx),
      y: String(cy + 12),
      "text-anchor": "middle",
      "font-size": "10",
      "font-family": "var(--aa-mono)",
      fill: "var(--aa-ink2)"
    }, ring.size === ring.capacity ? "FULL" : (ring.size === 0 ? "EMPTY" : "wraps: " + ring.wraps)));

    for (let i = 0; i < ring.capacity; i++) {
      const angle = -Math.PI / 2 + (i * 2 * Math.PI) / ring.capacity;
      const x = cx + radius * Math.cos(angle);
      const y = cy + radius * Math.sin(angle);
      const val = ring.slots[i];
      const isHead = i === ring.head;
      const isTail = i === ring.tail;

      const fill = val !== null ? "var(--aa-accent-soft)" : "var(--aa-card)";
      const stroke = isHead && isTail ? "var(--aa-accent)" : isHead ? "var(--aa-ok)" : isTail ? "var(--aa-warn)" : "var(--aa-line)";

      svg.appendChild(svgEl("circle", {
        cx: x.toFixed(1),
        cy: y.toFixed(1),
        r: String(nodeR),
        fill,
        stroke,
        "stroke-width": isHead || isTail ? "3" : "1.5"
      }));

      svg.appendChild(svgEl("text", {
        x: x.toFixed(1),
        y: (y - 3).toFixed(1),
        "text-anchor": "middle",
        "font-size": "9",
        "font-family": "var(--aa-mono)",
        fill: "var(--aa-ink2)"
      }, "[" + i + "]"));

      const shortVal = val ? val.split(" ")[0] : "·";
      svg.appendChild(svgEl("text", {
        x: x.toFixed(1),
        y: (y + 10).toFixed(1),
        "text-anchor": "middle",
        "font-size": "11",
        "font-weight": "700",
        "font-family": "var(--aa-mono)",
        fill: val ? "var(--aa-ink)" : "var(--aa-ink2)"
      }, shortVal));

      if (isHead || isTail) {
        const lx = cx + (radius + 29) * Math.cos(angle);
        const ly = cy + (radius + 29) * Math.sin(angle) + 4;
        svg.appendChild(svgEl("text", {
          x: lx.toFixed(1),
          y: ly.toFixed(1),
          "text-anchor": "middle",
          "font-size": "10",
          "font-weight": "700",
          "font-family": "var(--aa-mono)",
          fill: isHead && isTail ? "var(--aa-accent)" : isHead ? "var(--aa-ok)" : "var(--aa-warn)"
        }, isHead && isTail ? "H/T" : isHead ? "H" : "T"));
      }
    }

    return svg;
  }

  function mountCommandCentreLab(host) {
    let state = createCommandCentreState(5);

    function loadArrivalBatch() {
      const prevMode = state.overflowMode;
      state = createCommandCentreState(state.ring.capacity);
      state.overflowMode = prevMode;
      for (const cmd of ["SCAN", "GRIP", "MOVE_X", "HOME"]) {
        dispatchEnqueueAll(state, cmd);
      }
      state.lastNote = "Loaded 4 commands (#1 SCAN -> #4 HOME). Click Dispatch next (all 3) to watch LIFO vs FIFO execution order.";
    }

    function loadWrapDemo() {
      const cap = state.ring.capacity;
      const mode = state.overflowMode;
      state = createCommandCentreState(cap);
      state.overflowMode = mode;
      const seedCmds = ["SCAN", "GRIP", "MOVE_X", "HOME"];
      for (let i = 0; i < Math.min(cap - 1, seedCmds.length); i++) {
        dispatchEnqueueAll(state, seedCmds[i]);
      }
      dequeueRing(state);
      dequeueRing(state);
      dequeueQueue(state);
      dequeueQueue(state);
      popStack(state);
      popStack(state);
      dispatchEnqueueAll(state, "WELD");
      dispatchEnqueueAll(state, "LIFT");
      dispatchEnqueueAll(state, "HOME");
      state.lastNote = "Wrap-around demo ready: tail wrapped past index " + (cap - 1) + " back to index 0 using (tail + 1) % " + cap + ".";
    }

    function renderExecuted(list) {
      if (!list.length) {
        return el("div", { className: "pq-aa-exec-row" }, el("span", { className: "pq-aa-empty-note" }, "None yet"));
      }
      return el("div", { className: "pq-aa-exec-row" },
        list.map((item, i) => el("span", { className: "pq-aa-exec-chip" }, (i + 1) + ". " + item))
      );
    }

    function render() {
      const r = state.ring;
      const ringWrappedNow = r.size > 0 && r.tail <= r.head;
      const bannerTone = r.lastFull ? "bad" : r.lastWrap ? "ok" : "";

      const stackPanel = el("div", { className: "pq-aa-struct" },
        el("div", { className: "pq-aa-struct-head" },
          el("h3", { className: "pq-aa-struct-title" }, "LIFO Stack"),
          el("span", { className: "pq-aa-pill" }, "size: " + state.stack.length)
        ),
        el("div", { className: "pq-aa-stack-box", "aria-label": "LIFO Stack contents" },
          state.stack.length
            ? state.stack.map((item, idx) => {
                const isTop = idx === state.stack.length - 1;
                return el("div", { className: "pq-aa-cmd-item" + (isTop ? " pq-aa-cmd-top" : "") },
                  el("span", null, item),
                  isTop ? el("span", { className: "pq-aa-pill pq-aa-pill-accent" }, "TOP") : null
                );
              })
            : el("span", { className: "pq-aa-empty-note" }, "Empty stack")
        ),
        el("button", {
          type: "button",
          className: "pq-aa-btn",
          disabled: state.stack.length === 0,
          onclick: () => { popStack(state); render(); }
        }, "Pop (newest)"),
        el("div", null,
          el("div", { className: "pq-aa-label" }, "Executed order"),
          renderExecuted(state.stackDone)
        ),
        el("p", { className: "pq-aa-footnote" }, "Last in, first out. Ideal for robot undo trails and bracket validation.")
      );

      const queuePanel = el("div", { className: "pq-aa-struct" },
        el("div", { className: "pq-aa-struct-head" },
          el("h3", { className: "pq-aa-struct-title" }, "FIFO Queue"),
          el("span", { className: "pq-aa-pill" }, "size: " + state.queue.length)
        ),
        el("div", { className: "pq-aa-queue-box", "aria-label": "FIFO Queue contents" },
          state.queue.length
            ? state.queue.map((item, idx) => {
                const isFront = idx === 0;
                return el("div", { className: "pq-aa-cmd-item" + (isFront ? " pq-aa-cmd-front" : "") },
                  isFront ? el("span", { className: "pq-aa-pill pq-aa-pill-ok" }, "FRONT") : null,
                  el("span", null, item)
                );
              })
            : el("span", { className: "pq-aa-empty-note" }, "Empty queue")
        ),
        el("button", {
          type: "button",
          className: "pq-aa-btn",
          disabled: state.queue.length === 0,
          onclick: () => { dequeueQueue(state); render(); }
        }, "Dequeue (oldest)"),
        el("div", null,
          el("div", { className: "pq-aa-label" }, "Executed order"),
          renderExecuted(state.queueDone)
        ),
        el("p", { className: "pq-aa-footnote" }, "First in, first out. Use collections.deque.popleft() for O(1) front removal.")
      );

      const ringPanel = el("div", { className: "pq-aa-struct" + (r.lastFull ? " pq-aa-struct-alert" : "") },
        el("div", { className: "pq-aa-struct-head" },
          el("h3", { className: "pq-aa-struct-title" }, "Ring Buffer"),
          el("div", { className: "pq-aa-group" },
            el("span", { className: "pq-aa-pill " + (r.size === r.capacity ? "pq-aa-pill-bad" : "pq-aa-pill-accent") },
              r.size + "/" + r.capacity + (r.size === r.capacity ? " FULL" : "")
            ),
            ringWrappedNow ? el("span", { className: "pq-aa-pill pq-aa-pill-ok" }, "WRAPPED") : null
          )
        ),
        el("div", { className: "pq-aa-ring-wrap" },
          renderRingSvg(r),
          el("div", {
            className: "pq-aa-ring-cells",
            style: { gridTemplateColumns: "repeat(" + r.capacity + ", minmax(0, 1fr))" }
          }, r.slots.map((val, idx) => {
            const isH = idx === r.head;
            const isT = idx === r.tail;
            let cls = "pq-aa-ring-cell";
            if (val !== null) cls += " pq-aa-ring-cell-filled";
            if (isH && isT) cls += " pq-aa-ring-cell-both";
            else if (isH) cls += " pq-aa-ring-cell-head";
            else if (isT) cls += " pq-aa-ring-cell-tail";
            return el("div", { className: cls },
              el("span", { style: { color: "var(--aa-ink2)" } }, "[" + idx + "]"),
              el("strong", null, val ? val.split(" ")[0] : "—"),
              el("span", { style: { fontSize: "9px", color: "var(--aa-ink2)" } }, isH && isT ? "H/T" : isH ? "head" : isT ? "tail" : " ")
            );
          }))
        ),
        el("div", { className: "pq-aa-group" },
          el("span", { className: "pq-aa-pill pq-aa-pill-ok" }, "head=" + r.head),
          el("span", { className: "pq-aa-pill pq-aa-pill-warn" }, "tail=" + r.tail),
          el("span", { className: "pq-aa-pill" }, "wraps=" + r.wraps),
          r.rejected > 0 ? el("span", { className: "pq-aa-pill pq-aa-pill-bad" }, "rejected=" + r.rejected) : null,
          r.overwrites > 0 ? el("span", { className: "pq-aa-pill pq-aa-pill-warn" }, "overwrites=" + r.overwrites) : null
        ),
        el("button", {
          type: "button",
          className: "pq-aa-btn",
          disabled: r.size === 0,
          onclick: () => { dequeueRing(state); render(); }
        }, "Dequeue (from head)"),
        el("div", null,
          el("div", { className: "pq-aa-label" }, "Executed order"),
          renderExecuted(r.done)
        ),
        el("p", { className: "pq-aa-footnote" }, "Fixed array with modulo wrap: next = (index + 1) % capacity. O(1) with bounded memory.")
      );

      const card = el("div", { className: "pq-aa-card" },
        el("div", { className: "pq-aa-lab-head" },
          el("div", null,
            el("h2", { className: "pq-aa-lab-title" }, "Stack & Queue Command Centre"),
            el("p", { className: "pq-aa-lab-desc" }, "Send robot commands into a LIFO Stack, a FIFO Queue, and a fixed-capacity Ring Buffer simultaneously.")
          ),
          el("span", { className: "pq-aa-pill pq-aa-pill-accent" }, "Week 4 · Stacks, Queues & Rings")
        ),
        el("div", { className: "pq-aa-toolbar" },
          el("span", { className: "pq-aa-label" }, "Enqueue / Push"),
          ROBOT_COMMANDS.map((cmd) => el("button", {
            type: "button",
            className: "pq-aa-btn pq-aa-btn-yolk",
            onclick: () => {
              dispatchEnqueueAll(state, cmd);
              render();
            }
          }, "+ " + cmd))
        ),
        el("div", { className: "pq-aa-toolbar" },
          el("button", {
            type: "button",
            className: "pq-aa-btn pq-aa-btn-primary",
            disabled: !state.stack.length && !state.queue.length && !r.size,
            onclick: () => {
              const sOut = state.stack.length ? state.stack.pop() : null;
              if (sOut) state.stackDone.push(sOut);
              const qOut = state.queue.length ? state.queue.shift() : null;
              if (qOut) state.queueDone.push(qOut);
              const rOut = r.size > 0 ? dequeueRing(state) : (r.lastFull = false, r.lastWrap = false, null);
              state.lastNote = "Dispatched next from all 3 — Stack: " + (sOut || "empty") +
                " · Queue: " + (qOut || "empty") + " · Ring Buffer: " + (rOut || "empty") + ".";
              render();
            }
          }, "Dispatch next (all 3)"),
          el("button", {
            type: "button",
            className: "pq-aa-btn",
            onclick: () => { loadArrivalBatch(); render(); }
          }, "Load 4-command batch"),
          el("button", {
            type: "button",
            className: "pq-aa-btn",
            onclick: () => { loadWrapDemo(); render(); }
          }, "Wrap-around demo"),
          el("div", { className: "pq-aa-group" },
            el("span", { className: "pq-aa-label" }, "Ring cap"),
            el("select", {
              className: "pq-aa-select",
              "aria-label": "Ring buffer capacity",
              onchange: (e) => {
                const cap = Number(e.target.value) || 5;
                const mode = state.overflowMode;
                state = createCommandCentreState(cap);
                state.overflowMode = mode;
                state.lastNote = "Reset with Ring Buffer capacity = " + cap + ".";
                render();
              }
            }, [4, 5, 6].map((c) => el("option", { value: String(c), selected: c === r.capacity }, String(c))))
          ),
          el("div", { className: "pq-aa-group" },
            el("span", { className: "pq-aa-label" }, "When full"),
            el("button", {
              type: "button",
              className: "pq-aa-btn",
              "aria-pressed": state.overflowMode === "reject" ? "true" : "false",
              onclick: () => { state.overflowMode = "reject"; render(); }
            }, "Reject"),
            el("button", {
              type: "button",
              className: "pq-aa-btn",
              "aria-pressed": state.overflowMode === "overwrite" ? "true" : "false",
              onclick: () => { state.overflowMode = "overwrite"; render(); }
            }, "Overwrite oldest")
          ),
          el("button", {
            type: "button",
            className: "pq-aa-btn",
            onclick: () => {
              const cap = state.ring.capacity;
              const mode = state.overflowMode;
              state = createCommandCentreState(cap);
              state.overflowMode = mode;
              render();
            }
          }, "Reset all")
        ),
        el("div", {
          className: "pq-aa-banner" + (bannerTone ? " pq-aa-banner-" + bannerTone : ""),
          role: "status",
          "aria-live": "polite"
        }, state.lastNote),
        el("div", { className: "pq-aa-cmd-grid" }, stackPanel, queuePanel, ringPanel)
      );

      host.replaceChildren(card);
    }

    loadArrivalBatch();
    render();
    return { destroy: () => {} };
  }

  // ---------------------------------------------------------------------------
  // Lab 3 View: Hash Depot (Linear Probing, m = 11)
  // ---------------------------------------------------------------------------

  let svgMarkerSeq = 0;

  function renderProbeArrowsSvg(m, op) {
    const W = 770;
    const H = 76;
    const slotW = W / m;
    const centerX = (idx) => idx * slotW + slotW / 2;
    const markerId = "pq-aa-arrow-" + (++svgMarkerSeq);

    const svg = svgEl("svg", {
      className: "pq-aa-probe-svg",
      viewBox: "0 0 " + W + " " + H,
      role: "img",
      "aria-label": op && op.visited && op.visited.length
        ? "Linear probe sequence: " + op.visited.join(" to ")
        : "Hash probe track"
    });

    const defs = svgEl("defs");
    const marker = svgEl("marker", {
      id: markerId,
      viewBox: "0 0 10 10",
      refX: "8",
      refY: "5",
      markerWidth: "6",
      markerHeight: "6",
      orient: "auto"
    }, svgEl("path", { d: "M 0 1 L 10 5 L 0 9 z", fill: "var(--aa-accent)" }));
    defs.appendChild(marker);
    svg.appendChild(defs);

    if (!op || !op.visited || !op.visited.length) {
      svg.appendChild(svgEl("text", {
        x: String(W / 2),
        y: "44",
        "text-anchor": "middle",
        "font-size": "13",
        "font-family": "var(--aa-mono)",
        fill: "var(--aa-ink2)"
      }, "Insert, search, or delete a sensor ID to trace h(key) = key % 11 and probe arrows."));
      return svg;
    }

    const hx = centerX(op.home);
    const labelX = Math.max(58, Math.min(W - 58, hx));
    svg.appendChild(svgEl("text", {
      x: labelX.toFixed(1),
      y: "16",
      "text-anchor": "middle",
      "font-size": "11",
      "font-weight": "700",
      "font-family": "var(--aa-mono)",
      fill: "var(--aa-accent)"
    }, op.key + " % " + m + " = " + op.home));

    svg.appendChild(svgEl("line", {
      x1: hx.toFixed(1),
      y1: "21",
      x2: hx.toFixed(1),
      y2: "66",
      stroke: "var(--aa-accent)",
      "stroke-width": "2.2",
      "marker-end": "url(#" + markerId + ")"
    }));

    for (let i = 0; i < op.visited.length - 1; i++) {
      const a = op.visited[i];
      const b = op.visited[i + 1];
      const x1 = centerX(a);
      const x2 = centerX(b);
      if (b === (a + 1) % m && b > a) {
        const midX = (x1 + x2) / 2;
        svg.appendChild(svgEl("path", {
          d: "M " + x1.toFixed(1) + " 66 Q " + midX.toFixed(1) + " 34 " + (x2 - 3).toFixed(1) + " 66",
          fill: "none",
          stroke: "var(--aa-accent)",
          "stroke-width": "2.2",
          "marker-end": "url(#" + markerId + ")"
        }));
      } else {
        // Wrap-around from slot 10 back to slot 0
        svg.appendChild(svgEl("path", {
          d: "M " + x1.toFixed(1) + " 66 C " + x1.toFixed(1) + " 24, " + x2.toFixed(1) + " 24, " + x2.toFixed(1) + " 66",
          fill: "none",
          stroke: "var(--aa-warn)",
          "stroke-width": "2.2",
          "stroke-dasharray": "5 3",
          "marker-end": "url(#" + markerId + ")"
        }));
        svg.appendChild(svgEl("text", {
          x: String(W / 2),
          y: "33",
          "text-anchor": "middle",
          "font-size": "10",
          "font-weight": "700",
          "font-family": "var(--aa-mono)",
          fill: "var(--aa-warn)"
        }, "wrap: (10 + 1) % 11 = 0"));
      }
    }

    return svg;
  }

  function mountHashDepotLab(host) {
    let state = createHashDepotState(HASH_SIZE);
    let keyInputVal = "25";

    function loadTombstoneTrap() {
      state = createHashDepotState(HASH_SIZE);
      for (const k of [14, 25, 36]) hashInsert(state, k);
      keyInputVal = "25";
      state.lastOp = {
        kind: "preset",
        key: 36,
        home: 3,
        visited: [3, 4, 5],
        targetSlot: 5,
        strandedSlot: -1,
        tone: "",
        text: "Tombstone trap loaded: 14, 25, 36 all hash to slot 3 (key % 11 = 3). Try Delete (clear to None) on 25, then Search 36 — then reset and try Delete (DEL tombstone) on 25."
      };
    }

    function loadCollisionChain() {
      state = createHashDepotState(HASH_SIZE);
      for (const k of [11, 22, 33, 44]) hashInsert(state, k);
      keyInputVal = "55";
      state.lastOp = {
        kind: "preset",
        key: 44,
        home: 0,
        visited: [0, 1, 2, 3],
        targetSlot: 3,
        strandedSlot: -1,
        tone: "warn",
        text: "Collision chain loaded: 11, 22, 33, 44 all map to 0 (key % 11 = 0). Try inserting 55 or 10 + 21 to watch wrap-around from slot 10 to slot 0."
      };
    }

    function loadHighLoad() {
      state = createHashDepotState(HASH_SIZE);
      for (const k of [10, 21, 32, 14, 25, 36, 17, 28, 39]) hashInsert(state, k);
      keyInputVal = "50";
      state.lastOp = {
        kind: "preset",
        key: 39,
        home: 6,
        visited: [6, 7, 8],
        targetSlot: 8,
        strandedSlot: -1,
        tone: "warn",
        text: "High load factor (α = 9/11 = 0.82). Primary clusters grow long and probe counts climb sharply."
      };
    }

    function parseSensorKey() {
      const raw = String(keyInputVal).trim();
      const num = Number(raw);
      if (raw === "" || !Number.isInteger(num) || num < 0 || num > 9999) {
        state.lastOp = {
          kind: "invalid",
          visited: [],
          tone: "bad",
          text: "Enter a whole-number sensor ID from 0 to 9999."
        };
        return null;
      }
      return num;
    }

    function render() {
      const m = hashMetrics(state);
      const op = state.lastOp;
      const visitedOrder = new Map();
      if (op && Array.isArray(op.visited)) {
        op.visited.forEach((slotIdx, stepIdx) => {
          if (!visitedOrder.has(slotIdx)) visitedOrder.set(slotIdx, stepIdx + 1);
        });
      }

      const keyField = el("input", {
        id: "pq-aa-hash-key",
        type: "number",
        min: "0",
        max: "9999",
        className: "pq-aa-input pq-aa-input-num",
        value: keyInputVal,
        "aria-label": "Sensor ID key",
        oninput: (e) => { keyInputVal = e.target.value; }
      });

      const slotsRow = el("div", { className: "pq-aa-hash-slots" }, state.slots.map((val, idx) => {
        const stepNum = visitedOrder.get(idx);
        let cls = "pq-aa-slot";
        if (val === null) cls += " pq-aa-slot-empty";
        else if (val === DEAD) cls += " pq-aa-slot-dead";

        if (op && op.kind === "search-broken" && idx === op.targetSlot) {
          cls += " pq-aa-slot-stop-bad";
        } else if (op && op.strandedSlot === idx) {
          cls += " pq-aa-slot-stranded";
        } else if (op && (op.kind === "search-hit" || op.kind === "insert") && idx === op.targetSlot) {
          cls += " pq-aa-slot-found";
        } else if (stepNum !== undefined) {
          cls += " pq-aa-slot-visited";
        }

        const homeInfo = typeof val === "number"
          ? ("h=" + (val % state.m) + (val % state.m === idx ? "" : " (+" + ((idx - (val % state.m) + state.m) % state.m) + ")"))
          : val === DEAD ? "tombstone" : "empty";

        return el("div", {
          className: cls,
          role: "group",
          "aria-label": "Slot " + idx + ": " + (val === null ? "None" : val === DEAD ? "DEL tombstone" : "key " + val)
        },
          stepNum !== undefined ? el("span", { className: "pq-aa-step-badge", title: "Probe step " + stepNum }, String(stepNum)) : null,
          el("span", { className: "pq-aa-slot-idx" }, "slot " + idx),
          el("span", { className: "pq-aa-slot-val" }, val === null ? "None" : val === DEAD ? "DEL" : String(val)),
          el("span", { className: "pq-aa-slot-meta" }, homeInfo)
        );
      }));

      const alphaColor = m.alpha > 0.7 ? "var(--aa-bad)" : m.alpha > 0.5 ? "var(--aa-warn)" : "var(--aa-ok)";
      const effAlphaColor = m.effectiveAlpha > 0.7 ? "var(--aa-bad)" : m.effectiveAlpha > 0.5 ? "var(--aa-warn)" : "var(--aa-ok)";

      const card = el("div", { className: "pq-aa-card" },
        el("div", { className: "pq-aa-lab-head" },
          el("div", null,
            el("h2", { className: "pq-aa-lab-title" }, "Hash Depot (Linear Probing)"),
            el("p", { className: "pq-aa-lab-desc" }, "Open-addressing hash table with m = 11 slots. Test linear probing, collisions, active vs effective load factor, and DEL tombstones.")
          ),
          el("span", { className: "pq-aa-pill pq-aa-pill-accent" }, "Week 8 · Hash Tables")
        ),
        el("div", { className: "pq-aa-metrics" },
          el("div", { className: "pq-aa-metric" },
            el("span", { className: "pq-aa-metric-k" }, "Table size (m)"),
            el("span", { className: "pq-aa-metric-v" }, String(m.m))
          ),
          el("div", { className: "pq-aa-metric" },
            el("span", { className: "pq-aa-metric-k" }, "Stored keys (n)"),
            el("span", { className: "pq-aa-metric-v" }, String(m.stored))
          ),
          el("div", { className: "pq-aa-metric" },
            el("span", { className: "pq-aa-metric-k" }, "Active load (", el("span", { style: { textTransform: "none" } }, "\u03b1"), ")"),
            el("span", { className: "pq-aa-metric-v", style: { color: alphaColor } }, m.alpha.toFixed(2)),
            el("span", { className: "pq-aa-metric-s" }, "stored / m = " + m.stored + "/" + m.m)
          ),
          el("div", { className: "pq-aa-metric" },
            el("span", { className: "pq-aa-metric-k" }, "Effective occupancy (", el("span", { style: { textTransform: "none" } }, "\u03b1_eff"), ")"),
            el("span", { className: "pq-aa-metric-v", style: { color: effAlphaColor } }, m.effectiveAlpha.toFixed(2)),
            el("span", { className: "pq-aa-metric-s" }, m.effectiveAlpha > 0.7 ? "High probe occupancy — rehash!" : "(stored + DEL) / m")
          ),
          el("div", { className: "pq-aa-metric" },
            el("span", { className: "pq-aa-metric-k" }, "DEL tombstones"),
            el("span", { className: "pq-aa-metric-v" }, String(m.tombstones))
          ),
          el("div", { className: "pq-aa-metric" },
            el("span", { className: "pq-aa-metric-k" }, "Collisions"),
            el("span", { className: "pq-aa-metric-v" }, String(m.collisions))
          ),
          el("div", { className: "pq-aa-metric" },
            el("span", { className: "pq-aa-metric-k" }, "Last probes"),
            el("span", { className: "pq-aa-metric-v" }, op && op.visited ? String(op.visited.length) : "0")
          )
        ),
        el("div", { className: "pq-aa-toolbar" },
          el("div", { className: "pq-aa-group" },
            el("label", { className: "pq-aa-label", for: "pq-aa-hash-key" }, "Sensor ID"),
            keyField
          ),
          el("button", {
            type: "button",
            className: "pq-aa-btn pq-aa-btn-primary",
            onclick: () => {
              const k = parseSensorKey();
              if (k !== null) hashInsert(state, k);
              render();
            }
          }, "Insert"),
          el("button", {
            type: "button",
            className: "pq-aa-btn pq-aa-btn-yolk",
            onclick: () => {
              const k = parseSensorKey();
              if (k !== null) hashSearch(state, k);
              render();
            }
          }, "Search"),
          el("button", {
            type: "button",
            className: "pq-aa-btn pq-aa-btn-warn",
            onclick: () => {
              const k = parseSensorKey();
              if (k !== null) hashDelete(state, k, true);
              render();
            }
          }, "Delete (DEL tombstone)"),
          el("button", {
            type: "button",
            className: "pq-aa-btn pq-aa-btn-bad",
            onclick: () => {
              const k = parseSensorKey();
              if (k !== null) hashDelete(state, k, false);
              render();
            }
          }, "Delete (clear to None)")
        ),
        el("div", { className: "pq-aa-toolbar" },
          el("span", { className: "pq-aa-label" }, "Presets"),
          el("button", {
            type: "button",
            className: "pq-aa-btn",
            onclick: () => { loadTombstoneTrap(); render(); }
          }, "Tombstone trap (14, 25, 36)"),
          el("button", {
            type: "button",
            className: "pq-aa-btn",
            onclick: () => { loadCollisionChain(); render(); }
          }, "Collision chain (11, 22, 33, 44)"),
          el("button", {
            type: "button",
            className: "pq-aa-btn",
            onclick: () => { loadHighLoad(); render(); }
          }, "High load (α = 0.82)"),
          el("button", {
            type: "button",
            className: "pq-aa-btn",
            onclick: () => {
              state = createHashDepotState(HASH_SIZE);
              render();
            }
          }, "Clear table")
        ),
        el("div", { className: "pq-aa-hash-stage" },
          el("div", { className: "pq-aa-hash-inner" },
            renderProbeArrowsSvg(state.m, op),
            slotsRow
          )
        ),
        el("div", {
          className: "pq-aa-banner" + (op && op.tone ? " pq-aa-banner-" + op.tone : ""),
          role: "status",
          "aria-live": "polite"
        }, op ? op.text : "Ready. Enter a sensor ID or load a preset."),
        el("p", { className: "pq-aa-footnote" }, "Linear probing rule: start at key % 11, advance by +1 mod 11 on collision, skip DEL markers on search, and stop at None. Why α_eff matters: DEL tombstones still lengthen search probe chains until the table is rehashed.")
      );

      host.replaceChildren(card);
    }

    loadTombstoneTrap();
    render();
    return { destroy: () => {} };
  }

  // ---------------------------------------------------------------------------
  // Lab 4 View: BST Sandbox
  // ---------------------------------------------------------------------------

  const BST_PRESETS = Object.freeze({
    balanced: Object.freeze({
      label: "Balanced order",
      keys: Object.freeze([40, 20, 60, 10, 30, 50, 70]),
      target: 70
    }),
    sorted: Object.freeze({
      label: "Sorted order — degenerate chain!",
      keys: Object.freeze([10, 20, 30, 40, 50, 60, 70]),
      target: 70
    })
  });

  function mountBstSandboxLab(host) {
    let insertedKeys = BST_PRESETS.balanced.keys.slice();
    let keyInputVal = "70";
    let activeSearch = null;
    let visibleStepCount = 0;
    let lastNote = "Balanced order loaded (40, 20, 60, 10, 30, 50, 70). Click Search 70 (or click any node), then compare with Sorted order.";
    let lastTone = "";
    let randSeed = 7;

    function runSearch(key, stepByStep) {
      const root = buildBst(insertedKeys);
      const res = bstSearch(root, key);
      activeSearch = {
        key,
        found: res.found,
        comparisons: res.comparisons,
        depth: res.depth,
        steps: res.steps,
        missSide: res.missSide
      };
      visibleStepCount = stepByStep ? Math.min(1, res.steps.length) : res.steps.length;
      updateSearchBanner();
    }

    function updateSearchBanner() {
      if (!activeSearch) return;
      if (!activeSearch.steps.length) {
        lastTone = "warn";
        lastNote = "Tree is empty (0 comparisons). Insert a key or load a preset.";
        return;
      }
      if (visibleStepCount < activeSearch.steps.length) {
        const cur = activeSearch.steps[visibleStepCount - 1];
        lastTone = "";
        lastNote = "Step " + visibleStepCount + " of " + activeSearch.steps.length +
          ": compare " + activeSearch.key + (cur.dir === "left" ? " < " : " > ") + cur.key +
          " (depth " + cur.depth + ") -> go " + cur.dir + ".";
        return;
      }
      if (activeSearch.found) {
        lastTone = "ok";
        lastNote = "Found " + activeSearch.key + " at depth " + activeSearch.depth +
          " in " + activeSearch.comparisons + " comparison" + (activeSearch.comparisons === 1 ? "" : "s") + ".";
      } else {
        lastTone = "bad";
        lastNote = "Key " + activeSearch.key + " not found after " + activeSearch.comparisons +
          " comparison" + (activeSearch.comparisons === 1 ? "" : "s") + " (reached empty " + activeSearch.missSide + " link).";
      }
    }

    function insertKey(key) {
      if (insertedKeys.includes(key)) {
        runSearch(key, false);
        lastTone = "warn";
        lastNote = "Key " + key + " is already in the tree (depth " + activeSearch.depth + ", " + activeSearch.comparisons + " comparisons). BST keys are unique.";
        return;
      }
      if (insertedKeys.length >= BST_MAX_NODES) {
        lastTone = "warn";
        lastNote = "Limit is " + BST_MAX_NODES + " nodes so the SVG stays readable. Clear the tree or load a preset.";
        return;
      }
      insertedKeys = insertedKeys.concat([key]);
      runSearch(key, false);
      lastTone = "ok";
      lastNote = "Inserted " + key + " at depth " + activeSearch.depth + " (" + activeSearch.comparisons + " comparison" + (activeSearch.comparisons === 1 ? "" : "s") + ").";
    }

    function renderTreeSvg(root) {
      const layout = bstLayout(root);
      const svg = svgEl("svg", {
        className: "pq-aa-bst-svg",
        viewBox: "0 0 " + layout.width + " " + layout.height,
        role: "img",
        "aria-label": "Binary Search Tree with " + layout.nodes.length + " nodes and height " + bstHeight(root)
      });

      if (!layout.nodes.length) {
        svg.appendChild(svgEl("text", {
          x: String(layout.width / 2),
          y: String(layout.height / 2),
          "text-anchor": "middle",
          "font-size": "14",
          "font-family": "var(--aa-mono)",
          fill: "var(--aa-ink2)"
        }, "Empty tree — insert a key or choose a preset."));
        return svg;
      }

      const shownSteps = activeSearch ? activeSearch.steps.slice(0, visibleStepCount) : [];
      const visitedKeys = new Map();
      shownSteps.forEach((st, idx) => visitedKeys.set(st.key, { step: idx + 1, dir: st.dir }));

      const activeEdgeSet = new Set();
      for (let i = 0; i < shownSteps.length - 1; i++) {
        activeEdgeSet.add(shownSteps[i].key + "->" + shownSteps[i + 1].key);
      }

      // Draw edges
      for (const edge of layout.edges) {
        const isHot = activeEdgeSet.has(edge.from.key + "->" + edge.to.key);
        svg.appendChild(svgEl("line", {
          x1: edge.from.x.toFixed(1),
          y1: edge.from.y.toFixed(1),
          x2: edge.to.x.toFixed(1),
          y2: edge.to.y.toFixed(1),
          stroke: isHot ? "var(--aa-accent)" : "var(--aa-line)",
          "stroke-width": isHot ? "3.2" : "2"
        }));
      }

      // If search completed with a miss, draw dashed empty-link pointer
      if (activeSearch && !activeSearch.found && visibleStepCount === activeSearch.steps.length && activeSearch.steps.length > 0) {
        const lastKey = activeSearch.steps[activeSearch.steps.length - 1].key;
        const lastNode = layout.byKey.get(lastKey);
        if (lastNode) {
          const dx = activeSearch.missSide === "left" ? -34 : 34;
          const nx = Math.max(24, Math.min(layout.width - 24, lastNode.x + dx));
          const ny = lastNode.y + 40;
          svg.appendChild(svgEl("line", {
            x1: lastNode.x.toFixed(1),
            y1: (lastNode.y + 18).toFixed(1),
            x2: nx.toFixed(1),
            y2: (ny - 10).toFixed(1),
            stroke: "var(--aa-bad)",
            "stroke-width": "2",
            "stroke-dasharray": "4 3"
          }));
          svg.appendChild(svgEl("text", {
            x: nx.toFixed(1),
            y: ny.toFixed(1),
            "text-anchor": "middle",
            "font-size": "11",
            "font-weight": "700",
            "font-family": "var(--aa-mono)",
            fill: "var(--aa-bad)"
          }, "None"));
        }
      }

      // Draw nodes
      for (const node of layout.nodes) {
        const visit = visitedKeys.get(node.key);
        const isHit = Boolean(visit && visit.dir === "hit" && visibleStepCount === activeSearch.steps.length);
        const isVisited = Boolean(visit);

        const fill = isHit ? "var(--aa-ok)" : isVisited ? "var(--aa-accent)" : "var(--aa-card)";
        const textFill = isHit || isVisited ? "#ffffff" : "var(--aa-ink)";
        const stroke = isHit ? "var(--aa-ok)" : isVisited ? "var(--aa-edge)" : "var(--aa-accent)";

        const g = svgEl("g", {
          className: "pq-aa-bst-node",
          role: "button",
          tabindex: "0",
          "aria-label": "Node " + node.key + ", depth " + node.depth + ". Click to trace search.",
          onclick: () => {
            keyInputVal = String(node.key);
            runSearch(node.key, false);
            render();
          },
          onkeydown: (e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              keyInputVal = String(node.key);
              runSearch(node.key, false);
              render();
            }
          }
        });

        if (node.depth === 0) {
          g.appendChild(svgEl("text", {
            x: node.x.toFixed(1),
            y: (node.y - 25).toFixed(1),
            "text-anchor": "middle",
            "font-size": "10",
            "font-weight": "700",
            "font-family": "var(--aa-mono)",
            fill: "var(--aa-ink2)"
          }, "ROOT"));
        }

        g.appendChild(svgEl("circle", {
          cx: node.x.toFixed(1),
          cy: node.y.toFixed(1),
          r: "19",
          fill,
          stroke,
          "stroke-width": isVisited ? "2.5" : "2"
        }));

        g.appendChild(svgEl("text", {
          x: node.x.toFixed(1),
          y: (node.y + 5).toFixed(1),
          "text-anchor": "middle",
          "font-size": "13",
          "font-weight": "700",
          "font-family": "var(--aa-mono)",
          fill: textFill
        }, String(node.key)));

        g.appendChild(svgEl("text", {
          x: (node.x + 22).toFixed(1),
          y: (node.y + 4).toFixed(1),
          "text-anchor": "start",
          "font-size": "10",
          "font-family": "var(--aa-mono)",
          fill: "var(--aa-ink2)"
        }, "d=" + node.depth));

        if (visit) {
          g.appendChild(svgEl("circle", {
            cx: (node.x - 16).toFixed(1),
            cy: (node.y - 16).toFixed(1),
            r: "9",
            fill: "var(--aa-yolk)",
            stroke: "var(--aa-edge)",
            "stroke-width": "1.2"
          }));
          g.appendChild(svgEl("text", {
            x: (node.x - 16).toFixed(1),
            y: (node.y - 12.5).toFixed(1),
            "text-anchor": "middle",
            "font-size": "10",
            "font-weight": "700",
            "font-family": "var(--aa-mono)",
            fill: "var(--aa-yolk-ink)"
          }, String(visit.step)));
        }

        svg.appendChild(g);
      }

      return svg;
    }

    function parseBstKey() {
      const raw = String(keyInputVal).trim();
      const num = Number(raw);
      if (raw === "" || !Number.isInteger(num) || num < 0 || num > 999) {
        lastTone = "bad";
        lastNote = "Enter a whole number from 0 to 999.";
        return null;
      }
      return num;
    }

    function render() {
      const root = buildBst(insertedKeys);
      const count = insertedKeys.length;
      const height = bstHeight(root);
      const minHeight = count > 0 ? Math.floor(Math.log2(count)) : -1;
      const isDegenerate = count >= 4 && height === count - 1;
      const isBalanced = count > 0 && height <= minHeight + 1;
      const shapeLabel = count === 0 ? "Empty" : isDegenerate ? "Degenerate chain O(n)" : isBalanced ? "Balanced O(log n)" : "Skewed";
      const shapeTone = count === 0 ? "" : isDegenerate ? "pq-aa-pill-bad" : isBalanced ? "pq-aa-pill-ok" : "pq-aa-pill-warn";

      const shownComparisons = activeSearch ? visibleStepCount : 0;
      const depthVal = activeSearch && activeSearch.found && visibleStepCount === activeSearch.steps.length
        ? String(activeSearch.depth)
        : "—";

      const keyField = el("input", {
        id: "pq-aa-bst-key",
        type: "number",
        min: "0",
        max: "999",
        className: "pq-aa-input pq-aa-input-num",
        value: keyInputVal,
        "aria-label": "BST key",
        oninput: (e) => { keyInputVal = e.target.value; }
      });

      const shownSteps = activeSearch ? activeSearch.steps.slice(0, visibleStepCount) : [];

      const card = el("div", { className: "pq-aa-card" },
        el("div", { className: "pq-aa-lab-head" },
          el("div", null,
            el("h2", { className: "pq-aa-lab-title" }, "BST Sandbox"),
            el("p", { className: "pq-aa-lab-desc" }, "Insert and search keys in an unbalanced Binary Search Tree. Click any node to check its depth and comparison count.")
          ),
          el("span", { className: "pq-aa-pill pq-aa-pill-accent" }, "Week 11 · Binary Search Trees")
        ),
        el("div", { className: "pq-aa-metrics" },
          el("div", { className: "pq-aa-metric" },
            el("span", { className: "pq-aa-metric-k" }, "Nodes (n)"),
            el("span", { className: "pq-aa-metric-v" }, String(count))
          ),
          el("div", { className: "pq-aa-metric" },
            el("span", { className: "pq-aa-metric-k" }, "Tree height"),
            el("span", { className: "pq-aa-metric-v" }, String(height)),
            el("span", { className: "pq-aa-metric-s" }, count === 0 ? "empty = -1" : height === 0 ? "1 level (single node = 0)" : (height + 1) + " levels")
          ),
          el("div", { className: "pq-aa-metric" },
            el("span", { className: "pq-aa-metric-k" }, "Node depth"),
            el("span", { className: "pq-aa-metric-v" }, depthVal),
            el("span", { className: "pq-aa-metric-s" }, "root = depth 0")
          ),
          el("div", { className: "pq-aa-metric" },
            el("span", { className: "pq-aa-metric-k" }, "Comparisons"),
            el("span", { className: "pq-aa-metric-v" }, String(shownComparisons)),
            el("span", { className: "pq-aa-metric-s" }, "last search / insert")
          ),
          el("div", { className: "pq-aa-metric" },
            el("span", { className: "pq-aa-metric-k" }, "Shape"),
            el("span", { className: "pq-aa-pill " + shapeTone, style: { marginTop: "4px", width: "fit-content" } }, shapeLabel)
          )
        ),
        el("div", { className: "pq-aa-toolbar" },
          el("div", { className: "pq-aa-group" },
            el("label", { className: "pq-aa-label", for: "pq-aa-bst-key" }, "Key"),
            keyField
          ),
          el("button", {
            type: "button",
            className: "pq-aa-btn pq-aa-btn-primary",
            onclick: () => {
              const k = parseBstKey();
              if (k !== null) insertKey(k);
              render();
            }
          }, "Insert"),
          el("button", {
            type: "button",
            className: "pq-aa-btn pq-aa-btn-yolk",
            onclick: () => {
              const k = parseBstKey();
              if (k !== null) runSearch(k, false);
              render();
            }
          }, "Search"),
          el("button", {
            type: "button",
            className: "pq-aa-btn",
            onclick: () => {
              const k = parseBstKey();
              if (k === null) { render(); return; }
              if (!activeSearch || activeSearch.key !== k || visibleStepCount >= activeSearch.steps.length) {
                runSearch(k, true);
              } else {
                visibleStepCount = Math.min(activeSearch.steps.length, visibleStepCount + 1);
                updateSearchBanner();
              }
              render();
            }
          }, activeSearch && visibleStepCount < activeSearch.steps.length ? "Next step" : "Step search")
        ),
        el("div", { className: "pq-aa-toolbar" },
          el("span", { className: "pq-aa-label" }, "Presets"),
          el("button", {
            type: "button",
            className: "pq-aa-btn",
            onclick: () => {
              insertedKeys = BST_PRESETS.balanced.keys.slice();
              keyInputVal = String(BST_PRESETS.balanced.target);
              runSearch(BST_PRESETS.balanced.target, false);
              lastNote = "Balanced order (" + insertedKeys.join(", ") + "): height = 2. Finding 70 takes only " + activeSearch.comparisons + " comparisons (depth " + activeSearch.depth + ").";
              render();
            }
          }, "Balanced order"),
          el("button", {
            type: "button",
            className: "pq-aa-btn pq-aa-btn-warn",
            onclick: () => {
              insertedKeys = BST_PRESETS.sorted.keys.slice();
              keyInputVal = String(BST_PRESETS.sorted.target);
              runSearch(BST_PRESETS.sorted.target, false);
              lastTone = "warn";
              lastNote = "Sorted order (" + insertedKeys.join(", ") + "): degenerate chain! Height = 6. Finding 70 takes " + activeSearch.comparisons + " comparisons (depth " + activeSearch.depth + ") — O(n) like a linked list.";
              render();
            }
          }, "Sorted order — degenerate chain!"),
          el("button", {
            type: "button",
            className: "pq-aa-btn",
            onclick: () => {
              const rng = makeRng(++randSeed * 53);
              const set = new Set();
              while (set.size < 7) set.add(10 + Math.floor(rng() * 85));
              insertedKeys = Array.from(set);
              const pick = insertedKeys[insertedKeys.length - 1];
              keyInputVal = String(pick);
              runSearch(pick, false);
              render();
            }
          }, "Random 7 keys"),
          el("button", {
            type: "button",
            className: "pq-aa-btn",
            onclick: () => {
              insertedKeys = [];
              activeSearch = null;
              visibleStepCount = 0;
              lastTone = "";
              lastNote = "Tree cleared. Insert keys one by one to see how insertion sequence controls height.";
              render();
            }
          }, "Clear tree")
        ),
        el("div", { className: "pq-aa-bst-stage" }, renderTreeSvg(root)),
        shownSteps.length
          ? el("div", { className: "pq-aa-trace-chips" },
              el("span", { className: "pq-aa-label" }, "Path"),
              shownSteps.map((st, idx) => {
                const isLast = idx === shownSteps.length - 1 && visibleStepCount === activeSearch.steps.length;
                const cls = "pq-aa-chip-step" +
                  (isLast && st.dir === "hit" ? " pq-aa-chip-hit" : isLast && !activeSearch.found ? " pq-aa-chip-miss" : "");
                const dirText = st.dir === "hit" ? " = match" : st.dir === "left" ? " -> L" : " -> R";
                return el("span", { className: cls }, (idx + 1) + ". " + st.key + dirText);
              })
            )
          : null,
        el("div", {
          className: "pq-aa-banner" + (lastTone ? " pq-aa-banner-" + lastTone : ""),
          role: "status",
          "aria-live": "polite"
        }, lastNote),
        el("p", { className: "pq-aa-footnote" },
          "Insert sequence: " + (insertedKeys.length ? insertedKeys.join(", ") : "none") +
          ". BST rule: smaller keys go left, larger keys go right. Height = longest root-to-leaf path in edges (empty = -1, single node = 0)."
        )
      );

      host.replaceChildren(card);
    }

    runSearch(70, false);
    lastNote = "Balanced order (40, 20, 60, 10, 30, 50, 70): height = 2. Finding 70 takes 3 comparisons (depth 2). Click \"Sorted order — degenerate chain!\" to compare.";
    render();
    return { destroy: () => {} };
  }

  // ---------------------------------------------------------------------------
  // Arena Shell & Mount Entry Point
  // ---------------------------------------------------------------------------

  function mount(container, opts) {
    const target = typeof container === "string"
      ? document.querySelector(container)
      : container;
    if (!target || typeof target.appendChild !== "function") {
      throw new TypeError("PQDsaArena.mount requires a valid DOM container.");
    }

    ensureStyles();

    const options = opts && typeof opts === "object" ? opts : {};
    const navigate = typeof options.navigate === "function" ? options.navigate : null;
    const onLabChange = typeof options.onLabChange === "function" ? options.onLabChange : null;

    let activeLab = resolveLabId(options.initialLab || options.lab || options.tab);
    let destroyed = false;
    let currentLabHandle = null;
    const activeTimers = new Set();

    const lifecycle = {
      isDestroyed: () => destroyed,
      trackTimer: (id) => activeTimers.add(id),
      untrackTimer: (id) => activeTimers.delete(id)
    };

    const rootEl = el("section", {
      className: "pq-aa-root",
      "aria-label": "DSA Algorithm Arena"
    });

    const tabsEl = el("div", {
      className: "pq-aa-tabs",
      role: "tablist",
      "aria-label": "Algorithm Arena labs"
    });

    const panelEl = el("div", {
      className: "pq-aa-panel",
      role: "tabpanel"
    });

    const navLinks = navigate
      ? el("div", { className: "pq-aa-nav-links" },
          el("button", { type: "button", className: "pq-aa-btn", onclick: () => navigate("structure-lab") }, "Structure Lab"),
          el("button", { type: "button", className: "pq-aa-btn", onclick: () => navigate("trace-it") }, "Trace It"),
          el("button", { type: "button", className: "pq-aa-btn", onclick: () => navigate("complexity-lab") }, "Complexity Lab")
        )
      : null;

    const headEl = el("div", { className: "pq-aa-head" },
      el("div", null,
        el("div", { className: "pq-aa-eyebrow" }, "DSA · Interactive Visual Labs"),
        el("h1", { className: "pq-aa-title" }, "Algorithm Arena"),
        el("p", { className: "pq-aa-sub" }, "Explore sorting races, stack/queue/ring buffers, linear-probing hash tables, and binary search trees. Practice sandbox — no grades.")
      ),
      navLinks
    );

    rootEl.appendChild(headEl);
    rootEl.appendChild(tabsEl);
    rootEl.appendChild(panelEl);

    function teardownCurrentLab() {
      if (currentLabHandle && typeof currentLabHandle.destroy === "function") {
        try { currentLabHandle.destroy(); } catch {}
      }
      currentLabHandle = null;
      for (const id of activeTimers) {
        clearInterval(id);
        clearTimeout(id);
      }
      activeTimers.clear();
    }

    function renderTabs() {
      tabsEl.replaceChildren(...LABS.map((lab) => el("button", {
        type: "button",
        role: "tab",
        id: "pq-aa-tab-" + lab.id,
        className: "pq-aa-tab",
        "aria-selected": lab.id === activeLab ? "true" : "false",
        "data-lab": lab.id,
        onclick: () => selectLab(lab.id)
      },
        el("span", { className: "pq-aa-tab-week" }, lab.weekLabel),
        el("span", { className: "pq-aa-tab-name" }, lab.shortTitle)
      )));
    }

    function mountActiveLab() {
      if (destroyed) return;
      teardownCurrentLab();
      panelEl.setAttribute("aria-labelledby", "pq-aa-tab-" + activeLab);
      panelEl.replaceChildren();
      if (activeLab === "sorting-arena") {
        currentLabHandle = mountSortingLab(panelEl, lifecycle);
      } else if (activeLab === "stack-queue-command") {
        currentLabHandle = mountCommandCentreLab(panelEl, lifecycle);
      } else if (activeLab === "hash-depot") {
        currentLabHandle = mountHashDepotLab(panelEl, lifecycle);
      } else {
        currentLabHandle = mountBstSandboxLab(panelEl, lifecycle);
      }
    }

    function selectLab(labId) {
      if (destroyed) return;
      const next = resolveLabId(labId);
      activeLab = next;
      renderTabs();
      mountActiveLab();
      if (onLabChange) {
        try { onLabChange(activeLab); } catch {}
      }
    }

    function destroy() {
      if (destroyed) return;
      destroyed = true;
      teardownCurrentLab();
      if (rootEl.parentNode) {
        rootEl.parentNode.removeChild(rootEl);
      }
    }

    target.replaceChildren(rootEl);
    renderTabs();
    mountActiveLab();

    return {
      destroy,
      selectLab,
      getActiveLab: () => activeLab
    };
  }

  // ---------------------------------------------------------------------------
  // Frozen Non-Writable Global Export
  // ---------------------------------------------------------------------------

  const models = Object.freeze({
    DEAD,
    HASH_SIZE,
    SORT_ALGORITHMS,
    generateDataset,
    buildSortFrames,
    createCommandCentreState,
    dispatchEnqueueAll,
    popStack,
    dequeueQueue,
    dequeueRing,
    createHashDepotState,
    hashProbe,
    hashInsert,
    hashSearch,
    hashDelete,
    hashMetrics,
    buildBst,
    bstHeight,
    bstSearch,
    bstLayout
  });

  const api = Object.freeze({
    version: "1.0.0",
    LABS,
    labs: LABS,
    resolveLabId,
    mount,
    models
  });

  try {
    Object.defineProperty(globalThis, "PQDsaArena", {
      value: api,
      writable: false,
      configurable: false,
      enumerable: true
    });
  } catch {
    globalThis.PQDsaArena = api;
  }
})();
