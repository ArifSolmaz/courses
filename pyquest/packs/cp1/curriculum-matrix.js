(() => {
  "use strict";

  // Authoritative 14-Week CP1 Curriculum Coverage Matrix
  // Matches CP1_Syllabus.html & course_manifest.json (ZERO answers or secrets).

  const deepFreeze = (obj) => {
    if (obj && typeof obj === "object" && !Object.isFrozen(obj)) {
      Object.freeze(obj);
      for (const k of Object.keys(obj)) deepFreeze(obj[k]);
    }
    return obj;
  };

  const COURSE_OUTCOMES = [
    "Decompose a real-world problem into sequential algorithmic steps and translate them into Python code.",
    "Use variables, data types, operators, and formatted output to represent and display data.",
    "Apply conditionals (if/elif/else) and loops (for, while) to control program flow and handle repetitive tasks.",
    "Recognize and apply common programming patterns (accumulator, search, min/max, counter) to solve problems.",
    "Organize and process collections of data using lists, dictionaries, tuples, and string operations.",
    "Define, document, and compose functions to build modular, reusable solutions.",
    "Handle errors gracefully with try/except and read/write persistent data with file I/O.",
    "Summarize a table of measurements with NumPy and present it with a matplotlib plot.",
    "Complete a capstone project that integrates all course concepts into a working data-processing application."
  ];

  const DEFAULT_MASTERY_CRITERIA = {
    minDistinctItems: 4,
    minFormats: 2,
    requireSubstantive: true
  };

  const DEFAULT_ACTIVITY_TYPES = ["predict", "bug", "code", "decompose", "parsons", "concept"];

  const WEEKS = [
    {
      week: 1,
      topicId: "w01_vars",
      title: "Colab Setup, Variables & Data Types",
      shortTitle: "Variables & Types",
      worldId: "w1",
      worldName: "Python Village",
      prereqs: [],
      skills: ["vars", "notebooks", "io"],
      outcomes: [
        "Understand what Python is and why it is widely used",
        "Navigate Google Colab and work with notebook cells",
        "Use the print() function to display output",
        "Write meaningful comments in your code",
        "Create and use variables to store data",
        "Identify and work with basic data types (int, float, str, bool)",
        "Perform arithmetic operations and understand operator precedence",
        "Recognize and fix common beginner errors"
      ],
      courseOutcomeNums: [1, 2],
      engineeringFocus: "Describe a wheel's travel",
      patterns: ["input-process-output", "variable-reassignment", "notebook-cell-order"],
      lessons: [
        "What is Python?",
        "Google Colab / Notebook Environment",
        "The print() Function",
        "Comments",
        "Variables",
        "Data Types",
        "Basic Arithmetic",
        "Common Errors"
      ],
      examWeight: 6,
      coreSyllabus: true,
      midterm: true,
      finalExam: true,
      masteryCriteria: { ...DEFAULT_MASTERY_CRITERIA },
      activityTypes: [...DEFAULT_ACTIVITY_TYPES]
    },
    {
      week: 2,
      topicId: "w02_ops",
      title: "Operators, F-Strings & Type Conversion",
      shortTitle: "Operators & F-Strings",
      worldId: "w2",
      worldName: "Expression Workshop",
      prereqs: ["w01_vars"],
      skills: ["types_ops", "io", "vars"],
      outcomes: [
        "Use all arithmetic operators confidently, including // and %",
        "Compare values using comparison operators",
        "Use assignment operators (+=, -=, etc.) for concise code",
        "Understand and apply operator precedence rules",
        "Convert between data types using int(), float(), str(), bool()",
        "Get user input with the input() function",
        "Format output clearly using f-strings",
        "Perform common string operations"
      ],
      courseOutcomeNums: [1, 2],
      engineeringFocus: "Report a measurement clearly",
      patterns: ["quotient-remainder", "type-conversion", "formatted-reporting", "unit-scaling"],
      lessons: [
        "Review — Variables & Types",
        "Arithmetic Operators in Depth",
        "Comparison Operators",
        "Assignment Operators",
        "Operator Precedence",
        "Type Conversion",
        "User Input",
        "F-Strings (Formatted String Literals)",
        "String Operations"
      ],
      examWeight: 7,
      coreSyllabus: true,
      midterm: true,
      finalExam: true,
      masteryCriteria: { ...DEFAULT_MASTERY_CRITERIA },
      activityTypes: [...DEFAULT_ACTIVITY_TYPES]
    },
    {
      week: 3,
      topicId: "w03_cond",
      title: "Conditionals & Decision Making",
      shortTitle: "Conditionals",
      worldId: "w3",
      worldName: "Logic Forest",
      prereqs: ["w02_ops"],
      skills: ["cond", "types_ops"],
      outcomes: [
        "Understand and use Boolean expressions (True / False)",
        "Write if, if/else, and if/elif/else statements",
        "Combine conditions with logical operators (and, or, not)",
        "Use chained comparisons like 0 <= x < 100",
        "Handle nested conditionals and know when to flatten them",
        "Validate user input with common patterns",
        "Avoid common pitfalls such as = vs == and unreachable branches"
      ],
      courseOutcomeNums: [1, 3],
      engineeringFocus: "Turn an operating rule into a decision",
      patterns: ["threshold-classification", "range-validate", "guard-clause", "multi-band-decision"],
      lessons: [
        "Review of Weeks 1–2",
        "Boolean Expressions",
        "The if Statement",
        "if/else — Two-Way Decisions",
        "if/elif/else — Multi-Way Decisions",
        "Logical Operators — and, or, not",
        "Chained Comparisons",
        "Nested Conditionals",
        "Input Validation Patterns",
        "Common Pitfalls"
      ],
      examWeight: 8,
      coreSyllabus: true,
      midterm: true,
      finalExam: true,
      masteryCriteria: { ...DEFAULT_MASTERY_CRITERIA },
      activityTypes: [...DEFAULT_ACTIVITY_TYPES]
    },
    {
      week: 4,
      topicId: "w04_for",
      title: "for Loops & range — Repetition",
      shortTitle: "for Loops & range",
      worldId: "w4",
      worldName: "Loop Canyon",
      prereqs: ["w03_cond"],
      skills: ["for", "loops_control"],
      outcomes: [
        "Understand why loops are essential in programming",
        "Write for loops to repeat actions",
        "Use the range() function with 1, 2, and 3 arguments",
        "Iterate through strings character by character",
        "Apply accumulator patterns (sum, count, product)",
        "Combine loops with if statements for filtering",
        "Create nested loops for 2D patterns",
        "Recognize and avoid off-by-one errors"
      ],
      courseOutcomeNums: [1, 3, 4],
      engineeringFocus: "Observe a signal over time",
      patterns: ["accumulator", "counter", "filter", "nested-traversal", "stepping-range"],
      lessons: [
        "Why Loops?",
        "The for Loop",
        "The range() Function",
        "Looping Through Strings",
        "Accumulator Patterns",
        "Loop with if — Filtering",
        "Nested Loops",
        "Common Loop Patterns",
        "Off-by-One Errors"
      ],
      examWeight: 8,
      coreSyllabus: true,
      midterm: true,
      finalExam: true,
      masteryCriteria: { ...DEFAULT_MASTERY_CRITERIA },
      activityTypes: [...DEFAULT_ACTIVITY_TYPES]
    },
    {
      week: 5,
      topicId: "w05_while",
      title: "while Loops, break & continue",
      shortTitle: "while, break & continue",
      worldId: "w5",
      worldName: "Sentinel Ridge",
      prereqs: ["w04_for"],
      skills: ["while", "loops_control"],
      outcomes: [
        "Understand the difference between for loops and while loops",
        "Write while loops for condition-controlled repetition",
        "Recognize and avoid infinite loops",
        "Use break to exit a loop early",
        "Use continue to skip an iteration",
        "Apply common loop patterns: sentinel value, counter-controlled, and flag-controlled loops",
        "Use input() for interactive programs",
        "Debug common while loop mistakes"
      ],
      courseOutcomeNums: [1, 3, 4],
      engineeringFocus: "Give a search a stopping rule",
      patterns: ["sentinel", "flag-controlled", "convergence", "early-exit-search", "skip-invalid"],
      lessons: [
        "Review — for Loops",
        "The while Loop",
        "while Loop Examples",
        "Infinite Loops",
        "The break Statement",
        "The continue Statement",
        "Loop Patterns",
        "Simulating User Input",
        "Common Mistakes"
      ],
      examWeight: 8,
      coreSyllabus: true,
      midterm: true,
      finalExam: true,
      masteryCriteria: { ...DEFAULT_MASTERY_CRITERIA },
      activityTypes: [...DEFAULT_ACTIVITY_TYPES]
    },
    {
      week: 6,
      topicId: "w06_lists",
      title: "Lists & Accumulator Patterns",
      shortTitle: "Lists & Accumulators",
      worldId: "w6",
      worldName: "List Kingdom",
      prereqs: ["w04_for", "w05_while"],
      skills: ["list", "for", "efficiency"],
      outcomes: [
        "Store a sequence of readings in a list and read its length",
        "Select one reading with a positive or negative index",
        "Select a range of readings with a slice",
        "Change, add and remove readings, and say what each method returns",
        "Visit every reading with for and enumerate()",
        "Apply the sum, count, average and min/max accumulator patterns",
        "Search, filter and transform a list with a loop or a list comprehension",
        "Explain the difference between an alias and a copy of a list"
      ],
      courseOutcomeNums: [1, 4, 5],
      engineeringFocus: "Keep the original observations",
      patterns: ["accumulator", "counter", "search", "min-max", "filter", "transform", "sliding-window", "copy-vs-alias"],
      lessons: [
        "What is a List?",
        "Indexing and Negative Indexing",
        "Slicing",
        "Changing, Adding and Removing",
        "Iterating with for and enumerate()",
        "Accumulator Patterns",
        "Search, Filter and Transform",
        "Aliasing versus Copy"
      ],
      examWeight: 9,
      coreSyllabus: true,
      midterm: true,
      finalExam: true,
      masteryCriteria: { ...DEFAULT_MASTERY_CRITERIA },
      activityTypes: [...DEFAULT_ACTIVITY_TYPES]
    },
    {
      week: 7,
      topicId: "w07_dicts",
      title: "Dictionaries & Tuples",
      shortTitle: "Dictionaries & Tuples",
      worldId: "w7",
      worldName: "Dictionary Dungeon",
      prereqs: ["w06_lists"],
      skills: ["dict", "tuple"],
      outcomes: [
        "Explain when a name (key) is a better way to find a value than a position (index)",
        "Create a dictionary and read a value with d[key] or d.get(key, default)",
        "Predict when a lookup raises KeyError and avoid it with in",
        "Add, update and delete entries, knowing that insertion order is kept",
        "Loop over keys, values and (key, value) pairs, and count items with a dictionary",
        "Group readings into a dictionary of lists and read a nested record",
        "Use tuples as fixed records, unpack them, and use them as dictionary keys",
        "Choose between a list, a dictionary and a tuple for a given engineering dataset"
      ],
      courseOutcomeNums: [1, 4, 5],
      engineeringFocus: "Look a reading up by name",
      patterns: ["key-lookup", "frequency-tally", "grouping", "dict-merge", "tuple-unpacking", "sparse-grid"],
      lessons: [
        "Why a Key?",
        "Creating and Reading a Dictionary",
        "Adding, Updating and Deleting Entries",
        "Iterating Over a Dictionary",
        "Grouping Data",
        "Tuples: Fixed Records",
        "Choosing List, Dictionary or Tuple"
      ],
      examWeight: 8,
      coreSyllabus: true,
      midterm: true,
      finalExam: true,
      masteryCriteria: { ...DEFAULT_MASTERY_CRITERIA },
      activityTypes: [...DEFAULT_ACTIVITY_TYPES]
    },
    {
      week: 8,
      topicId: "w08_strings",
      title: "String Processing",
      shortTitle: "String Processing",
      worldId: "w8",
      worldName: "String Island",
      prereqs: ["w06_lists"],
      skills: ["str", "list"],
      outcomes: [
        "Use common string methods to manipulate text",
        "Split strings into lists and join lists into strings",
        "Iterate over strings character by character",
        "Search within strings and count occurrences",
        "Use f-strings for advanced formatting",
        "Parse structured text such as CSV-like data",
        "Build strings cleanly using concatenation and join",
        "Apply string processing to practical problems like log parsing"
      ],
      courseOutcomeNums: [1, 5],
      engineeringFocus: "Read a device message",
      patterns: ["normalize-text", "split-join", "parse-record", "search", "traversal"],
      lessons: [
        "Review — Strings Basics",
        "String Methods",
        "split() and join()",
        "String Iteration",
        "String Searching",
        "String Formatting Review",
        "Parsing Structured Text",
        "Building Strings",
        "Practical Examples"
      ],
      examWeight: 8,
      coreSyllabus: true,
      midterm: false,
      finalExam: true,
      masteryCriteria: { ...DEFAULT_MASTERY_CRITERIA },
      activityTypes: [...DEFAULT_ACTIVITY_TYPES]
    },
    {
      week: 9,
      topicId: "w09_funcs",
      title: "Functions — Basics",
      shortTitle: "Functions Basics",
      worldId: "w9",
      worldName: "Function Factory",
      prereqs: ["w06_lists", "w08_strings"],
      skills: ["func"],
      outcomes: [
        "Understand why functions are essential in programming",
        "Define and call your own functions",
        "Use parameters and arguments to pass data to functions",
        "Use the return statement to send results back from functions",
        "Use default parameters and keyword arguments",
        "Distinguish between functions that print and functions that return",
        "Write docstrings to document your functions",
        "Use common built-in functions effectively",
        "Design a modular program using multiple functions"
      ],
      courseOutcomeNums: [1, 6],
      engineeringFocus: "Convert a sensor reading into a force",
      patterns: ["pure-function", "default-parameter", "early-return", "modular-decomposition"],
      lessons: [
        "Why Functions?",
        "Defining Functions",
        "Parameters and Arguments",
        "Return Values",
        "Functions with Default Parameters",
        "Functions That Print vs Return",
        "Documenting Functions",
        "Built-in Functions Review",
        "Building a Calculator"
      ],
      examWeight: 9,
      coreSyllabus: true,
      midterm: false,
      finalExam: true,
      masteryCriteria: { ...DEFAULT_MASTERY_CRITERIA },
      activityTypes: [...DEFAULT_ACTIVITY_TYPES]
    },
    {
      week: 10,
      topicId: "w10_scope",
      title: "Scope & Mini-Library",
      shortTitle: "Scope & Mini-Library",
      worldId: "w10",
      worldName: "Module Foundry",
      prereqs: ["w09_funcs"],
      skills: ["scope", "func"],
      outcomes: [
        "Understand the difference between local and global scope",
        "Explain the lifetime of variables inside functions",
        "Use the global keyword (and know when to avoid it)",
        "Recognize and resolve variable shadowing issues",
        "Build functions that call other functions (composition)",
        "Organize code into a mini-library of reusable functions",
        "Refactor a flat script into well-structured functions"
      ],
      courseOutcomeNums: [1, 6],
      engineeringFocus: "Use the same function with two sensors",
      patterns: ["function-composition", "local-isolation", "refactor-to-helpers", "mini-library"],
      lessons: [
        "Review — Functions",
        "What is Scope?",
        "Local Scope",
        "Global Scope",
        "The global Keyword",
        "Variable Shadowing",
        "Functions Calling Functions",
        "Organizing Code — The Mini-Library Approach",
        "Refactoring — From Script to Functions",
        "Complete Mini-Library"
      ],
      examWeight: 6,
      coreSyllabus: true,
      midterm: false,
      finalExam: true,
      masteryCriteria: { ...DEFAULT_MASTERY_CRITERIA },
      activityTypes: [...DEFAULT_ACTIVITY_TYPES]
    },
    {
      week: 11,
      topicId: "w11_errors",
      title: "Error Handling",
      shortTitle: "Error Handling",
      worldId: "w11",
      worldName: "Exception Keep",
      prereqs: ["w09_funcs"],
      skills: ["exceptions", "debug"],
      outcomes: [
        "Distinguish between syntax errors, runtime errors, and logical errors",
        "Recognize common Python error types (TypeError, ValueError, IndexError, etc.)",
        "Use try/except blocks to catch and handle errors gracefully",
        "Catch specific error types with multiple except blocks",
        "Use else and finally clauses for complete error handling",
        "Implement input validation with retry patterns",
        "Use raise to create your own errors",
        "Apply defensive programming techniques to build robust functions"
      ],
      courseOutcomeNums: [1, 7],
      engineeringFocus: "Separate a missing reading from zero",
      patterns: ["validate", "try-except-fallback", "retry-until-valid", "defensive-guard"],
      lessons: [
        "What Are Errors?",
        "Common Python Errors",
        "try/except Basics",
        "Catching Specific Errors",
        "The else Clause",
        "The finally Clause",
        "Input Validation with try/except",
        "Raising Errors",
        "Defensive Programming",
        "Building Robust Functions"
      ],
      examWeight: 7,
      coreSyllabus: true,
      midterm: false,
      finalExam: true,
      masteryCriteria: { ...DEFAULT_MASTERY_CRITERIA },
      activityTypes: [...DEFAULT_ACTIVITY_TYPES]
    },
    {
      week: 12,
      topicId: "w12_files",
      title: "File I/O & CSV",
      shortTitle: "File I/O & CSV",
      worldId: "w12",
      worldName: "File Fortress",
      prereqs: ["w08_strings", "w11_errors"],
      skills: ["file", "str", "exceptions"],
      outcomes: [
        "Understand why programs need to read and write files",
        "Open, read, and close files using open() and the with statement",
        "Write data to text files using write() and writelines()",
        "Distinguish between file modes ('r', 'w', 'a', 'r+')",
        "Process text files line by line",
        "Understand the CSV (Comma-Separated Values) format",
        "Read and parse CSV data using string methods",
        "Write data in CSV format",
        "Build a practical program that reads, processes, and writes data files"
      ],
      courseOutcomeNums: [1, 5, 7],
      engineeringFocus: "Save a report someone can check",
      patterns: ["line-by-line-stream", "csv-parse-write", "context-manager", "filter-bad-rows"],
      lessons: [
        "Why File I/O?",
        "Opening and Reading Files",
        "Writing to Files",
        "File Modes",
        "Working with Text Files",
        "CSV Concept",
        "Reading CSV Manually",
        "Writing CSV",
        "Practical Example — Student Grades",
        "File Path Basics"
      ],
      examWeight: 7,
      coreSyllabus: true,
      midterm: false,
      finalExam: true,
      masteryCriteria: { ...DEFAULT_MASTERY_CRITERIA },
      activityTypes: [...DEFAULT_ACTIVITY_TYPES]
    },
    {
      week: 13,
      topicId: "w13_numpy",
      title: "Tables, NumPy & Plotting",
      shortTitle: "NumPy & Plotting",
      worldId: "w13",
      worldName: "Data Lab",
      prereqs: ["w06_lists", "w12_files"],
      skills: ["numpy", "plot", "list"],
      outcomes: [
        "Store a table of readings as a list of lists and reach one cell with grid[row][col]",
        "Create a NumPy array and read its shape and dtype",
        "Select a row, a column or a block with a[row, col] and slices",
        "Apply arithmetic and statistics to a whole array with axis=0 or axis=1",
        "Count and select readings with a Boolean mask",
        "Load numeric CSV data into an array with plain Python or np.loadtxt",
        "Draw a labelled line plot with matplotlib and save it as a PNG file",
        "Read a plot as evidence and confirm what it shows with a number"
      ],
      courseOutcomeNums: [1, 5, 8],
      engineeringFocus: "Summarise a whole table at once",
      patterns: ["2d-traversal", "vectorized-transform", "axis-reduction", "boolean-mask", "visual-evidence"],
      lessons: [
        "A table as a list of lists",
        "NumPy arrays",
        "Arithmetic on a whole array",
        "Boolean masks",
        "From a CSV file to an array",
        "Plotting with matplotlib",
        "Reading a plot"
      ],
      examWeight: 5,
      coreSyllabus: true,
      midterm: false,
      finalExam: true,
      masteryCriteria: { ...DEFAULT_MASTERY_CRITERIA },
      activityTypes: [...DEFAULT_ACTIVITY_TYPES]
    },
    {
      week: 14,
      topicId: "w14_capstone",
      title: "Integrated Sensor Log Project",
      shortTitle: "Sensor Log Project",
      worldId: "w14",
      worldName: "Sensor Control",
      prereqs: ["w07_dicts", "w10_scope", "w12_files", "w13_numpy"],
      skills: ["sensors", "file", "exceptions", "func", "list", "dict"],
      outcomes: [
        "Read a CSV file into a list of rows",
        "Validate one row with float() inside try/except and a range check",
        "Separate clean rows from bad rows and record a reason for each bad row",
        "Compute count, min, max and mean for each sensor",
        "Build a formatted text report with f-strings",
        "Write a clean CSV file and a report file, then read them back to check",
        "Join all the steps in one main() function"
      ],
      courseOutcomeNums: [1, 4, 5, 6, 7, 8, 9],
      engineeringFocus: "Bring the sensor report together",
      patterns: ["pipeline", "validate", "filter", "grouping", "min-max", "accumulator", "report-generation"],
      lessons: [
        "Project Overview",
        "Project Requirements",
        "Create Sample Data",
        "Read the Data",
        "Clean the Data",
        "Compute Statistics",
        "Generate Report",
        "Write Clean Data",
        "Write Summary Report",
        "Putting It All Together"
      ],
      examWeight: 4,
      coreSyllabus: true,
      midterm: false,
      finalExam: true,
      masteryCriteria: { ...DEFAULT_MASTERY_CRITERIA },
      activityTypes: [...DEFAULT_ACTIVITY_TYPES]
    }
  ];

  // Guided 9-stage Week 14 Sensor Log Project sequence
  const SENSOR_PROJECT_STAGES = [
    {
      stage: 1,
      id: "sp-01-inspect",
      slug: "inspect",
      title: "Inspect Raw Sensor Data",
      summary: "Check headers, column count, delimiters, and sample CSV rows before parsing.",
      week: 14,
      topicId: "w14_capstone",
      skills: ["sensors", "str", "list"]
    },
    {
      stage: 2,
      id: "sp-02-read",
      slug: "read",
      title: "Read Sensor CSV Lines",
      summary: "Open the log file with a context manager, skip headers/blanks, and collect raw rows.",
      week: 14,
      topicId: "w14_capstone",
      skills: ["sensors", "file", "list"]
    },
    {
      stage: 3,
      id: "sp-03-parse",
      slug: "parse",
      title: "Parse Structured Fields",
      summary: "Split each CSV line cleanly into timestamp, sensor identifier, and value text.",
      week: 14,
      topicId: "w14_capstone",
      skills: ["sensors", "str", "tuple"]
    },
    {
      stage: 4,
      id: "sp-04-validate",
      slug: "validate",
      title: "Validate Numeric & Physical Bounds",
      summary: "Convert values safely using try/except and enforce valid engineering sensor ranges.",
      week: 14,
      topicId: "w14_capstone",
      skills: ["sensors", "exceptions", "cond"]
    },
    {
      stage: 5,
      id: "sp-05-handle-invalid",
      slug: "handle-invalid",
      title: "Handle & Log Invalid Rows",
      summary: "Partition clean records from malformed or out-of-range rows and track rejection reasons.",
      week: 14,
      topicId: "w14_capstone",
      skills: ["sensors", "exceptions", "list", "dict"]
    },
    {
      stage: 6,
      id: "sp-06-summaries",
      slug: "summaries",
      title: "Compute Per-Sensor Summaries",
      summary: "Group clean readings by sensor ID and calculate counts, totals, and averages.",
      week: 14,
      topicId: "w14_capstone",
      skills: ["sensors", "dict", "list"]
    },
    {
      stage: 7,
      id: "sp-07-minmax",
      slug: "minmax",
      title: "Find Min, Max & Peak Timestamps",
      summary: "Locate minimum and maximum measurements per sensor along with peak occurrence times.",
      week: 14,
      topicId: "w14_capstone",
      skills: ["sensors", "list", "dict", "tuple"]
    },
    {
      stage: 8,
      id: "sp-08-functions",
      slug: "functions",
      title: "Organize Pipeline into Functions",
      summary: "Compose clean helper functions with local scope and explicit return values.",
      week: 14,
      topicId: "w14_capstone",
      skills: ["sensors", "func", "scope"]
    },
    {
      stage: 9,
      id: "sp-09-report",
      slug: "report",
      title: "Generate & Write Final Report",
      summary: "Assemble a formatted engineering summary report and persist clean data and findings.",
      week: 14,
      topicId: "w14_capstone",
      skills: ["sensors", "file", "func", "dict"]
    }
  ];

  // Maps legacy 11-world IDs (index.html / curriculum-expansion.js) to primary official CP1 week (1..14)
  const EXISTING_WORLD_TO_WEEK = {
    w1: 1,
    w2: 3,
    w3: 4,
    w4: 9,
    w5: 8,
    w6: 6,
    w7: 7,
    w8: 12,
    w9: 14,
    w10: 13,
    w11: 14,
    1: 1,
    2: 3,
    3: 4,
    4: 9,
    5: 8,
    6: 6,
    7: 7,
    8: 12,
    9: 14,
    10: 13,
    11: 14
  };

  // Full span of official weeks represented by each legacy world
  const EXISTING_WORLD_WEEKS = {
    w1: [1, 2],
    w2: [3],
    w3: [4, 5],
    w4: [9, 10],
    w5: [8],
    w6: [6],
    w7: [7],
    w8: [11, 12],
    w9: [14],
    w10: [13],
    w11: [14]
  };

  // Precise week overrides for legacy items whose primary skill belongs to a second week in a merged legacy world
  const LEGACY_ITEM_WEEK_OVERRIDES = {
    // Legacy w1 items that focus on Week 2 (operators, f-strings, conversion)
    "q-div-mod": 2,
    "q-str-times": 2,
    "q-order-ops": 2,
    "q-convert": 2,
    "q-fstring": 2,
    "w1-thermo": 2,
    "w1-simit": 2,
    "b-concat-number": 2,
    // Legacy w3 items that focus on Week 5 (while, break, continue)
    "q-while-halve": 5,
    "q-break": 5,
    "q-continue": 5,
    "q-while-never": 5,
    "b-infinite": 5,
    "w3-countdown": 5,
    "w3-toll": 5,
    "p-countdown": 5,
    "bot-canyon-run": 5,
    "bot-guards": 5,
    // Legacy w4 items that focus on Week 10 (scope & composition)
    "q-scope": 10,
    "q-compose": 10,
    "w4-scope": 10,
    "w4-global-counter": 10,
    // Legacy w8 items that focus on Week 11 (error handling)
    "q-try-flow": 11,
    "q-safe-divide": 11,
    "q-wrong-except": 11,
    "q-raise": 11,
    "w8-safe": 11,
    "b-two-bugs": 11
  };

  const DIFFICULTY_LEVELS = {
    basic: { key: "basic", diff: 1, label: "Basic", targetPct: 30 },
    intermediate: { key: "intermediate", diff: 2, label: "Intermediate", targetPct: 45 },
    challenging: { key: "challenging", diff: 3, label: "Challenging", targetPct: 20 },
    stretch: { key: "stretch", diff: 4, label: "Stretch", targetPct: 5 }
  };

  const COGNITIVE_LEVELS = [
    "recall",
    "comprehension",
    "prediction",
    "trace",
    "diagnosis",
    "modification",
    "construction",
    "decomposition",
    "transfer",
    "integration"
  ];

  const SKILLS = [
    { id: "vars", name: "Variables", group: "Foundations", week: 1 },
    { id: "notebooks", name: "Notebooks", group: "Foundations", week: 1 },
    { id: "io", name: "Input / Output", group: "Foundations", week: 1 },
    { id: "types_ops", name: "Types & Operators", group: "Foundations", week: 2 },
    { id: "cond", name: "Conditionals", group: "Control Flow", week: 3 },
    { id: "for", name: "for Loops", group: "Loops", week: 4 },
    { id: "while", name: "while Loops", group: "Loops", week: 5 },
    { id: "loops_control", name: "Loop Control", group: "Loops", week: 5 },
    { id: "list", name: "Lists", group: "Collections", week: 6 },
    { id: "efficiency", name: "Efficiency", group: "Patterns", week: 6 },
    { id: "dict", name: "Dictionaries", group: "Collections", week: 7 },
    { id: "tuple", name: "Tuples", group: "Collections", week: 7 },
    { id: "str", name: "Strings", group: "Collections", week: 8 },
    { id: "func", name: "Functions", group: "Modularity", week: 9 },
    { id: "scope", name: "Scope", group: "Modularity", week: 10 },
    { id: "exceptions", name: "Exceptions", group: "Reliability", week: 11 },
    { id: "debug", name: "Debugging", group: "Reliability", week: 11 },
    { id: "file", name: "Files & CSV", group: "Data", week: 12 },
    { id: "numpy", name: "NumPy", group: "Data", week: 13 },
    { id: "plot", name: "Plotting", group: "Data", week: 13 },
    { id: "sensors", name: "Sensor Pipeline", group: "Capstone", week: 14 }
  ];

  const BY_WEEK = {};
  const BY_TOPIC = {};
  const BY_WORLD = {};
  for (const entry of WEEKS) {
    BY_WEEK[entry.week] = entry;
    BY_TOPIC[entry.topicId] = entry;
    BY_WORLD[entry.worldId] = entry;
  }

  const getWeek = (n) => BY_WEEK[Number(n)] || null;
  const getTopic = (topicId) => BY_TOPIC[topicId] || null;

  const resolveItemWeek = (item) => {
    if (!item || typeof item !== "object") return 1;
    if (typeof item.week === "number" && BY_WEEK[item.week]) return item.week;
    if (item.topicId && BY_TOPIC[item.topicId]) return BY_TOPIC[item.topicId].week;
    if (item.id && LEGACY_ITEM_WEEK_OVERRIDES[item.id]) return LEGACY_ITEM_WEEK_OVERRIDES[item.id];
    if (item.worldId && EXISTING_WORLD_TO_WEEK[item.worldId]) return EXISTING_WORLD_TO_WEEK[item.worldId];
    if (typeof item.w === "number" && EXISTING_WORLD_TO_WEEK[item.w]) return EXISTING_WORLD_TO_WEEK[item.w];
    const skills = Array.isArray(item.skills) ? item.skills : [];
    for (const sk of skills) {
      const found = SKILLS.find((s) => s.id === sk);
      if (found) return found.week;
    }
    return 1;
  };

  const resolveTopicId = (item) => {
    if (item && item.topicId && BY_TOPIC[item.topicId]) return item.topicId;
    const wk = resolveItemWeek(item);
    return (BY_WEEK[wk] && BY_WEEK[wk].topicId) || "w01_vars";
  };

  const MATRIX = deepFreeze({
    VERSION: "2026-cp1-14w",
    COURSE: "CP1",
    COURSE_TITLE: "Computer Programming I",
    COURSE_OUTCOMES,
    WEEKS,
    BY_WEEK,
    BY_TOPIC,
    BY_WORLD,
    SENSOR_PROJECT_STAGES,
    EXISTING_WORLD_TO_WEEK,
    EXISTING_WORLD_WEEKS,
    LEGACY_ITEM_WEEK_OVERRIDES,
    DIFFICULTY_LEVELS,
    COGNITIVE_LEVELS,
    SKILLS,
    getWeek,
    getTopic,
    resolveItemWeek,
    resolveTopicId
  });

  const packData = globalThis.__PQ_PACK_DATA__ || (globalThis.__PQ_PACK_DATA__ = {});
  packData.cp1 = packData.cp1 || {};
  packData.cp1.matrix = MATRIX;
})();
