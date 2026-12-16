// Non-circular animation verification: runs the EXACT Python code shown in each
// animation's code panel under Python's sys.settrace (trace_python.py) across the
// default input + 20 random inputs, comparing executed line numbers & variable
// values step by step against the JS animation trace.
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");

function parseArgs() {
  const args = process.argv.slice(2);
  let week = null;
  let all = false;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--week" && args[i + 1]) week = Number(args[++i]);
    else if (args[i] === "--all") all = true;
  }
  return { week, all };
}

function discoverWeeks() {
  const dsaRoot = path.resolve("spring/dsa");
  return fs
    .readdirSync(dsaRoot)
    .filter((d) => /^w\d+$/.test(d) && fs.existsSync(path.join(dsaRoot, d, `anim-${d}.js`)))
    .map((d) => Number(d.slice(1)))
    .sort((a, b) => a - b);
}

function runPyTrace(code) {
  const out = execFileSync("python3", [path.resolve("spring/dsa/tools/trace_python.py")], {
    input: JSON.stringify({ code }),
    encoding: "utf8",
  });
  return JSON.parse(out);
}

function verifyWeek(weekNum) {
  const animMod = require(path.resolve(`spring/dsa/w${weekNum}/anim-w${weekNum}.js`));
  assert.ok(Array.isArray(animMod.ANIMATIONS) && animMod.ANIMATIONS.length > 0, `w${weekNum} must export ANIMATIONS`);

  for (const anim of animMod.ANIMATIONS) {
    const modes = anim.modes && anim.modes.length ? anim.modes : [null];
    for (const mode of modes) {
      const inputs = [anim.defaultInput];
      for (let r = 0; r < 20; r++) {
        inputs.push(anim.randomInput(mode));
      }

      for (let ci = 0; ci < inputs.length; ci++) {
        const inp = inputs[ci];
        const pyCode = anim.getCode(inp, mode).join("\n");
        const pySteps = runPyTrace(pyCode);
        const jsFrames = anim.buildFrames(inp, mode);

        assert.equal(
          jsFrames.length,
          pySteps.length,
          `${anim.id} (${mode || "default"}) case #${ci} (${JSON.stringify(inp)}): step count ${jsFrames.length} != sys.settrace ${pySteps.length}`
        );

        for (let s = 0; s < jsFrames.length; s++) {
          const jf = { line: jsFrames[s].line, scope: jsFrames[s].scope, vars: jsFrames[s].vars };
          assert.deepEqual(
            jf,
            pySteps[s],
            `${anim.id} (${mode || "default"}) case #${ci} step ${s}: JS ${JSON.stringify(jf)} != Python sys.settrace ${JSON.stringify(pySteps[s])}`
          );
        }
      }
      console.log(`PASS: ${anim.id} (${mode || "default"}) — ${inputs.length} inputs (default + 20 random) matched CPython sys.settrace identically.`);
    }
  }
}

const opts = parseArgs();
const weeks = opts.all || opts.week == null ? discoverWeeks() : [opts.week];
assert.ok(weeks.length > 0, "No weeks with anim-wN.js found");
for (const w of weeks) verifyWeek(w);
