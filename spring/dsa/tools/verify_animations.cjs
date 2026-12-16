// Compare full step-by-step animation sequences against Python reference implementations.
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const path = require("node:path");

const animW1 = require("../w1/anim-w1.js");

function pyRef(kind, input) {
  const out = execFileSync(
    "python3",
    [path.resolve("spring/dsa/tools/w1_anim_ref.py")],
    { input: JSON.stringify({ kind, input }), encoding: "utf8" }
  );
  return JSON.parse(out);
}

function normalizeJsStep(f) {
  const s = structuredClone(f.state);
  delete s.highlightObj;
  delete s.phase;
  return {
    line: f.line,
    op: f.op,
    indices: f.indices,
    vars: f.vars,
    counters: f.counters,
    state: s,
  };
}

const cases = [
  ["memory", animW1.buildMemoryTrace, [22, 25, 29]],
  ["memory", animW1.buildMemoryTrace, [10, 40, 70, 80]],
  ["loop", animW1.buildLoopTrace, [22, 28, 25, 31, 24]],
  ["loop", animW1.buildLoopTrace, [-12, -5, -18, -3]],
  ["loop", animW1.buildLoopTrace, [30, 31]],
  ["function", animW1.buildFunctionTrace, [10, 20, 30]],
  ["function", animW1.buildFunctionTrace, [5, 12, 18, 25]],
];

for (const [kind, fn, input] of cases) {
  const jsSteps = fn(input).map(normalizeJsStep);
  const pySteps = pyRef(kind, input);
  assert.equal(jsSteps.length, pySteps.length, `${kind} step count mismatch for ${JSON.stringify(input)}`);
  for (let i = 0; i < jsSteps.length; i++) {
    assert.deepEqual(jsSteps[i], pySteps[i], `${kind} mismatch at step ${i} for ${JSON.stringify(input)}`);
  }
  console.log(`PASS: ${kind} (${JSON.stringify(input)}) — ${jsSteps.length} steps matched Python reference identically.`);
}
