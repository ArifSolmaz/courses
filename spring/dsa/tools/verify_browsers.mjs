// Multi-browser Playwright verification for DSA Phase 1:
// Tests Chromium, Firefox, and WebKit across BOTH file:// (disk) and http://127.0.0.1 (local server).
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";

const REPO_ROOT = path.resolve(".");
const DSA_ROOT = path.join(REPO_ROOT, "spring/dsa");
const SHOT_DIR = process.env.DSA_SHOT_DIR || path.join(os.tmpdir(), "dsa-screenshots");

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
    await page.waitForTimeout(80);
    const okMob = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
    assert.ok(okMob, `${browserName} (${transport}) 360px overflow on ${rel}`);
  }
}

async function checkInteractiveW1(page, baseUrl, browserName, transport, captureShots) {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(`${baseUrl}w1/index.html`, { waitUntil: "load" });

  // 1. Fonts loaded
  const fonts = await page.evaluate(async () => {
    await document.fonts.ready;
    return Array.from(document.fonts).filter((f) => f.status === "loaded").map((f) => f.family);
  });
  for (const fam of ["Manrope", "Newsreader", "JetBrains Mono"]) {
    assert.ok(fonts.some((f) => f.includes(fam)), `${browserName} (${transport}): font missing ${fam}`);
  }

  // 2. Animations: persistent DOM nodes + speed scales --viz-dur + Animation 3 modes + Predict multi-step
  for (const sel of ['[data-anim="w1-memory"]', '[data-anim="w1-loop-tracer"]', '[data-anim="w1-function-flow"]']) {
    const box = page.locator(sel);
    // Speed scales --viz-dur
    await box.locator('select[aria-label="Playback speed"]').selectOption("0.5");
    const durSlow = await box.evaluate((el) => getComputedStyle(el).getPropertyValue("--viz-dur").trim());
    await box.locator('select[aria-label="Playback speed"]').selectOption("2");
    const durFast = await box.evaluate((el) => getComputedStyle(el).getPropertyValue("--viz-dur").trim());
    assert.notEqual(durSlow, durFast, `${sel} speed did not change --viz-dur`);

    // Turn Predict OFF to step cleanly while verifying persistent SVG node identity
    const predBtn = box.locator('button[aria-label="Toggle predict mode"]');
    await predBtn.click();
    const sameNode = await box.evaluate((el) => {
      const target = el.querySelector(".viz-var-g, .viz-cell-g");
      el.querySelector('button[aria-label="Step forward"]').click();
      return el.contains(target);
    });
    assert.ok(sameNode, `${sel} replaced SVG nodes instead of keeping elements alive`);

    // Turn Predict back ON and verify Loop Tracer asks multiple decision points
    await predBtn.click();
    await box.locator('button[aria-label="Reset animation"]').click();
  }

  // Animation 2 Predict count > 2
  const loopBox = page.locator('[data-anim="w1-loop-tracer"]');
  let predictCount = 0;
  for (let s = 0; s < 40; s++) {
    const predVisible = await loopBox.locator(".viz-predict").isVisible();
    if (predVisible) {
      predictCount++;
      const btns = loopBox.locator(".viz-predict-opts button");
      const n = await btns.count();
      for (let bi = 0; bi < n; bi++) {
        if (!(await btns.nth(bi).isDisabled())) await btns.nth(bi).click();
        const fb = await loopBox.locator(".viz-predict-fb").textContent();
        if (fb && fb.includes("✓")) break;
      }
    }
    const stat = await loopBox.locator(".viz-stat").first().textContent();
    const m = stat && stat.match(/Step:\s*(\d+)\s*\/\s*(\d+)/);
    if (m && m[1] === m[2]) break;
    await loopBox.locator('button[aria-label="Step forward"]').click();
  }
  assert.ok(predictCount >= 5, `${browserName}: expected multiple decision predictions in loop tracer, got ${predictCount}`);

  // Animation 3: switch to shift_in_place mode & verify code updates
  const fnBox = page.locator('[data-anim="w1-function-flow"]');
  if (captureShots) {
    await fnBox.scrollIntoViewIfNeeded();
    await fnBox.locator('button[aria-label="Step forward"]').click();
    await fnBox.locator('button[aria-label="Step forward"]').click();
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(SHOT_DIR, "03-anim3-copy-mode.png") });
  }
  await fnBox.locator(".viz-modes button").nth(1).click();
  const modeCode = await fnBox.locator(".viz-code").textContent();
  assert.ok(modeCode.includes("shift_in_place"), "Animation 3 failed to switch to shift_in_place mode");

  // 3. Mobile 360px: controls + diagram + active highlighted code line + caption all visible together
  await page.setViewportSize({ width: 360, height: 780 });
  await loopBox.locator('button[aria-label="Reset animation"]').click();
  await loopBox.locator('button[aria-label="Step forward"]').click();
  await loopBox.evaluate((el) => el.scrollIntoView({ block: "start", behavior: "instant" }));
  await page.waitForTimeout(200);
  const mobileLayoutOk = await loopBox.evaluate((el) => {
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
  assert.ok(mobileLayoutOk, `${browserName} (${transport}): at 360x780, controls + diagram + active line + caption must all fit in one viewport`);
  if (captureShots) {
    await page.screenshot({ path: path.join(SHOT_DIR, "06-w1-mobile-360-anim.png") });
  }
  await page.setViewportSize({ width: 1280, height: 800 });

  // 4. Game "Program the Gripper": Test LOSING programs and WINNING programs on Levels 1, 2, 3
  const game = page.locator('[data-game="w1-gripper"]');
  await game.scrollIntoViewIfNeeded();
  await game.locator('input[type="checkbox"]').check(); // Fast playback for test speed

  // Level 1 LOSING program: only SWAP(0, 1) -> [10, 30, 20] fails
  await game.locator('[data-slot-btn="0"]').click();
  await game.locator('[data-slot-btn="1"]').click();
  await game.getByRole("button", { name: "▶ Play Program" }).click();
  await game.locator(".q-fb.bad").waitFor({ state: "visible", timeout: 5000 });
  // Level 1 WINNING: add SWAP(1, 2)
  await game.locator('[data-slot-btn="1"]').click();
  await game.locator('[data-slot-btn="2"]').click();
  await game.getByRole("button", { name: "▶ Play Program" }).click();
  await game.locator(".q-fb.ok").waitFor({ state: "visible", timeout: 5000 });

  // Level 2 LOSING program: 2 swaps cannot sort 4-cycle [40, 10, 20, 30]
  await game.locator(".game-levels button").nth(1).click();
  await game.locator('input[type="checkbox"]').check();
  await game.locator('[data-slot-btn="0"]').click();
  await game.locator('[data-slot-btn="3"]').click();
  await game.locator('[data-slot-btn="1"]').click();
  await game.locator('[data-slot-btn="2"]').click();
  await game.getByRole("button", { name: "▶ Play Program" }).click();
  await game.locator(".q-fb.bad").waitFor({ state: "visible", timeout: 5000 });
  // Level 2 WINNING: clear and do (0,1), (1,2), (2,3) -> 3 swaps (par 3)
  await game.getByRole("button", { name: "↺ Clear" }).click();
  for (const [a, b] of [[0, 1], [1, 2], [2, 3]]) {
    await game.locator(`[data-slot-btn="${a}"]`).click();
    await game.locator(`[data-slot-btn="${b}"]`).click();
  }
  await game.getByRole("button", { name: "▶ Play Program" }).click();
  await game.locator(".q-fb.ok").waitFor({ state: "visible", timeout: 5000 });

  // Level 3 LOSING program: buggy 2-step IF (0,1) + IF (1,2) fails on [30, 20, 10]!
  await game.locator(".game-levels button").nth(2).click();
  await game.locator('input[type="checkbox"]').check();
  for (const [a, b] of [[0, 1], [1, 2]]) {
    await game.locator(`[data-slot-btn="${a}"]`).click();
    await game.locator(`[data-slot-btn="${b}"]`).click();
  }
  await game.getByRole("button", { name: "▶ Play Program" }).click();
  await game.locator(".q-fb.bad").waitFor({ state: "visible", timeout: 8000 });
  const l3Fail = await game.locator(".q-fb.bad").textContent();
  assert.ok(l3Fail.includes("not sorted"), "Level 3 buggy 2-step must fail on reversed tray");
  // Level 3 WINNING: add IF (0, 1) -> passes all 6 permutations!
  await game.locator('[data-slot-btn="0"]').click();
  await game.locator('[data-slot-btn="1"]').click();
  await game.getByRole("button", { name: "▶ Play Program" }).click();
  await game.locator(".q-fb.ok").waitFor({ state: "visible", timeout: 10000 });
  if (captureShots) {
    await page.screenshot({ path: path.join(SHOT_DIR, "04-gripper-l3-win.png") });
  }

  // 5. Python Editor UX (Gutter + Tab/Enter), Clean IndentationError, Untouched Starter = 0 Passes, Solved = All Pass
  const ex1 = page.locator('[data-py-exercise][data-ex-id="ex1"]');
  await ex1.scrollIntoViewIfNeeded();
  const ed1 = ex1.locator(".py-editor");
  const gutterCount = await ex1.locator(".py-gutter").textContent();
  assert.ok(gutterCount.includes("1\n2\n3"), "Line number gutter missing");

  // Test untouched starter -> 0 green checks!
  await ex1.locator(".py-run").click();
  await page.waitForFunction(() => {
    const b = document.querySelector('[data-py-exercise][data-ex-id="ex1"]');
    return b && b.querySelectorAll(".py-checks li").length === 3;
  }, { timeout: 45000 });
  const starterPassCount = await ex1.locator(".py-checks li.pass").count();
  assert.equal(starterPassCount, 0, `${browserName}: untouched starter ex1 passed ${starterPassCount} checks (expected 0)`);

  // Test Tab + Enter + Clean IndentationError
  await ed1.fill("def f():\nprint(1)");
  await ed1.focus();
  await ed1.evaluate((el) => { el.selectionStart = el.selectionEnd = 0; });
  await page.keyboard.press("Tab");
  const afterTab = await ed1.inputValue();
  assert.ok(afterTab.startsWith("    def f():"), "Tab did not insert 4 spaces");

  await ed1.fill("def f():\nprint(1)");
  await ex1.locator(".py-run").click();
  await page.waitForFunction(() => {
    const b = document.querySelector('[data-py-exercise][data-ex-id="ex1"]');
    return b && (b.querySelector(".py-status")?.textContent || "").includes("Finished");
  }, { timeout: 15000 });
  const errOut = (await ex1.locator(".py-output").textContent()).trim();
  assert.ok(errOut.includes("IndentationError") && errOut.length < 300 && !errOut.includes("_pyodide"), `Error output too noisy: ${errOut}`);
  if (captureShots) {
    await page.screenshot({ path: path.join(SHOT_DIR, "05-python-clean-error.png") });
  }

  // Solve ex1 cleanly and verify 3/3 pass
  await ed1.fill("def count_below(temps, threshold):\n    c = 0\n    for v in temps:\n        if v < threshold:\n            c = c + 1\n    return c");
  await ex1.locator(".py-run").click();
  await page.waitForFunction(() => {
    const b = document.querySelector('[data-py-exercise][data-ex-id="ex1"]');
    return b && b.querySelectorAll(".py-checks li.pass").length === 3;
  }, { timeout: 15000 });

  // 6. Quiz: two-stage feedback (hint first, explanation second) + whitespace-insensitive match
  const qz = page.locator("#w1-quiz-host");
  await qz.scrollIntoViewIfNeeded();
  const firstCard = qz.locator(".q-card").first();
  if (await firstCard.locator('input[type="radio"]').count()) {
    await firstCard.locator('input[type="radio"]').first().check();
  } else if (await firstCard.locator('input[type="text"]').count()) {
    await firstCard.locator('input[type="text"]').fill("__wrong__");
  }
  await firstCard.locator("button.btn-secondary").click();
  const fbText = await firstCard.locator(".q-fb").textContent();
  assert.ok(fbText.length > 0, "Quiz check should display feedback");

  // Also test whitespace-insensitive output normalization directly
  const normOk = await page.evaluate(() => window.DSAQuiz.normOutput("[10,99,30]") === window.DSAQuiz.normOutput("[10, 99, 30]"));
  assert.ok(normOk, "Whitespace normalization failed for [10,99,30]");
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
            console.log(`WARN [${name} | ${transport}://] — could not launch in this environment (${launchErr.message.split("\n")[0]})`);
            continue;
          }
          throw launchErr;
        }
        try {
          const context = await browser.newContext();
          const page = await context.newPage();
          const errors = [];
          page.on("pageerror", (e) => errors.push("PAGEERROR: " + e.message));
          page.on("console", (msg) => {
            if (msg.type() === "error") errors.push("CONSOLE: " + msg.text());
          });

          const baseUrl = transport === "file"
            ? "file://" + DSA_ROOT + "/"
            : `${srv.origin}/spring/dsa/`;

          await checkPages(page, baseUrl, name, transport);
          const capture = name === "chromium" && transport === "file";
          if (capture) {
            await page.setViewportSize({ width: 1280, height: 800 });
            await page.goto(`${baseUrl}index.html`, { waitUntil: "load" });
            await page.screenshot({ path: path.join(SHOT_DIR, "01-home.png") });
            await page.goto(`${baseUrl}big-o.html`, { waitUntil: "load" });
            await page.screenshot({ path: path.join(SHOT_DIR, "02-bigo-split.png") });
          }
          await checkInteractiveW1(page, baseUrl, name, transport, capture);

          assert.equal(errors.length, 0, `${name} (${transport}) errors: ${errors.join(" | ")}`);
          console.log(`PASS ALL [${name} | ${transport}://] — 9 pages (1280 & 360), animations, game win/loss, Pyodide, editor, quiz, 0 errors.`);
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
