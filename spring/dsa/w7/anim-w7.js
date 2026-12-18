/* ==========================================================================
   DSA Week 7 — Animations Built on Shared DSAViz Persistent Components
   1. w7-call-stack (factorial & recursive slice sum — stack frames + obj IDs)
   2. w7-recursion-tree (fibonacci & halving depth — recursion tree + call stack)
   3. w7-merge-sort (split slices + merge_lists — tree + stack + arrays)
   4. w7-quicksort (average & sorted worst case — bar chart + in-place stack)
   Every animation checks BOTH top-level vars/aliases AND full call_stack
   frames + object-identity tags against CPython sys.settrace!
   ========================================================================== */
(function (global) {
  "use strict";

  function cloneVal(v) {
    return Array.isArray(v) ? v.slice() : v;
  }

  function cloneObj(o) {
    var out = {};
    Object.keys(o || {}).forEach(function (k) { out[k] = cloneVal(o[k]); });
    return out;
  }

  function cloneStack(stack) {
    return stack.map(function (fr) {
      return {
        scope: fr.scope,
        vars: cloneObj(fr.vars),
        aliases: Object.assign({}, fr.aliases || {}),
        ret: fr.ret,
        objTag: fr.objTag,
        detail: fr.detail,
        role: fr.role
      };
    });
  }

  // Exact mirror of trace_python.py's _snapshot_scopes merging bottom-to-top
  function snapshotFromStack(line, rawStack, caption, counters, view, predict, scopeOverride) {
    var scope = scopeOverride || rawStack[rawStack.length - 1].scope;
    var mergedVars = {};
    var mergedAliases = {};
    var callStack = [];
    rawStack.forEach(function (fr) {
      var fv = cloneObj(fr.vars);
      var fa = Object.assign({}, fr.aliases || {});
      callStack.push({ scope: fr.scope, vars: fv, aliases: fa });
      Object.keys(fv).forEach(function (k) {
        mergedVars[k] = cloneVal(fv[k]);
        if (Object.prototype.hasOwnProperty.call(fa, k)) {
          mergedAliases[k] = fa[k];
        } else {
          delete mergedAliases[k];
        }
      });
    });
    return {
      line: line,
      scope: scope,
      vars: mergedVars,
      aliases: mergedAliases,
      call_stack: callStack,
      counters: counters || {},
      caption: caption,
      predict: predict || null,
      view: view || {}
    };
  }

  function viewCallStackFrom(rawStack, idGen) {
    var tagNum = Object.create(null);
    var nextNum = 1;
    function dispTag(rawId) {
      if (!tagNum[rawId]) tagNum[rawId] = "obj" + (nextNum++);
      return tagNum[rawId];
    }
    return rawStack.map(function (fr, idx) {
      var keys = Object.keys(fr.vars || {});
      var parts = [];
      var firstObj = null;
      keys.forEach(function (k) {
        if (fr.aliases && fr.aliases[k]) {
          var t = dispTag(fr.aliases[k]);
          if (!firstObj) firstObj = k + "=" + t;
          var arr = fr.vars[k];
          parts.push(k + ":[" + (Array.isArray(arr) ? arr.join(",") : arr) + "]");
        } else {
          parts.push(k + "=" + fr.vars[k]);
        }
      });
      var isTop = idx === rawStack.length - 1;
      var detStr = parts.slice(0, 2).join(" ");
      if (detStr.length > 26) detStr = detStr.slice(0, 24) + "..";
      return {
        key: fr.uid || (idx + "_" + fr.scope),
        scope: fr.scope === "<module>" ? "<module>" : fr.scope + "()",
        detail: detStr,
        objTag: fr.objTag || firstObj || "",
        ret: fr.ret != null ? fr.ret : null,
        role: fr.role || (isTop ? "active" : "neutral")
      };
    });
  }

  function parseNums(raw, minLen, maxLen) {
    var nums = String(raw || "")
      .split(",")
      .map(function (s) { return s.trim(); })
      .filter(Boolean)
      .map(Number);
    if (nums.length < (minLen || 1) || nums.length > (maxLen || 6) || nums.some(function (x) { return !Number.isInteger(x); })) {
      return { ok: false, error: "Enter " + (minLen || 1) + " to " + (maxLen || 6) + " integers." };
    }
    return { ok: true, value: nums };
  }

  /* --------------------------------------------------------------------------
     1. w7-call-stack (modes: factorial | sum_slice)
     -------------------------------------------------------------------------- */
  function getCallStackCode(input, mode) {
    if (mode === "sum_slice") {
      var arr = Array.isArray(input) ? input : [12, 18, 25, 30];
      return [
        "def sum_rec(arr):",
        "    if len(arr) == 0:",
        "        return 0",
        "    rest = arr[1:]",
        "    sub = sum_rec(rest)",
        "    return arr[0] + sub",
        "readings = [" + arr.join(", ") + "]",
        "total = sum_rec(readings)",
        "print(total)"
      ];
    }
    var n = Number(input) || 4;
    return [
      "def fact(n):",
      "    if n <= 1:",
      "        return 1",
      "    sub = fact(n - 1)",
      "    return n * sub",
      "ans = fact(" + n + ")",
      "print(ans)"
    ];
  }

  function buildCallStackTrace(input, mode) {
    var steps = [];
    var mod = { uid: "m", scope: "<module>", vars: {}, aliases: {} };
    var stack = [mod];
    var uidCounter = 1;
    var objCounter = 1;
    var maxDepth = 1;
    var calls = 0;

    function pushStep(line, caption, predict, curArr, arrRole, scopeOverride) {
      if (stack.length > maxDepth) maxDepth = stack.length;
      steps.push(snapshotFromStack(
        line,
        stack,
        caption,
        { Depth: stack.length, MaxDepth: maxDepth, Calls: calls },
        { stack: viewCallStackFrom(stack), arr: curArr ? curArr.slice() : null, arrRole: arrRole || "active" },
        predict,
        scopeOverride
      ));
    }

    if (mode === "sum_slice") {
      var orig = Array.isArray(input) ? input.slice(0, 5) : [12, 18, 25, 30];
      pushStep(1, "Line 1 defines recursive function sum_rec(arr).", null, null);
      mod.vars.readings = orig.slice();
      var rootId = "o" + (objCounter++);
      mod.aliases.readings = rootId;
      pushStep(7, "Line 7 creates readings = [" + orig.join(", ") + "] (" + rootId + ").", null, orig);

      function runSum(arrVal, objId, firstCall) {
        var callerScope = stack[stack.length - 1].scope;
        calls += 1;
        var fr = { uid: "f" + (uidCounter++), scope: "sum_rec", vars: { arr: arrVal.slice() }, aliases: { arr: objId } };
        stack.push(fr);
        pushStep(calls === 1 ? 8 : 5, (calls === 1 ? "Line 8" : "Line 5") + " pushes frame sum_rec([" + arrVal.join(", ") + "]) onto the LIFO call stack.", null, arrVal, "active", callerScope);

        var isEmpty = arrVal.length === 0;
        var pred = firstCall && arrVal.length > 0 ? {
          prompt: "arr = [" + arrVal.join(", ") + "]. Does Line 2 take the base case or slice arr[1:]?",
          options: ["Slice rest = arr[1:] (allocates a smaller copy)", "Hit base case right away and return 0"],
          answer: 0,
          explain: "len(arr) is " + arrVal.length + " != 0, so it slices rest = arr[1:] into a brand-new list copy."
        } : null;
        pushStep(2, "Line 2 checks len(arr) == 0 (" + arrVal.length + " == 0) -> " + (isEmpty ? "True (base case!)." : "False."), pred, arrVal, isEmpty ? "done" : "compare");

        if (isEmpty) {
          fr.ret = "0";
          fr.role = "done";
          pushStep(3, "Line 3 base case returns 0 and prepares to pop top frame.", null, arrVal, "done");
          stack.pop();
          return 0;
        }
        var restArr = arrVal.slice(1);
        var restId = "o" + (objCounter++);
        fr.vars.rest = restArr;
        fr.aliases.rest = restId;
        pushStep(4, "Line 4 allocates rest = arr[1:] = [" + restArr.join(", ") + "] as a NEW list object (" + restId + ").", firstCall ? {
          prompt: "Notice rest = arr[1:]. Does rest alias arr or create a new list object?",
          options: ["Creates a brand-new list object (" + restId + " != " + objId + ")", "Aliases the exact same list object as arr"],
          answer: 0,
          explain: "Remember Week 7 Python box: slicing arr[1:] copies elements into a distinct list object!"
        } : null, restArr, "move");

        var sub = runSum(restArr, restId, false);
        fr.vars.sub = sub;
        fr.ret = String(arrVal[0] + sub);
        fr.role = "done";
        pushStep(6, "Line 6 adds arr[0] (" + arrVal[0] + ") + sub (" + sub + ") = " + (arrVal[0] + sub) + " and pops frame.", null, arrVal, "done");
        stack.pop();
        return arrVal[0] + sub;
      }

      var tot = runSum(orig, rootId, true);
      mod.vars.total = tot;
      pushStep(9, "Line 9 prints total = " + tot + " after all stack frames unwound.", null, orig, "done");
      return steps;
    }

    // factorial mode
    var nStart = Math.max(1, Math.min(6, Number(input) || 4));
    pushStep(1, "Line 1 defines fact(n).");
    function runFact(n) {
      var callerScope = stack[stack.length - 1].scope;
      calls += 1;
      var fr = { uid: "f" + (uidCounter++), scope: "fact", vars: { n: n }, aliases: {} };
      stack.push(fr);
      pushStep(calls === 1 ? 6 : 4, (calls === 1 ? "Line 6" : "Line 4") + " pushes frame fact(n=" + n + ") onto the LIFO call stack.", null, null, null, callerScope);
      var isBase = n <= 1;
      var pred = calls === 2 ? {
        prompt: "Stack now holds 2 active fact() frames. What happens when we hit n <= 1?",
        options: ["Base case returns 1 and frames unwind LIFO (top pops first)", "Bottom frame fact(" + nStart + ") returns first"],
        answer: 0,
        explain: "The most recent frame (base case) returns 1 first, allowing callers below to resume one by one."
      } : null;
      pushStep(2, "Line 2 tests n <= 1 (" + n + " <= 1) -> " + (isBase ? "True (base case!)." : "False."), pred);
      if (isBase) {
        fr.ret = "1";
        fr.role = "done";
        pushStep(3, "Line 3 returns 1 from base case fact(" + n + ").");
        stack.pop();
        return 1;
      }
      var sub = runFact(n - 1);
      fr.vars.sub = sub;
      fr.ret = String(n * sub);
      fr.role = "done";
      pushStep(5, "Line 5 resumes fact(" + n + "): " + n + " * " + sub + " = " + (n * sub) + ", returning up the stack.");
      stack.pop();
      return n * sub;
    }
    var finalAns = runFact(nStart);
    mod.vars.ans = finalAns;
    pushStep(7, "Line 7 prints ans = " + finalAns + ".");
    return steps;
  }

  /* --------------------------------------------------------------------------
     2. w7-recursion-tree (modes: fib | divide_count)
     -------------------------------------------------------------------------- */
  function getTreeCode(input, mode) {
    var n = Math.max(1, Math.min(mode === "divide_count" ? 16 : 4, Number(input) || (mode === "divide_count" ? 8 : 4)));
    if (mode === "divide_count") {
      return [
        "def work_depth(n):",
        "    if n <= 1:",
        "        return 1",
        "    sub = work_depth(n // 2)",
        "    return n + sub",
        "ops = work_depth(" + n + ")",
        "print(ops)"
      ];
    }
    return [
      "def fib(n):",
      "    if n <= 1:",
      "        return n",
      "    left = fib(n - 1)",
      "    right = fib(n - 2)",
      "    ans = left + right",
      "    return ans",
      "res = fib(" + n + ")",
      "print(res)"
    ];
  }

  function buildTreeTrace(input, mode) {
    var steps = [];
    var mod = { uid: "m", scope: "<module>", vars: {}, aliases: {} };
    var stack = [mod];
    var uidCounter = 1;
    var treeNodes = [];
    var calls = 0;

    function cloneTree(activeId) {
      return treeNodes.map(function (tn) {
        return {
          id: tn.id,
          parentId: tn.parentId,
          x: tn.x,
          y: tn.y,
          rx: tn.rx || 22,
          ry: tn.ry || 13,
          label: tn.label,
          sublabel: tn.sublabel,
          role: tn.id === activeId ? "active" : tn.role
        };
      });
    }

    function pushStep(line, caption, activeTreeId, predict, scopeOverride) {
      steps.push(snapshotFromStack(
        line,
        stack,
        caption,
        { Calls: calls, Depth: stack.length },
        { tree: { nodes: cloneTree(activeTreeId) }, stack: viewCallStackFrom(stack) },
        predict,
        scopeOverride
      ));
    }

    if (mode === "divide_count") {
      var nDiv = Math.max(2, Math.min(16, Number(input) || 8));
      pushStep(1, "Line 1 defines halving recursion work_depth(n).", null);

      function runDiv(v, pid, depth) {
        var callerScope = stack[stack.length - 1].scope;
        calls += 1;
        var tid = "t" + calls;
        var tObj = { id: tid, parentId: pid, x: 185, y: 26 + depth * 42, rx: 40, ry: 13, label: "work(" + v + ")", sublabel: "", role: "active" };
        treeNodes.push(tObj);
        var fr = { uid: "d" + (uidCounter++), scope: "work_depth", vars: { n: v }, aliases: {} };
        stack.push(fr);
        pushStep(calls === 1 ? 6 : 4, (calls === 1 ? "Line 6" : "Line 4") + " calls work_depth(" + v + ") at tree level " + depth + ".", tid, null, callerScope);

        var base = v <= 1;
        pushStep(2, "Line 2 checks n <= 1 (" + v + " <= 1) -> " + (base ? "True (leaf!)." : "False (halves n // 2)."), tid, calls === 1 ? {
          prompt: "Each recursive step halves n with n // 2. How deep does this tree grow?",
          options: ["Logarithmic depth O(log n) — single chain down to 1", "Exponential branching O(2ⁿ)"],
          answer: 0,
          explain: "Only ONE recursive call per frame cuts n in half, so tree height is floor(log2(n)) + 1."
        } : null);
        if (base) {
          fr.ret = "1";
          fr.role = "done";
          tObj.sublabel = "-> 1";
          tObj.role = "done";
          pushStep(3, "Line 3 returns 1 from leaf node work(" + v + ").", tid);
          stack.pop();
          return 1;
        }
        var sub = runDiv(Math.floor(v / 2), tid, depth + 1);
        fr.vars.sub = sub;
        var val = v + sub;
        fr.ret = String(val);
        fr.role = "done";
        tObj.sublabel = "-> " + val;
        tObj.role = "done";
        pushStep(5, "Line 5 adds " + v + " + " + sub + " = " + val + ".", tid);
        stack.pop();
        return val;
      }

      var opsRes = runDiv(nDiv, null, 0);
      mod.vars.ops = opsRes;
      pushStep(7, "Line 7 prints ops = " + opsRes + ".", null);
      return steps;
    }

    // fib mode
    var nFib = Math.max(2, Math.min(4, Number(input) || 4));
    pushStep(1, "Line 1 defines branching recursion fib(n).", null);
    var layoutIdx = 0;

    function runFib(n, pid, depth, cx, spread, callLine) {
      var callerScope = stack[stack.length - 1].scope;
      calls += 1;
      var tid = "f" + calls;
      var seenCount = treeNodes.filter(function (x) { return x.nVal === n; }).length;
      var tObj = {
        id: tid,
        parentId: pid,
        nVal: n,
        x: cx,
        y: 26 + depth * 42,
        rx: 25,
        ry: 12,
        label: "fib(" + n + ")",
        sublabel: seenCount > 0 ? "repeat!" : "",
        role: seenCount > 0 ? "compare" : "active"
      };
      treeNodes.push(tObj);
      var fr = { uid: "fb" + (uidCounter++), scope: "fib", vars: { n: n }, aliases: {} };
      stack.push(fr);
      layoutIdx += 1;

      var dupPred = (nFib >= 3 && n === 2 && seenCount === 1) ? {
        prompt: "Look at fib(2) lighting up again! What does repeating subtrees mean for runtime?",
        options: ["Branching into 2 calls without caching grows exponentially (~O(2ⁿ))", "It still runs in O(n) steps"],
        answer: 0,
        explain: "fib(n - 1) and fib(n - 2) recompute identical subtrees over and over unless cached."
      } : null;

      pushStep(callLine, "Line " + callLine + " opens tree node fib(" + n + ")" + (seenCount > 0 ? " (recomputed subproblem!)" : "."), tid, dupPred, callerScope);
      var isBase = n <= 1;
      pushStep(2, "Line 2 tests n <= 1 (" + n + " <= 1) -> " + (isBase ? "True." : "False."), tid);
      if (isBase) {
        fr.ret = String(n);
        fr.role = "done";
        tObj.sublabel = "-> " + n;
        tObj.role = "done";
        pushStep(3, "Line 3 returns base case " + n + ".", tid);
        stack.pop();
        return n;
      }
      var lVal = runFib(n - 1, tid, depth + 1, cx - spread, Math.max(28, spread * 0.52), 4);
      fr.vars.left = lVal;
      var rVal = runFib(n - 2, tid, depth + 1, cx + spread, Math.max(28, spread * 0.52), 5);
      fr.vars.right = rVal;
      var ans = lVal + rVal;
      fr.vars.ans = ans;
      pushStep(6, "Line 6 combines left (" + lVal + ") + right (" + rVal + ") = " + ans + ".", tid);
      fr.ret = String(ans);
      fr.role = "done";
      tObj.sublabel = "-> " + ans;
      tObj.role = "done";
      pushStep(7, "Line 7 returns ans = " + ans + " from fib(" + n + ").", tid);
      stack.pop();
      return ans;
    }

    var fibRes = runFib(nFib, null, 0, 190, nFib >= 4 ? 86 : 68, 8);
    mod.vars.res = fibRes;
    pushStep(9, "Line 9 prints res = " + fibRes + " after " + calls + " recursive calls!", null);
    return steps;
  }

  /* --------------------------------------------------------------------------
     3. w7-merge-sort (split slices + merge_lists)
     -------------------------------------------------------------------------- */
  function getMergeCode(arr) {
    var vals = Array.isArray(arr) ? arr : [38, 14, 52, 19];
    return [
      "def merge_lists(left, right):",
      "    out = []",
      "    i = 0",
      "    j = 0",
      "    while i < len(left) and j < len(right):",
      "        if left[i] <= right[j]:",
      "            out.append(left[i])",
      "            i = i + 1",
      "        else:",
      "            out.append(right[j])",
      "            j = j + 1",
      "    while i < len(left):",
      "        out.append(left[i])",
      "        i = i + 1",
      "    while j < len(right):",
      "        out.append(right[j])",
      "        j = j + 1",
      "    return out",
      "def merge_sort(arr):",
      "    if len(arr) <= 1:",
      "        return arr",
      "    mid = len(arr) // 2",
      "    left_half = arr[:mid]",
      "    right_half = arr[mid:]",
      "    left_s = merge_sort(left_half)",
      "    right_s = merge_sort(right_half)",
      "    merged = merge_lists(left_s, right_s)",
      "    return merged",
      "logs = [" + vals.join(", ") + "]",
      "ordered = merge_sort(logs)",
      "print(ordered)"
    ];
  }

  function buildMergeTrace(origVals) {
    var vals = (Array.isArray(origVals) ? origVals : [38, 14, 52, 19]).slice(0, 5);
    var steps = [];
    var mod = { uid: "m", scope: "<module>", vars: {}, aliases: {} };
    var stack = [mod];
    var uidCounter = 1;
    var objCounter = 1;
    var treeNodes = [];
    var comps = 0;
    var merges = 0;
    var askedTie = false;
    var askedHalve = false;

    function cloneTree(activeId) {
      return treeNodes.map(function (tn) {
        return {
          id: tn.id,
          parentId: tn.parentId,
          x: tn.x,
          y: tn.y,
          rx: tn.rx,
          ry: tn.ry,
          label: tn.label,
          sublabel: tn.sublabel,
          role: tn.id === activeId ? "active" : tn.role
        };
      });
    }

    function pushStep(line, caption, activeTreeId, previewArr, previewRole, predict, scopeOverride) {
      steps.push(snapshotFromStack(
        line,
        stack,
        caption,
        { Comparisons: comps, Merges: merges, Depth: stack.length },
        { tree: { nodes: cloneTree(activeTreeId) }, stack: viewCallStackFrom(stack), arr: previewArr ? previewArr.slice() : null, arrRole: previewRole || "active" },
        predict,
        scopeOverride
      ));
    }

    pushStep(1, "Line 1 defines two-way helper merge_lists(left, right).", null, null);
    pushStep(19, "Line 19 defines recursive divide-and-conquer merge_sort(arr).", null, null);

    var rootId = "o" + (objCounter++);
    mod.vars.logs = vals.slice();
    mod.aliases.logs = rootId;
    pushStep(29, "Line 29 loads sensor timestamp list logs = [" + vals.join(", ") + "] (" + rootId + ").", null, vals, "active");

    function runMergeLists(leftArr, lId, rightArr, rId, treeId) {
      var callerScope = stack[stack.length - 1].scope;
      merges += 1;
      var fr = {
        uid: "ml" + (uidCounter++),
        scope: "merge_lists",
        vars: { left: leftArr.slice(), right: rightArr.slice() },
        aliases: { left: lId, right: rId }
      };
      stack.push(fr);
      pushStep(27, "Line 27 enters merge_lists([" + leftArr.join(", ") + "], [" + rightArr.join(", ") + "]).", treeId, [], "active", null, callerScope);

      var out = [];
      var outId = "o" + (objCounter++);
      fr.vars.out = out;
      fr.aliases.out = outId;
      pushStep(2, "Line 2 allocates new list out = [] (" + outId + ").", treeId, out, "move");
      var i = 0;
      fr.vars.i = i;
      pushStep(3, "Line 3 starts left cursor i = 0.", treeId, out);
      var j = 0;
      fr.vars.j = j;
      pushStep(4, "Line 4 starts right cursor j = 0.", treeId, out);

      while (i < leftArr.length && j < rightArr.length) {
        pushStep(5, "Line 5 loops while i < " + leftArr.length + " and j < " + rightArr.length + " -> True.", treeId, out, "compare");
        comps += 1;
        var takeLeft = leftArr[i] <= rightArr[j];
        var pred = (!askedTie && leftArr.length >= 2) ? (askedTie = true, {
          prompt: "Comparing left[" + i + "]=" + leftArr[i] + " <= right[" + j + "]=" + rightArr[j] + ". Which side gets appended?",
          options: [
            takeLeft ? "left[" + i + "]=" + leftArr[i] + " moves to out first (<= keeps Merge Sort stable!)" : "right[" + j + "]=" + rightArr[j] + " moves to out first",
            takeLeft ? "right[" + j + "]=" + rightArr[j] + " moves to out first" : "left[" + i + "]=" + leftArr[i] + " moves to out first"
          ],
          answer: 0,
          explain: "Using <= picks left[i] when smaller or equal, preserving original equal-key order (stability)."
        }) : null;
        pushStep(6, "Line 6 checks " + leftArr[i] + " <= " + rightArr[j] + " -> " + (takeLeft ? "True" : "False") + ".", treeId, out, "compare", pred);
        if (takeLeft) {
          out.push(leftArr[i]);
          pushStep(7, "Line 7 appends left[" + i + "] = " + leftArr[i] + " -> out = [" + out.join(", ") + "].", treeId, out, "move");
          i = i + 1;
          fr.vars.i = i;
          pushStep(8, "Line 8 advances i = " + i + ".", treeId, out);
        } else {
          out.push(rightArr[j]);
          pushStep(10, "Line 10 appends right[" + j + "] = " + rightArr[j] + " -> out = [" + out.join(", ") + "].", treeId, out, "move");
          j = j + 1;
          fr.vars.j = j;
          pushStep(11, "Line 11 advances j = " + j + ".", treeId, out);
        }
      }
      pushStep(5, "Line 5 while loop stops (one half finished).", treeId, out);

      while (i < leftArr.length) {
        pushStep(12, "Line 12 checks remaining left items (i=" + i + " < " + leftArr.length + ") -> True.", treeId, out);
        out.push(leftArr[i]);
        pushStep(13, "Line 13 appends leftover left[" + i + "] = " + leftArr[i] + ".", treeId, out, "move");
        i = i + 1;
        fr.vars.i = i;
        pushStep(14, "Line 14 advances i = " + i + ".", treeId, out);
      }
      pushStep(12, "Line 12 checks remaining left items -> False.", treeId, out);

      while (j < rightArr.length) {
        pushStep(15, "Line 15 checks remaining right items (j=" + j + " < " + rightArr.length + ") -> True.", treeId, out);
        out.push(rightArr[j]);
        pushStep(16, "Line 16 appends leftover right[" + j + "] = " + rightArr[j] + ".", treeId, out, "move");
        j = j + 1;
        fr.vars.j = j;
        pushStep(17, "Line 17 advances j = " + j + ".", treeId, out);
      }
      pushStep(15, "Line 15 checks remaining right items -> False.", treeId, out);

      fr.ret = "[" + out.join(",") + "]";
      fr.role = "done";
      pushStep(18, "Line 18 returns merged list [" + out.join(", ") + "].", treeId, out, "done");
      stack.pop();
      return { arr: out, id: outId };
    }

    function runMergeSort(arr, arrId, pid, depth, cx, spread, callLine) {
      var callerScope = stack[stack.length - 1].scope;
      var tid = "ms" + (treeNodes.length + 1);
      var lbl = "[" + arr.join(",") + "]";
      var tObj = {
        id: tid,
        parentId: pid,
        x: cx,
        y: 22 + depth * 44,
        rx: Math.max(24, lbl.length * 3.3 + 8),
        ry: 12,
        label: lbl,
        sublabel: "",
        role: "active"
      };
      treeNodes.push(tObj);
      var fr = { uid: "msf" + (uidCounter++), scope: "merge_sort", vars: { arr: arr.slice() }, aliases: { arr: arrId } };
      stack.push(fr);
      pushStep(callLine, "Line " + callLine + " calls merge_sort([" + arr.join(", ") + "]).", tid, arr, "active", null, callerScope);

      var isBase = arr.length <= 1;
      pushStep(20, "Line 20 checks len(arr) <= 1 -> " + (isBase ? "True (base case: 1-element list is already sorted!)." : "False."), tid, arr, isBase ? "done" : "compare");
      if (isBase) {
        fr.ret = "[" + arr.join(",") + "]";
        fr.role = "done";
        tObj.role = "done";
        tObj.sublabel = "base";
        pushStep(21, "Line 21 returns [" + arr.join(", ") + "].", tid, arr, "done");
        stack.pop();
        return { arr: arr.slice(), id: arrId };
      }

      var mid = Math.floor(arr.length / 2);
      fr.vars.mid = mid;
      pushStep(22, "Line 22 computes midpoint mid = " + mid + ".", tid, arr, "pivot", !askedHalve ? (askedHalve = true, {
        prompt: "Why does Merge Sort ALWAYS achieve O(n log n) even in the worst case?",
        options: [
          "mid = len // 2 always guarantees balanced halves (log₂ n levels × O(n) merge work)",
          "Because slicing runs in O(1) without copying elements"
        ],
        answer: 0,
        explain: "Cutting cleanly at mid gives log₂ n levels on ANY input order, and each level merges in O(n) total."
      }) : null);

      var lh = arr.slice(0, mid);
      var lhId = "o" + (objCounter++);
      fr.vars.left_half = lh;
      fr.aliases.left_half = lhId;
      pushStep(23, "Line 23 creates left_half = arr[:mid] = [" + lh.join(", ") + "] (" + lhId + ").", tid, lh, "move");

      var rh = arr.slice(mid);
      var rhId = "o" + (objCounter++);
      fr.vars.right_half = rh;
      fr.aliases.right_half = rhId;
      pushStep(24, "Line 24 creates right_half = arr[mid:] = [" + rh.join(", ") + "] (" + rhId + ").", tid, rh, "move");

      var ls = runMergeSort(lh, lhId, tid, depth + 1, cx - spread, Math.max(42, spread * 0.54), 25);
      fr.vars.left_s = ls.arr.slice();
      fr.aliases.left_s = ls.id;

      var rs = runMergeSort(rh, rhId, tid, depth + 1, cx + spread, Math.max(42, spread * 0.54), 26);
      fr.vars.right_s = rs.arr.slice();
      fr.aliases.right_s = rs.id;

      var mRes = runMergeLists(ls.arr, ls.id, rs.arr, rs.id, tid);
      fr.vars.merged = mRes.arr.slice();
      fr.aliases.merged = mRes.id;
      fr.ret = "[" + mRes.arr.join(",") + "]";
      fr.role = "done";
      tObj.sublabel = "[" + mRes.arr.join(",") + "]";
      tObj.role = "done";
      pushStep(28, "Line 28 returns sorted sublist [" + mRes.arr.join(", ") + "] from merge_sort.", tid, mRes.arr, "done");
      stack.pop();
      return mRes;
    }

    var sortedRes = runMergeSort(vals, rootId, null, 0, 195, 92, 30);
    mod.vars.ordered = sortedRes.arr.slice();
    mod.aliases.ordered = sortedRes.id;
    pushStep(31, "Line 31 prints ordered = [" + sortedRes.arr.join(", ") + "] in O(n log n)!", null, sortedRes.arr, "done");
    return steps;
  }

  /* --------------------------------------------------------------------------
     4. w7-quicksort (modes: average | worst_sorted — shared obj1 across ALL frames)
     -------------------------------------------------------------------------- */
  function getQuicksortCode(arr) {
    var vals = Array.isArray(arr) ? arr : [29, 14, 48, 11, 22];
    return [
      "def partition(a, low, high):",
      "    pivot = a[high]",
      "    i = low - 1",
      "    for j in range(low, high):",
      "        if a[j] <= pivot:",
      "            i = i + 1",
      "            t = a[i]",
      "            a[i] = a[j]",
      "            a[j] = t",
      "    t = a[i + 1]",
      "    a[i + 1] = a[high]",
      "    a[high] = t",
      "    return i + 1",
      "def quick_sort(a, low, high):",
      "    if low < high:",
      "        p = partition(a, low, high)",
      "        quick_sort(a, low, p - 1)",
      "        quick_sort(a, p + 1, high)",
      "vals = [" + vals.join(", ") + "]",
      "quick_sort(vals, 0, len(vals) - 1)",
      "print(vals)"
    ];
  }

  function buildQuicksortTrace(origVals, mode) {
    var vals = (mode === "worst_sorted" && !Array.isArray(origVals))
      ? [10, 20, 30, 40, 50]
      : (Array.isArray(origVals) ? origVals.slice(0, 6) : [29, 14, 48, 11, 22]);
    var steps = [];
    var mod = { uid: "m", scope: "<module>", vars: {}, aliases: {} };
    var stack = [mod];
    var uidCounter = 1;
    var sharedId = "obj1";
    var comps = 0;
    var swaps = 0;
    var maxDepth = 1;
    var askedPivot = false;

    function pushStep(line, caption, barState, predict, scopeOverride) {
      if (stack.length > maxDepth) maxDepth = stack.length;
      steps.push(snapshotFromStack(
        line,
        stack,
        caption,
        { Comparisons: comps, Swaps: swaps, MaxDepth: maxDepth },
        { arr: vals.slice(), bar: barState || {}, stack: viewCallStackFrom(stack) },
        predict,
        scopeOverride
      ));
    }

    pushStep(1, "Line 1 defines Lomuto partition(a, low, high).", { roles: {}, ptrs: {} });
    pushStep(14, "Line 14 defines in-place quick_sort(a, low, high).", { roles: {}, ptrs: {} });
    mod.vars.vals = vals;
    mod.aliases.vals = sharedId;
    pushStep(19, "Line 19 creates vals = [" + vals.join(", ") + "] (" + sharedId + "). ALL frames will alias this same list!", { roles: {}, ptrs: {} });

    var locked = {};
    function makeBar(low, high, ptrs, extraRoles) {
      var roles = {};
      for (var k = 0; k < vals.length; k++) {
        if (locked[k]) roles[k] = "done";
        else if (k < low || k > high) roles[k] = "neutral";
        else roles[k] = "active";
      }
      if (low <= high && high < vals.length) roles[high] = "pivot";
      Object.keys(extraRoles || {}).forEach(function (idx) { roles[idx] = extraRoles[idx]; });
      return { roles: roles, ptrs: ptrs || {} };
    }

    function runPartition(low, high) {
      var callerScope = stack[stack.length - 1].scope;
      var fr = { uid: "pt" + (uidCounter++), scope: "partition", vars: { a: vals, low: low, high: high }, aliases: { a: sharedId } };
      stack.push(fr);
      pushStep(16, "Line 16 calls partition(a, " + low + ", " + high + ") sharing the SAME list (" + sharedId + ")!", makeBar(low, high, { low: low, high: high }), null, callerScope);

      var pivot = vals[high];
      fr.vars.pivot = pivot;
      pushStep(2, "Line 2 picks pivot = a[" + high + "] = " + pivot + ".", makeBar(low, high, { pivot: high }), !askedPivot ? (askedPivot = true, {
        prompt: mode === "worst_sorted"
          ? "Input is already sorted and pivot = " + pivot + " is the largest item! What happens to split sizes?"
          : "All recursive frames share vals via obj1. If a[" + low + "] <= pivot (" + pivot + "), what does partition do?",
        options: mode === "worst_sorted"
          ? ["Splits into (" + (high - low) + " items) and (0 items) -> degrades toward O(n²)!", "Splits cleanly in half -> O(n log n)"]
          : ["Advances boundary i and swaps a[" + low + "] to the left side", "Creates a brand-new slice copy like merge_sort"],
        answer: 0,
        explain: mode === "worst_sorted"
          ? "When a[high] is always the maximum or minimum, one side is empty on every level -> O(n²) comparisons and O(n) stack frames!"
          : "Lomuto partition swaps <= pivot elements toward the front boundary i+1 in place on obj1."
      }) : null);

      var i = low - 1;
      fr.vars.i = i;
      pushStep(3, "Line 3 initializes small-item boundary i = " + i + ".", makeBar(low, high, i >= 0 ? { i: i, pivot: high } : { pivot: high }));

      for (var j = low; j < high; j++) {
        fr.vars.j = j;
        var ptrObj = { j: j, pivot: high };
        if (i >= 0) ptrObj.i = i;
        pushStep(4, "Line 4 scans index j = " + j + " (value " + vals[j] + ").", makeBar(low, high, ptrObj, { [j]: "compare" }));
        comps += 1;
        var le = vals[j] <= pivot;
        pushStep(5, "Line 5 tests a[" + j + "] (" + vals[j] + ") <= pivot (" + pivot + ") -> " + (le ? "True" : "False") + ".", makeBar(low, high, ptrObj, { [j]: "compare" }));
        if (le) {
          i = i + 1;
          fr.vars.i = i;
          ptrObj.i = i;
          pushStep(6, "Line 6 advances boundary i = " + i + ".", makeBar(low, high, ptrObj, { [i]: "move", [j]: "move" }));
          var t = vals[i];
          fr.vars.t = t;
          pushStep(7, "Line 7 saves t = a[" + i + "] (" + t + ").", makeBar(low, high, ptrObj, { [i]: "move", [j]: "move" }));
          vals[i] = vals[j];
          pushStep(8, "Line 8 writes a[" + i + "] = a[" + j + "] (" + vals[j] + ").", makeBar(low, high, ptrObj, { [i]: "move", [j]: "move" }));
          vals[j] = t;
          swaps += 1;
          pushStep(9, "Line 9 completes swap: a[" + j + "] = " + t + ".", makeBar(low, high, ptrObj, { [i]: "move", [j]: "move" }));
        }
      }
      pushStep(4, "Line 4 loop ends after scanning j < " + high + ".", makeBar(low, high, { pivot: high }));

      var t2 = vals[i + 1];
      fr.vars.t = t2;
      pushStep(10, "Line 10 saves t = a[" + (i + 1) + "] (" + t2 + ") to place pivot.", makeBar(low, high, { pivot: high }, { [i + 1]: "move", [high]: "move" }));
      vals[i + 1] = vals[high];
      pushStep(11, "Line 11 moves pivot " + vals[high] + " into final slot " + (i + 1) + ".", makeBar(low, high, { p: i + 1 }, { [i + 1]: "move", [high]: "move" }));
      vals[high] = t2;
      swaps += 1;
      pushStep(12, "Line 12 places " + t2 + " at index " + high + ".", makeBar(low, high, { p: i + 1 }, { [i + 1]: "pivot", [high]: "move" }));
      locked[i + 1] = true;
      fr.ret = String(i + 1);
      fr.role = "done";
      pushStep(13, "Line 13 returns final pivot index p = " + (i + 1) + " (pivot " + vals[i + 1] + " is permanently sorted!).", makeBar(low, high, { p: i + 1 }));
      stack.pop();
      return i + 1;
    }

    function runQS(low, high, callLine) {
      var callerScope = stack[stack.length - 1].scope;
      var fr = { uid: "qs" + (uidCounter++), scope: "quick_sort", vars: { a: vals, low: low, high: high }, aliases: { a: sharedId } };
      stack.push(fr);
      pushStep(callLine, "Line " + callLine + " opens quick_sort(a, " + low + ", " + high + ") aliasing " + sharedId + ".", makeBar(low, high, low <= high ? { low: low, high: high } : {}), null, callerScope);
      var go = low < high;
      pushStep(15, "Line 15 tests low < high (" + low + " < " + high + ") -> " + (go ? "True." : "False (base case!)."), makeBar(low, high, {}));
      if (go) {
        var p = runPartition(low, high);
        fr.vars.p = p;
        runQS(low, p - 1, 17);
        runQS(p + 1, high, 18);
      } else if (low === high && low >= 0 && low < vals.length) {
        locked[low] = true;
      }
      stack.pop();
    }

    runQS(0, vals.length - 1, 20);
    for (var z = 0; z < vals.length; z++) locked[z] = true;
    pushStep(21, "Line 21 prints sorted vals = [" + vals.join(", ") + "] in place!", makeBar(0, vals.length - 1, {}));
    return steps;
  }

  var ANIMS = [
    {
      id: "w7-call-stack",
      title: "1. The Call Stack — LIFO Frames, Base Cases & Slice Copies",
      roles: ["neutral", "active", "compare", "move", "done"],
      checkCallStack: true,
      modes: [
        { id: "factorial", label: "Factorial (LIFO Frames)" },
        { id: "sum_slice", label: "Slice Recursion (New List Objects)" }
      ],
      defaultInputByMode: { factorial: 4, sum_slice: [12, 18, 25, 30] },
      defaultInputText: "4",
      defaultInput: 4,
      defaultValue: 4,
      inputPlaceholder: "Integer 2–5 (or list for Slice mode)",
      getCode: getCallStackCode,
      parseInput: function (s, mode) {
        if (mode === "sum_slice") return parseNums(s, 2, 5);
        var n = Number(String(s || "").trim());
        if (!Number.isInteger(n) || n < 1 || n > 6) return { ok: false, error: "Enter an integer between 1 and 6." };
        return { ok: true, value: n };
      },
      randomInput: function (mode, rng) {
        var r = rng || Math.random;
        if (mode === "sum_slice") {
          var len = 2 + Math.floor(r() * 3);
          var arr = [];
          for (var i = 0; i < len; i++) arr.push(10 + Math.floor(r() * 30));
          return { text: arr.join(", "), value: arr };
        }
        var n = 2 + Math.floor(r() * 4);
        return { text: String(n), value: n };
      },
      buildFrames: buildCallStackTrace,
      initStage: function (stage) {
        var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("viewBox", "0 0 600 240");
        stage.appendChild(svg);
        return {
          cs: global.DSAViz.createCallStackView(svg, { x: 24, bottomY: 224, width: 280, frameH: 32, gap: 5 }),
          arr: global.DSAViz.createArrayStrip(svg, { x: 330, y: 66, width: 244, cellH: 40, showIndices: true })
        };
      },
      updateStage: function (api, frame) {
        var v = frame.view || {};
        api.cs.update(v.stack || []);
        if (v.arr) {
          var roles = {};
          for (var k = 0; k < v.arr.length; k++) roles[k] = v.arrRole || "active";
          api.arr.update(v.arr, { roles: roles, pointers: {} });
        } else {
          api.arr.update([], { roles: {}, pointers: {} });
        }
      }
    },
    {
      id: "w7-recursion-tree",
      title: "2. Recursion Tree — Branching O(2ⁿ) vs. Halving O(log n)",
      roles: ["neutral", "active", "compare", "done"],
      checkCallStack: true,
      modes: [
        { id: "fib", label: "Fibonacci Tree O(2ⁿ)" },
        { id: "divide_count", label: "Halving Chain O(log n)" }
      ],
      defaultInputByMode: { fib: 4, divide_count: 8 },
      defaultInputText: "4",
      defaultInput: 4,
      defaultValue: 4,
      inputPlaceholder: "fib n (2–4) or divide_count n (2–16)",
      getCode: getTreeCode,
      parseInput: function (s, mode) {
        var n = Number(String(s || "").trim());
        var maxV = mode === "divide_count" ? 16 : 4;
        if (!Number.isInteger(n) || n < 2 || n > maxV) return { ok: false, error: "Enter an integer between 2 and " + maxV + "." };
        return { ok: true, value: n };
      },
      randomInput: function (mode, rng) {
        var r = rng || Math.random;
        var v = mode === "divide_count" ? (3 + Math.floor(r() * 10)) : (2 + Math.floor(r() * 3));
        return { text: String(v), value: v };
      },
      buildFrames: buildTreeTrace,
      initStage: function (stage) {
        var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("viewBox", "0 0 640 245");
        stage.appendChild(svg);
        return {
          tree: global.DSAViz.createTreeView(svg, { rx: 24, ry: 12 }),
          cs: global.DSAViz.createCallStackView(svg, { x: 400, bottomY: 228, width: 224, frameH: 30, gap: 4 })
        };
      },
      updateStage: function (api, frame) {
        var v = frame.view || {};
        api.tree.update(v.tree || { nodes: [] });
        api.cs.update(v.stack || []);
      }
    },
    {
      id: "w7-merge-sort",
      title: "3. Merge Sort — Divide Tree, Slices & Stable Two-Way Merge",
      roles: ["neutral", "active", "compare", "pivot", "move", "done"],
      checkCallStack: true,
      defaultInputText: "38, 14, 52, 19",
      defaultInput: [38, 14, 52, 19],
      defaultValue: [38, 14, 52, 19],
      inputPlaceholder: "3 to 5 integers",
      getCode: getMergeCode,
      parseInput: function (s) { return parseNums(s, 3, 5); },
      randomInput: function (_m, rng) {
        var r = rng || Math.random;
        var len = 3 + Math.floor(r() * 3);
        var arr = [];
        for (var i = 0; i < len; i++) arr.push(10 + Math.floor(r() * 60));
        return { text: arr.join(", "), value: arr };
      },
      buildFrames: buildMergeTrace,
      initStage: function (stage) {
        var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("viewBox", "0 0 650 265");
        stage.appendChild(svg);
        return {
          tree: global.DSAViz.createTreeView(svg, { rx: 28, ry: 12 }),
          cs: global.DSAViz.createCallStackView(svg, { x: 416, bottomY: 196, width: 220, frameH: 26, gap: 4 }),
          arr: global.DSAViz.createArrayStrip(svg, { x: 20, y: 205, width: 380, cellH: 34, showIndices: true })
        };
      },
      updateStage: function (api, frame) {
        var v = frame.view || {};
        api.tree.update(v.tree || { nodes: [] });
        api.cs.update(v.stack || []);
        var curArr = v.arr || [];
        var roles = {};
        for (var i = 0; i < curArr.length; i++) roles[i] = v.arrRole || "active";
        api.arr.update(curArr, { roles: roles, pointers: {} });
      }
    },
    {
      id: "w7-quicksort",
      title: "4. Quicksort — Lomuto Partition Zoom & In-Place Shared List",
      roles: ["neutral", "active", "compare", "pivot", "move", "done"],
      checkCallStack: true,
      modes: [
        { id: "average", label: "Typical Unsorted Input" },
        { id: "worst_sorted", label: "Sorted Worst Case O(n²)" }
      ],
      defaultInputByMode: { average: [29, 14, 48, 11, 22], worst_sorted: [10, 20, 30, 40, 50] },
      defaultInputText: "29, 14, 48, 11, 22",
      defaultInput: [29, 14, 48, 11, 22],
      defaultValue: [29, 14, 48, 11, 22],
      inputPlaceholder: "4 to 6 integers",
      getCode: getQuicksortCode,
      parseInput: function (s) { return parseNums(s, 4, 6); },
      randomInput: function (mode, rng) {
        var r = rng || Math.random;
        var len = 4 + Math.floor(r() * 2);
        var arr = [];
        for (var i = 0; i < len; i++) arr.push(10 + Math.floor(r() * 50));
        if (mode === "worst_sorted") arr.sort(function (a, b) { return a - b; });
        return { text: arr.join(", "), value: arr };
      },
      buildFrames: buildQuicksortTrace,
      initStage: function (stage) {
        var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("viewBox", "0 0 650 245");
        stage.appendChild(svg);
        return {
          bars: global.DSAViz.createBarChart(svg, { x: 20, y: 26, width: 380, height: 155 }),
          cs: global.DSAViz.createCallStackView(svg, { x: 416, bottomY: 226, width: 220, frameH: 28, gap: 4 })
        };
      },
      updateStage: function (api, frame) {
        var v = frame.view || {};
        api.bars.update(v.arr || [], v.bar || {});
        api.cs.update(v.stack || []);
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
