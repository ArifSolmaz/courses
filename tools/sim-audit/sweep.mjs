// Edge-case sweep for PHY102 simulations.
// For every sim: every mode button × every slider at min and max, plus all-min / all-max,
// at a given viewport. Records every canvas fillText/strokeText of the last full redraw,
// converts to CSS px, and flags: tiny text, overlapping text, text off the canvas,
// NaN/Infinity/undefined in canvas text or readouts, clipped numeric inputs, page errors, page scrolling.
import { createRequire } from "node:module";
import fs from "node:fs";
const require = createRequire(import.meta.url);
const { chromium } = (() => { try { return require("playwright"); } catch { return require("/opt/npm-tools/node_modules/playwright"); } })();

const DIR = process.argv[2];             // folder with sims
const OUT = process.argv[3];             // output folder
const W = +process.argv[4], H = +process.argv[5];
const ONLY = process.argv[6] ? process.argv[6].split(",") : null; // optional 4th arg after W H: sim list
const MIN_PX = 11.5;
fs.mkdirSync(OUT + "/shots", { recursive: true });

const HOOK = `(() => {
  const P = CanvasRenderingContext2D.prototype;
  const gens = new WeakMap(); window.__txt = [];
  const full = (ctx, x, y, w, h) => { const c = ctx.canvas; const t = ctx.getTransform();
    const X0 = t.a*x + t.c*y + t.e, Y0 = t.b*x + t.d*y + t.f, X1 = t.a*(x+w) + t.c*(y+h) + t.e, Y1 = t.b*(x+w) + t.d*(y+h) + t.f;
    return Math.min(X0,X1) <= 1 && Math.min(Y0,Y1) <= 1 && Math.max(X0,X1) >= c.width - 1 && Math.max(Y0,Y1) >= c.height - 1; };
  const bump = (ctx) => { const c = ctx.canvas; gens.set(c, (gens.get(c) || 0) + 1); window.__txt = window.__txt.filter(r => r.canvas !== c); };
  const oc = P.clearRect; P.clearRect = function (x, y, w, h) { if (full(this, x, y, w, h)) bump(this); return oc.apply(this, arguments); };
  const of = P.fillRect; P.fillRect = function (x, y, w, h) { if (full(this, x, y, w, h)) bump(this); return of.apply(this, arguments); };
  const rec = (ctx, text, x, y) => { try {
    const c = ctx.canvas; if (!c.isConnected) return; const s = String(text); if (!s.trim()) return;
    const t = ctx.getTransform(); const m = ctx.measureText(s);
    const fpx = parseFloat((ctx.font.match(/([\\d.]+)px/) || [0, 10])[1]);
    const sx = Math.hypot(t.a, t.b), sy = Math.hypot(t.c, t.d);
    const k = c.clientWidth / c.width;
    let w = m.width, h = fpx; let x0 = x;
    if (ctx.textAlign === 'center') x0 -= w / 2; else if (ctx.textAlign === 'right' || ctx.textAlign === 'end') x0 -= w;
    let y0 = y; const b = ctx.textBaseline;
    if (b === 'middle') y0 -= h / 2; else if (b === 'top' || b === 'hanging') y0 += 0; else if (b === 'bottom' || b === 'ideographic') y0 -= h; else y0 -= h * 0.8;
    const pts = [[x0, y0], [x0 + w, y0], [x0, y0 + h], [x0 + w, y0 + h]].map(([px, py]) => [(t.a*px + t.c*py + t.e) * k, (t.b*px + t.d*py + t.f) * k]);
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    window.__txt.push({ canvas: c, cid: c.id || ('c' + [...document.querySelectorAll('canvas')].indexOf(c)), text: s,
      x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys),
      css: fpx * sy * k, alpha: ctx.globalAlpha, cw: c.clientWidth, ch: c.clientHeight, rot: Math.abs(t.b) > 1e-6 });
  } catch (e) {} };
  const ft = P.fillText; P.fillText = function (s, x, y) { rec(this, s, x, y); return ft.apply(this, arguments); };
  const st = P.strokeText; P.strokeText = function (s, x, y) { rec(this, s, x, y); return st.apply(this, arguments); };
})();`;

function analyse(recs) {
  const issues = [];
  // de-duplicate identical draws
  const seen = new Set(); const R = [];
  for (const r of recs) { const k = r.cid + '|' + r.text + '|' + Math.round(r.x) + '|' + Math.round(r.y); if (!seen.has(k)) { seen.add(k); R.push(r); } }
  for (const r of R) {
    if (r.alpha < 0.15) continue;
    if (r.css < MIN_PX) issues.push({ kind: 'tiny', text: r.text, px: +r.css.toFixed(1) });
    if (r.x < -2 || r.y < -2 || r.x + r.w > r.cw + 2 || r.y + r.h > r.ch + 2) issues.push({ kind: 'offcanvas', text: r.text });
    if (/NaN|Infinity|undefined|null/.test(r.text)) issues.push({ kind: 'badnum', text: r.text });
  }
  for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) {
    const a = R[i], b = R[j]; if (a.cid !== b.cid || a.alpha < 0.15 || b.alpha < 0.15) continue;
    if (a.text === b.text) continue;
    const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
    if (ox > 1 && oy > 1) { const area = ox * oy, small = Math.min(a.w * a.h, b.w * b.h);
      if (small > 0 && area / small > 0.15) issues.push({ kind: 'overlap', text: a.text + '  ⟷  ' + b.text, frac: +(area / small).toFixed(2) }); }
  }
  return issues;
}

const sims = fs.readdirSync(DIR).filter(f => f.endsWith('.html') && f !== 'index.html').map(f => f.replace('.html', '')).filter(s => !ONLY || ONLY.includes(s));
const browser = await chromium.launch();
const report = {};

async function runSim(sim) {
  const ctx = await browser.newContext({ viewport: { width: W, height: H } });
  await ctx.addInitScript(HOOK);
  const page = await ctx.newPage();
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  const url = 'file://' + DIR + '/' + sim + '.html';
  await page.goto(url); await page.waitForTimeout(700);
  const ctrl = await page.evaluate(() => {
    const ranges = [...document.querySelectorAll('input[type=range]')].map((r, i) => {
      const lab = (r.labels && r.labels[0] && r.labels[0].textContent) || r.getAttribute('aria-label') || r.id || ('range' + i);
      return { i, label: lab.trim().replace(/\s+/g, ' ').slice(0, 40), min: r.min, max: r.max, value: r.value };
    });
    const buttons = [...document.querySelectorAll('button')].map((b, i) => ({ i, text: b.textContent.trim().replace(/\s+/g, ' ').slice(0, 30) }))
      .filter(b => b.text && !/^(reset|play|pause|spin|drop|launch|run|random)/i.test(b.text));
    return { ranges, buttons };
  });
  const modes = [{ i: -1, text: '(default)' }, ...ctrl.buttons];
  const states = [];
  const capture = async (name) => {
    await page.waitForTimeout(350);
    const res = await page.evaluate(() => {
      const recs = window.__txt.map(r => ({ ...r, canvas: undefined }));
      const ro = [...document.querySelectorAll('body *')].filter(e => e.children.length === 0 && e.offsetParent && /NaN|Infinity|undefined|null/.test(e.textContent)).map(e => e.textContent.trim()).slice(0, 5);
      const mc = document.createElement('canvas').getContext('2d');
      const inputcut = [];
      for (const el of document.querySelectorAll('input[type=number]')) {
        if (!el.offsetParent) continue;
        const val = String(el.value ?? '');
        const cands = new Set(val ? [val] : []);
        const sl = el.closest('.ctl')?.querySelector('input[type=range]');
        if (sl) {
          const mn = parseFloat(sl.min), mx = parseFloat(sl.max), st = parseFloat(sl.step);
          const dec = (String(sl.step).split('.')[1] || '').length;
          if (Number.isFinite(mn) && Number.isFinite(mx)) {
            cands.add(String(mn)); cands.add(String(mx));
            if (Number.isFinite(st) && st > 0 && dec > 0) {
              cands.add(Number((mn + st).toFixed(dec)).toString());
              cands.add(Number((mx - st).toFixed(dec)).toString());
            }
          }
        }
        const cs = getComputedStyle(el);
        mc.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
        let worstVal = val, worstTw = 0;
        for (const s of cands) { const w = mc.measureText(s).width; if (w > worstTw) { worstTw = w; worstVal = s; } }
        // In Chromium Blink, input[type=number].clientWidth already excludes border + padding;
        // when native spinbuttons are active (appearance !== textfield/none), reserve 15px for them.
        const hasSpin = cs.appearance !== 'textfield' && cs.appearance !== 'none';
        const avail = el.clientWidth - (hasSpin ? 15 : 0);
        if (el.scrollWidth > el.clientWidth + 0.5 || worstTw + 3 > avail) {
          inputcut.push(`${el.id || 'num'}="${worstVal}" (${Math.round(worstTw)}px > ${Math.round(avail)}px${hasSpin ? ', spin' : ''})`);
        }
      }
      return { recs, ro, inputcut, sw: document.documentElement.scrollWidth, sh: document.documentElement.scrollHeight };
    });
    const issues = analyse(res.recs);
    res.ro.forEach(t => issues.push({ kind: 'badreadout', text: t }));
    res.inputcut.forEach(t => issues.push({ kind: 'inputcut', text: t }));
    if (res.sw > W + 1 || res.sh > H + 1) issues.push({ kind: 'scroll', text: `${res.sw}x${res.sh}` });
    errors.splice(0).forEach(e => issues.push({ kind: 'error', text: e }));
    const st = { name, issues };
    if (issues.some(x => x.kind !== 'tiny')) {
      const f = `${sim}__${states.length}.png`; await page.screenshot({ path: OUT + '/shots/' + f }); st.shot = f;
    }
    states.push(st);
  };
  const setRange = (i, which) => page.evaluate(([i, which]) => {
    const r = document.querySelectorAll('input[type=range]')[i]; if (!r) return;
    r.value = which === 'min' ? r.min : which === 'max' ? r.max : which;
    r.dispatchEvent(new Event('input', { bubbles: true })); r.dispatchEvent(new Event('change', { bubbles: true }));
  }, [i, which]);
  for (const m of modes) {
    await page.goto(url); await page.waitForTimeout(500);
    if (m.i >= 0) { await page.evaluate(i => document.querySelectorAll('button')[i] && document.querySelectorAll('button')[i].click(), m.i); await page.waitForTimeout(300); }
    const live = await page.evaluate(() => [...document.querySelectorAll('input[type=range]')].map(r => ({ v: r.value, dis: r.disabled || r.offsetParent === null })));
    await capture(`${m.text} | default`);
    for (const r of ctrl.ranges) {
      if (!live[r.i] || live[r.i].dis) continue;
      const vals = ['min', 'max']; if (+r.min < 0 && +r.max > 0) vals.push('0');
      for (const w of vals) { await setRange(r.i, w); await capture(`${m.text} | ${r.label} = ${w}`); }
      await setRange(r.i, live[r.i].v);
    }
    for (const w of ['min', 'max']) { for (const r of ctrl.ranges) if (live[r.i] && !live[r.i].dis) await setRange(r.i, w); await capture(`${m.text} | ALL ${w}`); }
  }
  await ctx.close();
  report[sim] = { controls: ctrl, states };
  const n = states.filter(s => s.issues.length).length;
  console.log(`${sim}: ${states.length} states, ${n} with issues`);
}

const queue = [...sims]; const workers = 4;
await Promise.all(Array.from({ length: workers }, async () => { while (queue.length) await runSim(queue.shift()); }));
await browser.close();
fs.writeFileSync(OUT + '/report.json', JSON.stringify(report, null, 1));
