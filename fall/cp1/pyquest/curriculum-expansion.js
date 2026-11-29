(() => {
  "use strict";
  const py = PQC.py;

  const haveSkill = (id) => PQC.skills.some((s) => s.id === id);
  if (!haveSkill("tuple")) PQC.skills.push({ id: "tuple", name: "Tuples", group: "Collections" });
  if (!haveSkill("numpy")) PQC.skills.push({ id: "numpy", name: "NumPy", group: "Data" });
  if (!haveSkill("plot")) PQC.skills.push({ id: "plot", name: "Plotting", group: "Data" });

  // Week 1: notebook cell order (options deterministically shuffled; graded server-side).
  if (!PQC.bank.some((q) => q.id === "q-notebook-cells")) {
    PQC.bank.push({
      id: "q-notebook-cells", kind: "predict", w: 1, skills: ["vars"], diff: 1,
      q: "A notebook has two cells. You run Cell 1 first, then Cell 2. What is printed?",
      code: py`
        # Cell 1
        x = 5

        # Cell 2
        print(x + 2)
      `,
      options: ["5", "x + 2", "7", "NameError"]
    });
    PQC.worlds[0].missions.unshift({
      id: "w1-notebook", type: "quiz", item: "q-notebook-cells",
      title: "Notebook Cells", story: "Run notebook cells in the correct order."
    });
  }

  // Week 7: tuples.
  const w7 = PQC.worlds.find((w) => w.id === "w7");
  if (w7 && !w7.missions.some((m) => m.id === "w7-tuple-bounds")) {
    w7.missions.push({
      id: "w7-tuple-bounds", type: "code", mode: "function", fn: "bounds",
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
  const w4 = PQC.worlds.find((w) => w.id === "w4");
  if (w4 && !w4.missions.some((m) => m.id === "w4-global-counter")) {
    w4.missions.push({
      id: "w4-global-counter", type: "code", mode: "function", fn: "add_visit",
      title: "Local and Global", diff: 2, skills: ["func"],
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
  const w8 = PQC.worlds.find((w) => w.id === "w8");
  if (w8 && !w8.missions.some((m) => m.id === "w8-write-report")) {
    w8.missions.push({
      id: "w8-write-report", type: "code", mode: "function", fn: "write_report",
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

  // Week 13: tables, NumPy and plotting.
  if (!PQC.worlds.some((w) => w.id === "w10")) {
    PQC.worlds.push({
      id: "w10", n: 10, name: "Data Lab",
      topic: "Tables, NumPy and plotting", sprite: "tower", boss: null,
      intro: "Work with tables. Use NumPy for data. Make a simple plot.",
      missions: [
        {
          id: "w10-table-cell", type: "code", mode: "function", fn: "table_cell",
          title: "One Cell in a Table", diff: 1, skills: ["list"],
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

  // Week 14: Sensor Log Summary capstone.
  if (!PQC.worlds.some((w) => w.id === "w11")) {
    PQC.worlds.push({
      id: "w11", n: 11, name: "Sensor Control",
      topic: "Mini project: Sensor Log Summary", sprite: "arena", boss: null,
      intro: "Build the final project step by step. Read, clean, summarize and plot sensor data.",
      missions: [
        {
          id: "w11-parse-row", type: "code", mode: "function", fn: "parse_sensor_row",
          title: "Check One Sensor Row", diff: 2, skills: ["str", "file", "tuple"],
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
          title: "Separate Good and Bad Rows", diff: 3, skills: ["list", "file"],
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
          title: "NumPy Summary", diff: 3, skills: ["numpy"],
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
          title: "Plot the Clean Data", diff: 3, skills: ["plot", "numpy"],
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
          title: "Final Sensor Report", diff: 4, skills: ["file", "func", "numpy"],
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
  const simpleIntros = {
    w1: "Learn variables, data types, input and output.",
    w2: "Learn Boolean values and if / elif / else.",
    w3: "Learn for loops, while loops, range, break and continue.",
    w4: "Learn functions, parameters, return values and scope.",
    w5: "Learn string indexing, slicing and common string methods.",
    w6: "Learn lists, indexes, slices and list patterns.",
    w7: "Learn dictionaries, sets and tuples.",
    w8: "Learn files, CSV-style data and error handling.",
    w9: "Combine the Python skills from earlier worlds.",
    w10: "Work with tables. Use NumPy for data. Make a simple plot.",
    w11: "Build the final sensor project step by step."
  };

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
    if (simpleIntros[w.id]) w.intro = simpleIntros[w.id];
    for (const m of w.missions) {
      if (m.task) m.task = simplify(m.task);
      if (m.hints) m.hints = m.hints.map(simplify);
      if (m.explain && m.explain.q) m.explain.q = simplify(m.explain.q);
    }
  }

  for (const q of PQC.bank) {
    if (q.q) q.q = simplify(q.q);
  }
  for (const b of PQC.bugs || []) {
    if (b.symptom) b.symptom = simplify(b.symptom);
  }
})();
