/* ==========================================================================
   DSA Week 2 — Practice Question Bank (24 questions: 14 core, 10 extra)
   Strict Week 2 Python only. Every wrong MCQ/bug/trace option has targeted
   misconception feedback; every numeric/output/order question has a hint.
   ========================================================================== */
window.DSA_QUIZ_W2 = [
  {
    id: "w2-q01",
    week: 2,
    clo: "CLO2",
    difficulty: "Core",
    type: "numeric",
    prompt: "How many times does ops = ops + 1 run when n = 6?",
    code: "n = 6\nops = 0\nfor i in range(n):\n    for j in range(n):\n        ops = ops + 1\nprint(ops)",
    answer: 36,
    verify: { mode: "stdout" },
    hint: "Multiply outer loop iterations (n) by inner loop iterations (n).",
    explain: "The outer loop runs 6 times and each run executes 6 inner iterations: 6 * 6 = 36."
  },
  {
    id: "w2-q02",
    week: 2,
    clo: "CLO2",
    difficulty: "Core",
    type: "numeric",
    prompt: "How many pairs (i, j) with i < j are counted when n = 6?",
    code: "n = 6\nops = 0\nfor i in range(n):\n    for j in range(i + 1, n):\n        ops = ops + 1\nprint(ops)",
    answer: 15,
    verify: { mode: "stdout" },
    hint: "Sum 5 + 4 + 3 + 2 + 1, or compute n * (n - 1) // 2.",
    explain: "There are n*(n - 1)//2 = 6*5//2 = 15 pairs."
  },
  {
    id: "w2-q03",
    week: 2,
    clo: "CLO2",
    difficulty: "Core",
    type: "numeric",
    prompt: "What does this halving loop print?",
    code: "cur = 32\nops = 0\nwhile cur > 1:\n    cur = cur // 2\n    ops = ops + 1\nprint(ops)",
    answer: 5,
    verify: { mode: "stdout" },
    hint: "Trace cur after each pass: 32 -> 16 -> 8 -> 4 -> 2 -> 1.",
    explain: "32 divides by 2 five times to reach 1 (log2(32) = 5)."
  },
  {
    id: "w2-q04",
    week: 2,
    clo: "CLO2",
    difficulty: "Core",
    type: "order",
    prompt: "Order these growth rates from SLOWEST growing (top) to FASTEST growing (bottom) for large n.",
    items: ["O(1)", "O(log n)", "O(n)", "O(n log n)", "O(n²)", "O(2ⁿ)"],
    answer: ["O(1)", "O(log n)", "O(n)", "O(n log n)", "O(n²)", "O(2ⁿ)"],
    hint: "Constant does not depend on n; log grows slower than n; exponential beats every polynomial.",
    explain: "Standard Big-O hierarchy: O(1) < O(log n) < O(n) < O(n log n) < O(n²) < O(2ⁿ)."
  },
  {
    id: "w2-q05",
    week: 2,
    clo: "CLO2",
    difficulty: "Core",
    type: "mcq",
    prompt: "An algorithm performs 4*n² + 120*n + 500 primitive operations. What is its Big-O class?",
    options: ["O(n)", "O(n²)", "O(4n² + 120n)", "O(2ⁿ)"],
    answer: 1,
    misconceptions: {
      "0": "120*n is dwarfed by 4*n² as n grows; keep the fastest-growing term.",
      "2": "Big-O keeps the dominant term and drops constant multipliers (4) and lower-order terms (120*n + 500).",
      "3": "There is no 2ⁿ term in 4*n² + 120*n + 500."
    },
    explain: "Keep dominant term 4*n² (Rule 1) and drop constant multiplier 4 (Rule 2) -> O(n²)."
  },
  {
    id: "w2-q06",
    extra: true,
    week: 2,
    clo: "CLO2",
    difficulty: "Core",
    type: "mcq",
    prompt: "Which loop executes n*(n - 1)//2 operations, and what is its Big-O complexity?",
    options: [
      "A single loop for i in range(n) — O(n)",
      "Triangular nested loops for i in range(n): for j in range(i + 1, n) — O(n²)",
      "Halving while cur > 1 — O(log n)",
      "Triangular nested loops — O(n log n)"
    ],
    answer: 1,
    misconceptions: {
      "0": "A single loop runs n steps, not n*(n - 1)//2.",
      "2": "Halving runs floor(log2(n)) steps.",
      "3": "n*(n - 1)//2 = 0.5*n² - 0.5*n is quadratic O(n²), not O(n log n)."
    },
    explain: "Half of the n×n grid still scales quadratically with n: dropping 1/2 gives O(n²)."
  },
  {
    id: "w2-q07",
    week: 2,
    clo: "CLO2",
    difficulty: "Core",
    type: "output",
    prompt: "What does this linear scan print when target 104 is right at index 0?",
    code: "def find_pos(nums, target):\n    steps = 0\n    for i in range(len(nums)):\n        steps = steps + 1\n        if nums[i] == target:\n            return steps\n    return steps\nprint(find_pos([104, 112, 118, 125], 104))",
    answer: "1",
    verify: { mode: "stdout" },
    hint: "The first check matches nums[0] == 104 and returns immediately.",
    explain: "Matching at index 0 triggers return after just 1 comparison."
  },
  {
    id: "w2-q08",
    extra: true,
    week: 2,
    clo: "CLO7",
    difficulty: "Stretch",
    type: "numeric",
    prompt: "A controller executes 1 operation every 1 µs with a 1000 µs (1 ms) deadline. For a quadratic n² routine, what is the largest integer sensor count n that still finishes on time?",
    answer: 31,
    hint: "Find the largest integer n such that n * n <= 1000.",
    explain: "31² = 961 <= 1000 fits in 1 ms, whereas 32² = 1024 exceeds 1000."
  },
  {
    id: "w2-q09",
    extra: true,
    week: 2,
    clo: "CLO7",
    difficulty: "Stretch",
    type: "numeric",
    prompt: "Under the same 1000 µs (1000 ops) deadline, what is the largest integer n for an O(2ⁿ) routine performing 2ⁿ ops?",
    answer: 9,
    hint: "Compute powers of 2: 2**9 = 512, 2**10 = 1024.",
    explain: "2⁹ = 512 <= 1000 fits; 2¹⁰ = 1024 misses the 1 ms budget."
  },
  {
    id: "w2-q10",
    week: 2,
    clo: "CLO2",
    difficulty: "Core",
    type: "trace",
    prompt: "When input size n doubles from 100 to 200, how does an O(n²) routine's step count change?",
    options: [
      "Roughly doubles (2×)",
      "Roughly quadruples (4×)",
      "Increases by 100 steps",
      "Increases by only 1 step"
    ],
    answer: 1,
    misconceptions: {
      "0": "Doubling (2×) describes linear O(n), not quadratic O(n²).",
      "2": "Adding a constant belongs to O(n) + const, not O(n²).",
      "3": "Adding 1 step on doubling input describes O(log n), not O(n²)."
    },
    explain: "(2n)² = 4n², so doubling n multiplies quadratic work by 4."
  },
  {
    id: "w2-q11",
    week: 2,
    clo: "CLO2",
    difficulty: "Core",
    type: "trace",
    prompt: "When input size n doubles from 1024 to 2048, how many MORE iterations does `while cur > 1: cur = cur // 2` take?",
    options: [
      "1024 more iterations",
      "Double the iterations",
      "Exactly 1 more iteration",
      "4× as many iterations"
    ],
    answer: 2,
    misconceptions: {
      "0": "Linear O(n) scales linearly; halving cuts 2048 down to 1024 in ONE step.",
      "1": "log2(2048) is 11 while log2(1024) is 10 — adding 1, not doubling.",
      "3": "4× is quadratic O(n²)."
    },
    explain: "A single extra cur // 2 step turns 2048 into 1024, so log2(2n) = log2(n) + 1."
  },
  {
    id: "w2-q12",
    extra: true,
    week: 2,
    clo: "CLO2",
    difficulty: "Stretch",
    type: "output",
    prompt: "What does this mixed loop print?",
    code: "n = 4\nops = 0\nfor i in range(n):\n    ops = ops + 1\nfor a in range(n):\n    for b in range(n):\n        ops = ops + 1\nprint(ops)",
    answer: "20",
    verify: { mode: "stdout" },
    hint: "Add the single loop (4) and the nested n×n loop (16) because they are sequential, not nested.",
    explain: "Sequential loops add: n + n² = 4 + 16 = 20 operations."
  },
  {
    id: "w2-q13",
    week: 2,
    clo: "CLO2",
    difficulty: "Core",
    type: "mcq",
    prompt: "If you run two O(n) loops one after the other (NOT nested), what is the combined Big-O?",
    options: ["O(n²)", "O(n)", "O(2n) cannot be simplified", "O(log n)"],
    answer: 1,
    misconceptions: {
      "0": "Multiplying to O(n²) only happens when one loop sits INSIDE the other.",
      "2": "Big-O drops constant multipliers: O(2n) simplifies to O(n).",
      "3": "Two full passes scan 2n items, not log n."
    },
    explain: "Sequential work adds: n + n = 2n, which simplifies by dropping the constant factor 2 -> O(n)."
  },
  {
    id: "w2-q14",
    extra: true,
    week: 2,
    clo: "CLO7",
    difficulty: "Stretch",
    type: "bug",
    prompt: "What bug stops this timing harness from measuring the loop accurately?",
    code: "import time\nt0 = time.perf_counter()\nt1 = time.perf_counter()\ntotal = 0\nfor i in range(500):\n    total = total + i\nelapsed = t1 - t0",
    options: [
      "t1 is recorded BEFORE the loop runs, so elapsed measures zero work",
      "time.perf_counter() returns seconds as negative numbers",
      "perf_counter requires import math instead of import time",
      "Subtraction t1 - t0 gives operations instead of seconds"
    ],
    answer: 0,
    misconceptions: {
      "1": "perf_counter() increases monotonically; t1 >= t0.",
      "2": "perf_counter() lives in Python's standard library time module.",
      "3": "Subtracting timestamps measures elapsed seconds, not raw operation counts."
    },
    explain: "You must capture t1 AFTER the measured loop finishes."
  },
  {
    id: "w2-q15",
    extra: true,
    week: 2,
    clo: "CLO2",
    difficulty: "Stretch",
    type: "mcq",
    prompt: "Which statement correctly simplifies 0.001*n² + 5000*n + 99?",
    options: [
      "O(n) because 5000 is much larger than 0.001",
      "O(n²) because n² eventually overtakes 5000*n regardless of constant multipliers",
      "O(n³) by adding exponents",
      "O(1) because constants dominate"
    ],
    answer: 1,
    misconceptions: {
      "0": "Even a tiny coefficient 0.001 on n² overtakes 5000*n once n > 5,000,000.",
      "2": "Exponents are not added across terms joined by +.",
      "3": "The expression clearly depends on n and grows without bound."
    },
    explain: "Keep the highest-order term n², then drop the constant 0.001 -> O(n²)."
  },
  {
    id: "w2-q16",
    week: 2,
    clo: "CLO2",
    difficulty: "Core",
    type: "numeric",
    prompt: "How many times does ops = ops + 1 run in this rectangular nested loop (3 rows by 5 columns)?",
    code: "ops = 0\nfor i in range(3):\n    for j in range(5):\n        ops = ops + 1\nprint(ops)",
    answer: 15,
    verify: { mode: "stdout" },
    hint: "The outer loop runs 3 times; inside each, the inner loop runs 5 times.",
    explain: "3 outer runs × 5 inner runs = 15."
  },
  {
    id: "w2-q17",
    extra: true,
    week: 2,
    clo: "CLO2",
    difficulty: "Stretch",
    type: "mcq",
    prompt: "What happens if we write an outer loop of size n and an inner halving loop `while m > 1: m = m // 2` starting at m = n?",
    options: [
      "O(n + log n)",
      "O(n log n)",
      "O(n²)",
      "O(log n)"
    ],
    answer: 1,
    misconceptions: {
      "0": "Because the halving loop is INSIDE the n-step loop, their costs multiply, not add.",
      "2": "The inner loop takes log2(n) steps, not n steps.",
      "3": "The outer loop still runs n times."
    },
    explain: "Nested loops multiply work: n outer iterations × log2(n) inner steps = O(n log n)."
  },
  {
    id: "w2-q18",
    extra: true,
    week: 2,
    clo: "CLO2",
    difficulty: "Challenge",
    type: "bug",
    prompt: "Why does bad_halve hang forever when called with n = 4?",
    code: "def bad_halve(n):\n    cur = n\n    while cur >= 0:\n        cur = cur // 2\n    return cur",
    options: [
      "When cur reaches 0, 0 // 2 stays 0 and 0 >= 0 stays True forever (infinite loop)",
      "0 // 2 raises ZeroDivisionError",
      "Floor division // makes cur grow back to 4",
      "while loops cannot use >= in Python"
    ],
    answer: 0,
    misconceptions: {
      "1": "Dividing 0 BY 2 is valid (0); dividing BY 0 raises ZeroDivisionError.",
      "2": "4 // 2 -> 2 // 2 -> 1 // 2 -> 0, and then 0 // 2 stays 0 forever.",
      "3": ">= is completely valid in while conditions."
    },
    explain: "Halving loops must stop at `while cur > 1:` (or `> 0`) so they exit before hitting 0."
  },
  {
    id: "w2-q19",
    week: 2,
    clo: "CLO2",
    difficulty: "Core",
    type: "mcq",
    prompt: "Reading sensor_table[42] from a 10,000-element Python list takes:",
    options: [
      "O(n) time because Python scans slots 0..41 first",
      "O(1) time because direct index arithmetic jumps straight to slot 42",
      "O(log n) time because Python halves the indices",
      "O(n²) time on large lists"
    ],
    answer: 1,
    misconceptions: {
      "0": "Lists do not scan earlier elements to compute a[i].",
      "2": "Indexing does not search; it jumps directly in constant time.",
      "3": "Slot lookup is independent of list length."
    },
    explain: "Array indexing a[i] takes constant O(1) time regardless of list length."
  },
  {
    id: "w2-q20",
    extra: true,
    week: 2,
    clo: "CLO7",
    difficulty: "Stretch",
    type: "mcq",
    prompt: "Algorithm A takes 100*n ops and Algorithm B takes n² ops. When is Algorithm A actually FASTER in step count?",
    options: [
      "Always, for every n >= 1",
      "For n > 100 (at n = 50, B uses 2500 ops while A uses 5000 ops)",
      "Never, because 100*n has a huge constant",
      "Only when n is a power of 2"
    ],
    answer: 1,
    misconceptions: {
      "0": "Check n = 10: 100*10 = 1000 vs 10² = 100 — B wins for small n < 100.",
      "2": "Once n > 100, 100*n is strictly smaller than n² forever.",
      "3": "The crossover occurs at n = 100, regardless of powers of 2."
    },
    explain: "100*n < n² holds whenever n > 100; Big-O captures asymptotic scaling for large n."
  },
  {
    id: "w2-q21",
    week: 2,
    clo: "CLO2",
    difficulty: "Core",
    type: "output",
    prompt: "What does this floor-division check print?",
    code: "import math\nprint(50 // 16, round(math.log2(16)))",
    answer: "3 4",
    verify: { mode: "stdout" },
    hint: "// keeps only the whole integer quotient; log2(16) = 4 since 2**4 = 16.",
    explain: "50 // 16 = 3 and round(math.log2(16)) = 4."
  },
  {
    id: "w2-q22",
    extra: true,
    week: 2,
    clo: "CLO2",
    difficulty: "Challenge",
    type: "numeric",
    prompt: "What value does this 3-level nested loop print for n = 3?",
    code: "n = 3\nops = 0\nfor i in range(n):\n    for j in range(n):\n        for k in range(2):\n            ops = ops + 1\nprint(ops)",
    answer: 18,
    verify: { mode: "stdout" },
    hint: "Multiply 3 * 3 * 2 — the innermost loop has fixed length 2, not n.",
    explain: "3 * 3 * 2 = 18; in Big-O notation this is 2*n² = O(n²), NOT O(n³)."
  },
  {
    id: "w2-q23",
    extra: true,
    week: 2,
    clo: "CLO7",
    difficulty: "Stretch",
    type: "mcq",
    prompt: "Why do we time workloads taking tens of milliseconds at n, 2n, and 4n instead of running once at n = 100?",
    options: [
      "Tiny runs fall below the coarse ~0.1–1 ms browser clock tick, and one run cannot reveal the 2× vs. 4× scaling ratio",
      "Python forbids calling perf_counter() once",
      "Bigger n eliminates the need to analyze Big-O",
      "perf_counter() cannot measure loops under 1000 iterations"
    ],
    answer: 0,
    misconceptions: {
      "1": "perf_counter() can be called any number of times.",
      "2": "Timing confirms Big-O growth empirically; both theory and measurement reinforce each other.",
      "3": "perf_counter() works on any loop, but coarse browser timer resolution causes tiny runs to read 0.0 ms."
    },
    explain: "Workloads in tens of milliseconds avoid coarse clock quantization, and doubling n shows 2× vs. 4× growth."
  },
  {
    id: "w2-q24",
    extra: true,
    week: 2,
    clo: "CLO2",
    difficulty: "Core",
    type: "mcq",
    prompt: "Why do we usually quote worst-case Big-O (such as O(n) for linear search) when designing a safety-critical controller?",
    options: [
      "Safety deadlines require an upper bound guarantee even on the hardest input (missing fault ID)",
      "Best case is impossible to measure in Python",
      "Worst-case Big-O is always faster than average case",
      "Best case ignores all loops"
    ],
    answer: 0,
    misconceptions: {
      "1": "Best case is easy to measure (e.g., match at slot 0), but it gives a false sense of security.",
      "2": "Worst case is >= best case, never faster.",
      "3": "Best case still traces the exact code; it just hits early exit conditions."
    },
    explain: "Real-time controllers must still hit their 1 ms deadline even when the target is absent or at the very end."
  }
];
