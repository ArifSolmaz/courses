(() => {
  "use strict";

  // PyQuest Arena — CP1 Weeks 8–14 Expanded Question Bank, Guided Sensor Project & Milestone Bosses
  // PUBLIC REPOSITORY FILE: ZERO solutions, answers, bugLines, hidden tests, why, or correct_order.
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
      "id": "q-w08-strip-lower",
      "kind": "predict",
      "week": 8,
      "w": 8,
      "topicId": "w08_strings",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "prediction",
      "skills": [
        "str"
      ],
      "hints": [
        "Trace the string methods from left to right on raw.",
        ".strip() removes both spaces and the trailing newline character.",
        "Check the case of the prefix tested by .startswith() after .lower()."
      ],
      "examTag": "final",
      "q": "What does this program print?",
      "options": [
        "True SEN-04A",
        "True sen-04a",
        "False sen-04a",
        "False   sen-04a"
      ],
      "code": "raw = \"  SEN-04A \\n\"\nclean = raw.strip().lower()\nprint(clean.startswith(\"sen\"), clean)\n"
    },
    {
      "id": "q-w08-split-comma-spaces",
      "kind": "predict",
      "week": 8,
      "w": 8,
      "topicId": "w08_strings",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "prediction",
      "skills": [
        "str",
        "list"
      ],
      "hints": [
        "Count how many commas appear in line to know the length of parts.",
        "Does split(',') automatically remove spaces next to a comma?",
        "repr() shows quotes around the exact characters inside parts[1]."
      ],
      "examTag": "final",
      "q": "What does this program print?",
      "options": [
        "2 '22.5'",
        "3 ' 22.5'",
        "4 '22.5'",
        "3 '22.5'"
      ],
      "code": "line = \"T1, 22.5, OK\"\nparts = line.split(\",\")\nprint(len(parts), repr(parts[1]))\n"
    },
    {
      "id": "q-w08-join-pipe",
      "kind": "predict",
      "week": 8,
      "w": 8,
      "topicId": "w08_strings",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "prediction",
      "skills": [
        "str",
        "list"
      ],
      "hints": [
        "In Python, the separator string calls .join(iterable).",
        "join() inserts the separator strictly between neighboring elements.",
        "Count how many separators go between 3 elements."
      ],
      "examTag": "final",
      "q": "What does this program print?",
      "options": [
        "['T1', '22.5', 'OK']",
        "|T1|22.5|OK|",
        "T1|22.5|OK",
        "T122.5OK"
      ],
      "code": "fields = [\"T1\", \"22.5\", \"OK\"]\nprint(\"|\".join(fields))\n"
    },
    {
      "id": "q-w08-immutable-method",
      "kind": "predict",
      "week": 8,
      "w": 8,
      "topicId": "w08_strings",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "trace",
      "skills": [
        "str"
      ],
      "hints": [
        "Remember whether string methods modify a string in place or return a new string.",
        "Look closely at line 2: is the return value stored anywhere?",
        "Trace what tag still refers to when print(tag) runs."
      ],
      "examTag": "final",
      "q": "What does this program print?",
      "options": [
        "None",
        "TypeError",
        "motor_a",
        "MOTOR_A"
      ],
      "code": "tag = \"motor_a\"\ntag.upper()\nprint(tag)\n"
    },
    {
      "id": "q-w08-concept-immutability",
      "kind": "concept",
      "week": 8,
      "w": 8,
      "topicId": "w08_strings",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "recall",
      "skills": [
        "str"
      ],
      "hints": [
        "Think about how Python treats strings compared to lists when assigning to an index.",
        "Can an existing str object change its characters in memory?",
        "Recall how slicing or string methods produce modified text."
      ],
      "examTag": "final",
      "q": "Why does trying to change one character with s[0] = 'X' fail in Python, and what is the standard way to produce the updated string?",
      "options": [
        "Strings are immutable; build a new string using slicing, concatenation, or string methods.",
        "You must call s.unlock() before editing characters in place.",
        "Strings are fixed at 8 characters; use a dictionary instead.",
        "String indexing is 1-based; you must assign to s[1] = 'X'."
      ],
      "code": "s = \"pump\"\n# Goal: produce \"Xump\"\n"
    },
    {
      "id": "q-w08-find-and-count",
      "kind": "predict",
      "week": 8,
      "w": 8,
      "topicId": "w08_strings",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "prediction",
      "skills": [
        "str"
      ],
      "hints": [
        "Compare what .find() returns when a substring is not present vs what .index() does.",
        "Count non-overlapping occurrences of 'OK' in log.",
        "Remember Python string search is case-sensitive."
      ],
      "examTag": "final",
      "q": "What does this program print?",
      "options": [
        "0 2",
        "ValueError",
        "-1 2",
        "-1 3"
      ],
      "code": "log = \"OK:T1;WARN:T2;OK:T3\"\nprint(log.find(\"ERR\"), log.count(\"OK\"))\n"
    },
    {
      "id": "q-w08-index-valueerror",
      "kind": "exception",
      "week": 8,
      "w": 8,
      "topicId": "w08_strings",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "diagnosis",
      "skills": [
        "str",
        "exceptions"
      ],
      "hints": [
        "Check whether 'P1' exists inside packet.",
        "Recall how .index() behaves differently from .find() when a match is missing.",
        "Distinguish out-of-range position errors from missing-value search errors."
      ],
      "examTag": "final",
      "q": "What happens when this code runs?",
      "options": [
        "-1",
        "IndexError",
        "ValueError",
        "KeyError"
      ],
      "code": "packet = \"T1:24.0;T2:25.1\"\npos = packet.index(\"P1\")\nprint(pos)\n"
    },
    {
      "id": "q-w08-join-int-typeerror",
      "kind": "exception",
      "week": 8,
      "w": 8,
      "topicId": "w08_strings",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "diagnosis",
      "skills": [
        "str",
        "list"
      ],
      "hints": [
        "Look at the element types inside readings.",
        "Does ','.join(...) automatically convert numbers to strings?",
        "Which exception signals an incompatible value type?"
      ],
      "examTag": "final",
      "q": "What happens when this code runs?",
      "options": [
        "SyntaxError",
        "TypeError",
        "ValueError",
        "10,20,30"
      ],
      "code": "readings = [10, 20, 30]\nprint(\",\".join(readings))\n"
    },
    {
      "id": "q-w08-char-digit-loop",
      "kind": "predict",
      "week": 8,
      "w": 8,
      "topicId": "w08_strings",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "trace",
      "skills": [
        "str",
        "for"
      ],
      "hints": [
        "Walk through each character in msg one by one.",
        "Check which characters return True for .isdigit().",
        "Track what digits accumulates after each matching character."
      ],
      "examTag": "final",
      "q": "What does this program print?",
      "options": [
        "RPM",
        "1450",
        "4",
        "1450!"
      ],
      "code": "msg = \"RPM=1450!\"\ndigits = \"\"\nfor ch in msg:\n    if ch.isdigit():\n        digits += ch\nprint(digits)\n"
    },
    {
      "id": "q-w08-csv-format-line",
      "kind": "predict",
      "week": 8,
      "w": 8,
      "topicId": "w08_strings",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "trace",
      "skills": [
        "str",
        "types_ops"
      ],
      "hints": [
        "Split the CSV line on commas and notice the index of each field.",
        "Apply .strip() to the sensor name and float() to the reading.",
        "Recall what the :.1f format specifier does in an f-string."
      ],
      "examTag": "final",
      "q": "What does this program print?",
      "options": [
        "T2:31.420",
        "T2:31.4",
        "T2:31.42",
        " T2 :31.4"
      ],
      "code": "raw = \"08:15, T2 , 31.42\\n\"\nparts = raw.split(\",\")\nsensor = parts[1].strip()\nval = float(parts[2])\nprint(f\"{sensor}:{val:.1f}\")\n"
    },
    {
      "id": "q-w08-detective-acronym",
      "kind": "detective",
      "week": 8,
      "w": 8,
      "topicId": "w08_strings",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "comprehension",
      "skills": [
        "str",
        "for"
      ],
      "hints": [
        "First find the list produced by label.split().",
        "Check which character of each word is appended to letters.",
        "Notice the separator passed to ''.join(letters)."
      ],
      "examTag": "final",
      "q": "What does this snippet print for label = 'low voltage alarm'?",
      "options": [
        "lva",
        "L.V.A",
        "LOW",
        "LVA"
      ],
      "code": "label = \"low voltage alarm\"\nletters = []\nfor word in label.split():\n    letters.append(word[0].upper())\nprint(\"\".join(letters))\n"
    },
    {
      "id": "q-w08-pattern-log-parse",
      "kind": "pattern",
      "week": 8,
      "w": 8,
      "topicId": "w08_strings",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "comprehension",
      "skills": [
        "str",
        "list"
      ],
      "hints": [
        "Think about what happens if temperature changes from 24.5 to 105.25 (more digits).",
        "Does .split() with no arguments split on semicolons?",
        "Prefer delimiter splitting paired with whitespace stripping."
      ],
      "examTag": "final",
      "q": "A microcontroller sends lines like '  TEMP;24.5;OK  '. Which string processing pattern cleanly extracts the three trimmed fields?",
      "options": [
        "Call .split() with no arguments so spaces and semicolons disappear.",
        "Strip outer whitespace, split on ';', and strip each field.",
        "Replace all ';' with '' and index individual characters.",
        "Slice fixed indices [0:4], [5:9], and [10:12] for every line."
      ],
      "code": "line = \"  TEMP;24.5;OK  \"\n"
    },
    {
      "id": "q-w08-packet-slice-chain",
      "kind": "predict",
      "week": 8,
      "w": 8,
      "topicId": "w08_strings",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "trace",
      "skills": [
        "str",
        "list"
      ],
      "hints": [
        "Break the expression into steps: split first, then select index 1.",
        "Apply .upper() before reversing with [::-1].",
        "Trace indices [:2] and [2:] on the 3-character reversed string."
      ],
      "examTag": "final",
      "q": "What does this program print?",
      "options": [
        "40-X",
        "04-X",
        "X-40",
        "40-x"
      ],
      "code": "pkt = \"ID:x04:OK\"\ncode = pkt.split(\":\")[1].upper()[::-1]\nprint(code[:2] + \"-\" + code[2:])\n"
    },
    {
      "id": "q-w09-basic-return",
      "kind": "predict",
      "week": 9,
      "w": 9,
      "topicId": "w09_funcs",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "prediction",
      "skills": [
        "func"
      ],
      "hints": [
        "Substitute each argument into the parameter c.",
        "Compute c + 273.15 for both calls.",
        "Check the order of the two calls inside print()."
      ],
      "examTag": "final",
      "q": "What does this program print?",
      "options": [
        "0 25",
        "273.15 298.15",
        "298.15 273.15",
        "273.15 None"
      ],
      "code": "def c_to_k(c):\n    return c + 273.15\n\nprint(c_to_k(0), c_to_k(25))\n"
    },
    {
      "id": "q-w09-print-vs-return-none",
      "kind": "predict",
      "week": 9,
      "w": 9,
      "topicId": "w09_funcs",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "prediction",
      "skills": [
        "func"
      ],
      "hints": [
        "Watch what happens during the call show_status() first.",
        "Check whether show_status() has a return statement.",
        "What value does Python assign to res when a function finishes without returning?"
      ],
      "examTag": "final",
      "q": "What does this program print?",
      "options": [
        "READY\nNone",
        "READY\nREADY",
        "READY",
        "None\nREADY"
      ],
      "code": "def show_status():\n    print(\"READY\")\n\nres = show_status()\nprint(res)\n"
    },
    {
      "id": "q-w09-default-param",
      "kind": "predict",
      "week": 9,
      "w": 9,
      "topicId": "w09_funcs",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "prediction",
      "skills": [
        "func"
      ],
      "hints": [
        "Check which default values apply when optional arguments are omitted.",
        "In the third call, offset is passed by keyword so factor still uses its default.",
        "Compute v * factor + offset for all three calls."
      ],
      "examTag": "final",
      "q": "What does this program print?",
      "options": [
        "TypeError",
        "5.0 16.0 13.0",
        "10.0 16.0 13.0",
        "10.0 15.0 13.0"
      ],
      "code": "def scale(v, factor=2.0, offset=0.0):\n    return v * factor + offset\n\nprint(scale(5), scale(5, 3.0, 1.0), scale(5, offset=3.0))\n"
    },
    {
      "id": "q-w09-missing-arg-typeerror",
      "kind": "exception",
      "week": 9,
      "w": 9,
      "topicId": "w09_funcs",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "diagnosis",
      "skills": [
        "func",
        "exceptions"
      ],
      "hints": [
        "Count the parameters in the function definition vs the arguments in the call.",
        "Does resistance have a default value?",
        "Which Python exception occurs on a missing required positional argument?"
      ],
      "examTag": "final",
      "q": "What happens when this code runs?",
      "options": [
        "0.0",
        "NameError",
        "ValueError",
        "TypeError"
      ],
      "code": "def ohm_voltage(current, resistance):\n    return current * resistance\n\nprint(ohm_voltage(2.5))\n"
    },
    {
      "id": "q-w09-concept-docstring",
      "kind": "concept",
      "week": 9,
      "w": 9,
      "topicId": "w09_funcs",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "recall",
      "skills": [
        "func"
      ],
      "hints": [
        "Think about how help(my_func) finds documentation.",
        "Compare a triple-quoted string at the top of a function body with a # comment.",
        "Statements after return are never reached and do not become docstrings."
      ],
      "examTag": "final",
      "q": "Where should a function's docstring be placed, and what is its purpose?",
      "options": [
        "Inside the function's parameter list to set default argument types.",
        "Above the def line as a # comment so Python executes it faster.",
        "After the return statement so it prints automatically on every call.",
        "As the first string literal inside the def body, documenting what the function expects and returns."
      ],
      "code": "def wheel_distance(diameter, turns):\n    \"\"\"Return travel distance from wheel diameter and turn count.\"\"\"\n    return 3.14159 * diameter * turns\n"
    },
    {
      "id": "q-w09-early-return-loop",
      "kind": "predict",
      "week": 9,
      "w": 9,
      "topicId": "w09_funcs",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "trace",
      "skills": [
        "func",
        "for"
      ],
      "hints": [
        "Trace each value in temps in order.",
        "Remember that executing return exits the entire function immediately.",
        "Which is the very first value strictly greater than 80?"
      ],
      "examTag": "final",
      "q": "What does this program print?",
      "options": [
        "None",
        "85",
        "85 92",
        "92"
      ],
      "code": "def first_overheat(temps):\n    for t in temps:\n        if t > 80:\n            return t\n    return None\n\nprint(first_overheat([72, 80, 85, 92]))\n"
    },
    {
      "id": "q-w09-none-arithmetic-typeerror",
      "kind": "exception",
      "week": 9,
      "w": 9,
      "topicId": "w09_funcs",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "diagnosis",
      "skills": [
        "func",
        "exceptions"
      ],
      "hints": [
        "Check what boost(6) actually returns to val.",
        "What happens when Python evaluates None + 4?",
        "Remember the difference between printing a result and returning it."
      ],
      "examTag": "final",
      "q": "What happens when this code runs?",
      "options": [
        "ValueError",
        "None",
        "16",
        "TypeError"
      ],
      "code": "def boost(x):\n    print(x * 2)\n\nval = boost(6)\nprint(val + 4)\n"
    },
    {
      "id": "q-w09-tuple-return-unpack",
      "kind": "predict",
      "week": 9,
      "w": 9,
      "topicId": "w09_funcs",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "prediction",
      "skills": [
        "func",
        "tuple"
      ],
      "hints": [
        "Returning two comma-separated values produces a tuple.",
        "Unpacking lo, hi = ... assigns the first element to lo and the second to hi.",
        "Compute hi - lo from the unpacked values."
      ],
      "examTag": "final",
      "q": "What does this program print?",
      "options": [
        "12 18 6",
        "TypeError",
        "18 12 6",
        "(12, 18) 6"
      ],
      "code": "def span_info(vals):\n    return min(vals), max(vals)\n\nlo, hi = span_info([15, 12, 18, 14])\nprint(lo, hi, hi - lo)\n"
    },
    {
      "id": "q-w09-keyword-order",
      "kind": "predict",
      "week": 9,
      "w": 9,
      "topicId": "w09_funcs",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "prediction",
      "skills": [
        "func"
      ],
      "hints": [
        "With keyword arguments, Python matches names rather than positions.",
        "Identify force and arm in the first call.",
        "Check the default value of arm in the second call."
      ],
      "examTag": "final",
      "q": "What does this program print?",
      "options": [
        "30.0 7.5",
        "TypeError",
        "15.0 30.0",
        "7.5 30.0"
      ],
      "code": "def torque(force, arm=0.5):\n    return force * arm\n\nprint(torque(arm=2.0, force=15), torque(15))\n"
    },
    {
      "id": "q-w09-detective-clamp",
      "kind": "detective",
      "week": 9,
      "w": 9,
      "topicId": "w09_funcs",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "comprehension",
      "skills": [
        "func",
        "cond"
      ],
      "hints": [
        "Test the function mentally with three inputs: x < lo, x > hi, and lo <= x <= hi.",
        "Check the return type — is it a number or a Boolean?",
        "Recognize the engineering 'clamp' / saturation pattern."
      ],
      "examTag": "final",
      "q": "What does this function do for any numeric x when lo <= hi?",
      "options": [
        "Clamps x so the returned value stays inside the range [lo, hi].",
        "Swaps lo and hi whenever x is negative.",
        "Returns True if x is inside [lo, hi] and False otherwise.",
        "Always returns the average of lo and hi."
      ],
      "code": "def mystery(x, lo, hi):\n    if x < lo:\n        return lo\n    if x > hi:\n        return hi\n    return x\n\nprint(mystery(-5, 0, 100), mystery(42, 0, 100), mystery(130, 0, 100))\n"
    },
    {
      "id": "q-w09-pattern-predicate-fn",
      "kind": "pattern",
      "week": 9,
      "w": 9,
      "topicId": "w09_funcs",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "comprehension",
      "skills": [
        "func",
        "cond"
      ],
      "hints": [
        "What type of value does an if condition test?",
        "Remember what happens if a function prints instead of returning.",
        "Keep predicate helpers pure: return a bool."
      ],
      "examTag": "final",
      "q": "You need a reusable helper `is_safe_pressure(p)` to use inside `if is_safe_pressure(val):`. What should the function return?",
      "options": [
        "A printed string 'True' or 'False' using print().",
        "A list containing every pressure seen so far.",
        "The number 1 on success and a printed warning message on failure.",
        "A Boolean (True or False) using return, with no print() inside."
      ],
      "code": "def is_safe_pressure(p):\n    return 95.0 <= p <= 105.0\n"
    },
    {
      "id": "q-w09-missing-else-return",
      "kind": "predict",
      "week": 9,
      "w": 9,
      "topicId": "w09_funcs",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "trace",
      "skills": [
        "func",
        "cond"
      ],
      "hints": [
        "Trace grade_temp(90) first.",
        "Now trace grade_temp(40): which branch executes?",
        "What does a Python function return when execution reaches the end without hitting return?"
      ],
      "examTag": "final",
      "q": "What does this program print?",
      "options": [
        "HIGH LOW",
        "HIGH None",
        "HIGH OK",
        "NameError"
      ],
      "code": "def grade_temp(t):\n    if t >= 80:\n        return \"HIGH\"\n\nprint(grade_temp(90), grade_temp(40))\n"
    },
    {
      "id": "q-w09-list-param-mutation",
      "kind": "predict",
      "week": 9,
      "w": 9,
      "topicId": "w09_funcs",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "trace",
      "skills": [
        "func",
        "list"
      ],
      "hints": [
        "Does passing a list as an argument make a copy of the list?",
        "Trace what items.append(0) does to the shared list object.",
        "Check what len(items) returns and what readings contains afterward."
      ],
      "examTag": "final",
      "q": "What does this program print?",
      "options": [
        "[10, 20] 2",
        "[10, 20, 0] 3",
        "[10, 20] 3",
        "TypeError"
      ],
      "code": "def pad_zero(items):\n    items.append(0)\n    return len(items)\n\nreadings = [10, 20]\nn = pad_zero(readings)\nprint(readings, n)\n"
    },
    {
      "id": "q-w10-local-not-visible",
      "kind": "exception",
      "week": 10,
      "w": 10,
      "topicId": "w10_scope",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "diagnosis",
      "skills": [
        "scope",
        "func"
      ],
      "hints": [
        "Where is gain defined — inside the function or at module level?",
        "Can code outside a function read its local variables after it returns?",
        "Which exception occurs when referencing an undefined global name?"
      ],
      "examTag": "final",
      "q": "What happens when this code runs?",
      "options": [
        "NameError",
        "1.5",
        "None",
        "UnboundLocalError"
      ],
      "code": "def calibrate(v):\n    gain = 1.5\n    return v * gain\n\ncalibrate(10)\nprint(gain)\n"
    },
    {
      "id": "q-w10-read-global-ok",
      "kind": "predict",
      "week": 10,
      "w": 10,
      "topicId": "w10_scope",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "prediction",
      "skills": [
        "scope",
        "func"
      ],
      "hints": [
        "Check whether weight() assigns to GRAVITY or only reads it.",
        "Reading a global constant inside a function is always allowed in Python.",
        "Calculate 2 * 9.8."
      ],
      "examTag": "final",
      "q": "What does this program print?",
      "options": [
        "9.8",
        "UnboundLocalError",
        "19.6",
        "NameError"
      ],
      "code": "GRAVITY = 9.8\n\ndef weight(mass):\n    return mass * GRAVITY\n\nprint(weight(2))\n"
    },
    {
      "id": "q-w10-shadow-unchanged",
      "kind": "predict",
      "week": 10,
      "w": 10,
      "topicId": "w10_scope",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "prediction",
      "skills": [
        "scope",
        "func"
      ],
      "hints": [
        "Does test_rate() contain a global statement?",
        "When you assign to a name inside a function, which scope does Python bind it in?",
        "Track both the returned local value and the outer global rate."
      ],
      "examTag": "final",
      "q": "What does this program print?",
      "options": [
        "5 5",
        "10 10",
        "UnboundLocalError",
        "5 10"
      ],
      "code": "rate = 10\n\ndef test_rate():\n    rate = 5\n    return rate\n\nprint(test_rate(), rate)\n"
    },
    {
      "id": "q-w10-concept-avoid-global",
      "kind": "concept",
      "week": 10,
      "w": 10,
      "topicId": "w10_scope",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "recall",
      "skills": [
        "scope",
        "func"
      ],
      "hints": [
        "Imagine using the same calibration helper for Sensor A and Sensor B at the same time.",
        "What goes wrong when two different callers depend on one shared global variable?",
        "Think about testability and hidden side effects."
      ],
      "examTag": "final",
      "q": "Why do engineers prefer passing parameters and returning values instead of mutating `global` variables inside a mini-library?",
      "options": [
        "Parameters run 100 times slower than global variables, so tests take longer.",
        "Python forbids calling a function more than once if it uses the global keyword.",
        "Functions become self-contained, reusable with multiple sensors, and easier to test without hidden side effects.",
        "Global variables can only store integers and cannot hold lists or floats."
      ]
    },
    {
      "id": "q-w10-unbound-local",
      "kind": "exception",
      "week": 10,
      "w": 10,
      "topicId": "w10_scope",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "diagnosis",
      "skills": [
        "scope",
        "func"
      ],
      "hints": [
        "Notice that count += 1 both reads and assigns to count.",
        "When a function assigns to a name without declaring global, Python classifies that name as local for the entire function.",
        "What exception occurs when a local variable is referenced before assignment?"
      ],
      "examTag": "final",
      "q": "What happens when this code runs?",
      "options": [
        "UnboundLocalError",
        "1",
        "NameError",
        "0"
      ],
      "code": "count = 0\n\ndef trip():\n    count += 1\n    return count\n\nprint(trip())\n"
    },
    {
      "id": "q-w10-global-keyword",
      "kind": "predict",
      "week": 10,
      "w": 10,
      "topicId": "w10_scope",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "trace",
      "skills": [
        "scope",
        "func"
      ],
      "hints": [
        "Notice the global alarms declaration at the top of trigger().",
        "Trace the value of alarms after the first call and after the second call.",
        "Check all three numbers printed on the final line."
      ],
      "examTag": "final",
      "q": "What does this program print?",
      "options": [
        "1 2 0",
        "1 1 0",
        "1 2 2",
        "UnboundLocalError"
      ],
      "code": "alarms = 0\n\ndef trigger():\n    global alarms\n    alarms += 1\n    return alarms\n\nprint(trigger(), trigger(), alarms)\n"
    },
    {
      "id": "q-w10-param-shadows-global",
      "kind": "predict",
      "week": 10,
      "w": 10,
      "topicId": "w10_scope",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "trace",
      "skills": [
        "scope",
        "func"
      ],
      "hints": [
        "Function parameters are always local variables.",
        "What value is passed into temp when add_offset(20) is called?",
        "Does changing the parameter temp affect the global temp?"
      ],
      "examTag": "final",
      "q": "What does this program print?",
      "options": [
        "25 100",
        "105 100",
        "105 105",
        "25 25"
      ],
      "code": "temp = 100\n\ndef add_offset(temp):\n    temp = temp + 5\n    return temp\n\nprint(add_offset(20), temp)\n"
    },
    {
      "id": "q-w10-compose-pipeline",
      "kind": "predict",
      "week": 10,
      "w": 10,
      "topicId": "w10_scope",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "trace",
      "skills": [
        "scope",
        "func"
      ],
      "hints": [
        "Evaluate the inner function call clamp(25) first.",
        "Pass that returned value into to_kelvin().",
        "Watch whether 25 exceeds the upper cap of 20."
      ],
      "examTag": "final",
      "q": "What does this program print?",
      "options": [
        "20.0",
        "293.0",
        "323.0",
        "273.0"
      ],
      "code": "def clamp(c):\n    return 20 if c > 20 else c\n\ndef to_kelvin(c):\n    return c + 273.0\n\nprint(to_kelvin(clamp(25)))\n"
    },
    {
      "id": "q-w10-lifetime-reset",
      "kind": "predict",
      "week": 10,
      "w": 10,
      "topicId": "w10_scope",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "trace",
      "skills": [
        "scope",
        "func",
        "list"
      ],
      "hints": [
        "Where is buf = [] created — inside or outside wrap()?",
        "Does a local variable persist between separate calls to the same function?",
        "Trace the return value of wrap(10) and wrap(20) independently."
      ],
      "examTag": "final",
      "q": "What does this program print?",
      "options": [
        "None None",
        "[10, 20] [10, 20]",
        "[10] [10, 20]",
        "[10] [20]"
      ],
      "code": "def wrap(x):\n    buf = []\n    buf.append(x)\n    return buf\n\nprint(wrap(10), wrap(20))\n"
    },
    {
      "id": "q-w10-pattern-mini-library",
      "kind": "pattern",
      "week": 10,
      "w": 10,
      "topicId": "w10_scope",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "comprehension",
      "skills": [
        "scope",
        "func"
      ],
      "hints": [
        "Think about single responsibility and avoiding shared global state.",
        "How do helper functions communicate cleanly in a mini-library?",
        "Compare composable helpers against giant functions with globals."
      ],
      "examTag": "final",
      "q": "You have a 90-line script that reads voltage, converts to temperature, checks limits, and formats alerts in one flat block. Which refactoring strategy matches Week 10 best practices?",
      "options": [
        "Wrap the entire 90 lines into one function with zero parameters and 12 global variables.",
        "Copy and paste the 90 lines once per sensor into separate files.",
        "Extract small single-purpose functions with explicit parameters and returns, then compose them in a coordinator function.",
        "Remove all variables and inline every formula into one print() call."
      ]
    },
    {
      "id": "q-w10-detective-helper-chain",
      "kind": "detective",
      "week": 10,
      "w": 10,
      "topicId": "w10_scope",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "transfer",
      "skills": [
        "scope",
        "func"
      ],
      "hints": [
        "Trace net_power(10, 12) step by step.",
        "First compute raw_power(10, 12), then pass that result to apply_efficiency(..., 0.7).",
        "Notice neither helper modifies any variable outside its own frame."
      ],
      "examTag": "final",
      "q": "What does this mini-library print?",
      "options": [
        "96.0",
        "80.0",
        "100.0",
        "84.0"
      ],
      "code": "def raw_power(v, i):\n    p = v * i\n    return p\n\ndef apply_efficiency(p, eff=0.7):\n    return p * eff\n\ndef net_power(v, i):\n    p = raw_power(v, i)\n    return apply_efficiency(p)\n\nprint(net_power(10, 12))\n"
    },
    {
      "id": "q-w10-nested-shadow-isolated",
      "kind": "predict",
      "week": 10,
      "w": 10,
      "topicId": "w10_scope",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "trace",
      "skills": [
        "scope",
        "func"
      ],
      "hints": [
        "Notice both functions declare a local variable named total.",
        "Does calling add_one(x) change the local variable total inside sum_list()?",
        "Trace the sum of add_one(n) for n in [4, 5, 3]."
      ],
      "examTag": "final",
      "q": "What does this program print?",
      "options": [
        "6 6",
        "15 6",
        "15 15",
        "21 6"
      ],
      "code": "def add_one(n):\n    total = n + 1\n    return total\n\ndef sum_plus_one(nums):\n    total = 0\n    for n in nums:\n        total += add_one(n)\n    return total\n\nprint(sum_plus_one([4, 5, 3]), add_one(5))\n"
    },
    {
      "id": "q-w10-mutable-default-trap",
      "kind": "predict",
      "week": 10,
      "w": 10,
      "topicId": "w10_scope",
      "difficulty": "stretch",
      "diff": 4,
      "cognitive": "trace",
      "skills": [
        "scope",
        "func",
        "list"
      ],
      "hints": [
        "Careful: when does Python evaluate the default value items=[]?",
        "Does the second call get a brand-new empty list or reuse the list from the first call?",
        "Trace what is inside the default list after both calls finish."
      ],
      "examTag": "final",
      "q": "What does this program print?",
      "options": [
        "['A']",
        "['B']",
        "TypeError",
        "['A', 'B']"
      ],
      "code": "def record(tag, items=[]):\n    items.append(tag)\n    return items\n\nrecord(\"A\")\nprint(record(\"B\"))\n"
    },
    {
      "id": "q-w11-error-categories",
      "kind": "concept",
      "week": 11,
      "w": 11,
      "topicId": "w11_errors",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "recall",
      "skills": [
        "exceptions",
        "debug"
      ],
      "hints": [
        "Does Python stop before running the program (syntax error)?",
        "Does Python raise an exception while executing (runtime error)?",
        "When code runs to completion but gives the wrong value, what category is that?"
      ],
      "examTag": "final",
      "q": "A program runs without crashing, but converts 0°C to 17.8°F because it wrote `c * 9/5 - 32` instead of `+ 32`. What kind of error is this?",
      "options": [
        "TypeError",
        "Syntax error",
        "Runtime error",
        "Logical error"
      ]
    },
    {
      "id": "q-w11-valueerror-float",
      "kind": "exception",
      "week": 11,
      "w": 11,
      "topicId": "w11_errors",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "diagnosis",
      "skills": [
        "exceptions",
        "types_ops"
      ],
      "hints": [
        "Look at the type of raw ('str') vs its content ('N/A').",
        "Distinguish TypeError (wrong type) from ValueError (right type, unparseable value).",
        "Can float() convert the text 'N/A' into a number?"
      ],
      "examTag": "final",
      "q": "What happens when this code runs?",
      "options": [
        "ValueError",
        "TypeError",
        "SyntaxError",
        "0.0"
      ],
      "code": "raw = \"N/A\"\nreading = float(raw)\nprint(reading)\n"
    },
    {
      "id": "q-w11-concept-missing-vs-zero",
      "kind": "concept",
      "week": 11,
      "w": 11,
      "topicId": "w11_errors",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "comprehension",
      "skills": [
        "exceptions",
        "sensors"
      ],
      "hints": [
        "Think about what happens to a room-temperature mean (22°C) if 5 'ERR' rows become 0.0°C.",
        "Is 0.0 indistinguishable from a real freezing-point measurement?",
        "Remember Week 11's engineering theme: separate a missing reading from zero."
      ],
      "examTag": "final",
      "q": "When a temperature sensor logs `'ERR'` instead of a number, why is returning `None` better than substituting `0.0`?",
      "options": [
        "Replacing 'ERR' with 0.0 automatically raises ZeroDivisionError during addition.",
        "None is automatically ignored by the + operator in Python.",
        "0.0 is a real temperature (freezing point) that silently corrupts averages and minimums, while None explicitly marks missing data.",
        "Python cannot store 0.0 inside a list of floats."
      ]
    },
    {
      "id": "q-w11-basic-try-fallback",
      "kind": "predict",
      "week": 11,
      "w": 11,
      "topicId": "w11_errors",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "prediction",
      "skills": [
        "exceptions"
      ],
      "hints": [
        "Trace int('12x') inside the try block.",
        "When an exception is caught, does execution jump past the remaining lines of try?",
        "Does code AFTER the try/except block still run?"
      ],
      "examTag": "final",
      "q": "What does this program print?",
      "options": [
        "0\ndone",
        "done",
        "bad\ndone",
        "ValueError"
      ],
      "code": "try:\n    n = int(\"12x\")\n    print(n)\nexcept ValueError:\n    print(\"bad\")\nprint(\"done\")\n"
    },
    {
      "id": "q-w11-try-else-runs",
      "kind": "predict",
      "week": 11,
      "w": 11,
      "topicId": "w11_errors",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "prediction",
      "skills": [
        "exceptions"
      ],
      "hints": [
        "Check whether 12 / 3 raises an exception.",
        "When does the else clause of a try/except/else/finally block execute?",
        "When does the finally clause execute?"
      ],
      "examTag": "final",
      "q": "What does this program print?",
      "options": [
        "OK 4.0",
        "OK 4.0\nEND",
        "ERR\nEND",
        "END"
      ],
      "code": "try:\n    q = 12 / 3\nexcept ZeroDivisionError:\n    print(\"ERR\")\nelse:\n    print(\"OK\", q)\nfinally:\n    print(\"END\")\n"
    },
    {
      "id": "q-w11-try-else-skipped",
      "kind": "predict",
      "week": 11,
      "w": 11,
      "topicId": "w11_errors",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "prediction",
      "skills": [
        "exceptions"
      ],
      "hints": [
        "Does 12 / 0 trigger except ZeroDivisionError?",
        "Remember: else runs ONLY if the try block raised NO exception.",
        "Does finally run even after an exception was caught?"
      ],
      "examTag": "final",
      "q": "What does this program print?",
      "options": [
        "ERR\nOK\nEND",
        "ERR\nEND",
        "ZeroDivisionError",
        "ERR"
      ],
      "code": "try:\n    q = 12 / 0\nexcept ZeroDivisionError:\n    print(\"ERR\")\nelse:\n    print(\"OK\")\nfinally:\n    print(\"END\")\n"
    },
    {
      "id": "q-w11-multi-except-loop",
      "kind": "predict",
      "week": 11,
      "w": 11,
      "topicId": "w11_errors",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "trace",
      "skills": [
        "exceptions",
        "for"
      ],
      "hints": [
        "Trace each element of raw = ['2', 'bad', '0'] separately.",
        "Identify which exact exception each bad element triggers.",
        "Track what gets appended to out in each iteration."
      ],
      "examTag": "final",
      "q": "What does this program print?",
      "options": [
        "5 0 0",
        "ZeroDivisionError",
        "5 val zero",
        "5 zero val"
      ],
      "code": "out = []\nfor s in [\"2\", \"bad\", \"0\"]:\n    try:\n        out.append(str(10 // int(s)))\n    except ValueError:\n        out.append(\"val\")\n    except ZeroDivisionError:\n        out.append(\"zero\")\nprint(\" \".join(out))\n"
    },
    {
      "id": "q-w11-raise-valueerror",
      "kind": "exception",
      "week": 11,
      "w": 11,
      "topicId": "w11_errors",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "diagnosis",
      "skills": [
        "exceptions",
        "func"
      ],
      "hints": [
        "Check the condition `p < 0` for p = -3.5.",
        "Is there a try/except around the call check_pressure(-3.5)?",
        "Read which exception class is passed to raise."
      ],
      "examTag": "final",
      "q": "What happens when this code runs?",
      "options": [
        "-3.5",
        "TypeError",
        "ValueError",
        "None"
      ],
      "code": "def check_pressure(p):\n    if p < 0:\n        raise ValueError(\"negative pressure\")\n    return p\n\nprint(check_pressure(-3.5))\n"
    },
    {
      "id": "q-w11-except-tuple",
      "kind": "predict",
      "week": 11,
      "w": 11,
      "topicId": "w11_errors",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "prediction",
      "skills": [
        "exceptions",
        "func"
      ],
      "hints": [
        "Check what int('x') raises and what int(None) raises.",
        "Notice the tuple of two exception classes in the except clause.",
        "Trace all three calls to parse_int()."
      ],
      "examTag": "final",
      "q": "What does this program print?",
      "options": [
        "TypeError",
        "25 None None",
        "25 None TypeError",
        "25 0 0"
      ],
      "code": "def parse_int(x):\n    try:\n        return int(x)\n    except (ValueError, TypeError):\n        return None\n\nprint(parse_int(\"25\"), parse_int(\"x\"), parse_int(None))\n"
    },
    {
      "id": "q-w11-unhandled-keyerror",
      "kind": "exception",
      "week": 11,
      "w": 11,
      "topicId": "w11_errors",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "diagnosis",
      "skills": [
        "exceptions",
        "dict"
      ],
      "hints": [
        "What exception is raised when looking up a missing dictionary key?",
        "Does `except ValueError:` catch KeyError?",
        "Only matching exception types (or their subclasses) are handled by an except block."
      ],
      "examTag": "final",
      "q": "What happens when this code runs?",
      "options": [
        "fallback",
        "None",
        "KeyError",
        "ValueError"
      ],
      "code": "cal = {\"T1\": 1.02}\ntry:\n    print(cal[\"P9\"])\nexcept ValueError:\n    print(\"fallback\")\n"
    },
    {
      "id": "q-w11-pattern-defensive-guard",
      "kind": "pattern",
      "week": 11,
      "w": 11,
      "topicId": "w11_errors",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "comprehension",
      "skills": [
        "exceptions",
        "debug"
      ],
      "hints": [
        "Imagine you misspelled a variable name inside a try block with bare except:.",
        "Would bare except: swallow that NameError and hide the real bug?",
        "Think about defensive programming without hiding defects."
      ],
      "examTag": "final",
      "q": "Why is catching a specific exception like `except ValueError:` preferred over a bare `except:`?",
      "options": [
        "A bare except: can only catch SyntaxError and never catches runtime errors.",
        "It handles only the expected failure while letting unrelated bugs (like NameError or TypeError) surface loudly.",
        "A bare except: causes a SyntaxError in Python 3.",
        "Specific except blocks automatically fix logical errors inside the try block."
      ]
    },
    {
      "id": "q-w11-finally-after-return",
      "kind": "predict",
      "week": 11,
      "w": 11,
      "topicId": "w11_errors",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "trace",
      "skills": [
        "exceptions",
        "func"
      ],
      "hints": [
        "Does finally still execute when try contains a return statement?",
        "Check the order: does 'cleanup' print before or after load() returns 10 to the outer print()?",
        "Trace when print('cleanup') runs vs when print(load()) runs."
      ],
      "examTag": "final",
      "q": "What does this program print?",
      "options": [
        "cleanup\n10",
        "cleanup",
        "10\ncleanup",
        "10"
      ],
      "code": "def load():\n    try:\n        return 10\n    finally:\n        print(\"cleanup\")\n\nprint(load())\n"
    },
    {
      "id": "q-w11-retry-loop-trace",
      "kind": "predict",
      "week": 11,
      "w": 11,
      "topicId": "w11_errors",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "trace",
      "skills": [
        "exceptions",
        "while",
        "io"
      ],
      "hints": [
        "Trace each input line one by one through the while True loop.",
        "Track when retries += 1 executes for 'abc', '-5', and '42'.",
        "Check the value of retries when n = 42 breaks the loop."
      ],
      "examTag": "final",
      "q": "The user types `abc`, then `-5`, then `42` on separate lines. What does this program print?",
      "options": [
        "1 42",
        "2 -5",
        "3 42",
        "2 42"
      ],
      "code": "retries = 0\nwhile True:\n    try:\n        n = int(input())\n        if n > 0:\n            break\n        retries += 1\n    except ValueError:\n        retries += 1\nprint(retries, n)\n",
      "stdin": "abc\n-5\n42\n"
    },
    {
      "id": "q-w12-mode-overwrite",
      "kind": "predict",
      "week": 12,
      "w": 12,
      "topicId": "w12_files",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "prediction",
      "skills": [
        "file"
      ],
      "hints": [
        "Check the file mode used in the second open() call.",
        "What does mode 'w' do when the file already exists?",
        "Compare mode 'w' (write/truncate) against mode 'a' (append)."
      ],
      "examTag": "final",
      "q": "What does this program print?",
      "options": [
        "B",
        "A\nB",
        "AB",
        "FileExistsError"
      ],
      "code": "with open(\"note.txt\", \"w\") as f:\n    f.write(\"A\\n\")\nwith open(\"note.txt\", \"w\") as f:\n    f.write(\"B\")\nwith open(\"note.txt\", \"r\") as f:\n    print(f.read())\n"
    },
    {
      "id": "q-w12-mode-append",
      "kind": "predict",
      "week": 12,
      "w": 12,
      "topicId": "w12_files",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "prediction",
      "skills": [
        "file"
      ],
      "hints": [
        "Notice the second open() uses mode 'a'.",
        "Does readlines() strip trailing newline characters?",
        "Count the total lines now stored in log.txt."
      ],
      "examTag": "final",
      "q": "What does this program print?",
      "options": [
        "1 ['T2\\n']",
        "2 ['T1\\n', 'T2\\n']",
        "FileNotFoundError",
        "2 ['T1', 'T2']"
      ],
      "code": "with open(\"log.txt\", \"w\") as f:\n    f.write(\"T1\\n\")\nwith open(\"log.txt\", \"a\") as f:\n    f.write(\"T2\\n\")\nwith open(\"log.txt\", \"r\") as f:\n    lines = f.readlines()\nprint(len(lines), lines)\n"
    },
    {
      "id": "q-w12-missing-file-error",
      "kind": "exception",
      "week": 12,
      "w": 12,
      "topicId": "w12_files",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "diagnosis",
      "skills": [
        "file",
        "exceptions"
      ],
      "hints": [
        "Check the file mode: 'r' vs 'w'.",
        "Does read mode create a missing file automatically?",
        "Name the standard Python exception for opening a missing file for reading."
      ],
      "examTag": "final",
      "q": "The file `missing.csv` does not exist. What happens when this code runs?",
      "options": [
        "FileNotFoundError",
        "KeyError",
        "Prints an empty string",
        "ValueError"
      ],
      "code": "with open(\"missing.csv\", \"r\") as f:\n    print(f.read())\n"
    },
    {
      "id": "q-w12-strip-newline",
      "kind": "predict",
      "week": 12,
      "w": 12,
      "topicId": "w12_files",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "prediction",
      "skills": [
        "file",
        "str"
      ],
      "hints": [
        "Remember '\\n' counts as a single character in Python strings.",
        "Count characters in '24.5\\n' before calling .strip().",
        "Count characters in '24.5' after calling .strip()."
      ],
      "examTag": "final",
      "q": "`val.txt` contains a single line `24.5\\n`. What does this program print?",
      "options": [
        "6 4",
        "4 4",
        "5 4",
        "5 5"
      ],
      "code": "with open(\"val.txt\", \"r\") as f:\n    line = f.readline()\nprint(len(line), len(line.strip()))\n",
      "files": {
        "val.txt": "24.5\n"
      }
    },
    {
      "id": "q-w12-concept-with-block",
      "kind": "concept",
      "week": 12,
      "w": 12,
      "topicId": "w12_files",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "recall",
      "skills": [
        "file"
      ],
      "hints": [
        "Think about what happens if an error is raised halfway through reading or writing a file.",
        "Does `with` change how files are parsed, or how they are closed?",
        "Remember context managers ensure reliable cleanup."
      ],
      "examTag": "final",
      "q": "What is the primary reason to use `with open('data.csv', 'r') as f:` instead of calling `f = open(...)` and `f.close()` manually?",
      "options": [
        "It prevents FileNotFoundError when the file does not exist.",
        "It lets you write to a file opened in 'r' mode.",
        "Python automatically closes the file when the block exits, even if an exception occurs inside.",
        "It automatically parses CSV rows into dictionaries."
      ]
    },
    {
      "id": "q-w12-readline-header",
      "kind": "predict",
      "week": 12,
      "w": 12,
      "topicId": "w12_files",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "trace",
      "skills": [
        "file",
        "str"
      ],
      "hints": [
        "Files keep a current reading position (cursor).",
        "After header = f.readline(), where does `for line in f:` start reading?",
        "Count how many lines remain after the header is consumed."
      ],
      "examTag": "final",
      "q": "`temps.csv` holds a header line followed by two data rows. What does this program print?",
      "options": [
        "T2,24 2",
        "sensor,temp 3",
        "T1,22 2",
        "sensor,temp 2"
      ],
      "code": "with open(\"temps.csv\", \"r\") as f:\n    header = f.readline().strip()\n    rows = [line.strip() for line in f if line.strip()]\nprint(header, len(rows))\n",
      "files": {
        "temps.csv": "sensor,temp\nT1,22\nT2,24\n"
      }
    },
    {
      "id": "q-w12-writelines-no-newline",
      "kind": "predict",
      "week": 12,
      "w": 12,
      "topicId": "w12_files",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "trace",
      "skills": [
        "file",
        "str"
      ],
      "hints": [
        "Check whether the strings in items contain '\\n'.",
        "Does writelines() automatically insert newline characters between elements?",
        "Count how many lines readlines() returns when there are no '\\n' characters."
      ],
      "examTag": "final",
      "q": "What does this program print?",
      "options": [
        "1 'ABC'",
        "3 'A\\nB\\nC'",
        "3 'ABC'",
        "1 'A B C'"
      ],
      "code": "with open(\"out.txt\", \"w\") as f:\n    f.writelines([\"A\", \"B\", \"C\"])\nwith open(\"out.txt\", \"r\") as f:\n    lines = f.readlines()\nprint(len(lines), repr(lines[0]))\n"
    },
    {
      "id": "q-w12-csv-sum-column",
      "kind": "predict",
      "week": 12,
      "w": 12,
      "topicId": "w12_files",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "trace",
      "skills": [
        "file",
        "str",
        "for"
      ],
      "hints": [
        "Remember the first line is consumed by f.readline().",
        "Extract index 1 after splitting each remaining row on ','.",
        "Add the three float values together."
      ],
      "examTag": "final",
      "q": "`volt.csv` contains a header and three voltage readings. What does this program print?",
      "options": [
        "10.0",
        "15",
        "15.0",
        "ValueError"
      ],
      "code": "total = 0.0\nwith open(\"volt.csv\", \"r\") as f:\n    f.readline()\n    for line in f:\n        parts = line.strip().split(\",\")\n        total += float(parts[1])\nprint(total)\n",
      "files": {
        "volt.csv": "id,v\nS1,4.5\nS2,5.0\nS3,5.5\n"
      }
    },
    {
      "id": "q-w12-closed-file-error",
      "kind": "exception",
      "week": 12,
      "w": 12,
      "topicId": "w12_files",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "diagnosis",
      "skills": [
        "file",
        "exceptions"
      ],
      "hints": [
        "Look at the indentation of the f.read() line.",
        "What is the state of file object f immediately after exiting a `with` block?",
        "Python raises ValueError for I/O operations on a closed file."
      ],
      "examTag": "final",
      "q": "`info.txt` exists and contains `hello`. What happens when this code runs?",
      "options": [
        "ValueError",
        "NameError",
        "FileNotFoundError",
        "hello"
      ],
      "code": "with open(\"info.txt\", \"r\") as f:\n    pass\nprint(f.read())\n",
      "files": {
        "info.txt": "hello\n"
      }
    },
    {
      "id": "q-w12-pattern-stream-lines",
      "kind": "pattern",
      "week": 12,
      "w": 12,
      "topicId": "w12_files",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "comprehension",
      "skills": [
        "file",
        "efficiency"
      ],
      "hints": [
        "Think about how much RAM f.readlines() or f.read() needs for a 2 GB file.",
        "Can you count matches while looking at just one line at a time?",
        "Remember Python file objects are memory-efficient line iterators."
      ],
      "examTag": "final",
      "q": "You must count how many lines contain `'ERROR'` in a 2 GB sensor log file. Which file-reading pattern is best?",
      "options": [
        "Iterate line by line with `for line in f:` and increment a counter.",
        "Load the entire file at once with `f.readlines()` and sort the list.",
        "Call `f.read()` inside a loop once per line.",
        "Open the file in `'w'` mode so Python compresses it while reading."
      ]
    },
    {
      "id": "q-w12-detective-csv-filter",
      "kind": "detective",
      "week": 12,
      "w": 12,
      "topicId": "w12_files",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "transfer",
      "skills": [
        "file",
        "str",
        "for"
      ],
      "hints": [
        "Check the filter condition `status == 'WARN'` against each row in events.csv.",
        "Track which sensor names get written to warns.txt.",
        "See how the second `with` block formats the lines read back."
      ],
      "examTag": "final",
      "q": "`events.csv` has four rows. What does this program print after writing `warns.txt`?",
      "options": [
        "WARN,WARN",
        "T2,T4",
        "T2\\nT4",
        "T1,T2,T3,T4"
      ],
      "code": "with open(\"events.csv\", \"r\") as src, open(\"warns.txt\", \"w\") as dst:\n    src.readline()\n    for line in src:\n        sid, status = line.strip().split(\",\")\n        if status == \"WARN\":\n            dst.write(sid + \"\\n\")\n\nwith open(\"warns.txt\", \"r\") as f:\n    print(\",\".join(line.strip() for line in f))\n",
      "files": {
        "events.csv": "sensor,status\nT1,OK\nT2,WARN\nT3,OK\nT4,WARN\n"
      }
    },
    {
      "id": "q-w12-read-exhausted",
      "kind": "predict",
      "week": 12,
      "w": 12,
      "topicId": "w12_files",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "trace",
      "skills": [
        "file"
      ],
      "hints": [
        "After f.read() reads the whole file, where is the file pointer positioned?",
        "What does a second f.read() return when the cursor is already at the end of the file?",
        "Does reading at EOF raise an error or return an empty string?"
      ],
      "examTag": "final",
      "q": "`tag.txt` contains `OK`. What does this program print?",
      "options": [
        "2 None",
        "2 0",
        "2 2",
        "EOFError"
      ],
      "code": "with open(\"tag.txt\", \"r\") as f:\n    first = f.read()\n    second = f.read()\nprint(len(first), len(second))\n",
      "files": {
        "tag.txt": "OK"
      }
    },
    {
      "id": "q-w12-csv-roundtrip",
      "kind": "predict",
      "week": 12,
      "w": 12,
      "topicId": "w12_files",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "integration",
      "skills": [
        "file",
        "str",
        "list"
      ],
      "hints": [
        "Count how many lines are written to report.csv including the header.",
        "In the second block, notice `lines[1:]` skips the header row.",
        "Extract the float temperature from each data row and compute their mean."
      ],
      "examTag": "final",
      "q": "What does this program print?",
      "options": [
        "2 23.0",
        "2 22.0",
        "3 22.0",
        "3 23.0"
      ],
      "code": "rows = [(\"T1\", 21.0), (\"T2\", 25.0)]\nwith open(\"report.csv\", \"w\") as f:\n    f.write(\"sensor,temp\\n\")\n    for s, t in rows:\n        f.write(f\"{s},{t}\\n\")\n\nwith open(\"report.csv\", \"r\") as f:\n    lines = [ln.strip() for ln in f]\nvals = [float(ln.split(\",\")[1]) for ln in lines[1:]]\nprint(len(lines), sum(vals) / len(vals))\n"
    },
    {
      "id": "q-w13-grid-cell",
      "kind": "predict",
      "week": 13,
      "w": 13,
      "topicId": "w13_numpy",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "prediction",
      "skills": [
        "list"
      ],
      "hints": [
        "In grid[row][col], the first bracket selects the row and the second selects the column.",
        "Remember indexing starts at 0.",
        "len(grid) is the number of rows; len(grid[0]) is the number of columns."
      ],
      "examTag": "final",
      "q": "What does this program print?",
      "options": [
        "24.0 2 3",
        "IndexError",
        "24.0 3 2",
        "22.5 3 2"
      ],
      "code": "grid = [\n    [21.0, 21.5],\n    [22.5, 23.0],\n    [24.0, 24.5],\n]\nprint(grid[2][0], len(grid), len(grid[0]))\n"
    },
    {
      "id": "q-w13-shape-ndim",
      "kind": "predict",
      "week": 13,
      "w": 13,
      "topicId": "w13_numpy",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "prediction",
      "skills": [
        "numpy"
      ],
      "hints": [
        "Count the rows first, then the columns per row, for .shape.",
        ".ndim is the number of axes (2 for a 2D table).",
        ".size is the total number of elements across the whole array."
      ],
      "examTag": "final",
      "q": "What does this program print?",
      "options": [
        "(2, 3) 3 6",
        "(2, 3) 2 6",
        "(2, 3) 2 2",
        "(3, 2) 2 6"
      ],
      "code": "import numpy as np\na = np.array([[1, 2, 3], [4, 5, 6]])\nprint(a.shape, a.ndim, a.size)\n"
    },
    {
      "id": "q-w13-vectorized-vs-list",
      "kind": "predict",
      "week": 13,
      "w": 13,
      "topicId": "w13_numpy",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "prediction",
      "skills": [
        "numpy",
        "list"
      ],
      "hints": [
        "Compare what `* 2` does on a plain Python list vs a NumPy array.",
        "Does `[10, 20] * 2` double the numbers or repeat the list?",
        "Recall vectorized element-wise arithmetic in NumPy."
      ],
      "examTag": "final",
      "q": "What does this program print?",
      "options": [
        "[20, 40] [20, 40]",
        "[10, 20, 10, 20] [20, 40]",
        "TypeError",
        "[10, 20, 10, 20] [10, 20, 10, 20]"
      ],
      "code": "import numpy as np\npy_list = [10, 20]\nnp_arr = np.array([10, 20])\nprint(py_list * 2, (np_arr * 2).tolist())\n"
    },
    {
      "id": "q-w13-slice-col",
      "kind": "predict",
      "week": 13,
      "w": 13,
      "topicId": "w13_numpy",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "prediction",
      "skills": [
        "numpy"
      ],
      "hints": [
        "In a[row_slice, col_index], the first position is rows and the second is columns.",
        "A bare colon `:` means every row.",
        "Column index 1 is the second column (0-based)."
      ],
      "examTag": "final",
      "q": "What does this program print?",
      "options": [
        "[20, 30]",
        "[10, 40, 70]",
        "[40, 50, 60]",
        "[20, 50, 80]"
      ],
      "code": "import numpy as np\na = np.array([[10, 20, 30], [40, 50, 60], [70, 80, 90]])\nprint(a[:, 1].tolist())\n"
    },
    {
      "id": "q-w13-axis-mean",
      "kind": "predict",
      "week": 13,
      "w": 13,
      "topicId": "w13_numpy",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "trace",
      "skills": [
        "numpy"
      ],
      "hints": [
        "Remember axis=0 operates DOWN each column (one result per column).",
        "Remember axis=1 operates ACROSS each row (one result per row).",
        "Compute column averages and row averages for [[1, 3], [5, 7]]."
      ],
      "examTag": "final",
      "q": "What does this program print?",
      "options": [
        "[4.0, 8.0] [6.0, 10.0]",
        "4.0 4.0",
        "[3.0, 5.0] [2.0, 6.0]",
        "[2.0, 6.0] [3.0, 5.0]"
      ],
      "code": "import numpy as np\na = np.array([[1.0, 3.0], [5.0, 7.0]])\nprint(a.mean(axis=0).tolist(), a.mean(axis=1).tolist())\n"
    },
    {
      "id": "q-w13-boolean-mask",
      "kind": "predict",
      "week": 13,
      "w": 13,
      "topicId": "w13_numpy",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "trace",
      "skills": [
        "numpy"
      ],
      "hints": [
        "Evaluate temps > 30.0 element by element (strict `>`, not `>=`).",
        "Summing a Boolean array counts how many entries are True.",
        "Indexing temps[mask] returns only elements where mask is True."
      ],
      "examTag": "final",
      "q": "What does this program print?",
      "options": [
        "65.5",
        "2 [True, True]",
        "3 [30.0, 31.5, 34.0]",
        "2 [31.5, 34.0]"
      ],
      "code": "import numpy as np\ntemps = np.array([28.0, 30.0, 31.5, 29.0, 34.0])\nmask = temps > 30.0\nprint(int(mask.sum()), temps[mask].tolist())\n"
    },
    {
      "id": "q-w13-broadcast-offset",
      "kind": "predict",
      "week": 13,
      "w": 13,
      "topicId": "w13_numpy",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "trace",
      "skills": [
        "numpy"
      ],
      "hints": [
        "Compare the shape of data (2, 2) and offsets (2,).",
        "NumPy aligns trailing dimensions, subtracting offsets[0] from column 0 and offsets[1] from column 1.",
        "Compute each row minus [1, 2]."
      ],
      "examTag": "final",
      "q": "What does this program print?",
      "options": [
        "ValueError",
        "[[11, 22], [21, 32]]",
        "[[9, 18], [19, 28]]",
        "[[9, 19], [18, 28]]"
      ],
      "code": "import numpy as np\ndata = np.array([[10, 20], [20, 30]])\noffsets = np.array([1, 2])\nprint((data - offsets).tolist())\n"
    },
    {
      "id": "q-w13-shape-mismatch-error",
      "kind": "exception",
      "week": 13,
      "w": 13,
      "topicId": "w13_numpy",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "diagnosis",
      "skills": [
        "numpy",
        "exceptions"
      ],
      "hints": [
        "Check the lengths of a (3 elements) and b (2 elements).",
        "Does NumPy pad the shorter array with zeros automatically?",
        "Which exception does NumPy raise for incompatible broadcast shapes?"
      ],
      "examTag": "final",
      "q": "What happens when this code runs?",
      "options": [
        "IndexError",
        "ValueError",
        "[11, 22, 3]",
        "TypeError"
      ],
      "code": "import numpy as np\na = np.array([1, 2, 3])\nb = np.array([10, 20])\nprint(a + b)\n"
    },
    {
      "id": "q-w13-plot-evidence",
      "kind": "concept",
      "week": 13,
      "w": 13,
      "topicId": "w13_numpy",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "comprehension",
      "skills": [
        "plot",
        "numpy"
      ],
      "hints": [
        "Notice Sensor A increases by (32 - 20) / 6 = 2°C per second.",
        "When does 20 + 2*t equal 26?",
        "Good engineering practice combines visual inspection with numerical confirmation."
      ],
      "examTag": "final",
      "q": "A matplotlib line plot shows Sensor A rising linearly from 20°C at t=0 s to 32°C at t=6 s, while Sensor B stays flat at 26°C. How should you verify the crossing time from the data?",
      "options": [
        "Remove the axis labels so the line looks cleaner.",
        "Call plt.close() before computing any statistics so the arrays reset.",
        "Check the plot visually (around t=3 s) and confirm numerically with the arrays (e.g., where A >= B or slope 2°C/s reaches 26°C at t=3 s).",
        "Trust only your eye on the PNG image and never inspect the underlying numbers."
      ]
    },
    {
      "id": "q-w13-pattern-mask-compound",
      "kind": "pattern",
      "week": 13,
      "w": 13,
      "topicId": "w13_numpy",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "comprehension",
      "skills": [
        "numpy"
      ],
      "hints": [
        "Python's `and` and chained `10 <= a <= 50` try to turn the whole array into one single True/False value.",
        "Which operator performs element-wise logical AND on NumPy Boolean arrays?",
        "Remember parentheses are mandatory around comparisons when using `&`."
      ],
      "examTag": "final",
      "q": "How do you select all readings in a NumPy array `a` that lie between 10 and 50 inclusive?",
      "options": [
        "a[10 <= a <= 50]",
        "a[(a >= 10) and (a <= 50)]",
        "a[(a >= 10) & (a <= 50)]",
        "a[a >= 10, a <= 50]"
      ]
    },
    {
      "id": "q-w13-argmax-time",
      "kind": "predict",
      "week": 13,
      "w": 13,
      "topicId": "w13_numpy",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "transfer",
      "skills": [
        "numpy"
      ],
      "hints": [
        "Find the index of the largest element in current (0-based).",
        "Look up that index in both times and current.",
        "Notice np.argmax() returns the POSITION, not the maximum value itself."
      ],
      "examTag": "final",
      "q": "What does this program print?",
      "options": [
        "15 4.8",
        "20 4.8",
        "15 3",
        "3 4.8"
      ],
      "code": "import numpy as np\ntimes = np.array([0, 5, 10, 15, 20])\ncurrent = np.array([1.2, 3.5, 4.1, 4.8, 4.2])\nidx = int(np.argmax(current))\nprint(int(times[idx]), float(current[idx]))\n"
    },
    {
      "id": "q-w13-and-array-valueerror",
      "kind": "exception",
      "week": 13,
      "w": 13,
      "topicId": "w13_numpy",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "diagnosis",
      "skills": [
        "numpy",
        "exceptions"
      ],
      "hints": [
        "What does `a > 10` evaluate to when `a` is a NumPy array?",
        "Can Python's `and` keyword evaluate an array of multiple Booleans?",
        "Remember the famous NumPy ValueError: 'The truth value of an array with more than one element is ambiguous'."
      ],
      "examTag": "final",
      "q": "What happens when this code runs?",
      "options": [
        "[False, True, False]",
        "TypeError",
        "True",
        "ValueError"
      ],
      "code": "import numpy as np\na = np.array([5, 15, 25])\nmask = (a > 10) and (a < 20)\nprint(mask)\n"
    },
    {
      "id": "q-w13-slice-view-mutation",
      "kind": "predict",
      "week": 13,
      "w": 13,
      "topicId": "w13_numpy",
      "difficulty": "stretch",
      "diff": 4,
      "cognitive": "trace",
      "skills": [
        "numpy"
      ],
      "hints": [
        "Contrast Python list slicing (`lst[1:3]`) with NumPy array slicing (`arr[1:3]`).",
        "Does a basic NumPy slice copy data or create a view into the original buffer?",
        "Which index of `a` corresponds to `sub[0]`?"
      ],
      "examTag": "final",
      "q": "What does this program print?",
      "options": [
        "[10, 20, 30, 40]",
        "TypeError",
        "[10, 99, 30, 40]",
        "[99, 20, 30, 40]"
      ],
      "code": "import numpy as np\na = np.array([10, 20, 30, 40])\nsub = a[1:3]\nsub[0] = 99\nprint(a.tolist())\n"
    },
    {
      "id": "q-w14-bad-row-count",
      "kind": "predict",
      "week": 14,
      "w": 14,
      "topicId": "w14_capstone",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "prediction",
      "skills": [
        "sensors",
        "exceptions",
        "for"
      ],
      "hints": [
        "Test float(s) mentally on each of the four strings in raw.",
        "Remember float('') raises ValueError.",
        "Count good conversions and caught ValueErrors separately."
      ],
      "examTag": "final",
      "q": "What does this program print?",
      "options": [
        "ValueError",
        "2 2",
        "4 0",
        "3 1"
      ],
      "code": "good = 0\nbad = 0\nfor s in [\"22.5\", \"ERR\", \"-5.0\", \"\"]:\n    try:\n        float(s)\n        good += 1\n    except ValueError:\n        bad += 1\nprint(good, bad)\n"
    },
    {
      "id": "q-w14-range-boundary",
      "kind": "predict",
      "week": 14,
      "w": 14,
      "topicId": "w14_capstone",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "prediction",
      "skills": [
        "sensors",
        "cond"
      ],
      "hints": [
        "Check whether the comparison uses `<=` (inclusive) or `<` (exclusive).",
        "Test -50.0, 80.0, and 80.1 against `-50 <= v <= 80`.",
        "Verify all three Booleans in order."
      ],
      "examTag": "final",
      "q": "A temperature sensor accepts values from -50 to 80 inclusive. What does this program print?",
      "options": [
        "True True True",
        "True True False",
        "False True False",
        "True False False"
      ],
      "code": "def valid_temp(v):\n    return -50 <= v <= 80\n\nprint(valid_temp(-50.0), valid_temp(80.0), valid_temp(80.1))\n"
    },
    {
      "id": "q-w14-concept-validate-first",
      "kind": "concept",
      "week": 14,
      "w": 14,
      "topicId": "w14_capstone",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "comprehension",
      "skills": [
        "sensors",
        "exceptions"
      ],
      "hints": [
        "What happens if 'bad' or 9999.0 enters a mean or max calculation?",
        "Does NumPy automatically skip corrupt text entries?",
        "Recall the pipeline order: read -> parse -> validate -> summarize -> report."
      ],
      "examTag": "final",
      "q": "In the Week 14 Sensor Log pipeline, why must row validation happen BEFORE computing per-sensor mean, min, and max?",
      "options": [
        "Python dictionaries cannot store floats unless a file is written first.",
        "Validation must run first only because matplotlib cannot plot negative temperatures.",
        "NumPy arrays automatically remove text strings like 'N/A' when computing .mean().",
        "Bad strings would crash float() and physically impossible spikes (like 999°C) would distort the summary statistics."
      ]
    },
    {
      "id": "q-w14-sensor-group-dict",
      "kind": "predict",
      "week": 14,
      "w": 14,
      "topicId": "w14_capstone",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "trace",
      "skills": [
        "sensors",
        "dict",
        "list"
      ],
      "hints": [
        "Trace how groups builds a list of readings per sensor key.",
        "Check the two values grouped under 'T1' and the one value under 'T2'.",
        "Compute sum(vals) / len(vals) for each sensor."
      ],
      "examTag": "final",
      "q": "What does this program print?",
      "options": [
        "T1:21.0 T2:30.0",
        "T1:42.0 T2:30.0",
        "T1:20.0 T2:30.0",
        "KeyError"
      ],
      "code": "records = [(\"T1\", 20.0), (\"T2\", 30.0), (\"T1\", 22.0)]\ngroups = {}\nfor sid, val in records:\n    groups.setdefault(sid, []).append(val)\nparts = [f\"{k}:{sum(v)/len(v):.1f}\" for k, v in groups.items()]\nprint(\" \".join(parts))\n"
    },
    {
      "id": "q-w14-empty-sensor-zerodiv",
      "kind": "exception",
      "week": 14,
      "w": 14,
      "topicId": "w14_capstone",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "diagnosis",
      "skills": [
        "sensors",
        "exceptions"
      ],
      "hints": [
        "Check what sum([]) and len([]) evaluate to.",
        "What happens when Python divides 0 by 0?",
        "Always guard against empty clean-reading lists before computing a mean."
      ],
      "examTag": "final",
      "q": "All rows for sensor T3 were rejected, leaving `vals = []`. What happens when this code runs?",
      "options": [
        "None",
        "ZeroDivisionError",
        "ValueError",
        "0.0"
      ],
      "code": "vals = []\navg = sum(vals) / len(vals)\nprint(avg)\n"
    },
    {
      "id": "q-w14-reason-priority",
      "kind": "predict",
      "week": 14,
      "w": 14,
      "topicId": "w14_capstone",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "trace",
      "skills": [
        "sensors",
        "str",
        "exceptions"
      ],
      "hints": [
        "Follow the exact order of checks inside classify(line).",
        "Checking len(parts) != 2 first prevents IndexError on malformed lines.",
        "Trace each of the 4 sample strings through classify()."
      ],
      "examTag": "final",
      "q": "What does this program print?",
      "options": [
        "format number range ok",
        "IndexError",
        "number format range ok",
        "format range number ok"
      ],
      "code": "def classify(line):\n    parts = line.split(\",\")\n    if len(parts) != 2:\n        return \"format\"\n    try:\n        v = float(parts[1])\n    except ValueError:\n        return \"number\"\n    if not (-50 <= v <= 80):\n        return \"range\"\n    return \"ok\"\n\nsamples = [\"only_one\", \"T1,abc\", \"T1,120\", \"T1,25\"]\nprint(\" \".join(classify(s) for s in samples))\n"
    },
    {
      "id": "q-w14-pattern-pipeline",
      "kind": "pattern",
      "week": 14,
      "w": 14,
      "topicId": "w14_capstone",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "integration",
      "skills": [
        "sensors",
        "func",
        "file"
      ],
      "hints": [
        "Look at how CP1 Week 14 breaks the project into sequential milestones.",
        "Compare modular functions with explicit returns against monolithic or global-state designs.",
        "Think about how you would unit-test validation independently from file writing."
      ],
      "examTag": "final",
      "q": "Which decomposition best organizes the Week 14 Sensor Log Summary project?",
      "options": [
        "Global lists mutated by six functions that all return None.",
        "Separate functions for read_csv -> validate_row -> clean_rows -> compute_stats -> format_report -> write_files, coordinated by main().",
        "Read the CSV file separately from disk inside every loop iteration.",
        "One single 200-line while loop that reads, validates, averages, and writes inside a single try: block."
      ]
    },
    {
      "id": "q-w14-file-try-pipeline",
      "kind": "predict",
      "week": 14,
      "w": 14,
      "topicId": "w14_capstone",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "integration",
      "skills": [
        "sensors",
        "file",
        "exceptions"
      ],
      "hints": [
        "Remember f.readline() skips the header line first.",
        "Check each of the 4 data lines for both float conversion and -50 <= v <= 80.",
        "Compute the mean of ONLY the valid values."
      ],
      "examTag": "final",
      "q": "`log.csv` has a header, two clean rows, one corrupt row, and one out-of-range row. What does this program print?",
      "options": [
        "2 3 22.0",
        "2 2 22.0",
        "3 1 22.0",
        "2 2 44.0"
      ],
      "code": "valid = []\nbad = 0\nwith open(\"log.csv\", \"r\") as f:\n    f.readline()\n    for line in f:\n        parts = line.strip().split(\",\")\n        try:\n            v = float(parts[1])\n            if -50 <= v <= 80:\n                valid.append(v)\n            else:\n                bad += 1\n        except (ValueError, IndexError):\n            bad += 1\nprint(len(valid), bad, sum(valid) / len(valid))\n",
      "files": {
        "log.csv": "t,temp\n0,20.0\n1,bad\n2,999\n3,24.0\n"
      }
    },
    {
      "id": "q-w14-numpy-clean-alerts",
      "kind": "predict",
      "week": 14,
      "w": 14,
      "topicId": "w14_capstone",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "integration",
      "skills": [
        "sensors",
        "numpy",
        "tuple"
      ],
      "hints": [
        "Slice column 1 (temperatures) from the 2D NumPy array.",
        "Count how many temperatures satisfy `>= 29.0`.",
        "Compute the average of all four temperatures."
      ],
      "examTag": "final",
      "q": "What does this program print?",
      "options": [
        "1 27.5",
        "2 27.5",
        "2 26.0",
        "3 27.5"
      ],
      "code": "import numpy as np\nrows = [(0, 24.0), (5, 29.0), (10, 26.0), (15, 31.0)]\na = np.array(rows, dtype=float)\ntemps = a[:, 1]\nprint(int((temps >= 29.0).sum()), float(temps.mean()))\n"
    },
    {
      "id": "q-w14-concept-main-decomp",
      "kind": "concept",
      "week": 14,
      "w": 14,
      "topicId": "w14_capstone",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "comprehension",
      "skills": [
        "sensors",
        "func",
        "scope"
      ],
      "hints": [
        "Think about which single function owns f-string formatting.",
        "Does changing output display decimals alter how CSV rows are parsed or validated?",
        "Recall the benefit of modular decomposition from Weeks 9, 10, and 14."
      ],
      "examTag": "final",
      "q": "In a multi-function sensor application, what happens if a bug changes only the report formatting requirement (e.g., 2 decimals instead of 1)?",
      "options": [
        "Python refuses to run format_report() until you rename main().",
        "You edit only format_report(), leaving reading, validation, and statistics untouched and still passing their tests.",
        "You must rewrite the CSV parser and NumPy summary because all stages share one global string.",
        "Changing decimals requires changing the file open mode from 'w' to 'a'."
      ]
    },
    {
      "id": "q-w14-detective-widest-span",
      "kind": "detective",
      "week": 14,
      "w": 14,
      "topicId": "w14_capstone",
      "difficulty": "stretch",
      "diff": 4,
      "cognitive": "integration",
      "skills": [
        "sensors",
        "dict",
        "func"
      ],
      "hints": [
        "Compute max(vals) - min(vals) for each sensor in grouped.",
        "Track best_id and best_span as the loop visits each sensor.",
        "Watch whether the code returns the max value or the span (max - min)."
      ],
      "examTag": "final",
      "q": "What does this capstone analysis snippet print?",
      "options": [
        "T1 12.0",
        "P1 12.0",
        "P1 108.0",
        "T1 5.0"
      ],
      "code": "def widest_span(grouped):\n    best_id = None\n    best_span = -1.0\n    for sid, vals in grouped.items():\n        span = max(vals) - min(vals)\n        if span > best_span:\n            best_span = span\n            best_id = sid\n    return best_id, best_span\n\ndata = {\"T1\": [20.0, 25.0, 22.0], \"P1\": [96.0, 108.0, 101.0]}\nsid, sp = widest_span(data)\nprint(sid, sp)\n"
    },
    {
      "id": "q-w14-cumulative-multi-trap",
      "kind": "predict",
      "week": 14,
      "w": 14,
      "topicId": "w14_capstone",
      "difficulty": "stretch",
      "diff": 4,
      "cognitive": "integration",
      "skills": [
        "sensors",
        "str",
        "func",
        "exceptions",
        "dict"
      ],
      "hints": [
        "Trace normalization: sid is stripped and uppercased.",
        "Check BOTH ValueError on float() AND the bounds -20 <= v <= 80.",
        "Count accepted entries per sensor AND total skipped rows carefully."
      ],
      "examTag": "final",
      "q": "Trace this cumulative final-exam pipeline carefully. What does it print?",
      "options": [
        "{'T1': 2, 'T2': 1} 2",
        "{'T1': 2, 'T2': 2} 1",
        "{'T1': 3, 'T2': 1} 1",
        "{'t1': 2, 'T2': 1} 2"
      ],
      "code": "def tally(lines, lo=-20.0, hi=80.0):\n    counts = {}\n    skipped = 0\n    for raw in lines:\n        sid, txt = raw.split(\",\")\n        sid = sid.strip().upper()\n        try:\n            v = float(txt)\n        except ValueError:\n            skipped += 1\n        else:\n            if lo <= v <= hi:\n                counts[sid] = counts.get(sid, 0) + 1\n            else:\n                skipped += 1\n    return counts, skipped\n\nlog = [\"t1,22.0\", \"T2,bad\", \" T1 , 24.5 \", \"T2,150\", \"T2,-10\"]\nc, sk = tally(log)\nprint(c, sk)\n"
    }
  ],
  "bugs": [
    {
      "id": "b-w08-immutable-upper",
      "week": 8,
      "w": 8,
      "topicId": "w08_strings",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "diagnosis",
      "skills": [
        "str",
        "debug"
      ],
      "hints": [
        "Check whether strings in Python can be modified in place.",
        "Look at what happens to the value returned by raw.strip().upper().",
        "Store or directly return the cleaned string."
      ],
      "examTag": "final",
      "title": "The Stubborn Sensor Tag",
      "story": "The calibration station tries to trim and uppercase every sensor ID, yet the returned label never changes.",
      "symptom": "wrong output",
      "code": "def normalize_tag(raw):\n    raw.strip().upper()\n    return raw\n",
      "tests": [
        {
          "name": "Padded lowercase",
          "expr": "normalize_tag('  t1_a  ')"
        },
        {
          "name": "Newline suffix",
          "expr": "normalize_tag('p2\\n')"
        }
      ],
      "demoTest": 0
    },
    {
      "id": "b-w08-split-whitespace",
      "week": 8,
      "w": 8,
      "topicId": "w08_strings",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "diagnosis",
      "skills": [
        "str",
        "list",
        "debug"
      ],
      "hints": [
        "Look at the delimiter separating the room name from the temperature.",
        "Compare what .split() does with no arguments vs passing a delimiter string.",
        "Split on the comma character so spaces inside the room name stay intact."
      ],
      "examTag": "final",
      "title": "Broken CSV Room Label",
      "story": "A room sensor sends `room name,temperature`. Whenever a room name has a space in it, the parser reads the wrong temperature.",
      "symptom": "ValueError",
      "code": "def read_temp(csv_line):\n    parts = csv_line.split()\n    return float(parts[1])\n",
      "tests": [
        {
          "name": "Two-word room",
          "expr": "read_temp('Lab A,23.5')"
        },
        {
          "name": "Single-word room",
          "expr": "read_temp('Bay1,19.0')"
        }
      ],
      "demoTest": 0
    },
    {
      "id": "b-w08-join-numbers",
      "week": 8,
      "w": 8,
      "topicId": "w08_strings",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "diagnosis",
      "skills": [
        "str",
        "list",
        "debug"
      ],
      "hints": [
        "Check the type of the elements inside values.",
        "Recall what element type ','.join(...) expects.",
        "Convert each numeric value to text before joining with commas."
      ],
      "examTag": "final",
      "title": "The Jammed Telemetry Frame",
      "story": "The logger packs integer readings into a comma-separated line, but crashes on every batch.",
      "symptom": "TypeError",
      "code": "def pack_csv(values):\n    return ','.join(values)\n",
      "tests": [
        {
          "name": "Three ints",
          "expr": "pack_csv([10, 20, 30])"
        },
        {
          "name": "Single value",
          "expr": "pack_csv([7])"
        }
      ],
      "demoTest": 0
    },
    {
      "id": "b-w08-csv-extra-space",
      "week": 8,
      "w": 8,
      "topicId": "w08_strings",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "diagnosis",
      "skills": [
        "str",
        "for",
        "debug"
      ],
      "hints": [
        "Inspect the exact characters inside parts[1] when a line has spaces after the comma or a trailing newline.",
        "Compare ' OK' with 'OK' in Python.",
        "Clean surrounding whitespace from the status field before comparing."
      ],
      "examTag": "final",
      "title": "The Missed OK Status",
      "story": "The health counter checks `sensor, status` lines and counts how many report `'OK'`, but padded spaces fool it.",
      "symptom": "wrong output",
      "code": "def count_ok(lines):\n    ok = 0\n    for line in lines:\n        parts = line.split(',')\n        if parts[1] == 'OK':\n            ok += 1\n    return ok\n",
      "tests": [
        {
          "name": "Padded fields",
          "expr": "count_ok(['T1, OK', 'T2, WARN', 'T3, OK\\n'])"
        },
        {
          "name": "Tight fields",
          "expr": "count_ok(['T1,OK', 'T2,OK'])"
        }
      ],
      "demoTest": 0
    },
    {
      "id": "b-w09-print-not-return",
      "week": 9,
      "w": 9,
      "topicId": "w09_funcs",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "diagnosis",
      "skills": [
        "func",
        "debug"
      ],
      "hints": [
        "Check what value watts(v1, a1) hands back to total_watts().",
        "Remember print() only displays text and returns None.",
        "Send the computed product back to the caller with return."
      ],
      "examTag": "final",
      "title": "The Silent Watt Meter",
      "story": "The power calculator prints watts to the screen instead of returning them, so callers crash when adding two devices.",
      "symptom": "TypeError",
      "code": "def watts(volts, amps):\n    print(volts * amps)\n\ndef total_watts(v1, a1, v2, a2):\n    return watts(v1, a1) + watts(v2, a2)\n",
      "tests": [
        {
          "name": "Two circuits",
          "expr": "total_watts(12, 2, 5, 3)"
        },
        {
          "name": "Zero load",
          "expr": "total_watts(12, 0, 5, 0)"
        }
      ],
      "demoTest": 0
    },
    {
      "id": "b-w09-missing-else-return",
      "week": 9,
      "w": 9,
      "topicId": "w09_funcs",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "diagnosis",
      "skills": [
        "func",
        "cond",
        "debug"
      ],
      "hints": [
        "Trace battery_state(3.8) line by line.",
        "What happens after label = 'OK' executes?",
        "Ensure every path through the function explicitly returns a string."
      ],
      "examTag": "final",
      "title": "The Missing Normal Band",
      "story": "The battery classifier labels low and high voltages, but returns None whenever voltage is healthy.",
      "symptom": "wrong output",
      "code": "def battery_state(v):\n    if v < 3.3:\n        return 'LOW'\n    elif v > 4.2:\n        return 'HIGH'\n    label = 'OK'\n",
      "tests": [
        {
          "name": "Normal voltage",
          "expr": "battery_state(3.8)"
        },
        {
          "name": "Low voltage",
          "expr": "battery_state(3.0)"
        }
      ],
      "demoTest": 0
    },
    {
      "id": "b-w09-early-return-loop",
      "week": 9,
      "w": 9,
      "topicId": "w09_funcs",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "diagnosis",
      "skills": [
        "func",
        "for",
        "debug"
      ],
      "hints": [
        "Look carefully at the indentation of the return statement.",
        "What happens to a loop when Python executes a return statement inside it?",
        "Unindent return total so it runs once after the loop finishes."
      ],
      "examTag": "final",
      "title": "The One-Step Sum",
      "story": "The total-energy function stops after adding only the very first reading in the list.",
      "symptom": "wrong output",
      "code": "def sum_positive(nums):\n    total = 0\n    for n in nums:\n        if n > 0:\n            total += n\n        return total\n",
      "tests": [
        {
          "name": "Mixed list",
          "expr": "sum_positive([3, -2, 5, 4])"
        },
        {
          "name": "Leading negative",
          "expr": "sum_positive([-5, 10, 2])"
        }
      ],
      "demoTest": 0
    },
    {
      "id": "b-w09-mutable-default",
      "week": 9,
      "w": 9,
      "topicId": "w09_funcs",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "diagnosis",
      "skills": [
        "func",
        "list",
        "scope",
        "debug"
      ],
      "hints": [
        "Check when Python creates default parameter values: once at def time, or on every call?",
        "Notice what happens when add_alert('A') is followed by add_alert('B').",
        "Use None as the default and create a fresh empty list inside the function body."
      ],
      "examTag": "final",
      "title": "The Haunted Log Buffer",
      "story": "Each call to `add_alert(code)` should start a fresh alert list when no list is provided, yet old alerts keep reappearing!",
      "symptom": "wrong output",
      "code": "def add_alert(code, log=[]):\n    log.append(code)\n    return log\n",
      "tests": [
        {
          "name": "Two independent calls",
          "expr": "(add_alert('A'), add_alert('B'))"
        },
        {
          "name": "Explicit list passed",
          "expr": "add_alert('C', ['X'])"
        }
      ],
      "demoTest": 0
    },
    {
      "id": "b-w10-unbound-local",
      "week": 10,
      "w": 10,
      "topicId": "w10_scope",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "diagnosis",
      "skills": [
        "scope",
        "func",
        "debug"
      ],
      "hints": [
        "Check how Python decides whether a variable inside a function is local or global.",
        "Remember that `+=` both reads and assigns to the variable.",
        "Declare the outer variable in global scope inside log_fault() before updating it."
      ],
      "examTag": "final",
      "title": "The Broken Fault Counter",
      "story": "The alarm monitor tries to increment its global `faults` counter on every call, but crashes immediately.",
      "symptom": "UnboundLocalError",
      "code": "faults = 0\n\ndef log_fault():\n    faults += 1\n    return faults\n",
      "tests": [
        {
          "name": "Single call",
          "expr": "log_fault()"
        },
        {
          "name": "Two calls",
          "expr": "[log_fault(), log_fault()]"
        }
      ],
      "demoTest": 0
    },
    {
      "id": "b-w10-shadow-param",
      "week": 10,
      "w": 10,
      "topicId": "w10_scope",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "diagnosis",
      "skills": [
        "scope",
        "func",
        "debug"
      ],
      "hints": [
        "Trace what happens to the `gain` argument right after entering scale_readings().",
        "Look at line 2 when scale_readings([10, 20], 2.5) is called.",
        "Remove the redundant assignment that overwrites the parameter."
      ],
      "examTag": "final",
      "title": "The Overwritten Calibration Gain",
      "story": "The conversion helper accepts a custom `gain` parameter, yet ignores whatever gain the caller passes!",
      "symptom": "wrong output",
      "code": "def scale_readings(vals, gain=1.0):\n    gain = 1.0\n    return [round(v * gain, 2) for v in vals]\n",
      "tests": [
        {
          "name": "Custom gain",
          "expr": "scale_readings([10, 20], 2.5)"
        },
        {
          "name": "Default gain",
          "expr": "scale_readings([4, 8])"
        }
      ],
      "demoTest": 0
    },
    {
      "id": "b-w10-compose-order",
      "week": 10,
      "w": 10,
      "topicId": "w10_scope",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "diagnosis",
      "skills": [
        "scope",
        "func",
        "debug"
      ],
      "hints": [
        "Evaluate nested calls from the inside out.",
        "For raw_c = 50°C (122°F), trace what clamp_c(c_to_f(50)) returns.",
        "Reverse the composition order so clamping happens in Celsius before converting to Fahrenheit."
      ],
      "examTag": "final",
      "title": "Backwards Unit Pipeline",
      "story": "The mini-library should clamp Celsius readings to `[0, 100]` BEFORE converting them to Fahrenheit, but it clamps Fahrenheit values instead!",
      "symptom": "wrong output",
      "code": "def clamp_c(c):\n    return max(0.0, min(100.0, c))\n\ndef c_to_f(c):\n    return c * 9.0 / 5.0 + 32.0\n\ndef safe_fahrenheit(raw_c):\n    return clamp_c(c_to_f(raw_c))\n",
      "tests": [
        {
          "name": "50 C -> 122 F",
          "expr": "safe_fahrenheit(50)"
        },
        {
          "name": "Below zero clamped",
          "expr": "safe_fahrenheit(-20)"
        }
      ],
      "demoTest": 0
    },
    {
      "id": "b-w11-wrong-except-type",
      "week": 11,
      "w": 11,
      "topicId": "w11_errors",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "diagnosis",
      "skills": [
        "exceptions",
        "debug"
      ],
      "hints": [
        "Look at the exact exception type raised by float('N/A').",
        "Compare that exception type with the class listed on the except line.",
        "Catch ValueError so bad numeric strings cleanly return None."
      ],
      "examTag": "final",
      "title": "The Wrong Safety Net",
      "story": "`safe_float(text)` is supposed to return `None` for non-numeric text, yet it still crashes on `'N/A'`.",
      "symptom": "ValueError",
      "code": "def safe_float(text):\n    try:\n        return float(text)\n    except IndexError:\n        return None\n",
      "tests": [
        {
          "name": "Bad text",
          "expr": "safe_float('N/A')"
        },
        {
          "name": "Valid float",
          "expr": "safe_float('23.5')"
        }
      ],
      "demoTest": 0
    },
    {
      "id": "b-w11-except-order",
      "week": 11,
      "w": 11,
      "topicId": "w11_errors",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "diagnosis",
      "skills": [
        "exceptions",
        "dict",
        "debug"
      ],
      "hints": [
        "In Python's exception hierarchy, both KeyError and IndexError inherit from LookupError.",
        "Python checks except clauses from top to bottom and runs the FIRST matching handler.",
        "Place the more specific exception class before its broader parent class."
      ],
      "examTag": "final",
      "title": "The Swallowed KeyError",
      "story": "The lookup helper should return `'missing_key'` for KeyError and `'bad_index'` for IndexError, but it reports `'lookup_fail'` for missing keys instead.",
      "symptom": "wrong output",
      "code": "def fetch_sensor(table, key):\n    try:\n        return table[key]\n    except LookupError:\n        return 'lookup_fail'\n    except KeyError:\n        return 'missing_key'\n",
      "tests": [
        {
          "name": "Missing dict key",
          "expr": "fetch_sensor({'T1': 22}, 'T9')"
        },
        {
          "name": "Present key",
          "expr": "fetch_sensor({'T1': 22}, 'T1')"
        }
      ],
      "demoTest": 0
    },
    {
      "id": "b-w11-raise-inverted-guard",
      "week": 11,
      "w": 11,
      "topicId": "w11_errors",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "diagnosis",
      "skills": [
        "exceptions",
        "cond",
        "debug"
      ],
      "hints": [
        "Test what `celsius >= -273.15` evaluates to when celsius is 25.",
        "Which direction should the inequality face to reject values below -273.15?",
        "Remember -273.15 itself is valid (0.0 K)."
      ],
      "examTag": "final",
      "title": "The Backwards Cryo Guard",
      "story": "`kelvin(celsius)` should raise ValueError only below absolute zero (`-273.15`), yet it rejects normal room temperatures!",
      "symptom": "ValueError",
      "code": "def kelvin(celsius):\n    if celsius >= -273.15:\n        raise ValueError('below absolute zero')\n    return round(celsius + 273.15, 2)\n\ndef try_kelvin(c):\n    try:\n        return kelvin(c)\n    except ValueError:\n        return 'INVALID'\n",
      "tests": [
        {
          "name": "Room temp",
          "expr": "kelvin(25)"
        },
        {
          "name": "Absolute zero",
          "expr": "kelvin(-273.15)"
        }
      ],
      "demoTest": 0
    },
    {
      "id": "b-w11-finally-return-trap",
      "week": 11,
      "w": 11,
      "topicId": "w11_errors",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "diagnosis",
      "skills": [
        "exceptions",
        "func",
        "debug"
      ],
      "hints": [
        "Recall that `finally:` ALWAYS executes before a function exits.",
        "What happens when `finally:` itself executes a `return` statement?",
        "Remove the overriding return inside finally so the try/except result is preserved."
      ],
      "examTag": "final",
      "title": "The Clobbered Return Value",
      "story": "The safe division helper returns `None` on every single call — even when the division succeeds!",
      "symptom": "wrong output",
      "code": "def safe_div(a, b):\n    try:\n        return a / b\n    except ZeroDivisionError:\n        return None\n    finally:\n        return None\n",
      "tests": [
        {
          "name": "Normal division",
          "expr": "safe_div(10, 4)"
        },
        {
          "name": "Zero denominator",
          "expr": "safe_div(10, 0)"
        }
      ],
      "demoTest": 0
    },
    {
      "id": "b-w12-overwrite-log",
      "week": 12,
      "w": 12,
      "topicId": "w12_files",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "diagnosis",
      "skills": [
        "file",
        "for",
        "debug"
      ],
      "hints": [
        "Look at how many times open(filename, 'w') is called when events has 3 items.",
        "Remember what file mode 'w' does to existing content each time it opens a file.",
        "Open the file once with mode 'w' outside the loop, then write every event inside."
      ],
      "examTag": "final",
      "title": "The Amnesiac Event Logger",
      "story": "The logger saves each event to disk, but when we open the file afterwards only the very last event survived.",
      "symptom": "wrong output",
      "code": "def save_events(filename, events):\n    for ev in events:\n        with open(filename, 'w') as f:\n            f.write(ev + '\\n')\n    with open(filename, 'r') as f:\n        return f.read()\n",
      "tests": [
        {
          "name": "Three events",
          "expr": "save_events('ev.txt', ['START', 'RUN', 'STOP'])"
        },
        {
          "name": "Single event",
          "expr": "save_events('one.txt', ['PING'])"
        }
      ],
      "demoTest": 0
    },
    {
      "id": "b-w12-missing-strip-file",
      "week": 12,
      "w": 12,
      "topicId": "w12_files",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "diagnosis",
      "skills": [
        "file",
        "str",
        "debug"
      ],
      "hints": [
        "What invisible character sits at the end of every line read from a text file?",
        "Compare `'FAULT\\n'` against `'FAULT'`.",
        "Remove surrounding whitespace and newline characters with .strip() before comparing."
      ],
      "examTag": "final",
      "title": "The Invisible Newline Mismatch",
      "story": "The log scanner counts how many lines match a target code like `'FAULT'`, yet it always returns 0!",
      "symptom": "wrong output",
      "code": "def count_exact(filename, target):\n    hits = 0\n    with open(filename, 'r') as f:\n        for line in f:\n            if line == target:\n                hits += 1\n    return hits\n",
      "tests": [
        {
          "name": "Two faults",
          "expr": "count_exact('alerts.txt', 'FAULT')"
        },
        {
          "name": "Zero matches",
          "expr": "count_exact('none.txt', 'FAULT')"
        }
      ],
      "demoTest": 0,
      "files": {
        "alerts.txt": "OK\nFAULT\nOK\nFAULT\n",
        "none.txt": "OK\nWARN\n",
        "trailing.txt": "FAULT\nFAULT"
      }
    },
    {
      "id": "b-w12-header-not-skipped",
      "week": 12,
      "w": 12,
      "topicId": "w12_files",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "diagnosis",
      "skills": [
        "file",
        "str",
        "debug"
      ],
      "hints": [
        "Look at the very first line stored in readings.csv.",
        "What happens when float(parts[1]) runs on `'sensor,value'`?",
        "Consume the header line with f.readline() before looping over the data rows."
      ],
      "examTag": "final",
      "title": "The Header Crash",
      "story": "The CSV sum function tries to convert every line's second column into a float, crashing immediately on the header line.",
      "symptom": "ValueError",
      "code": "def sum_csv_col(filename):\n    total = 0.0\n    with open(filename, 'r') as f:\n        for line in f:\n            parts = line.strip().split(',')\n            total += float(parts[1])\n    return round(total, 2)\n",
      "tests": [
        {
          "name": "Three readings",
          "expr": "sum_csv_col('readings.csv')"
        },
        {
          "name": "Single reading",
          "expr": "sum_csv_col('single.csv')"
        }
      ],
      "demoTest": 0,
      "files": {
        "readings.csv": "sensor,value\nT1,10.5\nT2,20.0\nT3,9.5\n",
        "single.csv": "sensor,value\nP1,5.25\n",
        "header_only.csv": "sensor,value\n"
      }
    },
    {
      "id": "b-w13-row-col-swap",
      "week": 13,
      "w": 13,
      "topicId": "w13_numpy",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "diagnosis",
      "skills": [
        "list",
        "debug"
      ],
      "hints": [
        "Check what the outer list of a 2D table represents: rows or columns?",
        "Trace get_reading([[10, 20, 30], [40, 50, 60]], 0, 2) with row=0 and col=2.",
        "Index the row first and the column second."
      ],
      "examTag": "final",
      "title": "Transposed Sensor Table",
      "story": "The 2D table lookup swaps row and column indices, crashing on rectangular tables with more columns than rows.",
      "symptom": "IndexError",
      "code": "def get_reading(grid, row, col):\n    return grid[col][row]\n",
      "tests": [
        {
          "name": "Wide table",
          "expr": "get_reading([[10, 20, 30], [40, 50, 60]], 0, 2)"
        },
        {
          "name": "Second row",
          "expr": "get_reading([[10, 20, 30], [40, 50, 60]], 1, 0)"
        }
      ],
      "demoTest": 0
    },
    {
      "id": "b-w13-axis-swap",
      "week": 13,
      "w": 13,
      "topicId": "w13_numpy",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "diagnosis",
      "skills": [
        "numpy",
        "debug"
      ],
      "hints": [
        "Check how many means should be returned for a 3-row by 2-column table.",
        "Remember axis=0 collapses rows (giving column summaries) while axis=1 collapses columns (giving row summaries).",
        "Switch the axis argument to compute column means."
      ],
      "examTag": "final",
      "title": "Sideways Sensor Averages",
      "story": "Each column of `table` is one sensor over time. `sensor_means(table)` should return one mean per sensor (column), but it averages across rows instead!",
      "symptom": "wrong output",
      "code": "import numpy as np\n\ndef sensor_means(table):\n    arr = np.array(table, dtype=float)\n    return [round(float(x), 2) for x in arr.mean(axis=1)]\n",
      "tests": [
        {
          "name": "3 steps x 2 sensors",
          "expr": "sensor_means([[10, 20], [20, 30], [30, 40]])"
        },
        {
          "name": "2 steps x 3 sensors",
          "expr": "sensor_means([[2, 4, 6], [4, 8, 12]])"
        }
      ],
      "demoTest": 0
    },
    {
      "id": "b-w13-mask-python-and",
      "week": 13,
      "w": 13,
      "topicId": "w13_numpy",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "diagnosis",
      "skills": [
        "numpy",
        "exceptions",
        "debug"
      ],
      "hints": [
        "Notice that `(a >= lo)` and `(a <= hi)` are Boolean NumPy arrays, not single Booleans.",
        "Which operator combines NumPy Boolean masks element by element?",
        "Replace `and` with `&` while keeping the parentheses around each comparison."
      ],
      "examTag": "final",
      "title": "Ambiguous Array Mask",
      "story": "The NumPy range counter tries to count readings inside `[lo, hi]` using Python's `and`, raising a ValueError on every array.",
      "symptom": "ValueError",
      "code": "import numpy as np\n\ndef count_in_band(vals, lo, hi):\n    a = np.array(vals, dtype=float)\n    mask = (a >= lo) and (a <= hi)\n    return int(mask.sum())\n",
      "tests": [
        {
          "name": "Mixed band",
          "expr": "count_in_band([15, 20, 25, 35], 20, 30)"
        },
        {
          "name": "All inside",
          "expr": "count_in_band([20, 22, 30], 20, 30)"
        }
      ],
      "demoTest": 0
    },
    {
      "id": "b-w14-sensor-float-crash",
      "week": 14,
      "w": 14,
      "topicId": "w14_capstone",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "diagnosis",
      "skills": [
        "sensors",
        "exceptions",
        "debug"
      ],
      "hints": [
        "Trace what happens on `'T2,ERR'` when float() executes.",
        "Guard against malformed lines and catch ValueError when parsing the float.",
        "Skip invalid rows cleanly with continue so remaining valid rows are still collected."
      ],
      "examTag": "final",
      "title": "The Fragile Log Cleaner",
      "story": "One corrupt `'ERR'` value in the sensor log crashes the entire ingestion pipeline instead of being counted as rejected.",
      "symptom": "ValueError",
      "code": "def extract_valid_temps(lines):\n    clean = []\n    for line in lines:\n        val = float(line.split(',')[1])\n        if -50 <= val <= 80:\n            clean.append(val)\n    return clean\n",
      "tests": [
        {
          "name": "With ERR row",
          "expr": "extract_valid_temps(['T1,22.5', 'T2,ERR', 'T3,24.0'])"
        },
        {
          "name": "With out of range",
          "expr": "extract_valid_temps(['T1,120.0', 'T2,-10.0'])"
        }
      ],
      "demoTest": 0
    },
    {
      "id": "b-w14-empty-valid-div",
      "week": 14,
      "w": 14,
      "topicId": "w14_capstone",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "diagnosis",
      "skills": [
        "sensors",
        "exceptions",
        "debug"
      ],
      "hints": [
        "Check what `good` contains when every value is outside `[lo, hi]`.",
        "What happens when you divide `sum(good)` by `len(good)` if `good` is empty?",
        "Return None before dividing whenever no valid values exist."
      ],
      "examTag": "final",
      "title": "The Zero-Valid Summary Crash",
      "story": "When a faulty sensor produces ONLY out-of-range rows, the summary function crashes instead of returning `None` for its average.",
      "symptom": "ZeroDivisionError",
      "code": "def mean_valid(values, lo=-50.0, hi=80.0):\n    good = [v for v in values if lo <= v <= hi]\n    return round(sum(good) / len(good), 2)\n",
      "tests": [
        {
          "name": "All out of range",
          "expr": "mean_valid([999.0, -200.0])"
        },
        {
          "name": "Mixed values",
          "expr": "mean_valid([20.0, 999.0, 24.0])"
        }
      ],
      "demoTest": 0
    },
    {
      "id": "b-w14-bound-logic-bug",
      "week": 14,
      "w": 14,
      "topicId": "w14_capstone",
      "difficulty": "stretch",
      "diff": 4,
      "cognitive": "diagnosis",
      "skills": [
        "sensors",
        "cond",
        "debug"
      ],
      "hints": [
        "Can a single number `v` ever satisfy `v < -50` AND `v > 80` at the same time?",
        "Distinguish `and` (both conditions must hold) from `or` (either condition triggers rejection).",
        "Fix the Boolean operator on the range-rejection line."
      ],
      "examTag": "final",
      "title": "The Impossible Spike Filter",
      "story": "The anomaly detector should reject any reading below `lo` OR above `hi`, yet every impossible spike like `999.0` slips through untouched!",
      "symptom": "wrong output",
      "code": "def split_spikes(readings, lo=-50.0, hi=80.0):\n    clean, spikes = [], []\n    for v in readings:\n        if v < lo and v > hi:\n            spikes.append(v)\n        else:\n            clean.append(v)\n    return clean, spikes\n",
      "tests": [
        {
          "name": "High and low spikes",
          "expr": "split_spikes([22.0, 999.0, -75.0, 30.0])"
        },
        {
          "name": "Boundary values kept",
          "expr": "split_spikes([-50.0, 80.0])"
        }
      ],
      "demoTest": 0
    }
  ],
  "code": [
    {
      "id": "w08-clean-sensor-id",
      "type": "code",
      "mode": "function",
      "fn": "clean_id",
      "week": 8,
      "w": 8,
      "topicId": "w08_strings",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "construction",
      "skills": [
        "str"
      ],
      "hints": [
        "Think about how .split() with no arguments handles multiple spaces and newlines.",
        "Convert the text to uppercase before or after splitting.",
        "Reconnect the cleaned tokens using '-'.join(...)."
      ],
      "examTag": "final",
      "title": "Normalize Sensor Identifier",
      "story": "Field technicians type sensor IDs with stray spaces and mixed casing. Standardize them before logging.",
      "task": "Write `clean_id(raw)`. Strip leading and trailing whitespace, convert all letters to uppercase, and replace internal runs of spaces with a single `'-'`.",
      "prompt": "Write `clean_id(raw)`. Strip leading and trailing whitespace, convert all letters to uppercase, and replace internal runs of spaces with a single `'-'`.",
      "starter": "def clean_id(raw):\n    # return normalized identifier string\n    pass\n",
      "visibleExample": {
        "input": "clean_id('  temp   bay 2 \\n')",
        "output": "'TEMP-BAY-2'"
      },
      "examples": [
        {
          "call": "clean_id('  temp   bay 2 \\n')",
          "out": "'TEMP-BAY-2'"
        }
      ],
      "tests": [
        {
          "name": "Multiple spaces",
          "expr": "clean_id('  temp   bay 2 \\n')"
        },
        {
          "name": "Single token",
          "expr": "clean_id('  s04a  ')"
        }
      ]
    },
    {
      "id": "w08-count-vowels-digits",
      "type": "code",
      "mode": "function",
      "fn": "text_profile",
      "week": 8,
      "w": 8,
      "topicId": "w08_strings",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "construction",
      "skills": [
        "str",
        "for",
        "dict"
      ],
      "hints": [
        "Initialize two integer counters to 0 before looping over every character in text.",
        "Lowercase each character when checking membership in 'aeiou'.",
        "Use ch.isdigit() to detect numeric digits, and return a dict with keys 'vowels' and 'digits'."
      ],
      "examTag": "final",
      "title": "Character Profile Counter",
      "story": "A protocol checker inspects device labels to count vowels and numeric digits.",
      "task": "Write `text_profile(text)`. Iterate character by character and return a dictionary `{'vowels': v, 'digits': d}` counting English vowels (`a, e, i, o, u`, case-insensitive) and digits (`0-9`).",
      "prompt": "Write `text_profile(text)`. Iterate character by character and return a dictionary `{'vowels': v, 'digits': d}` counting English vowels (`a, e, i, o, u`, case-insensitive) and digits (`0-9`).",
      "starter": "def text_profile(text):\n    pass\n",
      "visibleExample": {
        "input": "text_profile('AutoLab-2026')",
        "output": "{'vowels': 4, 'digits': 4}"
      },
      "examples": [
        {
          "call": "text_profile('AutoLab-2026')",
          "out": "{'vowels': 4, 'digits': 4}"
        }
      ],
      "tests": [
        {
          "name": "Mixed label",
          "expr": "text_profile('AutoLab-2026')"
        },
        {
          "name": "All uppercase",
          "expr": "text_profile('AEIOU 99')"
        }
      ]
    },
    {
      "id": "w08-csv-row-to-dict",
      "type": "code",
      "mode": "function",
      "fn": "parse_csv_line",
      "week": 8,
      "w": 8,
      "topicId": "w08_strings",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "construction",
      "skills": [
        "str",
        "dict",
        "types_ops"
      ],
      "hints": [
        "Split the line on the comma delimiter first.",
        "Strip spaces and newlines from each of the three fields.",
        "Convert the middle field with float() and uppercase both text fields."
      ],
      "examTag": "final",
      "title": "Parse Telemetry CSV Line",
      "story": "Telemetry packets arrive as three comma-separated fields: `sensor, value, status`.",
      "task": "Write `parse_csv_line(line)`. Strip whitespace around each field, uppercase `sensor` and `status`, convert `value` to a float, and return `{'sensor': ..., 'value': ..., 'status': ...}`.",
      "prompt": "Write `parse_csv_line(line)`. Strip whitespace around each field, uppercase `sensor` and `status`, convert `value` to a float, and return `{'sensor': ..., 'value': ..., 'status': ...}`.",
      "starter": "def parse_csv_line(line):\n    pass\n",
      "visibleExample": {
        "input": "parse_csv_line(' t1 , 22.5 , ok\\n')",
        "output": "{'sensor': 'T1', 'value': 22.5, 'status': 'OK'}"
      },
      "examples": [
        {
          "call": "parse_csv_line(' t1 , 22.5 , ok\\n')",
          "out": "{'sensor': 'T1', 'value': 22.5, 'status': 'OK'}"
        }
      ],
      "tests": [
        {
          "name": "Padded line",
          "expr": "parse_csv_line(' t1 , 22.5 , ok\\n')"
        },
        {
          "name": "Tight line",
          "expr": "parse_csv_line('P2,-4.75,WARN')"
        }
      ]
    },
    {
      "id": "w08-modify-mask-serial",
      "type": "code",
      "mode": "function",
      "fn": "mask_serial",
      "week": 8,
      "w": 8,
      "topicId": "w08_strings",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "modification",
      "skills": [
        "str",
        "for"
      ],
      "hints": [
        "Handle strings of length 4 or less right at the start.",
        "Split code into the prefix `code[:-4]` and the visible tail `code[-4:]`.",
        "In the prefix, replace only characters where ch.isdigit() is True."
      ],
      "examTag": "final",
      "title": "Modify Serial Number Masker",
      "story": "The existing masker hides EVERY character with `#`. Update it so technicians can still recognize the last 4 characters.",
      "task": "Modify `mask_serial(code)` so all characters BEFORE the last 4 are replaced by `'#'` if they are digits (keeping letters/hyphens untouched), while the last 4 characters stay completely visible. If `len(code) <= 4`, return `code` unchanged.",
      "prompt": "Modify `mask_serial(code)` so all characters BEFORE the last 4 are replaced by `'#'` if they are digits (keeping letters/hyphens untouched), while the last 4 characters stay completely visible. If `len(code) <= 4`, return `code` unchanged.",
      "starter": "def mask_serial(code):\n    # Currently masks every character — modify per specification\n    return '#' * len(code)\n",
      "visibleExample": {
        "input": "mask_serial('SN-4829-7710')",
        "output": "'SN-####-7710'"
      },
      "examples": [
        {
          "call": "mask_serial('SN-4829-7710')",
          "out": "'SN-####-7710'"
        }
      ],
      "tests": [
        {
          "name": "Standard serial",
          "expr": "mask_serial('SN-4829-7710')"
        },
        {
          "name": "Digits only",
          "expr": "mask_serial('12345678')"
        },
        {
          "name": "Short serial",
          "expr": "mask_serial('A12')"
        }
      ]
    },
    {
      "id": "w08-extract-kv-log",
      "type": "code",
      "mode": "function",
      "fn": "parse_kv_log",
      "week": 8,
      "w": 8,
      "topicId": "w08_strings",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "transfer",
      "skills": [
        "str",
        "dict"
      ],
      "hints": [
        "Split the full line on ';' first and skip blank segments.",
        "Use item.split('=', 1) so values containing '=' still work cleanly.",
        "Strip whitespace from both key and value before storing in the dictionary."
      ],
      "examTag": "final",
      "title": "Parse Key=Value Device Message",
      "story": "A PLC emits semicolon-separated pairs like `'ID=M4;RPM=1450;TEMP=62.5'`.",
      "task": "Write `parse_kv_log(line)`. Split on `';'`, ignore any empty segments, split each pair on the first `'='`, strip whitespace around key and value, and return a dictionary mapping keys to string values.",
      "prompt": "Write `parse_kv_log(line)`. Split on `';'`, ignore any empty segments, split each pair on the first `'='`, strip whitespace around key and value, and return a dictionary mapping keys to string values.",
      "starter": "def parse_kv_log(line):\n    pass\n",
      "visibleExample": {
        "input": "parse_kv_log('ID=M4; RPM=1450 ;')",
        "output": "{'ID': 'M4', 'RPM': '1450'}"
      },
      "examples": [
        {
          "call": "parse_kv_log('ID=M4; RPM=1450 ;')",
          "out": "{'ID': 'M4', 'RPM': '1450'}"
        }
      ],
      "tests": [
        {
          "name": "Trailing semicolon",
          "expr": "parse_kv_log('ID=M4; RPM=1450 ;')"
        },
        {
          "name": "Three pairs",
          "expr": "parse_kv_log('ID=M4;RPM=1450;TEMP=62.5')"
        }
      ]
    },
    {
      "id": "w08-caesar-shift",
      "type": "code",
      "mode": "function",
      "fn": "caesar_shift",
      "week": 8,
      "w": 8,
      "topicId": "w08_strings",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "construction",
      "skills": [
        "str",
        "for"
      ],
      "hints": [
        "Handle lowercase 'a'..'z' and uppercase 'A'..'Z' separately so case is preserved.",
        "Use ord(ch) - ord('a') to turn a letter into 0..25, add shift, wrap with % 26, then convert back with chr().",
        "Append non-letters unchanged and join the result list with ''.join()."
      ],
      "examTag": "final",
      "title": "Caesar Cipher Encoder",
      "story": "Course Week 8 challenge: encode short diagnostic tags by shifting alphabetic letters around the alphabet.",
      "task": "Write `caesar_shift(text, shift)`. Shift each ASCII letter (`A-Z`, `a-z`) forward by `shift` positions wrapping around 26 letters and preserving case. Leave digits, spaces, and punctuation unchanged.",
      "prompt": "Write `caesar_shift(text, shift)`. Shift each ASCII letter (`A-Z`, `a-z`) forward by `shift` positions wrapping around 26 letters and preserving case. Leave digits, spaces, and punctuation unchanged.",
      "starter": "def caesar_shift(text, shift):\n    pass\n",
      "visibleExample": {
        "input": "caesar_shift('Lab-Z9!', 2)",
        "output": "'Ncd-B9!'"
      },
      "examples": [
        {
          "call": "caesar_shift('Lab-Z9!', 2)",
          "out": "'Ncd-B9!'"
        }
      ],
      "tests": [
        {
          "name": "Wrap around Z",
          "expr": "caesar_shift('Lab-Z9!', 2)"
        },
        {
          "name": "Negative decode",
          "expr": "caesar_shift('Ncd-B9!', -2)"
        }
      ]
    },
    {
      "id": "w08-format-report-row",
      "type": "code",
      "mode": "function",
      "fn": "format_reading_row",
      "week": 8,
      "w": 8,
      "topicId": "w08_strings",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "transfer",
      "skills": [
        "str",
        "io",
        "list"
      ],
      "hints": [
        "First strip and uppercase the sensor identifier.",
        "Check `if not values:` before computing sum(values) / len(values).",
        "Use f-string alignment specifiers: `<6` left-aligns width 6, `>2` right-aligns width 2, and `6.2f` formats width 6 with 2 decimals."
      ],
      "examTag": "final",
      "title": "Aligned Sensor Summary Line",
      "story": "Engineering tables need neatly aligned columns built with f-string width and precision specifiers.",
      "task": "Write `format_reading_row(sensor, values)`. Clean and uppercase `sensor`. If `values` is non-empty, return `f\"{sid:<6} | n={len(values):>2} | avg={mean:6.2f}\"`. If `values` is empty, return `f\"{sid:<6} | n= 0 | avg=   n/a\"`.",
      "prompt": "Write `format_reading_row(sensor, values)`. Clean and uppercase `sensor`. If `values` is non-empty, return `f\"{sid:<6} | n={len(values):>2} | avg={mean:6.2f}\"`. If `values` is empty, return `f\"{sid:<6} | n= 0 | avg=   n/a\"`.",
      "starter": "def format_reading_row(sensor, values):\n    pass\n",
      "visibleExample": {
        "input": "format_reading_row(' t1 ', [20.0, 25.0])",
        "output": "'T1     | n= 2 | avg= 22.50'"
      },
      "examples": [
        {
          "call": "format_reading_row(' t1 ', [20.0, 25.0])",
          "out": "'T1     | n= 2 | avg= 22.50'"
        }
      ],
      "tests": [
        {
          "name": "Two values",
          "expr": "format_reading_row(' t1 ', [20.0, 25.0])"
        },
        {
          "name": "Empty values",
          "expr": "format_reading_row('p9', [])"
        }
      ]
    },
    {
      "id": "w09-wheel-travel",
      "type": "code",
      "mode": "function",
      "fn": "wheel_travel",
      "week": 9,
      "w": 9,
      "topicId": "w09_funcs",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "construction",
      "skills": [
        "func",
        "types_ops"
      ],
      "hints": [
        "One full turn moves the wheel by its circumference: pi * diameter_m.",
        "Multiply by turns and keep pi=3.14159 as a default parameter.",
        "Round the returned float with round(..., 2)."
      ],
      "examTag": "final",
      "title": "Wheel Distance Function",
      "story": "Convert wheel diameter and turn count into linear travel distance for a mobile robot.",
      "task": "Write `wheel_travel(diameter_m, turns, pi=3.14159)`. Return the travel distance `pi * diameter_m * turns` rounded to 2 decimal places.",
      "prompt": "Write `wheel_travel(diameter_m, turns, pi=3.14159)`. Return the travel distance `pi * diameter_m * turns` rounded to 2 decimal places.",
      "starter": "def wheel_travel(diameter_m, turns, pi=3.14159):\n    pass\n",
      "visibleExample": {
        "input": "wheel_travel(0.5, 10)",
        "output": "15.71"
      },
      "examples": [
        {
          "call": "wheel_travel(0.5, 10)",
          "out": "15.71"
        }
      ],
      "tests": [
        {
          "name": "Default pi",
          "expr": "wheel_travel(0.5, 10)"
        },
        {
          "name": "Custom pi",
          "expr": "wheel_travel(1.0, 2, pi=3.14)"
        }
      ]
    },
    {
      "id": "w09-clamp-value",
      "type": "code",
      "mode": "function",
      "fn": "clamp_value",
      "week": 9,
      "w": 9,
      "topicId": "w09_funcs",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "construction",
      "skills": [
        "func",
        "cond"
      ],
      "hints": [
        "Handle the lower limit first, then the upper limit.",
        "If x is already within [lo, hi], return x unchanged.",
        "Remember callers may omit lo and hi to use the defaults 0.0 and 100.0."
      ],
      "examTag": "final",
      "title": "Actuator Signal Clamper",
      "story": "Motor PWM commands must stay within safe minimum and maximum bounds.",
      "task": "Write `clamp_value(x, lo=0.0, hi=100.0)`. Return `lo` if `x < lo`, `hi` if `x > hi`, otherwise return `x`.",
      "prompt": "Write `clamp_value(x, lo=0.0, hi=100.0)`. Return `lo` if `x < lo`, `hi` if `x > hi`, otherwise return `x`.",
      "starter": "def clamp_value(x, lo=0.0, hi=100.0):\n    pass\n",
      "visibleExample": {
        "input": "clamp_value(125.0)",
        "output": "100.0"
      },
      "examples": [
        {
          "call": "clamp_value(125.0)",
          "out": "100.0"
        }
      ],
      "tests": [
        {
          "name": "Above default max",
          "expr": "clamp_value(125.0)"
        },
        {
          "name": "Below default min",
          "expr": "clamp_value(-12.5)"
        },
        {
          "name": "Inside range",
          "expr": "clamp_value(42.5)"
        }
      ]
    },
    {
      "id": "w09-is-prime-fn",
      "type": "code",
      "mode": "function",
      "fn": "is_prime",
      "week": 9,
      "w": 9,
      "topicId": "w09_funcs",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "construction",
      "skills": [
        "func",
        "while",
        "cond"
      ],
      "hints": [
        "Numbers less than 2 (including 0, 1, and negatives) are not prime.",
        "Test candidate divisors d starting at 2 up to sqrt(n) (i.e., while d * d <= n).",
        "Return False immediately if n % d == 0; return True only after the loop finishes."
      ],
      "examTag": "final",
      "title": "Prime Predicate Helper",
      "story": "Build a reusable Boolean function to test whether a sampling interval is prime.",
      "task": "Write `is_prime(n)`. Return `True` if integer `n` is a prime number (`n >= 2` with no divisors other than 1 and itself), otherwise return `False`.",
      "prompt": "Write `is_prime(n)`. Return `True` if integer `n` is a prime number (`n >= 2` with no divisors other than 1 and itself), otherwise return `False`.",
      "starter": "def is_prime(n):\n    pass\n",
      "visibleExample": {
        "input": "is_prime(17)",
        "output": "True"
      },
      "examples": [
        {
          "call": "is_prime(17)",
          "out": "True"
        },
        {
          "call": "is_prime(1)",
          "out": "False"
        }
      ],
      "tests": [
        {
          "name": "Prime 17",
          "expr": "is_prime(17)"
        },
        {
          "name": "One is not prime",
          "expr": "is_prime(1)"
        },
        {
          "name": "Smallest prime 2",
          "expr": "is_prime(2)"
        }
      ]
    },
    {
      "id": "w09-modify-pressure-drop",
      "type": "code",
      "mode": "function",
      "fn": "pressure_drop",
      "week": 9,
      "w": 9,
      "topicId": "w09_funcs",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "modification",
      "skills": [
        "func",
        "types_ops"
      ],
      "hints": [
        "Move factor and density from local assignments into the def parameter list with default values.",
        "Keep length and velocity as the first two required parameters.",
        "Do not overwrite factor or density inside the body."
      ],
      "examTag": "final",
      "title": "Adapt Pipe Pressure-Drop Formula",
      "story": "The starter function hardcodes water density (`1000.0`) and friction factor (`0.02`). Make them optional keyword parameters!",
      "task": "Modify `pressure_drop(length, velocity, factor=0.02, density=1000.0)` so callers can override `factor` or `density` by position or keyword, returning `round(factor * length * density * (velocity ** 2) / 2, 2)`.",
      "prompt": "Modify `pressure_drop(length, velocity, factor=0.02, density=1000.0)` so callers can override `factor` or `density` by position or keyword, returning `round(factor * length * density * (velocity ** 2) / 2, 2)`.",
      "starter": "def pressure_drop(length, velocity):\n    factor = 0.02\n    density = 1000.0\n    return round(factor * length * density * (velocity ** 2) / 2, 2)\n",
      "visibleExample": {
        "input": "pressure_drop(10, 2.0, density=800.0)",
        "output": "320.0"
      },
      "examples": [
        {
          "call": "pressure_drop(10, 2.0, density=800.0)",
          "out": "320.0"
        }
      ],
      "tests": [
        {
          "name": "Default water",
          "expr": "pressure_drop(10, 2.0)"
        },
        {
          "name": "Oil density override",
          "expr": "pressure_drop(10, 2.0, density=800.0)"
        }
      ]
    },
    {
      "id": "w09-list-stats-tuple",
      "type": "code",
      "mode": "function",
      "fn": "basic_stats",
      "week": 9,
      "w": 9,
      "topicId": "w09_funcs",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "construction",
      "skills": [
        "func",
        "list",
        "tuple"
      ],
      "hints": [
        "Guard the empty list case first so min(), max(), and division never fail.",
        "Use built-ins len(), min(), max(), and sum().",
        "Round the mean to 2 decimal places and return all four values as a tuple."
      ],
      "examTag": "final",
      "title": "Return Summary Tuple",
      "story": "A diagnostics screen needs count, minimum, maximum, and average from one function call.",
      "task": "Write `basic_stats(nums)`. Return a 4-tuple `(count, smallest, largest, mean)` where `mean` is rounded to 2 decimals. If `nums` is empty, return `(0, None, None, None)`.",
      "prompt": "Write `basic_stats(nums)`. Return a 4-tuple `(count, smallest, largest, mean)` where `mean` is rounded to 2 decimals. If `nums` is empty, return `(0, None, None, None)`.",
      "starter": "def basic_stats(nums):\n    pass\n",
      "visibleExample": {
        "input": "basic_stats([10, 14, 18])",
        "output": "(3, 10, 18, 14.0)"
      },
      "examples": [
        {
          "call": "basic_stats([10, 14, 18])",
          "out": "(3, 10, 18, 14.0)"
        }
      ],
      "tests": [
        {
          "name": "Three numbers",
          "expr": "basic_stats([10, 14, 18])"
        },
        {
          "name": "Empty list",
          "expr": "basic_stats([])"
        }
      ]
    },
    {
      "id": "w09-filter-threshold",
      "type": "code",
      "mode": "function",
      "fn": "readings_above",
      "week": 9,
      "w": 9,
      "topicId": "w09_funcs",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "transfer",
      "skills": [
        "func",
        "list",
        "cond"
      ],
      "hints": [
        "Check the Boolean flag `inclusive` to pick between `>=` and `>`.",
        "Build and return a new list without mutating `vals`.",
        "Remember the default limit is 50.0 and default inclusive is False."
      ],
      "examTag": "final",
      "title": "Configurable Alert Filter",
      "story": "Some safety standards flag values strictly above a limit, while others flag values greater than or equal to the limit.",
      "task": "Write `readings_above(vals, limit=50.0, inclusive=False)`. Return a new list containing values `>= limit` when `inclusive` is True, or strictly `> limit` when `inclusive` is False.",
      "prompt": "Write `readings_above(vals, limit=50.0, inclusive=False)`. Return a new list containing values `>= limit` when `inclusive` is True, or strictly `> limit` when `inclusive` is False.",
      "starter": "def readings_above(vals, limit=50.0, inclusive=False):\n    pass\n",
      "visibleExample": {
        "input": "readings_above([40, 50, 65], inclusive=True)",
        "output": "[50, 65]"
      },
      "examples": [
        {
          "call": "readings_above([40, 50, 65], inclusive=True)",
          "out": "[50, 65]"
        }
      ],
      "tests": [
        {
          "name": "Default strict",
          "expr": "readings_above([40, 50, 65])"
        },
        {
          "name": "Inclusive flag",
          "expr": "readings_above([40, 50, 65], inclusive=True)"
        }
      ]
    },
    {
      "id": "w09-factorial-safe",
      "type": "code",
      "mode": "function",
      "fn": "factorial",
      "week": 9,
      "w": 9,
      "topicId": "w09_funcs",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "construction",
      "skills": [
        "func",
        "for"
      ],
      "hints": [
        "Return None immediately when n < 0.",
        "Initialize the product accumulator to 1 (not 0!).",
        "Multiply by every integer from 2 up to n inclusive (remember range(2, n + 1))."
      ],
      "examTag": "final",
      "title": "Guarded Factorial Function",
      "story": "Combinatorial reliability calculations require `n!` with safe handling of zero and invalid negative inputs.",
      "task": "Write `factorial(n)`. Return `None` if `n < 0`. Otherwise return `n!` (`0! == 1`) computed iteratively with a loop.",
      "prompt": "Write `factorial(n)`. Return `None` if `n < 0`. Otherwise return `n!` (`0! == 1`) computed iteratively with a loop.",
      "starter": "def factorial(n):\n    pass\n",
      "visibleExample": {
        "input": "factorial(5)",
        "output": "120"
      },
      "examples": [
        {
          "call": "factorial(5)",
          "out": "120"
        },
        {
          "call": "factorial(0)",
          "out": "1"
        }
      ],
      "tests": [
        {
          "name": "5!",
          "expr": "factorial(5)"
        },
        {
          "name": "0!",
          "expr": "factorial(0)"
        },
        {
          "name": "Negative",
          "expr": "factorial(-3)"
        }
      ]
    },
    {
      "id": "w09-mini-calc",
      "type": "code",
      "mode": "function",
      "fn": "evaluate_op",
      "week": 9,
      "w": 9,
      "topicId": "w09_funcs",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "integration",
      "skills": [
        "func",
        "cond"
      ],
      "hints": [
        "Check each supported operator string with if/elif branches.",
        "Inside the '/' branch, check `b == 0` BEFORE dividing.",
        "Fall back to `return None` for any unknown operator string."
      ],
      "examTag": "final",
      "title": "Modular Mini Calculator",
      "story": "Week 9 capstone: implement a clean arithmetic dispatcher function that never crashes on zero division or unknown operators.",
      "task": "Write `evaluate_op(a, b, op='+')`. Support `'+'`, `'-'`, `'*'`, and `'/'` (float division). Return `None` if `op == '/'` and `b == 0`, or if `op` is unrecognized.",
      "prompt": "Write `evaluate_op(a, b, op='+')`. Support `'+'`, `'-'`, `'*'`, and `'/'` (float division). Return `None` if `op == '/'` and `b == 0`, or if `op` is unrecognized.",
      "starter": "def evaluate_op(a, b, op='+'):\n    pass\n",
      "visibleExample": {
        "input": "evaluate_op(10, 4, '/')",
        "output": "2.5"
      },
      "examples": [
        {
          "call": "evaluate_op(10, 4, '/')",
          "out": "2.5"
        }
      ],
      "tests": [
        {
          "name": "Default add",
          "expr": "evaluate_op(7, 3)"
        },
        {
          "name": "Divide",
          "expr": "evaluate_op(10, 4, '/')"
        },
        {
          "name": "Divide by zero",
          "expr": "evaluate_op(10, 0, '/')"
        }
      ]
    },
    {
      "id": "w10-temp-library",
      "type": "code",
      "mode": "function",
      "fn": "convert_temp",
      "week": 10,
      "w": 10,
      "topicId": "w10_scope",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "construction",
      "skills": [
        "scope",
        "func"
      ],
      "hints": [
        "Implement c_to_f and f_to_c first, each rounding to 2 decimals.",
        "In convert_temp, normalize to_unit with .strip().upper().",
        "Dispatch to c_to_f(val) or f_to_c(val), and return None for unsupported units."
      ],
      "examTag": "final",
      "title": "Temperature Conversion Mini-Library",
      "story": "Build two small conversion helpers and compose them inside a unified converter.",
      "task": "Write three functions: `c_to_f(c)` returning `round(c * 9 / 5 + 32, 2)`, `f_to_c(f)` returning `round((f - 32) * 5 / 9, 2)`, and `convert_temp(val, to_unit='F')` that calls the right helper for `'F'` or `'C'` (case-insensitive) and returns `None` otherwise.",
      "prompt": "Write three functions: `c_to_f(c)` returning `round(c * 9 / 5 + 32, 2)`, `f_to_c(f)` returning `round((f - 32) * 5 / 9, 2)`, and `convert_temp(val, to_unit='F')` that calls the right helper for `'F'` or `'C'` (case-insensitive) and returns `None` otherwise.",
      "starter": "def c_to_f(c):\n    pass\n\ndef f_to_c(f):\n    pass\n\ndef convert_temp(val, to_unit='F'):\n    pass\n",
      "visibleExample": {
        "input": "convert_temp(100, 'F')",
        "output": "212.0"
      },
      "examples": [
        {
          "call": "convert_temp(100, 'F')",
          "out": "212.0"
        }
      ],
      "tests": [
        {
          "name": "100C to F",
          "expr": "convert_temp(100, 'F')"
        },
        {
          "name": "32F to C",
          "expr": "convert_temp(32, 'c')"
        },
        {
          "name": "Direct helper",
          "expr": "(c_to_f(0), f_to_c(212))"
        }
      ]
    },
    {
      "id": "w10-pure-counter",
      "type": "code",
      "mode": "function",
      "fn": "next_batch",
      "week": 10,
      "w": 10,
      "topicId": "w10_scope",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "modification",
      "skills": [
        "scope",
        "func"
      ],
      "hints": [
        "Remove the global variable and accept `current_count` as the first parameter.",
        "Clamp negative `added` values to 0 before adding.",
        "Return the new count directly so two independent lines never interfere."
      ],
      "examTag": "final",
      "title": "Eliminate Shared Global State",
      "story": "The starter uses a global `total_parts` variable, so tracking two factory lines at once corrupts both counts!",
      "task": "Refactor `next_batch(current_count, added)` into a pure function with ZERO global variables that returns `current_count + added` (never modifying any outer variable, and treating negative `added` as 0).",
      "prompt": "Refactor `next_batch(current_count, added)` into a pure function with ZERO global variables that returns `current_count + added` (never modifying any outer variable, and treating negative `added` as 0).",
      "starter": "total_parts = 0\n\ndef next_batch(added):\n    global total_parts\n    total_parts += added\n    return total_parts\n",
      "visibleExample": {
        "input": "next_batch(10, 5)",
        "output": "15"
      },
      "examples": [
        {
          "call": "next_batch(10, 5)",
          "out": "15"
        }
      ],
      "tests": [
        {
          "name": "Normal add",
          "expr": "next_batch(10, 5)"
        },
        {
          "name": "Negative ignored",
          "expr": "next_batch(10, -4)"
        }
      ]
    },
    {
      "id": "w10-compose-normalize",
      "type": "code",
      "mode": "function",
      "fn": "parse_temp_c",
      "week": 10,
      "w": 10,
      "topicId": "w10_scope",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "construction",
      "skills": [
        "scope",
        "func",
        "str"
      ],
      "hints": [
        "In split_temp(raw), strip and uppercase first; the last char s[-1] is the unit and s[:-1] is the numeric text.",
        "Unpack val, unit = split_temp(raw) inside parse_temp_c(raw).",
        "Convert to Celsius only when unit == 'F', and round to 2 decimals."
      ],
      "examTag": "final",
      "title": "Compose Unit-Parsing Helpers",
      "story": "Mixed lab sensors report strings like `'25C'` or `'77F'`. Compose two helpers to normalize everything to Celsius.",
      "task": "Write `split_temp(raw)` returning `(float_val, unit_upper)` from a string ending in `'C'` or `'F'` (ignoring surrounding spaces), and `parse_temp_c(raw)` that calls `split_temp(raw)` and returns the Celsius float rounded to 2 decimals.",
      "prompt": "Write `split_temp(raw)` returning `(float_val, unit_upper)` from a string ending in `'C'` or `'F'` (ignoring surrounding spaces), and `parse_temp_c(raw)` that calls `split_temp(raw)` and returns the Celsius float rounded to 2 decimals.",
      "starter": "def split_temp(raw):\n    pass\n\ndef parse_temp_c(raw):\n    pass\n",
      "visibleExample": {
        "input": "parse_temp_c(' 77 f ')",
        "output": "25.0"
      },
      "examples": [
        {
          "call": "parse_temp_c(' 77 f ')",
          "out": "25.0"
        }
      ],
      "tests": [
        {
          "name": "Fahrenheit string",
          "expr": "parse_temp_c(' 77 f ')"
        },
        {
          "name": "Celsius string",
          "expr": "parse_temp_c('22.5C')"
        },
        {
          "name": "Helper output",
          "expr": "split_temp(' -40 c ')"
        }
      ]
    },
    {
      "id": "w10-sensor-library-stats",
      "type": "code",
      "mode": "function",
      "fn": "sensor_card",
      "week": 10,
      "w": 10,
      "topicId": "w10_scope",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "transfer",
      "skills": [
        "scope",
        "func",
        "list",
        "dict"
      ],
      "hints": [
        "Guard empty lists in both mean_of and spread_of by returning None.",
        "Call mean_of(vals) and spread_of(vals) from sensor_card(name, vals).",
        "Only call round(..., 2) when the helper did not return None."
      ],
      "examTag": "final",
      "title": "Reusable Statistics Mini-Library",
      "story": "Use the same two statistical helpers across multiple sensors without duplicating formulas.",
      "task": "Write `mean_of(vals)`, `spread_of(vals)` (returning `max - min`), and `sensor_card(name, vals)` calling both helpers to return `{'name': name, 'mean': round(mean_of(vals), 2), 'spread': round(spread_of(vals), 2)}` (use `None` for mean/spread when `vals` is empty).",
      "prompt": "Write `mean_of(vals)`, `spread_of(vals)` (returning `max - min`), and `sensor_card(name, vals)` calling both helpers to return `{'name': name, 'mean': round(mean_of(vals), 2), 'spread': round(spread_of(vals), 2)}` (use `None` for mean/spread when `vals` is empty).",
      "starter": "def mean_of(vals):\n    pass\n\ndef spread_of(vals):\n    pass\n\ndef sensor_card(name, vals):\n    pass\n",
      "visibleExample": {
        "input": "sensor_card('T1', [20, 23, 26])",
        "output": "{'name': 'T1', 'mean': 23.0, 'spread': 6}"
      },
      "examples": [
        {
          "call": "sensor_card('T1', [20, 23, 26])",
          "out": "{'name': 'T1', 'mean': 23.0, 'spread': 6}"
        }
      ],
      "tests": [
        {
          "name": "Normal card",
          "expr": "sensor_card('T1', [20.0, 23.0, 26.0])"
        },
        {
          "name": "Empty sensor",
          "expr": "sensor_card('T2', [])"
        },
        {
          "name": "Helpers directly",
          "expr": "(mean_of([2.0, 4.0]), spread_of([-5.0, 5.0]))"
        }
      ]
    },
    {
      "id": "w10-modify-refactor-pipeline",
      "type": "code",
      "mode": "function",
      "fn": "process_voltages",
      "week": 10,
      "w": 10,
      "topicId": "w10_scope",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "modification",
      "skills": [
        "scope",
        "func",
        "list"
      ],
      "hints": [
        "Extract the multiplication step into apply_gain(v, gain).",
        "Extract the [0.0, hi] clamping step into clip_voltage(v, hi).",
        "Have process_voltages call both helpers in sequence and round each output to 2 decimals."
      ],
      "examTag": "final",
      "title": "Refactor Inline Voltage Script",
      "story": "The starter computes amplified, clipped voltages inline. Refactor it cleanly into reusable helpers!",
      "task": "Define `apply_gain(v, gain)`, `clip_voltage(v, hi)`, and `process_voltages(raw, gain=1.0, hi=5.0)`. `clip_voltage` clamps to `[0.0, hi]`. `process_voltages` applies `apply_gain` then `clip_voltage` to each value in `raw`, rounding each result to 2 decimals.",
      "prompt": "Define `apply_gain(v, gain)`, `clip_voltage(v, hi)`, and `process_voltages(raw, gain=1.0, hi=5.0)`. `clip_voltage` clamps to `[0.0, hi]`. `process_voltages` applies `apply_gain` then `clip_voltage` to each value in `raw`, rounding each result to 2 decimals.",
      "starter": "# Refactor this inline logic into apply_gain, clip_voltage, and process_voltages\ndef process_voltages(raw, gain=1.0, hi=5.0):\n    out = []\n    for v in raw:\n        x = v * gain\n        if x < 0.0: x = 0.0\n        if x > hi: x = hi\n        out.append(round(x, 2))\n    return out\n",
      "visibleExample": {
        "input": "process_voltages([-1.0, 2.0, 4.0], gain=1.5, hi=5.0)",
        "output": "[0.0, 3.0, 5.0]"
      },
      "examples": [
        {
          "call": "process_voltages([-1.0, 2.0, 4.0], gain=1.5, hi=5.0)",
          "out": "[0.0, 3.0, 5.0]"
        }
      ],
      "tests": [
        {
          "name": "Full pipeline",
          "expr": "process_voltages([-1.0, 2.0, 4.0], gain=1.5, hi=5.0)"
        },
        {
          "name": "apply_gain directly",
          "expr": "apply_gain(2.5, 2.0)"
        },
        {
          "name": "clip_voltage directly",
          "expr": "(clip_voltage(-3, 5.0), clip_voltage(7, 5.0))"
        }
      ]
    },
    {
      "id": "w10-validator-library",
      "type": "code",
      "mode": "function",
      "fn": "check_entry",
      "week": 10,
      "w": 10,
      "topicId": "w10_scope",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "construction",
      "skills": [
        "scope",
        "func",
        "str",
        "cond"
      ],
      "hints": [
        "In is_valid_id, strip whitespace first and check `2 <= len(s) <= 8` before indexing `s[0]`.",
        "Use `s[0].isalpha()` and `s.isalnum()` to verify the identifier format.",
        "In check_entry, call is_valid_id first, then is_valid_val, returning a (bool, reason) tuple."
      ],
      "examTag": "final",
      "title": "Composed Validator Mini-Library",
      "story": "Verify incoming device IDs and numeric limits using dedicated validation helpers.",
      "task": "Write `is_valid_id(sid)` (True iff stripped `sid` starts with a letter, has length 2..8, and contains only alphanumeric chars), `is_valid_val(v, lo, hi)` (True iff `lo <= v <= hi`), and `check_entry(sid, v, lo=0.0, hi=100.0)` returning `(True, 'ok')` or `(False, 'bad_id')` / `(False, 'bad_value')` (check ID first).",
      "prompt": "Write `is_valid_id(sid)` (True iff stripped `sid` starts with a letter, has length 2..8, and contains only alphanumeric chars), `is_valid_val(v, lo, hi)` (True iff `lo <= v <= hi`), and `check_entry(sid, v, lo=0.0, hi=100.0)` returning `(True, 'ok')` or `(False, 'bad_id')` / `(False, 'bad_value')` (check ID first).",
      "starter": "def is_valid_id(sid):\n    pass\n\ndef is_valid_val(v, lo, hi):\n    pass\n\ndef check_entry(sid, v, lo=0.0, hi=100.0):\n    pass\n",
      "visibleExample": {
        "input": "check_entry('T10', 45.0)",
        "output": "(True, 'ok')"
      },
      "examples": [
        {
          "call": "check_entry('T10', 45.0)",
          "out": "(True, 'ok')"
        }
      ],
      "tests": [
        {
          "name": "Valid entry",
          "expr": "check_entry('T10', 45.0)"
        },
        {
          "name": "Starts with digit",
          "expr": "check_entry('1T', 45.0)"
        },
        {
          "name": "Out of range",
          "expr": "check_entry('P2', 120.0)"
        }
      ]
    },
    {
      "id": "w10-physics-toolkit",
      "type": "code",
      "mode": "function",
      "fn": "mechanical_summary",
      "week": 10,
      "w": 10,
      "topicId": "w10_scope",
      "difficulty": "stretch",
      "diff": 4,
      "cognitive": "integration",
      "skills": [
        "scope",
        "func",
        "dict"
      ],
      "hints": [
        "Keep full floating-point precision inside kinetic_energy and potential_energy; round in mechanical_summary.",
        "Remember to pass `g` through from mechanical_summary to potential_energy(m, h, g).",
        "Guard `m < 0 or h < 0` at the top of mechanical_summary."
      ],
      "examTag": "final",
      "title": "Mechanical Energy Mini-Library",
      "story": "Week 10 challenge: assemble a self-contained physics helper library for lab dynamics analysis.",
      "task": "Write `kinetic_energy(m, v)` (`0.5 * m * v**2`), `potential_energy(m, h, g=9.81)` (`m * g * h`), and `mechanical_summary(m, v, h, g=9.81)` calling both helpers to return `{'ke': round(ke, 2), 'pe': round(pe, 2), 'total': round(ke + pe, 2)}`. If `m < 0` or `h < 0`, `mechanical_summary` returns `None`.",
      "prompt": "Write `kinetic_energy(m, v)` (`0.5 * m * v**2`), `potential_energy(m, h, g=9.81)` (`m * g * h`), and `mechanical_summary(m, v, h, g=9.81)` calling both helpers to return `{'ke': round(ke, 2), 'pe': round(pe, 2), 'total': round(ke + pe, 2)}`. If `m < 0` or `h < 0`, `mechanical_summary` returns `None`.",
      "starter": "def kinetic_energy(m, v):\n    pass\n\ndef potential_energy(m, h, g=9.81):\n    pass\n\ndef mechanical_summary(m, v, h, g=9.81):\n    pass\n",
      "visibleExample": {
        "input": "mechanical_summary(2.0, 4.0, 5.0, g=10.0)",
        "output": "{'ke': 16.0, 'pe': 100.0, 'total': 116.0}"
      },
      "examples": [
        {
          "call": "mechanical_summary(2.0, 4.0, 5.0, g=10.0)",
          "out": "{'ke': 16.0, 'pe': 100.0, 'total': 116.0}"
        }
      ],
      "tests": [
        {
          "name": "g=10 test",
          "expr": "mechanical_summary(2.0, 4.0, 5.0, g=10.0)"
        },
        {
          "name": "Default Earth g",
          "expr": "mechanical_summary(1.0, 2.0, 10.0)"
        },
        {
          "name": "Invalid negative mass",
          "expr": "mechanical_summary(-1.0, 2.0, 5.0)"
        }
      ]
    },
    {
      "id": "w11-safe-int-parse",
      "type": "code",
      "mode": "function",
      "fn": "safe_int",
      "week": 11,
      "w": 11,
      "topicId": "w11_errors",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "construction",
      "skills": [
        "exceptions",
        "func"
      ],
      "hints": [
        "Check `isinstance(value, bool)` first because `bool` is a subclass of `int` in Python.",
        "Wrap `int(value)` inside `try / except (ValueError, TypeError):`.",
        "Return `default` when conversion fails."
      ],
      "examTag": "final",
      "title": "Safe Integer Converter",
      "story": "Convert raw keypad entries to integers without crashing on typos or `None`.",
      "task": "Write `safe_int(value, default=None)`. Return `int(value)` if conversion succeeds (rejecting booleans by returning `default`), or `default` on `ValueError` / `TypeError`.",
      "prompt": "Write `safe_int(value, default=None)`. Return `int(value)` if conversion succeeds (rejecting booleans by returning `default`), or `default` on `ValueError` / `TypeError`.",
      "starter": "def safe_int(value, default=None):\n    pass\n",
      "visibleExample": {
        "input": "safe_int('42'), safe_int('abc', -1)",
        "output": "(42, -1)"
      },
      "examples": [
        {
          "call": "safe_int('abc', -1)",
          "out": "-1"
        }
      ],
      "tests": [
        {
          "name": "Numeric string",
          "expr": "safe_int('42')"
        },
        {
          "name": "Bad string with default",
          "expr": "safe_int('abc', -1)"
        },
        {
          "name": "None input",
          "expr": "safe_int(None, 0)"
        }
      ]
    },
    {
      "id": "w11-safe-list-get",
      "type": "code",
      "mode": "function",
      "fn": "safe_at",
      "week": 11,
      "w": 11,
      "topicId": "w11_errors",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "construction",
      "skills": [
        "exceptions",
        "list"
      ],
      "hints": [
        "Attempt `items[idx]` inside a `try:` block.",
        "Catch both `IndexError` (out of bounds) and `TypeError` (non-integer index like `'a'`).",
        "Return `default` inside the `except` block."
      ],
      "examTag": "final",
      "title": "Safe Indexed Lookup",
      "story": "Prevent out-of-range channel lookups from crashing the telemetry viewer.",
      "task": "Write `safe_at(items, idx, default=None)`. Return `items[idx]` when valid, or `default` if `idx` causes an `IndexError` or `TypeError`.",
      "prompt": "Write `safe_at(items, idx, default=None)`. Return `items[idx]` when valid, or `default` if `idx` causes an `IndexError` or `TypeError`.",
      "starter": "def safe_at(items, idx, default=None):\n    pass\n",
      "visibleExample": {
        "input": "safe_at([10, 20], 5, -1)",
        "output": "-1"
      },
      "examples": [
        {
          "call": "safe_at([10, 20], 5, -1)",
          "out": "-1"
        }
      ],
      "tests": [
        {
          "name": "Valid index",
          "expr": "safe_at([10, 20, 30], 1)"
        },
        {
          "name": "Out of bounds",
          "expr": "safe_at([10, 20], 5, -1)"
        },
        {
          "name": "Bad index type",
          "expr": "safe_at([10, 20], 'x', 0)"
        }
      ]
    },
    {
      "id": "w11-robust-average",
      "type": "code",
      "mode": "function",
      "fn": "robust_mean",
      "week": 11,
      "w": 11,
      "topicId": "w11_errors",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "construction",
      "skills": [
        "exceptions",
        "list",
        "for"
      ],
      "hints": [
        "Collect successfully converted floats in a separate list `nums`.",
        "Skip booleans and catch `(ValueError, TypeError)` on bad items.",
        "Check `if not nums: return None` before dividing."
      ],
      "examTag": "final",
      "title": "Robust Average Over Dirty Data",
      "story": "Compute the average of mixed raw sensor strings without crashing on corrupt entries or empty sets.",
      "task": "Write `robust_mean(raw_items)`. Convert each element with `float()` inside `try/except (ValueError, TypeError)` (skipping booleans too). Return the mean of valid numbers rounded to 2 decimals, or `None` if no valid numbers exist.",
      "prompt": "Write `robust_mean(raw_items)`. Convert each element with `float()` inside `try/except (ValueError, TypeError)` (skipping booleans too). Return the mean of valid numbers rounded to 2 decimals, or `None` if no valid numbers exist.",
      "starter": "def robust_mean(raw_items):\n    pass\n",
      "visibleExample": {
        "input": "robust_mean(['10', 'bad', 20, None])",
        "output": "15.0"
      },
      "examples": [
        {
          "call": "robust_mean(['10', 'bad', 20, None])",
          "out": "15.0"
        }
      ],
      "tests": [
        {
          "name": "Mixed batch",
          "expr": "robust_mean(['10', 'bad', 20, None])"
        },
        {
          "name": "All corrupt",
          "expr": "robust_mean(['N/A', '', None])"
        },
        {
          "name": "Empty list",
          "expr": "robust_mean([])"
        }
      ]
    },
    {
      "id": "w11-modify-divide-guard",
      "type": "code",
      "mode": "function",
      "fn": "safe_ratio_str",
      "week": 11,
      "w": 11,
      "topicId": "w11_errors",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "modification",
      "skills": [
        "exceptions",
        "func",
        "tuple"
      ],
      "hints": [
        "Keep the existing `except ZeroDivisionError:` handler.",
        "Add a second `except` clause catching `(ValueError, TypeError)`.",
        "Return `(False, 'number')` from the new handler."
      ],
      "examTag": "final",
      "title": "Upgrade Ratio Error Handler",
      "story": "The starter handles division by zero, but crashes if either input string is non-numeric or `None`.",
      "task": "Modify `safe_ratio_str(a_str, b_str)` to return `(True, round(a / b, 3))` on success, `(False, 'zero')` on division by zero, and `(False, 'number')` on `ValueError` or `TypeError`.",
      "prompt": "Modify `safe_ratio_str(a_str, b_str)` to return `(True, round(a / b, 3))` on success, `(False, 'zero')` on division by zero, and `(False, 'number')` on `ValueError` or `TypeError`.",
      "starter": "def safe_ratio_str(a_str, b_str):\n    try:\n        a = float(a_str)\n        b = float(b_str)\n        return (True, round(a / b, 3))\n    except ZeroDivisionError:\n        return (False, 'zero')\n",
      "visibleExample": {
        "input": "safe_ratio_str('10', 'abc')",
        "output": "(False, 'number')"
      },
      "examples": [
        {
          "call": "safe_ratio_str('10', 'abc')",
          "out": "(False, 'number')"
        }
      ],
      "tests": [
        {
          "name": "Valid division",
          "expr": "safe_ratio_str('10', '4')"
        },
        {
          "name": "Bad string",
          "expr": "safe_ratio_str('10', 'abc')"
        },
        {
          "name": "Zero denom",
          "expr": "safe_ratio_str('10', '0')"
        }
      ]
    },
    {
      "id": "w11-validate-raise-voltage",
      "type": "code",
      "mode": "function",
      "fn": "check_voltage",
      "week": 11,
      "w": 11,
      "topicId": "w11_errors",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "construction",
      "skills": [
        "exceptions",
        "func"
      ],
      "hints": [
        "Check `isinstance(v, bool)` BEFORE or alongside `not isinstance(v, (int, float))`.",
        "Use `raise TypeError(...)` for non-numeric inputs and `raise ValueError(...)` for out-of-range numbers.",
        "Return `float(v)` when both checks pass, and leave probe_voltage unchanged."
      ],
      "examTag": "final",
      "title": "Defensive Raise Validator",
      "story": "Power-supply firmware must reject wrong types with `TypeError` and out-of-spec voltages with `ValueError`.",
      "task": "Complete `check_voltage(v)` (keep `probe_voltage` unchanged). Raise `TypeError` if `v` is not an `int` or `float` (or if `v` is a `bool`). Raise `ValueError` if `v < 0.0` or `v > 24.0`. Otherwise return `float(v)`.",
      "prompt": "Complete `check_voltage(v)` (keep `probe_voltage` unchanged). Raise `TypeError` if `v` is not an `int` or `float` (or if `v` is a `bool`). Raise `ValueError` if `v < 0.0` or `v > 24.0`. Otherwise return `float(v)`.",
      "starter": "def check_voltage(v):\n    pass\n\ndef probe_voltage(v):\n    try:\n        return ('ok', check_voltage(v))\n    except TypeError:\n        return ('TypeError', None)\n    except ValueError:\n        return ('ValueError', None)\n",
      "visibleExample": {
        "input": "probe_voltage(12), probe_voltage(-5)",
        "output": "(('ok', 12.0), ('ValueError', None))"
      },
      "examples": [
        {
          "call": "probe_voltage(12)",
          "out": "('ok', 12.0)"
        },
        {
          "call": "probe_voltage(-5)",
          "out": "('ValueError', None)"
        }
      ],
      "tests": [
        {
          "name": "Valid 12V",
          "expr": "check_voltage(12)"
        },
        {
          "name": "Out of range high",
          "expr": "probe_voltage(30.0)"
        },
        {
          "name": "Wrong type string",
          "expr": "probe_voltage('12V')"
        }
      ]
    },
    {
      "id": "w11-retry-input-program",
      "type": "code",
      "mode": "program",
      "fn": null,
      "week": 11,
      "w": 11,
      "topicId": "w11_errors",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "transfer",
      "skills": [
        "exceptions",
        "while",
        "io"
      ],
      "hints": [
        "Use a `while True:` loop that reads one line with `input()` per iteration.",
        "Convert the input inside `try / except ValueError:`, incrementing `bad` on failure.",
        "Only print and `break` when `1 <= n <= 100`; otherwise also increment `bad`."
      ],
      "examTag": "final",
      "title": "Validated Input Retry Loop",
      "story": "An operator console keeps prompting until the technician enters an integer percentage from 1 to 100 inclusive.",
      "task": "Read lines with `input()` in a loop until a valid integer `1 <= n <= 100` is entered. Count every invalid line (non-integer or out of range) in `bad`. When a valid integer is read, print `ACCEPTED <n> AFTER <bad>` and stop.",
      "prompt": "Read lines with `input()` in a loop until a valid integer `1 <= n <= 100` is entered. Count every invalid line (non-integer or out of range) in `bad`. When a valid integer is read, print `ACCEPTED <n> AFTER <bad>` and stop.",
      "starter": "# Read with input() until an integer in 1..100 is entered\n",
      "visibleExample": {
        "input": "abc\\n150\\n75\\n",
        "output": "ACCEPTED 75 AFTER 2"
      },
      "examples": [
        {
          "input": "abc\\n150\\n75",
          "output": "ACCEPTED 75 AFTER 2"
        }
      ],
      "tests": [
        {
          "name": "Two bad tries",
          "stdin": "abc\n150\n75\n"
        },
        {
          "name": "First try valid",
          "stdin": "1\n"
        }
      ]
    },
    {
      "id": "w11-batch-error-ledger",
      "type": "code",
      "mode": "function",
      "fn": "parse_pairs",
      "week": 11,
      "w": 11,
      "topicId": "w11_errors",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "integration",
      "skills": [
        "exceptions",
        "dict",
        "list"
      ],
      "hints": [
        "Use separate `except` clauses for `(ValueError, TypeError)` and `ZeroDivisionError`.",
        "Append to `results` inside an `else:` block (or after division succeeds).",
        "Return a dict with keys `'results'`, `'value_errors'`, and `'zero_errors'`."
      ],
      "examTag": "final",
      "title": "Categorized Batch Error Ledger",
      "story": "Divide a batch of raw `(num_str, den_str)` pairs while counting each failure category separately.",
      "task": "Write `parse_pairs(pairs)`. For each `(a, b)` in `pairs`, compute `round(float(a) / float(b), 2)` inside `try/except`. Return `{'results': [...], 'value_errors': v_cnt, 'zero_errors': z_cnt}`.",
      "prompt": "Write `parse_pairs(pairs)`. For each `(a, b)` in `pairs`, compute `round(float(a) / float(b), 2)` inside `try/except`. Return `{'results': [...], 'value_errors': v_cnt, 'zero_errors': z_cnt}`.",
      "starter": "def parse_pairs(pairs):\n    pass\n",
      "visibleExample": {
        "input": "parse_pairs([('10','2'), ('x','3'), ('5','0')])",
        "output": "{'results': [5.0], 'value_errors': 1, 'zero_errors': 1}"
      },
      "examples": [
        {
          "call": "parse_pairs([('10','2'), ('x','3'), ('5','0')])",
          "out": "{'results': [5.0], 'value_errors': 1, 'zero_errors': 1}"
        }
      ],
      "tests": [
        {
          "name": "Mixed batch",
          "expr": "parse_pairs([('10', '2'), ('x', '3'), ('5', '0')])"
        },
        {
          "name": "All valid",
          "expr": "parse_pairs([('9', '4'), ('3', '2')])"
        }
      ]
    },
    {
      "id": "w11-defensive-config-load",
      "type": "code",
      "mode": "function",
      "fn": "read_setting",
      "week": 11,
      "w": 11,
      "topicId": "w11_errors",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "transfer",
      "skills": [
        "exceptions",
        "dict",
        "func"
      ],
      "hints": [
        "Validate in order: key existence -> numeric conversion -> range bounds.",
        "Keep `try` blocks narrow so KeyError and ValueError map to their exact reasons.",
        "Return `(True, val)` as a float when all checks pass."
      ],
      "examTag": "final",
      "title": "Defensive Config Reader",
      "story": "Read a numeric setting from a configuration dictionary with clear diagnostic reasons when something is wrong.",
      "task": "Write `read_setting(cfg, key, lo, hi)`. Look up `cfg[key]` (catch `KeyError` -> `(False, 'missing')`), convert with `float()` (catch `(ValueError, TypeError)` -> `(False, 'number')`), verify `lo <= val <= hi` (else `(False, 'range')`), and return `(True, val)` when valid.",
      "prompt": "Write `read_setting(cfg, key, lo, hi)`. Look up `cfg[key]` (catch `KeyError` -> `(False, 'missing')`), convert with `float()` (catch `(ValueError, TypeError)` -> `(False, 'number')`), verify `lo <= val <= hi` (else `(False, 'range')`), and return `(True, val)` when valid.",
      "starter": "def read_setting(cfg, key, lo, hi):\n    pass\n",
      "visibleExample": {
        "input": "read_setting({'gain': '2.5'}, 'gain', 0, 5)",
        "output": "(True, 2.5)"
      },
      "examples": [
        {
          "call": "read_setting({'gain': '2.5'}, 'gain', 0, 5)",
          "out": "(True, 2.5)"
        }
      ],
      "tests": [
        {
          "name": "Valid setting",
          "expr": "read_setting({'gain': '2.5'}, 'gain', 0, 5)"
        },
        {
          "name": "Missing key",
          "expr": "read_setting({'gain': '2.5'}, 'offset', 0, 5)"
        },
        {
          "name": "Bad number",
          "expr": "read_setting({'gain': 'high'}, 'gain', 0, 5)"
        }
      ]
    },
    {
      "id": "w12-count-nonempty-lines",
      "type": "code",
      "mode": "function",
      "fn": "count_nonempty",
      "week": 12,
      "w": 12,
      "topicId": "w12_files",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "construction",
      "skills": [
        "file",
        "str"
      ],
      "hints": [
        "Open the file safely using `with open(filename, 'r') as f:`.",
        "Iterate line by line with `for line in f:`.",
        "Increment the counter only when `line.strip()` is non-empty."
      ],
      "examTag": "final",
      "title": "Count Active Log Lines",
      "story": "Count how many meaningful entries exist in a lab log file while ignoring blank lines.",
      "task": "Write `count_nonempty(filename)`. Open `filename` in `'r'` mode with a `with` block and return the count of lines that still contain text after `.strip()`.",
      "prompt": "Write `count_nonempty(filename)`. Open `filename` in `'r'` mode with a `with` block and return the count of lines that still contain text after `.strip()`.",
      "starter": "def count_nonempty(filename):\n    pass\n",
      "visibleExample": {
        "input": "count_nonempty('run.log')",
        "output": "3"
      },
      "examples": [
        {
          "call": "count_nonempty('run.log')",
          "out": "3"
        }
      ],
      "tests": [
        {
          "name": "Log with gaps",
          "expr": "count_nonempty('run.log')"
        },
        {
          "name": "Only blanks",
          "expr": "count_nonempty('blank.log')"
        }
      ],
      "files": {
        "run.log": "START\n\nOK\n   \nSTOP\n",
        "blank.log": "\n   \n\t\n",
        "dense.log": "A\nB\nC\nD",
        "empty.log": ""
      }
    },
    {
      "id": "w12-append-log-entry",
      "type": "code",
      "mode": "function",
      "fn": "append_entry",
      "week": 12,
      "w": 12,
      "topicId": "w12_files",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "construction",
      "skills": [
        "file"
      ],
      "hints": [
        "Use file mode `'a'` so existing lines are preserved.",
        "Include `'\\n'` at the end of the written entry so each entry stays on its own line.",
        "Re-open in `'r'` mode and count the lines."
      ],
      "examTag": "final",
      "title": "Append to Shift Log",
      "story": "Add a new status event to the end of an existing log without erasing previous entries.",
      "task": "Write `append_entry(filename, entry)`. Open `filename` in append mode (`'a'`), write `entry + '\\n'`, then read the file back and return the total number of lines now in the file.",
      "prompt": "Write `append_entry(filename, entry)`. Open `filename` in append mode (`'a'`), write `entry + '\\n'`, then read the file back and return the total number of lines now in the file.",
      "starter": "def append_entry(filename, entry):\n    pass\n",
      "visibleExample": {
        "input": "append_entry('shift.log', 'RUN')",
        "output": "3"
      },
      "examples": [
        {
          "call": "append_entry('shift.log', 'RUN')",
          "out": "3"
        }
      ],
      "tests": [
        {
          "name": "Append to existing",
          "expr": "(append_entry('shift.log', 'RUN'), open('shift.log').read())"
        },
        {
          "name": "Create new file",
          "expr": "(append_entry('fresh.log', 'INIT'), open('fresh.log').read())"
        }
      ],
      "files": {
        "shift.log": "BOOT\nREADY\n"
      }
    },
    {
      "id": "w12-sum-file-numbers",
      "type": "code",
      "mode": "function",
      "fn": "sum_number_file",
      "week": 12,
      "w": 12,
      "topicId": "w12_files",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "construction",
      "skills": [
        "file",
        "types_ops"
      ],
      "hints": [
        "Initialize `total = 0.0` before reading the file.",
        "Strip each line and skip it if empty before calling `float()`.",
        "Return `round(total, 2)` after closing the file."
      ],
      "examTag": "final",
      "title": "Sum Measurements From File",
      "story": "A weight scale writes one measurement per line into a plain text file.",
      "task": "Write `sum_number_file(filename)`. Read all non-blank lines from `filename`, convert each to `float`, and return their sum rounded to 2 decimal places (`0.0` for an empty file).",
      "prompt": "Write `sum_number_file(filename)`. Read all non-blank lines from `filename`, convert each to `float`, and return their sum rounded to 2 decimal places (`0.0` for an empty file).",
      "starter": "def sum_number_file(filename):\n    pass\n",
      "visibleExample": {
        "input": "sum_number_file('weights.txt')",
        "output": "30.0"
      },
      "examples": [
        {
          "call": "sum_number_file('weights.txt')",
          "out": "30.0"
        }
      ],
      "tests": [
        {
          "name": "Positive decimals",
          "expr": "sum_number_file('weights.txt')"
        },
        {
          "name": "Empty file",
          "expr": "sum_number_file('empty.txt')"
        }
      ],
      "files": {
        "weights.txt": "12.5\n\n7.25\n  10.25  \n",
        "neg.txt": "-3.5\n1.5\n-2.0\n",
        "empty.txt": "\n\n"
      }
    },
    {
      "id": "w12-modify-search-log",
      "type": "code",
      "mode": "function",
      "fn": "find_matching_lines",
      "week": 12,
      "w": 12,
      "topicId": "w12_files",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "modification",
      "skills": [
        "file",
        "str",
        "list"
      ],
      "hints": [
        "Lowercase both `keyword` and `line` for the membership check.",
        "Strip the matched line before appending it so original casing is preserved without `'\\n'`.",
        "Return an empty list if nothing matches."
      ],
      "examTag": "final",
      "title": "Upgrade Log Keyword Search",
      "story": "The starter search is case-sensitive and leaves trailing `'\\n'` characters attached to every match.",
      "task": "Modify `find_matching_lines(filename, keyword)` so it matches `keyword` case-insensitively anywhere in a line and returns a list of stripped matching lines in original order.",
      "prompt": "Modify `find_matching_lines(filename, keyword)` so it matches `keyword` case-insensitively anywhere in a line and returns a list of stripped matching lines in original order.",
      "starter": "def find_matching_lines(filename, keyword):\n    hits = []\n    with open(filename, 'r') as f:\n        for line in f:\n            if keyword in line:\n                hits.append(line)\n    return hits\n",
      "visibleExample": {
        "input": "find_matching_lines('sys.log', 'WARN')",
        "output": "['Warn: battery low', 'warn: high temp']"
      },
      "examples": [
        {
          "call": "find_matching_lines('sys.log', 'WARN')",
          "out": "['Warn: battery low', 'warn: high temp']"
        }
      ],
      "tests": [
        {
          "name": "Mixed case WARN",
          "expr": "find_matching_lines('sys.log', 'WARN')"
        },
        {
          "name": "Lowercase error",
          "expr": "find_matching_lines('sys.log', 'error')"
        }
      ],
      "files": {
        "sys.log": "INFO: boot ok\nWarn: battery low\nERROR: valve stuck\nwarn: high temp\n"
      }
    },
    {
      "id": "w12-copy-filtered-file",
      "type": "code",
      "mode": "function",
      "fn": "filter_file",
      "week": 12,
      "w": 12,
      "topicId": "w12_files",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "construction",
      "skills": [
        "file",
        "str"
      ],
      "hints": [
        "Open `src` in `'r'` mode and `dst` in `'w'` mode using `with`.",
        "Strip each line before checking `.startswith(prefix)`.",
        "Write `clean + '\\n'` and increment your counter on every match."
      ],
      "examTag": "final",
      "title": "Filtered File Copier",
      "story": "Archive only lines starting with a chosen tag prefix (such as `'ERR'`) into a separate report file.",
      "task": "Write `filter_file(src, dst, prefix)`. Read `src`, write every stripped line starting with `prefix` to `dst` (each followed by `'\\n'`), and return the number of lines written.",
      "prompt": "Write `filter_file(src, dst, prefix)`. Read `src`, write every stripped line starting with `prefix` to `dst` (each followed by `'\\n'`), and return the number of lines written.",
      "starter": "def filter_file(src, dst, prefix):\n    pass\n",
      "visibleExample": {
        "input": "filter_file('all.log', 'errs.log', 'ERR')",
        "output": "2"
      },
      "examples": [
        {
          "call": "filter_file('all.log', 'errs.log', 'ERR')",
          "out": "2"
        }
      ],
      "tests": [
        {
          "name": "Filter ERR",
          "expr": "(filter_file('all.log', 'errs.log', 'ERR'), open('errs.log').read())"
        },
        {
          "name": "Filter OK",
          "expr": "(filter_file('all.log', 'oks.log', 'OK'), open('oks.log').read())"
        }
      ],
      "files": {
        "all.log": "OK:1\nERR:sensor2\n  ERR:timeout  \nOK:3\n"
      }
    },
    {
      "id": "w12-csv-column-stats",
      "type": "code",
      "mode": "function",
      "fn": "csv_max_row",
      "week": 12,
      "w": 12,
      "topicId": "w12_files",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "transfer",
      "skills": [
        "file",
        "str",
        "tuple"
      ],
      "hints": [
        "Skip the header line with `f.readline()` before iterating over data lines.",
        "Initialize `best_val = None` (never 0!) so all-negative datasets work accurately.",
        "Return `None` if no data rows were seen."
      ],
      "examTag": "final",
      "title": "Hottest Sensor From CSV",
      "story": "Find which sensor recorded the highest temperature in a two-column CSV file (`sensor,temp`).",
      "task": "Write `csv_max_row(filename)`. Skip the header line and any blank lines. Return `(sensor_id, max_temp)` as `(str, float)` for the row with the largest temperature (handles negative temps!), or `None` if there are no data rows.",
      "prompt": "Write `csv_max_row(filename)`. Skip the header line and any blank lines. Return `(sensor_id, max_temp)` as `(str, float)` for the row with the largest temperature (handles negative temps!), or `None` if there are no data rows.",
      "starter": "def csv_max_row(filename):\n    pass\n",
      "visibleExample": {
        "input": "csv_max_row('temps.csv')",
        "output": "('T2', 28.1)"
      },
      "examples": [
        {
          "call": "csv_max_row('temps.csv')",
          "out": "('T2', 28.1)"
        }
      ],
      "tests": [
        {
          "name": "Normal CSV",
          "expr": "csv_max_row('temps.csv')"
        },
        {
          "name": "All negative CSV",
          "expr": "csv_max_row('cold.csv')"
        }
      ],
      "files": {
        "temps.csv": "sensor,temp\nT1,22.5\nT2,28.1\nT3,24.0\n",
        "cold.csv": "sensor,temp\nC1,-18.5\nC2,-5.0\nC3,-12.0\n",
        "empty.csv": "sensor,temp\n"
      }
    },
    {
      "id": "w12-write-csv-table",
      "type": "code",
      "mode": "function",
      "fn": "write_csv",
      "week": 12,
      "w": 12,
      "topicId": "w12_files",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "construction",
      "skills": [
        "file",
        "str",
        "list"
      ],
      "hints": [
        "Open the file in `'w'` mode using `with open(filename, 'w') as f:`.",
        "Convert every cell in a row with `str(cell)` before calling `','.join(...)`.",
        "Return `len(rows)` (the count of data rows, excluding the header)."
      ],
      "examTag": "final",
      "title": "Write Clean CSV Table",
      "story": "Export processed lab records to a standard comma-separated file with a header line.",
      "task": "Write `write_csv(filename, header, rows)`. Write `header` joined by `','` on line 1, followed by each row in `rows` (converting every element with `str()` and joining by `','`), each ending with `'\\n'`. Return the number of data rows written.",
      "prompt": "Write `write_csv(filename, header, rows)`. Write `header` joined by `','` on line 1, followed by each row in `rows` (converting every element with `str()` and joining by `','`), each ending with `'\\n'`. Return the number of data rows written.",
      "starter": "def write_csv(filename, header, rows):\n    pass\n",
      "visibleExample": {
        "input": "write_csv('out.csv', ['id','v'], [['T1', 22.5]])",
        "output": "1"
      },
      "examples": [
        {
          "call": "write_csv('out.csv', ['id','v'], [['T1', 22.5]])",
          "out": "1"
        }
      ],
      "tests": [
        {
          "name": "Two data rows",
          "expr": "(write_csv('t.csv', ['id', 'v'], [['T1', 22.5], ['T2', 24]]), open('t.csv').read())"
        },
        {
          "name": "Empty rows",
          "expr": "(write_csv('e.csv', ['a', 'b'], []), open('e.csv').read())"
        }
      ]
    },
    {
      "id": "w12-clean-corrupt-csv",
      "type": "code",
      "mode": "function",
      "fn": "clean_log_file",
      "week": 12,
      "w": 12,
      "topicId": "w12_files",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "integration",
      "skills": [
        "file",
        "exceptions",
        "str"
      ],
      "hints": [
        "Read and write the header line first before entering the data loop.",
        "Skip blank lines without counting them; count malformed or non-numeric data lines in `skipped`.",
        "Format valid numeric values with `:.1f` when writing to `out_file`."
      ],
      "examTag": "final",
      "title": "CSV File Cleaner",
      "story": "Week 12 capstone: read a messy `sensor,val` CSV file, drop malformed or non-numeric rows, and write a clean CSV.",
      "task": "Write `clean_log_file(in_file, out_file)`. Preserve the header line into `out_file`. For each subsequent non-empty line, keep it ONLY if it splits into 2 fields and `float(val)` succeeds; write kept lines as `f'{sid},{float(val):.1f}\\n'`. Return `(kept, skipped)`.",
      "prompt": "Write `clean_log_file(in_file, out_file)`. Preserve the header line into `out_file`. For each subsequent non-empty line, keep it ONLY if it splits into 2 fields and `float(val)` succeeds; write kept lines as `f'{sid},{float(val):.1f}\\n'`. Return `(kept, skipped)`.",
      "starter": "def clean_log_file(in_file, out_file):\n    pass\n",
      "visibleExample": {
        "input": "clean_log_file('raw.csv', 'clean.csv')",
        "output": "(2, 2)"
      },
      "examples": [
        {
          "call": "clean_log_file('raw.csv', 'clean.csv')",
          "out": "(2, 2)"
        }
      ],
      "tests": [
        {
          "name": "Messy file counts",
          "expr": "clean_log_file('raw.csv', 'out1.csv')"
        },
        {
          "name": "Messy output text",
          "expr": "(clean_log_file('raw.csv', 'out2.csv'), open('out2.csv').read())"
        }
      ],
      "files": {
        "raw.csv": "sensor,val\nT1, 21.45\nbad_row\nT2, N/A\n\nT3, 19\n",
        "clean_only.csv": "sensor,val\nA,10\nB,20.5\n"
      }
    },
    {
      "id": "w13-grid-col-sums",
      "type": "code",
      "mode": "function",
      "fn": "col_sums",
      "week": 13,
      "w": 13,
      "topicId": "w13_numpy",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "construction",
      "skills": [
        "list",
        "for"
      ],
      "hints": [
        "Check `if not grid: return []` first.",
        "Create a list of zeros with length `len(grid[0])` (the number of columns).",
        "Loop over every row and add `row[c]` into `totals[c]`."
      ],
      "examTag": "final",
      "title": "Column Sums Without NumPy",
      "story": "Practice 2D list-of-lists traversal before switching to NumPy.",
      "task": "Write `col_sums(grid)` using plain Python loops (no NumPy needed). Given a rectangular list of lists of numbers, return a list containing the sum of each column (`[]` if `grid` is empty).",
      "prompt": "Write `col_sums(grid)` using plain Python loops (no NumPy needed). Given a rectangular list of lists of numbers, return a list containing the sum of each column (`[]` if `grid` is empty).",
      "starter": "def col_sums(grid):\n    pass\n",
      "visibleExample": {
        "input": "col_sums([[1, 2, 3], [4, 5, 6]])",
        "output": "[5, 7, 9]"
      },
      "examples": [
        {
          "call": "col_sums([[1, 2, 3], [4, 5, 6]])",
          "out": "[5, 7, 9]"
        }
      ],
      "tests": [
        {
          "name": "2x3 grid",
          "expr": "col_sums([[1, 2, 3], [4, 5, 6]])"
        },
        {
          "name": "3x1 grid",
          "expr": "col_sums([[10], [20], [30]])"
        }
      ]
    },
    {
      "id": "w13-mm-to-meters",
      "type": "code",
      "mode": "function",
      "fn": "convert_mm_to_m",
      "week": 13,
      "w": 13,
      "topicId": "w13_numpy",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "construction",
      "skills": [
        "numpy"
      ],
      "hints": [
        "Wrap `readings_mm` with `np.array(..., dtype=float)`.",
        "Divide the whole NumPy array by `1000.0` at once (no Python loop needed for scaling).",
        "Convert each NumPy scalar with `round(float(v), 4)` when returning a plain Python list."
      ],
      "examTag": "final",
      "title": "Vectorized Beam Deflection Scaling",
      "story": "Convert an entire batch of millimeter beam deflections to meters in one NumPy operation.",
      "task": "Write `convert_mm_to_m(readings_mm)`. Convert `readings_mm` to a NumPy float array, divide the whole array by `1000.0`, and return a Python list of floats rounded to 4 decimals.",
      "prompt": "Write `convert_mm_to_m(readings_mm)`. Convert `readings_mm` to a NumPy float array, divide the whole array by `1000.0`, and return a Python list of floats rounded to 4 decimals.",
      "starter": "import numpy as np\n\ndef convert_mm_to_m(readings_mm):\n    pass\n",
      "visibleExample": {
        "input": "convert_mm_to_m([12.5, 25.0, 100.0])",
        "output": "[0.0125, 0.025, 0.1]"
      },
      "examples": [
        {
          "call": "convert_mm_to_m([12.5, 25.0, 100.0])",
          "out": "[0.0125, 0.025, 0.1]"
        }
      ],
      "tests": [
        {
          "name": "Three deflections",
          "expr": "convert_mm_to_m([12.5, 25.0, 100.0])"
        },
        {
          "name": "Zero and small",
          "expr": "convert_mm_to_m([0, 1.2])"
        }
      ]
    },
    {
      "id": "w13-mask-above-limit",
      "type": "code",
      "mode": "function",
      "fn": "exceedance_stats",
      "week": 13,
      "w": 13,
      "topicId": "w13_numpy",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "construction",
      "skills": [
        "numpy"
      ],
      "hints": [
        "Filter the array using a Boolean mask: `hits = a[a > limit]`.",
        "Check `hits.size == 0` before calling `.mean()`.",
        "Convert `hits.size` to `int` and `hits.mean()` to `float` rounded to 2 decimals."
      ],
      "examTag": "final",
      "title": "Boolean Mask Threshold Summary",
      "story": "Count how many vibration samples exceed a safety threshold and compute the mean of only those exceedances.",
      "task": "Write `exceedance_stats(values, limit)`. Convert `values` to a NumPy float array and build a Boolean mask for values strictly `> limit`. Return `(count, round(mean, 2))` as `(int, float)`, or `(0, None)` if no values exceed `limit`.",
      "prompt": "Write `exceedance_stats(values, limit)`. Convert `values` to a NumPy float array and build a Boolean mask for values strictly `> limit`. Return `(count, round(mean, 2))` as `(int, float)`, or `(0, None)` if no values exceed `limit`.",
      "starter": "import numpy as np\n\ndef exceedance_stats(values, limit):\n    pass\n",
      "visibleExample": {
        "input": "exceedance_stats([10, 25, 30, 40], 25)",
        "output": "(2, 35.0)"
      },
      "examples": [
        {
          "call": "exceedance_stats([10, 25, 30, 40], 25)",
          "out": "(2, 35.0)"
        }
      ],
      "tests": [
        {
          "name": "Two exceedances",
          "expr": "exceedance_stats([10, 25, 30, 40], 25)"
        },
        {
          "name": "None exceed",
          "expr": "exceedance_stats([10, 20, 25], 25)"
        }
      ]
    },
    {
      "id": "w13-modify-axis-stats",
      "type": "code",
      "mode": "function",
      "fn": "column_ranges",
      "week": 13,
      "w": 13,
      "topicId": "w13_numpy",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "modification",
      "skills": [
        "numpy"
      ],
      "hints": [
        "Pass `axis=0` to both `.max()` and `.min()` so each column is reduced separately.",
        "Subtract the two 1D column arrays element-wise.",
        "Convert each resulting NumPy scalar with `round(float(v), 2)`."
      ],
      "examTag": "final",
      "title": "Switch Whole-Table Stats to Column Axis",
      "story": "The starter computes a single range across the entire table. Update it to compute the peak-to-peak range (`max - min`) for EACH sensor column!",
      "task": "Modify `column_ranges(table)` using NumPy `axis=0` so it returns a Python list of `max - min` for each column, rounded to 2 decimals.",
      "prompt": "Modify `column_ranges(table)` using NumPy `axis=0` so it returns a Python list of `max - min` for each column, rounded to 2 decimals.",
      "starter": "import numpy as np\n\ndef column_ranges(table):\n    a = np.array(table, dtype=float)\n    return [round(float(a.max() - a.min()), 2)]\n",
      "visibleExample": {
        "input": "column_ranges([[20, 100], [24, 102], [22, 105]])",
        "output": "[4.0, 5.0]"
      },
      "examples": [
        {
          "call": "column_ranges([[20, 100], [24, 102], [22, 105]])",
          "out": "[4.0, 5.0]"
        }
      ],
      "tests": [
        {
          "name": "3x2 table",
          "expr": "column_ranges([[20, 100], [24, 102], [22, 105]])"
        },
        {
          "name": "2x3 table",
          "expr": "column_ranges([[1.5, -5.0, 10.0], [3.0, -1.0, 10.0]])"
        }
      ]
    },
    {
      "id": "w13-peak-current-time",
      "type": "code",
      "mode": "function",
      "fn": "peak_time_and_value",
      "week": 13,
      "w": 13,
      "topicId": "w13_numpy",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "transfer",
      "skills": [
        "numpy",
        "tuple"
      ],
      "hints": [
        "`np.argmax(c)` returns the index of the first maximum value in `c`.",
        "Use that exact index to look up both `t[idx]` and `c[idx]`.",
        "Cast both values to plain Python `float` inside the returned tuple."
      ],
      "examTag": "final",
      "title": "Time of Maximum Current",
      "story": "Week 13 core exercise: find both the peak motor current and the timestamp when it occurred.",
      "task": "Write `peak_time_and_value(times, currents)`. Convert both sequences to NumPy float arrays, find the index of the maximum current with `np.argmax`, and return `(float(peak_time), float(peak_current))`.",
      "prompt": "Write `peak_time_and_value(times, currents)`. Convert both sequences to NumPy float arrays, find the index of the maximum current with `np.argmax`, and return `(float(peak_time), float(peak_current))`.",
      "starter": "import numpy as np\n\ndef peak_time_and_value(times, currents):\n    pass\n",
      "visibleExample": {
        "input": "peak_time_and_value([0, 2, 4, 6], [1.1, 3.8, 2.5, 3.2])",
        "output": "(2.0, 3.8)"
      },
      "examples": [
        {
          "call": "peak_time_and_value([0, 2, 4, 6], [1.1, 3.8, 2.5, 3.2])",
          "out": "(2.0, 3.8)"
        }
      ],
      "tests": [
        {
          "name": "Peak in middle",
          "expr": "peak_time_and_value([0, 2, 4, 6], [1.1, 3.8, 2.5, 3.2])"
        },
        {
          "name": "Tie keeps first",
          "expr": "peak_time_and_value([0, 5, 10], [4.0, 4.0, 1.0])"
        }
      ]
    },
    {
      "id": "w13-plot-two-sensors",
      "type": "code",
      "mode": "function",
      "fn": "plot_dual_sensors",
      "week": 13,
      "w": 13,
      "topicId": "w13_numpy",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "integration",
      "skills": [
        "plot",
        "numpy"
      ],
      "hints": [
        "Start with `fig, ax = plt.subplots()`.",
        "Call `ax.plot(times, ..., label=...)` twice — once for `'Sensor A'` and once for `'Sensor B'`.",
        "Set xlabel, ylabel, title, add `ax.legend()`, and return `ax`."
      ],
      "examTag": "final",
      "title": "Plot Two Sensors With Legend",
      "story": "Week 13 core exercise: compare two temperature channels on a single labelled matplotlib figure.",
      "task": "Write `plot_dual_sensors(times, s1, s2)`. Create a matplotlib figure and axes with `plt.subplots()`. Plot `s1` against `times` with `label='Sensor A'` and `s2` against `times` with `label='Sensor B'`. Set xlabel `'Time (s)'`, ylabel `'Temp (C)'`, title `'Dual Sensor Comparison'`, call `ax.legend()`, and return `ax`.",
      "prompt": "Write `plot_dual_sensors(times, s1, s2)`. Create a matplotlib figure and axes with `plt.subplots()`. Plot `s1` against `times` with `label='Sensor A'` and `s2` against `times` with `label='Sensor B'`. Set xlabel `'Time (s)'`, ylabel `'Temp (C)'`, title `'Dual Sensor Comparison'`, call `ax.legend()`, and return `ax`.",
      "starter": "import matplotlib.pyplot as plt\n\ndef plot_dual_sensors(times, s1, s2):\n    pass\n",
      "visibleExample": {
        "input": "len(plot_dual_sensors([0,1,2],[20,22,24],[19,21,25]).lines)",
        "output": "2"
      },
      "examples": [
        {
          "call": "len(plot_dual_sensors([0,1,2],[20,22,24],[19,21,25]).lines)",
          "out": "2"
        }
      ],
      "tests": [
        {
          "name": "Two lines plotted",
          "expr": "len(plot_dual_sensors([0, 1, 2], [20, 22, 24], [19, 21, 25]).lines)"
        },
        {
          "name": "Line A Y values",
          "expr": "[float(v) for v in plot_dual_sensors([0, 1, 2], [20, 22, 24], [19, 21, 25]).lines[0].get_ydata()]"
        },
        {
          "name": "Line B Y values",
          "expr": "[float(v) for v in plot_dual_sensors([0, 1, 2], [20, 22, 24], [19, 21, 25]).lines[1].get_ydata()]"
        }
      ]
    },
    {
      "id": "w13-zscore-columns",
      "type": "code",
      "mode": "function",
      "fn": "normalize_columns",
      "week": 13,
      "w": 13,
      "topicId": "w13_numpy",
      "difficulty": "stretch",
      "diff": 4,
      "cognitive": "transfer",
      "skills": [
        "numpy"
      ],
      "hints": [
        "Compute `means = a.mean(axis=0)` and `stds = a.std(axis=0)`.",
        "Replace zero standard deviations before dividing (e.g. with `np.where(stds == 0, 1.0, stds)`) so no NaN occurs.",
        "Zero out constant columns and round every element to 3 decimals as Python floats."
      ],
      "examTag": "final",
      "title": "Column-Wise Z-Score Normalizer",
      "story": "Week 13 extension: standardize each sensor column `(x - mean) / std` so sensors on different scales can be compared.",
      "task": "Write `normalize_columns(table)`. Convert `table` to a 2D NumPy float array. For each column (`axis=0`), compute `(col - mean) / std`. If a column has `std == 0`, set its normalized values to `0.0` (avoid NaN!). Return a nested Python list rounded to 3 decimal places.",
      "prompt": "Write `normalize_columns(table)`. Convert `table` to a 2D NumPy float array. For each column (`axis=0`), compute `(col - mean) / std`. If a column has `std == 0`, set its normalized values to `0.0` (avoid NaN!). Return a nested Python list rounded to 3 decimal places.",
      "starter": "import numpy as np\n\ndef normalize_columns(table):\n    pass\n",
      "visibleExample": {
        "input": "normalize_columns([[10, 5], [20, 5], [30, 5]])",
        "output": "[[-1.225, 0.0], [0.0, 0.0], [1.225, 0.0]]"
      },
      "examples": [
        {
          "call": "normalize_columns([[10, 5], [20, 5], [30, 5]])",
          "out": "[[-1.225, 0.0], [0.0, 0.0], [1.225, 0.0]]"
        }
      ],
      "tests": [
        {
          "name": "With constant column",
          "expr": "normalize_columns([[10, 5], [20, 5], [30, 5]])"
        },
        {
          "name": "Symmetric two cols",
          "expr": "normalize_columns([[0, 100], [10, 200]])"
        }
      ]
    },
    {
      "id": "sp-01-inspect",
      "type": "code",
      "mode": "function",
      "fn": "inspect_sensor_file",
      "week": 14,
      "w": 14,
      "topicId": "w14_capstone",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "construction",
      "skills": [
        "sensors",
        "str",
        "list"
      ],
      "hints": [
        "Read the header separately with `f.readline().strip()` before looping through remaining lines.",
        "Skip blank lines when counting `data_lines`.",
        "Capture `first_row` only the very first time you encounter a non-empty data line."
      ],
      "examTag": "final",
      "title": "Stage 1: Inspect Raw Sensor Data",
      "story": "Before cleaning a sensor log, inspect its header columns, count non-empty data lines, and preview the first data row.",
      "task": "Write `inspect_sensor_file(filename)`. Open `filename` in `'r'` mode. Split the first line (header) on `','` stripping each column name. Count remaining non-empty lines (`data_lines`), and store the first non-empty data row split on `','` with stripped fields (`first_row`, or `[]` if none). Return `{'header': header, 'data_lines': data_lines, 'first_row': first_row}`.",
      "prompt": "Write `inspect_sensor_file(filename)`. Open `filename` in `'r'` mode. Split the first line (header) on `','` stripping each column name. Count remaining non-empty lines (`data_lines`), and store the first non-empty data row split on `','` with stripped fields (`first_row`, or `[]` if none). Return `{'header': header, 'data_lines': data_lines, 'first_row': first_row}`.",
      "starter": "def inspect_sensor_file(filename):\n    pass\n",
      "visibleExample": {
        "input": "inspect_sensor_file('sample.csv')",
        "output": "{'header': ['timestamp', 'sensor_id', 'value'], 'data_lines': 3, 'first_row': ['08:00', 'T1', '22.5']}"
      },
      "examples": [
        {
          "call": "inspect_sensor_file('sample.csv')",
          "out": "{'header': ['timestamp', 'sensor_id', 'value'], 'data_lines': 3, 'first_row': ['08:00', 'T1', '22.5']}"
        }
      ],
      "tests": [
        {
          "name": "Sample sensor CSV",
          "expr": "inspect_sensor_file('sample.csv')"
        },
        {
          "name": "Header only CSV",
          "expr": "inspect_sensor_file('header_only.csv')"
        }
      ],
      "files": {
        "sample.csv": "timestamp,sensor_id,value\n08:00,T1,22.5\n08:05,P1,101.3\n\n08:10,T1,ERR\n",
        "header_only.csv": "timestamp,sensor_id,value\n\n"
      },
      "sensorStage": 1
    },
    {
      "id": "sp-02-read",
      "type": "code",
      "mode": "function",
      "fn": "read_sensor_rows",
      "week": 14,
      "w": 14,
      "topicId": "w14_capstone",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "construction",
      "skills": [
        "sensors",
        "file",
        "list"
      ],
      "hints": [
        "Consume the header line with `f.readline()` right after opening the file.",
        "Strip every subsequent line and keep it only if non-empty.",
        "Return the list of stripped strings."
      ],
      "examTag": "final",
      "title": "Stage 2: Read Sensor CSV Lines",
      "story": "Load every raw data line from the sensor log into a clean list ready for structured parsing.",
      "task": "Write `read_sensor_rows(filename)`. Open `filename` with `with open(..., 'r')`, skip the header line and any blank/whitespace-only lines, and return a list of stripped data line strings.",
      "prompt": "Write `read_sensor_rows(filename)`. Open `filename` with `with open(..., 'r')`, skip the header line and any blank/whitespace-only lines, and return a list of stripped data line strings.",
      "starter": "def read_sensor_rows(filename):\n    pass\n",
      "visibleExample": {
        "input": "read_sensor_rows('log1.csv')",
        "output": "['08:00,T1,22.5', '08:05,T2,24.0']"
      },
      "examples": [
        {
          "call": "read_sensor_rows('log1.csv')",
          "out": "['08:00,T1,22.5', '08:05,T2,24.0']"
        }
      ],
      "tests": [
        {
          "name": "Log with blanks & spaces",
          "expr": "read_sensor_rows('log1.csv')"
        },
        {
          "name": "Header only",
          "expr": "read_sensor_rows('empty.csv')"
        }
      ],
      "files": {
        "log1.csv": "timestamp,sensor_id,value\n08:00,T1,22.5\n\n  08:05,T2,24.0  \n",
        "empty.csv": "timestamp,sensor_id,value\n",
        "comments.csv": "timestamp,sensor_id,value\n09:00,P1,100.5\n   \n09:05,P1,101.0"
      },
      "sensorStage": 2
    },
    {
      "id": "sp-03-parse",
      "type": "code",
      "mode": "function",
      "fn": "parse_sensor_line",
      "week": 14,
      "w": 14,
      "topicId": "w14_capstone",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "construction",
      "skills": [
        "sensors",
        "str",
        "tuple"
      ],
      "hints": [
        "Split on `','` and `.strip()` every field.",
        "Verify `len(parts) == 3` AND that none of the three fields is an empty string.",
        "Uppercase `sensor_id` and return a 3-tuple of strings (leave numeric conversion for Stage 4)."
      ],
      "examTag": "final",
      "title": "Stage 3: Parse Structured Fields",
      "story": "Split each CSV line cleanly into `(timestamp, sensor_id, value_text)` and reject malformed lines.",
      "task": "Write `parse_sensor_line(line)`. Split `line` on `','` and strip each field. If there are NOT exactly 3 fields or if any field is empty, return `None`. Otherwise return `(timestamp, sensor_id.upper(), value_text)`.",
      "prompt": "Write `parse_sensor_line(line)`. Split `line` on `','` and strip each field. If there are NOT exactly 3 fields or if any field is empty, return `None`. Otherwise return `(timestamp, sensor_id.upper(), value_text)`.",
      "starter": "def parse_sensor_line(line):\n    pass\n",
      "visibleExample": {
        "input": "parse_sensor_line(' 08:00 , t1 , 22.5 ')",
        "output": "('08:00', 'T1', '22.5')"
      },
      "examples": [
        {
          "call": "parse_sensor_line(' 08:00 , t1 , 22.5 ')",
          "out": "('08:00', 'T1', '22.5')"
        }
      ],
      "tests": [
        {
          "name": "Valid padded row",
          "expr": "parse_sensor_line(' 08:00 , t1 , 22.5 ')"
        },
        {
          "name": "Too few columns",
          "expr": "parse_sensor_line('08:00,T1')"
        },
        {
          "name": "Empty middle field",
          "expr": "parse_sensor_line('08:00, ,22.5')"
        }
      ],
      "sensorStage": 3
    },
    {
      "id": "sp-04-validate",
      "type": "code",
      "mode": "function",
      "fn": "validate_sensor_value",
      "week": 14,
      "w": 14,
      "topicId": "w14_capstone",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "construction",
      "skills": [
        "sensors",
        "exceptions",
        "cond"
      ],
      "hints": [
        "Check dictionary membership `sensor_id not in limits` first.",
        "Wrap `float(value_text)` inside `try / except ValueError:`.",
        "Unpack `lo, hi = limits[sensor_id]` and check `lo <= val <= hi` inclusively."
      ],
      "examTag": "final",
      "title": "Stage 4: Validate Numeric & Physical Bounds",
      "story": "Verify that a parsed reading belongs to a known sensor, converts to float safely, and falls inside physical engineering limits.",
      "task": "Write `validate_sensor_value(sensor_id, value_text, limits)`. `limits` maps sensor IDs to `(lo, hi)` tuples. Check in order: (1) if `sensor_id not in limits`, return `(False, 'unknown')`; (2) convert `value_text` with `float()` in `try/except ValueError` (else `(False, 'number')`); (3) check `lo <= val <= hi` (else `(False, 'range')`). Return `(True, val)` when valid.",
      "prompt": "Write `validate_sensor_value(sensor_id, value_text, limits)`. `limits` maps sensor IDs to `(lo, hi)` tuples. Check in order: (1) if `sensor_id not in limits`, return `(False, 'unknown')`; (2) convert `value_text` with `float()` in `try/except ValueError` (else `(False, 'number')`); (3) check `lo <= val <= hi` (else `(False, 'range')`). Return `(True, val)` when valid.",
      "starter": "def validate_sensor_value(sensor_id, value_text, limits):\n    pass\n",
      "visibleExample": {
        "input": "validate_sensor_value('T1', '22.5', {'T1': (-50, 80)})",
        "output": "(True, 22.5)"
      },
      "examples": [
        {
          "call": "validate_sensor_value('T1', '22.5', {'T1': (-50, 80)})",
          "out": "(True, 22.5)"
        }
      ],
      "tests": [
        {
          "name": "Valid reading",
          "expr": "validate_sensor_value('T1', '22.5', {'T1': (-50, 80)})"
        },
        {
          "name": "Unknown sensor",
          "expr": "validate_sensor_value('X9', '22.5', {'T1': (-50, 80)})"
        },
        {
          "name": "Bad number",
          "expr": "validate_sensor_value('T1', 'ERR', {'T1': (-50, 80)})"
        }
      ],
      "sensorStage": 4
    },
    {
      "id": "sp-05-handle-invalid",
      "type": "code",
      "mode": "function",
      "fn": "partition_sensor_lines",
      "week": 14,
      "w": 14,
      "topicId": "w14_capstone",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "integration",
      "skills": [
        "sensors",
        "exceptions",
        "list",
        "dict"
      ],
      "hints": [
        "Maintain three structures: `valid` list, `rejected` list, and `reason_counts` dict.",
        "Check errors in order: `'format'` -> `'unknown'` -> `'number'` -> `'range'`.",
        "Keep the original unmodified `line` string inside each `(line, reason)` rejection tuple."
      ],
      "examTag": "final",
      "title": "Stage 5: Handle & Log Invalid Rows",
      "story": "Separate every raw sensor line into clean records or logged rejections with a tally of why rows failed.",
      "task": "Write `partition_sensor_lines(lines, limits)`. For each raw line in `lines`, check format (3 non-empty comma fields, else `'format'`), known sensor (`sid.upper() in limits`, else `'unknown'`), float parsing (else `'number'`), and `lo <= val <= hi` (else `'range'`). Return `{'valid': [(ts, sid, val), ...], 'rejected': [(line, reason), ...], 'reason_counts': {reason: count}}`.",
      "prompt": "Write `partition_sensor_lines(lines, limits)`. For each raw line in `lines`, check format (3 non-empty comma fields, else `'format'`), known sensor (`sid.upper() in limits`, else `'unknown'`), float parsing (else `'number'`), and `lo <= val <= hi` (else `'range'`). Return `{'valid': [(ts, sid, val), ...], 'rejected': [(line, reason), ...], 'reason_counts': {reason: count}}`.",
      "starter": "def partition_sensor_lines(lines, limits):\n    pass\n",
      "visibleExample": {
        "input": "partition_sensor_lines(['08:00,T1,22', 'bad'], {'T1': (-50, 80)})",
        "output": "{'valid': [('08:00', 'T1', 22.0)], 'rejected': [('bad', 'format')], 'reason_counts': {'format': 1}}"
      },
      "examples": [
        {
          "call": "partition_sensor_lines(['08:00,T1,22', 'bad'], {'T1': (-50, 80)})",
          "out": "{'valid': [('08:00', 'T1', 22.0)], 'rejected': [('bad', 'format')], 'reason_counts': {'format': 1}}"
        }
      ],
      "tests": [
        {
          "name": "All four failure modes",
          "expr": "partition_sensor_lines(['08:00,t1,22', 'bad', '08:05,X9,10', '08:10,T1,ERR', '08:15,T1,999'], {'T1': (-50, 80)})"
        },
        {
          "name": "All valid",
          "expr": "partition_sensor_lines(['08:00,T1,20', '08:05,P1,101.5'], {'T1': (-50, 80), 'P1': (90, 110)})"
        }
      ],
      "sensorStage": 5
    },
    {
      "id": "sp-06-summaries",
      "type": "code",
      "mode": "function",
      "fn": "summarize_sensors",
      "week": 14,
      "w": 14,
      "topicId": "w14_capstone",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "construction",
      "skills": [
        "sensors",
        "dict",
        "list"
      ],
      "hints": [
        "Unpack each record tuple as `ts, sid, val`.",
        "Group readings into a dictionary of lists (`grouped[sid].append(val)`).",
        "For each sensor, compute `len(vals)` and `round(sum(vals) / len(vals), 2)`."
      ],
      "examTag": "final",
      "title": "Stage 6: Compute Per-Sensor Summaries",
      "story": "Group clean `(timestamp, sensor_id, value)` records by sensor and compute each sensor's count and average.",
      "task": "Write `summarize_sensors(valid_records)`. Group values by `sensor_id` and return `{sid: {'count': n, 'mean': round(mean, 2)}}` for every sensor present in `valid_records` (`{}` if empty).",
      "prompt": "Write `summarize_sensors(valid_records)`. Group values by `sensor_id` and return `{sid: {'count': n, 'mean': round(mean, 2)}}` for every sensor present in `valid_records` (`{}` if empty).",
      "starter": "def summarize_sensors(valid_records):\n    pass\n",
      "visibleExample": {
        "input": "summarize_sensors([('08:00','T1',20.0), ('08:05','T1',23.0)])",
        "output": "{'T1': {'count': 2, 'mean': 21.5}}"
      },
      "examples": [
        {
          "call": "summarize_sensors([('08:00','T1',20.0), ('08:05','T1',23.0)])",
          "out": "{'T1': {'count': 2, 'mean': 21.5}}"
        }
      ],
      "tests": [
        {
          "name": "Two sensors",
          "expr": "summarize_sensors([('08:00', 'T1', 20.0), ('08:05', 'P1', 100.0), ('08:10', 'T1', 23.0)])"
        },
        {
          "name": "Empty records",
          "expr": "summarize_sensors([])"
        }
      ],
      "sensorStage": 6
    },
    {
      "id": "sp-07-minmax",
      "type": "code",
      "mode": "function",
      "fn": "sensor_extremes",
      "week": 14,
      "w": 14,
      "topicId": "w14_capstone",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "transfer",
      "skills": [
        "sensors",
        "list",
        "dict",
        "tuple"
      ],
      "hints": [
        "Initialize a sensor's min and max from its FIRST observed record (never 0!).",
        "Use strict `<` and `>` when updating so ties keep the earliest timestamp.",
        "Update `'span'` as `round(max - min, 2)`."
      ],
      "examTag": "final",
      "title": "Stage 7: Find Min, Max & Peak Timestamps",
      "story": "Engineers need to know not only the lowest and highest readings per sensor, but WHEN those extremes happened.",
      "task": "Write `sensor_extremes(valid_records)`. For each `sensor_id` in `valid_records` (`(ts, sid, val)` tuples), return `{sid: {'min': lo, 'min_time': lo_ts, 'max': hi, 'max_time': hi_ts, 'span': round(hi - lo, 2)}}`. On ties, keep the FIRST occurrence.",
      "prompt": "Write `sensor_extremes(valid_records)`. For each `sensor_id` in `valid_records` (`(ts, sid, val)` tuples), return `{sid: {'min': lo, 'min_time': lo_ts, 'max': hi, 'max_time': hi_ts, 'span': round(hi - lo, 2)}}`. On ties, keep the FIRST occurrence.",
      "starter": "def sensor_extremes(valid_records):\n    pass\n",
      "visibleExample": {
        "input": "sensor_extremes([('08:00','T1',22.0), ('08:05','T1',26.5), ('08:10','T1',21.0)])",
        "output": "{'T1': {'min': 21.0, 'min_time': '08:10', 'max': 26.5, 'max_time': '08:05', 'span': 5.5}}"
      },
      "examples": [
        {
          "call": "sensor_extremes([('08:00','T1',22.0), ('08:05','T1',26.5), ('08:10','T1',21.0)])",
          "out": "{'T1': {'min': 21.0, 'min_time': '08:10', 'max': 26.5, 'max_time': '08:05', 'span': 5.5}}"
        }
      ],
      "tests": [
        {
          "name": "Single sensor",
          "expr": "sensor_extremes([('08:00', 'T1', 22.0), ('08:05', 'T1', 26.5), ('08:10', 'T1', 21.0)])"
        },
        {
          "name": "All negative with tie",
          "expr": "sensor_extremes([('01:00', 'C1', -5.0), ('01:05', 'C1', -12.0), ('01:10', 'C1', -5.0)])"
        }
      ],
      "sensorStage": 7
    },
    {
      "id": "sp-08-functions",
      "type": "code",
      "mode": "function",
      "fn": "run_sensor_pipeline",
      "week": 14,
      "w": 14,
      "topicId": "w14_capstone",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "modification",
      "skills": [
        "sensors",
        "func",
        "scope"
      ],
      "hints": [
        "Keep each helper pure: pass data via parameters and return results.",
        "Have `clean_rows` return a `(valid_list, rejected_count)` tuple.",
        "In `run_sensor_pipeline`, call `load_rows` -> `clean_rows` -> `build_stats` in sequence."
      ],
      "examTag": "final",
      "title": "Stage 8: Organize Pipeline into Functions",
      "story": "Wire reusable helper functions (`load_rows`, `clean_rows`, `build_stats`) together cleanly inside `run_sensor_pipeline(filename, limits)` with zero global variables!",
      "task": "Complete `load_rows(filename)`, `clean_rows(raw_lines, limits)`, `build_stats(valid_records)`, and `run_sensor_pipeline(filename, limits)` returning `{'valid_count': n, 'rejected_count': m, 'stats': {sid: {'count', 'min', 'max', 'mean'}}}` (round `mean` to 2 decimals).",
      "prompt": "Complete `load_rows(filename)`, `clean_rows(raw_lines, limits)`, `build_stats(valid_records)`, and `run_sensor_pipeline(filename, limits)` returning `{'valid_count': n, 'rejected_count': m, 'stats': {sid: {'count', 'min', 'max', 'mean'}}}` (round `mean` to 2 decimals).",
      "starter": "def load_rows(filename):\n    pass\n\ndef clean_rows(raw_lines, limits):\n    # return (valid_records, rejected_count)\n    pass\n\ndef build_stats(valid_records):\n    pass\n\ndef run_sensor_pipeline(filename, limits):\n    pass\n",
      "visibleExample": {
        "input": "run_sensor_pipeline('plant.csv', {'T1': (-50, 80), 'P1': (90, 110)})",
        "output": "{'valid_count': 3, 'rejected_count': 2, 'stats': {'T1': {'count': 2, 'min': 20.0, 'max': 24.0, 'mean': 22.0}, 'P1': {'count': 1, 'min': 101.5, 'max': 101.5, 'mean': 101.5}}}"
      },
      "examples": [
        {
          "call": "run_sensor_pipeline('plant.csv', {'T1': (-50, 80), 'P1': (90, 110)})['valid_count']",
          "out": "3"
        }
      ],
      "tests": [
        {
          "name": "Full pipeline",
          "expr": "run_sensor_pipeline('plant.csv', {'T1': (-50, 80), 'P1': (90, 110)})"
        },
        {
          "name": "All rejected",
          "expr": "run_sensor_pipeline('bad_all.csv', {'T1': (-50, 80)})"
        },
        {
          "name": "load_rows helper",
          "expr": "len(load_rows('plant.csv'))"
        }
      ],
      "files": {
        "plant.csv": "timestamp,sensor_id,value\n08:00,T1,20.0\n08:05,T1,24.0\n08:10,T1,ERR\n08:15,P1,101.5\n08:20,P1,500.0\n",
        "bad_all.csv": "timestamp,sensor_id,value\n08:00,X1,10\nbroken\n"
      },
      "sensorStage": 8
    },
    {
      "id": "sp-09-report",
      "type": "code",
      "mode": "function",
      "fn": "export_sensor_report",
      "week": 14,
      "w": 14,
      "topicId": "w14_capstone",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "integration",
      "skills": [
        "sensors",
        "file",
        "func",
        "dict"
      ],
      "hints": [
        "Validate rows first, collecting clean `(ts, sid, val)` tuples and incrementing `rejected` on any error.",
        "Write `clean_csv` with the exact header and `:.2f` values, then group valid readings by sensor.",
        "Iterate `for sid in sorted(grouped.keys()):` when writing `report_txt`, and finish with `REJECTED: <count>\\n`."
      ],
      "examTag": "final",
      "title": "Stage 9: Generate & Write Final Report",
      "story": "Complete the Sensor Log capstone: read raw CSV, clean & validate, write a clean CSV and a formatted engineering summary report!",
      "task": "Write `export_sensor_report(in_csv, clean_csv, report_txt, limits)`. Clean valid `(ts, sid, val)` rows (uppercase `sid`, `lo <= val <= hi`). Write `clean_csv` with header `timestamp,sensor_id,value\\n` and each valid row `f'{ts},{sid},{val:.2f}\\n'`. Write `report_txt` with one line per sensor sorted alphabetically: `f'SENSOR {sid}: count={n}, min={lo_v:.2f}, max={hi_v:.2f}, mean={avg:.2f}\\n'`, followed by `f'REJECTED: {rejected}\\n'`. Return `{'valid': len(valid), 'rejected': rejected, 'sensors': sorted_ids}`.",
      "prompt": "Write `export_sensor_report(in_csv, clean_csv, report_txt, limits)`. Clean valid `(ts, sid, val)` rows (uppercase `sid`, `lo <= val <= hi`). Write `clean_csv` with header `timestamp,sensor_id,value\\n` and each valid row `f'{ts},{sid},{val:.2f}\\n'`. Write `report_txt` with one line per sensor sorted alphabetically: `f'SENSOR {sid}: count={n}, min={lo_v:.2f}, max={hi_v:.2f}, mean={avg:.2f}\\n'`, followed by `f'REJECTED: {rejected}\\n'`. Return `{'valid': len(valid), 'rejected': rejected, 'sensors': sorted_ids}`.",
      "starter": "def export_sensor_report(in_csv, clean_csv, report_txt, limits):\n    pass\n",
      "visibleExample": {
        "input": "export_sensor_report('raw_lab.csv', 'c.csv', 'r.txt', {'T1': (-50, 80), 'P1': (90, 110)})",
        "output": "{'valid': 3, 'rejected': 2, 'sensors': ['P1', 'T1']}"
      },
      "examples": [
        {
          "call": "export_sensor_report('raw_lab.csv', 'c.csv', 'r.txt', {'T1': (-50, 80), 'P1': (90, 110)})",
          "out": "{'valid': 3, 'rejected': 2, 'sensors': ['P1', 'T1']}"
        }
      ],
      "tests": [
        {
          "name": "Return summary",
          "expr": "export_sensor_report('raw_lab.csv', 'clean1.csv', 'rep1.txt', {'T1': (-50, 80), 'P1': (90, 110)})"
        },
        {
          "name": "Clean CSV contents",
          "expr": "(export_sensor_report('raw_lab.csv', 'clean2.csv', 'rep2.txt', {'T1': (-50, 80), 'P1': (90, 110)}), open('clean2.csv').read())[1]"
        },
        {
          "name": "Report text contents",
          "expr": "(export_sensor_report('raw_lab.csv', 'clean3.csv', 'rep3.txt', {'T1': (-50, 80), 'P1': (90, 110)}), open('rep3.txt').read())[1]"
        }
      ],
      "files": {
        "raw_lab.csv": "timestamp,sensor_id,value\n08:00,T1,20.0\n08:05,P1,101.2\n08:10,T1,24.0\n08:15,T1,BAD\n08:20,P1,250.0\n",
        "none_valid.csv": "timestamp,sensor_id,value\n08:00,T1,999\n"
      },
      "sensorStage": 9
    },
    {
      "id": "w14-multi-sensor-audit",
      "type": "code",
      "mode": "function",
      "fn": "audit_facility_log",
      "week": 14,
      "w": 14,
      "topicId": "w14_capstone",
      "difficulty": "stretch",
      "diff": 4,
      "cognitive": "integration",
      "skills": [
        "sensors",
        "file",
        "exceptions",
        "numpy",
        "dict"
      ],
      "hints": [
        "Clean and group valid readings into a dict of lists first, counting rejected lines in `bad`.",
        "Iterate over `sorted(grouped.keys())` so alphabetical tie-breaking for `hottest_sensor` happens automatically with strict `>`.",
        "Use a NumPy Boolean mask `(arr >= alert_temp).sum()` for each sensor's alert count."
      ],
      "examTag": "final",
      "title": "Cumulative Final: NumPy Multi-Sensor Audit",
      "story": "Comprehensive final-exam challenge combining file I/O, CSV parsing, exception handling, dictionaries, and NumPy masking.",
      "task": "Write `audit_facility_log(filename, alert_temp=70.0)`. Read `time,sensor,temp` CSV skipping header, blank lines, malformed rows, non-numeric rows, and readings outside `[-50, 150]`. Using NumPy per sensor, compute `{'count': n, 'mean': round(mean, 2), 'alerts': count_ge_alert}` (`temp >= alert_temp`). Also identify `hottest_sensor` (the sensor with highest max temp, or `None` if no valid rows; break ties alphabetically). Return `{'valid': total_valid, 'bad': bad, 'hottest_sensor': hottest, 'by_sensor': {...}}`.",
      "prompt": "Write `audit_facility_log(filename, alert_temp=70.0)`. Read `time,sensor,temp` CSV skipping header, blank lines, malformed rows, non-numeric rows, and readings outside `[-50, 150]`. Using NumPy per sensor, compute `{'count': n, 'mean': round(mean, 2), 'alerts': count_ge_alert}` (`temp >= alert_temp`). Also identify `hottest_sensor` (the sensor with highest max temp, or `None` if no valid rows; break ties alphabetically). Return `{'valid': total_valid, 'bad': bad, 'hottest_sensor': hottest, 'by_sensor': {...}}`.",
      "starter": "import numpy as np\n\ndef audit_facility_log(filename, alert_temp=70.0):\n    pass\n",
      "visibleExample": {
        "input": "audit_facility_log('fac.csv', 70.0)",
        "output": "{'valid': 4, 'bad': 2, 'hottest_sensor': 'M2', 'by_sensor': {'M1': {'count': 2, 'mean': 70.0, 'alerts': 1}, 'M2': {'count': 2, 'mean': 70.0, 'alerts': 1}}}"
      },
      "examples": [
        {
          "call": "audit_facility_log('fac.csv', 70.0)['hottest_sensor']",
          "out": "'M2'"
        }
      ],
      "tests": [
        {
          "name": "Facility audit",
          "expr": "audit_facility_log('fac.csv', 70.0)"
        },
        {
          "name": "All invalid",
          "expr": "audit_facility_log('empty_fac.csv', 70.0)"
        }
      ],
      "files": {
        "fac.csv": "time,sensor,temp\n0,M1,65.0\n1,M1,75.0\n2,M2,80.0\n3,M2,ERR\n4,M2,200.0\n5,M2,60.0\n",
        "empty_fac.csv": "time,sensor,temp\n0,M1,bad\n",
        "tie_fac.csv": "time,sensor,temp\n0,B2,72.0\n1,A1,72.0\n"
      }
    },
    {
      "id": "w14-shift-log-pipeline",
      "type": "code",
      "mode": "function",
      "fn": "process_shift_logs",
      "week": 14,
      "w": 14,
      "topicId": "w14_capstone",
      "difficulty": "stretch",
      "diff": 4,
      "cognitive": "integration",
      "skills": [
        "sensors",
        "file",
        "exceptions",
        "func",
        "scope"
      ],
      "hints": [
        "Wrap each `with open(fname, 'r') as f:` inside `try / except FileNotFoundError:`.",
        "Normalize `sensor` IDs with `.strip().upper()` so `'t1'` and `'T1'` combine cleanly.",
        "Guard `overall_mean` as `None` when `all_vals` is empty, and write sorted sensor means to `out_report`."
      ],
      "examTag": "final",
      "title": "Cumulative Final: Multi-File Shift Aggregator",
      "story": "Comprehensive final-exam challenge: aggregate multiple shift CSV files while gracefully tolerating missing files and bad rows.",
      "task": "Write `process_shift_logs(filenames, out_report, lo=-40.0, hi=90.0)`. For each file in `filenames`, catch `FileNotFoundError` (incrementing `missing_files`); otherwise skip its header and parse `sensor,temp` lines (`lo <= temp <= hi`), counting `valid_rows` and `bad_rows`. Write `out_report` with sorted lines `f'{sid}: {mean:.2f}\\n'` per sensor. Return `{'files_read': n_read, 'missing_files': n_miss, 'valid_rows': v, 'bad_rows': b, 'overall_mean': round(mean, 2) or None}`.",
      "prompt": "Write `process_shift_logs(filenames, out_report, lo=-40.0, hi=90.0)`. For each file in `filenames`, catch `FileNotFoundError` (incrementing `missing_files`); otherwise skip its header and parse `sensor,temp` lines (`lo <= temp <= hi`), counting `valid_rows` and `bad_rows`. Write `out_report` with sorted lines `f'{sid}: {mean:.2f}\\n'` per sensor. Return `{'files_read': n_read, 'missing_files': n_miss, 'valid_rows': v, 'bad_rows': b, 'overall_mean': round(mean, 2) or None}`.",
      "starter": "def process_shift_logs(filenames, out_report, lo=-40.0, hi=90.0):\n    pass\n",
      "visibleExample": {
        "input": "process_shift_logs(['shift1.csv', 'missing.csv', 'shift2.csv'], 'rep.txt')",
        "output": "{'files_read': 2, 'missing_files': 1, 'valid_rows': 3, 'bad_rows': 2, 'overall_mean': 24.67}"
      },
      "examples": [
        {
          "call": "process_shift_logs(['shift1.csv', 'missing.csv', 'shift2.csv'], 'rep.txt')['valid_rows']",
          "out": "3"
        }
      ],
      "tests": [
        {
          "name": "Two shifts + one missing",
          "expr": "process_shift_logs(['shift1.csv', 'missing.csv', 'shift2.csv'], 'rep1.txt')"
        },
        {
          "name": "Report content",
          "expr": "(process_shift_logs(['shift1.csv', 'shift2.csv'], 'rep2.txt'), open('rep2.txt').read())[1]"
        }
      ],
      "files": {
        "shift1.csv": "sensor,temp\nT1,20.0\nT2,30.0\nT1,bad\n",
        "shift2.csv": "sensor,temp\nt1,24.0\nT2,150.0\n"
      }
    }
  ],
  "decompose": [
    {
      "id": "dec-w08-normalize-csv-line",
      "week": 8,
      "w": 8,
      "topicId": "w08_strings",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "decomposition",
      "skills": [
        "str",
        "list"
      ],
      "hints": [
        "Before you can convert the middle number to float, you must isolate it from the text fields.",
        "Splitting on commas should happen after trimming outer whitespace.",
        "Skip any step that tries to call float() on the unsplit line or scrambles characters."
      ],
      "examTag": "final",
      "title": "Plan: Parse a Messy Telemetry Line",
      "prompt": "Order the algorithmic steps to parse `'  t2 , 28.4 , ok \\n'` into a clean tuple `('T2', 28.4, 'OK')`.",
      "pool": [
        "Sort the characters of the string alphabetically.",
        "Strip spaces around each field and uppercase the sensor ID and status.",
        "Strip outer spaces and newline characters from the raw line.",
        "Convert the middle reading field from text to a float and return the tuple.",
        "Split the trimmed line on commas into a list of three fields.",
        "Convert the entire raw line to a float before splitting on commas."
      ],
      "expectedCount": 4
    },
    {
      "id": "dec-w08-palindrome-check",
      "week": 8,
      "w": 8,
      "topicId": "w08_strings",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "decomposition",
      "skills": [
        "str",
        "for"
      ],
      "hints": [
        "You need a clean normalized string before comparing forward vs backward.",
        "Filter and lowercase characters inside a loop over the input text.",
        "Compare the normalized string to its reverse only at the very end."
      ],
      "examTag": "final",
      "title": "Plan: Case-Insensitive Palindrome Checker",
      "prompt": "Order the steps to check whether a device code (ignoring spaces and case) reads the same forward and backward.",
      "pool": [
        "Initialize an empty list (or string) to hold cleaned letters and digits.",
        "Compare the original text to itself without changing case or removing spaces.",
        "Join the cleaned characters and compare the string to its reverse.",
        "Replace every character with its length before reversing.",
        "Keep alphanumeric characters converted to lowercase.",
        "Loop through each character in the input text."
      ],
      "expectedCount": 4
    },
    {
      "id": "dec-w08-log-error-tags",
      "week": 8,
      "w": 8,
      "topicId": "w08_strings",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "decomposition",
      "skills": [
        "str",
        "dict",
        "for"
      ],
      "hints": [
        "Where must an accumulator dictionary be initialized?",
        "Split each line on '|' before inspecting its level and code fields.",
        "Watch out for the classic decoy that resets the dictionary inside the loop."
      ],
      "examTag": "final",
      "title": "Plan: Tally Error Tags in Structured Logs",
      "prompt": "Order the steps to count how often each error code appears in lines formatted as `'TIME|LEVEL|CODE'`.",
      "pool": [
        "Return the completed frequency dictionary.",
        "Extract the code field and increment its count in the dictionary.",
        "Reset the frequency dictionary to empty inside every loop iteration.",
        "Loop over every log line and split it on the '|' separator.",
        "Check whether the middle level field equals 'ERROR' after stripping.",
        "Create an empty dictionary to map each error code to its count."
      ],
      "expectedCount": 5
    },
    {
      "id": "dec-w09-build-conversion-fn",
      "week": 9,
      "w": 9,
      "topicId": "w09_funcs",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "decomposition",
      "skills": [
        "func"
      ],
      "hints": [
        "Start with the `def` signature and docstring.",
        "Compute before returning.",
        "Avoid decoys that print instead of returning or override parameters with `input()`."
      ],
      "examTag": "final",
      "title": "Plan: Design a Reusable Force Function",
      "prompt": "Order the steps to write a clean, well-documented function `force_newtons(mass_kg, accel=9.81)`.",
      "pool": [
        "Print the result and omit the return statement so callers receive None.",
        "Write a short docstring stating inputs, units, and what the function returns.",
        "Compute force by multiplying mass_kg by accel.",
        "Call input() inside the function to ignore the mass_kg parameter.",
        "Return the numeric force value to the caller.",
        "Define the function header with required parameter mass_kg and default accel=9.81."
      ],
      "expectedCount": 4
    },
    {
      "id": "dec-w09-early-return-search",
      "week": 9,
      "w": 9,
      "topicId": "w09_funcs",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "decomposition",
      "skills": [
        "func",
        "for",
        "cond"
      ],
      "hints": [
        "To preserve positions, iterate with `enumerate()` without sorting.",
        "Return immediately when a reading violates the threshold.",
        "Only return `-1` AFTER all readings have been checked."
      ],
      "examTag": "final",
      "title": "Plan: Find First Out-of-Tolerance Sample",
      "prompt": "Order the steps for a function returning the index of the first reading above a safety threshold (or `-1` if all are safe).",
      "pool": [
        "Inside the loop, test whether the current reading exceeds the threshold.",
        "Sort the readings list before searching for the first index.",
        "Return -1 inside the else branch on the very first safe reading.",
        "After the loop finishes with no exceedance, return -1.",
        "If it exceeds the threshold, immediately return the current index.",
        "Loop through the readings with enumerate() to get both index and value."
      ],
      "expectedCount": 4
    },
    {
      "id": "dec-w09-modular-calculator",
      "week": 9,
      "w": 9,
      "topicId": "w09_funcs",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "decomposition",
      "skills": [
        "func",
        "cond"
      ],
      "hints": [
        "Build the small operation helpers before writing the dispatcher that calls them.",
        "Check for zero division inside the division helper.",
        "Reject the decoy that replaces parameters with global variables."
      ],
      "examTag": "final",
      "title": "Plan: Modular Engineering Calculator",
      "prompt": "Order the steps to structure a multi-function calculator that dispatches arithmetic operations safely.",
      "pool": [
        "Define small single-purpose functions for add, subtract, multiply, and safe divide.",
        "Guard against a zero denominator inside the divide helper before dividing.",
        "Store a, b, and op in global variables instead of function parameters.",
        "Test each helper individually before calling the dispatcher.",
        "Write a dispatcher function taking (a, b, op) that calls the matching helper.",
        "Return None (or raise ValueError) if op does not match any supported symbol."
      ],
      "expectedCount": 5
    },
    {
      "id": "dec-w10-refactor-flat-script",
      "week": 10,
      "w": 10,
      "topicId": "w10_scope",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "decomposition",
      "skills": [
        "scope",
        "func"
      ],
      "hints": [
        "Start by spotting the cohesive subtasks hidden inside the flat script.",
        "Move each subtask into a focused function with local variables.",
        "Avoid any decoy that spreads global variables everywhere."
      ],
      "examTag": "final",
      "title": "Plan: Refactor a Flat Script Into a Mini-Library",
      "prompt": "Order the steps to refactor a repeated 60-line sensor script into a reusable Week 10 mini-library.",
      "pool": [
        "Keep temporary variables strictly local inside each helper function.",
        "Write a top-level coordinator function that composes the helpers in sequence.",
        "Declare every local variable with the global keyword so all functions share them.",
        "Identify distinct repeated tasks (cleaning, converting units, summarizing).",
        "Combine all three tasks into a single giant loop with no functions.",
        "Extract each task into a small function with clear parameters and a return value."
      ],
      "expectedCount": 4
    },
    {
      "id": "dec-w10-fix-scope-shadow",
      "week": 10,
      "w": 10,
      "topicId": "w10_scope",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "decomposition",
      "skills": [
        "scope",
        "func",
        "debug"
      ],
      "hints": [
        "First find why Python classified the name as local.",
        "Prefer parameter-in / return-out over mutating globals.",
        "Update callers to store the newly returned value."
      ],
      "examTag": "final",
      "title": "Plan: Eliminate Variable Shadowing & UnboundLocalError",
      "prompt": "Order the steps to diagnose and cleanly repair a function that crashes with `UnboundLocalError` when updating an outer counter.",
      "pool": [
        "Rename the function to start with an underscore so Python skips scope checks.",
        "Update the function signature to accept the current count and return the updated value.",
        "Update callers to capture the returned count rather than relying on shared global state.",
        "Wrap the whole program in `except UnboundLocalError: pass`.",
        "Locate the assignment inside the function that causes Python to treat the name as local.",
        "Decide whether the value should be passed in as a parameter and returned instead of mutated globally."
      ],
      "expectedCount": 4
    },
    {
      "id": "dec-w10-compose-multi-sensor",
      "week": 10,
      "w": 10,
      "topicId": "w10_scope",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "decomposition",
      "skills": [
        "scope",
        "func",
        "dict"
      ],
      "hints": [
        "Write parameterized helpers before wiring them to specific sensor configs.",
        "Keep per-sensor parameters in data (a dictionary) rather than duplicated code.",
        "Reject the copy-paste decoy."
      ],
      "examTag": "final",
      "title": "Plan: Reuse One Calibration Pipeline on Two Sensors",
      "prompt": "Order the steps to apply the same conversion and limit-check helpers to both Sensor A and Sensor B with different calibrations.",
      "pool": [
        "Duplicate the entire calibration code twice, once with `GAIN_A` and once with `GAIN_B`.",
        "Store each sensor's `(gain, offset, lo, hi)` configuration in a dictionary.",
        "Pass each sensor's readings and configuration into a shared runner that composes both helpers.",
        "Write a pure `in_spec(val, lo, hi)` helper returning a Boolean.",
        "Write a pure `calibrate(raw, gain, offset)` helper using only its parameters."
      ],
      "expectedCount": 4
    },
    {
      "id": "dec-w11-retry-input-plan",
      "week": 11,
      "w": 11,
      "topicId": "w11_errors",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "decomposition",
      "skills": [
        "exceptions",
        "while",
        "io"
      ],
      "hints": [
        "The loop must wrap the `try/except` block so bad inputs trigger another attempt.",
        "Check `n > 0` only after `int()` succeeds.",
        "Never put an unconditional `break` inside `finally`."
      ],
      "examTag": "final",
      "title": "Plan: Input Validation Retry Loop",
      "prompt": "Order the steps to repeatedly ask the user for a positive integer until valid input is entered.",
      "pool": [
        "Read a line of text and attempt int() conversion inside a try block.",
        "Call break unconditionally inside a finally block on the first attempt.",
        "Catch ValueError to report invalid text and repeat the loop.",
        "Check that the converted integer is strictly positive; if so, break and return it.",
        "Convert the input to int() outside the try block before checking for errors.",
        "Start a while True loop to allow unlimited retries."
      ],
      "expectedCount": 4
    },
    {
      "id": "dec-w11-separate-missing-zero",
      "week": 11,
      "w": 11,
      "topicId": "w11_errors",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "decomposition",
      "skills": [
        "exceptions",
        "sensors"
      ],
      "hints": [
        "Initialize collectors before the loop.",
        "Catch ValueError specifically and count bad rows instead of substituting 0.0.",
        "Guard against division by zero at the end."
      ],
      "examTag": "final",
      "title": "Plan: Separate Missing Readings From Zero",
      "prompt": "Order the steps to parse raw sensor strings without biasing averages with fake `0.0` values.",
      "pool": [
        "Initialize an empty list for valid floats and a counter for invalid entries.",
        "If valid floats remain, compute their average; otherwise return None.",
        "Iterate through each raw reading string in the batch.",
        "Attempt float() conversion inside try/except ValueError.",
        "On success, append the float; on ValueError, increment the invalid counter instead of appending 0.0.",
        "Replace every ValueError with 0.0 so the list length stays unchanged."
      ],
      "expectedCount": 5
    },
    {
      "id": "dec-w11-defensive-raise-chain",
      "week": 11,
      "w": 11,
      "topicId": "w11_errors",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "decomposition",
      "skills": [
        "exceptions",
        "func"
      ],
      "hints": [
        "Always check the type of `v` before performing `<` or `>` numeric comparisons.",
        "Raise specific exception classes (`TypeError` vs `ValueError`).",
        "Avoid bare `except:` blocks that swallow errors silently."
      ],
      "examTag": "final",
      "title": "Plan: Multi-Exception Defensive API",
      "prompt": "Order the steps for a defensive calibration function that validates types, enforces physical bounds, and cleanly propagates specific exceptions.",
      "pool": [
        "Check physical bounds `v < 0` before checking whether `v` is a string.",
        "Catch bare `except:` inside the helper and silently return 0.0 for every error.",
        "Apply the calibration formula using the validated float.",
        "Verify that the numeric reading sits within physical bounds; otherwise raise ValueError.",
        "In the caller, catch TypeError and ValueError separately to log accurate diagnostics.",
        "Check that the input is a numeric int or float (and not a bool); otherwise raise TypeError."
      ],
      "expectedCount": 4
    },
    {
      "id": "dec-w12-csv-read-avg",
      "week": 12,
      "w": 12,
      "topicId": "w12_files",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "decomposition",
      "skills": [
        "file",
        "str"
      ],
      "hints": [
        "Open in read mode `'r'` first, never `'w'`.",
        "Remember to skip the CSV header before calling `float()`.",
        "Compute the final average only after accumulating all data rows."
      ],
      "examTag": "final",
      "title": "Plan: Compute Average From a CSV File",
      "prompt": "Order the steps to read `temps.csv` (`sensor,temp`) and compute the average temperature.",
      "pool": [
        "Convert the temperature field to float and accumulate the sum and count.",
        "Read and discard the header line so column names are not parsed as numbers.",
        "Open the CSV file in read mode ('r') using a `with` statement.",
        "After closing the file, compute and return the average (guarding count == 0).",
        "Open the CSV file in write mode ('w') to read its existing lines.",
        "Loop over remaining lines, strip whitespace, skip blanks, and split each on ','."
      ],
      "expectedCount": 5
    },
    {
      "id": "dec-w12-append-audit-log",
      "week": 12,
      "w": 12,
      "topicId": "w12_files",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "decomposition",
      "skills": [
        "file",
        "str"
      ],
      "hints": [
        "Choose append mode `'a'` rather than overwrite mode `'w'`.",
        "Write each line with `'\\n'` inside the open `with` block.",
        "Re-open in `'r'` mode after closing to read back and verify."
      ],
      "examTag": "final",
      "title": "Plan: Append New Records Without Erasing History",
      "prompt": "Order the steps to append a batch of new alerts to an existing log file and verify the saved lines.",
      "pool": [
        "Open the file in `'w'` mode inside the loop for each alert.",
        "Re-open the file in read mode ('r') to verify all old and new lines are present.",
        "Open the target log file once in append mode ('a') inside a `with` block.",
        "Call `f.read()` after exiting the `with` block while `f` is closed.",
        "Exit the `with` block so all buffered writes flush and the file closes cleanly.",
        "Loop through the new alerts and write each one followed by a newline '\\n'."
      ],
      "expectedCount": 4
    },
    {
      "id": "dec-w12-csv-filter-write",
      "week": 12,
      "w": 12,
      "topicId": "w12_files",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "decomposition",
      "skills": [
        "file",
        "str",
        "exceptions"
      ],
      "hints": [
        "Open source for reading and destination for writing.",
        "Transfer the header row before iterating over data rows.",
        "Only write rows that parse cleanly and exceed 25°C."
      ],
      "examTag": "final",
      "title": "Plan: Filter a Raw CSV Into a Clean Output File",
      "prompt": "Order the steps to read `raw.csv`, keep only valid rows above 25°C, and save them to `hot.csv`.",
      "pool": [
        "Close both files automatically when leaving the `with` block and return the kept count.",
        "Copy the header line from the source file to the destination file.",
        "For each non-empty source row, split on commas and safely parse the temperature as float.",
        "Open the source CSV in `'r'` mode and the destination CSV in `'w'` mode.",
        "Write the destination file in `'r'` mode so it cannot be overwritten.",
        "When the reading exceeds 25°C, write the formatted CSV row with `'\\n'` to the destination."
      ],
      "expectedCount": 5
    },
    {
      "id": "dec-w13-numpy-col-analysis",
      "week": 13,
      "w": 13,
      "topicId": "w13_numpy",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "decomposition",
      "skills": [
        "numpy"
      ],
      "hints": [
        "Convert the 2D list into a NumPy array first.",
        "Remember `axis=0` gives one statistic per column.",
        "Apply Boolean masking after constructing the array."
      ],
      "examTag": "final",
      "title": "Plan: Summarize a 2D Sensor Table With NumPy",
      "prompt": "Order the steps to compute per-sensor column averages and flag readings above 30°C from a 2D list of measurements.",
      "pool": [
        "Inspect `.shape` to confirm rows represent time steps and columns represent sensors.",
        "Compute column means across time steps using `arr.mean(axis=0)`.",
        "Use `arr.mean(axis=1)` to average each sensor column.",
        "Create a Boolean mask `arr > 30.0` and sum it to count threshold exceedances.",
        "Convert the nested Python list of readings into a 2D NumPy float array.",
        "Multiply the Python list by 1.0 before importing NumPy."
      ],
      "expectedCount": 4
    },
    {
      "id": "dec-w13-plot-and-verify",
      "week": 13,
      "w": 13,
      "topicId": "w13_numpy",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "decomposition",
      "skills": [
        "plot",
        "numpy"
      ],
      "hints": [
        "Prepare the NumPy arrays before plotting.",
        "Always label axes, title, and legend on the matplotlib Axes.",
        "Back up visual observations with exact numerical confirmation."
      ],
      "examTag": "final",
      "title": "Plan: Plot Sensor Evidence and Confirm Numerically",
      "prompt": "Order the steps to create a labelled multi-sensor plot and verify the peak reading with NumPy.",
      "pool": [
        "Confirm the visual peak numerically using `np.argmax()` and index into the time and value arrays.",
        "Plot the arrays without labels or units so readers guess the axes.",
        "Load time and sensor columns into NumPy float arrays.",
        "Create a figure and axes using `plt.subplots()` and plot each sensor against time with a label.",
        "Call `np.argmax()` on the title string to find the peak timestamp.",
        "Set descriptive x-axis label, y-axis label, title, and display the legend."
      ],
      "expectedCount": 4
    },
    {
      "id": "dec-w13-spike-detection",
      "week": 13,
      "w": 13,
      "topicId": "w13_numpy",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "decomposition",
      "skills": [
        "numpy"
      ],
      "hints": [
        "Consecutive differences compare element `i+1` with element `i` using slices `a[1:] - a[:-1]`.",
        "Compute the spread (`std`) of those differences before building the mask.",
        "Avoid `a - a` and Python scalar `and` on arrays."
      ],
      "examTag": "final",
      "title": "Plan: Detect Sudden Spikes With `|diff| > k*std`",
      "prompt": "Order the steps to detect abrupt jump spikes between consecutive samples in a 1D NumPy sensor array.",
      "pool": [
        "Report the flagged step positions and their jump magnitudes.",
        "Build a Boolean mask `d > k * sd` to flag indices where jumps exceed the threshold.",
        "Subtract `a` from itself (`a - a`) to measure consecutive jumps.",
        "Compute consecutive step differences `d = np.abs(a[1:] - a[:-1])`.",
        "Convert the sequence of readings to a 1D NumPy float array `a`.",
        "Compute the standard deviation of the step differences `sd = d.std()`.",
        "Use Python's `and` keyword to combine two NumPy Boolean arrays."
      ],
      "expectedCount": 5
    },
    {
      "id": "dec-w14-sensor-pipeline-overview",
      "week": 14,
      "w": 14,
      "topicId": "w14_capstone",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "decomposition",
      "skills": [
        "sensors",
        "file",
        "exceptions",
        "func"
      ],
      "hints": [
        "Always read and validate data BEFORE computing summaries.",
        "Partition clean and rejected records before grouping per sensor.",
        "Write output files only after summaries are ready."
      ],
      "examTag": "final",
      "title": "Plan: End-to-End Sensor Log Summary Pipeline",
      "prompt": "Order the high-level stages of the CP1 Week 14 Sensor Log Summary project from start to finish.",
      "pool": [
        "Parse and validate each row with try/except and physical range bounds.",
        "Write the cleaned CSV file and formatted engineering summary report.",
        "Read the raw CSV file lines and skip the header row.",
        "Separate clean records from rejected rows while recording rejection reasons.",
        "Overwrite the input CSV file in `'w'` mode before reading it.",
        "Group clean records by sensor and compute count, min, max, and mean.",
        "Compute the mean and max on the raw text lines before removing corrupt rows."
      ],
      "expectedCount": 5
    },
    {
      "id": "dec-w14-row-validation-order",
      "week": 14,
      "w": 14,
      "topicId": "w14_capstone",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "decomposition",
      "skills": [
        "sensors",
        "exceptions",
        "str"
      ],
      "hints": [
        "Check column count before indexing `parts[1]` or `parts[2]`.",
        "Look up sensor limits only after confirming the sensor ID is known.",
        "Convert text to float before comparing against numeric bounds."
      ],
      "examTag": "final",
      "title": "Plan: Validate One Sensor CSV Row",
      "prompt": "Order the checks inside `validate_row(line, limits)` so no malformed input can ever crash the validator.",
      "pool": [
        "Strip the line and split on commas into cleaned fields.",
        "Convert the reading text to float inside try/except ValueError; otherwise reject as 'number'.",
        "Normalize the sensor ID and confirm it exists in the limits dictionary; otherwise reject as 'unknown'.",
        "Check `lo <= float(parts[2]) <= hi` before checking `len(parts) == 3`.",
        "Verify the split produced exactly 3 non-empty fields; otherwise reject as 'format'.",
        "Check that the float lies inside the sensor's inclusive [lo, hi] bounds; otherwise reject as 'range'."
      ],
      "expectedCount": 5
    },
    {
      "id": "dec-w14-report-and-verify",
      "week": 14,
      "w": 14,
      "topicId": "w14_capstone",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "decomposition",
      "skills": [
        "sensors",
        "file",
        "dict",
        "func"
      ],
      "hints": [
        "Sort sensor keys before formatting lines so output order is stable.",
        "Compute stats and format strings before writing to disk.",
        "Verify by reading the saved file back at the very end."
      ],
      "examTag": "final",
      "title": "Plan: Assemble & Verify the Final Sensor Report",
      "prompt": "Order the steps to generate a reproducible report file and verify its integrity in `main()`.",
      "pool": [
        "Format each sensor summary line with f-strings to fixed decimal precision.",
        "Append the rejected-row total and write all lines to `report.txt` inside a `with` block.",
        "Sort sensor IDs alphabetically so report output is deterministic across runs.",
        "For each sensor, compute count, min, max, and mean from its non-empty clean list.",
        "Save the report only in memory without writing to disk.",
        "Compute `sum(vals) / len(vals)` before checking whether `vals` is empty.",
        "Read `report.txt` back in `'r'` mode to verify the saved file is non-empty and complete."
      ],
      "expectedCount": 5
    }
  ],
  "parsons": [
    {
      "id": "p-w08-csv-join",
      "week": 8,
      "w": 8,
      "topicId": "w08_strings",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "construction",
      "skills": [
        "str",
        "list"
      ],
      "hints": [
        "Split on commas, strip spaces, and uppercase each piece.",
        "In Python, the separator string calls `.join(parts)`, not `parts.join(',')`.",
        "Exclude the decoy that splits on whitespace."
      ],
      "examTag": "final",
      "title": "Rebuild a Clean CSV Row",
      "goal": {
        "input": "clean_row(' t1 , 22.5 , ok ')",
        "output": "'T1,22.5,OK'"
      },
      "pool": [
        "    return parts.join(',')",
        "    parts = line.split()",
        "    parts = [p.strip().upper() for p in line.split(',')]",
        "def clean_row(line):",
        "    return ','.join(parts)"
      ],
      "tests": [
        {
          "name": "Padded row",
          "expr": "clean_row(' t1 , 22.5 , ok ')"
        },
        {
          "name": "Single field",
          "expr": "clean_row('  s1  ')"
        }
      ]
    },
    {
      "id": "p-w08-count-digits",
      "week": 8,
      "w": 8,
      "topicId": "w08_strings",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "construction",
      "skills": [
        "str",
        "for"
      ],
      "hints": [
        "Initialize `total = 0` once before the loop, not inside it.",
        "Check `ch.isdigit()` inside the character loop.",
        "Return `total` only after the loop finishes."
      ],
      "examTag": "final",
      "title": "Count Digits in a Device Code",
      "goal": {
        "input": "count_digits('SN-48B2')",
        "output": "3"
      },
      "pool": [
        "            total += 1",
        "        return total",
        "    for ch in code:",
        "    return total",
        "        total = 0",
        "    total = 0",
        "def count_digits(code):",
        "        if ch.isdigit():"
      ],
      "tests": [
        {
          "name": "Serial code",
          "expr": "count_digits('SN-48B2')"
        },
        {
          "name": "No digits",
          "expr": "count_digits('ALPHA')"
        }
      ]
    },
    {
      "id": "p-w09-c-to-f-fn",
      "week": 9,
      "w": 9,
      "topicId": "w09_funcs",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "construction",
      "skills": [
        "func"
      ],
      "hints": [
        "Multiply `c * 9 / 5` BEFORE adding 32.",
        "Use `return` instead of `print()` so callers receive the float.",
        "Check indentation of the body lines inside `def`."
      ],
      "examTag": "final",
      "title": "Assemble a Conversion Function",
      "goal": {
        "input": "c_to_f(25)",
        "output": "77.0"
      },
      "pool": [
        "    f = c * 9 / 5 + 32",
        "    f = (c + 32) * 9 / 5",
        "    return round(f, 1)",
        "    print(round(f, 1))",
        "def c_to_f(c):"
      ],
      "tests": [
        {
          "name": "25 C",
          "expr": "c_to_f(25)"
        },
        {
          "name": "0 C",
          "expr": "c_to_f(0)"
        }
      ]
    },
    {
      "id": "p-w09-first-over-limit",
      "week": 9,
      "w": 9,
      "topicId": "w09_funcs",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "construction",
      "skills": [
        "func",
        "for",
        "cond"
      ],
      "hints": [
        "Return `n` immediately when `n > limit`.",
        "Place `return None` aligned with `for`, NOT inside the loop.",
        "Skip the decoy `else:` branch that would exit too early."
      ],
      "examTag": "final",
      "title": "First Reading Over Threshold",
      "goal": {
        "input": "first_over([18, 25, 31], 24)",
        "output": "25"
      },
      "pool": [
        "            return None",
        "            return n",
        "def first_over(nums, limit):",
        "    for n in nums:",
        "        else:",
        "        if n > limit:",
        "    return None"
      ],
      "tests": [
        {
          "name": "Match in middle",
          "expr": "first_over([18, 25, 31], 24)"
        },
        {
          "name": "No match",
          "expr": "first_over([10, 20], 25)"
        }
      ]
    },
    {
      "id": "p-w10-compose-helpers",
      "week": 10,
      "w": 10,
      "topicId": "w10_scope",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "decomposition",
      "skills": [
        "scope",
        "func"
      ],
      "hints": [
        "Define `raw_watts` cleanly with parameters `v` and `i`.",
        "Call `raw_watts(v, i)` inside `adjusted_watts` and store it in a local variable.",
        "Avoid unnecessary `global` or `print()` decoys."
      ],
      "examTag": "final",
      "title": "Compose Two Pure Helpers",
      "goal": {
        "input": "adjusted_watts(10, 2)",
        "output": "18.0"
      },
      "pool": [
        "    return round(p * eff, 2)",
        "def raw_watts(v, i):",
        "    global p",
        "def adjusted_watts(v, i, eff=0.9):",
        "    return v * i",
        "    print(round(p * eff, 2))",
        "    p = raw_watts(v, i)"
      ],
      "tests": [
        {
          "name": "Default eff",
          "expr": "adjusted_watts(10, 2)"
        },
        {
          "name": "Custom eff",
          "expr": "adjusted_watts(12, 5, 0.5)"
        }
      ]
    },
    {
      "id": "p-w11-safe-float",
      "week": 11,
      "w": 11,
      "topicId": "w11_errors",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "construction",
      "skills": [
        "exceptions",
        "func"
      ],
      "hints": [
        "Attempt `float(text)` inside `try:`.",
        "Catch `ValueError` specifically (not `IndexError`).",
        "Return `None` rather than `0.0` for invalid text."
      ],
      "examTag": "final",
      "title": "Build a Safe Float Parser",
      "goal": {
        "input": "to_float('bad')",
        "output": "None"
      },
      "pool": [
        "    except IndexError:",
        "def to_float(text):",
        "        return 0.0",
        "        return None",
        "    try:",
        "        return float(text)",
        "    except ValueError:"
      ],
      "tests": [
        {
          "name": "Valid float",
          "expr": "to_float('23.5')"
        },
        {
          "name": "Bad string",
          "expr": "to_float('bad')"
        }
      ]
    },
    {
      "id": "p-w11-try-else-count",
      "week": 11,
      "w": 11,
      "topicId": "w11_errors",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "construction",
      "skills": [
        "exceptions",
        "for"
      ],
      "hints": [
        "Increment `ok` only when `int(tok)` succeeds (inside `else:`).",
        "Skip invalid tokens in `except ValueError:`.",
        "Exclude the decoy `finally:` block that would reset or miscount."
      ],
      "examTag": "final",
      "title": "Count Valid Integers With try/except/else",
      "goal": {
        "input": "count_ints(['4', 'x', '9'])",
        "output": "2"
      },
      "pool": [
        "            continue",
        "def count_ints(tokens):",
        "            ok = 0",
        "        except ValueError:",
        "    return ok",
        "        try:",
        "    ok = 0",
        "            int(tok)",
        "        else:",
        "            ok += 1",
        "    for tok in tokens:",
        "        finally:"
      ],
      "tests": [
        {
          "name": "Mixed tokens",
          "expr": "count_ints(['4', 'x', '9'])"
        },
        {
          "name": "None valid",
          "expr": "count_ints(['a', 'b'])"
        }
      ]
    },
    {
      "id": "p-w12-read-nonempty",
      "week": 12,
      "w": 12,
      "topicId": "w12_files",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "construction",
      "skills": [
        "file",
        "list"
      ],
      "hints": [
        "Open the file in read mode `'r'`, never `'w'`.",
        "Check `if line.strip():` to skip empty lines.",
        "Append the stripped string so `'\\n'` is not kept."
      ],
      "examTag": "final",
      "title": "Read Stripped Lines With Context Manager",
      "goal": {
        "input": "read_clean('notes.txt')",
        "output": "['A', 'B']"
      },
      "pool": [
        "def read_clean(filename):",
        "    with open(filename, 'r') as f:",
        "    with open(filename, 'w') as f:",
        "    return lines",
        "            if line.strip():",
        "                lines.append(line)",
        "        for line in f:",
        "    lines = []",
        "                lines.append(line.strip())"
      ],
      "tests": [
        {
          "name": "Two lines with blank",
          "expr": "read_clean('notes.txt')"
        },
        {
          "name": "Empty file",
          "expr": "read_clean('empty.txt')"
        }
      ],
      "files": {
        "notes.txt": "A\n\n  B  \n",
        "empty.txt": "\n",
        "three.txt": "X\nY\nZ"
      }
    },
    {
      "id": "p-w13-mask-count",
      "week": 13,
      "w": 13,
      "topicId": "w13_numpy",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "construction",
      "skills": [
        "numpy"
      ],
      "hints": [
        "Convert `vals` into a NumPy array first.",
        "Combine two NumPy comparisons with `&`, never Python's `and`.",
        "Sum the Boolean mask to count True entries."
      ],
      "examTag": "final",
      "title": "Count NumPy Values Inside a Range",
      "goal": {
        "input": "in_band([5, 15, 25, 35], 10, 30)",
        "output": "2"
      },
      "pool": [
        "import numpy as np",
        "    return int(mask.sum())",
        "    return mask.mean()",
        "    mask = (a >= lo) and (a <= hi)",
        "    a = np.array(vals, dtype=float)",
        "    mask = (a >= lo) & (a <= hi)",
        "def in_band(vals, lo, hi):"
      ],
      "tests": [
        {
          "name": "Two in band",
          "expr": "in_band([5, 15, 25, 35], 10, 30)"
        },
        {
          "name": "Boundaries included",
          "expr": "in_band([10, 30], 10, 30)"
        }
      ]
    },
    {
      "id": "p-w14-clean-pair",
      "week": 14,
      "w": 14,
      "topicId": "w14_capstone",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "integration",
      "skills": [
        "sensors",
        "exceptions",
        "str"
      ],
      "hints": [
        "Reject lines whose split length is not 2 before converting to float.",
        "Use `float()` (not `int()`) inside `try/except ValueError` so decimal temperatures work.",
        "Apply the inclusive `-50 <= val <= 80` check before returning the tuple."
      ],
      "examTag": "final",
      "title": "Assemble a Single-Row Sensor Validator",
      "goal": {
        "input": "parse_ok('T1,22.5')",
        "output": "('T1', 22.5)"
      },
      "pool": [
        "        return None",
        "    parts = [p.strip() for p in line.split(',')]",
        "        return None",
        "    if len(parts) != 2:",
        "    try:",
        "    except ValueError:",
        "    if len(parts) == 2:",
        "        val = int(parts[1])",
        "def parse_ok(line):",
        "    return (parts[0], val) if -50 <= val <= 80 else None",
        "        val = float(parts[1])"
      ],
      "tests": [
        {
          "name": "Valid row",
          "expr": "parse_ok('T1,22.5')"
        },
        {
          "name": "Bad float",
          "expr": "parse_ok('T1,ERR')"
        }
      ]
    }
  ],
  "botLevels": [
    {
      "id": "bot-w09-helper-fn",
      "title": "Inspection Bays",
      "week": 9,
      "w": 9,
      "topicId": "w09_funcs",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "construction",
      "skills": [
        "func",
        "for"
      ],
      "hints": [
        "Notice all three bays sit 3 squares apart along the northern wall.",
        "Inside `check_bay()`, move one square, turn left into the bay, turn around, exit back to the corridor facing east, then move two squares forward.",
        "Call your `check_bay()` helper three times with a `for` loop to finish right on the goal flag."
      ],
      "examTag": "final",
      "story": "Three identical sensor bays branch off the main factory corridor. Each bay holds a calibration token.",
      "task": "Collect every coin and reach the goal flag. Define one helper function `check_bay()` for one bay cycle, then call it in a loop. Par: at most 12 statements and 15 energy.",
      "api": [
        "move()",
        "turn_left()",
        "turn_right()",
        "coins_left()"
      ],
      "par": {
        "statements": 12,
        "energy": 15
      },
      "coins": true,
      "clear": false,
      "maps": [
        {
          "grid": [
            "############",
            "##c##c##c###",
            "#>........G#",
            "############"
          ],
          "energy": 20
        }
      ],
      "starter": "def check_bay():\n    # enter one bay, grab the coin, return to the corridor, advance to next bay\n    move()\n\ncheck_bay()\n"
    },
    {
      "id": "bot-w10-patrol-lib",
      "title": "Patrol Mini-Library",
      "week": 10,
      "w": 10,
      "topicId": "w10_scope",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "integration",
      "skills": [
        "scope",
        "func",
        "while",
        "cond"
      ],
      "hints": [
        "Make `step_safe()` handle a single square: if `enemy_ahead()` is True, call `attack()`, then call `move()`.",
        "Have `clear_lane()` loop `while not wall_ahead():` and call `step_safe()` so it works on corridors of any length.",
        "Compose three `clear_lane()` calls separated by `turn_right()` to navigate the U-shaped wing on both maps."
      ],
      "examTag": "final",
      "story": "Two different plant wings have the same U-shaped corridor layout, but different lengths and guard positions!",
      "task": "Clear every guard bug, collect every coin, and reach the goal on BOTH maps using a 2-function mini-library (`step_safe()` and `clear_lane()`). Par: at most 13 statements.",
      "api": [
        "move()",
        "turn_left()",
        "turn_right()",
        "attack()",
        "wall_ahead()",
        "enemy_ahead()"
      ],
      "par": {
        "statements": 13,
        "energy": 26
      },
      "coins": true,
      "clear": true,
      "maps": [
        {
          "grid": [
            "#########",
            "#>..E.c.#",
            "#######.#",
            "#G.c.E..#",
            "#########"
          ],
          "energy": 28
        },
        {
          "grid": [
            "###########",
            "#>.E..c.E.#",
            "#########.#",
            "#G.E..c...#",
            "###########"
          ],
          "energy": 32
        }
      ],
      "starter": "def step_safe():\n    # attack if an enemy is ahead, then move one square\n    pass\n\ndef clear_lane():\n    # keep stepping safely until a wall is ahead\n    pass\n"
    }
  ],
  "bugbot": [
    {
      "id": "bb-w08-csv-count",
      "fn": "count_fields",
      "week": 8,
      "w": 8,
      "topicId": "w08_strings",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "diagnosis",
      "skills": [
        "str",
        "list"
      ],
      "hints": [
        "Test the function mentally on a string that contains no values at all.",
        "Recall that `''.split(',')` returns `['']`, a list of length 1 rather than 0.",
        "Try passing an empty string or spaces-only string."
      ],
      "examTag": "final",
      "promise": "Returns how many comma-separated values appear in `line`. An empty or whitespace-only string has 0 values.",
      "buggy": "def count_fields(line):\n    return len(line.split(','))\n",
      "sample": "\"T1,22.5,OK\"",
      "hint": "What does `''.split(',')` return in Python?"
    },
    {
      "id": "bb-w09-first-positive",
      "fn": "first_positive",
      "week": 9,
      "w": 9,
      "topicId": "w09_funcs",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "diagnosis",
      "skills": [
        "func",
        "for",
        "cond"
      ],
      "hints": [
        "Trace the loop when `nums[0]` is 0 or negative.",
        "Because `return None` sits inside the loop body, the loop never reaches `nums[1]`.",
        "Pass a list starting with a non-positive number followed by a positive number."
      ],
      "examTag": "final",
      "promise": "Returns the first strictly positive integer (> 0) in a non-empty list `nums`, or `None` if no positive integer exists.",
      "buggy": "def first_positive(nums):\n    for n in nums:\n        if n > 0:\n            return n\n        return None\n",
      "sample": "[4, -1, 2]",
      "hint": "Look at the indentation of `return None` — what happens if the FIRST item is not positive?"
    },
    {
      "id": "bb-w11-safe-div",
      "fn": "safe_ratio",
      "week": 11,
      "w": 11,
      "topicId": "w11_errors",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "diagnosis",
      "skills": [
        "exceptions",
        "func",
        "cond"
      ],
      "hints": [
        "Look at line 2: is the function guarding the numerator `a` or the denominator `b`?",
        "What happens when `a` is non-zero and `b` is 0?",
        "Pass two integers where the first is non-zero and the second is zero."
      ],
      "examTag": "final",
      "promise": "Returns `a // b` for two integers `a` and `b`, or `0` if `b` is zero (must never crash).",
      "buggy": "def safe_ratio(a, b):\n    if a == 0:\n        return 0\n    return a // b\n",
      "sample": "12, 4",
      "hint": "Check WHICH parameter the guard checks for zero!"
    },
    {
      "id": "bb-w12-csv-sum",
      "fn": "sum_csv_ints",
      "week": 12,
      "w": 12,
      "topicId": "w12_files",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "diagnosis",
      "skills": [
        "file",
        "str",
        "exceptions"
      ],
      "hints": [
        "Trace `'10\\n20\\n'.split('\\n')`.",
        "What happens when `int('')` runs on an empty line?",
        "Try passing a multi-line string with a trailing newline or a blank line between numbers."
      ],
      "examTag": "final",
      "promise": "Returns the sum of all integer lines in multi-line text `text`, ignoring blank or whitespace-only lines.",
      "buggy": "def sum_csv_ints(text):\n    total = 0\n    for line in text.split('\\n'):\n        total += int(line)\n    return total\n",
      "sample": "\"10\\n20\\n30\"",
      "hint": "Real files almost always end with a trailing `'\\n'` — what does `text.split('\\n')` put at the end?"
    }
  ],
  "golf": [
    {
      "id": "golf-w08-csv-clean",
      "title": "Compact CSV Cleaner",
      "fn": "clean_csv_tokens",
      "short": 2,
      "week": 8,
      "w": 8,
      "topicId": "w08_strings",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "transfer",
      "skills": [
        "str",
        "list"
      ],
      "hints": [
        "Split on `','` first, then strip each field.",
        "Filter out fields that are empty after `.strip()`.",
        "For shortest par, combine a generator expression directly inside `','.join(...)`."
      ],
      "examTag": "final",
      "task": "Write `clean_csv_tokens(line)`. Split `line` on `','`, strip whitespace around each piece, drop empty pieces, uppercase the rest, and join them with `','`.\n\nExample: `clean_csv_tokens(' t1 , , 22.5 , ok ')` -> `'T1,22.5,OK'`.",
      "prompt": "Write `clean_csv_tokens(line)`. Split `line` on `','`, strip whitespace around each piece, drop empty pieces, uppercase the rest, and join them with `','`.\n\nExample: `clean_csv_tokens(' t1 , , 22.5 , ok ')` -> `'T1,22.5,OK'`.",
      "starter": "def clean_csv_tokens(line):\n    pass\n",
      "tests": [
        {
          "name": "Padded with gap",
          "expr": "clean_csv_tokens(' t1 , , 22.5 , ok ')"
        },
        {
          "name": "Already clean",
          "expr": "clean_csv_tokens('A,B,C')"
        }
      ]
    },
    {
      "id": "golf-w13-col-peaks",
      "title": "Column Peaks One-Liner",
      "fn": "col_peaks",
      "short": 2,
      "week": 13,
      "w": 13,
      "topicId": "w13_numpy",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "transfer",
      "skills": [
        "numpy",
        "list"
      ],
      "hints": [
        "Remember column 0 consists of `row[0]` from every row, column 1 of `row[1]`, and so on.",
        "Avoid initializing column maxima to 0 because grids can contain all-negative readings.",
        "For shortest par, Python's `zip(*grid)` transposes rows into columns cleanly (or use NumPy `axis=0`)."
      ],
      "examTag": "final",
      "task": "Write `col_peaks(grid)`. Given a non-empty rectangular 2D list of numbers, return a Python list containing the maximum value of each column.\n\nExample: `col_peaks([[1, 8, 3], [5, 2, 4]])` -> `[5, 8, 4]`.",
      "prompt": "Write `col_peaks(grid)`. Given a non-empty rectangular 2D list of numbers, return a Python list containing the maximum value of each column.\n\nExample: `col_peaks([[1, 8, 3], [5, 2, 4]])` -> `[5, 8, 4]`.",
      "starter": "def col_peaks(grid):\n    pass\n",
      "tests": [
        {
          "name": "2x3 grid",
          "expr": "col_peaks([[1, 8, 3], [5, 2, 4]])"
        },
        {
          "name": "All negative",
          "expr": "col_peaks([[-5, -9], [-2, -12], [-8, -3]])"
        }
      ]
    }
  ],
  "professor": [
    {
      "id": "prof-w08-char-freq",
      "title": "The Repeated Character Scan",
      "fn": "most_frequent_char",
      "week": 8,
      "w": 8,
      "topicId": "w08_strings",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "transfer",
      "skills": [
        "str",
        "dict",
        "efficiency"
      ],
      "hints": [
        "The professor's nested loop does O(n^2) character comparisons.",
        "Count every character in ONE pass using a dictionary `counts`.",
        "Python dictionaries preserve first-seen insertion order, so scanning `counts` with strict `>` naturally keeps the earliest tie."
      ],
      "examTag": "final",
      "task": "`most_frequent_char(text)` returns the character appearing most often in non-empty `text` (ties keep the earliest character in `text`). The professor rescans the entire string with `text.count(ch)` on every single character! Beat the professor with a single-pass dictionary.",
      "prompt": "`most_frequent_char(text)` returns the character appearing most often in non-empty `text` (ties keep the earliest character in `text`). The professor rescans the entire string with `text.count(ch)` on every single character! Beat the professor with a single-pass dictionary.",
      "professor": "def most_frequent_char(text):\n    best_ch = text[0]\n    best_cnt = 0\n    for ch in text:\n        c = 0\n        for other in text:\n            if other == ch:\n                c += 1\n        if c > best_cnt:\n            best_cnt = c\n            best_ch = ch\n    return best_ch\n",
      "tests": [
        {
          "name": "Short word",
          "expr": "most_frequent_char('telemetry')"
        },
        {
          "name": "Tie keeps first",
          "expr": "most_frequent_char('aabbcc')"
        },
        {
          "name": "Long sensor string",
          "expr": "most_frequent_char('T1_OK_T2_WARN_' * 12 + 'ZZZZZZZZZZZZZZZZZZZZZZZZZ')"
        }
      ]
    },
    {
      "id": "prof-w13-mask-sum",
      "title": "Vectorize the Threshold Sum",
      "fn": "sum_above",
      "week": 13,
      "w": 13,
      "topicId": "w13_numpy",
      "difficulty": "stretch",
      "diff": 4,
      "cognitive": "transfer",
      "skills": [
        "numpy",
        "efficiency"
      ],
      "hints": [
        "Nested Python loops pay interpreter overhead on every single cell of the 2D table.",
        "Convert `table` to a NumPy float array with `np.array(table, dtype=float)`.",
        "Use a Boolean mask `a[a > limit].sum()` so NumPy filters and sums in compiled C."
      ],
      "examTag": "final",
      "task": "`sum_above(table, limit)` returns the sum (as a Python float) of all entries strictly greater than `limit` in a 2D list `table`. The professor visits every cell with nested Python loops! Beat the professor using NumPy Boolean masking.",
      "prompt": "`sum_above(table, limit)` returns the sum (as a Python float) of all entries strictly greater than `limit` in a 2D list `table`. The professor visits every cell with nested Python loops! Beat the professor using NumPy Boolean masking.",
      "professor": "def sum_above(table, limit):\n    total = 0.0\n    for r in range(len(table)):\n        for c in range(len(table[r])):\n            if table[r][c] > limit:\n                total += table[r][c]\n    return round(float(total), 2)\n",
      "tests": [
        {
          "name": "Small 2x3",
          "expr": "sum_above([[10, 25, 30], [5, 40, 15]], 20)"
        },
        {
          "name": "None above",
          "expr": "sum_above([[1, 2], [3, 4]], 10)"
        },
        {
          "name": "20x15 sensor grid",
          "expr": "sum_above([[r * 2 + c for c in range(15)] for r in range(20)], 30)"
        }
      ]
    }
  ],
  "rooms": [
    {
      "id": "sensor-vault",
      "title": "Escape the Sensor Vault",
      "week": 14,
      "w": 14,
      "topicId": "w14_capstone",
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "integration",
      "xp": 160,
      "skills": [
        "str",
        "func",
        "scope",
        "exceptions",
        "file",
        "numpy",
        "sensors"
      ],
      "hints": [
        "Solve each of the four terminals (`Tag`, `Calibration`, `Log`, `Mask`) in order.",
        "Trace strings, local vs global scope, exception handling, and NumPy masks carefully before submitting.",
        "Once all four clues are unlocked, trace the final Vault Door script on your four verified outputs."
      ],
      "examTag": "final",
      "intro": "The environmental vault sealed during a power surge. Four terminals hold Python diagnostics from Weeks 8–14. Predict each terminal's exact output to unlock the final Vault Door keypad.",
      "objects": [
        {
          "id": "tag",
          "name": "Tag Terminal",
          "sprite": "note",
          "ask": "A dusty label printer displays this string script. What exact text does it print?",
          "code": "raw = \"  sEn-42:ok \\n\"\npart = raw.strip().split(\":\")[0].upper()\nprint(part[-2:] + part[0])\n",
          "hints": [
            "Strip whitespace and split on ':' first, keeping index 0.",
            "Uppercase the resulting tag before slicing.",
            "Combine the last two characters (`[-2:]`) with the first character (`[0]`)."
          ]
        },
        {
          "id": "cal",
          "name": "Calibration Unit",
          "sprite": "computer",
          "ask": "The calibration terminal shows a scope check. What integer does it print?",
          "code": "offset = 10\n\ndef adjust(v, gain=2):\n    offset = 3\n    return v * gain + offset\n\nprint(adjust(4) + offset)\n",
          "hints": [
            "Compute adjust(4) using its default gain=2 and local offset=3.",
            "Remember assigning `offset = 3` inside adjust() does NOT modify the global offset.",
            "Add the returned value of adjust(4) to the outer global offset."
          ]
        },
        {
          "id": "log",
          "name": "Fault Log Box",
          "sprite": "box",
          "ask": "A black-box logger recovers partial CSV rows using try/except. What number does it print?",
          "code": "lines = [\"T1,18\", \"T2,ERR\", \"T3,24\", \"BAD\"]\ntotal = 0\nfor ln in lines:\n    parts = ln.split(\",\")\n    try:\n        total += int(parts[1])\n    except (ValueError, IndexError):\n        total += 1\nprint(total)\n",
          "hints": [
            "Trace each of the 4 strings in `lines` through `ln.split(',')`.",
            "Check which lines trigger ValueError vs IndexError — both enter the except block adding 1.",
            "Sum all four contributions into `total`."
          ]
        },
        {
          "id": "mask",
          "name": "Array Dial",
          "sprite": "dial",
          "ask": "The sensor-array dial filters readings with a NumPy Boolean mask. What two numbers does it print?",
          "code": "import numpy as np\na = np.array([[10, 25], [30, 15], [40, 20]])\nhi = a[a >= 25]\nprint(int(hi.size), int(hi.sum()))\n",
          "hints": [
            "Notice the comparison is `>= 25` (inclusive of 25).",
            "List every element in the 3x2 array that is at least 25.",
            "Report both the count (`size`) and total (`sum`) separated by a single space."
          ]
        }
      ],
      "door": {
        "name": "Vault Door",
        "sprite": "door",
        "ask": "The Vault Door runs this synthesis script on your four terminal clues. What exact 5-digit code unlocks the vault?",
        "template": "clues = [{tag}, {cal}, {log}, {mask}]\ncode = clues[0][0] + clues[1][-1] + clues[2][0] + clues[3].split()[1]\nprint(code)\n",
        "hints": [
          "Substitute your four verified clue strings into `clues`.",
          "Pick character 0 of clue 0, last char of clue 1, char 0 of clue 2, and the second word of clue 3.",
          "Concatenate all four strings in order with no spaces."
        ]
      }
    }
  ],
  "explain": [
    {
      "id": "exp-w09-print-vs-return",
      "week": 9,
      "w": 9,
      "topicId": "w09_funcs",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "comprehension",
      "skills": [
        "func"
      ],
      "hints": [
        "Think about what value a function hands back when it has no return statement.",
        "Compare displaying a number on screen vs sending a value to a caller.",
        "What happens when Python evaluates `None * distance`?"
      ],
      "examTag": "final",
      "title": "Why Return Beats Print Inside Calculations",
      "q": "Your function `force(mass, accel)` works in a print test, but fails when another function computes `work = force(5, 2) * distance`. Why?",
      "code": "def force(m, a):\n    print(m * a)\n",
      "options": [
        "Functions in Python can only be called once if they contain print().",
        "print() only writes text to the console and leaves the function returning None, which cannot be multiplied.",
        "The parameter names m and a must match the caller's variable names.",
        "Multiplication requires converting the result to a string with str() first."
      ]
    },
    {
      "id": "exp-w10-local-lifetime",
      "week": 10,
      "w": 10,
      "topicId": "w10_scope",
      "difficulty": "basic",
      "diff": 1,
      "cognitive": "comprehension",
      "skills": [
        "scope",
        "func"
      ],
      "hints": [
        "Recall what scope variables assigned inside a `def` block belong to.",
        "What happens to a function's local variables once it returns?",
        "Compare local frames with shared global variables."
      ],
      "examTag": "final",
      "title": "Why Local Variables Do Not Clash Across Helpers",
      "q": "In a sensor mini-library, both `mean_temp(vals)` and `mean_pressure(vals)` use a local variable named `total`. Why is this completely safe?",
      "code": "def mean_temp(vals):\n    total = sum(vals)\n    return total / len(vals)\n",
      "options": [
        "Local variables are shared only when two functions have the same number of parameters.",
        "Python automatically renames the second function's variable to total_2 in the source file.",
        "Each function call creates its own isolated local scope that disappears when the call returns.",
        "Variables named total are read-only constants in Python."
      ]
    },
    {
      "id": "exp-w11-specific-except",
      "week": 11,
      "w": 11,
      "topicId": "w11_errors",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "comprehension",
      "skills": [
        "exceptions",
        "debug"
      ],
      "hints": [
        "What exception does Python raise when `prts` is misspelled?",
        "Which exceptions does a bare `except:` catch compared to `except ValueError:`?",
        "Think about how to catch expected bad data without hiding coding typos."
      ],
      "examTag": "final",
      "title": "Why Specific Exceptions Prevent Silent Bugs",
      "q": "A student wrapped their CSV parser in a bare `except: return None`. Later they misspelled `parts` as `prts`, yet the function silently returned `None` with no traceback. Why?",
      "code": "try:\n    return float(prts[1])\nexcept:\n    return None\n",
      "options": [
        "NameError can only occur outside functions.",
        "float() automatically turns undefined variables into None.",
        "Python ignores misspelled variable names inside any try block even with `except ValueError:`.",
        "A bare except catches NameError as well as ValueError, hiding the typo instead of letting it surface."
      ]
    },
    {
      "id": "exp-w14-validate-before-stats",
      "week": 14,
      "w": 14,
      "topicId": "w14_capstone",
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "comprehension",
      "skills": [
        "sensors",
        "exceptions",
        "func"
      ],
      "hints": [
        "Think about how many downstream stages (stats, clean CSV, plots) need the validated records.",
        "Consider how much easier it is to test range validation separately from averaging.",
        "Recall the principle of single-responsibility pipeline stages."
      ],
      "examTag": "final",
      "title": "Why Separate Cleaning From Summary Computation",
      "q": "In the Sensor Log capstone, why is `clean_sensor_rows()` kept separate from `compute_sensor_stats()` rather than mixing validation inside the statistics loop?",
      "code": "valid, rejected = clean_sensor_rows(raw_rows)\nstats = compute_sensor_stats(valid)\n",
      "options": [
        "Python forbids calling float() and min() inside the same function.",
        "Dictionaries cannot be created inside a function that also uses try/except.",
        "Each stage has one clear job, can be tested independently, and clean rows can be reused for CSV export, stats, and plotting without re-validating.",
        "File objects close automatically only when there are at least two functions."
      ]
    }
  ],
  "bosses": [
    {
      "id": "boss-midterm",
      "name": "Midterm Sentinel",
      "title": "Mid-Course Boss (Weeks 1–7)",
      "subtitle": "Variables, operators, conditionals, loops, lists, dicts & tuples",
      "world": "w7",
      "sprite": "dragon",
      "week": 7,
      "w": 7,
      "weeks": [
        1,
        2,
        3,
        4,
        5,
        6,
        7
      ],
      "topicId": "w07_dicts",
      "topicIds": [
        "w01_vars",
        "w02_ops",
        "w03_cond",
        "w04_for",
        "w05_while",
        "w06_lists",
        "w07_dicts"
      ],
      "hp": 10000,
      "classHp": 60000,
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "integration",
      "skills": [
        "vars",
        "types_ops",
        "cond",
        "for",
        "while",
        "list",
        "dict",
        "tuple"
      ],
      "examTag": "final",
      "milestone": "midterm",
      "line": "Guards the midpoint of CP1: only fluent tracing and debugging across Weeks 1–7 breaks its armor.",
      "stages": [
        "predict",
        "bug",
        "code",
        "decompose"
      ],
      "hints": [
        "Review operator precedence, elif order, loop boundaries, and list/dict operations.",
        "Trace edge cases such as empty collections and negative numbers before submitting.",
        "Mix quick prediction hits with high-damage bug-fix and coding strikes."
      ]
    },
    {
      "id": "boss-loops",
      "name": "Loop Master",
      "title": "Loop Master Boss (Weeks 4–6)",
      "subtitle": "for loops, while loops, break/continue & list accumulators",
      "world": "w6",
      "sprite": "loop",
      "week": 6,
      "w": 6,
      "weeks": [
        4,
        5,
        6
      ],
      "topicId": "w06_lists",
      "topicIds": [
        "w04_for",
        "w05_while",
        "w06_lists"
      ],
      "hp": 9000,
      "classHp": 55000,
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "transfer",
      "skills": [
        "for",
        "while",
        "loops_control",
        "list"
      ],
      "examTag": "final",
      "milestone": "loops",
      "line": "Traps careless coders in off-by-one loops and infinite cycles.",
      "stages": [
        "predict",
        "bug",
        "code",
        "parsons"
      ],
      "hints": [
        "Watch range() stop values, loop-variable updates, and accumulator initializations.",
        "Distinguish break (exit loop) from continue (skip to next iteration).",
        "Watch list aliasing vs copying when mutating inside loops."
      ]
    },
    {
      "id": "boss-data",
      "name": "Data Dungeon Sovereign",
      "title": "Data Dungeon Boss (Weeks 6–8 & 2D Tables)",
      "subtitle": "Lists, dictionaries, tuples, strings & 2D table processing",
      "world": "w8",
      "sprite": "hydra",
      "week": 8,
      "w": 8,
      "weeks": [
        6,
        7,
        8,
        13
      ],
      "topicId": "w08_strings",
      "topicIds": [
        "w06_lists",
        "w07_dicts",
        "w08_strings",
        "w13_numpy"
      ],
      "hp": 10500,
      "classHp": 62000,
      "difficulty": "intermediate",
      "diff": 2,
      "cognitive": "integration",
      "skills": [
        "list",
        "dict",
        "tuple",
        "str",
        "numpy"
      ],
      "examTag": "final",
      "milestone": "data",
      "line": "Twists messy CSV strings, nested dictionaries, and 2D sensor grids into one labyrinth.",
      "stages": [
        "predict",
        "bug",
        "code",
        "decompose"
      ],
      "hints": [
        "Remember strings are immutable and dict lookups on missing keys raise KeyError.",
        "In 2D tables, index [row][col] and check axis=0 vs axis=1 in NumPy.",
        "Strip whitespace before parsing delimited text fields."
      ]
    },
    {
      "id": "boss-funcs",
      "name": "Function Forge Titan",
      "title": "Function Forge Boss (Weeks 9–10)",
      "subtitle": "Parameters, return vs print, defaults, scope & mini-libraries",
      "world": "w10",
      "sprite": "wizard",
      "week": 10,
      "w": 10,
      "weeks": [
        9,
        10
      ],
      "topicId": "w10_scope",
      "topicIds": [
        "w09_funcs",
        "w10_scope"
      ],
      "hp": 10500,
      "classHp": 62000,
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "transfer",
      "skills": [
        "func",
        "scope"
      ],
      "examTag": "final",
      "milestone": "functions",
      "line": "Forges shadowed variables, mutable defaults, and print-only traps for unwary engineers.",
      "stages": [
        "predict",
        "bug",
        "code",
        "decompose"
      ],
      "hints": [
        "Always check whether a helper returns a value or accidentally prints and returns None.",
        "Trace local vs global scope carefully — assigning inside a def creates a local name.",
        "Prefer composing small pure functions over mutating global state."
      ]
    },
    {
      "id": "boss-errors",
      "name": "Error Fortress Warden",
      "title": "Error Fortress Boss (Weeks 11–12)",
      "subtitle": "try/except/else/finally, raise, file modes & CSV I/O",
      "world": "w12",
      "sprite": "guardian",
      "week": 12,
      "w": 12,
      "weeks": [
        11,
        12
      ],
      "topicId": "w12_files",
      "topicIds": [
        "w11_errors",
        "w12_files"
      ],
      "hp": 11500,
      "classHp": 65000,
      "difficulty": "challenging",
      "diff": 3,
      "cognitive": "integration",
      "skills": [
        "exceptions",
        "debug",
        "file",
        "str"
      ],
      "examTag": "final",
      "milestone": "errors_files",
      "line": "Hurls corrupt CSV lines, missing files, and exception-order traps from the fortress walls.",
      "stages": [
        "predict",
        "bug",
        "code",
        "decompose"
      ],
      "hints": [
        "Catch specific exceptions in most-specific-first order; else runs only on success, finally always runs.",
        "Use `with open(...)` and check file mode ('r', 'w', 'a') carefully.",
        "Skip CSV headers and strip trailing newlines from file lines."
      ]
    },
    {
      "id": "boss-sensor",
      "name": "Sensor Rescue Overlord",
      "title": "Final Boss — Sensor Rescue (Weeks 1–14)",
      "subtitle": "Full 14-week cumulative final-exam rescue mission across all CP1 skills",
      "world": "w14",
      "sprite": "kraken",
      "week": 14,
      "w": 14,
      "weeks": [
        1,
        2,
        3,
        4,
        5,
        6,
        7,
        8,
        9,
        10,
        11,
        12,
        13,
        14
      ],
      "topicId": "w14_capstone",
      "topicIds": [
        "w01_vars",
        "w02_ops",
        "w03_cond",
        "w04_for",
        "w05_while",
        "w06_lists",
        "w07_dicts",
        "w08_strings",
        "w09_funcs",
        "w10_scope",
        "w11_errors",
        "w12_files",
        "w13_numpy",
        "w14_capstone"
      ],
      "hp": 14000,
      "classHp": 80000,
      "difficulty": "stretch",
      "diff": 4,
      "cognitive": "integration",
      "skills": [
        "sensors",
        "file",
        "exceptions",
        "func",
        "scope",
        "str",
        "list",
        "dict",
        "numpy",
        "plot"
      ],
      "examTag": "final",
      "milestone": "final_capstone",
      "line": "The ultimate 14-week trial: dirty telemetry, failing sensors, NumPy analysis, and report synthesis collide!",
      "stages": [
        "predict",
        "bug",
        "decompose",
        "code"
      ],
      "hints": [
        "Follow the full engineering pipeline: inspect -> read -> parse -> validate -> summarize -> report.",
        "Validate format, numeric conversion, and physical bounds before computing averages or min/max.",
        "Compose clean pure helpers and guard every edge case (empty lists, zero denominators, negative temps)."
      ]
    }
  ]
};

  const frozen = deepFreeze(DATA);
  const packData = globalThis.__PQ_PACK_DATA__ || (globalThis.__PQ_PACK_DATA__ = {});
  packData.cp1 = packData.cp1 || {};
  packData.cp1.banks = packData.cp1.banks || {};
  packData.cp1.banks.w08_w14 = frozen;
  const root = typeof window !== "undefined" ? window : globalThis;
  root.PQC_BANKS = root.PQC_BANKS || {};
  root.PQC_BANKS.w08_w14 = frozen;
})();
