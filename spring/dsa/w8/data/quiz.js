window.DSA_QUIZ_W8 = [
  {
    id: "w8-q1",
    week: 8,
    clo: "CLO1",
    difficulty: "easy",
    type: "mcq",
    prompt: "In a hash table of capacity m = 7 using hash function h(k) = k % 7, which bucket index does CAN-bus key 23 map to?",
    options: [
      "Bucket 2",
      "Bucket 3",
      "Bucket 7",
      "Bucket 23"
    ],
    answer: 0,
    misconceptions: {
      "1": "23 // 7 is 3 (the quotient), not 23 % 7 (the remainder). Hash buckets use remainder modulo m.",
      "2": "Bucket indices run 0 to m - 1 = 0..6; index 7 is out of range.",
      "3": "The hash function folds large keys down into 0..m - 1 so the array stays small."
    },
    hint: "Compute the remainder of 23 divided by 7: 23 = 3 * 7 + ?",
    explain: "23 % 7 = 2 because 3 * 7 = 21 and 23 - 21 = 2."
  },
  {
    id: "w8-q2",
    week: 8,
    clo: "CLO1",
    difficulty: "easy",
    type: "mcq",
    prompt: "Two distinct keys k1 and k2 satisfy h(k1) == h(k2). What is this event called?",
    options: [
      "A collision",
      "A lookup miss",
      "An overflow error",
      "A key error"
    ],
    answer: 0,
    misconceptions: {
      "1": "A lookup miss happens when searching for a key that is not stored in the table.",
      "2": "Distinct keys mapping to the same bucket happen routinely and must be resolved cleanly, not treated as crashes.",
      "3": "KeyError happens when reading a missing dict key with brackets d[k]."
    },
    hint: "Two keys want to land in the exact same bucket slot.",
    explain: "When h(k1) == h(k2) for k1 != k2, that event is a collision, resolved in Core via chaining."
  },
  {
    id: "w8-q3",
    week: 8,
    clo: "CLO1",
    difficulty: "medium",
    type: "trace",
    prompt: "Start with an empty 5-bucket chaining table: [[], [], [], [], []]. After inserting [12, 17, 25, 32] in order using h(k) = k % 5, what is bucket 2? Write a Python list such as [1, 2].",
    answer: "[12, 17, 32]",
    hint: "Check k % 5 for each key: 12 % 5 = 2, 17 % 5 = 2, 25 % 5 = 0, 32 % 5 = 2.",
    explain: "Keys 12, 17, and 32 all hash to bucket 2 and append in order -> [12, 17, 32]."
  },
  {
    id: "w8-q4",
    extra: true,
    week: 8,
    clo: "CLO1",
    difficulty: "medium",
    type: "trace",
    prompt: "Start with an empty 7-slot linear probing table [None, None, None, None, None, None, None] and h(k) = k % 7. After inserting [14, 21, 9, 28] in order, which slot index holds key 28?",
    answer: 3,
    hint: "14 -> 0, 21 collides at 0 -> 1, 9 -> 2, 28 starts at 0 and steps past occupied slots 0, 1, 2.",
    explain: "28 % 7 = 0; slots 0 (14), 1 (21), and 2 (9) are full, so 28 lands in slot 3."
  },
  {
    id: "w8-q5",
    extra: true,
    week: 8,
    clo: "CLO1",
    difficulty: "medium",
    type: "numeric",
    prompt: "Suppose slots = [14, 21, 9, 28, None, None, None] (capacity m = 7, linear probing). How many slot probes are made when searching for MISSING key 35 (stopping when None is seen)?",
    answer: 5,
    hint: "Start at 35 % 7 = 0 and inspect slots 0, 1, 2, 3, and finally slot 4 (where None ends the search).",
    explain: "35 probes slot 0 (14), 1 (21), 2 (9), 3 (28), and slot 4 (None) -> 5 probes before confirming absence."
  },
  {
    id: "w8-q6",
    extra: true,
    week: 8,
    clo: "CLO2",
    difficulty: "easy",
    type: "numeric",
    prompt: "A chaining hash table has m = 8 buckets and currently holds n = 6 stored keys. What is its load factor alpha (as a decimal)?",
    answer: 0.75,
    hint: "Use the formula alpha = n / m.",
    explain: "alpha = n / m = 6 / 8 = 0.75."
  },
  {
    id: "w8-q7",
    extra: true,
    week: 8,
    clo: "CLO2",
    difficulty: "medium",
    type: "mcq",
    prompt: "Why does searching a hash table stay O(1) on average when load factor alpha is kept small (e.g. alpha <= 0.7), yet degrade to O(n) in the worst case?",
    options: [
      "Small alpha keeps average chain/probe length constant, but a pathological hash or full collision cluster puts all n keys into one chain/cluster",
      "Because Python dict switches to binary search automatically when n > 100",
      "Because O(1) means exactly 1 CPU cycle regardless of table size",
      "Because worst case happens only when keys are empty strings"
    ],
    answer: 0,
    misconceptions: {
      "1": "Hash tables do not sort keys or use binary search; they rely on hash computation and collision resolution.",
      "2": "O(1) means bounded independent of n, not 1 cycle; 2 or 3 operations is still O(1).",
      "3": "Any pattern of keys that hashes every key to the same slot triggers O(n) worst case."
    },
    hint: "Contrast an even spread across m buckets with all n keys colliding into bucket 0.",
    explain: "With bounded alpha and a well-spread hash, expected probes stay O(1 + alpha) = O(1); if all n keys collide, searching scans all n keys in O(n)."
  },
  {
    id: "w8-q8",
    week: 8,
    clo: "CLO5",
    difficulty: "easy",
    type: "output",
    prompt: "What does this CAN-bus handler lookup print?",
    code: "handlers = {104: \"STEER\", 208: \"BRAKE\"}\nprint(handlers.get(208, \"IDLE\"), handlers.get(512, \"IDLE\"))",
    answer: "BRAKE IDLE",
    verify: { mode: "stdout" },
    hint: "dict.get(key, default) returns the stored value when present, or default when missing.",
    explain: "208 is in handlers (\"BRAKE\"), while 512 is absent so .get returns \"IDLE\"."
  },
  {
    id: "w8-q9",
    week: 8,
    clo: "CLO5",
    difficulty: "easy",
    type: "output",
    prompt: "What does this set deduplication check print?",
    code: "seen = set()\nseen.add(\"E04\")\nseen.add(\"E09\")\nseen.add(\"E04\")\nprint(len(seen), \"E09\" in seen)",
    answer: "2 True",
    verify: { mode: "stdout" },
    hint: "Sets store distinct keys only; adding \"E04\" twice keeps one copy.",
    explain: "seen contains {\"E04\", \"E09\"}, so len(seen) is 2 and \"E09\" in seen is True."
  },
  {
    id: "w8-q10",
    extra: true,
    week: 8,
    clo: "CLO5",
    difficulty: "medium",
    type: "output",
    prompt: "Trace ord() character-by-character hashing on \"AB\" (ord('A') = 65, ord('B') = 66). What does it print?",
    code: "h = 0\nfor ch in \"AB\":\n    h = (h * 31 + ord(ch)) % 10\nprint(h)",
    answer: "1",
    verify: { mode: "stdout" },
    hint: "Step 1 ('A'): (0 * 31 + 65) % 10 = 5. Step 2 ('B'): (5 * 31 + 66) % 10 = (155 + 66) % 10 = 221 % 10.",
    explain: "After 'A', h = 65 % 10 = 5. After 'B', (5 * 31 + 66) % 10 = 221 % 10 = 1."
  },
  {
    id: "w8-q11",
    extra: true,
    week: 8,
    clo: "CLO1",
    difficulty: "medium",
    type: "bug",
    prompt: "This linear-probing insert helper tries to find an open slot when the table is full or busy. Which bug breaks it?",
    code: "def put_probe(slots, key):\n    cap = len(slots)\n    idx = key % cap\n    steps = 0\n    while slots[idx] is not None and slots[idx] != key:\n        idx = idx + 1\n        steps = steps + 1\n        if steps == cap:\n            return -1\n    slots[idx] = key\n    return idx",
    options: [
      "idx = idx + 1 forgets % cap, so probing past the last slot raises IndexError instead of wrapping around",
      "Using None for empty slots is invalid in Python lists",
      "steps should start at -10 instead of 0",
      "Using != key prevents finding existing keys"
    ],
    answer: 0,
    misconceptions: {
      "1": "[None] * cap is the standard representation for open-addressing empty slots.",
      "2": "Counting steps from 0 up to cap stops cleanly after visiting all cap slots.",
      "3": "Checking slots[idx] != key correctly avoids inserting a duplicate copy of key."
    },
    hint: "What happens if key % cap starts at slot cap - 1 and that slot is occupied?",
    explain: "Linear probing must wrap around the array boundary with idx = (idx + 1) % cap; otherwise idx hits cap and raises IndexError."
  },
  {
    id: "w8-q12",
    extra: true,
    week: 8,
    clo: "CLO1",
    difficulty: "medium",
    type: "mcq",
    prompt: "After resizing and doubling bucket capacity from m = 4 to m = 8, why can we NOT simply copy bucket i into new_buckets[i] without recomputing h(k)?",
    options: [
      "Because k % 8 differs from k % 4 (for example 7 % 4 = 3 stays at 3 or shifts: 7 % 8 = 7), so search(k) later computes k % 8",
      "Because Python forbids copying integer lists after resize",
      "Because doubling m makes every bucket index negative",
      "Because keys stored in old buckets become strings"
    ],
    answer: 0,
    misconceptions: {
      "1": "Lists can be copied, but putting key 7 into bucket 3 when m = 8 makes search(7) check bucket 7 % 8 = 7 and miss it!",
      "2": "Non-negative integers modulo positive m always stay in 0..m - 1.",
      "3": "Keys retain their original types during rehashing."
    },
    hint: "Compare 7 % 4 with 7 % 8 when lookup runs key % cap.",
    explain: "Every key must sit at k % new_cap so future lookups find it under the updated modulus."
  },
  {
    id: "w8-q13",
    week: 8,
    clo: "CLO7",
    difficulty: "medium",
    type: "mcq",
    prompt: "An embedded machine controller receives 2,000,000 sensor packets with 40 distinct CAN message IDs and needs O(1) lookup of how many times each CAN ID saw an error. Which structure fits best?",
    options: [
      "A Python dict mapping can_id -> error_count",
      "A singly linked list of [can_id, count] nodes searched linearly on every packet",
      "Running Bubble Sort after every packet and binary searching",
      "A stack pushing every packet without removing old ones"
    ],
    answer: 0,
    misconceptions: {
      "1": "Searching a linked list takes O(k) per packet and lacks key-indexed direct jumps.",
      "2": "Re-sorting on every packet costs O(n²) across the stream.",
      "3": "A stack only inspects the top item and wastes O(n) memory keeping duplicates."
    },
    hint: "You need fast key -> count updates without keeping packets in order.",
    explain: "A dict gives O(1) average key -> count lookup and update using only 40 entries."
  },
  {
    id: "w8-q14",
    extra: true,
    week: 8,
    clo: "CLO1",
    difficulty: "hard",
    type: "trace",
    prompt: "Given buckets = [[8, 12], [1, 5], [], [7]] (m = 4, chaining), what is the chain in bucket 0 after deleting 8, inserting 16, and deleting 12?",
    answer: "[16]",
    hint: "Bucket 0 begins as [8, 12]. Delete 8 -> [12]. Insert 16 (16 % 4 = 0) -> [12, 16]. Delete 12 -> ?",
    explain: "12 and 8 are removed from bucket 0 while 16 hashes to bucket 0, leaving [16]."
  },
  {
    id: "w8-q15",
    extra: true,
    week: 8,
    clo: "CLO1",
    difficulty: "medium",
    type: "order",
    answer: [0, 1, 2, 3],
    prompt: "Put the 4 stages of resizing and rehashing a chaining hash table in the exact order they must execute.",
    items: [
      "Detect that load factor (count + 1) / cap exceeds threshold (e.g. 0.70)",
      "Compute new_cap = cap * 2 and allocate new_cap empty bucket lists",
      "Loop over every key in every old bucket and append to new_buckets[key % new_cap]",
      "Replace old buckets with new_buckets, then insert the newly arriving key"
    ],
    hint: "You must build and populate the doubled table before switching over and inserting the triggering key.",
    explain: "First check threshold, allocate doubled buckets, rehash existing keys under new_cap, and finally switch table reference."
  },
  {
    id: "w8-q16",
    extra: true,
    week: 8,
    clo: "CLO1",
    difficulty: "hard",
    type: "numeric",
    prompt: "In an empty 6-slot linear probing table (h(k) = k % 6), we insert 6, 12, 18, 24 in that order. How many TOTAL probes across all 4 insertions are performed (counting the initial slot check as 1 probe)?",
    answer: 10,
    hint: "Key 6 takes 1 probe (slot 0); key 12 takes 2 probes (0, 1); key 18 takes 3 probes (0, 1, 2); key 24 takes 4 probes (0, 1, 2, 3).",
    explain: "Primary clustering turns consecutive same-bucket inserts into 1 + 2 + 3 + 4 = 10 total probes."
  },
  {
    id: "w8-q17",
    week: 8,
    clo: "CLO2",
    difficulty: "medium",
    type: "mcq",
    prompt: "How does checking `target in my_set` compare asymptotically (on average) to searching for `target` in an unsorted Python list of n elements?",
    options: [
      "set membership is O(1) average time; unsorted list scan (`in list`) is O(n)",
      "Both are O(1) because both use the `in` keyword",
      "set membership is O(n log n); unsorted list scan is O(n)",
      "set membership is O(log n) because sets stay sorted"
    ],
    answer: 0,
    misconceptions: {
      "1": "The `in` operator runs completely different algorithms depending on the container type!",
      "2": "Hash-based sets avoid sorting and achieve O(1) average lookup.",
      "3": "Python sets are hash tables, not sorted trees, so lookup is O(1) average rather than O(log n)."
    },
    hint: "Even though both use the syntax `x in container`, one hashes x while the other scans cell by cell.",
    explain: "`x in set` computes hash(x) to jump directly to a bucket in O(1) average time, whereas `x in list` performs linear search in O(n)."
  },
  {
    id: "w8-q18",
    week: 8,
    clo: "CLO5",
    difficulty: "medium",
    type: "output",
    prompt: "What does this error-counter code print?",
    code: "log = [\"E1\", \"E2\", \"E1\"]\ncounts = {}\nfor code in log:\n    counts[code] = counts.get(code, 0) + 1\nprint(counts[\"E1\"], counts.get(\"E9\", 0))",
    answer: "2 0",
    verify: { mode: "stdout" },
    hint: "counts['E1'] gets updated twice; 'E9' is never inserted so .get('E9', 0) returns 0.",
    explain: "\"E1\" appears twice (count 2) and \"E9\" falls back to default 0."
  },
  {
    id: "w8-q19",
    extra: true,
    week: 8,
    clo: "CLO2",
    difficulty: "hard",
    type: "mcq",
    prompt: "A buggy custom string hash returns sum of ASCII codes modulo m: h(\"AB\") == h(\"BA\"). What weakness does this demonstrate?",
    options: [
      "Order-blind sums make every permutation of the same letters collide in the exact same bucket",
      "ord('A') raises a TypeError inside Python",
      "Strings cannot be indexed or iterated character by character",
      "Modulo m returns floats instead of integers"
    ],
    answer: 0,
    misconceptions: {
      "1": "ord('A') returns integer 65 cleanly.",
      "2": "for ch in word iterates characters cleanly in Python.",
      "3": "int % positive_int always returns an integer in 0..m - 1."
    },
    hint: "Compare \"E12\" vs \"E21\" or \"AB\" vs \"BA\" under plain addition vs polynomial rolling hash (h * 31 + ord(ch)).",
    explain: "Multiplying the running hash by a prime base such as 31 gives each character position different weight so anagrams do not always collide."
  },
  {
    id: "w8-q20",
    extra: true,
    week: 8,
    clo: "CLO5",
    difficulty: "hard",
    type: "bug",
    prompt: "A student wrote search for LinearProbeTable without tombstones. Why does `search(28)` return False even though 28 was probed into slot 3?",
    code: "# slots = [14, 21, 9, 28, None, None, None], cap = 7\ndef bad_search(slots, key):\n    idx = key % len(slots)\n    while slots[idx] is not None:\n        if slots[idx] == key:\n            return True\n        return False\n    return False",
    options: [
      "The `return False` inside the `while` loop exits on the very first mismatch at slot 0 instead of advancing `idx = (idx + 1) % cap`",
      "The loop should compare `slots[idx] is None` instead",
      "`key % len(slots)` computes 28 % 7 = 3 instead of 0",
      "Linear probing never wraps past index 0"
    ],
    answer: 0,
    misconceptions: {
      "1": "Stopped search must continue while slots are NOT None.",
      "2": "28 % 7 = 0, which holds 14, so probing must continue to slots 1, 2, 3.",
      "3": "Probing steps forward by +1 mod cap until matching key, hitting None, or visiting cap slots."
    },
    hint: "Trace bad_search(slots, 28) at iteration 1 when idx = 0 and slots[0] = 14.",
    explain: "Returning False immediately on slot 0 aborts the probe sequence before reaching slot 3 where 28 is stored."
  },
  {
    id: "w8-q21",
    extra: true,
    week: 8,
    clo: "CLO2",
    difficulty: "medium",
    type: "mcq",
    prompt: "Doubling capacity during rehash costs O(n) steps for that one insertion. Why is appending n keys over time still called O(1) amortized per insert?",
    options: [
      "Because doubling happens rarely (cap 4 -> 8 -> 16 -> 32...), so n/2 cheap O(1) inserts pay for each O(n) resize",
      "Because Python skips rehashing after the first resize",
      "Because O(n) divided by 1 is always O(1)",
      "Because doubling table capacity adds only 1 bucket per resize"
    ],
    answer: 0,
    misconceptions: {
      "1": "Tables must still rehash whenever load factor exceeds the threshold at larger sizes.",
      "2": "Cost is amortized across the ~n insertions between doublings, not divided by 1.",
      "3": "Adding 1 bucket per resize (cap + 1) WOULD make total work O(n²)!"
    },
    hint: "Remember Week 3's dynamic-array capacity doubling argument: 4 -> 8 -> 16 -> 32...",
    explain: "Total work to rehash across n geometric doublings sums to < 2n, or O(1) amortized per insertion."
  },
  {
    id: "w8-q22",
    week: 8,
    clo: "CLO1",
    difficulty: "easy",
    type: "mcq",
    prompt: "Why can you NOT use a mutable Python `list` such as `[10, 20]` as a key inside a Python `dict` or `set`?",
    options: [
      "If a key's contents changed after insertion, its hash would change and later lookups would check the wrong bucket; Python raises TypeError: unhashable type: 'list'",
      "Because Python dicts only accept single-character strings as keys",
      "Because lists take O(2ⁿ) memory inside dicts",
      "Because dicts cannot store integers"
    ],
    answer: 0,
    misconceptions: {
      "1": "Ints, strings, and floats are valid immutable keys.",
      "2": "Memory cost is not why lists are banned as keys; hash consistency is.",
      "3": "Integers are immutable and hashable, making ideal dict keys (e.g. CAN IDs)."
    },
    hint: "Imagine putting `[10, 20]` into bucket `h([10, 20])`, mutating `[10, 99]`, and then searching for it.",
    explain: "Dict and set keys must be hashable and immutable while stored so their bucket location stays fixed."
  },
  {
    id: "w8-q23",
    week: 8,
    clo: "CLO7",
    difficulty: "medium",
    type: "mcq",
    prompt: "Suppose you want to iterate through stored keys in strictly SORTED numeric order on every step (e.g. find all sensor IDs between 200 and 250). When is a hash table (`dict`) a POOR fit compared to a sorted array or binary search tree?",
    options: [
      "Hash tables scatter keys pseudo-randomly across buckets, so range queries and sorted scans require sorting first rather than O(log n) bounds lookup",
      "Hash tables cannot store integers above 100",
      "Hash tables forbid reading keys more than once",
      "Hash tables require O(n²) memory per key"
    ],
    answer: 0,
    misconceptions: {
      "1": "Dictionaries handle arbitrarily large integers in Python.",
      "2": "Keys can be read any number of times in O(1) average time.",
      "3": "Hash tables take O(n + m) = O(n) space, not O(n²)."
    },
    hint: "Does k % m preserve numerical ordering between nearby keys?",
    explain: "Modulo hashing destroys sorted order, making hash tables ideal for exact-key lookups (`==`) but poorly suited for sorted ranges — next week's BST solves ordered queries."
  },
  {
    id: "w8-q24",
    week: 8,
    clo: "CLO5",
    difficulty: "hard",
    type: "numeric",
    prompt: "Run this tiny chaining lookup counter in your head: how many comparisons (`item == target`) happen before `found` becomes True when bucket 2 holds `[12, 17, 32, 42]` and `target = 32`?",
    code: "chain = [12, 17, 32, 42]\ntarget = 32\ncomps = 0\npos = 0\nfound = False\nwhile pos < len(chain) and not found:\n    comps = comps + 1\n    if chain[pos] == target:\n        found = True\n    pos = pos + 1\nprint(comps)",
    answer: 3,
    verify: { mode: "stdout" },
    hint: "Check chain[0]=12 (1), chain[1]=17 (2), chain[2]=32 (3 -> found = True, loop stops).",
    explain: "Comparisons check indices 0, 1, and 2, stopping on the 3rd comparison when 32 matches."
  },
  {
    id: "w8-q25",
    week: 8,
    clo: "CLO5",
    difficulty: "easy",
    type: "output",
    prompt: "What does this Python dict lookup using `.get(key, default)` print?",
    code: "codes = {\"E1\": 3, \"E2\": 1}\nprint(codes.get(\"E1\", 0), codes.get(\"E9\", 0))",
    answer: "3 0",
    verify: { mode: "stdout" },
    hint: "`\"E1\"` is stored in `codes`, while `\"E9\"` is missing so `.get` returns the fallback value `0`.",
    explain: "`codes.get(\"E1\", 0)` returns `3`, and `codes.get(\"E9\", 0)` returns `0` without raising `KeyError`."
  },
  {
    id: "w8-q26",
    week: 8,
    clo: "CLO1",
    difficulty: "easy",
    type: "trace",
    prompt: "Start with an empty 4-bucket chaining table: `[[], [], [], []]`. After inserting `[9, 13, 6, 17]` in order using `h(k) = k % 4`, what is bucket `1`? Write a Python list such as `[1, 2]`.",
    answer: "[9, 13, 17]",
    hint: "Compute `k % 4` for each key: `9 % 4 = 1`, `13 % 4 = 1`, `6 % 4 = 2`, `17 % 4 = 1`.",
    explain: "Keys `9`, `13`, and `17` all collide at bucket `1` and append in order -> `[9, 13, 17]`."
  }
];
