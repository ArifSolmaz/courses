window.DSA_QUIZ_W5 = [
  {
    id: "w5-q1",
    week: 5,
    clo: "CLO3",
    difficulty: "easy",
    type: "mcq",
    prompt: "Which acronym accurately describes a Stack and a Queue respectively?",
    options: [
      "Stack = LIFO (Last-In, First-Out); Queue = FIFO (First-In, First-Out)",
      "Stack = FIFO (First-In, First-Out); Queue = LIFO (Last-In, First-Out)",
      "Both structures remove the oldest element first (FIFO)",
      "Both structures remove the newest element first (LIFO)"
    ],
    answer: 0,
    misconceptions: {
      "1": "Think of physical plates (top plate pushed last is picked first -> LIFO) vs a conveyor belt (first box placed arrives first -> FIFO).",
      "2": "A stack pops the most recently pushed plate, not the oldest.",
      "3": "A queue serves the oldest item in front first, not the newest."
    },
    hint: "Compare a vertical spring-loaded plate dispenser against a horizontal factory conveyor belt.",
    explain: "Stacks obey Last-In, First-Out (LIFO); queues obey First-In, First-Out (FIFO)."
  },
  {
    id: "w5-q2",
    week: 5,
    clo: "CLO1",
    difficulty: "easy",
    type: "output",
    prompt: "What does this Stack class snippet print?",
    code: "class Stack:\n    def __init__(self):\n        self.items = []\n    def push(self, x):\n        self.items.append(x)\n    def pop(self):\n        return self.items.pop()\n\ns = Stack()\ns.push(10)\ns.push(20)\ns.push(30)\nprint(s.pop(), s.pop())",
    answer: "30 20",
    verify: { mode: "stdout" },
    hint: "30 was pushed last, so the first pop returns 30 and the second pop returns 20.",
    explain: "LIFO order pops the newest element first: first 30, then 20."
  },
  {
    id: "w5-q3",
    week: 5,
    clo: "CLO2",
    difficulty: "medium",
    type: "mcq",
    prompt: "Why is using plain list.pop(0) to dequeue commands from a 50,000-command Python list slow compared to collections.deque.popleft()?",
    options: [
      "list.pop(0) shifts all remaining n - 1 elements one slot left in O(n), whereas deque.popleft() takes O(1)",
      "list.pop(0) raises IndexError whenever the list has more than 100 items",
      "deque.popleft() sorts the queue on every call",
      "list.pop(0) and deque.popleft() have identical O(n) cost"
    ],
    answer: 0,
    misconceptions: {
      "1": "list.pop(0) works for any non-empty list, just slowly due to contiguous array shifting.",
      "2": "Queues preserve arrival order; neither structure sorts items.",
      "3": "collections.deque is designed for O(1) pops from BOTH ends."
    },
    hint: "Connect back to Week 3: what happens to slots [1..n-1] in a contiguous list when slot [0] is deleted?",
    explain: "In a contiguous Python list, deleting index 0 forces n - 1 neighbor shifts (O(n) per dequeue -> O(n²) to drain n items). collections.deque uses blocks linked at both ends, giving O(1) popleft()."
  },
  {
    id: "w5-q4",
    extra: true,
    week: 5,
    clo: "CLO1",
    difficulty: "medium",
    type: "numeric",
    prompt: "A ring buffer has fixed capacity cap = 5. Currently head = 3, tail = 4, count = 1. We enqueue THREE new items without dequeuing. What index does tail equal afterwards?",
    answer: 2,
    hint: "Each enqueue advances tail = (tail + 1) % 5: step once -> 0, step twice -> 1, step thrice -> ...",
    explain: "(4 + 3) % 5 = 7 % 5 = 2. Modulo arithmetic wraps tail cleanly back around slot 0."
  },
  {
    id: "w5-q5",
    extra: true,
    week: 5,
    clo: "CLO1",
    difficulty: "medium",
    type: "trace",
    prompt: "Trace a fixed-size overwrite RingBuffer(cap=4) whose backing list starts as [0, 0, 0, 0], tail=0, count=0. After pushing 10, 20, 30, 40, and 50 (overwriting oldest), what is self.buf?",
    code: "buf = [0] * 4\nhead = 0\ntail = 0\ncount = 0\nfor val in [10, 20, 30, 40, 50]:\n    buf[tail] = val\n    tail = (tail + 1) % 4\n    if count == 4:\n        head = (head + 1) % 4\n    else:\n        count = count + 1\nprint(buf)",
    answer: "[50, 20, 30, 40]",
    verify: { mode: "stdout" },
    hint: "10..40 fill slots [0, 1, 2, 3] leaving tail = 0. When 50 arrives, tail = 0 overwrites slot [0] (10) and head advances to 1!",
    explain: "The 5th sample writes into tail = 0, replacing 10 with 50 -> buf = [50, 20, 30, 40], with head = 1 pointing at the remaining oldest sample (20)."
  },
  {
    id: "w5-q6",
    week: 5,
    clo: "CLO3",
    difficulty: "medium",
    type: "mcq",
    prompt: "When matching brackets in [\"(\", \"[\", \")\", \"]\"], what happens the moment the token \")\" is read?",
    options: [
      "The stack top is \"[\" (not \"(\"), so mismatch is detected immediately and matching returns False",
      "The \")\" cancels the earlier \"(\" deeper in the stack and continues safely",
      "\")\" is pushed onto the stack for later",
      "The stack becomes empty and returns True"
    ],
    answer: 0,
    misconceptions: {
      "1": "Brackets must nest cleanly in LIFO order: the most recently opened \"[\" must close BEFORE \"(\".",
      "2": "Closing brackets trigger a pop-and-compare against the stack top; they are not pushed.",
      "3": "Mismatched nesting cannot return True."
    },
    hint: "After \"(\" then \"[\", the stack holds [\"(\", \"[\"]. Which closer can match top \"[\"?",
    explain: "Top of stack is \"[\", which expects \"]\", not \")\". Returning False on mismatch catches crossed brackets like \"([)]\"."
  },
  {
    id: "w5-q7",
    week: 5,
    clo: "CLO3",
    difficulty: "easy",
    type: "mcq",
    prompt: "In Python class methods like def push(self, item):, what is self?",
    options: [
      "A reference to the specific object instance whose method was called (e.g., s inside s.push(item))",
      "A global list shared across every object in the program",
      "A keyword required to return None",
      "A built-in copy of the class name as a string"
    ],
    answer: 0,
    misconceptions: {
      "1": "Attributes attached to self (like self.items) belong to THAT instance, not a shared global.",
      "2": "Methods can return any value while receiving self as their first parameter.",
      "3": "self is an object reference, not a string."
    },
    hint: "If s1 = Stack() and s2 = Stack(), how does s1.push(5) know to append to s1.items instead of s2.items?",
    explain: "Calling s1.push(5) automatically passes s1 as self, letting push access s1.items rather than s2.items."
  },
  {
    id: "w5-q8",
    extra: true,
    week: 5,
    clo: "CLO7",
    difficulty: "medium",
    type: "mcq",
    prompt: "Why do CNC command queues use a REFUSE policy when full instead of overwriting the oldest item (unlike a sliding moving-average sensor buffer)?",
    options: [
      "Overwriting an unexecuted CNC cut command causes damaged parts or collisions, whereas stale sensor readings can safely drop out",
      "Modulo wrap-around only works for overwrite buffers",
      "Refuse buffers run in O(1) while overwrite buffers take O(n)",
      "Overwrite buffers cannot store integers"
    ],
    answer: 0,
    misconceptions: {
      "1": "Both ring-buffer policies use identical (idx + 1) % cap wrap-around.",
      "2": "Both enqueue and dequeue run in O(1) time!",
      "3": "Both ring buffers store arbitrary elements (numbers, strings, tuples/objects)."
    },
    hint: "Ask which is worse if the buffer overflows: missing an old distance reading vs silently discarding G01 cut instructions.",
    explain: "Control/actuator commands must never be silently dropped mid-motion (refuse or backpressure when full), whereas recent-history filters intentionally keep only the latest cap samples."
  },
  {
    id: "w5-q9",
    week: 5,
    clo: "CLO1",
    difficulty: "output",
    type: "output",
    prompt: "What does this collections.deque sequence print?",
    code: "from collections import deque\nq = deque()\nq.append(\"G0\")\nq.append(\"G1\")\nfirst = q.popleft()\nq.append(\"G2\")\nsecond = q.popleft()\nprint(first, second)",
    answer: "G0 G1",
    verify: { mode: "stdout" },
    hint: "FIFO: enqueue G0, G1 -> popleft() gives G0 -> enqueue G2 -> popleft() gives G1.",
    explain: "Because deque serves left-to-right FIFO order, first popleft() yields G0 and second popleft() yields G1."
  },
  {
    id: "w5-q10",
    extra: true,
    week: 5,
    clo: "CLO1",
    difficulty: "medium",
    type: "numeric",
    prompt: "A ring buffer of capacity 6 starts empty (head = 0, tail = 0, count = 0). After 4 enqueues, 2 dequeues, and 3 more enqueues (no overflows), what is tail?",
    answer: 1,
    hint: "Every enqueue increments tail modulo 6; dequeues only move head!",
    explain: "4 + 3 = 7 total enqueues advanced tail: 7 % 6 = 1."
  },
  {
    id: "w5-q11",
    week: 5,
    clo: "CLO1",
    difficulty: "medium",
    type: "bug",
    prompt: "Two bugs can happen in bracket matching! Look at this function on tokens = [\"(\", \"(\"]. What line causes it to return True instead of False?",
    code: "def match_bug(tokens):\n    st = []\n    for tok in tokens:\n        if tok == \"(\":\n            st.append(tok)\n        else:\n            if len(st) == 0:\n                return False\n            st.pop()\n    return True",
    options: [
      "Line 10: returns True blindly instead of checking len(st) == 0 for leftover unclosed openers",
      "Line 5: should call st.insert(0, tok)",
      "Line 8: should return True when empty",
      "Line 9: should call st.pop(0)"
    ],
    answer: 0,
    verify: { mode: "line_count" },
    misconceptions: {
      "1": "Appending to the top of st is O(1) and keeps LIFO order.",
      "2": "Popping when empty means an unmatched closer arrived, so False is right.",
      "3": "Brackets require a LIFO stack (pop()), never a FIFO queue (pop(0))."
    },
    hint: "Trace tokens = [\"(\", \"(\"]: st finishes with [\"(\", \"(\"], yet line 10 returns True!",
    explain: "When all tokens finish, any remaining items in st are unclosed opening brackets. Line 10 must return len(st) == 0."
  },
  {
    id: "w5-q12",
    week: 5,
    clo: "CLO3",
    difficulty: "medium",
    type: "mcq",
    prompt: "In Python, why is creating two Stack() instances with self.items = [] inside __init__ safer than writing items = [] directly on the class body?",
    options: [
      "Assigning self.items = [] inside __init__ gives every Stack instance its own distinct list object",
      "Class-body lists cannot hold integers",
      "__init__ runs twice per instance",
      "Without __init__, append() takes O(n) time"
    ],
    answer: 0,
    misconceptions: {
      "1": "A class-body list can hold integers, which is why the bug silently shares pushes between instances!",
      "2": "__init__ runs once whenever Stack() constructs a new object.",
      "3": "append() stays O(1) amortized either way; the bug is unintended aliasing across instances."
    },
    hint: "Remember Week 1 aliasing! Two stacks accidentally sharing one class attribute list behave like b = a.",
    explain: "Initializing self.items = [] inside __init__ binds a fresh list object to each instance rather than sharing a single class-level list across all objects."
  },
  {
    id: "w5-q13",
    extra: true,
    week: 5,
    clo: "CLO1",
    difficulty: "easy",
    type: "order",
    prompt: "Arrange the 4 steps to safely push item x into a refuse-when-full RingBuffer (self.buf, self.tail, self.count, self.cap):",
    items: [
      "if self.count == self.cap: return False",
      "self.buf[self.tail] = x",
      "self.tail = (self.tail + 1) % self.cap",
      "self.count = self.count + 1; return True"
    ],
    answer: [
      "if self.count == self.cap: return False",
      "self.buf[self.tail] = x",
      "self.tail = (self.tail + 1) % self.cap",
      "self.count = self.count + 1; return True"
    ],
    hint: "Reject overflow first so existing commands are never overwritten; then write at tail, wrap tail, increment count.",
    explain: "Checking full first protects existing buffer entries; writing at tail before wrapping advances tail safely for the next caller."
  },
  {
    id: "w5-q14",
    week: 5,
    clo: "CLO3",
    difficulty: "medium",
    type: "mcq",
    prompt: "Suppose a rail yard feeds wagons 1, 2, 3 in order from the input track. You can only push onto ONE LIFO siding stack or pass straight to the output track (you cannot put wagons back onto the input track). Which output sequence is IMPOSSIBLE?",
    options: [
      "3, 1, 2",
      "2, 1, 3",
      "3, 2, 1",
      "1, 3, 2"
    ],
    answer: 0,
    misconceptions: {
      "1": "Push 1, pass 2 (or push 2 then pop 2), pop 1, pass 3 -> [2, 1, 3] is possible!",
      "2": "Push 1, push 2, push 3, pop 3, pop 2, pop 1 -> [3, 2, 1] is possible!",
      "3": "Pass 1, push 2, pass 3, pop 2 -> [1, 3, 2] is possible!"
    },
    hint: "To output 3 first, wagons 1 and 2 must wait on the siding stack. Which sits on TOP of the siding: 2 or 1?",
    explain: "To output 3 first, both 1 and 2 must be pushed onto the siding (1 below 2). Therefore 2 MUST pop before 1, making 3, 1, 2 impossible!"
  },
  {
    id: "w5-q15",
    week: 5,
    clo: "CLO7",
    difficulty: "medium",
    type: "output",
    prompt: "Trace what Stack.peek() prints here without removing elements:",
    code: "class Stack:\n    def __init__(self):\n        self.items = []\n    def push(self, x):\n        self.items.append(x)\n    def peek(self):\n        return self.items[len(self.items) - 1]\n\ns = Stack()\ns.push(7)\ns.push(14)\nprint(s.peek(), len(s.items))",
    answer: "14 2",
    verify: { mode: "stdout" },
    hint: "peek inspects the top plate (14) without popping it from self.items.",
    explain: "peek() reads self.items[-1] = 14 in O(1) while leaving both items on the stack (length remains 2)."
  },
  {
    id: "w5-q16",
    extra: true,
    week: 5,
    clo: "CLO1",
    difficulty: "hard",
    type: "numeric",
    prompt: "A backing ring-buffer array of length 5 currently holds buf = [44, 55, 11, 22, 33] with head = 2 and count = 3. What value is at the FRONT (next to dequeue) of the logical queue?",
    answer: 11,
    hint: "head points directly to the oldest active item (index 2); unused backing slots hold stale numbers.",
    explain: "Only count = 3 slots starting from head = 2 are active: indices 2, 3, 4 (values 11, 22, 33). Stale values at [0]=44 and [1]=55 are ignored!"
  },
  {
    id: "w5-q17",
    extra: true,
    week: 5,
    clo: "CLO7",
    difficulty: "medium",
    type: "mcq",
    prompt: "What happens in Python when someone writes buf = [0] * 4, assuming unused slots stay empty, vs forgetting count == 0 and always summing sum(buf) / 4 at startup?",
    options: [
      "After just 1 reading of 20 arrives, dividing sum(buf)/4 includes three dummy zeros and prints 5.0 instead of 20.0!",
      "Python treats 0 inside [0] * 4 as None automatically",
      "count tracks how many zeros appear in the sensor stream",
      "Using [0] * 4 raises a TypeError when appending floats"
    ],
    answer: 0,
    misconceptions: {
      "1": "[0] * 4 fills all 4 slots with integer 0, NOT None; your count variable marks how many slots are real.",
      "2": "count tracks active populated slots (0..cap), never counting sensor zeros.",
      "3": "Python lists allow assigning floats like buf[0] = 21.5 into slots initialized to 0."
    },
    hint: "Think of startup: 1 real reading of 20 is in buf[0], while buf[1..3] still contain initial 0s.",
    explain: "Until count reaches cap, unused slots still hold initial 0 placeholders! A moving-average filter must sum ONLY the count active slots and divide by self.count."
  },
  {
    id: "w5-q18",
    extra: true,
    week: 5,
    clo: "CLO1",
    difficulty: "medium",
    type: "bug",
    prompt: "Which line causes RingBuffer.dequeue() to misread items or wrap incorrectly?",
    code: "class Ring:\n    def __init__(self, cap):\n        self.buf = [0] * cap\n        self.cap = cap\n        self.head = 0\n        self.tail = 0\n        self.count = 0\n    def dequeue(self):\n        val = self.buf[self.head]\n        self.head = self.head + 1\n        self.count = self.count - 1\n        return val",
    options: [
      "Line 10: missing % self.cap causes IndexError once head reaches cap, plus missing empty check on line 9",
      "Line 9: should read self.buf[self.tail]",
      "Line 11: should increment self.count",
      "Line 3: [0] * cap creates an immutable tuple"
    ],
    answer: 0,
    verify: { mode: "line_count" },
    misconceptions: {
      "1": "FIFO dequeues from head (oldest), never tail (next write slot).",
      "2": "Removing an item decreases count by 1.",
      "3": "[0] * cap creates a mutable Python list."
    },
    hint: "Trace cap = 3 across 4 enqueue+dequeue cycles without modulo!",
    explain: "self.head = (self.head + 1) % self.cap is essential to wrap back to 0 when head reaches cap - 1 (and count == 0 should raise IndexError)."
  },
  {
    id: "w5-q19",
    week: 5,
    clo: "CLO3",
    difficulty: "easy",
    type: "mcq",
    prompt: "Why do we write raise IndexError(\"pop from empty stack\") inside Stack.pop() when self.is_empty() is True?",
    options: [
      "To fail loudly with an explicit error instead of returning a misleading number like -1 that might look like valid sensor data",
      "Because Python automatically exits the OS kernel if self.items is empty",
      "To double the stack capacity",
      "So the loop restarts at index 0"
    ],
    answer: 0,
    misconceptions: {
      "1": "Python raises an IndexError object cleanly that callers or tracebacks can identify.",
      "2": "raise signals an error condition; it never resizes memory.",
      "3": "raise aborts execution immediately unless caught."
    },
    hint: "What if a temperature sensor legitimately reads -1 °C and your pop() silently returned -1 on empty?",
    explain: "Sentinel values like -1 or 0 collide with valid sensor measurements; raising IndexError makes an invalid pop unmistakable."
  },
  {
    id: "w5-q20",
    extra: true,
    week: 5,
    clo: "CLO1",
    difficulty: "hard",
    type: "output",
    prompt: "Evaluate Reverse Polish (postfix) expression tokens [\"5\", \"1\", \"2\", \"+\", \"4\", \"*\", \"+\"] using a stack. What prints at the end?",
    code: "st = []\nfor tok in [\"5\", \"1\", \"2\", \"+\", \"4\", \"*\", \"+\"]:\n    if tok == \"+\":\n        b = st.pop()\n        a = st.pop()\n        st.append(a + b)\n    elif tok == \"*\":\n        b = st.pop()\n        a = st.pop()\n        st.append(a * b)\n    else:\n        st.append(int(tok))\nprint(st.pop())",
    answer: "17",
    verify: { mode: "stdout" },
    hint: "1 + 2 -> 3; then 3 * 4 -> 12; finally 5 + 12 -> 17.",
    explain: "Postfix evaluation pops two operands whenever an operator arrives: 5 + ((1 + 2) * 4) = 5 + 12 = 17."
  },
  {
    id: "w5-q21",
    extra: true,
    week: 5,
    clo: "CLO2",
    difficulty: "medium",
    type: "mcq",
    prompt: "A ring buffer has fixed capacity 64 and currently holds 12 readings. How does the time complexity of enqueue() compare when count = 12 vs count = 64 (overflow)?",
    options: [
      "Both cases are O(1) — indexing self.buf[tail] and wrapping modulo cap never shift any array cells",
      "count = 12 is O(1), while overwrite at count = 64 is O(n) to shift all 64 readings down",
      "Both cases are O(log cap)",
      "Enqueue is O(cap) because [0] * cap must be rebuilt"
    ],
    answer: 0,
    misconceptions: {
      "1": "That's the superpower of a ring buffer: advancing head and tail modulo cap replaces shifting completely!",
      "2": "Direct array slot assignment self.buf[tail] = x is O(1).",
      "3": "Fixed capacity never reallocates."
    },
    hint: "Does advancing head = (head + 1) % cap touch the other 63 items in memory?",
    explain: "Every ring-buffer enqueue, dequeue, and overwrite touches 1 slot and updates integers in O(1) worst-case time."
  },
  {
    id: "w5-q22",
    week: 5,
    clo: "CLO1",
    difficulty: "medium",
    type: "trace",
    prompt: "Trace a Stack built on a Python list with operations push(4), push(9), pop(), push(2), push(8), pop(). What does print(s.items) show?",
    code: "s = []\ns.append(4)\ns.append(9)\ns.pop()\ns.append(2)\ns.append(8)\ns.pop()\nprint(s)",
    answer: "[4, 2]",
    verify: { mode: "stdout" },
    hint: "9 is popped first; then 8 is popped later; 4 and 2 stay.",
    explain: "[4] -> [4, 9] -> [4] -> [4, 2] -> [4, 2, 8] -> [4, 2]."
  },
  {
    id: "w5-q23",
    week: 5,
    clo: "CLO7",
    difficulty: "medium",
    type: "mcq",
    prompt: "For a Queue implemented on a plain Python list where push is append(x) at index -1 and pop is pop(0), what is the Big-O cost of enqueue and dequeue?",
    options: [
      "enqueue: O(1) amortized; dequeue: O(n)",
      "enqueue: O(n); dequeue: O(1)",
      "Both enqueue and dequeue: O(1)",
      "Both enqueue and dequeue: O(n²)"
    ],
    answer: 0,
    misconceptions: {
      "1": "append() writes at the end (no shifts, O(1) amortized), whereas pop(0) removes the front and shifts n - 1 elements (O(n)).",
      "2": "You only get O(1) at both ends with a deque or a ring buffer, not a plain list.",
      "3": "A single pop(0) shifts n - 1 items -> O(n), not O(n²)."
    },
    hint: "Recall Week 3 insert/pop shifting from index 0 vs the tail.",
    explain: "append(x) is O(1) amortized; pop(0) shifts all remaining elements left by 1 slot -> O(n)."
  },
  {
    id: "w5-q24",
    extra: true,
    week: 5,
    clo: "CLO3",
    difficulty: "easy",
    type: "order",
    prompt: "Put the 4 steps of RingBuffer.dequeue() in the right order (when buffer is not empty):",
    items: [
      "if self.count == 0: raise IndexError(\"empty\")",
      "val = self.buf[self.head]",
      "self.head = (self.head + 1) % self.cap",
      "self.count = self.count - 1; return val"
    ],
    answer: [
      "if self.count == 0: raise IndexError(\"empty\")",
      "val = self.buf[self.head]",
      "self.head = (self.head + 1) % self.cap",
      "self.count = self.count - 1; return val"
    ],
    hint: "Guard against empty first, read buf[head] before advancing head, wrap head modulo cap, decrement count, return.",
    explain: "Always save buf[head] into val BEFORE moving head forward!"
  }
];
