// Multi-browser Playwright verification for DSA:
// Tests Chromium and WebKit (attempts Firefox) across BOTH file:// (disk) and http://127.0.0.1 (local server)
// covering course pages, Week 1 (6 animations, Gripper game, Pyodide, Quiz), and
// Week 2 (Recap quiz, 3 animations + modes, Will It Finish game win/loss, Pyodide, Quiz).
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";

const REPO_ROOT = path.resolve(".");
const DSA_ROOT = path.join(REPO_ROOT, "spring/dsa");
const SHOT_DIR = process.env.DSA_SHOT_DIR || path.join(os.tmpdir(), "dsa-screenshots");
let activeErrors = [];

function loadPlaywright() {
  const candidates = [
    process.env.PLAYWRIGHT_CORE_PATH,
    path.join(REPO_ROOT, "node_modules/playwright-core"),
    path.join(REPO_ROOT, ".github/aa-playwright/node_modules/playwright-core"),
  ].filter(Boolean);
  const req = createRequire(import.meta.url);
  for (const c of candidates) {
    if (fs.existsSync(c)) return req(c);
  }
  return req("playwright-core");
}

function startStaticServer() {
  const mime = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".woff2": "font/woff2",
    ".txt": "text/plain; charset=utf-8",
    ".py": "text/plain; charset=utf-8",
    ".json": "application/json; charset=utf-8",
  };
  const srv = http.createServer((req, res) => {
    const reqPath = (req.url || "/").split("?")[0];
    let filePath = path.join(REPO_ROOT, decodeURIComponent(reqPath));
    if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
      filePath = path.join(filePath, "index.html");
    }
    if (!fs.existsSync(filePath)) {
      res.writeHead(404);
      res.end("Not found");
      return;
    }
    const ext = path.extname(filePath);
    res.writeHead(200, { "Content-Type": mime[ext] || "application/octet-stream" });
    fs.createReadStream(filePath).pipe(res);
  });
  return new Promise((resolve) => {
    srv.listen(0, "127.0.0.1", () => {
      const addr = srv.address();
      resolve({ server: srv, origin: `http://127.0.0.1:${addr.port}` });
    });
  });
}

async function checkPages(page, baseUrl, browserName, transport) {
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
    "w2/index.html",
    "w2/worksheet.html",
    "w2/cheatsheet.html",
    "w2/assignment.html",
    "w3/index.html",
    "w3/worksheet.html",
    "w3/cheatsheet.html",
    "w3/assignment.html",
    "w4/index.html",
    "w4/worksheet.html",
    "w4/cheatsheet.html",
    "w4/assignment.html",
    "w5/index.html",
    "w5/worksheet.html",
    "w5/cheatsheet.html",
    "w5/assignment.html",
    "w6/index.html",
    "w6/worksheet.html",
    "w6/cheatsheet.html",
    "w6/assignment.html",
    "w7/index.html",
    "w7/worksheet.html",
    "w7/cheatsheet.html",
    "w7/assignment.html",
    "w8/index.html",
    "w8/worksheet.html",
    "w8/cheatsheet.html",
    "w8/assignment.html",
    "w9/index.html",
    "w9/worksheet.html",
    "w9/cheatsheet.html",
    "w9/assignment.html",
    "w10/index.html",
    "w10/worksheet.html",
    "w10/cheatsheet.html",
    "w10/assignment.html",
    "w11/index.html",
    "w11/worksheet.html",
    "w11/cheatsheet.html",
    "w11/assignment.html",
    "midterm-prep/index.html",
    "midterm-prep/practice-exam.html",
    "midterm-prep/practice-solutions.html",
    "final-prep/index.html",
    "final-prep/practice-exam.html",
    "final-prep/practice-solutions.html",
  ];
  for (const rel of pages) {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(`${baseUrl}${rel}`, { waitUntil: "load" });
    const okDesk = await page.evaluate(() => {
      const h1 = document.querySelector("h1");
      return Boolean(h1 && h1.textContent.trim()) && document.documentElement.scrollWidth <= window.innerWidth;
    });
    assert.ok(okDesk, `${browserName} (${transport}) desktop check failed on ${rel}`);

    await page.setViewportSize({ width: 360, height: 780 });
    await page.waitForTimeout(60);
    const okMob = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
    assert.ok(okMob, `${browserName} (${transport}) 360px overflow on ${rel}`);
  }
}

async function checkCourseLevelPages(page, baseUrl, browserName, transport) {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(`${baseUrl}index.html`, { waitUntil: "load" });
  const homeInfo = await page.evaluate(() => ({
    hasComingSoon: document.body.innerText.includes("Coming soon"),
    weekCards: document.querySelectorAll("#week-cards .card").length,
    revBtns: document.querySelectorAll('a[href*="prep"]').length,
  }));
  assert.equal(homeInfo.hasComingSoon, false, `${browserName} (${transport}): index.html still shows 'Coming soon'`);
  assert.ok(homeInfo.weekCards >= 13, `${browserName} (${transport}): expected >=13 cards on index.html`);
  assert.ok(homeInfo.revBtns >= 4, `${browserName} (${transport}): expected Midterm and Final prep buttons`);

  const themeBtn = page.locator("[data-theme-toggle]");
  await themeBtn.click();
  assert.equal(await page.evaluate(() => document.documentElement.getAttribute("data-theme")), "dark", "Dark theme toggle failed");
  await themeBtn.click();
  assert.equal(await page.evaluate(() => document.documentElement.getAttribute("data-theme")), "light", "Light theme toggle failed");

  await page.goto(`${baseUrl}syllabus.html`, { waitUntil: "load" });
  assert.equal(await page.locator("#clo-rows tr").count(), 7, `${browserName}: syllabus should render 7 CLOs`);
  assert.ok((await page.locator("#sched-rows tr").count()) >= 13, `${browserName}: syllabus schedule incomplete`);

  await page.goto(`${baseUrl}glossary.html`, { waitUntil: "load" });
  assert.equal(await page.locator("#glossary-grid article").count(), 14, `${browserName}: glossary should render 14 items`);

  await page.goto(`${baseUrl}big-o.html`, { waitUntil: "load" });
  assert.equal(await page.locator("#bigo-ds-rows tr").count(), 11, `${browserName}: big-o structures table mismatch`);
  assert.equal(await page.locator("#bigo-alg-rows tr").count(), 11, `${browserName}: big-o algorithms table mismatch`);

  await page.goto(`${baseUrl}python-refresher.html`, { waitUntil: "load" });
  assert.equal(await page.locator("#refresher-rows tr").count(), 11, `${browserName}: python-refresher table mismatch`);
}

async function verifyAnimCommon(page, boxSelector) {
  const box = page.locator(boxSelector);
  const modeCount = await box.locator(".viz-modes button").count();
  const numModes = modeCount > 0 ? modeCount : 1;

  for (let m = 0; m < numModes; m++) {
    if (modeCount > 0) {
      await box.locator(".viz-modes button").nth(m).click();
    }
    await box.locator('select[aria-label="Playback speed"]').selectOption("0.5");
    const durSlow = await box.evaluate((el) => getComputedStyle(el).getPropertyValue("--viz-dur").trim());
    await box.locator('select[aria-label="Playback speed"]').selectOption("2");
    const durFast = await box.evaluate((el) => getComputedStyle(el).getPropertyValue("--viz-dur").trim());
    assert.notEqual(durSlow, durFast, `${boxSelector} mode ${m}: speed did not change --viz-dur`);
    await box.locator('select[aria-label="Playback speed"]').selectOption("1");

    const res = await box.evaluate((el, modeIdx) => {
      const bPred = el.querySelector('button[aria-label="Toggle predict mode"]');
      const bReset = el.querySelector('button[aria-label="Reset animation"]');
      const bFwd = el.querySelector('button[aria-label="Step forward"]');
      const bBack = el.querySelector('button[aria-label="Step backward"]');
      const bRand = el.querySelector('button[aria-label="Generate random input"]');
      const customInp = el.querySelector(".viz-custom input");
      const applyBtn = el.querySelector(".viz-custom button");
      const origCustomVal = customInp ? customInp.value : "";
      const getStep = () => {
        const s = el.querySelector(".viz-counters .viz-stat")?.textContent || "";
        const mt = s.match(/Step:\s*(\d+)\s*\/\s*(\d+)/);
        return mt ? { cur: Number(mt[1]), total: Number(mt[2]) } : null;
      };

      if (bPred && bPred.getAttribute("aria-pressed") === "true") bPred.click();
      bReset.click();
      const s0 = getStep();
      if (!s0 || s0.cur !== 1 || s0.total < 2) {
        return { ok: false, why: `bad initial step at mode ${modeIdx}: ${JSON.stringify(s0)}` };
      }

      const target = el.querySelector(".viz-var-g, .viz-cell-g, .viz-dot-g, .viz-anim-g");
      let guard = 0;
      while (!bFwd.disabled && guard < 2000) {
        const prev = getStep();
        bFwd.click();
        guard++;
        if (guard === 1 && target && !el.contains(target)) {
          return { ok: false, why: `mode ${modeIdx}: replaced SVG node instead of keeping elements alive` };
        }
        const nxt = getStep();
        if (!nxt || nxt.cur !== prev.cur + 1) {
          return { ok: false, why: `mode ${modeIdx}: forward click ${guard} did not increment (${prev?.cur} -> ${nxt?.cur})` };
        }
      }
      const sEnd = getStep();
      if (!sEnd || sEnd.cur !== sEnd.total || guard === 2000) {
        return { ok: false, why: `mode ${modeIdx}: did not reach final step (${JSON.stringify(sEnd)}, guard=${guard})` };
      }

      let backGuard = 0;
      while (!bBack.disabled && backGuard < 2000) {
        const prev = getStep();
        bBack.click();
        backGuard++;
        const nxt = getStep();
        if (!nxt || nxt.cur !== prev.cur - 1) {
          return { ok: false, why: `mode ${modeIdx}: back click ${backGuard} did not decrement (${prev?.cur} -> ${nxt?.cur})` };
        }
      }
      const sBack = getStep();
      if (!sBack || sBack.cur !== 1 || backGuard === 2000) {
        return { ok: false, why: `mode ${modeIdx}: did not return to step 1 (${JSON.stringify(sBack)})` };
      }

      // Reset mid-run
      bFwd.click();
      if (!bFwd.disabled) bFwd.click();
      bReset.click();
      const sAfterReset = getStep();
      if (!sAfterReset || sAfterReset.cur !== 1) {
        return { ok: false, why: `mode ${modeIdx}: Reset did not return to step 1 (${JSON.stringify(sAfterReset)})` };
      }

      // Random input + full forward/back + Reset
      bRand.click();
      const sr0 = getStep();
      if (!sr0 || sr0.cur !== 1 || sr0.total < 2) {
        return { ok: false, why: `mode ${modeIdx}: Random failed (${JSON.stringify(sr0)})` };
      }
      let rFwd = 0;
      while (!bFwd.disabled && rFwd < 2000) { bFwd.click(); rFwd++; }
      const srEnd = getStep();
      if (!srEnd || srEnd.cur !== srEnd.total) {
        return { ok: false, why: `mode ${modeIdx}: Random did not reach end (${JSON.stringify(srEnd)})` };
      }
      let rBack = 0;
      while (!bBack.disabled && rBack < 2000) { bBack.click(); rBack++; }
      if (customInp && applyBtn) {
        customInp.value = origCustomVal;
        applyBtn.click();
      } else {
        bReset.click();
      }

      // Predict check on mode 0
      if (modeIdx === 0 && bPred) {
        if (bPred.getAttribute("aria-pressed") !== "true") bPred.click();
        const pBox = el.querySelector(".viz-predict");
        let pGuard = 0;
        while ((!pBox || pBox.hidden) && !bFwd.disabled && pGuard < 2000) {
          bFwd.click();
          pGuard++;
        }
        if (pBox && !pBox.hidden) {
          const opts = pBox.querySelectorAll(".viz-predict-opts button");
          for (const opt of opts) {
            opt.click();
            const fbTxt = pBox.querySelector(".viz-predict-fb")?.textContent || "";
            if (fbTxt.startsWith("✓")) break;
          }
          const fbTxt = pBox.querySelector(".viz-predict-fb")?.textContent || "";
          if (!fbTxt.startsWith("✓")) {
            return { ok: false, why: `mode ${modeIdx}: Predict prompt never accepted correct answer` };
          }
        }
        if (bPred.getAttribute("aria-pressed") === "true") bPred.click();
        bReset.click();
      }
      return { ok: true, frames: sEnd.total, randomFrames: srEnd.total };
    }, m);

    assert.ok(res.ok, `${boxSelector} mode ${m}: ${res.why}`);
    assert.equal(activeErrors.length, 0, `${boxSelector} mode ${m} threw runtime errors: ${activeErrors.join(" | ")}`);
  }

  // Play / Pause check + restore mode 0 cleanly
  if (modeCount > 0) await box.locator(".viz-modes button").nth(0).click();
  const playBtn = box.locator('button[aria-label="Play or pause animation"]');
  await playBtn.click();
  assert.equal(await playBtn.getAttribute("aria-pressed"), "true", `${boxSelector}: Play did not set aria-pressed=true`);
  await page.waitForTimeout(40);
  await playBtn.click();
  assert.equal(await playBtn.getAttribute("aria-pressed"), "false", `${boxSelector}: Pause did not clear aria-pressed=false`);
  await box.locator('button[aria-label="Reset animation"]').click();
  // Restore default Predict: ON state so downstream checks expecting initial default agree
  const predBtn = box.locator('button[aria-label="Toggle predict mode"]');
  if ((await predBtn.getAttribute("aria-pressed")) !== "true") {
    await predBtn.click();
  }
  assert.equal(activeErrors.length, 0, `${boxSelector} Play/Pause threw errors: ${activeErrors.join(" | ")}`);
}

async function verifyMobileSingleViewport(page, boxSelector, browserName, transport) {
  await page.setViewportSize({ width: 360, height: 780 });
  const box = page.locator(boxSelector);
  await box.locator('button[aria-label="Reset animation"]').click();
  await box.locator('button[aria-label="Step forward"]').click();
  await box.evaluate((el) => el.scrollIntoView({ block: "start", behavior: "instant" }));
  await page.waitForTimeout(160);
  const ok = await box.evaluate((el) => {
    const ctrl = el.querySelector(".viz-controls").getBoundingClientRect();
    const st = el.querySelector(".viz-stage").getBoundingClientRect();
    const code = el.querySelector(".viz-code").getBoundingClientRect();
    const act = el.querySelector(".viz-code-line.active").getBoundingClientRect();
    const cap = el.querySelector(".viz-caption").getBoundingClientRect();
    const vh = window.innerHeight;
    return (
      ctrl.top >= 0 && ctrl.bottom <= vh &&
      st.top >= 0 && st.bottom <= vh &&
      act.top >= code.top - 2 && act.bottom <= code.bottom + 2 &&
      act.top >= 0 && act.bottom <= vh &&
      cap.top >= 0 && cap.bottom <= vh
    );
  });
  assert.ok(ok, `${browserName} (${transport}) ${boxSelector}: 360x780 controls + diagram + active line + caption must fit in one viewport`);
  await page.setViewportSize({ width: 1280, height: 800 });
}

async function checkInteractiveW1(page, baseUrl, browserName, transport) {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(`${baseUrl}w1/index.html`, { waitUntil: "load" });

  const fonts = await page.evaluate(async () => {
    await document.fonts.ready;
    return Array.from(document.fonts).filter((f) => f.status === "loaded").map((f) => f.family);
  });
  for (const fam of ["Manrope", "Newsreader", "JetBrains Mono"]) {
    assert.ok(fonts.some((f) => f.includes(fam)), `${browserName} (${transport}): font missing ${fam}`);
  }

  // Core: open Extra details section before testing Extra animations/games/exercises
  await page.evaluate(() => { const d = document.getElementById("sec-extra"); if (d) d.open = true; });
  for (const sel of [
    '[data-anim="w1-branch-tracer"]',
    '[data-anim="w1-index-strip"]',
    '[data-anim="w1-range-while"]',
    '[data-anim="w1-loop-tracer"]',
    '[data-anim="w1-memory"]',
    '[data-anim="w1-function-flow"]',
  ]) {
    await verifyAnimCommon(page, sel);
  }

  // Test w1-range-while switches across all 4 modes cleanly
  const rwBox = page.locator('[data-anim="w1-range-while"]');
  await rwBox.locator(".viz-modes button").nth(3).click();
  assert.ok((await rwBox.locator(".viz-code").textContent()).includes("while step <"), "w1-range-while failed to switch to while mode");

  // 360px mobile stack check on loop tracer
  await verifyMobileSingleViewport(page, '[data-anim="w1-loop-tracer"]', browserName, transport);

  // Game "Program the Gripper": Losing + Winning on Core Levels 1-2 & Extra Level 3
  const game = page.locator('[data-game="w1-gripper"][data-levels="1,2"]');
  await game.scrollIntoViewIfNeeded();
  await game.locator('input[type="checkbox"]').check();

  await game.locator('[data-slot-btn="0"]').click();
  await game.locator('[data-slot-btn="1"]').click();
  await game.getByRole("button", { name: "▶ Play Program" }).click();
  await game.locator(".q-fb.bad").waitFor({ state: "visible", timeout: 5000 });

  await game.locator('[data-slot-btn="1"]').click();
  await game.locator('[data-slot-btn="2"]').click();
  await game.getByRole("button", { name: "▶ Play Program" }).click();
  await game.locator(".q-fb.ok").waitFor({ state: "visible", timeout: 5000 });

  await game.locator(".game-levels button").nth(1).click();
  await game.locator('input[type="checkbox"]').check();
  await game.locator('[data-slot-btn="0"]').click();
  await game.locator('[data-slot-btn="3"]').click();
  await game.getByRole("button", { name: "▶ Play Program" }).click();
  await game.locator(".q-fb.bad").waitFor({ state: "visible", timeout: 5000 });

  await game.getByRole("button", { name: "↺ Clear" }).click();
  for (const [a, b] of [[0, 1], [1, 2], [2, 3]]) {
    await game.locator(`[data-slot-btn="${a}"]`).click();
    await game.locator(`[data-slot-btn="${b}"]`).click();
  }
  await game.getByRole("button", { name: "▶ Play Program" }).click();
  await game.locator(".q-fb.ok").waitFor({ state: "visible", timeout: 5000 });

  const gameEx = page.locator('[data-game="w1-gripper"][data-levels="3"]');
  await gameEx.scrollIntoViewIfNeeded();
  await gameEx.locator('input[type="checkbox"]').check();
  for (const [a, b] of [[0, 1], [1, 2]]) {
    await gameEx.locator(`[data-slot-btn="${a}"]`).click();
    await gameEx.locator(`[data-slot-btn="${b}"]`).click();
  }
  await gameEx.getByRole("button", { name: "▶ Play Program" }).click();
  await gameEx.locator(".q-fb.bad").waitFor({ state: "visible", timeout: 8000 });

  await gameEx.locator('[data-slot-btn="0"]').click();
  await gameEx.locator('[data-slot-btn="1"]').click();
  await gameEx.getByRole("button", { name: "▶ Play Program" }).click();
  await gameEx.locator(".q-fb.ok").waitFor({ state: "visible", timeout: 10000 });

  // Python Editor UX + Clean Error + Starter 0 Passes + Solved 3/3 Pass
  const ex1 = page.locator('[data-py-exercise][data-ex-id="ex1"]');
  await ex1.scrollIntoViewIfNeeded();
  await ex1.locator(".py-run").click();
  await page.waitForFunction(() => {
    const b = document.querySelector('[data-py-exercise][data-ex-id="ex1"]');
    return b && b.querySelectorAll(".py-checks li").length === 3;
  }, { timeout: 45000 });
  assert.equal(await ex1.locator(".py-checks li.pass").count(), 0, `${browserName}: w1 untouched starter passed`);

  const ed1 = ex1.locator(".py-editor");
  await ed1.fill("def f():\nprint(1)");
  await ex1.locator(".py-run").click();
  await page.waitForFunction(() => {
    const b = document.querySelector('[data-py-exercise][data-ex-id="ex1"]');
    return b && (b.querySelector(".py-status")?.textContent || "").includes("Finished");
  }, { timeout: 15000 });
  const errOut = (await ex1.locator(".py-output").textContent()).trim();
  assert.ok(errOut.includes("IndentationError") && !errOut.includes("_pyodide"), `Noisy Pyodide error: ${errOut}`);

  await ed1.fill("def count_below(temps, threshold):\n    c = 0\n    for v in temps:\n        if v < threshold:\n            c = c + 1\n    return c");
  await ex1.locator(".py-run").click();
  await page.waitForFunction(() => {
    const b = document.querySelector('[data-py-exercise][data-ex-id="ex1"]');
    return b && b.querySelectorAll(".py-checks li.pass").length === 3;
  }, { timeout: 15000 });
}

async function assertNoSvgTextOverlap(page, svgSelector, label) {
  const overlaps = await page.evaluate((sel) => {
    const svg = document.querySelector(sel);
    if (!svg) return ["Missing SVG " + sel];
    const items = [];
    svg.querySelectorAll("text").forEach((el) => {
      if (getComputedStyle(el).opacity === "0") return;
      const txt = (el.textContent || "").trim();
      if (!txt) return;
      const r = el.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) return;
      items.push({ txt, l: r.left, r: r.right, t: r.top, b: r.bottom });
    });
    const bad = [];
    for (let i = 0; i < items.length; i++) {
      for (let j = i + 1; j < items.length; j++) {
        const a = items[i];
        const b = items[j];
        if (a.l < b.r - 1 && a.r > b.l + 1 && a.t < b.b - 1 && a.b > b.t + 1) {
          bad.push(`"${a.txt}" (${a.l.toFixed(0)},${a.t.toFixed(0)}..${a.r.toFixed(0)},${a.b.toFixed(0)}) overlaps "${b.txt}" (${b.l.toFixed(0)},${b.t.toFixed(0)}..${b.r.toFixed(0)},${b.b.toFixed(0)})`);
        }
      }
    }
    return bad;
  }, svgSelector);
  assert.equal(overlaps.length, 0, `${label}: SVG text overlap detected: ${overlaps.join("; ")}`);
}

async function checkInteractiveW2(page, baseUrl, browserName, transport) {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(`${baseUrl}w2/index.html`, { waitUntil: "load" });

  // 1. Recap 3 questions rendered & expand Extra before testing Extra widgets
  assert.equal(await page.locator("#w2-recap-host .q-card").count(), 3, "Week 2 should render 3 recap questions");
  await page.evaluate(() => { const d = document.getElementById("sec-extra"); if (d) d.open = true; });
  const defBeforeUse = await page.evaluate(() => {
    const mainTxt = document.querySelector("main").textContent;
    const defPos = mainTxt.indexOf("What Big-O Means");
    const usePos = mainTxt.indexOf("Single O(n)");
    return defPos > 0 && usePos > defPos;
  });
  assert.ok(defBeforeUse, "Big-O must be defined before its first O(...) use in Unit 2");

  // 2. All animations (core + Extra split modes): DOM persistence + speed + modes + growth chart scale toggles + 360px viewport
  for (const sel of [
    '[data-anim="w2-best-worst"]',
    '[data-anim="w2-dot-grid"][data-modes="single,square"]',
    '[data-anim="w2-dot-grid"][data-modes="triangular,halving"]',
    '[data-anim="w2-growth-race"]',
  ]) {
    await verifyAnimCommon(page, sel);
  }
  const dotBoxEx = page.locator('[data-anim="w2-dot-grid"][data-modes="triangular,halving"]');
  await dotBoxEx.locator(".viz-modes button").nth(1).click();
  assert.ok((await dotBoxEx.locator(".viz-code").textContent()).includes("cur = cur // 2"), "w2-dot-grid failed to switch to halving mode");

  const growthBox = page.locator('[data-anim="w2-growth-race"]');
  for (const scale of ["linear", "zoom", "log"]) {
    await growthBox.locator(`[data-scale-btn="${scale}"]`).click();
    if (scale === "zoom") assert.ok((await growthBox.locator(".viz-stage svg").textContent()).includes("Zoom 0–150"), "Zoom scale failed");
    if (scale === "log") assert.ok((await growthBox.locator(".viz-stage svg").textContent()).includes("10¹²"), "Log10 scale failed");
    for (const nVal of [2, 10, 20, 32, 40]) {
      await growthBox.locator('input[type="range"]').fill(String(nVal));
      await growthBox.locator('input[type="range"]').dispatchEvent("input");
      await page.waitForTimeout(380);
      await assertNoSvgTextOverlap(page, '[data-anim="w2-growth-race"] .viz-stage svg', `${browserName} (${transport}) w2-growth-race ${scale} n=${nVal}`);
    }
  }
  await growthBox.locator('[data-scale-btn="linear"]').click();

  await verifyMobileSingleViewport(page, '[data-anim="w2-dot-grid"][data-modes="single,square"]', browserName, transport);

  // 3. Rule 10 runtime check: Execute Timing Experiment in Pyodide and assert linear ~2x & quad ~4x ratios!
  const timingBox = page.locator(".py-box", { hasText: "Timing Experiment" }).first();
  await timingBox.scrollIntoViewIfNeeded();
  await timingBox.locator(".py-run").click();
  await timingBox.locator(".py-status", { hasText: "Finished" }).waitFor({ timeout: 60000 });
  const timingOut = await timingBox.locator(".py-output").textContent();
  const linRatios = [...timingOut.matchAll(/linear\s+n=\d+.*?ratio:\s*(\d+\.\d+)/g)].map((m) => Number(m[1]));
  const quadRatios = [...timingOut.matchAll(/quad\s+n=\d+.*?ratio:\s*(\d+\.\d+)/g)].map((m) => Number(m[1]));
  assert.ok(linRatios.length >= 2 && linRatios.every((r) => r >= 1.3 && r <= 3.0), `${browserName}: bad live linear timing ratios: ${timingOut}`);
  assert.ok(quadRatios.length >= 2 && quadRatios.every((r) => r >= 2.5 && r <= 6.0), `${browserName}: bad live quad timing ratios: ${timingOut}`);

  // 4. Game "Will It Finish?": Test wrong-call star loss AND wins on Levels 1, 2 (Core) & 3 (Extra)
  const gameCore = page.locator('[data-game="w2-deadline"][data-levels="1,2"]');
  const gameEx = page.locator('[data-game="w2-deadline"][data-levels="3"]');
  const winPlan = { 1: [[1], [0, 1], []], 2: [[0], [0, 2], [0, 1]], 3: [[0, 1], [0, 2], [0, 1]] };
  for (let lv = 1; lv <= 3; lv++) {
    const game = lv <= 2 ? gameCore : gameEx;
    await game.scrollIntoViewIfNeeded();
    if (lv <= 2) await game.locator(".game-levels button").nth(lv - 1).click();
    await game.locator('input[type="checkbox"]').first().check();
    if (winPlan[lv][0].length === 0) await game.locator('input[data-routine-idx="0"]').check();
    await game.getByRole("button", { name: "▶ Run Scaling Race" }).click();
    await game.locator(".q-fb.bad").waitFor({ state: "visible", timeout: 5000 });
    const stageTxt = await game.textContent();
    assert.ok(stageTxt.includes("(2/3)"), `${browserName}: Level ${lv} did not deduct 1st-try star`);

    if (lv <= 2) await game.locator(".game-levels button").nth(lv - 1).click();
    else await game.getByRole("button", { name: "↺ Restart Level" }).click();
    await game.locator('input[type="checkbox"]').first().check();
    for (let r = 0; r < 3; r++) {
      for (const idx of winPlan[lv][r]) {
        await game.locator(`input[data-routine-idx="${idx}"]`).check();
      }
      await game.getByRole("button", { name: "▶ Run Scaling Race" }).click();
      await game.locator(".q-fb.ok").waitFor({ state: "visible", timeout: 5000 });
      if (r < 2) await game.getByRole("button", { name: "Next Round →" }).click();
    }
  }

  // 5. Pyodide Week 2 ex1: untouched starter -> 0 passes; solved -> 3/3 passes
  const ex1 = page.locator('[data-py-exercise][data-ex-id="ex1"]');
  await ex1.scrollIntoViewIfNeeded();
  await ex1.locator(".py-run").click();
  await page.waitForFunction(() => {
    const b = document.querySelector('[data-py-exercise][data-ex-id="ex1"]');
    return b && b.querySelectorAll(".py-checks li").length === 3;
  }, { timeout: 45000 });
  assert.equal(await ex1.locator(".py-checks li.pass").count(), 0, `${browserName}: w2 untouched starter ex1 passed`);

  await ex1.locator(".py-editor").fill(
    "def count_scan_steps(sensor_ids, target):\n    steps = 0\n    for val in sensor_ids:\n        steps = steps + 1\n        if val == target:\n            return steps\n    return steps"
  );
  await ex1.locator(".py-run").click();
  await page.waitForFunction(() => {
    const b = document.querySelector('[data-py-exercise][data-ex-id="ex1"]');
    return b && b.querySelectorAll(".py-checks li.pass").length === 3;
  }, { timeout: 15000 });

  // 6. Practice Quiz: 6 core questions rendered
  const qz = page.locator("#w2-quiz-host");
  assert.equal(await qz.locator(".q-card").count(), 6, "Week 2 practice quiz should draw 6 core questions");
}

async function checkInteractiveW3(page, baseUrl, browserName, transport) {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(`${baseUrl}w3/index.html`, { waitUntil: "load" });

  assert.equal(await page.locator("#w3-recap-host .q-card").count(), 3, "Week 3 should render 3 recap questions");
  await page.evaluate(() => { const d = document.getElementById("sec-extra"); if (d) d.open = true; });

  for (const sel of [
    '[data-anim="w3-array-memory"]',
    '[data-anim="w3-shift-ops"]',
    '[data-anim="w3-capacity-grow"]',
    '[data-anim="w3-linear-search"]',
    '[data-anim="w3-binary-search"]',
  ]) {
    await verifyAnimCommon(page, sel);
  }
  const bsBox = page.locator('[data-anim="w3-binary-search"]');
  await bsBox.locator(".viz-modes button").nth(1).click();
  assert.ok((await bsBox.locator(".viz-code").textContent()).includes("40"), "w3-binary-search failed to switch to missing target");

  await verifyMobileSingleViewport(page, '[data-anim="w3-binary-search"]', browserName, transport);

  // Game "Calibration Duel": loss (wasted probe) and binary-search win on Levels 1-2 (Core) & 3 (Extra)
  const gameCore = page.locator('[data-game="w3-duel"][data-levels="1,2"]');
  const gameEx = page.locator('[data-game="w3-duel"][data-levels="3"]');
  const winPaths = { 1: [7, 11], 2: [15, 7, 3, 5, 6], 3: [31, 47, 39, 43, 41, 42] };
  for (let lv = 1; lv <= 3; lv++) {
    const game = lv <= 2 ? gameCore : gameEx;
    await game.scrollIntoViewIfNeeded();
    if (lv <= 2) await game.locator(".game-levels button").nth(lv - 1).click();
    await game.locator('[data-duel-slot="0"]').click();
    await game.locator('[data-duel-slot="0"]').click();
    await game.locator(".q-fb.bad").waitFor({ state: "visible", timeout: 5000 });
    await game.getByRole("button", { name: "↺ Restart Duel" }).click();
    for (const s of winPaths[lv]) {
      await game.locator(`[data-duel-slot="${s}"]`).click();
    }
    await game.locator(".q-fb.ok").waitFor({ state: "visible", timeout: 5000 });
  }

  // Pyodide Week 3 ex1: untouched starter -> 0 passes; solved -> 3/3 passes
  const ex1 = page.locator('[data-py-exercise][data-ex-id="ex1"]');
  await ex1.scrollIntoViewIfNeeded();
  await ex1.locator(".py-run").click();
  await page.waitForFunction(() => {
    const b = document.querySelector('[data-py-exercise][data-ex-id="ex1"]');
    return b && b.querySelectorAll(".py-checks li").length === 3;
  }, { timeout: 45000 });
  assert.equal(await ex1.locator(".py-checks li.pass").count(), 0, `${browserName}: w3 untouched starter ex1 passed`);

  await ex1.locator(".py-editor").fill(
    "def linear_find_last(nums, target):\n    last_idx = -1\n    for i in range(len(nums)):\n        if nums[i] == target:\n            last_idx = i\n    return last_idx"
  );
  await ex1.locator(".py-run").click();
  await page.waitForFunction(() => {
    const b = document.querySelector('[data-py-exercise][data-ex-id="ex1"]');
    return b && b.querySelectorAll(".py-checks li.pass").length === 3;
  }, { timeout: 15000 });

  assert.equal(await page.locator("#w3-quiz-host .q-card").count(), 6, "Week 3 quiz should draw 6 core questions");
}

async function checkInteractiveW4(page, baseUrl, browserName, transport) {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(`${baseUrl}w4/index.html`, { waitUntil: "load" });

  assert.equal(await page.locator("#w4-recap-host .q-card").count(), 3, "Week 4 should render 3 recap questions");
  await page.evaluate(() => { const d = document.getElementById("sec-extra"); if (d) d.open = true; });

  for (const sel of [
    '[data-anim="w4-bubble-sort"]',
    '[data-anim="w4-selection-sort"]',
    '[data-anim="w4-insertion-sort"]',
    '[data-anim="w4-sort-race"]',
  ]) {
    await verifyAnimCommon(page, sel);
  }
  const raceBox = page.locator('[data-anim="w4-sort-race"]');
  await raceBox.locator(".viz-modes button").nth(1).click();
  assert.ok((await raceBox.locator(".viz-code").textContent()).includes("12, 24, 18"), "w4-sort-race failed to switch to nearly_sorted preset");

  await verifyMobileSingleViewport(page, '[data-anim="w4-insertion-sort"]', browserName, transport);

  // Game "Sort by Hand": genuine loss + win across Levels 1-2 (Core: Selection, Insertion) & Level 3 (Extra: Bubble)
  const gameCore = page.locator('[data-game="w4-sort-by-hand"][data-levels="1,2"]');
  const gameEx = page.locator('[data-game="w4-sort-by-hand"][data-levels="3"]');
  const winActions = {
    1: [3, 1, 4, 4],
    2: [
      "ins-shift", "ins-drop",
      "ins-shift", "ins-drop",
      "ins-shift", "ins-shift", "ins-shift", "ins-drop",
      "ins-shift", "ins-shift", "ins-drop",
    ],
    3: ["bubble-swap", "bubble-swap", "bubble-swap", "bubble-keep", "bubble-swap", "bubble-keep"],
  };
  for (let lv = 1; lv <= 3; lv++) {
    const game = lv <= 2 ? gameCore : gameEx;
    await game.scrollIntoViewIfNeeded();
    if (lv <= 2) await game.locator(".game-levels button").nth(lv - 1).click();
    for (let m = 0; m < 3; m++) {
      if (lv === 1) await game.locator('[data-crate-idx="0"]').click();
      else if (lv === 2) await game.locator('[data-action="ins-drop"]').click();
      else await game.locator('[data-action="bubble-keep"]').click();
    }
    await game.locator(".q-fb.bad").waitFor({ state: "visible", timeout: 5000 });
    await game.getByRole("button", { name: "↺ Reset Level" }).click();
    for (const step of winActions[lv]) {
      if (lv === 1) await game.locator(`[data-crate-idx="${step}"]`).click();
      else await game.locator(`[data-action="${step}"]`).click();
    }
    await game.locator(".q-fb.ok").waitFor({ state: "visible", timeout: 5000 });
  }

  // Pyodide Week 4 ex1: untouched starter -> 0 passes; solved -> 3/3 passes
  const ex1 = page.locator('[data-py-exercise][data-ex-id="ex1"]');
  await ex1.scrollIntoViewIfNeeded();
  await ex1.locator(".py-run").click();
  await page.waitForFunction(() => {
    const b = document.querySelector('[data-py-exercise][data-ex-id="ex1"]');
    return b && b.querySelectorAll(".py-checks li").length === 3;
  }, { timeout: 45000 });
  assert.equal(await ex1.locator(".py-checks li.pass").count(), 0, `${browserName}: w4 untouched starter ex1 passed`);

  await ex1.locator(".py-editor").fill(
    "def is_sorted_non_decreasing(vals):\n    for i in range(len(vals) - 1):\n        if vals[i] > vals[i + 1]:\n            return False\n    return True"
  );
  await ex1.locator(".py-run").click();
  await page.waitForFunction(() => {
    const b = document.querySelector('[data-py-exercise][data-ex-id="ex1"]');
    return b && b.querySelectorAll(".py-checks li.pass").length === 3;
  }, { timeout: 15000 });

  assert.equal(await page.locator("#w4-quiz-host .q-card").count(), 6, "Week 4 quiz should draw 6 core questions");
}

async function checkInteractiveW5(page, baseUrl, browserName, transport) {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(`${baseUrl}w5/index.html`, { waitUntil: "load" });

  assert.equal(await page.locator("#w5-recap-host .q-card").count(), 3, "Week 5 should render 3 recap questions");
  await page.evaluate(() => { const d = document.getElementById("sec-extra"); if (d) d.open = true; });

  for (const sel of [
    '[data-anim="w5-stack-plates"]',
    '[data-anim="w5-queue-conveyor"]',
    '[data-anim="w5-ring-buffer"]',
  ]) {
    await verifyAnimCommon(page, sel);
  }
  const stBox = page.locator('[data-anim="w5-stack-plates"]');
  await stBox.locator(".viz-modes button").nth(1).click();
  assert.ok((await stBox.locator(".viz-code").textContent()).includes("is_balanced"), "w5-stack-plates failed to switch to brackets mode");
  const rbBox = page.locator('[data-anim="w5-ring-buffer"]');
  await rbBox.locator(".viz-modes button").nth(1).click();
  assert.ok((await rbBox.locator(".viz-code").textContent()).includes("CommandRing"), "w5-ring-buffer failed to switch to cnc_refuse mode");

  await verifyMobileSingleViewport(page, '[data-anim="w5-ring-buffer"]', browserName, transport);

  // Verify offline/online Pyodide runs collections.deque example cleanly
  const dequeBox = page.locator(".py-box", { hasText: "CNC Queue" }).first();
  await dequeBox.scrollIntoViewIfNeeded();
  await dequeBox.locator(".py-run").click();
  await dequeBox.locator(".py-status", { hasText: "Finished" }).waitFor({ timeout: 45000 });
  const dequeOut = await dequeBox.locator(".py-output").textContent();
  assert.ok(dequeOut.includes("G0 X10"), `${browserName} (${transport}): collections.deque failed: ${dequeOut}`);

  // Game "Train Shunting": genuine loss + win across Levels 1-2 (Core) & 3 (Extra)
  const gameCore = page.locator('[data-game="w5-train-shunting"][data-levels="1,2"]');
  const gameEx = page.locator('[data-game="w5-train-shunting"][data-levels="3"]');
  const winActions = {
    1: ["shunt-push", "shunt-direct", "shunt-pop", "shunt-direct"],
    2: ["shunt-push", "shunt-direct", "shunt-push", "shunt-direct", "shunt-pop", "shunt-pop"],
    3: ["shunt-push", "shunt-push", "shunt-direct", "shunt-pop", "shunt-push", "shunt-direct", "shunt-pop", "shunt-pop"],
  };
  for (let lv = 1; lv <= 3; lv++) {
    const game = lv <= 2 ? gameCore : gameEx;
    await game.scrollIntoViewIfNeeded();
    if (lv <= 2) await game.locator(".game-levels button").nth(lv - 1).click();
    for (let m = 0; m < 3; m++) {
      await game.locator('[data-action="shunt-direct"]').click();
    }
    await game.locator(".q-fb.bad").waitFor({ state: "visible", timeout: 5000 });
    await game.getByRole("button", { name: "↺ Reset Level" }).click();
    for (const step of winActions[lv]) {
      await game.locator(`[data-action="${step}"]`).click();
    }
    await game.locator(".q-fb.ok").waitFor({ state: "visible", timeout: 5000 });
  }

  // Pyodide Week 5 ex1: untouched starter -> 0 passes; solved -> 3/3 passes
  const ex1 = page.locator('[data-py-exercise][data-ex-id="ex1"]');
  await ex1.scrollIntoViewIfNeeded();
  await ex1.locator(".py-run").click();
  await page.waitForFunction(() => {
    const b = document.querySelector('[data-py-exercise][data-ex-id="ex1"]');
    return b && b.querySelectorAll(".py-checks li").length === 3;
  }, { timeout: 45000 });
  assert.equal(await ex1.locator(".py-checks li.pass").count(), 0, `${browserName}: w5 untouched starter ex1 passed`);

  await ex1.locator(".py-editor").fill(
    "def reverse_with_stack(vals):\n    st = []\n    for x in vals:\n        st.append(x)\n    out = []\n    while len(st) > 0:\n        out.append(st.pop())\n    return out"
  );
  await ex1.locator(".py-run").click();
  await page.waitForFunction(() => {
    const b = document.querySelector('[data-py-exercise][data-ex-id="ex1"]');
    return b && b.querySelectorAll(".py-checks li.pass").length === 3;
  }, { timeout: 15000 });

  assert.equal(await page.locator("#w5-quiz-host .q-card").count(), 6, "Week 5 quiz should draw 6 core questions");
}

async function checkInteractiveW6(page, baseUrl, browserName, transport) {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(`${baseUrl}w6/index.html`, { waitUntil: "load" });

  assert.equal(await page.locator("#w6-recap-host .q-card").count(), 3, "Week 6 should render 3 recap questions");
  await page.evaluate(() => { const d = document.getElementById("sec-extra"); if (d) d.open = true; });

  for (const sel of [
    '[data-anim="w6-singly-rewire"][data-modes="traverse,insert_head"]',
    '[data-anim="w6-singly-rewire"][data-modes="insert_after,mistake_lost_tail"]',
    '[data-anim="w6-singly-delete"][data-modes="delete_head"]',
    '[data-anim="w6-singly-delete"][data-modes="delete_middle,delete_tail"]',
    '[data-anim="w6-doubly-linked"]',
    '[data-anim="w6-list-vs-ll"]',
  ]) {
    await verifyAnimCommon(page, sel);
  }
  const rwBox = page.locator('[data-anim="w6-singly-rewire"][data-modes="insert_after,mistake_lost_tail"]');
  await rwBox.locator(".viz-modes button").nth(1).click();
  assert.ok((await rwBox.locator(".viz-code").textContent()).includes("cur.next = new_node"), "w6-singly-rewire failed to switch to mistake_lost_tail");
  await rwBox.getByRole("button", { name: "Toggle predict mode" }).click();
  const rwFwd = rwBox.getByRole("button", { name: "Step forward" });
  while (await rwFwd.isEnabled()) await rwFwd.click();
  const selfRect = await rwBox.locator('svg path[data-edge-kind="self"]').evaluate((el) => {
    const r = el.getBoundingClientRect();
    return { w: r.width, h: r.height };
  });
  assert.ok(selfRect.w > 5 && selfRect.h > 5, `${browserName} (${transport}): mistake_lost_tail self-loop arrow missing or degenerate (${JSON.stringify(selfRect)})`);
  await rwBox.getByRole("button", { name: "Toggle predict mode" }).click();
  await rwBox.locator(".viz-modes button").nth(0).click();

  await verifyMobileSingleViewport(page, '[data-anim="w6-singly-rewire"][data-modes="traverse,insert_head"]', browserName, transport);

  // Game "Rewire It": genuine orphan loss + win across Levels 1-2 (Core: Insert Head, Delete Head) & Level 3 (Extra: Middle Splice)
  const gameCore = page.locator('[data-game="w6-rewire-it"][data-levels="1,2"]');
  const gameEx = page.locator('[data-game="w6-rewire-it"][data-levels="3"]');
  const wrongFirst = { 1: "l1-head", 2: "l2-null", 3: "l3-cur" };
  const winActions = {
    1: ["l1-save", "l1-head"],
    2: ["l2-save", "l2-move"],
    3: ["l3-save", "l3-cur"],
  };
  for (let lv = 1; lv <= 3; lv++) {
    const game = lv <= 2 ? gameCore : gameEx;
    await game.scrollIntoViewIfNeeded();
    if (lv <= 2) await game.locator(".game-levels button").nth(lv - 1).click();
    for (let m = 0; m < 3; m++) {
      await game.locator(`[data-action="${wrongFirst[lv]}"]`).click();
    }
    await game.locator(".q-fb.bad").waitFor({ state: "visible", timeout: 5000 });
    await game.getByRole("button", { name: "↺ Reset Level" }).click();
    for (const step of winActions[lv]) {
      await game.locator(`[data-action="${step}"]`).click();
    }
    await game.locator(".q-fb.ok").waitFor({ state: "visible", timeout: 5000 });
  }

  // Pyodide Week 6 ex1: untouched starter -> 0 passes; solved -> 3/3 passes
  const ex1 = page.locator('[data-py-exercise][data-ex-id="ex1"]');
  await ex1.scrollIntoViewIfNeeded();
  await ex1.locator(".py-run").click();
  await page.waitForFunction(() => {
    const b = document.querySelector('[data-py-exercise][data-ex-id="ex1"]');
    return b && b.querySelectorAll(".py-checks li").length === 3;
  }, { timeout: 45000 });
  assert.equal(await ex1.locator(".py-checks li.pass").count(), 0, `${browserName}: w6 untouched starter ex1 passed`);

  await ex1.locator(".py-editor").fill(
    "class Node:\n    def __init__(self, val, next_node=None):\n        self.val = val\n        self.next = next_node\n\ndef list_length_and_sum(head):\n    cnt = 0\n    total = 0\n    cur = head\n    while cur is not None:\n        cnt = cnt + 1\n        total = total + cur.val\n        cur = cur.next\n    return [cnt, total]"
  );
  await ex1.locator(".py-run").click();
  await page.waitForFunction(() => {
    const b = document.querySelector('[data-py-exercise][data-ex-id="ex1"]');
    return b && b.querySelectorAll(".py-checks li.pass").length === 3;
  }, { timeout: 15000 });

  assert.equal(await page.locator("#w6-quiz-host .q-card").count(), 6, "Week 6 quiz should draw 6 core questions");
}

function solveHanoiSeq(n, src, aux, dst, out) {
  if (n <= 0) return;
  solveHanoiSeq(n - 1, src, dst, aux, out);
  out.push([src, dst]);
  solveHanoiSeq(n - 1, aux, src, dst, out);
}

async function checkInteractiveW7(page, baseUrl, browserName, transport) {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(`${baseUrl}w7/index.html`, { waitUntil: "load" });

  assert.equal(await page.locator("#w7-recap-host .q-card").count(), 3, "Week 7 should render 3 recap questions");
  await page.evaluate(() => { const d = document.getElementById("sec-extra"); if (d) d.open = true; });

  for (const sel of [
    '[data-anim="w7-call-stack"]',
    '[data-anim="w7-recursion-tree"]',
    '[data-anim="w7-merge-sort"]',
    '[data-anim="w7-quicksort"]',
  ]) {
    await verifyAnimCommon(page, sel);
  }
  const qsBox = page.locator('[data-anim="w7-quicksort"]');
  await qsBox.locator(".viz-modes button").nth(1).click();
  await qsBox.getByRole("button", { name: "Toggle predict mode" }).click();
  for (let s = 0; s < 5; s++) await qsBox.getByRole("button", { name: "Step forward" }).click();
  const qsTxt = await qsBox.locator(".viz-stage").textContent();
  assert.ok((qsTxt.match(/obj1/g) || []).length >= 2, `w7-quicksort should show shared obj1 alias badge across frames, got: ${qsTxt}`);
  await qsBox.getByRole("button", { name: "Toggle predict mode" }).click();
  await qsBox.locator(".viz-modes button").nth(0).click();

  await verifyMobileSingleViewport(page, '[data-anim="w7-call-stack"]', browserName, transport);

  // Rule 10 runtime check: Execute Insertion (~4x) vs Merge (~2x) timing benchmark in Pyodide
  const timingBox = page.locator(".py-box", { hasText: "Timing Experiment" }).first();
  await timingBox.scrollIntoViewIfNeeded();
  await timingBox.locator(".py-run").click();
  await timingBox.locator(".py-status", { hasText: "Finished" }).waitFor({ timeout: 60000 });
  const timingOut = await timingBox.locator(".py-output").textContent();
  const insRatio = Number((timingOut.match(/Insertion n=\d+.*?ratio:\s*(\d+\.\d+)/) || [])[1]);
  const mrgRatio = Number((timingOut.match(/Merge n=\d+.*?ratio:\s*(\d+\.\d+)/) || [])[1]);
  const ins3000 = Number((timingOut.match(/n=3000:\s*(\d+\.\d+)\s*ms\s*\|\s*ratio/) || [])[1]);
  assert.ok(insRatio >= 2.3 && insRatio <= 6.5, `${browserName} (${transport}): bad Insertion ratio in ${timingOut}`);
  assert.ok(mrgRatio >= 1.3 && mrgRatio <= 3.3, `${browserName} (${transport}): bad Merge ratio in ${timingOut}`);
  assert.ok(insRatio > mrgRatio, `${browserName} (${transport}): expected Insertion ratio > Merge ratio in ${timingOut}`);

  // Game 1: Tower of Hanoi (loss on 3 illegal stacks + win on Levels 1-2 Core & Level 3 Extra)
  const hanoiCore = page.locator('[data-game="w7-hanoi"][data-levels="1,2"]');
  const hanoiEx = page.locator('[data-game="w7-hanoi"][data-levels="3"]');
  const ns = [3, 4, 5];
  for (let lv = 1; lv <= 3; lv++) {
    const hanoi = lv <= 2 ? hanoiCore : hanoiEx;
    await hanoi.scrollIntoViewIfNeeded();
    if (lv <= 2) await hanoi.locator(".game-levels button").nth(lv - 1).click();
    await hanoi.locator('[data-hanoi-peg="0"]').click();
    await hanoi.locator('[data-hanoi-peg="2"]').click();
    for (let m = 0; m < 3; m++) {
      await hanoi.locator('[data-hanoi-peg="0"]').click();
      await hanoi.locator('[data-hanoi-peg="2"]').click();
    }
    await hanoi.locator(".q-fb.bad").waitFor({ state: "visible", timeout: 5000 });
    await hanoi.getByRole("button", { name: "↺ Reset Level" }).click();
    const moves = [];
    solveHanoiSeq(ns[lv - 1], 0, 1, 2, moves);
    for (const [s, d] of moves) {
      await hanoi.locator(`[data-hanoi-peg="${s}"]`).click();
      await hanoi.locator(`[data-hanoi-peg="${d}"]`).click();
    }
    await hanoi.locator(".q-fb.ok").waitFor({ state: "visible", timeout: 5000 });
  }

  // Game 2: Be the Partition (loss on 3 mistakes + win on Levels 1..3)
  const part = page.locator('[data-game="w7-partition"]');
  await part.scrollIntoViewIfNeeded();
  const winSeqs = {
    1: ["part-skip", "part-swap", "part-skip", "part-place"],
    2: ["part-skip", "part-swap", "part-skip", "part-swap", "part-place"],
    3: ["part-skip", "part-swap", "part-skip", "part-swap", "part-skip", "part-place"],
  };
  for (let lv = 1; lv <= 3; lv++) {
    await part.locator(".game-levels button").nth(lv - 1).click();
    for (let m = 0; m < 3; m++) await part.locator('[data-action="part-place"]').click();
    await part.locator(".q-fb.bad").waitFor({ state: "visible", timeout: 5000 });
    await part.getByRole("button", { name: "↺ Reset Level" }).click();
    for (const act of winSeqs[lv]) await part.locator(`[data-action="${act}"]`).click();
    await part.locator(".q-fb.ok").waitFor({ state: "visible", timeout: 5000 });
  }

  // Pyodide Week 7 ex1: untouched starter -> 0 passes; solved -> 3/3 passes
  const ex1 = page.locator('[data-py-exercise][data-ex-id="ex1"]');
  await ex1.scrollIntoViewIfNeeded();
  await ex1.locator(".py-run").click();
  await page.waitForFunction(() => {
    const b = document.querySelector('[data-py-exercise][data-ex-id="ex1"]');
    return b && b.querySelectorAll(".py-checks li").length === 3;
  }, { timeout: 30000 });
  assert.equal(await ex1.locator(".py-checks li.pass").count(), 0, `${browserName}: w7 untouched starter ex1 passed`);

  await ex1.locator(".py-editor").fill(
    "def recursive_max(readings, idx):\n    if idx == len(readings) - 1:\n        return readings[idx]\n    rest_max = recursive_max(readings, idx + 1)\n    if readings[idx] >= rest_max:\n        return readings[idx]\n    return rest_max"
  );
  await ex1.locator(".py-run").click();
  await page.waitForFunction(() => {
    const b = document.querySelector('[data-py-exercise][data-ex-id="ex1"]');
    return b && b.querySelectorAll(".py-checks li.pass").length === 3;
  }, { timeout: 15000 });

  assert.equal(await page.locator("#w7-quiz-host .q-card").count(), 6, "Week 7 quiz should draw 6 core questions");
}

async function checkInteractiveW8(page, baseUrl, browserName, transport) {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(baseUrl + "w8/index.html", { waitUntil: "load" });
  assert.equal(await page.locator("#w8-recap-host .q-card").count(), 3, "Week 8 recap should have 3 questions");
  await page.evaluate(() => { const d = document.getElementById("sec-extra"); if (d) d.open = true; });

  for (const sel of [
    '[data-anim="w8-can-dict"]',
    '[data-anim="w8-chaining"]',
    '[data-anim="w8-linear-probing"]',
    '[data-anim="w8-rehash"]',
  ]) {
    await verifyAnimCommon(page, sel);
  }

  // Test chaining delete mode
  const chainBox = page.locator('[data-anim="w8-chaining"]');
  await chainBox.locator(".viz-modes button", { hasText: "Delete" }).click();
  await chainBox.getByRole("button", { name: "Step forward" }).click();
  await chainBox.locator(".viz-modes button").nth(0).click();

  await verifyMobileSingleViewport(page, '[data-anim="w8-chaining"]', browserName, transport);

  // Game: Hash It (loss on 3 mistakes + win on Levels 1-2 Core & Level 3 Extra)
  const gameCore = page.locator('[data-game="w8-hash-it"][data-levels="1,2"]');
  const gameEx = page.locator('[data-game="w8-hash-it"][data-levels="3"]');
  const winSeqs = {
    1: ["b3", "b2", "b3", "b0", "b2"],
    2: ["b0", "b0", "b2", "b0", "b0"],
    3: ["b1", "b2", "rehash", "b1", "b6", "b1"],
  };
  const badSlot = { 1: 0, 2: 6, 3: 0 };
  for (let lv = 1; lv <= 3; lv++) {
    const game = lv <= 2 ? gameCore : gameEx;
    await game.scrollIntoViewIfNeeded();
    if (lv <= 2) await game.locator(".game-levels button").nth(lv - 1).click();
    for (let m = 0; m < 3; m++) {
      await game.locator(`[data-hash-bucket="${badSlot[lv]}"]`).click();
    }
    await game.locator(".q-fb.bad").waitFor({ state: "visible", timeout: 5000 });
    await game.getByRole("button", { name: "↺ Reset Level" }).click();
    for (const act of winSeqs[lv]) {
      if (act === "rehash") await game.locator('[data-action="hash-rehash"]').click();
      else await game.locator(`[data-hash-bucket="${act.slice(1)}"]`).click();
    }
    await game.locator(".q-fb.ok").waitFor({ state: "visible", timeout: 5000 });
  }

  // Pyodide Week 8 ex1: untouched starter -> 0 passes; solved -> 3/3 passes
  const ex1 = page.locator('[data-py-exercise][data-ex-id="ex1"]');
  await ex1.scrollIntoViewIfNeeded();
  await ex1.locator(".py-run").click();
  await page.waitForFunction(() => {
    const b = document.querySelector('[data-py-exercise][data-ex-id="ex1"]');
    return b && b.querySelectorAll(".py-checks li").length === 3;
  }, { timeout: 30000 });
  assert.equal(await ex1.locator(".py-checks li.pass").count(), 0, `${browserName}: w8 untouched starter ex1 passed`);

  await ex1.locator(".py-editor").fill(
    "def string_hash(text, cap):\n    h = 0\n    for ch in text:\n        h = (h * 31 + ord(ch)) % cap\n    return h"
  );
  await ex1.locator(".py-run").click();
  await page.waitForFunction(() => {
    const b = document.querySelector('[data-py-exercise][data-ex-id="ex1"]');
    return b && b.querySelectorAll(".py-checks li").length === 3;
  }, { timeout: 15000 });
  assert.equal(await ex1.locator(".py-checks li.pass").count(), 3, `${browserName}: w8 solved ex1 failed`);

  assert.equal(await page.locator("#w8-quiz-host .q-card").count(), 6, "Week 8 quiz should draw 6 core questions");
}

async function checkInteractiveW9(page, baseUrl, browserName, transport) {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(baseUrl + "w9/index.html", { waitUntil: "load" });
  assert.equal(await page.locator("#w9-recap-host .q-card").count(), 3, "Week 9 recap should have 3 questions");
  await page.evaluate(() => { const d = document.getElementById("sec-extra"); if (d) d.open = true; });

  for (const sel of [
    '[data-anim="w9-traversals"][data-modes="inorder,levelorder"]',
    '[data-anim="w9-traversals"][data-modes="preorder,postorder"]',
    '[data-anim="w9-bst-ops"][data-modes="insert,delete_leaf"]',
    '[data-anim="w9-bst-ops"][data-modes="search,delete_one_child,delete_two_children"]',
    '[data-anim="w9-bst-shape"]',
  ]) {
    await verifyAnimCommon(page, sel);
  }
  await verifyMobileSingleViewport(page, '[data-anim="w9-traversals"][data-modes="inorder,levelorder"]', browserName, transport);

  // Game 1: Plant the Tree (Levels 1-2 Core & Level 3 Extra loss + win)
  const plantCore = page.locator('[data-game="w9-plant-tree"][data-levels="1,2"]');
  const plantEx = page.locator('[data-game="w9-plant-tree"][data-levels="3"]');
  const plantWin = {
    1: ["ROOT:root", "t0:left", "t0:right", "t1:left", "t1:right"],
    2: ["ROOT:root", "t0:left", "t0:right", "t1:right", "t2:left", "t2:right"],
    3: ["ROOT:root", "t0:left", "t0:right", "t1:left", "t1:right", "t2:left", "t2:right"],
  };
  for (let lv = 1; lv <= 3; lv++) {
    const plant = lv <= 2 ? plantCore : plantEx;
    await plant.scrollIntoViewIfNeeded();
    if (lv <= 2) await plant.locator(".game-levels button").nth(lv - 1).click();
    await plant.locator('[data-bst-slot="ROOT:root"]').click();
    for (let m = 0; m < 3; m++) await plant.locator('[data-bst-slot="t0:right"]').click();
    await plant.locator(".q-fb.bad").waitFor({ state: "visible", timeout: 5000 });
    await plant.getByRole("button", { name: "↺ Reset Level" }).click();
    for (const sk of plantWin[lv]) await plant.locator(`[data-bst-slot="${sk}"]`).click();
    await plant.locator(".q-fb.ok").waitFor({ state: "visible", timeout: 5000 });
  }

  // Game 2: Traversal Runner (Levels 1..3 loss + win)
  const trav = page.locator('[data-game="w9-traversal-runner"]');
  await trav.scrollIntoViewIfNeeded();
  const travWin = {
    1: ["t3", "t1", "t4", "t0", "t5", "t2", "t6"],
    2: ["t0", "t1", "t3", "t4", "t2", "t5", "t6"],
    3: ["t3", "t4", "t1", "t5", "t6", "t2", "t0"],
  };
  for (let lv = 1; lv <= 3; lv++) {
    await trav.locator(".game-levels button").nth(lv - 1).click();
    for (let m = 0; m < 3; m++) await trav.locator('[data-tree-node="t2"]').click();
    await trav.locator(".q-fb.bad").waitFor({ state: "visible", timeout: 5000 });
    await trav.getByRole("button", { name: "↺ Reset Level" }).click();
    for (const nk of travWin[lv]) await trav.locator(`[data-tree-node="${nk}"]`).click();
    await trav.locator(".q-fb.ok").waitFor({ state: "visible", timeout: 5000 });
  }

  // Pyodide Week 9 ex1: untouched starter -> 0 passes; solved -> 3/3 passes
  const ex1 = page.locator('[data-py-exercise][data-ex-id="ex1"]');
  await ex1.scrollIntoViewIfNeeded();
  await ex1.locator(".py-run").click();
  await page.waitForFunction(() => {
    const b = document.querySelector('[data-py-exercise][data-ex-id="ex1"]');
    return b && b.querySelectorAll(".py-checks li").length === 3;
  }, { timeout: 30000 });
  assert.equal(await ex1.locator(".py-checks li.pass").count(), 0, `${browserName}: w9 untouched starter ex1 passed`);

  await ex1.locator(".py-editor").fill(
    "class TreeNode:\n    def __init__(self, val, left=None, right=None):\n        self.val = val\n        self.left = left\n        self.right = right\n\ndef tree_height(root):\n    if root is None:\n        return -1\n    lh = tree_height(root.left)\n    rh = tree_height(root.right)\n    if lh >= rh:\n        return 1 + lh\n    return 1 + rh"
  );
  await ex1.locator(".py-run").click();
  await page.waitForFunction(() => {
    const b = document.querySelector('[data-py-exercise][data-ex-id="ex1"]');
    return b && b.querySelectorAll(".py-checks li.pass").length === 3;
  }, { timeout: 15000 });
  assert.equal(await ex1.locator(".py-checks li.pass").count(), 3, `${browserName}: w9 solved ex1 failed`);

  assert.equal(await page.locator("#w9-quiz-host .q-card").count(), 6, "Week 9 quiz should draw 6 core questions");
}

async function checkInteractiveW10(page, baseUrl, browserName, transport) {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(baseUrl + "w10/index.html", { waitUntil: "load" });
  assert.equal(await page.locator("#w10-recap-host .q-card").count(), 3, "Week 10 recap should have 3 questions");
  await page.evaluate(() => { const d = document.getElementById("sec-extra"); if (d) d.open = true; });

  for (const sel of [
    '[data-anim="w10-min-heap"]',
    '[data-anim="w10-heapsort"]',
    '[data-anim="w10-heapq-controller"]',
  ]) {
    await verifyAnimCommon(page, sel);
  }
  await verifyMobileSingleViewport(page, '[data-anim="w10-min-heap"]', browserName, transport);

  // Game: Task Scheduler (Levels 1-2 Core & Level 3 Extra loss + win)
  const gameCore = page.locator('[data-game="w10-task-scheduler"][data-levels="1,2"]');
  const gameEx = page.locator('[data-game="w10-task-scheduler"][data-levels="3"]');
  const winSwaps = {
    1: [[6, 2], [2, 0]],
    2: [[0, 1], [1, 3]],
    3: [[6, 2], [0, 2], [2, 6]],
  };
  for (let lv = 1; lv <= 3; lv++) {
    const game = lv <= 2 ? gameCore : gameEx;
    await game.scrollIntoViewIfNeeded();
    if (lv <= 2) await game.locator(".game-levels button").nth(lv - 1).click();
    for (let m = 0; m < 3; m++) {
      await game.locator('[data-heap-idx="0"]').click();
      await game.locator('[data-heap-idx="3"]').click();
    }
    await game.locator(".q-fb.bad").waitFor({ state: "visible", timeout: 5000 });
    await game.getByRole("button", { name: "↺ Reset Level" }).click();
    for (const [a, b] of winSwaps[lv]) {
      await game.locator(`[data-heap-idx="${a}"]`).click();
      await game.locator(`[data-heap-idx="${b}"]`).click();
    }
    await game.locator('[data-action="heap-confirm"]').click();
    await game.locator(".q-fb.ok").waitFor({ state: "visible", timeout: 5000 });
  }

  // Pyodide Week 10 ex3 (import heapq offline check!): untouched starter -> 0 passes; solved -> 3/3 passes
  const ex3 = page.locator('[data-py-exercise][data-ex-id="ex3"]');
  await ex3.scrollIntoViewIfNeeded();
  await ex3.locator(".py-run").click();
  await page.waitForFunction(() => {
    const b = document.querySelector('[data-py-exercise][data-ex-id="ex3"]');
    return b && b.querySelectorAll(".py-checks li").length === 3;
  }, { timeout: 30000 });
  assert.equal(await ex3.locator(".py-checks li.pass").count(), 0, `${browserName}: w10 untouched starter ex3 passed`);

  await ex3.locator(".py-editor").fill(
    "import heapq\n\ndef k_smallest_readings(readings, k):\n    if k <= 0:\n        return []\n    work = readings.copy()\n    heapq.heapify(work)\n    out = []\n    while len(out) < k and len(work) > 0:\n        out.append(heapq.heappop(work))\n    return out"
  );
  await ex3.locator(".py-run").click();
  await page.waitForFunction(() => {
    const b = document.querySelector('[data-py-exercise][data-ex-id="ex3"]');
    return b && b.querySelectorAll(".py-checks li").length === 3;
  }, { timeout: 15000 });
  assert.equal(await ex3.locator(".py-checks li.pass").count(), 3, `${browserName}: w10 solved ex3 (heapq) failed`);

  assert.equal(await page.locator("#w10-quiz-host .q-card").count(), 6, "Week 10 quiz should draw 6 core questions");
}

async function checkInteractiveW11(page, baseUrl, browserName, transport) {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(baseUrl + "w11/index.html", { waitUntil: "load" });
  assert.equal(await page.locator("#w11-recap-host .q-card").count(), 3, "Week 11 recap should have 3 questions");
  await page.evaluate(() => { const d = document.getElementById("sec-extra"); if (d) d.open = true; });

  for (const sel of [
    '[data-anim="w11-graph-repr"][data-modes="adj_list"]',
    '[data-anim="w11-graph-repr"][data-modes="adj_matrix"]',
    '[data-anim="w11-bfs"]',
    '[data-anim="w11-dfs"][data-modes="iterative_stack"]',
    '[data-anim="w11-dfs"][data-modes="recursive_call"]',
    '[data-anim="w11-dijkstra"]',
  ]) {
    await verifyAnimCommon(page, sel);
  }
  await verifyMobileSingleViewport(page, '[data-anim="w11-bfs"]', browserName, transport);

  // Game: Warehouse Robot (Levels 1-2 Core & Level 3 Extra loss + win)
  const gameCore = page.locator('[data-game="w11-warehouse-robot"][data-levels="1,2"]');
  const gameEx = page.locator('[data-game="w11-warehouse-robot"][data-levels="3"]');
  const winPaths = {
    1: ["0,1", "1,1", "2,1", "2,2", "2,3", "2,4", "3,4"],
    2: ["0,1", "0,2", "1,2", "2,2", "2,3", "2,4", "3,4"],
    3: ["1,0", "1,1", "2,1", "2,2", "3,2", "3,3", "3,4"],
  };
  for (let lv = 1; lv <= 3; lv++) {
    const game = lv <= 2 ? gameCore : gameEx;
    await game.scrollIntoViewIfNeeded();
    if (lv <= 2) await game.locator(".game-levels button").nth(lv - 1).click();
    for (let m = 0; m < 3; m++) {
      await game.locator('[data-grid-cell="0,3"]').click();
    }
    await game.locator(".q-fb.bad").waitFor({ state: "visible", timeout: 5000 });
    await game.getByRole("button", { name: "↺ Reset Level" }).click();
    for (const rc of winPaths[lv]) {
      await game.locator(`[data-grid-cell="${rc}"]`).click();
    }
    await game.locator('[data-action="w11-race"]').click();
    await game.locator(".q-fb.ok").waitFor({ state: "visible", timeout: 5000 });
  }

  // Pyodide Week 11 ex2 (collections.deque BFS offline check): untouched starter -> 0 passes; solved -> 3/3 passes
  const ex2 = page.locator('[data-py-exercise][data-ex-id="ex2"]');
  await ex2.scrollIntoViewIfNeeded();
  await ex2.locator(".py-run").click();
  await page.waitForFunction(() => {
    const b = document.querySelector('[data-py-exercise][data-ex-id="ex2"]');
    return b && b.querySelectorAll(".py-checks li").length === 3;
  }, { timeout: 30000 });
  assert.equal(await ex2.locator(".py-checks li.pass").count(), 0, `${browserName}: w11 untouched starter ex2 passed`);

  await ex2.locator(".py-editor").fill(
    "from collections import deque\n\ndef bfs_shortest_distance(adj, start, target):\n    if start == target:\n        return 0\n    q = deque([(start, 0)])\n    visited = {start}\n    while len(q) > 0:\n        u, d = q.popleft()\n        for v in adj[u]:\n            if v == target:\n                return d + 1\n            if v not in visited:\n                visited.add(v)\n                q.append((v, d + 1))\n    return -1"
  );
  await ex2.locator(".py-run").click();
  await page.waitForFunction(() => {
    const b = document.querySelector('[data-py-exercise][data-ex-id="ex2"]');
    return b && b.querySelectorAll(".py-checks li.pass").length === 3;
  }, { timeout: 15000 });
  assert.equal(await ex2.locator(".py-checks li.pass").count(), 3, `${browserName}: w11 solved ex2 (deque BFS) failed`);

  assert.equal(await page.locator("#w11-quiz-host .q-card").count(), 6, "Week 11 quiz should draw 6 core questions");

  // Exercise section completion localStorage persistence + quiz Check / Check all
  const doneBtn = page.locator('[data-section-done="w11:u1"]');
  await doneBtn.scrollIntoViewIfNeeded();
  await doneBtn.click();
  assert.equal(await doneBtn.getAttribute("aria-pressed"), "true", `${browserName}: w11 section done did not toggle`);
  await page.reload({ waitUntil: "load" });
  const persisted = await page.locator('[data-section-done="w11:u1"]').getAttribute("aria-pressed");
  assert.equal(persisted, "true", `${browserName}: w11 section done did not persist across reload`);

  const w11Radio = page.locator('#w11-quiz-host .q-card:has(input[type="radio"])').first();
  await w11Radio.locator('input[type="radio"]').first().check();
  await w11Radio.getByRole("button", { name: "Check", exact: true }).click();
  assert.ok((await w11Radio.locator(".q-fb").innerText()).length > 0, `${browserName}: w11 quiz Check failed`);
  await page.locator("#w11-quiz-host").getByRole("button", { name: "Check all answers", exact: true }).click();
  const w11Score = await page.locator("#w11-quiz-host .chip-accent").innerText();
  assert.ok(/Score: \d+ \/ 6/.test(w11Score), `${browserName}: expected W11 score out of 6, got ${w11Score}`);
}

async function checkInteractiveMidterm(page, baseUrl, name, transport) {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(baseUrl + "midterm-prep/index.html", { waitUntil: "networkidle" });
  const cards = page.locator("#midterm-review-host .q-card");
  assert.equal(await cards.count(), 12, "Midterm review quiz should mount all 12 questions");
  const radioCard = page.locator('#midterm-review-host .q-card:has(input[type="radio"])').first();
  await radioCard.locator('input[type="radio"]').first().check();
  await radioCard.getByRole("button", { name: "Check", exact: true }).click();
  const fb = await radioCard.locator(".q-fb").innerText();
  assert.ok(fb.length > 0, "Midterm question Check button should show feedback");
  await page.locator("#midterm-review-host").getByRole("button", { name: "Check all answers", exact: true }).click();
  const sum = await page.locator("#midterm-review-host .chip-accent").innerText();
  assert.ok(/Score: \d+ \/ 12/.test(sum), `Expected Check all score out of 12, got: ${sum}`);
}

async function checkInteractiveFinal(page, baseUrl, name, transport) {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(baseUrl + "index.html", { waitUntil: "load" });
  const revBtns = await page.locator('a:has-text("Review Pack & Quiz")').count();
  assert.equal(revBtns, 2, `${name} (${transport}) home page should show Review Pack & Quiz buttons for both Midterm and Final`);

  await page.goto(baseUrl + "final-prep/index.html", { waitUntil: "networkidle" });
  const cards = page.locator("#final-review-host .q-card");
  assert.equal(await cards.count(), 16, "Final review quiz should mount all 16 questions");
  const radioCard = page.locator('#final-review-host .q-card:has(input[type="radio"])').first();
  await radioCard.locator('input[type="radio"]').first().check();
  await radioCard.getByRole("button", { name: "Check", exact: true }).click();
  const fb = await radioCard.locator(".q-fb").innerText();
  assert.ok(fb.length > 0, "Final question Check button should show feedback");
  await page.locator("#final-review-host").getByRole("button", { name: "Check all answers", exact: true }).click();
  const sum = await page.locator("#final-review-host .chip-accent").innerText();
  assert.ok(/Score: \d+ \/ 16/.test(sum), `Expected Check all score out of 16, got: ${sum}`);
}

async function main() {
  const pw = loadPlaywright();
  const srv = await startStaticServer();
  fs.mkdirSync(SHOT_DIR, { recursive: true });

  const matrix = [
    ["chromium", pw.chromium, true],
    ["webkit", pw.webkit, true],
    ["firefox", pw.firefox, false],
  ];

  try {
    for (const [name, engine, required] of matrix) {
      for (const transport of ["file", "http"]) {
        let browser;
        try {
          browser = await engine.launch({ headless: true });
        } catch (launchErr) {
          if (!required) {
            console.log(`WARN [${name} | ${transport}://] — could not launch (${launchErr.message.split("\n")[0]})`);
            continue;
          }
          throw launchErr;
        }
        try {
          const context = await browser.newContext();
          const page = await context.newPage();
          const errors = [];
          activeErrors = errors;
          page.on("pageerror", (e) => errors.push("PAGEERROR: " + e.message));
          page.on("console", (msg) => {
            if (msg.type() === "error") errors.push("CONSOLE: " + msg.text());
          });

          const baseUrl = transport === "file"
            ? "file://" + DSA_ROOT + "/"
            : `${srv.origin}/spring/dsa/`;

          await checkPages(page, baseUrl, name, transport);
          await checkCourseLevelPages(page, baseUrl, name, transport);
          await checkInteractiveW1(page, baseUrl, name, transport);
          await checkInteractiveW2(page, baseUrl, name, transport);
          await checkInteractiveW3(page, baseUrl, name, transport);
          await checkInteractiveW4(page, baseUrl, name, transport);
          await checkInteractiveW5(page, baseUrl, name, transport);
          await checkInteractiveW6(page, baseUrl, name, transport);
          await checkInteractiveW7(page, baseUrl, name, transport);
          await checkInteractiveW8(page, baseUrl, name, transport);
          await checkInteractiveW9(page, baseUrl, name, transport);
          await checkInteractiveW10(page, baseUrl, name, transport);
          await checkInteractiveW11(page, baseUrl, name, transport);
          await checkInteractiveMidterm(page, baseUrl, name, transport);
          await checkInteractiveFinal(page, baseUrl, name, transport);

          assert.equal(errors.length, 0, `${name} (${transport}) errors: ${errors.join(" | ")}`);
          console.log(`PASS ALL [${name} | ${transport}://] — W1–W11 + midterm-prep + final-prep (all pages 1280 & 360, all animations, all games win/loss, Pyodide + deque + heapq, quizzes, 0 errors).`);
          await context.close();
        } finally {
          await browser.close();
        }
      }
    }
  } finally {
    srv.server.close();
  }
}

main();
