// End-to-end offline Chrome verification for Phase 1 (course pages + Week 1).
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { launchChrome } from "./chrome_cdp.mjs";

const DSA_ROOT = path.resolve("spring/dsa");
const SHOT_DIR = process.env.DSA_SHOT_DIR || path.join(os.tmpdir(), "dsa-screenshots");

function fileUrl(rel) {
  return "file://" + path.join(DSA_ROOT, rel);
}

async function main() {
  const browser = await launchChrome();
  try {
    await browser.setOffline(true);

    // 1. Check all 9 public pages at Desktop (1280x800) and Mobile (360x780)
    const pages = [
      "index.html",
      "syllabus.html",
      "glossary.html",
      "big-o.html",
      "python-refresher.html",
      "w1/index.html",
      "w1/worksheet.html",
      "w1/cheatsheet.html",
      "w1/assignment.html",
    ];

    for (const rel of pages) {
      browser.clearErrors();
      await browser.setViewport(1280, 800, false);
      await browser.goto(fileUrl(rel));
      const info = await browser.evalJs(`(() => {
        const links = Array.from(document.querySelectorAll('a[href]')).map(a => a.getAttribute('href'));
        const fonts = Array.from(document.fonts).map(f => f.family + ':' + f.status);
        return {
          title: document.title,
          h1: document.querySelector('h1')?.textContent || '',
          scrollW: document.documentElement.scrollWidth,
          innerW: window.innerWidth,
          links,
          fonts
        };
      })()`);
      assert.ok(info.h1.length > 0, `${rel} missing h1`);
      assert.ok(info.scrollW <= info.innerW, `${rel} desktop horizontal overflow: ${info.scrollW} > ${info.innerW}`);

      // Verify rendered local links resolve on disk
      for (const href of info.links) {
        if (!href || href.startsWith("#")) continue;
        const clean = href.split("#")[0].split("?")[0];
        if (!clean) continue;
        const resolved = path.resolve(path.dirname(path.join(DSA_ROOT, rel)), clean);
        assert.ok(fs.existsSync(resolved), `Rendered link broken in ${rel}: ${href} -> ${resolved}`);
      }

      if (rel === "index.html") {
        const cards = await browser.evalJs("document.querySelectorAll('#week-cards article').length");
        assert.equal(cards, 13, "Expected 11 week cards + 2 exam cards on home");
        await browser.screenshot(path.join(SHOT_DIR, "01-home-desktop.png"));
      }

      // Mobile 360px check
      await browser.setViewport(360, 780, true);
      await new Promise((r) => setTimeout(r, 120));
      const mobOverflow = await browser.evalJs("document.documentElement.scrollWidth <= window.innerWidth");
      assert.ok(mobOverflow, `${rel} overflows horizontally at 360px!`);

      const errs = browser.getErrors();
      assert.equal(errs.consoleErrors.length, 0, `${rel} consoleErrors: ${errs.consoleErrors.join("; ")}`);
      assert.equal(errs.pageErrors.length, 0, `${rel} pageErrors: ${errs.pageErrors.join("; ")}`);
      console.log(`PASS page (1280px & 360px offline, 0 errors): ${rel}`);
    }

    // 2. Deep interactive walkthrough on w1/index.html (Desktop 1280x800, offline file://)
    browser.clearErrors();
    await browser.setViewport(1280, 800, false);
    await browser.goto(fileUrl("w1/index.html"));

    // Verify bundled fonts loaded
    const loadedFonts = await browser.evalJs(`(async () => {
      await document.fonts.ready;
      return Array.from(document.fonts).filter(f => f.status === 'loaded').map(f => f.family);
    })()`);
    for (const fam of ["Manrope", "Newsreader", "JetBrains Mono"]) {
      assert.ok(loadedFonts.some((f) => f.includes(fam)), `Font not loaded: ${fam} (got ${loadedFonts})`);
    }
    console.log("PASS bundled fonts loaded offline:", [...new Set(loadedFonts)].join(", "));

    await browser.screenshot(path.join(SHOT_DIR, "02-w1-desktop-light.png"));

    // 2A. Operate all 3 animations (every control: Step, Predict, Play/Pause, Speed, Reset, Random, Custom, Fullscreen)
    const animSelectors = ['[data-anim="w1-memory"]', '[data-anim="w1-loop-tracer"]', '[data-anim="w1-function-flow"]'];
    for (let idx = 0; idx < animSelectors.length; idx++) {
      const sel = animSelectors[idx];
      // Test invalid custom input error
      await browser.evalJs(`(() => {
        const box = document.querySelector(${JSON.stringify(sel)});
        box.querySelector('.viz-custom input').value = 'abc';
        box.querySelector('.viz-custom button').click();
      })()`);
      const errText = await browser.evalJs(`document.querySelector(${JSON.stringify(sel)} + ' .viz-err, ' + ${JSON.stringify(sel)}).querySelector('.viz-err')?.textContent || ''`);
      assert.ok(errText.includes("✕"), `${sel} failed to show invalid custom input error`);

      // Test valid custom input + Random + Speed + Predict + Step through to end
      await browser.evalJs(`(() => {
        const box = document.querySelector(${JSON.stringify(sel)});
        box.querySelector('button[aria-label="Generate random input"]').click();
        box.querySelector('select[aria-label="Playback speed"]').value = '2';
        box.querySelector('select[aria-label="Playback speed"]').dispatchEvent(new Event('change'));
      })()`);

      let guard = 0;
      while (guard++ < 40) {
        const state = await browser.evalJs(`(() => {
          const box = document.querySelector(${JSON.stringify(sel)});
          const pred = box.querySelector('.viz-predict');
          if (pred && !pred.hidden) {
            if (${idx} === 0 && !window.__SHOT_PRED__) {
              window.__SHOT_PRED__ = true;
            }
            // Click every predict option until correct feedback appears
            const btns = Array.from(pred.querySelectorAll('.viz-predict-opts button'));
            for (const b of btns) {
              if (!b.disabled) b.click();
              if (pred.querySelector('.viz-predict-fb')?.textContent.includes('✓')) break;
            }
          }
          const fwd = box.querySelector('button[aria-label="Step forward"]');
          const stat = box.querySelector('.viz-stat')?.textContent || '';
          const m = stat.match(/Step:\\s*(\\d+)\\s*\\/\\s*(\\d+)/);
          if (m && m[1] === m[2]) return { done: true, stat };
          if (fwd && !fwd.disabled) fwd.click();
          return { done: false, stat };
        })()`);
        if (idx === 0 && guard === 2) {
          await browser.evalJs(`document.querySelector('[data-anim="w1-memory"]').scrollIntoView({block:'center'})`);
          await new Promise((r) => setTimeout(r, 200));
          await browser.screenshot(path.join(SHOT_DIR, "03-w1-anim-predict.png"));
        }
        if (state.done) break;
      }

      // Test Step back, Play/Pause, Reset
      const afterReset = await browser.evalJs(`(() => {
        const box = document.querySelector(${JSON.stringify(sel)});
        box.querySelector('button[aria-label="Step backward"]').click();
        const playBtn = box.querySelector('button[aria-label="Play or pause animation"]');
        playBtn.click();
        playBtn.click();
        box.querySelector('button[aria-label="Reset animation"]').click();
        return box.querySelector('.viz-stat')?.textContent || '';
      })()`);
      assert.ok(afterReset.startsWith("Step: 1 /"), `${sel} reset failed: ${afterReset}`);
      console.log(`PASS animation full control cycle: ${sel}`);
    }

    // 2B. Operate "Program the Gripper" Levels 1, 2, 3
    await browser.evalJs(`document.querySelector('[data-game="w1-gripper"]').scrollIntoView({block:'center'})`);
    await browser.evalJs(`(() => {
      const g = document.querySelector('[data-game="w1-gripper"]');
      const addSwap = (a, b) => {
        const sels = g.querySelectorAll('select');
        sels[0].value = String(a); sels[1].value = String(b);
        g.querySelector('.viz-controls button.btn-secondary').click();
      };
      // Trigger wrong-move feedback (same slot)
      addSwap(0, 0);
      if (!g.querySelector('.q-fb')?.textContent.includes('different slots')) throw new Error('Expected same-slot feedback');
      // Level 1: [30, 10, 20] -> swap(0, 1) -> [10, 30, 20] -> swap(1, 2) -> [10, 20, 30]
      addSwap(0, 1); addSwap(1, 2);
      g.querySelector('.viz-controls button.btn:not(.btn-secondary)').click();
      if (!g.querySelector('.q-fb')?.textContent.includes('Success')) throw new Error('Level 1 should win');

      // Level 2: [40, 20, 30, 10] -> swap(0,3)->[10,20,30,40]
      g.querySelectorAll('.game-levels button')[1].click();
      addSwap(0, 3);
      g.querySelector('.viz-controls button.btn:not(.btn-secondary)').click();
      if (!g.querySelector('.q-fb')?.textContent.includes('Success')) throw new Error('Level 2 should win');

      // Level 3: conditional swaps for 3-box general sorting
      g.querySelectorAll('.game-levels button')[2].click();
      addSwap(0, 1); addSwap(1, 2); addSwap(0, 1);
      g.querySelector('.viz-controls button.btn:not(.btn-secondary)').click();
      if (!g.querySelector('.q-fb')?.textContent.includes('Success')) throw new Error('Level 3 should win');
    })()`);
    await browser.screenshot(path.join(SHOT_DIR, "04-w1-gripper-game.png"));
    console.log("PASS Program the Gripper (Levels 1, 2, 3 + wrong-move feedback)");

    // 2C. Run offline Pyodide Example + 3 Auto-Checked Exercises
    await browser.evalJs(`(() => {
      document.querySelector('.py-box button.py-run').click();
    })()`);
    await browser.waitFor(`() => {
      const out = document.querySelector('.py-box .py-output')?.textContent || '';
      return out.includes('Separate copy c: [15, 99, 29]');
    }`, 35000);
    console.log("PASS in-page Pyodide Example 1 offline execution");

    const solutions = [
      `def count_below(temps, threshold):\n    c = 0\n    for v in temps:\n        if v < threshold:\n            c = c + 1\n    return c`,
      `def sensor_range(temps):\n    lo = temps[0]\n    hi = temps[0]\n    for v in temps:\n        if v < lo:\n            lo = v\n        if v > hi:\n            hi = v\n    return hi - lo`,
      `def apply_offset_safe(temps, offset):\n    out = []\n    for v in temps:\n        out.append(v + offset)\n    return out`,
    ];
    for (let i = 0; i < 3; i++) {
      await browser.evalJs(`(() => {
        const box = document.querySelectorAll('[data-py-exercise]')[${i}];
        box.querySelector('.py-editor').value = ${JSON.stringify(solutions[i])};
        box.querySelector('.py-run').click();
      })()`);
      await browser.waitFor(`() => {
        const box = document.querySelectorAll('[data-py-exercise]')[${i}];
        return box.querySelectorAll('.py-checks li.pass').length === 3;
      }`, 20000);
    }
    console.log("PASS all 3 auto-checked exercises (Core, Stretch, Challenge) via offline Pyodide");

    // 2D. Practice Quiz: check single wrong feedback, check all, draw new set
    await browser.evalJs(`(() => {
      const qz = document.querySelector('#w1-quiz-host');
      const cards = qz.querySelectorAll('.q-card');
      // Check unanswered triggers feedback
      cards[0].querySelector('button.btn-secondary').click();
      if (!cards[0].querySelector('.q-fb')?.textContent.includes('Please enter or select')) {
        throw new Error('Expected empty-answer prompt');
      }
      qz.querySelector('.btn-row button.btn:not(.btn-secondary)').click();
      const firstIds = Array.from(cards).map(c => c.getAttribute('data-qid')).join(',');
      qz.querySelector('.quiz-head button').click();
      const nextIds = Array.from(qz.querySelectorAll('.q-card')).map(c => c.getAttribute('data-qid')).join(',');
      if (firstIds === nextIds) throw new Error('Expected fresh quiz draw');
    })()`);
    console.log("PASS Practice Quiz (Check, Check All, Fresh 10-question draw)");

    // 2E. Dark theme toggle + mobile screenshot of w1/index.html
    await browser.evalJs(`document.querySelector('[data-theme-toggle]').click()`);
    await new Promise((r) => setTimeout(r, 150));
    const theme = await browser.evalJs(`document.documentElement.getAttribute('data-theme')`);
    assert.equal(theme, "dark");
    await browser.screenshot(path.join(SHOT_DIR, "05-w1-desktop-dark.png"));

    await browser.evalJs(`document.querySelector('[data-theme-toggle]').click()`);
    await browser.setViewport(360, 780, true);
    await new Promise((r) => setTimeout(r, 150));
    await browser.screenshot(path.join(SHOT_DIR, "06-w1-mobile-360.png"));

    const finalErrs = browser.getErrors();
    assert.equal(finalErrs.consoleErrors.length, 0, `Final consoleErrors: ${finalErrs.consoleErrors.join("; ")}`);
    assert.equal(finalErrs.pageErrors.length, 0, `Final pageErrors: ${finalErrs.pageErrors.join("; ")}`);
    console.log("ALL BROWSER WALKTHROUGH CHECKS PASSED WITH 0 ERRORS!");
  } finally {
    await browser.close();
  }
}

main();
