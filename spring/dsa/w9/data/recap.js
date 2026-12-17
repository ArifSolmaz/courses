window.DSA_RECAP_W9 = [
  {
    id: "w9-r1",
    week: 9,
    clo: "CLO1",
    difficulty: "easy",
    type: "numeric",
    prompt: "In a hash table of capacity m = 8 using h(k) = k % 8, what bucket index does key 29 map to?",
    answer: 5,
    hint: "Compute the remainder of 29 divided by 8: 29 = 3 * 8 + ?",
    explain: "29 % 8 = 5."
  },
  {
    id: "w9-r2",
    week: 9,
    clo: "CLO1",
    difficulty: "medium",
    type: "mcq",
    prompt: "Why does linear probing search stop immediately and report 'not found' when it probes a slot containing None (assuming no deletions)?",
    options: [
      "Any inserted key that collided at that home slot would have occupied the None slot before going further",
      "Because None is greater than all integer keys",
      "Because linear probing automatically hashes strings only",
      "Because searching stops after checking bucket 0 once"
    ],
    answer: 0,
    misconceptions: {
      "1": "None is an empty sentinel marker, not a numeric comparison key.",
      "2": "Linear probing works on integers or any hashed keys.",
      "3": "Probing begins at key % cap and steps (idx + 1) % cap until matching key or reaching None."
    },
    hint: "Think about where insert puts a key when it probes forward.",
    explain: "Insert never skips over an empty None slot, so reaching None proves the key was never inserted."
  },
  {
    id: "w9-r3",
    week: 9,
    clo: "CLO2",
    difficulty: "easy",
    type: "mcq",
    prompt: "What are the average-case and worst-case lookup costs of a chaining hash table with n keys?",
    options: [
      "O(1) average when load factor alpha is kept bounded; O(n) worst case if all keys collide",
      "O(log n) average; O(1) worst case",
      "O(n) average; O(n²) worst case",
      "O(1) guaranteed even if alpha = 1000"
    ],
    answer: 0,
    misconceptions: {
      "1": "Hash tables are unsorted so average lookup is O(1), not O(log n).",
      "2": "Resizing keeps average chain length O(1), and the worst single-bucket scan is O(n), not O(n²).",
      "3": "If alpha grows as n / constant, chains reach O(n) length."
    },
    hint: "Contrast an even hash spread at alpha <= 0.7 with a worst-case bucket pileup.",
    explain: "Bounded load factor keeps expected chain length O(1), whereas putting all n keys in one bucket degrades search to O(n)."
  },
  {
    id: "w9-r4",
    week: 9,
    clo: "CLO5",
    difficulty: "medium",
    type: "output",
    prompt: "What does this Week 8 CAN-bus dict & set snippet print?",
    code: "counts = {}\nseen = set()\nfor c in [\"E1\", \"E2\", \"E1\"]:\n    counts[c] = counts.get(c, 0) + 1\n    seen.add(c)\nprint(counts[\"E1\"], len(seen))",
    answer: "2 2",
    verify: { mode: "stdout" },
    hint: "counts['E1'] increments twice; seen keeps distinct error codes only.",
    explain: "\"E1\" has count 2 and there are 2 unique codes in seen."
  },
  {
    id: "w9-r5",
    week: 9,
    clo: "CLO5",
    difficulty: "easy",
    type: "mcq",
    prompt: "Which limitation of hash tables (`dict`) motivates learning Binary Search Trees this week?",
    options: [
      "Hash tables scatter keys out of order, so sorted scans and range queries like `200 <= id <= 250` are not directly supported",
      "Hash tables cannot map integer keys to string values",
      "Hash tables take O(n²) space per item",
      "Hash tables cannot delete items even with chaining"
    ],
    answer: 0,
    misconceptions: {
      "1": "Python dicts handle integer keys cleanly.",
      "2": "Hash tables take O(n + m) = O(n) space.",
      "3": "Chaining deletes items easily from bucket lists in O(1) average time."
    },
    hint: "Think about what `k % m` does to nearby key order.",
    explain: "Modulo hashing destroys key ordering; BSTs preserve left < root < right ordering for O(log n) balanced search and ordered traversal."
  }
];
