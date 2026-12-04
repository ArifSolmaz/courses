// G2 .note MathML acceptance audit for PHY102 simulations.
// usage: node tools/sim-audit/note-math.mjs <sims-folder> <width> <height> [only-comma-list]
// For every sim where .note is visible (checked in default state and across .seg-row mode buttons), verifies:
//   (a) smallest <mfrac> numerator font size >= 11px and full display style (not compact inline)
//   (b) zero <mfrac> nested inside <msub>/<msup>/<msubsup>
//   (c) .note does not overflow horizontally or vertically, and all <math> descendants stay within .note
//   (d) <math display="block"> inside .note keeps native computed display "block math" (never overridden
//       to CSS "display: block" which stacks MathML tokens vertically), has fontSize >= 16px, at most
//       1 block equation, and no unpromoted inline equation (=) when zero block equations exist.
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";

const require = createRequire(import.meta.url);
const { chromium } = (() => {
  try { return require("playwright"); }
  catch { return require("/opt/npm-tools/node_modules/playwright"); }
})();

const DIR = path.resolve(process.argv[2]);
const W = +process.argv[3], H = +process.argv[4];
const ONLY = process.argv[5] ? process.argv[5].split(",") : null;

const sims = fs.readdirSync(DIR)
  .filter(f => f.endsWith(".html") && f !== "index.html")
  .sort()
  .map(f => f.replace(".html", ""))
  .filter(s => !ONLY || ONLY.includes(s));

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: W, height: H } });

async function inspectNotes() {
  return page.evaluate(() => {
    const notes = [...document.querySelectorAll(".note")].filter(n => {
      if (!n.offsetParent) return false;
      const r = n.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    });
    const issues = [];
    for (let idx = 0; idx < notes.length; idx++) {
      const note = notes[idx];
      const tag = notes.length > 1 ? `.note[${idx}]` : ".note";
      const nr = note.getBoundingClientRect();

      // (a) & (b) <mfrac> checks
      const mfracs = [...note.querySelectorAll("mfrac")];
      for (const mf of mfracs) {
        const num = mf.firstElementChild;
        const txt = mf.textContent.replace(/\s+/g, "").slice(0, 36);
        const anc = mf.closest("msub, msup, msubsup");
        if (anc) {
          issues.push(`${tag} nested <mfrac> inside <${anc.tagName.toLowerCase()}>: "${txt}"`);
        }
        const numFontPx = num ? parseFloat(getComputedStyle(num).fontSize) : 0;
        const numRectH = num ? num.getBoundingClientRect().height : 0;
        const mathStyle = getComputedStyle(mf).mathStyle || "";
        if (numFontPx < 11 || mathStyle === "compact") {
          issues.push(
            `${tag} small/compact <mfrac> "${txt}" (numFont=${numFontPx.toFixed(1)}px, rectH=${numRectH.toFixed(1)}px, style=${mathStyle || "unknown"})`
          );
        }
      }

      // (c) .note overflow + <math> descendant containment
      if (note.scrollWidth > note.clientWidth + 2) {
        issues.push(`${tag} horizontal overflow (scrollWidth=${note.scrollWidth} > clientWidth=${note.clientWidth})`);
      }
      if (note.scrollHeight > note.clientHeight + 2) {
        issues.push(`${tag} vertical overflow (scrollHeight=${note.scrollHeight} > clientHeight=${note.clientHeight})`);
      }
      const maths = [...note.querySelectorAll("math")];
      for (const m of maths) {
        let maxCut = 0;
        for (const d of [m, ...m.querySelectorAll("*")]) {
          const r = d.getBoundingClientRect();
          if (r.width > 0 && r.height > 0) {
            maxCut = Math.max(
              maxCut,
              r.right - nr.right,
              nr.left - r.left,
              r.bottom - nr.bottom,
              nr.top - r.top
            );
          }
        }
        if (maxCut > 2) {
          const mTxt = m.textContent.replace(/\s+/g, " ").trim().slice(0, 40);
          issues.push(`${tag} <math> overflows by ${Math.round(maxCut)}px — "${mTxt}"`);
        }
      }

      // (d) <math display="block"> native MathML display, fontSize >= 16px, at most 1 block equation
      for (const m of maths) {
        const disp = getComputedStyle(m).display || "";
        const isBlock = m.getAttribute("display") === "block";
        if (isBlock && !/\bblock\s+math\b/.test(disp)) {
          issues.push(`${tag} <math display="block"> has broken CSS display="${disp}" (must be "block math"; remove "display: block;")`);
        } else if (!isBlock && !/\bmath\b/.test(disp)) {
          issues.push(`${tag} <math> has broken CSS display="${disp}" (must include "math")`);
        }
      }
      const blocks = maths.filter(m => m.getAttribute("display") === "block");
      if (blocks.length > 1) {
        issues.push(`${tag} has ${blocks.length} <math display="block"> equations (max 1)`);
      }
      for (const b of blocks) {
        const fpx = parseFloat(getComputedStyle(b).fontSize);
        if (fpx < 15.95) {
          issues.push(`${tag} <math display="block"> fontSize=${fpx.toFixed(1)}px < 16px`);
        }
        // Catch vertical stacking of MathML tokens if CSS layout broke horizontal math flow
        const kids = [...b.children].filter(el => {
          const r = el.getBoundingClientRect();
          return r.width > 0 && r.height > 0 && el.tagName.toLowerCase() !== "mtable";
        });
        if (kids.length >= 3 && !b.querySelector("mtable")) {
          let stacked = true;
          for (let k = 1; k < kids.length; k++) {
            const prev = kids[k - 1].getBoundingClientRect();
            const cur = kids[k].getBoundingClientRect();
            if (cur.top < prev.bottom - 1) { stacked = false; break; }
          }
          if (stacked) {
            issues.push(`${tag} <math display="block"> children stacked vertically (${kids.length} tokens)`);
          }
        }
      }
      if (blocks.length === 0) {
        const inlineEq = maths.find(m => m.textContent.includes("="));
        if (inlineEq) {
          const mTxt = inlineEq.textContent.replace(/\s+/g, " ").trim().slice(0, 40);
          issues.push(`${tag} inline equation without <math display="block"> — "${mTxt}"`);
        }
      }
    }
    return { visibleNotes: notes.length, issues };
  });
}

let total = 0;
let affectedSims = 0;
for (const sim of sims) {
  const url = "file://" + path.join(DIR, sim + ".html");
  await page.goto(url);
  await page.waitForTimeout(250);

  const simIssues = [];
  const seen = new Set();
  const record = (modeLabel, list) => {
    for (const msg of list) {
      if (!seen.has(msg)) {
        seen.add(msg);
        simIssues.push(modeLabel ? `[${modeLabel}] ${msg}` : msg);
      }
    }
  };

  const def = await inspectNotes();
  record("", def.issues);

  // Also check dynamic .note updates when clicking .seg-row mode buttons (skip role="tab")
  const segCount = await page.evaluate(() =>
    [...document.querySelectorAll(".seg-row button")]
      .filter(b => b.getAttribute("role") !== "tab" && !b.closest('[role="tablist"]') && !b.disabled && b.offsetParent !== null)
      .length
  );
  for (let i = 0; i < segCount; i++) {
    const label = await page.evaluate(idx => {
      const btns = [...document.querySelectorAll(".seg-row button")]
        .filter(b => b.getAttribute("role") !== "tab" && !b.closest('[role="tablist"]') && !b.disabled && b.offsetParent !== null);
      const b = btns[idx];
      if (!b) return null;
      b.click();
      return b.textContent.trim().replace(/\s+/g, " ").slice(0, 28);
    }, i);
    if (!label) continue;
    await page.waitForTimeout(120);
    const res = await inspectNotes();
    record(label, res.issues);
  }

  if (simIssues.length) {
    affectedSims++;
    total += simIssues.length;
    console.log(`${sim} (${simIssues.length})`);
    for (const line of simIssues) console.log("   ", line);
  }
}

await browser.close();
console.log(`TOTAL note-math issues at ${W} : ${total} (across ${affectedSims}/${sims.length} sims)`);
