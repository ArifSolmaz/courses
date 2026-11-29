(() => {
  "use strict";

  // ------------------------------------------------------------------
  // 1. CP1 Weeks 1-14 Prerequisite Micro-Lessons (22 topics, zero leaks)
  // ------------------------------------------------------------------
  const RAW_TOPICS = {
    vars: {
      title: "Variables & Assignment",
      week: "Week 1",
      concept: "A variable gives a name to a stored value. The = sign evaluates the right side first and stores the result in the name on the left.",
      example: "cups = 3\nextra = 2\ncups = cups + extra\nprint(cups)  # 5",
      mistake: "Thinking b = a links two numbers forever. Reassigning a later does not change b for numbers or strings.",
      strategy: "Track each variable on paper as a small table: update the value only when that name is assigned again."
    },
    notebooks: {
      title: "Notebook Cells & Execution Order",
      week: "Week 1",
      concept: "In a notebook, Python remembers variables in the order you run cells, not always from top to bottom on the page.",
      example: "# Cell 1 (run first)\nrate = 12\n# Cell 2 (run second)\nprint(rate * 3)  # 36",
      mistake: "Running a lower cell before the cell that creates its variables, which causes a NameError or uses an old value.",
      strategy: "Check which cell ran first and trace the stored values in exact run order."
    },
    io: {
      title: "Input & Output",
      week: "Weeks 1–2",
      concept: "input() always reads text (a string) from the user. print() displays values to the screen.",
      example: "raw = input(\"Distance in km: \")\nkm = float(raw)\nprint(\"Meters:\", km * 1000)",
      mistake: "Using input() directly in math without converting it first with int() or float().",
      strategy: "Ask two questions before writing code: how many inputs arrive, and should each one stay text or become a number?"
    },
    types_ops: {
      title: "Data Types, Operators & F-Strings",
      week: "Week 2",
      concept: "Python treats int, float, str, and bool differently. Use / for decimal division, // for quotient, % for remainder, and f-strings to format text.",
      example: "pages = 23\npacks = pages // 5   # 4\nrem = pages % 5      # 3\nprint(f\"{packs} packs, {rem} left\")",
      mistake: "Using + between a string and a number without converting, or forgetting that ** runs before *, /, //, %, and +.",
      strategy: "Check the type of every value in an expression and add parentheses whenever operator order could be unclear."
    },
    cond: {
      title: "Conditionals & Booleans",
      week: "Week 3",
      concept: "if, elif, and else choose at most one branch in a chain. Separate if statements are checked independently.",
      example: "battery = 18\nif battery < 20:\n    print(\"low\")\nelif battery < 80:\n    print(\"medium\")\nelse:\n    print(\"full\")",
      mistake: "Putting a broader condition before a stricter one, or writing = instead of == in a comparison.",
      strategy: "Test boundary values (just below, equal to, and just above each threshold) to verify > vs >= and branch order."
    },
    for: {
      title: "for Loops & range()",
      week: "Week 4",
      concept: "A for loop repeats once for each item in a sequence. range(start, stop, step) stops just before stop.",
      example: "for step in range(1, 5):\n    print(step * 10)  # 10, 20, 30, 40",
      mistake: "Expecting range(1, n) to include n, or resetting an accumulator variable inside the loop body.",
      strategy: "Write down the first value, second value, and last value the loop will visit before you write the body."
    },
    while: {
      title: "while Loops",
      week: "Week 5",
      concept: "A while loop keeps running as long as its condition stays True. Use it when the number of steps is not known upfront.",
      example: "fuel = 9\nwhile fuel >= 3:\n    fuel -= 3\nprint(fuel)  # 0",
      mistake: "Forgetting to update the variable checked in the condition, which creates an infinite loop.",
      strategy: "State clearly what changes on every pass and check that the condition must eventually become False."
    },
    loops_control: {
      title: "break, continue & Nested Loops",
      week: "Weeks 4–5",
      concept: "break exits the nearest loop immediately; continue skips the rest of the current pass. An inner loop finishes completely for each outer pass.",
      example: "for item in [4, -1, 6, 0, 8]:\n    if item < 0:\n        continue\n    if item == 0:\n        break\n    print(item)  # 4 then 6",
      mistake: "Confusing break with continue, or assuming an inner loop only runs once instead of once per outer iteration.",
      strategy: "Trace the first two outer iterations by hand and mark which lines are skipped when continue or break triggers."
    },
    func: {
      title: "Functions, Parameters & return",
      week: "Week 9",
      concept: "A function takes values through parameters, performs a task, and sends a result back to the caller with return.",
      example: "def triple(value):\n    return value * 3\n\nresult = triple(4)  # 12",
      mistake: "Calling print() instead of return inside a function, which makes the function return None.",
      strategy: "Separate inputs (parameters), computation, and output (return value). Do not use input() unless the task asks for it."
    },
    scope: {
      title: "Local & Global Scope",
      week: "Week 10",
      concept: "Variables assigned inside a function are local to that function. Modifying an outer variable requires the global keyword, though parameters and return values are usually cleaner.",
      example: "label = \"outside\"\ndef show():\n    label = \"inside\"\n    return label\nprint(show(), label)  # inside outside",
      mistake: "Trying to update an outer variable with += inside a function without declaring global, causing an UnboundLocalError.",
      strategy: "List which names live inside the function and which live outside; prefer passing values in and returning new ones."
    },
    str: {
      title: "Strings, Indexing & Slicing",
      week: "Week 8",
      concept: "Strings are immutable sequences of characters indexed from 0. Slicing text[a:b] includes index a and stops before b; methods return new strings.",
      example: "city = \"Izmir\"\nprint(city[0], city[-1])  # I r\nprint(city[1:4].upper())  # ZMI",
      mistake: "Trying to edit a character in place (text[0] = 'A') or forgetting to save the result of lower(), strip(), or replace().",
      strategy: "Write character positions 0, 1, 2, ... under a short sample string and test case sensitivity and spaces."
    },
    list: {
      title: "Lists & Accumulator Patterns",
      week: "Week 6",
      concept: "A list stores an ordered, changeable collection of items indexed from 0 to len(items) - 1. Accumulator loops build totals, counts, or filtered lists step by step.",
      example: "gems = [4, 9]\ngems.append(12)\ncopy_gems = gems[:]\nprint(len(copy_gems), copy_gems[-1])",
      mistake: "Writing b = a expecting an independent copy, indexing at len(items), or initializing a maximum/minimum to 0 when values may be negative.",
      strategy: "Initialize your accumulator before the loop, then test your logic on an empty list, a one-item list, and negative values."
    },
    tuple: {
      title: "Tuples & Multiple Return Values",
      week: "Week 7",
      concept: "A tuple is an ordered, immutable group written with parentheses, such as (x, y). Functions often return a tuple to send back multiple related results.",
      example: "box = (12, 8)\nwidth, height = box\nprint(width, height)  # 12 8",
      mistake: "Returning a list [a, b] when a tuple (a, b) is required, or trying to reassign an item inside a tuple.",
      strategy: "Check the exact order and type of each element in the tuple before writing the return statement."
    },
    dict: {
      title: "Dictionaries & Key-Value Lookup",
      week: "Week 7",
      concept: "A dictionary maps unique keys to values. Use d.get(key, default) or `key in d` to look up keys safely without crashing.",
      example: "stock = {\"pen\": 4, \"book\": 2}\nstock[\"lamp\"] = stock.get(\"lamp\", 0) + 1\nprint(stock[\"lamp\"])  # 1",
      mistake: "Reading d[key] or running d[key] += 1 before that key exists, or thinking `val in d` checks values instead of keys.",
      strategy: "Decide what the keys represent and what the values represent, then handle the first time a new key appears."
    },
    set: {
      title: "Sets & Uniqueness",
      week: "Week 7",
      concept: "A set stores unique items with no duplicates and supports fast membership checks plus union (|) and intersection (&).",
      example: "tags = {\"red\", \"blue\", \"red\"}\nother = {\"blue\", \"green\"}\nprint(len(tags), tags & other)",
      mistake: "Indexing a set like s[0] (sets are unordered) or creating an empty set with {} instead of set().",
      strategy: "Use a set when duplicates should disappear or when you need fast membership tests; sort into a list only at the end if order matters."
    },
    file: {
      title: "Reading & Writing Text Files",
      week: "Week 12",
      concept: "Use `with open(path, mode) as f:` so files close automatically. Lines read from text files are strings that usually end with '\\n'.",
      example: "with open(\"notes.txt\", \"r\") as fh:\n    for raw_line in fh:\n        clean = raw_line.strip()",
      mistake: "Forgetting that file lines are text (not numbers), leaving trailing newlines on strings, or forgetting '\\n' when writing lines.",
      strategy: "Check the file mode ('r' vs 'w'), clean each line with strip(), and decide how empty lines should be handled."
    },
    exceptions: {
      title: "Error Handling with try / except",
      week: "Week 11",
      concept: "Wrap risky operations in try and catch the specific expected error type in except so invalid data or missing files do not crash the program.",
      example: "try:\n    qty = int(\"abc\")\nexcept ValueError:\n    qty = 0",
      mistake: "Catching the wrong error type (like IndexError instead of KeyError) or putting too much code inside try so bugs go unnoticed.",
      strategy: "Ask which exact line can fail and which exception Python raises (ValueError, ZeroDivisionError, FileNotFoundError, KeyError)."
    },
    debug: {
      title: "Debugging & Reading Tracebacks",
      week: "Weeks 1–14",
      concept: "Debugging starts with observing what actually happened vs what should happen. A traceback tells you the error type and the exact line where Python stopped.",
      example: "# Read a traceback from bottom to top:\n# 1) Error type & message\n# 2) Line number where Python stopped\n# 3) Inspect values on that line & above",
      mistake: "Guessing random edits without checking the error line, variable types, or whether the bug is a crash vs wrong logic.",
      strategy: "Run a tiny test case, compare expected vs actual values at each step, and isolate the first line where reality diverges."
    },
    efficiency: {
      title: "Algorithmic Efficiency & Clean Code",
      week: "Weeks 9–14",
      concept: "Clear, fast code avoids doing the same work repeatedly. Choosing the right data structure or stopping early can cut operations dramatically.",
      example: "# Checking membership:\n# `item in a_list` scans one by one\n# `item in a_set` jumps directly to item",
      mistake: "Using nested loops when a single pass, a set/dictionary lookup, or a direct mathematical formula can answer the question.",
      strategy: "Count how many times your innermost line runs when input size grows, and ask what repeated work can be remembered or skipped."
    },
    numpy: {
      title: "2D Tables & NumPy Arrays",
      week: "Week 13",
      concept: "NumPy arrays represent numeric tables efficiently. Use .shape for (rows, columns), .dtype.kind for type kind, and a[row_slice, col_slice] for 2D slicing.",
      example: "import numpy as np\nmat = np.array([[2, 4, 6], [8, 10, 12]])\nprint(mat.shape)        # (2, 3)\nprint(mat[0, :].sum())  # 12",
      mistake: "Mixing up row and column order (rows come first, columns second) or returning a NumPy scalar when a plain Python float is expected.",
      strategy: "Sketch the 2D table as rows × columns, mark which rows and columns your slice keeps, then check the output type."
    },
    plot: {
      title: "Plotting Data with Matplotlib",
      week: "Week 13",
      concept: "Matplotlib builds charts on Figure and Axes objects. Create fig, ax = plt.subplots(), draw on ax, and label axes clearly.",
      example: "import matplotlib.pyplot as plt\nfig, ax = plt.subplots()\nax.plot([1, 2, 3], [10, 14, 11])\nax.set_title(\"Daily rainfall\")",
      mistake: "Swapping x and y series, forgetting axis labels or title, or returning fig instead of ax when an Axes object is requested.",
      strategy: "Check what belongs on the horizontal (x) axis, what belongs on the vertical (y) axis, and verify every required label string."
    },
    sensors: {
      title: "Cleaning & Summarizing Sensor Data",
      week: "Week 14",
      concept: "Real CSV logs contain malformed rows, bad text, and impossible readings. Validate each row in clear stages before computing summary statistics.",
      example: "# Clean-data pipeline:\n# 1) Split a line and verify field count\n# 2) Convert numbers inside try / except\n# 3) Check valid physical bounds before stats",
      mistake: "Crashing on empty files or zero valid rows, or checking value ranges before verifying the fields can convert to floats.",
      strategy: "Handle validation in strict order (format → number conversion → range), and test clean, mixed-error, and empty inputs."
    }
  };

  // Freeze every topic entry and the TOPICS dictionary
  const TOPICS = Object.freeze(
    Object.fromEntries(
      Object.entries(RAW_TOPICS).map(([k, v]) => [k, Object.freeze({ id: k, ...v })])
    )
  );

  // ------------------------------------------------------------------
  // 2. Beginner-Friendly Error Diagnostic Guides (zero answer leakage)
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
      guide: "Your code ran far more steps than expected. Check every while loop to make sure its condition moves toward False on each pass.",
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
    })
  });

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

  function resolveTopics(skills, kind, prompt, itemId) {
    const out = [];
    const add = (id) => {
      if (id && TOPICS[id] && !out.includes(id)) out.push(id);
    };
    for (const s of Array.isArray(skills) ? skills : []) {
      add(s);
    }
    const text = String(prompt || "").toLowerCase();
    const idStr = String(itemId || "").toLowerCase();

    if (idStr.includes("notebook") || text.includes("notebook") || text.includes("cell 1")) add("notebooks");
    if (text.includes("f-string") || text.includes("remainder") || text.includes("float") || text.includes("//")) add("types_ops");
    if (text.includes("break") || text.includes("continue") || text.includes("nested")) add("loops_control");
    if (text.includes("global") || text.includes("scope") || text.includes("local")) add("scope");
    if (text.includes("set(") || text.includes("unique") || text.includes("duplicate")) add("set");
    if (text.includes("try") || text.includes("except") || text.includes("crash") || text.includes("error")) add("exceptions");
    if (idStr.startsWith("w11-") || text.includes("sensor") || text.includes("csv")) add("sensors");
    if (text.includes("numpy") || text.includes("array") || text.includes(".shape")) add("numpy");
    if (text.includes("matplotlib") || text.includes("plot") || text.includes("axes")) add("plot");
    if (kind === "bug" || kind === "bugbot") add("debug");
    if (kind === "professor" || kind === "golf") add("efficiency");

    if (!out.length) {
      if (kind === "sandbox") {
        ["vars", "io", "cond", "for", "while", "func", "list", "dict", "debug"].forEach(add);
      } else {
        add("vars");
        add("debug");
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
      // Drop multi-line Python solution blocks or single-line direct return/print solutions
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
    const steps = [];
    if (lastError && ERROR_GUIDES[lastError]) {
      steps.push("First resolve the current issue — " + ERROR_GUIDES[lastError].guide);
    }
    if (kind === "quiz" || kind === "explain") {
      steps.push("Step 1: List every variable created in the snippet and its starting type.");
      steps.push("Step 2: Execute each line in order, updating values and noting any printed output or errors.");
      steps.push("Step 3: Eliminate options that contradict the final variable values, type, or branch taken.");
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

  // ------------------------------------------------------------------
  // 4. Mountable Student Learning Coach Widget: PQCoach.mount(container, config)
  // ------------------------------------------------------------------
  function mount(container, config = {}) {
    if (!container || !(container instanceof Node)) {
      return Object.freeze({
        notifyAttempt: () => {},
        reset: () => {},
        destroy: () => {}
      });
    }

    const kind = String(config.kind || "code");
    const topicIds = resolveTopics(config.skills, kind, config.prompt, config.itemId);
    const safeHints = sanitizeHints(config.hints);
    const allTopicIds = kind === "sandbox" ? Object.keys(TOPICS) : topicIds;

    let activeView = null; // null | "coach" | "topics"
    let level = 0;         // 0..5
    let hintCursor = 0;    // cycles extra safe hints at Level 4
    let selectedTopicId = topicIds[0] || "vars";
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
      return TOPICS[selectedTopicId] || TOPICS[topicIds[0]] || TOPICS.vars;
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
          el("p", null, "Focus concept: ", el("strong", null, topic.title), " (" + topic.week + ")."),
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
          body.append(
            el("p", null, safeHints[idx])
          );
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
      const topic = TOPICS[selectedTopicId] || TOPICS[allTopicIds[0]] || TOPICS.vars;

      const pills = el("div", { class: "pq-coach-topics", role: "tablist", "aria-label": "Prerequisite topics" },
        allTopicIds.map((id) => {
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
      );

      const card = el("div", { class: "pq-coach-card stack" },
        el("div", { class: "row" },
          el("div", { class: "eyebrow grow" }, "Topic Refresher · " + topic.week),
          el("span", { class: "pill" }, topic.title)
        ),
        pills,
        el("div", { class: "stack" },
          el("p", null, el("strong", null, "Concept: "), topic.concept),
          el("div", { class: "stack", style: { gap: "4px" } },
            el("div", { class: "eyebrow" }, "Small example"),
            codeBlock(topic.example)
          ),
          el("div", { class: "pq-coach-diag" }, el("strong", null, "Watch out: "), topic.mistake),
          el("div", { class: "note" }, el("strong", null, "Strategy: "), topic.strategy)
        )
      );

      cardHost.replaceChildren(card);
      updateButtons();
    }

    function openTopics(preferredId) {
      if (preferredId && TOPICS[preferredId]) selectedTopicId = preferredId;
      renderTopicsCard();
    }

    function advanceHint() {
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
      // At level 5: cycle back cleanly to level 1 on explicit click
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
          el("div", { class: "row" },
            el("button", { type: "button", class: "btn plain sm", onclick: () => advanceHint() }, level === 0 ? "Get guided hint" : "Next hint"),
            el("button", { type: "button", class: "btn plain sm", onclick: () => openTopics(errGuide && TOPICS[errGuide.topic] ? errGuide.topic : topic.id) }, "Refresh " + (errGuide && TOPICS[errGuide.topic] ? TOPICS[errGuide.topic].title : topic.title))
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
      reset() {
        if (destroyed) return;
        activeView = null;
        level = 0;
        hintCursor = 0;
        consecutiveMisses = 0;
        lastErrorType = null;
        lastErrorDetail = "";
        selectedTopicId = topicIds[0] || "vars";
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

  // ------------------------------------------------------------------
  // 5. Backward compatibility with PQC.coach & frozen window.PQCoach export
  // ------------------------------------------------------------------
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
  if (globalThis.PQC) {
    globalThis.PQC.coach = Object.freeze(legacyCoach);
  }

  const PQCoach = Object.freeze({
    TOPICS,
    ERROR_GUIDES,
    mount,
    resolveTopics,
    getTopic: (id) => TOPICS[id] || null,
    getErrorGuide: (type) => ERROR_GUIDES[type] || null
  });

  Object.defineProperty(globalThis, "PQCoach", {
    value: PQCoach,
    writable: false,
    configurable: false,
    enumerable: true
  });
})();
