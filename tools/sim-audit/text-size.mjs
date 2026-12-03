import { createRequire } from "node:module"; import fs from "node:fs";
const require = createRequire(import.meta.url);
const { chromium } = (() => { try { return require("playwright"); } catch { return require("/opt/npm-tools/node_modules/playwright"); } })();
const DIR = process.argv[2]; const [W,H] = [+process.argv[3], +process.argv[4]];
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: W, height: H } });
const rows = [];
for (const f of fs.readdirSync(DIR).filter(f => f.endsWith('.html') && f !== 'index.html')) {
  await p.goto('file://' + DIR + '/' + f); await p.waitForTimeout(300);
  const r = await p.evaluate(() => { const out = {};
    for (const e of document.querySelectorAll('body *')) { if (!e.offsetParent || e.closest('canvas,svg')) continue;
      const own = [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()); if (!own) continue;
      const px = parseFloat(getComputedStyle(e).fontSize); const k = Math.floor(px); out[k] = (out[k] || 0) + 1; }
    return out; });
  const small = Object.entries(r).filter(([k]) => +k < 12).map(([k,v]) => `${k}px×${v}`).join(' ');
  rows.push(`${f.replace('.html','').padEnd(28)} min=${Math.min(...Object.keys(r).map(Number))}px  <12px: ${small || '-'}`);
}
console.log(rows.join('\n')); await b.close();
