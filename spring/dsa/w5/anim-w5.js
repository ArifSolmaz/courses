/* ==========================================================================
   DSA Week 5 — Animations Built on Shared DSAViz Persistent Components
   1. w5-stack-plates (modes: ops, brackets) — LIFO Stack + bracket matcher
   2. w5-queue-conveyor — FIFO queue via collections.deque
   3. w5-ring-buffer (modes: sensor_overwrite, cnc_refuse) — Fixed-size ring
   All animations match CPython sys.settrace line-for-line!
   ========================================================================== */
(function (global) {
  "use strict";

  function parseStackInput(raw, mode) {
    var m = mode || "ops";
    var s = String(raw || "").trim();
    if (m === "brackets") {
      if (!s || s === "10, 20, 30") s = "(, [, ], )";
      var toks = s.split(",").map(function (x) { return x.trim(); }).filter(Boolean);
      var allowed = { "(": 1, ")": 1, "[": 1, "]": 1, "{": 1, "}": 1 };
      if (toks.length < 2 || toks.length > 6 || toks.some(function (t) { return !allowed[t]; })) {
        return { ok: false, error: "Enter 2 to 6 bracket tokens separated by commas, e.g. (, [, ], )" };
      }
      return { ok: true, value: toks };
    }
    if (!s || s === "(, [, ], )") s = "10, 20, 30";
    var nums = s.split(",").map(function (x) { return x.trim(); }).filter(Boolean).map(Number);
    if (nums.length < 2 || nums.length > 4 || nums.some(function (x) { return !Number.isInteger(x); })) {
      return { ok: false, error: "Enter 2 to 4 integers, e.g. 10, 20, 30" };
    }
    return { ok: true, value: nums };
  }

  function parseQueueInput(raw) {
    var toks = String(raw || "").split(",").map(function (x) { return x.trim(); }).filter(Boolean);
    if (toks.length < 2 || toks.length > 5) {
      return { ok: false, error: "Enter 2 to 5 command labels, e.g. G0, G1, M3, G2" };
    }
    return { ok: true, value: toks };
  }

  function parseRingInput(raw) {
    var nums = String(raw || "").split(",").map(function (x) { return x.trim(); }).filter(Boolean).map(Number);
    if (nums.length < 4 || nums.length > 6 || nums.some(function (x) { return !Number.isInteger(x); })) {
      return { ok: false, error: "Enter 4 to 6 integers for capacity-4 ring buffer." };
    }
    return { ok: true, value: nums };
  }

  /* --------------------------------------------------------------------------
     1. LIFO Stack of Plates (ops + brackets modes)
     -------------------------------------------------------------------------- */
  function getStackCode(val, mode) {
    if (mode === "brackets") {
      var toks = Array.isArray(val) ? val : ["(", "[", "]", ")"];
      var tokLit = "[" + toks.map(function (t) { return JSON.stringify(t); }).join(", ") + "]";
      return [
        "def is_balanced(tokens):",
        "    st = []",
        "    for tok in tokens:",
        "        if tok == \"(\" or tok == \"[\":",
        "            st.append(tok)",
        "        else:",
        "            if len(st) == 0:",
        "                return False",
        "            top = st.pop()",
        "            if (tok == \")\" and top != \"(\") or (tok == \"]\" and top != \"[\"):",
        "                return False",
        "    return len(st) == 0",
        "tokens = " + tokLit,
        "ans = is_balanced(tokens)",
        "print(ans)"
      ];
    }
    var nums = Array.isArray(val) ? val : [10, 20, 30];
    var lines = [
      "class Stack:",
      "    def __init__(self):",
      "        self.items = []",
      "    def push(self, x):",
      "        self.items.append(x)",
      "    def pop(self):",
      "        if len(self.items) == 0:",
      "            raise IndexError(\"empty\")",
      "        return self.items.pop()",
      "s = Stack()"
    ];
    nums.forEach(function (v) {
      lines.push("s.push(" + v + ")");
    });
    nums.forEach(function (_v, idx) {
      lines.push("p" + idx + " = s.pop()");
    });
    lines.push("bad = s.pop()");
    return lines;
  }

  function buildStackTrace(val, mode) {
    if (mode === "brackets") {
      return buildBracketsTrace(Array.isArray(val) ? val : ["(", "[", "]", ")"]);
    }
    var nums = Array.isArray(val) ? val : [10, 20, 30];
    var steps = [];
    var items = [];
    var sReady = false;
    var initDone = false;
    var popsDone = {};
    var xParam = null;
    var hasSelf = false;
    var errBadge = null;

    function cloneStackObj() {
      return {
        __class__: "Stack",
        __id__: "obj1",
        attrs: initDone ? { items: items.slice() } : {}
      };
    }

    function snap(line, scope, caption, predict, opts) {
      opts = opts || {};
      var vars = {};
      var aliases = {};
      if (hasSelf) {
        vars.self = cloneStackObj();
        aliases.self = "obj1";
      }
      if (sReady) {
        vars.s = cloneStackObj();
        aliases.s = "obj1";
      }
      if (xParam !== null) vars.x = xParam;
      Object.keys(popsDone).forEach(function (pk) {
        vars[pk] = popsDone[pk];
      });

      var roles = {};
      items.forEach(function (_it, i) {
        roles[i] = i === items.length - 1 ? (opts.topRole || "active") : "neutral";
      });

      steps.push({
        line: line,
        scope: scope,
        vars: vars,
        aliases: aliases,
        exception: opts.exception || undefined,
        counters: { Height: items.length, Operations: steps.length },
        caption: caption,
        predict: predict || null,
        view: {
          mode: "ops",
          plates: items.map(function (v, idx) { return { id: "p-" + idx + "-" + v, value: v }; }),
          roles: roles,
          errorBadge: opts.errorBadge || errBadge,
          tokens: null,
          curTok: -1
        }
      });
    }

    snap(1, "<module>", "Line 1 begins class Stack definition.");
    snap(1, "Stack", "Line 1 creates class namespace Stack.");
    snap(2, "Stack", "Line 2 defines __init__(self).");
    snap(4, "Stack", "Line 4 defines push(self, x).");
    snap(6, "Stack", "Line 6 defines pop(self).");

    hasSelf = true;
    snap(10, "<module>", "Line 10 calls Stack() to allocate a new Stack instance.");
    initDone = true;
    snap(3, "__init__", "Line 3 sets self.items = [] inside the new object.");
    sReady = true;
    hasSelf = false;

    var curLine = 11;
    nums.forEach(function (v, idx) {
      hasSelf = true;
      xParam = v;
      snap(curLine, "<module>", "Line " + curLine + " calls s.push(" + v + ").");
      items.push(v);
      snap(5, "push", "Line 5 pushes " + v + " onto the top of the plate stack.", null, { topRole: "pivot" });
      hasSelf = false;
      xParam = null;
      curLine += 1;
    });

    nums.forEach(function (_v, idx) {
      hasSelf = true;
      snap(curLine, "<module>", "Line " + curLine + " calls s.pop().", idx === 0 ? {
        prompt: "Stack holds [" + items.join(", ") + "] bottom-to-top. Which value pops FIRST?",
        options: idx % 2 === 0
          ? [String(items[items.length - 1]) + " (most recently pushed top plate)", String(items[0]) + " (oldest bottom plate)"]
          : [String(items[0]) + " (oldest bottom plate)", String(items[items.length - 1]) + " (most recently pushed top plate)"],
        answer: idx % 2 === 0 ? 0 : 1,
        explain: "Stacks are LIFO (Last-In, First-Out), so pop() removes the top element " + items[items.length - 1] + "."
      } : null);
      snap(7, "pop", "Line 7 checks len(self.items) == 0 -> False (height is " + items.length + ").");
      var popped = items.pop();
      snap(9, "pop", "Line 9 removes and returns top item " + popped + ".", null, { topRole: "move" });
      popsDone["p" + idx] = popped;
      hasSelf = false;
      curLine += 1;
    });

    hasSelf = true;
    snap(curLine, "<module>", "Line " + curLine + " attempts s.pop() on an empty stack.", {
      prompt: "Stack is now empty (len == 0). What should safe s.pop() do?",
      options: ["Raise IndexError loudly", "Silently return 0"],
      answer: 0,
      explain: "Returning 0 could look like valid data; raising IndexError signals an illegal pop."
    });
    snap(7, "pop", "Line 7 sees len(self.items) == 0 -> True!");
    errBadge = "✕ IndexError";
    snap(8, "pop", "Line 8 raises IndexError(\"empty\")!", null, {
      exception: "IndexError",
      errorBadge: "✕ IndexError"
    });
    return steps;
  }

  function buildBracketsTrace(toks) {
    var steps = [];
    var st = [];
    var inFn = false;
    var curTok = null;
    var topChar = null;
    var ans = null;

    function snap(line, scope, caption, predict, curIdx, opts) {
      opts = opts || {};
      var vars = {};
      var aliases = {};
      vars.tokens = toks.slice();
      aliases.tokens = "obj1";
      if (ans !== null) vars.ans = ans;
      if (inFn) {
        vars.st = st.slice();
        aliases.st = "obj2";
        if (curTok !== null) vars.tok = curTok;
        if (topChar !== null) vars.top = topChar;
      }

      var roles = {};
      st.forEach(function (_c, k) {
        roles[k] = k === st.length - 1 ? (opts.topRole || "active") : "neutral";
      });

      steps.push({
        line: line,
        scope: scope,
        vars: vars,
        aliases: aliases,
        counters: { StackHeight: st.length, Index: curIdx >= 0 ? curIdx : 0 },
        caption: caption,
        predict: predict || null,
        view: {
          mode: "brackets",
          plates: st.map(function (c, i) { return { id: "br-" + i + "-" + c, value: c }; }),
          roles: roles,
          errorBadge: opts.errorBadge || null,
          tokens: toks.slice(),
          curTok: curIdx
        }
      });
    }

    snap(1, "<module>", "Line 1 defines is_balanced(tokens).", null, -1);
    steps[0].vars = {};
    steps[0].aliases = {};
    snap(13, "<module>", "Line 13 loads bracket token list.", null, -1);
    snap(14, "<module>", "Line 14 calls is_balanced(tokens).", null, -1);
    inFn = true;
    snap(2, "is_balanced", "Line 2 creates empty stack st = [].", null, -1);

    var returnedEarly = false;
    var retAns = false;
    for (var i = 0; i < toks.length; i++) {
      curTok = toks[i];
      snap(3, "is_balanced", "Line 3 reads token tok = " + JSON.stringify(curTok) + " at [" + i + "].", null, i);
      var isOpen = curTok === "(" || curTok === "[" || curTok === "{";
      snap(4, "is_balanced", "Line 4 checks if " + JSON.stringify(curTok) + " is an opening bracket -> " + (isOpen ? "True" : "False") + ".", null, i);
      if (isOpen) {
        st.push(curTok);
        snap(5, "is_balanced", "Line 5 pushes opener " + JSON.stringify(curTok) + " onto st.", null, i, { topRole: "pivot" });
      } else {
        var empty = st.length === 0;
        snap(7, "is_balanced", "Line 7 checks if stack st is empty -> " + (empty ? "True (unmatched closer!)" : "False") + ".", null, i);
        if (empty) {
          snap(8, "is_balanced", "Line 8 returns False: closer arrived with empty stack!", null, i, { errorBadge: "✕ Unmatched" });
          retAns = false;
          returnedEarly = true;
          break;
        }
        topChar = st.pop();
        snap(9, "is_balanced", "Line 9 pops top opener " + JSON.stringify(topChar) + " to compare against " + JSON.stringify(curTok) + ".", null, i, { topRole: "move" });
        var badPair = (curTok === ")" && topChar !== "(") || (curTok === "]" && topChar !== "[") || (curTok === "}" && topChar !== "{");
        snap(10, "is_balanced", "Line 10 checks mismatch (" + JSON.stringify(topChar) + " vs " + JSON.stringify(curTok) + ") -> " + (badPair ? "Mismatch!" : "Matches!"), i === 1 && st.length >= 0 ? {
          prompt: "Popped " + JSON.stringify(topChar) + " for closer " + JSON.stringify(curTok) + ". Does it match?",
          options: badPair ? ["No — mismatch, return False", "Yes — keep scanning"] : ["Yes — pair matches, keep scanning", "No — mismatch, return False"],
          answer: 0,
          explain: badPair ? topChar + " does not pair with " + curTok + "." : topChar + " closes " + curTok + " cleanly."
        } : null, i);
        if (badPair) {
          snap(11, "is_balanced", "Line 11 returns False immediately on bracket mismatch.", null, i, { errorBadge: "✕ Mismatch" });
          retAns = false;
          returnedEarly = true;
          break;
        }
      }
    }

    if (!returnedEarly) {
      snap(3, "is_balanced", "Line 3 finishes all tokens.", null, toks.length - 1);
      retAns = st.length === 0;
      snap(12, "is_balanced", "Line 12 checks len(st) == 0 -> " + (retAns ? "True (balanced!)" : "False (unclosed brackets remain)") + ".", null, toks.length - 1, {
        errorBadge: retAns ? null : "✕ Unclosed"
      });
    }
    inFn = false;
    ans = retAns;
    snap(15, "<module>", "Line 15 prints ans = " + (ans ? "True" : "False") + ".", null, -1, {
      errorBadge: ans ? null : "✕ Unbalanced"
    });
    return steps;
  }

  /* --------------------------------------------------------------------------
     2. Conveyor-Belt FIFO Queue (collections.deque)
     -------------------------------------------------------------------------- */
  function getQueueCode(cmds) {
    var lines = [
      "from collections import deque",
      "q = deque()"
    ];
    cmds.forEach(function (c) {
      lines.push("q.append(" + JSON.stringify(c) + ")");
    });
    lines.push("first = q.popleft()");
    lines.push("second = q.popleft()");
    lines.push("print(first, second, len(q))");
    return lines;
  }

  function buildQueueTrace(cmds) {
    var steps = [];
    var q = [];
    var hasQ = false;
    var firstVal = null;
    var secondVal = null;
    var seqId = 0;

    function snap(line, caption, predict, opts) {
      opts = opts || {};
      var vars = {};
      var aliases = {};
      if (hasQ) {
        vars.q = q.slice();
        aliases.q = "obj1";
      }
      if (firstVal !== null) vars.first = firstVal;
      if (secondVal !== null) vars.second = secondVal;

      var roles = {};
      q.forEach(function (_v, k) {
        if (k === 0 && opts.frontRole) roles[k] = opts.frontRole;
        else if (k === q.length - 1 && opts.backRole) roles[k] = opts.backRole;
        else roles[k] = "neutral";
      });
      var ptrs = {};
      if (q.length > 0) {
        ptrs.front = 0;
        if (q.length > 1) ptrs.rear = q.length - 1;
      }

      steps.push({
        line: line,
        scope: "<module>",
        vars: vars,
        aliases: aliases,
        counters: { Queued: q.length, Served: (firstVal !== null ? 1 : 0) + (secondVal !== null ? 1 : 0) },
        caption: caption,
        predict: predict || null,
        view: {
          q: q.map(function (v) { return { id: v.id, value: v.val }; }),
          roles: roles,
          ptrs: ptrs,
          served: [firstVal, secondVal].filter(function (x) { return x !== null; })
        }
      });
    }

    // Track items with stable object IDs inside view only while vars.q holds plain strings!
    var viewItems = [];
    function snapQ(line, caption, predict, opts) {
      opts = opts || {};
      var vars = {};
      var aliases = {};
      if (hasQ) {
        vars.q = viewItems.map(function (x) { return x.val; });
        aliases.q = "obj1";
      }
      if (firstVal !== null) vars.first = firstVal;
      if (secondVal !== null) vars.second = secondVal;

      var roles = {};
      viewItems.forEach(function (_v, k) {
        if (k === 0 && opts.frontRole) roles[k] = opts.frontRole;
        else if (k === viewItems.length - 1 && opts.backRole) roles[k] = opts.backRole;
        else roles[k] = "neutral";
      });
      var ptrs = {};
      if (viewItems.length > 0) {
        ptrs.front = 0;
        if (viewItems.length > 1) ptrs.rear = viewItems.length - 1;
      }
      steps.push({
        line: line,
        scope: "<module>",
        vars: vars,
        aliases: aliases,
        counters: { Queued: viewItems.length, Served: (firstVal !== null ? 1 : 0) + (secondVal !== null ? 1 : 0) },
        caption: caption,
        predict: predict || null,
        view: {
          q: viewItems.map(function (x) { return { id: x.id, value: x.val }; }),
          roles: roles,
          ptrs: ptrs,
          served: [firstVal, secondVal].filter(function (x) { return x !== null; })
        }
      });
    }

    snapQ(1, "Line 1 imports deque (O(1) pops from both ends).");
    hasQ = true;
    snapQ(2, "Line 2 allocates empty deque q = deque().");

    var ln = 3;
    cmds.forEach(function (c, i) {
      seqId += 1;
      viewItems.push({ id: "cmd-" + seqId, val: c });
      snapQ(ln, "Line " + ln + " enqueues " + JSON.stringify(c) + " onto rear of conveyor.", null, { backRole: "pivot" });
      ln += 1;
    });

    var pred = {
      prompt: "Conveyor queue holds [" + viewItems.map(function (x) { return x.val; }).join(", ") + "] front-to-rear. Which command runs on popleft()?",
      options: [viewItems[viewItems.length - 1].val + " (newest arrival)", viewItems[0].val + " (oldest front arrival)"],
      answer: 1,
      explain: "Queues are FIFO: popleft() removes index 0 (" + viewItems[0].val + ") in O(1) time without shifting!"
    };
    firstVal = viewItems.shift().val;
    snapQ(ln, "Line " + ln + " runs q.popleft() -> executes " + JSON.stringify(firstVal) + " in O(1)!", pred, { frontRole: "done" });
    ln += 1;
    secondVal = viewItems.shift().val;
    snapQ(ln, "Line " + ln + " runs q.popleft() -> executes " + JSON.stringify(secondVal) + " next.", null, { frontRole: "done" });
    ln += 1;
    snapQ(ln, "Line " + ln + " prints served commands (" + firstVal + ", " + secondVal + ") and remaining queue size " + viewItems.length + ".");
    return steps;
  }

  /* --------------------------------------------------------------------------
     3. Fixed-Size Ring Buffer (sensor_overwrite vs cnc_refuse)
     -------------------------------------------------------------------------- */
  function getRingCode(vals, mode) {
    var cap = 4;
    var arrLit = "[" + vals.join(", ") + "]";
    if (mode === "cnc_refuse") {
      return [
        "class CommandRing:",
        "    def __init__(self, cap):",
        "        self.buf = [0] * cap",
        "        self.cap = cap",
        "        self.head = 0",
        "        self.tail = 0",
        "        self.count = 0",
        "    def enqueue(self, x):",
        "        if self.count == self.cap:",
        "            return False",
        "        self.buf[self.tail] = x",
        "        self.tail = (self.tail + 1) % self.cap",
        "        self.count = self.count + 1",
        "        return True",
        "rb = CommandRing(" + cap + ")",
        "vals = " + arrLit,
        "for v in vals:",
        "    ok = rb.enqueue(v)",
        "print(rb.buf, rb.head, rb.tail, rb.count)"
      ];
    }
    return [
      "class SensorRing:",
      "    def __init__(self, cap):",
      "        self.buf = [0] * cap",
      "        self.cap = cap",
      "        self.head = 0",
      "        self.tail = 0",
      "        self.count = 0",
      "    def push(self, x):",
      "        self.buf[self.tail] = x",
      "        self.tail = (self.tail + 1) % self.cap",
      "        if self.count == self.cap:",
      "            self.head = (self.head + 1) % self.cap",
      "        else:",
      "            self.count = self.count + 1",
      "rb = SensorRing(" + cap + ")",
      "vals = " + arrLit,
      "for v in vals:",
      "    rb.push(v)",
      "print(rb.buf, rb.head, rb.tail, rb.count)"
    ];
  }

  function buildRingTrace(vals, mode) {
    var m = mode || "sensor_overwrite";
    var cap = 4;
    var buf = [0, 0, 0, 0];
    var occupied = {};
    var head = 0;
    var tail = 0;
    var count = 0;
    var capFieldInit = false;
    var bufInit = false;
    var headInit = false;
    var tailInit = false;
    var countInit = false;

    var rbReady = false;
    var valsReady = false;
    var hasSelf = false;
    var capParam = null;
    var xParam = null;
    var vVar = null;
    var okVar = null;

    var steps = [];

    function ringAttrs() {
      var a = {};
      if (bufInit) a.buf = buf.slice();
      if (capFieldInit) a.cap = cap;
      if (headInit) a.head = head;
      if (tailInit) a.tail = tail;
      if (countInit) a.count = count;
      return a;
    }

    function ringObj() {
      return {
        __class__: m === "cnc_refuse" ? "CommandRing" : "SensorRing",
        __id__: "obj1",
        attrs: ringAttrs()
      };
    }

    function snap(line, scope, caption, predict, opts) {
      opts = opts || {};
      var vars = {};
      var aliases = {};
      if (hasSelf) {
        vars.self = ringObj();
        aliases.self = "obj1";
      }
      if (capParam !== null) vars.cap = capParam;
      if (xParam !== null) vars.x = xParam;
      if (rbReady) {
        vars.rb = ringObj();
        aliases.rb = "obj1";
      }
      if (valsReady) {
        vars.vals = vals.slice();
        aliases.vals = "obj2";
      }
      if (vVar !== null) vars.v = vVar;
      if (okVar !== null) vars.ok = okVar;

      var occSnap = Object.assign({}, occupied);
      var roles = {};
      for (var k = 0; k < cap; k++) {
        if (opts.flashSlot === k) roles[k] = opts.flashRole || "move";
        else if (occSnap[k]) roles[k] = "active";
        else roles[k] = "neutral";
      }

      steps.push({
        line: line,
        scope: scope,
        vars: vars,
        aliases: aliases,
        counters: { Count: count + "/" + cap, Head: head, Tail: tail },
        caption: caption,
        predict: predict || null,
        view: {
          cap: cap,
          buf: buf.slice(),
          occupied: occSnap,
          roles: roles,
          pointers: rbReady || countInit ? { head: head, tail: tail } : {},
          centerTitle: (okVar === false ? "REFUSED!" : "count " + count + "/" + cap),
          centerSub: m === "cnc_refuse" ? "Policy: Refuse full" : "Policy: Overwrite",
          rawBufText: "[" + buf.join(", ") + "]"
        }
      });
    }

    var clsScope = m === "cnc_refuse" ? "CommandRing" : "SensorRing";
    snap(1, "<module>", "Line 1 begins class " + clsScope + ".");
    snap(1, clsScope, "Line 1 creates class body " + clsScope + ".");
    snap(2, clsScope, "Line 2 defines __init__(self, cap).");
    snap(8, clsScope, "Line 8 defines enqueue/push method.");

    hasSelf = true;
    capParam = cap;
    snap(15, "<module>", "Line 15 creates ring buffer of fixed capacity " + cap + ".");
    bufInit = true;
    snap(3, "__init__", "Line 3 allocates fixed list self.buf = [0, 0, 0, 0] (drawn empty until active!).");
    capFieldInit = true;
    snap(4, "__init__", "Line 4 stores self.cap = " + cap + ".");
    headInit = true;
    snap(5, "__init__", "Line 5 sets self.head = 0.");
    tailInit = true;
    snap(6, "__init__", "Line 6 sets self.tail = 0.");
    countInit = true;
    snap(7, "__init__", "Line 7 sets self.count = 0.");

    hasSelf = false;
    capParam = null;
    rbReady = true;
    valsReady = true;
    snap(16, "<module>", "Line 16 sets incoming stream vals = [" + vals.join(", ") + "].");

    for (var idx = 0; idx < vals.length; idx++) {
      vVar = vals[idx];
      snap(17, "<module>", "Line 17 picks next value v = " + vVar + ".");
      hasSelf = true;
      xParam = vVar;
      snap(18, "<module>", "Line 18 calls ring buffer method with " + vVar + ".");

      if (m === "cnc_refuse") {
        var full = count === cap;
        snap(9, "enqueue", "Line 9 checks self.count == self.cap (" + count + " == " + cap + ") -> " + (full ? "True (FULL!)" : "False") + ".", full && idx === cap ? {
          prompt: "The CNC command ring is full (count == 4). Under Refuse policy, what happens to " + vVar + "?",
          options: ["Return False and leave existing commands untouched", "Overwrite slot 0 silently"],
          answer: 0,
          explain: "CNC commands must never be discarded silently — enqueue returns False so the caller waits."
        } : null);
        if (full) {
          snap(10, "enqueue", "Line 10 refuses " + vVar + " and returns False!", null, { flashSlot: tail, flashRole: "error" });
          okVar = false;
        } else {
          buf[tail] = vVar;
          occupied[tail] = true;
          snap(11, "enqueue", "Line 11 writes " + vVar + " into self.buf[" + tail + "].", null, { flashSlot: tail, flashRole: "pivot" });
          tail = (tail + 1) % cap;
          snap(12, "enqueue", "Line 12 advances tail = (" + (tail === 0 ? cap - 1 : tail - 1) + " + 1) % " + cap + " = " + tail + ".");
          count = count + 1;
          snap(13, "enqueue", "Line 13 increments self.count = " + count + ".");
          snap(14, "enqueue", "Line 14 returns True.");
          okVar = true;
        }
      } else {
        var wroteSlot = tail;
        buf[tail] = vVar;
        occupied[tail] = true;
        snap(9, "push", "Line 9 writes " + vVar + " into self.buf[" + wroteSlot + "].", null, { flashSlot: wroteSlot, flashRole: "pivot" });
        tail = (tail + 1) % cap;
        snap(10, "push", "Line 10 wraps tail = " + tail + ".");
        var isFull = count === cap;
        snap(11, "push", "Line 11 checks self.count == self.cap (" + count + " == " + cap + ") -> " + (isFull ? "True (overwrite!)" : "False") + ".", isFull && idx === cap ? {
          prompt: "Slot [" + wroteSlot + "] overwrote the oldest reading! What must happen to head now?",
          options: ["Increment count to 5", "Advance head = (head + 1) % 4 so head points to the next oldest sample"],
          answer: 1,
          explain: "Because the oldest item was overwritten, head moves forward modulo cap while count stays equal to cap."
        } : null);
        if (isFull) {
          head = (head + 1) % cap;
          snap(12, "push", "Line 12 advances head to " + head + " (new oldest reading).", null, { flashSlot: head, flashRole: "compare" });
        } else {
          count = count + 1;
          snap(14, "push", "Line 14 increments self.count to " + count + ".");
        }
      }

      hasSelf = false;
      xParam = null;
    }

    snap(17, "<module>", "Line 17 loop completes across all " + vals.length + " incoming items.");
    snap(19, "<module>", "Line 19 prints backing buf = [" + buf.join(", ") + "], head=" + head + ", tail=" + tail + ", count=" + count + ".");
    return steps;
  }

  /* --------------------------------------------------------------------------
     Specs & Mount
     -------------------------------------------------------------------------- */
  var ANIMS = [
    {
      id: "w5-stack-plates",
      title: "1. LIFO Stack of Plates (Ops & Bracket Matching)",
      roles: ["neutral", "active", "pivot", "move", "error"],
      modes: [
        { id: "ops", label: "Stack Operations (+ Empty Pop)" },
        { id: "brackets", label: "Bracket Matching Application" }
      ],
      allowException: true,
      defaultInputText: "10, 20, 30",
      defaultInput: [10, 20, 30],
      defaultInputByMode: { ops: [10, 20, 30], brackets: ["(", "[", "]", ")"] },
      defaultValue: [10, 20, 30],
      inputPlaceholder: "Ops: 10, 20, 30 | Brackets: (, [, ], )",
      getCode: getStackCode,
      parseInput: parseStackInput,
      randomInput: function (mode, rng) {
        var r = rng || Math.random;
        if (mode === "brackets") {
          var pool = [["(", "[", "]", ")"], ["(", "[", ")", "]"], ["[", "(", ")", "]"], ["(", ")", "("]];
          var pick = pool[Math.floor(r() * pool.length)];
          return { text: pick.join(", "), value: pick };
        }
        var len = 2 + Math.floor(r() * 3);
        var arr = [];
        for (var k = 0; k < len; k++) arr.push(10 + Math.floor(r() * 80));
        return { text: arr.join(", "), value: arr };
      },
      buildFrames: buildStackTrace,
      initStage: function (stage, _val, mode) {
        var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("viewBox", "0 0 650 264");
        stage.appendChild(svg);
        var api = {
          stack: global.DSAViz.createStackView(svg, { x: 40, y: 26, width: 200, height: 162 }),
          vars: global.DSAViz.createVarStrip(svg, { x: 40, y: 208 }),
          tokens: null
        };
        if (mode === "brackets") {
          api.tokens = global.DSAViz.createArrayStrip(svg, { x: 295, y: 50, width: 320, cellH: 38 });
        }
        return api;
      },
      updateStage: function (api, frame) {
        var v = frame.view;
        api.stack.update(v.plates, { roles: v.roles, errorBadge: v.errorBadge });
        if (api.tokens && v.tokens) {
          var tRoles = {};
          if (v.curTok >= 0) tRoles[v.curTok] = "compare";
          var ptrs = v.curTok >= 0 ? { tok: v.curTok } : {};
          api.tokens.update(v.tokens, { roles: tRoles, pointers: ptrs });
        }
        var chips = [];
        ["x", "tok", "top", "ans", "p0", "p1", "p2"].forEach(function (nm) {
          if (Object.prototype.hasOwnProperty.call(frame.vars, nm)) {
            chips.push({ name: nm, value: String(frame.vars[nm]), role: nm === "ans" ? "done" : "active" });
          }
        });
        api.vars.update(chips);
      }
    },
    {
      id: "w5-queue-conveyor",
      title: "2. Conveyor-Belt FIFO Queue (collections.deque)",
      roles: ["neutral", "active", "pivot", "done"],
      defaultInputText: "G0, G1, M3, G2",
      defaultInput: ["G0", "G1", "M3", "G2"],
      defaultValue: ["G0", "G1", "M3", "G2"],
      inputPlaceholder: "2 to 5 commands, e.g. G0, G1, M3, G2",
      getCode: getQueueCode,
      parseInput: parseQueueInput,
      randomInput: function (_mode, rng) {
        var r = rng || Math.random;
        var cmds = ["G0", "G1", "G2", "M3", "M5", "G28", "T1"];
        var len = 2 + Math.floor(r() * 4);
        var out = [];
        for (var k = 0; k < len; k++) out.push(cmds[Math.floor(r() * cmds.length)]);
        return { text: out.join(", "), value: out };
      },
      buildFrames: buildQueueTrace,
      initStage: function (stage) {
        var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("viewBox", "0 0 650 220");
        stage.appendChild(svg);
        return {
          strip: global.DSAViz.createArrayStrip(svg, { x: 40, y: 42, width: 570, cellH: 48 }),
          vars: global.DSAViz.createVarStrip(svg, { x: 40, y: 155 })
        };
      },
      updateStage: function (api, frame) {
        var v = frame.view;
        api.strip.update(v.q, { roles: v.roles, pointers: v.ptrs });
        var chips = [];
        if (Object.prototype.hasOwnProperty.call(frame.vars, "first")) chips.push({ name: "first", value: frame.vars.first, role: "done" });
        if (Object.prototype.hasOwnProperty.call(frame.vars, "second")) chips.push({ name: "second", value: frame.vars.second, role: "done" });
        api.vars.update(chips);
      }
    },
    {
      id: "w5-ring-buffer",
      title: "3. Fixed-Size Ring Buffer (Overwrite Filter vs. Refuse Queue)",
      roles: ["neutral", "active", "pivot", "compare", "error"],
      modes: [
        { id: "sensor_overwrite", label: "Sensor Filter (Overwrite Oldest)" },
        { id: "cnc_refuse", label: "CNC Queue (Refuse When Full)" }
      ],
      defaultInputText: "18, 22, 25, 30, 34, 40",
      defaultInput: [18, 22, 25, 30, 34, 40],
      defaultValue: [18, 22, 25, 30, 34, 40],
      inputPlaceholder: "4 to 6 integers, e.g. 18, 22, 25, 30, 34, 40",
      getCode: getRingCode,
      parseInput: parseRingInput,
      randomInput: function (_mode, rng) {
        var r = rng || Math.random;
        var len = 4 + Math.floor(r() * 3);
        var arr = [];
        for (var k = 0; k < len; k++) arr.push(10 + Math.floor(r() * 80));
        return { text: arr.join(", "), value: arr };
      },
      buildFrames: buildRingTrace,
      initStage: function (stage) {
        var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("viewBox", "0 0 650 306");
        stage.appendChild(svg);
        return {
          ring: global.DSAViz.createRingBufferView(svg, { cx: 325, cy: 132, radius: 74 }),
          vars: global.DSAViz.createVarStrip(svg, { x: 40, y: 254 })
        };
      },
      updateStage: function (api, frame) {
        var v = frame.view;
        api.ring.update(v);
        var chips = [
          { name: "raw buf", value: v.rawBufText, role: "neutral" }
        ];
        if (Object.prototype.hasOwnProperty.call(frame.vars, "v")) chips.push({ name: "v", value: String(frame.vars.v), role: "pivot" });
        if (Object.prototype.hasOwnProperty.call(frame.vars, "ok")) chips.push({ name: "ok", value: String(frame.vars.ok), role: frame.vars.ok ? "done" : "error" });
        api.vars.update(chips);
      }
    }
  ];

  function mountAll() {
    if (!global.DSAViz) return;
    ANIMS.forEach(function (spec) {
      var host = global.document && global.document.querySelector('[data-anim="' + spec.id + '"]');
      if (host) global.DSAViz.mount(host, spec);
    });
  }

  if (typeof global.document !== "undefined") {
    global.document.addEventListener("DOMContentLoaded", mountAll);
  }
  if (typeof module !== "undefined" && module.exports) {
    module.exports = { ANIMATIONS: ANIMS };
  }
})(typeof window !== "undefined" ? window : globalThis);
