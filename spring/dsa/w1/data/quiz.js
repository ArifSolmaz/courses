/* ==========================================================================
   DSA Week 1 — Practice Question Bank (24 questions; 10 drawn per attempt)
   Separated from page logic for offline file:// loading, reuse & translation.
   Strict Week 1 Python only (no import, //, class, None, dict, set, tuple, slicing).
   ========================================================================== */
window.DSA_QUIZ_W1 = [
  {
    id: "w1-q01",
    week: 1,
    clo: "CLO1",
    difficulty: "Core",
    type: "output",
    prompt: "What does this Python code print?",
    code: "a = [10, 20, 30]\nb = a\nb[1] = 99\nprint(a)",
    answer: "[10, 99, 30]",
    explain: "b = a binds b to the exact same list object as a, so changing b[1] also changes a[1]."
  },
  {
    id: "w1-q02",
    week: 1,
    clo: "CLO1",
    difficulty: "Core",
    type: "output",
    prompt: "What does this Python code print?",
    code: "a = [10, 20, 30]\nb = a.copy()\nb[1] = 99\nprint(a)",
    answer: "[10, 20, 30]",
    explain: "a.copy() creates a separate list object in memory, leaving a untouched."
  },
  {
    id: "w1-q03",
    week: 1,
    clo: "CLO1",
    difficulty: "Core",
    type: "mcq",
    prompt: "After running x = [4, 8]; y = x; y.append(12), what is len(x)?",
    options: ["2", "3", "4", "Error"],
    answer: 1,
    misconceptions: {
      0: "y = x does not copy the list; both names refer to the same list object, so appending to y grows x too."
    },
    explain: "x and y are aliases for one list, which now holds [4, 8, 12] (length 3)."
  },
  {
    id: "w1-q04",
    week: 1,
    clo: "CLO1",
    difficulty: "Core",
    type: "numeric",
    prompt: "A sensor list has 6 readings: temps = [21, 24, 29, 25, 31, 23]. What value is temps[-2]?",
    answer: 31,
    explain: "Negative index -1 is the last item (23), so -2 is the second-to-last item (31)."
  },
  {
    id: "w1-q05",
    week: 1,
    clo: "CLO3",
    difficulty: "Core",
    type: "mcq",
    prompt: "Why do we initialize best_max = temps[0] instead of best_max = 0 before scanning sensor readings?",
    options: [
      "0 is slower to store than temps[0]",
      "If all readings are negative (e.g., -12, -5, -8), starting at 0 would wrongly return 0",
      "Python forbids comparing 0 with floats",
      "temps[0] automatically sorts the list"
    ],
    answer: 1,
    misconceptions: {
      0: "Assigning 0 or temps[0] takes one step; the issue is correctness on negative temperatures."
    },
    explain: "Initializing from temps[0] guarantees best_max starts as an actual reading from the sensor log."
  },
  {
    id: "w1-q06",
    week: 1,
    clo: "CLO3",
    difficulty: "Core",
    type: "mcq",
    prompt: "Which statement best describes the difference between a data structure and an algorithm?",
    options: [
      "A data structure is how values are organized in memory; an algorithm is a finite step-by-step procedure.",
      "A data structure is only for strings; an algorithm is only for numbers.",
      "A data structure runs faster than an algorithm.",
      "They are two words for the same thing."
    ],
    answer: 0,
    explain: "A data structure organizes stored data (like a list of readings), while an algorithm defines exact steps to compute an answer."
  },
  {
    id: "w1-q07",
    week: 1,
    clo: "CLO1",
    difficulty: "Core",
    type: "output",
    prompt: "What does this loop print?",
    code: "total = 0\nfor k in range(1, 5):\n    total = total + k\nprint(total)",
    answer: "10",
    explain: "range(1, 5) produces 1, 2, 3, 4 (stopping before 5), and 1 + 2 + 3 + 4 = 10."
  },
  {
    id: "w1-q08",
    week: 1,
    clo: "CLO1",
    difficulty: "Stretch",
    type: "output",
    prompt: "What does this function call print?",
    code: "def bump(nums):\n    nums[0] = nums[0] + 5\n\nlog = [10, 20]\nbump(log)\nprint(log)",
    answer: "[15, 20]",
    explain: "Passing log to bump binds parameter nums to the same list object, so mutating nums[0] changes log."
  },
  {
    id: "w1-q09",
    week: 1,
    clo: "CLO1",
    difficulty: "Stretch",
    type: "output",
    prompt: "What does this code print?",
    code: "def double_first(x):\n    x = x * 2\n    return x\n\nval = 7\nres = double_first(val)\nprint(val, res)",
    answer: "7 14",
    explain: "Rebinding local name x = x * 2 inside the function does not change caller variable val."
  },
  {
    id: "w1-q10",
    week: 1,
    clo: "CLO1",
    difficulty: "Core",
    type: "trace",
    prompt: "What is the value of count at the end of iteration i = 2 (the third pass)?",
    code: "temps = [20, 32, 29, 18, 35]\ncount = 0\nfor i in range(len(temps)):\n    if temps[i] > 28:\n        count = count + 1",
    options: ["0", "1", "2", "3"],
    answer: 2,
    misconceptions: {
      1: "Check i = 1 (32 > 28) AND i = 2 (29 > 28): both pass the condition.",
      3: "i = 4 (35 > 28) has not happened yet at the end of i = 2."
    },
    explain: "i=0 (20): 0; i=1 (32): 1; i=2 (29): 2."
  },
  {
    id: "w1-q11",
    week: 1,
    clo: "CLO7",
    difficulty: "Core",
    type: "bug",
    prompt: "This function is supposed to return the mean of a non-empty list, but it has a bug. What is wrong?",
    code: "def mean_reading(temps):\n    total = 0\n    for t in temps:\n        total = total + t\n        return total / len(temps)",
    options: [
      "len(temps) should be len(temps) - 1",
      "return is indented inside the for loop, so it exits after only the first reading",
      "total should start at 1",
      "for t in temps skips temps[0]"
    ],
    answer: 1,
    explain: "Because return is inside the loop, the function returns temps[0] / len(temps) on the very first iteration."
  },
  {
    id: "w1-q12",
    week: 1,
    clo: "CLO7",
    difficulty: "Stretch",
    type: "bug",
    prompt: "This function tries to return a scaled copy without modifying raw, but it fails. Why?",
    code: "def scaled_copy(raw, factor):\n    out = raw\n    for i in range(len(out)):\n        out[i] = out[i] * factor\n    return out",
    options: [
      "out = raw creates an alias, so modifying out also mutates raw",
      "range(len(out)) skips the last item",
      "factor cannot multiply list items",
      "return out returns None"
    ],
    answer: 0,
    explain: "Using out = raw.copy() (or building a new empty list out = []) keeps raw unchanged."
  },
  {
    id: "w1-q13",
    week: 1,
    clo: "CLO3",
    difficulty: "Core",
    type: "order",
    prompt: "Put these steps in order to swap slot 0 and slot 1 of a list `boxes` without losing either value:",
    items: [
      "boxes[1] = temp",
      "temp = boxes[0]",
      "boxes[0] = boxes[1]"
    ],
    answer: [
      "temp = boxes[0]",
      "boxes[0] = boxes[1]",
      "boxes[1] = temp"
    ],
    explain: "Save boxes[0] into temp first, overwrite boxes[0] with boxes[1], then copy temp into boxes[1]."
  },
  {
    id: "w1-q14",
    week: 1,
    clo: "CLO1",
    difficulty: "Core",
    type: "order",
    prompt: "Order the 6 steps of our course learning sequence for every new concept:",
    items: [
      "Trace by hand",
      "Control the animation",
      "Concrete mechatronics situation",
      "Predict the next step",
      "Practice coding & problems",
      "Read line-synced Python code"
    ],
    answer: [
      "Concrete mechatronics situation",
      "Control the animation",
      "Predict the next step",
      "Read line-synced Python code",
      "Trace by hand",
      "Practice coding & problems"
    ],
    explain: "See the physical situation and animation first, predict, then connect to code, trace by hand, and practice."
  },
  {
    id: "w1-q15",
    week: 1,
    clo: "CLO1",
    difficulty: "Core",
    type: "numeric",
    prompt: "How many times does the print statement execute in this while loop?",
    code: "i = 0\nwhile i < 4:\n    print(i)\n    i = i + 1",
    answer: 4,
    explain: "It prints for i = 0, 1, 2, 3 (4 times), then stops when i becomes 4."
  },
  {
    id: "w1-q16",
    week: 1,
    clo: "CLO1",
    difficulty: "Stretch",
    type: "output",
    prompt: "What does this code print?",
    code: "a = [5, 10]\nb = a\nc = a.copy()\na.append(15)\nc[0] = 99\nprint(len(b), a[0], c[0])",
    answer: "3 5 99",
    explain: "b aliases a, so appending 15 makes len(b) == 3; c is a copy, so c[0] = 99 leaves a[0] at 5."
  },
  {
    id: "w1-q17",
    week: 1,
    clo: "CLO3",
    difficulty: "Core",
    type: "mcq",
    prompt: "Which of these is NOT required for a list of instructions to be an algorithm?",
    options: [
      "Each step must be unambiguous",
      "It must finish in a finite number of steps",
      "It must be written using a Python class",
      "It must produce a well-defined output from valid input"
    ],
    answer: 2,
    explain: "Algorithms existed long before Python classes; they require clear, finite steps transforming input to output."
  },
  {
    id: "w1-q18",
    week: 1,
    clo: "CLO1",
    difficulty: "Stretch",
    type: "output",
    prompt: "What does this code print?",
    code: "vals = [3, 7, 2, 9]\nflag = 0\nfor v in vals:\n    if v >= 3 and v <= 7:\n        flag = flag + 1\nprint(flag)",
    answer: "2",
    explain: "3 and 7 satisfy 3 <= v <= 7; 2 is too small and 9 is too large, so flag = 2."
  },
  {
    id: "w1-q19",
    week: 1,
    clo: "CLO1",
    difficulty: "Stretch",
    type: "trace",
    prompt: "After running this code, what is the list `boxes`?",
    code: "boxes = [30, 10, 20]\nif boxes[0] > boxes[1]:\n    t = boxes[0]\n    boxes[0] = boxes[1]\n    boxes[1] = t\nif boxes[1] > boxes[2]:\n    t = boxes[1]\n    boxes[1] = boxes[2]\n    boxes[2] = t",
    answer: "[10, 20, 30]",
    explain: "First swap turns [30, 10, 20] into [10, 30, 20]; second swap turns it into [10, 20, 30]."
  },
  {
    id: "w1-q20",
    week: 1,
    clo: "CLO7",
    difficulty: "Core",
    type: "mcq",
    prompt: "Why does `print()` inside a helper function NOT replace `return` when another function needs the result?",
    options: [
      "print() deletes the list after showing it",
      "print() displays text to the screen and gives no value back to the caller",
      "print() only works with integers",
      "return can only be called once per program"
    ],
    answer: 1,
    explain: "Printing writes text for humans; returning sends a usable Python value back into the caller's expression."
  },
  {
    id: "w1-q21",
    week: 1,
    clo: "CLO1",
    difficulty: "Challenge",
    type: "output",
    prompt: "What does this code print?",
    code: "p = [1, 2, 3]\nq = p\np = [4, 5, 6]\nprint(q)",
    answer: "[1, 2, 3]",
    explain: "Reassigning p = [4, 5, 6] moves only the label p to a new list; q still points to [1, 2, 3]!"
  },
  {
    id: "w1-q22",
    week: 1,
    clo: "CLO7",
    difficulty: "Stretch",
    type: "bug",
    prompt: "This code tries to find the last valid index of `sensor_log`, but crashes with IndexError. Why?",
    code: "sensor_log = [19, 22, 25]\nlast = sensor_log[len(sensor_log)]",
    options: [
      "Valid indices go from 0 to len(sensor_log) - 1, so index 3 is out of range",
      "len() does not work on lists of integers",
      "last is a reserved Python keyword",
      "Lists must have at least 4 elements"
    ],
    answer: 0,
    explain: "A list of length 3 has indices 0, 1, 2. Use sensor_log[len(sensor_log) - 1] or sensor_log[-1]."
  },
  {
    id: "w1-q23",
    week: 1,
    clo: "CLO1",
    difficulty: "Core",
    type: "numeric",
    prompt: "What does this code print?",
    code: "readings = [20, 22, 26]\nprint((readings[0] + readings[1] + readings[2]) / len(readings))",
    answer: 22.666666666666668,
    tolerance: 0.01,
    explain: "(20 + 22 + 26) / 3 = 68 / 3 = 22.67."
  },
  {
    id: "w1-q24",
    week: 1,
    clo: "CLO3",
    difficulty: "Stretch",
    type: "mcq",
    prompt: "You want to keep raw thermistor readings unchanged while another engineer tests an offset calibration on a list. Which is safest?",
    options: [
      "test_log = raw_log",
      "test_log = raw_log.copy()",
      "test_log = raw_log[0]",
      "raw_log = test_log"
    ],
    answer: 1,
    explain: "raw_log.copy() creates an independent list object so edits to test_log never corrupt raw_log."
  }
];
