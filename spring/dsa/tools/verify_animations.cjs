// Non-circular animation verification: runs the EXACT Python code shown in each
// animation's code panel under Python's sys.settrace (trace_python.py) across the
// default input + 20 deterministic seeded random inputs, comparing executed line
// numbers, scopes, variables, object-identity aliasing, exceptions, and Week AST
// compliance step by step against the JS animation trace.
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");

function parseArgs() {
  const args = process.argv.slice(2);
  let week = null;
  let all = false;
  let seed = 20260201;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--week" && args[i + 1]) week = Number(args[++i]);
    else if (args[i] === "--all") all = true;
    else if (args[i] === "--seed" && args[i + 1]) seed = Number(args[++i]) >>> 0;
  }
  return { week, all, seed };
}

function makeRng(seed) {
  let state = seed >>> 0;
  return function rng() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function canonicalAliases(raw) {
  const obj = raw || {};
  const names = Object.keys(obj).sort();
  const groupOf = Object.create(null);
  let nextIdx = 1;
  const out = {};
  for (const name of names) {
    const tag = obj[name];
    if (!tag) continue;
    if (!groupOf[tag]) groupOf[tag] = `g${nextIdx++}`;
    out[name] = groupOf[tag];
  }
  return out;
}

function discoverWeeks() {
  const dsaRoot = path.resolve("spring/dsa");
  return fs
    .readdirSync(dsaRoot)
    .filter((d) => /^w\d+$/.test(d) && fs.existsSync(path.join(dsaRoot, d, `anim-${d}.js`)))
    .map((d) => Number(d.slice(1)))
    .sort((a, b) => a - b);
}

function runPyTrace(code, allowException) {
  const out = execFileSync("python3", [path.resolve("spring/dsa/tools/trace_python.py")], {
    input: JSON.stringify({ code, allow_exception: Boolean(allowException) }),
    encoding: "utf8",
  });
  return JSON.parse(out);
}

function checkCodeAst(code, weekNum, label) {
  execFileSync(
    "python3",
    [
      "-c",
      `import sys; sys.path.insert(0, 'spring/dsa/tools'); import verify_site as vs; vs.check_ast_for_week(sys.stdin.read(), ${weekNum}, ${JSON.stringify(label)})`,
    ],
    { input: code, encoding: "utf8" }
  );
}

function verifyWeek(weekNum, seed) {
  const animMod = require(path.resolve(`spring/dsa/w${weekNum}/anim-w${weekNum}.js`));
  assert.ok(Array.isArray(animMod.ANIMATIONS) && animMod.ANIMATIONS.length > 0, `w${weekNum} must export ANIMATIONS`);

  const rng = makeRng((seed + weekNum * 997) >>> 0);

  for (const anim of animMod.ANIMATIONS) {
    const modes = anim.modes && anim.modes.length ? anim.modes : [null];
    for (const rawMode of modes) {
      const modeId = rawMode && typeof rawMode === "object" ? rawMode.id : rawMode;
      const inputs = [anim.defaultInput];
      for (let r = 0; r < 20; r++) {
        const gen = anim.randomInput(modeId, rng);
        inputs.push(gen && typeof gen === "object" && "value" in gen ? gen.value : gen);
      }

      const defaultCode = anim.getCode(anim.defaultInput, modeId).join("\n");
      checkCodeAst(defaultCode, weekNum, `w${weekNum} anim:${anim.id}(${modeId || "default"})`);

      for (let ci = 0; ci < inputs.length; ci++) {
        const inp = inputs[ci];
        const pyCode = anim.getCode(inp, modeId).join("\n");
        const pySteps = runPyTrace(pyCode, anim.allowException);
        const jsFrames = anim.buildFrames(inp, modeId);

        const ctx = `${anim.id} (${modeId || "default"}) [seed=${seed}] case #${ci} (${JSON.stringify(inp)})`;
        assert.equal(
          jsFrames.length,
          pySteps.length,
          `${ctx}: step count ${jsFrames.length} != sys.settrace ${pySteps.length}`
        );

        for (let s = 0; s < jsFrames.length; s++) {
          const jf = {
            line: jsFrames[s].line,
            scope: jsFrames[s].scope,
            vars: jsFrames[s].vars,
            aliases: canonicalAliases(jsFrames[s].aliases),
          };
          if (jsFrames[s].exception) jf.exception = jsFrames[s].exception;

          const pf = {
            line: pySteps[s].line,
            scope: pySteps[s].scope,
            vars: pySteps[s].vars,
            aliases: canonicalAliases(pySteps[s].aliases),
          };
          if (pySteps[s].exception) pf.exception = pySteps[s].exception;

          assert.deepEqual(jf, pf, `${ctx} step ${s}: JS ${JSON.stringify(jf)} != Python ${JSON.stringify(pf)}`);
        }
      }
      console.log(
        `PASS: ${anim.id} (${modeId || "default"}) — ${inputs.length} inputs (seed=${seed}) matched CPython sys.settrace (lines, vars, aliases${anim.allowException ? ", exceptions" : ""}).`
      );
    }
  }
}

const opts = parseArgs();
const weeks = opts.all || opts.week == null ? discoverWeeks() : [opts.week];
assert.ok(weeks.length > 0, "No weeks with anim-wN.js found");
for (const w of weeks) verifyWeek(w, opts.seed);
