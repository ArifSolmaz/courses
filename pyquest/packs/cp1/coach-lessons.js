// PyQuest Platform — CP1 Learning Coach Micro-Lessons (extracted read-only from fall/cp1/pyquest/learning-coach.js)
// PUBLIC REPOSITORY FILE: ZERO answers, solutions, hidden tests, or class codes.
(() => {
  "use strict";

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
    },
    decomposition: {
      title: "Problem Decomposition & Algorithm Planning",
      week: "Weeks 1–14",
      concept: "Before writing Python syntax, break the problem into ordered plain-English stages: (1) gather inputs, (2) initialize state/accumulators, (3) validate and process items step by step, and (4) produce the final output or return value.",
      example: "# Plan before coding:\n# 1. Start total = 0 and count = 0\n# 2. Loop through each reading\n# 3. Skip invalid entries\n# 4. Update total and count\n# 5. Guard count == 0, then compute total / count",
      mistake: "Jumping straight into syntax before deciding step order, computing an average inside the loop instead of after, or keeping unnecessary decoy steps that do not affect the goal.",
      strategy: "For every step you place, ask: what data must already exist before this step can run, and does this step directly advance the required result?"
    },
    pattern: {
      title: "Core Algorithmic Patterns",
      week: "Weeks 4–14",
      concept: "Most CP1 problems combine a small set of reusable patterns: Accumulator (running sum), Counter (matching count), Filter (keep valid items), Search (stop early on match), Min/Max tracking (start from first item), Frequency Dict (count per key), and Validate-then-Process.",
      example: "# Pattern checklist:\n# Total/Average -> Accumulator + Counter\n# Keep matching -> Filter into a new list\n# Best item     -> Running Min/Max from items[0]\n# Per-category  -> Dictionary .get(key, 0) + 1",
      mistake: "Forcing the wrong pattern (such as sorting when a single pass finds the max, or initializing running max to 0 when values can be negative).",
      strategy: "Read the problem's output shape first: a single number points to accumulator/counter/min-max, a list points to filter/transform, a mapping points to a dictionary."
    }
  };

  // Canonical mapping from all 14 official CP1 syllabus weeks (w01_vars..w14_capstone)
  // to crisp primary + supporting Learning Coach micro-lessons.
  const WEEK_TOPIC_MAP = Object.freeze({
    w01_vars: Object.freeze(["vars", "notebooks", "io"]),
    w02_ops: Object.freeze(["types_ops", "io", "vars"]),
    w03_cond: Object.freeze(["cond", "types_ops"]),
    w04_for: Object.freeze(["for", "loops_control", "pattern"]),
    w05_while: Object.freeze(["while", "loops_control"]),
    w06_lists: Object.freeze(["list", "pattern", "for"]),
    w07_dicts: Object.freeze(["dict", "tuple", "set"]),
    w08_strings: Object.freeze(["str", "list"]),
    w09_funcs: Object.freeze(["func", "decomposition"]),
    w10_scope: Object.freeze(["scope", "func"]),
    w11_errors: Object.freeze(["exceptions", "debug"]),
    w12_files: Object.freeze(["file", "str", "exceptions"]),
    w13_numpy: Object.freeze(["numpy", "plot", "list"]),
    w14_capstone: Object.freeze(["sensors", "decomposition", "file", "exceptions"])
  });

  const WEEK_NUM_TO_TOPIC_ID = Object.freeze([
    "",
    "w01_vars", "w02_ops", "w03_cond", "w04_for", "w05_while", "w06_lists", "w07_dicts",
    "w08_strings", "w09_funcs", "w10_scope", "w11_errors", "w12_files", "w13_numpy", "w14_capstone"
  ]);

  // Freeze every topic entry and the TOPICS dictionary
  const TOPICS = Object.freeze(
    Object.fromEntries(
      Object.entries(RAW_TOPICS).map(([k, v]) => [k, Object.freeze({ id: k, ...v })])
    )
  );

  const WEEK_ORDER = Object.freeze(WEEK_NUM_TO_TOPIC_ID.slice(1));
  const WEEK_TO_TOPICS = WEEK_TOPIC_MAP;

  const packData = globalThis.__PQ_PACK_DATA__ || (globalThis.__PQ_PACK_DATA__ = {});
  packData.cp1 = packData.cp1 || {};
  packData.cp1.coach = Object.freeze({
    TOPICS,
    WEEK_TO_TOPICS,
    WEEK_TOPIC_MAP,
    WEEK_ORDER,
    WEEK_NUM_TO_TOPIC_ID,
    topics: TOPICS,
    weekToTopics: WEEK_TOPIC_MAP,
    weekOrder: WEEK_ORDER,
    weekNumToTopicId: WEEK_NUM_TO_TOPIC_ID
  });
})();
