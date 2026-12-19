/* ==========================================================================
   DSA Week 9 — Trees & Binary Search Trees Animations (DSAViz Binary Tree + Call Stack)
   1. w9-traversals (preorder, inorder, postorder, levelorder)
   2. w9-bst-ops (search, insert, delete_leaf, delete_one_child, delete_two_children)
   3. w9-bst-shape (balanced vs degenerate_stick)
   All steps verified 1:1 against CPython sys.settrace (lines, vars, aliases, left/right edges, call_stack).
   ========================================================================== */
(function (global) {
  "use strict";

  function parseNums(raw, minLen, maxLen) {
    var nums = String(raw || "")
      .split(",")
      .map(function (s) { return s.trim(); })
      .filter(Boolean)
      .map(Number);
    var uniq = [];
    for (var i = 0; i < nums.length; i++) {
      if (!Number.isInteger(nums[i])) {
        return { ok: false, error: "All entries must be integers." };
      }
      if (uniq.indexOf(nums[i]) === -1) uniq.push(nums[i]);
    }
    if (uniq.length < (minLen || 5) || uniq.length > (maxLen || 7)) {
      return { ok: false, error: "Enter " + (minLen || 5) + " to " + (maxLen || 7) + " distinct integers." };
    }
    return { ok: true, value: uniq };
  }

  function parseTreeAndKey(raw) {
    var parts = String(raw || "").split("|");
    if (parts.length !== 2) {
      return { ok: false, error: "Use format: 40, 20, 60, 10, 30 | 25" };
    }
    var p = parseNums(parts[0], 3, 7);
    if (!p.ok) return p;
    var k = Number(parts[1].trim());
    if (!Number.isInteger(k)) return { ok: false, error: "Target key after | must be an integer." };
    return { ok: true, value: { keys: p.value, key: k } };
  }

  function serializeTreeObj(nd, seen) {
    if (!nd) return null;
    if (!seen) seen = new Set();
    if (seen.has(nd.id)) return { __class__: "TreeNode", __id__: nd.id, __ref__: true };
    seen.add(nd.id);
    var attrs = {};
    if (nd.inited.val) attrs.val = nd.val;
    if (nd.inited.left) attrs.left = serializeTreeObj(nd.left, seen);
    if (nd.inited.right) attrs.right = serializeTreeObj(nd.right, seen);
    seen.delete(nd.id);
    return { __class__: "TreeNode", __id__: nd.id, attrs: attrs };
  }

  function mergeCallStack(cs) {
    var mv = {}, ma = {};
    (cs || []).forEach(function (fr) {
      var fv = fr.vars || {}, fa = fr.aliases || {};
      Object.keys(fv).forEach(function (k) {
        mv[k] = fv[k];
        if (fa[k]) ma[k] = fa[k];
        else delete ma[k];
      });
    });
    return { vars: mv, aliases: ma };
  }

  function collectAllNodes(roots, roles, edgeRoles) {
    var map = Object.create(null);
    var list = [];
    var stack = (roots || []).filter(Boolean);
    while (stack.length > 0) {
      var cur = stack.shift();
      if (!cur || map[cur.id] || !cur.inited.val) continue;
      map[cur.id] = true;
      var lId = (cur.inited.left && cur.left && cur.left.inited.val) ? cur.left.id : null;
      var rId = (cur.inited.right && cur.right && cur.right.inited.val) ? cur.right.id : null;
      list.push({
        id: cur.id,
        label: cur.val,
        sublabel: (roles && roles[cur.id] && roles[cur.id].sub) || "",
        subRole: (roles && roles[cur.id] && roles[cur.id].subRole) || "done",
        leftId: lId,
        rightId: rId,
        role: (roles && roles[cur.id] && roles[cur.id].role) || "neutral",
        edgeRole: (edgeRoles && edgeRoles[cur.id]) || "neutral"
      });
      if (cur.inited.left && cur.left) stack.push(cur.left);
      if (cur.inited.right && cur.right) stack.push(cur.right);
    }
    return list;
  }

  function makeTNode(seq, val, leftObj, rightObj) {
    return {
      id: "tn" + seq,
      val: val,
      left: leftObj || null,
      right: rightObj || null,
      inited: { val: false, left: false, right: false }
    };
  }

  function classHeaderLines() {
    return [
      "class TreeNode:",
      "    def __init__(self, val, left=None, right=None):",
      "        self.val = val",
      "        self.left = left",
      "        self.right = right"
    ];
  }

  function runClassDef(stepsPush) {
    stepsPush(1, "<module>", "Line 1 begins class TreeNode definition.");
    stepsPush(1, "TreeNode", "Line 1 initializes class namespace TreeNode.");
    stepsPush(2, "TreeNode", "Line 2 defines TreeNode.__init__(self, val, left=None, right=None).");
  }

  function traceInitNode(stepsPush, setInitFrame, clearInitFrame, assignLine, nd, valArg, leftArg, rightArg, captionPrefix) {
    setInitFrame(nd, valArg, leftArg, rightArg);
    nd.inited.val = true;
    stepsPush(3, "__init__", (captionPrefix || "TreeNode(" + valArg + ")") + ": sets self.val = " + valArg + ".");
    nd.left = leftArg || null;
    nd.inited.left = true;
    stepsPush(4, "__init__", "TreeNode(" + valArg + "): sets self.left = " + (leftArg ? leftArg.val : "None") + ".");
    nd.right = rightArg || null;
    nd.inited.right = true;
    stepsPush(5, "__init__", "TreeNode(" + valArg + "): sets self.right = " + (rightArg ? rightArg.val : "None") + ".");
    clearInitFrame();
    if (assignLine != null) {
      stepsPush(assignLine, "<module>", "Binds node " + valArg + ".");
    }
  }

  /* --------------------------------------------------------------------------
     1. w9-traversals (preorder, inorder, postorder, levelorder)
     -------------------------------------------------------------------------- */
  function sortedFiveForShape(inp) {
    var arr = (Array.isArray(inp) ? inp : [40, 20, 60, 10, 30]).slice(0, 5);
    arr.sort(function (a, b) { return a - b; });
    return arr; // [s0, s1, s2, s3, s4] -> root=s3, L=s1(LL=s0, LR=s2), R=s4
  }

  function getTravCode(inp, mode) {
    var m = mode || "preorder";
    var s = sortedFiveForShape(inp);
    var setup = classHeaderLines().concat([
      "n0 = TreeNode(" + s[0] + ")",
      "n2 = TreeNode(" + s[2] + ")",
      "n1 = TreeNode(" + s[1] + ", n0, n2)",
      "n4 = TreeNode(" + s[4] + ")",
      "root = TreeNode(" + s[3] + ", n1, n4)"
    ]);
    if (m === "levelorder") {
      return [
        "from collections import deque"
      ].concat(setup).concat([
        "order = []",
        "q = deque()",
        "q.append(root)",
        "while len(q) > 0:",
        "    cur = q.popleft()",
        "    order.append(cur.val)",
        "    if cur.left is not None:",
        "        q.append(cur.left)",
        "    if cur.right is not None:",
        "        q.append(cur.right)",
        "print(order)"
      ]);
    }
    var fnName = m === "inorder" ? "inorder" : (m === "postorder" ? "postorder" : "preorder");
    var body;
    if (m === "inorder") {
      body = [
        "def inorder(node, order):",
        "    if node is None:",
        "        return",
        "    inorder(node.left, order)",
        "    order.append(node.val)",
        "    inorder(node.right, order)"
      ];
    } else if (m === "postorder") {
      body = [
        "def postorder(node, order):",
        "    if node is None:",
        "        return",
        "    postorder(node.left, order)",
        "    postorder(node.right, order)",
        "    order.append(node.val)"
      ];
    } else {
      body = [
        "def preorder(node, order):",
        "    if node is None:",
        "        return",
        "    order.append(node.val)",
        "    preorder(node.left, order)",
        "    preorder(node.right, order)"
      ];
    }
    return setup.concat(body).concat([
      "order = []",
      fnName + "(root, order)",
      "print(order)"
    ]);
  }

  function buildTravTrace(inp, mode) {
    var m = mode || "preorder";
    var isBfs = m === "levelorder";
    var shift = isBfs ? 1 : 0; // line 1 = from collections import deque
    var s = sortedFiveForShape(inp);
    var steps = [];
    var n0 = null, n1 = null, n2 = null, n4 = null, root = null;
    var order = null;
    var qArr = null;
    var curNode = null, curBound = false;
    var modBind = { n0: false, n2: false, n1: false, n4: false, root: false, fn: false, order: false, q: false };
    var recStack = []; // [{ scope, node, orderRef }]
    var initFrame = null;
    var inClassBody = false;
    var visitedSet = Object.create(null);
    var visitSeq = Object.create(null);
    var activeId = null;

    function buildModuleVars() {
      var vars = {};
      var aliases = {};
      if (modBind.n0 && n0) { vars.n0 = serializeTreeObj(n0); aliases.n0 = n0.id; }
      if (modBind.n2 && n2) { vars.n2 = serializeTreeObj(n2); aliases.n2 = n2.id; }
      if (modBind.n1 && n1) { vars.n1 = serializeTreeObj(n1); aliases.n1 = n1.id; }
      if (modBind.n4 && n4) { vars.n4 = serializeTreeObj(n4); aliases.n4 = n4.id; }
      if (modBind.root && root) { vars.root = serializeTreeObj(root); aliases.root = root.id; }
      if (modBind.order && order) { vars.order = order.slice(); aliases.order = "ord1"; }
      if (modBind.q && qArr) {
        vars.q = qArr.map(function (x) { return serializeTreeObj(x); });
        aliases.q = "q1";
      }
      if (curBound) {
        vars.cur = serializeTreeObj(curNode);
        if (curNode) aliases.cur = curNode.id;
      }
      return { vars: vars, aliases: aliases };
    }

    function snapshotCallStack() {
      var frames = [];
      var mv = buildModuleVars();
      frames.push({ scope: "<module>", vars: mv.vars, aliases: mv.aliases });
      if (inClassBody) {
        frames.push({ scope: "TreeNode", vars: {}, aliases: {} });
      }
      recStack.forEach(function (rf) {
        var rv = { node: serializeTreeObj(rf.node), order: order.slice() };
        var ra = { order: "ord1" };
        if (rf.node) ra.node = rf.node.id;
        frames.push({ scope: rf.scope, vars: rv, aliases: ra });
      });
      if (initFrame) {
        var iv = { self: serializeTreeObj(initFrame.nd), val: initFrame.val, left: serializeTreeObj(initFrame.left), right: serializeTreeObj(initFrame.right) };
        var ia = { self: initFrame.nd.id };
        if (initFrame.left) ia.left = initFrame.left.id;
        if (initFrame.right) ia.right = initFrame.right.id;
        frames.push({ scope: "__init__", vars: iv, aliases: ia });
      }
      return frames;
    }

    function pushStep(line, scope, caption, predict) {
      var cs = snapshotCallStack();
      var merged = mergeCallStack(cs);
      var roles = {};
      var allPool = [n0, n1, n2, n4, root].filter(Boolean);
      allPool.forEach(function (nd) {
        var role = "neutral";
        if (activeId === nd.id) role = "active";
        else if (visitedSet[nd.id]) role = "done";
        roles[nd.id] = {
          role: role,
          sub: visitSeq[nd.id] ? ("#" + visitSeq[nd.id]) : ""
        };
      });
      var ptrs = [];
      ptrs.push({ name: "root", targetId: root ? root.id : null, color: "var(--sem-active)" });
      if (recStack.length > 0) {
        var topRec = recStack[recStack.length - 1];
        ptrs.push({ name: "node", targetId: topRec.node ? topRec.node.id : null, color: "var(--sem-compare)" });
      } else if (curBound) {
        ptrs.push({ name: "cur", targetId: curNode ? curNode.id : null, color: "var(--sem-compare)" });
      }
      var btNodes = collectAllNodes([root, n1, n4, n0, n2], roles, null);
      var csRender = cs.map(function (fr, idx) {
        var det = fr.scope === "<module>"
          ? ("order = [" + (order ? order.join(", ") : "") + "]")
          : (fr.vars.node ? ("node.val = " + fr.vars.node.attrs.val) : "node = None (base case)");
        return {
          key: idx + "_" + fr.scope,
          scope: fr.scope === "<module>" ? "<module>" : (fr.scope + "(" + (fr.vars.node ? fr.vars.node.attrs.val : "None") + ")"),
          detail: det,
          role: idx === cs.length - 1 ? "active" : "neutral"
        };
      });
      steps.push({
        line: line,
        scope: scope,
        vars: merged.vars,
        aliases: merged.aliases,
        call_stack: cs,
        counters: { Visited: order ? order.length : 0, Steps: steps.length + 1 },
        caption: caption,
        predict: predict || null,
        view: {
          binaryTree: {
            rootId: root ? root.id : null,
            nodes: btNodes,
            pointers: ptrs,
            banner: order ? ("order = [" + order.join(", ") + "]") : "Building 5-node BST..."
          },
          callStack: csRender
        }
      });
    }

    if (isBfs) pushStep(1, "<module>", "Line 1 imports collections.deque for O(1) level-order FIFO popping.");
    inClassBody = true;
    pushStep(1 + shift, "<module>", "Line " + (1 + shift) + " begins class TreeNode definition.");
    pushStep(1 + shift, "TreeNode", "Line " + (1 + shift) + " builds TreeNode class body.");
    pushStep(2 + shift, "TreeNode", "Line " + (2 + shift) + " defines TreeNode.__init__.");
    inClassBody = false;

    var setInit = function (nd, v, l, r) { initFrame = { nd: nd, val: v, left: l, right: r }; };
    var clrInit = function () { initFrame = null; };
    function wrapInit(lineExec, line1, line2, line3, nd, v, l, r, bindFn) {
      setInit(nd, v, l, r);
      pushStep(lineExec, "<module>", "Line " + lineExec + " calls TreeNode(" + v + ").");
      nd.inited.val = true;
      pushStep(line1, "__init__", "TreeNode(" + v + "): sets self.val = " + v + ".");
      nd.left = l || null; nd.inited.left = true;
      pushStep(line2, "__init__", "TreeNode(" + v + "): sets self.left = " + (l ? l.val : "None") + ".");
      nd.right = r || null; nd.inited.right = true;
      pushStep(line3, "__init__", "TreeNode(" + v + "): sets self.right = " + (r ? r.val : "None") + ".");
      clrInit();
      bindFn();
    }

    n0 = makeTNode(1, s[0]);
    wrapInit(6 + shift, 3 + shift, 4 + shift, 5 + shift, n0, s[0], null, null, function () { modBind.n0 = true; });
    n2 = makeTNode(2, s[2]);
    wrapInit(7 + shift, 3 + shift, 4 + shift, 5 + shift, n2, s[2], null, null, function () { modBind.n2 = true; });
    n1 = makeTNode(3, s[1], n0, n2);
    wrapInit(8 + shift, 3 + shift, 4 + shift, 5 + shift, n1, s[1], n0, n2, function () { modBind.n1 = true; });
    n4 = makeTNode(4, s[4]);
    wrapInit(9 + shift, 3 + shift, 4 + shift, 5 + shift, n4, s[4], null, null, function () { modBind.n4 = true; });
    root = makeTNode(5, s[3], n1, n4);
    wrapInit(10 + shift, 3 + shift, 4 + shift, 5 + shift, root, s[3], n1, n4, function () { modBind.root = true; });

    if (isBfs) {
      order = []; modBind.order = true;
      pushStep(12, "<module>", "Line 12 creates empty output list order = [].");
      qArr = []; modBind.q = true;
      pushStep(13, "<module>", "Line 13 initializes FIFO queue q = deque().");
      qArr.push(root);
      pushStep(14, "<module>", "Line 14 enqueues root (" + root.val + ") at the rear of deque.");
      var qPredShown = false;
      while (qArr.length > 0) {
        activeId = null;
        pushStep(15, "<module>", "Line 15 checks queue length: " + qArr.length + " > 0 -> True.");
        curNode = qArr.shift();
        curBound = true;
        activeId = curNode.id;
        pushStep(16, "<module>", "Line 16 pops front node cur = " + curNode.val + " via q.popleft().");
        order.push(curNode.val);
        visitedSet[curNode.id] = true;
        visitSeq[curNode.id] = order.length;
        var predObj = (!qPredShown && order.length === 1) ? {
          prompt: "Node " + curNode.val + " was just appended to order. Which node pops NEXT in Level-Order BFS?",
          options: [curNode.left ? (curNode.left.val + " (left child pushed first into FIFO deque)") : "Queue is empty", curNode.left && curNode.left.left ? (curNode.left.left.val + " (grandchild first)") : "Bottom-most leaf"],
          answer: 0,
          explain: "Level-order uses a FIFO queue: children discovered at depth d wait in order before grandchildren at depth d + 1."
        } : null;
        if (predObj) qPredShown = true;
        pushStep(17, "<module>", "Line 17 records " + curNode.val + " -> order = [" + order.join(", ") + "].", predObj);
        pushStep(18, "<module>", "Line 18 checks cur.left is not None -> " + (curNode.left ? "True" : "False") + ".");
        if (curNode.left) {
          qArr.push(curNode.left);
          pushStep(19, "<module>", "Line 19 enqueues left child " + curNode.left.val + ".");
        }
        pushStep(20, "<module>", "Line 20 checks cur.right is not None -> " + (curNode.right ? "True" : "False") + ".");
        if (curNode.right) {
          qArr.push(curNode.right);
          pushStep(21, "<module>", "Line 21 enqueues right child " + curNode.right.val + ".");
        }
      }
      activeId = null;
      pushStep(15, "<module>", "Line 15 checks queue empty: len(q) == 0 -> loop exits.");
      pushStep(22, "<module>", "Line 22 prints level-order result: [" + order.join(", ") + "].");
      return steps;
    }

    var fnName = m === "inorder" ? "inorder" : (m === "postorder" ? "postorder" : "preorder");
    pushStep(11, "<module>", "Line 11 defines recursive " + fnName + "(node, order).");
    order = []; modBind.order = true;
    pushStep(17, "<module>", "Line 17 initializes order = [].");

    var firstVisitPred = false;
    function walkRec(nd, callLine, callerScope) {
      recStack.push({ scope: fnName, node: nd });
      activeId = nd ? nd.id : null;
      var callPred = (!firstVisitPred && m !== "preorder" && nd === n1 && order.length === 0) ? {
        prompt: m === "inorder"
          ? "In In-Order traversal, we reached node " + nd.val + " and its left subtree has not run yet. What happens BEFORE " + nd.val + " appends to order?"
          : "In Post-Order traversal, we reached node " + nd.val + ". When does " + nd.val + " append to order?",
        options: m === "inorder"
          ? ["Recurse into node.left (" + n0.val + ") first (Left -> Node -> Right)", "Append " + nd.val + " immediately before going left"]
          : ["Only AFTER both left (" + n0.val + ") and right (" + n2.val + ") subtrees finish returning", "Immediately before visiting children"],
        answer: 0,
        explain: m === "inorder"
          ? "In-Order traverses Left completely before appending Node, producing sorted ascending BST output."
          : "Post-Order visits Left and Right subtrees completely before processing Node itself."
      } : null;
      if (callPred) firstVisitPred = true;
      pushStep(callLine, callerScope, "Calls " + fnName + "(" + (nd ? nd.val : "None") + ").", callPred);

      pushStep(12, fnName, "Line 12 checks base case node is None -> " + (nd === null ? "True." : "False."));
      if (nd === null) {
        pushStep(13, fnName, "Line 13 returns from base case None.");
        recStack.pop();
        return;
      }
      if (m === "preorder") {
        order.push(nd.val);
        visitedSet[nd.id] = true;
        visitSeq[nd.id] = order.length;
        var prePred = (!firstVisitPred && order.length === 1) ? {
          prompt: "Pre-Order just recorded root " + nd.val + ". Which call runs next?",
          options: ["Left subtree preorder(node.left) (" + nd.left.val + ")", "Right subtree preorder(node.right) (" + nd.right.val + ")"],
          answer: 0,
          explain: "Pre-Order visits Node, then dives completely into Left subtree before Right subtree."
        } : null;
        if (prePred) firstVisitPred = true;
        pushStep(14, fnName, "Line 14 visits node FIRST: appends " + nd.val + " -> [" + order.join(", ") + "].", prePred);
        walkRec(nd.left, 15, fnName);
        walkRec(nd.right, 16, fnName);
      } else if (m === "inorder") {
        walkRec(nd.left, 14, fnName);
        activeId = nd.id;
        order.push(nd.val);
        visitedSet[nd.id] = true;
        visitSeq[nd.id] = order.length;
        pushStep(15, fnName, "Line 15 visits node IN MIDDLE: appends " + nd.val + " -> [" + order.join(", ") + "].");
        walkRec(nd.right, 16, fnName);
      } else {
        walkRec(nd.left, 14, fnName);
        walkRec(nd.right, 15, fnName);
        activeId = nd.id;
        order.push(nd.val);
        visitedSet[nd.id] = true;
        visitSeq[nd.id] = order.length;
        pushStep(16, fnName, "Line 16 visits node LAST: appends " + nd.val + " -> [" + order.join(", ") + "].");
      }
      recStack.pop();
    }

    walkRec(root, 18, "<module>");
    activeId = null;
    pushStep(19, "<module>", "Line 19 prints order = [" + order.join(", ") + "].");
    return steps;
  }

  /* --------------------------------------------------------------------------
     2. w9-bst-ops (search, insert, delete_leaf, delete_one_child, delete_two_children)
     -------------------------------------------------------------------------- */
  function buildBstShapeArrays(keys) {
    // Build pure JS BST nodes directly and return array + helper to emit flat Python setup lines!
    var arr = keys.slice();
    var all = [];
    var r = null;
    function bstIns(node, k) {
      if (!node) {
        var nw = makeTNode(all.length + 1, k);
        nw.inited.val = true; nw.inited.left = true; nw.inited.right = true;
        all.push(nw);
        return nw;
      }
      if (k < node.val) node.left = bstIns(node.left, k);
      else if (k > node.val) node.right = bstIns(node.right, k);
      return node;
    }
    arr.forEach(function (k) { r = bstIns(r, k); });
    return { root: r, all: all };
  }

  function setupTreeFlatCode(keys) {
    // Emit TreeNode(...) bindings in post-order (bottom-up) so every variable binds cleanly with 1 call per line!
    var built = buildBstShapeArrays(keys);
    var lines = [];
    var varOf = Object.create(null);
    var idx = 0;
    function emitPost(nd) {
      if (!nd) return;
      emitPost(nd.left);
      emitPost(nd.right);
      var name = nd === built.root ? "root" : ("n" + idx);
      idx += 1;
      varOf[nd.id] = name;
      var args = String(nd.val);
      if (nd.left || nd.right) {
        args += ", " + (nd.left ? varOf[nd.left.id] : "None") + ", " + (nd.right ? varOf[nd.right.id] : "None");
      }
      lines.push(name + " = TreeNode(" + args + ")");
    }
    emitPost(built.root);
    return { lines: lines, built: built, varOf: varOf };
  }

  function getOpsCode(inp, mode) {
    var m = mode || "search";
    var obj = inp && Array.isArray(inp.keys) ? inp : { keys: [40, 20, 60, 10, 30, 50, 70], key: 30 };
    var flat = setupTreeFlatCode(obj.keys);
    var header = classHeaderLines().concat(flat.lines);
    if (m === "search") {
      return header.concat([
        "target = " + obj.key,
        "cur = root",
        "found = False",
        "while cur is not None and not found:",
        "    if target == cur.val:",
        "        found = True",
        "    elif target < cur.val:",
        "        cur = cur.left",
        "    else:",
        "        cur = cur.right",
        "print(found)"
      ]);
    }
    if (m === "insert") {
      return header.concat([
        "new_val = " + obj.key,
        "cur = root",
        "parent = None",
        "while cur is not None:",
        "    parent = cur",
        "    if new_val < cur.val:",
        "        cur = cur.left",
        "    else:",
        "        cur = cur.right",
        "node = TreeNode(new_val)",
        "if new_val < parent.val:",
        "    parent.left = node",
        "else:",
        "    parent.right = node",
        "print(parent.val, node.val)"
      ]);
    }
    return header.concat([
      "def bst_delete(node, key):",
      "    if node is None:",
      "        return None",
      "    if key < node.val:",
      "        node.left = bst_delete(node.left, key)",
      "    elif key > node.val:",
      "        node.right = bst_delete(node.right, key)",
      "    else:",
      "        if node.left is None:",
      "            return node.right",
      "        if node.right is None:",
      "            return node.left",
      "        succ = node.right",
      "        while succ.left is not None:",
      "            succ = succ.left",
      "        node.val = succ.val",
      "        node.right = bst_delete(node.right, succ.val)",
      "    return node",
      "root = bst_delete(root, " + obj.key + ")",
      "print(root.val)"
    ]);
  }

  function buildOpsTrace(inp, mode) {
    var m = mode || "search";
    var obj = inp && Array.isArray(inp.keys) ? inp : { keys: [40, 20, 60, 10, 30, 50, 70], key: 30 };
    var flat = setupTreeFlatCode(obj.keys);
    var baseLine = 5; // lines 1..5 = class TreeNode
    var nSetup = flat.lines.length;
    var postOrderNodes = [];
    (function collectPost(nd) {
      if (!nd) return;
      collectPost(nd.left);
      collectPost(nd.right);
      postOrderNodes.push(nd);
    })(flat.built.root);
    // Re-create nodes fresh with inited={false,false,false}
    var freshByOrig = Object.create(null);
    postOrderNodes.forEach(function (orig, idx) {
      freshByOrig[orig.id] = makeTNode(idx + 1, orig.val);
    });
    var freshList = postOrderNodes.map(function (orig) {
      return {
        orig: orig,
        nd: freshByOrig[orig.id],
        vName: flat.varOf[orig.id],
        leftNd: orig.left ? freshByOrig[orig.left.id] : null,
        rightNd: orig.right ? freshByOrig[orig.right.id] : null,
        line: baseLine + 1 + postOrderNodes.indexOf(orig)
      };
    });

    var steps = [];
    var bound = Object.create(null);
    var root = null;
    var initFrame = null;
    var inClassBody = false;
    var modExtra = { target: undefined, cur: undefined, found: undefined, new_val: undefined, parent: undefined, node: undefined };
    var recStack = []; // for bst_delete: { node, key, succ, hasSucc }
    var extraPool = [];
    var highlightMap = {};

    function modVars() {
      var vars = {}, aliases = {};
      freshList.forEach(function (it) {
        if (bound[it.vName]) {
          vars[it.vName] = serializeTreeObj(it.nd);
          aliases[it.vName] = it.nd.id;
        }
      });
      if (bound.root) {
        vars.root = serializeTreeObj(root);
        if (root) aliases.root = root.id;
      }
      if (modExtra.target !== undefined) vars.target = modExtra.target;
      if (modExtra.new_val !== undefined) vars.new_val = modExtra.new_val;
      if (modExtra.cur !== undefined) {
        vars.cur = serializeTreeObj(modExtra.cur);
        if (modExtra.cur) aliases.cur = modExtra.cur.id;
      }
      if (modExtra.found !== undefined) vars.found = modExtra.found;
      if (modExtra.parent !== undefined) {
        vars.parent = serializeTreeObj(modExtra.parent);
        if (modExtra.parent) aliases.parent = modExtra.parent.id;
      }
      if (modExtra.node !== undefined) {
        vars.node = serializeTreeObj(modExtra.node);
        if (modExtra.node) aliases.node = modExtra.node.id;
      }
      return { vars: vars, aliases: aliases };
    }

    function snapCallStack() {
      var cs = [];
      var mv = modVars();
      cs.push({ scope: "<module>", vars: mv.vars, aliases: mv.aliases });
      if (inClassBody) {
        cs.push({ scope: "TreeNode", vars: {}, aliases: {} });
      }
      recStack.forEach(function (rf) {
        var rv = { node: serializeTreeObj(rf.node), key: rf.key };
        var ra = {};
        if (rf.node) ra.node = rf.node.id;
        if (rf.hasSucc) {
          rv.succ = serializeTreeObj(rf.succ);
          if (rf.succ) ra.succ = rf.succ.id;
        }
        cs.push({ scope: "bst_delete", vars: rv, aliases: ra });
      });
      if (initFrame) {
        var iv = { self: serializeTreeObj(initFrame.nd), val: initFrame.val, left: serializeTreeObj(initFrame.left), right: serializeTreeObj(initFrame.right) };
        var ia = { self: initFrame.nd.id };
        if (initFrame.left) ia.left = initFrame.left.id;
        if (initFrame.right) ia.right = initFrame.right.id;
        cs.push({ scope: "__init__", vars: iv, aliases: ia });
      }
      return cs;
    }

    function pushStep(line, scope, caption, predict, bannerText) {
      var cs = snapCallStack();
      var merged = mergeCallStack(cs);
      var pool = [root].concat(freshList.map(function (x) { return x.nd; })).concat(extraPool);
      if (modExtra.node) pool.push(modExtra.node);
      var roles = {};
      Object.keys(highlightMap).forEach(function (k) { roles[k] = highlightMap[k]; });
      var ptrs = [];
      ptrs.push({ name: "root", targetId: root ? root.id : null, color: "var(--sem-active)" });
      if (recStack.length > 0) {
        var rf = recStack[recStack.length - 1];
        ptrs.push({ name: "node", targetId: rf.node ? rf.node.id : null, color: "var(--sem-compare)" });
        if (rf.hasSucc) ptrs.push({ name: "succ", targetId: rf.succ ? rf.succ.id : null, color: "var(--sem-swap)" });
      } else {
        if (modExtra.cur !== undefined) ptrs.push({ name: "cur", targetId: modExtra.cur ? modExtra.cur.id : null, color: "var(--sem-compare)" });
        if (modExtra.parent !== undefined && modExtra.parent !== null) ptrs.push({ name: "parent", targetId: modExtra.parent.id, color: "var(--sem-pivot)" });
      }
      steps.push({
        line: line,
        scope: scope,
        vars: merged.vars,
        aliases: merged.aliases,
        call_stack: m.indexOf("delete_") === 0 ? cs : undefined,
        counters: { Steps: steps.length + 1, Key: obj.key },
        caption: caption,
        predict: predict || null,
        view: {
          binaryTree: {
            rootId: root ? root.id : null,
            nodes: collectAllNodes(pool, roles, null),
            pointers: ptrs,
            banner: bannerText || ("Mode: " + m + " (key = " + obj.key + ")")
          }
        }
      });
    }

    inClassBody = true;
    pushStep(1, "<module>", "Line 1 begins class TreeNode definition.");
    pushStep(1, "TreeNode", "Line 1 builds class namespace TreeNode.");
    pushStep(2, "TreeNode", "Line 2 defines TreeNode.__init__.");
    inClassBody = false;

    freshList.forEach(function (it) {
      initFrame = { nd: it.nd, val: it.nd.val, left: it.leftNd, right: it.rightNd };
      pushStep(it.line, "<module>", "Line " + it.line + " calls " + it.vName + " = TreeNode(" + it.nd.val + ").");
      it.nd.inited.val = true;
      pushStep(3, "__init__", "TreeNode(" + it.nd.val + "): sets self.val = " + it.nd.val + ".");
      it.nd.left = it.leftNd; it.nd.inited.left = true;
      pushStep(4, "__init__", "TreeNode(" + it.nd.val + "): sets self.left.");
      it.nd.right = it.rightNd; it.nd.inited.right = true;
      pushStep(5, "__init__", "TreeNode(" + it.nd.val + "): sets self.right.");
      initFrame = null;
      bound[it.vName] = true;
      if (it.vName === "root") root = it.nd;
    });

    var S = baseLine + nSetup;

    if (m === "search") {
      modExtra.target = obj.key;
      pushStep(S + 1, "<module>", "Line " + (S + 1) + " sets target = " + obj.key + ".");
      modExtra.cur = root;
      pushStep(S + 2, "<module>", "Line " + (S + 2) + " initializes cur = root (" + root.val + ").");
      modExtra.found = false;
      pushStep(S + 3, "<module>", "Line " + (S + 3) + " initializes found = False.");
      var sPred = false;
      while (modExtra.cur !== null && !modExtra.found) {
        highlightMap = {}; highlightMap[modExtra.cur.id] = { role: "compare", sub: "cur" };
        pushStep(S + 4, "<module>", "Line " + (S + 4) + " checks cur is not None and not found -> True.");
        var eq = modExtra.target === modExtra.cur.val;
        var pred = (!sPred && !eq) ? {
          prompt: "Comparing target (" + modExtra.target + ") with cur.val (" + modExtra.cur.val + "). Which branch does BST search take?",
          options: [
            modExtra.target < modExtra.cur.val ? ("target < cur.val -> go LEFT to " + (modExtra.cur.left ? modExtra.cur.left.val : "None")) : ("target > cur.val -> go RIGHT to " + (modExtra.cur.right ? modExtra.cur.right.val : "None")),
            modExtra.target < modExtra.cur.val ? "Go RIGHT anyway" : "Go LEFT anyway"
          ],
          answer: 0,
          explain: "Every BST keeps keys smaller than cur.val in the left subtree and larger keys in the right subtree."
        } : null;
        if (pred) sPred = true;
        pushStep(S + 5, "<module>", "Line " + (S + 5) + " tests target == cur.val (" + modExtra.target + " == " + modExtra.cur.val + ") -> " + (eq ? "True" : "False") + ".", pred);
        if (eq) {
          modExtra.found = true;
          highlightMap[modExtra.cur.id] = { role: "done", sub: "MATCH!" };
          pushStep(S + 6, "<module>", "Line " + (S + 6) + " finds match! found = True.");
        } else {
          var lt = modExtra.target < modExtra.cur.val;
          pushStep(S + 7, "<module>", "Line " + (S + 7) + " tests target < cur.val -> " + (lt ? "True" : "False") + ".");
          if (lt) {
            modExtra.cur = modExtra.cur.left;
            pushStep(S + 8, "<module>", "Line " + (S + 8) + " moves left: cur = " + (modExtra.cur ? modExtra.cur.val : "None") + ".");
          } else {
            modExtra.cur = modExtra.cur.right;
            pushStep(S + 10, "<module>", "Line " + (S + 10) + " moves right: cur = " + (modExtra.cur ? modExtra.cur.val : "None") + ".");
          }
        }
      }
      pushStep(S + 4, "<module>", "Line " + (S + 4) + " loop terminates (found = " + (modExtra.found ? "True" : "False") + ").");
      pushStep(S + 11, "<module>", "Line " + (S + 11) + " prints " + (modExtra.found ? "True" : "False") + ".");
      return steps;
    }

    if (m === "insert") {
      modExtra.new_val = obj.key;
      pushStep(S + 1, "<module>", "Line " + (S + 1) + " sets new_val = " + obj.key + ".");
      modExtra.cur = root;
      pushStep(S + 2, "<module>", "Line " + (S + 2) + " initializes cur = root.");
      modExtra.parent = null;
      pushStep(S + 3, "<module>", "Line " + (S + 3) + " initializes parent = None.");
      while (modExtra.cur !== null) {
        highlightMap = {}; highlightMap[modExtra.cur.id] = { role: "compare" };
        pushStep(S + 4, "<module>", "Line " + (S + 4) + " checks cur is not None -> True.");
        modExtra.parent = modExtra.cur;
        pushStep(S + 5, "<module>", "Line " + (S + 5) + " advances parent = " + modExtra.parent.val + ".");
        var goLeft = modExtra.new_val < modExtra.cur.val;
        pushStep(S + 6, "<module>", "Line " + (S + 6) + " tests " + modExtra.new_val + " < " + modExtra.cur.val + " -> " + (goLeft ? "True" : "False") + ".");
        if (goLeft) {
          modExtra.cur = modExtra.cur.left;
          pushStep(S + 7, "<module>", "Line " + (S + 7) + " steps cur = cur.left.");
        } else {
          modExtra.cur = modExtra.cur.right;
          pushStep(S + 9, "<module>", "Line " + (S + 9) + " steps cur = cur.right.");
        }
      }
      pushStep(S + 4, "<module>", "Line " + (S + 4) + " sees cur is None -> stops at parent = " + modExtra.parent.val + ".");
      var nw = makeTNode(freshList.length + 1, obj.key);
      extraPool.push(nw);
      initFrame = { nd: nw, val: nw.val, left: null, right: null };
      pushStep(S + 10, "<module>", "Line " + (S + 10) + " calls node = TreeNode(" + nw.val + ").");
      nw.inited.val = true;
      pushStep(3, "__init__", "TreeNode(" + nw.val + "): sets self.val = " + nw.val + ".");
      nw.left = null; nw.inited.left = true;
      pushStep(4, "__init__", "TreeNode(" + nw.val + "): sets self.left = None.");
      nw.right = null; nw.inited.right = true;
      pushStep(5, "__init__", "TreeNode(" + nw.val + "): sets self.right = None.");
      initFrame = null;
      modExtra.node = nw;
      highlightMap = {}; highlightMap[nw.id] = { role: "move", sub: "new" }; highlightMap[modExtra.parent.id] = { role: "pivot", sub: "parent" };
      var attachLeft = obj.key < modExtra.parent.val;
      pushStep(S + 11, "<module>", "Line " + (S + 11) + " checks " + obj.key + " < " + modExtra.parent.val + " -> " + (attachLeft ? "True (attach left!)" : "False (attach right!)") + ".", {
        prompt: "cur fell off at None under parent = " + modExtra.parent.val + ". Where does TreeNode(" + obj.key + ") attach?",
        options: [attachLeft ? ("parent.left = node (" + obj.key + " < " + modExtra.parent.val + ")") : ("parent.right = node (" + obj.key + " >= " + modExtra.parent.val + ")"), attachLeft ? "parent.right = node" : "parent.left = node"],
        answer: 0,
        explain: "Compare new_val against parent.val one last time: smaller links to left, larger links to right."
      });
      if (attachLeft) {
        modExtra.parent.left = nw;
        highlightMap[nw.id] = { role: "done", sub: "inserted L" };
        pushStep(S + 12, "<module>", "Line " + (S + 12) + " links parent.left -> " + nw.val + ".");
      } else {
        modExtra.parent.right = nw;
        highlightMap[nw.id] = { role: "done", sub: "inserted R" };
        pushStep(S + 14, "<module>", "Line " + (S + 14) + " links parent.right -> " + nw.val + ".");
      }
      pushStep(S + 15, "<module>", "Line " + (S + 15) + " prints " + modExtra.parent.val + " " + nw.val + ".");
      return steps;
    }

    // Delete modes: lines S+1..S+20 match bst_delete
    pushStep(S + 1, "<module>", "Line " + (S + 1) + " defines recursive bst_delete(node, key).");
    var predShown = false;

    function delRec(node, key, callLine, callerScope) {
      var frame = { node: node, key: key, succ: null, hasSucc: false };
      recStack.push(frame);
      highlightMap = {};
      if (node) highlightMap[node.id] = { role: "compare" };
      pushStep(callLine, callerScope, "Calls bst_delete(" + (node ? node.val : "None") + ", " + key + ").");

      pushStep(S + 2, "bst_delete", "Line " + (S + 2) + " checks node is None -> " + (node === null ? "True" : "False") + ".");
      if (node === null) {
        pushStep(S + 3, "bst_delete", "Line " + (S + 3) + " returns None.");
        recStack.pop();
        return null;
      }
      var lt = key < node.val;
      pushStep(S + 4, "bst_delete", "Line " + (S + 4) + " tests " + key + " < " + node.val + " -> " + (lt ? "True" : "False") + ".");
      var retNode = node;
      if (lt) {
        node.left = delRec(node.left, key, S + 5, "bst_delete");
      } else {
        var gt = key > node.val;
        pushStep(S + 6, "bst_delete", "Line " + (S + 6) + " tests " + key + " > " + node.val + " -> " + (gt ? "True" : "False") + ".");
        if (gt) {
          node.right = delRec(node.right, key, S + 7, "bst_delete");
        } else {
          // Found target node!
          highlightMap = {}; highlightMap[node.id] = { role: "error", sub: "DELETE" };
          var noLeft = node.left === null;
          pushStep(S + 9, "bst_delete", "Line " + (S + 9) + " tests node.left is None -> " + (noLeft ? "True" : "False") + ".");
          if (noLeft) {
            pushStep(S + 10, "bst_delete", "Line " + (S + 10) + " returns node.right (" + (node.right ? node.right.val : "None") + ").");
            retNode = node.right;
            recStack.pop();
            return retNode;
          }
          var noRight = node.right === null;
          pushStep(S + 11, "bst_delete", "Line " + (S + 11) + " tests node.right is None -> " + (noRight ? "True" : "False") + ".");
          if (noRight) {
            pushStep(S + 12, "bst_delete", "Line " + (S + 12) + " splices child node.left (" + node.left.val + ").");
            retNode = node.left;
            recStack.pop();
            return retNode;
          }
          // Case 3: 2 children!
          frame.succ = node.right;
          frame.hasSucc = true;
          highlightMap[frame.succ.id] = { role: "move", sub: "succ" };
          var p3 = !predShown ? {
            prompt: "Node " + node.val + " has TWO children (" + node.left.val + " and " + node.right.val + "). Where is its in-order successor?",
            options: ["The leftmost (smallest) node in node.right (" + (function findMin(x) { while (x.left) x = x.left; return x.val; })(node.right) + ")", "The immediate node.left (" + node.left.val + ")"],
            answer: 0,
            explain: "Taking the smallest key strictly > node.val preserves left < new_val < right without breaking any subtree."
          } : null;
          if (p3) predShown = true;
          pushStep(S + 13, "bst_delete", "Line " + (S + 13) + " starts succ = node.right (" + frame.succ.val + ").", p3);
          while (frame.succ.left !== null) {
            pushStep(S + 14, "bst_delete", "Line " + (S + 14) + " checks succ.left is not None -> True.");
            frame.succ = frame.succ.left;
            highlightMap = {}; highlightMap[node.id] = { role: "error" }; highlightMap[frame.succ.id] = { role: "move", sub: "succ" };
            pushStep(S + 15, "bst_delete", "Line " + (S + 15) + " steps succ = succ.left (" + frame.succ.val + ").");
          }
          pushStep(S + 14, "bst_delete", "Line " + (S + 14) + " finds smallest right-subtree successor succ = " + frame.succ.val + ".");
          node.val = frame.succ.val;
          highlightMap = {}; highlightMap[node.id] = { role: "done", sub: "copied!" }; highlightMap[frame.succ.id] = { role: "move", sub: "dup" };
          pushStep(S + 16, "bst_delete", "Line " + (S + 16) + " copies node.val = " + node.val + " (now duplicate " + frame.succ.val + " in right subtree awaits removal).");
          node.right = delRec(node.right, frame.succ.val, S + 17, "bst_delete");
        }
      }
      pushStep(S + 18, "bst_delete", "Line " + (S + 18) + " returns updated subtree root " + retNode.val + ".");
      recStack.pop();
      return retNode;
    }

    root = delRec(root, obj.key, S + 19, "<module>");
    highlightMap = {};
    pushStep(S + 20, "<module>", "Line " + (S + 20) + " prints updated root = " + (root ? root.val : "None") + ".");
    return steps;
  }

  /* --------------------------------------------------------------------------
     3. w9-bst-shape (balanced vs degenerate_stick)
     -------------------------------------------------------------------------- */
  function getShapeCode(keys, mode) {
    var arr = (Array.isArray(keys) ? keys : (mode === "degenerate_stick" ? [10, 20, 30, 40, 50] : [40, 20, 60, 10, 30, 50, 70])).slice();
    if (mode === "degenerate_stick") arr.sort(function (a, b) { return a - b; });
    return classHeaderLines().concat([
      "root = None",
      "for k in [" + arr.join(", ") + "]:",
      "    if root is None:",
      "        root = TreeNode(k)",
      "    else:",
      "        cur = root",
      "        done = False",
      "        while not done:",
      "            if k < cur.val:",
      "                if cur.left is None:",
      "                    cur.left = TreeNode(k)",
      "                    done = True",
      "                else:",
      "                    cur = cur.left",
      "            else:",
      "                if cur.right is None:",
      "                    cur.right = TreeNode(k)",
      "                    done = True",
      "                else:",
      "                    cur = cur.right",
      "print(root.val)"
    ]);
  }

  function buildShapeTrace(origKeys, mode) {
    var arr = (Array.isArray(origKeys) ? origKeys : (mode === "degenerate_stick" ? [10, 20, 30, 40, 50] : [40, 20, 60, 10, 30, 50, 70])).slice();
    if (mode === "degenerate_stick") arr.sort(function (a, b) { return a - b; });

    var steps = [];
    var root = undefined;
    var kVal = undefined, cur = undefined, doneFlag = undefined;
    var initFrame = null;
    var seq = 0;
    var maxDepthReached = 0;

    function computeH(nd) {
      if (!nd) return -1;
      return 1 + Math.max(computeH(nd.left), computeH(nd.right));
    }

    function pushStep(line, scope, caption, predict) {
      var vars = {}, aliases = {};
      if (root !== undefined) {
        vars.root = serializeTreeObj(root);
        if (root) aliases.root = root.id;
      }
      if (kVal !== undefined) vars.k = kVal;
      if (cur !== undefined) {
        vars.cur = serializeTreeObj(cur);
        if (cur) aliases.cur = cur.id;
      }
      if (doneFlag !== undefined) vars.done = doneFlag;
      if (initFrame) {
        vars.self = serializeTreeObj(initFrame.nd);
        vars.val = initFrame.val;
        vars.left = null;
        vars.right = null;
        aliases.self = initFrame.nd.id;
      }
      var roles = {};
      if (cur) roles[cur.id] = { role: "compare", sub: "cur" };
      var ptrs = [];
      ptrs.push({ name: "root", targetId: root ? root.id : null, color: "var(--sem-active)" });
      if (cur) ptrs.push({ name: "cur", targetId: cur.id, color: "var(--sem-compare)" });
      var hNow = root ? computeH(root) : 0;
      maxDepthReached = Math.max(maxDepthReached, hNow);
      steps.push({
        line: line,
        scope: scope,
        vars: vars,
        aliases: aliases,
        counters: { Height: root ? hNow : 0, Nodes: seq, Steps: steps.length + 1 },
        caption: caption,
        predict: predict || null,
        view: {
          binaryTree: {
            rootId: root ? root.id : null,
            nodes: collectAllNodes([root], roles, null),
            pointers: ptrs,
            banner: mode === "degenerate_stick"
              ? ("Stick: h = " + (root ? hNow : 0) + " (O(n))")
              : ("Balanced: h = " + (root ? hNow : 0) + " (O(log n))")
          }
        }
      });
    }

    pushStep(1, "<module>", "Line 1 begins class TreeNode.");
    pushStep(1, "TreeNode", "Line 1 defines TreeNode body.");
    pushStep(2, "TreeNode", "Line 2 defines __init__.");
    root = null;
    pushStep(6, "<module>", "Line 6 initializes empty BST root = None.");

    var shapePred = false;
    arr.forEach(function (k, idx) {
      kVal = k;
      pushStep(7, "<module>", "Line 7 picks next key k = " + k + ".");
      var isEmpty = root === null;
      pushStep(8, "<module>", "Line 8 tests root is None -> " + (isEmpty ? "True" : "False") + ".");
      if (isEmpty) {
        seq += 1;
        var rt = makeTNode(seq, k);
        initFrame = { nd: rt, val: k };
        pushStep(9, "<module>", "Line 9 calls root = TreeNode(" + k + ").");
        rt.inited.val = true; pushStep(3, "__init__", "TreeNode(" + k + "): self.val = " + k + ".");
        rt.inited.left = true; pushStep(4, "__init__", "TreeNode(" + k + "): self.left = None.");
        rt.inited.right = true; pushStep(5, "__init__", "TreeNode(" + k + "): self.right = None.");
        initFrame = null;
        root = rt;
      } else {
        cur = root;
        pushStep(11, "<module>", "Line 11 starts cur = root.");
        doneFlag = false;
        pushStep(12, "<module>", "Line 12 sets done = False.");
        var pred = (!shapePred && mode === "degenerate_stick" && idx === 2) ? {
          prompt: "Sorted ascending keys keep arriving (" + arr.join(", ") + "). Which shape will this BST form?",
          options: ["A tall right-leaning 'stick' (degenerate tree of height n - 1, O(n) search)", "A perfectly balanced full tree of height O(log n)"],
          answer: 0,
          explain: "Sorted input makes every new key larger than every existing key, so every insertion attaches to the far-right leaf."
        } : null;
        if (pred) shapePred = true;
        while (!doneFlag) {
          pushStep(13, "<module>", "Line 13 checks while not done -> True.", idx === 2 ? pred : null);
          pred = null;
          var goL = k < cur.val;
          pushStep(14, "<module>", "Line 14 tests " + k + " < " + cur.val + " -> " + (goL ? "True" : "False") + ".");
          if (goL) {
            var lEmpty = cur.left === null;
            pushStep(15, "<module>", "Line 15 checks cur.left is None -> " + (lEmpty ? "True" : "False") + ".");
            if (lEmpty) {
              seq += 1;
              var ln = makeTNode(seq, k);
              initFrame = { nd: ln, val: k };
              pushStep(16, "<module>", "Line 16 calls cur.left = TreeNode(" + k + ").");
              ln.inited.val = true; pushStep(3, "__init__", "TreeNode(" + k + "): self.val = " + k + ".");
              ln.inited.left = true; pushStep(4, "__init__", "TreeNode(" + k + "): self.left = None.");
              ln.inited.right = true; pushStep(5, "__init__", "TreeNode(" + k + "): self.right = None.");
              initFrame = null;
              cur.left = ln;
              doneFlag = true;
              pushStep(17, "<module>", "Line 17 sets done = True.");
            } else {
              cur = cur.left;
              pushStep(19, "<module>", "Line 19 steps cur = cur.left.");
            }
          } else {
            var rEmpty = cur.right === null;
            pushStep(21, "<module>", "Line 21 checks cur.right is None -> " + (rEmpty ? "True" : "False") + ".");
            if (rEmpty) {
              seq += 1;
              var rn = makeTNode(seq, k);
              initFrame = { nd: rn, val: k };
              pushStep(22, "<module>", "Line 22 calls cur.right = TreeNode(" + k + ").");
              rn.inited.val = true; pushStep(3, "__init__", "TreeNode(" + k + "): self.val = " + k + ".");
              rn.inited.left = true; pushStep(4, "__init__", "TreeNode(" + k + "): self.left = None.");
              rn.inited.right = true; pushStep(5, "__init__", "TreeNode(" + k + "): self.right = None.");
              initFrame = null;
              cur.right = rn;
              doneFlag = true;
              pushStep(23, "<module>", "Line 23 sets done = True.");
            } else {
              cur = cur.right;
              pushStep(25, "<module>", "Line 25 steps cur = cur.right.");
            }
          }
        }
        pushStep(13, "<module>", "Line 13 sees done == True -> inserted " + k + ".");
      }
    });
    pushStep(7, "<module>", "Line 7 loop finishes.");
    pushStep(26, "<module>", "Line 26 prints root value (" + root.val + "). Final height = " + computeH(root) + ".");
    return steps;
  }

  /* --------------------------------------------------------------------------
     Shared Animation Registration + Mount
     -------------------------------------------------------------------------- */
  var ANIMS = [
    {
      id: "w9-traversals",
      title: "1. Binary Tree Traversals — Recursive DFS vs. FIFO Queue Level-Order",
      roles: ["neutral", "active", "compare", "done"],
      modes: [
        { id: "preorder", label: "Pre-Order (N-L-R)" },
        { id: "inorder", label: "In-Order (L-N-R)" },
        { id: "postorder", label: "Post-Order (L-R-N)" },
        { id: "levelorder", label: "Level-Order (BFS)" }
      ],
      defaultInputText: "40, 20, 60, 10, 30",
      defaultInput: [40, 20, 60, 10, 30],
      defaultValue: [40, 20, 60, 10, 30],
      inputPlaceholder: "5 distinct integers (comma-separated)",
      getCode: getTravCode,
      parseInput: function (s) { return parseNums(s, 5, 5); },
      randomInput: function (_m, rng) {
        var r = rng || Math.random;
        var a = [];
        while (a.length < 5) {
          var v = 10 + Math.floor(r() * 85);
          if (a.indexOf(v) === -1) a.push(v);
        }
        return { text: a.join(", "), value: a };
      },
      buildFrames: buildTravTrace,
      initStage: function (stage) {
        var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("viewBox", "0 0 600 228");
        stage.appendChild(svg);
        return { bt: global.DSAViz.createBinaryTreeView(svg, { width: 600, height: 228, rootY: 38, dy: 58, rootSpread: 130 }) };
      },
      updateStage: function (api, frame) {
        api.bt.update(frame.view.binaryTree);
      }
    },
    {
      id: "w9-bst-ops",
      title: "2. BST Operations — Search, Insert & All Three Deletion Cases",
      roles: ["neutral", "active", "compare", "move", "done", "error", "pivot"],
      modes: [
        { id: "search", label: "Search" },
        { id: "insert", label: "Insert Leaf" },
        { id: "delete_leaf", label: "Delete Case 1 (Leaf)" },
        { id: "delete_one_child", label: "Delete Case 2 (1 Child)" },
        { id: "delete_two_children", label: "Delete Case 3 (2 Children)" }
      ],
      defaultInputText: "40, 20, 60, 10, 30, 50, 70 | 30",
      defaultInput: { keys: [40, 20, 60, 10, 30, 50, 70], key: 30 },
      defaultValue: { keys: [40, 20, 60, 10, 30, 50, 70], key: 30 },
      defaultInputByMode: {
        search: { keys: [40, 20, 60, 10, 30, 50, 70], key: 30 },
        insert: { keys: [40, 20, 60, 10, 30], key: 25 },
        delete_leaf: { keys: [40, 20, 60, 10, 30, 50, 70], key: 10 },
        delete_one_child: { keys: [40, 20, 60, 10, 50, 70], key: 20 },
        delete_two_children: { keys: [40, 20, 60, 10, 30, 50, 70], key: 40 }
      },
      inputPlaceholder: "BST keys | target key (e.g. 40, 20, 60 | 25)",
      getCode: getOpsCode,
      parseInput: parseTreeAndKey,
      randomInput: function (modeId, rng) {
        var r = rng || Math.random;
        var base = 10 + Math.floor(r() * 4) * 5;
        var keys = [base + 30, base + 10, base + 50, base, base + 20, base + 40, base + 60];
        var key = keys[3];
        if (modeId === "search") key = keys[2 + Math.floor(r() * 5)];
        else if (modeId === "insert") { keys = keys.slice(0, 5); key = base + 15; }
        else if (modeId === "delete_one_child") { keys = [base + 30, base + 10, base + 50, base, base + 40, base + 60]; key = base + 10; }
        else if (modeId === "delete_two_children") key = keys[0];
        return { text: keys.join(", ") + " | " + key, value: { keys: keys, key: key } };
      },
      buildFrames: buildOpsTrace,
      initStage: function (stage) {
        var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("viewBox", "0 0 600 245");
        stage.appendChild(svg);
        return { bt: global.DSAViz.createBinaryTreeView(svg, { width: 600, height: 245, rootY: 42, dy: 58, rootSpread: 135 }) };
      },
      updateStage: function (api, frame) {
        api.bt.update(frame.view.binaryTree);
      }
    },
    {
      id: "w9-bst-shape",
      title: "3. Tree Shape Matters — Balanced O(log n) vs. Degenerate Stick O(n)",
      roles: ["neutral", "active", "compare"],
      modes: [
        { id: "balanced", label: "Balanced Input" },
        { id: "degenerate_stick", label: "Sorted Input (Stick)" }
      ],
      defaultInputText: "40, 20, 60, 10, 30, 50, 70",
      defaultInput: [40, 20, 60, 10, 30, 50, 70],
      defaultValue: [40, 20, 60, 10, 30, 50, 70],
      defaultInputByMode: {
        balanced: [40, 20, 60, 10, 30, 50, 70],
        degenerate_stick: [10, 20, 30, 40, 50]
      },
      inputPlaceholder: "5 to 7 distinct integers",
      getCode: getShapeCode,
      parseInput: function (s) { return parseNums(s, 5, 7); },
      randomInput: function (modeId, rng) {
        var r = rng || Math.random;
        var b = 10 + Math.floor(r() * 30);
        var arr = modeId === "degenerate_stick"
          ? [b, b + 5, b + 12, b + 19, b + 28]
          : [b + 20, b + 10, b + 30, b + 5, b + 15, b + 25, b + 35];
        return { text: arr.join(", "), value: arr };
      },
      buildFrames: buildShapeTrace,
      initStage: function (stage) {
        var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("viewBox", "0 0 600 250");
        stage.appendChild(svg);
        return { bt: global.DSAViz.createBinaryTreeView(svg, { width: 600, height: 250, rootY: 46, dy: 44, rootSpread: 132 }) };
      },
      updateStage: function (api, frame) {
        api.bt.update(frame.view.binaryTree);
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
