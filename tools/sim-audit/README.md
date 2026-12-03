# Simulation edge-case audit (PHY102 sims)

Two checks that look at what students actually see, not only at the numbers.

## 1. Edge-case sweep — `sweep.mjs`

For every simulation, in every mode (each button except Reset/Play/…), sets every
slider to its minimum, its maximum and 0 (when the range crosses 0), plus all-min and
all-max, and after each change records every piece of text drawn on the canvas.

Flags:
- `overlap`   two different canvas labels covering each other (>15% of the smaller one)
- `offcanvas` canvas text running outside the canvas
- `tiny`      canvas text smaller than 11.5 CSS px
- `badnum`    NaN / Infinity / undefined / null drawn on the canvas
- `badreadout` NaN / Infinity / undefined / null in the HTML readouts
- `inputcut`  a visible `<input type="number">` is too narrow for its value (or its slider's longest min/max/step value)
- `error`     JavaScript errors; `scroll` page larger than the viewport

```bash
npm i -D playwright && npx playwright install chromium
node tools/sim-audit/sweep.mjs "$PWD/spring/phy102/sims" out-1240 1240 760
node tools/sim-audit/sweep.mjs "$PWD/spring/phy102/sims" out-760  760 760   # week-page embed width
node tools/sim-audit/sweep.mjs "$PWD/spring/phy102/sims" out-390  390 700   # phone
# optional: only some sims
node tools/sim-audit/sweep.mjs "$PWD/spring/phy102/sims" out 1240 760 hanging-balls,thin-lens-mirror
```
Output: `out-*/report.json` and a screenshot of every flagged state in `out-*/shots/`.
Text drawn over shapes (a label on top of a ball or a curve) is NOT detected; look at
the screenshots.

Known limit: sims that draw their background with drawImage/putImageData instead of a
full-canvas clearRect/fillRect can leave old labels in the record (false `overlap`).

## 2. HTML text size — `text-size.mjs`

Lists, per simulation, the font sizes of all visible HTML text (labels, readouts,
units, notes) and counts everything below 12 px.

```bash
node tools/sim-audit/text-size.mjs "$PWD/spring/phy102/sims" 1240 760
```

Target: 0 lines below 12 px at 1240×760; readout values at least 14 px.
