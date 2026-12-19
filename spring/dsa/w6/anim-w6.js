/* ==========================================================================
   DSA Week 6 — Animations Built on Shared DSAViz Persistent Components
   1. w6-singly-rewire (traverse, insert_head, insert_after, mistake_lost_tail)
   2. w6-singly-delete (delete_head, delete_middle, delete_tail)
   3. w6-doubly-linked (doubly linked middle splice with 4 pointer updates)
   4. w6-list-vs-ll (array shifting vs pointer rewiring & traversal hops)
   All animations match CPython sys.settrace line-for-line!
   ========================================================================== */
(function (global) {
  "use strict";

  function parseNums(raw, minLen, maxLen) {
    var nums = String(raw || "")
      .split(",")
      .map(function (s) { return s.trim(); })
      .filter(Boolean)
      .map(Number);
    if (nums.length < (minLen || 3) || nums.length > (maxLen || 4) || nums.some(function (x) { return !Number.isInteger(x); })) {
      return { ok: false, error: "Enter " + (minLen || 3) + " to " + (maxLen || 4) + " integers separated by commas." };
    }
    return { ok: true, value: nums };
  }

  // Exact mirror of trace_python.py's _serialize_val for Node / DNode graphs (including cycles!)
  function serializePyObj(v, seen, isDoubly) {
    if (v == null || typeof v !== "object") return v;
    if (Array.isArray(v)) {
      return v.map(function (x) { return serializePyObj(x, seen, isDoubly); });
    }
    if (!seen) seen = new Set();
    var clsName = v.__cls || (isDoubly ? "DNode" : "Node");
    if (seen.has(v.id)) {
      return { __class__: clsName, __id__: v.id, __ref__: true };
    }
    seen.add(v.id);
    var attrs = {};
    if (v.initedFields) {
      if (v.initedFields.val) attrs.val = v.val;
      if (v.initedFields.prev) attrs.prev = serializePyObj(v.prev, seen, isDoubly);
      if (v.initedFields.next) attrs.next = serializePyObj(v.next, seen, isDoubly);
    }
    seen.delete(v.id);
    return { __class__: clsName, __id__: v.id, attrs: attrs };
  }

  function makeNode(seqNum, val, nextObj, clsName) {
    return {
      id: "n" + seqNum,
      __cls: clsName || "Node",
      val: val,
      prev: null,
      next: nextObj || null,
      initedFields: { val: true, next: true, prev: clsName === "DNode" }
    };
  }

  function buildChainFrom(headNode, extraNodes, curNode, prevNode, newNode, highlightEdge) {
    var visited = Object.create(null);
    var out = [];
    var c = headNode;
    var guard = 0;
    while (c && !visited[c.id] && guard < 12) {
      visited[c.id] = true;
      var role = "neutral";
      if (newNode && c.id === newNode.id) role = "move";
      else if (curNode && c.id === curNode.id) role = "compare";
      else if (prevNode && c.id === prevNode.id) role = "pivot";
      out.push({
        id: c.id,
        val: c.val,
        nextId: c.next ? c.next.id : null,
        prevId: c.prev ? c.prev.id : null,
        pointToNone: c.next === null,
        role: role,
        lost: false
      });
      c = c.next;
      guard += 1;
    }
    (extraNodes || []).forEach(function (ex) {
      if (!ex || visited[ex.id]) return;
      visited[ex.id] = true;
      var isLost = !newNode || ex.id !== newNode.id;
      out.push({
        id: ex.id,
        val: ex.val,
        nextId: ex.next ? ex.next.id : null,
        prevId: ex.prev ? ex.prev.id : null,
        pointToNone: false,
        x: !isLost ? (ex._floatX != null ? ex._floatX : 158) : ex._lostX,
        y: !isLost ? (ex._floatY != null ? ex._floatY : 28) : ex._lostY,
        role: isLost ? "error" : "move",
        lost: isLost
      });
    });
    return { nodes: out, highlightEdge: highlightEdge || null };
  }

  function setupThreeNodesCode(vals, tailLines) {
    var lines = [
      "class Node:",
      "    def __init__(self, val, next_node=None):",
      "        self.val = val",
      "        self.next = next_node",
      "head = Node(" + vals[0] + ", Node(" + vals[1] + ", Node(" + vals[2] + ")))"
    ];
    return lines.concat(tailLines);
  }

  /* --------------------------------------------------------------------------
     1. Singly Linked List: Traverse, Insert Head, Insert After, Mistake
     -------------------------------------------------------------------------- */
  function getRewireCode(vals, mode) {
    var m = mode || "traverse";
    if (m === "insert_head") {
      return setupThreeNodesCode(vals, [
        "new_node = Node(99)",
        "new_node.next = head",
        "head = new_node",
        "print(head.val, head.next.val)"
      ]);
    }
    if (m === "insert_after") {
      return setupThreeNodesCode(vals, [
        "cur = head.next",
        "new_node = Node(99)",
        "new_node.next = cur.next",
        "cur.next = new_node",
        "print(cur.val, cur.next.val, cur.next.next.val)"
      ]);
    }
    if (m === "mistake_lost_tail") {
      return setupThreeNodesCode(vals, [
        "cur = head",
        "new_node = Node(99)",
        "cur.next = new_node",
        "new_node.next = cur.next",
        "print(head.val, head.next.val)"
      ]);
    }
    return setupThreeNodesCode(vals, [
      "total = 0",
      "cur = head",
      "while cur is not None:",
      "    total = total + cur.val",
      "    cur = cur.next",
      "print(total)"
    ]);
  }

  function traceNodeInit(steps, addSnap, lineNum, val, nextNodeArg, nextNodeObj, onCreated, captionFn) {
    // Wait: on lineNum (<module>), nested calls execute innermost first when written as Node(v0, Node(v1, Node(v2))).
    // To stay super clean, helper builds the single chain directly!
  }

  function buildRewireTrace(origVals, mode) {
    var vals = origVals.slice(0, 3);
    var m = mode || "traverse";
    var steps = [];
    var n1 = null;
    var n2 = null;
    var n3 = null;
    var newN = null;
    var newNBound = false;
    var head = undefined;
    var cur = undefined;
    var total = null;
    var initScopeObj = null;
    var initVal = null;
    var initNextArg = undefined;
    var allExtra = [];

    function pushStep(line, scope, caption, predict, highlightEdge, curShowOverride) {
      var vars = {};
      var aliases = {};
      if (head !== undefined && head !== null) {
        vars.head = serializePyObj(head);
        aliases.head = head.id;
      }
      if (cur !== undefined) {
        vars.cur = serializePyObj(cur);
        if (cur !== null) aliases.cur = cur.id;
      }
      if (newNBound && newN !== null) {
        vars.new_node = serializePyObj(newN);
        aliases.new_node = newN.id;
      }
      if (total !== null) vars.total = total;

      if (initScopeObj !== null) {
        vars.self = serializePyObj(initScopeObj);
        aliases.self = initScopeObj.id;
        vars.val = initVal;
        vars.next_node = serializePyObj(initNextArg);
        if (initNextArg !== null && initNextArg !== undefined) aliases.next_node = initNextArg.id;
      }

      var visNodes = [n1, n2, n3].filter(Boolean);
      if (newN && newN.initedFields.val) visNodes.push(newN);
      // Preserve layout coordinates for orphaned nodes
      visNodes.forEach(function (nd, idx) {
        if (nd === n2) { nd._lostX = 158; nd._lostY = 166; }
        if (nd === n3) { nd._lostX = 272; nd._lostY = 166; }
      });
      var built = buildChainFrom(head, visNodes, curShowOverride !== undefined ? curShowOverride : cur, null, newN, highlightEdge);
      var ptrs = {};
      if (head !== undefined) ptrs.head = head ? head.id : null;
      if (cur !== undefined) ptrs.cur = cur ? cur.id : null;
      if (newN && newN.initedFields.val) ptrs.new_node = newN.id;

      steps.push({
        line: line,
        scope: scope,
        vars: vars,
        aliases: aliases,
        counters: { Nodes: built.nodes.filter(function (x) { return !x.lost; }).length, Steps: steps.length + 1 },
        caption: caption,
        predict: predict || null,
        view: {
          nodes: built.nodes,
          pointers: ptrs,
          doubly: false,
          highlightEdge: built.highlightEdge
        }
      });
    }

    pushStep(1, "<module>", "Line 1 begins class Node definition.");
    pushStep(1, "Node", "Line 1 creates class namespace Node.");
    pushStep(2, "Node", "Line 2 defines __init__(self, val, next_node=None).");

    // Line 5: Node(vals[0], Node(vals[1], Node(vals[2]))) evaluates innermost Node(vals[2]) first!
    n3 = { id: "n3", __cls: "Node", val: vals[2], next: null, initedFields: {} };
    n2 = { id: "n2", __cls: "Node", val: vals[1], next: null, initedFields: {} };
    n1 = { id: "n1", __cls: "Node", val: vals[0], next: null, initedFields: {} };

    initScopeObj = n3; initVal = vals[2]; initNextArg = null;
    pushStep(5, "<module>", "Line 5 creates tail waypoint Node(" + vals[2] + ").");
    n3.initedFields.val = true;
    pushStep(3, "__init__", "Line 3 stores self.val = " + vals[2] + ".");
    n3.initedFields.next = true;
    pushStep(4, "__init__", "Line 4 stores self.next = None (tail terminator).");

    initScopeObj = n2; initVal = vals[1]; initNextArg = n3;
    n2.initedFields.val = true;
    pushStep(3, "__init__", "Line 3 stores self.val = " + vals[1] + ".");
    n2.next = n3; n2.initedFields.next = true;
    pushStep(4, "__init__", "Line 4 links " + vals[1] + ".next -> " + vals[2] + ".");

    initScopeObj = n1; initVal = vals[0]; initNextArg = n2;
    n1.initedFields.val = true;
    pushStep(3, "__init__", "Line 3 stores self.val = " + vals[0] + ".");
    n1.next = n2; n1.initedFields.next = true;
    pushStep(4, "__init__", "Line 4 links " + vals[0] + ".next -> " + vals[1] + ".");

    initScopeObj = null;
    head = n1;

    if (m === "traverse") {
      total = 0;
      pushStep(6, "<module>", "Line 6 sets total = 0.");
      cur = head;
      pushStep(7, "<module>", "Line 7 starts pointer cur = head (waypoint " + cur.val + ").");
      var hops = 0;
      while (cur !== null) {
        pushStep(8, "<module>", "Line 8 tests cur is not None -> True (at " + cur.val + ").", hops === 1 ? {
          prompt: "cur is pointing at " + cur.val + ". How does Line 10 advance to the next waypoint?",
          options: ["cur = cur.next", "head = head.next"],
          answer: 0,
          explain: "Never move head during traversal! Advance cur = cur.next so head stays anchored at the start."
        } : null);
        total = total + cur.val;
        pushStep(9, "<module>", "Line 9 adds cur.val (" + cur.val + ") -> total = " + total + ".");
        cur = cur.next;
        pushStep(10, "<module>", cur ? ("Line 10 advances cur = cur.next -> " + cur.val + ".") : "Line 10 advances cur = cur.next -> None (reached tail!).");
        hops += 1;
      }
      pushStep(8, "<module>", "Line 8 tests cur is not None -> False; traversal ends.");
      pushStep(11, "<module>", "Line 11 prints total waypoint sum = " + total + ".");
      return steps;
    }

    if (m === "insert_head") {
      newN = { id: "n4", __cls: "Node", val: 99, next: null, initedFields: {} };
      initScopeObj = newN; initVal = 99; initNextArg = null;
      pushStep(6, "<module>", "Line 6 allocates new_node = Node(99) floating above the chain.");
      newN.initedFields.val = true;
      pushStep(3, "__init__", "Line 3 sets new_node.val = 99.");
      newN.initedFields.next = true;
      pushStep(4, "__init__", "Line 4 initializes new_node.next = None.");
      initScopeObj = null;
      newNBound = true;

      newN.next = head;
      pushStep(7, "<module>", "Line 7 wires new_node.next = head (attaches 99 -> " + head.val + " FIRST!).", {
        prompt: "new_node.next now points to head (" + head.val + "). What updates next so 99 becomes the first node?",
        options: ["head = new_node", "cur = None"],
        answer: 0,
        explain: "Once new_node.next holds the chain safely, moving head = new_node finishes insert_head in O(1)!"
      }, "next:" + newN.id);
      head = newN;
      pushStep(8, "<module>", "Line 8 moves head = new_node. Chain is now [99 -> " + vals.join(" -> ") + "].");
      pushStep(9, "<module>", "Line 9 prints 99 " + vals[0] + ".");
      return steps;
    }

    if (m === "insert_after") {
      cur = head.next;
      pushStep(6, "<module>", "Line 6 positions cur = head.next (node " + cur.val + ").");
      newN = { id: "n4", __cls: "Node", val: 99, next: null, initedFields: {} };
      initScopeObj = newN; initVal = 99; initNextArg = null;
      pushStep(7, "<module>", "Line 7 creates new_node = Node(99).");
      newN.initedFields.val = true;
      pushStep(3, "__init__", "Line 3 sets new_node.val = 99.");
      newN.initedFields.next = true;
      pushStep(4, "__init__", "Line 4 initializes new_node.next = None.");
      initScopeObj = null;
      newNBound = true;

      newN.next = cur.next;
      pushStep(8, "<module>", "Line 8 wires new_node.next = cur.next (" + cur.next.val + ") BEFORE touching cur.next!", {
        prompt: "Why do we set new_node.next = cur.next BEFORE cur.next = new_node?",
        options: ["Updating cur.next first would erase our only pointer to node " + cur.next.val, "Because Python forbids setting cur.next"],
        answer: 0,
        explain: "Saving cur.next inside new_node.next first preserves the rest of the list!"
      }, "next:" + newN.id);
      cur.next = newN;
      pushStep(9, "<module>", "Line 9 sets cur.next = new_node, completing splice after " + cur.val + "!", null, "next:" + cur.id);
      pushStep(10, "<module>", "Line 10 prints " + cur.val + " 99 " + vals[2] + ".");
      return steps;
    }

    // mistake_lost_tail
    cur = head;
    pushStep(6, "<module>", "Line 6 places cur = head (" + cur.val + ").");
    newN = { id: "n4", __cls: "Node", val: 99, next: null, initedFields: {} };
    initScopeObj = newN; initVal = 99; initNextArg = null;
    pushStep(7, "<module>", "Line 7 allocates new_node = Node(99).");
    newN.initedFields.val = true;
    pushStep(3, "__init__", "Line 3 sets new_node.val = 99.");
    newN.initedFields.next = true;
    pushStep(4, "__init__", "Line 4 sets new_node.next = None.");
    initScopeObj = null;
    newNBound = true;

    cur.next = newN;
    pushStep(8, "<module>", "BUG on Line 8: overwriting cur.next = new_node FIRST orphans " + vals[1] + " and " + vals[2] + " (✕ Lost)!", {
      prompt: "cur.next was overwritten BEFORE saving the rest of the list! What will new_node.next = cur.next point to next?",
      options: ["Node " + vals[1], "new_node itself (infinite cycle! Nodes " + vals[1] + ", " + vals[2] + " are gone!)"],
      answer: 1,
      explain: "cur.next is now new_node, so new_node.next = cur.next points new_node to itself while the tail is lost!"
    }, "next:" + cur.id);
    newN.next = cur.next;
    pushStep(9, "<module>", "Line 9 sets new_node.next = cur.next -> self-cycle on 99! Original tail lost forever.", null, "next:" + newN.id);
    pushStep(10, "<module>", "Line 10 prints " + head.val + " 99 (" + vals[1] + " and " + vals[2] + " can never be reached from head!).");
    return steps;
  }

  /* --------------------------------------------------------------------------
     2. Singly Linked Delete (delete_head, delete_middle, delete_tail)
     -------------------------------------------------------------------------- */
  function getDeleteCode(vals, mode) {
    var m = mode || "delete_middle";
    if (m === "delete_head") {
      return setupThreeNodesCode(vals, [
        "if head is not None:",
        "    head = head.next",
        "print(head.val, head.next.val)"
      ]);
    }
    if (m === "delete_tail") {
      return setupThreeNodesCode(vals, [
        "prev = head",
        "while prev.next.next is not None:",
        "    prev = prev.next",
        "prev.next = None",
        "print(head.val, head.next.val, prev.next)"
      ]);
    }
    return setupThreeNodesCode(vals, [
      "prev = head",
      "prev.next = prev.next.next",
      "print(head.val, head.next.val)"
    ]);
  }

  function buildDeleteTrace(origVals, mode) {
    var vals = origVals.slice(0, 3);
    var m = mode || "delete_middle";
    var steps = [];
    var n3 = { id: "n3", __cls: "Node", val: vals[2], next: null, initedFields: {} };
    var n2 = { id: "n2", __cls: "Node", val: vals[1], next: null, initedFields: {} };
    var n1 = { id: "n1", __cls: "Node", val: vals[0], next: null, initedFields: {} };
    var head = null;
    var prev = null;
    var initObj = null;
    var initVal = null;
    var initNext = null;

    function pushStep(line, scope, caption, predict, highlightEdge) {
      var vars = {};
      var aliases = {};
      if (head !== null) {
        vars.head = serializePyObj(head);
        aliases.head = head.id;
      }
      if (prev !== null) {
        vars.prev = serializePyObj(prev);
        aliases.prev = prev.id;
      }
      if (initObj !== null) {
        vars.self = serializePyObj(initObj);
        aliases.self = initObj.id;
        vars.val = initVal;
        vars.next_node = serializePyObj(initNext);
        if (initNext !== null) aliases.next_node = initNext.id;
      }
      var built;
      if (head === null && initObj !== null) {
        var initList = [n1, n2, n3].filter(function (nd) { return nd.initedFields.val; });
        built = {
          nodes: initList.map(function (nd, idx) {
            return {
              id: nd.id, val: nd.val,
              nextId: nd.next ? nd.next.id : null,
              prevId: null,
              pointToNone: Boolean(nd.initedFields.next && nd.next === null && idx === initList.length - 1),
              x: 44 + idx * 120, y: 100,
              role: nd === initObj ? "active" : "neutral",
              lost: false
            };
          }),
          highlightEdge: highlightEdge || null
        };
      } else {
        built = buildChainFrom(head, [], null, prev, null, highlightEdge);
      }
      var ptrs = {};
      if (head !== null) ptrs.head = head.id;
      if (prev !== null) ptrs.prev = prev.id;
      steps.push({
        line: line,
        scope: scope,
        vars: vars,
        aliases: aliases,
        counters: { Nodes: built.nodes.length, Steps: steps.length + 1 },
        caption: caption,
        predict: predict || null,
        view: { nodes: built.nodes, pointers: ptrs, doubly: false, highlightEdge: built.highlightEdge }
      });
    }

    pushStep(1, "<module>", "Line 1 defines class Node.");
    pushStep(1, "Node", "Line 1 initializes Node namespace.");
    pushStep(2, "Node", "Line 2 defines __init__(self, val, next_node=None).");

    initObj = n3; initVal = vals[2]; initNext = null;
    pushStep(5, "<module>", "Line 5 builds Node(" + vals[0] + ") -> Node(" + vals[1] + ") -> Node(" + vals[2] + ").");
    n3.initedFields.val = true; pushStep(3, "__init__", "Line 3 stores " + vals[2] + ".");
    n3.initedFields.next = true; pushStep(4, "__init__", "Line 4 sets next = None.");
    initObj = n2; initVal = vals[1]; initNext = n3;
    n2.initedFields.val = true; pushStep(3, "__init__", "Line 3 stores " + vals[1] + ".");
    n2.next = n3; n2.initedFields.next = true; pushStep(4, "__init__", "Line 4 links " + vals[1] + " -> " + vals[2] + ".");
    initObj = n1; initVal = vals[0]; initNext = n2;
    n1.initedFields.val = true; pushStep(3, "__init__", "Line 3 stores " + vals[0] + ".");
    n1.next = n2; n1.initedFields.next = true; pushStep(4, "__init__", "Line 4 links " + vals[0] + " -> " + vals[1] + ".");
    initObj = null;
    head = n1;

    if (m === "delete_head") {
      pushStep(6, "<module>", "Line 6 checks head is not None -> True.", {
        prompt: "To delete the front node " + vals[0] + " in O(1), where should head point next?",
        options: ["head = head.next (" + vals[1] + ")", "head = None"],
        answer: 0,
        explain: "Advancing head = head.next unlinks only the front node and keeps the remaining list connected."
      });
      head = head.next;
      pushStep(7, "<module>", "Line 7 sets head = head.next (removes " + vals[0] + " in O(1)!).");
      pushStep(8, "<module>", "Line 8 prints remaining nodes: " + head.val + " " + head.next.val + ".");
      return steps;
    }

    if (m === "delete_tail") {
      prev = head;
      pushStep(6, "<module>", "Line 6 starts prev = head (scanning for the node BEFORE tail).");
      while (prev.next.next !== null) {
        pushStep(7, "<module>", "Line 7 tests prev.next.next is not None -> True (" + prev.next.next.val + " exists).");
        prev = prev.next;
        pushStep(8, "<module>", "Line 8 steps prev to " + prev.val + " (whose .next is tail " + prev.next.val + ").");
      }
      pushStep(7, "<module>", "Line 7 tests prev.next.next is not None -> False; prev sits right BEFORE tail!", {
        prompt: "prev sits at node " + prev.val + " right before tail " + prev.next.val + ". How do we unlink the tail?",
        options: ["prev = None", "prev.next = None"],
        answer: 1,
        explain: "Setting prev.next = None terminates the chain right at prev, removing the tail."
      });
      prev.next = null;
      pushStep(9, "<module>", "Line 9 sets prev.next = None, detaching tail " + vals[2] + "!");
      pushStep(10, "<module>", "Line 10 prints " + head.val + " " + head.next.val + " None.");
      return steps;
    }

    // delete_middle
    prev = head;
    pushStep(6, "<module>", "Line 6 points prev = head (" + prev.val + "), sitting right before " + prev.next.val + ".", {
      prompt: "We want to remove middle node " + vals[1] + " after prev (" + vals[0] + "). What assigns prev.next?",
      options: ["prev.next = prev.next.next (jumps directly to " + vals[2] + ")", "prev.next = None"],
      answer: 0,
      explain: "Bypassing the target node with prev.next = prev.next.next keeps " + vals[2] + " attached!"
    });
    prev.next = prev.next.next;
    pushStep(7, "<module>", "Line 7 rewires prev.next = prev.next.next, bypassing " + vals[1] + " cleanly!", "next:" + prev.id);
    pushStep(8, "<module>", "Line 8 prints remaining nodes: " + head.val + " " + head.next.val + ".");
    return steps;
  }

  /* --------------------------------------------------------------------------
     3. Doubly Linked Middle Splice (4 Pointer Updates)
     -------------------------------------------------------------------------- */
  function getDoublyCode(vals) {
    var a = vals[0];
    var c = vals[2];
    var b = vals[1];
    return [
      "class DNode:",
      "    def __init__(self, val):",
      "        self.val = val",
      "        self.prev = None",
      "        self.next = None",
      "a = DNode(" + a + ")",
      "c = DNode(" + c + ")",
      "a.next = c",
      "c.prev = a",
      "b = DNode(" + b + ")",
      "b.prev = a",
      "b.next = c",
      "c.prev = b",
      "a.next = b",
      "print(a.next.val, c.prev.val)"
    ];
  }

  function buildDoublyTrace(origVals) {
    var vals = origVals.slice(0, 3);
    var aVal = vals[0];
    var bVal = vals[1];
    var cVal = vals[2];
    var steps = [];
    var a = null;
    var b = null;
    var c = null;
    var initObj = null;
    var initVal = null;

    function pushStep(line, scope, caption, predict, highlightEdge) {
      var vars = {};
      var aliases = {};
      if (a) { vars.a = serializePyObj(a, null, true); aliases.a = a.id; }
      if (c) { vars.c = serializePyObj(c, null, true); aliases.c = c.id; }
      if (b) { vars.b = serializePyObj(b, null, true); aliases.b = b.id; }
      if (initObj) {
        vars.self = serializePyObj(initObj, null, true);
        aliases.self = initObj.id;
        vars.val = initVal;
      }

      var listNodes = [];
      if (a && a.initedFields.val) {
        listNodes.push({
          id: a.id, val: a.val,
          nextId: a.next ? a.next.id : null,
          prevId: a.prev ? a.prev.id : null,
          pointToNone: !a.next,
          x: 44, y: 112, role: "pivot"
        });
      }
      if (c && c.initedFields.val) {
        listNodes.push({
          id: c.id, val: c.val,
          nextId: c.next ? c.next.id : null,
          prevId: c.prev ? c.prev.id : null,
          pointToNone: !c.next,
          x: 340, y: 112, role: "active"
        });
      }
      if (b && b.initedFields.val) {
        listNodes.push({
          id: b.id, val: b.val,
          nextId: b.next ? b.next.id : null,
          prevId: b.prev ? b.prev.id : null,
          pointToNone: false,
          x: 192, y: (a && a.next === b) ? 112 : 34, role: "move"
        });
      }

      var ptrs = {};
      if (a && a.initedFields.val) ptrs.head = a.id;
      if (c && c.initedFields.val) ptrs.cur = c.id;
      if (b && b.initedFields.val) ptrs.new_node = b.id;

      steps.push({
        line: line,
        scope: scope,
        vars: vars,
        aliases: aliases,
        counters: { Nodes: (a ? 1 : 0) + (c ? 1 : 0) + (b ? 1 : 0), Steps: steps.length + 1 },
        caption: caption,
        predict: predict || null,
        view: { nodes: listNodes, pointers: ptrs, doubly: true, highlightEdge: highlightEdge || null }
      });
    }

    pushStep(1, "<module>", "Line 1 begins class DNode (stores both prev and next links).");
    pushStep(1, "DNode", "Line 1 initializes DNode class.");
    pushStep(2, "DNode", "Line 2 defines __init__(self, val).");

    function createDNode(lineNum, idStr, v, assignFn) {
      var nd = { id: idStr, __cls: "DNode", val: v, prev: null, next: null, initedFields: {} };
      initObj = nd; initVal = v;
      pushStep(lineNum, "<module>", "Line " + lineNum + " allocates DNode(" + v + ").");
      nd.initedFields.val = true;
      pushStep(3, "__init__", "Line 3 stores self.val = " + v + ".");
      nd.initedFields.prev = true;
      pushStep(4, "__init__", "Line 4 sets self.prev = None.");
      nd.initedFields.next = true;
      pushStep(5, "__init__", "Line 5 sets self.next = None.");
      initObj = null;
      assignFn(nd);
    }

    createDNode(6, "n1", aVal, function (nd) { a = nd; });
    createDNode(7, "n2", cVal, function (nd) { c = nd; });
    a.next = c;
    pushStep(8, "<module>", "Line 8 connects forward edge a.next = c (" + aVal + " -> " + cVal + ").", null, "next:" + a.id);
    c.prev = a;
    pushStep(9, "<module>", "Line 9 connects backward edge c.prev = a (" + cVal + " -> " + aVal + ").", null, "prev:" + c.id);
    createDNode(10, "n3", bVal, function (nd) { b = nd; });

    b.prev = a;
    pushStep(11, "<module>", "Line 11 wires pointer 1 of 4: b.prev = a.", null, "prev:" + b.id);
    b.next = c;
    pushStep(12, "<module>", "Line 12 wires pointer 2 of 4: b.next = c.", {
      prompt: "Both b.prev and b.next are hooked up. Which two neighbor links must now point INWARD to b?",
      options: ["c.prev = b and a.next = b", "a.prev = b and c.next = b"],
      answer: 0,
      explain: "Since b sits between a (on the left) and c (on the right), c's prev and a's next both point to b!"
    }, "next:" + b.id);
    c.prev = b;
    pushStep(13, "<module>", "Line 13 wires pointer 3 of 4: c.prev = b.", null, "prev:" + c.id);
    a.next = b;
    pushStep(14, "<module>", "Line 14 wires pointer 4 of 4: a.next = b — doubly linked splice complete!", null, "next:" + a.id);
    pushStep(15, "<module>", "Line 15 confirms symmetric links: a.next.val=" + bVal + " and c.prev.val=" + bVal + ".");
    return steps;
  }

  /* --------------------------------------------------------------------------
     4. Python List vs Linked List Cost Comparison
     -------------------------------------------------------------------------- */
  function getCompareCode(vals) {
    return [
      "class Node:",
      "    def __init__(self, val, next_node=None):",
      "        self.val = val",
      "        self.next = next_node",
      "arr = [" + vals.join(", ") + "]",
      "ll_head = Node(" + vals[0] + ", Node(" + vals[1] + ", Node(" + vals[2] + ")))",
      "arr.insert(0, 99)",
      "ll_head = Node(99, ll_head)",
      "arr_item = arr[2]",
      "cur = ll_head.next.next",
      "print(arr_item, cur.val)"
    ];
  }

  function buildCompareTrace(origVals) {
    var vals = origVals.slice(0, 3);
    var steps = [];
    var arr = null;
    var arrOps = 0;
    var llOps = 0;

    var n3 = { id: "n3", __cls: "Node", val: vals[2], next: null, initedFields: {} };
    var n2 = { id: "n2", __cls: "Node", val: vals[1], next: null, initedFields: {} };
    var n1 = { id: "n1", __cls: "Node", val: vals[0], next: null, initedFields: {} };
    var n0 = { id: "n0", __cls: "Node", val: 99, next: null, initedFields: {}, _floatX: 44, _floatY: 112 };
    var llHead = null;
    var cur = null;
    var arrItem = null;
    var initObj = null;
    var initVal = null;
    var initNext = null;

    function snap(line, scope, caption, predict, opts) {
      opts = opts || {};
      var vars = {};
      var aliases = {};
      if (arr !== null) {
        vars.arr = arr.slice();
        aliases.arr = "arrObj";
      }
      if (llHead !== null) {
        vars.ll_head = serializePyObj(llHead);
        aliases.ll_head = llHead.id;
      }
      if (arrItem !== null) vars.arr_item = arrItem;
      if (cur !== null) {
        vars.cur = serializePyObj(cur);
        aliases.cur = cur.id;
      }
      if (initObj !== null) {
        vars.self = serializePyObj(initObj);
        aliases.self = initObj.id;
        vars.val = initVal;
        vars.next_node = serializePyObj(initNext);
        if (initNext !== null) aliases.next_node = initNext.id;
      }
      var built;
      if (llHead === null && initObj !== null) {
        var initLL = [n1, n2, n3].filter(function (nd) { return nd.initedFields.val; });
        built = {
          nodes: initLL.map(function (nd, idx) {
            return {
              id: nd.id, val: nd.val,
              nextId: nd.next ? nd.next.id : null,
              prevId: null,
              pointToNone: Boolean(nd.initedFields.next && nd.next === null && idx === initLL.length - 1),
              x: 44 + idx * 116, y: 175,
              role: nd === initObj ? "active" : "neutral",
              lost: false
            };
          })
        };
      } else {
        var extra = (n0.initedFields.val && llHead !== n0) ? [n0] : [];
        built = llHead ? buildChainFrom(llHead, extra, cur, null, n0.initedFields.val ? n0 : null, opts.hlEdge) : { nodes: [] };
      }
      var ptrs = {};
      if (llHead) ptrs.head = llHead.id;
      if (cur) ptrs.cur = cur.id;
      steps.push({
        line: line,
        scope: scope,
        vars: vars,
        aliases: aliases,
        counters: { ListShifts: arrOps, LinkedHops: llOps },
        caption: caption,
        predict: predict || null,
        view: {
          arr: arr ? arr.slice() : [],
          arrRoles: opts.arrRoles || {},
          arrPtrs: opts.arrPtrs || {},
          llNodes: built.nodes,
          llPtrs: ptrs,
          hlEdge: opts.hlEdge || null
        }
      });
    }

    snap(1, "<module>", "Line 1 defines class Node.");
    snap(1, "Node", "Line 1 creates Node namespace.");
    snap(2, "Node", "Line 2 defines __init__(self, val, next_node=None).");

    arr = vals.slice();
    snap(5, "<module>", "Line 5 creates contiguous Python list arr = [" + arr.join(", ") + "].");

    initObj = n3; initVal = vals[2]; initNext = null;
    snap(6, "<module>", "Line 6 builds linked list ll_head = [" + vals.join(" -> ") + "].");
    n3.initedFields.val = true; snap(3, "__init__", "Node(" + vals[2] + ") val set.");
    n3.initedFields.next = true; snap(4, "__init__", "Node(" + vals[2] + ") next = None.");
    initObj = n2; initVal = vals[1]; initNext = n3;
    n2.initedFields.val = true; snap(3, "__init__", "Node(" + vals[1] + ") val set.");
    n2.next = n3; n2.initedFields.next = true; snap(4, "__init__", "Node(" + vals[1] + ") linked.");
    initObj = n1; initVal = vals[0]; initNext = n2;
    n1.initedFields.val = true; snap(3, "__init__", "Node(" + vals[0] + ") val set.");
    n1.next = n2; n1.initedFields.next = true; snap(4, "__init__", "Node(" + vals[0] + ") linked.");
    initObj = null;
    llHead = n1;

    arr.unshift(99);
    arrOps += vals.length;
    snap(7, "<module>", "Line 7 calls arr.insert(0, 99): shifts ALL " + vals.length + " elements right -> O(n)!", null, {
      arrRoles: { 0: "move", 1: "active", 2: "active", 3: "active" }
    });

    initObj = n0; initVal = 99; initNext = llHead;
    snap(8, "<module>", "Line 8 inserts 99 at linked head: ZERO shifts! Rewires 1 pointer -> O(1)!", {
      prompt: "Which structure avoids shifting neighbors on front insertion, yet loses O(1) direct index reads?",
      options: ["Linked list (O(1) front wire, O(n) indexing)", "Python array list (O(1) front wire, O(n) indexing)"],
      answer: 0,
      explain: "Linked lists shine on O(1) front/cursor wiring, whereas contiguous lists win on O(1) direct index reads."
    });
    n0.initedFields.val = true; snap(3, "__init__", "New head Node(99) val set.");
    n0.next = llHead; n0.initedFields.next = true; llOps += 1;
    snap(4, "__init__", "New head Node(99).next wired to old head in 1 step!", null, { newFlag: true, hlEdge: "next:n0" });
    initObj = null;
    llHead = n0;

    arrItem = arr[2];
    arrOps += 1;
    snap(9, "<module>", "Line 9 reads arr[2] directly in 1 memory jump -> O(1)!", null, {
      arrRoles: { 2: "done" }, arrPtrs: { idx: 2 }
    });

    cur = llHead.next.next;
    llOps += 2;
    snap(10, "<module>", "Line 10 walks .next hops from ll_head to reach waypoint [2] -> O(n)!");
    snap(11, "<module>", "Line 11 prints (" + arrItem + ", " + cur.val + "). Trade-offs are mirrors of each other!");
    return steps;
  }

  /* --------------------------------------------------------------------------
     Specs & Mount
     -------------------------------------------------------------------------- */
  var ANIMS = [
    {
      id: "w6-singly-rewire",
      title: "1. Singly Linked List — Traversal, Head/Middle Insert & Lost Tail Trap",
      roles: ["neutral", "active", "compare", "pivot", "move", "error"],
      modes: [
        { id: "traverse", label: "Traverse & Sum" },
        { id: "insert_head", label: "Insert at Head (O(1))" },
        { id: "insert_after", label: "Insert After cur (Safe)" },
        { id: "mistake_lost_tail", label: "✕ Mistake: Lost Tail!" }
      ],
      defaultInputText: "10, 25, 40",
      defaultInput: [10, 25, 40],
      defaultValue: [10, 25, 40],
      inputPlaceholder: "3 integers, e.g. 10, 25, 40",
      getCode: getRewireCode,
      parseInput: function (s) { return parseNums(s, 3, 3); },
      randomInput: function (_mode, rng) {
        var r = rng || Math.random;
        var a = [10 + Math.floor(r() * 25), 20 + Math.floor(r() * 30), 30 + Math.floor(r() * 40)];
        return { text: a.join(", "), value: a };
      },
      buildFrames: buildRewireTrace,
      initStage: function (stage) {
        var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("viewBox", "0 0 650 265");
        stage.appendChild(svg);
        return {
          ll: global.DSAViz.createLinkedListView(svg, { x: 44, y: 102, spacingX: 114 }),
          vars: global.DSAViz.createVarStrip(svg, { x: 44, y: 214 })
        };
      },
      updateStage: function (api, frame) {
        api.ll.update(frame.view);
        var chips = [];
        if (Object.prototype.hasOwnProperty.call(frame.vars, "total")) chips.push({ name: "total", value: String(frame.vars.total), role: "done" });
        api.vars.update(chips);
      }
    },
    {
      id: "w6-singly-delete",
      title: "2. Singly Linked Deletion — Head, Middle & Tail",
      roles: ["neutral", "active", "pivot"],
      modes: [
        { id: "delete_middle", label: "Delete Middle (prev.next = prev.next.next)" },
        { id: "delete_head", label: "Delete Head (head = head.next)" },
        { id: "delete_tail", label: "Delete Tail (Scan to Predecessor)" }
      ],
      defaultInputText: "10, 20, 30",
      defaultInput: [10, 20, 30],
      defaultValue: [10, 20, 30],
      inputPlaceholder: "3 integers, e.g. 10, 20, 30",
      getCode: getDeleteCode,
      parseInput: function (s) { return parseNums(s, 3, 3); },
      randomInput: function (_mode, rng) {
        var r = rng || Math.random;
        var a = [10 + Math.floor(r() * 20), 25 + Math.floor(r() * 25), 40 + Math.floor(r() * 35)];
        return { text: a.join(", "), value: a };
      },
      buildFrames: buildDeleteTrace,
      initStage: function (stage) {
        var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("viewBox", "0 0 650 220");
        stage.appendChild(svg);
        return { ll: global.DSAViz.createLinkedListView(svg, { x: 44, y: 100, spacingX: 120 }) };
      },
      updateStage: function (api, frame) {
        api.ll.update(frame.view);
      }
    },
    {
      id: "w6-doubly-linked",
      title: "3. Doubly Linked List — 4 Pointer Updates to Splice Safely",
      roles: ["neutral", "active", "pivot", "move"],
      defaultInputText: "10, 20, 30",
      defaultInput: [10, 20, 30],
      defaultValue: [10, 20, 30],
      inputPlaceholder: "3 integers (A, new_B, C), e.g. 10, 20, 30",
      getCode: getDoublyCode,
      parseInput: function (s) { return parseNums(s, 3, 3); },
      randomInput: function (_mode, rng) {
        var r = rng || Math.random;
        var a = [10 + Math.floor(r() * 20), 20 + Math.floor(r() * 25), 35 + Math.floor(r() * 30)];
        return { text: a.join(", "), value: a };
      },
      buildFrames: buildDoublyTrace,
      initStage: function (stage) {
        var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("viewBox", "0 0 650 210");
        stage.appendChild(svg);
        return { ll: global.DSAViz.createLinkedListView(svg, { x: 44, y: 112, spacingX: 130 }) };
      },
      updateStage: function (api, frame) {
        api.ll.update(frame.view);
      }
    },
    {
      id: "w6-list-vs-ll",
      title: "4. Python List vs. Linked List — Front Insert vs. Random Read Trade-Off",
      roles: ["neutral", "active", "move", "compare", "done"],
      defaultInputText: "10, 25, 40",
      defaultInput: [10, 25, 40],
      defaultValue: [10, 25, 40],
      inputPlaceholder: "3 integers, e.g. 10, 25, 40",
      getCode: getCompareCode,
      parseInput: function (s) { return parseNums(s, 3, 3); },
      randomInput: function (_mode, rng) {
        var r = rng || Math.random;
        var a = [10 + Math.floor(r() * 20), 20 + Math.floor(r() * 30), 30 + Math.floor(r() * 40)];
        return { text: a.join(", "), value: a };
      },
      buildFrames: buildCompareTrace,
      initStage: function (stage) {
        var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("viewBox", "0 0 650 280");
        stage.appendChild(svg);
        return {
          arr: global.DSAViz.createArrayStrip(svg, { x: 44, y: 38, width: 520, cellH: 38 }),
          ll: global.DSAViz.createLinkedListView(svg, { x: 44, y: 175, spacingX: 116 })
        };
      },
      updateStage: function (api, frame) {
        var v = frame.view;
        api.arr.update(v.arr, { roles: v.arrRoles, pointers: v.arrPtrs });
        api.ll.update({ nodes: v.llNodes, pointers: v.llPtrs, doubly: false, highlightEdge: v.hlEdge });
      }
    }
  ];

  function mountAll() {
    if (!global.DSAViz) return;
    ANIMS.forEach(function (spec) {
      var hosts = global.document && global.document.querySelectorAll('[data-anim="' + spec.id + '"]');
      if (hosts) {
        hosts.forEach(function (host) {
          global.DSAViz.mount(host, spec);
        });
      }
    });
  }

  if (typeof global.document !== "undefined") {
    global.document.addEventListener("DOMContentLoaded", mountAll);
  }
  if (typeof module !== "undefined" && module.exports) {
    module.exports = { ANIMATIONS: ANIMS };
  }
})(typeof window !== "undefined" ? window : globalThis);
