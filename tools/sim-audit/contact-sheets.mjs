// Visual 2x3 contact-sheet generator for PHY102 simulations (zero external npm deps beyond Playwright).
// usage:
//   node tools/sim-audit/contact-sheets.mjs <sims-folder> <out-dir> [width] [height] [--sims=a,b] [--predict-verify-unlocked]
//
// States captured:
//   At width >= 1000 (e.g. 1240x760):
//     default, each .seg-row button (excluding role="tab"), all-min, all-max,
//     and each of the first 6 visible enabled sliders alone at min and max.
//   At width < 1000 (e.g. 760x760, 390x700):
//     default, each .seg-row button (excluding role="tab"), all-min, all-max.
//   For predict-verify (automatically included when present, or via --predict-verify-unlocked):
//     all 3 modes after Run & Verify with correct, 20%-off, and wildly wrong (5x) predictions.
//
// Tiles are composited 2 columns x 3 rows (6 per sheet) with a crisp "<sim> | <state>" header bar
// into <out-dir>/<sim>-<width>-sheet<N>.png.
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";

const require = createRequire(import.meta.url);
const { chromium } = (() => {
  try { return require("playwright"); }
  catch { return require("/opt/npm-tools/node_modules/playwright"); }
})();

const pos = [];
let ONLY = null;
let forcePVUnlocked = false;

for (const arg of process.argv.slice(2)) {
  if (arg.startsWith("--sims=")) {
    ONLY = arg.slice("--sims=".length).split(",").map(s => s.trim()).filter(Boolean);
  } else if (arg === "--predict-verify-unlocked") {
    forcePVUnlocked = true;
  } else if (!arg.startsWith("--")) {
    pos.push(arg);
  }
}

if (pos.length < 2) {
  console.error("Usage: node tools/sim-audit/contact-sheets.mjs <sims-folder> <out-dir> [width] [height] [--sims=a,b] [--predict-verify-unlocked]");
  process.exit(1);
}

const DIR = path.resolve(pos[0]);
const OUT = path.resolve(pos[1]);
const W = pos[2] ? +pos[2] : 1240;
const H = pos[3] ? +pos[3] : (W < 720 ? 700 : 760);
if (!ONLY && pos[4]) ONLY = pos[4].split(",").map(s => s.trim()).filter(Boolean);

fs.mkdirSync(OUT, { recursive: true });

const sims = fs.readdirSync(DIR)
  .filter(f => f.endsWith(".html") && f !== "index.html")
  .sort()
  .map(f => f.replace(".html", ""))
  .filter(s => !ONLY || ONLY.includes(s));

const COLS = 2;
const ROWS = 3;
const PER_SHEET = COLS * ROWS;
const TILE_W = W <= 500 ? W : (W <= 800 ? 560 : 760);
const TILE_H = Math.round(TILE_W * H / W);
const BAR_H = 28;
const PAD = 12;

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

async function renderSheet(sheetPage, sim, batch, sheetNum) {
  const rowsUsed = Math.ceil(batch.length / COLS);
  const sheetW = COLS * TILE_W + (COLS + 1) * PAD;
  const sheetH = rowsUsed * (TILE_H + BAR_H) + (rowsUsed + 1) * PAD;

  const tilesHtml = batch.map(t => {
    const b64 = t.buf.toString("base64");
    const title = escapeHtml(`${sim} | ${t.label}`);
    return `<div class="tile"><div class="bar">${title}</div><img src="data:image/png;base64,${b64}" width="${TILE_W}" height="${TILE_H}"></div>`;
  }).join("");

  const html = `<!doctype html><html><head><meta charset="utf-8"><style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body { width: ${sheetW}px; height: ${sheetH}px; background: #cbd5e1; overflow: hidden; }
    .grid {
      display: grid;
      grid-template-columns: repeat(${COLS}, ${TILE_W}px);
      gap: ${PAD}px;
      padding: ${PAD}px;
    }
    .tile {
      width: ${TILE_W}px;
      background: #ffffff;
      border: 1px solid #475569;
      border-radius: 5px;
      overflow: hidden;
      box-shadow: 0 1px 3px rgba(15, 23, 42, 0.18);
    }
    .bar {
      height: ${BAR_H}px;
      line-height: ${BAR_H}px;
      padding: 0 10px;
      background: #0f172a;
      color: #f8fafc;
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      font-size: 13px;
      font-weight: 700;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .tile img {
      display: block;
      width: ${TILE_W}px;
      height: ${TILE_H}px;
      object-fit: contain;
      background: #fbfaf8;
    }
  </style></head><body><div class="grid">${tilesHtml}</div></body></html>`;

  await sheetPage.setViewportSize({ width: sheetW, height: sheetH });
  await sheetPage.setContent(html, { waitUntil: "load" });
  await sheetPage.evaluate(() => Promise.all([...document.images].map(img => img.decode().catch(() => {}))));
  const outPath = path.join(OUT, `${sim}-${W}-sheet${sheetNum}.png`);
  await sheetPage.screenshot({ path: outPath });
  return outPath;
}

const browser = await chromium.launch();

async function processSim(sim, sheetPage) {
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const url = "file://" + path.join(DIR, sim + ".html");
  const tiles = [];

  const snap = async (label) => {
    await page.waitForTimeout(220);
    const buf = await page.screenshot({ type: "png" });
    tiles.push({ label, buf });
  };

  const setRange = (idx, val) => page.evaluate(([idx, val]) => {
    const r = document.querySelectorAll('input[type="range"]')[idx];
    if (!r || r.disabled) return;
    r.value = val === "min" ? r.min : (val === "max" ? r.max : String(val));
    r.dispatchEvent(new Event("input", { bubbles: true }));
    r.dispatchEvent(new Event("change", { bubbles: true }));
  }, [idx, val]);

  const setAllRanges = (which) => page.evaluate((which) => {
    for (const r of document.querySelectorAll('input[type="range"]')) {
      if (r.disabled || r.offsetParent === null) continue;
      r.value = which === "min" ? r.min : r.max;
      r.dispatchEvent(new Event("input", { bubbles: true }));
      r.dispatchEvent(new Event("change", { bubbles: true }));
    }
  }, which);

  // 1. Default state
  await page.goto(url);
  await page.waitForTimeout(450);
  await snap("default");

  const meta = await page.evaluate(() => {
    const segBtns = [...document.querySelectorAll(".seg-row button")]
      .map((b, i) => ({
        i,
        text: b.textContent.trim().replace(/\s+/g, " ").slice(0, 26),
        pressed: b.getAttribute("aria-pressed"),
        skip: b.getAttribute("role") === "tab" || Boolean(b.closest('[role="tablist"]')) || b.disabled || b.offsetParent === null
      }))
      .filter(b => !b.skip && b.text);

    const ranges = [...document.querySelectorAll('input[type="range"]')]
      .map((r, i) => {
        const lbl = (r.labels && r.labels[0] && r.labels[0].textContent) || r.getAttribute("aria-label") || r.id || `slider${i + 1}`;
        return {
          i,
          label: lbl.trim().replace(/\s+/g, " ").slice(0, 24),
          value: r.value,
          min: r.min,
          max: r.max,
          skip: r.disabled || r.offsetParent === null
        };
      })
      .filter(r => !r.skip);

    return { segBtns, ranges };
  });

  // 2. Mode / preset buttons (.seg-row button, excluding role="tab")
  for (const btn of meta.segBtns) {
    await page.goto(url);
    await page.waitForTimeout(300);
    const res = await page.evaluate((idx) => {
      const b = document.querySelectorAll(".seg-row button")[idx];
      if (!b || b.disabled || b.offsetParent === null) return { ok: false };
      const before = b.getAttribute("aria-pressed");
      b.click();
      const after = b.getAttribute("aria-pressed");
      return { ok: true, before, after };
    }, btn.i);
    if (!res.ok) continue;
    // If button was already pressed in default and stayed pressed (radio button), skip duplicate of default
    if (res.before === "true" && res.after === "true") continue;
    const tag = (res.before === "true" && res.after === "false") ? `${btn.text} (off)` : btn.text;
    await snap(tag);
  }

  // 3. all-min & all-max (from default)
  await page.goto(url);
  await page.waitForTimeout(300);
  await setAllRanges("min");
  await snap("all-min");

  await page.goto(url);
  await page.waitForTimeout(300);
  await setAllRanges("max");
  await snap("all-max");

  // 4. At desktop width (>= 1000): first 6 visible enabled sliders alone at min and max
  if (W >= 1000) {
    const firstSix = meta.ranges.slice(0, 6);
    for (const r of firstSix) {
      await page.goto(url);
      await page.waitForTimeout(240);
      await setRange(r.i, "min");
      await snap(`${r.label} = min`);

      await page.goto(url);
      await page.waitForTimeout(240);
      await setRange(r.i, "max");
      await snap(`${r.label} = max`);
    }
  }

  // 5. Extra unlocked-state tiles for predict-verify (all 3 modes x correct / 20%-off / wildly wrong)
  if (sim === "predict-verify" || (forcePVUnlocked && sim === "predict-verify")) {
    const pvModes = [
      { id: "sysRC", tag: "RC" },
      { id: "sysGen", tag: "Gen" },
      { id: "sysCam", tag: "2-Lens" }
    ];
    const variants = [
      { name: "correct", mult: 1.0 },
      { name: "20%-off", mult: 1.2 },
      { name: "5x-wrong", mult: 5.0 }
    ];
    await page.goto(url);
    await page.waitForTimeout(350);
    for (const m of pvModes) {
      for (const v of variants) {
        const ok = await page.evaluate(([modeId, mult]) => {
          const btn = document.getElementById(modeId);
          const inp = document.getElementById("numPred");
          const ver = document.getElementById("btnVerify");
          if (!btn || !inp || !ver || !window.demo?.getState) return false;
          btn.click();
          const st = window.demo.getState();
          const tv = Number(st.trueValue);
          if (!Number.isFinite(tv)) return false;
          const pred = tv === 0 ? (mult === 1 ? 0 : 1) : Number((tv * mult).toPrecision(4));
          inp.value = String(pred);
          inp.dispatchEvent(new Event("input", { bubbles: true }));
          inp.dispatchEvent(new Event("change", { bubbles: true }));
          ver.click();
          return true;
        }, [m.id, v.mult]);
        if (ok) await snap(`unlocked ${m.tag} (${v.name})`);
      }
    }
  }

  await ctx.close();

  const sheetPaths = [];
  for (let i = 0; i < tiles.length; i += PER_SHEET) {
    const batch = tiles.slice(i, i + PER_SHEET);
    const p = await renderSheet(sheetPage, sim, batch, Math.floor(i / PER_SHEET) + 1);
    sheetPaths.push(p);
  }
  console.log(`${sim} (${W}x${H}): ${tiles.length} states -> ${sheetPaths.length} sheet(s)`);
  return sheetPaths.length;
}

const queue = [...sims];
const workers = Math.min(4, Math.max(1, sims.length));
let totalSheets = 0;

await Promise.all(Array.from({ length: workers }, async () => {
  const sheetCtx = await browser.newContext({ viewport: { width: 1600, height: 1600 }, deviceScaleFactor: 1 });
  const sheetPage = await sheetCtx.newPage();
  while (queue.length) {
    const sim = queue.shift();
    const n = await processSim(sim, sheetPage);
    totalSheets += n;
  }
  await sheetCtx.close();
}));

await browser.close();
console.log(`TOTAL contact sheets at ${W}x${H}: ${totalSheets} (${sims.length} sims) -> ${OUT}`);
