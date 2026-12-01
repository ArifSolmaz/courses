(() => {
  "use strict";

  // ------------------------------------------------------------------
  // 1. Dynamic Pack-Loaded Micro-Lessons State (Course-Agnostic)
  // ------------------------------------------------------------------
  const EMPTY_OBJ = Object.freeze({});
  const EMPTY_ARR = Object.freeze([]);

  const GENERIC_TOPIC = Object.freeze({
    id: "general",
    title: "Problem Solving & Tracing",
    week: "Course Guide",
    concept: "Break the task into inputs, step-by-step state updates, and the exact expected output or return value.",
    example: "# Trace a small concrete example by hand:\n# 1) Write down starting values\n# 2) Update them line by line\n# 3) Check boundary and empty cases",
    mistake: "Skipping hand-tracing on edge cases such as empty inputs, zero, duplicates, or boundary indices.",
    strategy: "Test one small concrete case, inspect intermediate values, and verify the exact output format."
  });

  let TOPICS = EMPTY_OBJ;
  let WEEK_TO_TOPICS = EMPTY_OBJ;
  let WEEK_ORDER = EMPTY_ARR;
  let PACK_KEYWORD_RULES = EMPTY_ARR;

  function getActivePack() {
    try {
      const plat = globalThis.PQPlatform;
      if (plat && typeof plat.getActivePack === "function") {
        return plat.getActivePack() || null;
      }
    } catch {}
    return null;
  }

  function getCourseShortTitle() {
    const pack = getActivePack();
    if (pack && pack.shortTitle) return String(pack.shortTitle);
    if (pack && pack.course_key) return String(pack.course_key);
    const m = globalThis.PQC_MATRIX;
    if (m && m.COURSE) return String(m.COURSE);
    return "course";
  }

  function getMatrixWeeks() {
    const m = globalThis.PQC_MATRIX;
    if (m && Array.isArray(m.WEEKS) && m.WEEKS.length) return m.WEEKS;
    const pack = getActivePack();
    if (pack && Array.isArray(pack.weeks) && pack.weeks.length) return pack.weeks;
    if (globalThis.PQMastery && typeof PQMastery.getWeeks === "function") {
      const wks = PQMastery.getWeeks();
      if (Array.isArray(wks) && wks.length) return wks;
    }
    return EMPTY_ARR;
  }

  function getDefaultTopic(preferKey) {
    if (preferKey && TOPICS[preferKey]) return TOPICS[preferKey];
    const keys = Object.keys(TOPICS);
    if (keys.length) return TOPICS[keys[0]];
    return GENERIC_TOPIC;
  }

  function resolveWeekTopicIdByNumber(weekNum) {
    const n = Math.round(Number(weekNum));
    if (!Number.isFinite(n) || n < 1) return null;
    if (WEEK_ORDER.length) {
      // Support both 1-indexed (WEEK_ORDER[0] === "") and 0-indexed arrays
      if (WEEK_ORDER[0] === "" && WEEK_ORDER[n]) return WEEK_ORDER[n];
      if (WEEK_ORDER[0] !== "" && WEEK_ORDER[n - 1]) return WEEK_ORDER[n - 1];
    }
    const wks = getMatrixWeeks();
    const hit = wks.find((w) => Number(w.week) === n);
    return hit && hit.topicId ? hit.topicId : null;
  }

  function syncLegacyPqcCoach() {
    if (!globalThis.PQC || typeof globalThis.PQC !== "object") return;
    const legacyCoach = {};
    for (const [id, t] of Object.entries(TOPICS)) {
      legacyCoach[id] = Object.freeze({
        title: t.title,
        refresh: t.concept,
        example: t.example,
        strategy: t.strategy,
        mistake: t.mistake,
        week: t.week
      });
    }
    try {
      globalThis.PQC.coach = Object.freeze(legacyCoach);
    } catch {}
  }

  function loadPack(coachData) {
    const data = coachData && typeof coachData === "object" ? coachData : null;
    const rawTopics = data
      ? (data.topics || data.TOPICS || data.RAW_TOPICS || null)
      : null;
    const rawWeekMap = data
      ? (data.weekToTopics || data.WEEK_TO_TOPICS || data.WEEK_TOPIC_MAP || null)
      : null;
    const rawWeekOrder = data
      ? (data.weekOrder || data.WEEK_ORDER || data.WEEK_NUM_TO_TOPIC_ID || null)
      : null;
    const rawRules = data && Array.isArray(data.keywordRules) ? data.keywordRules : [];

    const nextTopics = {};
    if (rawTopics && typeof rawTopics === "object") {
      for (const [k, v] of Object.entries(rawTopics)) {
        if (!v || typeof v !== "object") continue;
        nextTopics[k] = Object.freeze({
          id: k,
          title: String(v.title || k),
          week: String(v.week || ""),
          concept: String(v.concept || v.refresh || ""),
          example: String(v.example || ""),
          mistake: String(v.mistake || ""),
          strategy: String(v.strategy || ""),
          keywords: Array.isArray(v.keywords) ? Object.freeze(v.keywords.slice()) : EMPTY_ARR
        });
      }
    }
    TOPICS = Object.freeze(nextTopics);

    const nextWeekMap = {};
    if (rawWeekMap && typeof rawWeekMap === "object") {
      for (const [wt, arr] of Object.entries(rawWeekMap)) {
        if (Array.isArray(arr)) {
          nextWeekMap[wt] = Object.freeze(arr.filter((x) => typeof x === "string" && x.trim()));
        }
      }
    }
    WEEK_TO_TOPICS = Object.freeze(nextWeekMap);

    if (Array.isArray(rawWeekOrder) && rawWeekOrder.length) {
      WEEK_ORDER = Object.freeze(rawWeekOrder.slice());
    } else {
      const wks = getMatrixWeeks();
      WEEK_ORDER = wks.length
        ? Object.freeze(wks.map((w) => String(w.topicId || "")).filter(Boolean))
        : EMPTY_ARR;
    }

    PACK_KEYWORD_RULES = Object.freeze(rawRules.slice());
    syncLegacyPqcCoach();

    return Object.freeze({
      topicCount: Object.keys(TOPICS).length,
      weekMapCount: Object.keys(WEEK_TO_TOPICS).length,
      weekOrderCount: WEEK_ORDER.filter(Boolean).length
    });
  }

  function resolveSingleTopicKey(idOrWeek) {
    if (typeof idOrWeek === "number" && Number.isFinite(idOrWeek) && idOrWeek >= 1) {
      const wt = resolveWeekTopicIdByNumber(idOrWeek);
      if (wt && WEEK_TO_TOPICS[wt] && WEEK_TO_TOPICS[wt][0] && TOPICS[WEEK_TO_TOPICS[wt][0]]) {
        return WEEK_TO_TOPICS[wt][0];
      }
      const wks = getMatrixWeeks();
      const meta = wks.find((w) => Number(w.week) === Math.round(idOrWeek));
      if (meta && Array.isArray(meta.skills)) {
        for (const sk of meta.skills) {
          if (TOPICS[sk]) return sk;
        }
      }
      return null;
    }
    if (!idOrWeek || typeof idOrWeek !== "string") return null;
    const clean = idOrWeek.trim();
    if (TOPICS[clean]) return clean;
    if (WEEK_TO_TOPICS[clean] && WEEK_TO_TOPICS[clean][0] && TOPICS[WEEK_TO_TOPICS[clean][0]]) {
      return WEEK_TO_TOPICS[clean][0];
    }
    const m = /^w0?(\d+)$/i.exec(clean);
    if (m) {
      const n = Number(m[1]);
      if (n >= 1) {
        return resolveSingleTopicKey(n);
      }
    }
    const wks = getMatrixWeeks();
    const byTopic = wks.find((w) => w.topicId === clean);
    if (byTopic && Array.isArray(byTopic.skills)) {
      for (const sk of byTopic.skills) {
        if (TOPICS[sk]) return sk;
      }
    }
    return null;
  }

  function getTopic(idOrWeek) {
    const key = resolveSingleTopicKey(idOrWeek);
    return key && TOPICS[key] ? TOPICS[key] : null;
  }

  function getTopicForWeek(weekOrTopicId) {
    return getTopic(weekOrTopicId);
  }

  // ------------------------------------------------------------------
  // 2. Generic Python Error Diagnostic Guides (zero answer leakage)
  // ------------------------------------------------------------------
  const ERROR_GUIDES = Object.freeze({
    TypeError: Object.freeze({
      title: "Type mismatch (TypeError)",
      guide: "Two values of incompatible types were combined, or a non-function value was called. Check the type of each value on that line (str vs int/float vs None).",
      topic: "types_ops"
    }),
    NameError: Object.freeze({
      title: "Unknown name (NameError)",
      guide: "Python cannot find a variable or function with that spelling. Check capitalization, typos, and whether it was defined before this line runs.",
      topic: "vars"
    }),
    UnboundLocalError: Object.freeze({
      title: "Local variable read before assignment",
      guide: "Assigning to a name inside a function makes Python treat it as local. Check whether it should be initialized locally, passed as a parameter, or declared global.",
      topic: "scope"
    }),
    IndexError: Object.freeze({
      title: "Index out of range (IndexError)",
      guide: "Your index stepped past the start or end of a sequence. Remember valid indexes run from 0 up to len(seq) - 1, and check empty inputs.",
      topic: "list"
    }),
    KeyError: Object.freeze({
      title: "Missing dictionary key (KeyError)",
      guide: "That key is not present in the dictionary yet. Check whether you should test with `in` or use `.get(key, default)` first.",
      topic: "dict"
    }),
    ValueError: Object.freeze({
      title: "Invalid value (ValueError)",
      guide: "A value has the right type (often a string) but cannot be converted or unpacked as requested. Validate or wrap risky conversions in try/except.",
      topic: "exceptions"
    }),
    ZeroDivisionError: Object.freeze({
      title: "Division by zero (ZeroDivisionError)",
      guide: "The denominator became 0 on some test case (such as an empty list or zero valid items). Guard the division before computing it.",
      topic: "cond"
    }),
    SyntaxError: Object.freeze({
      title: "Syntax error (SyntaxError)",
      guide: "Python could not parse that line. Check that line and the line directly above it for a missing colon `:`, unclosed quote/parenthesis, or `=` instead of `==`.",
      topic: "debug"
    }),
    IndentationError: Object.freeze({
      title: "Indentation mismatch (IndentationError)",
      guide: "Lines inside the same block (after if, for, while, def, try) must line up with the exact same number of spaces (typically 4 spaces per level).",
      topic: "debug"
    }),
    TabError: Object.freeze({
      title: "Mixed tabs and spaces (TabError)",
      guide: "Indentation mixes tab characters and spaces. Use spaces consistently for every indented line.",
      topic: "debug"
    }),
    AttributeError: Object.freeze({
      title: "Missing method or attribute (AttributeError)",
      guide: "That kind of value does not support the method you called. Double-check the object's type and the exact spelling of the method.",
      topic: "debug"
    }),
    FileNotFoundError: Object.freeze({
      title: "Missing file (FileNotFoundError)",
      guide: "No file with that exact name exists in this task. Check the filename spelling or handle missing files with try / except FileNotFoundError.",
      topic: "file"
    }),
    EOFError: Object.freeze({
      title: "Not enough input (EOFError)",
      guide: "The program called input() more times than input lines were provided. Check how many input() calls your code makes.",
      topic: "io"
    }),
    StepLimit: Object.freeze({
      title: "Too many steps (possible infinite loop)",
      guide: "Your code ran far more steps than expected. Check every loop to make sure its stopping condition moves toward completion on each pass.",
      topic: "while"
    }),
    TimeLimit: Object.freeze({
      title: "Time limit reached",
      guide: "Execution took too long and was stopped. Look for an infinite loop or repeated nested work that can be simplified.",
      topic: "while"
    }),
    RecursionError: Object.freeze({
      title: "Too many recursive calls",
      guide: "A function kept calling itself without reaching a stopping base case. Verify the base condition and how arguments shrink.",
      topic: "func"
    }),
    wrong_output: Object.freeze({
      title: "Output or return value mismatch",
      guide: "Your code ran without crashing, but the returned value or printed text did not match. Compare expected vs actual carefully: check spacing, types, return vs print, and edge cases.",
      topic: "debug"
    }),
    wrong_line: Object.freeze({
      title: "That line is working as intended",
      guide: "Look closely at the symptom and trace what each line produces. Ask which line creates the wrong type, wrong condition, wrong range, or wrong update.",
      topic: "debug"
    }),
    wrong_choice: Object.freeze({
      title: "Not quite that option",
      guide: "Trace the snippet line by line with a small variable table instead of guessing. Pay close attention to types, loop bounds, and whether values change in place.",
      topic: "debug"
    }),
    wrong_order: Object.freeze({
      title: "Algorithm step sequence needs adjustment",
      guide: "Check data dependencies between steps: inputs and initial values come before loops, validation happens before math, and final outputs/returns happen after the loop finishes.",
      topic: "decomposition"
    }),
    decoy_step: Object.freeze({
      title: "Extra decoy step in your plan",
      guide: "One or more placed steps are unnecessary or distract from the goal. Ask whether each step is truly required to produce the requested result.",
      topic: "decomposition"
    })
  });

  // Safe conceptual misconception explanations for the WHY? button (ZERO answer disclosure!)
  const WHY_MISCONCEPTIONS = Object.freeze({
    decomposition_order: Object.freeze({
      title: "Why did the algorithm order fail?",
      explanation: "Each step depends on data produced by earlier steps. Initializing accumulators after a loop, computing averages before counting, or converting text before splitting changes the behavior.",
      tip: "Walk through a tiny sample input by hand and check whether every variable exists before each step uses it.",
      topic: "decomposition"
    }),
    decomposition_decoy: Object.freeze({
      title: "Why was a step flagged as unnecessary?",
      explanation: "Plausible-sounding extra steps (like sorting when you only need a sum, or mutating unrelated data) add bugs or wasted work.",
      tip: "Re-read the problem goal and keep only the minimal logical steps required to get from input to output.",
      topic: "decomposition"
    }),
    pattern_mismatch: Object.freeze({
      title: "Why did that algorithmic pattern not fit?",
      explanation: "Different output shapes call for different patterns: totals need an accumulator, matching subsets need a filter, per-key counts need a dictionary, and stopping on first hit needs a search with break.",
      tip: "Match the output type (single value, list, boolean, or dict) to the core pattern before choosing.",
      topic: "pattern"
    })
  });

  function explainWhy(errorType, misconception, topicId) {
    const topicObj =
      getTopic(topicId) ||
      (errorType && ERROR_GUIDES[errorType] ? getTopic(ERROR_GUIDES[errorType].topic) : null) ||
      getDefaultTopic("debug");
    const pqcMis = misconception && globalThis.PQC && PQC.mis && PQC.mis[misconception] ? PQC.mis[misconception] : null;
    const builtInMis = misconception && WHY_MISCONCEPTIONS[misconception] ? WHY_MISCONCEPTIONS[misconception] : null;
    const errGuide = errorType && ERROR_GUIDES[errorType] ? ERROR_GUIDES[errorType] : null;

    if (pqcMis) {
      return Object.freeze({
        title: "Why? " + pqcMis.name,
        explanation: pqcMis.fix,
        tip: topicObj ? topicObj.strategy : "Trace one small concrete input step by step.",
        topicId: topicObj ? topicObj.id : "general",
        topicTitle: topicObj ? topicObj.title : "Problem Solving",
        example: topicObj ? topicObj.example : ""
      });
    }
    if (builtInMis) {
      const t = getTopic(builtInMis.topic) || topicObj;
      return Object.freeze({
        title: builtInMis.title,
        explanation: builtInMis.explanation,
        tip: builtInMis.tip,
        topicId: t ? t.id : "decomposition",
        topicTitle: t ? t.title : "Problem Decomposition",
        example: t ? t.example : ""
      });
    }
    if (errGuide) {
      const t = getTopic(topicId) || getTopic(errGuide.topic) || topicObj;
      return Object.freeze({
        title: "Why? " + errGuide.title,
        explanation: errGuide.guide,
        tip: t ? t.strategy : "Isolate the first line where actual values differ from expected values.",
        topicId: t ? t.id : "general",
        topicTitle: t ? t.title : "Debugging",
        example: t ? t.example : ""
      });
    }
    return Object.freeze({
      title: "Why? Focus on " + topicObj.title,
      explanation: topicObj.mistake,
      tip: topicObj.strategy,
      topicId: topicObj.id,
      topicTitle: topicObj.title,
      example: topicObj.example
    });
  }

  // ------------------------------------------------------------------
  // 3. Helpers: DOM, escaping, syntax highlight, topic resolution, hint safety
  // ------------------------------------------------------------------
  function escHtml(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, (c) => (
      { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]
    ));
  }

  function highlightPy(code) {
    const src = String(code == null ? "" : code);
    if (globalThis.PQ && typeof PQ.hl === "function") return PQ.hl(src);
    if (globalThis.PQ && typeof PQ.highlight === "function") return PQ.highlight(src);
    return escHtml(src);
  }

  function el(tag, attrs, ...kids) {
    const node = document.createElement(tag);
    if (attrs && typeof attrs === "object") {
      for (const [k, v] of Object.entries(attrs)) {
        if (v === null || v === undefined || v === false) continue;
        if (k === "class") node.className = v;
        else if (k === "style" && typeof v === "object") Object.assign(node.style, v);
        else if (k.startsWith("on") && typeof v === "function") node.addEventListener(k.slice(2), v);
        else if (v === true) node.setAttribute(k, "");
        else node.setAttribute(k, String(v));
      }
    }
    const appendKid = (c) => {
      if (c === null || c === undefined || c === false) return;
      if (Array.isArray(c)) c.forEach(appendKid);
      else node.append(c instanceof Node ? c : document.createTextNode(String(c)));
    };
    kids.forEach(appendKid);
    return node;
  }

  function codeBlock(code) {
    const pre = el("pre", { class: "pq-coach-code" });
    const c = el("code");
    c.innerHTML = highlightPy(code);
    pre.append(c);
    return pre;
  }

  function resolveTopics(skills, kind, prompt, itemId, topicId) {
    const out = [];
    const add = (id) => {
      if (!id) return;
      if (TOPICS[id]) {
        if (!out.includes(id)) out.push(id);
        return;
      }
      if (WEEK_TO_TOPICS[id]) {
        for (const mapped of WEEK_TO_TOPICS[id]) {
          if (TOPICS[mapped] && !out.includes(mapped)) out.push(mapped);
        }
        return;
      }
      const single = resolveSingleTopicKey(id);
      if (single && TOPICS[single] && !out.includes(single)) out.push(single);
    };

    if (topicId) add(topicId);
    for (const s of Array.isArray(skills) ? skills : []) {
      add(s);
    }

    const text = String(prompt || "").toLowerCase();
    const idStr = String(itemId || "").toLowerCase();

    // Match pack-defined topic keywords & optional custom rules
    for (const [tid, t] of Object.entries(TOPICS)) {
      if (t && Array.isArray(t.keywords) && t.keywords.length) {
        if (t.keywords.some((kw) => kw && (text.includes(String(kw).toLowerCase()) || idStr.includes(String(kw).toLowerCase())))) {
          add(tid);
        }
      }
    }
    for (const rule of PACK_KEYWORD_RULES) {
      if (!rule || !rule.topic) continue;
      const kws = Array.isArray(rule.keywords) ? rule.keywords : [];
      if (kws.some((kw) => kw && (text.includes(String(kw).toLowerCase()) || idStr.includes(String(kw).toLowerCase())))) {
        add(rule.topic);
      }
    }

    // Standard safe keyword matches (only added when that topic exists in the active pack)
    if (kind === "decompose" || kind === "decomposition" || idStr.startsWith("dec-")) add("decomposition");
    if (kind === "pattern" || text.includes("pattern") || text.includes("accumulator")) add("pattern");
    if (idStr.includes("notebook") || text.includes("notebook") || text.includes("cell 1")) add("notebooks");
    if (text.includes("f-string") || text.includes("remainder") || text.includes("float") || text.includes("//")) add("types_ops");
    if (text.includes("break") || text.includes("continue") || text.includes("nested")) add("loops_control");
    if (text.includes("global") || text.includes("scope") || text.includes("local")) add("scope");
    if (text.includes("set(") || text.includes("unique") || text.includes("duplicate")) add("set");
    if (text.includes("try") || text.includes("except") || text.includes("crash") || text.includes("error")) add("exceptions");
    if (idStr.startsWith("w11-") || idStr.startsWith("sp-") || text.includes("sensor") || text.includes("csv")) add("sensors");
    if (text.includes("numpy") || text.includes("array") || text.includes(".shape")) add("numpy");
    if (text.includes("matplotlib") || text.includes("plot") || text.includes("axes")) add("plot");
    if (kind === "bug" || kind === "bugbot") add("debug");
    if (kind === "professor" || kind === "golf") add("efficiency");

    if (!out.length) {
      const availableKeys = Object.keys(TOPICS);
      if (kind === "sandbox") {
        availableKeys.slice(0, 10).forEach(add);
      } else if (availableKeys.length) {
        add(availableKeys[0]);
        if (TOPICS.debug) add("debug");
      }
    }
    return out;
  }

  // Defensive filter: never allow raw multi-line Python solution code to leak via hints
  function sanitizeHints(rawHints) {
    if (!Array.isArray(rawHints)) return [];
    const codeLike = /^\s*(def |for |while |if |with |try:|return |print\(|import |move\(|turn_)/m;
    const safe = [];
    for (const h of rawHints) {
      if (typeof h !== "string") continue;
      const trimmed = h.trim();
      if (!trimmed) continue;
      const lines = trimmed.split("\n");
      if (lines.length >= 2 && codeLike.test(trimmed)) continue;
      if (/^\s*(return\s+.+|print\(.+\)|move\(\)|global\s+\w+)\s*$/.test(trimmed)) continue;
      safe.push(trimmed);
    }
    return safe;
  }

  function buildKindStrategy(kind) {
    switch (kind) {
      case "quiz":
      case "explain":
        return "Read the code one line at a time from top to bottom. Keep a small scratchpad of variable names and their current values after each line, and watch for type changes or skipped branches.";
      case "trace":
        return "Track every variable, pointer, or data structure state after each step. Verify how indices, references, or invariants change before predicting the next state.";
      case "measure":
        return "Count how the number of operations grows as input size n doubles. Watch for nested loops, repeated scans, or hidden linear operations inside loops.";
      case "algo_arena":
        return "Check the data structure's invariant before and after every step (order, balance, bucket placement, or frontier selection), and verify edge cases like empty or already-sorted inputs.";
      case "pattern":
        return "Look at the input and desired output shape first: a single total/count points to an accumulator or counter, keeping matching elements points to a filter, and per-key tallies point to a dictionary.";
      case "decompose":
      case "decomposition":
        return "Order the plain-English steps by data dependency: gather inputs and initialize state first, validate and update inside loops next, produce the final summary or return last, and leave out any decoy steps that do not serve the goal.";
      case "bug":
        return "Compare the reported symptom against each line of the program. Trace a concrete input step by step until you spot the exact line where a value, type, or condition goes wrong.";
      case "bot":
        return "Trace the robot's route square by square with your finger. Look for repeated move patterns (loops), turns that depend on walls or enemies (if/else), or reusable multi-step sequences (functions).";
      case "parsons":
        return "Find the setup/header strip first (function def or initial variables), then match indented lines to their loop or if header, and leave decoys with wrong bounds or indentation in the bank.";
      case "bugbot":
        return "Read the promise word by word, then check what the buggy code assumes. Try edge cases that still obey the promise: negative numbers, 0, ties/duplicates, uppercase letters, extra spaces, or unsorted order.";
      case "professor":
        return "Look at the professor's innermost loop and ask what work is repeated unnecessarily. Can you remember seen values in a set/dictionary, stop early with break, or use a direct formula?";
      case "golf":
        return "First write a clean solution that passes every test. Then look for a built-in function, slice, or comprehension that expresses the same logic clearly in fewer statements without sacrificing readability.";
      case "escape":
        return "Treat each clue as a short code-trace puzzle. Write down every variable before the loop starts, update it on each pass, and double-check the final printed string or number.";
      case "sandbox":
        return "Test small ideas one piece at a time. Print intermediate values or use Step Through to watch variables update line by line.";
      default:
        return "Break the task into three parts: (1) what input or parameters you receive, (2) the step-by-step transformation or loop, and (3) what must be printed or returned — then test one simple case and one edge case.";
    }
  }

  function buildScaffold(kind, primaryTopic, context, lastError) {
    const shortTitle = getCourseShortTitle();
    const steps = [];
    if (lastError && ERROR_GUIDES[lastError]) {
      steps.push("First resolve the current issue — " + ERROR_GUIDES[lastError].guide);
    }
    if (kind === "quiz" || kind === "explain") {
      steps.push("Step 1: List every variable created in the snippet and its starting type.");
      steps.push("Step 2: Execute each line in order, updating values and noting any printed output or errors.");
      steps.push("Step 3: Eliminate options that contradict the final variable values, type, or branch taken.");
    } else if (kind === "trace") {
      steps.push("Step 1: Write down the starting state of the variables or data structure.");
      steps.push("Step 2: Apply one step at a time, recording swaps, pointer moves, or updates.");
      steps.push("Step 3: Check the invariant at the end of each pass before selecting the final state.");
    } else if (kind === "measure") {
      steps.push("Step 1: Identify the dominant operation executed inside the innermost loop or recursive call.");
      steps.push("Step 2: Express how many times it runs as a function of n for both best and worst inputs.");
      steps.push("Step 3: Drop constant factors and lower-order terms to state the growth class cleanly.");
    } else if (kind === "pattern") {
      steps.push("Step 1: Identify what kind of answer the problem asks for (a total/count, a filtered list, a min/max, a first match, or a frequency dictionary).");
      steps.push("Step 2: Check whether you need to inspect every item or stop early as soon as a condition holds.");
      steps.push("Step 3: Match that behavior to the cleanest " + shortTitle + " algorithmic pattern without extra unnecessary steps.");
    } else if (kind === "decompose" || kind === "decomposition") {
      steps.push("Step 1: Place setup steps first (inputs, opening files, or initializing counters/collections).");
      steps.push("Step 2: Order per-item processing logically (parse → validate/filter → accumulate or update).");
      steps.push("Step 3: Place final calculations (averages, summaries, printing, or returning) after the loop completes.");
      steps.push("Step 4: Double-check every step in your plan and remove any decoy step that is not required.");
    } else if (kind === "bug") {
      steps.push("Step 1: Identify what the program is supposed to do versus the symptom it currently produces.");
      steps.push("Step 2: Inspect the line where Python stops (or where the wrong value first appears).");
      steps.push("Step 3: Check " + primaryTopic.title.toLowerCase() + " rules — " + primaryTopic.mistake);
      steps.push("Step 4: Make the smallest targeted fix and re-run against both normal and boundary cases.");
    } else if (kind === "bot") {
      steps.push("Step 1: Write down the exact sequence of actions needed on Map A (moves, turns, attacks).");
      steps.push("Step 2: If there are multiple maps or repeated corridors, replace fixed counts with a loop or sensor check.");
      steps.push("Step 3: Verify you collect all required coins/enemies and stop on the goal within the energy limit.");
    } else if (kind === "parsons") {
      steps.push("Step 1: Place the initialization or `def` header line at the top.");
      steps.push("Step 2: Put loop/conditional headers before their indented body lines, checking exact comparisons and range bounds.");
      steps.push("Step 3: Place the final `print` or `return` at the right indentation level, and check that decoys stay unused.");
    } else if (kind === "bugbot") {
      steps.push("Step 1: Re-read every condition in the function's promise.");
      steps.push("Step 2: Pick a valid input category the sample did not test (e.g. negatives, duplicates, capitals, trailing spaces, or middle elements).");
      steps.push("Step 3: Predict the promised answer vs what the buggy function returns, then test that input.");
    } else if (kind === "professor") {
      steps.push("Step 1: Keep all existing tests passing as your safety net.");
      steps.push("Step 2: Eliminate repeated passes or inner loops by caching seen values, breaking early, or computing directly.");
      steps.push("Step 3: Re-test edge cases (empty list, n=0/1, duplicates) to ensure faster code stays 100% accurate.");
    } else if (kind === "escape") {
      steps.push("Step 1: Write a column for each variable in the clue's snippet.");
      steps.push("Step 2: Update the table for every single loop iteration until the loop stops.");
      steps.push("Step 3: Read the exact output printed at the end (watch spacing and character order).");
    } else {
      steps.push("Step 1 (Inputs): Confirm exact parameter names or `input()` types needed.");
      steps.push("Step 2 (Setup): Initialize any counters, totals, or empty collections before loops.");
      steps.push("Step 3 (Core logic): Apply " + primaryTopic.title.toLowerCase() + " — " + primaryTopic.strategy);
      steps.push("Step 4 (Output & edge cases): Return or print in the exact required format, then check empty, boundary, and negative cases.");
    }
    if (context && context.lineCount === 0) {
      steps.push("Tip: Start by writing a minimal first line and pressing Run to verify your setup.");
    }
    return steps;
  }

  function normalizeErrorType(info) {
    if (!info) return null;
    if (info.errorType && ERROR_GUIDES[info.errorType]) return info.errorType;
    const raw = String(info.errorType || info.error || "");
    for (const key of Object.keys(ERROR_GUIDES)) {
      if (raw.includes(key)) return key;
    }
    if (info.ok === false) return "wrong_output";
    return null;
  }

  function findWeakPrerequisite(syllabusTopicId, state) {
    if (!syllabusTopicId) return null;
    const mastery = globalThis.PQMastery;
    const weeks = getMatrixWeeks();
    if (!weeks || !weeks.length) return null;

    const currentMeta = weeks.find((w) => w.topicId === syllabusTopicId || w.week === syllabusTopicId);
    if (!currentMeta || !Array.isArray(currentMeta.prereqs) || !currentMeta.prereqs.length) return null;

    const weakStates = new Set(["Not started", "Learning", "Practicing"]);
    const st = state || (globalThis.PQ && PQ.State ? PQ.State.s : null);

    let weakest = null;
    for (const preId of currentMeta.prereqs) {
      const preMeta = weeks.find((w) => w.topicId === preId);
      if (!preMeta) continue;
      const coachKey = resolveSingleTopicKey(preId);
      if (!coachKey || !TOPICS[coachKey]) continue;

      let stateName = "Not started";
      let score = 0;
      if (mastery && typeof mastery.computeTopicMastery === "function") {
        const m = mastery.computeTopicMastery(preId, st);
        stateName = m.state;
        score = m.readinessScore;
      }
      if (weakStates.has(stateName)) {
        if (!weakest || score < weakest.score) {
          weakest = {
            topicId: preId,
            coachKey,
            shortTitle: preMeta.shortTitle || preMeta.title || TOPICS[coachKey].title,
            state: stateName,
            score
          };
        }
      }
    }
    return weakest;
  }

  function inferSyllabusTopicId(config, coachTopics) {
    if (config.topicId && WEEK_TO_TOPICS[config.topicId]) return config.topicId;
    if (typeof config.week === "number" && config.week >= 1) {
      const byNum = resolveWeekTopicIdByNumber(config.week);
      if (byNum) return byNum;
    }
    if (globalThis.PQMastery && typeof PQMastery.resolveItemTopicId === "function") {
      return PQMastery.resolveItemTopicId({
        id: config.itemId,
        skills: config.skills,
        topicId: config.topicId,
        week: config.week
      });
    }
    const first = coachTopics && coachTopics[0];
    if (first) {
      for (const [wt, arr] of Object.entries(WEEK_TO_TOPICS)) {
        if (arr[0] === first) return wt;
      }
    }
    return null;
  }

  // ------------------------------------------------------------------
  // 4. Mountable Student Learning Coach Widget: PQCoach.mount(container, config)
  // ------------------------------------------------------------------
  function mount(container, config = {}) {
    if (!container || !(container instanceof Node)) {
      return Object.freeze({
        notifyAttempt: () => {},
        openTopic: () => {},
        reset: () => {},
        destroy: () => {}
      });
    }

    const kind = String(config.kind || "code");
    const topicIds = resolveTopics(config.skills, kind, config.prompt, config.itemId, config.topicId || config.week);
    const syllabusTopicId = inferSyllabusTopicId(config, topicIds);
    const safeHints = sanitizeHints(config.hints);
    const allTopicIds = kind === "sandbox" ? Object.keys(TOPICS) : topicIds.slice();

    let activeView = null; // null | "coach" | "topics"
    let level = 0;         // 0..5
    let hintCursor = 0;
    let selectedTopicId = topicIds[0] || (Object.keys(TOPICS)[0] || "general");
    let consecutiveMisses = 0;
    let lastErrorType = null;
    let lastErrorDetail = "";
    let destroyed = false;

    const root = el("section", {
      class: "pq-coach-wrap",
      "aria-label": "Student Learning Coach"
    });

    const head = el("div", { class: "pq-coach-head" },
      el("span", { class: "eyebrow" }, "Student Learning Coach"),
      el("span", { class: "pill ok pq-coach-free" }, "No XP penalty")
    );

    const bar = el("div", { class: "pq-coach-actions" });
    const teachBtn = el("button", { type: "button", class: "btn plain sm pq-coach-btn" }, "Teach me");
    try {
      if (globalThis.PQHelp && typeof PQHelp.attachOneTimeTip === "function") {
        PQHelp.attachOneTimeTip(teachBtn, "teach");
      }
    } catch {}
    const refreshBtn = el("button", { type: "button", class: "btn plain sm pq-coach-btn" }, "Refresh topic");
    const hintBtn = el("button", { type: "button", class: "btn plain sm pq-coach-btn" }, "Give me a hint");
    const hideBtn = el("button", { type: "button", class: "btn plain sm pq-coach-hide hide" }, "Hide");

    bar.append(teachBtn, refreshBtn, hintBtn, hideBtn);

    const nudgeEl = el("div", {
      class: "pq-coach-nudge hide",
      role: "status",
      "aria-live": "polite"
    });

    const cardHost = el("div", {
      class: "pq-coach-host",
      "aria-live": "polite"
    });

    root.append(head, bar, nudgeEl, cardHost);
    container.replaceChildren(root);

    function primaryTopic() {
      if (lastErrorType && ERROR_GUIDES[lastErrorType]) {
        const errTopic = ERROR_GUIDES[lastErrorType].topic;
        if (TOPICS[errTopic] && topicIds.includes(errTopic)) return TOPICS[errTopic];
      }
      return TOPICS[selectedTopicId] || TOPICS[topicIds[0]] || getDefaultTopic();
    }

    function readContext() {
      try {
        return typeof config.getContext === "function" ? (config.getContext() || {}) : {};
      } catch {
        return {};
      }
    }

    function updateButtons() {
      const open = activeView !== null;
      hideBtn.classList.toggle("hide", !open);
      teachBtn.setAttribute("aria-expanded", String(activeView === "coach"));
      refreshBtn.setAttribute("aria-expanded", String(activeView === "topics"));
      hintBtn.setAttribute("aria-expanded", String(activeView === "coach"));

      if (level === 0) {
        teachBtn.textContent = "Teach me";
        hintBtn.textContent = "Give me a hint";
      } else if (level < 5) {
        teachBtn.textContent = "Teach me (next: " + (level + 1) + "/5)";
        hintBtn.textContent = "Another hint (" + level + "/5)";
      } else {
        teachBtn.textContent = "Teach me (5/5)";
        hintBtn.textContent = safeHints.length > 1 && hintCursor + 1 < safeHints.length
          ? "Another hint (5/5)"
          : "Restart hints";
      }
    }

    function renderLevelContent(lv) {
      const topic = primaryTopic();
      const ctx = readContext();
      const errGuide = lastErrorType ? ERROR_GUIDES[lastErrorType] : null;

      const labels = [
        "",
        "Level 1 · Concept reminder",
        "Level 2 · Relevant Python rule",
        "Level 3 · Problem-solving strategy",
        "Level 4 · Targeted hint",
        "Level 5 · Guided scaffold"
      ];

      const body = el("div", { class: "stack" });

      if (lv === 1) {
        body.append(
          el("p", null, "Focus concept: ", el("strong", null, topic.title), topic.week ? " (" + topic.week + ")." : "."),
          el("p", { class: "small" }, topic.concept),
          el("p", { class: "small dim" }, "Pause and ask: how does this concept apply to what the prompt is asking?")
        );
      } else if (lv === 2) {
        body.append(
          el("p", null, el("strong", null, "Key rule: "), topic.concept),
          el("div", { class: "pq-coach-diag" }, el("strong", null, "Common pitfall: "), topic.mistake)
        );
        if (errGuide) {
          body.append(
            el("div", { class: "note" }, el("strong", null, errGuide.title + ": "), errGuide.guide)
          );
        }
      } else if (lv === 3) {
        body.append(
          el("p", null, el("strong", null, "Topic habit: "), topic.strategy),
          el("p", { class: "small" }, el("strong", null, "Activity strategy: "), buildKindStrategy(kind))
        );
      } else if (lv === 4) {
        if (safeHints.length) {
          const idx = Math.min(hintCursor, safeHints.length - 1);
          body.append(el("p", null, safeHints[idx]));
          if (safeHints.length > 1) {
            body.append(
              el("div", { class: "small dim" }, "Clue " + (idx + 1) + " of " + safeHints.length + " · Press \"Another hint\" for more guidance.")
            );
          }
        } else if (errGuide) {
          body.append(
            el("p", null, el("strong", null, errGuide.title + ": "), errGuide.guide),
            el("p", { class: "small" }, topic.strategy)
          );
        } else {
          body.append(
            el("p", null, "Test your reasoning on the smallest concrete case first (for example 1 item, 0, or a short word), and verify every intermediate value."),
            el("p", { class: "small" }, topic.strategy)
          );
        }
      } else {
        const steps = buildScaffold(kind, topic, ctx, lastErrorType);
        const list = el("ol", { class: "pq-coach-steps" }, steps.map((s) => el("li", null, s)));
        body.append(
          el("p", { class: "small dim" }, "Follow this step-by-step plan in your own code (Learning Coach never gives away the final answer):"),
          list
        );
      }

      const stepPills = el("div", { class: "pq-coach-levels row", role: "tablist", "aria-label": "Help levels" },
        [1, 2, 3, 4, 5].map((n) => {
          const unlocked = n <= level;
          const active = n === lv;
          return el("button", {
            type: "button",
            role: "tab",
            "aria-selected": String(active),
            class: "pill" + (active ? " blue" : unlocked ? " ok" : ""),
            onclick: () => {
              level = Math.max(level, n);
              renderCoachCard(n);
            }
          }, "L" + n);
        })
      );

      const footer = el("div", { class: "row" });
      if (lv < 5) {
        footer.append(el("button", {
          type: "button",
          class: "btn plain sm",
          onclick: () => advanceHint()
        }, lv === 4 && safeHints.length > hintCursor + 1 ? "Another clue" : "Next level (" + (lv + 1) + "/5)"));
      }
      footer.append(el("button", {
        type: "button",
        class: "btn plain sm",
        onclick: () => openTopics(topic.id)
      }, "Refresh " + topic.title));

      return el("div", { class: "pq-coach-card stack" },
        el("div", { class: "row" },
          el("div", { class: "eyebrow grow" }, "Learning Coach · " + labels[lv]),
          el("span", { class: "pill blue" }, "Level " + lv + " of 5")
        ),
        stepPills,
        body,
        footer
      );
    }

    function renderCoachCard(displayLevel) {
      activeView = "coach";
      const lv = Math.max(1, Math.min(5, displayLevel || level || 1));
      cardHost.replaceChildren(renderLevelContent(lv));
      updateButtons();
    }

    function renderTopicsCard() {
      activeView = "topics";
      const topic = TOPICS[selectedTopicId] || TOPICS[allTopicIds[0]] || getDefaultTopic();

      const validIds = allTopicIds.filter((id) => !!TOPICS[id]);
      const pills = validIds.length
        ? el("div", { class: "pq-coach-topics", role: "tablist", "aria-label": "Prerequisite topics" },
            validIds.map((id) => {
              const t = TOPICS[id];
              const isOn = id === topic.id;
              return el("button", {
                type: "button",
                role: "tab",
                "aria-selected": String(isOn),
                class: "pq-coach-topic-btn" + (isOn ? " on" : ""),
                onclick: () => {
                  selectedTopicId = id;
                  renderTopicsCard();
                }
              }, t.title);
            })
          )
        : null;

      const card = el("div", { class: "pq-coach-card stack" },
        el("div", { class: "row" },
          el("div", { class: "eyebrow grow" }, "Topic Refresher" + (topic.week ? " · " + topic.week : "")),
          el("span", { class: "pill" }, topic.title)
        ),
        pills,
        el("div", { class: "stack" },
          el("p", null, el("strong", null, "Concept: "), topic.concept),
          topic.example
            ? el("div", { class: "stack", style: { gap: "4px" } },
                el("div", { class: "eyebrow" }, "Small example"),
                codeBlock(topic.example)
              )
            : null,
          el("div", { class: "pq-coach-diag" }, el("strong", null, "Watch out: "), topic.mistake),
          el("div", { class: "note" }, el("strong", null, "Strategy: "), topic.strategy)
        )
      );

      cardHost.replaceChildren(card);
      updateButtons();
    }

    function openTopics(preferredId) {
      const resolved = resolveSingleTopicKey(preferredId);
      if (resolved && TOPICS[resolved]) {
        selectedTopicId = resolved;
        if (!allTopicIds.includes(resolved)) allTopicIds.push(resolved);
      }
      renderTopicsCard();
    }

    function advanceHint() {
      if (typeof config.onHintUsed === "function") {
        try { config.onHintUsed(level + 1); } catch {}
      }
      if (level === 0) {
        level = 1;
        renderCoachCard(1);
        return;
      }
      if (level === 4 && hintCursor + 1 < safeHints.length) {
        hintCursor++;
        renderCoachCard(4);
        return;
      }
      if (level < 5) {
        level++;
        renderCoachCard(level);
        return;
      }
      level = 1;
      hintCursor = 0;
      renderCoachCard(1);
    }

    function renderNudge() {
      if (consecutiveMisses < 2) {
        root.classList.remove("pq-coach-stuck");
        nudgeEl.classList.add("hide");
        nudgeEl.textContent = "";
        return;
      }
      root.classList.add("pq-coach-stuck");
      const topic = primaryTopic();
      const errGuide = lastErrorType ? ERROR_GUIDES[lastErrorType] : null;
      const weakPrereq = findWeakPrerequisite(syllabusTopicId, config.state);

      const prereqNudge = weakPrereq
        ? el("div", { class: "note row", style: { flexWrap: "wrap", gap: "8px", alignItems: "center" } },
            el("span", { class: "grow small" },
              el("strong", null, "Quick refresh: "),
              weakPrereq.shortTitle + " — strengthens this topic"
            ),
            el("button", {
              type: "button",
              class: "btn blue sm",
              onclick: () => openTopics(weakPrereq.coachKey)
            }, "Refresh " + weakPrereq.shortTitle)
          )
        : null;

      const refreshTarget = errGuide && TOPICS[errGuide.topic] ? TOPICS[errGuide.topic] : topic;
      nudgeEl.classList.remove("hide");
      nudgeEl.replaceChildren(
        el("div", { class: "stack", style: { gap: "6px" } },
          el("div", null,
            el("strong", null, "Stuck? "),
            "Try a guided hint or refresh ",
            el("strong", null, topic.title),
            " — no XP penalty."
          ),
          errGuide ? el("div", { class: "pq-coach-diag" }, el("strong", null, errGuide.title + ": "), errGuide.guide) : null,
          lastErrorDetail ? el("div", { class: "small dim" }, lastErrorDetail) : null,
          prereqNudge,
          el("div", { class: "row" },
            el("button", { type: "button", class: "btn plain sm", onclick: () => advanceHint() }, level === 0 ? "Get guided hint" : "Next hint"),
            el("button", { type: "button", class: "btn plain sm", onclick: () => openTopics(refreshTarget.id) }, "Refresh " + refreshTarget.title)
          )
        )
      );
    }

    teachBtn.addEventListener("click", () => {
      if (destroyed) return;
      advanceHint();
    });

    refreshBtn.addEventListener("click", () => {
      if (destroyed) return;
      if (activeView === "topics") {
        activeView = null;
        cardHost.textContent = "";
        updateButtons();
      } else {
        renderTopicsCard();
      }
    });

    hintBtn.addEventListener("click", () => {
      if (destroyed) return;
      advanceHint();
    });

    hideBtn.addEventListener("click", () => {
      if (destroyed) return;
      activeView = null;
      cardHost.textContent = "";
      updateButtons();
    });

    updateButtons();

    return Object.freeze({
      notifyAttempt(info = {}) {
        if (destroyed) return;
        if (info && info.ok) {
          consecutiveMisses = 0;
          lastErrorType = null;
          lastErrorDetail = "";
          renderNudge();
          return;
        }
        consecutiveMisses++;
        lastErrorType = normalizeErrorType(info);
        lastErrorDetail = info && typeof info.detail === "string" ? info.detail.slice(0, 180) : "";
        if (lastErrorType && ERROR_GUIDES[lastErrorType]) {
          const suggested = ERROR_GUIDES[lastErrorType].topic;
          if (TOPICS[suggested] && !allTopicIds.includes(suggested)) {
            allTopicIds.push(suggested);
          }
        }
        renderNudge();
        if (activeView === "coach" && (level === 2 || level === 5)) {
          renderCoachCard(level);
        }
      },
      openTopic(idOrWeek) {
        if (destroyed) return;
        openTopics(idOrWeek);
      },
      reset() {
        if (destroyed) return;
        activeView = null;
        level = 0;
        hintCursor = 0;
        consecutiveMisses = 0;
        lastErrorType = null;
        lastErrorDetail = "";
        selectedTopicId = topicIds[0] || (Object.keys(TOPICS)[0] || "general");
        cardHost.textContent = "";
        renderNudge();
        updateButtons();
      },
      destroy() {
        if (destroyed) return;
        destroyed = true;
        if (root.parentNode) root.remove();
      }
    });
  }

  // Auto-hydrate if an active pack is already registered before learning-coach.js loads
  const initialPack = getActivePack();
  if (initialPack) {
    loadPack((initialPack.modes && initialPack.modes.coach) || initialPack.coach || null);
  }

  // ------------------------------------------------------------------
  // 5. Frozen window.PQCoach export
  // ------------------------------------------------------------------
  const PQCoach = Object.freeze({
    get TOPICS() {
      return TOPICS;
    },
    get WEEK_TOPIC_MAP() {
      return WEEK_TO_TOPICS;
    },
    get WEEK_TO_TOPICS() {
      return WEEK_TO_TOPICS;
    },
    get WEEK_ORDER() {
      return WEEK_ORDER;
    },
    ERROR_GUIDES,
    loadPack,
    mount,
    resolveTopics,
    explainWhy,
    getTopic,
    getTopicForWeek,
    getErrorGuide: (type) => ERROR_GUIDES[type] || null
  });

  Object.defineProperty(globalThis, "PQCoach", {
    value: PQCoach,
    writable: false,
    configurable: false,
    enumerable: true
  });
})();
