(() => {
  "use strict";

  // PyQuest Arena — Post-Access Course Pack Registry
  // Loaded dynamically ONLY after class/account access is verified.
  // Contains zero answers, solutions, hidden tests, or class codes.

  const deepFreeze = (obj) => {
    if (obj && typeof obj === "object" && !Object.isFrozen(obj)) {
      Object.freeze(obj);
      for (const k of Object.keys(obj)) deepFreeze(obj[k]);
    }
    return obj;
  };

  const ORDER = Object.freeze(["cp1", "cp2", "dsa"]);

  const COURSES = deepFreeze({
    cp1: {
      course_id: "cp1",
      course_key: "CP1",
      title: "Computer Programming I",
      shortTitle: "CP1",
      tagline: "Learn to program",
      summary: "Variables, control flow, collections, functions, files, and NumPy.",
      accentHex: "#2c5fd3",
      status: "ready",
      review_eligible: true,
      weeksCount: 14,
      scripts: [
        "packs/cp1/core-catalog.js",
        "packs/cp1/curriculum-matrix.js",
        "packs/cp1/curriculum-expansion.js",
        "packs/cp1/bank-w01-w07.js",
        "packs/cp1/bank-w08-w14.js",
        "packs/cp1/coach-lessons.js",
        "packs/cp1/manifest.js"
      ]
    },
    cp2: {
      course_id: "cp2",
      course_key: "CP2",
      title: "Computer Programming II",
      shortTitle: "CP2",
      tagline: "Build larger programs",
      summary: "Refactoring, modular functions, data pipelines, testing, and projects.",
      accentHex: "#0f766e",
      status: "ready",
      review_eligible: true,
      weeksCount: 14,
      scripts: [
        "packs/cp2/bank-w01-w04.js",
        "packs/cp2/bank-w05-w09.js",
        "packs/cp2/bank-w10-w14.js",
        "packs/cp2/projects-catalog.js",
        "packs/cp2/manifest.js"
      ]
    },
    dsa: {
      course_id: "dsa",
      course_key: "DSA",
      title: "Data Structures and Algorithms",
      shortTitle: "DSA",
      tagline: "Think algorithmically",
      summary: "Build, watch, and measure arrays, linked lists, stacks, queues, trees, and graphs.",
      accentHex: "#6d28d9",
      status: "ready",
      review_eligible: false,
      weeksCount: 14,
      scripts: [
        "packs/dsa/bank-w01-w04.js",
        "packs/dsa/bank-w05-w09.js",
        "packs/dsa/bank-w10-w14.js",
        "packs/dsa/algo-arena.js",
        "packs/dsa/projects-catalog.js",
        "packs/dsa/manifest.js"
      ]
    }
  });

  function resolveId(raw) {
    if (!raw) return null;
    const clean = String(raw).trim().toLowerCase().replace(/[^a-z0-9_-]/g, "");
    if (!clean) return null;
    if (Object.prototype.hasOwnProperty.call(COURSES, clean)) return clean;
    for (const id of ORDER) {
      if (COURSES[id].course_key.toLowerCase() === clean) return id;
    }
    return null;
  }

  function get(raw) {
    const id = resolveId(raw);
    return id ? COURSES[id] : null;
  }

  function list() {
    return ORDER.map((id) => COURSES[id]);
  }

  const registry = {};
  for (const id of ORDER) {
    Object.defineProperty(registry, id, {
      value: COURSES[id],
      enumerable: true,
      writable: false,
      configurable: false
    });
  }

  Object.defineProperties(registry, {
    order: { value: ORDER, enumerable: false, writable: false, configurable: false },
    courses: { value: COURSES, enumerable: false, writable: false, configurable: false },
    list: { value: list, enumerable: false, writable: false, configurable: false },
    get: { value: get, enumerable: false, writable: false, configurable: false },
    resolveId: { value: resolveId, enumerable: false, writable: false, configurable: false }
  });

  Object.freeze(registry);

  try {
    Object.defineProperty(globalThis, "PQCourseRegistry", {
      value: registry,
      writable: false,
      configurable: false,
      enumerable: true
    });
  } catch {
    globalThis.PQCourseRegistry = registry;
  }
})();
