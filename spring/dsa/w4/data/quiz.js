window.DSA_QUIZ_W4 = [
  {
    id: "w4-q1",
    extra: true,
    week: 4,
    clo: "CLO1",
    difficulty: "easy",
    type: "mcq",
    prompt: "After completing ONE outer pass (pass 0, bubbling left to right) of Bubble Sort on [42, 18, 35, 12, 27], which statement is guaranteed?",
    options: [
      "The largest value (42) has reached index 4 (the right end)",
      "The smallest value (12) has reached index 0 (the left end)",
      "All five elements are already in final sorted order",
      "Only two elements were compared"
    ],
    answer: 0,
    misconceptions: {
      "1": "Bubble Sort pushing maxima rightward moves small items left only by 1 slot per pass; 12 reaches index 3 on pass 0, not index 0.",
      "2": "Pass 0 puts 42 at index 4, leaving [18, 35, 12, 27, 42], which is not sorted yet.",
      "3": "Pass 0 makes n - 1 = 4 adjacent comparisons."
    },
    hint: "Adjacent > swaps push the largest encountered item all the way to the rightmost unsorted slot.",
    explain: "On pass 0, 42 swaps past 18, 35, 12, and 27 to land at index 4. Result after pass 0: [18, 35, 12, 27, 42]."
  },
  {
    id: "w4-q2",
    week: 4,
    clo: "CLO1",
    difficulty: "medium",
    type: "trace",
    prompt: "What is the exact list right after pass 1 (i = 1, zero-based second pass) of Selection Sort on [40, 15, 30, 10, 25]?",
    code: "a = [40, 15, 30, 10, 25]\nfor i in range(len(a) - 1):\n    min_idx = i\n    for j in range(i + 1, len(a)):\n        if a[j] < a[min_idx]:\n            min_idx = j\n    temp = a[i]\n    a[i] = a[min_idx]\n    a[min_idx] = temp\n    if i == 1:\n        print(a)",
    answer: "[10, 15, 30, 40, 25]",
    verify: { mode: "stdout" },
    hint: "Pass 0 swaps 40 (i=0) with 10 (min_idx=3) -> [10, 15, 30, 40, 25]. In pass 1 (i=1), what is the minimum of [15, 30, 40, 25]?",
    explain: "After pass 0, a is [10, 15, 30, 40, 25]. On pass 1 (i=1), 15 is already the smallest item in indices 1..4, so min_idx stays 1 and the array remains [10, 15, 30, 40, 25]."
  },
  {
    id: "w4-q3",
    week: 4,
    clo: "CLO1",
    difficulty: "medium",
    type: "trace",
    prompt: "Trace Insertion Sort on [28, 14, 35, 19, 10]. What is the list after inserting i = 3 (the fourth element, 19)?",
    code: "a = [28, 14, 35, 19, 10]\nfor i in range(1, len(a)):\n    key = a[i]\n    j = i - 1\n    while j >= 0 and a[j] > key:\n        a[j + 1] = a[j]\n        j = j - 1\n    a[j + 1] = key\n    if i == 3:\n        print(a)",
    answer: "[14, 19, 28, 35, 10]",
    verify: { mode: "stdout" },
    hint: "Before i = 3, the sorted prefix [0..2] is [14, 28, 35]. Inserting key = 19 shifts 35 and 28 right.",
    explain: "After i=1: [14, 28, 35, 19, 10]. After i=2: [14, 28, 35, 19, 10]. At i=3, key=19 shifts 35 and 28 right and lands at index 1 -> [14, 19, 28, 35, 10]."
  },
  {
    id: "w4-q4",
    week: 4,
    clo: "CLO2",
    difficulty: "medium",
    type: "numeric",
    prompt: "Using Selection Sort on n = 8 distinct items, how many element comparisons (a[j] < a[min_idx]) are always performed?",
    answer: 28,
    hint: "Selection Sort performs (n - 1) + (n - 2) + ... + 1 = n * (n - 1) // 2 comparisons regardless of input order.",
    explain: "7 + 6 + 5 + 4 + 3 + 2 + 1 = 8 * 7 // 2 = 28 comparisons."
  },
  {
    id: "w4-q5",
    week: 4,
    clo: "CLO2",
    difficulty: "easy",
    type: "mcq",
    prompt: "Which sorting algorithm runs in O(n) steps on an ALREADY SORTED list?",
    options: [
      "Insertion Sort",
      "Selection Sort",
      "Both Insertion Sort and Selection Sort",
      "Neither; every sorting algorithm needs O(n²) steps on sorted input"
    ],
    answer: 0,
    misconceptions: {
      "1": "Selection Sort still scans the full remaining suffix on every pass, so it always takes O(n²) comparisons.",
      "2": "Selection Sort always scans the unsorted part, so only Insertion Sort finishes in O(n) on sorted input.",
      "3": "Insertion Sort checks a[j] > key once per i and immediately moves on when the list is already sorted."
    },
    hint: "Check how many iterations the inner while loop runs when a[i - 1] <= a[i] for every i.",
    explain: "In standard Insertion Sort, when the input is already sorted, a[j] > key is False on the very first check for every i = 1..n-1, giving n - 1 comparisons total -> O(n)."
  },
  {
    id: "w4-q6",
    extra: true,
    week: 4,
    clo: "CLO4",
    difficulty: "easy",
    type: "mcq",
    prompt: "Two sensor logs have the same timestamp 50 ms: (50, 'SensorA') appears before (50, 'SensorB') in the input. What does it mean for a sort by timestamp to be STABLE?",
    options: [
      "(50, 'SensorA') is guaranteed to remain before (50, 'SensorB') after sorting",
      "The list uses O(1) extra memory without making a new copy",
      "The runtime is identical on sorted and reversed inputs",
      "Duplicate timestamps are automatically removed"
    ],
    answer: 0,
    misconceptions: {
      "1": "Using O(1) extra memory is the definition of in-place, not stable.",
      "2": "Identical runtime across input orderings does not define stability.",
      "3": "Sorting preserves all elements; it never deletes duplicates."
    },
    hint: "Stability is about preserving the original relative order of equal keys.",
    explain: "A stable sort keeps equal-key records in their original input order. (O(1) extra space is in-place; equal-key preservation is stability.)"
  },
  {
    id: "w4-q7",
    extra: true,
    week: 4,
    clo: "CLO2",
    difficulty: "medium",
    type: "mcq",
    prompt: "Why does the selection sort that swaps the first minimum into position fail to be stable in general?",
    options: [
      "A swap moves a[i] over a long distance, potentially jumping it past another equal-key element",
      "It always puts the largest item at the front first",
      "Selection Sort allocates a second array of size n",
      "The inner loop skips index 0"
    ],
    answer: 0,
    misconceptions: {
      "1": "Standard Selection Sort finds the minimum and places it at the front, not the maximum.",
      "2": "Selection Sort is in-place (O(1) extra space).",
      "3": "Pass 0 considers index 0 against indices 1..n-1; skipping 0 is not the cause."
    },
    hint: "Try tracing [20_A, 20_B, 10] when i = 0 swaps 20_A with 10!",
    explain: "On [20_A, 20_B, 10], pass 0 swaps 20_A with 10 to yield [10, 20_B, 20_A], flipping the relative order of the two 20s."
  },
  {
    id: "w4-q8",
    week: 4,
    clo: "CLO1",
    difficulty: "medium",
    type: "numeric",
    prompt: "In the worst case (strictly reversed list of length n = 6, e.g., [6, 5, 4, 3, 2, 1]), how many element shifts (assignments a[j + 1] = a[j]) does Insertion Sort execute?",
    answer: 15,
    hint: "i = 1 shifts 1 item, i = 2 shifts 2 items, ..., i = 5 shifts 5 items.",
    explain: "For reversed input of length 6, shifts = 1 + 2 + 3 + 4 + 5 = 6 * 5 // 2 = 15 shifts."
  },
  {
    id: "w4-q9",
    week: 4,
    clo: "CLO4",
    difficulty: "medium",
    type: "mcq",
    prompt: "Writing sorted calibration samples to flash memory has a strict limit on write/swap cycles, and swaps are far more expensive than comparisons. Which core Week 4 algorithm performs at most n - 1 swaps total?",
    options: [
      "Selection Sort",
      "Insertion Sort",
      "Both always perform at most n - 1 writes",
      "Both always perform O(n²) swaps"
    ],
    answer: 0,
    misconceptions: {
      "1": "Insertion Sort performs up to n*(n-1)/2 data shifts in the worst case.",
      "2": "Insertion Sort can shift many items per pass; only Selection Sort swaps at most once per pass.",
      "3": "Selection Sort makes only ONE swap per outer pass i = 0..n-2 (at most n - 1 swaps)."
    },
    hint: "Compare how many times elements actually move in memory in each outer loop pass.",
    explain: "Selection Sort finds min_idx with comparisons and performs at most 1 swap per outer pass (at most n - 1 swaps, or O(n) writes total), whereas Insertion Sort does O(n²) shifts in worst case."
  },
  {
    id: "w4-q10",
    week: 4,
    clo: "CLO1",
    difficulty: "easy",
    type: "output",
    prompt: "What does this 3-line swap snippet print?",
    code: "a = [12, 99, 34, 7]\ntemp = a[1]\na[1] = a[3]\na[3] = temp\nprint(a)",
    answer: "[12, 7, 34, 99]",
    verify: { mode: "stdout" },
    hint: "temp saves 99 before index 1 gets overwritten with a[3] = 7.",
    explain: "Using temp prevents overwriting a[1] before its original value (99) is copied to a[3], yielding [12, 7, 34, 99]."
  },
  {
    id: "w4-q11",
    extra: true,
    week: 4,
    clo: "CLO1",
    difficulty: "medium",
    type: "bug",
    prompt: "This Bubble Sort tries to optimize the inner loop bound, but crashes with IndexError on the first run. Which line causes the crash?",
    code: "def bubble_bug(a):\n    n = len(a)\n    for p in range(n - 1):\n        for j in range(n - p):\n            if a[j] > a[j + 1]:\n                t = a[j]\n                a[j] = a[j + 1]\n                a[j + 1] = t\n    return a",
    options: [
      "Line 4: range(n - p) lets j reach n - 1, so a[j + 1] reads a[n]",
      "Line 3: range(n - 1) stops one pass too early",
      "Line 5: > should be >= for sorting",
      "Line 7: overwriting a[j] destroys t"
    ],
    answer: 0,
    verify: { mode: "line_count" },
    misconceptions: {
      "1": "Sorting n items needs at most n - 1 passes because the last remaining item is automatically in place.",
      "2": "Using > is right because swapping equal elements would destroy stability.",
      "3": "t already saved a[j] on line 6, so line 7 is safe."
    },
    hint: "When p = 0 and n = 4, what is the largest j produced by range(4), and what is j + 1?",
    explain: "When p = 0, range(n) stops at j = n - 1, so a[j + 1] accesses a[n] (IndexError). The inner bound must be range(n - 1 - p)."
  },
  {
    id: "w4-q12",
    extra: true,
    week: 4,
    clo: "CLO1",
    difficulty: "hard",
    type: "bug",
    prompt: "What bug happens when someone forgets temp inside bad_swap([10, 50, 30])?",
    code: "def bad_swap(a):\n    a[0] = a[1]\n    a[1] = a[0]\n    return a",
    options: [
      "Both a[0] and a[1] become 50, erasing 10 -> [50, 50, 30]",
      "Python automatically swaps them -> [50, 10, 30]",
      "Both become 10 -> [10, 10, 30]",
      "Python raises a ValueError"
    ],
    answer: 0,
    verify: { mode: "line_count" },
    misconceptions: {
      "1": "Sequential assignment overwrites a[0] immediately; no automatic swap occurs.",
      "2": "a[0] is overwritten with a[1] (50) first, so 10 is lost.",
      "3": "Overwriting list slots is completely valid syntax; it is a logic bug."
    },
    hint: "Trace line by line: after line 2, what is stored in a[0]?",
    explain: "Line 2 sets a[0] = 50, losing 10 forever. Line 3 then sets a[1] = a[0] = 50, giving [50, 50, 30]."
  },
  {
    id: "w4-q13",
    week: 4,
    clo: "CLO1",
    difficulty: "medium",
    type: "order",
    prompt: "Put the 5 statements of Insertion Sort's inner shift-and-insert body in the right execution order for index i:",
    items: [
      "key = a[i]",
      "j = i - 1",
      "while j >= 0 and a[j] > key:",
      "    a[j + 1] = a[j];  j = j - 1",
      "a[j + 1] = key"
    ],
    answer: [
      "key = a[i]",
      "j = i - 1",
      "while j >= 0 and a[j] > key:",
      "    a[j + 1] = a[j];  j = j - 1",
      "a[j + 1] = key"
    ],
    hint: "Save key first, start j immediately left of i, shift right while a[j] > key, then drop key into the open slot j + 1.",
    explain: "Saving key before shifting frees slot i; once the loop stops, j + 1 is the exact gap where key belongs."
  },
  {
    id: "w4-q14",
    week: 4,
    clo: "CLO4",
    difficulty: "medium",
    type: "mcq",
    prompt: "A noisy distance sensor outputs [102, 105, 890, 104, 103]. Using a 5-sample median filter, why do we sort a COPY of the window rather than taking the mean?",
    options: [
      "A single spike (890) pulls the mean up to 260.8, while the sorted median (104) completely ignores the outlier",
      "The median is always equal to the minimum value in the window",
      "Sorting the original list in-place preserves chronological order for the next window",
      "Computing the mean takes O(n²) steps while sorting takes O(1)"
    ],
    answer: 0,
    misconceptions: {
      "1": "The median is the middle sorted value (index len(w) // 2), not the minimum.",
      "2": "Sorting in-place destroys chronological order! You MUST sort a copy of the window.",
      "3": "Mean is O(n), whereas Insertion Sort on a window of size k is O(k²)."
    },
    hint: "Compare (102+105+890+104+103)/5 against the middle element of sorted [102, 103, 104, 105, 890].",
    explain: "Sorted window = [102, 103, 104, 105, 890], whose middle value is 104. The spike 890 sits at the end and never corrupts the median."
  },
  {
    id: "w4-q15",
    week: 4,
    clo: "CLO1",
    difficulty: "medium",
    type: "output",
    prompt: "What does this Insertion Sort code print (remembering why a[j] > key is strict, NOT >=)?",
    code: "a = [30, 10, 20]\ni = 2\nkey = a[i]\nj = i - 1\nwhile j >= 0 and a[j] > key:\n    a[j + 1] = a[j]\n    j = j - 1\na[j + 1] = key\nprint(j, a)",
    answer: "1 [30, 10, 20]",
    verify: { mode: "stdout" },
    hint: "At i = 2 without having run i = 1, key = 20 and j = 1 (a[1] = 10). Is 10 > 20?",
    explain: "a[1] is 10, which is not > 20, so the while loop runs 0 times! j stays 1 and a[2] gets 20, printing 1 [30, 10, 20]. Notice how Insertion Sort relies on [0..i-1] already being sorted."
  },
  {
    id: "w4-q16",
    week: 4,
    clo: "CLO2",
    difficulty: "medium",
    type: "mcq",
    prompt: "In Insertion Sort on a list where every element is at most 2 positions away from its sorted slot (nearly sorted data), what is the time complexity?",
    options: [
      "O(n), because each inner while loop stops after at most 2 shifts",
      "O(n²), because there are still two nested loops",
      "O(log n), because elements move at most 2 slots",
      "O(1), because nothing swaps"
    ],
    answer: 0,
    misconceptions: {
      "1": "Two nested loops only multiply when the inner loop grows with n; here the inner loop runs <= 2 times per i.",
      "2": "You still scan all n - 1 values of i, so it cannot beat O(n).",
      "3": "Walking all n elements takes at least linear time O(n)."
    },
    hint: "Multiply outer iterations (n - 1) by inner work per iteration (at most 2 steps).",
    explain: "(n - 1) outer iterations times at most 2 inner checks/shifts = at most 2n steps, which is O(n)!"
  },
  {
    id: "w4-q17",
    extra: true,
    week: 4,
    clo: "CLO1",
    difficulty: "hard",
    type: "bug",
    prompt: "Why does replacing a[j] > key with a[j] >= key in Insertion Sort break STABILITY (without changing the numeric output)?",
    code: "def insert_step(a, i):\n    key = a[i]\n    j = i - 1\n    while j >= 0 and a[j] >= key:\n        a[j + 1] = a[j]\n        j = j - 1\n    a[j + 1] = key\n    return a",
    options: [
      "Using >= shifts an earlier equal element right past the new key, reversing their original order",
      "Using >= causes an infinite loop when j == 0",
      "Using >= leaves out index i = 1",
      "Using >= makes the algorithm sort in descending order"
    ],
    answer: 0,
    verify: { mode: "line_count" },
    misconceptions: {
      "1": "j still decrements by 1 each iteration and stops cleanly at j = -1.",
      "2": "The condition controls shifting, not which outer index i runs.",
      "3": "Both > and >= place smaller items left and larger items right (ascending); only ties differ."
    },
    hint: "If [20_first, 20_second] is checked with >=, does 20_first get shifted to slot 1 while 20_second drops into slot 0?",
    explain: "With >=, an equal earlier element a[j] gets shifted right and key is placed before it, flipping equal items and making the sort unstable."
  },
  {
    id: "w4-q18",
    week: 4,
    clo: "CLO1",
    difficulty: "easy",
    type: "numeric",
    prompt: "How many iterations does for k in range(4, -1, -1): execute?",
    answer: 5,
    hint: "List the integers produced starting at 4 and stepping by -1 while > -1.",
    explain: "range(4, -1, -1) generates 4, 3, 2, 1, 0 — five values."
  },
  {
    id: "w4-q19",
    extra: true,
    week: 4,
    clo: "CLO2",
    difficulty: "hard",
    type: "numeric",
    prompt: "Selection Sort runs on a list of length n = 1,000, requiring about 500,000 comparisons. Roughly how many comparisons will it do for n = 3,000 (3× the input size)?",
    answer: 4500000,
    hint: "Selection Sort is O(n²): multiplying n by 3 multiplies n² work by 3 * 3 = 9.",
    explain: "3² = 9 times as many comparisons: 9 * 500,000 = 4,500,000."
  },
  {
    id: "w4-q20",
    week: 4,
    clo: "CLO4",
    difficulty: "medium",
    type: "mcq",
    prompt: "A real-time robot controller receives 1 new sensor reading each tick into a sorted 20-element window (19 elements already sorted + 1 new item at the end). Which core Week 4 algorithm integrates that 1 new item fastest?",
    options: [
      "Insertion Sort — passes 1..18 exit after 1 check each, and pass 19 inserts the new item in O(n) total",
      "Selection Sort — always checks all pairs in 190 comparisons",
      "Selection Sort — stops after 1 check on the sorted prefix",
      "Both run the exact same number of operations"
    ],
    answer: 0,
    misconceptions: {
      "1": "Selection Sort still performs n*(n-1)/2 comparisons even when only the last item is out of place.",
      "2": "Selection Sort has no early stop on sorted prefixes; it still scans every remaining element.",
      "3": "Insertion Sort naturally skips the already-sorted prefix in 1 check per slot and finishes in linear time."
    },
    hint: "Which algorithm stops shifting as soon as a[j] <= key?",
    explain: "Because the first 19 items are sorted, Insertion Sort takes 1 comparison per prefix item and shifts only until the new reading settles into place: ~20–38 operations instead of ~190."
  },
  {
    id: "w4-q21",
    extra: true,
    week: 4,
    clo: "CLO1",
    difficulty: "medium",
    type: "output",
    prompt: "Trace Bubble Sort WITH early-exit flag on an almost-sorted list. What does it print?",
    code: "a = [10, 30, 20, 40]\nn = len(a)\npasses = 0\nsorted_flag = False\nwhile passes < n - 1 and not sorted_flag:\n    swapped = False\n    for j in range(n - 1 - passes):\n        if a[j] > a[j + 1]:\n            t = a[j]\n            a[j] = a[j + 1]\n            a[j + 1] = t\n            swapped = True\n    passes = passes + 1\n    if not swapped:\n        sorted_flag = True\nprint(passes, a)",
    answer: "2 [10, 20, 30, 40]",
    verify: { mode: "stdout" },
    hint: "Pass 1 swaps 30 and 20 (swapped=True). Pass 2 finds 0 swaps (swapped=False -> stops!).",
    explain: "Pass 1 fixes the single inversion (30, 20), so passes becomes 1. Pass 2 checks [10, 20, 30] with 0 swaps, increments passes to 2, sets sorted_flag = True, and exits."
  },
  {
    id: "w4-q22",
    week: 4,
    clo: "CLO1",
    difficulty: "medium",
    type: "mcq",
    prompt: "What does \"in-place\" mean for a sorting algorithm?",
    options: [
      "It rearranges elements inside the input list using only O(1) extra memory variables (like temp, i, j, key)",
      "It never swaps two elements in the array",
      "It always sorts in O(n) steps",
      "It allocates a second list of length n"
    ],
    answer: 0,
    misconceptions: {
      "1": "In-place algorithms definitely swap or shift elements inside the original array!",
      "2": "In-place describes memory usage O(1), not time complexity.",
      "3": "Allocating a second length-n list uses O(n) extra memory, which is not in-place."
    },
    hint: "Compare memory allocation: creating a brand new length-n output list vs. rearranging within the existing list using a few scalar variables.",
    explain: "An algorithm is in-place when its auxiliary memory stays O(1) regardless of n — Selection and Insertion Sort both rearrange elements inside the existing list."
  },
  {
    id: "w4-q23",
    extra: true,
    week: 4,
    clo: "CLO2",
    difficulty: "hard",
    type: "mcq",
    prompt: "On [99, 10, 20, 30, 40] (sorted except 99 at index 0), how fast do Insertion Sort and early-exit Bubble Sort finish?",
    options: [
      "Bubble Sort finishes pass 0 with 99 at the end, then both Insertion Sort and early-exit Bubble Sort finish in O(n) total operations",
      "Insertion Sort finishes in 0 shifts while Bubble Sort takes O(n²)",
      "Both Insertion Sort and Bubble Sort still take O(n²) comparisons because index 0 is wrong",
      "Selection Sort finishes in O(n) because 99 moves directly to the tail"
    ],
    answer: 0,
    misconceptions: {
      "1": "In Insertion Sort, pass i=1 shifts 99 right once, pass i=2 shifts 99 right once, etc. — total n - 1 = 4 shifts (still O(n), not 0).",
      "2": "99 creates only n - 1 inversions, so both Insertion Sort and early-exit Bubble Sort do only O(n) total work.",
      "3": "Selection Sort still runs all n * (n - 1) // 2 inner comparisons even when almost everything is sorted."
    },
    hint: "Count the actual inversions on [99, 10, 20, 30, 40]: 99 only needs to move past 4 items.",
    explain: "Insertion Sort shifts 99 right once per i (4 shifts total, O(n)). Early-exit Bubble Sort pushes 99 to the end on pass 0 and confirms sorted on pass 1 (also O(n)). Selection Sort still takes O(n²)."
  },
  {
    id: "w4-q24",
    week: 4,
    clo: "CLO1",
    difficulty: "medium",
    type: "order",
    prompt: "Arrange the steps inside ONE outer pass i of Selection Sort in the correct order:",
    items: [
      "min_idx = i",
      "for j in range(i + 1, len(a)):",
      "    if a[j] < a[min_idx]: min_idx = j",
      "temp = a[i]; a[i] = a[min_idx]; a[min_idx] = temp"
    ],
    answer: [
      "min_idx = i",
      "for j in range(i + 1, len(a)):",
      "    if a[j] < a[min_idx]: min_idx = j",
      "temp = a[i]; a[i] = a[min_idx]; a[min_idx] = temp"
    ],
    hint: "Assume index i holds the smallest item first, scan j = i + 1..end to update min_idx, then swap once AFTER the inner loop finishes.",
    explain: "Crucially, the swap happens ONCE after the inner j loop finds the true minimum across all remaining slots."
  }
];
