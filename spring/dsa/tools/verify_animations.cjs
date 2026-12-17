// Non-circular animation verification: runs the EXACT Python code shown in each
// animation's code panel under Python's sys.settrace (trace_python.py) across the
// default input + 20 deterministic seeded random inputs, comparing executed line
// numbers, scopes, variables, object-identity aliasing, exceptions, and Week AST
// compliance step by step against the JS animation trace.
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");

global.window = global.window || {};
const DSAViz = require(path.resolve("spring/dsa/assets/dsa-viz.js"));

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

function canonicalizeWithGroup(rawVars, rawAliases, sharedGroupOf) {
  const obj = rawAliases || {};
  const names = Object.keys(obj).sort();
  const groupOf = sharedGroupOf || Object.create(null);
  let nextIdx = Object.keys(groupOf).length + 1;
  const aliases = {};
  function tagFor(rawId) {
    if (!groupOf[rawId]) groupOf[rawId] = `g${nextIdx++}`;
    return groupOf[rawId];
  }
  for (const name of names) {
    const tag = obj[name];
    if (!tag) continue;
    aliases[name] = tagFor(tag);
  }
  function normVal(v) {
    if (Array.isArray(v)) return v.map(normVal);
    if (v && typeof v === "object") {
      const out = {};
      for (const k of Object.keys(v).sort()) {
        out[k] = k === "__id__" && typeof v[k] === "string" ? tagFor(v[k]) : normVal(v[k]);
      }
      return out;
    }
    return v;
  }
  return { vars: normVal(rawVars || {}), aliases, groupOf };
}

function canonicalizeStep(rawVars, rawAliases) {
  return canonicalizeWithGroup(rawVars, rawAliases, null);
}

function canonicalizeCallStack(frames, groupOf) {
  return (frames || []).map((fr) => {
    const c = canonicalizeWithGroup(fr.vars, fr.aliases, groupOf);
    return { scope: fr.scope, vars: c.vars, aliases: c.aliases };
  });
}

function extractCanonicalObjectLinks(normVars) {
  const links = new Set();
  const seen = new Set();
  function walk(v) {
    if (!v || typeof v !== "object") return;
    if (Array.isArray(v)) {
      v.forEach(walk);
      return;
    }
    if (typeof v.__id__ === "string" && v.attrs && typeof v.attrs === "object") {
      const visitKey = v.__id__ + "::" + Object.keys(v.attrs).sort().join(",");
      if (seen.has(visitKey)) return;
      seen.add(visitKey);
      for (const attr of ["next", "prev", "left", "right"]) {
        const target = v.attrs[attr];
        if (target && typeof target === "object" && typeof target.__id__ === "string") {
          links.add(`${v.__id__}|${attr}|${target.__id__}`);
        }
      }
      Object.values(v.attrs).forEach(walk);
      return;
    }
    Object.values(v).forEach(walk);
  }
  walk(normVars);
  return links;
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
      const firstInput =
        (anim.defaultInputByMode && modeId && anim.defaultInputByMode[modeId]) || anim.defaultInput;
      const inputs = [firstInput];
      for (let r = 0; r < 20; r++) {
        const gen = anim.randomInput(modeId, rng);
        inputs.push(gen && typeof gen === "object" && "value" in gen ? gen.value : gen);
      }

      const defaultCode = anim.getCode(firstInput, modeId).join("\n");
      checkCodeAst(defaultCode, weekNum, `w${weekNum} anim:${anim.id}(${modeId || "default"})`);

      let sawSelfEdge = false;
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
          const jNorm = canonicalizeStep(jsFrames[s].vars, jsFrames[s].aliases);
          const jf = {
            line: jsFrames[s].line,
            scope: jsFrames[s].scope,
            vars: jNorm.vars,
            aliases: jNorm.aliases,
          };
          if (jsFrames[s].exception) jf.exception = jsFrames[s].exception;

          const pNorm = canonicalizeStep(pySteps[s].vars, pySteps[s].aliases);
          const pf = {
            line: pySteps[s].line,
            scope: pySteps[s].scope,
            vars: pNorm.vars,
            aliases: pNorm.aliases,
          };
          if (pySteps[s].exception) pf.exception = pySteps[s].exception;

          assert.deepEqual(jf, pf, `${ctx} step ${s}: JS ${JSON.stringify(jf)} != Python ${JSON.stringify(pf)}`);

          if (anim.checkCallStack || Array.isArray(jsFrames[s].call_stack)) {
            assert.ok(Array.isArray(jsFrames[s].call_stack), `${ctx} step ${s}: missing call_stack in JS frame`);
            const jStack = canonicalizeCallStack(jsFrames[s].call_stack, jNorm.groupOf);
            const pStack = canonicalizeCallStack(pySteps[s].call_stack, pNorm.groupOf);
            assert.deepEqual(jStack, pStack, `${ctx} step ${s} call_stack: JS ${JSON.stringify(jStack)} != Python ${JSON.stringify(pStack)}`);
          }

          const v = jsFrames[s].view;
          const llView = v && Array.isArray(v.nodes)
            ? v
            : (v && Array.isArray(v.llNodes) ? { nodes: v.llNodes, pointers: v.llPtrs, doubly: false, highlightEdge: v.hlEdge } : null);
          if (llView) {
            const expectedLinks = extractCanonicalObjectLinks(pNorm.vars);
            const planned = DSAViz.planLinkedListEdges(llView).edges;
            const drawnMap = new Map();
            for (const edge of planned) {
              assert.ok(edge.d && edge.d.length > 4, `${ctx} step ${s}: empty SVG path on edge ${edge.key}`);
              if (edge.to === null) continue;
              const fromG = jNorm.groupOf[edge.from];
              const toG = jNorm.groupOf[edge.to];
              if (fromG && toG) {
                drawnMap.set(`${fromG}|${edge.attr}|${toG}`, edge);
              }
              if (edge.kind === "self") sawSelfEdge = true;
            }
            for (const linkKey of expectedLinks) {
              const drawn = drawnMap.get(linkKey);
              assert.ok(drawn, `${ctx} step ${s}: traced object link ${linkKey} is missing from drawn edges (${[...drawnMap.keys()].join(", ")})`);
              const [fromG, , toG] = linkKey.split("|");
              if (fromG === toG) {
                assert.equal(drawn.kind, "self", `${ctx} step ${s}: self-link ${linkKey} must have kind='self', got '${drawn.kind}'`);
              }
            }
          }
          const btView = v && v.binaryTree ? v.binaryTree : null;
          if (btView) {
            const expectedLinks = extractCanonicalObjectLinks(pNorm.vars);
            const plannedEdges = DSAViz.planBinaryTreeLayout(btView).edges;
            const btDrawn = new Map();
            for (const edge of plannedEdges) {
              const fromG = jNorm.groupOf[edge.from];
              const toG = jNorm.groupOf[edge.to];
              if (fromG && toG) {
                btDrawn.set(`${fromG}|${edge.attr}|${toG}`, edge);
              }
            }
            for (const linkKey of expectedLinks) {
              const [, attr] = linkKey.split("|");
              if (attr !== "left" && attr !== "right") continue;
              assert.ok(
                btDrawn.has(linkKey),
                `${ctx} step ${s}: traced binary-tree link ${linkKey} missing from drawn edges (${[...btDrawn.keys()].join(", ")})`
              );
            }
          }
        }
      }
      if (anim.id === "w6-singly-rewire" && modeId === "mistake_lost_tail") {
        assert.ok(sawSelfEdge, `${anim.id} (${modeId}) must draw a self-loop arrow`);
      }
      console.log(
        `PASS: ${anim.id} (${modeId || "default"}) — ${inputs.length} inputs (seed=${seed}) matched CPython sys.settrace (lines, vars, aliases${anim.checkCallStack ? ", call_stack" : ""}${anim.allowException ? ", exceptions" : ""}).`
      );
    }
  }
}

const opts = parseArgs();
const weeks = opts.all || opts.week == null ? discoverWeeks() : [opts.week];
assert.ok(weeks.length > 0, "No weeks with anim-wN.js found");
for (const w of weeks) verifyWeek(w, opts.seed);
