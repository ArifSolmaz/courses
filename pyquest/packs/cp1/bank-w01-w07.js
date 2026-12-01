(() => {
  "use strict";

  // CP1 Weeks 1-7 Public Question Bank (215 items — ZERO answers, solutions, or hidden tests!)
  const deepFreeze = (obj) => {
    if (obj && typeof obj === "object" && !Object.isFrozen(obj)) {
      Object.freeze(obj);
      for (const k of Object.keys(obj)) deepFreeze(obj[k]);
    }
    return obj;
  };

  const DATA = {
  "bank": [
    {
      "id": "q-w01-colab-order",
      "kind": "predict",
      "w": 1,
      "week": 1,
      "topicId": "w01_vars",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "prediction",
      "skills": [
        "notebooks",
        "vars"
      ],
      "examTag": "midterm",
      "q": "In Google Colab, you run Cell 2 BEFORE Cell 1, then run Cell 1, then run Cell 3. What does Cell 3 print?",
      "code": "# Cell 2 (run 1st)\nrpm = 1200\n# Cell 1 (run 2nd)\nrpm = 1500\n# Cell 3 (run 3rd)\nprint(rpm + 100)\n",
      "options": [
        "NameError",
        "1300",
        "1600",
        "1200"
      ],
      "hints": [
        "In a notebook, execution order matters more than top-to-bottom layout on the screen.",
        "Trace the value stored in rpm after the first cell runs, then after the second cell runs."
      ]
    },
    {
      "id": "q-w01-type-names",
      "kind": "predict",
      "w": 1,
      "week": 1,
      "topicId": "w01_vars",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "recall",
      "skills": [
        "vars"
      ],
      "examTag": "midterm",
      "q": "What is printed when you inspect these three telemetry values?",
      "code": "code = \"S7\"\nvolts = 12.0\nactive = True\nprint(type(code).__name__, type(volts).__name__, type(active).__name__)\n",
      "options": [
        "str float bool",
        "str float str",
        "char float bool",
        "str int bool"
      ],
      "hints": [
        "Check whether 12.0 has a decimal point: in Python, any literal with a decimal point is a float.",
        "True without quotation marks is a Boolean value, not text."
      ]
    },
    {
      "id": "q-w01-comment-skip",
      "kind": "predict",
      "w": 1,
      "week": 1,
      "topicId": "w01_vars",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "comprehension",
      "skills": [
        "vars",
        "io"
      ],
      "examTag": "midterm",
      "q": "What does this calibration snippet print?",
      "code": "gain = 4\n# gain = gain + 10\ngain = gain * 3  # scale up\nprint(gain)\n",
      "options": [
        "4",
        "12",
        "14",
        "42"
      ],
      "hints": [
        "Python completely ignores anything from a # symbol to the end of that line.",
        "Follow only the uncommented assignment statements."
      ]
    },
    {
      "id": "q-w01-wheel-travel",
      "kind": "predict",
      "w": 1,
      "week": 1,
      "topicId": "w01_vars",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "trace",
      "skills": [
        "vars",
        "io"
      ],
      "examTag": "midterm",
      "q": "A robot wheel rotates 5 times. What does this script print?",
      "code": "diameter_cm = 10\npi = 3.14\nturns = 5\ndistance = diameter_cm * pi * turns\nprint(distance)\n",
      "options": [
        "157.0",
        "157",
        "50.0",
        "31.4"
      ],
      "hints": [
        "Multiplying an int by a float produces a float result.",
        "Compute diameter_cm * pi first, then multiply by turns."
      ]
    },
    {
      "id": "q-w01-independent-copy",
      "kind": "predict",
      "w": 1,
      "week": 1,
      "topicId": "w01_vars",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "trace",
      "skills": [
        "vars"
      ],
      "examTag": "midterm",
      "q": "What does this sensor baseline trace print?",
      "code": "base_temp = 22\ncurrent_temp = base_temp\nbase_temp = 30\ncurrent_temp = current_temp + 3\nprint(base_temp, current_temp)\n",
      "options": [
        "30 33",
        "25 30",
        "22 25",
        "30 25"
      ],
      "hints": [
        "Numbers are immutable values: setting one variable equal to another does not create a live formula link.",
        "Keep a small two-column trace table for base_temp and current_temp line by line."
      ]
    },
    {
      "id": "q-w01-name-error",
      "kind": "exception",
      "w": 1,
      "week": 1,
      "topicId": "w01_vars",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "diagnosis",
      "skills": [
        "vars",
        "notebooks"
      ],
      "examTag": "midterm",
      "q": "You run this single cell in a fresh Colab runtime. What happens?",
      "code": "voltage = 5.0\nprint(voltag * 2)\n",
      "options": [
        "TypeError",
        "NameError",
        "10.0",
        "SyntaxError"
      ],
      "hints": [
        "Compare the exact spelling of the variable on line 1 and line 2.",
        "What runtime error does Python raise when it encounters an undefined variable name?"
      ]
    },
    {
      "id": "q-w01-bool-vs-str",
      "kind": "predict",
      "w": 1,
      "week": 1,
      "topicId": "w01_vars",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "comprehension",
      "skills": [
        "vars"
      ],
      "examTag": "midterm",
      "q": "What does this flag check print?",
      "code": "alarm = \"False\"\nis_ready = False\nprint(type(alarm) == type(is_ready), alarm == is_ready)\n",
      "options": [
        "False True",
        "True True",
        "True False",
        "False False"
      ],
      "hints": [
        "Notice the quotation marks around the first value but not the second.",
        "Are str and bool the same type in Python?"
      ]
    },
    {
      "id": "q-w01-print-end-sep",
      "kind": "predict",
      "w": 1,
      "week": 1,
      "topicId": "w01_vars",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "prediction",
      "skills": [
        "io"
      ],
      "examTag": "midterm",
      "q": "What exact output does this telemetry header produce?",
      "code": "print(\"CH1\", \"CH2\", sep=\"|\", end=\" => \")\nprint(24, \"C\", sep=\"\")\n",
      "options": [
        "CH1|CH2 => 24C",
        "CH1|CH2 => 24 C",
        "CH1|CH2\n24C",
        "CH1 | CH2 => 24 C"
      ],
      "hints": [
        "sep controls what goes between arguments in one print() call; end controls what appears at the very end instead of a newline.",
        "Check whether there is any space between 24 and C when sep is the empty string."
      ]
    },
    {
      "id": "q-w01-str-plus-int",
      "kind": "exception",
      "w": 1,
      "week": 1,
      "topicId": "w01_vars",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "diagnosis",
      "skills": [
        "vars",
        "io"
      ],
      "examTag": "midterm",
      "q": "What happens when this label builder runs?",
      "code": "unit = \"RPM\"\nspeed = 900\nprint(speed + \" \" + unit)\n",
      "options": [
        "SyntaxError",
        "TypeError",
        "ValueError",
        "900 RPM"
      ],
      "hints": [
        "Look at the data types on both sides of the first + operator.",
        "Does Python automatically convert integers to strings during + concatenation?"
      ]
    },
    {
      "id": "q-w01-swap-temp",
      "kind": "detective",
      "w": 1,
      "week": 1,
      "topicId": "w01_vars",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "comprehension",
      "skills": [
        "vars"
      ],
      "examTag": "midterm",
      "q": "After these three lines run on any initial numeric values of left_rpm and right_rpm, what has happened?",
      "code": "hold = left_rpm\nleft_rpm = right_rpm\nright_rpm = hold\n",
      "options": [
        "Both left_rpm and right_rpm now equal the original left_rpm",
        "The values of left_rpm and right_rpm have been swapped",
        "Both left_rpm and right_rpm now equal the original right_rpm",
        "left_rpm becomes 0 and right_rpm keeps its value"
      ],
      "hints": [
        "Try concrete numbers such as left_rpm = 10 and right_rpm = 25 and trace each line.",
        "Why is the temporary variable hold created on line 1?"
      ],
      "demo": {
        "pre": "left_rpm = 10\nright_rpm = 25\n",
        "post": "print(left_rpm, right_rpm)\n"
      }
    },
    {
      "id": "q-w01-pattern-ipo",
      "kind": "pattern",
      "w": 1,
      "week": 1,
      "topicId": "w01_vars",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "comprehension",
      "skills": [
        "vars",
        "io"
      ],
      "examTag": "midterm",
      "q": "An engineer wants a script that stores voltage and resistance, computes current = voltage / resistance, and displays the answer. Which foundational CP1 pattern is this?",
      "code": "voltage = 12.0\nresistance = 4.0\ncurrent = voltage / resistance\nprint(current)\n",
      "options": [
        "Dictionary frequency tally",
        "Nested 2D grid traversal",
        "Sentinel-controlled while loop",
        "Input -> Process -> Output (sequential computation)"
      ],
      "hints": [
        "Check whether the script repeats actions, makes branches, or executes straight through from top to bottom.",
        "Identify the three distinct stages in the 4-line program."
      ]
    },
    {
      "id": "q-w01-colab-stale-var",
      "kind": "concept",
      "w": 1,
      "week": 1,
      "topicId": "w01_vars",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "transfer",
      "skills": [
        "notebooks",
        "vars"
      ],
      "examTag": "final",
      "q": "In a Colab notebook, Cell A sets `offset = 5` and Cell B prints `reading + offset`. You delete Cell A from the notebook without restarting the runtime, then run Cell B again (`reading = 10`). What happens?",
      "code": "# Cell A was executed earlier and then deleted:\n# offset = 5\n\n# Cell B (run now):\nreading = 10\nprint(reading + offset)\n",
      "options": [
        "It still prints 15 because offset stays in kernel memory until restart",
        "Colab automatically re-runs all cells from scratch",
        "It resets offset to 0 and prints 10",
        "It immediately raises NameError because Cell A was deleted"
      ],
      "hints": [
        "Think about the difference between the notebook editor on screen and the running Python kernel in memory.",
        "Deleting a cell does not automatically erase variables already bound in the live session."
      ],
      "demo": {
        "pre": "offset = 5\n",
        "post": ""
      }
    },
    {
      "id": "q-w02-floor-mod-packets",
      "kind": "predict",
      "w": 2,
      "week": 2,
      "topicId": "w02_ops",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "prediction",
      "skills": [
        "types_ops"
      ],
      "examTag": "midterm",
      "q": "A telemetry buffer holds 53 bytes packed into 8-byte frames. What is printed?",
      "code": "total_bytes = 53\nfull_frames = total_bytes // 8\nleftover = total_bytes % 8\nprint(full_frames, leftover)\n",
      "options": [
        "6 5",
        "6.625 5",
        "7 3",
        "6 3"
      ],
      "hints": [
        "// computes integer quotient (how many full groups of 8 fit into 53).",
        "% computes the remainder left after taking out those full groups."
      ]
    },
    {
      "id": "q-w02-precedence-power",
      "kind": "predict",
      "w": 2,
      "week": 2,
      "topicId": "w02_ops",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "prediction",
      "skills": [
        "types_ops"
      ],
      "examTag": "midterm",
      "q": "What does this power expression print?",
      "code": "a = 2 * 3 ** 2\nb = -3 ** 2\nprint(a, b)\n",
      "options": [
        "18 9",
        "36 9",
        "36 -9",
        "18 -9"
      ],
      "hints": [
        "Check Python's operator precedence: ** runs before multiplication and before a leading unary minus.",
        "Compare (-3) ** 2 with -3 ** 2 carefully."
      ]
    },
    {
      "id": "q-w02-int-vs-round",
      "kind": "predict",
      "w": 2,
      "week": 2,
      "topicId": "w02_ops",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "prediction",
      "skills": [
        "types_ops"
      ],
      "examTag": "midterm",
      "q": "What does this sensor truncation vs rounding check print?",
      "code": "v = 4.86\nprint(int(v), round(v), round(v, 1))\n",
      "options": [
        "4 5 4.8",
        "5 5 4.9",
        "4 4 4.8",
        "4 5 4.9"
      ],
      "hints": [
        "int() drops the decimal part without rounding up.",
        "round(x) rounds to an integer; round(x, 1) rounds to 1 decimal place."
      ]
    },
    {
      "id": "q-w02-fstring-format",
      "kind": "predict",
      "w": 2,
      "week": 2,
      "topicId": "w02_ops",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "prediction",
      "skills": [
        "types_ops",
        "io"
      ],
      "examTag": "midterm",
      "q": "What exact line does this f-string print?",
      "code": "sensor = \"T1\"\ntemp = 23.456\nprint(f\"{sensor}: {temp:.1f} C\")\n",
      "options": [
        "T1: 23.456 C",
        "T1: 23.4 C",
        "sensor: 23.5 C",
        "T1: 23.5 C"
      ],
      "hints": [
        "Look at the :.1f format specifier inside the braces.",
        "Does :.1f truncate or round the second decimal digit?"
      ]
    },
    {
      "id": "q-w02-compound-assign",
      "kind": "predict",
      "w": 2,
      "week": 2,
      "topicId": "w02_ops",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "trace",
      "skills": [
        "types_ops",
        "vars"
      ],
      "examTag": "midterm",
      "q": "Trace the compound assignment operators. What is printed?",
      "code": "load = 10\nload += 5\nload *= 2\nload //= 4\nprint(load)\n",
      "options": [
        "7.5",
        "8",
        "10",
        "7"
      ],
      "hints": [
        "Update load step by step after each compound assignment.",
        "Remember //= performs floor division, keeping an integer result."
      ]
    },
    {
      "id": "q-w02-int-float-str-err",
      "kind": "exception",
      "w": 2,
      "week": 2,
      "topicId": "w02_ops",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "diagnosis",
      "skills": [
        "types_ops",
        "io"
      ],
      "examTag": "midterm",
      "q": "The user enters \"12.5\". What happens when this code runs?",
      "code": "raw = input()\nn = int(raw)\nprint(n)\n",
      "options": [
        "12",
        "TypeError",
        "ValueError",
        "12.5"
      ],
      "hints": [
        "int(12.5) works on a float, but what happens when int() receives the STRING '12.5'?",
        "Passing a string in the wrong format to int() raises which built-in error?"
      ],
      "stdin": "12.5\n"
    },
    {
      "id": "q-w02-true-div-type",
      "kind": "predict",
      "w": 2,
      "week": 2,
      "topicId": "w02_ops",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "comprehension",
      "skills": [
        "types_ops"
      ],
      "examTag": "midterm",
      "q": "What does this division check print?",
      "code": "a = 12 / 3\nb = 12 // 3\nprint(a, type(a).__name__, b, type(b).__name__)\n",
      "options": [
        "4.0 float 4.0 float",
        "4 int 4.0 float",
        "4.0 float 4 int",
        "4 int 4 int"
      ],
      "hints": [
        "Check the return type of single slash / in Python 3, even when there is no remainder.",
        "Compare 12 / 3 with 12 // 3."
      ]
    },
    {
      "id": "q-w02-str-concat-vs-add",
      "kind": "predict",
      "w": 2,
      "week": 2,
      "topicId": "w02_ops",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "prediction",
      "skills": [
        "types_ops",
        "io"
      ],
      "examTag": "midterm",
      "q": "The user enters 4 then 7. What does this snippet print?",
      "code": "x = input()\ny = input()\nprint(x + y, int(x) + int(y))\n",
      "options": [
        "11 11",
        "4 7 11",
        "47 11",
        "47 47"
      ],
      "hints": [
        "Remember what data type input() always returns.",
        "What does + do on two strings versus two integers?"
      ],
      "stdin": "4\n7\n"
    },
    {
      "id": "q-w02-bool-conversion",
      "kind": "predict",
      "w": 2,
      "week": 2,
      "topicId": "w02_ops",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "comprehension",
      "skills": [
        "types_ops"
      ],
      "examTag": "midterm",
      "q": "What does bool() return for these four values?",
      "code": "print(bool(0), bool(-3), bool(\"\"), bool(\"0\"))\n",
      "options": [
        "False False False False",
        "False True False True",
        "True True False True",
        "False True False False"
      ],
      "hints": [
        "Look closely at \"0\": is it the number zero, or a 1-character string?",
        "Which numbers and strings evaluate to False under bool()?"
      ]
    },
    {
      "id": "q-w02-seconds-breakdown",
      "kind": "detective",
      "w": 2,
      "week": 2,
      "topicId": "w02_ops",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "comprehension",
      "skills": [
        "types_ops"
      ],
      "examTag": "midterm",
      "q": "If `total_sec` is an elapsed duration in seconds (e.g. 3725), what do `h`, `m`, and `s` represent?",
      "code": "h = total_sec // 3600\nrem = total_sec % 3600\nm = rem // 60\ns = rem % 60\n",
      "options": [
        "Whole hours, remaining whole minutes, and leftover seconds",
        "Whole minutes, remaining seconds, and milliseconds",
        "Decimal hours, total minutes, and total seconds",
        "Days, hours, and minutes"
      ],
      "hints": [
        "Test the four lines with total_sec = 3725 (which is 3600 + 120 + 5).",
        "Notice how rem holds everything left after removing full 3600-second hours."
      ],
      "demo": {
        "pre": "total_sec = 3725\n",
        "post": "print(h, m, s)\n"
      }
    },
    {
      "id": "q-w02-neg-floor-mod",
      "kind": "predict",
      "w": 2,
      "week": 2,
      "topicId": "w02_ops",
      "difficulty": "stretch",
      "diff": 4,
      "cognitive": "prediction",
      "skills": [
        "types_ops"
      ],
      "examTag": "final",
      "q": "A rotary encoder steps backward past zero. What does Python print for negative floor division and modulo?",
      "code": "print(-7 // 3, -7 % 3)\n",
      "options": [
        "-3 2",
        "-2 1",
        "-2 -1",
        "-3 -2"
      ],
      "hints": [
        "Python floor division rounds down toward -infinity, not toward zero.",
        "Check the identity a == (a // b) * b + (a % b) with b = 3."
      ]
    },
    {
      "id": "q-w02-pattern-unit-conv",
      "kind": "pattern",
      "w": 2,
      "week": 2,
      "topicId": "w02_ops",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "comprehension",
      "skills": [
        "types_ops",
        "io"
      ],
      "examTag": "midterm",
      "q": "You need to split 5000 seconds into hours, minutes, and seconds for a motor run-time log. Which operator pair is the standard pattern?",
      "code": "# Split total_sec into hours, minutes, seconds\n# using quotient and remainder\ntotal_sec = 5000\nprint(total_sec // 3600, (total_sec % 3600) // 60, total_sec % 60)\n",
      "options": [
        "Chained comparison and Boolean negation",
        "Exponentiation (**) and string repetition (*)",
        "Floor division (//) and modulo (%) quotient-remainder decomposition",
        "Float division (/) and list slicing ([:])"
      ],
      "hints": [
        "Think about which two operators give whole groups and leftover units.",
        "Look at how 3600 and 60 divide total_sec in the snippet."
      ]
    },
    {
      "id": "q-w02-fstring-align",
      "kind": "predict",
      "w": 2,
      "week": 2,
      "topicId": "w02_ops",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "trace",
      "skills": [
        "types_ops",
        "io"
      ],
      "examTag": "final",
      "q": "What exact text is printed by this formatted table row (shown inside square brackets)?",
      "code": "val = 7.5\nprint(f\"[{val:6.2f}]\")\n",
      "options": [
        "[007.50]",
        "[  7.50]",
        "[7.50  ]",
        "[ 7.50]"
      ],
      "hints": [
        "Count how many characters '7.50' takes, including the decimal point.",
        "Numbers are right-aligned by default in f-string width fields."
      ]
    },
    {
      "id": "q-w03-elif-order-motor",
      "kind": "predict",
      "w": 3,
      "week": 3,
      "topicId": "w03_cond",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "prediction",
      "skills": [
        "cond"
      ],
      "examTag": "midterm",
      "q": "What does this motor temperature check print for `temp = 95`?",
      "code": "temp = 95\nif temp >= 60:\n    print(\"WARM\")\nelif temp >= 90:\n    print(\"HOT\")\nelse:\n    print(\"COOL\")\n",
      "options": [
        "WARM\nHOT",
        "COOL",
        "WARM",
        "HOT"
      ],
      "hints": [
        "In an if/elif/else chain, Python runs at most ONE branch: the first condition that is True.",
        "Check the very first condition with temp = 95."
      ]
    },
    {
      "id": "q-w03-chained-tolerance",
      "kind": "predict",
      "w": 3,
      "week": 3,
      "topicId": "w03_cond",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "prediction",
      "skills": [
        "cond",
        "types_ops"
      ],
      "examTag": "midterm",
      "q": "A shaft diameter must lie between 9.8 and 10.2 mm inclusive. What is printed?",
      "code": "d = 10.2\nprint(9.8 <= d <= 10.2, 9.8 < d < 10.2)\n",
      "options": [
        "True True",
        "True False",
        "False True",
        "False False"
      ],
      "hints": [
        "Check the boundary value d = 10.2 against <= versus strict <.",
        "A chained comparison a <= d <= b means (a <= d) and (d <= b)."
      ]
    },
    {
      "id": "q-w03-or-english-trap",
      "kind": "predict",
      "w": 3,
      "week": 3,
      "topicId": "w03_cond",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "diagnosis",
      "skills": [
        "cond"
      ],
      "examTag": "midterm",
      "q": "What does this buggy status check print when `status = \"OK\"`?",
      "code": "status = \"OK\"\nif status == \"WARN\" or \"ERR\":\n    print(\"ALERT\")\nelse:\n    print(\"CLEAR\")\n",
      "options": [
        "ALERT",
        "ERR",
        "CLEAR",
        "TypeError"
      ],
      "hints": [
        "Look at what is on the right side of `or`: is it a comparison, or just the string literal \"ERR\"?",
        "In Python, any non-empty string has a Boolean value of True."
      ]
    },
    {
      "id": "q-w03-logic-precedence",
      "kind": "predict",
      "w": 3,
      "week": 3,
      "topicId": "w03_cond",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "prediction",
      "skills": [
        "cond"
      ],
      "examTag": "midterm",
      "q": "Evaluate the Boolean expression without parentheses. What is printed?",
      "code": "over_temp = False\nover_volt = True\nmanual_override = True\nprint(manual_override or over_temp and not over_volt)\n",
      "options": [
        "True",
        "None",
        "SyntaxError",
        "False"
      ],
      "hints": [
        "Remember logical operator precedence: `not` binds tightest, then `and`, then `or`.",
        "Evaluate `not over_volt`, then `and`, then `or`."
      ]
    },
    {
      "id": "q-w03-short-circuit-zero",
      "kind": "predict",
      "w": 3,
      "week": 3,
      "topicId": "w03_cond",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "comprehension",
      "skills": [
        "cond",
        "types_ops"
      ],
      "examTag": "midterm",
      "q": "What happens when `count = 0` in this safe average guard?",
      "code": "total = 45\ncount = 0\nif count > 0 and total / count >= 10:\n    print(\"HIGH\")\nelse:\n    print(\"NO DATA\")\n",
      "options": [
        "ZeroDivisionError",
        "HIGH",
        "NO DATA",
        "False"
      ],
      "hints": [
        "When the left side of `and` is False, does Python still evaluate the right side?",
        "Trace the `if` condition from left to right when count is 0."
      ]
    },
    {
      "id": "q-w03-separate-ifs",
      "kind": "predict",
      "w": 3,
      "week": 3,
      "topicId": "w03_cond",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "trace",
      "skills": [
        "cond"
      ],
      "examTag": "midterm",
      "q": "What does this dual-alarm check print when `rpm = 3500`?",
      "code": "rpm = 3500\nif rpm > 2000:\n    print(\"FAST\")\nif rpm > 3000:\n    print(\"LIMIT\")\n",
      "options": [
        "FAST",
        "Nothing",
        "FAST\nLIMIT",
        "LIMIT"
      ],
      "hints": [
        "Notice the second statement is `if`, not `elif`.",
        "Evaluate each `if` statement independently for rpm = 3500."
      ]
    },
    {
      "id": "q-w03-nested-flatten",
      "kind": "predict",
      "w": 3,
      "week": 3,
      "topicId": "w03_cond",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "trace",
      "skills": [
        "cond"
      ],
      "examTag": "midterm",
      "q": "What does this battery safety interlock print?",
      "code": "soc = 18\ncharging = False\nif soc < 20:\n    if charging:\n        print(\"RECOVERING\")\n    else:\n        print(\"LOW BATTERY\")\nelse:\n    print(\"OK\")\n",
      "options": [
        "LOW BATTERY",
        "Nothing",
        "RECOVERING",
        "OK"
      ],
      "hints": [
        "Check the outer condition first (soc < 20).",
        "Follow the indentation to see which else belongs to which if."
      ]
    },
    {
      "id": "q-w03-assign-in-cond",
      "kind": "exception",
      "w": 3,
      "week": 3,
      "topicId": "w03_cond",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "diagnosis",
      "skills": [
        "cond"
      ],
      "examTag": "midterm",
      "q": "What happens when Python tries to run this sensor check?",
      "code": "mode = 1\nif mode = 1:\n    print(\"AUTO\")\n",
      "options": [
        "NameError",
        "TypeError",
        "SyntaxError",
        "AUTO"
      ],
      "hints": [
        "Look closely at the operator between mode and 1 on line 2.",
        "What error happens before the program even starts when syntax is invalid?"
      ]
    },
    {
      "id": "q-w03-de-morgan",
      "kind": "concept",
      "w": 3,
      "week": 3,
      "topicId": "w03_cond",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "transfer",
      "skills": [
        "cond"
      ],
      "examTag": "final",
      "q": "Which expression is ALWAYS logically equivalent to `not (temp > 80 or pressure > 50)` for all numbers?",
      "code": "temp = 70\npressure = 40\nsafe = not (temp > 80 or pressure > 50)\nprint(safe)\n",
      "options": [
        "temp >= 80 and pressure >= 50",
        "temp <= 80 or pressure <= 50",
        "temp < 80 and pressure < 50",
        "temp <= 80 and pressure <= 50"
      ],
      "hints": [
        "Negating an `or` turns it into an `and` (De Morgan's law).",
        "Check the exact boundary temp = 80: is `not (80 > 80)` True or False?"
      ]
    },
    {
      "id": "q-w03-detective-clamp",
      "kind": "detective",
      "w": 3,
      "week": 3,
      "topicId": "w03_cond",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "comprehension",
      "skills": [
        "cond"
      ],
      "examTag": "midterm",
      "q": "For any numeric value of `pwm`, what does this conditional block do?",
      "code": "if pwm < 0:\n    pwm = 0\nelif pwm > 255:\n    pwm = 255\n",
      "options": [
        "Swaps 0 and 255",
        "Clamps pwm into the valid range 0 to 255 inclusive",
        "Sets pwm to 255 whenever it is positive",
        "Rejects all numbers between 0 and 255"
      ],
      "hints": [
        "Test three cases: pwm = -10, pwm = 120, and pwm = 300.",
        "What happens when pwm is already between 0 and 255?"
      ],
      "demo": {
        "pre": "pwm = 300\n",
        "post": "print(pwm)\n"
      }
    },
    {
      "id": "q-w03-pattern-validation",
      "kind": "pattern",
      "w": 3,
      "week": 3,
      "topicId": "w03_cond",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "comprehension",
      "skills": [
        "cond"
      ],
      "examTag": "midterm",
      "q": "A calibration script must reject any percentage below 0 or above 100 before computing power output. Which pattern fits best?",
      "code": "pct = -5\nif not (0 <= pct <= 100):\n    print(\"INVALID\")\nelse:\n    print(\"VALID\")\n",
      "options": [
        "Accumulator loop summing all entries",
        "Input validation with a range check before processing",
        "List slicing to drop warm-up rows",
        "Dictionary key inversion"
      ],
      "hints": [
        "Notice the check runs once on a single input value before any formula runs.",
        "What is the goal of testing 0 <= pct <= 100?"
      ]
    },
    {
      "id": "q-w03-in-membership",
      "kind": "predict",
      "w": 3,
      "week": 3,
      "topicId": "w03_cond",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "prediction",
      "skills": [
        "cond"
      ],
      "examTag": "midterm",
      "q": "What does this clean status-code check print?",
      "code": "code = \"WARN\"\nif code in (\"WARN\", \"ERR\"):\n    print(\"LOG\")\nelse:\n    print(\"SKIP\")\n",
      "options": [
        "False",
        "SKIP",
        "TypeError",
        "LOG"
      ],
      "hints": [
        "The `in` operator tests membership in a tuple or list.",
        "Is \"WARN\" equal to one of the elements in (\"WARN\", \"ERR\")?"
      ]
    },
    {
      "id": "q-w03-boundary-soc",
      "kind": "predict",
      "w": 3,
      "week": 3,
      "topicId": "w03_cond",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "trace",
      "skills": [
        "cond"
      ],
      "examTag": "midterm",
      "q": "A battery controller classifies State of Charge (`soc = 80`). What does it print?",
      "code": "soc = 80\nif soc >= 80:\n    band = \"FULL\"\nelif soc >= 50:\n    band = \"MID\"\nelif soc >= 20:\n    band = \"LOW\"\nelse:\n    band = \"CRIT\"\nprint(band)\n",
      "options": [
        "MID",
        "FULL",
        "LOW",
        "CRIT"
      ],
      "hints": [
        "Check the first condition carefully: is 80 >= 80 True or False?",
        "Because the thresholds go from largest to smallest, only the first matching band runs."
      ]
    },
    {
      "id": "q-w04-range-three-args",
      "kind": "predict",
      "w": 4,
      "week": 4,
      "topicId": "w04_for",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "prediction",
      "skills": [
        "for"
      ],
      "examTag": "midterm",
      "q": "A logger samples every 5 seconds. What numbers does this loop print?",
      "code": "for t in range(5, 25, 5):\n    print(t, end=' ')\n",
      "options": [
        "5 10 15 20 25",
        "0 5 10 15 20",
        "5 10 15 20",
        "5 15 25"
      ],
      "hints": [
        "Remember range(start, stop, step) stops strictly before `stop`.",
        "List each value starting at 5 and adding 5 until you reach or pass 25."
      ]
    },
    {
      "id": "q-w04-range-countdown",
      "kind": "predict",
      "w": 4,
      "week": 4,
      "topicId": "w04_for",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "prediction",
      "skills": [
        "for"
      ],
      "examTag": "midterm",
      "q": "What does this launch countdown loop print?",
      "code": "for s in range(4, 0, -1):\n    print(s, end='-')\nprint('GO')\n",
      "options": [
        "4-3-2-1-0-GO",
        "GO",
        "4-3-2-1-GO",
        "4-3-2-GO"
      ],
      "hints": [
        "With a negative step, range counts downward and stops just BEFORE the stop argument 0.",
        "Each print inside the loop ends with '-' instead of a newline."
      ]
    },
    {
      "id": "q-w04-empty-range",
      "kind": "predict",
      "w": 4,
      "week": 4,
      "topicId": "w04_for",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "prediction",
      "skills": [
        "for"
      ],
      "examTag": "midterm",
      "q": "What does this loop print when start > stop without a negative step?",
      "code": "count = 0\nfor k in range(5, 1):\n    count += 1\nprint(count)\n",
      "options": [
        "5",
        "4",
        "0",
        "ValueError"
      ],
      "hints": [
        "What is the default step of range(start, stop) when no third argument is given?",
        "Can counting upward by +1 from 5 ever stay below 1?"
      ]
    },
    {
      "id": "q-w04-string-char-count",
      "kind": "predict",
      "w": 4,
      "week": 4,
      "topicId": "w04_for",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "trace",
      "skills": [
        "for"
      ],
      "examTag": "midterm",
      "q": "How many hyphens are counted in this part serial number?",
      "code": "serial = \"MTR-402-B-9\"\nhyphens = 0\nfor ch in serial:\n    if ch == \"-\":\n        hyphens += 1\nprint(hyphens)\n",
      "options": [
        "3",
        "11",
        "4",
        "2"
      ],
      "hints": [
        "A for loop over a string visits each character from left to right.",
        "Count how many times ch equals '-' in 'MTR-402-B-9'."
      ]
    },
    {
      "id": "q-w04-product-accumulator",
      "kind": "predict",
      "w": 4,
      "week": 4,
      "topicId": "w04_for",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "trace",
      "skills": [
        "for"
      ],
      "examTag": "midterm",
      "q": "Trace this product accumulator. What is printed?",
      "code": "prod = 1\nfor n in range(1, 5):\n    prod *= n\nprint(prod)\n",
      "options": [
        "10",
        "120",
        "24",
        "0"
      ],
      "hints": [
        "Check the last number produced by range(1, 5): is 5 included?",
        "Multiply prod step by step for each value of n."
      ]
    },
    {
      "id": "q-w04-acc-reset-trap",
      "kind": "predict",
      "w": 4,
      "week": 4,
      "topicId": "w04_for",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "diagnosis",
      "skills": [
        "for"
      ],
      "examTag": "midterm",
      "q": "Someone placed `total = 0` inside the loop. What does this code actually print?",
      "code": "for x in [10, 20, 30]:\n    total = 0\n    total += x\nprint(total)\n",
      "options": [
        "60",
        "0",
        "10",
        "30"
      ],
      "hints": [
        "Look at the indentation of `total = 0`: does it run once before the loop or on every pass?",
        "Trace total during the final iteration when x is 30."
      ]
    },
    {
      "id": "q-w04-filter-odd-sum",
      "kind": "predict",
      "w": 4,
      "week": 4,
      "topicId": "w04_for",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "trace",
      "skills": [
        "for",
        "cond"
      ],
      "examTag": "midterm",
      "q": "What is the sum of filtered odd indices printed here?",
      "code": "total = 0\nfor i in range(1, 8):\n    if i % 2 == 1:\n        total += i\nprint(total)\n",
      "options": [
        "25",
        "28",
        "12",
        "16"
      ],
      "hints": [
        "List every number from range(1, 8) first.",
        "Keep only the numbers where i % 2 == 1, then add them."
      ]
    },
    {
      "id": "q-w04-nested-grid-count",
      "kind": "predict",
      "w": 4,
      "week": 4,
      "topicId": "w04_for",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "trace",
      "skills": [
        "for",
        "loops_control"
      ],
      "examTag": "midterm",
      "q": "A test rig scans rows and columns of a sensor plate. How many cells are scanned?",
      "code": "cells = 0\nfor r in range(3):\n    for c in range(4):\n        cells += 1\nprint(cells)\n",
      "options": [
        "7",
        "9",
        "12",
        "16"
      ],
      "hints": [
        "How many times does the inner loop execute for a single iteration of the outer loop?",
        "Multiply outer count by inner count."
      ]
    },
    {
      "id": "q-w04-nested-triangle",
      "kind": "predict",
      "w": 4,
      "week": 4,
      "topicId": "w04_for",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "trace",
      "skills": [
        "for",
        "loops_control"
      ],
      "examTag": "midterm",
      "q": "Trace this triangular nested loop. What does it print?",
      "code": "s = 0\nfor i in range(1, 4):\n    for j in range(i, 4):\n        s += 1\nprint(s)\n",
      "options": [
        "3",
        "6",
        "9",
        "10"
      ],
      "hints": [
        "Write out the exact j values for i = 1, then i = 2, then i = 3.",
        "Add the number of inner iterations across all three outer values."
      ]
    },
    {
      "id": "q-w04-range-float-err",
      "kind": "exception",
      "w": 4,
      "week": 4,
      "topicId": "w04_for",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "diagnosis",
      "skills": [
        "for",
        "types_ops"
      ],
      "examTag": "midterm",
      "q": "An engineer tries to step time by 0.5 seconds using `range()`. What happens?",
      "code": "for t in range(0, 5, 0.5):\n    print(t)\n",
      "options": [
        "0 0.5 1.0",
        "SyntaxError",
        "TypeError",
        "ValueError"
      ],
      "hints": [
        "Check the data type of the third argument (0.5) passed to range().",
        "Which exception does Python raise when a built-in function receives an argument of the wrong type?"
      ]
    },
    {
      "id": "q-w04-detective-divisors",
      "kind": "detective",
      "w": 4,
      "week": 4,
      "topicId": "w04_for",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "comprehension",
      "skills": [
        "for",
        "cond"
      ],
      "examTag": "midterm",
      "q": "For any positive integer `n`, what is stored in `hits` when this loop finishes?",
      "code": "hits = 0\nfor d in range(1, n + 1):\n    if n % d == 0:\n        hits += 1\n",
      "options": [
        "The sum of all divisors of n",
        "The number of even numbers up to n",
        "The largest divisor of n",
        "The number of positive divisors of n"
      ],
      "hints": [
        "Try n = 6: which values of d from 1 to 6 satisfy 6 % d == 0?",
        "Notice hits increases by 1 (not by d) whenever the condition holds."
      ],
      "demo": {
        "pre": "n = 12\n",
        "post": "print(hits)\n"
      }
    },
    {
      "id": "q-w04-pattern-accumulator",
      "kind": "pattern",
      "w": 4,
      "week": 4,
      "topicId": "w04_for",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "comprehension",
      "skills": [
        "for"
      ],
      "examTag": "midterm",
      "q": "You must compute total watt-hours over 24 hourly readings using a `for` loop. Which programming pattern are you implementing?",
      "code": "total_wh = 0\nfor hr in range(1, 5):\n    total_wh += hr * 10\nprint(total_wh)\n",
      "options": [
        "Dictionary grouping pattern",
        "Input validation guard clause",
        "Sum accumulator pattern (initialize to 0 before loop, add inside)",
        "Sentinel-controlled while loop"
      ],
      "hints": [
        "Notice total_wh starts at 0 before the loop and grows on every iteration.",
        "Which CP1 pattern builds a running total across iterations?"
      ]
    },
    {
      "id": "q-w04-loop-var-after",
      "kind": "concept",
      "w": 4,
      "week": 4,
      "topicId": "w04_for",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "transfer",
      "skills": [
        "for",
        "vars"
      ],
      "examTag": "final",
      "q": "What does `print(step)` display right after this `for` loop completes?",
      "code": "for step in range(2, 10, 3):\n    pass\nprint(step)\n",
      "options": [
        "11",
        "8",
        "10",
        "NameError"
      ],
      "hints": [
        "List all values produced by range(2, 10, 3).",
        "In Python, a for-loop variable remains defined after the loop with its final assigned value."
      ]
    },
    {
      "id": "q-w05-while-double",
      "kind": "predict",
      "w": 5,
      "week": 5,
      "topicId": "w05_while",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "trace",
      "skills": [
        "while"
      ],
      "examTag": "midterm",
      "q": "A signal amplifier doubles a weak pulse until it reaches at least 20 mV. What is printed?",
      "code": "mv = 3\nsteps = 0\nwhile mv < 20:\n    mv *= 2\n    steps += 1\nprint(steps, mv)\n",
      "options": [
        "4 48",
        "3 24",
        "2 12",
        "3 12"
      ],
      "hints": [
        "Make a trace table with columns `steps` and `mv` after each pass.",
        "Check `mv < 20` right after mv reaches 24."
      ]
    },
    {
      "id": "q-w05-while-break-spike",
      "kind": "predict",
      "w": 5,
      "week": 5,
      "topicId": "w05_while",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "trace",
      "skills": [
        "while",
        "loops_control"
      ],
      "examTag": "midterm",
      "q": "A safety monitor halts as soon as a reading exceeds 100. What is printed?",
      "code": "readings = [40, 75, 110, 60, 50]\nchecked = 0\nfor r in readings:\n    if r > 100:\n        break\n    checked += 1\nprint(checked)\n",
      "options": [
        "3",
        "5",
        "2",
        "4"
      ],
      "hints": [
        "Does `break` skip just the current item, or exit the entire loop immediately?",
        "Check whether `checked += 1` runs on the iteration when r == 110."
      ]
    },
    {
      "id": "q-w05-continue-noise",
      "kind": "predict",
      "w": 5,
      "week": 5,
      "topicId": "w05_while",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "trace",
      "skills": [
        "while",
        "loops_control"
      ],
      "examTag": "midterm",
      "q": "Negative dropouts are ignored while summing positive readings. What is printed?",
      "code": "vals = [10, -5, 20, -2, 15]\ntotal = 0\nfor v in vals:\n    if v < 0:\n        continue\n    total += v\nprint(total)\n",
      "options": [
        "10",
        "30",
        "38",
        "45"
      ],
      "hints": [
        "Unlike `break`, `continue` jumps to the next iteration without leaving the loop.",
        "Add only the values that do NOT trigger `v < 0`."
      ]
    },
    {
      "id": "q-w05-digit-sum-trace",
      "kind": "predict",
      "w": 5,
      "week": 5,
      "topicId": "w05_while",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "trace",
      "skills": [
        "while",
        "types_ops"
      ],
      "examTag": "midterm",
      "q": "Trace this base-10 digit extraction loop. What is printed?",
      "code": "n = 407\ns = 0\nwhile n > 0:\n    s += n % 10\n    n //= 10\nprint(s)\n",
      "options": [
        "11",
        "3",
        "407",
        "47"
      ],
      "hints": [
        "`n % 10` extracts the rightmost digit; `n //= 10` removes that rightmost digit.",
        "Trace n and s through all three passes until n becomes 0."
      ]
    },
    {
      "id": "q-w05-sentinel-input",
      "kind": "predict",
      "w": 5,
      "week": 5,
      "topicId": "w05_while",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "trace",
      "skills": [
        "while",
        "io"
      ],
      "examTag": "midterm",
      "q": "The user enters `12`, `8`, `-1`, `50` on separate lines. What does this sentinel loop print?",
      "code": "total = 0\nval = int(input())\nwhile val != -1:\n    total += val\n    val = int(input())\nprint(total)\n",
      "options": [
        "70",
        "19",
        "69",
        "20"
      ],
      "hints": [
        "The sentinel value -1 marks the end of valid input and must not be added to total.",
        "Check when the while condition is tested relative to `total += val`."
      ],
      "stdin": "12\n8\n-1\n50\n"
    },
    {
      "id": "q-w05-continue-infinite-concept",
      "kind": "concept",
      "w": 5,
      "week": 5,
      "topicId": "w05_while",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "diagnosis",
      "skills": [
        "while",
        "loops_control"
      ],
      "examTag": "midterm",
      "q": "Why does the following `while` loop run forever instead of finishing?",
      "code": "i = 0\nwhile i < 5:\n    if i == 2:\n        continue\n    print(i)\n    i += 1\n",
      "options": [
        "Because print(i) resets i back to 0",
        "Because i starts at 0 instead of 1",
        "Because while loops cannot contain if statements",
        "When i reaches 2, continue jumps past i += 1 so i stays 2 forever"
      ],
      "hints": [
        "Trace what happens on the exact pass when i equals 2.",
        "Does `i += 1` ever execute after `continue`?"
      ]
    },
    {
      "id": "q-w05-flag-controlled",
      "kind": "predict",
      "w": 5,
      "week": 5,
      "topicId": "w05_while",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "trace",
      "skills": [
        "while",
        "cond"
      ],
      "examTag": "midterm",
      "q": "A calibration loop uses a Boolean flag. What does it print?",
      "code": "found = False\nx = 7\nwhile not found:\n    if x % 5 == 0:\n        found = True\n    else:\n        x += 4\nprint(x)\n",
      "options": [
        "20",
        "11",
        "10",
        "15"
      ],
      "hints": [
        "Start with x = 7 and add 4 each time x is not divisible by 5.",
        "Stop as soon as x % 5 == 0 sets found = True."
      ]
    },
    {
      "id": "q-w05-nested-break-scope",
      "kind": "predict",
      "w": 5,
      "week": 5,
      "topicId": "w05_while",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "trace",
      "skills": [
        "while",
        "loops_control"
      ],
      "examTag": "final",
      "q": "Which loop does `break` exit inside a nested loop? Predict the output.",
      "code": "hits = 0\nfor a in range(3):\n    for b in range(5):\n        if b == 2:\n            break\n        hits += 1\nprint(hits)\n",
      "options": [
        "9",
        "2",
        "15",
        "6"
      ],
      "hints": [
        "Does `break` stop both loops or only the innermost loop containing it?",
        "Count how many times hits += 1 runs for a single value of a."
      ]
    },
    {
      "id": "q-w05-capacitor-steps",
      "kind": "predict",
      "w": 5,
      "week": 5,
      "topicId": "w05_while",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "trace",
      "skills": [
        "while"
      ],
      "examTag": "midterm",
      "q": "A simplified RC step moves voltage halfway toward 100 V each tick. How many ticks until `v >= 90`?",
      "code": "v = 0.0\nticks = 0\nwhile v < 90:\n    v = v + (100 - v) / 2\n    ticks += 1\nprint(ticks)\n",
      "options": [
        "3",
        "4",
        "2",
        "5"
      ],
      "hints": [
        "Compute v after tick 1, tick 2, tick 3, and tick 4.",
        "Check 87.5 < 90 carefully before deciding whether a 4th tick runs."
      ]
    },
    {
      "id": "q-w05-detective-reverse-int",
      "kind": "detective",
      "w": 5,
      "week": 5,
      "topicId": "w05_while",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "comprehension",
      "skills": [
        "while",
        "types_ops"
      ],
      "examTag": "midterm",
      "q": "For any positive integer `num` without trailing zeros (e.g. 1234), what does `rev` hold at the end?",
      "code": "rev = 0\nwhile num > 0:\n    rev = rev * 10 + (num % 10)\n    num //= 10\n",
      "options": [
        "The original value of num unchanged",
        "The sum of all digits of num",
        "The integer formed by reversing the digits of num",
        "The number of digits in num multiplied by 10"
      ],
      "hints": [
        "Trace the loop with num = 123 step by step.",
        "Watch what `rev * 10 + digit` does to the digits accumulated so far."
      ],
      "demo": {
        "pre": "num = 1234\n",
        "post": "print(rev)\n"
      }
    },
    {
      "id": "q-w05-pattern-for-vs-while",
      "kind": "pattern",
      "w": 5,
      "week": 5,
      "topicId": "w05_while",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "comprehension",
      "skills": [
        "while",
        "for"
      ],
      "examTag": "midterm",
      "q": "A controller must keep polling a pressure sensor until two consecutive readings differ by less than 0.1 bar (unknown number of steps). Which loop pattern fits best?",
      "code": "prev = 10.0\ncurr = 4.0\nsteps = 0\nwhile abs(curr - prev) >= 0.1:\n    prev = curr\n    curr = (curr + 10.0) / 2\n    steps += 1\nprint(steps)\n",
      "options": [
        "Condition-controlled while loop (convergence stopping rule)",
        "Fixed-count for loop with range(10)",
        "Dictionary key-value merge",
        "One-shot if/elif/else without a loop"
      ],
      "hints": [
        "Do we know ahead of time how many samples it will take to stabilize?",
        "Match unknown-iteration stopping rules to the right loop construct."
      ]
    },
    {
      "id": "q-w05-while-else-break",
      "kind": "predict",
      "w": 5,
      "week": 5,
      "topicId": "w05_while",
      "difficulty": "stretch",
      "diff": 4,
      "cognitive": "prediction",
      "skills": [
        "while",
        "loops_control"
      ],
      "examTag": "final",
      "q": "A prime test uses Python's `while ... else` clause. What is printed for `n = 9`?",
      "code": "n = 9\nd = 2\nwhile d * d <= n:\n    if n % d == 0:\n        print(\"DIV\", d)\n        break\n    d += 1\nelse:\n    print(\"PRIME\")\n",
      "options": [
        "DIV 2",
        "PRIME",
        "DIV 3\nPRIME",
        "DIV 3"
      ],
      "hints": [
        "In Python, a loop's `else` clause runs ONLY if the loop finished normally without hitting `break`.",
        "Check d = 2 and d = 3 for n = 9."
      ]
    },
    {
      "id": "q-w06-neg-index-slice",
      "kind": "predict",
      "w": 6,
      "week": 6,
      "topicId": "w06_lists",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "prediction",
      "skills": [
        "list"
      ],
      "examTag": "midterm",
      "q": "A thermal logger stores 5 readings. What does this indexing and slicing print?",
      "code": "temps = [20, 22, 25, 29, 31]\nprint(temps[-2], temps[1:4])\n",
      "options": [
        "25 [22, 25, 29, 31]",
        "31 [22, 25, 29]",
        "29 [20, 22, 25]",
        "29 [22, 25, 29]"
      ],
      "hints": [
        "Negative indices count from the end: -1 is the last item, -2 is second from the end.",
        "Remember slice [start:stop] includes start and excludes stop."
      ]
    },
    {
      "id": "q-w06-alias-mutation",
      "kind": "predict",
      "w": 6,
      "week": 6,
      "topicId": "w06_lists",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "trace",
      "skills": [
        "list"
      ],
      "examTag": "midterm",
      "q": "An engineer assigns `backup = cal` instead of copying. What is printed?",
      "code": "cal = [10, 20, 30]\nbackup = cal\ncal[1] = 99\nprint(backup)\n",
      "options": [
        "[10, 20, 99]",
        "[10, 20, 30]",
        "[10, 99, 30]",
        "[99, 20, 30]"
      ],
      "hints": [
        "Does `backup = cal` create a brand-new list or a second name for the same list?",
        "Index 1 is the second element (0-based indexing)."
      ]
    },
    {
      "id": "q-w06-copy-independent",
      "kind": "predict",
      "w": 6,
      "week": 6,
      "topicId": "w06_lists",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "trace",
      "skills": [
        "list"
      ],
      "examTag": "midterm",
      "q": "Here `.copy()` is used before modifying the working list. What is printed?",
      "code": "raw = [4, 8, 12]\nwork = raw.copy()\nwork.append(16)\nprint(len(raw), len(work))\n",
      "options": [
        "3 4",
        "4 3",
        "4 4",
        "3 3"
      ],
      "hints": [
        "Unlike `work = raw`, `raw.copy()` allocates a new list.",
        "Check the length of each list after append."
      ]
    },
    {
      "id": "q-w06-append-returns-none",
      "kind": "predict",
      "w": 6,
      "week": 6,
      "topicId": "w06_lists",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "diagnosis",
      "skills": [
        "list"
      ],
      "examTag": "midterm",
      "q": "What does `print(out)` display when you assign the return value of `.append()`?",
      "code": "log = [1, 2]\nout = log.append(3)\nprint(out, log)\n",
      "options": [
        "3 [1, 2, 3]",
        "None [1, 2, 3]",
        "None [1, 2]",
        "[1, 2, 3] [1, 2, 3]"
      ],
      "hints": [
        "What do in-place list methods (.append, .sort, .reverse) return in Python?",
        "Does log still get the 3 appended even though out captures the return value?"
      ]
    },
    {
      "id": "q-w06-enumerate-first",
      "kind": "predict",
      "w": 6,
      "week": 6,
      "topicId": "w06_lists",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "trace",
      "skills": [
        "list",
        "for"
      ],
      "examTag": "midterm",
      "q": "Find the first reading above 50 using `enumerate()`. What is printed?",
      "code": "pressures = [42, 48, 53, 61]\nfor idx, p in enumerate(pressures):\n    if p > 50:\n        print(idx, p)\n        break\n",
      "options": [
        "2 53",
        "3 61",
        "2 61",
        "3 53"
      ],
      "hints": [
        "enumerate() starts counting indices at 0 by default.",
        "Check which element is the FIRST to exceed 50."
      ]
    },
    {
      "id": "q-w06-list-comp-mm-to-m",
      "kind": "predict",
      "w": 6,
      "week": 6,
      "topicId": "w06_lists",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "prediction",
      "skills": [
        "list",
        "for"
      ],
      "examTag": "midterm",
      "q": "What filtered list does this comprehension build?",
      "code": "mm = [500, 1200, 800, 2500]\nmeters = [x / 1000 for x in mm if x >= 1000]\nprint(meters)\n",
      "options": [
        "[1200, 2500]",
        "[0.5, 1.2, 0.8, 2.5]",
        "[1.2, 2.5]",
        "[1, 2]"
      ],
      "hints": [
        "First filter `mm` using the `if x >= 1000` condition.",
        "Then apply `x / 1000` to each kept value."
      ]
    },
    {
      "id": "q-w06-index-error",
      "kind": "exception",
      "w": 6,
      "week": 6,
      "topicId": "w06_lists",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "diagnosis",
      "skills": [
        "list"
      ],
      "examTag": "midterm",
      "q": "A script tries to read the last sensor sample using `len(samples)`. What happens?",
      "code": "samples = [11.2, 11.5, 11.8]\nprint(samples[len(samples)])\n",
      "options": [
        "3",
        "IndexError",
        "ValueError",
        "11.8"
      ],
      "hints": [
        "What is len(samples), and what is the highest valid positive index in a 3-element list?",
        "Which exception happens when indexing past the end of a list?"
      ]
    },
    {
      "id": "q-w06-slice-warmup-trim",
      "kind": "predict",
      "w": 6,
      "week": 6,
      "topicId": "w06_lists",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "prediction",
      "skills": [
        "list"
      ],
      "examTag": "midterm",
      "q": "An engineer trims the first 2 warm-up readings and the last cooldown reading. What is printed?",
      "code": "data = [15, 18, 24, 26, 25, 19]\ncore = data[2:-1]\nprint(core)\n",
      "options": [
        "[24, 26, 25, 19]",
        "[24, 26, 25]",
        "[18, 24, 26, 25]",
        "[18, 24, 26]"
      ],
      "hints": [
        "Index 0 is 15, index 1 is 18, so index 2 starts at 24.",
        "Stop index -1 means stop right BEFORE the last element."
      ]
    },
    {
      "id": "q-w06-pop-insert",
      "kind": "predict",
      "w": 6,
      "week": 6,
      "topicId": "w06_lists",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "trace",
      "skills": [
        "list"
      ],
      "examTag": "midterm",
      "q": "Trace the list mutations `.pop()` and `.insert()`. What is printed?",
      "code": "q = [10, 20, 30, 40]\nv = q.pop(1)\nq.insert(0, v)\nprint(q)\n",
      "options": [
        "[30, 10, 20, 40]",
        "[20, 10, 30, 40]",
        "[10, 30, 40, 20]",
        "[20, 30, 40]"
      ],
      "hints": [
        "Remember lists are 0-indexed: which element is at index 1?",
        "insert(0, v) puts v at the front of the list without overwriting index 0."
      ]
    },
    {
      "id": "q-w06-detective-rising-edge",
      "kind": "detective",
      "w": 6,
      "week": 6,
      "topicId": "w06_lists",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "comprehension",
      "skills": [
        "list",
        "for"
      ],
      "examTag": "midterm",
      "q": "Given a binary signal list `bits` of 0s and 1s, what does `edges` count?",
      "code": "edges = 0\nfor i in range(1, len(bits)):\n    if bits[i - 1] == 0 and bits[i] == 1:\n        edges += 1\n",
      "options": [
        "How many times the signal rises from 0 to 1",
        "How many times the signal drops from 1 to 0",
        "How many total 1s appear in bits",
        "The longest consecutive run of 1s"
      ],
      "hints": [
        "Look at the two conditions joined by `and`: previous element is 0, current element is 1.",
        "Test with bits = [0, 1, 1, 0, 1]."
      ],
      "demo": {
        "pre": "bits = [0, 1, 1, 0, 1, 0, 1]\n",
        "post": "print(edges)\n"
      }
    },
    {
      "id": "q-w06-pattern-sliding-avg",
      "kind": "pattern",
      "w": 6,
      "week": 6,
      "topicId": "w06_lists",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "comprehension",
      "skills": [
        "list",
        "for"
      ],
      "examTag": "midterm",
      "q": "You need to compute the 3-sample moving average of a noisy voltage log `[v0, v1, v2, ...]`. Which loop indexing pattern avoids IndexError?",
      "code": "v = [10, 20, 30, 40]\navgs = []\nfor i in range(len(v) - 2):\n    avgs.append(sum(v[i:i+3]) / 3)\nprint(avgs)\n",
      "options": [
        "Dictionary key lookup by float value",
        "Sliding window loop with range(len(v) - window + 1)",
        "Mutating the list with .remove() while iterating",
        "Infinite while loop with random indexing"
      ],
      "hints": [
        "If the list has 4 items, how many consecutive 3-item windows exist?",
        "Check what happens if the loop went all the way to len(v)."
      ]
    },
    {
      "id": "q-w06-mutate-while-iter",
      "kind": "predict",
      "w": 6,
      "week": 6,
      "topicId": "w06_lists",
      "difficulty": "stretch",
      "diff": 4,
      "cognitive": "diagnosis",
      "skills": [
        "list",
        "for"
      ],
      "examTag": "final",
      "q": "What subtle bug happens when removing items from a list while iterating over that same list?",
      "code": "nums = [2, 4, 6, 7]\nfor x in nums:\n    if x % 2 == 0:\n        nums.remove(x)\nprint(nums)\n",
      "options": [
        "IndexError",
        "[7]",
        "[4, 7]",
        "[2, 6, 7]"
      ],
      "hints": [
        "Trace the internal index of the loop iterator (0, then 1, then 2) as elements shift left after each .remove().",
        "When 2 is removed from index 0, which element slides into index 0 and gets skipped?"
      ]
    },
    {
      "id": "q-w06-sorted-vs-sort",
      "kind": "predict",
      "w": 6,
      "week": 6,
      "topicId": "w06_lists",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "comprehension",
      "skills": [
        "list"
      ],
      "examTag": "midterm",
      "q": "Compare `sorted(a)` with `a.sort()`. What does this snippet print?",
      "code": "a = [9, 3, 6]\nb = sorted(a)\nprint(a[0], b[0])\n",
      "options": [
        "9 3",
        "9 9",
        "3 3",
        "None 3"
      ],
      "hints": [
        "Does `sorted(a)` modify `a` in place or return a brand-new list?",
        "Check the first element of `a` and the first element of `b`."
      ]
    },
    {
      "id": "q-w07-dict-get-default",
      "kind": "predict",
      "w": 7,
      "week": 7,
      "topicId": "w07_dicts",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "prediction",
      "skills": [
        "dict"
      ],
      "examTag": "midterm",
      "q": "What does this safe calibration lookup print?",
      "code": "cal = {\"T1\": 1.02, \"P1\": 0.95}\nprint(cal.get(\"T1\", 1.0), cal.get(\"V1\", 1.0))\n",
      "options": [
        "1.02 1.0",
        "1.0 1.0",
        "1.02 None",
        "1.02 KeyError"
      ],
      "hints": [
        "What does dict.get(key, default) return when the key IS present vs when it is MISSING?",
        "Check whether \"T1\" and \"V1\" are keys in cal."
      ]
    },
    {
      "id": "q-w07-key-error-lookup",
      "kind": "exception",
      "w": 7,
      "week": 7,
      "topicId": "w07_dicts",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "diagnosis",
      "skills": [
        "dict"
      ],
      "examTag": "midterm",
      "q": "A script indexes a dictionary directly with a missing sensor ID. What happens?",
      "code": "limits = {\"T1\": 80, \"T2\": 90}\nprint(limits[\"T3\"])\n",
      "options": [
        "None",
        "KeyError",
        "0",
        "IndexError"
      ],
      "hints": [
        "Is \"T3\" present among the keys of limits?",
        "Which exception does d[missing_key] raise in Python?"
      ]
    },
    {
      "id": "q-w07-dict-in-checks-keys",
      "kind": "predict",
      "w": 7,
      "week": 7,
      "topicId": "w07_dicts",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "comprehension",
      "skills": [
        "dict"
      ],
      "examTag": "midterm",
      "q": "What does the `in` operator check on a dictionary?",
      "code": "pins = {\"LED\": 13, \"BTN\": 7}\nprint(\"LED\" in pins, 13 in pins)\n",
      "options": [
        "True False",
        "False True",
        "False False",
        "True True"
      ],
      "hints": [
        "Does `in` search dictionary keys, dictionary values, or both?",
        "Identify which items in {\"LED\": 13, \"BTN\": 7} are keys."
      ]
    },
    {
      "id": "q-w07-freq-tally",
      "kind": "predict",
      "w": 7,
      "week": 7,
      "topicId": "w07_dicts",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "trace",
      "skills": [
        "dict",
        "for"
      ],
      "examTag": "midterm",
      "q": "Trace this status-code frequency counter. What is printed?",
      "code": "codes = [\"OK\", \"ERR\", \"OK\", \"WARN\", \"OK\"]\ncounts = {}\nfor c in codes:\n    counts[c] = counts.get(c, 0) + 1\nprint(counts[\"OK\"], len(counts))\n",
      "options": [
        "3 3",
        "1 3",
        "3 5",
        "5 3"
      ],
      "hints": [
        "Count how many times 'OK' appears in codes.",
        "Remember len(dict) counts the number of unique keys, not total items processed."
      ]
    },
    {
      "id": "q-w07-tuple-immutable-err",
      "kind": "exception",
      "w": 7,
      "week": 7,
      "topicId": "w07_dicts",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "diagnosis",
      "skills": [
        "tuple"
      ],
      "examTag": "midterm",
      "q": "A fixed sensor coordinate is stored as a tuple. What happens when line 2 runs?",
      "code": "pos = (12, 34)\npos[0] = 99\nprint(pos)\n",
      "options": [
        "AttributeError",
        "IndexError",
        "(99, 34)",
        "TypeError"
      ],
      "hints": [
        "Can you modify an element of a tuple in place after creating it?",
        "Which exception does Python raise for unsupported item assignment?"
      ]
    },
    {
      "id": "q-w07-tuple-unpack",
      "kind": "predict",
      "w": 7,
      "week": 7,
      "topicId": "w07_dicts",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "prediction",
      "skills": [
        "tuple"
      ],
      "examTag": "midterm",
      "q": "What does unpacking a `(sensor, min_v, max_v)` record print?",
      "code": "record = (\"P2\", 1.5, 4.8)\nsid, lo, hi = record\nprint(sid, hi - lo)\n",
      "options": [
        "TypeError",
        "P2 4.8",
        "P2 6.3",
        "P2 3.3"
      ],
      "hints": [
        "Match each variable on the left to the corresponding element of the 3-tuple.",
        "Compute hi - lo carefully."
      ]
    },
    {
      "id": "q-w07-single-tuple-comma",
      "kind": "predict",
      "w": 7,
      "week": 7,
      "topicId": "w07_dicts",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "comprehension",
      "skills": [
        "tuple"
      ],
      "examTag": "final",
      "q": "Compare `(5)` with `(5,)`. What types are printed?",
      "code": "a = (5)\nb = (5,)\nprint(type(a).__name__, type(b).__name__)\n",
      "options": [
        "int list",
        "tuple tuple",
        "int tuple",
        "tuple int"
      ],
      "hints": [
        "In Python, what actually makes a 1-element tuple: the parentheses or the trailing comma?",
        "Check both `a` and `b`."
      ]
    },
    {
      "id": "q-w07-tuple-dict-key",
      "kind": "predict",
      "w": 7,
      "week": 7,
      "topicId": "w07_dicts",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "prediction",
      "skills": [
        "dict",
        "tuple"
      ],
      "examTag": "midterm",
      "q": "A sparse thermal plate stores temperatures by `(row, col)` tuple keys. What is printed?",
      "code": "grid = {(0, 2): 41.5, (1, 0): 38.0}\nprint(grid.get((0, 2), 0.0), grid.get((2, 0), 0.0))\n",
      "options": [
        "41.5 41.5",
        "TypeError",
        "0.0 0.0",
        "41.5 0.0"
      ],
      "hints": [
        "Order matters in tuples: is (0, 2) equal to (2, 0)?",
        "Check whether tuples can serve as dictionary keys in Python."
      ]
    },
    {
      "id": "q-w07-group-dict-of-lists",
      "kind": "predict",
      "w": 7,
      "week": 7,
      "topicId": "w07_dicts",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "trace",
      "skills": [
        "dict",
        "list"
      ],
      "examTag": "midterm",
      "q": "Readings are grouped by sensor ID into a dictionary of lists. What is printed?",
      "code": "pairs = [(\"T1\", 20), (\"T2\", 30), (\"T1\", 26)]\ngroups = {}\nfor sid, val in pairs:\n    if sid not in groups:\n        groups[sid] = []\n    groups[sid].append(val)\nprint(groups[\"T1\"])\n",
      "options": [
        "[26]",
        "[20, 26]",
        "[20, 30, 26]",
        "26"
      ],
      "hints": [
        "Trace groups after each of the three tuples in pairs.",
        "Does the second ('T1', 26) overwrite the list or append to it?"
      ]
    },
    {
      "id": "q-w07-dict-merge-override",
      "kind": "predict",
      "w": 7,
      "week": 7,
      "topicId": "w07_dicts",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "trace",
      "skills": [
        "dict"
      ],
      "examTag": "midterm",
      "q": "Machine defaults are overridden by user settings. What is printed?",
      "code": "defaults = {\"rate\": 10, \"mode\": \"safe\"}\nuser = {\"rate\": 25, \"debug\": True}\nmerged = defaults.copy()\nmerged.update(user)\nprint(merged[\"rate\"], merged[\"mode\"], len(merged))\n",
      "options": [
        "25 safe 3",
        "10 safe 3",
        "25 safe 4",
        "25 safe 2"
      ],
      "hints": [
        "When two dicts share a key, `.update()` keeps the value from the argument dictionary.",
        "Count total unique keys in merged after update."
      ]
    },
    {
      "id": "q-w07-pattern-structure-choice",
      "kind": "pattern",
      "w": 7,
      "week": 7,
      "topicId": "w07_dicts",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "transfer",
      "skills": [
        "dict",
        "tuple",
        "list"
      ],
      "examTag": "midterm",
      "q": "You must map 500 unique sensor names (like 'TEMP_A4') to their calibration multipliers for fast lookup by name. Which data structure pattern fits best?",
      "code": "cal = {\"TEMP_A4\": 1.015, \"PRES_B2\": 0.992}\nprint(cal.get(\"TEMP_A4\", 1.0))\n",
      "options": [
        "Concatenated single string of all pairs",
        "Dictionary (key-value map) keyed by sensor name",
        "Nested while loop scanning two integer counters",
        "Single tuple containing alternating names and floats"
      ],
      "hints": [
        "Ask: are we looking up values by position (0, 1, 2) or by unique name ('TEMP_A4')?",
        "Which collection maps unique keys directly to values?"
      ]
    },
    {
      "id": "q-w07-list-as-key-err",
      "kind": "exception",
      "w": 7,
      "week": 7,
      "topicId": "w07_dicts",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "diagnosis",
      "skills": [
        "dict",
        "list",
        "tuple"
      ],
      "examTag": "final",
      "q": "Someone tries to use a Python `list` `[0, 2]` instead of a `tuple` `(0, 2)` as a dictionary key. What happens?",
      "code": "grid = {}\ngrid[[0, 2]] = 41.5\nprint(grid)\n",
      "options": [
        "TypeError",
        "ValueError",
        "KeyError",
        "{[0, 2]: 41.5}"
      ],
      "hints": [
        "Dictionary keys in Python must be immutable (hashable).",
        "What exception occurs when you try to hash a mutable list as a dict key?"
      ]
    }
  ],
  "bugs": [
    {
      "id": "b-w01-typo-var",
      "w": 1,
      "week": 1,
      "topicId": "w01_vars",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "diagnosis",
      "skills": [
        "vars",
        "io"
      ],
      "examTag": "midterm",
      "title": "The Misnamed Voltage",
      "story": "A bench power-supply script reads voltage and current, then computes watts — but crashes with a NameError.",
      "symptom": "NameError",
      "code": "voltage = float(input())\ncurrent = float(input())\npower = voltge * current\nprint(round(power, 2))\n",
      "buggy": "voltage = float(input())\ncurrent = float(input())\npower = voltge * current\nprint(round(power, 2))\n",
      "demoTest": {
        "name": "12V at 2.5A",
        "stdin": "12\n2.5\n"
      },
      "tests": [
        {
          "name": "12V at 2.5A",
          "stdin": "12\n2.5\n"
        },
        {
          "name": "5V at 0.5A",
          "stdin": "5\n0.5\n"
        }
      ],
      "hints": [
        "Read the NameError message carefully to see which name Python could not find.",
        "Compare the spelling of every variable on line 3 against lines 1 and 2."
      ]
    },
    {
      "id": "b-w01-str-add-rpm",
      "w": 1,
      "week": 1,
      "topicId": "w01_vars",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "diagnosis",
      "skills": [
        "vars",
        "io"
      ],
      "examTag": "midterm",
      "title": "The Tachometer Banner",
      "story": "A motor display builds a status banner with the current RPM, but stops with a TypeError.",
      "symptom": "TypeError",
      "code": "rpm = int(input())\ndoubled = rpm * 2\nbanner = \"Peak: \" + doubled + \" RPM\"\nprint(banner)\n",
      "buggy": "rpm = int(input())\ndoubled = rpm * 2\nbanner = \"Peak: \" + doubled + \" RPM\"\nprint(banner)\n",
      "demoTest": {
        "name": "Standard speed",
        "stdin": "600\n"
      },
      "tests": [
        {
          "name": "Standard speed",
          "stdin": "600\n"
        },
        {
          "name": "Idle speed",
          "stdin": "0\n"
        }
      ],
      "hints": [
        "Check the data type of `doubled` on line 3 before concatenating it with strings.",
        "Python requires converting numbers to strings (or using an f-string) before joining them with text."
      ]
    },
    {
      "id": "b-w01-missing-quote",
      "w": 1,
      "week": 1,
      "topicId": "w01_vars",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "diagnosis",
      "skills": [
        "vars",
        "io"
      ],
      "examTag": "midterm",
      "title": "The Broken Label",
      "story": "A sensor boot message fails to run at all because of a syntax mistake on the label line.",
      "symptom": "SyntaxError",
      "code": "sensor_id = input()\nlabel = \"NODE-\" + sensor_id\nprint(\"READY:\", label\n",
      "buggy": "sensor_id = input()\nlabel = \"NODE-\" + sensor_id\nprint(\"READY:\", label\n",
      "demoTest": {
        "name": "Node A1",
        "stdin": "A1\n"
      },
      "tests": [
        {
          "name": "Node A1",
          "stdin": "A1\n"
        },
        {
          "name": "Node 09",
          "stdin": "09\n"
        }
      ],
      "hints": [
        "Check whether every opening parenthesis has a matching closing parenthesis.",
        "Inspect the end of the `print` call on line 3."
      ]
    },
    {
      "id": "b-w02-avg-parens",
      "w": 2,
      "week": 2,
      "topicId": "w02_ops",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "diagnosis",
      "skills": [
        "types_ops"
      ],
      "examTag": "midterm",
      "title": "The Skewed Two-Probe Average",
      "story": "Two temperature probes should be averaged, but the script reports numbers way too high.",
      "symptom": "wrong output",
      "code": "t1 = float(input())\nt2 = float(input())\navg = t1 + t2 / 2\nprint(f\"{avg:.1f}\")\n",
      "buggy": "t1 = float(input())\nt2 = float(input())\navg = t1 + t2 / 2\nprint(f\"{avg:.1f}\")\n",
      "demoTest": {
        "name": "20 and 30",
        "stdin": "20\n30\n"
      },
      "tests": [
        {
          "name": "20 and 30",
          "stdin": "20\n30\n"
        },
        {
          "name": "15.5 and 24.5",
          "stdin": "15.5\n24.5\n"
        }
      ],
      "hints": [
        "Check operator precedence between `+` and `/` on line 3.",
        "Test by hand what `20 + 30 / 2` evaluates to without parentheses."
      ]
    },
    {
      "id": "b-w02-floor-ratio",
      "w": 2,
      "week": 2,
      "topicId": "w02_ops",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "diagnosis",
      "skills": [
        "types_ops"
      ],
      "examTag": "midterm",
      "title": "The Truncated Efficiency",
      "story": "A solar inverter calculates efficiency as `(output_w / input_w) * 100`, but always prints `0.0%`!",
      "symptom": "wrong output",
      "code": "out_w = int(input())\nin_w = int(input())\neff = (out_w // in_w) * 100\nprint(f\"{eff:.1f}%\")\n",
      "buggy": "out_w = int(input())\nin_w = int(input())\neff = (out_w // in_w) * 100\nprint(f\"{eff:.1f}%\")\n",
      "demoTest": {
        "name": "85 out of 100",
        "stdin": "85\n100\n"
      },
      "tests": [
        {
          "name": "85 out of 100",
          "stdin": "85\n100\n"
        },
        {
          "name": "450 out of 500",
          "stdin": "450\n500\n"
        }
      ],
      "hints": [
        "What does `85 // 100` evaluate to in Python?",
        "Compare integer floor division `//` against true decimal division `/` on line 3."
      ]
    },
    {
      "id": "b-w02-float-input",
      "w": 2,
      "week": 2,
      "topicId": "w02_ops",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "diagnosis",
      "skills": [
        "types_ops",
        "io"
      ],
      "examTag": "midterm",
      "title": "The Decimal Voltage Crash",
      "story": "A pressure converter reads a decimal voltage (like `2.5`) and multiplies by 10, but crashes on valid decimal input.",
      "symptom": "ValueError",
      "code": "raw_v = input()\nvolts = int(raw_v)\npressure_kpa = volts * 10\nprint(f\"{pressure_kpa:.1f}\")\n",
      "buggy": "raw_v = input()\nvolts = int(raw_v)\npressure_kpa = volts * 10\nprint(f\"{pressure_kpa:.1f}\")\n",
      "demoTest": {
        "name": "2.5 volts",
        "stdin": "2.5\n"
      },
      "tests": [
        {
          "name": "2.5 volts",
          "stdin": "2.5\n"
        },
        {
          "name": "0.75 volts",
          "stdin": "0.75\n"
        }
      ],
      "hints": [
        "Check which conversion function on line 2 handles decimal strings like `'2.5'`.",
        "Remember `int()` accepts only whole-number text strings."
      ]
    },
    {
      "id": "b-w02-fstring-prefix",
      "w": 2,
      "week": 2,
      "topicId": "w02_ops",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "diagnosis",
      "skills": [
        "types_ops",
        "io"
      ],
      "examTag": "midterm",
      "title": "The Literal Braces Report",
      "story": "A telemetry line is supposed to print the sensor name and voltage to 2 decimals, but prints `{name}` literally!",
      "symptom": "wrong output",
      "code": "name = input()\nvolts = float(input())\nline = \"{name}={volts:.2f}V\"\nprint(line)\n",
      "buggy": "name = input()\nvolts = float(input())\nline = \"{name}={volts:.2f}V\"\nprint(line)\n",
      "demoTest": {
        "name": "Battery A",
        "stdin": "BAT1\n12.4\n"
      },
      "tests": [
        {
          "name": "Battery A",
          "stdin": "BAT1\n12.4\n"
        },
        {
          "name": "Rail 3V3",
          "stdin": "R3V\n3.305\n"
        }
      ],
      "hints": [
        "Look right before the opening quote on line 3.",
        "What single prefix letter turns a regular string into an f-string?"
      ]
    },
    {
      "id": "b-w03-elif-shadow",
      "w": 3,
      "week": 3,
      "topicId": "w03_cond",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "diagnosis",
      "skills": [
        "cond"
      ],
      "examTag": "midterm",
      "title": "The Silent Overheat Alarm",
      "story": "A motor monitor must print `SHUTDOWN` at >= 100 C, `WARN` at >= 75 C, and `NORMAL` otherwise — but 110 C only prints `WARN`!",
      "symptom": "wrong output",
      "code": "temp = int(input())\nif temp >= 75:\n    print(\"WARN\")\nelif temp >= 100:\n    print(\"SHUTDOWN\")\nelse:\n    print(\"NORMAL\")\n",
      "buggy": "temp = int(input())\nif temp >= 75:\n    print(\"WARN\")\nelif temp >= 100:\n    print(\"SHUTDOWN\")\nelse:\n    print(\"NORMAL\")\n",
      "demoTest": {
        "name": "Overheat 110 C",
        "stdin": "110\n"
      },
      "tests": [
        {
          "name": "Overheat 110 C",
          "stdin": "110\n"
        },
        {
          "name": "Boundary 100 C",
          "stdin": "100\n"
        }
      ],
      "hints": [
        "Trace `temp = 110` from the top of the `if/elif` chain.",
        "In descending threshold bands, should the larger or smaller threshold come first?"
      ]
    },
    {
      "id": "b-w03-or-trap",
      "w": 3,
      "week": 3,
      "topicId": "w03_cond",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "diagnosis",
      "skills": [
        "cond"
      ],
      "examTag": "midterm",
      "title": "The Always-On Alarm",
      "story": "A fault detector should print `STOP` only for `ERR` or `CRIT` codes, yet even `OK` triggers `STOP`!",
      "symptom": "wrong output",
      "code": "code = input()\nif code == \"ERR\" or \"CRIT\":\n    print(\"STOP\")\nelse:\n    print(\"RUN\")\n",
      "buggy": "code = input()\nif code == \"ERR\" or \"CRIT\":\n    print(\"STOP\")\nelse:\n    print(\"RUN\")\n",
      "demoTest": {
        "name": "Healthy OK",
        "stdin": "OK\n"
      },
      "tests": [
        {
          "name": "Healthy OK",
          "stdin": "OK\n"
        },
        {
          "name": "Error code",
          "stdin": "ERR\n"
        }
      ],
      "hints": [
        "Look at the right-hand side of `or` on line 2: is `code` actually being compared to `\"CRIT\"`?",
        "Remember every non-empty string evaluates as True in a Boolean context."
      ]
    },
    {
      "id": "b-w03-chain-bounds",
      "w": 3,
      "week": 3,
      "topicId": "w03_cond",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "diagnosis",
      "skills": [
        "cond",
        "types_ops"
      ],
      "examTag": "midterm",
      "title": "The Shaft Tolerance Rejector",
      "story": "A shaft diameter is acceptable when it is between 19.8 and 20.2 mm inclusive, yet exact limits 19.8 and 20.2 are rejected!",
      "symptom": "wrong output",
      "code": "d = float(input())\nif 19.8 < d < 20.2:\n    print(\"PASS\")\nelse:\n    print(\"REJECT\")\n",
      "buggy": "d = float(input())\nif 19.8 < d < 20.2:\n    print(\"PASS\")\nelse:\n    print(\"REJECT\")\n",
      "demoTest": {
        "name": "Lower boundary 19.8",
        "stdin": "19.8\n"
      },
      "tests": [
        {
          "name": "Lower boundary 19.8",
          "stdin": "19.8\n"
        },
        {
          "name": "Upper boundary 20.2",
          "stdin": "20.2\n"
        }
      ],
      "hints": [
        "Test what happens on line 2 when `d` equals exactly `19.8` or `20.2`.",
        "Which comparison operators include boundary values?"
      ]
    },
    {
      "id": "b-w03-assign-eq",
      "w": 3,
      "week": 3,
      "topicId": "w03_cond",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "diagnosis",
      "skills": [
        "cond"
      ],
      "examTag": "midterm",
      "title": "The Safety Interlock Syntax Fault",
      "story": "A safety guard checks whether the door switch state equals 0 (closed) before enabling the laser, but refuses to run.",
      "symptom": "SyntaxError",
      "code": "door = int(input())\nif door = 0:\n    print(\"ENABLED\")\nelse:\n    print(\"LOCKED\")\n",
      "buggy": "door = int(input())\nif door = 0:\n    print(\"ENABLED\")\nelse:\n    print(\"LOCKED\")\n",
      "demoTest": {
        "name": "Door closed",
        "stdin": "0\n"
      },
      "tests": [
        {
          "name": "Door closed",
          "stdin": "0\n"
        },
        {
          "name": "Door open",
          "stdin": "1\n"
        }
      ],
      "hints": [
        "Inspect the operator used in the `if` condition on line 2.",
        "Assignment uses `=`; comparing two values uses `==`."
      ]
    },
    {
      "id": "b-w04-range-exclude",
      "w": 4,
      "week": 4,
      "topicId": "w04_for",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "diagnosis",
      "skills": [
        "for"
      ],
      "examTag": "midterm",
      "title": "The Short Sum of Samples",
      "story": "A calibration script should sum all integers from 1 to `n` inclusive, but its answer is always short by `n`.",
      "symptom": "wrong output",
      "code": "n = int(input())\ntotal = 0\nfor i in range(1, n):\n    total += i\nprint(total)\n",
      "buggy": "n = int(input())\ntotal = 0\nfor i in range(1, n):\n    total += i\nprint(total)\n",
      "demoTest": {
        "name": "n = 5",
        "stdin": "5\n"
      },
      "tests": [
        {
          "name": "n = 5",
          "stdin": "5\n"
        },
        {
          "name": "n = 1",
          "stdin": "1\n"
        }
      ],
      "hints": [
        "Check what the final value of `i` is when `n = 5` in `range(1, n)`.",
        "Remember `range(start, stop)` excludes `stop`."
      ]
    },
    {
      "id": "b-w04-reset-sum",
      "w": 4,
      "week": 4,
      "topicId": "w04_for",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "diagnosis",
      "skills": [
        "for"
      ],
      "examTag": "midterm",
      "title": "The Amnesiac Watt Counter",
      "story": "This script reads `n` hourly power values and should print their sum, but it only prints the very last reading!",
      "symptom": "wrong output",
      "code": "n = int(input())\nfor _ in range(n):\n    total = 0\n    val = int(input())\n    total += val\nprint(total)\n",
      "buggy": "n = int(input())\nfor _ in range(n):\n    total = 0\n    val = int(input())\n    total += val\nprint(total)\n",
      "demoTest": {
        "name": "Three readings",
        "stdin": "3\n10\n25\n15\n"
      },
      "tests": [
        {
          "name": "Three readings",
          "stdin": "3\n10\n25\n15\n"
        },
        {
          "name": "Two readings",
          "stdin": "2\n7\n3\n"
        }
      ],
      "hints": [
        "Trace `total` on the second and third iterations of the loop.",
        "Where should an accumulator be initialized relative to the loop header?"
      ]
    },
    {
      "id": "b-w04-countdown-step",
      "w": 4,
      "week": 4,
      "topicId": "w04_for",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "diagnosis",
      "skills": [
        "for"
      ],
      "examTag": "midterm",
      "title": "The Silent Ignition Countdown",
      "story": "A rocket test stand should print `n` down to `1` followed by `IGNITE`, but it jumps straight to `IGNITE` without counting!",
      "symptom": "wrong output",
      "code": "n = int(input())\nfor t in range(n, 0):\n    print(t)\nprint(\"IGNITE\")\n",
      "buggy": "n = int(input())\nfor t in range(n, 0):\n    print(t)\nprint(\"IGNITE\")\n",
      "demoTest": {
        "name": "From 3",
        "stdin": "3\n"
      },
      "tests": [
        {
          "name": "From 3",
          "stdin": "3\n"
        },
        {
          "name": "From 5",
          "stdin": "5\n"
        }
      ],
      "hints": [
        "What step size does `range(start, stop)` assume when no third argument is supplied?",
        "How do you make `range()` count downward from `n` to `1`?"
      ]
    },
    {
      "id": "b-w05-missing-inc",
      "w": 5,
      "week": 5,
      "topicId": "w05_while",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "diagnosis",
      "skills": [
        "while"
      ],
      "examTag": "midterm",
      "title": "The Frozen Purge Timer",
      "story": "A chamber purge loop should print cycle numbers 1 through `limit`, but hangs in an infinite loop!",
      "symptom": "infinite loop",
      "code": "limit = int(input())\ncycle = 1\nwhile cycle <= limit:\n    print(cycle)\n",
      "buggy": "limit = int(input())\ncycle = 1\nwhile cycle <= limit:\n    print(cycle)\n",
      "demoTest": {
        "name": "Limit 3",
        "stdin": "3\n"
      },
      "tests": [
        {
          "name": "Limit 3",
          "stdin": "3\n"
        },
        {
          "name": "Limit 1",
          "stdin": "1\n"
        }
      ],
      "hints": [
        "Check what happens to the variable `cycle` on each pass of the `while` loop.",
        "Every `while` loop must update its loop-control variable so the condition eventually becomes False."
      ]
    },
    {
      "id": "b-w05-continue-freeze",
      "w": 5,
      "week": 5,
      "topicId": "w05_while",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "diagnosis",
      "skills": [
        "while",
        "loops_control"
      ],
      "examTag": "midterm",
      "title": "The Stuck Skipper",
      "story": "This loop should print all integers from 1 to `n` EXCEPT multiples of 3, but freezes as soon as it reaches 3!",
      "symptom": "infinite loop",
      "code": "n = int(input())\nk = 1\nwhile k <= n:\n    if k % 3 == 0:\n        continue\n    print(k)\n    k += 1\n",
      "buggy": "n = int(input())\nk = 1\nwhile k <= n:\n    if k % 3 == 0:\n        continue\n    print(k)\n    k += 1\n",
      "demoTest": {
        "name": "Up to 5",
        "stdin": "5\n"
      },
      "tests": [
        {
          "name": "Up to 5",
          "stdin": "5\n"
        },
        {
          "name": "Up to 7",
          "stdin": "7\n"
        }
      ],
      "hints": [
        "Trace line by line what happens on the exact iteration when `k` becomes 3.",
        "Does `k += 1` run when `continue` executes?"
      ]
    },
    {
      "id": "b-w05-break-too-soon",
      "w": 5,
      "week": 5,
      "topicId": "w05_while",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "diagnosis",
      "skills": [
        "while",
        "loops_control"
      ],
      "examTag": "midterm",
      "title": "The Over-Eager Filter",
      "story": "A function should sum all non-negative readings and skip negative glitches, yet stops completely at the first negative value!",
      "symptom": "wrong output",
      "code": "def clean_sum(readings):\n    total = 0\n    for r in readings:\n        if r < 0:\n            break\n        total += r\n    return total\n",
      "buggy": "def clean_sum(readings):\n    total = 0\n    for r in readings:\n        if r < 0:\n            break\n        total += r\n    return total\n",
      "demoTest": {
        "name": "Glitch in middle",
        "expr": "clean_sum([10, -3, 20, 5])"
      },
      "tests": [
        {
          "name": "Glitch in middle",
          "expr": "clean_sum([10, -3, 20, 5])"
        },
        {
          "name": "Multiple glitches",
          "expr": "clean_sum([-1, 4, -2, 6])"
        }
      ],
      "hints": [
        "Check what happens to the readings AFTER `-3` in `[10, -3, 20, 5]`.",
        "Distinguish between exiting a loop completely (`break`) and skipping one iteration (`continue`)."
      ]
    },
    {
      "id": "b-w05-sentinel-counted",
      "w": 5,
      "week": 5,
      "topicId": "w05_while",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "diagnosis",
      "skills": [
        "while",
        "io"
      ],
      "examTag": "midterm",
      "title": "The Polluted Sentinel Sum",
      "story": "A logger sums positive measurements until the sentinel `-1` is entered, but the total is always 1 too low!",
      "symptom": "wrong output",
      "code": "total = 0\nx = 0\nwhile x != -1:\n    x = int(input())\n    total += x\nprint(total)\n",
      "buggy": "total = 0\nx = 0\nwhile x != -1:\n    x = int(input())\n    total += x\nprint(total)\n",
      "demoTest": {
        "name": "Two values then -1",
        "stdin": "10\n20\n-1\n"
      },
      "tests": [
        {
          "name": "Two values then -1",
          "stdin": "10\n20\n-1\n"
        },
        {
          "name": "Immediate sentinel",
          "stdin": "-1\n"
        }
      ],
      "hints": [
        "Trace the final pass when the user inputs `-1`: does `total += x` still run?",
        "Test the sentinel value BEFORE adding it to the accumulator."
      ]
    },
    {
      "id": "b-w06-alias-cal",
      "w": 6,
      "week": 6,
      "topicId": "w06_lists",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "diagnosis",
      "skills": [
        "list"
      ],
      "examTag": "midterm",
      "title": "The Corrupted Reference Table",
      "story": "`shifted_copy(readings, offset)` must return a NEW list with `offset` added without changing the caller's original list, yet it mutates the original!",
      "symptom": "wrong output",
      "code": "def shifted_copy(readings, offset):\n    out = readings\n    for i in range(len(out)):\n        out[i] += offset\n    return out\n",
      "buggy": "def shifted_copy(readings, offset):\n    out = readings\n    for i in range(len(out)):\n        out[i] += offset\n    return out\n",
      "demoTest": {
        "name": "Original preserved",
        "expr": "(lambda a: (shifted_copy(a, 5), a))([10, 20, 30])"
      },
      "tests": [
        {
          "name": "Original preserved",
          "expr": "(lambda a: (shifted_copy(a, 5), a))([10, 20, 30])"
        },
        {
          "name": "Negative offset",
          "expr": "(lambda a: (shifted_copy(a, -2), a))([4, 8])"
        }
      ],
      "hints": [
        "Does `out = readings` allocate a new list or share the caller's list?",
        "How do you make an independent shallow copy of a list before mutating elements?"
      ]
    },
    {
      "id": "b-w06-last-index",
      "w": 6,
      "week": 6,
      "topicId": "w06_lists",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "diagnosis",
      "skills": [
        "list"
      ],
      "examTag": "midterm",
      "title": "The Off-The-End Peak",
      "story": "`span_first_last(vals)` should return the difference between the last and first reading, but crashes with IndexError!",
      "symptom": "IndexError",
      "code": "def span_first_last(vals):\n    first = vals[0]\n    last = vals[len(vals)]\n    return last - first\n",
      "buggy": "def span_first_last(vals):\n    first = vals[0]\n    last = vals[len(vals)]\n    return last - first\n",
      "demoTest": {
        "name": "Rising log",
        "expr": "span_first_last([10, 14, 19])"
      },
      "tests": [
        {
          "name": "Rising log",
          "expr": "span_first_last([10, 14, 19])"
        },
        {
          "name": "Falling log",
          "expr": "span_first_last([50, 42, 35])"
        }
      ],
      "hints": [
        "For a list of 3 elements, what is `len(vals)` and what is the index of the final element?",
        "Remember negative index `-1` selects the last element cleanly."
      ]
    },
    {
      "id": "b-w06-slice-warmup",
      "w": 6,
      "week": 6,
      "topicId": "w06_lists",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "diagnosis",
      "skills": [
        "list"
      ],
      "examTag": "midterm",
      "title": "The Incomplete Warm-Up Trim",
      "story": "`trim_edges(vals, k)` must drop the first `k` and last `k` samples (when `k > 0`), but its slice leaves off one extra sample at the start!",
      "symptom": "wrong output",
      "code": "def trim_edges(vals, k):\n    if k == 0:\n        return vals[:]\n    return vals[k + 1:-k]\n",
      "buggy": "def trim_edges(vals, k):\n    if k == 0:\n        return vals[:]\n    return vals[k + 1:-k]\n",
      "demoTest": {
        "name": "Trim 1 from each end",
        "expr": "trim_edges([10, 20, 30, 40, 50], 1)"
      },
      "tests": [
        {
          "name": "Trim 1 from each end",
          "expr": "trim_edges([10, 20, 30, 40, 50], 1)"
        },
        {
          "name": "Trim 2 from each end",
          "expr": "trim_edges([1, 2, 3, 4, 5, 6], 2)"
        }
      ],
      "hints": [
        "When `k = 1`, which index is the SECOND item (first kept item)?",
        "Check `vals[k + 1:-k]` on `[10, 20, 30, 40, 50]` with `k = 1`."
      ]
    },
    {
      "id": "b-w07-missing-key",
      "w": 7,
      "week": 7,
      "topicId": "w07_dicts",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "diagnosis",
      "skills": [
        "dict"
      ],
      "examTag": "midterm",
      "title": "The Uncalibrated Sensor Crash",
      "story": "`get_factor(table, sensor_id)` should return the calibration factor or `1.0` if the sensor isn't in `table`, but crashes on unknown sensors!",
      "symptom": "KeyError",
      "code": "def get_factor(table, sensor_id):\n    if table[sensor_id]:\n        return table[sensor_id]\n    return 1.0\n",
      "buggy": "def get_factor(table, sensor_id):\n    if table[sensor_id]:\n        return table[sensor_id]\n    return 1.0\n",
      "demoTest": {
        "name": "Missing sensor",
        "expr": "get_factor({\"T1\": 1.05}, \"P2\")"
      },
      "tests": [
        {
          "name": "Missing sensor",
          "expr": "get_factor({\"T1\": 1.05}, \"P2\")"
        },
        {
          "name": "Known sensor",
          "expr": "get_factor({\"T1\": 1.05, \"P1\": 0.98}, \"T1\")"
        }
      ],
      "hints": [
        "What happens when Python evaluates `table[sensor_id]` for a key that is not in `table`?",
        "Use `in` or `.get(key, default)` to check for missing keys safely."
      ]
    },
    {
      "id": "b-w07-tuple-assign",
      "w": 7,
      "week": 7,
      "topicId": "w07_dicts",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "diagnosis",
      "skills": [
        "tuple"
      ],
      "examTag": "midterm",
      "title": "The Immutable Coordinate Shift",
      "story": "`shift_x(point, dx)` should return a new `(x, y)` tuple shifted horizontally by `dx`, but crashes with TypeError!",
      "symptom": "TypeError",
      "code": "def shift_x(point, dx):\n    point[0] = point[0] + dx\n    return point\n",
      "buggy": "def shift_x(point, dx):\n    point[0] = point[0] + dx\n    return point\n",
      "demoTest": {
        "name": "Shift right",
        "expr": "shift_x((3, 5), 4)"
      },
      "tests": [
        {
          "name": "Shift right",
          "expr": "shift_x((3, 5), 4)"
        },
        {
          "name": "Shift left",
          "expr": "shift_x((10, -2), -6)"
        }
      ],
      "hints": [
        "Can elements inside a tuple be reassigned in place?",
        "Build and return a brand-new 2-tuple using the updated x and original y."
      ]
    },
    {
      "id": "b-w07-dict-iter-vals",
      "w": 7,
      "week": 7,
      "topicId": "w07_dicts",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "diagnosis",
      "skills": [
        "dict",
        "for"
      ],
      "examTag": "midterm",
      "title": "The Unsummed Part Counts",
      "story": "`total_parts(inventory)` should sum all part quantities in a dictionary like `{'bolt': 12, 'nut': 8}`, but crashes with TypeError!",
      "symptom": "TypeError",
      "code": "def total_parts(inventory):\n    total = 0\n    for qty in inventory:\n        total += qty\n    return total\n",
      "buggy": "def total_parts(inventory):\n    total = 0\n    for qty in inventory:\n        total += qty\n    return total\n",
      "demoTest": {
        "name": "Two parts",
        "expr": "total_parts({\"bolt\": 12, \"nut\": 8})"
      },
      "tests": [
        {
          "name": "Two parts",
          "expr": "total_parts({\"bolt\": 12, \"nut\": 8})"
        },
        {
          "name": "Three parts",
          "expr": "total_parts({\"sensor\": 4, \"cable\": 15, \"relay\": 1})"
        }
      ],
      "hints": [
        "What does `for x in my_dict:` produce on each iteration: keys, values, or pairs?",
        "Check which dictionary method iterates directly over the numeric quantities."
      ]
    }
  ],
  "code": [
    {
      "id": "c-w01-wheel-distance",
      "type": "code",
      "mode": "program",
      "fn": null,
      "w": 1,
      "week": 1,
      "topicId": "w01_vars",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "construction",
      "skills": [
        "vars",
        "io"
      ],
      "examTag": "midterm",
      "title": "Wheel Travel Distance",
      "story": "A lab rover moves forward using wheels of a given diameter.",
      "prompt": "Read the wheel `diameter` in cm (float) and the number of full `rotations` (int), one per line. Compute the total distance travelled using `pi = 3.14159` (`distance = pi * diameter * rotations`) and print it rounded to 2 decimal places.",
      "task": "Read the wheel `diameter` in cm (float) and the number of full `rotations` (int), one per line. Compute the total distance travelled using `pi = 3.14159` (`distance = pi * diameter * rotations`) and print it rounded to 2 decimal places.",
      "starter": "diameter = float(input())\nrotations = int(input())\npi = 3.14159\n# compute and print distance\n",
      "visibleExample": {
        "input": "10\n5",
        "output": "157.08"
      },
      "examples": [
        {
          "stdin": "10\n5\n",
          "out": "157.08"
        },
        {
          "stdin": "6.5\n12\n",
          "out": "245.04"
        }
      ],
      "tests": [
        {
          "name": "10 cm wheel, 5 turns",
          "stdin": "10\n5\n"
        },
        {
          "name": "6.5 cm wheel, 12 turns",
          "stdin": "6.5\n12\n"
        }
      ],
      "hints": [
        "Circumference of a circle is pi multiplied by diameter.",
        "Multiply the circumference by the number of rotations to get total distance.",
        "Format the numeric result to two decimal places before printing."
      ]
    },
    {
      "id": "c-w01-motor-temp-rise",
      "type": "code",
      "mode": "program",
      "fn": null,
      "w": 1,
      "week": 1,
      "topicId": "w01_vars",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "construction",
      "skills": [
        "vars",
        "io"
      ],
      "examTag": "midterm",
      "title": "Motor Temperature Rise",
      "story": "Before and after a load test, an engineer logs the housing temperature of an electric motor.",
      "prompt": "Read two floats on separate lines: `start_temp` and `end_temp`. Print the temperature rise (`end_temp - start_temp`) formatted to 1 decimal place followed by ` C` (for example `14.5 C`).",
      "task": "Read two floats on separate lines: `start_temp` and `end_temp`. Print the temperature rise (`end_temp - start_temp`) formatted to 1 decimal place followed by ` C` (for example `14.5 C`).",
      "starter": "start_temp = float(input())\nend_temp = float(input())\n# compute rise and print\n",
      "visibleExample": {
        "input": "22.0\n36.5",
        "output": "14.5 C"
      },
      "examples": [
        {
          "stdin": "22.0\n36.5\n",
          "out": "14.5 C"
        },
        {
          "stdin": "19.25\n21.75\n",
          "out": "2.5 C"
        }
      ],
      "tests": [
        {
          "name": "Normal warm-up",
          "stdin": "22.0\n36.5\n"
        },
        {
          "name": "Small rise",
          "stdin": "19.25\n21.75\n"
        }
      ],
      "hints": [
        "Temperature rise is the final temperature minus the starting temperature.",
        "Keep the sign if the motor cooled down (negative rise).",
        "Print the difference with one decimal place and the unit suffix ` C`."
      ]
    },
    {
      "id": "c-w01-ohms-power",
      "type": "code",
      "mode": "program",
      "fn": null,
      "w": 1,
      "week": 1,
      "topicId": "w01_vars",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "construction",
      "skills": [
        "vars",
        "io"
      ],
      "examTag": "midterm",
      "title": "Ohm's Law Voltage & Power",
      "story": "A bench circuit carries a measured current through a known resistor.",
      "prompt": "Read `current` (float, in amperes) and `resistance` (float, in ohms) on separate lines. Compute `voltage = current * resistance` and `power = voltage * current`, then print two lines:\n`V=<voltage to 2 decimals>`\n`P=<power to 2 decimals>`",
      "task": "Read `current` (float, in amperes) and `resistance` (float, in ohms) on separate lines. Compute `voltage = current * resistance` and `power = voltage * current`, then print two lines:\n`V=<voltage to 2 decimals>`\n`P=<power to 2 decimals>`",
      "starter": "current = float(input())\nresistance = float(input())\n# compute voltage and power\n",
      "visibleExample": {
        "input": "2.0\n6.0",
        "output": "V=12.00\nP=24.00"
      },
      "examples": [
        {
          "stdin": "2.0\n6.0\n",
          "out": "V=12.00\nP=24.00"
        },
        {
          "stdin": "0.5\n100\n",
          "out": "V=50.00\nP=25.00"
        }
      ],
      "tests": [
        {
          "name": "2A across 6 ohms",
          "stdin": "2.0\n6.0\n"
        },
        {
          "name": "0.5A across 100 ohms",
          "stdin": "0.5\n100\n"
        }
      ],
      "hints": [
        "Use Ohm's Law (V = I * R) first, then reuse V to compute electrical power (P = V * I).",
        "Print voltage on the first line and power on the second line.",
        "Format both values to exactly two decimal places using f-strings."
      ]
    },
    {
      "id": "c-w01-belt-speed-mod",
      "type": "code",
      "mode": "program",
      "fn": null,
      "w": 1,
      "week": 1,
      "topicId": "w01_vars",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "modification",
      "skills": [
        "vars",
        "io"
      ],
      "examTag": "midterm",
      "title": "Adapt Conveyor Belt Speed",
      "story": "The starter script currently computes pulley speed in cm/min, but the factory display requires m/s!",
      "prompt": "Modify the working starter script so it reads `diameter_cm` (float) and `rpm` (float) and prints the belt linear speed in **meters per second** (`m/s`) rounded to 3 decimal places.\n(Hint: 1 m = 100 cm, 1 min = 60 s.)",
      "task": "Modify the working starter script so it reads `diameter_cm` (float) and `rpm` (float) and prints the belt linear speed in **meters per second** (`m/s`) rounded to 3 decimal places.\n(Hint: 1 m = 100 cm, 1 min = 60 s.)",
      "starter": "diameter_cm = float(input())\nrpm = float(input())\npi = 3.14159\ncm_per_min = pi * diameter_cm * rpm\nprint(f\"{cm_per_min:.3f}\")\n",
      "visibleExample": {
        "input": "20\n300",
        "output": "3.142"
      },
      "examples": [
        {
          "stdin": "20\n300\n",
          "out": "3.142"
        },
        {
          "stdin": "10\n60\n",
          "out": "0.314"
        }
      ],
      "tests": [
        {
          "name": "20 cm pulley at 300 RPM",
          "stdin": "20\n300\n"
        },
        {
          "name": "10 cm pulley at 60 RPM",
          "stdin": "10\n60\n"
        }
      ],
      "hints": [
        "The starter already computes cm per minute accurately.",
        "Divide by 100 to convert cm to meters, and divide by 60 to convert per-minute to per-second.",
        "Print the converted m/s value formatted to 3 decimal places."
      ]
    },
    {
      "id": "c-w01-kinetic-energy",
      "type": "code",
      "mode": "program",
      "fn": null,
      "w": 1,
      "week": 1,
      "topicId": "w01_vars",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "construction",
      "skills": [
        "vars",
        "io"
      ],
      "examTag": "midterm",
      "title": "Cart Kinetic Energy",
      "story": "A test cart rolls down a track with measured mass and velocity.",
      "prompt": "Read `mass` (kg, float) and `velocity` (m/s, float) on separate lines. Compute kinetic energy `KE = 0.5 * mass * velocity ** 2` and print it rounded to 2 decimal places.",
      "task": "Read `mass` (kg, float) and `velocity` (m/s, float) on separate lines. Compute kinetic energy `KE = 0.5 * mass * velocity ** 2` and print it rounded to 2 decimal places.",
      "starter": "mass = float(input())\nvelocity = float(input())\n# compute kinetic energy\n",
      "visibleExample": {
        "input": "2\n3",
        "output": "9.00"
      },
      "examples": [
        {
          "stdin": "2\n3\n",
          "out": "9.00"
        },
        {
          "stdin": "1.5\n4.2\n",
          "out": "13.23"
        }
      ],
      "tests": [
        {
          "name": "2 kg at 3 m/s",
          "stdin": "2\n3\n"
        },
        {
          "name": "1.5 kg at 4.2 m/s",
          "stdin": "1.5\n4.2\n"
        }
      ],
      "hints": [
        "Use the exponentiation operator `**` (or `velocity * velocity`) to square the velocity.",
        "Remember `**` runs before `*`, so `0.5 * mass * velocity ** 2` squares only velocity.",
        "Format the final result to 2 decimal places."
      ]
    },
    {
      "id": "c-w01-sensor-banner",
      "type": "code",
      "mode": "program",
      "fn": null,
      "w": 1,
      "week": 1,
      "topicId": "w01_vars",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "modification",
      "skills": [
        "io",
        "vars"
      ],
      "examTag": "midterm",
      "title": "Telemetry Header Formatter",
      "story": "The starter code prints each field on a separate line, but the serial console expects one compact pipe-separated header.",
      "prompt": "Modify the starter code so it reads `site`, `sensor_id`, and `unit` (three lines of text) and prints a single line formatted as `SITE | ID | UNIT` surrounded by `[` and `]` — for example `[LAB1 | T04 | C]`.",
      "task": "Modify the starter code so it reads `site`, `sensor_id`, and `unit` (three lines of text) and prints a single line formatted as `SITE | ID | UNIT` surrounded by `[` and `]` — for example `[LAB1 | T04 | C]`.",
      "starter": "site = input()\nsensor_id = input()\nunit = input()\nprint(site)\nprint(sensor_id)\nprint(unit)\n",
      "visibleExample": {
        "input": "LAB1\nT04\nC",
        "output": "[LAB1 | T04 | C]"
      },
      "examples": [
        {
          "stdin": "LAB1\nT04\nC\n",
          "out": "[LAB1 | T04 | C]"
        },
        {
          "stdin": "ROOF\nPV2\nW\n",
          "out": "[ROOF | PV2 | W]"
        }
      ],
      "tests": [
        {
          "name": "Lab 1 temp",
          "stdin": "LAB1\nT04\nC\n"
        },
        {
          "name": "Roof solar",
          "stdin": "ROOF\nPV2\nW\n"
        }
      ],
      "hints": [
        "All three inputs are already read as strings.",
        "Combine them into a single print call with ` | ` between fields.",
        "Include the square brackets `[` and `]` at the very start and end with no extra spaces inside."
      ]
    },
    {
      "id": "c-w01-hypot-cable",
      "type": "code",
      "mode": "program",
      "fn": null,
      "w": 1,
      "week": 1,
      "topicId": "w01_vars",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "transfer",
      "skills": [
        "vars",
        "io"
      ],
      "examTag": "midterm",
      "title": "Diagonal Cable Length",
      "story": "A technician runs a straight cable diagonally across a rectangular workshop floor.",
      "prompt": "Read `width` (float) and `length` (float) in meters on separate lines. Compute the diagonal length `sqrt(width^2 + length^2)` using `** 0.5` and print it to 2 decimal places.",
      "task": "Read `width` (float) and `length` (float) in meters on separate lines. Compute the diagonal length `sqrt(width^2 + length^2)` using `** 0.5` and print it to 2 decimal places.",
      "starter": "width = float(input())\nlength = float(input())\n# compute diagonal length\n",
      "visibleExample": {
        "input": "3\n4",
        "output": "5.00"
      },
      "examples": [
        {
          "stdin": "3\n4\n",
          "out": "5.00"
        },
        {
          "stdin": "5\n12\n",
          "out": "13.00"
        }
      ],
      "tests": [
        {
          "name": "3-4-5 floor",
          "stdin": "3\n4\n"
        },
        {
          "name": "5-12-13 floor",
          "stdin": "5\n12\n"
        }
      ],
      "hints": [
        "Apply the Pythagorean theorem: square both sides and add them together.",
        "Raising a sum to the power `0.5` computes its square root without needing imports.",
        "Use parentheses around `width ** 2 + length ** 2` before applying `** 0.5`."
      ]
    },
    {
      "id": "c-w02-seconds-hms",
      "type": "code",
      "mode": "program",
      "fn": null,
      "w": 2,
      "week": 2,
      "topicId": "w02_ops",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "construction",
      "skills": [
        "types_ops",
        "io"
      ],
      "examTag": "midterm",
      "title": "Runtime Clock Breakdown",
      "story": "A motor controller logs total operating time as an integer number of seconds.",
      "prompt": "Read `total_seconds` (non-negative int). Break it into whole hours, remaining minutes, and remaining seconds, and print them formatted as `HH:MM:SS` with two-digit zero padding (for example `01:02:05`).",
      "task": "Read `total_seconds` (non-negative int). Break it into whole hours, remaining minutes, and remaining seconds, and print them formatted as `HH:MM:SS` with two-digit zero padding (for example `01:02:05`).",
      "starter": "total_seconds = int(input())\n# extract hours, minutes, seconds\n",
      "visibleExample": {
        "input": "3725",
        "output": "01:02:05"
      },
      "examples": [
        {
          "stdin": "3725\n",
          "out": "01:02:05"
        },
        {
          "stdin": "0\n",
          "out": "00:00:00"
        }
      ],
      "tests": [
        {
          "name": "3725 seconds",
          "stdin": "3725\n"
        },
        {
          "name": "Zero seconds",
          "stdin": "0\n"
        }
      ],
      "hints": [
        "There are 3600 seconds in an hour and 60 seconds in a minute.",
        "Use `//` for whole units and `%` for the leftover seconds after extracting hours and minutes.",
        "In an f-string, `:02d` pads an integer to at least two digits with leading zeros."
      ]
    },
    {
      "id": "c-w02-voltage-to-pressure",
      "type": "code",
      "mode": "program",
      "fn": null,
      "w": 2,
      "week": 2,
      "topicId": "w02_ops",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "construction",
      "skills": [
        "types_ops",
        "io"
      ],
      "examTag": "midterm",
      "title": "Transducer Voltage to Pressure",
      "story": "A pressure sensor outputs 0.5 V at 0 bar and scales linearly at 2.5 bar per volt above 0.5 V.",
      "prompt": "Read a sensor voltage `v` (float). Compute `pressure = (v - 0.5) * 2.5` and print `Pressure: <value to 2 decimals> bar`.",
      "task": "Read a sensor voltage `v` (float). Compute `pressure = (v - 0.5) * 2.5` and print `Pressure: <value to 2 decimals> bar`.",
      "starter": "v = float(input())\n# convert voltage to bar\n",
      "visibleExample": {
        "input": "2.5",
        "output": "Pressure: 5.00 bar"
      },
      "examples": [
        {
          "stdin": "2.5\n",
          "out": "Pressure: 5.00 bar"
        },
        {
          "stdin": "0.5\n",
          "out": "Pressure: 0.00 bar"
        }
      ],
      "tests": [
        {
          "name": "2.5 V reading",
          "stdin": "2.5\n"
        },
        {
          "name": "0.5 V zero point",
          "stdin": "0.5\n"
        }
      ],
      "hints": [
        "Subtract the 0.5 V offset BEFORE multiplying by 2.5.",
        "Check parentheses so subtraction happens first.",
        "Format the output string with `: .2f` (no space) and exact unit `bar`."
      ]
    },
    {
      "id": "c-w02-cable-reels",
      "type": "code",
      "mode": "program",
      "fn": null,
      "w": 2,
      "week": 2,
      "topicId": "w02_ops",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "construction",
      "skills": [
        "types_ops",
        "io"
      ],
      "examTag": "midterm",
      "title": "Cable Reel Packing",
      "story": "Ethernet cable is cut from standard reels of fixed length.",
      "prompt": "Read `total_meters` (int) and `reel_length` (int) on separate lines. Print two lines:\n`Full reels: <quotient>`\n`Leftover m: <remainder>`",
      "task": "Read `total_meters` (int) and `reel_length` (int) on separate lines. Print two lines:\n`Full reels: <quotient>`\n`Leftover m: <remainder>`",
      "starter": "total_meters = int(input())\nreel_length = int(input())\n# compute full reels and leftover meters\n",
      "visibleExample": {
        "input": "250\n60",
        "output": "Full reels: 4\nLeftover m: 10"
      },
      "examples": [
        {
          "stdin": "250\n60\n",
          "out": "Full reels: 4\nLeftover m: 10"
        },
        {
          "stdin": "180\n45\n",
          "out": "Full reels: 4\nLeftover m: 0"
        }
      ],
      "tests": [
        {
          "name": "250 m on 60 m reels",
          "stdin": "250\n60\n"
        },
        {
          "name": "Exact multiple",
          "stdin": "180\n45\n"
        }
      ],
      "hints": [
        "Integer floor division `//` tells you how many complete reels are filled.",
        "Modulo `%` gives the remaining meters after removing complete reels.",
        "Match the exact capitalization and colon spacing of both output lines."
      ]
    },
    {
      "id": "c-w02-compound-growth",
      "type": "code",
      "mode": "program",
      "fn": null,
      "w": 2,
      "week": 2,
      "topicId": "w02_ops",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "construction",
      "skills": [
        "types_ops",
        "io"
      ],
      "examTag": "midterm",
      "title": "Sensor Drift Forecast",
      "story": "A calibration drift model compounds a small percentage factor each year: `final = initial * (1 + rate) ** years`.",
      "prompt": "Read `initial` (float), `rate_pct` (float, e.g. `2.5` for 2.5%), and `years` (int) on separate lines. Print the projected value to 3 decimal places.",
      "task": "Read `initial` (float), `rate_pct` (float, e.g. `2.5` for 2.5%), and `years` (int) on separate lines. Print the projected value to 3 decimal places.",
      "starter": "initial = float(input())\nrate_pct = float(input())\nyears = int(input())\n# compute compounded projection\n",
      "visibleExample": {
        "input": "100\n5\n2",
        "output": "110.250"
      },
      "examples": [
        {
          "stdin": "100\n5\n2\n",
          "out": "110.250"
        },
        {
          "stdin": "250\n2.5\n4\n",
          "out": "275.953"
        }
      ],
      "tests": [
        {
          "name": "100 at 5% for 2 years",
          "stdin": "100\n5\n2\n"
        },
        {
          "name": "250 at 2.5% for 4 years",
          "stdin": "250\n2.5\n4\n"
        }
      ],
      "hints": [
        "Convert `rate_pct` into a decimal fraction by dividing by 100 first.",
        "Raise `(1 + rate)` to the power `years` before multiplying by `initial`.",
        "Print the final result formatted to 3 decimal places."
      ]
    },
    {
      "id": "c-w02-receipt-tax-mod",
      "type": "code",
      "mode": "program",
      "fn": null,
      "w": 2,
      "week": 2,
      "topicId": "w02_ops",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "modification",
      "skills": [
        "types_ops",
        "io"
      ],
      "examTag": "midterm",
      "title": "Lab Parts Invoice with Discount & VAT",
      "story": "The starter script computes a raw subtotal, but now orders get a 10% student lab discount FIRST and then 20% VAT on the discounted amount.",
      "prompt": "Modify the starter code so it reads `unit_price` (float) and `qty` (int), applies a 10% discount to the subtotal, adds 20% VAT on the discounted price, and prints:\n`Subtotal: <2 dec>`\n`Total: <2 dec>`",
      "task": "Modify the starter code so it reads `unit_price` (float) and `qty` (int), applies a 10% discount to the subtotal, adds 20% VAT on the discounted price, and prints:\n`Subtotal: <2 dec>`\n`Total: <2 dec>`",
      "starter": "unit_price = float(input())\nqty = int(input())\nsubtotal = unit_price * qty\nprint(f\"Subtotal: {subtotal:.2f}\")\n",
      "visibleExample": {
        "input": "40.0\n5",
        "output": "Subtotal: 200.00\nTotal: 216.00"
      },
      "examples": [
        {
          "stdin": "40.0\n5\n",
          "out": "Subtotal: 200.00\nTotal: 216.00"
        },
        {
          "stdin": "12.5\n3\n",
          "out": "Subtotal: 37.50\nTotal: 40.50"
        }
      ],
      "tests": [
        {
          "name": "5 sensors at 40.00",
          "stdin": "40.0\n5\n"
        },
        {
          "name": "3 relays at 12.50",
          "stdin": "12.5\n3\n"
        }
      ],
      "hints": [
        "Keep the subtotal calculation for the first output line.",
        "A 10% discount leaves 90% of the subtotal; adding 20% VAT multiplies the discounted price by 1.20.",
        "Print both Subtotal and Total formatted to 2 decimal places."
      ]
    },
    {
      "id": "c-w02-temp-table-row",
      "type": "code",
      "mode": "program",
      "fn": null,
      "w": 2,
      "week": 2,
      "topicId": "w02_ops",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "construction",
      "skills": [
        "types_ops",
        "io"
      ],
      "examTag": "midterm",
      "title": "Celsius-Kelvin-Fahrenheit Report",
      "story": "A cryogenic test bench reports each temperature in three scales on a single aligned line.",
      "prompt": "Read `c` (Celsius, float). Compute `k = c + 273.15` and `f = c * 9 / 5 + 32`. Print one line: `<c:.1f> C | <k:.2f> K | <f:.1f> F`.",
      "task": "Read `c` (Celsius, float). Compute `k = c + 273.15` and `f = c * 9 / 5 + 32`. Print one line: `<c:.1f> C | <k:.2f> K | <f:.1f> F`.",
      "starter": "c = float(input())\n# compute Kelvin and Fahrenheit and print\n",
      "visibleExample": {
        "input": "0",
        "output": "0.0 C | 273.15 K | 32.0 F"
      },
      "examples": [
        {
          "stdin": "0\n",
          "out": "0.0 C | 273.15 K | 32.0 F"
        },
        {
          "stdin": "100\n",
          "out": "100.0 C | 373.15 K | 212.0 F"
        }
      ],
      "tests": [
        {
          "name": "Water freezing",
          "stdin": "0\n"
        },
        {
          "name": "Water boiling",
          "stdin": "100\n"
        }
      ],
      "hints": [
        "Kelvin is Celsius + 273.15; Fahrenheit is Celsius * 9 / 5 + 32.",
        "Check the required decimal precision for each scale: 1 decimal for C and F, 2 decimals for K.",
        "Use one f-string with ` | ` separators."
      ]
    },
    {
      "id": "c-w02-resistor-bands",
      "type": "code",
      "mode": "program",
      "fn": null,
      "w": 2,
      "week": 2,
      "topicId": "w02_ops",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "transfer",
      "skills": [
        "types_ops",
        "io"
      ],
      "examTag": "midterm",
      "title": "Three-Band Resistor Decoder",
      "story": "Three-band resistors encode resistance as `(band1 * 10 + band2) * (10 ** multiplier)` ohms.",
      "prompt": "Read three integers on separate lines: `band1`, `band2`, and `multiplier`. Compute resistance in ohms, and print BOTH ohms and kilo-ohms formatted as:\n`<ohms> ohm (<kohms:.2f> kOhm)`",
      "task": "Read three integers on separate lines: `band1`, `band2`, and `multiplier`. Compute resistance in ohms, and print BOTH ohms and kilo-ohms formatted as:\n`<ohms> ohm (<kohms:.2f> kOhm)`",
      "starter": "band1 = int(input())\nband2 = int(input())\nmultiplier = int(input())\n# decode resistance\n",
      "visibleExample": {
        "input": "4\n7\n2",
        "output": "4700 ohm (4.70 kOhm)"
      },
      "examples": [
        {
          "stdin": "4\n7\n2\n",
          "out": "4700 ohm (4.70 kOhm)"
        },
        {
          "stdin": "2\n2\n1\n",
          "out": "220 ohm (0.22 kOhm)"
        }
      ],
      "tests": [
        {
          "name": "4.7 kOhm (4, 7, 2)",
          "stdin": "4\n7\n2\n"
        },
        {
          "name": "220 ohm (2, 2, 1)",
          "stdin": "2\n2\n1\n"
        }
      ],
      "hints": [
        "Combine the first two digits into a two-digit number: `band1 * 10 + band2`.",
        "Multiply by `10 ** multiplier` for ohms, then divide by `1000` with `/` for kilo-ohms.",
        "Keep `ohms` as an integer and format `kohms` with `:.2f`."
      ]
    },
    {
      "id": "c-w02-weighted-grade",
      "type": "code",
      "mode": "program",
      "fn": null,
      "w": 2,
      "week": 2,
      "topicId": "w02_ops",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "construction",
      "skills": [
        "types_ops",
        "io"
      ],
      "examTag": "midterm",
      "title": "Weighted Lab & Exam Score",
      "story": "An engineering module weights Lab 25%, Midterm 35%, and Final 40%.",
      "prompt": "Read `lab`, `midterm`, and `final` (three floats, one per line). Compute the weighted average and print `Score: <value to 2 decimals>` and `Pass: <True/False>` (True if score >= 60.0) on two lines.",
      "task": "Read `lab`, `midterm`, and `final` (three floats, one per line). Compute the weighted average and print `Score: <value to 2 decimals>` and `Pass: <True/False>` (True if score >= 60.0) on two lines.",
      "starter": "lab = float(input())\nmidterm = float(input())\nfinal = float(input())\n# compute weighted score and pass boolean\n",
      "visibleExample": {
        "input": "80\n70\n90",
        "output": "Score: 80.50\nPass: True"
      },
      "examples": [
        {
          "stdin": "80\n70\n90\n",
          "out": "Score: 80.50\nPass: True"
        },
        {
          "stdin": "60\n60\n60\n",
          "out": "Score: 60.00\nPass: True"
        }
      ],
      "tests": [
        {
          "name": "Clear pass",
          "stdin": "80\n70\n90\n"
        },
        {
          "name": "Exact boundary 60",
          "stdin": "60\n60\n60\n"
        }
      ],
      "hints": [
        "Multiply each component by its decimal weight (0.25, 0.35, 0.40) and sum them.",
        "A comparison expression like `score >= 60.0` directly produces `True` or `False`.",
        "Print Score to 2 decimals on line 1 and Pass boolean on line 2."
      ]
    },
    {
      "id": "c-w03-shaft-tolerance",
      "type": "code",
      "mode": "program",
      "fn": null,
      "w": 3,
      "week": 3,
      "topicId": "w03_cond",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "construction",
      "skills": [
        "cond",
        "types_ops"
      ],
      "examTag": "midterm",
      "title": "Machined Shaft Tolerance Check",
      "story": "A CNC lathe produces shafts with a nominal diameter and symmetric tolerance.",
      "prompt": "Read `measured`, `nominal`, and `tolerance` (three floats, one per line). Print `ACCEPT` if `nominal - tolerance <= measured <= nominal + tolerance`, `UNDERSIZE` if below the lower bound, or `OVERSIZE` if above the upper bound.",
      "task": "Read `measured`, `nominal`, and `tolerance` (three floats, one per line). Print `ACCEPT` if `nominal - tolerance <= measured <= nominal + tolerance`, `UNDERSIZE` if below the lower bound, or `OVERSIZE` if above the upper bound.",
      "starter": "measured = float(input())\nnominal = float(input())\ntolerance = float(input())\n# classify shaft measurement\n",
      "visibleExample": {
        "input": "20.1\n20.0\n0.2",
        "output": "ACCEPT"
      },
      "examples": [
        {
          "stdin": "20.1\n20.0\n0.2\n",
          "out": "ACCEPT"
        },
        {
          "stdin": "19.7\n20.0\n0.2\n",
          "out": "UNDERSIZE"
        }
      ],
      "tests": [
        {
          "name": "Within tolerance",
          "stdin": "20.1\n20.0\n0.2\n"
        },
        {
          "name": "Too small",
          "stdin": "19.7\n20.0\n0.2\n"
        }
      ],
      "hints": [
        "Compute the lower bound (`nominal - tolerance`) and upper bound (`nominal + tolerance`) first.",
        "Check boundary cases: measurements equal to either limit should print `ACCEPT`.",
        "Use an `if / elif / else` structure covering undersize, oversize, and accept."
      ]
    },
    {
      "id": "c-w03-battery-soc-band",
      "type": "code",
      "mode": "program",
      "fn": null,
      "w": 3,
      "week": 3,
      "topicId": "w03_cond",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "construction",
      "skills": [
        "cond"
      ],
      "examTag": "midterm",
      "title": "Battery State-of-Charge Band",
      "story": "An EV dashboard groups battery percentage into five safety bands.",
      "prompt": "Read `soc` (int). Print:\n- `INVALID` if `soc < 0` or `soc > 100`\n- `FULL` if `soc >= 80`\n- `NORMAL` if `soc >= 40`\n- `LOW` if `soc >= 15`\n- `CRITICAL` otherwise.",
      "task": "Read `soc` (int). Print:\n- `INVALID` if `soc < 0` or `soc > 100`\n- `FULL` if `soc >= 80`\n- `NORMAL` if `soc >= 40`\n- `LOW` if `soc >= 15`\n- `CRITICAL` otherwise.",
      "starter": "soc = int(input())\n# classify battery SoC\n",
      "visibleExample": {
        "input": "80",
        "output": "FULL"
      },
      "examples": [
        {
          "stdin": "80\n",
          "out": "FULL"
        },
        {
          "stdin": "105\n",
          "out": "INVALID"
        }
      ],
      "tests": [
        {
          "name": "Full at 80",
          "stdin": "80\n"
        },
        {
          "name": "Invalid over 100",
          "stdin": "105\n"
        }
      ],
      "hints": [
        "Validate the range `0..100` FIRST so values like 105 or -1 are caught before the thresholds.",
        "Order the remaining `elif` thresholds strictly from highest (`>= 80`) down to lowest (`>= 15`).",
        "Test exact boundaries 0, 15, 40, 80, and 100."
      ]
    },
    {
      "id": "c-w03-triangle-truss",
      "type": "code",
      "mode": "program",
      "fn": null,
      "w": 3,
      "week": 3,
      "topicId": "w03_cond",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "construction",
      "skills": [
        "cond"
      ],
      "examTag": "midterm",
      "title": "Truss Triangle Validator",
      "story": "Three steel struts can form a rigid triangle only if all lengths are positive and every pair sums to strictly more than the third.",
      "prompt": "Read three floats `a`, `b`, `c` on separate lines. If they cannot form a valid triangle, print `INVALID`. Otherwise print `EQUILATERAL` (all 3 equal), `ISOSCELES` (exactly 2 equal), or `SCALENE` (all 3 different).",
      "task": "Read three floats `a`, `b`, `c` on separate lines. If they cannot form a valid triangle, print `INVALID`. Otherwise print `EQUILATERAL` (all 3 equal), `ISOSCELES` (exactly 2 equal), or `SCALENE` (all 3 different).",
      "starter": "a = float(input())\nb = float(input())\nc = float(input())\n# validate and classify triangle\n",
      "visibleExample": {
        "input": "3\n4\n5",
        "output": "SCALENE"
      },
      "examples": [
        {
          "stdin": "3\n4\n5\n",
          "out": "SCALENE"
        },
        {
          "stdin": "1\n2\n3\n",
          "out": "INVALID"
        }
      ],
      "tests": [
        {
          "name": "3-4-5 scalene",
          "stdin": "3\n4\n5\n"
        },
        {
          "name": "Degenerate 1-2-3",
          "stdin": "1\n2\n3\n"
        }
      ],
      "hints": [
        "Check validity FIRST: all sides must be `> 0`, and `a + b > c`, `a + c > b`, and `b + c > a`.",
        "Check equilateral (`a == b == c`) BEFORE isosceles, otherwise an equilateral triangle would match the 2-equal rule.",
        "Remember a flat degenerate triple like 1, 2, 3 is INVALID because 1 + 2 is not strictly greater than 3."
      ]
    },
    {
      "id": "c-w03-pump-interlock-mod",
      "type": "code",
      "mode": "program",
      "fn": null,
      "w": 3,
      "week": 3,
      "topicId": "w03_cond",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "modification",
      "skills": [
        "cond"
      ],
      "examTag": "midterm",
      "title": "Upgrade Pump Safety Interlock",
      "story": "The starter pump controller only checks water level, but engineering added an emergency stop switch (`estop`) and maximum pressure limit.",
      "prompt": "Modify the starter code so it reads `level` (int, %), `pressure` (float, bar), and `estop` (int: `1` = pressed, `0` = normal) on separate lines.\nPrint `HALT` if `estop == 1` OR `pressure > 8.5`. Otherwise print `PUMP_ON` if `level < 30`, or `STANDBY` if `level >= 30`.",
      "task": "Modify the starter code so it reads `level` (int, %), `pressure` (float, bar), and `estop` (int: `1` = pressed, `0` = normal) on separate lines.\nPrint `HALT` if `estop == 1` OR `pressure > 8.5`. Otherwise print `PUMP_ON` if `level < 30`, or `STANDBY` if `level >= 30`.",
      "starter": "level = int(input())\nif level < 30:\n    print(\"PUMP_ON\")\nelse:\n    print(\"STANDBY\")\n",
      "visibleExample": {
        "input": "20\n4.0\n0",
        "output": "PUMP_ON"
      },
      "examples": [
        {
          "stdin": "20\n4.0\n0\n",
          "out": "PUMP_ON"
        },
        {
          "stdin": "10\n3.0\n1\n",
          "out": "HALT"
        }
      ],
      "tests": [
        {
          "name": "Low level, safe",
          "stdin": "20\n4.0\n0\n"
        },
        {
          "name": "E-stop overrides low level",
          "stdin": "10\n3.0\n1\n"
        }
      ],
      "hints": [
        "Read the two extra inputs (`pressure` as float, `estop` as int) right after `level`.",
        "Safety halts (`estop == 1 or pressure > 8.5`) must have top priority before checking `level`.",
        "Check boundary `pressure == 8.5`: only strictly greater than 8.5 triggers HALT."
      ]
    },
    {
      "id": "c-w03-quadrant-locator",
      "type": "code",
      "mode": "program",
      "fn": null,
      "w": 3,
      "week": 3,
      "topicId": "w03_cond",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "construction",
      "skills": [
        "cond"
      ],
      "examTag": "midterm",
      "title": "2D Plotter Quadrant Locator",
      "story": "A CNC gantry reports head coordinates `(x, y)` relative to the origin.",
      "prompt": "Read `x` and `y` (two ints, one per line). Print `ORIGIN` if both are 0, `X_AXIS` if `y == 0` (and `x != 0`), `Y_AXIS` if `x == 0` (and `y != 0`), or `Q1`, `Q2`, `Q3`, `Q4` for the standard Cartesian quadrants.",
      "task": "Read `x` and `y` (two ints, one per line). Print `ORIGIN` if both are 0, `X_AXIS` if `y == 0` (and `x != 0`), `Y_AXIS` if `x == 0` (and `y != 0`), or `Q1`, `Q2`, `Q3`, `Q4` for the standard Cartesian quadrants.",
      "starter": "x = int(input())\ny = int(input())\n# classify coordinates\n",
      "visibleExample": {
        "input": "4\n7",
        "output": "Q1"
      },
      "examples": [
        {
          "stdin": "4\n7\n",
          "out": "Q1"
        },
        {
          "stdin": "0\n0\n",
          "out": "ORIGIN"
        }
      ],
      "tests": [
        {
          "name": "First quadrant",
          "stdin": "4\n7\n"
        },
        {
          "name": "Origin",
          "stdin": "0\n0\n"
        }
      ],
      "hints": [
        "Handle `ORIGIN` (`x == 0 and y == 0`) BEFORE checking individual axes.",
        "Notice that a point on the X-axis has `y == 0`, while a point on the Y-axis has `x == 0`.",
        "Once zero cases are ruled out, check signs of `(x, y)` for Q1 (+,+), Q2 (-,+), Q3 (-,-), and Q4 (+,-)."
      ]
    },
    {
      "id": "c-w03-safe-calc",
      "type": "code",
      "mode": "program",
      "fn": null,
      "w": 3,
      "week": 3,
      "topicId": "w03_cond",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "construction",
      "skills": [
        "cond",
        "types_ops"
      ],
      "examTag": "midterm",
      "title": "Guarded Bench Calculator",
      "story": "A microcontroller console runs basic arithmetic operations safely without crashing on zero division.",
      "prompt": "Read `a` (float), `op` (one of `+`, `-`, `*`, `/`), and `b` (float) on separate lines. If `op == '/'` and `b == 0`, print `DIV_ZERO`. If `op` is not one of the four operators, print `BAD_OP`. Otherwise print the result to 2 decimal places.",
      "task": "Read `a` (float), `op` (one of `+`, `-`, `*`, `/`), and `b` (float) on separate lines. If `op == '/'` and `b == 0`, print `DIV_ZERO`. If `op` is not one of the four operators, print `BAD_OP`. Otherwise print the result to 2 decimal places.",
      "starter": "a = float(input())\nop = input()\nb = float(input())\n# evaluate safely\n",
      "visibleExample": {
        "input": "12.5\n+\n3.25",
        "output": "15.75"
      },
      "examples": [
        {
          "stdin": "12.5\n+\n3.25\n",
          "out": "15.75"
        },
        {
          "stdin": "10\n/\n0\n",
          "out": "DIV_ZERO"
        }
      ],
      "tests": [
        {
          "name": "Addition",
          "stdin": "12.5\n+\n3.25\n"
        },
        {
          "name": "Division by zero",
          "stdin": "10\n/\n0\n"
        }
      ],
      "hints": [
        "Branch on `op` with `if / elif / else` so invalid symbols fall through to `BAD_OP`.",
        "Inside the `/` branch, check `b == 0` BEFORE performing `a / b`.",
        "Format numeric answers with `:.2f`."
      ]
    },
    {
      "id": "c-w03-max-of-three",
      "type": "code",
      "mode": "program",
      "fn": null,
      "w": 3,
      "week": 3,
      "topicId": "w03_cond",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "transfer",
      "skills": [
        "cond"
      ],
      "examTag": "midterm",
      "title": "Peak Channel of Three Probes",
      "story": "Three redundant sensors report temperature; the safety controller must pick the highest reading using conditionals (without calling `max()`).",
      "prompt": "Read three floats `a`, `b`, `c` on separate lines and print the largest value formatted to 1 decimal place.",
      "task": "Read three floats `a`, `b`, `c` on separate lines and print the largest value formatted to 1 decimal place.",
      "starter": "a = float(input())\nb = float(input())\nc = float(input())\n# find and print the largest reading\n",
      "visibleExample": {
        "input": "21.4\n35.2\n28.9",
        "output": "35.2"
      },
      "examples": [
        {
          "stdin": "21.4\n35.2\n28.9\n",
          "out": "35.2"
        },
        {
          "stdin": "-12.5\n-4.0\n-9.1\n",
          "out": "-4.0"
        }
      ],
      "tests": [
        {
          "name": "Middle largest",
          "stdin": "21.4\n35.2\n28.9\n"
        },
        {
          "name": "All negative",
          "stdin": "-12.5\n-4.0\n-9.1\n"
        }
      ],
      "hints": [
        "Start by assuming `best = a`, then update `best` whenever `b` or `c` is larger.",
        "Using two separate `if` statements (not `elif`) handles ties and negative numbers cleanly.",
        "Format `best` to 1 decimal place."
      ]
    },
    {
      "id": "c-w03-hysteresis-fan",
      "type": "code",
      "mode": "program",
      "fn": null,
      "w": 3,
      "week": 3,
      "topicId": "w03_cond",
      "difficulty": "stretch",
      "diff": 4,
      "cognitive": "transfer",
      "skills": [
        "cond"
      ],
      "examTag": "final",
      "title": "Thermostat Hysteresis Controller",
      "story": "To prevent rapid on/off chatter, a cooling fan stays ON if it was already ON and `temp > 45`, turns ON if `temp >= 55`, and turns OFF otherwise.",
      "prompt": "Read `temp` (float) and `fan_on` (int: `1` if currently on, `0` if currently off) on separate lines. Print `ON` or `OFF` for the next state.",
      "task": "Read `temp` (float) and `fan_on` (int: `1` if currently on, `0` if currently off) on separate lines. Print `ON` or `OFF` for the next state.",
      "starter": "temp = float(input())\nfan_on = int(input())\n# decide next fan state\n",
      "visibleExample": {
        "input": "56.0\n0",
        "output": "ON"
      },
      "examples": [
        {
          "stdin": "56.0\n0\n",
          "out": "ON"
        },
        {
          "stdin": "50.0\n1\n",
          "out": "ON"
        }
      ],
      "tests": [
        {
          "name": "Hot turns fan on",
          "stdin": "56.0\n0\n"
        },
        {
          "name": "Deadband keeps ON fan on",
          "stdin": "50.0\n1\n"
        }
      ],
      "hints": [
        "In the deadband between 45 and 55, the fan keeps its previous state.",
        "Combine the two ON conditions with `or`: either `temp >= 55` OR (`fan_on == 1` and `temp > 45`).",
        "Check boundary `temp == 45.0` when `fan_on == 1`: strictly `> 45` keeps it ON, so 45.0 turns OFF."
      ]
    },
    {
      "id": "c-w04-odd-sum-range",
      "type": "code",
      "mode": "program",
      "fn": null,
      "w": 4,
      "week": 4,
      "topicId": "w04_for",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "construction",
      "skills": [
        "for",
        "cond"
      ],
      "examTag": "midterm",
      "title": "Sum of Odd Channels",
      "story": "Only odd-numbered channels `1, 3, 5, ...` up to `n` carry active load.",
      "prompt": "Read integer `n` (`n >= 0`). Compute and print the sum of all odd integers from `1` to `n` inclusive.",
      "task": "Read integer `n` (`n >= 0`). Compute and print the sum of all odd integers from `1` to `n` inclusive.",
      "starter": "n = int(input())\n# sum odd integers from 1 to n\n",
      "visibleExample": {
        "input": "7",
        "output": "16"
      },
      "examples": [
        {
          "stdin": "7\n",
          "out": "16"
        },
        {
          "stdin": "6\n",
          "out": "9"
        }
      ],
      "tests": [
        {
          "name": "n = 7",
          "stdin": "7\n"
        },
        {
          "name": "n = 6",
          "stdin": "6\n"
        }
      ],
      "hints": [
        "Initialize `total = 0` before the loop.",
        "You can step directly through odd numbers with `range(1, n + 1, 2)` or filter with `i % 2 == 1`.",
        "Verify your loop handles `n = 0` cleanly (printing 0)."
      ]
    },
    {
      "id": "c-w04-resistor-ladder",
      "type": "code",
      "mode": "program",
      "fn": null,
      "w": 4,
      "week": 4,
      "topicId": "w04_for",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "construction",
      "skills": [
        "for",
        "io"
      ],
      "examTag": "midterm",
      "title": "Series Resistor Ladder Table",
      "story": "Connecting `k` identical resistors of value `r` ohms in series yields `k * r` ohms.",
      "prompt": "Read `r` (int, ohms) and `count` (int, `>= 1`) on separate lines. Print `count` lines formatted as `<k>x -> <k*r> ohm` for `k = 1, 2, ..., count`.",
      "task": "Read `r` (int, ohms) and `count` (int, `>= 1`) on separate lines. Print `count` lines formatted as `<k>x -> <k*r> ohm` for `k = 1, 2, ..., count`.",
      "starter": "r = int(input())\ncount = int(input())\n# print the series table\n",
      "visibleExample": {
        "input": "220\n3",
        "output": "1x -> 220 ohm\n2x -> 440 ohm\n3x -> 660 ohm"
      },
      "examples": [
        {
          "stdin": "220\n3\n",
          "out": "1x -> 220 ohm\n2x -> 440 ohm\n3x -> 660 ohm"
        },
        {
          "stdin": "100\n1\n",
          "out": "1x -> 100 ohm"
        }
      ],
      "tests": [
        {
          "name": "220 ohm x 3",
          "stdin": "220\n3\n"
        },
        {
          "name": "100 ohm x 1",
          "stdin": "100\n1\n"
        }
      ],
      "hints": [
        "Use `range(1, count + 1)` so `k` starts at 1 and includes `count`.",
        "Inside the loop compute `k * r` and print using an f-string.",
        "Check exact arrow spacing: `1x -> 220 ohm`."
      ]
    },
    {
      "id": "c-w04-ascii-bar-chart",
      "type": "code",
      "mode": "program",
      "fn": null,
      "w": 4,
      "week": 4,
      "topicId": "w04_for",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "construction",
      "skills": [
        "for",
        "io"
      ],
      "examTag": "midterm",
      "title": "ASCII Telemetry Bar Chart",
      "story": "A lightweight terminal dashboard draws horizontal bar charts using `#` characters.",
      "prompt": "Read `n` (int), followed by `n` non-negative integer readings on separate lines. For each reading `v` (1-indexed label `S1`, `S2`, ...), print `S<idx>: ` followed by `v` copies of `#` (for `v = 0`, print `S<idx>: ` with no `#`).",
      "task": "Read `n` (int), followed by `n` non-negative integer readings on separate lines. For each reading `v` (1-indexed label `S1`, `S2`, ...), print `S<idx>: ` followed by `v` copies of `#` (for `v = 0`, print `S<idx>: ` with no `#`).",
      "starter": "n = int(input())\n# read n values and print bars\n",
      "visibleExample": {
        "input": "3\n4\n1\n3",
        "output": "S1: ####\nS2: #\nS3: ###"
      },
      "examples": [
        {
          "stdin": "3\n4\n1\n3\n",
          "out": "S1: ####\nS2: #\nS3: ###"
        },
        {
          "stdin": "2\n0\n5\n",
          "out": "S1: \nS2: #####"
        }
      ],
      "tests": [
        {
          "name": "Three sensors",
          "stdin": "3\n4\n1\n3\n"
        },
        {
          "name": "Includes zero",
          "stdin": "2\n0\n5\n"
        }
      ],
      "hints": [
        "Loop `i` over `range(1, n + 1)` so sensor labels start at `S1`.",
        "Use string repetition `'#' * v` to create `v` hash symbols.",
        "Notice `'#' * 0` cleanly produces the empty string."
      ]
    },
    {
      "id": "c-w04-over-limit-mod",
      "type": "code",
      "mode": "program",
      "fn": null,
      "w": 4,
      "week": 4,
      "topicId": "w04_for",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "modification",
      "skills": [
        "for",
        "cond"
      ],
      "examTag": "midterm",
      "title": "Extend Reading Sum to Count Alerts",
      "story": "The starter loop computes the sum of `n` temperature samples. Engineering now needs BOTH the average and the count of readings strictly above 70 C.",
      "prompt": "Modify the starter program so it reads `n` (int, `>= 1`) followed by `n` floats, and prints two lines:\n`Avg: <mean to 1 decimal>`\n`Alerts: <count of readings > 70>`",
      "task": "Modify the starter program so it reads `n` (int, `>= 1`) followed by `n` floats, and prints two lines:\n`Avg: <mean to 1 decimal>`\n`Alerts: <count of readings > 70>`",
      "starter": "n = int(input())\ntotal = 0.0\nfor _ in range(n):\n    t = float(input())\n    total += t\nprint(f\"Avg: {total / n:.1f}\")\n",
      "visibleExample": {
        "input": "4\n65.0\n72.5\n70.0\n80.5",
        "output": "Avg: 72.0\nAlerts: 2"
      },
      "examples": [
        {
          "stdin": "4\n65.0\n72.5\n70.0\n80.5\n",
          "out": "Avg: 72.0\nAlerts: 2"
        },
        {
          "stdin": "3\n20\n30\n40\n",
          "out": "Avg: 30.0\nAlerts: 0"
        }
      ],
      "tests": [
        {
          "name": "Mixed batch",
          "stdin": "4\n65.0\n72.5\n70.0\n80.5\n"
        },
        {
          "name": "No alerts",
          "stdin": "3\n20\n30\n40\n"
        }
      ],
      "hints": [
        "Add a second accumulator `alerts = 0` initialized BEFORE the loop.",
        "Inside the loop, check `if t > 70:` (strictly greater than 70) and increment `alerts`.",
        "Keep the existing `Avg:` printout and print `Alerts:` on the second line."
      ]
    },
    {
      "id": "c-w04-serial-digit-sum",
      "type": "code",
      "mode": "program",
      "fn": null,
      "w": 4,
      "week": 4,
      "topicId": "w04_for",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "transfer",
      "skills": [
        "for",
        "cond"
      ],
      "examTag": "midterm",
      "title": "Serial Number Digit Checksum",
      "story": "Hardware serial tags mix letters, hyphens, and digits (e.g. `MTR-402-B9`). A checksum adds only the numeric digits.",
      "prompt": "Read a serial string `code`. Loop through each character, sum the integer values of all characters `'0'`..`'9'`, and print the total.",
      "task": "Read a serial string `code`. Loop through each character, sum the integer values of all characters `'0'`..`'9'`, and print the total.",
      "starter": "code = input()\n# sum all digit characters in code\n",
      "visibleExample": {
        "input": "MTR-402-B9",
        "output": "15"
      },
      "examples": [
        {
          "stdin": "MTR-402-B9\n",
          "out": "15"
        },
        {
          "stdin": "SENSOR-OK\n",
          "out": "0"
        }
      ],
      "tests": [
        {
          "name": "Motor tag",
          "stdin": "MTR-402-B9\n"
        },
        {
          "name": "No digits",
          "stdin": "SENSOR-OK\n"
        }
      ],
      "hints": [
        "Iterate character-by-character with `for ch in code:`.",
        "Check whether `ch` is a digit using `ch.isdigit()` or `'0' <= ch <= '9'`.",
        "Convert each digit character with `int(ch)` before adding to your accumulator."
      ]
    },
    {
      "id": "c-w04-divisor-list",
      "type": "code",
      "mode": "program",
      "fn": null,
      "w": 4,
      "week": 4,
      "topicId": "w04_for",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "construction",
      "skills": [
        "for",
        "cond"
      ],
      "examTag": "midterm",
      "title": "Gear Ratio Divisor Finder",
      "story": "When designing gear trains, engineers find all integer divisors of a tooth count `n`.",
      "prompt": "Read positive integer `n`. Print all positive divisors of `n` in ascending order on one line separated by single spaces (no trailing space).",
      "task": "Read positive integer `n`. Print all positive divisors of `n` in ascending order on one line separated by single spaces (no trailing space).",
      "starter": "n = int(input())\n# print all positive divisors of n\n",
      "visibleExample": {
        "input": "12",
        "output": "1 2 3 4 6 12"
      },
      "examples": [
        {
          "stdin": "12\n",
          "out": "1 2 3 4 6 12"
        },
        {
          "stdin": "7\n",
          "out": "1 7"
        }
      ],
      "tests": [
        {
          "name": "12 teeth",
          "stdin": "12\n"
        },
        {
          "name": "Prime 7",
          "stdin": "7\n"
        }
      ],
      "hints": [
        "Check every integer `d` in `range(1, n + 1)` with `n % d == 0`.",
        "Collect matching divisors (or print cleanly with spaces) so there is no extra trailing space.",
        "Verify `n = 1` prints just `1`."
      ]
    },
    {
      "id": "c-w04-number-pyramid",
      "type": "code",
      "mode": "program",
      "fn": null,
      "w": 4,
      "week": 4,
      "topicId": "w04_for",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "construction",
      "skills": [
        "for",
        "loops_control"
      ],
      "examTag": "final",
      "title": "Nested Calibration Matrix Rows",
      "story": "A calibration grid labels each row `r` from `1` to `n` with the sequence `1 2 ... r`.",
      "prompt": "Read positive integer `n`. Using nested `for` loops, print `n` lines where line `r` (1..n) contains integers `1` through `r` separated by single spaces.",
      "task": "Read positive integer `n`. Using nested `for` loops, print `n` lines where line `r` (1..n) contains integers `1` through `r` separated by single spaces.",
      "starter": "n = int(input())\n# print triangular rows 1..r\n",
      "visibleExample": {
        "input": "3",
        "output": "1\n1 2\n1 2 3"
      },
      "examples": [
        {
          "stdin": "3\n",
          "out": "1\n1 2\n1 2 3"
        },
        {
          "stdin": "1\n",
          "out": "1"
        }
      ],
      "tests": [
        {
          "name": "n = 3",
          "stdin": "3\n"
        },
        {
          "name": "n = 1",
          "stdin": "1\n"
        }
      ],
      "hints": [
        "The outer loop runs `r` from `1` to `n` inclusive (`range(1, n + 1)`).",
        "For each row `r`, an inner loop runs `c` from `1` to `r` inclusive.",
        "Build each row string (or join numbers with spaces) and print once per outer iteration."
      ]
    },
    {
      "id": "c-w05-sum-until-zero",
      "type": "code",
      "mode": "program",
      "fn": null,
      "w": 5,
      "week": 5,
      "topicId": "w05_while",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "construction",
      "skills": [
        "while",
        "io"
      ],
      "examTag": "midterm",
      "title": "Sentinel Telemetry Total",
      "story": "A conveyor scale streams package weights one per line until `0` signals end-of-shift.",
      "prompt": "Read integers until `0` is entered (do not include `0`). Print two lines:\n`Count: <number of non-zero inputs>`\n`Total: <sum of non-zero inputs>`",
      "task": "Read integers until `0` is entered (do not include `0`). Print two lines:\n`Count: <number of non-zero inputs>`\n`Total: <sum of non-zero inputs>`",
      "starter": "count = 0\ntotal = 0\n# read until 0 using a while loop\n",
      "visibleExample": {
        "input": "12\n8\n15\n0",
        "output": "Count: 3\nTotal: 35"
      },
      "examples": [
        {
          "stdin": "12\n8\n15\n0\n",
          "out": "Count: 3\nTotal: 35"
        },
        {
          "stdin": "0\n",
          "out": "Count: 0\nTotal: 0"
        }
      ],
      "tests": [
        {
          "name": "Three weights",
          "stdin": "12\n8\n15\n0\n"
        },
        {
          "name": "Immediate zero",
          "stdin": "0\n"
        }
      ],
      "hints": [
        "Read the first value before the `while val != 0:` loop (or check `if val == 0: break` inside `while True:`).",
        "Update BOTH `count` and `total` only for non-zero values.",
        "Test what your program prints when the very first input is `0`."
      ]
    },
    {
      "id": "c-w05-capacitor-charge",
      "type": "code",
      "mode": "program",
      "fn": null,
      "w": 5,
      "week": 5,
      "topicId": "w05_while",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "construction",
      "skills": [
        "while",
        "types_ops"
      ],
      "examTag": "midterm",
      "title": "Charge a Capacitor to 95%",
      "story": "Starting from `v = 0.0`, each time step adds a fixed fraction `alpha` of the remaining voltage gap toward `target`: `v = v + alpha * (target - v)`.",
      "prompt": "Read `target` (float, e.g. `10.0`) and `alpha` (float in `(0, 1]`, e.g. `0.25`) on separate lines. Count how many steps it takes until `v >= 0.95 * target` and print:\n`Steps: <count>`\n`Voltage: <v to 2 decimals>`",
      "task": "Read `target` (float, e.g. `10.0`) and `alpha` (float in `(0, 1]`, e.g. `0.25`) on separate lines. Count how many steps it takes until `v >= 0.95 * target` and print:\n`Steps: <count>`\n`Voltage: <v to 2 decimals>`",
      "starter": "target = float(input())\nalpha = float(input())\nv = 0.0\nsteps = 0\n# loop until v reaches at least 95% of target\n",
      "visibleExample": {
        "input": "10.0\n0.5",
        "output": "Steps: 5\nVoltage: 9.69"
      },
      "examples": [
        {
          "stdin": "10.0\n0.5\n",
          "out": "Steps: 5\nVoltage: 9.69"
        },
        {
          "stdin": "12.0\n0.25\n",
          "out": "Steps: 11\nVoltage: 11.49"
        }
      ],
      "tests": [
        {
          "name": "10V, alpha=0.5",
          "stdin": "10.0\n0.5\n"
        },
        {
          "name": "12V, alpha=0.25",
          "stdin": "12.0\n0.25\n"
        }
      ],
      "hints": [
        "Keep looping as long as `v` remains strictly below 95% of the target voltage.",
        "Inside each step, add `alpha` times the remaining gap `(target - v)` to `v` and increment `steps`.",
        "Format the final voltage to 2 decimal places."
      ]
    },
    {
      "id": "c-w05-wait-stable",
      "type": "code",
      "mode": "program",
      "fn": null,
      "w": 5,
      "week": 5,
      "topicId": "w05_while",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "construction",
      "skills": [
        "while",
        "io"
      ],
      "examTag": "midterm",
      "title": "Wait for a Stable Sensor Reading",
      "story": "A load cell oscillates when a part drops onto it. It is considered stable once two consecutive readings differ by at most `tol` (`abs(curr - prev) <= tol`).",
      "prompt": "Read `tol` (float) on line 1, then read a stream of float readings one per line. Stop as soon as `abs(curr - prev) <= tol` and print the stabilizing reading `curr` to 2 decimal places.",
      "task": "Read `tol` (float) on line 1, then read a stream of float readings one per line. Stop as soon as `abs(curr - prev) <= tol` and print the stabilizing reading `curr` to 2 decimal places.",
      "starter": "tol = float(input())\nprev = float(input())\n# keep reading until consecutive readings are within tol\n",
      "visibleExample": {
        "input": "0.5\n10.0\n12.0\n11.2\n11.0",
        "output": "11.00"
      },
      "examples": [
        {
          "stdin": "0.5\n10.0\n12.0\n11.2\n11.0\n",
          "out": "11.00"
        },
        {
          "stdin": "1.0\n5.0\n5.4\n",
          "out": "5.40"
        }
      ],
      "tests": [
        {
          "name": "Settles on 4th reading",
          "stdin": "0.5\n10.0\n12.0\n11.2\n11.0\n"
        },
        {
          "name": "Immediately stable",
          "stdin": "1.0\n5.0\n5.4\n"
        }
      ],
      "hints": [
        "Read the first two readings (`prev` and `curr`) so you can compare them immediately.",
        "Continue while `abs(curr - prev) > tol`: shift `prev = curr` and read the next `curr`.",
        "Print `curr` formatted to 2 decimal places as soon as the loop finishes."
      ]
    },
    {
      "id": "c-w05-digit-counter",
      "type": "code",
      "mode": "program",
      "fn": null,
      "w": 5,
      "week": 5,
      "topicId": "w05_while",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "construction",
      "skills": [
        "while",
        "types_ops"
      ],
      "examTag": "midterm",
      "title": "Base-10 Digit Counter",
      "story": "An embedded display needs to know how many digits a non-negative integer occupies without converting it to a string.",
      "prompt": "Read non-negative integer `n`. Using a `while` loop with `// 10`, count its digits and print the count. (Remember: `0` has `1` digit!)",
      "task": "Read non-negative integer `n`. Using a `while` loop with `// 10`, count its digits and print the count. (Remember: `0` has `1` digit!)",
      "starter": "n = int(input())\n# count digits using a while loop\n",
      "visibleExample": {
        "input": "4096",
        "output": "4"
      },
      "examples": [
        {
          "stdin": "4096\n",
          "out": "4"
        },
        {
          "stdin": "0\n",
          "out": "1"
        }
      ],
      "tests": [
        {
          "name": "Four digits",
          "stdin": "4096\n"
        },
        {
          "name": "Zero edge case",
          "stdin": "0\n"
        }
      ],
      "hints": [
        "Handle `n == 0` carefully — it has 1 digit even though `while n > 0` runs 0 times.",
        "On each pass of `while n > 0:`, drop the rightmost digit with `n //= 10` and add 1 to your counter.",
        "Verify powers of 10 like `10` (2 digits) and `100` (3 digits)."
      ]
    },
    {
      "id": "c-w05-skip-dropouts-mod",
      "type": "code",
      "mode": "program",
      "fn": null,
      "w": 5,
      "week": 5,
      "topicId": "w05_while",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "modification",
      "skills": [
        "while",
        "loops_control"
      ],
      "examTag": "midterm",
      "title": "Upgrade Logger to Skip Negative Glitches",
      "story": "The starter loop stops on `-999` and sums every reading, but sensor glitches (negative values other than `-999`) are corrupting the average!",
      "prompt": "Modify the starter loop using `continue` and `break` so it reads integers until `-999`, SKIPS any other negative value (`< 0`), and prints the count and sum of valid non-negative readings:\n`Valid: <count>`\n`Sum: <total>`",
      "task": "Modify the starter loop using `continue` and `break` so it reads integers until `-999`, SKIPS any other negative value (`< 0`), and prints the count and sum of valid non-negative readings:\n`Valid: <count>`\n`Sum: <total>`",
      "starter": "total = 0\ncount = 0\nwhile True:\n    x = int(input())\n    if x == -999:\n        break\n    total += x\n    count += 1\nprint(f\"Valid: {count}\")\nprint(f\"Sum: {total}\")\n",
      "visibleExample": {
        "input": "10\n-5\n20\n-1\n0\n-999",
        "output": "Valid: 3\nSum: 30"
      },
      "examples": [
        {
          "stdin": "10\n-5\n20\n-1\n0\n-999\n",
          "out": "Valid: 3\nSum: 30"
        },
        {
          "stdin": "-4\n-12\n-999\n",
          "out": "Valid: 0\nSum: 0"
        }
      ],
      "tests": [
        {
          "name": "Mixed with glitches",
          "stdin": "10\n-5\n20\n-1\n0\n-999\n"
        },
        {
          "name": "Only glitches then stop",
          "stdin": "-4\n-12\n-999\n"
        }
      ],
      "hints": [
        "Keep the `-999` `break` check FIRST — otherwise `x < 0` would catch `-999` and cause an infinite loop!",
        "Right after the `-999` check, add `if x < 0: continue` to skip negative glitches.",
        "Note that `0` is non-negative and counts as a valid reading."
      ]
    },
    {
      "id": "c-w05-first-divisor",
      "type": "code",
      "mode": "program",
      "fn": null,
      "w": 5,
      "week": 5,
      "topicId": "w05_while",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "transfer",
      "skills": [
        "while",
        "loops_control"
      ],
      "examTag": "final",
      "title": "Smallest Factor & Prime Detector",
      "story": "Checking whether an integer `n >= 2` is prime only requires searching divisors `d` starting from 2 until `d * d > n`.",
      "prompt": "Read integer `n` (`n >= 2`). Find its smallest divisor `d >= 2`. If `d == n` (no smaller factor found), print `PRIME`; otherwise print `FACTOR <d>`.",
      "task": "Read integer `n` (`n >= 2`). Find its smallest divisor `d >= 2`. If `d == n` (no smaller factor found), print `PRIME`; otherwise print `FACTOR <d>`.",
      "starter": "n = int(input())\n# search smallest factor using while + break\n",
      "visibleExample": {
        "input": "17",
        "output": "PRIME"
      },
      "examples": [
        {
          "stdin": "17\n",
          "out": "PRIME"
        },
        {
          "stdin": "49\n",
          "out": "FACTOR 7"
        }
      ],
      "tests": [
        {
          "name": "Prime 17",
          "stdin": "17\n"
        },
        {
          "name": "Composite 49",
          "stdin": "49\n"
        }
      ],
      "hints": [
        "Start with `d = 2` and test while `d * d <= n`.",
        "As soon as `n % d == 0`, record `d` and `break` out of the loop.",
        "If the loop completes without finding any divisor, `n` is `PRIME`."
      ]
    },
    {
      "id": "c-w05-tank-drain-sim",
      "type": "code",
      "mode": "program",
      "fn": null,
      "w": 5,
      "week": 5,
      "topicId": "w05_while",
      "difficulty": "stretch",
      "diff": 4,
      "cognitive": "integration",
      "skills": [
        "while",
        "cond"
      ],
      "examTag": "final",
      "title": "Coolant Tank Drain & Refill Simulation",
      "story": "A tank holds `level` liters (`level > 0`). Every minute it drains `drain` liters; if `level` is still strictly positive after draining, a trickle pump adds `refill` liters (`refill < drain`).",
      "prompt": "Read three positive integers: `level`, `drain`, `refill` (`refill < drain`) on separate lines. Count how many minutes until the tank empties (`level <= 0` right after a drain) and print the number of minutes.",
      "task": "Read three positive integers: `level`, `drain`, `refill` (`refill < drain`) on separate lines. Count how many minutes until the tank empties (`level <= 0` right after a drain) and print the number of minutes.",
      "starter": "level = int(input())\ndrain = int(input())\nrefill = int(input())\n# simulate minute by minute until empty\n",
      "visibleExample": {
        "input": "10\n4\n1",
        "output": "3"
      },
      "examples": [
        {
          "stdin": "10\n4\n1\n",
          "out": "3"
        },
        {
          "stdin": "5\n5\n2\n",
          "out": "1"
        }
      ],
      "tests": [
        {
          "name": "10L, drain 4, refill 1",
          "stdin": "10\n4\n1\n"
        },
        {
          "name": "Empties in minute 1",
          "stdin": "5\n5\n2\n"
        }
      ],
      "hints": [
        "In each minute, subtract `drain` FIRST before deciding whether the tank has emptied.",
        "If `level <= 0` right after draining, stop immediately with `break` — do NOT add `refill` after it is already empty.",
        "Trace `level=10, drain=4, refill=1`: min 1 -> 6->7, min 2 -> 3->4, min 3 -> 0 (stop!)."
      ]
    },
    {
      "id": "c-w06-count-out-of-tol",
      "type": "code",
      "mode": "function",
      "fn": "count_out_of_tolerance",
      "w": 6,
      "week": 6,
      "topicId": "w06_lists",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "construction",
      "skills": [
        "list",
        "for",
        "cond"
      ],
      "examTag": "midterm",
      "title": "Count Readings Outside Tolerance",
      "story": "A quality-control station checks a batch of part measurements against lower and upper limits.",
      "prompt": "Write `count_out_of_tolerance(readings, low, high)` that returns how many values in `readings` are strictly below `low` OR strictly above `high`.",
      "task": "Write `count_out_of_tolerance(readings, low, high)` that returns how many values in `readings` are strictly below `low` OR strictly above `high`.",
      "starter": "def count_out_of_tolerance(readings, low, high):\n    # return count of values < low or > high\n    pass\n",
      "visibleExample": {
        "input": "count_out_of_tolerance([9.7, 10.0, 10.2, 10.5, 9.8], 9.8, 10.2)",
        "output": "2"
      },
      "examples": [
        {
          "call": "count_out_of_tolerance([9.7, 10.0, 10.2, 10.5, 9.8], 9.8, 10.2)",
          "out": "2"
        },
        {
          "call": "count_out_of_tolerance([10.0, 9.8, 10.2], 9.8, 10.2)",
          "out": "0"
        }
      ],
      "tests": [
        {
          "name": "Mixed batch",
          "expr": "count_out_of_tolerance([9.7, 10.0, 10.2, 10.5, 9.8], 9.8, 10.2)"
        },
        {
          "name": "All in spec",
          "expr": "count_out_of_tolerance([10.0, 9.8, 10.2], 9.8, 10.2)"
        }
      ],
      "hints": [
        "Initialize a counter to 0 before looping through `readings`.",
        "Increment the counter when `val < low or val > high` (boundary values equal to `low` or `high` are acceptable).",
        "Return the final integer counter."
      ]
    },
    {
      "id": "c-w06-first-alert-index",
      "type": "code",
      "mode": "function",
      "fn": "first_above",
      "w": 6,
      "week": 6,
      "topicId": "w06_lists",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "construction",
      "skills": [
        "list",
        "for"
      ],
      "examTag": "midterm",
      "title": "First Reading Above Threshold",
      "story": "A log analyzer needs the 0-based index of the very first sample exceeding a safety threshold.",
      "prompt": "Write `first_above(readings, limit)` that returns the index of the first element strictly greater than `limit`, or `-1` if no reading exceeds `limit`.",
      "task": "Write `first_above(readings, limit)` that returns the index of the first element strictly greater than `limit`, or `-1` if no reading exceeds `limit`.",
      "starter": "def first_above(readings, limit):\n    # use enumerate() or index loop\n    pass\n",
      "visibleExample": {
        "input": "first_above([40, 48, 52, 60], 50)",
        "output": "2"
      },
      "examples": [
        {
          "call": "first_above([40, 48, 52, 60], 50)",
          "out": "2"
        },
        {
          "call": "first_above([10, 20, 50], 50)",
          "out": "-1"
        }
      ],
      "tests": [
        {
          "name": "Found at index 2",
          "expr": "first_above([40, 48, 52, 60], 50)"
        },
        {
          "name": "None above limit",
          "expr": "first_above([10, 20, 50], 50)"
        }
      ],
      "hints": [
        "`enumerate(readings)` gives both the index `idx` and value `val` on each pass.",
        "Return `idx` immediately the first time `val > limit`.",
        "Only return `-1` AFTER the entire loop finishes without finding a match."
      ]
    },
    {
      "id": "c-w06-mm-to-meters",
      "type": "code",
      "mode": "function",
      "fn": "mm_to_meters",
      "w": 6,
      "week": 6,
      "topicId": "w06_lists",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "construction",
      "skills": [
        "list",
        "for"
      ],
      "examTag": "midterm",
      "title": "Convert Millimeters to Meters",
      "story": "CAD exports lengths in millimeters, while the structural solver expects meters rounded to 3 decimals.",
      "prompt": "Write `mm_to_meters(lengths_mm)` that returns a NEW list where each value is divided by `1000` and rounded to 3 decimal places (`round(x / 1000, 3)`). Do not modify the input list.",
      "task": "Write `mm_to_meters(lengths_mm)` that returns a NEW list where each value is divided by `1000` and rounded to 3 decimal places (`round(x / 1000, 3)`). Do not modify the input list.",
      "starter": "def mm_to_meters(lengths_mm):\n    # return new list of lengths in meters\n    pass\n",
      "visibleExample": {
        "input": "mm_to_meters([500, 1250, 75])",
        "output": "[0.5, 1.25, 0.075]"
      },
      "examples": [
        {
          "call": "mm_to_meters([500, 1250, 75])",
          "out": "[0.5, 1.25, 0.075]"
        },
        {
          "call": "mm_to_meters([])",
          "out": "[]"
        }
      ],
      "tests": [
        {
          "name": "Three lengths",
          "expr": "mm_to_meters([500, 1250, 75])"
        },
        {
          "name": "Empty list",
          "expr": "mm_to_meters([])"
        }
      ],
      "hints": [
        "Create a new list (either with `.append()` in a loop or a list comprehension) so the caller's list stays untouched.",
        "Divide each millimeter measurement by `1000` using `/` and wrap in `round(..., 3)`.",
        "Return the new list."
      ]
    },
    {
      "id": "c-w06-peak-to-peak",
      "type": "code",
      "mode": "function",
      "fn": "peak_to_peak",
      "w": 6,
      "week": 6,
      "topicId": "w06_lists",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "construction",
      "skills": [
        "list",
        "for"
      ],
      "examTag": "midterm",
      "title": "Signal Peak-to-Peak Amplitude",
      "story": "Oscilloscopes report peak-to-peak amplitude as `maximum - minimum` across a signal buffer.",
      "prompt": "Write `peak_to_peak(samples)` that returns `max - min` as a float (rounded to 3 decimal places). If `samples` is empty, return `0.0`. Handle all-negative signals cleanly!",
      "task": "Write `peak_to_peak(samples)` that returns `max - min` as a float (rounded to 3 decimal places). If `samples` is empty, return `0.0`. Handle all-negative signals cleanly!",
      "starter": "def peak_to_peak(samples):\n    # compute max - min safely\n    pass\n",
      "visibleExample": {
        "input": "peak_to_peak([-2.5, 0.0, 3.5, -1.0])",
        "output": "6.0"
      },
      "examples": [
        {
          "call": "peak_to_peak([-2.5, 0.0, 3.5, -1.0])",
          "out": "6.0"
        },
        {
          "call": "peak_to_peak([-12.0, -4.5, -8.2])",
          "out": "7.5"
        }
      ],
      "tests": [
        {
          "name": "Bipolar AC signal",
          "expr": "peak_to_peak([-2.5, 0.0, 3.5, -1.0])"
        },
        {
          "name": "All negative signal",
          "expr": "peak_to_peak([-12.0, -4.5, -8.2])"
        }
      ],
      "hints": [
        "Check the empty-list edge case first and return `0.0`.",
        "Never initialize `lo` or `hi` to `0` — start both from `samples[0]` (or use `min()`/`max()`).",
        "Convert the difference to `float` and round to 3 decimals."
      ]
    },
    {
      "id": "c-w06-moving-avg-3",
      "type": "code",
      "mode": "function",
      "fn": "moving_average_3",
      "w": 6,
      "week": 6,
      "topicId": "w06_lists",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "construction",
      "skills": [
        "list",
        "for"
      ],
      "examTag": "midterm",
      "title": "3-Sample Moving Average Filter",
      "story": "A 3-sample moving average smooths sensor noise by averaging every consecutive triple `(x[i], x[i+1], x[i+2])`.",
      "prompt": "Write `moving_average_3(values)` that returns a list of each 3-sample average rounded to 2 decimal places. If `len(values) < 3`, return `[]`.",
      "task": "Write `moving_average_3(values)` that returns a list of each 3-sample average rounded to 2 decimal places. If `len(values) < 3`, return `[]`.",
      "starter": "def moving_average_3(values):\n    # compute 3-point sliding window averages\n    pass\n",
      "visibleExample": {
        "input": "moving_average_3([10, 20, 30, 40, 50])",
        "output": "[20.0, 30.0, 40.0]"
      },
      "examples": [
        {
          "call": "moving_average_3([10, 20, 30, 40, 50])",
          "out": "[20.0, 30.0, 40.0]"
        },
        {
          "call": "moving_average_3([1, 2, 4])",
          "out": "[2.33]"
        }
      ],
      "tests": [
        {
          "name": "Five readings",
          "expr": "moving_average_3([10, 20, 30, 40, 50])"
        },
        {
          "name": "Exact three readings",
          "expr": "moving_average_3([1, 2, 4])"
        }
      ],
      "hints": [
        "Notice that `range(len(values) - 2)` is automatically empty when `len(values) < 3`!",
        "For each starting index `i`, average `values[i]`, `values[i + 1]`, and `values[i + 2]` (or `sum(values[i:i+3]) / 3`).",
        "Append `round(avg, 2)` to your output list."
      ]
    },
    {
      "id": "c-w06-filter-positive-mod",
      "type": "code",
      "mode": "function",
      "fn": "keep_valid_volts",
      "w": 6,
      "week": 6,
      "topicId": "w06_lists",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "modification",
      "skills": [
        "list",
        "for",
        "cond"
      ],
      "examTag": "midterm",
      "title": "Fix & Extend Voltage Filter",
      "story": "The starter function keeps all voltages `>= 0`, but the ADC board now rejects voltages outside `[0.5, 5.0]` inclusive AND must return a new list without modifying `raw`.",
      "prompt": "Modify `keep_valid_volts(raw)` so it returns a new list containing only values where `0.5 <= v <= 5.0`, preserving order and leaving `raw` unchanged.",
      "task": "Modify `keep_valid_volts(raw)` so it returns a new list containing only values where `0.5 <= v <= 5.0`, preserving order and leaving `raw` unchanged.",
      "starter": "def keep_valid_volts(raw):\n    kept = []\n    for v in raw:\n        if v >= 0:\n            kept.append(v)\n    return kept\n",
      "visibleExample": {
        "input": "keep_valid_volts([0.2, 0.5, 3.3, 5.0, 5.4, -1.0])",
        "output": "[0.5, 3.3, 5.0]"
      },
      "examples": [
        {
          "call": "keep_valid_volts([0.2, 0.5, 3.3, 5.0, 5.4, -1.0])",
          "out": "[0.5, 3.3, 5.0]"
        },
        {
          "call": "keep_valid_volts([0.0, 0.49, 5.01])",
          "out": "[]"
        }
      ],
      "tests": [
        {
          "name": "Mixed out-of-range",
          "expr": "keep_valid_volts([0.2, 0.5, 3.3, 5.0, 5.4, -1.0])"
        },
        {
          "name": "All invalid",
          "expr": "keep_valid_volts([0.0, 0.49, 5.01])"
        }
      ],
      "hints": [
        "Tighten the `if` condition inside the loop using a chained comparison `0.5 <= v <= 5.0`.",
        "Boundary values `0.5` and `5.0` should be included.",
        "Because `kept` is built fresh, `raw` remains unchanged."
      ]
    },
    {
      "id": "c-w06-longest-overtemp",
      "type": "code",
      "mode": "function",
      "fn": "longest_overtemp_run",
      "w": 6,
      "week": 6,
      "topicId": "w06_lists",
      "difficulty": "stretch",
      "diff": 4,
      "cognitive": "transfer",
      "skills": [
        "list",
        "for",
        "cond"
      ],
      "examTag": "final",
      "title": "Longest Over-Temperature Streak",
      "story": "A thermal report needs the length of the longest consecutive streak of readings strictly above `limit`.",
      "prompt": "Write `longest_overtemp_run(temps, limit)` that returns the maximum number of consecutive elements `> limit` (or `0` if none).",
      "task": "Write `longest_overtemp_run(temps, limit)` that returns the maximum number of consecutive elements `> limit` (or `0` if none).",
      "starter": "def longest_overtemp_run(temps, limit):\n    # track current streak and best streak\n    pass\n",
      "visibleExample": {
        "input": "longest_overtemp_run([70, 82, 85, 60, 90, 91, 92, 65], 80)",
        "output": "3"
      },
      "examples": [
        {
          "call": "longest_overtemp_run([70, 82, 85, 60, 90, 91, 92, 65], 80)",
          "out": "3"
        },
        {
          "call": "longest_overtemp_run([50, 85, 88, 91], 80)",
          "out": "3"
        }
      ],
      "tests": [
        {
          "name": "Two streaks",
          "expr": "longest_overtemp_run([70, 82, 85, 60, 90, 91, 92, 65], 80)"
        },
        {
          "name": "Ends on longest streak",
          "expr": "longest_overtemp_run([50, 85, 88, 91], 80)"
        }
      ],
      "hints": [
        "Keep two counters: `curr` for the ongoing streak and `best` for the longest seen so far.",
        "When `t > limit`, increment `curr` and update `best`; otherwise reset `curr = 0`.",
        "Updating `best` right when `curr` increments ensures a streak ending at the last element is never missed."
      ]
    },
    {
      "id": "c-w06-rising-edge-indices",
      "type": "code",
      "mode": "function",
      "fn": "rising_edge_indices",
      "w": 6,
      "week": 6,
      "topicId": "w06_lists",
      "difficulty": "stretch",
      "diff": 4,
      "cognitive": "integration",
      "skills": [
        "list",
        "for",
        "cond"
      ],
      "examTag": "final",
      "title": "Detect Digital Rising Edges",
      "story": "A digital logic analyzer records a signal as a list of `0`s and `1`s and needs the exact indices where a rising edge (`0 -> 1`) occurs.",
      "prompt": "Write `rising_edge_indices(bits)` that returns a list of all indices `i` (`i >= 1`) where `bits[i - 1] == 0` and `bits[i] == 1`.",
      "task": "Write `rising_edge_indices(bits)` that returns a list of all indices `i` (`i >= 1`) where `bits[i - 1] == 0` and `bits[i] == 1`.",
      "starter": "def rising_edge_indices(bits):\n    # return indices of 0 -> 1 transitions\n    pass\n",
      "visibleExample": {
        "input": "rising_edge_indices([0, 1, 1, 0, 0, 1, 0])",
        "output": "[1, 5]"
      },
      "examples": [
        {
          "call": "rising_edge_indices([0, 1, 1, 0, 0, 1, 0])",
          "out": "[1, 5]"
        },
        {
          "call": "rising_edge_indices([1, 1, 0, 1])",
          "out": "[3]"
        }
      ],
      "tests": [
        {
          "name": "Two pulses",
          "expr": "rising_edge_indices([0, 1, 1, 0, 0, 1, 0])"
        },
        {
          "name": "Starts high",
          "expr": "rising_edge_indices([1, 1, 0, 1])"
        }
      ],
      "hints": [
        "Start your index loop at `1` (`range(1, len(bits))`) so `bits[i - 1]` is always valid.",
        "Check `bits[i - 1] == 0 and bits[i] == 1` and append `i` (the index of the `1`).",
        "Verify that `len(bits) <= 1` cleanly returns `[]`."
      ]
    },
    {
      "id": "c-w07-status-counts",
      "type": "code",
      "mode": "function",
      "fn": "count_statuses",
      "w": 7,
      "week": 7,
      "topicId": "w07_dicts",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "construction",
      "skills": [
        "dict",
        "for"
      ],
      "examTag": "midterm",
      "title": "Status Code Frequency Tally",
      "story": "A fleet telemetry feed emits a list of status strings (`'OK'`, `'WARN'`, `'ERR'`).",
      "prompt": "Write `count_statuses(codes)` that returns a dictionary mapping each distinct status string to how many times it appears in `codes`.",
      "task": "Write `count_statuses(codes)` that returns a dictionary mapping each distinct status string to how many times it appears in `codes`.",
      "starter": "def count_statuses(codes):\n    # tally each status code in a dictionary\n    pass\n",
      "visibleExample": {
        "input": "count_statuses([\"OK\", \"WARN\", \"OK\", \"ERR\", \"OK\"])",
        "output": "{'OK': 3, 'WARN': 1, 'ERR': 1}"
      },
      "examples": [
        {
          "call": "count_statuses([\"OK\", \"WARN\", \"OK\", \"ERR\", \"OK\"])",
          "out": "{'OK': 3, 'WARN': 1, 'ERR': 1}"
        },
        {
          "call": "count_statuses([\"OK\", \"OK\"])",
          "out": "{'OK': 2}"
        }
      ],
      "tests": [
        {
          "name": "Typical feed",
          "expr": "count_statuses([\"OK\", \"WARN\", \"OK\", \"ERR\", \"OK\"])"
        },
        {
          "name": "Single status",
          "expr": "count_statuses([\"OK\", \"OK\"])"
        }
      ],
      "hints": [
        "Start with an empty dictionary to hold the running counts.",
        "For each code, read its previous count safely with `.get(..., 0)` and add 1 so new keys never raise `KeyError`.",
        "Return the completed dictionary."
      ]
    },
    {
      "id": "c-w07-inventory-update-mod",
      "type": "code",
      "mode": "function",
      "fn": "apply_restock",
      "w": 7,
      "week": 7,
      "topicId": "w07_dicts",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "modification",
      "skills": [
        "dict",
        "for"
      ],
      "examTag": "midterm",
      "title": "Safe Warehouse Restock Update",
      "story": "The starter function updates existing part counts in `stock`, but crashes with `KeyError` whenever a shipment brings a brand-new part!",
      "prompt": "Modify `apply_restock(stock, shipment)` so it returns a NEW dictionary combining `stock` and `shipment` (adding quantities for shared keys and inserting new keys cleanly), without modifying `stock`.",
      "task": "Modify `apply_restock(stock, shipment)` so it returns a NEW dictionary combining `stock` and `shipment` (adding quantities for shared keys and inserting new keys cleanly), without modifying `stock`.",
      "starter": "def apply_restock(stock, shipment):\n    updated = stock.copy()\n    for part, qty in shipment.items():\n        updated[part] = updated[part] + qty\n    return updated\n",
      "visibleExample": {
        "input": "apply_restock({\"bolt\": 10, \"nut\": 5}, {\"bolt\": 4, \"washer\": 20})",
        "output": "{'bolt': 14, 'nut': 5, 'washer': 20}"
      },
      "examples": [
        {
          "call": "apply_restock({\"bolt\": 10, \"nut\": 5}, {\"bolt\": 4, \"washer\": 20})",
          "out": "{'bolt': 14, 'nut': 5, 'washer': 20}"
        },
        {
          "call": "apply_restock({\"relay\": 3}, {})",
          "out": "{'relay': 3}"
        }
      ],
      "tests": [
        {
          "name": "Mix existing and new",
          "expr": "apply_restock({\"bolt\": 10, \"nut\": 5}, {\"bolt\": 4, \"washer\": 20})"
        },
        {
          "name": "Empty shipment",
          "expr": "apply_restock({\"relay\": 3}, {})"
        }
      ],
      "hints": [
        "Look at line 4 in the starter: direct bracket access fails if a shipment part is not already in `updated`.",
        "Use `.get(part, 0)` on the right-hand side so brand-new parts start from 0.",
        "Keep working on a shallow copy of `stock` so the caller's original dictionary stays untouched."
      ]
    },
    {
      "id": "c-w07-group-readings",
      "type": "code",
      "mode": "function",
      "fn": "group_by_sensor",
      "w": 7,
      "week": 7,
      "topicId": "w07_dicts",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "construction",
      "skills": [
        "dict",
        "list",
        "tuple"
      ],
      "examTag": "midterm",
      "title": "Group Readings by Sensor ID",
      "story": "Raw telemetry arrives as a list of `(sensor_id, value)` tuples interleaved from multiple sensors.",
      "prompt": "Write `group_by_sensor(pairs)` that returns a dictionary mapping each `sensor_id` to a list of its values in arrival order.",
      "task": "Write `group_by_sensor(pairs)` that returns a dictionary mapping each `sensor_id` to a list of its values in arrival order.",
      "starter": "def group_by_sensor(pairs):\n    # return dict mapping sensor_id -> list of values\n    pass\n",
      "visibleExample": {
        "input": "group_by_sensor([(\"T1\", 21.0), (\"P1\", 1.2), (\"T1\", 22.5)])",
        "output": "{'T1': [21.0, 22.5], 'P1': [1.2]}"
      },
      "examples": [
        {
          "call": "group_by_sensor([(\"T1\", 21.0), (\"P1\", 1.2), (\"T1\", 22.5)])",
          "out": "{'T1': [21.0, 22.5], 'P1': [1.2]}"
        },
        {
          "call": "group_by_sensor([(\"V1\", 5.0)])",
          "out": "{'V1': [5.0]}"
        }
      ],
      "tests": [
        {
          "name": "Two sensors",
          "expr": "group_by_sensor([(\"T1\", 21.0), (\"P1\", 1.2), (\"T1\", 22.5)])"
        },
        {
          "name": "Single reading",
          "expr": "group_by_sensor([(\"V1\", 5.0)])"
        }
      ],
      "hints": [
        "Unpack each 2-element `(sensor_id, value)` pair right inside the loop header.",
        "If a sensor ID is not yet a key in your dictionary, initialize an empty list for it before appending the value.",
        "Return the dictionary of grouped lists."
      ]
    },
    {
      "id": "c-w07-sensor-averages",
      "type": "code",
      "mode": "function",
      "fn": "sensor_averages",
      "w": 7,
      "week": 7,
      "topicId": "w07_dicts",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "construction",
      "skills": [
        "dict",
        "list"
      ],
      "examTag": "midterm",
      "title": "Average per Sensor",
      "story": "Given grouped sensor readings `{sensor_id: [v1, v2, ...]}`, compute the mean reading per sensor.",
      "prompt": "Write `sensor_averages(grouped)` that returns a new dictionary mapping each `sensor_id` to its average rounded to 2 decimal places. Skip any sensor whose list is empty.",
      "task": "Write `sensor_averages(grouped)` that returns a new dictionary mapping each `sensor_id` to its average rounded to 2 decimal places. Skip any sensor whose list is empty.",
      "starter": "def sensor_averages(grouped):\n    # return {sensor_id: round(mean, 2)} skipping empty lists\n    pass\n",
      "visibleExample": {
        "input": "sensor_averages({\"T1\": [20, 22, 24], \"P1\": [1.0, 1.5]})",
        "output": "{'T1': 22.0, 'P1': 1.25}"
      },
      "examples": [
        {
          "call": "sensor_averages({\"T1\": [20, 22, 24], \"P1\": [1.0, 1.5]})",
          "out": "{'T1': 22.0, 'P1': 1.25}"
        },
        {
          "call": "sensor_averages({\"T1\": [10, 20], \"DEAD\": []})",
          "out": "{'T1': 15.0}"
        }
      ],
      "tests": [
        {
          "name": "Two sensors",
          "expr": "sensor_averages({\"T1\": [20, 22, 24], \"P1\": [1.0, 1.5]})"
        },
        {
          "name": "Skips empty list",
          "expr": "sensor_averages({\"T1\": [10, 20], \"DEAD\": []})"
        }
      ],
      "hints": [
        "Iterate over key-value pairs using the dictionary's `.items()` method.",
        "Guard against division by zero by skipping any sensor whose readings list is empty.",
        "Store each non-empty sensor's mean rounded to 2 decimal places."
      ]
    },
    {
      "id": "c-w07-peak-timestamp",
      "type": "code",
      "mode": "function",
      "fn": "peak_reading",
      "w": 7,
      "week": 7,
      "topicId": "w07_dicts",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "transfer",
      "skills": [
        "tuple",
        "list"
      ],
      "examTag": "midterm",
      "title": "Peak Time from (t, v) Pairs",
      "story": "A logger captures measurements as a non-empty list of `(timestamp, voltage)` tuples.",
      "prompt": "Write `peak_reading(samples)` that returns the `(timestamp, voltage)` tuple with the highest voltage. On ties, keep the EARLIEST occurrence.",
      "task": "Write `peak_reading(samples)` that returns the `(timestamp, voltage)` tuple with the highest voltage. On ties, keep the EARLIEST occurrence.",
      "starter": "def peak_reading(samples):\n    # unpack (t, v) tuples and find max by voltage\n    pass\n",
      "visibleExample": {
        "input": "peak_reading([(0, 1.2), (5, 4.8), (10, 3.1)])",
        "output": "(5, 4.8)"
      },
      "examples": [
        {
          "call": "peak_reading([(0, 1.2), (5, 4.8), (10, 3.1)])",
          "out": "(5, 4.8)"
        },
        {
          "call": "peak_reading([(1, 5.0), (2, 5.0), (3, 4.0)])",
          "out": "(1, 5.0)"
        }
      ],
      "tests": [
        {
          "name": "Clear peak",
          "expr": "peak_reading([(0, 1.2), (5, 4.8), (10, 3.1)])"
        },
        {
          "name": "Tie keeps earliest",
          "expr": "peak_reading([(1, 5.0), (2, 5.0), (3, 4.0)])"
        }
      ],
      "hints": [
        "Seed your best timestamp and voltage from the first pair in `samples` so negative voltages work cleanly.",
        "Compare with strict `>` so ties keep the earlier timestamp.",
        "Return a 2-tuple `(timestamp, voltage)`, not a list."
      ]
    },
    {
      "id": "c-w07-merge-configs",
      "type": "code",
      "mode": "function",
      "fn": "merge_configs",
      "w": 7,
      "week": 7,
      "topicId": "w07_dicts",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "construction",
      "skills": [
        "dict"
      ],
      "examTag": "midterm",
      "title": "Merge Machine Default & Site Configs",
      "story": "Every controller loads factory `defaults` and then applies `site_overrides`, without mutating either input dictionary.",
      "prompt": "Write `merge_configs(defaults, site_overrides)` that returns a new dictionary containing all keys from both, where `site_overrides` wins on overlapping keys.",
      "task": "Write `merge_configs(defaults, site_overrides)` that returns a new dictionary containing all keys from both, where `site_overrides` wins on overlapping keys.",
      "starter": "def merge_configs(defaults, site_overrides):\n    # return merged copy without mutating inputs\n    pass\n",
      "visibleExample": {
        "input": "merge_configs({\"hz\": 50, \"max_t\": 80}, {\"max_t\": 75, \"log\": True})",
        "output": "{'hz': 50, 'max_t': 75, 'log': True}"
      },
      "examples": [
        {
          "call": "merge_configs({\"hz\": 50, \"max_t\": 80}, {\"max_t\": 75, \"log\": True})",
          "out": "{'hz': 50, 'max_t': 75, 'log': True}"
        },
        {
          "call": "merge_configs({\"mode\": \"auto\"}, {})",
          "out": "{'mode': 'auto'}"
        }
      ],
      "tests": [
        {
          "name": "Override one key",
          "expr": "merge_configs({\"hz\": 50, \"max_t\": 80}, {\"max_t\": 75, \"log\": True})"
        },
        {
          "name": "No overrides",
          "expr": "merge_configs({\"mode\": \"auto\"}, {})"
        }
      ],
      "hints": [
        "Make a shallow copy of `defaults` first so you never mutate the caller's dictionary.",
        "Apply every key-value pair from `site_overrides` onto the copy (with a loop or `.update()`).",
        "Return the merged dictionary."
      ]
    },
    {
      "id": "c-w07-sparse-plate-stats",
      "type": "code",
      "mode": "function",
      "fn": "hotspot_summary",
      "w": 7,
      "week": 7,
      "topicId": "w07_dicts",
      "difficulty": "stretch",
      "diff": 4,
      "cognitive": "integration",
      "skills": [
        "dict",
        "tuple",
        "list"
      ],
      "examTag": "final",
      "title": "Sparse Thermal Plate Hotspot Summary",
      "story": "A 2D sensor plate stores active probes in a dictionary mapping `(row, col)` tuple keys to Celsius floats.",
      "prompt": "Write `hotspot_summary(grid, threshold)` that returns a tuple `(hot_count, peak_coord)` where `hot_count` is how many cells have temperature strictly `> threshold`, and `peak_coord` is the `(row, col)` tuple with the highest temperature across the whole grid (`None` if `grid` is empty; on ties pick the lexicographically smallest `(row, col)`).",
      "task": "Write `hotspot_summary(grid, threshold)` that returns a tuple `(hot_count, peak_coord)` where `hot_count` is how many cells have temperature strictly `> threshold`, and `peak_coord` is the `(row, col)` tuple with the highest temperature across the whole grid (`None` if `grid` is empty; on ties pick the lexicographically smallest `(row, col)`).",
      "starter": "def hotspot_summary(grid, threshold):\n    # return (hot_count, peak_coord)\n    pass\n",
      "visibleExample": {
        "input": "hotspot_summary({(0, 0): 42.0, (1, 2): 88.5, (2, 1): 76.0}, 75.0)",
        "output": "(2, (1, 2))"
      },
      "examples": [
        {
          "call": "hotspot_summary({(0, 0): 42.0, (1, 2): 88.5, (2, 1): 76.0}, 75.0)",
          "out": "(2, (1, 2))"
        },
        {
          "call": "hotspot_summary({(2, 0): 90.0, (0, 3): 90.0, (1, 1): 50.0}, 80.0)",
          "out": "(2, (0, 3))"
        }
      ],
      "tests": [
        {
          "name": "Normal thermal plate",
          "expr": "hotspot_summary({(0, 0): 42.0, (1, 2): 88.5, (2, 1): 76.0}, 75.0)"
        },
        {
          "name": "Tie breaks by smallest coord",
          "expr": "hotspot_summary({(2, 0): 90.0, (0, 3): 90.0, (1, 1): 50.0}, 80.0)"
        }
      ],
      "hints": [
        "Handle the empty dictionary case first by returning `(0, None)`.",
        "Iterate over `grid.items()` to unpack each `(row, col)` key and its temperature value.",
        "Track both `hot_count` and the best `(peak_temp, peak_coord)`, breaking temperature ties with `coord < peak_coord`."
      ]
    }
  ],
  "decompose": [
    {
      "id": "dec-w01-wheel-travel",
      "kind": "decompose",
      "w": 1,
      "week": 1,
      "topicId": "w01_vars",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "decomposition",
      "skills": [
        "vars",
        "io"
      ],
      "examTag": "midterm",
      "title": "Plan Wheel Travel Calculation",
      "story": "Decompose the problem of computing how far a rover travels after a given number of wheel turns.",
      "prompt": "Arrange the exact sequential steps to compute and print a rover's travel distance from its wheel diameter and rotation count (exclude decoy steps).",
      "pool": [
        "Store the wheel diameter, pi constant, and rotation count in variables",
        "Sort a list of previous wheel measurements",
        "Calculate one full wheel circumference as pi multiplied by diameter",
        "Divide the diameter by the rotation count before multiplying by pi",
        "Display the formatted travel distance with units",
        "Multiply the circumference by the number of rotations to get total distance"
      ],
      "expectedCount": 4,
      "hints": [
        "Follow the Input -> Process -> Output order: store inputs before using them in formulas.",
        "Compute one circumference first, then scale it by the number of turns."
      ]
    },
    {
      "id": "dec-w01-swap-channels",
      "kind": "decompose",
      "w": 1,
      "week": 1,
      "topicId": "w01_vars",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "decomposition",
      "skills": [
        "vars"
      ],
      "examTag": "midterm",
      "title": "Plan Safe Sensor Channel Swap",
      "story": "Two sensor calibration variables `left_gain` and `right_gain` were wired backwards and must exchange values.",
      "prompt": "Order the steps to swap two variables safely using a temporary variable (exclude decoy steps).",
      "pool": [
        "Copy left_gain into a temporary variable hold",
        "Assign right_gain into left_gain before saving left_gain anywhere",
        "Assign hold into right_gain",
        "Assign right_gain into left_gain",
        "Delete both variables with a loop",
        "Start with the initial values stored in left_gain and right_gain"
      ],
      "expectedCount": 4,
      "hints": [
        "If you overwrite left_gain first, its original value is lost forever.",
        "Save one value into a temporary name before reassigning either variable."
      ]
    },
    {
      "id": "dec-w01-circuit-power",
      "kind": "decompose",
      "w": 1,
      "week": 1,
      "topicId": "w01_vars",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "decomposition",
      "skills": [
        "vars",
        "io"
      ],
      "examTag": "midterm",
      "title": "Plan Resistor Power Dissipation",
      "story": "Given circuit current and resistance, compute voltage first and then electrical power.",
      "prompt": "Order the steps to compute and report resistor voltage and power dissipation.",
      "pool": [
        "Convert resistance into a Boolean flag",
        "Compute voltage using Ohm's Law (current multiplied by resistance)",
        "Print both voltage and power clearly with labels",
        "Compute power before calculating voltage or storing current",
        "Store the measured current (A) and resistance (ohms)",
        "Compute power by multiplying voltage by current"
      ],
      "expectedCount": 4,
      "hints": [
        "Identify which formula depends on the result of the other formula.",
        "Voltage must exist before it can be multiplied by current."
      ]
    },
    {
      "id": "dec-w02-seconds-clock",
      "kind": "decompose",
      "w": 2,
      "week": 2,
      "topicId": "w02_ops",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "decomposition",
      "skills": [
        "types_ops",
        "io"
      ],
      "examTag": "midterm",
      "title": "Plan Seconds-to-HMS Conversion",
      "story": "Break an integer duration in seconds into hours, minutes, and leftover seconds.",
      "prompt": "Put the quotient-and-remainder steps in the exact order needed to split `total_seconds` into `H:M:S`.",
      "pool": [
        "Format and print hours, minutes, and seconds with an f-string",
        "Read or store total_seconds as an integer",
        "Find remaining seconds under one hour using modulo 3600",
        "Add 3600 to total_seconds so it never reaches zero",
        "Extract whole hours using integer division by 3600",
        "Split remaining seconds into minutes (// 60) and final seconds (% 60)",
        "Use float division (/) by 60 before finding hours"
      ],
      "expectedCount": 5,
      "hints": [
        "Always peel off the largest unit (hours = 3600 s) before splitting what remains into minutes and seconds.",
        "Modulo 3600 gives the leftover seconds that still need to be split by 60."
      ]
    },
    {
      "id": "dec-w02-voltage-pressure",
      "kind": "decompose",
      "w": 2,
      "week": 2,
      "topicId": "w02_ops",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "decomposition",
      "skills": [
        "types_ops",
        "io"
      ],
      "examTag": "midterm",
      "title": "Plan Sensor Voltage-to-Pressure Pipeline",
      "story": "Convert a raw text voltage reading into a formatted pressure report in bar.",
      "prompt": "Order the steps to parse a raw voltage string, remove its 0.5 V zero-offset, scale by 2.5 bar/V, and print the report.",
      "pool": [
        "Multiply by 2.5 before subtracting the 0.5 V offset",
        "Convert the voltage string using int() so decimals are dropped",
        "Subtract the 0.5 V baseline offset from the voltage",
        "Read the raw voltage string and convert it to a float",
        "Multiply the adjusted voltage by 2.5 to obtain pressure in bar",
        "Print the pressure formatted to 2 decimal places using an f-string"
      ],
      "expectedCount": 4,
      "hints": [
        "Numeric text with decimals must be converted to float before subtraction.",
        "Offset removal must occur BEFORE scaling so the offset itself is not scaled."
      ]
    },
    {
      "id": "dec-w02-invoice-discount",
      "kind": "decompose",
      "w": 2,
      "week": 2,
      "topicId": "w02_ops",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "decomposition",
      "skills": [
        "types_ops",
        "io"
      ],
      "examTag": "midterm",
      "title": "Plan Lab Parts Invoice Calculation",
      "story": "Compute subtotal, apply a 10% student discount, then add 20% VAT.",
      "prompt": "Order the steps to calculate the final invoice total in the exact accounting sequence.",
      "pool": [
        "Add 10 and 20 directly to subtotal without multiplying",
        "Apply 20% VAT by multiplying the discounted amount by 1.20",
        "Compute subtotal as unit_price multiplied by quantity",
        "Display both subtotal and final total rounded to 2 decimals",
        "Use floor division // when computing VAT",
        "Apply the 10% discount by multiplying subtotal by 0.90",
        "Store unit_price as float and quantity as int"
      ],
      "expectedCount": 5,
      "hints": [
        "Subtotal must exist before any percentage discount or tax can be calculated.",
        "The discount is applied BEFORE VAT is computed on the reduced price."
      ]
    },
    {
      "id": "dec-w03-battery-bands",
      "kind": "decompose",
      "w": 3,
      "week": 3,
      "topicId": "w03_cond",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "decomposition",
      "skills": [
        "cond"
      ],
      "examTag": "midterm",
      "title": "Plan Battery SoC Classification",
      "story": "Classify a battery percentage into INVALID, FULL (>=80), NORMAL (>=40), LOW (>=15), or CRITICAL.",
      "prompt": "Order the decision-tree steps so every input including out-of-range values lands in the right band.",
      "pool": [
        "Use four separate if statements instead of elif so multiple labels print",
        "Use a final else branch for remaining values (0..14) as CRITICAL",
        "Check descending thresholds with elif: >= 80 (FULL), >= 40 (NORMAL), >= 15 (LOW)",
        "Read the integer battery percentage soc",
        "Check first whether soc < 0 or soc > 100 and report INVALID",
        "Check soc >= 15 first before checking soc >= 80"
      ],
      "expectedCount": 4,
      "hints": [
        "Validate out-of-range values BEFORE testing normal thresholds.",
        "Descending thresholds ensure stricter high bands are not shadowed by lower ones."
      ]
    },
    {
      "id": "dec-w03-triangle-check",
      "kind": "decompose",
      "w": 3,
      "week": 3,
      "topicId": "w03_cond",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "decomposition",
      "skills": [
        "cond"
      ],
      "examTag": "midterm",
      "title": "Plan Truss Triangle Classification",
      "story": "Validate three strut lengths and classify the triangle as EQUILATERAL, ISOSCELES, or SCALENE.",
      "prompt": "Arrange the validation and classification steps in the only order that avoids misclassifying invalid or equilateral inputs.",
      "pool": [
        "Reject the triple as INVALID if any side <= 0 or any two sides fail to exceed the third",
        "Otherwise classify the triangle as SCALENE",
        "Check ISOSCELES before EQUILATERAL",
        "Store the three side lengths a, b, and c",
        "Otherwise check whether any two sides are equal (ISOSCELES)",
        "Skip the positivity check because negative lengths are valid",
        "Check whether all three sides are equal (EQUILATERAL)"
      ],
      "expectedCount": 5,
      "hints": [
        "Validity must be checked before classifying shape.",
        "Every equilateral triangle also has two equal sides, so which shape check must come first?"
      ]
    },
    {
      "id": "dec-w03-safe-division",
      "kind": "decompose",
      "w": 3,
      "week": 3,
      "topicId": "w03_cond",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "decomposition",
      "skills": [
        "cond",
        "types_ops"
      ],
      "examTag": "midterm",
      "title": "Plan Guarded Ratio Calculator",
      "story": "Compute sensor gain = output / input only when the denominator is non-zero.",
      "prompt": "Order the steps for a guarded ratio calculation that never crashes with ZeroDivisionError.",
      "pool": [
        "Otherwise compute gain = output_v / input_v and print it",
        "Test whether input_v equals 0 before dividing",
        "Read output_v and input_v as floats",
        "Compute output_v / input_v first, then check whether input_v was 0",
        "Use = instead of == to test whether input_v is zero",
        "If input_v is 0, report an error message instead of dividing"
      ],
      "expectedCount": 4,
      "hints": [
        "A guard check only prevents a crash if it executes BEFORE the division.",
        "Handle the zero branch and the non-zero branch exclusively with if/else."
      ]
    },
    {
      "id": "dec-w04-filtered-sum",
      "kind": "decompose",
      "w": 4,
      "week": 4,
      "topicId": "w04_for",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "decomposition",
      "skills": [
        "for",
        "cond"
      ],
      "examTag": "midterm",
      "title": "Plan Filtered Odd-Channel Accumulator",
      "story": "Sum all odd channel numbers from 1 through `n` inclusive.",
      "prompt": "Put the accumulator-and-filter steps in the correct algorithmic order.",
      "pool": [
        "Print total once after the loop finishes",
        "Reset total = 0 inside the loop body on every iteration",
        "Loop with range(1, n) so n itself is excluded",
        "Add k to total whenever the odd test succeeds",
        "Inside the loop, test whether k is odd (k % 2 == 1)",
        "Loop variable k from 1 through n inclusive using range(1, n + 1)",
        "Initialize the running total to 0 before the loop starts"
      ],
      "expectedCount": 5,
      "hints": [
        "Remember the three phases of an accumulator: initialize BEFORE loop, update INSIDE loop, report AFTER loop.",
        "Watch out for the off-by-one stop argument of range()."
      ]
    },
    {
      "id": "dec-w04-char-counter",
      "kind": "decompose",
      "w": 4,
      "week": 4,
      "topicId": "w04_for",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "decomposition",
      "skills": [
        "for",
        "cond"
      ],
      "examTag": "midterm",
      "title": "Plan Serial Tag Digit Counter",
      "story": "Count how many numeric digit characters appear inside a hardware serial string.",
      "prompt": "Order the steps to scan a serial string and count its digit characters.",
      "pool": [
        "Increment digit_count by 1 when the check is True",
        "Report the final digit_count after scanning all characters",
        "Convert the entire serial string with int() before looping",
        "Store the serial string and initialize digit_count to 0",
        "Iterate over each character ch in the serial string",
        "Stop the loop with break after finding the first letter",
        "Check whether ch is between '0' and '9' (a digit)"
      ],
      "expectedCount": 5,
      "hints": [
        "A serial string contains letters and hyphens, so you cannot cast the entire string to int.",
        "Count each matching character across the whole string before reporting."
      ]
    },
    {
      "id": "dec-w04-nested-grid",
      "kind": "decompose",
      "w": 4,
      "week": 4,
      "topicId": "w04_for",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "decomposition",
      "skills": [
        "for",
        "loops_control"
      ],
      "examTag": "midterm",
      "title": "Plan 2D Test-Plate Coordinate Scan",
      "story": "A calibration probe visits every `(row, col)` cell on an `R x C` test plate and counts total scanned points.",
      "prompt": "Arrange the nested-loop steps in the exact execution hierarchy.",
      "pool": [
        "Print the total scanned count after both loops complete",
        "Reset scanned = 0 inside the outer loop",
        "Initialize scanned count to 0 before both loops",
        "Start an outer for loop over row indices 0 to R - 1",
        "Place the inner loop after the outer loop instead of nested inside it",
        "Inside the outer loop, start an inner for loop over column indices 0 to C - 1",
        "Inside the inner loop, increment scanned by 1 for each (row, col) cell"
      ],
      "expectedCount": 5,
      "hints": [
        "For every single row, ALL columns must be visited before moving to the next row.",
        "Accumulating across the whole plate requires initializing the counter outside both loops."
      ]
    },
    {
      "id": "dec-w05-sentinel-sum",
      "kind": "decompose",
      "w": 5,
      "week": 5,
      "topicId": "w05_while",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "decomposition",
      "skills": [
        "while",
        "io"
      ],
      "examTag": "midterm",
      "title": "Plan Sentinel-Controlled Reading Sum",
      "story": "Sum measurements entered one by one until `-1` signals end of stream.",
      "prompt": "Order the steps of the priming-read sentinel pattern so `-1` is never added into the sum.",
      "pool": [
        "Inside the loop, add the measurement to total and then read the next measurement",
        "Loop while the current measurement is not equal to -1",
        "Never read a new measurement inside the loop",
        "Read the first measurement before entering the while loop",
        "Initialize total to 0",
        "Add the measurement to total before checking whether it equals -1",
        "Print total after the loop exits on -1"
      ],
      "expectedCount": 5,
      "hints": [
        "Always test a reading against the sentinel `-1` BEFORE adding it to total.",
        "Without reading the next measurement inside the loop, the condition never changes."
      ]
    },
    {
      "id": "dec-w05-rc-convergence",
      "kind": "decompose",
      "w": 5,
      "week": 5,
      "topicId": "w05_while",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "decomposition",
      "skills": [
        "while"
      ],
      "examTag": "midterm",
      "title": "Plan Capacitor 95% Charge Convergence",
      "story": "Simulate charging a capacitor step by step until its voltage reaches at least 95% of the supply target.",
      "prompt": "Arrange the steps of this condition-controlled convergence loop.",
      "pool": [
        "Loop while v is strictly less than 0.95 * target",
        "Set target voltage, step fraction alpha, initial voltage v = 0.0, and steps = 0",
        "Use a fixed for loop of 3 steps regardless of alpha",
        "Increment steps by 1 on each pass",
        "Reset v = 0.0 inside the while loop",
        "Update v by adding alpha * (target - v)",
        "Report steps and final voltage once the loop terminates"
      ],
      "expectedCount": 5,
      "hints": [
        "We do not know upfront how many steps a given alpha needs, so use a while loop.",
        "Every iteration must move v closer to target and count the elapsed step."
      ]
    },
    {
      "id": "dec-w05-skip-and-stop",
      "kind": "decompose",
      "w": 5,
      "week": 5,
      "topicId": "w05_while",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "decomposition",
      "skills": [
        "while",
        "loops_control"
      ],
      "examTag": "final",
      "title": "Plan Noise-Filtering Stream with Emergency Stop",
      "story": "Process sensor readings: halt immediately on a spike `> 100`, skip negative dropouts `< 0`, and sum valid readings.",
      "prompt": "Order the steps inside the stream-processing loop so emergency spikes and glitches are handled in the exact right priority.",
      "pool": [
        "Use break on negative dropouts instead of continue",
        "Check first if reading > 100 and exit immediately with break",
        "Add the remaining valid reading to total, then print total after the loop",
        "Iterate through each reading in the incoming stream",
        "Add reading to total before checking for break or continue",
        "Initialize total to 0 before scanning the readings",
        "Check next if reading < 0 and skip to the next reading with continue"
      ],
      "expectedCount": 5,
      "hints": [
        "Check stopping (`break`) and skipping (`continue`) guards BEFORE accumulating `reading`.",
        "Negative glitches should be skipped, whereas spikes over 100 terminate the scan."
      ]
    },
    {
      "id": "dec-w06-peak-to-peak",
      "kind": "decompose",
      "w": 6,
      "week": 6,
      "topicId": "w06_lists",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "decomposition",
      "skills": [
        "list",
        "for"
      ],
      "examTag": "midterm",
      "title": "Plan Safe Peak-to-Peak Amplitude",
      "story": "Find `max - min` of a signal list that may contain all negative voltages.",
      "prompt": "Order the steps so the algorithm works even for empty or all-negative lists.",
      "pool": [
        "Loop through each remaining reading and update low if smaller or high if larger",
        "Initialize low and high to 0 before looping",
        "Sort and delete half of the caller's list in place",
        "Initialize both low and high to the first element samples[0]",
        "Compute and return high minus low",
        "Check if the list is empty and return 0.0 immediately"
      ],
      "expectedCount": 4,
      "hints": [
        "Initializing min/max to 0 fails whenever all measurements are negative (or all positive).",
        "Handle the empty list BEFORE indexing `samples[0]`."
      ]
    },
    {
      "id": "dec-w06-moving-window",
      "kind": "decompose",
      "w": 6,
      "week": 6,
      "topicId": "w06_lists",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "decomposition",
      "skills": [
        "list",
        "for"
      ],
      "examTag": "midterm",
      "title": "Plan 3-Sample Moving Average",
      "story": "Smooth a list of voltage samples by averaging each consecutive group of 3 values.",
      "prompt": "Arrange the steps of the sliding-window list transformation.",
      "pool": [
        "Loop index i from 0 up to len(values) - 3 using range(len(values) - 2)",
        "Loop i through range(len(values)) so i + 2 goes out of bounds",
        "Overwrite values[i] while still needing it for the next window",
        "Append the rounded average to the output list",
        "Create an empty output list for the smoothed averages",
        "Return the completed output list",
        "Compute the average of values[i], values[i + 1], and values[i + 2]"
      ],
      "expectedCount": 5,
      "hints": [
        "Think about the last valid starting index `i` where `i + 2` is still inside the list.",
        "Building a new output list preserves the raw observations."
      ]
    },
    {
      "id": "dec-w06-longest-streak",
      "kind": "decompose",
      "w": 6,
      "week": 6,
      "topicId": "w06_lists",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "decomposition",
      "skills": [
        "list",
        "for",
        "cond"
      ],
      "examTag": "final",
      "title": "Plan Longest Over-Temperature Run",
      "story": "Determine the longest streak of consecutive readings strictly above a threshold.",
      "prompt": "Order the steps to track consecutive runs cleanly without losing a streak at the end of the list.",
      "pool": [
        "Otherwise reset current_run back to 0",
        "If reading > threshold, increment current_run and update best_run if current_run is larger",
        "Return best_run after inspecting all readings",
        "Iterate through each temperature reading in the list",
        "Only compare current_run with best_run inside the else branch",
        "Reset best_run = 0 whenever a normal reading appears",
        "Initialize current_run = 0 and best_run = 0 before the loop"
      ],
      "expectedCount": 5,
      "hints": [
        "Keep `best_run` monotonic — never reset it to 0 when a streak ends.",
        "Updating `best_run` right inside the `if` branch guarantees streaks at the very end are captured."
      ]
    },
    {
      "id": "dec-w07-status-tally",
      "kind": "decompose",
      "w": 7,
      "week": 7,
      "topicId": "w07_dicts",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "decomposition",
      "skills": [
        "dict",
        "for"
      ],
      "examTag": "midterm",
      "title": "Plan Status-Code Frequency Counter",
      "story": "Count occurrences of each status label in a telemetry log using a dictionary.",
      "prompt": "Put the dictionary frequency-tally steps in the right order.",
      "pool": [
        "Look up the current count safely with counts.get(code, 0) and add 1",
        "Read counts[code] directly without checking if code exists first",
        "Return or display the finished counts dictionary",
        "Loop through each status code in the log list",
        "Create an empty dictionary counts = {}",
        "Store counts in a fixed tuple and mutate element 0",
        "Store the incremented count back under counts[code]"
      ],
      "expectedCount": 5,
      "hints": [
        "A new key does not exist yet on its first occurrence, so direct indexing raises KeyError.",
        "Using `.get(code, 0) + 1` handles both new and existing keys cleanly."
      ]
    },
    {
      "id": "dec-w07-group-and-avg",
      "kind": "decompose",
      "w": 7,
      "week": 7,
      "topicId": "w07_dicts",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "decomposition",
      "skills": [
        "dict",
        "list",
        "tuple"
      ],
      "examTag": "midterm",
      "title": "Plan Per-Sensor Grouping & Average",
      "story": "Turn interleaved `(sensor_id, value)` pairs into per-sensor average readings.",
      "prompt": "Order the two-stage grouping and averaging pipeline.",
      "pool": [
        "Initialize an empty dictionary groups = {}",
        "Average the dictionary keys instead of the lists of values",
        "Return the dictionary mapping each sensor_id to its mean",
        "Create groups[sensor_id] = [] if the key is new, then append value",
        "Overwrite groups[sensor_id] = value on every reading instead of appending to a list",
        "Loop over groups.items() and compute sum(vals) / len(vals) for each sensor",
        "Unpack each (sensor_id, value) tuple in the input list"
      ],
      "expectedCount": 5,
      "hints": [
        "Stage 1 collects all readings per sensor into lists; Stage 2 summarizes each list.",
        "Be sure not to overwrite earlier readings for the same sensor."
      ]
    },
    {
      "id": "dec-w07-invert-pinmap",
      "kind": "decompose",
      "w": 7,
      "week": 7,
      "topicId": "w07_dicts",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "decomposition",
      "skills": [
        "dict",
        "for"
      ],
      "examTag": "final",
      "title": "Plan Microcontroller Pin-Map Inversion",
      "story": "Invert a `{signal_name: pin_number}` dictionary into `{pin_number: signal_name}` without mutating the original.",
      "prompt": "Order the steps to safely invert a one-to-one dictionary mapping.",
      "pool": [
        "Assign inverted[pin] = signal so the old value becomes the new key",
        "Iterate only over pin_map.keys() without reading the pin numbers",
        "Modify pin_map in place while looping over pin_map.items()",
        "Return inverted while leaving the original pin_map unchanged",
        "Create a new empty dictionary inverted = {}",
        "Iterate through each (signal, pin) pair using pin_map.items()"
      ],
      "expectedCount": 4,
      "hints": [
        "Never add or delete keys from a dictionary while iterating over it.",
        "`.items()` gives you both key and value together so you can swap their roles into a fresh dict."
      ]
    }
  ],
  "parsons": [
    {
      "id": "p-w01-swap-temps",
      "w": 1,
      "week": 1,
      "topicId": "w01_vars",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "construction",
      "skills": [
        "vars",
        "io"
      ],
      "examTag": "midterm",
      "title": "Swap Two Sensor Readings",
      "story": "Arrange the lines to read two integers `a` and `b`, swap them using a temporary variable, and print `a b`.",
      "prompt": "Build a program that reads two lines (`a`, `b`), swaps their values with `temp`, and prints `a` then `b`.",
      "task": "Build a program that reads two lines (`a`, `b`), swaps their values with `temp`, and prints `a` then `b`.",
      "goal": {
        "input": "10\n25",
        "output": "25 10"
      },
      "pool": [
        "b = temp",
        "a = int(input())",
        "b = a",
        "a = b",
        "print(a, b)",
        "temp = b",
        "b = int(input())",
        "temp = a"
      ],
      "tests": [
        {
          "name": "10 and 25",
          "stdin": "10\n25\n"
        },
        {
          "name": "Equal values",
          "stdin": "7\n7\n"
        }
      ],
      "hints": [
        "Read both inputs first before touching `temp`.",
        "Save `a` into `temp` BEFORE overwriting `a` with `b`."
      ]
    },
    {
      "id": "p-w02-minutes-hours",
      "w": 2,
      "week": 2,
      "topicId": "w02_ops",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "construction",
      "skills": [
        "types_ops",
        "io"
      ],
      "examTag": "midterm",
      "title": "Convert Minutes to Hours & Remainder",
      "story": "Arrange the lines to split a total minute count into whole hours and leftover minutes.",
      "prompt": "Assemble the program that reads `mins`, computes `hours` and `rem`, and prints `<hours>h <rem>m`.",
      "task": "Assemble the program that reads `mins`, computes `hours` and `rem`, and prints `<hours>h <rem>m`.",
      "goal": {
        "input": "135",
        "output": "2h 15m"
      },
      "pool": [
        "mins = int(input())",
        "hours = mins // 60",
        "rem = mins % 60",
        "hours = mins / 60",
        "rem = mins // 60",
        "print(f\"{hours}h {rem}m\")"
      ],
      "tests": [
        {
          "name": "135 minutes",
          "stdin": "135\n"
        },
        {
          "name": "60 minutes",
          "stdin": "60\n"
        }
      ],
      "hints": [
        "Use `// 60` for whole hours and `% 60` for leftover minutes.",
        "Ignore the float-division decoy `mins / 60`."
      ]
    },
    {
      "id": "p-w03-temp-alarm",
      "w": 3,
      "week": 3,
      "topicId": "w03_cond",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "comprehension",
      "skills": [
        "cond"
      ],
      "examTag": "midterm",
      "title": "Motor Thermal Cutoff",
      "story": "Arrange the `if / elif / else` lines in descending threshold order.",
      "prompt": "Build the classifier: `>= 90` prints `STOP`, `>= 70` prints `WARN`, else prints `OK`.",
      "task": "Build the classifier: `>= 90` prints `STOP`, `>= 70` prints `WARN`, else prints `OK`.",
      "goal": {
        "input": "95",
        "output": "STOP"
      },
      "pool": [
        "    print(\"OK\")",
        "elif temp >= 70:",
        "elif temp >= 90:",
        "temp = int(input())",
        "if temp >= 70:",
        "if temp >= 90:",
        "    print(\"WARN\")",
        "    print(\"STOP\")",
        "else:"
      ],
      "tests": [
        {
          "name": "Hot 95",
          "stdin": "95\n"
        },
        {
          "name": "Warm 75",
          "stdin": "75\n"
        }
      ],
      "hints": [
        "Test the highest threshold (`>= 90`) first so `>= 70` does not shadow it.",
        "Notice the indentation of each `print(...)` inside its branch."
      ]
    },
    {
      "id": "p-w03-tolerance-fn",
      "w": 3,
      "week": 3,
      "topicId": "w03_cond",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "construction",
      "skills": [
        "cond",
        "types_ops"
      ],
      "examTag": "midterm",
      "title": "Shaft Tolerance Classifier Function",
      "story": "Assemble `check_shaft(d)` using a chained inclusive comparison.",
      "prompt": "Arrange the lines to define `check_shaft(d)` returning `'PASS'` when `9.8 <= d <= 10.2` and `'FAIL'` otherwise.",
      "task": "Arrange the lines to define `check_shaft(d)` returning `'PASS'` when `9.8 <= d <= 10.2` and `'FAIL'` otherwise.",
      "goal": {
        "input": "check_shaft(9.8)",
        "output": "'PASS'"
      },
      "pool": [
        "    return \"FAIL\"",
        "    if 9.8 < d < 10.2:",
        "    if 9.8 <= d <= 10.2:",
        "def check_shaft(d):",
        "        print(\"PASS\")",
        "        return \"PASS\""
      ],
      "tests": [
        {
          "name": "Boundary 9.8",
          "expr": "check_shaft(9.8)"
        },
        {
          "name": "Nominal 10.0",
          "expr": "check_shaft(10.0)"
        }
      ],
      "hints": [
        "Inclusive limits require `<=`, not strict `<`.",
        "Functions should `return` values rather than `print` them."
      ]
    },
    {
      "id": "p-w04-sum-evens",
      "w": 4,
      "week": 4,
      "topicId": "w04_for",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "construction",
      "skills": [
        "for",
        "cond"
      ],
      "examTag": "midterm",
      "title": "Sum Even Numbers 1..N",
      "story": "Arrange the lines to sum all even integers from 1 through `n` inclusive.",
      "prompt": "Build the program that reads `n` and prints the sum of all even integers in `1..n`.",
      "task": "Build the program that reads `n` and prints the sum of all even integers in `1..n`.",
      "goal": {
        "input": "6",
        "output": "12"
      },
      "pool": [
        "    total = 0",
        "for i in range(1, n):",
        "n = int(input())",
        "print(total)",
        "    if i % 2 == 0:",
        "for i in range(1, n + 1):",
        "        total += i",
        "total = 0"
      ],
      "tests": [
        {
          "name": "n = 6",
          "stdin": "6\n"
        },
        {
          "name": "n = 5",
          "stdin": "5\n"
        }
      ],
      "hints": [
        "Initialize `total = 0` at top level BEFORE the `for` loop, not indented inside it.",
        "Use `range(1, n + 1)` so `n` itself is included when `n` is even."
      ]
    },
    {
      "id": "p-w04-count-char",
      "w": 4,
      "week": 4,
      "topicId": "w04_for",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "trace",
      "skills": [
        "for",
        "cond"
      ],
      "examTag": "midterm",
      "title": "Count Hyphens in a Serial Code",
      "story": "Assemble a loop that counts how many `'-'` characters appear in an input string.",
      "prompt": "Order the lines to read `code`, count every `'-'`, and print the final count.",
      "task": "Order the lines to read `code`, count every `'-'`, and print the final count.",
      "goal": {
        "input": "A1-B2-C3",
        "output": "2"
      },
      "pool": [
        "code = input()",
        "        dashes = 1",
        "    print(dashes)",
        "    if ch == \"-\":",
        "dashes = 0",
        "        dashes += 1",
        "print(dashes)",
        "for ch in code:"
      ],
      "tests": [
        {
          "name": "Two dashes",
          "stdin": "A1-B2-C3\n"
        },
        {
          "name": "No dashes",
          "stdin": "SENSOR9\n"
        }
      ],
      "hints": [
        "Use `dashes += 1` (increment) rather than `dashes = 1` (overwrite).",
        "Print `dashes` once AFTER the loop (unindented), not on every character."
      ]
    },
    {
      "id": "p-w05-halving-steps",
      "w": 5,
      "week": 5,
      "topicId": "w05_while",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "trace",
      "skills": [
        "while"
      ],
      "examTag": "midterm",
      "title": "Count Halving Steps Until <= 1",
      "story": "Assemble a `while` loop that repeatedly halves `n` using `// 2` until `n <= 1`.",
      "prompt": "Order the lines to read positive integer `n` and print how many halvings reach `<= 1`.",
      "task": "Order the lines to read positive integer `n` and print how many halvings reach `<= 1`.",
      "goal": {
        "input": "16",
        "output": "4"
      },
      "pool": [
        "while n >= 1:",
        "    steps = 0",
        "    steps += 1",
        "n = int(input())",
        "while n > 1:",
        "steps = 0",
        "    n //= 2",
        "print(steps)"
      ],
      "tests": [
        {
          "name": "n = 16",
          "stdin": "16\n"
        },
        {
          "name": "n = 1",
          "stdin": "1\n"
        }
      ],
      "hints": [
        "Watch out for `while n >= 1:` — when `n` becomes 1, `1 // 2` is 0, adding an extra step (or even looping if condition were wrong)!",
        "Initialize `steps = 0` outside the loop."
      ]
    },
    {
      "id": "p-w06-filter-high",
      "w": 6,
      "week": 6,
      "topicId": "w06_lists",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "construction",
      "skills": [
        "list",
        "for",
        "cond"
      ],
      "examTag": "midterm",
      "title": "Filter Readings Above Limit",
      "story": "Assemble `above_limit(nums, limit)` to return a new list of readings strictly greater than `limit`.",
      "prompt": "Order the lines to build `above_limit(nums, limit)` without mutating `nums`.",
      "task": "Order the lines to build `above_limit(nums, limit)` without mutating `nums`.",
      "goal": {
        "input": "above_limit([10, 50, 65, 80], 50)",
        "output": "[65, 80]"
      },
      "pool": [
        "    return result",
        "        if x > limit:",
        "    result = []",
        "            return result",
        "            result.append(x)",
        "        if x >= limit:",
        "def above_limit(nums, limit):",
        "    for x in nums:"
      ],
      "tests": [
        {
          "name": "Mixed values",
          "expr": "above_limit([10, 50, 65, 80], 50)"
        },
        {
          "name": "None above",
          "expr": "above_limit([5, 10], 20)"
        }
      ],
      "hints": [
        "Strictly greater than requires `>`, not `>=`.",
        "Return `result` AFTER the `for` loop completes (4-space indent, not inside the `if`)."
      ]
    },
    {
      "id": "p-w06-min-reading",
      "w": 6,
      "week": 6,
      "topicId": "w06_lists",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "trace",
      "skills": [
        "list",
        "for"
      ],
      "examTag": "midterm",
      "title": "Find Minimum Reading Safely",
      "story": "Assemble `min_reading(vals)` so it works even on all-negative lists.",
      "prompt": "Order the lines to seed `lowest` from `vals[0]` and return the smallest value in non-empty `vals`.",
      "task": "Order the lines to seed `lowest` from `vals[0]` and return the smallest value in non-empty `vals`.",
      "goal": {
        "input": "min_reading([24, 18, 31, 19])",
        "output": "18"
      },
      "pool": [
        "def min_reading(vals):",
        "        if v > lowest:",
        "    lowest = vals[0]",
        "            lowest = v",
        "    for v in vals[1:]:",
        "    lowest = 0",
        "        if v < lowest:",
        "    return lowest"
      ],
      "tests": [
        {
          "name": "Positive readings",
          "expr": "min_reading([24, 18, 31, 19])"
        },
        {
          "name": "All negative",
          "expr": "min_reading([-2, -15, -7])"
        }
      ],
      "hints": [
        "Seed `lowest` from `vals[0]`, never from `0`.",
        "Update `lowest` when a reading `v` is strictly LESS than `lowest`."
      ]
    },
    {
      "id": "p-w07-tally-dict",
      "w": 7,
      "week": 7,
      "topicId": "w07_dicts",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "construction",
      "skills": [
        "dict",
        "for"
      ],
      "examTag": "final",
      "title": "Dictionary Frequency Counter",
      "story": "Assemble `tally(items)` using `.get()` to count every key safely.",
      "prompt": "Order the lines to count occurrences of each element in `items` and return the dictionary.",
      "task": "Order the lines to count occurrences of each element in `items` and return the dictionary.",
      "goal": {
        "input": "tally([\"OK\", \"ERR\", \"OK\"])",
        "output": "{'OK': 2, 'ERR': 1}"
      },
      "pool": [
        "    return counts",
        "    counts = {}",
        "        counts[item] += 1",
        "        counts[item] = counts.get(item, 0) + 1",
        "    for item in items:",
        "    return counts[item]",
        "def tally(items):"
      ],
      "tests": [
        {
          "name": "Status codes",
          "expr": "tally([\"OK\", \"ERR\", \"OK\"])"
        },
        {
          "name": "Empty list",
          "expr": "tally([])"
        }
      ],
      "hints": [
        "Using `counts[item] += 1` directly raises `KeyError` on the first sighting of a key.",
        "Return the entire `counts` dictionary after the loop."
      ]
    }
  ],
  "botLevels": [
    {
      "id": "bot-w03-signal-gate",
      "w": 3,
      "week": 3,
      "topicId": "w03_cond",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "construction",
      "skills": [
        "cond"
      ],
      "examTag": "midterm",
      "title": "Signal Gate Junction",
      "story": "Your inspection bot drives 2 tiles down a tunnel to a 3-way junction. Depending on the test map, the open branch leads left, right, or straight ahead.",
      "task": "Write ONE program that solves all 3 maps! Drive forward 2 tiles, check `path_left()` and `path_right()` with `if / elif`, turn into the open branch (or go straight if neither side is open), and drive 2 tiles onto `G`.",
      "prompt": "Write ONE program that solves all 3 maps! Drive forward 2 tiles, check `path_left()` and `path_right()` with `if / elif`, turn into the open branch (or go straight if neither side is open), and drive 2 tiles onto `G`.",
      "api": [
        "move()",
        "turn_left()",
        "turn_right()",
        "path_left()",
        "path_right()"
      ],
      "par": {
        "statements": 8,
        "energy": 4
      },
      "maps": [
        {
          "grid": [
            "#######",
            "###G###",
            "###.###",
            "#>..###",
            "#######"
          ],
          "energy": 10
        },
        {
          "grid": [
            "#######",
            "#>..###",
            "###.###",
            "###G###",
            "#######"
          ],
          "energy": 10
        },
        {
          "grid": [
            "#######",
            "#>...G#",
            "#######"
          ],
          "energy": 10
        }
      ],
      "starter": "# Advance 2 tiles to the junction, decide which way to turn, then advance 2 more.\nmove()\n",
      "hints": [
        "All three maps start with 2 straight moves east before reaching the junction.",
        "Use `if path_left():` to turn left, `elif path_right():` to turn right, and do nothing if the path goes straight.",
        "After choosing the direction, 2 more `move()` orders reach `G` on every map."
      ]
    },
    {
      "id": "bot-w04-relay-grid",
      "w": 4,
      "week": 4,
      "topicId": "w04_for",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "construction",
      "skills": [
        "for"
      ],
      "examTag": "midterm",
      "title": "Staircase Sensor Sweep",
      "story": "Three calibration beacons sit along a stepped diagonal corridor leading down to the goal dock.",
      "task": "Collect all 3 coins and reach `G` using a `for` loop (`range(3)`) that repeats the same 4-command staircase cycle.",
      "prompt": "Collect all 3 coins and reach `G` using a `for` loop (`range(3)`) that repeats the same 4-command staircase cycle.",
      "api": [
        "move()",
        "turn_right()",
        "turn_left()"
      ],
      "par": {
        "statements": 6,
        "energy": 6
      },
      "maps": [
        {
          "grid": [
            "#######",
            "#>c####",
            "##.c###",
            "###.c##",
            "####G##",
            "#######"
          ],
          "energy": 10
        }
      ],
      "starter": "# Repeat one step-right, step-down cycle 3 times with a for loop.\nfor _ in range(3):\n    move()\n",
      "hints": [
        "Look at the repeating pattern: move east onto a coin, turn south, move south, then face east again.",
        "Put those four commands inside `for _ in range(3):`.",
        "Turning costs 0 energy, so 6 total moves use exactly 6 energy."
      ],
      "coins": true
    },
    {
      "id": "bot-w05-sentinel-sweep",
      "w": 5,
      "week": 5,
      "topicId": "w05_while",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "transfer",
      "skills": [
        "while",
        "cond"
      ],
      "examTag": "midterm",
      "title": "Sentinel Hazard Clearance",
      "story": "Blocked maintenance tunnels of unknown length contain rogue sparks (`E`) between the start and the goal.",
      "task": "Clear EVERY enemy and reach `G` on both corridors using a `while not at_goal():` loop. Attack whenever `enemy_ahead()` is True before moving forward.",
      "prompt": "Clear EVERY enemy and reach `G` on both corridors using a `while not at_goal():` loop. Attack whenever `enemy_ahead()` is True before moving forward.",
      "api": [
        "move()",
        "attack()",
        "enemy_ahead()",
        "at_goal()"
      ],
      "par": {
        "statements": 5,
        "energy": 12
      },
      "maps": [
        {
          "grid": [
            "#########",
            "#>.E..EG#",
            "#########"
          ],
          "energy": 16
        },
        {
          "grid": [
            "###########",
            "#>E..E.E.G#",
            "###########"
          ],
          "energy": 16
        }
      ],
      "starter": "# Keep advancing until at_goal(); clear any enemy in front before moving.\nwhile not at_goal():\n    move()\n",
      "hints": [
        "Moving onto an enemy without attacking first halts the bot.",
        "Inside `while not at_goal():`, check `if enemy_ahead():` and call `attack()` first.",
        "After clearing (or if the tile ahead is already open), call `move()`."
      ],
      "clear": true
    },
    {
      "id": "bot-w06-beacon-patrol",
      "w": 6,
      "week": 6,
      "topicId": "w06_lists",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "transfer",
      "skills": [
        "list",
        "for",
        "while"
      ],
      "examTag": "final",
      "title": "Turn-List S-Corridor Patrol",
      "story": "Two warehouses share the same S-shaped turn sequence (`right`, then `left`, then `stop`) but have completely different hallway lengths.",
      "task": "Store the turn plan in a list `[\"right\", \"left\", \"stop\"]` and loop over it: drive forward `while path_ahead():`, then perform the scheduled turn so you collect all coins and reach `G` on BOTH maps!",
      "prompt": "Store the turn plan in a list `[\"right\", \"left\", \"stop\"]` and loop over it: drive forward `while path_ahead():`, then perform the scheduled turn so you collect all coins and reach `G` on BOTH maps!",
      "api": [
        "move()",
        "turn_left()",
        "turn_right()",
        "path_ahead()"
      ],
      "par": {
        "statements": 9,
        "energy": 15
      },
      "maps": [
        {
          "grid": [
            "#########",
            "#>.c.####",
            "####.####",
            "####.c.G#",
            "#########"
          ],
          "energy": 18
        },
        {
          "grid": [
            "###########",
            "#>..c..####",
            "######.####",
            "######c####",
            "######..cG#",
            "###########"
          ],
          "energy": 18
        }
      ],
      "starter": "turns = [\"right\", \"left\", \"stop\"]\n# For each turn, drive while path_ahead(), then execute the turn\n",
      "hints": [
        "Because the corridor lengths differ between maps, use `while path_ahead(): move()` instead of fixed counts.",
        "Loop over `turns = [\"right\", \"left\", \"stop\"]` so each hallway ends with the next turn.",
        "On `\"stop\"`, do not turn — the final `while path_ahead(): move()` lands directly on `G`."
      ],
      "coins": true
    }
  ],
  "bugbot": [
    {
      "id": "bb-w03-temp-band",
      "w": 3,
      "week": 3,
      "topicId": "w03_cond",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "diagnosis",
      "skills": [
        "cond"
      ],
      "examTag": "midterm",
      "fn": "temp_band",
      "promise": "Returns 'FREEZE' for integer temperatures <= 0, 'NORMAL' for 1 to 99, and 'BOIL' for >= 100.",
      "buggy": "def temp_band(c):\n    if c < 0:\n        return \"FREEZE\"\n    elif c < 100:\n        return \"NORMAL\"\n    else:\n        return \"BOIL\"\n",
      "sample": "25",
      "hint": "Test the exact boundary between freezing and normal temperatures.",
      "hints": [
        "Read the promise carefully: what should happen at exact freezing point `0`?",
        "Compare `c < 0` in BugBot's code against `<= 0` in the promise."
      ]
    },
    {
      "id": "bb-w04-sum-inclusive",
      "w": 4,
      "week": 4,
      "topicId": "w04_for",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "diagnosis",
      "skills": [
        "for"
      ],
      "examTag": "midterm",
      "fn": "sum_between",
      "promise": "Returns the sum of all integers from a to b inclusive (given two integers a, b with a <= b).",
      "buggy": "def sum_between(a, b):\n    total = 0\n    for n in range(a, b):\n        total += n\n    return total\n",
      "sample": "0, 0",
      "hint": "The sample works only because the upper endpoint happens to be 0. Try a non-zero upper bound!",
      "hints": [
        "Check what values `range(a, b)` actually visits.",
        "Try two integers `a, b` with `a <= b` and `b != 0`."
      ]
    },
    {
      "id": "bb-w05-count-digits",
      "w": 5,
      "week": 5,
      "topicId": "w05_while",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "diagnosis",
      "skills": [
        "while"
      ],
      "examTag": "midterm",
      "fn": "count_digits",
      "promise": "Returns how many base-10 digits a non-negative integer n (>= 0) has.",
      "buggy": "def count_digits(n):\n    count = 0\n    while n > 0:\n        n //= 10\n        count += 1\n    return count\n",
      "sample": "405",
      "hint": "What is the smallest non-negative integer, and how many times does `while n > 0` run for it?",
      "hints": [
        "Check the edge case at the bottom of the non-negative integers.",
        "When `while n > 0:` runs 0 times, what does BugBot return?"
      ]
    },
    {
      "id": "bb-w06-all-positive",
      "w": 6,
      "week": 6,
      "topicId": "w06_lists",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "diagnosis",
      "skills": [
        "list",
        "for"
      ],
      "examTag": "midterm",
      "fn": "all_positive",
      "promise": "Returns True if EVERY integer in a non-empty list is strictly positive (> 0), otherwise False.",
      "buggy": "def all_positive(nums):\n    for x in nums:\n        if x > 0:\n            return True\n    return False\n",
      "sample": "[3, 7, 2]",
      "hint": "BugBot returns True as soon as it sees ANY positive number instead of checking all of them.",
      "hints": [
        "Trace BugBot on a list that mixes positive and non-positive integers.",
        "Notice `return True` sits INSIDE the `for` loop!"
      ]
    },
    {
      "id": "bb-w07-majority-half",
      "w": 7,
      "week": 7,
      "topicId": "w07_dicts",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "diagnosis",
      "skills": [
        "dict",
        "list"
      ],
      "examTag": "final",
      "fn": "has_majority",
      "promise": "Returns True if any integer in a non-empty list appears strictly MORE than half the time (count > len(nums) / 2), otherwise False.",
      "buggy": "def has_majority(nums):\n    counts = {}\n    for x in nums:\n        counts[x] = counts.get(x, 0) + 1\n    best = max(counts.values())\n    return best >= len(nums) // 2\n",
      "sample": "[5, 5, 2]",
      "hint": "Check what happens when the most frequent element appears EXACTLY half the time (or `len(nums) // 2` times).",
      "hints": [
        "Compare `>= len(nums) // 2` against strictly `> len(nums) / 2`.",
        "Try an even-length list where one number appears half the time, like 2 out of 4."
      ]
    }
  ],
  "golf": [
    {
      "id": "golf-w04-multiples-sum",
      "w": 4,
      "week": 4,
      "topicId": "w04_for",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "transfer",
      "skills": [
        "for",
        "cond"
      ],
      "examTag": "midterm",
      "title": "Harmonic Multiples Sum",
      "fn": "sum_multiples",
      "short": 2,
      "story": "A frequency analyzer sums all harmonic slots from `1` to `n` inclusive that are divisible by 3 or 5.",
      "task": "Write `sum_multiples(n)` returning the sum of all integers `k` in `1..n` divisible by 3 or 5 (counted once if divisible by both, like 15).\n\nExample: `sum_multiples(10)` returns `33` (3 + 5 + 6 + 9 + 10).",
      "prompt": "Write `sum_multiples(n)` returning the sum of all integers `k` in `1..n` divisible by 3 or 5 (counted once if divisible by both, like 15).\n\nExample: `sum_multiples(10)` returns `33` (3 + 5 + 6 + 9 + 10).",
      "starter": "def sum_multiples(n):\n    pass\n",
      "tests": [
        {
          "name": "Up to 10",
          "expr": "sum_multiples(10)"
        },
        {
          "name": "Includes 15 once",
          "expr": "sum_multiples(15)"
        }
      ],
      "hints": [
        "Check `k % 3 == 0 or k % 5 == 0` so multiples of 15 are counted only once.",
        "Remember `range(1, n + 1)` includes `n`.",
        "For shortest-par golf, combine `sum(...)` with a generator expression."
      ]
    },
    {
      "id": "golf-w06-step-deltas",
      "w": 6,
      "week": 6,
      "topicId": "w06_lists",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "transfer",
      "skills": [
        "list",
        "for"
      ],
      "examTag": "final",
      "title": "Adjacent Sensor Deltas",
      "fn": "step_deltas",
      "short": 2,
      "story": "An accelerometer logger computes the step-to-step change between every pair of adjacent readings.",
      "task": "Write `step_deltas(nums)` returning a list of `[nums[1] - nums[0], nums[2] - nums[1], ...]`. Return `[]` for lists shorter than 2 items.",
      "prompt": "Write `step_deltas(nums)` returning a list of `[nums[1] - nums[0], nums[2] - nums[1], ...]`. Return `[]` for lists shorter than 2 items.",
      "starter": "def step_deltas(nums):\n    pass\n",
      "tests": [
        {
          "name": "Rising and falling",
          "expr": "step_deltas([10, 14, 11, 20])"
        },
        {
          "name": "Single value",
          "expr": "step_deltas([5])"
        }
      ],
      "hints": [
        "Loop `i` over `range(1, len(nums))` and subtract `nums[i - 1]` from `nums[i]`.",
        "For a 0- or 1-element list, `range(1, len(nums))` is automatically empty.",
        "A single list comprehension hits the 2-statement golf par."
      ]
    },
    {
      "id": "golf-w07-invert-map",
      "w": 7,
      "week": 7,
      "topicId": "w07_dicts",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "integration",
      "skills": [
        "dict"
      ],
      "examTag": "final",
      "title": "Invert Pin Mapping",
      "fn": "invert_map",
      "short": 2,
      "story": "A controller maps signal names to unique pin numbers, and diagnostics need the reverse lookup from pin number to signal name.",
      "task": "Write `invert_map(mapping)` that returns a new dictionary swapping every `key: value` into `value: key` (all values are unique and immutable).",
      "prompt": "Write `invert_map(mapping)` that returns a new dictionary swapping every `key: value` into `value: key` (all values are unique and immutable).",
      "starter": "def invert_map(mapping):\n    pass\n",
      "tests": [
        {
          "name": "Pin map",
          "expr": "invert_map({\"LED\": 13, \"BTN\": 4})"
        },
        {
          "name": "Empty dict",
          "expr": "invert_map({})"
        }
      ],
      "hints": [
        "Use `mapping.items()` to access each `(k, v)` pair.",
        "Store `inv[v] = k` in a new dictionary so the original is untouched.",
        "A dictionary comprehension `{v: k for k, v in mapping.items()}` meets shortest par."
      ]
    }
  ],
  "professor": [
    {
      "id": "prof-w06-missing-id",
      "w": 6,
      "week": 6,
      "topicId": "w06_lists",
      "difficulty": "stretch",
      "diff": 4,
      "cognitive": "transfer",
      "skills": [
        "list",
        "efficiency"
      ],
      "examTag": "final",
      "title": "The Missing Sensor ID",
      "fn": "missing_sensor_id",
      "story": "Sensors are numbered `1` through `n`, and exactly one sensor failed to check in. The professor searches for each ID in the list one by one — slow O(n^2) work!",
      "task": "`missing_sensor_id(ids, n)` receives a list of `n - 1` distinct integers drawn from `1..n` and returns the single missing integer. Rewrite it to pass all tests with dramatically fewer operations than the professor.",
      "prompt": "`missing_sensor_id(ids, n)` receives a list of `n - 1` distinct integers drawn from `1..n` and returns the single missing integer. Rewrite it to pass all tests with dramatically fewer operations than the professor.",
      "professor": "def missing_sensor_id(ids, n):\n    for k in range(1, n + 1):\n        found = False\n        for x in ids:\n            if x == k:\n                found = True\n                break\n        if not found:\n            return k\n",
      "tests": [
        {
          "name": "Small n = 5",
          "expr": "missing_sensor_id([1, 2, 4, 5], 5)"
        },
        {
          "name": "Missing first",
          "expr": "missing_sensor_id([2, 3, 4], 4)"
        }
      ],
      "hints": [
        "Nested loops checking `x == k` for every `k` perform roughly n^2 / 2 comparisons.",
        "You already know the exact sum of all integers from `1` to `n`: `n * (n + 1) // 2`.",
        "Subtract `sum(ids)` from the expected total to find the missing ID in a single pass!"
      ]
    },
    {
      "id": "prof-w07-shared-ids",
      "w": 7,
      "week": 7,
      "topicId": "w07_dicts",
      "difficulty": "stretch",
      "diff": 4,
      "cognitive": "integration",
      "skills": [
        "dict",
        "list",
        "efficiency"
      ],
      "examTag": "final",
      "title": "Shared Sensor Roster",
      "fn": "count_shared_ids",
      "story": "Two maintenance shifts recorded sensor IDs. The professor compares every ID in list `a` against every ID in list `b` and deduplicates linearly — painfully slow!",
      "task": "`count_shared_ids(a, b)` returns how many DISTINCT sensor IDs appear in both lists `a` and `b`. Rewrite it using fast hash-based lookup (dictionary or set) to beat the professor's operation count.",
      "prompt": "`count_shared_ids(a, b)` returns how many DISTINCT sensor IDs appear in both lists `a` and `b`. Rewrite it using fast hash-based lookup (dictionary or set) to beat the professor's operation count.",
      "professor": "def count_shared_ids(a, b):\n    seen = []\n    for x in a:\n        in_b = False\n        for y in b:\n            if x == y:\n                in_b = True\n                break\n        if in_b:\n            already = False\n            for s in seen:\n                if s == x:\n                    already = True\n                    break\n            if not already:\n                seen.append(x)\n    return len(seen)\n",
      "tests": [
        {
          "name": "Small overlap with dupes",
          "expr": "count_shared_ids([1, 2, 2, 3], [2, 3, 4])"
        },
        {
          "name": "No overlap",
          "expr": "count_shared_ids([1, 2], [3, 4])"
        }
      ],
      "hints": [
        "Repeatedly scanning list `b` and list `seen` inside a loop makes work grow like O(n * m).",
        "Looking up a key in a Python `dict` or `set` takes O(1) average time instead of O(n).",
        "Convert `a` and `b` to sets (or index `b` in a dict) so each element is visited only once."
      ]
    }
  ],
  "explain": [
    {
      "id": "exp-w02-div-vs-floor",
      "kind": "explain",
      "w": 2,
      "week": 2,
      "topicId": "w02_ops",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "comprehension",
      "skills": [
        "types_ops"
      ],
      "examTag": "midterm",
      "q": "Why does `10 / 2` give `5.0` while `10 // 2` gives `5` in Python 3?",
      "code": "print(10 / 2, 10 // 2)\n",
      "options": [
        "`/` always performs floating-point division returning a float, while `//` computes the floored quotient (an int for two ints)",
        "`/` only works on floats and crashes on integers",
        "`//` rounds to the nearest integer while `/` truncates decimals",
        "Python 3 treats `/` and `//` identically whenever there is no remainder"
      ],
      "hints": [
        "Think about the return type of `/` even when the remainder is 0.",
        "Compare how `//` behaves on `7 // 2` and `-7 // 2`."
      ]
    },
    {
      "id": "exp-w03-elif-vs-if",
      "kind": "explain",
      "w": 3,
      "week": 3,
      "topicId": "w03_cond",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "comprehension",
      "skills": [
        "cond"
      ],
      "examTag": "midterm",
      "q": "Why should mutually exclusive motor temperature bands use `if / elif / else` instead of separate `if` statements?",
      "code": "temp = 95\nif temp >= 90:\n    band = \"HOT\"\nelif temp >= 60:\n    band = \"WARM\"\nelse:\n    band = \"COOL\"\nprint(band)\n",
      "options": [
        "Separate `if` statements cause a SyntaxError when comparing the same variable twice",
        "`elif` guarantees at most one branch runs; separate `if` statements could both trigger and overwrite or double-print",
        "Python only allows one `if` statement per program",
        "`elif` automatically reorders thresholds from highest to lowest"
      ],
      "hints": [
        "Trace what happens for `temp = 95` if `elif temp >= 60:` were changed to `if temp >= 60:`.",
        "How many branches can execute in one `if / elif / else` chain?"
      ]
    },
    {
      "id": "exp-w04-range-stop",
      "kind": "explain",
      "w": 4,
      "week": 4,
      "topicId": "w04_for",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "comprehension",
      "skills": [
        "for"
      ],
      "examTag": "midterm",
      "q": "Why is Python's half-open convention `range(start, stop)` (excluding `stop`) especially convenient with 0-based indexing?",
      "code": "items = [10, 20, 30, 40]\nprint(list(range(len(items))), len(range(2, 6)))\n",
      "options": [
        "Excluding `stop` makes Python loops run twice as fast",
        "`range(len(items))` automatically includes index `len(items)` so you can append items",
        "Half-open ranges allow float step sizes without rounding errors",
        "`range(len(items))` visits exact valid indices `0 .. len(items)-1`, and `range(a, b)` has exactly `b - a` elements"
      ],
      "hints": [
        "Check what `range(4)` produces for a 4-element list whose indices are 0, 1, 2, 3.",
        "Count how many numbers are in `range(2, 6)` versus `6 - 2`."
      ]
    },
    {
      "id": "exp-w05-while-progress",
      "kind": "explain",
      "w": 5,
      "week": 5,
      "topicId": "w05_while",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "comprehension",
      "skills": [
        "while"
      ],
      "examTag": "midterm",
      "q": "What essential guarantee keeps a `while` loop from turning into an infinite loop?",
      "code": "fuel = 12\nwhile fuel > 0:\n    fuel -= 4\nprint(fuel)\n",
      "options": [
        "The loop condition must always use `==` instead of `<` or `>`",
        "Every execution path through the loop body must update state so the loop condition eventually becomes False (or hits break)",
        "A `while` loop must always contain a `continue` statement",
        "Python automatically stops any `while` loop after 100 iterations"
      ],
      "hints": [
        "Think about what happens when a `continue` jumps past `i += 1`.",
        "Does Python impose an automatic 100-iteration limit on `while` loops?"
      ]
    },
    {
      "id": "exp-w06-alias-vs-copy",
      "kind": "explain",
      "w": 6,
      "week": 6,
      "topicId": "w06_lists",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "comprehension",
      "skills": [
        "list"
      ],
      "examTag": "midterm",
      "q": "Why does `b = a` behave differently for lists than for integers when you mutate `b`?",
      "code": "a = [10, 20]\nb = a\nb.append(30)\nprint(a, b)\n",
      "options": [
        "`b = a` only shares the first element of the list",
        "Python copies integers by reference and lists by value",
        "Lists are mutable objects: `b = a` binds both names to the same list in memory, so in-place methods mutate the shared object",
        "`b.append(30)` creates a new list and automatically assigns it to every variable in the program"
      ],
      "hints": [
        "Ask how many list objects exist in memory after `a = [10, 20]; b = a`.",
        "Can an integer be mutated in place the way a list can via `.append()`?"
      ]
    },
    {
      "id": "exp-w07-dict-in-keys",
      "kind": "explain",
      "w": 7,
      "week": 7,
      "topicId": "w07_dicts",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "comprehension",
      "skills": [
        "dict"
      ],
      "examTag": "final",
      "q": "Why should you check `if key in d:` (or use `d.get(key, default)`) before reading `d[key]` on untrusted sensor IDs?",
      "code": "cal = {\"T1\": 1.02}\nprint(\"T2\" in cal, cal.get(\"T2\", 1.0))\n",
      "options": [
        "Direct `d[key]` raises KeyError when a key is absent, whereas `in` checks keys safely in O(1) and `.get()` returns a fallback default",
        "`key in d` scans both keys and values alphabetically",
        "`d[key]` silently returns `0` when the key is missing, hiding bugs",
        "`d.get(key, default)` automatically searches dictionary values if the key is missing"
      ],
      "hints": [
        "Recall what `cal['T2']` does when `'T2'` is not a key in `cal`.",
        "Remember `in` on a dictionary inspects keys only."
      ]
    }
  ]
};

  const frozen = deepFreeze(DATA);
  const packData = globalThis.__PQ_PACK_DATA__ || (globalThis.__PQ_PACK_DATA__ = {});
  packData.cp1 = packData.cp1 || {};
  packData.cp1.banks = packData.cp1.banks || {};
  packData.cp1.banks.w01_w07 = frozen;
  const target = globalThis.PQC_BANKS || (globalThis.PQC_BANKS = {});
  target.w01_w07 = frozen;
})();
