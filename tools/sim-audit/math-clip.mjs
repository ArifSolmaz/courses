import { createRequire } from "node:module"; import fs from "node:fs";
const require = createRequire(import.meta.url);
const { chromium } = (() => { try { return require("playwright"); } catch { return require("/opt/npm-tools/node_modules/playwright"); } })();
// usage: node tools/sim-audit/math-clip.mjs <sims-folder> <width> <height>
// Opens every tab of every simulation and reports MathML formulas whose content runs
// past the edge of the card or panel that holds them (the end of the line is hidden).
const D = process.argv[2].replace(/\/?$/, "/"); const [W, H] = [+process.argv[3], +process.argv[4]];
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: W, height: H } });
let total = 0;
for (const f of fs.readdirSync(D).filter(f => f.endsWith('.html') && f !== 'index.html')) {
  await p.goto("file://" + D + f); await p.waitForTimeout(500);
  const out = [];
  for (const tab of ['Formulas', 'How it works', 'Explore', 'Guide']) {
    const t = p.getByRole('tab', { name: tab, exact: true }).or(p.getByRole('button', { name: tab, exact: true })).first();
    if (!(await t.count())) continue; await t.click(); await p.waitForTimeout(300);
    const r = await p.evaluate(() => [...document.querySelectorAll('math')].filter(m => m.offsetParent || m.getClientRects().length).map(m => {
      const mr0 = m.getBoundingClientRect(); let R = mr0.right, L = mr0.left; for (const d of m.querySelectorAll('*')) { const q = d.getBoundingClientRect(); if (q.width) { R = Math.max(R, q.right); L = Math.min(L, q.left); } } const mr = { right: R, left: L, width: mr0.width }; let c = m.parentElement;
      while (c && getComputedStyle(c).overflowX === 'visible' && getComputedStyle(c).overflow === 'visible' && c !== document.body) c = c.parentElement;
      const cr = c.getBoundingClientRect(); const cut = Math.max(0, mr.right - cr.right, cr.left - mr.left);
      const scrollable = c && /(auto|scroll)/.test(getComputedStyle(c).overflowX) && c.scrollWidth > c.clientWidth + 1;
      return cut > 2 && mr.width > 0 ? { txt: m.textContent.replace(/\s+/g, ' ').slice(0, 50), cut: Math.round(cut), scrollable } : null;
    }).filter(Boolean));
    r.forEach(x => out.push(`${tab}: cut ${x.cut}px${x.scrollable ? ' (scrolls)' : ' (HIDDEN)'} — ${x.txt}`));
  }
  if (out.length) { total += out.length; console.log(f.replace('.html', ''), out.length); out.slice(0, 3).forEach(o => console.log('   ', o)); }
}
console.log('TOTAL clipped formulas at', W, ':', total); await b.close();
