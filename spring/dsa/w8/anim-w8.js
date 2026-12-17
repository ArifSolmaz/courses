/* ==========================================================================
   DSA Week 8 — Hash Tables Animations (Built on DSAViz Persistent Components)
   1. w8-chaining (modes: insert_search | delete_chain)
   2. w8-linear-probing (modes: insert | search — NO tombstones!)
   3. w8-rehash (load factor > 0.7 -> resize & rehash)
   4. w8-can-dict (CAN-bus handler dict, set, & ord() string hashing)
   Every step matches CPython sys.settrace line-for-line (lines, vars, aliases)!
   ========================================================================== */
(function (global) {
  "use strict";

  function cloneBuckets(b) {
    return b.map(function (c) { return c.slice(); });
  }

  function parseNums(raw, minLen, maxLen) {
    var nums = String(raw || "")
      .split(",")
      .map(function (s) { return s.trim(); })
      .filter(Boolean)
      .map(Number);
    if (nums.length < (minLen || 2) || nums.length > (maxLen || 5) || nums.some(function (x) { return !Number.isInteger(x) || x < 0; })) {
      return { ok: false, error: "Enter " + (minLen || 2) + " to " + (maxLen || 5) + " non-negative integers." };
    }
    return { ok: true, value: nums };
  }

  /* --------------------------------------------------------------------------
     1. w8-chaining (insert_search | delete_chain)
     -------------------------------------------------------------------------- */
  function getChainCode(inp, mode) {
    var keys = Array.isArray(inp) ? inp : [Number(inp) || 12, 17, 25, 32];
    if (mode === "delete_chain") {
      var delT = Array.isArray(inp) ? Number(inp[0]) : Number(inp);
      if (!Number.isInteger(delT)) delT = 15;
      return [
        "m = 5",
        "buckets = [[10, 15, 25], [], [22], [], []]",
        "target = " + delT,
        "idx = target % m",
        "chain = buckets[idx]",
        "pos = 0",
        "while pos < len(chain) and chain[pos] != target:",
        "    pos = pos + 1",
        "if pos < len(chain):",
        "    chain.pop(pos)",
        "print(buckets[idx])"
      ];
    }
    return [
      "m = 5",
      "buckets = [[], [], [], [], []]",
      "keys = [" + keys.join(", ") + "]",
      "for k in keys:",
      "    idx = k % m",
      "    buckets[idx].append(k)",
      "target = " + keys[keys.length - 1],
      "h = target % m",
      "found = target in buckets[h]",
      "print(h, found)"
    ];
  }

  function buildChainTrace(origInp, mode) {
    var steps = [];
    if (mode === "delete_chain") {
      var target = Number(Array.isArray(origInp) ? origInp[0] : origInp);
      if (!Number.isInteger(target)) target = 15;
      var mDel = 5;
      var bDel = [[10, 15, 25], [], [22], [], []];
      var bDelIds = ["b0", "b1", "b2", "b3", "b4"];
      var tVal = null;
      var idxVal = null;
      var chainRef = null;
      var posVal = null;
      var opsD = 0;

      var bDelInit = false;
      function snapD(line, caption, bRoles, iRoles, banner, pred) {
        var vars = { m: mDel };
        var aliases = {};
        if (bDelInit) { vars.buckets = cloneBuckets(bDel); aliases.buckets = "htObj"; }
        if (tVal !== null) vars.target = tVal;
        if (idxVal !== null) vars.idx = idxVal;
        if (chainRef !== null) {
          vars.chain = chainRef.slice();
          aliases.chain = bDelIds[idxVal];
        }
        if (posVal !== null) vars.pos = posVal;
        steps.push({
          line: line, scope: "<module>", vars: vars, aliases: aliases,
          counters: { Steps: opsD }, caption: caption, predict: pred || null,
          view: { mode: "chaining", buckets: cloneBuckets(bDel), bucketRoles: bRoles || {}, itemRoles: iRoles || {}, hashBanner: banner || "" }
        });
      }

      snapD(1, "Line 1 sets bucket count m = 5.");
      bDelInit = true;
      snapD(2, "Line 2 initializes 5 chained buckets (bucket 0 holds [10, 15, 25]).");
      tVal = target;
      snapD(3, "Line 3 picks target key " + target + " to delete.");
      idxVal = ((target % mDel) + mDel) % mDel;
      opsD += 1;
      snapD(4, "Line 4 hashes " + target + " % 5 = bucket [" + idxVal + "].", { [idxVal]: "active" }, {}, "hash(" + target + ") % 5 = " + idxVal);
      chainRef = bDel[idxVal];
      snapD(5, "Line 5 sets chain = buckets[" + idxVal + "] (aliasing bucket [" + idxVal + "]'s list!).", { [idxVal]: "active" }, {}, "chain = buckets[" + idxVal + "]");
      posVal = 0;
      snapD(6, "Line 6 starts chain cursor pos = 0.", { [idxVal]: "active" });

      while (posVal < chainRef.length && chainRef[posVal] !== target) {
        opsD += 1;
        snapD(7, "Line 7 checks chain[" + posVal + "] (" + chainRef[posVal] + ") != " + target + " -> True; keep walking.", { [idxVal]: "compare" }, { [idxVal + ":" + posVal]: "compare" });
        posVal = posVal + 1;
        snapD(8, "Line 8 advances pos = " + posVal + ".", { [idxVal]: "active" });
      }
      opsD += 1;
      snapD(7, "Line 7 loop ends at pos = " + posVal + " (" + (posVal < chainRef.length ? "matched " + target + "!" : "end of chain (not found)") + ").", { [idxVal]: posVal < chainRef.length ? "done" : "neutral" }, posVal < chainRef.length ? { [idxVal + ":" + posVal]: "done" } : {});

      var canPop = posVal < chainRef.length;
      snapD(9, "Line 9 checks pos < len(chain) -> " + (canPop ? "True (remove only from this chain!)." : "False (nothing to pop)."), { [idxVal]: canPop ? "move" : "neutral" }, null, "", canPop ? {
        prompt: "Why does deleting " + target + " from chain NOT shift or break other buckets?",
        options: ["Chaining keeps each bucket independent, so .pop(pos) edits only bucket [" + idxVal + "]", "Because hash tables must rehash every deletion"],
        answer: 0,
        explain: "Unlike linear probing, chaining isolates deletions strictly inside bucket [" + idxVal + "] with no tombstone needed."
      } : null);
      if (canPop) {
        chainRef.pop ? chainRef.splice(posVal, 1) : chainRef.splice(posVal, 1);
        opsD += 1;
        snapD(10, "Line 10 pops index " + posVal + " -> buckets[" + idxVal + "] is now [" + chainRef.join(", ") + "].", { [idxVal]: "done" });
      }
      snapD(11, "Line 11 prints remaining chain: [" + chainRef.join(", ") + "].", { [idxVal]: "done" });
      return steps;
    }

    // insert_search mode
    var keys = (Array.isArray(origInp) ? origInp : [12, 17, 25, 32]).slice(0, 5);
    var m = 5;
    var buckets = [[], [], [], [], []];
    var keysInit = null;
    var kVal = null;
    var idx = null;
    var targetVal = null;
    var hVal = null;
    var foundVal = null;
    var ops = 0;

    var bucketsInit = false;
    function snap(line, caption, bRoles, iRoles, banner, pred) {
      var vars = { m: m };
      var aliases = {};
      if (bucketsInit) { vars.buckets = cloneBuckets(buckets); aliases.buckets = "htObj"; }
      if (keysInit !== null) { vars.keys = keysInit.slice(); aliases.keys = "keysObj"; }
      if (kVal !== null) vars.k = kVal;
      if (idx !== null) vars.idx = idx;
      if (targetVal !== null) vars.target = targetVal;
      if (hVal !== null) vars.h = hVal;
      if (foundVal !== null) vars.found = foundVal;
      steps.push({
        line: line, scope: "<module>", vars: vars, aliases: aliases,
        counters: { Inserts: buckets.reduce(function (a, c) { return a + c.length; }, 0), Steps: ops },
        caption: caption, predict: pred || null,
        view: { mode: "chaining", buckets: cloneBuckets(buckets), bucketRoles: bRoles || {}, itemRoles: iRoles || {}, hashBanner: banner || "" }
      });
    }

    snap(1, "Line 1 sets table bucket count m = 5.");
    bucketsInit = true;
    snap(2, "Line 2 allocates 5 empty bucket lists.");
    keysInit = keys.slice();
    snap(3, "Line 3 stores incoming CAN IDs keys = [" + keys.join(", ") + "].");

    for (var i = 0; i < keys.length; i++) {
      kVal = keys[i];
      snap(4, "Line 4 selects next key k = " + kVal + ".");
      idx = kVal % m;
      ops += 1;
      var collide = buckets[idx].length > 0;
      var pred = collide && i === 1 ? {
        prompt: "Bucket [" + idx + "] already holds " + buckets[idx].join(", ") + "! How does chaining handle collision k=" + kVal + "?",
        options: ["Append " + kVal + " onto bucket [" + idx + "]'s chain list", "Overwrite existing keys in bucket [" + idx + "]"],
        answer: 0,
        explain: "Chaining handles collisions by appending to the list/chain inside the same bucket index."
      } : null;
      snap(5, "Line 5 computes idx = " + kVal + " % 5 = " + idx + (collide ? " (collision!)" : "."), { [idx]: collide ? "compare" : "active" }, {}, "hash(" + kVal + ") % 5 = " + idx, pred);
      buckets[idx].push(kVal);
      ops += 1;
      var posLast = buckets[idx].length - 1;
      snap(6, "Line 6 appends " + kVal + " to buckets[" + idx + "] chain.", { [idx]: "done" }, { [idx + ":" + posLast]: "move" }, "placed " + kVal + " -> [" + idx + "]");
    }
    snap(4, "Line 4 finishes inserting all keys.");

    targetVal = keys[keys.length - 1];
    snap(7, "Line 7 picks target = " + targetVal + " to look up.");
    hVal = targetVal % m;
    ops += 1;
    snap(8, "Line 8 computes h = " + targetVal + " % 5 = " + hVal + ".", { [hVal]: "active" }, {}, "search bucket [" + hVal + "]");
    foundVal = buckets[hVal].indexOf(targetVal) !== -1;
    ops += buckets[hVal].length;
    var fIdx = buckets[hVal].indexOf(targetVal);
    snap(9, "Line 9 scans only bucket [" + hVal + "] (" + buckets[hVal].length + " item(s)) -> found = True!", { [hVal]: "done" }, fIdx >= 0 ? { [hVal + ":" + fIdx]: "done" } : {});
    snap(10, "Line 10 prints (" + hVal + ", True). Search inspected just 1 bucket instead of all buckets!", { [hVal]: "done" });
    return steps;
  }

  /* --------------------------------------------------------------------------
     2. w8-linear-probing (insert | search — NO tombstones!)
     -------------------------------------------------------------------------- */
  function getProbeCode(inp, mode) {
    var keys = Array.isArray(inp) ? inp : [14, 21, 9, 28];
    if (mode === "search") {
      var targ = 35;
      return [
        "m = 7",
        "slots = [14, 21, 9, 28, None, None, None]",
        "target = " + targ,
        "idx = target % m",
        "steps = 0",
        "found = False",
        "while slots[idx] is not None and steps < m:",
        "    steps = steps + 1",
        "    if slots[idx] == target:",
        "        found = True",
        "        steps = m",
        "    else:",
        "        idx = (idx + 1) % m",
        "print(found, steps)"
      ];
    }
    return [
      "m = 7",
      "slots = [None, None, None, None, None, None, None]",
      "keys = [" + keys.join(", ") + "]",
      "for k in keys:",
      "    idx = k % m",
      "    while slots[idx] is not None:",
      "        idx = (idx + 1) % m",
      "    slots[idx] = k",
      "print(slots)"
    ];
  }

  function buildProbeTrace(origInp, mode) {
    var steps = [];
    if (mode === "search") {
      var m = 7;
      var slots = [14, 21, 9, 28, null, null, null];
      var target = 35;
      var idx = null;
      var stepsCnt = null;
      var found = null;
      var probes = 0;

      var sInit = false, tSet = false;
      function snapS(line, caption, roles, banner, pred) {
        var vars = { m: m };
        var aliases = {};
        if (sInit) { vars.slots = slots.slice(); aliases.slots = "slotsObj"; }
        if (tSet) vars.target = target;
        if (idx !== null) vars.idx = idx;
        if (stepsCnt !== null) vars.steps = stepsCnt;
        if (found !== null) vars.found = found;
        var ptrs = {};
        if (idx !== null) ptrs.idx = idx;
        steps.push({
          line: line, scope: "<module>", vars: vars, aliases: aliases,
          counters: { Probes: probes }, caption: caption, predict: pred || null,
          view: { mode: "probing", buckets: slots.slice(), bucketRoles: roles || {}, pointers: ptrs, hashBanner: banner || "" }
        });
      }

      snapS(1, "Line 1 sets table capacity m = 7.");
      sInit = true;
      snapS(2, "Line 2 shows existing cluster in slots [0..3], empty None at [4..6].");
      tSet = true;
      snapS(3, "Line 3 searches for missing key target = 35.");
      idx = target % m;
      snapS(4, "Line 4 starts at home bucket idx = 35 % 7 = 0.", { 0: "active" }, "home = 35 % 7 = 0");
      stepsCnt = 0;
      snapS(5, "Line 5 sets probe counter steps = 0.");
      found = false;
      snapS(6, "Line 6 initializes found = False.");

      while (slots[idx] !== null && stepsCnt < m) {
        snapS(7, "Line 7 checks slots[" + idx + "] is not None (" + slots[idx] + ") -> True; probe next.", { [idx]: "compare" });
        stepsCnt = stepsCnt + 1;
        probes += 1;
        snapS(8, "Line 8 increments steps = " + stepsCnt + ".", { [idx]: "compare" });
        var eq = slots[idx] === target;
        var predS = stepsCnt === 4 ? {
          prompt: "Probe idx wrapped/advanced cleanly from 0 -> 1 -> 2 -> 3 -> 4. What happens at empty slot [4]?",
          options: ["Loop stops immediately because linear probing without tombstones proves target is absent!", "Must keep probing all 7 slots anyway"],
          answer: 0,
          explain: "Because an empty None slot would have received any earlier colliding key, hitting None stops unsuccessful search at once."
        } : null;
        snapS(9, "Line 9 compares slots[" + idx + "] (" + slots[idx] + ") == 35 -> False.", { [idx]: "compare" }, "", predS);
        idx = (idx + 1) % m;
        snapS(13, "Line 13 probes idx = (idx + 1) % 7 = " + idx + ".", { [idx]: slots[idx] === null ? "error" : "active" });
      }
      snapS(7, "Line 7 hits slots[" + idx + "] is None! Unsuccessful search stops cleanly.", { [idx]: "done" });
      snapS(14, "Line 14 prints (False, " + stepsCnt + ").", { [idx]: "done" });
      return steps;
    }

    // insert mode
    var keys = (Array.isArray(origInp) ? origInp : [14, 21, 9, 28]).slice(0, 5);
    var mI = 7;
    var slotsI = [null, null, null, null, null, null, null];
    var keysArr = null;
    var kNow = null;
    var idxI = null;
    var totalProbes = 0;

    var slotsIInit = false;
    function snapI(line, caption, roles, banner, pred) {
      var vars = { m: mI };
      var aliases = {};
      if (slotsIInit) { vars.slots = slotsI.slice(); aliases.slots = "slotsObj"; }
      if (keysArr !== null) { vars.keys = keysArr.slice(); aliases.keys = "keysObj"; }
      if (kNow !== null) vars.k = kNow;
      if (idxI !== null) vars.idx = idxI;
      var ptrs = idxI !== null ? { idx: idxI } : {};
      var filled = slotsI.filter(function (x) { return x !== null; }).length;
      steps.push({
        line: line, scope: "<module>", vars: vars, aliases: aliases,
        counters: { Probes: totalProbes, Filled: filled + "/" + mI },
        caption: caption, predict: pred || null,
        view: {
          mode: "probing", buckets: slotsI.slice(), bucketRoles: roles || {}, pointers: ptrs,
          hashBanner: banner || "", alphaRatio: filled / mI, alphaOver: (filled / mI) > 0.7,
          alphaText: "alpha = " + filled + "/" + mI + " (" + (filled / mI).toFixed(2) + ")"
        }
      });
    }

    snapI(1, "Line 1 sets capacity m = 7.");
    slotsIInit = true;
    snapI(2, "Line 2 allocates 7 empty slots [None, ..., None].");
    keysArr = keys.slice();
    snapI(3, "Line 3 prepares keys = [" + keys.join(", ") + "].");

    for (var i = 0; i < keys.length; i++) {
      kNow = keys[i];
      snapI(4, "Line 4 inserts key k = " + kNow + ".");
      idxI = kNow % mI;
      totalProbes += 1;
      var col = slotsI[idxI] !== null;
      snapI(5, "Line 5 computes home slot idx = " + kNow + " % 7 = " + idxI + (col ? " (occupied by " + slotsI[idxI] + "!)" : " (open)."),
        { [idxI]: col ? "compare" : "active" }, "home = " + kNow + " % 7 = " + idxI);

      var pCnt = 0;
      while (slotsI[idxI] !== null) {
        snapI(6, "Line 6 checks slots[" + idxI + "] is not None -> True (collision at [" + idxI + "]).", { [idxI]: "compare" }, "", (i === 1 && pCnt === 0) ? {
          prompt: "Slot [" + idxI + "] holds " + slotsI[idxI] + ". Where does linear probing look next for " + kNow + "?",
          options: ["Slot (" + idxI + " + 1) % 7 = " + ((idxI + 1) % mI), "Discard " + kNow],
          answer: 0,
          explain: "Linear probing steps forward modulo m: (idx + 1) % m until an empty slot is found."
        } : null);
        idxI = (idxI + 1) % mI;
        totalProbes += 1;
        pCnt += 1;
        snapI(7, "Line 7 advances probe idx = " + idxI + ".", { [idxI]: slotsI[idxI] === null ? "active" : "compare" });
      }
      snapI(6, "Line 6 finds slots[" + idxI + "] is None -> probe ends.", { [idxI]: "move" });
      slotsI[idxI] = kNow;
      snapI(8, "Line 8 writes slots[" + idxI + "] = " + kNow + ".", { [idxI]: "done" });
    }
    snapI(4, "Line 4 loop completes.");
    snapI(9, "Line 9 prints final slot array [" + slotsI.map(function (x) { return x === null ? "None" : x; }).join(", ") + "].");
    return steps;
  }

  /* --------------------------------------------------------------------------
     3. w8-rehash (load factor alpha > 0.7 triggers resize cap * 2 & rehash)
     -------------------------------------------------------------------------- */
  function getRehashCode(inp) {
    var keys = Array.isArray(inp) ? inp : [11, 15, 19, 23];
    return [
      "cap = 4",
      "count = 0",
      "buckets = [[], [], [], []]",
      "for k in [" + keys.join(", ") + "]:",
      "    if (count + 1) / cap > 0.7:",
      "        cap = cap * 2",
      "        new_b = []",
      "        for z in range(cap):",
      "            new_b.append([])",
      "        for old_chain in buckets:",
      "            for item in old_chain:",
      "                new_b[item % cap].append(item)",
      "        buckets = new_b",
      "    buckets[k % cap].append(k)",
      "    count = count + 1",
      "print(cap, buckets)"
    ];
  }

  function buildRehashTrace(origInp) {
    var keys = (Array.isArray(origInp) ? origInp : [11, 15, 19, 23]).slice(0, 4);
    var steps = [];
    var cap = 4;
    var count = 0;
    var buckets = [[], [], [], []];
    var kVal = null;
    var newB = null;
    var zVal = null;
    var oldChain = null;
    var itemVal = null;
    var rehashes = 0;
    var bktTag = "bkt0";
    var newBTag = "bkt_r0";

    var cntInit = false, bktInit = false;
    function snap(line, caption, bRoles, banner, pred) {
      var vars = { cap: cap };
      var aliases = {};
      if (cntInit) vars.count = count;
      if (bktInit) { vars.buckets = cloneBuckets(buckets); aliases.buckets = bktTag; }
      if (kVal !== null) vars.k = kVal;
      if (newB !== null) { vars.new_b = cloneBuckets(newB); aliases.new_b = newBTag; }
      if (zVal !== null) vars.z = zVal;
      if (oldChain !== null) { vars.old_chain = oldChain.slice(); aliases.old_chain = "oc" + rehashes; }
      if (itemVal !== null) vars.item = itemVal;
      steps.push({
        line: line, scope: "<module>", vars: vars, aliases: aliases,
        counters: { Cap: cap, Items: count, Rehashes: rehashes },
        caption: caption, predict: pred || null,
        view: {
          mode: "chaining",
          buckets: cloneBuckets(buckets),
          bucketRoles: bRoles || {},
          hashBanner: banner || "",
          alphaRatio: count / cap,
          alphaOver: (count / cap) > 0.7,
          alphaText: "alpha = " + count + "/" + cap + " (" + (count / cap).toFixed(2) + ")"
        }
      });
    }

    snap(1, "Line 1 starts with small capacity cap = 4.");
    cntInit = true;
    snap(2, "Line 2 initializes item count = 0.");
    bktInit = true;
    snap(3, "Line 3 allocates 4 empty buckets.");

    for (var i = 0; i < keys.length; i++) {
      kVal = keys[i];
      snap(4, "Line 4 inserts k = " + kVal + ".");
      var over = (count + 1) / cap > 0.7;
      snap(5, "Line 5 checks next load factor (" + (count + 1) + "/" + cap + " = " + ((count + 1) / cap).toFixed(2) + ") > 0.7 -> " + (over ? "True (RESIZE NEEDED!)." : "False."), null, "", over ? {
        prompt: "Load factor reaches " + ((count + 1) / cap).toFixed(2) + " (> 0.70)! Why must rehash recompute item % 8 instead of copying buckets straight over?",
        options: ["Doubling cap from 4 to 8 changes bucket indices (e.g. 11 % 4 = 3, 11 % 8 = 3, 15 % 8 = 7!)", "No rehash is needed because mod stays identical"],
        answer: 0,
        explain: "Key % cap depends on the new capacity! Every stored item must be re-hashed into buckets 0..new_cap-1."
      } : null);
      if (over) {
        rehashes += 1;
        cap = cap * 2;
        snap(6, "Line 6 doubles capacity cap = " + cap + ".");
        newB = [];
        newBTag = "bkt_r" + rehashes;
        snap(7, "Line 7 creates empty table new_b = [].");
        for (var z = 0; z < cap; z++) {
          zVal = z;
          snap(8, "Line 8 allocates bucket [" + z + "] of " + cap + ".");
          newB.push([]);
          snap(9, "Line 9 appends empty bucket list.");
        }
        snap(8, "Line 8 finishes allocating " + cap + " buckets.");
        for (var bi = 0; bi < buckets.length; bi++) {
          oldChain = buckets[bi];
          snap(10, "Line 10 reads old bucket [" + bi + "]: [" + oldChain.join(", ") + "].", { [bi]: "compare" });
          for (var ii = 0; ii < oldChain.length; ii++) {
            itemVal = oldChain[ii];
            snap(11, "Line 11 rehashes existing item = " + itemVal + ".");
            var nb = itemVal % cap;
            newB[nb].push(itemVal);
            snap(12, "Line 12 places " + itemVal + " into new_b[" + itemVal + " % " + cap + " = " + nb + "].", null, "rehash " + itemVal + " % " + cap + " = " + nb);
          }
          snap(11, "Line 11 finishes scanning bucket [" + bi + "].");
        }
        snap(10, "Line 10 finishes copying all old chains.");
        buckets = newB;
        bktTag = newBTag;
        snap(13, "Line 13 replaces table with doubled buckets (cap = " + cap + ", alpha drops to " + (count / cap).toFixed(2) + "!).");
      }
      var dstB = kVal % cap;
      buckets[dstB].push(kVal);
      snap(14, "Line 14 appends " + kVal + " to buckets[" + kVal + " % " + cap + " = " + dstB + "].", { [dstB]: "done" });
      count = count + 1;
      snap(15, "Line 15 increments count = " + count + " (alpha = " + (count / cap).toFixed(2) + ").", { [dstB]: "done" });
    }
    snap(4, "Line 4 loop finishes.");
    snap(16, "Line 16 prints final cap=" + cap + " and buckets.");
    return steps;
  }

  /* --------------------------------------------------------------------------
     4. w8-can-dict (dict frequencies, set membership, ord() string loop hash)
     -------------------------------------------------------------------------- */
  function getCanDictCode(logArr) {
    var arr = Array.isArray(logArr) ? logArr : ["E04", "E12", "E04", "E09"];
    return [
      "counts = {}",
      "seen = set()",
      "log = [" + arr.map(function (s) { return '"' + s + '"'; }).join(", ") + "]",
      "for code in log:",
      "    counts[code] = counts.get(code, 0) + 1",
      "    seen.add(code)",
      "h = 0",
      "for ch in \"E04\":",
      "    h = (h * 31 + ord(ch)) % 8",
      "print(counts, h)"
    ];
  }

  function buildCanDictTrace(origArr) {
    var arr = (Array.isArray(origArr) ? origArr : ["E04", "E12", "E04", "E09"]).slice(0, 5);
    var steps = [];
    var counts = {};
    var seenArr = [];
    var logInit = null;
    var codeVal = null;
    var hVal = null;
    var chVal = null;

    function cloneCounts() {
      var o = {};
      Object.keys(counts).forEach(function (k) { o[k] = counts[k]; });
      return o;
    }

    var seenInit = false;
    function snap(line, caption, banner, pred) {
      var vars = { counts: cloneCounts() };
      var aliases = { counts: "cntDict" };
      if (seenInit) { vars.seen = seenArr.slice().sort(); aliases.seen = "seenSet"; }
      if (logInit !== null) { vars.log = logInit.slice(); aliases.log = "logList"; }
      if (codeVal !== null) vars.code = codeVal;
      if (hVal !== null) vars.h = hVal;
      if (chVal !== null) vars.ch = chVal;
      var slots8 = new Array(8).fill(null);
      Object.keys(counts).forEach(function (c) {
        var hh = 0;
        for (var q = 0; q < c.length; q++) hh = (hh * 31 + c.charCodeAt(q)) % 8;
        slots8[hh] = c + ":" + counts[c];
      });
      steps.push({
        line: line, scope: "<module>", vars: vars, aliases: aliases,
        counters: { UniqueCodes: seenArr.length, LogLen: arr.length },
        caption: caption, predict: pred || null,
        view: {
          mode: "probing",
          buckets: slots8,
          bucketRoles: hVal !== null ? { [hVal]: "done" } : {},
          pointers: hVal !== null ? { h: hVal } : {},
          hashBanner: banner || "dict counts + set seen (8 conceptual slots)"
        }
      });
    }

    snap(1, "Line 1 creates empty dict counts = {}.");
    seenInit = true;
    snap(2, "Line 2 creates empty set seen = set() (unique error tracker).");
    logInit = arr.slice();
    snap(3, "Line 3 stores CAN error stream log.");

    for (var i = 0; i < arr.length; i++) {
      codeVal = arr[i];
      snap(4, "Line 4 reads code = \"" + codeVal + "\".");
      counts[codeVal] = (counts[codeVal] || 0) + 1;
      snap(5, "Line 5 updates counts[\"" + codeVal + "\"] = " + counts[codeVal] + " using .get(code, 0) + 1 in O(1) avg.", "dict[" + codeVal + "] -> " + counts[codeVal], i === 0 ? {
        prompt: "Why use counts.get(code, 0) + 1 instead of counts[code] + 1 directly?",
        options: [".get(code, 0) returns 0 on the first sighting instead of raising KeyError", "counts[code] + 1 deletes previous keys"],
        answer: 0,
        explain: "Looking up a missing key with [] raises KeyError; .get(code, 0) safely supplies default 0."
      } : null);
      if (seenArr.indexOf(codeVal) === -1) seenArr.push(codeVal);
      snap(6, "Line 6 adds \"" + codeVal + "\" to set seen (" + seenArr.length + " unique code(s)).");
    }
    snap(4, "Line 4 finishes scanning log.");
    hVal = 0;
    snap(7, "Line 7 starts rolling character hash h = 0 for string \"E04\".");
    var sample = "E04";
    for (var c = 0; c < sample.length; c++) {
      chVal = sample[c];
      snap(8, "Line 8 steps ch = '" + chVal + "' (ord='" + chVal.charCodeAt(0) + "').");
      hVal = (hVal * 31 + chVal.charCodeAt(0)) % 8;
      snap(9, "Line 9 hashes (h * 31 + " + chVal.charCodeAt(0) + ") % 8 -> h = " + hVal + ".", "char '" + chVal + "' -> slot " + hVal);
    }
    snap(8, "Line 8 finishes character loop.");
    snap(10, "Line 10 prints counts dict and hashed bucket " + hVal + ".");
    return steps;
  }

  var ANIMS = [
    {
      id: "w8-chaining",
      title: "1. Hash Buckets & Chaining (Insert, Search & Safe Chain Delete)",
      roles: ["neutral", "active", "compare", "move", "done"],
      modes: [
        { id: "insert_search", label: "Insert & Search (m = 5)" },
        { id: "delete_chain", label: "Delete Key From Chain" }
      ],
      defaultInputByMode: { insert_search: [12, 17, 25, 32], delete_chain: [15] },
      defaultInputText: "12, 17, 25, 32",
      defaultInput: [12, 17, 25, 32],
      defaultValue: [12, 17, 25, 32],
      inputPlaceholder: "Comma integers (or single target key for delete mode)",
      getCode: getChainCode,
      parseInput: function (s, mode) {
        if (mode === "delete_chain") {
          var v = Number(String(s || "").split(",")[0].trim());
          if (!Number.isInteger(v)) return { ok: false, error: "Enter a target integer (e.g. 15)." };
          return { ok: true, value: [v] };
        }
        return parseNums(s, 3, 5);
      },
      randomInput: function (mode, rng) {
        var r = rng || Math.random;
        if (mode === "delete_chain") {
          var opts = [10, 15, 25, 22, 99];
          var pick = opts[Math.floor(r() * opts.length)];
          return { text: String(pick), value: [pick] };
        }
        var arr = [12, 17, 25, 10 + Math.floor(r() * 35)];
        return { text: arr.join(", "), value: arr };
      },
      buildFrames: buildChainTrace,
      initStage: function (stage) {
        var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("viewBox", "0 0 600 215");
        stage.appendChild(svg);
        return { ht: global.DSAViz.createHashTableView(svg, { x: 24, y: 34, rowH: 34, bucketW: 58, nodeW: 66, gapX: 22 }) };
      },
      updateStage: function (api, frame) {
        api.ht.update(frame.view);
      }
    },
    {
      id: "w8-linear-probing",
      title: "2. Linear Probing — Insert Collisions & Unsuccessful Search (No Tombstones)",
      roles: ["neutral", "active", "compare", "move", "done", "error"],
      modes: [
        { id: "insert", label: "Insert With Collisions (m = 7)" },
        { id: "search", label: "Search Stops at Empty None" }
      ],
      defaultInputByMode: { insert: [14, 21, 9, 28], search: [14, 21, 9, 28] },
      defaultInputText: "14, 21, 9, 28",
      defaultInput: [14, 21, 9, 28],
      defaultValue: [14, 21, 9, 28],
      inputPlaceholder: "3 to 5 non-negative integers",
      getCode: getProbeCode,
      parseInput: function (s) { return parseNums(s, 3, 5); },
      randomInput: function (_m, rng) {
        var r = rng || Math.random;
        var a = [7 * (1 + Math.floor(r() * 4)), 7 * (2 + Math.floor(r() * 3)), 9, 28];
        return { text: a.join(", "), value: a };
      },
      buildFrames: buildProbeTrace,
      initStage: function (stage) {
        var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("viewBox", "0 0 600 155");
        stage.appendChild(svg);
        return { ht: global.DSAViz.createHashTableView(svg, { x: 24, y: 58, width: 552, slotStep: 78, slotH: 44, alphaX: 410, alphaY: 18 }) };
      },
      updateStage: function (api, frame) {
        api.ht.update(frame.view);
      }
    },
    {
      id: "w8-rehash",
      title: "3. Load Factor α > 0.7 — Table Doubling & Full Rehash",
      roles: ["neutral", "active", "compare", "done", "error"],
      defaultInputText: "11, 15, 19, 23",
      defaultInput: [11, 15, 19, 23],
      defaultValue: [11, 15, 19, 23],
      inputPlaceholder: "3 or 4 non-negative integers",
      getCode: getRehashCode,
      parseInput: function (s) { return parseNums(s, 3, 4); },
      randomInput: function (_m, rng) {
        var r = rng || Math.random;
        var a = [3 + Math.floor(r() * 12), 7 + Math.floor(r() * 14), 19, 23];
        return { text: a.join(", "), value: a };
      },
      buildFrames: buildRehashTrace,
      initStage: function (stage) {
        var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("viewBox", "0 0 600 295");
        stage.appendChild(svg);
        return { ht: global.DSAViz.createHashTableView(svg, { x: 24, y: 40, rowH: 30, bucketW: 54, nodeW: 62, gapX: 20, alphaX: 420, alphaY: 20 }) };
      },
      updateStage: function (api, frame) {
        api.ht.update(frame.view);
      }
    },
    {
      id: "w8-can-dict",
      title: "4. CAN-Bus Lookup — Python dict, set & String ord() Hashing",
      roles: ["neutral", "active", "compare", "done"],
      defaultInputText: "E04, E12, E04, E09",
      defaultInput: ["E04", "E12", "E04", "E09"],
      defaultValue: ["E04", "E12", "E04", "E09"],
      inputPlaceholder: "Error codes separated by commas (e.g. E04, E12, E04)",
      getCode: getCanDictCode,
      parseInput: function (s) {
        var codes = String(s || "").split(",").map(function (x) { return x.trim().replace(/['"]/g, ""); }).filter(Boolean);
        if (codes.length < 2 || codes.length > 5) return { ok: false, error: "Enter 2 to 5 short error code strings." };
        return { ok: true, value: codes };
      },
      randomInput: function (_m, rng) {
        var r = rng || Math.random;
        var pool = ["E04", "E09", "E12", "E21"];
        var a = [pool[Math.floor(r() * 4)], pool[Math.floor(r() * 4)], "E04", pool[Math.floor(r() * 4)]];
        return { text: a.join(", "), value: a };
      },
      buildFrames: buildCanDictTrace,
      initStage: function (stage) {
        var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("viewBox", "0 0 600 148");
        stage.appendChild(svg);
        return { ht: global.DSAViz.createHashTableView(svg, { x: 20, y: 54, width: 560, slotStep: 70, slotH: 42 }) };
      },
      updateStage: function (api, frame) {
        api.ht.update(frame.view);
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
