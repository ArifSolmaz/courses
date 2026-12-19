window.DSA_QUIZ_W6 = [
  {
    id: "w6-q1",
    week: 6,
    clo: "CLO3",
    difficulty: "easy",
    type: "mcq",
    prompt: "What are the two essential attributes inside a singly linked list Node class?",
    options: [
      "A data value (such as val) and a reference next pointing to the next Node object or None",
      "A fixed array of length n and an index integer",
      "Only a previous pointer prev",
      "A dictionary mapping keys to values"
    ],
    answer: 0,
    misconceptions: {
      "1": "Linked list nodes live at scattered memory addresses connected by references, not one contiguous array.",
      "2": "A singly linked node points forward via next (it has no prev pointer).",
      "3": "Key-value buckets describe hash tables (Week 8), not linked nodes."
    },
    hint: "Every waypoint node stores its coordinate/value plus a link to which node follows it.",
    explain: "A singly linked Node stores its payload (val) and a reference (next) to the successor node or None at the tail."
  },
  {
    id: "w6-q2",
    extra: true,
    week: 6,
    clo: "CLO1",
    difficulty: "medium",
    type: "bug",
    prompt: "Inserting new_node after cur in [10 -> 20 -> 30 -> None] (where cur points to 20) loses node 30! Which mistake caused the lost tail?",
    code: "class Node:\n    def __init__(self, val, next_node=None):\n        self.val = val\n        self.next = next_node\ndef bad_insert_after(cur, val):\n    new_node = Node(val)\n    cur.next = new_node\n    new_node.next = cur.next",
    options: [
      "Line 7 overwrites cur.next BEFORE saving it into new_node.next, so new_node.next points to itself and 30 is lost!",
      "Line 6 fails because Node(val) needs 3 arguments",
      "Line 8 should assign cur = new_node",
      "new_node cannot point to cur.next because None is forbidden"
    ],
    answer: 0,
    verify: { mode: "line_count" },
    misconceptions: {
      "1": "With default parameter next_node=None, Node(val) works cleanly with 1 argument.",
      "2": "Inserting after cur modifies pointers, not the local loop reference cur.",
      "3": "Linking new_node.next to the rest of the chain (even None if cur was tail) is required!"
    },
    hint: "After line 3 runs (cur.next = new_node), what object does cur.next evaluate to on line 4?",
    explain: "Once cur.next = new_node executes first, the only reference to 30 vanishes forever and line 4 creates a self-loop on new_node! Always wire new_node.next = cur.next BEFORE cur.next = new_node."
  },
  {
    id: "w6-q3",
    week: 6,
    clo: "CLO2",
    difficulty: "easy",
    type: "mcq",
    prompt: "Why does reading element k (such as the 500th waypoint) take O(n) in a singly linked list compared to O(1) in a Python list?",
    options: [
      "Linked nodes sit in non-contiguous memory, so you must follow .next pointers one hop at a time from head",
      "Linked lists sort every node before reading",
      "Following node.next takes O(log n) per hop",
      "Python forbids while loops over nodes"
    ],
    answer: 0,
    misconceptions: {
      "1": "Linked lists do not sort elements automatically.",
      "2": "Following a single reference node.next is O(1), so k hops take O(k) -> O(n) worst case.",
      "3": "while cur is not None: is the standard way to walk a linked list."
    },
    hint: "Compare base + k * width math in contiguous arrays vs pointer chasing.",
    explain: "Because nodes are allocated individually anywhere in memory, there is no address-jump formula: reaching index k requires k sequential .next hops -> O(n)."
  },
  {
    id: "w6-q4",
    week: 6,
    clo: "CLO1",
    difficulty: "output",
    type: "output",
    prompt: "What does traversing and summing this 3-node waypoint chain print?",
    code: "class Node:\n    def __init__(self, val, next_node=None):\n        self.val = val\n        self.next = next_node\n\nhead = Node(10, Node(25, Node(40)))\ntotal = 0\ncur = head\nwhile cur is not None:\n    total = total + cur.val\n    cur = cur.next\nprint(total)",
    answer: "75",
    verify: { mode: "stdout" },
    hint: "Sum node values 10 + 25 + 40 until cur reaches None.",
    explain: "cur visits 10 -> 25 -> 40 -> None, accumulating 10 + 25 + 40 = 75."
  },
  {
    id: "w6-q5",
    week: 6,
    clo: "CLO3",
    difficulty: "easy",
    type: "order",
    prompt: "Put the steps in exact order to insert new_node at the FRONT (new head) of a linked list without losing existing nodes:",
    items: [
      "new_node = Node(val)",
      "new_node.next = head",
      "head = new_node"
    ],
    answer: [
      "new_node = Node(val)",
      "new_node.next = head",
      "head = new_node"
    ],
    hint: "Point the new node to the old head FIRST, then update head.",
    explain: "Attaching new_node.next = head first works whether head is a Node or None; reversing lines 2 and 3 would lose the whole existing list!"
  },
  {
    id: "w6-q6",
    extra: true,
    week: 6,
    clo: "CLO1",
    difficulty: "medium",
    type: "trace",
    prompt: "Start with head pointing to [10 -> 20 -> 30 -> 40 -> None]. After running prev = head.next; prev.next = prev.next.next, what list values remain from head?",
    code: "class Node:\n    def __init__(self, val, next_node=None):\n        self.val = val\n        self.next = next_node\nhead = Node(10, Node(20, Node(30, Node(40))))\nprev = head.next\nprev.next = prev.next.next\nout = []\ncur = head\nwhile cur is not None:\n    out.append(cur.val)\n    cur = cur.next\nprint(out)",
    answer: "[10, 20, 40]",
    verify: { mode: "stdout" },
    hint: "head is 10; prev = head.next is 20; prev.next.next skips 30 and lands on 40!",
    explain: "Wiring 20.next directly to 40 unlinks node 30 cleanly, leaving [10, 20, 40]."
  },
  {
    id: "w6-q7",
    extra: true,
    week: 6,
    clo: "CLO2",
    difficulty: "medium",
    type: "mcq",
    prompt: "Suppose you hold ONLY a head pointer (NO tail pointer) on an n-node singly linked list vs. a tail pointer on a singly linked list vs. a tail pointer on a DOUBLY linked list. Which structures delete the LAST node (tail) in O(1)?",
    options: [
      "Only the doubly linked list with tail (needs tail.prev to reach the second-to-last node in O(1)!)",
      "All three delete the tail in O(1)",
      "Singly linked list with tail deletes the tail in O(1)",
      "None of them can ever delete the tail in O(1)"
    ],
    answer: 0,
    misconceptions: {
      "1": "Without a .prev link, you still have to walk from head to find the node right before tail!",
      "2": "Singly linked with tail inserts at tail in O(1), but deleting tail still needs the predecessor node -> O(n) scan from head!",
      "3": "Doubly linked list has tail.prev, updating tail.prev.next = None and tail = tail.prev in O(1)."
    },
    hint: "To remove the last node, you must set the second-to-last node's .next to None. How do you reach it?",
    explain: "Even with a tail pointer, a singly linked list has no backward link to the predecessor, forcing an O(n) walk from head. A doubly linked list uses tail.prev directly in O(1)!"
  },
  {
    id: "w6-q8",
    week: 6,
    clo: "CLO3",
    difficulty: "easy",
    type: "mcq",
    prompt: "In Python, why is writing if cur is None: preferred over if cur == None: when checking pointers?",
    options: [
      "None is a single unique object in Python, and 'is None' checks direct object identity unambiguously in O(1)",
      "cur == None raises a SyntaxError in Python 3",
      "is None automatically traverses to the tail of the list",
      "cur == None returns False even when cur is None"
    ],
    answer: 0,
    misconceptions: {
      "1": "== None is valid syntax, just less idiomatic because custom classes can override __eq__.",
      "2": "is None checks only whether cur points to the singleton None object.",
      "3": "For plain references cur == None is True when None, though custom __eq__ could misbehave."
    },
    hint: "Think about Week 1 object identity: there is only ONE None object in memory.",
    explain: "'is None' / 'is not None' checks exact object identity against Python's singleton None."
  },
  {
    id: "w6-q9",
    week: 6,
    clo: "CLO1",
    difficulty: "medium",
    type: "output",
    prompt: "What does this Node aliasing snippet print (linking back to Week 1 object references)?",
    code: "class Node:\n    def __init__(self, val, next_node=None):\n        self.val = val\n        self.next = next_node\n\na = Node(10)\nb = a\nb.val = 99\nprint(a.val, b is a)",
    answer: "99 True",
    verify: { mode: "stdout" },
    hint: "b = a copies the reference to the SAME Node object, not a new Node.",
    explain: "Because b and a refer to the exact same Node object in memory, modifying b.val mutates a.val to 99 and b is a is True."
  },
  {
    id: "w6-q10",
    week: 6,
    clo: "CLO1",
    difficulty: "medium",
    type: "bug",
    prompt: "Deleting the HEAD node crashes or does nothing unless handled explicitly. Why does this delete_head function fail to change the caller's list?",
    code: "class Node:\n    def __init__(self, val, next_node=None):\n        self.val = val\n        self.next = next_node\ndef bad_delete_head(head):\n    if head is not None:\n        head = head.next",
    options: [
      "Reassigning parameter head inside the function only moves the local label unless the new head is RETURNED (or wrapped in a LinkedList class self.head)",
      "head.next cannot be None",
      "Line 6 crashes when head has 1 node",
      "It needs a temporary variable temp = head"
    ],
    answer: 0,
    verify: { mode: "line_count" },
    misconceptions: {
      "1": "When head has 1 node, head.next IS None, which correctly represents an empty list.",
      "2": "If head is not None, reading head.next is always safe (yielding Node or None).",
      "3": "The bug is failing to return the new head (or update self.head), not a temp variable."
    },
    hint: "Link back to Week 1 functions: rebinding a parameter name `head = ...` inside a function leaves the caller's `head` pointing to the old first node!",
    explain: "Rebinding parameter head only changes the function's local variable; you must return head (and caller runs head = delete_head(head)) or store head inside a LinkedList object (self.head)."
  },
  {
    id: "w6-q11",
    extra: true,
    week: 6,
    clo: "CLO3",
    difficulty: "medium",
    type: "numeric",
    prompt: "How many pointer assignments (rewiring .next and .prev links, EXCLUDING setting new_node.val) are required to splice a new DNode BETWEEN two existing middle nodes prev_node and next_node in a doubly linked list?",
    answer: 4,
    hint: "Two links on new_node (prev and next), one .next on prev_node, and one .prev on next_node.",
    explain: "All 4 neighbor links update: new_node.next = next_node, new_node.prev = prev_node, next_node.prev = new_node, prev_node.next = new_node."
  },
  {
    id: "w6-q12",
    week: 6,
    clo: "CLO1",
    difficulty: "medium",
    type: "trace",
    prompt: "What happens if someone writes while cur.next is not None: instead of while cur is not None: when summing values of [5 -> 10 -> 15 -> None]?",
    code: "class Node:\n    def __init__(self, val, next_node=None):\n        self.val = val\n        self.next = next_node\nhead = Node(5, Node(10, Node(15)))\ntotal = 0\ncur = head\nwhile cur.next is not None:\n    total = total + cur.val\n    cur = cur.next\nprint(total)",
    answer: "15",
    verify: { mode: "stdout" },
    hint: "When cur reaches node 15, cur.next IS None, so the loop exits BEFORE adding 15!",
    explain: "Stopping at cur.next is not None leaves cur pointing to the tail (15) without running the body on it -> 5 + 10 = 15 (off-by-one bug! Also crashes on empty head=None!)."
  },
  {
    id: "w6-q13",
    extra: true,
    week: 6,
    clo: "CLO3",
    difficulty: "medium",
    type: "mcq",
    prompt: "When IS `while cur.next is not None:` actually the RIGHT loop condition on a non-empty linked list?",
    options: [
      "When you need to STOP at the LAST node (for example, to append a new node onto cur.next or inspect the node BEFORE the tail)",
      "When printing every element of the list including the last one",
      "When the list might be empty (head is None) without checking head is None first",
      "When computing the length of the list"
    ],
    answer: 0,
    misconceptions: {
      "1": "Printing every node needs `while cur is not None:`, otherwise the tail value gets skipped!",
      "2": "Calling cur.next when cur is None raises AttributeError!",
      "3": "Length counts every node, so `while cur is not None:` is right (otherwise length is off by 1 and crashes on empty)."
    },
    hint: "Think about inserting at the tail when you only have `head`: where do you need `cur` to pause?",
    explain: "Walking `while cur.next is not None:` (after verifying `head is not None`) stops `cur` right ON the final node so you can set `cur.next = new_node`."
  },
  {
    id: "w6-q14",
    week: 6,
    clo: "CLO2",
    difficulty: "easy",
    type: "mcq",
    prompt: "Which operation is FASTER (lower Big-O) on a singly linked list (assuming you already hold a pointer to the position) than on a contiguous Python list?",
    options: [
      "Inserting or deleting at the front/known node: O(1) vs O(n) contiguous shifts",
      "Reading index i directly: a[i]",
      "Binary search by index midpoint (low + high) // 2",
      "Memory overhead per stored integer"
    ],
    answer: 0,
    misconceptions: {
      "1": "Python lists read a[i] in O(1); linked lists need O(n) hops.",
      "2": "Linked lists lack O(1) random access, so midpoint jumps fail to beat O(n).",
      "3": "Linked nodes store extra .next references (and per-object headers), using MORE memory per element than packed array slots."
    },
    hint: "Where does a contiguous list pay an O(n) shifting penalty that pointer rewiring avoids?",
    explain: "Inserting/deleting at head (or after a given cur node) rewires 1–2 pointers in O(1) without shifting neighbors."
  },
  {
    id: "w6-q15",
    week: 6,
    clo: "CLO1",
    difficulty: "output",
    type: "output",
    prompt: "What does this Node default-argument constructor snippet print?",
    code: "class Node:\n    def __init__(self, val, next_node=None):\n        self.val = val\n        self.next = next_node\n\nn1 = Node(5)\nn2 = Node(9, n1)\nprint(n2.val, n2.next.val, n1.next)",
    answer: "9 5 None",
    verify: { mode: "stdout" },
    hint: "n1 omitted next_node so n1.next defaults to None; n2 passed n1 as next_node.",
    explain: "n2 points to n1, so n2.val is 9, n2.next.val is 5, and n1.next stays None."
  },
  {
    id: "w6-q16",
    extra: true,
    week: 6,
    clo: "CLO3",
    difficulty: "hard",
    type: "bug",
    prompt: "When deleting the first node matching target in a singly linked list, why does this code crash with AttributeError if target is NOT in the list?",
    code: "class Node:\n    def __init__(self, val, next_node=None):\n        self.val = val\n        self.next = next_node\ndef bad_remove(head, target):\n    if head is not None and head.val == target:\n        return head.next\n    cur = head\n    while cur.next.val != target:\n        cur = cur.next\n    cur.next = cur.next.next\n    return head",
    options: [
      "Line 9 lacks 'cur is not None and cur.next is not None', so cur reaches the tail (or None on empty list) and reads None.val / None.next!",
      "Line 6 should return head instead of head.next",
      "Line 10 should move cur two steps: cur = cur.next.next",
      "Line 11 deletes every node after cur"
    ],
    answer: 0,
    verify: { mode: "line_count" },
    misconceptions: {
      "1": "Returning head.next on line 7 is right when removing the head node.",
      "2": "Advancing cur = cur.next checks each node sequentially.",
      "3": "Setting cur.next = cur.next.next skips only the single matching successor node."
    },
    hint: "Trace bad_remove(Node(10, Node(20)), 99) when cur reaches Node(20) whose cur.next is None!",
    explain: "Once cur reaches the last node, cur.next is None; evaluating cur.next.val tries None.val and crashes! Always guard `while cur is not None and cur.next is not None:`."
  },
  {
    id: "w6-q17",
    extra: true,
    week: 6,
    clo: "CLO3",
    difficulty: "medium",
    type: "order",
    prompt: "Put the 4 steps to splice new_node cleanly BEFORE target node B (between A and B, where prev=A and cur=B) in a DOUBLY linked list:",
    items: [
      "new_node.prev = prev;  new_node.next = cur",
      "prev.next = new_node",
      "cur.prev = new_node"
    ],
    answer: [
      "new_node.prev = prev;  new_node.next = cur",
      "prev.next = new_node",
      "cur.prev = new_node"
    ],
    hint: "Connect new_node outward to both neighbors FIRST before updating prev.next and cur.prev inward.",
    explain: "Wiring new_node.prev and new_node.next first preserves access to both prev and cur safely before re-aiming neighbors."
  },
  {
    id: "w6-q18",
    extra: true,
    week: 6,
    clo: "CLO2",
    difficulty: "medium",
    type: "mcq",
    prompt: "A mobile robot stores 2,000 path waypoints and frequently reads waypoint #1,420 by integer index during a fast 100 Hz control loop (rarely inserting in the middle). Should it store waypoints in a Python list or a singly linked list?",
    options: [
      "Python list — O(1) index lookup beats O(n) pointer traversal on every 100 Hz tick",
      "Singly linked list — indexing waypoint #1,420 takes O(1)",
      "Singly linked list — because waypoints are integers",
      "Both structures have identical lookup speed"
    ],
    answer: 0,
    misconceptions: {
      "1": "Singly linked list index access walks 1,420 nodes one hop at a time: O(n).",
      "2": "Array vs linked list choice depends on operations (random lookup vs frequent middle splices), not value type.",
      "3": "Random index lookup is O(1) in arrays vs O(n) in linked lists."
    },
    hint: "Match the bottleneck operation (frequent indexed reads vs frequent mid-list splices) to the structure's O(1) strengths.",
    explain: "Frequent random-access reads by position favor contiguous Python lists (O(1) indexing); linked lists shine when you hold a cursor node and splice/delete without shifting."
  },
  {
    id: "w6-q19",
    week: 6,
    clo: "CLO1",
    difficulty: "easy",
    type: "numeric",
    prompt: "You traverse [12 -> 24 -> 36 -> 48 -> None] starting with cur = head (at 12). How many cur = cur.next hops execute to land cur on 48?",
    answer: 3,
    hint: "Hop 1: 12->24; Hop 2: 24->36; Hop 3: ...",
    explain: "Index 0 to index 3 requires 3 pointer hops: 12 -> 24 -> 36 -> 48."
  },
  {
    id: "w6-q20",
    week: 6,
    clo: "CLO1",
    difficulty: "output",
    type: "output",
    prompt: "Trace pushing 1, 2, 3 at the HEAD (insert_head) of an empty singly linked list, then printing from head:",
    code: "class Node:\n    def __init__(self, val, next_node=None):\n        self.val = val\n        self.next = next_node\nhead = None\nfor v in [1, 2, 3]:\n    head = Node(v, head)\nout = []\ncur = head\nwhile cur is not None:\n    out.append(cur.val)\n    cur = cur.next\nprint(out)",
    answer: "[3, 2, 1]",
    verify: { mode: "stdout" },
    hint: "Each new node becomes the new head pointing to the previous chain (just like a LIFO stack!).",
    explain: "Inserting 1, then 2, then 3 at the head builds 3 -> 2 -> 1 -> None, printing [3, 2, 1]!"
  },
  {
    id: "w6-q21",
    week: 6,
    clo: "CLO3",
    difficulty: "medium",
    type: "mcq",
    prompt: "Notice that repeated insert_head() and delete_head() on a singly linked list run in O(1) worst-case time! Which Week 5 ADT does head-only access implement directly?",
    options: [
      "A Stack (LIFO push and pop at head, O(1) worst-case with zero capacity resizing!)",
      "Binary search by midpoint",
      "Selection Sort without swaps",
      "A random-access lookup table"
    ],
    answer: 0,
    misconceptions: {
      "1": "Linked lists do not support O(1) midpoint indexing.",
      "2": "Sorting is an algorithm; a head-only linked list models LIFO stack operations.",
      "3": "Random lookup is O(n) on a linked list."
    },
    hint: "Insert at head + remove from head = Last-In, First-Out!",
    explain: "Push = insert at head (O(1) worst case), Pop = delete head (O(1) worst case): a linked list naturally implements an unbounded Stack."
  },
  {
    id: "w6-q22",
    extra: true,
    week: 6,
    clo: "CLO1",
    difficulty: "hard",
    type: "trace",
    prompt: "Trace a doubly linked list deleting middle node B in [A <-> B <-> C]: A.next = C; C.prev = A. What does A.next.prev.val equal afterwards?",
    code: "class DNode:\n    def __init__(self, val):\n        self.val = val\n        self.prev = None\n        self.next = None\na = DNode(10)\nb = DNode(20)\nc = DNode(30)\na.next = b\nb.prev = a\nb.next = c\nc.prev = b\na.next = c\nc.prev = a\nprint(a.next.prev.val)",
    answer: "10",
    verify: { mode: "stdout" },
    hint: "After splicing B out, a.next is c, and c.prev is a!",
    explain: "a.next points to c (30), and c.prev points back to a (10), confirming backward links match forward links cleanly: 10."
  },
  {
    id: "w6-q23",
    extra: true,
    week: 6,
    clo: "CLO2",
    difficulty: "medium",
    type: "mcq",
    prompt: "In Big-O terms, what does keeping BOTH a head AND a tail pointer on a SINGLY linked list make O(1)?",
    options: [
      "Appending at the tail AND inserting/deleting at the head (turning it into an O(1) unbounded FIFO queue!)",
      "Deleting the last node at tail in O(1)",
      "Reading index k in O(1)",
      "Reversing the entire list in O(1)"
    ],
    answer: 0,
    misconceptions: {
      "1": "Deleting tail in a singly linked list still requires scanning from head to find the node BEFORE tail (O(n))!",
      "2": "Middle indices still require O(n) pointer traversal.",
      "3": "Reversing n links requires O(n) time."
    },
    hint: "With head and tail on a singly linked list, you enqueue at tail.next = new_node; tail = new_node (O(1)) and dequeue via head = head.next (O(1)).",
    explain: "Head+tail on a singly linked list enables O(1) enqueue at tail and O(1) dequeue at head (a true unbounded FIFO queue!), even though tail-deletion remains O(n)."
  },
  {
    id: "w6-q24",
    week: 6,
    clo: "CLO1",
    difficulty: "easy",
    type: "mcq",
    prompt: "What error occurs if head is None (an empty list) and your code runs print(head.val) without checking `if head is not None:` first?",
    options: [
      "AttributeError: 'NoneType' object has no attribute 'val'",
      "IndexError: list index out of range",
      "It prints 0 automatically",
      "ZeroDivisionError"
    ],
    answer: 0,
    misconceptions: {
      "1": "IndexError applies to sequence brackets a[i]; accessing .val or .next on None raises AttributeError.",
      "2": "None has no .val or .next attributes.",
      "3": "No division happens here."
    },
    hint: "None has type NoneType — what happens when you access a dot attribute `.val` on it?",
    explain: "Dereferencing `.val` or `.next` on None raises AttributeError. Always guard empty/tail boundaries with `is None` / `is not None`."
  }
];
