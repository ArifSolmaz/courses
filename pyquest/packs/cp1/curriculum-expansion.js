// PyQuest Platform — CP1 14-Week Curriculum Expansion & Bank Merger
// Adapted from fall/cp1/pyquest/curriculum-expansion.js for clean multi-course re-hydration.
// PUBLIC REPOSITORY FILE: ZERO answers, solutions, hidden tests, or class codes.
(() => {
  "use strict";

  const py = (strings, ...values) => {
    if (globalThis.PQC && typeof globalThis.PQC.py === "function") {
      return globalThis.PQC.py(strings, ...values);
    }
    let s = String.raw({ raw: strings.raw }, ...values).replace(/^\n/, "").replace(/\s+$/, "");
    const ls = s.split("\n");
    const pad = Math.min(...ls.filter((l) => l.trim()).map((l) => l.match(/^ */)[0].length));
    return ls.map((l) => l.slice(pad)).join("\n") + "\n";
  };

  const WORLD_SPRITES = {
    1: "house",
    2: "box",
    3: "tree",
    4: "canyon",
    5: "dial",
    6: "castle",
    7: "cave",
    8: "palm",
    9: "factory",
    10: "computer",
    11: "door",
    12: "tower",
    13: "note",
    14: "arena"
  };

  const WORLD_INTROS = {
    1: "Set up your Python mental model: notebook cells, variables, data types, and print().",
    2: "Master arithmetic operators (//, %, **), type conversions, input(), and f-strings.",
    3: "Teach programs to decide with Boolean logic, chained comparisons, and if / elif / else.",
    4: "Automate repetition with for loops, range(), string traversal, and accumulators.",
    5: "Control open-ended loops with while, sentinel patterns, break, and continue.",
    6: "Store and process sequences using list indexing, slicing, methods, and aliasing safety.",
    7: "Organize structured data with dictionaries, frequency tallies, grouping, and tuples.",
    8: "Clean, split, join, search, and parse real-world strings and CSV-style messages.",
    9: "Build modular, reusable functions with parameters, defaults, and explicit return values.",
    10: "Understand local vs global scope, avoid shadowing, and compose helper mini-libraries.",
    11: "Handle runtime errors gracefully with try / except / else / finally and defensive checks.",
    12: "Read and write persistent text and CSV files safely with context managers.",
    13: "Work with 2D tables, NumPy arrays, Boolean masks, and matplotlib plots.",
    14: "Integrate every CP1 skill in the guided Sensor Log Summary capstone project."
  };

  // Legacy world boss -> official 14-week mapping
  const LEGACY_BOSS_WEEK = {
    slime: 1,
    dragon: 3,
    loop: 4,
    hydra: 6,
    keeper: 7,
    kraken: 8,
    wizard: 9,
    guardian: 12
  };

  const cloneObj = (obj) => {
    if (obj === null || typeof obj !== "object") return obj;
    if (Array.isArray(obj)) return obj.map(cloneObj);
    const out = {};
    for (const k of Object.keys(obj)) out[k] = cloneObj(obj[k]);
    return out;
  };

  const WORLD_BADGE_TITLES = {
    1: { name: "Villager", title: null },
    2: { name: "Expression Smith", title: "Expression Smith" },
    3: { name: "Pathfinder", title: "Pathfinder" },
    4: { name: "Loop Tamer", title: "Loop Tamer" },
    5: { name: "Sentinel Guard", title: "Sentinel Guard" },
    6: { name: "List Lord", title: "List Lord" },
    7: { name: "Key Master", title: "Key Master" },
    8: { name: "Wordsmith", title: "Wordsmith" },
    9: { name: "Machine Builder", title: "Machine Builder" },
    10: { name: "Scope Architect", title: "Scope Architect" },
    11: { name: "Exception Warden", title: "Exception Warden" },
    12: { name: "Archivist", title: "Archivist" },
    13: { name: "Data Analyst", title: "Data Analyst" },
    14: { name: "Sensor Engineer", title: "Sensor Engineer" }
  };

  function getDefaultMatrix() {
    const pd = globalThis.__PQ_PACK_DATA__ && globalThis.__PQ_PACK_DATA__.cp1;
    return (pd && pd.matrix) || globalThis.PQC_MATRIX || null;
  }

  function getDefaultBanks() {
    const pd = globalThis.__PQ_PACK_DATA__ && globalThis.__PQ_PACK_DATA__.cp1;
    if (pd && pd.banks && Object.keys(pd.banks).length) return pd.banks;
    return globalThis.PQC_BANKS || {};
  }

  function applyLegacyAdditions(PQC, PQC_MATRIX) {
    if (PQC._cp1LegacyAdded) return;
    PQC._cp1LegacyAdded = true;

    PQC.skills = Array.isArray(PQC.skills) ? PQC.skills : [];
    PQC.worlds = Array.isArray(PQC.worlds) ? PQC.worlds : [];
    PQC.decompose = Array.isArray(PQC.decompose) ? PQC.decompose : [];
    PQC.codeBank = Array.isArray(PQC.codeBank) ? PQC.codeBank : [];
    PQC.explain = Array.isArray(PQC.explain) ? PQC.explain : [];
    PQC.bugs = Array.isArray(PQC.bugs) ? PQC.bugs : [];
    PQC.bank = Array.isArray(PQC.bank) ? PQC.bank : [];
    PQC.parsons = Array.isArray(PQC.parsons) ? PQC.parsons : [];
    PQC.botLevels = Array.isArray(PQC.botLevels) ? PQC.botLevels : [];
    PQC.bugbot = Array.isArray(PQC.bugbot) ? PQC.bugbot : [];
    PQC.golf = Array.isArray(PQC.golf) ? PQC.golf : [];
    PQC.professor = Array.isArray(PQC.professor) ? PQC.professor : [];
    PQC.rooms = Array.isArray(PQC.rooms) ? PQC.rooms : [];
    PQC.bosses = Array.isArray(PQC.bosses) ? PQC.bosses : [];
    PQC.badges = Array.isArray(PQC.badges) ? PQC.badges : [];

    const haveSkill = (id) => PQC.skills.some((s) => s.id === id);
    if (PQC_MATRIX && Array.isArray(PQC_MATRIX.SKILLS)) {
      for (const sk of PQC_MATRIX.SKILLS) {
        if (!haveSkill(sk.id)) PQC.skills.push({ id: sk.id, name: sk.name, group: sk.group || null, week: sk.week });
      }
    } else {
      if (!haveSkill("tuple")) PQC.skills.push({ id: "tuple", name: "Tuples", group: "Collections" });
      if (!haveSkill("numpy")) PQC.skills.push({ id: "numpy", name: "NumPy", group: "Data" });
      if (!haveSkill("plot")) PQC.skills.push({ id: "plot", name: "Plotting", group: "Data" });
    }

    // ---------------------------------------------------------------------------
    // Legacy curriculum additions (PRESERVE ALL EXISTING MISSION IDs for S.done!)
    // ---------------------------------------------------------------------------

    // Week 1: notebook cell order (options deterministically shuffled; graded server-side).
    if (!PQC.bank.some((q) => q.id === "q-notebook-cells")) {
      PQC.bank.push({
        id: "q-notebook-cells", kind: "predict", w: 1, week: 1, topicId: "w01_vars", skills: ["vars", "notebooks"], diff: 1,
        q: "A notebook has two cells. You run Cell 1 first, then Cell 2. What is printed?",
        code: py`
          # Cell 1
          x = 5

          # Cell 2
          print(x + 2)
        `,
        options: ["5", "x + 2", "7", "NameError"]
      });
      if (PQC.worlds[0] && !PQC.worlds[0].missions.some((m) => m.id === "w1-notebook")) {
        PQC.worlds[0].missions.unshift({
          id: "w1-notebook", type: "quiz", item: "q-notebook-cells", week: 1, topicId: "w01_vars",
          title: "Notebook Cells", story: "Run notebook cells in the correct order."
        });
      }
    }

    // Week 7: tuples.
    const legacyW7 = PQC.worlds.find((w) => w.id === "w7");
    if (legacyW7 && !legacyW7.missions.some((m) => m.id === "w7-tuple-bounds")) {
      legacyW7.missions.push({
        id: "w7-tuple-bounds", type: "code", mode: "function", fn: "bounds",
        week: 7, topicId: "w07_dicts",
        title: "Return Two Values", diff: 2, skills: ["tuple", "list"],
        story: "Practice returning multiple related values as a tuple.",
        task: "Write `bounds(nums)`. Return a tuple with the smallest value first and the largest value second.\n\nExample: `bounds([4, 1, 9])` returns `(1, 9)`.",
        starter: py`
          def bounds(nums):
              # return (smallest, largest)
              pass
        `,
        tests: [
          { name: "Normal list", expr: "bounds([4, 1, 9])" },
          { name: "Negative values", expr: "bounds([-5, -2, -9])" },
          { name: "One value", expr: "bounds([7])" }
        ],
        examples: [
          { call: "bounds([4, 1, 9])", out: "(1, 9)" },
          { call: "bounds([-5, -2, -9])", out: "(-9, -2)" }
        ],
        hints: [
          "A tuple groups fixed values in parentheses, for example (smallest, largest).",
          "Python provides built-in functions to find the minimum and maximum of a sequence.",
          "Return both results together inside parentheses so the return type is a tuple, not a list."
        ]
      });
    }

    // Week 10: global scope.
    const legacyW4 = PQC.worlds.find((w) => w.id === "w4");
    if (legacyW4 && !legacyW4.missions.some((m) => m.id === "w4-global-counter")) {
      legacyW4.missions.push({
        id: "w4-global-counter", type: "code", mode: "function", fn: "add_visit",
        week: 10, topicId: "w10_scope",
        title: "Local and Global", diff: 2, skills: ["func", "scope"],
        story: "See when a function changes a global variable.",
        task: "The variable `counter` is outside the function. Complete `add_visit()` so each call adds 1 to that same global counter and returns the new value.\n\nUse the `global` keyword. In normal programs, prefer parameters and return values when possible.",
        starter: py`
          counter = 0

          def add_visit():
              counter += 1
              return counter
        `,
        tests: [
          { name: "First call", expr: "add_visit()" },
          { name: "Two calls", expr: "[add_visit(), add_visit()]" },
          { name: "Three calls", expr: "[add_visit(), add_visit(), add_visit()]" }
        ],
        examples: [
          { call: "add_visit()", out: "1" },
          { call: "[add_visit(), add_visit()]", out: "[1, 2]" }
        ],
        hints: [
          "Without a scope declaration, assigning to a name inside a function makes Python treat it as a local variable.",
          "Declare the outer variable with the global keyword at the top of the function body before updating it.",
          "Use shared global state sparingly; normally pass values as parameters and return the updated result."
        ]
      });
    }

    // Week 12: file writing and writelines().
    const legacyW8 = PQC.worlds.find((w) => w.id === "w8");
    if (legacyW8 && !legacyW8.missions.some((m) => m.id === "w8-write-report")) {
      legacyW8.missions.push({
        id: "w8-write-report", type: "code", mode: "function", fn: "write_report",
        week: 12, topicId: "w12_files",
        title: "Write a Text Report", diff: 2, skills: ["file", "list"],
        story: "Write a list of lines to a file.",
        task: "Write `write_report(filename, lines)`. Write each item in `lines` to the file on its own line. Use `with open(..., 'w')` and `writelines()`. Return the number of lines written.",
        starter: py`
          def write_report(filename, lines):
              pass
        `,
        tests: [
          { name: "Two lines", expr: "(write_report('out.txt', ['A', 'B']), open('out.txt').read())" },
          { name: "Numbers", expr: "(write_report('nums.txt', [2, 5, 8]), open('nums.txt').read())" },
          { name: "Empty list", expr: "(write_report('empty.txt', []), open('empty.txt').read())" }
        ],
        examples: [
          { call: "write_report('out.txt', ['A', 'B'])", out: "2 (file contains 'A\\nB\\n')" }
        ],
        hints: [
          "Open the target file in write mode ('w') using a with block so it closes automatically.",
          "writelines() writes strings directly without adding newline characters for you.",
          "Convert each item to text and append a newline before passing the sequence to writelines(), then return how many items were written."
        ]
      });
    }

    // Week 13: tables, NumPy and plotting (legacy w10-* IDs preserved).
    if (!PQC.worlds.some((w) => w.id === "w10")) {
      PQC.worlds.push({
        id: "w10", n: 10, name: "Data Lab",
        topic: "Tables, NumPy and plotting", sprite: "note", boss: null,
        intro: "Work with tables. Use NumPy for data. Make a simple plot.",
        missions: [
          {
            id: "w10-table-cell", type: "code", mode: "function", fn: "table_cell",
            week: 13, topicId: "w13_numpy",
            title: "One Cell in a Table", diff: 1, skills: ["list", "numpy"],
            story: "A table can be stored as a list of lists.",
            task: "Write `table_cell(grid, row, col)`. Return the value located at the given `row` and `col` of `grid`.",
            starter: py`
              def table_cell(grid, row, col):
                  pass
            `,
            tests: [
              { name: "Top left", expr: "table_cell([[10, 11], [20, 21]], 0, 0)" },
              { name: "Second row", expr: "table_cell([[10, 11], [20, 21]], 1, 0)" },
              { name: "Last column", expr: "table_cell([[1, 2, 3], [4, 5, 6]], 0, 2)" }
            ],
            examples: [
              { call: "table_cell([[10, 11], [20, 21]], 1, 0)", out: "20" }
            ],
            hints: [
              "A 2D table is a list of rows, where each row is itself a list.",
              "Index the outer list with the row number first, then index the resulting row with the column number."
            ]
          },
          {
            id: "w10-array-info", type: "code", mode: "function", fn: "array_info",
            week: 13, topicId: "w13_numpy",
            title: "NumPy Array Info", diff: 2, skills: ["numpy"],
            story: "Create a NumPy array and read its basic information.",
            task: "Write `array_info(rows)`. Convert `rows` to a NumPy array. Return `(rows, columns, dtype_kind)`. Use `.shape` and `.dtype.kind`.",
            starter: py`
              import numpy as np

              def array_info(rows):
                  a = np.array(rows)
                  pass
            `,
            tests: [
              { name: "2 by 3 integers", expr: "array_info([[1,2,3],[4,5,6]])" },
              { name: "3 by 1 floats", expr: "array_info([[1.5],[2.5],[3.5]])" },
              { name: "One row", expr: "array_info([[7,8]])" }
            ],
            examples: [
              { call: "array_info([[1, 2, 3], [4, 5, 6]])", out: "(2, 3, 'i')" }
            ],
            hints: [
              "np.array(rows) converts nested Python lists into a 2D NumPy array.",
              "The .shape attribute is a tuple holding (row_count, column_count).",
              "The .dtype.kind attribute gives a one-character code such as 'i' or 'f'."
            ]
          },
          {
            id: "w10-column-mean", type: "code", mode: "function", fn: "column_mean",
            week: 13, topicId: "w13_numpy",
            title: "Column Mean", diff: 2, skills: ["numpy"],
            story: "Select one column and calculate its mean.",
            task: "Write `column_mean(rows, col)`. Convert `rows` to a NumPy float array. Select column `col` and return its mean as a Python float.",
            starter: py`
              import numpy as np

              def column_mean(rows, col):
                  a = np.array(rows, dtype=float)
                  pass
            `,
            tests: [
              { name: "First column", expr: "column_mean([[1,10],[3,20],[5,30]], 0)" },
              { name: "Second column", expr: "column_mean([[1,10],[3,20],[5,30]], 1)" },
              { name: "Decimal values", expr: "column_mean([[1.5,2.5],[2.5,3.5]], 0)" }
            ],
            examples: [
              { call: "column_mean([[1, 10], [3, 20], [5, 30]], 1)", out: "20.0" }
            ],
            hints: [
              "In 2D NumPy indexing, a colon in the row position selects every row.",
              "Once you slice the target column, compute its average with the .mean() method.",
              "Wrap the NumPy scalar with float(...) so you return a standard Python float."
            ]
          },
          {
            id: "w10-block-sum", type: "code", mode: "function", fn: "block_sum",
            week: 13, topicId: "w13_numpy",
            title: "Slice a Block", diff: 3, skills: ["numpy"],
            story: "Select part of a 2D array with slices.",
            task: "Write `block_sum(rows)`. Make a NumPy array. Select all rows except the first row, and all columns except the first column. Return the sum as a float.",
            starter: py`
              import numpy as np

              def block_sum(rows):
                  a = np.array(rows, dtype=float)
                  pass
            `,
            tests: [
              { name: "3 by 3 table", expr: "block_sum([[1,2,3],[4,5,6],[7,8,9]])" },
              { name: "2 by 2 table", expr: "block_sum([[1,2],[3,4]])" },
              { name: "Decimal table", expr: "block_sum([[0,0,0],[0,1.5,2.5]])" }
            ],
            examples: [
              { call: "block_sum([[1, 2, 3], [4, 5, 6], [7, 8, 9]])", out: "28.0" }
            ],
            hints: [
              "A slice starting at index 1 skips index 0 and keeps the rest of that axis.",
              "Apply row and column slices together separated by a comma inside brackets.",
              "Call .sum() on the sliced sub-array and convert the result to float."
            ]
          },
          {
            id: "w10-plot", type: "code", mode: "function", fn: "sensor_plot",
            week: 13, topicId: "w13_numpy",
            title: "Make a Line Plot", diff: 3, skills: ["plot"],
            story: "Use matplotlib to make a simple line plot.",
            task: "Write `sensor_plot(values)`. Create a matplotlib figure. Plot the values against 0, 1, 2, ... . Set x label to `time`, y label to `value`, and title to `Sensor data`. Return the Axes object.",
            starter: py`
              import matplotlib.pyplot as plt

              def sensor_plot(values):
                  pass
            `,
            tests: [
              { name: "One line", expr: "len(sensor_plot([2,5,4]).lines)" },
              { name: "Y values", expr: "[float(v) for v in sensor_plot([2,5,4]).lines[0].get_ydata()]" },
              { name: "X label", expr: "sensor_plot([1,2]).get_xlabel()" },
              { name: "Y label", expr: "sensor_plot([1,2]).get_ylabel()" },
              { name: "Title", expr: "sensor_plot([1,2]).get_title()" }
            ],
            examples: [
              { call: "sensor_plot([2, 5, 4]).get_title()", out: "'Sensor data'" }
            ],
            hints: [
              "Start by creating a figure and axes pair with plt.subplots().",
              "Plot x positions 0..len(values)-1 against values on the axes object.",
              "Use the axes set_xlabel, set_ylabel, and set_title methods, then return the axes object."
            ]
          }
        ]
      });
    }

    // Week 14: Sensor Log Summary capstone (legacy w11-* IDs preserved).
    if (!PQC.worlds.some((w) => w.id === "w11")) {
      PQC.worlds.push({
        id: "w11", n: 11, name: "Sensor Control",
        topic: "Mini project: Sensor Log Summary", sprite: "arena", boss: null,
        intro: "Build the final project step by step. Read, clean, summarize and plot sensor data.",
        missions: [
          {
            id: "w11-parse-row", type: "code", mode: "function", fn: "parse_sensor_row",
            week: 14, topicId: "w14_capstone",
            title: "Check One Sensor Row", diff: 2, skills: ["str", "file", "tuple", "sensors"],
            story: "Start with one CSV row.",
            task: "A row should be `time,temperature`. Write `parse_sensor_row(text)`. Return `(time, temperature)` as floats when valid. Return `None` for wrong format, invalid numbers, or temperature outside -50 to 80 inclusive.",
            starter: py`
              def parse_sensor_row(text):
                  pass
            `,
            tests: [
              { name: "Valid row", expr: "parse_sensor_row('0,21.5')" },
              { name: "Bad format", expr: "parse_sensor_row('0,21.5,extra')" },
              { name: "Bad number", expr: "parse_sensor_row('one,21.5')" },
              { name: "Too hot", expr: "parse_sensor_row('2,100')" },
              { name: "Boundary", expr: "parse_sensor_row('3,-50')" }
            ],
            examples: [
              { call: "parse_sensor_row('0,21.5')", out: "(0.0, 21.5)" },
              { call: "parse_sensor_row('2,100')", out: "None" }
            ],
            hints: [
              "Strip whitespace and split the row on the comma character.",
              "Verify that splitting produced exactly two pieces before converting.",
              "Use try / except ValueError around float() conversions.",
              "Finally check that temperature is between -50 and 80 inclusive before returning the tuple."
            ]
          },
          {
            id: "w11-clean-rows", type: "code", mode: "function", fn: "clean_sensor_lines",
            week: 14, topicId: "w14_capstone",
            title: "Separate Good and Bad Rows", diff: 3, skills: ["list", "file", "sensors"],
            story: "Keep valid data and record why bad data was rejected.",
            task: "Write `clean_sensor_lines(lines)`. Return `(good, bad)`. `good` contains `(time, temperature)` tuples. `bad` contains `(original_line, reason)` tuples. Use reasons `format`, `number`, or `range`.",
            starter: py`
              def clean_sensor_lines(lines):
                  good = []
                  bad = []
                  return (good, bad)
            `,
            tests: [
              { name: "All valid", expr: "clean_sensor_lines(['0,20','1,21'])" },
              { name: "Three errors", expr: "clean_sensor_lines(['bad','x,20','2,100','3,22'])" },
              { name: "Empty", expr: "clean_sensor_lines([])" }
            ],
            examples: [
              { call: "clean_sensor_lines(['0,20', 'bad'])", out: "([(0.0, 20.0)], [('bad', 'format')])" }
            ],
            hints: [
              "Check each line in order: first comma-separated format, then float conversion, then temperature range.",
              "When a check fails, append (original_line, reason) to bad and continue to the next line.",
              "Only lines that pass all three checks should be appended to good as float tuples."
            ]
          },
          {
            id: "w11-summary", type: "code", mode: "function", fn: "sensor_summary",
            week: 14, topicId: "w14_capstone",
            title: "NumPy Summary", diff: 3, skills: ["numpy", "sensors"],
            story: "Calculate the main statistics from clean rows.",
            task: "Write `sensor_summary(rows)`. Each row is `(time, temperature)`. Use NumPy. Return `(count, mean, minimum, maximum)`. Return `(0, None, None, None)` for empty input.",
            starter: py`
              import numpy as np

              def sensor_summary(rows):
                  pass
            `,
            tests: [
              { name: "Three rows", expr: "sensor_summary([(0,20),(1,22),(2,24)])" },
              { name: "Negative temperature", expr: "sensor_summary([(0,-5),(1,5)])" },
              { name: "Empty", expr: "sensor_summary([])" }
            ],
            examples: [
              { call: "sensor_summary([(0, 20), (1, 22), (2, 24)])", out: "(3, 22.0, 20.0, 24.0)" }
            ],
            hints: [
              "Handle the empty-list case first before creating a 2D array.",
              "Convert rows to a 2D float array and slice the temperature column (second column, index 1).",
              "Compute mean, minimum, and maximum on that column and return Python float values in a 4-tuple."
            ]
          },
          {
            id: "w11-plot", type: "code", mode: "function", fn: "plot_sensor_rows",
            week: 14, topicId: "w14_capstone",
            title: "Plot the Clean Data", diff: 3, skills: ["plot", "numpy", "sensors"],
            story: "Plot temperature against time.",
            task: "Write `plot_sensor_rows(rows)`. Create a matplotlib figure. Plot time on x and temperature on y. Use labels `time` and `temperature`, and title `Sensor log`. Return the Axes object.",
            starter: py`
              import numpy as np
              import matplotlib.pyplot as plt

              def plot_sensor_rows(rows):
                  pass
            `,
            tests: [
              { name: "One line", expr: "len(plot_sensor_rows([(0,20),(1,21)]).lines)" },
              { name: "X data", expr: "[float(v) for v in plot_sensor_rows([(0,20),(2,25)]).lines[0].get_xdata()]" },
              { name: "Y data", expr: "[float(v) for v in plot_sensor_rows([(0,20),(2,25)]).lines[0].get_ydata()]" },
              { name: "Labels", expr: "(plot_sensor_rows([(0,20)]).get_xlabel(), plot_sensor_rows([(0,20)]).get_ylabel())" }
            ],
            examples: [
              { call: "plot_sensor_rows([(0, 20), (2, 25)]).get_title()", out: "'Sensor log'" }
            ],
            hints: [
              "Convert rows to a 2D NumPy float array so columns can be sliced cleanly.",
              "Column 0 holds time values and column 1 holds temperature values.",
              "Create a figure and axes with plt.subplots(), plot time vs temperature, set labels and title, and return the axes."
            ]
          },
          {
            id: "w11-final-report", type: "code", mode: "function", fn: "sensor_report",
            week: 14, topicId: "w14_capstone",
            title: "Final Sensor Report", diff: 4, skills: ["file", "func", "numpy", "sensors"],
            story: "Combine the main course skills in one final function.",
            task: "Write `sensor_report(filename)`. Read the CSV file. A valid row is `time,temperature`, with temperature from -50 to 80 inclusive. Skip bad rows. Use NumPy for statistics. Return a dictionary with keys `count`, `bad`, `mean`, `min`, and `max`. Use None for statistics when there are no valid rows.",
            files: {
              "clean.csv": "0,20\n1,22\n2,24\n",
              "mixed.csv": "0,20\nbad\n1,abc\n2,100\n3,26\n",
              "empty.csv": ""
            },
            starter: py`
              import numpy as np

              def sensor_report(filename):
                  pass
            `,
            tests: [
              { name: "Clean file", expr: "sensor_report('clean.csv')" },
              { name: "Mixed file", expr: "sensor_report('mixed.csv')" },
              { name: "Empty file", expr: "sensor_report('empty.csv')" }
            ],
            examples: [
              { call: "sensor_report('clean.csv')", out: "{'count': 3, 'bad': 0, 'mean': 22.0, 'min': 20.0, 'max': 24.0}" }
            ],
            hints: [
              "Open the file with a with block and inspect each line for format, float conversion, and temperature range.",
              "Count every rejected line in a bad counter and store valid (time, temperature) pairs in a list.",
              "If no valid rows were found, return the dictionary with count 0 and None for mean, min, and max.",
              "Otherwise convert valid rows to a NumPy array and compute mean, min, and max on the temperature column."
            ]
          }
        ]
      });
    }

    // Simple-English terminology pass (preserves original problem and bug stories!).
    const simplify = (text) => {
      if (!text || typeof text !== "string") return text;
      return text
        .replaceAll("whole numbers", "integers")
        .replaceAll("whole number", "integer")
        .replaceAll("what is left over", "the remaining amount")
        .replaceAll("does not fit the pattern", "has the wrong format")
        .replaceAll("do not fit the pattern", "have the wrong format")
        .replaceAll("must never crash", "must handle invalid input without stopping")
        .replaceAll("survive both checks", "pass both checks")
        .replaceAll("walks through a file", "reads a file")
        .replaceAll("hands it back", "returns it")
        .replaceAll("hand it back", "return it")
        .replaceAll("feed the machine", "give the function")
        .replaceAll("rescue plan", "error handling code");
    };

    for (const w of PQC.worlds) {
      for (const m of w.missions) {
        if (m.task) m.task = simplify(m.task);
        if (m.hints) m.hints = m.hints.map(simplify);
        if (m.explain && m.explain.q) m.explain.q = simplify(m.explain.q);
      }
    }
    for (const q of PQC.bank) {
      if (q.q) q.q = simplify(q.q);
    }
    for (const b of PQC.bugs) {
      if (b.symptom) b.symptom = simplify(b.symptom);
    }
  }

  function resolveWeekSafe(item, M, fallbackWeek) {
    if (item && typeof item.week === "number" && item.week >= 1 && item.week <= 14) {
      return Math.round(item.week);
    }
    if (M && typeof M.resolveItemWeek === "function") {
      return M.resolveItemWeek(item);
    }
    if (typeof fallbackWeek === "number" && fallbackWeek >= 1 && fallbackWeek <= 14) return fallbackWeek;
    return 1;
  }

  function resolveTopicSafe(item, week, M) {
    if (item && item.topicId && M && M.BY_TOPIC && M.BY_TOPIC[item.topicId]) return item.topicId;
    if (M && M.BY_WEEK && M.BY_WEEK[week]) return M.BY_WEEK[week].topicId;
    return "w" + String(week || 1).padStart(2, "0") + "_topic";
  }

  function captureLegacyCurriculumOnce(PQC, M) {
    if (PQC._cp1LegacyCaptured) return;
    PQC._cp1LegacyCaptured = true;

    const overrides = (M && M.LEGACY_ITEM_WEEK_OVERRIDES) || {};

    // First tag every legacy standalone item while it still has its original legacy `w`
    const tagLegacyList = (arr) => {
      for (const it of arr || []) {
        if (!it || typeof it !== "object") continue;
        const wk = resolveWeekSafe(it, M);
        it.week = wk;
        it.topicId = resolveTopicSafe(it, wk, M);
        it.w = wk;
        if (!it.diff) it.diff = 1;
      }
    };
    tagLegacyList(PQC.bank);
    tagLegacyList(PQC.bugs);
    tagLegacyList(PQC.parsons);
    tagLegacyList(PQC.botLevels);
    tagLegacyList(PQC.bugbot);
    tagLegacyList(PQC.golf);
    tagLegacyList(PQC.professor);
    tagLegacyList(PQC.rooms);
    tagLegacyList(PQC.explain);

    const bankMap = new Map(PQC.bank.map((q) => [q.id, q]));
    const bugMap = new Map(PQC.bugs.map((b) => [b.id, b]));
    const botMap = new Map(PQC.botLevels.map((l) => [l.id, l]));

    // Snapshot every legacy mission and map it to its official syllabus week (1..14)
    const legacyMissionsByWeek = new Map();
    const legacyMissionIds = new Set();
    for (let wk = 1; wk <= 14; wk++) legacyMissionsByWeek.set(wk, []);

    for (const w of PQC.worlds || []) {
      for (const m of w.missions || []) {
        if (!m || !m.id || legacyMissionIds.has(m.id)) continue;
        legacyMissionIds.add(m.id);

        let wk;
        if (typeof m.week === "number" && m.week >= 1 && m.week <= 14) {
          wk = m.week;
        } else if (overrides[m.id]) {
          wk = overrides[m.id];
        } else if (m.type === "quiz" && bankMap.has(m.item)) {
          wk = bankMap.get(m.item).week;
        } else if (m.type === "bug" && bugMap.has(m.bug)) {
          wk = bugMap.get(m.bug).week;
        } else if (m.type === "bot" && botMap.has(m.level)) {
          wk = botMap.get(m.level).week;
        } else {
          wk = resolveWeekSafe({ ...m, worldId: w.id, w: w.n }, M);
        }

        m.week = wk;
        m.w = wk;
        m.topicId = resolveTopicSafe(m, wk, M);
        legacyMissionsByWeek.get(wk).push(m);
      }
    }

    // Update legacy bosses to their official 14-week worlds
    for (const boss of PQC.bosses || []) {
      if (!boss || !boss.id) continue;
      const wk = LEGACY_BOSS_WEEK[boss.id] || resolveWeekSafe(boss, M);
      boss.week = wk;
      boss.w = wk;
      boss.world = "w" + wk;
      boss.topicId = resolveTopicSafe(boss, wk, M);
      if (!boss.sprite) boss.sprite = boss.id;
    }

    PQC._cp1LegacyMissionsByWeek = legacyMissionsByWeek;
  }

  function appendUniqueById(targetArr, sourceArr, M, extraNormalizer) {
    if (!Array.isArray(targetArr) || !Array.isArray(sourceArr)) return 0;
    const seen = new Set(targetArr.map((x) => x && x.id).filter(Boolean));
    let added = 0;
    for (const raw of sourceArr) {
      if (!raw || typeof raw !== "object" || !raw.id) continue;
      if (seen.has(raw.id)) continue;
      seen.add(raw.id);
      const item = cloneObj(raw);
      const wk = resolveWeekSafe(item, M);
      item.week = wk;
      item.w = wk;
      item.topicId = resolveTopicSafe(item, wk, M);
      if (!item.diff) {
        const dMap = { basic: 1, intermediate: 2, challenging: 3, stretch: 4 };
        item.diff = dMap[String(item.difficulty || "").toLowerCase()] || 1;
      }
      if (typeof extraNormalizer === "function") extraNormalizer(item);
      targetArr.push(item);
      added++;
    }
    return added;
  }

  function rebuild14Worlds(PQC, M) {
    const legacyMissionsByWeek = PQC._cp1LegacyMissionsByWeek;
    const weekDefs = (M && Array.isArray(M.WEEKS) && M.WEEKS.length === 14)
      ? M.WEEKS
      : Array.from({ length: 14 }, (_, idx) => ({
          week: idx + 1,
          topicId: "w" + String(idx + 1).padStart(2, "0"),
          title: "Week " + (idx + 1),
          shortTitle: "Week " + (idx + 1),
          worldId: "w" + (idx + 1),
          worldName: "World " + (idx + 1),
          outcomes: [],
          engineeringFocus: ""
        }));

    // Map each world to a primary boss (prefer legacy week boss, then milestone boss assigned to that week)
    const bossByWorld = new Map();
    for (const b of PQC.bosses || []) {
      if (!b || !b.id) continue;
      const wid = b.world || ("w" + (b.week || b.w || 1));
      if (!bossByWorld.has(wid)) bossByWorld.set(wid, b.id);
    }
    const milestoneFallback = [
      ["w5", "boss-loops"],
      ["w10", "boss-funcs"],
      ["w11", "boss-errors"],
      ["w13", "boss-data"],
      ["w14", "boss-sensor"]
    ];
    for (const [wid, bid] of milestoneFallback) {
      if (!bossByWorld.has(wid) && PQC.bosses.some((b) => b.id === bid)) {
        bossByWorld.set(wid, bid);
      }
    }

    const usedMissionIds = new Set();
    const worlds = [];

    for (const wd of weekDefs) {
      const wk = wd.week;
      const wid = "w" + wk;
      const missions = [];
      const referencedItemIds = new Set();

      const addMission = (m) => {
        if (!m || !m.id || usedMissionIds.has(m.id)) return false;
        usedMissionIds.add(m.id);
        missions.push(m);
        if (m.item) referencedItemIds.add(m.item);
        if (m.bug) referencedItemIds.add(m.bug);
        if (m.level) referencedItemIds.add(m.level);
        if (m.decompose) referencedItemIds.add(m.decompose);
        referencedItemIds.add(m.id);
        return true;
      };

      // 1. Preserve EVERY legacy mission belonging to this official week
      for (const lm of (legacyMissionsByWeek && legacyMissionsByWeek.get(wk)) || []) {
        addMission(lm);
      }

      // 2. Ensure every week has balanced core campaign representation across formats
      const hasType = (t) => missions.some((m) => m.type === t);

      if (!hasType("quiz")) {
        const q = PQC.bank.find((x) => x.week === wk && !referencedItemIds.has(x.id) && (x.kind === "predict" || x.kind === "exception"));
        if (q) {
          addMission({
            id: q.id,
            type: "quiz",
            item: q.id,
            week: wk,
            w: wk,
            topicId: wd.topicId,
            title: q.title || (q.kind === "exception" ? "Spot the Error" : "Predict the Output"),
            story: q.q || "Trace this Week " + wk + " snippet carefully."
          });
        }
      }

      if (!hasType("decompose")) {
        const dec = PQC.decompose.find((x) => x.week === wk && !referencedItemIds.has(x.id));
        if (dec) {
          addMission({
            id: dec.id,
            type: "decompose",
            decompose: dec.id,
            week: wk,
            w: wk,
            topicId: wd.topicId,
            diff: dec.diff || 1,
            skills: dec.skills || wd.skills || [],
            title: dec.title || "Plan the Algorithm",
            story: dec.story || "Plan the logical steps before writing code."
          });
        }
      }

      if (!hasType("bug")) {
        const bug = PQC.bugs.find((x) => x.week === wk && !referencedItemIds.has(x.id));
        if (bug) {
          addMission({
            id: bug.id,
            type: "bug",
            bug: bug.id,
            week: wk,
            w: wk,
            topicId: wd.topicId
          });
        }
      }

      const TARGET_CORE = 6;
      if (missions.length < TARGET_CORE) {
        const wkCodes = PQC.codeBank.filter((x) => x.week === wk && !referencedItemIds.has(x.id));
        for (const c of wkCodes) {
          if (missions.length >= TARGET_CORE) break;
          addMission({ ...c, type: "code", week: wk, w: wk, topicId: wd.topicId });
        }
      }
      if (missions.length < TARGET_CORE) {
        const wkQuizzes = PQC.bank.filter((x) => x.week === wk && !referencedItemIds.has(x.id));
        for (const q of wkQuizzes) {
          if (missions.length >= TARGET_CORE) break;
          addMission({
            id: q.id,
            type: "quiz",
            item: q.id,
            week: wk,
            w: wk,
            topicId: wd.topicId,
            title: q.title || (q.kind === "exception" ? "Error Check" : "Trace Challenge"),
            story: q.q || "Predict what Python does."
          });
        }
      }

      worlds.push({
        id: wid,
        n: wk,
        week: wk,
        topicId: wd.topicId,
        name: wd.worldName || ("World " + wk),
        topic: wd.title,
        shortTitle: wd.shortTitle || wd.title,
        engineeringFocus: wd.engineeringFocus || "",
        outcomes: Array.isArray(wd.outcomes) ? wd.outcomes.slice() : [],
        sprite: WORLD_SPRITES[wk] || "house",
        boss: bossByWorld.get(wid) || null,
        intro: WORLD_INTROS[wk] || ("Master " + wd.title + "."),
        missions
      });
    }

    PQC.worlds = worlds;

    // Ensure badges exist for all 14 worlds while preserving legacy badge IDs (world-1..world-11)
    const badgeById = new Map(PQC.badges.map((b) => [b.id, b]));
    for (const w of PQC.worlds) {
      const bid = "world-" + w.n;
      const meta = WORLD_BADGE_TITLES[w.n] || { name: w.name + " Master", title: w.name + " Master" };
      const existing = badgeById.get(bid);
      if (existing) {
        existing.name = meta.name;
        if (meta.title) existing.title = meta.title;
        else delete existing.title;
        existing.desc = "Complete every campaign mission in Week " + w.n + ": " + w.name + ".";
      } else {
        const created = {
          id: bid,
          name: meta.name,
          desc: "Complete every campaign mission in Week " + w.n + ": " + w.name + "."
        };
        if (meta.title) created.title = meta.title;
        PQC.badges.push(created);
        badgeById.set(bid, created);
      }
    }
    const bossAll = badgeById.get("boss-all");
    if (bossAll && Array.isArray(PQC.bosses)) {
      bossAll.desc = "Defeat all " + PQC.bosses.length + " bosses.";
    }
  }

  function applyExpansion(targetPQC, opts = {}) {
    const PQC = targetPQC || globalThis.PQC;
    if (!PQC || typeof PQC !== "object") return null;
    const M = opts.matrix || getDefaultMatrix();
    const banks = opts.banks || getDefaultBanks();

    applyLegacyAdditions(PQC, M);
    captureLegacyCurriculumOnce(PQC, M);

    const mergedChunkKeys = PQC._cp1MergedChunkKeys || (PQC._cp1MergedChunkKeys = new Set());
    let didMergeNewChunk = false;

    if (banks && typeof banks === "object") {
      for (const [chunkKey, chunk] of Object.entries(banks)) {
        if (!chunk || typeof chunk !== "object" || mergedChunkKeys.has(chunkKey)) continue;
        mergedChunkKeys.add(chunkKey);
        didMergeNewChunk = true;

        appendUniqueById(PQC.bank, chunk.bank, M);
        appendUniqueById(PQC.bugs, chunk.bugs, M);
        appendUniqueById(PQC.parsons, chunk.parsons, M);
        appendUniqueById(PQC.botLevels, chunk.botLevels, M);
        appendUniqueById(PQC.bugbot, chunk.bugbot, M);
        appendUniqueById(PQC.golf, chunk.golf, M);
        appendUniqueById(PQC.professor, chunk.professor, M);
        appendUniqueById(PQC.rooms, chunk.rooms, M);
        appendUniqueById(PQC.explain, chunk.explain, M, (it) => {
          if (!it.kind) it.kind = "explain";
        });
        appendUniqueById(PQC.bosses, chunk.bosses, M, (it) => {
          if (!it.world) it.world = "w" + (it.week || it.w || 1);
          if (!it.sprite) it.sprite = "guardian";
        });
        appendUniqueById(PQC.decompose, chunk.decompose, M, (it) => {
          it.kind = "decompose";
        });
        appendUniqueById(PQC.codeBank, chunk.code, M, (it) => {
          if (!it.type) it.type = "code";
          if (!it.task && it.prompt) it.task = it.prompt;
        });
      }
    }

    if (didMergeNewChunk || !Array.isArray(PQC.worlds) || PQC.worlds.length !== 14) {
      rebuild14Worlds(PQC, M);
    }

    PQC.mergeExpandedBanks = () => applyExpansion(PQC, { matrix: M, banks: getDefaultBanks() });
    PQC.getWeekCatalog = (weekNum) => getWeekCatalog(weekNum, PQC, M);

    if (!opts.silent && globalThis.PQ && PQ.State && typeof PQ.State.rebuildLookups === "function") {
      PQ.State.rebuildLookups();
    }

    return {
      worlds: PQC.worlds.length,
      bank: PQC.bank.length,
      bugs: PQC.bugs.length,
      codeBank: PQC.codeBank.length,
      decompose: PQC.decompose.length,
      parsons: PQC.parsons.length,
      botLevels: PQC.botLevels.length,
      bugbot: PQC.bugbot.length,
      golf: PQC.golf.length,
      professor: PQC.professor.length,
      rooms: PQC.rooms.length,
      explain: PQC.explain.length,
      bosses: PQC.bosses.length
    };
  }

  function getWeekCatalog(weekNum, targetPQC, matrix) {
    const PQC = targetPQC || globalThis.PQC || {};
    const M = matrix || getDefaultMatrix();
    const wk = Number(weekNum) || 1;
    const w = (PQC.worlds || []).find((x) => x.n === wk) || null;
    const meta = M && M.BY_WEEK ? M.BY_WEEK[wk] : null;

    const dedup = (arr) => {
      const seen = new Set();
      const out = [];
      for (const it of arr) {
        if (!it || !it.id || seen.has(it.id)) continue;
        seen.add(it.id);
        out.push(it);
      }
      return out;
    };

    const campaignCodes = w ? w.missions.filter((m) => m.type === "code" || !m.type) : [];
    const code = dedup([...campaignCodes, ...(PQC.codeBank || []).filter((x) => x.week === wk)]);
    const bugs = dedup((PQC.bugs || []).filter((x) => x.week === wk));
    const decompose = dedup((PQC.decompose || []).filter((x) => x.week === wk));
    const quiz = dedup([...(PQC.bank || []).filter((x) => x.week === wk), ...(PQC.explain || []).filter((x) => x.week === wk)]);
    const campaignParsons = w ? w.missions.filter((m) => m.type === "parsons") : [];
    const parsons = dedup([...campaignParsons, ...(PQC.parsons || []).filter((x) => x.week === wk)]);
    const bots = dedup((PQC.botLevels || []).filter((x) => x.week === wk));

    const all = dedup([...code, ...bugs, ...decompose, ...quiz, ...parsons, ...bots]);
    return {
      week: wk,
      world: w,
      meta,
      campaign: w ? w.missions : [],
      code,
      bugs,
      decompose,
      quiz,
      parsons,
      bots,
      all
    };
  }

  const api = Object.freeze({
    applyExpansion,
    mergeExpandedBanks: applyExpansion,
    getWeekCatalog,
    WORLD_SPRITES: Object.freeze({ ...WORLD_SPRITES }),
    WORLD_INTROS: Object.freeze({ ...WORLD_INTROS }),
    LEGACY_BOSS_WEEK: Object.freeze({ ...LEGACY_BOSS_WEEK }),
    WORLD_BADGE_TITLES: Object.freeze({ ...WORLD_BADGE_TITLES })
  });

  const packData = globalThis.__PQ_PACK_DATA__ || (globalThis.__PQ_PACK_DATA__ = {});
  packData.cp1 = packData.cp1 || {};
  packData.cp1.expansion = api;
  globalThis.PQ_EXPANSION = api;
})();
