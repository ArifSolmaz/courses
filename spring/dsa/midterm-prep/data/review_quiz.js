window.DSA_MIDTERM_REVIEW = [
  {
    id: "mt-rev-1",
    week: 1,
    clo: "CLO3",
    difficulty: "easy",
    type: "output",
    prompt: "Week 1 · Aliasing vs. Copy: What does this snippet print?",
    code: "a = [12, 24, 36]\nb = a\nc = a.copy()\nb[1] = 99\nc[0] = 5\nprint(a[0], a[1])",
    answer: "12 99",
    verify: { mode: "stdout" },
    hint: "b = a aliases the exact same list object as a; c = a.copy() makes an independent copy.",
    explain: "b[1] = 99 updates a[1] too, whereas c[0] = 5 changes only c. Prints 12 99."
  },
  {
    id: "mt-rev-2",
    week: 1,
    clo: "CLO1",
    difficulty: "medium",
    type: "bug",
    prompt: "Week 1 · Functions & None: Why does adding + 10 on line 6 raise a TypeError?",
    code: "def scale(x):\n    y = x * 2\n    print(y)\n\nres = scale(5)\nout = res + 10",
    options: [
      "scale prints y instead of returning it, so res is None and None + 10 fails",
      "Line 2 raises TypeError because 5 * 2 is a string",
      "scale(5) mutates x in place",
      "print(y) deletes res"
    ],
    answer: 0,
    verify: { mode: "line_count" },
    misconceptions: {
      "1": "5 * 2 computes integer 10 cleanly.",
      "2": "Integers are immutable and rebinding y does not affect 5.",
      "3": "Functions without an explicit return statement automatically return None."
    },
    hint: "What does a Python function return when it reaches the end without a return statement?",
    explain: "Without return y, scale(5) returns None; adding None + 10 raises TypeError."
  },
  {
    id: "mt-rev-3",
    week: 2,
    clo: "CLO2",
    difficulty: "easy",
    type: "mcq",
    prompt: "Week 2 · Big-O Simplification: Which Big-O bound matches T(n) = 7n² + 45n + 300 after applying both simplification rules?",
    options: [
      "O(n²)",
      "O(7n²)",
      "O(n² + n)",
      "O(n³)"
    ],
    answer: 0,
    misconceptions: {
      "1": "Rule 2 drops constant multipliers like 7.",
      "2": "Rule 1 drops lower-order terms like 45n and 300.",
      "3": "The highest power present in 7n² + 45n + 300 is n², not n³."
    },
    hint: "Keep only the dominant term (n²), then drop its leading constant factor (7).",
    explain: "Dropping constants and lower-order terms leaves O(n²)."
  },
  {
    id: "mt-rev-4",
    week: 2,
    clo: "CLO2",
    difficulty: "medium",
    type: "numeric",
    prompt: "Week 2 · Step Counting: How many total times does 'count = count + 1' run when n = 8?",
    code: "n = 8\ncount = 0\nfor i in range(n):\n    for j in range(i + 1, n):\n        count = count + 1\nprint(count)",
    answer: 28,
    hint: "For i = 0..7, inner iterations are 7 + 6 + 5 + 4 + 3 + 2 + 1 + 0.",
    explain: "Triangular pair count n * (n - 1) // 2 = 8 * 7 // 2 = 28."
  },
  {
    id: "mt-rev-5",
    week: 3,
    clo: "CLO2",
    difficulty: "medium",
    type: "mcq",
    prompt: "Week 3 · Arrays vs. Shifting: Inserting an element at index 2 of a 10,000-element Python list costs O(n) primarily because:",
    options: [
      "Elements at indices 2..9,999 must each shift right one slot in contiguous memory",
      "Finding index 2 requires scanning 0 and 1 first",
      "Python re-sorts the list on every insert()",
      "append() triggers a hash table lookup"
    ],
    answer: 0,
    misconceptions: {
      "1": "Reaching slot [2] takes O(1) math, NOT a scan.",
      "2": "insert() never sorts elements.",
      "3": "Lists are contiguous arrays, not hash tables."
    },
    hint: "Contiguous slots have no empty gaps in the middle, so everything from i onward must slide right.",
    explain: "Inserting at index i shifts n - i existing items rightward in contiguous memory -> O(n)."
  },
  {
    id: "mt-rev-6",
    week: 3,
    clo: "CLO1",
    difficulty: "medium",
    type: "output",
    prompt: "Week 3 · Binary Search Midpoints: What does searching for target = 35 print?",
    code: "a = [10, 20, 30, 40, 50, 60]\nlow = 0\nhigh = 5\nwhile low <= high:\n    mid = (low + high) // 2\n    print(mid)\n    if a[mid] == 35:\n        low = high + 1\n    elif a[mid] < 35:\n        low = mid + 1\n    else:\n        high = mid - 1",
    answer: "2\n4\n3",
    verify: { mode: "stdout" },
    hint: "mid 0=(0+5)//2=2 (30<35 -> low=3); mid 1=(3+5)//2=4 (50>35 -> high=3); mid 2=(3+3)//2=3 (40>35 -> high=2).",
    explain: "Binary search probes indices 2, then 4, then 3 before exiting with low=3 > high=2."
  },
  {
    id: "mt-rev-7",
    week: 4,
    clo: "CLO4",
    difficulty: "easy",
    type: "mcq",
    prompt: "Week 4 · Choosing Elementary Sorts: Which pair of properties is TRUE for standard Insertion Sort?",
    options: [
      "Stable and O(n) best case on already-sorted input",
      "Unstable and always O(n²)",
      "Always uses at most n - 1 array writes even on reversed data",
      "Allocates an auxiliary length-n array during every pass"
    ],
    answer: 0,
    misconceptions: {
      "1": "Strict a[j] > key keeps Insertion Sort stable AND lets the inner while exit in 1 check on sorted data.",
      "2": "Guaranteeing at most n - 1 writes describes Selection Sort, not Insertion Sort.",
      "3": "Insertion Sort runs in-place with O(1) extra memory."
    },
    hint: "Compare strict > in Insertion Sort against long-range swaps in Selection Sort.",
    explain: "Insertion Sort is in-place, stable (strict >), and O(n) on already/nearly sorted arrays."
  },
  {
    id: "mt-rev-8",
    week: 4,
    clo: "CLO1",
    difficulty: "medium",
    type: "trace",
    prompt: "Week 4 · Selection Sort Trace: What is the list state immediately after pass i = 1 of ascending Selection Sort on [50, 20, 40, 10, 30]?",
    code: "a = [50, 20, 40, 10, 30]\nfor i in range(2):\n    m = i\n    for j in range(i + 1, len(a)):\n        if a[j] < a[m]:\n            m = j\n    t = a[i]\n    a[i] = a[m]\n    a[m] = t\nprint(a)",
    answer: "[10, 20, 40, 50, 30]",
    verify: { mode: "stdout" },
    hint: "Pass 0 swaps 50 and 10 -> [10, 20, 40, 50, 30]. Pass 1 checks [20, 40, 50, 30]: 20 is already min.",
    explain: "Pass 0 places 10 at [0], Pass 1 keeps 20 at [1] -> [10, 20, 40, 50, 30]."
  },
  {
    id: "mt-rev-9",
    week: 5,
    clo: "CLO1",
    difficulty: "medium",
    type: "numeric",
    prompt: "Week 5 · Circular Ring Buffer: A capacity-4 overwrite ring starts empty (head=0, tail=0, count=0). After pushing [7, 8, 9, 10, 11, 12], what index does head equal?",
    answer: 2,
    hint: "The 5th push overwrites slot 0 (head becomes 1); the 6th push overwrites slot 1 (head becomes 2).",
    explain: "Two overwrites occurred after filling 4 slots, advancing head twice modulo 4: head = 2 (oldest active = 9)."
  },
  {
    id: "mt-rev-10",
    week: 5,
    clo: "CLO7",
    difficulty: "easy",
    type: "mcq",
    prompt: "Week 5 · Queue Implementation: Why should a high-rate telemetry FIFO queue use collections.deque instead of Python list.pop(0)?",
    options: [
      "deque.popleft() runs in O(1) while list.pop(0) shifts remaining elements in O(n)",
      "list.pop(0) removes from the right end by mistake",
      "deque supports O(1) random middle indexing",
      "list cannot store strings"
    ],
    answer: 0,
    misconceptions: {
      "1": "list.pop(0) removes from index 0 cleanly; the problem is shifting n - 1 neighbors.",
      "2": "deque is optimized for both ends (O(1)), not random middle access.",
      "3": "Both lists and deques hold arbitrary Python objects."
    },
    hint: "Think about removing element [0] from an array of 10,000 waiting items.",
    explain: "collections.deque provides O(1) popleft() and append(), avoiding O(n) contiguous shifts."
  },
  {
    id: "mt-rev-11",
    week: 6,
    clo: "CLO1",
    difficulty: "medium",
    type: "order",
    prompt: "Week 6 · Safe Pointer Order: Arrange the 3 lines to splice Node(99) right AFTER cur without losing cur.next:",
    items: [
      "new_node = Node(99)",
      "new_node.next = cur.next",
      "cur.next = new_node"
    ],
    answer: [
      "new_node = Node(99)",
      "new_node.next = cur.next",
      "cur.next = new_node"
    ],
    hint: "Preserve the downstream tail inside new_node.next BEFORE redirecting cur.next.",
    explain: "Setting new_node.next = cur.next first avoids dropping the remaining nodes."
  },
  {
    id: "mt-rev-12",
    week: 6,
    clo: "CLO2",
    difficulty: "medium",
    type: "mcq",
    prompt: "Week 6 · Singly vs. Doubly Linked Tail Deletion: Even if a SINGLY linked list stores both head and tail pointers, deleting the last node still takes O(n) because:",
    options: [
      "Singly linked nodes lack a .prev link, so finding the second-to-last node requires walking from head",
      "Setting tail.next = None is O(n)",
      "Deleting any node in a linked list requires copying the whole list",
      "head changes during tail deletion"
    ],
    answer: 0,
    misconceptions: {
      "1": "tail.next is already None; you must set the PREDECESSOR's .next = None.",
      "2": "No whole-list copy occurs; the O(n) cost comes solely from locating the predecessor.",
      "3": "Deleting the tail of a 2+ node list leaves head unchanged."
    },
    hint: "To unlink the final node, whose .next pointer must become None, and how do you reach that node?",
    explain: "Without a backward .prev pointer (found in doubly linked lists), finding the node right before tail requires an O(n) walk from head."
  }
];
