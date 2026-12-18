// Generic per-week contact-sheet walkthrough generator (Rule 6).
// Captures screenshots into <privateDir>/wN/walkthrough_shots/ and writes
// <privateDir>/wN/walkthrough.html showing:
//   - Every student page (desktop 1280px + mobile 360px lesson)
//   - Every animation (start, middle, end, plus each mode)
//   - Every game level (BOTH a loss and a win)
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const REPO_ROOT = path.resolve(".");
const DSA_ROOT = path.join(REPO_ROOT, "spring/dsa");

function resolvePrivateDir() {
  if (process.env.DSA_PRIVATE_DIR) return process.env.DSA_PRIVATE_DIR;
  const cfgPath = path.join(DSA_ROOT, ".private-config.json");
  if (fs.existsSync(cfgPath)) {
    const data = JSON.parse(fs.readFileSync(cfgPath, "utf8"));
    if (data.privateDir) return data.privateDir;
  }
  throw new Error("Could not resolve private directory from DSA_PRIVATE_DIR or .private-config.json");
}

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

function parseWeek() {
  const idx = process.argv.indexOf("--week");
  if (idx !== -1 && process.argv[idx + 1]) return Number(process.argv[idx + 1]);
  throw new Error("Pass --week N");
}

async function waitForVizStable(page) {
  await page.waitForTimeout(380);
}

async function captureAnimStates(page, animEl, animKey, shotsDir, entries) {
  await animEl.scrollIntoViewIfNeeded();
  // Disable predict so stepping through start -> middle -> end is unobstructed
  const predBtn = animEl.locator('button[aria-label="Toggle predict mode"]');
  const pressed = await predBtn.getAttribute("aria-pressed");
  if (pressed === "true") await predBtn.click();

  const modeBtns = animEl.locator(".viz-modes button");
  const modeCount = await modeBtns.count();
  const modeLoops = modeCount > 0 ? modeCount : 1;

  for (let m = 0; m < modeLoops; m++) {
    let modeLabel = "default";
    if (modeCount > 0) {
      await modeBtns.nth(m).click();
      modeLabel = (await modeBtns.nth(m).textContent()).trim().replace(/[^a-z0-9]+/gi, "_").replace(/^_|_$/g, "");
    }
    await animEl.locator('button[aria-label="Reset animation"]').click();
    await waitForVizStable(page);

    const totalText = await animEl.locator(".viz-stat").first().textContent();
    const match = totalText && totalText.match(/Step:\s*\d+\s*\/\s*(\d+)/);
    const total = match ? Number(match[1]) : 1;

    // Start (step 1)
    if (m === 0) {
      const fStart = `${animKey}__start.png`;
      await animEl.screenshot({ path: path.join(shotsDir, fStart) });
      entries.push({ group: `Animation: ${animKey}`, label: "Start (Step 1)", file: fStart });
    } else {
      const fMode = `${animKey}__mode_${modeLabel}.png`;
      await animEl.screenshot({ path: path.join(shotsDir, fMode) });
      entries.push({ group: `Animation: ${animKey}`, label: `Mode: ${modeLabel} (start)`, file: fMode });
    }

    if (m === 0) {
      const midTarget = Math.max(1, Math.floor(total / 2));
      for (let s = 1; s < midTarget; s++) {
        await animEl.locator('button[aria-label="Step forward"]').click();
      }
      await waitForVizStable(page);
      const fMid = `${animKey}__mid.png`;
      await animEl.screenshot({ path: path.join(shotsDir, fMid) });
      entries.push({ group: `Animation: ${animKey}`, label: `Middle (Step ${midTarget}/${total})`, file: fMid });

      for (let s = midTarget; s < total; s++) {
        await animEl.locator('button[aria-label="Step forward"]').click();
      }
      await waitForVizStable(page);
      const fEnd = `${animKey}__end.png`;
      await animEl.screenshot({ path: path.join(shotsDir, fEnd) });
      entries.push({ group: `Animation: ${animKey}`, label: `End (Step ${total}/${total})`, file: fEnd });
    }
  }
}

async function captureW1Game(page, game, shotsDir, entries) {
  await game.scrollIntoViewIfNeeded();
  await game.locator('input[type="checkbox"]').check();

  // Level 1 loss & win
  await game.locator('[data-slot-btn="0"]').click();
  await game.locator('[data-slot-btn="1"]').click();
  await game.getByRole("button", { name: "▶ Play Program" }).click();
  await game.locator(".q-fb.bad").waitFor({ state: "visible", timeout: 5000 });
  await game.screenshot({ path: path.join(shotsDir, "game_l1_loss.png") });
  entries.push({ group: "Game: Program the Gripper", label: "Level 1 Loss", file: "game_l1_loss.png" });

  await game.locator('[data-slot-btn="1"]').click();
  await game.locator('[data-slot-btn="2"]').click();
  await game.getByRole("button", { name: "▶ Play Program" }).click();
  await game.locator(".q-fb.ok").waitFor({ state: "visible", timeout: 5000 });
  await game.screenshot({ path: path.join(shotsDir, "game_l1_win.png") });
  entries.push({ group: "Game: Program the Gripper", label: "Level 1 Win", file: "game_l1_win.png" });

  // Level 2 loss & win
  await game.locator(".game-levels button").nth(1).click();
  await game.locator('input[type="checkbox"]').check();
  await game.locator('[data-slot-btn="0"]').click();
  await game.locator('[data-slot-btn="3"]').click();
  await game.getByRole("button", { name: "▶ Play Program" }).click();
  await game.locator(".q-fb.bad").waitFor({ state: "visible", timeout: 5000 });
  await game.screenshot({ path: path.join(shotsDir, "game_l2_loss.png") });
  entries.push({ group: "Game: Program the Gripper", label: "Level 2 Loss", file: "game_l2_loss.png" });

  await game.getByRole("button", { name: "↺ Clear" }).click();
  for (const [a, b] of [[0, 1], [1, 2], [2, 3]]) {
    await game.locator(`[data-slot-btn="${a}"]`).click();
    await game.locator(`[data-slot-btn="${b}"]`).click();
  }
  await game.getByRole("button", { name: "▶ Play Program" }).click();
  await game.locator(".q-fb.ok").waitFor({ state: "visible", timeout: 5000 });
  await game.screenshot({ path: path.join(shotsDir, "game_l2_win.png") });
  entries.push({ group: "Game: Program the Gripper", label: "Level 2 Win", file: "game_l2_win.png" });

  // Level 3 loss & win
  await game.locator(".game-levels button").nth(2).click();
  await game.locator('input[type="checkbox"]').check();
  for (const [a, b] of [[0, 1], [1, 2]]) {
    await game.locator(`[data-slot-btn="${a}"]`).click();
    await game.locator(`[data-slot-btn="${b}"]`).click();
  }
  await game.getByRole("button", { name: "▶ Play Program" }).click();
  await game.locator(".q-fb.bad").waitFor({ state: "visible", timeout: 8000 });
  await game.screenshot({ path: path.join(shotsDir, "game_l3_loss.png") });
  entries.push({ group: "Game: Program the Gripper", label: "Level 3 Loss (reversed tray)", file: "game_l3_loss.png" });

  await game.locator('[data-slot-btn="0"]').click();
  await game.locator('[data-slot-btn="1"]').click();
  await game.getByRole("button", { name: "▶ Play Program" }).click();
  await game.locator(".q-fb.ok").waitFor({ state: "visible", timeout: 10000 });
  await game.screenshot({ path: path.join(shotsDir, "game_l3_win.png") });
  entries.push({ group: "Game: Program the Gripper", label: "Level 3 Win (all 6 perms)", file: "game_l3_win.png" });
}

async function captureW2Game(page, game, shotsDir, entries) {
  await game.scrollIntoViewIfNeeded();
  const winPlan = {
    1: [[1], [0, 1], []],
    2: [[0], [0, 2], [0, 1]],
    3: [[0, 1], [0, 2], [0, 1]],
  };

  for (let lv = 1; lv <= 3; lv++) {
    await game.locator(".game-levels button").nth(lv - 1).click();
    await page.waitForTimeout(150);
    await game.locator('input[type="checkbox"]').first().check();

    // Trigger genuine loss: for round 1 with [] winner, select [0]; otherwise leave [] unchecked
    if (winPlan[lv][0].length === 0) {
      await game.locator('input[data-routine-idx="0"]').check();
    }
    await game.getByRole("button", { name: "▶ Run Scaling Race" }).click();
    await game.locator(".q-fb.bad").waitFor({ state: "visible", timeout: 5000 });
    await page.waitForTimeout(200);
    await game.screenshot({ path: path.join(shotsDir, `game_l${lv}_loss.png`) });
    entries.push({ group: "Game: Will It Finish?", label: `Level ${lv} Loss (1st-try star lost)`, file: `game_l${lv}_loss.png` });

    // Reset level cleanly and play all 3 rounds with exact winning choices
    await game.locator(".game-levels button").nth(lv - 1).click();
    await page.waitForTimeout(120);
    await game.locator('input[type="checkbox"]').first().check();
    for (let r = 0; r < 3; r++) {
      for (const idx of winPlan[lv][r]) {
        await game.locator(`input[data-routine-idx="${idx}"]`).check();
      }
      await game.getByRole("button", { name: "▶ Run Scaling Race" }).click();
      await game.locator(".q-fb.ok").waitFor({ state: "visible", timeout: 5000 });
      await page.waitForTimeout(200);
      if (r < 2) {
        await game.getByRole("button", { name: "Next Round →" }).click();
        await page.waitForTimeout(120);
      }
    }
    await game.screenshot({ path: path.join(shotsDir, `game_l${lv}_win.png`) });
    entries.push({ group: "Game: Will It Finish?", label: `Level ${lv} Win (3/3 stars)`, file: `game_l${lv}_win.png` });
  }
}

const MARKER = "INSTRUCTOR" + "-ONLY";

async function captureW3Game(page, game, shotsDir, entries) {
  await game.scrollIntoViewIfNeeded();
  const winPaths = {
    1: [7, 11],
    2: [15, 7, 3, 5, 6],
    3: [31, 47, 39, 43, 41, 42],
  };

  for (let lv = 1; lv <= 3; lv++) {
    await game.locator(".game-levels button").nth(lv - 1).click();
    await page.waitForTimeout(120);

    // Trigger loss: probe slot 0, then probe slot 0 again (outside narrowed window!)
    await game.locator('[data-duel-slot="0"]').click();
    await game.locator('[data-duel-slot="0"]').click();
    await game.locator(".q-fb.bad").waitFor({ state: "visible", timeout: 5000 });
    await game.screenshot({ path: path.join(shotsDir, `game_l${lv}_loss.png`) });
    entries.push({ group: "Game: Calibration Duel", label: `Level ${lv} Loss (wasted probe)`, file: `game_l${lv}_loss.png` });

    // Restart duel and win via exact binary search midpoints
    await game.getByRole("button", { name: "↺ Restart Duel" }).click();
    for (const s of winPaths[lv]) {
      await game.locator(`[data-duel-slot="${s}"]`).click();
    }
    await game.locator(".q-fb.ok").waitFor({ state: "visible", timeout: 5000 });
    await game.screenshot({ path: path.join(shotsDir, `game_l${lv}_win.png`) });
    entries.push({ group: "Game: Calibration Duel", label: `Level ${lv} Win`, file: `game_l${lv}_win.png` });
  }
}

async function captureW4Game(page, game, shotsDir, entries) {
  await game.scrollIntoViewIfNeeded();
  const winActions = {
    1: ["bubble-swap", "bubble-swap", "bubble-swap", "bubble-keep", "bubble-swap", "bubble-keep"],
    2: [3, 1, 4, 4],
    3: [
      "ins-shift", "ins-drop",
      "ins-shift", "ins-drop",
      "ins-shift", "ins-shift", "ins-shift", "ins-drop",
      "ins-shift", "ins-shift", "ins-drop",
    ],
  };

  for (let lv = 1; lv <= 3; lv++) {
    await game.locator(".game-levels button").nth(lv - 1).click();
    await page.waitForTimeout(120);

    // Trigger genuine 3-mistake loss on each level
    for (let m = 0; m < 3; m++) {
      if (lv === 1) await game.locator('[data-action="bubble-keep"]').click();
      else if (lv === 2) await game.locator('[data-crate-idx="0"]').click();
      else await game.locator('[data-action="ins-drop"]').click();
    }
    await game.locator(".q-fb.bad").waitFor({ state: "visible", timeout: 5000 });
    await game.screenshot({ path: path.join(shotsDir, `game_l${lv}_loss.png`) });
    entries.push({ group: "Game: Sort by Hand", label: `Level ${lv} Loss (0 stars)`, file: `game_l${lv}_loss.png` });

    // Reset and play clean winning run
    await game.getByRole("button", { name: "↺ Reset Level" }).click();
    await page.waitForTimeout(100);
    for (const step of winActions[lv]) {
      if (lv === 2) await game.locator(`[data-crate-idx="${step}"]`).click();
      else await game.locator(`[data-action="${step}"]`).click();
    }
    await game.locator(".q-fb.ok").waitFor({ state: "visible", timeout: 5000 });
    await game.screenshot({ path: path.join(shotsDir, `game_l${lv}_win.png`) });
    entries.push({ group: "Game: Sort by Hand", label: `Level ${lv} Win`, file: `game_l${lv}_win.png` });
  }
}

async function captureW5Game(page, game, shotsDir, entries) {
  await game.scrollIntoViewIfNeeded();
  const winActions = {
    1: ["shunt-push", "shunt-direct", "shunt-pop", "shunt-direct"],
    2: ["shunt-push", "shunt-direct", "shunt-push", "shunt-direct", "shunt-pop", "shunt-pop"],
    3: ["shunt-push", "shunt-push", "shunt-direct", "shunt-pop", "shunt-push", "shunt-direct", "shunt-pop", "shunt-pop"],
  };

  for (let lv = 1; lv <= 3; lv++) {
    await game.locator(".game-levels button").nth(lv - 1).click();
    await page.waitForTimeout(120);

    for (let m = 0; m < 3; m++) {
      await game.locator('[data-action="shunt-direct"]').click();
    }
    await game.locator(".q-fb.bad").waitFor({ state: "visible", timeout: 5000 });
    await game.screenshot({ path: path.join(shotsDir, `game_l${lv}_loss.png`) });
    entries.push({ group: "Game: Train Shunting", label: `Level ${lv} Loss (0 stars)`, file: `game_l${lv}_loss.png` });

    await game.getByRole("button", { name: "↺ Reset Level" }).click();
    await page.waitForTimeout(100);
    for (const step of winActions[lv]) {
      await game.locator(`[data-action="${step}"]`).click();
    }
    await game.locator(".q-fb.ok").waitFor({ state: "visible", timeout: 5000 });
    await game.screenshot({ path: path.join(shotsDir, `game_l${lv}_win.png`) });
    entries.push({ group: "Game: Train Shunting", label: `Level ${lv} Win`, file: `game_l${lv}_win.png` });
  }
}

async function captureW6Game(page, game, shotsDir, entries) {
  await game.scrollIntoViewIfNeeded();
  const wrongFirst = { 1: "l1-head", 2: "l2-cur", 3: "l3-null" };
  const winActions = {
    1: ["l1-save", "l1-head"],
    2: ["l2-save", "l2-cur"],
    3: ["l3-delhead", "l3-delmid"],
  };

  for (let lv = 1; lv <= 3; lv++) {
    await game.locator(".game-levels button").nth(lv - 1).click();
    await page.waitForTimeout(120);

    for (let m = 0; m < 3; m++) {
      await game.locator(`[data-action="${wrongFirst[lv]}"]`).click();
    }
    await game.locator(".q-fb.bad").waitFor({ state: "visible", timeout: 5000 });
    await waitForVizStable(page);
    await game.screenshot({ path: path.join(shotsDir, `game_l${lv}_loss.png`) });
    entries.push({ group: "Game: Rewire It", label: `Level ${lv} Loss (✕ Lost / 0 stars)`, file: `game_l${lv}_loss.png` });

    await game.getByRole("button", { name: "↺ Reset Level" }).click();
    await page.waitForTimeout(100);
    for (const step of winActions[lv]) {
      await game.locator(`[data-action="${step}"]`).click();
    }
    await game.locator(".q-fb.ok").waitFor({ state: "visible", timeout: 5000 });
    await waitForVizStable(page);
    await game.screenshot({ path: path.join(shotsDir, `game_l${lv}_win.png`) });
    entries.push({ group: "Game: Rewire It", label: `Level ${lv} Win`, file: `game_l${lv}_win.png` });
  }
}

function hanoiMoves(n, src, aux, dst, out) {
  if (n <= 0) return;
  hanoiMoves(n - 1, src, dst, aux, out);
  out.push([src, dst]);
  hanoiMoves(n - 1, aux, src, dst, out);
}

async function captureW7Hanoi(page, game, shotsDir, entries) {
  await game.scrollIntoViewIfNeeded();
  const ns = [3, 4, 5];
  for (let lv = 1; lv <= 3; lv++) {
    await game.locator(".game-levels button").nth(lv - 1).click();
    await page.waitForTimeout(100);
    // Move D1 to Peg C once, then 3 illegal D2->C attempts lose
    await game.locator('[data-hanoi-peg="0"]').click();
    await game.locator('[data-hanoi-peg="2"]').click();
    for (let m = 0; m < 3; m++) {
      await game.locator('[data-hanoi-peg="0"]').click();
      await game.locator('[data-hanoi-peg="2"]').click();
    }
    await game.locator(".q-fb.bad").waitFor({ state: "visible", timeout: 5000 });
    await game.screenshot({ path: path.join(shotsDir, `game_hanoi_l${lv}_loss.png`) });
    entries.push({ group: "Game: Tower of Hanoi", label: `Level ${lv} Loss (illegal disc stack)`, file: `game_hanoi_l${lv}_loss.png` });

    await game.getByRole("button", { name: "↺ Reset Level" }).click();
    const seq = [];
    hanoiMoves(ns[lv - 1], 0, 1, 2, seq);
    for (const [s, d] of seq) {
      await game.locator(`[data-hanoi-peg="${s}"]`).click();
      await game.locator(`[data-hanoi-peg="${d}"]`).click();
    }
    await game.locator(".q-fb.ok").waitFor({ state: "visible", timeout: 5000 });
    await game.screenshot({ path: path.join(shotsDir, `game_hanoi_l${lv}_win.png`) });
    entries.push({ group: "Game: Tower of Hanoi", label: `Level ${lv} Win (par ${seq.length})`, file: `game_hanoi_l${lv}_win.png` });
  }
}

async function captureW7Partition(page, game, shotsDir, entries) {
  await game.scrollIntoViewIfNeeded();
  const winSeqs = {
    1: ["part-skip", "part-swap", "part-skip", "part-place"],
    2: ["part-skip", "part-swap", "part-skip", "part-swap", "part-place"],
    3: ["part-skip", "part-swap", "part-skip", "part-swap", "part-skip", "part-place"],
  };
  for (let lv = 1; lv <= 3; lv++) {
    await game.locator(".game-levels button").nth(lv - 1).click();
    await page.waitForTimeout(100);
    for (let m = 0; m < 3; m++) {
      await game.locator('[data-action="part-place"]').click();
    }
    await game.locator(".q-fb.bad").waitFor({ state: "visible", timeout: 5000 });
    await game.screenshot({ path: path.join(shotsDir, `game_part_l${lv}_loss.png`) });
    entries.push({ group: "Game: Be the Partition", label: `Level ${lv} Loss (3 mistakes)`, file: `game_part_l${lv}_loss.png` });

    await game.getByRole("button", { name: "↺ Reset Level" }).click();
    for (const act of winSeqs[lv]) {
      await game.locator(`[data-action="${act}"]`).click();
    }
    await game.locator(".q-fb.ok").waitFor({ state: "visible", timeout: 5000 });
    await game.screenshot({ path: path.join(shotsDir, `game_part_l${lv}_win.png`) });
    entries.push({ group: "Game: Be the Partition", label: `Level ${lv} Win`, file: `game_part_l${lv}_win.png` });
  }
}

async function captureW8Game(page, game, shotsDir, entries) {
  await game.scrollIntoViewIfNeeded();
  const winSeqs = {
    1: ["b3", "b2", "b3", "b0", "b2"],
    2: ["b0", "b1", "b2", "b3", "b4"],
    3: ["b1", "b2", "rehash", "b1", "b6", "b1"],
  };
  const badSlot = { 1: 0, 2: 6, 3: 0 };
  for (let lv = 1; lv <= 3; lv++) {
    await game.locator(".game-levels button").nth(lv - 1).click();
    for (let m = 0; m < 3; m++) {
      await game.locator(`[data-hash-bucket="${badSlot[lv]}"]`).click();
    }
    await game.locator(".q-fb.bad").waitFor({ state: "visible", timeout: 5000 });
    await game.screenshot({ path: path.join(shotsDir, `game_hash_l${lv}_loss.png`) });
    entries.push({ group: "Game: Hash It", label: `Level ${lv} Loss (3 mistakes)`, file: `game_hash_l${lv}_loss.png` });

    await game.getByRole("button", { name: "↺ Reset Level" }).click();
    for (const act of winSeqs[lv]) {
      if (act === "rehash") await game.locator('[data-action="hash-rehash"]').click();
      else await game.locator(`[data-hash-bucket="${act.slice(1)}"]`).click();
    }
    await game.locator(".q-fb.ok").waitFor({ state: "visible", timeout: 5000 });
    await game.screenshot({ path: path.join(shotsDir, `game_hash_l${lv}_win.png`) });
    entries.push({ group: "Game: Hash It", label: `Level ${lv} Win`, file: `game_hash_l${lv}_win.png` });
  }
}

async function captureW9PlantTree(page, game, shotsDir, entries) {
  await game.scrollIntoViewIfNeeded();
  const winSeqs = {
    1: ["ROOT:root", "t0:left", "t0:right", "t1:left", "t1:right"],
    2: ["ROOT:root", "t0:left", "t0:right", "t1:right", "t2:left", "t2:right"],
    3: ["ROOT:root", "t0:left", "t0:right", "t1:left", "t1:right", "t2:left", "t2:right"],
  };
  for (let lv = 1; lv <= 3; lv++) {
    await game.locator(".game-levels button").nth(lv - 1).click();
    await game.locator('[data-bst-slot="ROOT:root"]').click();
    for (let m = 0; m < 3; m++) {
      await game.locator('[data-bst-slot="t0:right"]').click();
    }
    await game.locator(".q-fb.bad").waitFor({ state: "visible", timeout: 5000 });
    await game.screenshot({ path: path.join(shotsDir, `game_plant_l${lv}_loss.png`) });
    entries.push({ group: "Game: Plant the Tree", label: `Level ${lv} Loss (3 mistakes)`, file: `game_plant_l${lv}_loss.png` });

    await game.getByRole("button", { name: "↺ Reset Level" }).click();
    for (const sk of winSeqs[lv]) {
      await game.locator(`[data-bst-slot="${sk}"]`).click();
    }
    await game.locator(".q-fb.ok").waitFor({ state: "visible", timeout: 5000 });
    await game.screenshot({ path: path.join(shotsDir, `game_plant_l${lv}_win.png`) });
    entries.push({ group: "Game: Plant the Tree", label: `Level ${lv} Win`, file: `game_plant_l${lv}_win.png` });
  }
}

async function captureW9TraversalRunner(page, game, shotsDir, entries) {
  await game.scrollIntoViewIfNeeded();
  const winSeqs = {
    1: ["t3", "t1", "t4", "t0", "t5", "t2", "t6"],
    2: ["t0", "t1", "t3", "t4", "t2", "t5", "t6"],
    3: ["t3", "t4", "t1", "t5", "t6", "t2", "t0"],
  };
  for (let lv = 1; lv <= 3; lv++) {
    await game.locator(".game-levels button").nth(lv - 1).click();
    for (let m = 0; m < 3; m++) {
      await game.locator('[data-tree-node="t2"]').click();
    }
    await game.locator(".q-fb.bad").waitFor({ state: "visible", timeout: 5000 });
    await game.screenshot({ path: path.join(shotsDir, `game_trav_l${lv}_loss.png`) });
    entries.push({ group: "Game: Traversal Runner", label: `Level ${lv} Loss (3 mistakes)`, file: `game_trav_l${lv}_loss.png` });

    await game.getByRole("button", { name: "↺ Reset Level" }).click();
    for (const nk of winSeqs[lv]) {
      await game.locator(`[data-tree-node="${nk}"]`).click();
    }
    await game.locator(".q-fb.ok").waitFor({ state: "visible", timeout: 5000 });
    await game.screenshot({ path: path.join(shotsDir, `game_trav_l${lv}_win.png`) });
    entries.push({ group: "Game: Traversal Runner", label: `Level ${lv} Win`, file: `game_trav_l${lv}_win.png` });
  }
}

async function captureW10Game(page, game, shotsDir, entries) {
  await game.scrollIntoViewIfNeeded();
  const winSwaps = {
    1: [[6, 2], [2, 0]],
    2: [[0, 1], [1, 3]],
    3: [[6, 2], [0, 2], [2, 6]],
  };
  for (let lv = 1; lv <= 3; lv++) {
    await game.locator(".game-levels button").nth(lv - 1).click();
    for (let m = 0; m < 3; m++) {
      await game.locator('[data-heap-idx="0"]').click();
      await game.locator('[data-heap-idx="3"]').click();
    }
    await game.locator(".q-fb.bad").waitFor({ state: "visible", timeout: 5000 });
    await game.screenshot({ path: path.join(shotsDir, `game_heap_l${lv}_loss.png`) });
    entries.push({ group: "Game: Task Scheduler", label: `Level ${lv} Loss (3 mistakes)`, file: `game_heap_l${lv}_loss.png` });

    await game.getByRole("button", { name: "↺ Reset Level" }).click();
    for (const [a, b] of winSwaps[lv]) {
      await game.locator(`[data-heap-idx="${a}"]`).click();
      await game.locator(`[data-heap-idx="${b}"]`).click();
    }
    await game.locator('[data-action="heap-confirm"]').click();
    await game.locator(".q-fb.ok").waitFor({ state: "visible", timeout: 5000 });
    await game.screenshot({ path: path.join(shotsDir, `game_heap_l${lv}_win.png`) });
    entries.push({ group: "Game: Task Scheduler", label: `Level ${lv} Win`, file: `game_heap_l${lv}_win.png` });
  }
}

async function captureW11Game(page, game, shotsDir, entries) {
  await game.scrollIntoViewIfNeeded();
  const winPaths = {
    1: ["0,1", "1,1", "2,1", "2,2", "2,3", "2,4", "3,4"],
    2: ["0,1", "0,2", "1,2", "2,2", "2,3", "2,4", "3,4"],
    3: ["1,0", "1,1", "2,1", "2,2", "3,2", "3,3", "3,4"],
  };
  for (let lv = 1; lv <= 3; lv++) {
    await game.locator(".game-levels button").nth(lv - 1).click();
    for (let m = 0; m < 3; m++) {
      await game.locator('[data-grid-cell="0,3"]').click();
    }
    await game.locator(".q-fb.bad").waitFor({ state: "visible", timeout: 5000 });
    await game.screenshot({ path: path.join(shotsDir, `game_robot_l${lv}_loss.png`) });
    entries.push({ group: "Game: Warehouse Robot", label: `Level ${lv} Loss (3 mistakes)`, file: `game_robot_l${lv}_loss.png` });

    await game.getByRole("button", { name: "↺ Reset Level" }).click();
    for (const rc of winPaths[lv]) {
      await game.locator(`[data-grid-cell="${rc}"]`).click();
    }
    await game.locator('[data-action="w11-race"]').click();
    await game.locator(".q-fb.ok").waitFor({ state: "visible", timeout: 5000 });
    await game.screenshot({ path: path.join(shotsDir, `game_robot_l${lv}_win.png`) });
    entries.push({ group: "Game: Warehouse Robot", label: `Level ${lv} Win`, file: `game_robot_l${lv}_win.png` });
  }
}

function buildContactHtml(weekNum, entries) {
  const groups = [];
  const byGroup = new Map();
  for (const e of entries) {
    if (!byGroup.has(e.group)) {
      byGroup.set(e.group, []);
      groups.push(e.group);
    }
    byGroup.get(e.group).push(e);
  }
  const sections = groups
    .map((g) => {
      const cards = byGroup
        .get(g)
        .map(
          (item) =>
            `<figure class="shot"><img src="walkthrough_shots/${item.file}" alt="${item.label}"><figcaption>${item.label}</figcaption></figure>`
        )
        .join("\n");
      return `<section><h2>${g}</h2><div class="grid">${cards}</div></section>`;
    })
    .join("\n");

  return `<!-- ${MARKER} -->
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Week ${weekNum} Full Contact-Sheet Walkthrough — DSA</title>
  <style>
    body { font-family: system-ui, sans-serif; margin: 1.5rem; background: #f7f7f5; color: #111; }
    h1 { margin-bottom: 0.25rem; }
    h2 { margin-top: 1.75rem; border-bottom: 1px solid #ccc; padding-bottom: 0.3rem; }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(360px, 1fr)); gap: 1rem; margin-top: 0.75rem; }
    .shot { background: #fff; border: 1px solid #d0d0c8; border-radius: 8px; padding: 0.6rem; margin: 0; }
    .shot img { width: 100%; height: auto; border: 1px solid #eee; border-radius: 4px; display: block; }
    .shot figcaption { margin-top: 0.45rem; font-size: 0.88rem; font-weight: 600; }
  </style>
</head>
<body>
  <p><strong>${MARKER} · Automated Full Contact Sheet</strong></p>
  <h1>Week ${weekNum} Walkthrough Contact Sheet (${entries.length} captures)</h1>
  ${sections}
</body>
</html>`;
}

async function main() {
  const weekNum = parseWeek();
  const pw = loadPlaywright();
  const privDir = resolvePrivateDir();
  const wPrivDir = path.join(privDir, `w${weekNum}`);
  const shotsDir = path.join(wPrivDir, "walkthrough_shots");
  fs.rmSync(shotsDir, { recursive: true, force: true });
  fs.mkdirSync(shotsDir, { recursive: true });

  const browser = await pw.chromium.launch({ headless: true });
  const page = await browser.newPage();
  const baseUrl = `file://${DSA_ROOT}/w${weekNum}/`;
  const entries = [];

  try {
    // 1. All student pages at desktop 1280 + lesson mobile 360
    const pages = ["index.html", "worksheet.html", "cheatsheet.html", "assignment.html"];
    for (const rel of pages) {
      await page.setViewportSize({ width: 1280, height: 800 });
      await page.goto(`${baseUrl}${rel}`, { waitUntil: "load" });
      await page.waitForTimeout(150);
      const fname = `page_${rel.replace(".html", "")}_desktop.png`;
      await page.screenshot({ path: path.join(shotsDir, fname) });
      entries.push({ group: "Student Pages", label: `${rel} (1280×800)`, file: fname });
    }

    await page.setViewportSize({ width: 360, height: 780 });
    await page.goto(`${baseUrl}index.html`, { waitUntil: "load" });
    await page.waitForTimeout(150);
    await page.screenshot({ path: path.join(shotsDir, "page_index_mobile360.png") });
    entries.push({ group: "Student Pages", label: "index.html (360×780 phone)", file: "page_index_mobile360.png" });

    // 2. Animations on wN/index.html at 1280 (unstick topbar so element captures are clean)
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(`${baseUrl}index.html`, { waitUntil: "load" });
    await page.addStyleTag({ content: ".topbar { position: static !important; }" });
    await page.waitForTimeout(150);

    const anims = page.locator("[data-anim]");
    const animCount = await anims.count();
    for (let i = 0; i < animCount; i++) {
      const box = anims.nth(i);
      const key = await box.getAttribute("data-anim");
      await captureAnimStates(page, box, key, shotsDir, entries);
    }

    // 3. Game levels (loss + win across all games on the page)
    const games = page.locator("[data-game]");
    const gameCount = await games.count();
    for (let gi = 0; gi < gameCount; gi++) {
      const game = games.nth(gi);
      const gKey = await game.getAttribute("data-game");
      if (gKey === "w1-gripper") await captureW1Game(page, game, shotsDir, entries);
      else if (gKey === "w2-deadline") await captureW2Game(page, game, shotsDir, entries);
      else if (gKey === "w3-duel") await captureW3Game(page, game, shotsDir, entries);
      else if (gKey === "w4-sort-by-hand") await captureW4Game(page, game, shotsDir, entries);
      else if (gKey === "w5-train-shunting") await captureW5Game(page, game, shotsDir, entries);
      else if (gKey === "w6-rewire-it") await captureW6Game(page, game, shotsDir, entries);
      else if (gKey === "w7-hanoi") await captureW7Hanoi(page, game, shotsDir, entries);
      else if (gKey === "w7-partition") await captureW7Partition(page, game, shotsDir, entries);
      else if (gKey === "w8-hash-it") await captureW8Game(page, game, shotsDir, entries);
      else if (gKey === "w9-plant-tree") await captureW9PlantTree(page, game, shotsDir, entries);
      else if (gKey === "w9-traversal-runner") await captureW9TraversalRunner(page, game, shotsDir, entries);
      else if (gKey === "w10-task-scheduler") await captureW10Game(page, game, shotsDir, entries);
      else if (gKey === "w11-warehouse-robot") await captureW11Game(page, game, shotsDir, entries);
    }

    fs.writeFileSync(path.join(wPrivDir, "walkthrough.html"), buildContactHtml(weekNum, entries), "utf8");
    console.log(`Walkthrough written: ${path.join(wPrivDir, "walkthrough.html")} (${entries.length} screenshots)`);
  } finally {
    await browser.close();
  }
}

main();
