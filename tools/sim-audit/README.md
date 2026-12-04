# Simulation visual & notation audit (PHY102 sims)

Automated checks that inspect what students actually see on canvas, in readouts, in MathML notes/tabs, and across responsive viewports.

```bash
npm i -D playwright && npx playwright install chromium
```

## 1. Edge-case & notation sweep — `sweep.mjs`

For every simulation, in every mode (each button except Reset/Play/…), sets every
slider to its minimum, its maximum and 0 (when the range crosses 0), plus all-min and
all-max, and after each change records every piece of text drawn on the canvas (including
unified logical boxes from `drawRich` via `window.__recRich`) and checks visible HTML text.

Flags:
- `overlap`    two different canvas labels covering each other (>15% of the smaller one)
- `offcanvas`  canvas text running outside the canvas
- `tiny`       canvas text smaller than 11.5 CSS px (base font size for `drawRich`)
- `badnum`     NaN / Infinity / undefined / null drawn on the canvas
- `badreadout` NaN / Infinity / undefined / null in the HTML readouts
- `inputcut`   a visible `<input type="number">` is too narrow for its value (or its slider's longest min/max/step value)
- `notation`   raw ASCII underscores (`X_y`), carets (`^`), or plain-digit/paired symbols (`q1..I3`, `Fe`, `FeB`, `rB`, `θB`) in canvas text or visible HTML text (outside `<math>`, `<script>`, `<style>`, including `<option>` inside visible `<select>`)
- `error`      JavaScript errors; `scroll` page larger than the viewport

```bash
node tools/sim-audit/sweep.mjs "$PWD/spring/phy102/sims" out-1240 1240 760
node tools/sim-audit/sweep.mjs "$PWD/spring/phy102/sims" out-760  760 760   # week-page embed width
node tools/sim-audit/sweep.mjs "$PWD/spring/phy102/sims" out-390  390 700   # phone
# optional: only some sims
node tools/sim-audit/sweep.mjs "$PWD/spring/phy102/sims" out 1240 760 hanging-balls,thin-lens-mirror
```

Output: `out-*/report.json`, screenshots of flagged states in `out-*/shots/`, and a summary count by flag kind.
Text drawn over shapes (a label on top of a ball or a curve) is NOT detected automatically; inspect contact sheets by eye.

Known limit: sims that draw their background with drawImage/putImageData instead of a
full-canvas clearRect/fillRect can leave old labels in the record (false `overlap`).

## 2. `.note` MathML acceptance check (G2) — `note-math.mjs`

For every simulation where `.note` is visible (tested in default state and across all `.seg-row` mode buttons to cover dynamically updated notes), verifies:
- Every `<mfrac>` inside `.note` renders in full display style (not `compact` inline) with numerator font size `>= 11 px`.
- Zero `<mfrac>` nested inside `<msub>`, `<msup>`, or `<msubsup>`.
- `.note` does not overflow horizontally or vertically (`scrollWidth <= clientWidth + 2`, `scrollHeight <= clientHeight + 2`) and all `<math>` descendants fit inside `.note`.
- Every `<math display="block">` inside `.note` preserves native computed `display: block math` (never overridden with CSS `display: block;`, which stacks MathML tokens vertically in Chromium), has `fontSize >= 16 px`, at most one block equation per `.note`, and no unpromoted inline equations (`=`) when zero block equations exist.

```bash
node tools/sim-audit/note-math.mjs "$PWD/spring/phy102/sims" 1240 760
node tools/sim-audit/note-math.mjs "$PWD/spring/phy102/sims" 760 760
node tools/sim-audit/note-math.mjs "$PWD/spring/phy102/sims" 390 700
# optional subset
node tools/sim-audit/note-math.mjs "$PWD/spring/phy102/sims" 1240 760 hanging-balls,slits-gratings
```

Target: `TOTAL note-math issues at <W> : 0` at 1240, 760, and 390.

## 3. Rich-tab MathML clip check — `math-clip.mjs`

Opens every tab (`Formulas`, `How it works`, `Explore`, `Guide`) of every simulation and flags `<math>` elements extending past their card or panel container.

```bash
node tools/sim-audit/math-clip.mjs "$PWD/spring/phy102/sims" 1240 760
node tools/sim-audit/math-clip.mjs "$PWD/spring/phy102/sims" 760 760
```

Target: `TOTAL clipped formulas at <W> : 0`.

## 4. HTML text size — `text-size.mjs`

Lists, per simulation, the font sizes of all visible HTML text (labels, readouts,
units, notes) and counts everything below 12 px.

```bash
node tools/sim-audit/text-size.mjs "$PWD/spring/phy102/sims" 1240 760
```

Target: 0 lines below 12 px at 1240×760; readout values at least 14 px.

## 5. Visual 2×3 contact sheets — `contact-sheets.mjs`

Captures key simulation states and tiles them **2×3 per sheet** with a `"<sim> | <state>"` title bar using Playwright alone (zero extra npm dependencies):
- At `1240×760` (`width >= 1000`): `default`, each `.seg-row button` (skipping `role="tab"`), `all-min`, `all-max`, and each of the first 6 visible enabled sliders alone at `min` and `max`.
- At `760×760` and `390×700` (`width < 1000`): `default`, each `.seg-row button`, `all-min`, and `all-max`.
- For `predict-verify` (automatically included whenever `predict-verify` is run, or via `--predict-verify-unlocked`): adds 9 unlocked tiles across all 3 modes after clicking **Run & Verify** with `correct`, `20%-off`, and `5x-wrong` predictions.

```bash
node tools/sim-audit/contact-sheets.mjs "$PWD/spring/phy102/sims" sheets-1240 1240 760
node tools/sim-audit/contact-sheets.mjs "$PWD/spring/phy102/sims" sheets-760  760 760
node tools/sim-audit/contact-sheets.mjs "$PWD/spring/phy102/sims" sheets-390  390 700
# subset + predict-verify unlocked
node tools/sim-audit/contact-sheets.mjs "$PWD/spring/phy102/sims" sheets-sample 1240 760 --sims=hanging-balls,predict-verify --predict-verify-unlocked
```

Output: `<out-dir>/<sim>-<width>-sheet1.png`, `<sim>-<width>-sheet2.png`, …
