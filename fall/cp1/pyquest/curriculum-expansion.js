(() => {
  const py = PQC.py;

  const haveSkill = (id) => PQC.skills.some((s) => s.id === id);
  if (!haveSkill("tuple")) PQC.skills.push({ id: "tuple", name: "Tuples", group: "Collections" });
  if (!haveSkill("numpy")) PQC.skills.push({ id: "numpy", name: "NumPy", group: "Data" });
  if (!haveSkill("plot")) PQC.skills.push({ id: "plot", name: "Plotting", group: "Data" });

  // Week 1: notebook cell order.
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
      options: ["7", "5", "x + 2", "NameError"],
      mis: [null, null, null, "name"],
      why: "Cell 1 creates x. Cell 2 can use x because Cell 1 was run first."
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
      story: "Practice tuples with a small function.",
      task: "Write `bounds(nums)`. Return a tuple with the smallest value first and the largest value second.\n\nExample: `bounds([4, 1, 9])` returns `(1, 9)`.",
      starter: py`
        def bounds(nums):
            # return (smallest, largest)
            pass
      `,
      solution: py`
        def bounds(nums):
            return (min(nums), max(nums))
      `,
      tests: [
        { name: "Normal list", expr: "bounds([4, 1, 9])" },
        { name: "Negative values", expr: "bounds([-5, -2, -9])" },
        { name: "One value", expr: "bounds([7])" },
        { name: "Tuple, not list", expr: "type(bounds([2, 8])) is tuple", hidden: true }
      ],
      hints: [
        "A tuple uses parentheses, for example (1, 9).",
        "Python already has min() and max().",
        "Return both values together: (min(nums), max(nums))."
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
      solution: py`
        counter = 0

        def add_visit():
            global counter
            counter += 1
            return counter
      `,
      tests: [
        { name: "First call", expr: "add_visit()" },
        { name: "Two calls", expr: "[add_visit(), add_visit()]" },
        { name: "Three calls", expr: "[add_visit(), add_visit(), add_visit()]" }
      ],
      hints: [
        "Without global, Python treats counter as a local variable because the function assigns to it.",
        "Put `global counter` at the start of the function.",
        "Use global only when you really need shared state."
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
      solution: py`
        def write_report(filename, lines):
            with open(filename, "w") as f:
                f.writelines(str(item) + "\\n" for item in lines)
            return len(lines)
      `,
      tests: [
        { name: "Two lines", expr: "(write_report('out.txt', ['A', 'B']), open('out.txt').read())" },
        { name: "Numbers", expr: "(write_report('nums.txt', [2, 5, 8]), open('nums.txt').read())" },
        { name: "Empty list", expr: "(write_report('empty.txt', []), open('empty.txt').read())" }
      ],
      hints: [
        "Open the file with mode 'w'.",
        "writelines() does not add new-line characters for you.",
        "Add \\n to each item before writing it."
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
          task: "Write `table_cell(grid, row, col)`. Return the value at `grid[row][col]`.",
          starter: py`
            def table_cell(grid, row, col):
                pass
          `,
          solution: py`
            def table_cell(grid, row, col):
                return grid[row][col]
          `,
          tests: [
            { name: "Top left", expr: "table_cell([[10, 11], [20, 21]], 0, 0)" },
            { name: "Second row", expr: "table_cell([[10, 11], [20, 21]], 1, 0)" },
            { name: "Last column", expr: "table_cell([[1, 2, 3], [4, 5, 6]], 0, 2)" }
          ],
          hints: ["First choose the row: grid[row].", "Then choose the value: grid[row][col]."]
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
          solution: py`
            import numpy as np

            def array_info(rows):
                a = np.array(rows)
                return (a.shape[0], a.shape[1], a.dtype.kind)
          `,
          tests: [
            { name: "2 by 3 integers", expr: "array_info([[1,2,3],[4,5,6]])" },
            { name: "3 by 1 floats", expr: "array_info([[1.5],[2.5],[3.5]])" },
            { name: "One row", expr: "array_info([[7,8]])" }
          ],
          hints: ["np.array(rows) creates the array.", "a.shape gives the table size.", "a.dtype.kind gives a short data-type code."]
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
          solution: py`
            import numpy as np

            def column_mean(rows, col):
                a = np.array(rows, dtype=float)
                return float(a[:, col].mean())
          `,
          tests: [
            { name: "First column", expr: "column_mean([[1,10],[3,20],[5,30]], 0)" },
            { name: "Second column", expr: "column_mean([[1,10],[3,20],[5,30]], 1)" },
            { name: "Decimal values", expr: "column_mean([[1.5,2.5],[2.5,3.5]], 0)" }
          ],
          hints: ["The colon means all rows: a[:, col].", "Use .mean().", "Use float(...) for a normal Python float."]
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
          solution: py`
            import numpy as np

            def block_sum(rows):
                a = np.array(rows, dtype=float)
                return float(a[1:, 1:].sum())
          `,
          tests: [
            { name: "3 by 3 table", expr: "block_sum([[1,2,3],[4,5,6],[7,8,9]])" },
            { name: "2 by 2 table", expr: "block_sum([[1,2],[3,4]])" },
            { name: "Decimal table", expr: "block_sum([[0,0,0],[0,1.5,2.5]])" }
          ],
          hints: ["1: means start at index 1.", "Use a[row_slice, column_slice].", "The block is a[1:, 1:]."]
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
          solution: py`
            import matplotlib.pyplot as plt

            def sensor_plot(values):
                fig, ax = plt.subplots()
                ax.plot(range(len(values)), values)
                ax.set_xlabel("time")
                ax.set_ylabel("value")
                ax.set_title("Sensor data")
                return ax
          `,
          tests: [
            { name: "One line", expr: "len(sensor_plot([2,5,4]).lines)" },
            { name: "Y values", expr: "list(sensor_plot([2,5,4]).lines[0].get_ydata())" },
            { name: "X label", expr: "sensor_plot([1,2]).get_xlabel()" },
            { name: "Y label", expr: "sensor_plot([1,2]).get_ylabel()" },
            { name: "Title", expr: "sensor_plot([1,2]).get_title()" }
          ],
          hints: ["Use fig, ax = plt.subplots().", "Use ax.plot(x, y).", "Set labels and title with ax.set_... methods."]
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
          solution: py`
            def parse_sensor_row(text):
                parts = text.strip().split(",")
                if len(parts) != 2:
                    return None
                try:
                    time = float(parts[0])
                    temperature = float(parts[1])
                except ValueError:
                    return None
                if temperature < -50 or temperature > 80:
                    return None
                return (time, temperature)
          `,
          tests: [
            { name: "Valid row", expr: "parse_sensor_row('0,21.5')" },
            { name: "Bad format", expr: "parse_sensor_row('0,21.5,extra')" },
            { name: "Bad number", expr: "parse_sensor_row('one,21.5')" },
            { name: "Too hot", expr: "parse_sensor_row('2,100')" },
            { name: "Boundary", expr: "parse_sensor_row('3,-50')" }
          ],
          hints: ["Split with comma.", "Check exactly two parts.", "Use try/except around float().", "Then check the temperature range."]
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
          solution: py`
            def clean_sensor_lines(lines):
                good = []
                bad = []
                for original in lines:
                    parts = original.strip().split(",")
                    if len(parts) != 2:
                        bad.append((original, "format"))
                        continue
                    try:
                        time = float(parts[0])
                        temperature = float(parts[1])
                    except ValueError:
                        bad.append((original, "number"))
                        continue
                    if temperature < -50 or temperature > 80:
                        bad.append((original, "range"))
                        continue
                    good.append((time, temperature))
                return (good, bad)
          `,
          tests: [
            { name: "All valid", expr: "clean_sensor_lines(['0,20','1,21'])" },
            { name: "Three errors", expr: "clean_sensor_lines(['bad','x,20','2,100','3,22'])" },
            { name: "Empty", expr: "clean_sensor_lines([])" }
          ],
          hints: ["Check format, then numbers, then range.", "Use continue after recording a bad row.", "Keep the original bad line and a short reason."]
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
          solution: py`
            import numpy as np

            def sensor_summary(rows):
                if not rows:
                    return (0, None, None, None)
                a = np.array(rows, dtype=float)
                temp = a[:, 1]
                return (len(rows), float(temp.mean()), float(temp.min()), float(temp.max()))
          `,
          tests: [
            { name: "Three rows", expr: "sensor_summary([(0,20),(1,22),(2,24)])" },
            { name: "Negative temperature", expr: "sensor_summary([(0,-5),(1,5)])" },
            { name: "Empty", expr: "sensor_summary([])" }
          ],
          hints: ["Check the empty case first.", "Temperature is column 1: a[:, 1].", "Use mean(), min() and max()."]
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
          solution: py`
            import numpy as np
            import matplotlib.pyplot as plt

            def plot_sensor_rows(rows):
                a = np.array(rows, dtype=float)
                fig, ax = plt.subplots()
                ax.plot(a[:, 0], a[:, 1])
                ax.set_xlabel("time")
                ax.set_ylabel("temperature")
                ax.set_title("Sensor log")
                return ax
          `,
          tests: [
            { name: "One line", expr: "len(plot_sensor_rows([(0,20),(1,21)]).lines)" },
            { name: "X data", expr: "list(plot_sensor_rows([(0,20),(2,25)]).lines[0].get_xdata())" },
            { name: "Y data", expr: "list(plot_sensor_rows([(0,20),(2,25)]).lines[0].get_ydata())" },
            { name: "Labels", expr: "(plot_sensor_rows([(0,20)]).get_xlabel(), plot_sensor_rows([(0,20)]).get_ylabel())" }
          ],
          hints: ["Convert rows to a 2D float array.", "Time is a[:, 0]. Temperature is a[:, 1].", "Use ax.plot(time, temperature)."]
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
          solution: py`
            import numpy as np

            def sensor_report(filename):
                good = []
                bad = 0
                with open(filename) as f:
                    for line in f:
                        parts = line.strip().split(",")
                        if len(parts) != 2:
                            bad += 1
                            continue
                        try:
                            time = float(parts[0])
                            temperature = float(parts[1])
                        except ValueError:
                            bad += 1
                            continue
                        if temperature < -50 or temperature > 80:
                            bad += 1
                            continue
                        good.append((time, temperature))

                if not good:
                    return {"count": 0, "bad": bad, "mean": None, "min": None, "max": None}

                a = np.array(good, dtype=float)
                temp = a[:, 1]
                return {
                    "count": len(good),
                    "bad": bad,
                    "mean": float(temp.mean()),
                    "min": float(temp.min()),
                    "max": float(temp.max())
                }
          `,
          tests: [
            { name: "Clean file", expr: "sensor_report('clean.csv')" },
            { name: "Mixed file", expr: "sensor_report('mixed.csv')" },
            { name: "Empty file", expr: "sensor_report('empty.csv')" }
          ],
          hints: ["Read and check each row.", "Count every rejected row.", "Keep valid (time, temperature) rows.", "Use NumPy column 1 for the statistics."]
        }
      ]
    });
  }

  // Simple-English pass for international students.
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
      if (m.type === "code") m.story = "Solve this Python task. Read the instructions below.";
      else if (m.type === "quiz") m.story = "Read the code and choose the correct answer.";
      else if (m.type === "bot") m.story = "Write code to guide the robot.";
      else if (m.type === "parsons") m.story = "Put the code lines in the correct order.";
      if (m.task) m.task = simplify(m.task);
      if (m.hints) m.hints = m.hints.map(simplify);
      if (m.explain) {
        m.explain.q = simplify(m.explain.q);
        m.explain.why = simplify(m.explain.why);
      }
    }
  }

  for (const q of PQC.bank) {
    if (q.q) q.q = simplify(q.q);
    if (q.why) q.why = simplify(q.why);
  }
  for (const b of PQC.bugs || []) {
    b.story = "Find and fix the Python error.";
    if (b.symptom) b.symptom = simplify(b.symptom);
    if (b.why) b.why = simplify(b.why);
  }
})();