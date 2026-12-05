// PyQuest Arena — Multi-Course Core Application Engine
// Loaded dynamically ONLY after server-verified class access (Guest, Student, or Teacher).
// Course-specific content (skills, misconceptions, worlds, items, modes, routes) is hydrated
// dynamically from the active course pack via PQ.hydrateFromPack(pack) / PQBootCourse().

globalThis.__PQ_PY_BASES = ["https://cdn.jsdelivr.net/pyodide/v0.27.7/full/"];
// PyQuest Arena content: shared vocabulary. Plain scripts that fill globalThis.PQC,
// so the same files load in the page and in the Node verifier.
globalThis.PQC = globalThis.PQC || {};

// py`...` keeps Python exactly as typed (backslashes included) and removes the indentation
// it has inside this file.
PQC.py = (strings, ...values) => {
  let s = String.raw({ raw: strings.raw }, ...values).replace(/^\n/, "").replace(/\s+$/, "");
  const lines = s.split("\n");
  const pad = Math.min(...lines.filter((l) => l.trim()).map((l) => l.match(/^ */)[0].length));
  return lines.map((l) => l.slice(pad)).join("\n") + "\n";
};

// Which misconception a runtime error points at.
PQC.errorMis = {
  IndexError: "index", KeyError: "keyerr", NameError: "name", TypeError: "type", SyntaxError: "syntax",
  IndentationError: "indent", TabError: "indent", ZeroDivisionError: "zerodiv", StepLimit: "infinite",
  ValueError: "value", UnboundLocalError: "scope", TimeLimit: "infinite",
};

// Plain-language help shown under a traceback.
PQC.errorHelp = {
  SyntaxError: "Python could not read this line. Check for a missing colon, bracket or quote, or = where == was meant.",
  IndentationError: "The indentation does not line up. Lines inside a block need the same number of leading spaces.",
  TabError: "Tabs and spaces are mixed in the indentation. Use spaces only.",
  NameError: "Python does not know this name. Is it spelled the same everywhere, and defined before this line runs?",
  TypeError: "Two values of the wrong kinds were combined, or something was called that is not a function.",
  ValueError: "The value has the right type but cannot be used here, for example int('abc').",
  IndexError: "The index is past the end. The last valid index is len(...) - 1.",
  KeyError: "That key is not in the dictionary. Use .get() or check with `in` first.",
  ZeroDivisionError: "Something was divided by zero. Decide what should happen in that case.",
  AttributeError: "This kind of value does not have that method or attribute. Check the type and the spelling.",
  UnboundLocalError: "The function assigns to this name, so Python treats it as local, but it was read before being set.",
  RecursionError: "A function kept calling itself and never reached its stopping case.",
  FileNotFoundError: "There is no file with that name here. Check the spelling, or handle the error with try/except.",
  EOFError: "The program asked for more input than was given. Does it call input() too many times?",
  ModuleNotFoundError: "That module is not available in PyQuest.",
  StepLimit: "The program ran far longer than this task needs, so it was stopped. Look for a loop whose condition never changes.",
  OutputLimit: "The program printed a huge amount of text, so it was stopped. Is a loop printing forever?",
  TimeLimit: "The program took too long and was stopped. Look for a loop that never ends.",
};

// Small seeded random generator, so that a duel code or a date always produces the same problem.
PQC.rng = (seed) => {
  let a = (seed >>> 0) || 1;
  const next = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const r = {
    next,
    int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),
    pick: (arr) => arr[Math.floor(next() * arr.length)],
    list: (n, lo, hi) => Array.from({ length: n }, () => r.int(lo, hi)),
    distinct: (n, lo, hi) => { const s = new Set(); while (s.size < n) s.add(r.int(lo, hi)); return [...s]; },
    shuffle: (arr) => {
      const b = arr.slice();
      for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
      return b;
    },
  };
  return r;
};
PQC.hash = (str) => {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
};

// Engine defaults for course-agnostic empty catalogs (hydrated per active course pack).
const PQC_DEFAULT_BOSS_RULES = { solve: 500, noHints: 150, firstTry: 1.5, raidHit: 300, raidQuick: 100, raidRepeat: 80 };
const PQC_DEFAULT_SKINS = [
  { id: "classic", name: "Classic Blue", level: 1, body: "#3f7fd0", trim: "#f6c63c", dark: "#1f3f78" }
];
const PQC_DEFAULT_DUEL_TIERS = [
  { id: 1, name: "Casual", par: 180, xp: 30 },
  { id: 2, name: "Normal", par: 270, xp: 45 },
  { id: 3, name: "Hard", par: 400, xp: 65 },
  { id: 4, name: "Nightmare", par: 600, xp: 90 }
];
const PQC_DEFAULT_SANDBOX_EXAMPLES = [
  ["Default: Input + Print", "# Experiment freely with Python 3.12.\nname = input(\"What is your name? \")\nprint(f\"Hello, {name}!\")\n"]
];

PQC._defaultGetWeekCatalog = function defaultGetWeekCatalog(weekNum) {
  const wk = Number(weekNum) || 1;
  const w = (PQC.worlds || []).find((x) => x.n === wk) || null;
  const meta = globalThis.PQC_MATRIX && PQC_MATRIX.BY_WEEK ? PQC_MATRIX.BY_WEEK[wk] : null;
  const dedup = (arr) => {
    const seen = new Set();
    const out = [];
    for (const it of arr || []) {
      if (!it || !it.id || seen.has(it.id)) continue;
      seen.add(it.id);
      out.push(it);
    }
    return out;
  };
  const campaignCodes = w ? (w.missions || []).filter((m) => {
    const t = m.type || m.activity_type;
    return t === "code" || t === "refactor" || t === "write_tests" || t === "build_structure" || t === "measure_ops" || (t === "trace_structure" && !Array.isArray(m.options)) || (!t && (m.task || m.prompt));
  }) : [];
  const code = dedup([...campaignCodes, ...(PQC.codeBank || []).filter((x) => (x.week || x.w) === wk)]);
  const bugs = dedup((PQC.bugs || []).filter((x) => (x.week || x.w) === wk));
  const decompose = dedup((PQC.decompose || []).filter((x) => (x.week || x.w) === wk));
  const quiz = dedup([
    ...(PQC.bank || []).filter((x) => (x.week || x.w) === wk),
    ...(PQC.explain || []).filter((x) => (x.week || x.w) === wk)
  ]);
  const campaignParsons = w ? (w.missions || []).filter((m) => (m.type || m.activity_type) === "parsons") : [];
  const parsons = dedup([...campaignParsons, ...(PQC.parsons || []).filter((x) => (x.week || x.w) === wk)]);
  const bots = dedup((PQC.botLevels || []).filter((x) => (x.week || x.w) === wk));
  const all = dedup([...code, ...bugs, ...decompose, ...quiz, ...parsons, ...bots]);
  return {
    week: wk,
    world: w,
    meta,
    campaign: w ? (w.missions || []) : [],
    code,
    bugs,
    decompose,
    quiz,
    parsons,
    bots,
    all
  };
};

PQC._resetToDefaults = function resetPQCToDefaults() {
  PQC.skills = [];
  PQC.mis = {};
  PQC.bank = [];
  PQC.bugs = [];
  PQC.botApi = {};
  PQC.botLevels = [];
  PQC.worlds = [];
  PQC.duelCats = [];
  PQC.duelTiers = PQC_DEFAULT_DUEL_TIERS.map((x) => ({ ...x }));
  PQC.templates = [];
  PQC.arenaBots = [];
  PQC.bugbot = [];
  PQC.professor = [];
  PQC.parsons = [];
  PQC.golf = [];
  PQC.rooms = [];
  PQC.bosses = [];
  PQC.bossRules = { ...PQC_DEFAULT_BOSS_RULES };
  PQC.badges = [];
  PQC.skins = PQC_DEFAULT_SKINS.map((x) => ({ ...x }));
  PQC.pre = { examples: {} };
  PQC.decompose = [];
  PQC.codeBank = [];
  PQC.explain = [];
  PQC.checkpoints = [];
  PQC.diagnostic = null;
  PQC.items = [];
  PQC.projects = [];
  PQC.inClassSchedule = null;
  PQC.quizAliases = {};
  PQC.sandboxExamples = PQC_DEFAULT_SANDBOX_EXAMPLES.map((x) => x.slice());
  PQC.coach = null;
  PQC.activePack = null;
  delete PQC.FALLBACK_TOPIC_BY_WEEK;
  delete PQC.QUIZ_ALIAS_MAP;
  delete PQC.TEACHER_SANDBOX_EXAMPLES;
  delete PQC._cp1LegacyAdded;
  delete PQC._cp1LegacyCaptured;
  delete PQC._cp1LegacyMissionsByWeek;
  delete PQC._cp1MergedChunkKeys;
  PQC.getWeekCatalog = PQC._defaultGetWeekCatalog;
};
PQC._resetToDefaults();

const PQ_HARNESS = "# PyQuest Arena: the Python half of the engine. Loaded once into Pyodide.\n# Everything a student writes is run from here, so that it can be measured,\n# traced, fed input, plot-captured, and stopped when it runs away.\nimport ast\nimport base64\nimport builtins\nimport copy\nimport io\nimport json\nimport math\nimport os\nimport random\nimport re\nimport shutil\nimport sys\nimport time\nimport traceback\nimport types\nimport warnings\n\nos.environ[\"MPLBACKEND\"] = \"Agg\"\n\nSTUDENT = \"<student>\"\nTARGET = \"<target>\"\nRUN_DIR = \"/pq_run\"\nBLOCKED = {\"js\", \"pyodide\", \"pyodide_js\", \"_pyodide\", \"micropip\", \"pyodide_kernel\"}\n\n_real_import = builtins.__import__\n_real_monotonic = time.monotonic\ntime.sleep = lambda seconds=0: None  # waiting is instant here\n\n\ndef _prime_opcode_tracing():\n    # CPython only delivers per-operation events to sys.settrace() once some\n    # frame has asked for them; ask once now so the first measured run counts.\n    sys._getframe().f_trace_opcodes = True\n\n\n_prime_opcode_tracing()\n\n\nclass PQStop(BaseException):\n    \"\"\"Control flow the student's `except Exception:` cannot swallow.\"\"\"\n\n\nclass StepLimit(PQStop):\n    pass\n\n\nclass TimeBudgetExceeded(PQStop):\n    pass\n\n\nclass OutputLimit(PQStop):\n    pass\n\n\nclass NeedInput(PQStop):\n    pass\n\n\nclass BotHalt(PQStop):\n    def __init__(self, reason):\n        super().__init__(reason)\n        self.reason = reason\n\n\nclass Console:\n    \"\"\"`out` is stdout (graded). `err` is stderr (warnings/errors). `log` is combined stdout+prompts.\"\"\"\n\n    def __init__(self, cap=30000):\n        self.out = []\n        self.err = []\n        self.log = []\n        self.chunks = []\n        self.size = 0\n        self.cap = cap\n\n    def _add_chunk(self, kind, s):\n        if not s:\n            return\n        if self.chunks and self.chunks[-1][0] == kind:\n            self.chunks[-1][1] += s\n        else:\n            self.chunks.append([kind, s])\n\n    def write(self, s):\n        if not isinstance(s, str):\n            raise TypeError(\"write() argument must be str, not \" + type(s).__name__)\n        self.size += len(s)\n        if self.size > self.cap:\n            raise OutputLimit()\n        self.out.append(s)\n        self.log.append(s)\n        self._add_chunk(\"out\", s)\n        return len(s)\n\n    def write_err(self, s):\n        if not isinstance(s, str):\n            raise TypeError(\"write() argument must be str, not \" + type(s).__name__)\n        self.size += len(s)\n        if self.size > self.cap:\n            raise OutputLimit()\n        self.err.append(s)\n        self._add_chunk(\"err\", s)\n        return len(s)\n\n    def echo(self, s):\n        self.log.append(s)\n        self._add_chunk(\"echo\", s)\n\n    def flush(self):\n        pass\n\n    def isatty(self):\n        return False\n\n    @property\n    def text(self):\n        return \"\".join(self.out)\n\n    @property\n    def err_text(self):\n        return \"\".join(self.err)\n\n    @property\n    def shown(self):\n        return \"\".join(self.log)\n\n\nclass ErrStream:\n    def __init__(self, console):\n        self.console = console\n\n    def write(self, s):\n        return self.console.write_err(s)\n\n    def flush(self):\n        pass\n\n    def isatty(self):\n        return False\n\n\ndef short_repr(value, limit=80):\n    try:\n        r = repr(value)\n    except BaseException:  # a broken __repr__ must not break the game\n        r = \"<\" + type(value).__name__ + \">\"\n    if len(r) > limit:\n        r = r[: limit - 1] + \"\u2026\"\n    return r\n\n\ndef _to_json_value(value, depth=0):\n    \"\"\"Convert common Python & NumPy values to JSON-safe form for server grading.\"\"\"\n    if depth > 12:\n        return False, None\n    # Handle NumPy arrays and scalars cleanly without importing numpy eagerly\n    if type(value).__module__.startswith(\"numpy\"):\n        if hasattr(value, \"tolist\") and callable(value.tolist):\n            if getattr(value, \"size\", 1) > 5000:\n                return False, None\n            try:\n                value = value.tolist()\n            except Exception:\n                return False, None\n        elif hasattr(value, \"item\") and callable(value.item):\n            try:\n                value = value.item()\n            except Exception:\n                return False, None\n    if value is None or isinstance(value, (bool, int, str)):\n        return True, value\n    if isinstance(value, float):\n        if math.isfinite(value):\n            return True, value\n        return False, None\n    if isinstance(value, (list, tuple)):\n        if len(value) > 500:\n            return False, None\n        out = []\n        for item in value:\n            ok, conv = _to_json_value(item, depth + 1)\n            if not ok:\n                return False, None\n            out.append(conv)\n        return True, out\n    if isinstance(value, dict):\n        if len(value) > 200:\n            return False, None\n        if all(isinstance(k, str) for k in value.keys()):\n            out = {}\n            for k, v in value.items():\n                ok, conv = _to_json_value(v, depth + 1)\n                if not ok:\n                    return False, None\n                out[k] = conv\n            return True, out\n        pairs = []\n        for k, v in value.items():\n            ok_k, ck = _to_json_value(k, depth + 1)\n            ok_v, cv = _to_json_value(v, depth + 1)\n            if not ok_k or not ok_v:\n                return False, None\n            pairs.append([ck, cv])\n        pairs.sort(key=lambda kv: json.dumps(kv[0], sort_keys=True))\n        return True, {\"__dict_non_str__\": pairs}\n    return False, None\n\n\ndef _value_type_name(value):\n    if type(value).__module__.startswith(\"numpy\"):\n        if hasattr(value, \"tolist\") and callable(value.tolist):\n            if getattr(value, \"size\", 1) <= 5000:\n                try:\n                    return type(value.tolist()).__name__\n                except Exception:\n                    pass\n        elif hasattr(value, \"item\") and callable(value.item):\n            try:\n                return type(value.item()).__name__\n            except Exception:\n                pass\n    return type(value).__name__\n\n\n_HIDDEN_TYPES = (types.ModuleType, types.FunctionType, types.BuiltinFunctionType, types.MethodType, type)\n\n\nclass Snap:\n    \"\"\"Records what changed before each line runs, for the step-through view.\"\"\"\n\n    def __init__(self, console, cap=400):\n        self.console = console\n        self.cap = cap\n        self.steps = []\n        self.truncated = False\n        self.stack = []\n        self.seen = {}\n        self.global_seen = {}\n        self.out_pos = 0\n\n    def _vars_from(self, src):\n        res = {}\n        for k, v in list(src.items()):\n            if k.startswith(\"__\") or isinstance(v, _HIDDEN_TYPES):\n                continue\n            res[k] = short_repr(v, 60)\n        return res\n\n    def _emit(self, frame, extra=None):\n        if len(self.steps) >= self.cap:\n            self.truncated = True\n            return\n        fid = id(frame)\n        is_mod = frame.f_code.co_name == \"<module>\"\n        cur = self._vars_from(frame.f_globals if is_mod else frame.f_locals)\n        prev = self.seen.get(fid, {})\n        changed = {k: v for k, v in cur.items() if prev.get(k) != v}\n        removed = [k for k in prev if k not in cur]\n        self.seen[fid] = cur\n\n        # Track global variable mutations even while inside a function\n        g_cur = cur if is_mod else self._vars_from(frame.f_globals)\n        g_changed = {}\n        g_removed = []\n        if not is_mod:\n            g_changed = {k: v for k, v in g_cur.items() if self.global_seen.get(k) != v}\n            g_removed = [k for k in self.global_seen if k not in g_cur]\n        self.global_seen = g_cur\n\n        shown = self.console.shown\n        step = {\n            \"l\": frame.f_lineno,\n            \"d\": max(0, len(self.stack) - 1),\n            \"f\": frame.f_code.co_name,\n            \"v\": changed,\n            \"o\": shown[self.out_pos:],\n        }\n        if removed:\n            step[\"del\"] = removed\n        if g_changed:\n            step[\"gv\"] = g_changed\n        if g_removed:\n            step[\"gdel\"] = g_removed\n        self.out_pos = len(shown)\n        if extra:\n            step.update(extra)\n        self.steps.append(step)\n\n    def enter(self, frame):\n        self.stack.append(id(frame))\n\n    def line(self, frame):\n        self._emit(frame)\n\n    def leave(self, frame, value):\n        extra = {\"end\": 1}\n        if frame.f_code.co_name != \"<module>\":\n            extra[\"r\"] = short_repr(value, 60)\n        self._emit(frame, extra)\n        self.seen.pop(id(frame), None)\n        if self.stack:\n            self.stack.pop()\n\n\nclass Meter:\n    \"\"\"Counts executed lines, ops, and wall-clock time to halt runaway student code cleanly.\"\"\"\n\n    def __init__(self, line_budget=200000, count_ops=False, op_budget=1500000, snap=None, time_budget=4.5):\n        self.lines = 0\n        self.ops = 0\n        self.opcode_events = 0\n        self.line_budget = line_budget\n        self.op_budget = op_budget\n        self.count_ops = count_ops\n        self.snap = snap\n        self.time_budget = time_budget\n        self.start_time = _real_monotonic()\n\n    def start(self):\n        self.start_time = _real_monotonic()\n        sys.settrace(self._global)\n\n    @staticmethod\n    def stop():\n        sys.settrace(None)\n\n    def _global(self, frame, event, arg):\n        if frame.f_code.co_filename not in (STUDENT, TARGET):\n            return None\n        if self.count_ops and frame.f_code.co_filename == STUDENT:\n            frame.f_trace_opcodes = True\n        if self.snap is not None and frame.f_code.co_filename == STUDENT:\n            self.snap.enter(frame)\n        return self._local\n\n    def _local(self, frame, event, arg):\n        if event == \"line\":\n            self.lines += 1\n            if self.lines > self.line_budget:\n                raise StepLimit()\n            if self.time_budget is not None and (self.lines & 511) == 0:\n                if _real_monotonic() - self.start_time > self.time_budget:\n                    raise TimeBudgetExceeded()\n            if self.snap is not None:\n                self.snap.line(frame)\n        elif event == \"opcode\":\n            self.ops += 1\n            self.opcode_events += 1\n            if self.ops > self.op_budget:\n                raise StepLimit()\n        elif event == \"return\":\n            if self.snap is not None:\n                self.snap.leave(frame, arg)\n        return self._local\n\n\ndef _prepare_fs(files):\n    try:\n        os.chdir(\"/\")\n        shutil.rmtree(RUN_DIR, ignore_errors=True)\n        os.makedirs(RUN_DIR, exist_ok=True)\n        for name, text in (files or {}).items():\n            path = os.path.join(RUN_DIR, name)\n            os.makedirs(os.path.dirname(path), exist_ok=True)\n            with open(path, \"w\", encoding=\"utf-8\") as fh:\n                fh.write(text)\n        os.chdir(RUN_DIR)\n    except OSError:\n        pass\n\n\ndef _stdin_lines(stdin):\n    if stdin is None:\n        return []\n    if isinstance(stdin, str):\n        norm = stdin.replace(\"\\r\\n\", \"\\n\").replace(\"\\r\", \"\\n\")\n        text = norm[:-1] if norm.endswith(\"\\n\") else norm\n        return text.split(\"\\n\") if text != \"\" or norm == \"\\n\" else []\n    return [str(x).replace(\"\\r\\n\", \"\\n\").replace(\"\\r\", \"\") for x in stdin]\n\n\ndef _close_plots():\n    plt = sys.modules.get(\"matplotlib.pyplot\")\n    if plt is not None:\n        try:\n            plt.close(\"all\")\n        except Exception:\n            pass\n\n\ndef _capture_plots(limit=4):\n    plt = sys.modules.get(\"matplotlib.pyplot\")\n    if plt is None:\n        return []\n    plots = []\n    try:\n        figs = list(plt.get_fignums())[:limit]\n        for num in figs:\n            fig = plt.figure(num)\n            buf = io.BytesIO()\n            fig.savefig(buf, format=\"png\", dpi=110, bbox_inches=\"tight\")\n            b64 = base64.b64encode(buf.getvalue()).decode(\"ascii\")\n            plots.append(\"data:image/png;base64,\" + b64)\n    except Exception:\n        pass\n    finally:\n        _close_plots()\n    return plots\n\n\ndef _namespace(console, stdin, interactive, extra):\n    b = dict(builtins.__dict__)\n    queue = _stdin_lines(stdin)\n    last_prompt = [\"\"]\n\n    def _input(prompt=\"\"):\n        p = str(prompt)\n        last_prompt[0] = p\n        console.echo(p)\n        if not queue:\n            if interactive:\n                raise NeedInput()\n            raise EOFError(\"EOF when reading a line\")\n        line = queue.pop(0)\n        console.echo(line + \"\\n\")\n        return line\n\n    def _import(name, globals=None, locals=None, fromlist=(), level=0):\n        if name.split(\".\")[0] in BLOCKED:\n            raise ModuleNotFoundError(\"No module named '\" + name + \"'\")\n        return _real_import(name, globals, locals, fromlist, level)\n\n    def _help(*args, **kwargs):\n        print(\"help() is not available here. Use the Learning Coach instead.\")\n\n    b[\"input\"] = _input\n    b[\"__import__\"] = _import\n    b[\"help\"] = _help\n    b.pop(\"breakpoint\", None)\n    ns = {\"__name__\": \"__main__\", \"__builtins__\": b}\n    if extra:\n        ns.update(extra)\n    return ns, last_prompt\n\n\ndef _syntax_error(e):\n    text = (e.text or \"\").rstrip(\"\\n\")\n    lines = [\"  line %s\" % e.lineno]\n    if text:\n        stripped = text.lstrip()\n        pad = len(text) - len(stripped)\n        lines.append(\"    \" + stripped)\n        if e.offset:\n            lines.append(\"    \" + \" \" * max(0, e.offset - 1 - pad) + \"^\")\n    lines.append(\"%s: %s\" % (type(e).__name__, e.msg))\n    return {\n        \"type\": type(e).__name__,\n        \"msg\": e.msg,\n        \"line\": e.lineno,\n        \"col\": e.offset,\n        \"tb\": \"\\n\".join(lines),\n        \"syntax\": True,\n    }\n\n\ndef _runtime_error(e):\n    frames = []\n    tb = e.__traceback__\n    while tb is not None:\n        code = tb.tb_frame.f_code\n        if code.co_filename == STUDENT:\n            frames.append((tb.tb_lineno, code.co_name))\n        tb = tb.tb_next\n    if isinstance(e, SyntaxError):\n        return _syntax_error(e)\n    msg = str(e)\n    name = type(e).__name__\n    lines = [\"Traceback (most recent call last):\"]\n    lines += [\"  line %d, in %s\" % (ln, fn) for ln, fn in frames]\n    lines.append(name + (\": \" + msg if msg else \"\"))\n    return {\"type\": name, \"msg\": msg, \"line\": frames[-1][0] if frames else None, \"tb\": \"\\n\".join(lines)}\n\n\nclass Result:\n    __slots__ = (\"stdout\", \"stderr\", \"shown\", \"chunks\", \"error\", \"lines\", \"ops\", \"need_input\",\n                 \"input_prompt\", \"value\", \"has_value\", \"expr_printed\", \"halt\", \"steps\",\n                 \"truncated\", \"plots\")\n\n    def __init__(self):\n        self.stdout = \"\"\n        self.stderr = \"\"\n        self.shown = \"\"\n        self.chunks = []\n        self.error = None\n        self.lines = 0\n        self.ops = 0\n        self.need_input = False\n        self.input_prompt = \"\"\n        self.value = None\n        self.has_value = False\n        self.expr_printed = \"\"\n        self.halt = None\n        self.steps = None\n        self.truncated = False\n        self.plots = []\n\n\ndef _execute(code, stdin=None, files=None, expr=None, interactive=False, line_budget=200000,\n             count_ops=False, want_trace=False, extra=None, seed=0, time_budget=4.5,\n             capture_plots=False, op_budget=1500000, instrument_ops=False):\n    res = Result()\n    console = Console()\n    err_stream = ErrStream(console)\n    _prepare_fs(files)\n    _close_plots()\n    if seed is not None:\n        random.seed(seed)\n    snap = Snap(console) if want_trace else None\n    meter = Meter(line_budget, count_ops, op_budget=op_budget, snap=snap, time_budget=time_budget)\n    ns, last_prompt = _namespace(console, stdin, interactive, extra)\n    if count_ops and instrument_ops:\n        ns.update(_make_op_helpers(meter))\n    old_out, old_err = sys.stdout, sys.stderr\n    old_showwarning = warnings.showwarning\n    def _pq_showwarning(message, category, filename, lineno, file=None, line=None):\n        target = file if file is not None else err_stream\n        try:\n            target.write(warnings.formatwarning(message, category, filename, lineno, line))\n        except Exception:\n            pass\n    sys.stdout = console\n    sys.stderr = err_stream\n    warnings.showwarning = _pq_showwarning\n    try:\n        try:\n            compiled = _instrument_and_compile(code, STUDENT) if (count_ops and instrument_ops) else compile(code, STUDENT, \"exec\")\n        except SyntaxError as e:\n            res.error = _syntax_error(e)\n            compiled = None\n        except (ValueError, OverflowError) as e:\n            res.error = {\"type\": type(e).__name__, \"msg\": str(e), \"line\": None, \"tb\": str(e)}\n            compiled = None\n        if compiled is not None:\n            expr_code = compile(expr, \"<test>\", \"eval\") if expr is not None else None\n            if count_ops:\n                _prime_opcode_tracing()\n            meter.start()\n            try:\n                exec(compiled, ns)\n                if expr_code is not None:\n                    mark = len(console.out)\n                    res.value = eval(expr_code, ns)\n                    res.has_value = True\n                    res.expr_printed = \"\".join(console.out[mark:])\n            finally:\n                meter.stop()\n            # CPython 3.12+ installs per-code-object opcode tracing lazily on first entry;\n            # if a project step call_fn ran with 0 opcode events, take one clean quiet recount on the warmed code object.\n            if count_ops and instrument_ops and res.error is None and meter.opcode_events == 0 and expr_code is not None and meter.lines > 0:\n                q_console = Console()\n                q_meter = Meter(line_budget, True, op_budget=op_budget, snap=None, time_budget=time_budget)\n                q_extra = copy.deepcopy(extra) if extra else None\n                q_ns, _ = _namespace(q_console, stdin, False, q_extra)\n                q_ns.update(_make_op_helpers(q_meter))\n                sys.stdout = q_console\n                sys.stderr = ErrStream(q_console)\n                try:\n                    _prime_opcode_tracing()\n                    q_meter.start()\n                    try:\n                        exec(compiled, q_ns)\n                        eval(expr_code, q_ns)\n                    finally:\n                        q_meter.stop()\n                    if q_meter.ops > meter.ops:\n                        meter = q_meter\n                except BaseException:\n                    pass\n    except SystemExit:\n        pass\n    except NeedInput:\n        res.need_input = True\n        res.input_prompt = last_prompt[0]\n    except StepLimit:\n        res.error = {\"type\": \"StepLimit\", \"msg\": \"The program ran for too many steps.\", \"line\": None,\n                     \"tb\": \"Stopped: too many steps. Is there a loop that never ends?\"}\n    except TimeBudgetExceeded:\n        res.error = {\"type\": \"TimeLimit\", \"msg\": \"The program took too long and was stopped.\", \"line\": None,\n                     \"tb\": \"Stopped: the program ran for too long. Is there a loop that never ends?\"}\n    except OutputLimit:\n        res.error = {\"type\": \"OutputLimit\", \"msg\": \"The program printed too much.\", \"line\": None,\n                     \"tb\": \"Stopped: too much output. Is a loop printing forever?\"}\n    except BotHalt as h:\n        res.halt = h.reason\n    except BaseException as e:\n        res.error = _runtime_error(e)\n    finally:\n        sys.stdout, sys.stderr = old_out, old_err\n        warnings.showwarning = old_showwarning\n        if capture_plots and not res.need_input:\n            res.plots = _capture_plots()\n        else:\n            _close_plots()\n    res.stdout = console.text\n    res.stderr = console.err_text\n    res.shown = console.shown\n    res.chunks = console.chunks\n    res.lines = meter.lines\n    res.ops = meter.ops\n    if snap is not None:\n        res.steps = snap.steps\n        res.truncated = snap.truncated\n    return res\n\n\n# ---------------------------------------------------------------- commands\n\ndef cmd_run(spec):\n    extra = {}\n    if \"dataset\" in spec and spec[\"dataset\"] is not None:\n        extra[\"DATASET\"] = copy.deepcopy(spec[\"dataset\"])\n        extra[\"__pq_dataset__\"] = copy.deepcopy(spec[\"dataset\"])\n    if isinstance(spec.get(\"extra_json\"), dict):\n        for k, v in spec[\"extra_json\"].items():\n            if isinstance(k, str) and k.isidentifier() and not k.startswith(\"__\"):\n                extra[k] = copy.deepcopy(v)\n    expr = spec.get(\"expr\")\n    call_fn = spec.get(\"call_fn\")\n    if expr is None and isinstance(call_fn, str) and call_fn.isidentifier():\n        arg_name = \"__pq_dataset__\" if \"__pq_dataset__\" in extra else \"DATASET\"\n        expr = (\n            f\"({call_fn}({arg_name}) if '{call_fn}' in globals() and callable({call_fn}) \"\n            f\"else (RESULT if 'RESULT' in globals() else (result if 'result' in globals() else None)))\"\n        )\n    r = _execute(\n        spec[\"code\"],\n        stdin=spec.get(\"stdin\"),\n        files=spec.get(\"files\"),\n        expr=expr,\n        interactive=bool(spec.get(\"interactive\")),\n        line_budget=spec.get(\"budget\", 200000),\n        count_ops=bool(spec.get(\"ops\")),\n        want_trace=bool(spec.get(\"trace\")),\n        extra=extra or None,\n        seed=spec.get(\"seed\", 0),\n        time_budget=spec.get(\"time_budget\", 4.5),\n        capture_plots=bool(spec.get(\"plots\")),\n        op_budget=spec.get(\"op_budget\", 1500000),\n        instrument_ops=bool(spec.get(\"instrument_ops\") or (spec.get(\"ops\") and (call_fn or \"dataset\" in spec))),\n    )\n    out = {\n        \"stdout\": r.stdout,\n        \"stderr\": r.stderr,\n        \"shown\": r.shown,\n        \"chunks\": r.chunks,\n        \"error\": r.error,\n        \"lines\": r.lines,\n        \"ops\": r.ops,\n        \"need_input\": r.need_input,\n        \"input_prompt\": r.input_prompt,\n    }\n    if r.has_value:\n        out[\"has_value\"] = True\n        out[\"value\"] = short_repr(r.value, 500)\n        out[\"value_type\"] = _value_type_name(r.value)\n        ok_json, jval = _to_json_value(r.value)\n        if ok_json:\n            out[\"value_json\"] = jval\n    if r.plots:\n        out[\"plots\"] = r.plots\n    if r.steps is not None:\n        out[\"steps\"] = r.steps\n        out[\"truncated\"] = r.truncated\n    return out\n\n\ndef cmd_run_harness(spec):\n    \"\"\"Run ONLY student code against public/harness test inputs; server grades outputs.\"\"\"\n    results = []\n    ops = 0\n    lines = 0\n    tests = spec.get(\"tests\") or []\n    budget = spec.get(\"budget\", 200000)\n    count_ops = bool(spec.get(\"ops\"))\n    time_budget = spec.get(\"time_budget\", 6.0)\n    for i, t in enumerate(tests):\n        idx = t.get(\"idx\", i)\n        got = _execute(\n            spec[\"code\"],\n            stdin=t.get(\"stdin\"),\n            files=t.get(\"files\", spec.get(\"files\")),\n            expr=t.get(\"expr\"),\n            line_budget=budget,\n            count_ops=count_ops,\n            time_budget=time_budget,\n        )\n        ops += got.ops\n        lines += got.lines\n        row = {\"idx\": idx}\n        if got.error:\n            row[\"err\"] = got.error[\"type\"] + (\": \" + got.error[\"msg\"] if got.error.get(\"msg\") else \"\")\n            row[\"error\"] = got.error\n            row[\"out\"] = got.shown[-600:]\n        elif t.get(\"expr\") is not None:\n            row[\"val\"] = short_repr(got.value, 500)\n            row[\"val_type\"] = _value_type_name(got.value)\n            ok_json, jval = _to_json_value(got.value)\n            if ok_json:\n                row[\"val_json\"] = jval\n            if got.value is None and got.expr_printed.strip():\n                row[\"printed\"] = True\n        else:\n            row[\"out\"] = got.stdout[:3000]\n        results.append(row)\n    return {\"results\": results, \"ops\": ops, \"lines\": lines}\n\n\ndef cmd_run_buggy(spec):\n    \"\"\"Run ONLY public BugBot buggy function on student's arguments; server verifies counterexample.\"\"\"\n    try:\n        args = ast.literal_eval(\"(\" + spec[\"args\"].strip() + \",)\")\n    except Exception as e:\n        return {\"ok\": False, \"reason\": \"parse\", \"msg\": type(e).__name__}\n    call = spec[\"fn\"] + \"(*__args)\"\n    bug = _execute(spec[\"buggy\"], expr=call, extra={\"__args\": copy.deepcopy(args)}, line_budget=50000, time_budget=3.0)\n    err_txt = (bug.error[\"type\"] + (\": \" + bug.error[\"msg\"] if bug.error.get(\"msg\") else \"\")) if bug.error else None\n    return {\n        \"ok\": True,\n        \"args\": short_repr(args, 120)[1:-1].rstrip(\",\"),\n        \"got\": err_txt if err_txt else short_repr(bug.value, 180),\n        \"err\": err_txt,\n    }\n\n\nDIRS = ((0, -1), (1, 0), (0, 1), (-1, 0))  # north, east, south, west\n\n\nclass Bot:\n    def __init__(self, level):\n        self.grid = [list(row) for row in level[\"grid\"]]\n        self.h = len(self.grid)\n        self.w = max(len(r) for r in self.grid)\n        self.x = self.y = 0\n        self.d = 1\n        for y, row in enumerate(self.grid):\n            for x, c in enumerate(row):\n                if c in \"^>v<\":\n                    self.x, self.y, self.d = x, y, \"^>v<\".index(c)\n                    row[x] = \".\"\n        self.energy = int(level.get(\"energy\", 60))\n        self.max_actions = int(level.get(\"maxActions\", 400))\n        self.actions = 0\n        self.got = 0\n        self.events = []\n\n    def cell(self, x, y):\n        if y < 0 or y >= self.h or x < 0 or x >= len(self.grid[y]):\n            return \"#\"\n        return self.grid[y][x]\n\n    def _ahead(self, turn=0):\n        dx, dy = DIRS[(self.d + turn) % 4]\n        return self.x + dx, self.y + dy\n\n    @staticmethod\n    def _line():\n        f = sys._getframe(1)\n        while f is not None and f.f_code.co_filename != STUDENT:\n            f = f.f_back\n        return f.f_lineno if f is not None else 0\n\n    def _ev(self, kind, extra=None):\n        self.events.append([kind, self.x, self.y, self.d, self.energy, self._line(), extra])\n\n    def _act(self):\n        self.actions += 1\n        if self.actions > self.max_actions:\n            raise BotHalt(\"actions\")\n\n    def move(self):\n        self._act()\n        if self.energy <= 0:\n            self._ev(\"tired\")\n            raise BotHalt(\"energy\")\n        nx, ny = self._ahead()\n        c = self.cell(nx, ny)\n        if c == \"#\":\n            self._ev(\"bump\")\n            raise BotHalt(\"wall\")\n        if c == \"E\":\n            self._ev(\"bump\")\n            raise BotHalt(\"enemy\")\n        self.x, self.y = nx, ny\n        self.energy -= 1\n        if c == \"c\":\n            self.grid[ny][nx] = \".\"\n            self.got += 1\n            self._ev(\"move\", \"coin\")\n        else:\n            self._ev(\"move\")\n\n    def turn_left(self):\n        self._act()\n        self.d = (self.d + 3) % 4\n        self._ev(\"turn\")\n\n    def turn_right(self):\n        self._act()\n        self.d = (self.d + 1) % 4\n        self._ev(\"turn\")\n\n    def attack(self):\n        self._act()\n        if self.energy <= 0:\n            self._ev(\"tired\")\n            raise BotHalt(\"energy\")\n        nx, ny = self._ahead()\n        self.energy -= 1\n        if self.cell(nx, ny) == \"E\":\n            self.grid[ny][nx] = \".\"\n            self._ev(\"attack\", \"hit\")\n        else:\n            self._ev(\"attack\", \"miss\")\n\n    def say(self, *things):\n        self._ev(\"say\", \" \".join(str(t) for t in things)[:60])\n\n    def wall_ahead(self):\n        return self.cell(*self._ahead()) == \"#\"\n\n    def enemy_ahead(self):\n        return self.cell(*self._ahead()) == \"E\"\n\n    def path_ahead(self):\n        return self.cell(*self._ahead()) not in \"#E\"\n\n    def path_left(self):\n        return self.cell(*self._ahead(3)) not in \"#E\"\n\n    def path_right(self):\n        return self.cell(*self._ahead(1)) not in \"#E\"\n\n    def coin_ahead(self):\n        return self.cell(*self._ahead()) == \"c\"\n\n    def at_goal(self):\n        return self.cell(self.x, self.y) == \"G\"\n\n    def get_energy(self):\n        return self.energy\n\n    def coins_left(self):\n        return sum(row.count(\"c\") for row in self.grid)\n\n    def enemies_left(self):\n        return sum(row.count(\"E\") for row in self.grid)\n\n    def api(self):\n        return {\n            \"move\": self.move,\n            \"turn_left\": self.turn_left,\n            \"turn_right\": self.turn_right,\n            \"attack\": self.attack,\n            \"say\": self.say,\n            \"wall_ahead\": self.wall_ahead,\n            \"enemy_ahead\": self.enemy_ahead,\n            \"path_ahead\": self.path_ahead,\n            \"path_left\": self.path_left,\n            \"path_right\": self.path_right,\n            \"coin_ahead\": self.coin_ahead,\n            \"at_goal\": self.at_goal,\n            \"energy\": self.get_energy,\n            \"coins_left\": self.coins_left,\n            \"enemies_left\": self.enemies_left,\n        }\n\n\ndef _count_statements(tree):\n    n = 0\n    for node in ast.walk(tree):\n        if isinstance(node, ast.stmt):\n            if isinstance(node, ast.Expr) and isinstance(node.value, ast.Constant) and isinstance(node.value.value, str):\n                continue\n            if isinstance(node, ast.Pass):\n                continue\n            n += 1\n    return n\n\n\ndef cmd_bot(spec):\n    runs = []\n    statements = None\n    try:\n        statements = _count_statements(ast.parse(spec[\"code\"]))\n    except SyntaxError:\n        pass\n    for level in spec[\"maps\"]:\n        bot = Bot(level)\n        r = _execute(spec[\"code\"], extra=bot.api(), line_budget=spec.get(\"budget\", 60000), time_budget=4.0)\n        reason = \"goal\"\n        if r.error:\n            reason = \"error\"\n        elif r.halt:\n            reason = r.halt\n        elif not bot.at_goal():\n            reason = \"nogoal\"\n        elif spec.get(\"coins\") and bot.coins_left():\n            reason = \"coins\"\n        elif spec.get(\"clear\") and bot.enemies_left():\n            reason = \"enemies\"\n        runs.append({\n            \"events\": bot.events,\n            \"win\": reason == \"goal\",\n            \"reason\": reason,\n            \"error\": r.error,\n            \"energyUsed\": int(level.get(\"energy\", 60)) - bot.energy,\n            \"actions\": bot.actions,\n            \"coins\": bot.got,\n            \"shown\": r.shown[-400:],\n        })\n    return {\"runs\": runs, \"win\": all(x[\"win\"] for x in runs), \"statements\": statements}\n\n\ndef _tb_last_file_and_student_line(tb):\n    last_file = None\n    student_line = None\n    cur = tb\n    while cur is not None:\n        fn = cur.tb_frame.f_code.co_filename\n        if fn in (STUDENT, TARGET):\n            last_file = fn\n        if fn == STUDENT:\n            student_line = cur.tb_lineno\n        cur = cur.tb_next\n    return last_file, student_line\n\n\ndef cmd_run_write_tests(spec):\n    \"\"\"Run student assert suite in an isolated namespace against reference & mutant implementations.\"\"\"\n    code = spec.get(\"code\") or \"\"\n    cases = spec.get(\"cases\") or []\n    files = spec.get(\"files\")\n    budget = spec.get(\"budget\", 120000)\n    time_budget = spec.get(\"time_budget\", 4.0)\n    try:\n        tree = ast.parse(code)\n        student_compiled = compile(code, STUDENT, \"exec\")\n    except SyntaxError as e:\n        syn = _syntax_error(e)\n        err_str = syn[\"type\"] + (\": \" + syn[\"msg\"] if syn.get(\"msg\") else \"\")\n        rows = []\n        for i, c in enumerate(cases):\n            rows.append({\n                \"idx\": c.get(\"idx\", i),\n                \"id\": c.get(\"id\", \"case_\" + str(i)),\n                \"role\": (c.get(\"role\") or (\"reference\" if i == 0 else \"mutant\")).lower(),\n                \"label\": c.get(\"label\") or c.get(\"name\") or (\"Case \" + str(i + 1)),\n                \"verdict\": \"ERROR\",\n                \"assert_count\": 0,\n                \"err\": err_str,\n                \"error\": syn,\n                \"detail\": err_str,\n            })\n        return {\"ok\": False, \"assert_count\": 0, \"syntax_error\": syn, \"results\": rows, \"ops\": 0, \"lines\": 0}\n\n    assert_count = sum(1 for n in ast.walk(tree) if isinstance(n, ast.Assert))\n    results = []\n    total_ops = 0\n    total_lines = 0\n\n    for i, c in enumerate(cases):\n        idx = c.get(\"idx\", i)\n        cid = c.get(\"id\", \"case_\" + str(i))\n        role = (c.get(\"role\") or (\"reference\" if i == 0 else \"mutant\")).lower()\n        label = c.get(\"label\") or c.get(\"name\") or (\"Correct implementation\" if role == \"reference\" else \"Bug \" + str(i))\n        target_src = c.get(\"code\") or \"\"\n        console = Console()\n        err_stream = ErrStream(console)\n        _prepare_fs(files)\n        _close_plots()\n        random.seed(0)\n        meter = Meter(budget, count_ops=False, time_budget=time_budget)\n        ns, _ = _namespace(console, None, False, None)\n        old_out, old_err = sys.stdout, sys.stderr\n        sys.stdout = console\n        sys.stderr = err_stream\n        verdict = \"PASS\" if role == \"reference\" else \"MISSED\"\n        detail = \"All assertions passed.\" if role == \"reference\" else \"Assertions passed without catching this bug.\"\n        err_txt = None\n        err_obj = None\n        try:\n            target_compiled = compile(target_src, TARGET, \"exec\")\n            exec(target_compiled, ns)\n            meter.start()\n            try:\n                exec(student_compiled, ns)\n            finally:\n                meter.stop()\n        except SystemExit:\n            pass\n        except AssertionError as e:\n            _, st_line = _tb_last_file_and_student_line(e.__traceback__)\n            verdict = \"CAUGHT\"\n            msg = str(e).strip()\n            if role == \"reference\":\n                detail = (\"Assertion failed on line %d\" % st_line if st_line else \"Assertion failed\") + (\": \" + msg if msg else \"\")\n                err_obj = {\"type\": \"AssertionError\", \"msg\": msg, \"line\": st_line, \"tb\": detail}\n            else:\n                detail = (\"Caught by assert on line %d\" % st_line if st_line else \"Caught by assertion\") + (\": \" + msg if msg else \"\")\n        except (StepLimit, TimeBudgetExceeded, OutputLimit) as e:\n            last_file, _ = _tb_last_file_and_student_line(e.__traceback__)\n            if role == \"mutant\" and last_file == TARGET:\n                verdict = \"CAUGHT\"\n                detail = \"Caught runaway bug (\" + type(e).__name__ + \").\"\n            else:\n                verdict = \"ERROR\"\n                err_txt = type(e).__name__ + \": Execution limit reached\"\n                err_obj = {\"type\": type(e).__name__, \"msg\": \"Execution limit reached\", \"line\": None, \"tb\": err_txt}\n                detail = err_txt\n        except BaseException as e:\n            last_file, st_line = _tb_last_file_and_student_line(e.__traceback__)\n            if role == \"mutant\" and last_file == TARGET:\n                verdict = \"CAUGHT\"\n                msg = str(e).strip()\n                detail = \"Mutant crashed with \" + type(e).__name__ + (\": \" + msg if msg else \"\")\n            else:\n                verdict = \"ERROR\"\n                err_obj = _runtime_error(e)\n                err_txt = err_obj[\"type\"] + (\": \" + err_obj[\"msg\"] if err_obj.get(\"msg\") else \"\")\n                detail = err_txt\n        finally:\n            sys.stdout, sys.stderr = old_out, old_err\n            _close_plots()\n        total_ops += meter.ops\n        total_lines += meter.lines\n        row = {\n            \"idx\": idx,\n            \"id\": cid,\n            \"role\": role,\n            \"label\": label,\n            \"verdict\": verdict,\n            \"assert_count\": assert_count,\n            \"detail\": detail,\n        }\n        if err_txt:\n            row[\"err\"] = err_txt\n        if err_obj:\n            row[\"error\"] = err_obj\n        if console.shown:\n            row[\"shown\"] = console.shown[-400:]\n        results.append(row)\n    return {\"ok\": True, \"assert_count\": assert_count, \"results\": results, \"ops\": total_ops, \"lines\": total_lines}\n\n\ndef _is_mutable_default(node):\n    if isinstance(node, (ast.List, ast.Dict, ast.Set, ast.ListComp, ast.DictComp, ast.SetComp)):\n        return True\n    if isinstance(node, ast.Call) and isinstance(node.func, ast.Name) and node.func.id in (\"list\", \"dict\", \"set\", \"bytearray\"):\n        return True\n    return False\n\n\ndef _collect_target_names(target, out):\n    if isinstance(target, ast.Name):\n        out.add(target.id)\n    elif isinstance(target, (ast.Tuple, ast.List)):\n        for elt in target.elts:\n            _collect_target_names(elt, out)\n    elif isinstance(target, ast.Starred):\n        _collect_target_names(target.value, out)\n\n\ndef _base_name(node):\n    cur = node\n    while isinstance(cur, ast.Subscript):\n        cur = cur.value\n    return cur.id if isinstance(cur, ast.Name) else None\n\n\n_MUTATING_METHODS = {\n    \"append\", \"extend\", \"insert\", \"pop\", \"remove\", \"clear\",\n    \"update\", \"setdefault\", \"add\", \"discard\", \"sort\", \"reverse\", \"popitem\",\n}\n\n\ndef cmd_analyze(spec):\n    code = spec[\"code\"]\n    try:\n        tree = ast.parse(code)\n    except SyntaxError as e:\n        return {\"ok\": False, \"error\": _syntax_error(e)}\n\n    control_nodes = (ast.For, ast.AsyncFor, ast.While, ast.If, ast.With, ast.AsyncWith, ast.Try)\n    if hasattr(ast, \"TryStar\"):\n        control_nodes = control_nodes + (ast.TryStar,)\n\n    def depth_of(node, d=0):\n        best = d\n        if isinstance(node, ast.If):\n            for child in node.body:\n                nd = d + 1 if isinstance(child, control_nodes) else d\n                best = max(best, depth_of(child, nd))\n            if len(node.orelse) == 1 and isinstance(node.orelse[0], ast.If) and getattr(node.orelse[0], \"col_offset\", -1) == getattr(node, \"col_offset\", -2):\n                best = max(best, depth_of(node.orelse[0], d))\n            else:\n                for child in node.orelse:\n                    nd = d + 1 if isinstance(child, control_nodes) else d\n                    best = max(best, depth_of(child, nd))\n            return best\n        for child in ast.iter_child_nodes(node):\n            nd = d + 1 if isinstance(child, control_nodes) else d\n            best = max(best, depth_of(child, nd))\n        return best\n\n    names = set()\n    for node in ast.walk(tree):\n        if isinstance(node, ast.Name) and isinstance(node.ctx, ast.Store):\n            names.add(node.id)\n        elif isinstance(node, ast.arg):\n            names.add(node.arg)\n        elif isinstance(node, ast.ExceptHandler) and isinstance(node.name, str):\n            names.add(node.name)\n\n    fn_nodes = [n for n in ast.walk(tree) if isinstance(n, (ast.FunctionDef, ast.AsyncFunctionDef))]\n    docstrings = sum(1 for fn in fn_nodes if bool((ast.get_docstring(fn) or \"\").strip()))\n    mutable_defaults = 0\n    for fn in fn_nodes:\n        for d in (fn.args.defaults or []):\n            if _is_mutable_default(d):\n                mutable_defaults += 1\n        for d in (fn.args.kw_defaults or []):\n            if d is not None and _is_mutable_default(d):\n                mutable_defaults += 1\n\n    module_names = set()\n    def _walk_top_bindings(stmts):\n        for st in stmts:\n            if isinstance(st, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)):\n                continue\n            if isinstance(st, ast.Assign):\n                for t in st.targets:\n                    _collect_target_names(t, module_names)\n            elif isinstance(st, ast.AnnAssign):\n                _collect_target_names(st.target, module_names)\n            elif isinstance(st, ast.AugAssign):\n                _collect_target_names(st.target, module_names)\n            elif isinstance(st, (ast.For, ast.AsyncFor)):\n                _collect_target_names(st.target, module_names)\n                _walk_top_bindings(st.body)\n                _walk_top_bindings(st.orelse)\n            elif isinstance(st, ast.If):\n                _walk_top_bindings(st.body)\n                _walk_top_bindings(st.orelse)\n            elif isinstance(st, (ast.With, ast.AsyncWith)):\n                for item in st.items:\n                    if item.optional_vars is not None:\n                        _collect_target_names(item.optional_vars, module_names)\n                _walk_top_bindings(st.body)\n            elif isinstance(st, ast.Try):\n                _walk_top_bindings(st.body)\n                _walk_top_bindings(st.orelse)\n                _walk_top_bindings(st.finalbody)\n                for h in st.handlers:\n                    _walk_top_bindings(h.body)\n    _walk_top_bindings(tree.body)\n\n    global_writes = 0\n    for fn in fn_nodes:\n        fn_params = set()\n        for a in (getattr(fn.args, \"posonlyargs\", []) + fn.args.args + fn.args.kwonlyargs):\n            fn_params.add(a.arg)\n        if fn.args.vararg:\n            fn_params.add(fn.args.vararg.arg)\n        if fn.args.kwarg:\n            fn_params.add(fn.args.kwarg.arg)\n        declared_globals = set()\n        local_binds = set(fn_params)\n\n        def _scan_fn_nodes(node, collect_only=False):\n            nonlocal global_writes\n            for child in ast.iter_child_nodes(node):\n                if isinstance(child, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)):\n                    continue\n                if collect_only:\n                    if isinstance(child, ast.Global):\n                        for gn in child.names:\n                            declared_globals.add(gn)\n                    elif isinstance(child, ast.Assign):\n                        for t in child.targets:\n                            _collect_target_names(t, local_binds)\n                    elif isinstance(child, ast.AnnAssign):\n                        _collect_target_names(child.target, local_binds)\n                    elif isinstance(child, (ast.For, ast.AsyncFor)):\n                        _collect_target_names(child.target, local_binds)\n                    elif isinstance(child, (ast.With, ast.AsyncWith)):\n                        for itm in child.items:\n                            if itm.optional_vars is not None:\n                                _collect_target_names(itm.optional_vars, local_binds)\n                    elif isinstance(child, ast.ExceptHandler) and isinstance(child.name, str):\n                        local_binds.add(child.name)\n                    _scan_fn_nodes(child, True)\n                else:\n                    if isinstance(child, ast.Global):\n                        global_writes += max(1, len(child.names))\n                    elif isinstance(child, ast.AugAssign) and isinstance(child.target, ast.Name):\n                        nm = child.target.id\n                        if nm in module_names and nm not in local_binds and nm not in declared_globals:\n                            global_writes += 1\n                    elif isinstance(child, ast.Subscript) and isinstance(child.ctx, (ast.Store, ast.Del)):\n                        bn = _base_name(child.value)\n                        if bn and bn in module_names and bn not in local_binds and bn not in declared_globals:\n                            global_writes += 1\n                    elif isinstance(child, ast.Call) and isinstance(child.func, ast.Attribute) and child.func.attr in _MUTATING_METHODS:\n                        bn = _base_name(child.func.value)\n                        if bn and bn in module_names and bn not in local_binds and bn not in declared_globals:\n                            global_writes += 1\n                    _scan_fn_nodes(child, False)\n\n        _scan_fn_nodes(fn, True)\n        local_binds -= declared_globals\n        _scan_fn_nodes(fn, False)\n\n    max_func_lines = max(((getattr(fn, \"end_lineno\", fn.lineno) - fn.lineno + 1) for fn in fn_nodes), default=0)\n    assert_count = sum(1 for n in ast.walk(tree) if isinstance(n, ast.Assert))\n    code_lines = [ln for ln in code.split(\"\\n\") if ln.strip() and not ln.strip().startswith(\"#\")]\n    loop_vars = set(\"ijknxy_\")\n    short_name_list = sorted(n for n in names if len(n) == 1 and n not in loop_vars)\n    max_nesting = depth_of(tree)\n    return {\n        \"ok\": True,\n        \"statements\": _count_statements(tree),\n        \"chars\": len(\"\".join(ln.strip() for ln in code_lines)),\n        \"lines\": len(code_lines),\n        \"maxLine\": max((len(ln) for ln in code.split(\"\\n\")), default=0),\n        \"depth\": max_nesting,\n        \"max_nesting\": max_nesting,\n        \"shortNames\": short_name_list,\n        \"short_name_list\": short_name_list,\n        \"short_names\": len(short_name_list),\n        \"func_count\": len(fn_nodes),\n        \"docstrings\": docstrings,\n        \"mutable_defaults\": mutable_defaults,\n        \"global_writes\": global_writes,\n        \"max_func_lines\": max_func_lines,\n        \"assert_count\": assert_count,\n        \"semicolons\": any(\";\" in ln.split(\"#\")[0] and \"'\" not in ln and '\"' not in ln for ln in code_lines),\n        \"functions\": [n.name for n in fn_nodes],\n    }\n\n\n# ---------------------------------------------------------------- DSA Real Object Tracer & Exact Op Counter\n\nDRIVER = \"<driver>\"\n\n\ndef _safe_getattr(obj, names, default=None):\n    for name in names:\n        try:\n            if hasattr(obj, name):\n                val = getattr(obj, name)\n                if not callable(val):\n                    return val\n        except BaseException:\n            pass\n    return default\n\n\ndef _safe_len(obj):\n    try:\n        return len(obj)\n    except BaseException:\n        return None\n\n\ndef _is_node_like(obj):\n    if obj is None or isinstance(obj, (bool, int, float, str, bytes, list, tuple, dict, set, frozenset, types.ModuleType, type)):\n        return False\n    if callable(obj):\n        return False\n    return hasattr(obj, \"next\") or hasattr(obj, \"_next\")\n\n\ndef _node_val(node):\n    for attr in (\"value\", \"val\", \"data\", \"item\", \"key\", \"_value\", \"_val\", \"_data\", \"element\"):\n        if hasattr(node, attr):\n            try:\n                v = getattr(node, attr)\n                if not callable(v):\n                    return v\n            except BaseException:\n                pass\n    return node\n\n\ndef _node_next(node):\n    for attr in (\"next\", \"_next\", \"nxt\"):\n        if hasattr(node, attr):\n            try:\n                v = getattr(node, attr)\n                if not callable(v):\n                    return v\n            except BaseException:\n                pass\n    return None\n\n\ndef _tree_children(node):\n    left = _safe_getattr(node, (\"left\", \"_left\", \"l\"), None)\n    right = _safe_getattr(node, (\"right\", \"_right\", \"r\"), None)\n    return left, right\n\n\ndef _find_attr_list(obj, names):\n    if isinstance(obj, list):\n        return obj\n    if isinstance(obj, tuple):\n        return list(obj)\n    # collections.deque check without mandatory import\n    if type(obj).__name__ == \"deque\" and hasattr(obj, \"popleft\"):\n        try:\n            return list(obj)\n        except BaseException:\n            pass\n    for name in names:\n        v = _safe_getattr(obj, (name,), None)\n        if isinstance(v, list):\n            return v\n        if isinstance(v, tuple):\n            return list(v)\n        if v is not None and type(v).__name__ == \"deque\" and hasattr(v, \"popleft\"):\n            try:\n                return list(v)\n            except BaseException:\n                pass\n    return None\n\n\ndef _extract_array_snapshot(obj, prev_meta):\n    buf = _find_attr_list(obj, (\"_data\", \"data\", \"_items\", \"items\", \"_buf\", \"buf\", \"_arr\", \"arr\", \"_array\", \"array\", \"_slots\", \"slots\", \"_storage\", \"storage\"))\n    if buf is None:\n        buf = []\n    cap_raw = _safe_getattr(obj, (\"_capacity\", \"capacity\", \"_cap\", \"cap\"), None)\n    size_raw = _safe_getattr(obj, (\"_size\", \"size\", \"_n\", \"n\", \"_len\", \"_count\", \"count\"), None)\n    if size_raw is None:\n        sl = _safe_len(obj)\n        if sl is not None and not isinstance(obj, (str, bytes)):\n            size_raw = sl\n        else:\n            size_raw = len(buf)\n    size = int(size_raw) if isinstance(size_raw, int) else len(buf)\n    cap = int(cap_raw) if isinstance(cap_raw, int) else max(len(buf), size)\n    shown_cap = min(max(cap, len(buf)), 64)\n    cells = []\n    for i in range(shown_cap):\n        raw_v = buf[i] if i < len(buf) else None\n        occupied = i < size\n        cells.append({\n            \"index\": i,\n            \"value\": short_repr(raw_v, 32) if occupied else (\"\" if raw_v is None else short_repr(raw_v, 24)),\n            \"occupied\": occupied,\n            \"rawNone\": raw_v is None,\n        })\n    prev_cap = prev_meta.get(\"capacity\") if isinstance(prev_meta, dict) else None\n    resized = prev_cap is not None and cap != prev_cap\n    prev_meta[\"capacity\"] = cap\n    return {\n        \"kind\": \"dynamic_array\",\n        \"typeName\": type(obj).__name__,\n        \"size\": size,\n        \"capacity\": cap,\n        \"prevCapacity\": prev_cap,\n        \"resized\": resized,\n        \"truncated\": cap > shown_cap,\n        \"cells\": cells,\n        \"raw\": {\n            \"size\": size,\n            \"capacity\": cap,\n            \"buffer\": [short_repr(x, 32) for x in buf[:32]],\n        },\n    }\n\n\ndef _extract_linked_list_snapshot(obj, ns, prev_meta):\n    seen_nodes = prev_meta.setdefault(\"seen_nodes\", {})\n    head = None\n    tail = None\n    declared_size = None\n    if obj is None:\n        head = None\n    elif _is_node_like(obj):\n        head = obj\n    else:\n        head = _safe_getattr(obj, (\"head\", \"_head\", \"first\", \"_first\"), None)\n        tail = _safe_getattr(obj, (\"tail\", \"_tail\", \"last\", \"_last\"), None)\n        declared_size = _safe_getattr(obj, (\"_size\", \"size\", \"_n\", \"n\", \"_len\", \"_count\", \"count\"), None)\n        if declared_size is None:\n            declared_size = _safe_len(obj)\n\n    nodes = []\n    visited = {}\n    cycle_to = None\n    truncated = False\n    tail_id = id(tail) if tail is not None else None\n    cur = head\n    limit = 32\n    while cur is not None:\n        cid = id(cur)\n        if cid in visited:\n            cycle_to = visited[cid]\n            if nodes:\n                nodes[-1][\"cycleTo\"] = cycle_to\n            break\n        if len(nodes) >= limit:\n            truncated = True\n            break\n        idx = len(nodes)\n        visited[cid] = idx\n        val = _node_val(cur)\n        seen_nodes[cid] = cur\n        nxt = _node_next(cur)\n        nodes.append({\n            \"index\": idx,\n            \"addr\": cid,\n            \"label\": \"N\" + str(idx),\n            \"value\": short_repr(val, 32),\n            \"hasNext\": nxt is not None,\n            \"isHead\": idx == 0,\n            \"isTail\": (tail_id is not None and cid == tail_id),\n        })\n        cur = nxt\n\n    # Detect detached/orphaned nodes from namespace variables or previously created nodes\n    orphans = []\n    orphan_ids = set()\n    candidates = []\n    if isinstance(ns, dict):\n        for k, v in ns.items():\n            if k.startswith(\"__\"):\n                continue\n            if _is_node_like(v):\n                candidates.append((k, v))\n    for cid, node_ref in list(seen_nodes.items()):\n        if cid not in visited and cid not in orphan_ids:\n            candidates.append((None, node_ref))\n    for var_name, node_ref in candidates:\n        cid = id(node_ref)\n        if cid in visited or cid in orphan_ids:\n            continue\n        orphan_ids.add(cid)\n        nxt = _node_next(node_ref)\n        orphans.append({\n            \"var\": var_name,\n            \"addr\": cid,\n            \"value\": short_repr(_node_val(node_ref), 32),\n            \"nextValue\": short_repr(_node_val(nxt), 24) if nxt is not None else None,\n        })\n        if len(orphans) >= 8:\n            break\n\n    size_mismatch = None\n    if isinstance(declared_size, int) and cycle_to is None and not truncated and declared_size != len(nodes):\n        size_mismatch = {\"declared\": declared_size, \"reachable\": len(nodes)}\n\n    return {\n        \"kind\": \"linked_list\",\n        \"typeName\": type(obj).__name__ if obj is not None else \"NoneType\",\n        \"nodes\": nodes,\n        \"hasCycle\": cycle_to is not None,\n        \"cycleTo\": cycle_to,\n        \"truncated\": truncated,\n        \"declaredSize\": declared_size if isinstance(declared_size, int) else None,\n        \"sizeMismatch\": size_mismatch,\n        \"orphans\": orphans,\n        \"raw\": {\n            \"chain\": [n[\"value\"] for n in nodes],\n            \"hasCycle\": cycle_to is not None,\n            \"cycleTo\": cycle_to,\n            \"orphans\": [o[\"value\"] for o in orphans],\n        },\n    }\n\n\ndef _extract_ring_buffer_snapshot(obj):\n    buf = _find_attr_list(obj, (\"_buf\", \"buf\", \"_buffer\", \"buffer\", \"_data\", \"data\", \"_items\", \"items\", \"_slots\", \"slots\"))\n    if buf is None:\n        buf = []\n    cap_raw = _safe_getattr(obj, (\"_capacity\", \"capacity\", \"_cap\", \"cap\", \"_max_size\", \"max_size\"), None)\n    head_raw = _safe_getattr(obj, (\"_head\", \"head\", \"_front\", \"front\", \"_read\", \"read_idx\", \"_start\", \"start\"), None)\n    tail_raw = _safe_getattr(obj, (\"_tail\", \"tail\", \"_rear\", \"rear\", \"_write\", \"write_idx\", \"_idx\", \"idx\", \"_end\", \"end\"), None)\n    size_raw = _safe_getattr(obj, (\"_size\", \"size\", \"_count\", \"count\", \"_n\", \"n\", \"_len\"), None)\n    if size_raw is None:\n        sl = _safe_len(obj)\n        size_raw = sl if isinstance(sl, int) else sum(1 for x in buf if x is not None)\n    cap = int(cap_raw) if isinstance(cap_raw, int) and cap_raw > 0 else max(len(buf), 1)\n    size = int(size_raw) if isinstance(size_raw, int) else 0\n    head = int(head_raw) if isinstance(head_raw, int) else 0\n    tail = int(tail_raw) if isinstance(tail_raw, int) else ((head + size) % cap if cap > 0 else 0)\n\n    occupied_set = set()\n    if cap > 0 and size > 0:\n        for k in range(min(size, cap)):\n            occupied_set.add((head + k) % cap)\n\n    shown_cap = min(cap, 32)\n    slots = []\n    for i in range(shown_cap):\n        raw_v = buf[i] if i < len(buf) else None\n        occ = i in occupied_set if size_raw is not None else (raw_v is not None)\n        slots.append({\n            \"index\": i,\n            \"value\": short_repr(raw_v, 28) if occ or raw_v is not None else \"\",\n            \"occupied\": occ,\n            \"isHead\": (i == (head % cap)) if cap > 0 else False,\n            \"isTail\": (i == (tail % cap)) if cap > 0 else False,\n        })\n    wrapped = (size > 0 and cap > 0 and (head % cap) >= (tail % cap))\n    return {\n        \"kind\": \"ring_buffer\",\n        \"typeName\": type(obj).__name__,\n        \"capacity\": cap,\n        \"size\": size,\n        \"head\": head % cap if cap > 0 else 0,\n        \"tail\": tail % cap if cap > 0 else 0,\n        \"wrapped\": wrapped,\n        \"isFull\": size >= cap and cap > 0,\n        \"isEmpty\": size <= 0,\n        \"slots\": slots,\n        \"raw\": {\n            \"capacity\": cap,\n            \"size\": size,\n            \"head\": head,\n            \"tail\": tail,\n            \"buf\": [short_repr(x, 24) for x in buf[:32]],\n        },\n    }\n\n\ndef _extract_stack_queue_snapshot(obj, kind):\n    buf = _find_attr_list(obj, (\"_data\", \"data\", \"_items\", \"items\", \"_stack\", \"stack\", \"_queue\", \"queue\", \"_buf\", \"buf\", \"_elements\", \"elements\"))\n    if buf is None:\n        # Check linked-list backed stack/queue\n        top_node = _safe_getattr(obj, (\"top\", \"_top\", \"head\", \"_head\", \"front\", \"_front\"), None)\n        if top_node is not None and _is_node_like(top_node):\n            buf = []\n            seen = set()\n            cur = top_node\n            while cur is not None and id(cur) not in seen and len(buf) < 40:\n                seen.add(id(cur))\n                buf.append(_node_val(cur))\n                cur = _node_next(cur)\n        else:\n            buf = []\n    cap_raw = _safe_getattr(obj, (\"_capacity\", \"capacity\", \"_cap\", \"cap\"), None)\n    items = [short_repr(x, 32) for x in buf[:40]]\n    return {\n        \"kind\": kind,\n        \"typeName\": type(obj).__name__,\n        \"size\": len(buf),\n        \"capacity\": int(cap_raw) if isinstance(cap_raw, int) else None,\n        \"items\": items,\n        \"topIndex\": len(items) - 1 if items else None,\n        \"frontIndex\": 0 if items else None,\n        \"rearIndex\": len(items) - 1 if items else None,\n        \"truncated\": len(buf) > 40,\n        \"raw\": {\n            \"size\": len(buf),\n            \"items\": items,\n        },\n    }\n\n\ndef _extract_hash_table_snapshot(obj):\n    if isinstance(obj, dict):\n        entries = [{\"key\": short_repr(k, 24), \"value\": short_repr(v, 24)} for k, v in list(obj.items())[:32]]\n        return {\n            \"kind\": \"hash_table\",\n            \"mode\": \"dict\",\n            \"typeName\": \"dict\",\n            \"size\": len(obj),\n            \"capacity\": max(8, len(obj)),\n            \"loadFactor\": round(len(obj) / max(8, len(obj)), 3),\n            \"tombstones\": 0,\n            \"slots\": [{\"index\": i, \"status\": \"occupied\", \"entries\": [e]} for i, e in enumerate(entries)],\n            \"raw\": {short_repr(k, 20): short_repr(v, 24) for k, v in list(obj.items())[:24]},\n        }\n    table = _find_attr_list(obj, (\"_buckets\", \"buckets\", \"_table\", \"table\", \"_slots\", \"slots\", \"_data\", \"data\", \"_entries\", \"entries\"))\n    if table is None:\n        table = []\n    tomb_obj = _safe_getattr(obj, (\"_TOMBSTONE\", \"TOMBSTONE\", \"_DELETED\", \"DELETED\", \"_tombstone\", \"tombstone\"), None)\n    cap = len(table)\n    is_chaining = any(isinstance(b, list) for b in table)\n    slots = []\n    size_est = 0\n    tombstones = 0\n    for i, slot in enumerate(table[:32]):\n        if is_chaining:\n            chain = slot if isinstance(slot, list) else ([] if slot is None else [slot])\n            entries = []\n            for item in chain[:8]:\n                if isinstance(item, (tuple, list)) and len(item) == 2:\n                    entries.append({\"key\": short_repr(item[0], 20), \"value\": short_repr(item[1], 20)})\n                else:\n                    entries.append({\"key\": short_repr(item, 24), \"value\": None})\n            size_est += len(chain)\n            slots.append({\"index\": i, \"status\": \"occupied\" if entries else \"empty\", \"entries\": entries})\n        else:\n            is_tomb = (\n                (tomb_obj is not None and slot is tomb_obj)\n                or (isinstance(slot, str) and slot.upper() in (\"DEL\", \"DELETED\", \"<DELETED>\", \"TOMBSTONE\", \"<TOMBSTONE>\"))\n                or (slot is not None and type(slot) is object)\n            )\n            if slot is None:\n                slots.append({\"index\": i, \"status\": \"empty\", \"entries\": []})\n            elif is_tomb:\n                tombstones += 1\n                slots.append({\"index\": i, \"status\": \"tombstone\", \"entries\": []})\n            else:\n                size_est += 1\n                if isinstance(slot, (tuple, list)) and len(slot) == 2:\n                    ent = {\"key\": short_repr(slot[0], 20), \"value\": short_repr(slot[1], 20)}\n                else:\n                    ent = {\"key\": short_repr(slot, 24), \"value\": None}\n                slots.append({\"index\": i, \"status\": \"occupied\", \"entries\": [ent]})\n    size_raw = _safe_getattr(obj, (\"_size\", \"size\", \"_count\", \"count\", \"_n\", \"n\"), None)\n    size = int(size_raw) if isinstance(size_raw, int) else size_est\n    return {\n        \"kind\": \"hash_table\",\n        \"mode\": \"chaining\" if is_chaining else \"open_addressing\",\n        \"typeName\": type(obj).__name__,\n        \"size\": size,\n        \"capacity\": cap,\n        \"loadFactor\": round(size / cap, 3) if cap > 0 else 0,\n        \"tombstones\": tombstones,\n        \"slots\": slots,\n        \"raw\": {\"size\": size, \"capacity\": cap, \"tombstones\": tombstones},\n    }\n\n\ndef _extract_heap_snapshot(obj):\n    buf = _find_attr_list(obj, (\"_data\", \"data\", \"_heap\", \"heap\", \"_items\", \"items\", \"_arr\", \"arr\"))\n    if buf is None:\n        buf = []\n    items = [short_repr(x, 24) for x in buf[:31]]\n    violations = []\n    for i in range(1, min(len(buf), 31)):\n        p = (i - 1) // 2\n        try:\n            if buf[i] < buf[p]:\n                violations.append(i)\n        except BaseException:\n            pass\n    return {\n        \"kind\": \"heap\",\n        \"typeName\": type(obj).__name__,\n        \"size\": len(buf),\n        \"items\": items,\n        \"violations\": violations,\n        \"raw\": {\"size\": len(buf), \"items\": items},\n    }\n\n\ndef _extract_tree_snapshot(obj, kind):\n    root = obj if (obj is not None and (hasattr(obj, \"left\") or hasattr(obj, \"right\") or hasattr(obj, \"_left\") or hasattr(obj, \"_right\"))) else _safe_getattr(obj, (\"root\", \"_root\"), None)\n    visited = set()\n    state = {\"count\": 0, \"height\": 0, \"hasCycle\": False}\n\n    def walk(node, depth):\n        if node is None:\n            return None\n        if depth > 6 or state[\"count\"] >= 31:\n            return {\"value\": \"\u2026\", \"truncated\": True, \"left\": None, \"right\": None}\n        nid = id(node)\n        if nid in visited:\n            state[\"hasCycle\"] = True\n            return {\"value\": short_repr(_node_val(node), 20), \"cycle\": True, \"left\": None, \"right\": None}\n        visited.add(nid)\n        state[\"count\"] += 1\n        if depth + 1 > state[\"height\"]:\n            state[\"height\"] = depth + 1\n        left, right = _tree_children(node)\n        out = {\n            \"addr\": nid,\n            \"value\": short_repr(_node_val(node), 24),\n            \"left\": walk(left, depth + 1),\n            \"right\": walk(right, depth + 1),\n        }\n        visited.discard(nid)\n        return out\n\n    tree_root = walk(root, 0)\n    return {\n        \"kind\": kind,\n        \"typeName\": type(obj).__name__ if obj is not None else \"NoneType\",\n        \"root\": tree_root,\n        \"nodeCount\": state[\"count\"],\n        \"height\": state[\"height\"],\n        \"hasCycle\": state[\"hasCycle\"],\n        \"raw\": {\"nodeCount\": state[\"count\"], \"height\": state[\"height\"], \"hasCycle\": state[\"hasCycle\"]},\n    }\n\n\ndef _extract_graph_snapshot(obj, ns):\n    adj = obj if isinstance(obj, dict) else _safe_getattr(obj, (\"_adj\", \"adj\", \"graph\", \"neighbors\", \"_graph\"), None)\n    nodes = []\n    edges = []\n    if isinstance(adj, dict):\n        seen_nodes = []\n        for u, nbrs in list(adj.items())[:24]:\n            su = short_repr(u, 20)\n            if su not in seen_nodes:\n                seen_nodes.append(su)\n            if isinstance(nbrs, dict):\n                for v, w in list(nbrs.items())[:24]:\n                    sv = short_repr(v, 20)\n                    if sv not in seen_nodes:\n                        seen_nodes.append(sv)\n                    edges.append({\"from\": su, \"to\": sv, \"weight\": short_repr(w, 12)})\n            elif isinstance(nbrs, (list, tuple, set)):\n                for item in list(nbrs)[:24]:\n                    if isinstance(item, tuple) and len(item) == 2:\n                        sv = short_repr(item[0], 20)\n                        if sv not in seen_nodes:\n                            seen_nodes.append(sv)\n                        edges.append({\"from\": su, \"to\": sv, \"weight\": short_repr(item[1], 12)})\n                    else:\n                        sv = short_repr(item, 20)\n                        if sv not in seen_nodes:\n                            seen_nodes.append(sv)\n                        edges.append({\"from\": su, \"to\": sv})\n        nodes = seen_nodes\n    visited = []\n    frontier = []\n    if isinstance(ns, dict):\n        v_obj = ns.get(\"visited\")\n        if isinstance(v_obj, (set, list, tuple)):\n            visited = [short_repr(x, 20) for x in list(v_obj)[:32]]\n        f_obj = ns.get(\"frontier\") or ns.get(\"queue\") or ns.get(\"q\")\n        if isinstance(f_obj, (list, tuple, set)) or (f_obj is not None and type(f_obj).__name__ == \"deque\"):\n            try:\n                frontier = [short_repr(x, 20) for x in list(f_obj)[:32]]\n            except BaseException:\n                pass\n    return {\n        \"kind\": \"graph\",\n        \"typeName\": type(obj).__name__ if obj is not None else \"NoneType\",\n        \"nodes\": nodes,\n        \"edges\": edges,\n        \"visited\": visited,\n        \"frontier\": frontier,\n        \"raw\": {\"nodes\": nodes, \"edges\": len(edges), \"visited\": visited, \"frontier\": frontier},\n    }\n\n\ndef _extract_structure_snapshot(obj, structure_type, ns, prev_meta):\n    st = (structure_type or \"\").strip().lower()\n    if st in (\"array\", \"dynamic_array\"):\n        return _extract_array_snapshot(obj, prev_meta)\n    if st == \"linked_list\":\n        return _extract_linked_list_snapshot(obj, ns, prev_meta)\n    if st == \"ring_buffer\":\n        return _extract_ring_buffer_snapshot(obj)\n    if st in (\"stack\", \"queue\"):\n        return _extract_stack_queue_snapshot(obj, st)\n    if st == \"hash_table\":\n        return _extract_hash_table_snapshot(obj)\n    if st == \"heap\":\n        return _extract_heap_snapshot(obj)\n    if st in (\"bst\", \"tree\"):\n        return _extract_tree_snapshot(obj, st)\n    if st == \"graph\":\n        return _extract_graph_snapshot(obj, ns)\n    # Auto-detect fallback\n    if _is_node_like(obj) or hasattr(obj, \"head\") or hasattr(obj, \"_head\"):\n        return _extract_linked_list_snapshot(obj, ns, prev_meta)\n    if hasattr(obj, \"root\") or hasattr(obj, \"_root\") or hasattr(obj, \"left\"):\n        return _extract_tree_snapshot(obj, \"tree\")\n    if isinstance(obj, dict):\n        return _extract_hash_table_snapshot(obj)\n    return _extract_array_snapshot(obj, prev_meta)\n\n\ndef _auto_pick_watch_var(ns, structure_type):\n    if not isinstance(ns, dict):\n        return None\n    skip = {\"__builtins__\", \"__name__\", \"__doc__\", \"__package__\"}\n    candidates = []\n    for k, v in ns.items():\n        if k in skip or k.startswith(\"__\"):\n            continue\n        if isinstance(v, (types.ModuleType, type)) or callable(v):\n            continue\n        candidates.append((k, v))\n    if not candidates:\n        return None\n    # Prefer the most recently bound user object matching structure_type\n    for k, v in reversed(candidates):\n        if structure_type == \"linked_list\" and (_is_node_like(v) or hasattr(v, \"head\") or hasattr(v, \"_head\")):\n            return k\n        if structure_type in (\"ring_buffer\", \"dynamic_array\", \"array\") and not isinstance(v, (int, float, str, bool)):\n            return k\n        if not isinstance(v, (int, float, str, bool)):\n            return k\n    return candidates[-1][0]\n\n\ndef cmd_trace_structure(spec):\n    \"\"\"Execute real student Python code + driver snippet and extract real object state snapshots.\"\"\"\n    code = spec.get(\"code\") or \"\"\n    driver_code = spec.get(\"driver\") or spec.get(\"driver_code\") or \"\"\n    watch_var = (spec.get(\"watch_var\") or \"\").strip()\n    structure_type = (spec.get(\"structure_type\") or \"dynamic_array\").strip().lower()\n    max_steps = max(1, min(120, int(spec.get(\"max_steps\") or 40)))\n    time_budget = float(spec.get(\"time_budget\") or 4.5)\n\n    console = Console()\n    ns, _ = _namespace(console, None, False, None)\n    _prepare_fs(spec.get(\"files\"))\n    random.seed(0)\n\n    try:\n        student_compiled = compile(code, STUDENT, \"exec\")\n    except SyntaxError as e:\n        return {\"ok\": False, \"structure_type\": structure_type, \"steps\": [], \"stdout\": \"\", \"error\": _syntax_error(e)}\n\n    use_driver = bool(driver_code.strip())\n    driver_compiled = None\n    driver_lines = driver_code.splitlines() if use_driver else code.splitlines()\n    if use_driver:\n        try:\n            driver_compiled = compile(driver_code, DRIVER, \"exec\")\n        except SyntaxError as e:\n            return {\"ok\": False, \"structure_type\": structure_type, \"steps\": [], \"stdout\": \"\", \"error\": _syntax_error(e)}\n\n    steps = []\n    truncated = False\n    error = None\n    prev_meta = {}\n    is_recursion = structure_type in (\"recursion\", \"call_stack\")\n\n    old_out, old_err = sys.stdout, sys.stderr\n    sys.stdout, sys.stderr = console, ErrStream(console)\n    start_time = _real_monotonic()\n    line_count = [0]\n    line_budget = int(spec.get(\"budget\") or 120000)\n\n    def _check_budget():\n        line_count[0] += 1\n        if line_count[0] > line_budget:\n            raise StepLimit()\n        if (line_count[0] & 255) == 0 and (_real_monotonic() - start_time) > time_budget:\n            raise TimeBudgetExceeded()\n\n    try:\n        if is_recursion:\n            call_stack = []\n\n            def _rec_global(frame, event, arg):\n                fn = frame.f_code.co_filename\n                if fn not in (STUDENT, DRIVER):\n                    return None\n                if fn == STUDENT and frame.f_code.co_name != \"<module>\":\n                    if len(steps) < max_steps:\n                        args_map = {}\n                        code_obj = frame.f_code\n                        varnames = code_obj.co_varnames[: code_obj.co_argcount + code_obj.co_kwonlyargcount]\n                        for vn in varnames:\n                            if vn in frame.f_locals:\n                                args_map[vn] = short_repr(frame.f_locals[vn], 40)\n                        entry = {\n                            \"func\": code_obj.co_name,\n                            \"args\": args_map,\n                            \"line\": frame.f_lineno,\n                            \"depth\": len(call_stack),\n                        }\n                        call_stack.append(entry)\n                        arg_txt = \", \".join(k + \"=\" + v for k, v in args_map.items())\n                        steps.append({\n                            \"step\": len(steps),\n                            \"line\": frame.f_lineno,\n                            \"op\": \"call \" + code_obj.co_name + \"(\" + arg_txt + \")\",\n                            \"snapshot\": {\n                                \"kind\": \"call_stack\",\n                                \"event\": \"call\",\n                                \"func\": code_obj.co_name,\n                                \"args\": args_map,\n                                \"depth\": len(call_stack) - 1,\n                                \"returnValue\": None,\n                                \"stack\": [dict(fr) for fr in call_stack],\n                                \"raw\": {\"event\": \"call\", \"func\": code_obj.co_name, \"args\": args_map, \"depth\": len(call_stack) - 1},\n                            },\n                        })\n                    else:\n                        nonlocal truncated\n                        truncated = True\n                    return _rec_local\n                return _rec_local\n\n            def _rec_local(frame, event, arg):\n                _check_budget()\n                if event == \"return\" and frame.f_code.co_filename == STUDENT and frame.f_code.co_name != \"<module>\":\n                    if call_stack:\n                        popped = call_stack.pop()\n                        if len(steps) < max_steps:\n                            ret_txt = short_repr(arg, 48)\n                            steps.append({\n                                \"step\": len(steps),\n                                \"line\": frame.f_lineno,\n                                \"op\": \"return \" + popped[\"func\"] + \" -> \" + ret_txt,\n                                \"snapshot\": {\n                                    \"kind\": \"call_stack\",\n                                    \"event\": \"return\",\n                                    \"func\": popped[\"func\"],\n                                    \"args\": popped[\"args\"],\n                                    \"depth\": len(call_stack),\n                                    \"returnValue\": ret_txt,\n                                    \"stack\": [dict(fr) for fr in call_stack],\n                                    \"raw\": {\"event\": \"return\", \"func\": popped[\"func\"], \"returnValue\": ret_txt, \"depth\": len(call_stack)},\n                                },\n                            })\n                        else:\n                            nonlocal truncated\n                            truncated = True\n                return _rec_local\n\n            sys.settrace(_rec_global)\n            try:\n                exec(student_compiled, ns, ns)\n                if driver_compiled is not None:\n                    exec(driver_compiled, ns, ns)\n            finally:\n                sys.settrace(None)\n        else:\n            # First run student definitions (when driver_code is provided)\n            if use_driver:\n                m_def = Meter(line_budget=line_budget, time_budget=time_budget)\n                m_def.start()\n                try:\n                    exec(student_compiled, ns, ns)\n                finally:\n                    Meter.stop()\n\n            target_file = DRIVER if use_driver else STUDENT\n            pending = {\"line\": None}\n\n            def _record_step(finished_line, frame_locals):\n                nonlocal truncated\n                if finished_line is None:\n                    return\n                if len(steps) >= max_steps:\n                    truncated = True\n                    return\n                op_src = driver_lines[finished_line - 1].strip() if 1 <= finished_line <= len(driver_lines) else \"\"\n                if not op_src or op_src.startswith(\"#\"):\n                    return\n                wvar = watch_var or _auto_pick_watch_var(ns, structure_type)\n                has_var = bool(wvar and wvar in ns)\n                if not has_var and not use_driver:\n                    return\n                obj = ns.get(wvar) if has_var else None\n                snap = _extract_structure_snapshot(obj, structure_type, ns, prev_meta)\n                steps.append({\n                    \"step\": len(steps),\n                    \"line\": finished_line,\n                    \"op\": op_src,\n                    \"watchVar\": wvar,\n                    \"stdout\": console.text[-400:],\n                    \"snapshot\": snap,\n                })\n\n            def _drv_global(frame, event, arg):\n                fn = frame.f_code.co_filename\n                if fn not in (STUDENT, DRIVER):\n                    return None\n                return _drv_local\n\n            def _drv_local(frame, event, arg):\n                _check_budget()\n                if frame.f_code.co_filename == target_file and frame.f_code.co_name == \"<module>\":\n                    if event == \"line\":\n                        if pending[\"line\"] is not None:\n                            _record_step(pending[\"line\"], frame.f_locals)\n                        pending[\"line\"] = frame.f_lineno\n                    elif event == \"return\":\n                        if pending[\"line\"] is not None:\n                            _record_step(pending[\"line\"], frame.f_locals)\n                            pending[\"line\"] = None\n                return _drv_local\n\n            sys.settrace(_drv_global)\n            try:\n                exec(driver_compiled if use_driver else student_compiled, ns, ns)\n            finally:\n                sys.settrace(None)\n    except StepLimit:\n        error = {\"type\": \"StepLimit\", \"msg\": \"Your code ran too many steps and was stopped.\", \"line\": None, \"tb\": \"Stopped: step limit exceeded.\"}\n    except TimeBudgetExceeded:\n        error = {\"type\": \"TimeLimit\", \"msg\": \"Your code took too long and was stopped.\", \"line\": None, \"tb\": \"Stopped: time limit exceeded.\"}\n    except OutputLimit:\n        error = {\"type\": \"OutputLimit\", \"msg\": \"Your code printed too much output.\", \"line\": None, \"tb\": \"Stopped: output limit exceeded.\"}\n    except BaseException as e:\n        error = _runtime_error(e)\n    finally:\n        sys.stdout, sys.stderr = old_out, old_err\n\n    return {\n        \"ok\": error is None,\n        \"structure_type\": structure_type,\n        \"watch_var\": watch_var or (steps[-1].get(\"watchVar\") if steps else None),\n        \"steps\": steps,\n        \"truncated\": truncated,\n        \"stdout\": console.text[:3000],\n        \"error\": error,\n    }\n\n\nclass _OpInstrumentor(ast.NodeTransformer):\n    \"\"\"Instruments C-level sequence/container ops in student code so exact count_ops\n    reflects true O(n) vs O(1) vs O(n log n) costs for list/set/dict/deque operations.\"\"\"\n\n    _SEQ_METHODS = {\"insert\", \"pop\", \"remove\", \"index\", \"count\", \"copy\", \"reverse\", \"sort\", \"extend\"}\n    _LINEAR_BUILTINS = {\"sum\", \"min\", \"max\", \"any\", \"all\", \"list\", \"tuple\", \"set\", \"frozenset\", \"dict\"}\n\n    def visit_Compare(self, node):\n        self.generic_visit(node)\n        if len(node.ops) == 1 and isinstance(node.ops[0], (ast.In, ast.NotIn)):\n            is_not = isinstance(node.ops[0], ast.NotIn)\n            return ast.copy_location(\n                ast.Call(\n                    func=ast.Name(id=\"__pq_in__\", ctx=ast.Load()),\n                    args=[node.left, node.comparators[0], ast.Constant(value=is_not)],\n                    keywords=[],\n                ),\n                node,\n            )\n        return node\n\n    def visit_Call(self, node):\n        self.generic_visit(node)\n        if isinstance(node.func, ast.Attribute) and node.func.attr in self._SEQ_METHODS:\n            if isinstance(node.func.value, ast.Call) and isinstance(node.func.value.func, ast.Name) and node.func.value.func.id == \"super\":\n                return node\n            return ast.copy_location(\n                ast.Call(\n                    func=ast.Name(id=\"__pq_method__\", ctx=ast.Load()),\n                    args=[node.func.value, ast.Constant(value=node.func.attr)] + list(node.args),\n                    keywords=node.keywords,\n                ),\n                node,\n            )\n        if isinstance(node.func, ast.Name) and node.func.id in (\"sorted\",) + tuple(self._LINEAR_BUILTINS):\n            return ast.copy_location(\n                ast.Call(\n                    func=ast.Name(id=\"__pq_builtin__\", ctx=ast.Load()),\n                    args=[ast.Constant(value=node.func.id), node.func] + list(node.args),\n                    keywords=node.keywords,\n                ),\n                node,\n            )\n        return node\n\n\ndef _make_op_helpers(meter):\n    def _bump(delta):\n        if delta > 0:\n            meter.ops += int(delta)\n            if meter.ops > meter.op_budget:\n                raise StepLimit()\n\n    def _pq_in(item, container, is_not=False):\n        if isinstance(container, (list, tuple, str, bytes, bytearray)):\n            n = len(container)\n            if isinstance(container, (str, bytes, bytearray)):\n                found = item in container\n                _bump(max(1, n))\n            else:\n                found = False\n                steps = 0\n                for el in container:\n                    steps += 1\n                    if el == item:\n                        found = True\n                        break\n                _bump(max(1, steps))\n            return (not found) if is_not else found\n        if isinstance(container, (set, frozenset, dict)):\n            _bump(1)\n            found = item in container\n            return (not found) if is_not else found\n        found = item in container\n        return (not found) if is_not else found\n\n    def _pq_method(obj, name, *args, **kwargs):\n        if isinstance(obj, list):\n            n = len(obj)\n            if name == \"insert\":\n                idx = int(args[0]) if args else 0\n                if idx < 0:\n                    idx = max(0, n + idx)\n                idx = min(n, max(0, idx))\n                _bump(max(1, n - idx))\n            elif name == \"pop\":\n                idx = int(args[0]) if args else (n - 1)\n                if idx < 0:\n                    idx = max(0, n + idx)\n                idx = min(max(0, n - 1), max(0, idx))\n                _bump(max(1, n - 1 - idx))\n            elif name in (\"remove\", \"index\"):\n                _bump(max(1, n))\n            elif name in (\"count\", \"copy\", \"reverse\"):\n                _bump(max(1, n))\n            elif name == \"sort\":\n                _bump(max(1, int(n * math.log2(max(2, n)))))\n            elif name == \"extend\" and args:\n                try:\n                    _bump(max(1, len(args[0])))\n                except BaseException:\n                    _bump(1)\n        return getattr(obj, name)(*args, **kwargs)\n\n    def _pq_builtin(name, fn, *args, **kwargs):\n        if args and fn is getattr(builtins, name, None):\n            first = args[0]\n            try:\n                n = len(first)\n            except BaseException:\n                n = None\n            if n is not None and n > 0:\n                if name == \"sorted\":\n                    _bump(max(1, int(n * math.log2(max(2, n)))))\n                else:\n                    _bump(n)\n        return fn(*args, **kwargs)\n\n    return {\"__pq_in__\": _pq_in, \"__pq_method__\": _pq_method, \"__pq_builtin__\": _pq_builtin}\n\n\ndef _instrument_and_compile(source, filename):\n    tree = ast.parse(source, filename, \"exec\")\n    tree = _OpInstrumentor().visit(tree)\n    ast.fix_missing_locations(tree)\n    return compile(tree, filename, \"exec\")\n\n\ndef cmd_measure_ops(spec):\n    \"\"\"Run student code across input sizes `n` using exact bytecode + sequence op counting (NEVER wall-clock time).\"\"\"\n    code = spec.get(\"code\") or \"\"\n    driver_tpl = spec.get(\"driver_template\") or spec.get(\"driverTemplate\") or \"\"\n    setup_tpl = spec.get(\"setup_template\") or spec.get(\"setupTemplate\") or \"\"\n    raw_sizes = spec.get(\"sizes\") or [20, 40, 80, 160, 320]\n    sizes = []\n    for s in raw_sizes[:12]:\n        try:\n            iv = int(s)\n            if iv > 0:\n                sizes.append(iv)\n        except BaseException:\n            pass\n    if not sizes:\n        sizes = [20, 40, 80, 160, 320]\n\n    op_budget = int(spec.get(\"op_budget\") or 4000000)\n    line_budget = int(spec.get(\"budget\") or 400000)\n    time_budget = float(spec.get(\"time_budget\") or 6.0)\n    files = spec.get(\"files\")\n\n    # Pre-check student syntax once\n    try:\n        student_compiled = _instrument_and_compile(code, STUDENT)\n    except SyntaxError as e:\n        err = _syntax_error(e)\n        return {\n            \"ok\": False,\n            \"points\": [{\"n\": n, \"ops\": 0, \"ok\": False, \"result\": None, \"error\": err} for n in sizes],\n            \"max_n_ops\": 0,\n            \"error\": err,\n        }\n\n    # Check whether driver_tpl uses an explicit `# --- measure ---` divider\n    def _split_driver(tpl_str):\n        lines = tpl_str.splitlines()\n        for idx, ln in enumerate(lines):\n            if ln.strip().lower().startswith(\"# --- measure\"):\n                return \"\\n\".join(lines[:idx]), \"\\n\".join(lines[idx + 1 :])\n        return setup_tpl, tpl_str\n\n    def _subst_n(tpl_str, n_val):\n        if not tpl_str:\n            return \"\"\n        # Replace exact {n} placeholder only (avoid breaking Python dicts/f-strings)\n        return tpl_str.replace(\"{n}\", str(n_val))\n\n    points = []\n    max_n_ops = 0\n    overall_ok = True\n\n    def _run_once(n_val, is_warmup=False):\n        console = Console()\n        ns, _ = _namespace(console, None, False, None)\n        _prepare_fs(files)\n        random.seed(0)\n        ns[\"n\"] = n_val\n\n        meter = Meter(line_budget=line_budget, count_ops=True, op_budget=op_budget, time_budget=time_budget)\n        ns.update(_make_op_helpers(meter))\n\n        old_out, old_err = sys.stdout, sys.stderr\n        sys.stdout, sys.stderr = console, ErrStream(console)\n        pt_err = None\n        pt_result = None\n\n        try:\n            setup_src, drv_src = _split_driver(driver_tpl)\n            setup_src = _subst_n(setup_src, n_val)\n            drv_src = _subst_n(drv_src, n_val)\n\n            if drv_src.strip():\n                def_meter = Meter(line_budget=line_budget, count_ops=False, time_budget=time_budget)\n                def_meter.start()\n                try:\n                    exec(student_compiled, ns, ns)\n                    if setup_src.strip():\n                        setup_compiled = compile(setup_src, DRIVER, \"exec\")\n                        exec(setup_compiled, ns, ns)\n                finally:\n                    Meter.stop()\n\n                measure_driver_also = bool(setup_src.strip() or not code.strip())\n                drv_filename = STUDENT if measure_driver_also else DRIVER\n                drv_compiled = _instrument_and_compile(drv_src, drv_filename) if measure_driver_also else compile(drv_src, DRIVER, \"exec\")\n\n                _prime_opcode_tracing()\n                meter.start()\n                try:\n                    exec(drv_compiled, ns, ns)\n                finally:\n                    Meter.stop()\n\n                if meter.ops == 0 and not measure_driver_also and not is_warmup:\n                    console2 = Console()\n                    ns2, _ = _namespace(console2, None, False, None)\n                    ns2[\"n\"] = n_val\n                    meter2 = Meter(line_budget=line_budget, count_ops=True, op_budget=op_budget, time_budget=time_budget)\n                    ns2.update(_make_op_helpers(meter2))\n                    exec(student_compiled, ns2, ns2)\n                    drv_inst = _instrument_and_compile(drv_src, STUDENT)\n                    _prime_opcode_tracing()\n                    meter2.start()\n                    try:\n                        exec(drv_inst, ns2, ns2)\n                    finally:\n                        Meter.stop()\n                    meter = meter2\n                    ns = ns2\n            else:\n                _prime_opcode_tracing()\n                meter.start()\n                try:\n                    exec(student_compiled, ns, ns)\n                finally:\n                    Meter.stop()\n\n            if \"result\" in ns:\n                pt_result = short_repr(ns[\"result\"], 120)\n            elif console.text.strip():\n                pt_result = console.text.strip()[:120]\n        except StepLimit:\n            pt_err = {\"type\": \"StepLimit\", \"msg\": \"Exceeded step/operation limit at n=\" + str(n_val), \"line\": None}\n        except TimeBudgetExceeded:\n            pt_err = {\"type\": \"TimeLimit\", \"msg\": \"Exceeded time limit at n=\" + str(n_val), \"line\": None}\n        except OutputLimit:\n            pt_err = {\"type\": \"OutputLimit\", \"msg\": \"Too much output at n=\" + str(n_val), \"line\": None}\n        except SyntaxError as e:\n            pt_err = _syntax_error(e)\n        except BaseException as e:\n            pt_err = _runtime_error(e)\n        finally:\n            sys.stdout, sys.stderr = old_out, old_err\n\n        return int(meter.ops), pt_err, pt_result\n\n    # Warm up CPython 3.12+ per-code-object opcode tracing so sizes[0] counts identically to sizes[1:]\n    try:\n        _run_once(sizes[0], is_warmup=True)\n    except BaseException:\n        pass\n\n    for n_val in sizes:\n        pt_ops, pt_err, pt_result = _run_once(n_val, is_warmup=False)\n        pt_ok = pt_err is None\n        if not pt_ok:\n            overall_ok = False\n        points.append({\n            \"n\": n_val,\n            \"ops\": pt_ops,\n            \"ok\": pt_ok,\n            \"result\": pt_result,\n            \"error\": pt_err,\n        })\n        if pt_ok:\n            max_n_ops = pt_ops\n\n    return {\n        \"ok\": overall_ok,\n        \"points\": points,\n        \"max_n_ops\": max_n_ops,\n    }\n\n\n_COMMANDS = {\n    \"run\": cmd_run,\n    \"run_harness\": cmd_run_harness,\n    \"run_buggy\": cmd_run_buggy,\n    \"run_write_tests\": cmd_run_write_tests,\n    \"trace_structure\": cmd_trace_structure,\n    \"measure_ops\": cmd_measure_ops,\n    \"bot\": cmd_bot,\n    \"analyze\": cmd_analyze,\n}\n\n\ndef pq_dispatch(cmd, payload):\n    try:\n        return json.dumps(_COMMANDS[cmd](json.loads(payload)))\n    except BaseException as e:  # a bug in the harness itself, never the student's fault\n        sys.settrace(None)\n        return json.dumps({\"harness_error\": type(e).__name__ + \": \" + str(e), \"tb\": traceback.format_exc()[-1500:]})\n";
// Small helpers shared by the whole page.
(() => {
  const PQ = {};
  try {
    Object.defineProperty(globalThis, "PQ", { value: PQ, writable: false, configurable: false, enumerable: true });
  } catch {
    globalThis.PQ = PQ;
  }

  // h("div.card.big", {onclick: fn, title: "x"}, child, "text", [more])
  PQ.h = function h(spec, attrs, ...kids) {
    const [tag, ...cls] = spec.split(".");
    const el = document.createElement(tag || "div");
    if (cls.length) el.className = cls.join(" ");
    if (attrs !== undefined && attrs !== null && (typeof attrs !== "object" || attrs instanceof Node || Array.isArray(attrs))) { kids.unshift(attrs); attrs = null; }
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v === null || v === undefined || v === false) continue;
      if (k.startsWith("on") && typeof v === "function") el.addEventListener(k.slice(2), v);
      else if (k === "class") el.className += (el.className ? " " : "") + v;
      else if (k === "style" && typeof v === "object") Object.assign(el.style, v);
      else if (k === "data") Object.assign(el.dataset, v);
      else if (k === "value") el.value = v;
      else if (v === true) el.setAttribute(k, "");
      else el.setAttribute(k, v);
    }
    const add = (c) => {
      if (c === null || c === undefined || c === false) return;
      if (Array.isArray(c)) c.forEach(add);
      else el.append(c instanceof Node ? c : document.createTextNode(String(c)));
    };
    kids.forEach(add);
    return el;
  };
  const h = PQ.h;

  PQ.esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  // Tiny inline rich text: renders `code` as <code> and **bold** as <strong> using DOM nodes (never innerHTML).
  PQ.rich = function rich(text) {
    const out = [];
    const s = String(text == null ? "" : text);
    const re = /`([^`]+)`|\*\*([^*]+)\*\*/g;
    let last = 0, m;
    while ((m = re.exec(s))) {
      if (m.index > last) out.push(s.slice(last, m.index));
      out.push(m[1] !== undefined ? h("code", m[1]) : h("strong", m[2]));
      last = re.lastIndex;
    }
    if (last < s.length) out.push(s.slice(last));
    return out;
  };

  // Tiny markdown: paragraphs, "- " lists, `code` and **bold**. Built as DOM nodes, never as HTML text.
  PQ.md = function md(text) {
    const root = h("div.md");
    for (const block of String(text).split(/\n\s*\n/)) {
      const lines = block.split("\n");
      if (lines.every((l) => l.startsWith("- "))) {
        const ul = h("ul");
        for (const l of lines) { ul.append(h("li", PQ.rich(l.slice(2)))); }
        root.append(ul);
      } else { root.append(h("p", PQ.rich(lines.join(" ")))); }
    }
    return root;
  };

  PQ.clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
  PQ.sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  PQ.fmtTime = (secs) => { secs = Math.max(0, Math.round(secs)); return Math.floor(secs / 60) + ":" + String(secs % 60).padStart(2, "0"); };
  PQ.fmtNum = (n) => Math.round(n).toLocaleString("en-US");
  PQ.dayKey = (d = new Date()) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  PQ.utcDayKey = (d = new Date()) => d.getUTCFullYear() + "-" + String(d.getUTCMonth() + 1).padStart(2, "0") + "-" + String(d.getUTCDate()).padStart(2, "0");
  PQ.utcIsoWeekKey = (d = new Date()) => {
    const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
    const dow = (t.getUTCDay() + 6) % 7;
    t.setUTCDate(t.getUTCDate() - dow + 3);
    const jan4 = new Date(Date.UTC(t.getUTCFullYear(), 0, 4));
    const week = 1 + Math.round(((t - jan4) / 864e5 - 3 + ((jan4.getUTCDay() + 6) % 7)) / 7);
    return t.getUTCFullYear() + "-W" + String(week).padStart(2, "0");
  };
  PQ.dayNumber = (key) => { const [y, m, d] = key.split("-").map(Number); return Math.round(Date.UTC(y, m - 1, d) / 864e5); };
  // ISO week key such as 2026-W48, plus how far through that week we are (0..1).
  PQ.weekInfo = (d = new Date()) => {
    const t = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    const dow = (t.getDay() + 6) % 7; // Monday = 0
    const monday = new Date(t); monday.setDate(t.getDate() - dow);
    const thu = new Date(monday); thu.setDate(monday.getDate() + 3);
    const jan4 = new Date(thu.getFullYear(), 0, 4);
    const week = 1 + Math.round(((thu - jan4) / 864e5 - 3 + ((jan4.getDay() + 6) % 7)) / 7);
    const progress = (d - monday) / (7 * 864e5);
    const end = new Date(monday); end.setDate(monday.getDate() + 7);
    return { key: thu.getFullYear() + "-W" + String(week).padStart(2, "0"), progress: PQ.clamp(progress, 0, 1), end, week };
  };

  // events
  const subs = {};
  PQ.on = (ev, fn) => { (subs[ev] = subs[ev] || []).push(fn); return () => { subs[ev] = subs[ev].filter((f) => f !== fn); }; };
  PQ.emit = (ev, data) => { for (const fn of subs[ev] || []) { try { fn(data); } catch (e) { console.error(e); } } };

  PQ.toast = (title, text, sprite) => {
    const host = document.getElementById("toasts");
    if (!host) return;
    const el = h("div.toast", { role: "status" }, sprite || null, h("div", h("b", title), text ? h("div.small", text) : null));
    host.append(el);
    setTimeout(() => el.remove(), 4200);
    while (host.children.length > 4) host.firstChild.remove();
  };

  PQ.stars = (n, max = 3, cls = "") => h("span.stars" + (cls ? "." + cls : ""), { title: n + " of " + max + " stars", role: "img", "aria-label": n + " of " + max + " stars" },
    Array.from({ length: max }, (_, i) => { const s = Sprites.icon("star"); if (i < n) s.classList.add("on"); return s; }));
  PQ.bar = (frac, cls = "", label = "Progress") => {
    const pct = Math.round(PQ.clamp(frac, 0, 1) * 100);
    const b = h("div.bar" + (cls ? "." + cls : ""), {
      role: "progressbar",
      "aria-label": label,
      "aria-valuemin": "0",
      "aria-valuemax": "100",
      "aria-valuenow": String(pct)
    }, h("i"));
    b.firstChild.style.width = pct + "%";
    return b;
  };
  PQ.hasAppAccess = () => {
    const cl = globalThis.PQCloud;
    if (!cl) return false;
    if (typeof cl.hasAppAccess === "function") return cl.hasAppAccess() === true;
    if (typeof cl.isTeacher === "function" && cl.isTeacher() === true) return true;
    if (typeof cl.isGuest === "function" && cl.isGuest() === true) return true;
    if (typeof cl.getSession === "function" && cl.getSession()) return true;
    return false;
  };
  PQ.isGuest = () => !!(globalThis.PQCloud && typeof PQCloud.isGuest === "function" && PQCloud.isGuest() === true);
  PQ.isRoster = () => !!(globalThis.PQCloud && typeof PQCloud.isRosterStudent === "function" && PQCloud.isRosterStudent() === true);
  PQ.isAnonymousGuest = () => PQ.isGuest() && !PQ.isRoster();
  PQ.signInNotice = (msg) => h("div.pq-signin-gate",
    h("div", h("b", "Sign in with Google"), h("div.small", msg || "Sign in with Google to sync progress across devices and appear on the class leaderboard.")),
    h("div", h("button.btn.sm.blue", { type: "button", onclick: () => globalThis.PQCloud && PQCloud.signIn && PQCloud.signIn() }, "Save Progress with Google"))
  );
  PQ.guestUpgradeCard = ({ title, message, compact = false, buttonLabel, extra } = {}) => h("div.card.pq-guest-card" + (compact ? ".compact" : ""),
    { role: "region", "aria-label": title || "Guest mode status" },
    h("div.pq-guest-card-copy",
      h("div.eyebrow", "Guest Mode"),
      h("b", title || "Playing as Guest · Progress saved on this device"),
      h("div.small.dim", message || "Sign in with Google anytime to save your XP, mastery map, and progress across devices.")
    ),
    h("div.row.pq-guest-card-actions",
      h("button.btn.sm.blue", { type: "button", onclick: () => globalThis.PQCloud && PQCloud.signIn && PQCloud.signIn() }, buttonLabel || "Save Progress with Google"),
      extra || null
    )
  );
  PQ.classAccessNotice = (msg) => h("div.pq-signin-gate",
    h("div", h("b", "Class access required"), h("div.small", msg || "Your guest class pass has expired or could not be verified. Your code and device progress are saved — re-enter your class code to continue.")),
    h("div", h("button.btn.sm.blue", {
      type: "button",
      onclick: () => {
        if (PQ.State && typeof PQ.State.persistNow === "function") PQ.State.persistNow();
        if (globalThis.PQCloud && typeof PQCloud.verifyGuestGrant === "function") {
          PQCloud.verifyGuestGrant().catch(() => {});
        }
        if (typeof globalThis.PQShowGate === "function") globalThis.PQShowGate("expired");
      }
    }, "Re-enter Class Code"))
  );
  PQ.offlineNotice = (msg) => h("div.note.warn", { role: "status" },
    h("b", "Offline · "),
    msg || "Could not reach the grader right now. Your code and local progress are preserved — try submitting again when you're back online."
  );
  PQ.classEnrollmentCard = ({ inline = false, reason, title } = {}) => {
    const inputId = "pq-class-code-" + Math.random().toString(36).slice(2, 7);
    const inp = h("input.input.mono.grow", {
      id: inputId,
      type: "text",
      autocomplete: "off",
      autocapitalize: "off",
      spellcheck: "false",
      maxlength: "64",
      placeholder: "Enter class code",
      "aria-label": PQ.getActiveCourseShortTitle() + " class code"
    });
    const submitBtn = h("button.btn.blue" + (inline ? ".sm" : ""), { type: "submit" }, "Enter class code");
    const status = h("div.small", { role: "status", "aria-live": "polite" });

    const onSubmit = async (e) => {
      e.preventDefault();
      const raw = inp.value.trim();
      if (!raw) {
        status.className = "note warn small";
        status.textContent = "Please enter the class code your teacher gave you.";
        inp.focus();
        return;
      }
      const submitFn = globalThis.PQCloud && (PQCloud.enterClassWithCode || PQCloud.joinClassWithCode);
      if (!submitFn) {
        status.className = "note bad small";
        status.textContent = "Class access service is still loading. Please try again in a moment.";
        return;
      }
      submitBtn.disabled = true;
      inp.disabled = true;
      status.className = "small dim";
      status.textContent = "Verifying class code…";
      try {
        const res = await submitFn(raw);
        if (res && res.ok) {
          status.className = "note ok small";
          const fallbackCourse = PQ.getActiveCourseShortTitle();
          status.textContent = "Access restored for " + (res.display_name || fallbackCourse) + "! You can submit your work now.";
          PQ.toast("Class access active", "Welcome back to " + (res.display_name || fallbackCourse) + ".");
          return;
        }
        if (res && res.rate_limited) {
          const secs = Number(res.retry_after_seconds) || 0;
          const waitTxt = secs > 60 ? " Please wait about " + Math.ceil(secs / 60) + " minute(s)." : secs > 0 ? " Please wait " + secs + " seconds." : "";
          status.className = "note warn small";
          status.textContent = (res.error || "Too many incorrect attempts.") + waitTxt;
        } else {
          status.className = "note bad small";
          status.textContent = (res && res.error) || "That class code is not valid. Check the code your teacher gave you and try again.";
        }
      } catch (err) {
        if (err && (err.code === "NETWORK_OFFLINE" || err.offline)) {
          status.className = "note warn small";
          status.textContent = err.message || "Offline — could not verify your class code right now. Try again when back online.";
        } else {
          status.className = "note bad small";
          status.textContent = (err && err.message) || "Could not verify class code right now. Please try again.";
        }
      }
      submitBtn.disabled = false;
      inp.disabled = false;
      inp.focus();
    };

    const form = h("form.pq-enroll-form", { onsubmit: onSubmit },
      h("label.field.grow", { for: inputId }, "Class code", inp),
      submitBtn
    );

    const courseLabel = PQ.getActiveCourseShortTitle();
    return h("section.card.stack.pq-enroll-card" + (inline ? ".inline" : ""), {
      role: "region",
      "aria-label": "Re-enter your " + courseLabel + " class code"
    },
      h("div.eyebrow", "Class Access · " + courseLabel),
      h(inline ? "h3" : "h2", title || "Re-enter your class code"),
      h("p.small", reason || "Your guest class pass has expired. Re-enter your class code to continue — your typed code and device progress are still saved."),
      form,
      status
    );
  };
  PQ.handleGradingError = (errOrRes, host, fallbackMsg) => {
    if (!host) return;
    const code = errOrRes && errOrRes.code;
    if (code === "CLASS_REQUIRED") {
      if (PQ.State && typeof PQ.State.persistNow === "function") PQ.State.persistNow();
      host.replaceChildren(PQ.classEnrollmentCard({
        inline: true,
        title: "Class pass expired",
        reason: "Your guest class pass has expired. Re-enter your class code to continue — your typed code and device progress are still saved."
      }));
      return;
    }
    if (code === "AUTH_REQUIRED") {
      host.replaceChildren(PQ.signInNotice("Sign in with Google to access this account feature."));
      return;
    }
    if (code === "NETWORK_OFFLINE" || (errOrRes && errOrRes.offline)) {
      host.replaceChildren(PQ.offlineNotice(errOrRes && errOrRes.message));
      return;
    }
    const msg = (errOrRes && (errOrRes.message || errOrRes.error)) || fallbackMsg || "Could not verify right now. Please try again.";
    host.replaceChildren(h("div.note.bad", String(msg)));
  };
  PQ.bossSprite = (boss) => {
    const candidate = boss && (boss.sprite || boss.id);
    if (candidate && globalThis.Sprites && typeof Sprites.has === "function" && Sprites.has(candidate)) {
      return candidate;
    }
    return "guardian";
  };
  PQ.getActivePack = () => {
    if (PQ._activePack) return PQ._activePack;
    if (globalThis.PQPlatform && typeof PQPlatform.getActivePack === "function") {
      return PQPlatform.getActivePack() || null;
    }
    return (globalThis.PQC && PQC.activePack) || null;
  };
  PQ.getActiveCourseId = () => {
    const pk = PQ.getActivePack();
    if (pk && pk.course_id) return String(pk.course_id).toLowerCase();
    if (globalThis.PQPlatform && typeof PQPlatform.getActiveCourseId === "function") {
      const id = PQPlatform.getActiveCourseId();
      if (id) return String(id).toLowerCase();
    }
    if (globalThis.PQCloud && typeof PQCloud.getActiveCourseId === "function") {
      const id = PQCloud.getActiveCourseId();
      if (id) return String(id).toLowerCase();
    }
    return "cp1";
  };
  PQ.getActiveCourseShortTitle = () => {
    const pk = PQ.getActivePack();
    return (pk && (pk.shortTitle || pk.course_key)) || PQ.getActiveCourseId().toUpperCase();
  };
  PQ.getActiveCourseTitle = () => {
    const pk = PQ.getActivePack();
    return (pk && pk.title) || "PyQuest Arena";
  };
  PQ.getActiveWeekCount = () => {
    if (globalThis.PQC && Array.isArray(PQC.worlds) && PQC.worlds.length > 0) return PQC.worlds.length;
    const pk = PQ.getActivePack();
    if (pk && Array.isArray(pk.weeks) && pk.weeks.length > 0) return pk.weeks.length;
    if (globalThis.PQC_MATRIX && Array.isArray(PQC_MATRIX.WEEKS) && PQC_MATRIX.WEEKS.length > 0) return PQC_MATRIX.WEEKS.length;
    return 0;
  };
  PQ.weekCountOrDefault = () => Math.max(1, PQ.getActiveWeekCount() || 14);
  PQ.safeIcon = (name, size = 18) => {
    const names = (globalThis.Sprites && typeof Sprites.names === "function") ? Sprites.names()[1] : [];
    const chosen = (name && names.includes(name)) ? name : "puzzles";
    return Sprites.icon(chosen, size);
  };
  PQ.safeArt = (name, size = 56, swap = null, alt = "") => {
    const chosen = (name && globalThis.Sprites && typeof Sprites.has === "function" && Sprites.has(name)) ? name : "house";
    return Sprites.img(chosen, size, swap, alt);
  };
  PQ.getActiveCapstone = () => {
    const pk = PQ.getActivePack();
    return (pk && pk.modes && pk.modes.capstone) || null;
  };
  PQ.getActiveNavigation = () => {
    const pk = PQ.getActivePack();
    const rawNav = pk && Array.isArray(pk.navigation) && pk.navigation.length
      ? pk.navigation
      : [
          { route: "home", icon: "campaign", label: "Campaign", tileSub: null },
          { route: "sandbox", icon: "sandbox", label: "Sandbox", tileSub: null },
          { route: "profile", icon: "profile", label: "Profile", tileSub: null },
          null,
          { route: "teacher", icon: "teacher", label: "Teacher", tileSub: null, teacherOnly: true }
        ];
    return rawNav.map((entry) => {
      if (!entry) return null;
      if (Array.isArray(entry)) {
        return {
          route: String(entry[0] || "home"),
          icon: String(entry[1] || "puzzles"),
          label: String(entry[2] || entry[0] || ""),
          tileLabel: entry[2] || entry[0] || "",
          tileSub: entry[3] || null,
          teacherOnly: entry[0] === "teacher"
        };
      }
      return {
        route: String(entry.route || "home"),
        icon: String(entry.icon || "puzzles"),
        label: String(entry.label || entry.route || ""),
        tileLabel: entry.tileLabel || entry.label || entry.route || "",
        tileSub: entry.tileSub !== undefined ? entry.tileSub : null,
        showTile: entry.showTile,
        tile: entry.tile,
        teacherOnly: !!(entry.teacherOnly || entry.route === "teacher")
      };
    });
  };
  PQ.hasNavRoute = (routeName) => PQ.getActiveNavigation().some((n) => n && n.route === routeName);
  PQ.getNavLabel = (routeName, fallback = "") => {
    const entry = PQ.getActiveNavigation().find((n) => n && n.route === routeName);
    return (entry && entry.label) || fallback;
  };
  PQ.resolveActivityFamily = (item, fallback = "code") => {
    const pk = PQ.getActivePack();
    if (pk && pk.hooks && typeof pk.hooks.resolveActivityFamily === "function") {
      try {
        const res = pk.hooks.resolveActivityFamily(item);
        if (res) return String(res);
      } catch {}
    }
    if (item && (item.activity_family || item.family)) {
      return String(item.activity_family || item.family);
    }
    return fallback;
  };
  const UNIFIED_DIFF_MAP = { basic: 1, easy: 1, intermediate: 2, medium: 2, challenging: 3, hard: 3, stretch: 4, expert: 4 };
  PQ.normalizeItem = (raw, pack) => {
    if (!raw || typeof raw !== "object") return raw;
    const item = { ...raw };
    const pk = pack || PQ.getActivePack();
    const wk = Math.max(1, Math.round(Number(item.week || item.w || 1) || 1));
    item.week = wk;
    item.w = wk;
    item.course_id = item.course_id || (pk && pk.course_id) || PQ.getActiveCourseId();
    if (!item.topicId && item.topic) item.topicId = item.topic;
    else if (!item.topic && item.topicId) item.topic = item.topicId;
    if (!item.topicId) {
      const pkWk = pk && Array.isArray(pk.weeks) ? pk.weeks.find((x) => (x.week || x.n) === wk) : null;
      const tid = (pkWk && pkWk.topicId) || (pk && Array.isArray(pk.weeks) && pk.weeks[0] && pk.weeks[0].topicId) || ("w" + String(wk).padStart(2, "0") + "_topic");
      item.topicId = tid;
      item.topic = tid;
    }
    if (typeof item.diff !== "number" || !Number.isFinite(item.diff)) {
      if (typeof item.difficulty === "number" && Number.isFinite(item.difficulty)) {
        item.diff = Math.max(1, Math.min(4, Math.round(item.difficulty)));
      } else {
        item.diff = UNIFIED_DIFF_MAP[String(item.difficultyLabel || item.difficulty || "").toLowerCase()] || 1;
      }
    }
    if (typeof item.difficulty !== "number") item.difficulty = item.diff;
    const actType = item.activity_type || item.kind || item.type || "code";
    item.activity_type = actType;
    if (!item.kind) item.kind = actType;
    if (item.activity_family && !item.family) item.family = item.activity_family;
    else if (item.family && !item.activity_family) item.activity_family = item.family;
    const isQuizLike = actType === "predict" || actType === "exception" || actType === "detective" || actType === "concept" || actType === "explain" || actType === "quiz" || actType === "trace";
    if (item.prompt !== undefined) {
      if (isQuizLike) {
        if (!item.q) item.q = item.prompt;
      } else if (actType === "bug") {
        if (!item.story) item.story = item.prompt;
      } else if (!item.task) {
        item.task = item.prompt;
      }
    }
    if (!item.prompt) item.prompt = item.task || item.q || item.story || "";
    if (actType === "bug" && item.buggy !== undefined && item.code === undefined) {
      item.code = item.buggy;
    }
    if (item.starter_code !== undefined) {
      if (isQuizLike || actType === "bug") {
        if (item.code === undefined) item.code = item.starter_code;
      } else if (item.starter === undefined) {
        item.starter = item.starter_code;
      }
    }
    if (item.starter_code === undefined && (item.starter !== undefined || item.code !== undefined)) {
      item.starter_code = item.starter !== undefined ? item.starter : item.code;
    }
    if (item.grader && typeof item.grader === "object") {
      if (!Array.isArray(item.tests) && Array.isArray(item.grader.visible_tests)) {
        item.tests = item.grader.visible_tests.map((t) => (t && typeof t === "object" ? { ...t } : t));
      }
      if (!item.mode && (item.grader.mode === "program" || item.grader.mode === "function" || item.grader.mode === "class")) {
        item.mode = item.grader.mode;
      }
    }
    if (!Array.isArray(item.prerequisites)) {
      item.prerequisites = Array.isArray(item.prereqs) ? item.prereqs.slice() : [];
    }
    if (!Array.isArray(item.skills)) item.skills = [];
    return item;
  };
  PQ.openItemRoute = (item) => {
    if (!item || !item.id) return;
    const rawType = String(item.activity_type || item.kind || item.type || "").toLowerCase();
    if (rawType === "write_tests") { PQ.go("play-write-tests-" + item.id); return; }
    if (rawType === "refactor") { PQ.go("play-refactor-" + item.id); return; }
    const fmt = (globalThis.PQMastery && PQMastery.resolveItemFormat)
      ? PQMastery.resolveItemFormat(item)
      : (rawType || "code");
    if (fmt === "decompose") PQ.go("play-dec-" + item.id);
    else if (fmt === "bug") PQ.go("play-bug-" + item.id);
    else if (fmt === "parsons") PQ.go("play-parsons-" + item.id);
    else if (fmt === "bot") PQ.go("play-" + item.id);
    else if (fmt === "predict" || fmt === "concept" || fmt === "exception" || fmt === "explain" || fmt === "detective" || fmt === "trace" || fmt === "quiz") PQ.go("play-quiz-" + item.id);
    else PQ.go("play-code-" + item.id);
  };
  PQ.launchPracticeRoute = (opts = {}) => {
    PQ._pendingFinalPrep = {
      tab: "topic-review",
      topicId: opts.topicId || null,
      week: opts.week || null,
      length: opts.length || 5,
      autoStart: true
    };
    PQ.go("final-prep");
  };
  PQ.demoNotice = (msg) => h("div.note.warn", h("b", "Teacher Demo · "), msg);
  PQ.copyBtn = (getText, label = "Copy") => {
    const b = h("button.btn.plain.sm", { type: "button", onclick: async () => {
      const text = getText();
      try { await navigator.clipboard.writeText(text); b.textContent = "Copied"; }
      catch { b.textContent = "Select and copy by hand"; }
      setTimeout(() => (b.textContent = label), 1800);
    } }, label);
    return b;
  };
  // base64 that survives non-ASCII names and is safe to paste anywhere
  PQ.pack = (obj) => btoa(unescape(encodeURIComponent(JSON.stringify(obj)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  PQ.unpack = (str) => JSON.parse(decodeURIComponent(escape(atob(str.replace(/-/g, "+").replace(/_/g, "/")))));
})();
// Pixel art, stored as text. One character is one pixel; "." is transparent.
// Colour sprites use the palette below; icons use "#" and are painted in the text colour.
(() => {
  const PAL = {
    k: "#141a33", w: "#ffffff", g: "#c9d2ea", G: "#8a95b8", s: "#56628f", S: "#2a3358",
    b: "#3f7fd0", B: "#1f3f78", c: "#8fd3ff", y: "#f6c63c", Y: "#c8891a",
    r: "#e0584c", R: "#8c2a22", n: "#3fb27f", N: "#1d6b4a", p: "#8b6fd6", P: "#4b3a8c",
    o: "#f08c3c", O: "#b85f1f", t: "#e8c88a", T: "#8a5a2b", e: "#2fa89b", E: "#136158", m: "#e87fb0",
  };
  const ART = {
    // ---------- CodeBots tiles (12 x 12). The bot is drawn facing north.
    bot: `
....kkkk....
...kyyyyk...
..kbbbbbbk..
.kkbccccbkk.
kGkbcwwcbkGk
kGkbbbbbbkGk
kGkbbbbbbkGk
kGkbBBBBbkGk
.kkbBBBBbkk.
..kbbbbbbk..
...kkkkkk...
............`,
    coin: `
............
....kkkk....
...kyyyyk...
..kyywwyyk..
..kywyyyYk..
..kywyyyYk..
..kyyyyyYk..
..kyyyyYYk..
...kyYYYk...
....kkkk....
............
............`,
    flag: `
...kk.......
...kGkkkkk..
...kGyyyyyk.
...kGyyyyyk.
...kGyyyyk..
...kGyyyk...
...kGkkk....
...kGk......
...kGk......
...kGk......
..kkGkk.....
..kkkkk.....`,
    guard: `
..k......k..
...k....k...
...kkkkkk...
..krrrrrrk..
kkrwkrrkwrkk
..krrrrrrk..
kkrRrrrrRrkk
..krrRRrrk..
kkrrrrrrrrkk
..krrrrrrk..
...kkkkkk...
............`,
    wall: `
SSSSSSSSSSSS
SsssssSsssss
SsssssSsssss
SSSSSSSSSSSS
sssSsssssSss
sssSsssssSss
SSSSSSSSSSSS
SsssssSsssss
SsssssSsssss
SSSSSSSSSSSS
sssSsssssSss
sssSsssssSss`,
    // ---------- faces and small things (12 x 12)
    avatar: `
.....yy.....
.....kk.....
..kkkkkkkk..
.kbbbbbbbbk.
.kbwwbbwwbk.
.kbwkbbwkbk.
.kbbbbbbbbk.
.kbBkkkkBbk.
.kbbbbbbbbk.
..kkkkkkkk..
.kGkbyybkGk.
..k.kkkk.k..`,
    snake: `
............
......kkkk..
.....kbbbbk.
.....kbwkbkr
.....kbbbbk.
..kkkkkbbk..
.kbbbbbbbk..
.kbykkkkk...
.kbbbbbbbk..
..kkkkkbybk.
.....kbbbbk.
......kkkk..`,
    medal: `
..rr....rr..
..rrr..rrr..
...rr..rr...
....rrrr....
...kkkkkk...
..kyyyyyyk..
.kyyywwyyyk.
.kyywyyyyyk.
.kyyyyyyYyk.
.kyyyyyYYyk.
..kyyyyyyk..
...kkkkkk...`,
    critter: `
.k....k.
..kkkk..
.krrrrk.
krwrrwrk
krrrrrrk
krkrrkrk
.kkkkkk.
.k....k.`,
    heart: `
.kk..kk.
krrkkrrk
krwrrrrk
krrrrrrk
.krrrrk.
..krrk..
...kk...
........`,
    // ---------- world landmarks (16 x 16)
    house: `
................
.......kk.......
......krrk......
.....krrrrk.....
....krrrrrrk....
...krrrrrrrrk...
..krrrrrrrrrrk..
..kkkkkkkkkkkk..
...kttttttttk...
...ktcckttttk...
...ktcckttttk...
...kttttkTTtk...
...kttttkTTtk...
...kkkkkkkkkk...
..nnnnnnnnnnnn..
................`,
    tree: `
................
.....kkkkkk.....
...kknnnnnnkk...
..knnnnNnnnnnk..
.knnNnnnnnnNnnk.
.knnnnnnNnnnnnk.
.knNnnnnnnnnNnk.
..knnnnNnnnnnk..
...kknnnnnnkk...
.....kkTTkk.....
......kTTk......
......kTTk......
......kTTk......
.....kkTTkk.....
...nnnnnnnnnn...
................`,
    canyon: `
................
...........yy...
..........yyyy..
...........yy...
.kkkk...........
.koook....kkkk..
.koooOk...koook.
.kooOok...kOook.
.koooOk...kooOk.
.kOoook..kkoook.
.kooOok.kkooOok.
.koooOkkkoooook.
.kooooooooOoook.
.kkkkkkkkkkkkkk.
................
................`,
    factory: `
..........gg....
...........gg...
..........kkk...
..........kGk...
..........kGk...
.k....k...kGk...
.kk...kk..kGk...
.kGk..kGk.kGk...
.kGGk.kGGkkGkk..
.kkkkkkkkkkkkk..
.kbbbbbbbbbbbk..
.kbyybyybyybbk..
.kbyybyybyybbk..
.kbbbbbbbbkTTk..
.kkkkkkkkkkkkk..
................`,
    palm: `
................
...nnn...nnn....
..nNnnn.nnnNn...
.nn..nnknn..nn..
.n....kTk....n..
......kTk.......
.......kTk......
.......kTk......
........kTk.....
........kTk.....
...kkkkkkTkkkk..
..kttttttttttk..
.kttttttttttttk.
ccckkkkkkkkkkccc
cccccccccccccccc
.cc..ccc..cc.cc.`,
    castle: `
................
.k.k.k....k.k.k.
.kkkkk....kkkkk.
.kgggk....kgggk.
.kgkgk.kk.kgkgk.
.kgggkkggkkgggk.
.kggggggggggggk.
.kggggggggggggk.
.kgggggkkgggggk.
.kggggkTTkggggk.
.kggggkTTkggggk.
.kggggkTTkggggk.
.kkkkkkkkkkkkkk.
................
................
................`,
    cave: `
................
................
.....kkkkkk.....
...kkGGGGGGkk...
..kGGGGGGGGGGk..
.kGGGGkkkkGGGGk.
.kGGGkSSSSkGGGk.
kGGGkSSSSSSkGGGk
kGGGkSSyySSkGGGk
kGGGkSSSSSSkGGGk
kGGGkSSSSSSkGGGk
kGGGkSSSSSSkGGGk
kkkkkkkkkkkkkkkk
................
................
................`,
    tower: `
.......kr.......
.......krr......
.......kr.......
.......k........
....k.k.k.k.....
....kkkkkkk.....
....kgggggk.....
....kggkggk.....
....kggkggk.....
....kgggggk.....
...kkgggggkk....
...kgggggggk....
...kggkkkggk....
...kggkTkggk....
...kkkkkkkkk....
................`,
    arena: `
................
................
....kkkkkkkk....
..kkttttttttkk..
.kttttttttttttk.
.ktkTktkTktkTtk.
.ktkTktkTktkTtk.
.kttttttttttttk.
.ktkTktkTktkTtk.
.ktkTktkTktkTtk.
.kttttttttttttk.
.kkkkkkkkkkkkkk.
................
................
................
................`,
    // ---------- bosses (16 x 16)
    slime: `
................
................
................
......kkkk......
....kknnnnkk....
...knnnnnnnnk...
..knnwnnnnnnnk..
..knnnnnnnnnnk..
.knnkknnnnkknnk.
.knnkwnnnnkwnnk.
.knnnnnnnnnnnnk.
.knnnnkkkknnnnk.
.kNnnnnnnnnnnNk.
..kkNNnnnnNNkk..
....kkkkkkkk....
................`,
    dragon: `
..k..........k..
..kk........kk..
..krk.kkkk.krk..
...krkrrrrkrk...
...krrrrrrrrk...
..krrykrrkyrrk..
..krrrrrrrrrrk..
..krrRrrrrRrrk..
...krrrrrrrrk...
...kwkwkkwkwk...
....krrrrrrk....
..kkkrRRRRrkkk..
.kRRRRk..kRRRRk.
.kRRRk....kRRRk.
..kkk......kkk..
................`,
    loop: `
................
.....kkkkkk.....
...kkppppppkk...
..kppppppppppk..
.kpppkkkkkkpppk.
.kppk......kppk.
kpppk......kpppk
kppk........kppk
kppk........kppk
kpppk......kpppk
.kppk......kppk.
.kpppkkkkkkwypk.
..kpppppppkkppk.
...kkppppk..kk..
.....kkkk.......
................`,
    wizard: `
.......kk.......
......kppk......
......kppk......
.....kppypk.....
.....kppppk.....
....kppppppk....
..kkkkkkkkkkkk..
....kttttttk....
....ktkttktk....
....kttttttk....
....kwwwwwwk....
...kpwwwwwwpk...
..kpppwwwwpppk..
..kppppwwppppk..
..kkkkkkkkkkkk..
................`,
    kraken: `
................
.....kkkkkk.....
....keeeeeek....
...keeeeeeeek...
...kewkeekwek...
...keeeeeeeek...
...keeeeeeeek...
..kkeekeekeekk..
.kekekekkekekek.
.kekekekkekekek.
kek.kek..kek.kek
kek.kek..kek.kek
.kk..kk..kk..kk.
................
................
................`,
    hydra: `
.kk....kk....kk.
kook..kook..kook
kowk..kowk..kowk
kook..kook..kook
.kok..kook..kok.
.kok..kook..kok.
.kookkkookkkook.
..koooooooooook.
..kooooooooook..
..koOooooooOok..
..kooooooooook..
..koOooooooOok..
...kooooooook...
...kkok..kokk...
....kkk..kkk....
................`,
    keeper: `
................
.....kkkkkk.....
....kPPPPPPk....
...kPPkkkkPPk...
...kPkSSSSkPk...
...kPkySSykPk...
...kPkSSSSkPk...
...kPPkkkkPPk...
..kPPPPPPPPPPk..
.kPPPPPPPPPPPPk.
.kPPkPPPPPPyyPk.
.kPPkPPPPPPyPPk.
.kPPkPPPPPyyyPk.
.kPPPPPPPPPPPPk.
.kkkkkkkkkkkkkk.
................`,
    guardian: `
................
..kkkkkk........
..kyyyykkkkkkk..
..kyyyyyyyyyyk..
..kkkkkkkkkkkk..
..kYYYYYYYYYYk..
..kYYkwkkwkYYk..
..kYYkkkkkkYYk..
..kYYYYYYYYYYk..
..kYkwkwkwkwYk..
..kYYYYYYYYYYk..
..kkkkkkkkkkkk..
...kk......kk...
..kkk......kkk..
................
................`,
    // ---------- escape room objects (16 x 16)
    note: `
................
..kkkkkkkkkkk...
..kwwwwwwwwwkk..
..kwkkkkkkwwwk..
..kwwwwwwwwwwk..
..kwkkkkkkkkwk..
..kwwwwwwwwwwk..
..kwkkkkkwwwwk..
..kwwwwwwwwwwk..
..kwkkkkkkkwwk..
..kwwwwwwwwwwk..
..kwwwwwwwwwwk..
..kkkkkkkkkkkk..
................
................
................`,
    computer: `
................
.kkkkkkkkkkkkkk.
.kBBBBBBBBBBBBk.
.kBnnBBBBBBBBBk.
.kBBBBBBBBBBBBk.
.kBnnnnnBBBBBBk.
.kBBBBBBBBBBBBk.
.kBnnnBBBBBBBBk.
.kBBBBBBBBBBBBk.
.kkkkkkkkkkkkkk.
......kggk......
....kkkkkkkk....
...kggggggggk...
...kkkkkkkkkk...
................
................`,
    box: `
................
................
..kkkkkkkkkkkk..
.kTTTTTTTTTTTTk.
.kTttttttttttTk.
.kTttttttttttTk.
.kkkkkkyykkkkkk.
.kTttttyyttttTk.
.kTttttkkttttTk.
.kTttttttttttTk.
.kTttttttttttTk.
.kTTTTTTTTTTTTk.
.kkkkkkkkkkkkkk.
................
................
................`,
    dial: `
................
.kkkkkkkkkkkkkk.
.kGGGGGGGGGGGGk.
.kGGGkkkkkkGGGk.
.kGGkggggggkGGk.
.kGkggggkgggkGk.
.kGkgggkggggkGk.
.kGkggkkggggkGk.
.kGkggggggggkGk.
.kGGkggggggkGGk.
.kGGGkkkkkkGGGk.
.kGGGGGGGGGyGGk.
.kGGGGGGGGGGGGk.
.kkkkkkkkkkkkkk.
................
................`,
    door: `
................
...kkkkkkkkkk...
...kTTTTTTTTk...
...kTttttttTk...
...kTttttttTk...
...kTttttttTk...
...kTttttttTk...
...kTtttttyTk...
...kTtttttyTk...
...kTttttttTk...
...kTttttttTk...
...kTttttttTk...
...kTttttttTk...
...kTTTTTTTTk...
...kkkkkkkkkk...
................`,
  };
  // ---------- one-colour icons (12 x 12)
  const ICONS = {
    campaign: `
............
...#######..
...#.....#..
...#.....#..
...#######..
...#........
...#........
...#........
...#........
..###.......
.#####......
............`,
    arena: `
#.........#.
##.......##.
.##.....##..
..##...##...
...##.##....
....###.....
...##.##....
..##...##...
.###...###..
##.#...#.##.
#.........#.
............`,
    puzzles: `
.##########.
#..........#
#...####...#
#..##..##..#
#......##..#
#.....##...#
#....##....#
#....##....#
#..........#
#....##....#
#..........#
.##########.`,
    bughunt: `
..#......#..
...#....#...
....####....
...######...
.##########.
...######...
.##########.
...######...
.##########.
....####....
............
............`,
    codebots: `
.....##.....
.....##.....
..########..
.#........#.
.#.##..##.#.
.#.##..##.#.
.#........#.
.#..####..#.
.#........#.
..########..
............
............`,
    boss: `
............
............
.#...##...#.
.#...##...#.
.##.####.##.
.##########.
.##########.
.##########.
.##########.
............
.##########.
............`,
    league: `
............
.##########.
.#.######.#.
.#.######.#.
..########..
...######...
....####....
.....##.....
.....##.....
...######...
..########..
............`,
    sandbox: `
............
.##########.
.#........#.
.#.#......#.
.#..#.....#.
.#...#....#.
.#..#.....#.
.#.#..###.#.
.#........#.
.##########.
............
............`,
    profile: `
............
....####....
...######...
...######...
...######...
....####....
............
..########..
.##########.
.##########.
.##########.
............`,
    teacher: `
............
.....##.....
...######...
.##########.
############
.##########.
...######.#.
...######.#.
...######.#.
....####..#.
..........#.
............`,
    star: `
.....##.....
.....##.....
....####....
############
.##########.
..########..
...######...
..########..
..###..###..
.###....###.
.#........#.
............`,
    flame: `
.....#......
....##......
....###.....
...####..#..
..#####.##..
..#########.
.##########.
.####..####.
.###....###.
.###....###.
..###..###..
...######...`,
    bolt: `
......###...
.....###....
....###.....
...###......
..########..
.....###....
....###.....
...###......
..###.......
..##........
..#.........
............`,
    lock: `
............
....####....
...#....#...
...#....#...
...#....#...
..########..
..########..
..###..###..
..###..###..
..########..
..########..
............`,
    check: `
............
..........#.
.........##.
........##..
.......##...
.#....##....
.##..##.....
..####......
...##.......
............
............
............`,
    bulb: `
....####....
...#....#...
..#......#..
..#......#..
..#......#..
...#....#...
....#..#....
....####....
....####....
.....##.....
............
............`,
    clock: `
...######...
..#......#..
.#...#....#.
.#...#....#.
.#...#....#.
.#...###..#.
.#........#.
.#........#.
..#......#..
...######...
............
............`,
    home: `
.....##.....
....####....
...######...
..########..
.##########.
..########..
..##.##.##..
..##.##.##..
..##.#####..
..##.#####..
..########..
............`,
  };

  const rowsOf = (art) => art.replace(/^\n/, "").split("\n");
  const cache = new Map();
  function render(name, swap, mono) {
    const key = (mono ? "i:" : "s:") + name + (swap ? JSON.stringify(swap) : "");
    if (cache.has(key)) return cache.get(key);
    const src = mono ? ICONS[name] : ART[name];
    const rows = rowsOf(src || ICONS.star);
    const cv = document.createElement("canvas");
    cv.width = rows[0].length;
    cv.height = rows.length;
    const ctx = cv.getContext("2d");
    rows.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        const ch = row[x];
        if (ch === ".") continue;
        ctx.fillStyle = mono ? "#000" : (swap && swap[ch]) || PAL[ch] || "#f0f";
        ctx.fillRect(x, y, 1, 1);
      }
    });
    cache.set(key, cv);
    return cv;
  }
  const urlCache = new Map();
  function url(name, swap, mono) {
    const key = (mono ? "i:" : "s:") + name + (swap ? JSON.stringify(swap) : "");
    if (!urlCache.has(key)) urlCache.set(key, render(name, swap, mono).toDataURL());
    return urlCache.get(key);
  }
  // A colour sprite as an <img>, scaled up with hard pixel edges.
  function img(name, size, swap, alt) {
    const el = document.createElement("img");
    el.className = "px";
    el.src = url(name, swap);
    el.width = el.height = size;
    el.alt = alt || "";
    el.draggable = false;
    return el;
  }
  // A one-colour icon that takes the current text colour.
  function icon(name, size) {
    const el = document.createElement("span");
    el.className = "ico";
    el.style.setProperty("--i", `url(${url(name, null, true)})`);
    if (size) el.style.width = el.style.height = size + "px";
    el.setAttribute("aria-hidden", "true");
    return el;
  }
  const skinSwap = (skin) => (skin ? { b: skin.body, B: skin.dark, y: skin.trim } : null);
  const tint = (body, dark, trim) => ({ b: body, B: dark, y: trim });
  const check = () => {
    const out = [];
    for (const [n, a] of Object.entries({ ...ART, ...ICONS })) {
      const rows = rowsOf(a);
      if (rows.some((r) => r.length !== rows[0].length)) out.push(n + ": rows " + rows.map((r) => r.length).join(","));
    }
    return out;
  };
  globalThis.Sprites = { render, url, img, icon, skinSwap, tint, check, has: (name) => !!ART[name], names: () => [Object.keys(ART), Object.keys(ICONS)], PAL };
})();

// The Python engine: Pyodide in a Web Worker, so a runaway program can be stopped
// without freezing the page. Python never falls back to the main thread.
(() => {
  const BASES = (globalThis.__PQ_PY_BASES || ["https://cdn.jsdelivr.net/pyodide/v0.27.7/full/"]).map((b) => ({
    url: new URL(b, location.href).href,
    local: !/^https?:/.test(b)
  }));

  function stripPyComments(src) {
    return String(src || "").replace(/#[^\n]*/g, "");
  }
  const SCI_IMPORT_RE = /(?:^|[;\n])\s*(?:from\s+(?:numpy|matplotlib)\b|import\s+[^\n;#]*\b(?:numpy|matplotlib)\b)/m;
  function needsScientific(src) {
    return SCI_IMPORT_RE.test(stripPyComments(src));
  }

  // Serialized into a Blob Web Worker; must remain completely self-contained.
  function workerMain() {
    let dispatch = null;
    let pyRuntime = null;
    self.onmessage = async (ev) => {
      const { id, cmd, payload, bases, harness } = ev.data;
      try {
        if (cmd === "init") {
          let py = null, lastErr = null;
          for (const { url: base, local } of bases) {
            let stdUrl = null;
            try {
              importScripts(base + "pyodide.js");
              const opts = { indexURL: base };
              if (local) {
                const res = await fetch(base + "python_stdlib.b64.txt");
                if (!res.ok) throw new Error("no local standard library");
                const bin = atob(await res.text());
                const bytes = new Uint8Array(bin.length);
                for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
                stdUrl = URL.createObjectURL(new Blob([bytes], { type: "application/zip" }));
                opts.stdLibURL = stdUrl;
              }
              py = await self.loadPyodide(opts);
              if (stdUrl) { try { URL.revokeObjectURL(stdUrl); } catch {} }
              pyRuntime = py;
              break;
            } catch (e) {
              if (stdUrl) { try { URL.revokeObjectURL(stdUrl); } catch {} }
              lastErr = e;
              py = null;
            }
          }
          if (!py) throw lastErr || new Error("Python could not be loaded");
          py.runPython(harness);
          dispatch = py.globals.get("pq_dispatch");
          self.postMessage({ id, ok: true, result: JSON.stringify({ version: py.version }) });
          return;
        }
        if (pyRuntime && payload) {
          try {
            const spec = JSON.parse(payload);
            const code = String(spec.code || spec.buggy || "").replace(/#[^\n]*/g, "");
            if (/(?:^|[;\n])\s*(?:from\s+(?:numpy|matplotlib)\b|import\s+[^\n;#]*\b(?:numpy|matplotlib)\b)/m.test(code)) {
              self.postMessage({ id, progress: "Loading NumPy / Matplotlib…" });
              await pyRuntime.loadPackagesFromImports(code);
            }
          } catch {
            // The Python harness will report any real import error cleanly.
          }
        }
        self.postMessage({ id, ok: true, result: dispatch(cmd, payload) });
      } catch (e) {
        self.postMessage({ id, ok: false, error: String((e && e.message) || e) });
      }
    };
  }

  const Py = (PQ.Py = { status: "idle", detail: "", error: null, mode: null });
  let worker = null, seq = 0, ready = null;
  const pending = new Map();
  const setStatus = (s, err, detail = "") => {
    Py.status = s;
    Py.error = err || null;
    Py.detail = detail || "";
    PQ.emit("py", s);
  };
  const timeoutError = () => { const e = new Error("timeout"); e.timeout = true; return e; };
  const cancelError = () => { const e = new Error("cancelled"); e.cancelled = true; return e; };

  function spawn() {
    const url = URL.createObjectURL(new Blob(["(" + workerMain.toString() + ")()"], { type: "text/javascript" }));
    const w = new Worker(url);
    try { URL.revokeObjectURL(url); } catch {}
    w.onmessage = (ev) => {
      if (ev.data && ev.data.progress) {
        Py.detail = String(ev.data.progress);
        PQ.emit("py", Py.status);
        return;
      }
      const p = pending.get(ev.data.id);
      if (!p) return;
      pending.delete(ev.data.id);
      clearTimeout(p.timer);
      const hadDetail = !!Py.detail;
      Py.detail = "";
      if (hadDetail) PQ.emit("py", Py.status);
      if (ev.data.ok) p.resolve(ev.data.result);
      else p.reject(new Error(ev.data.error));
    };
    w.onerror = (ev) => {
      const msg = (ev && ev.message) || "The Python worker stopped unexpectedly.";
      for (const p of pending.values()) {
        clearTimeout(p.timer);
        p.reject(new Error(msg));
      }
      pending.clear();
      restart();
    };
    return w;
  }

  function post(cmd, extra, timeout) {
    return new Promise((resolve, reject) => {
      if (!worker) { reject(new Error("Python worker is restarting.")); return; }
      const id = ++seq;
      const timer = setTimeout(() => { pending.delete(id); reject(timeoutError()); }, timeout);
      pending.set(id, { resolve, reject, timer });
      worker.postMessage({ id, cmd, ...extra });
    });
  }

  async function bootWorker() {
    worker = spawn();
    await post("init", { bases: BASES, harness: PQ_HARNESS }, 120000);
    Py.mode = "worker";
  }

  Py.ensure = () => {
    if (ready) return ready;
    setStatus("loading", null, "Starting Python 3.12…");
    ready = (async () => {
      try {
        await bootWorker();
      } catch (e) {
        try { worker && worker.terminate(); } catch {}
        worker = null;
        throw new Error("Python could not start in its isolated worker. " + ((e && e.message) || e));
      }
      setStatus("ready");
    })().catch((e) => {
      ready = null;
      setStatus("error", e);
      throw e;
    });
    return ready;
  };

  function restart(reasonErr) {
    try { worker && worker.terminate(); } catch {}
    for (const p of pending.values()) {
      clearTimeout(p.timer);
      p.reject(reasonErr || timeoutError());
    }
    pending.clear();
    worker = null;
    ready = null;
    Py.ensure().catch(() => {});
  }

  Py.cancel = () => {
    restart(cancelError());
  };

  Py.call = async (cmd, spec, timeout = 12000) => {
    await Py.ensure();
    const payload = JSON.stringify(spec);
    let raw;
    try {
      raw = await post(cmd, { payload }, timeout);
    } catch (e) {
      if (e && e.timeout) restart();
      throw e;
    }
    const out = JSON.parse(raw);
    if (out.harness_error) throw new Error(out.harness_error);
    return out;
  };

  const SLOW = {
    type: "TimeLimit",
    msg: "The program took too long and was stopped.",
    line: null,
    tb: "Stopped: the program ran for too long. Is there a loop that never ends?"
  };
  const CANCELLED = {
    type: "Stopped",
    msg: "Execution was stopped.",
    line: null,
    tb: "Stopped by user. Python is restarting cleanly…"
  };

  Py.run = async (spec) => {
    try {
      const scientific = needsScientific(spec && spec.code);
      const timeBudget = spec && spec.time_budget !== undefined ? spec.time_budget : (scientific ? 15.0 : 4.0);
      return await Py.call("run", { ...spec, time_budget: timeBudget }, scientific ? 65000 : 10000);
    } catch (e) {
      if (e && e.cancelled) return { stdout: "", stderr: "", shown: "", chunks: [], error: CANCELLED, cancelled: true, lines: 0, ops: 0, need_input: false };
      if (!e || !e.timeout) throw e;
      return { stdout: "", stderr: "", shown: "", chunks: [], error: SLOW, lines: 0, ops: 0, need_input: false };
    }
  };

  Py.runHarness = async (spec) => {
    try {
      const scientific = needsScientific(spec && spec.code);
      return await Py.call("run_harness", { ...spec, time_budget: scientific ? 15.0 : 6.0 }, scientific ? 90000 : 25000);
    } catch (e) {
      if (e && e.cancelled) {
        return { cancelled: true, results: [], ops: 0, lines: 0, error: CANCELLED };
      }
      if (!e || !e.timeout) throw e;
      return {
        results: (spec.tests || []).map((t, i) => ({
          idx: t.idx !== undefined ? t.idx : i,
          err: "TimeLimit: " + SLOW.msg,
          error: SLOW
        })),
        ops: 0,
        lines: 0
      };
    }
  };

  Py.runWriteTests = async (spec) => {
    try {
      const scientific = needsScientific((spec && spec.code) || "") || (Array.isArray(spec && spec.cases) && spec.cases.some((c) => needsScientific(c && c.code)));
      return await Py.call("run_write_tests", { ...spec, time_budget: scientific ? 12.0 : 4.5 }, scientific ? 90000 : 25000);
    } catch (e) {
      if (e && e.cancelled) {
        return { ok: false, cancelled: true, assert_count: 0, results: [], ops: 0, lines: 0, error: CANCELLED };
      }
      if (!e || !e.timeout) throw e;
      return {
        ok: false,
        assert_count: 0,
        results: (spec.cases || []).map((c, i) => ({
          idx: c.idx !== undefined ? c.idx : i,
          id: c.id || ("case_" + i),
          role: c.role || (i === 0 ? "reference" : "mutant"),
          label: c.label || ("Case " + (i + 1)),
          verdict: "ERROR",
          assert_count: 0,
          err: "TimeLimit: " + SLOW.msg,
          error: SLOW,
          detail: "TimeLimit: " + SLOW.msg
        })),
        ops: 0,
        lines: 0
      };
    }
  };

  Py.traceStructure = async (codeOrSpec, driverCode, watchVar, structureType, maxSteps) => {
    const spec = (codeOrSpec && typeof codeOrSpec === "object")
      ? {
          code: String(codeOrSpec.code || ""),
          driver: String(codeOrSpec.driver || codeOrSpec.driverCode || codeOrSpec.driver_code || ""),
          watch_var: String(codeOrSpec.watchVar || codeOrSpec.watch_var || ""),
          structure_type: String(codeOrSpec.structureType || codeOrSpec.structure_type || "dynamic_array"),
          max_steps: Number(codeOrSpec.maxSteps || codeOrSpec.max_steps || 40),
          files: codeOrSpec.files || undefined,
          time_budget: codeOrSpec.time_budget || 4.5
        }
      : {
          code: String(codeOrSpec || ""),
          driver: String(driverCode || ""),
          watch_var: String(watchVar || ""),
          structure_type: String(structureType || "dynamic_array"),
          max_steps: Number(maxSteps || 40),
          time_budget: 4.5
        };
    try {
      const scientific = needsScientific(spec.code) || needsScientific(spec.driver);
      return await Py.call("trace_structure", { ...spec, time_budget: scientific ? 12.0 : spec.time_budget }, scientific ? 90000 : 18000);
    } catch (e) {
      if (e && e.cancelled) {
        return { ok: false, cancelled: true, structure_type: spec.structure_type, steps: [], stdout: "", error: CANCELLED };
      }
      if (!e || !e.timeout) throw e;
      return { ok: false, structure_type: spec.structure_type, steps: [], stdout: "", error: SLOW };
    }
  };

  Py.measureOps = async (codeOrSpec, driverTemplate, sizes) => {
    const spec = (codeOrSpec && typeof codeOrSpec === "object")
      ? {
          code: String(codeOrSpec.code || ""),
          driver_template: String(codeOrSpec.driverTemplate || codeOrSpec.driver_template || ""),
          setup_template: String(codeOrSpec.setupTemplate || codeOrSpec.setup_template || ""),
          sizes: Array.isArray(codeOrSpec.sizes) && codeOrSpec.sizes.length ? codeOrSpec.sizes : [20, 40, 80, 160, 320],
          files: codeOrSpec.files || undefined,
          op_budget: Number(codeOrSpec.opBudget || codeOrSpec.op_budget || 4000000),
          time_budget: codeOrSpec.time_budget || 6.0
        }
      : {
          code: String(codeOrSpec || ""),
          driver_template: String(driverTemplate || ""),
          sizes: Array.isArray(sizes) && sizes.length ? sizes : [20, 40, 80, 160, 320],
          op_budget: 4000000,
          time_budget: 6.0
        };
    try {
      const scientific = needsScientific(spec.code) || needsScientific(spec.driver_template);
      return await Py.call("measure_ops", { ...spec, time_budget: scientific ? 15.0 : spec.time_budget }, scientific ? 90000 : 25000);
    } catch (e) {
      if (e && e.cancelled) {
        return { ok: false, cancelled: true, points: [], max_n_ops: 0, error: CANCELLED };
      }
      if (!e || !e.timeout) throw e;
      return {
        ok: false,
        points: (spec.sizes || []).map((n) => ({ n, ops: 0, ok: false, result: null, error: SLOW })),
        max_n_ops: 0,
        error: SLOW
      };
    }
  };

  Py.runBuggy = async (spec) => {
    try {
      return await Py.call("run_buggy", spec, 8000);
    } catch (e) {
      if (e && e.cancelled) {
        return { ok: false, cancelled: true, reason: "cancelled", msg: CANCELLED.msg };
      }
      if (!e || !e.timeout) throw e;
      return { ok: true, args: spec.args, got: "TimeLimit: " + SLOW.msg, err: "TimeLimit: " + SLOW.msg };
    }
  };

  Py.bot = async (spec) => {
    try {
      const mapCount = Array.isArray(spec && spec.maps) ? spec.maps.length : 1;
      const timeoutMs = Math.max(12000, mapCount * 5500);
      return await Py.call("bot", spec, timeoutMs);
    } catch (e) {
      if (e && e.cancelled) {
        return {
          cancelled: true,
          win: false,
          statements: null,
          runs: (spec.maps || []).map(() => ({
            events: [], win: false, reason: "cancelled", error: CANCELLED,
            energyUsed: 0, actions: 0, coins: 0, shown: ""
          }))
        };
      }
      if (!e || !e.timeout) throw e;
      return {
        win: false,
        statements: null,
        runs: spec.maps.map(() => ({
          events: [], win: false, reason: "error", error: SLOW,
          energyUsed: 0, actions: 0, coins: 0, shown: ""
        }))
      };
    }
  };

  Py.analyze = async (code) => {
    try {
      return await Py.call("analyze", { code }, 8000);
    } catch (e) {
      if (e && e.cancelled) return { ok: false, cancelled: true, error: CANCELLED };
      if (e && e.timeout) return { ok: false, error: SLOW };
      throw e;
    }
  };
  Py.warm = () => Py.ensure().catch(() => {});
})();
// The player's progress and the rules that change it: XP, levels, streaks, skills,
// misconceptions, badges, bosses. Strictly read-only in Teacher Mode (zero side effects).
(() => {
  const C = PQC;
  let stateCourseId = null;
  const getStateKey = (cidOverride) => {
    const cid = cidOverride || stateCourseId || PQ.getActiveCourseId();
    if (globalThis.PQPlatform && typeof PQPlatform.storageKey === "function") {
      return PQPlatform.storageKey("state", cid);
    }
    return "pyquest-platform-state-v1:" + cid;
  };
  const getGuestKey = (cidOverride) => {
    const cid = cidOverride || stateCourseId || PQ.getActiveCourseId();
    if (globalThis.PQPlatform && typeof PQPlatform.storageKey === "function") {
      return PQPlatform.storageKey("guest", cid);
    }
    return "pyquest-platform-guest-v1:" + cid;
  };
  const isRosterSession = () => !!(globalThis.PQCloud && typeof PQCloud.isRosterStudent === "function" && PQCloud.isRosterStudent());
  const isTeacherDemo = () => !!(
    (globalThis.PQTeacher && typeof PQTeacher.guardMutation === "function" && PQTeacher.guardMutation("state")) ||
    (globalThis.PQCloud && typeof PQCloud.isTeacher === "function" && PQCloud.isTeacher())
  );

  const fresh = () => ({
    v: 1, pid: Math.random().toString(36).slice(2, 10), name: "", skin: "classic", title: "", created: Date.now(),
    xp: 0, legacyXpOffset: 0, creditedIds: {}, rewardClaims: {},
    leagueScore: 0, explorerRank: "Rookie", explorerTier: 1, leagueBreakdown: {},
    week: { key: PQ.weekInfo().key, xp: 0, solved: 0, bugs: 0, wins: 0 }, lastWeek: null,
    streak: { last: null, count: 0, best: 0, freezeWeek: null },
    done: {}, evidence: {}, skills: {}, mis: {}, misconceptions: {}, coreByWeek: {}, diagnostics: {}, itemFailures: {}, reviewActivity: {}, badges: {}, meaningfulBadges: {}, daily: {}, bosses: {},
    arena: { rating: 1000, wins: 0, losses: 0, log: [], broke: {}, fast: false, beatAlgo: false },
    bots: {}, golf: {}, prof: {}, rooms: {}, mockFinals: [],
    counters: { noHintRun: 0, noHintBest: 0, mystery: 0 },
    bests: { bestAccuracy: 0, fastestSolveSec: null, bestMockPct: 0, totalDecompose: 0 },
    drafts: {}, lab: {}, cls: {}, duels: {},
    settings: { unlockAll: false, onboarded: false, helpSeen: { modes: {}, tips: {} } },
  });

  const migrate = (s) => {
    const f = fresh();
    for (const k of Object.keys(f)) {
      if (s[k] === undefined || s[k] === null) s[k] = f[k];
      else if (typeof f[k] === "object" && !Array.isArray(f[k])) {
        if (typeof s[k] !== "object" || Array.isArray(s[k])) s[k] = f[k];
        else {
          for (const j of Object.keys(f[k])) if (s[k][j] === undefined) s[k][j] = f[k][j];
        }
      } else if (Array.isArray(f[k]) && !Array.isArray(s[k])) {
        s[k] = f[k];
      }
    }
    return s;
  };

  let S = fresh();
  let saveTimer = null;
  const persist = () => {
    if (isTeacherDemo()) return;
    const activeCid = stateCourseId || (globalThis.PQPlatform && typeof PQPlatform.getActiveCourseId === "function" && PQPlatform.getActiveCourseId()) || null;
    if (!activeCid) return;
    try {
      const raw = JSON.stringify(S);
      localStorage.setItem(getStateKey(activeCid), raw);
      // Never write roster student progress into anonymous guest storage on shared lab PCs
      const guestActive = !isRosterSession() && !!(globalThis.PQCloud && typeof PQCloud.isGuest === "function" && PQCloud.isGuest());
      if (guestActive) {
        localStorage.setItem(getGuestKey(activeCid), raw);
      }
    } catch {}
  };
  const persistNow = () => {
    clearTimeout(saveTimer);
    persist();
  };
  const save = () => {
    if (isTeacherDemo()) return;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(persist, 120);
    PQ.emit("change");
  };

  // ------------------------------------------------------------ lookups
  const worldOfMission = {}, missionById = {}, bankById = {}, bugById = {}, levelById = {};
  const decomposeById = {}, codeById = {}, parsonsById = {}, itemById = {};
  let syncWorldBadges = null;

  function rebuildLookups() {
    for (const map of [worldOfMission, missionById, bankById, bugById, levelById, decomposeById, codeById, parsonsById, itemById]) {
      for (const k of Object.keys(map)) delete map[k];
    }
    for (const q of C.bank || []) { bankById[q.id] = q; itemById[q.id] = q; }
    for (const ex of C.explain || []) { bankById[ex.id] = ex; itemById[ex.id] = ex; }
    for (const b of C.bugs || []) { bugById[b.id] = b; itemById[b.id] = b; }
    for (const l of C.botLevels || []) { levelById[l.id] = l; itemById[l.id] = l; }
    for (const d of C.decompose || []) { decomposeById[d.id] = d; itemById[d.id] = d; }
    for (const c of C.codeBank || []) { codeById[c.id] = c; itemById[c.id] = c; }
    for (const p of C.parsons || []) { parsonsById[p.id] = p; itemById[p.id] = p; }
    for (const w of C.worlds || []) {
      for (const m of w.missions || []) {
        if (!m || !m.id) continue;
        missionById[m.id] = m;
        worldOfMission[m.id] = w;
        const mType = m.type || m.activity_type || "code";
        if (mType === "code" && !codeById[m.id]) codeById[m.id] = m;
        if (mType === "parsons" && !parsonsById[m.id]) parsonsById[m.id] = m;
        if (!itemById[m.id]) itemById[m.id] = m;
      }
    }
    for (const it of C.items || []) {
      if (it && it.id && !itemById[it.id]) itemById[it.id] = it;
    }
    if (typeof syncWorldBadges === "function") syncWorldBadges();
  }
  rebuildLookups();

  const keyOf = (m) => (m.type === "bot" ? m.level : m.type === "bug" ? m.bug : m.type === "decompose" ? (m.decompose || m.id) : m.id);
  const canonicalIdOf = (m) => (!m ? "" : m.type === "bot" ? m.level : m.type === "bug" ? m.bug : m.type === "decompose" ? (m.decompose || m.id) : (m.type === "quiz" && m.item) ? m.item : m.id);
  const isDone = (m) => {
    const k = keyOf(m);
    const ck = canonicalIdOf(m);
    return !!(S.done[k] || S.done[ck] || (S.evidence && ((S.evidence[k] && S.evidence[k].solvedAt) || (S.evidence[ck] && S.evidence[ck].solvedAt))));
  };
  const progress = (w) => {
    const ms = (w && Array.isArray(w.missions)) ? w.missions : [];
    return { n: ms.filter(isDone).length, total: ms.length };
  };
  const unlocked = (w) => {
    if (!w) return true;
    if (globalThis.PQPacing && typeof PQPacing.isWeekUnlocked === "function") {
      return PQPacing.isWeekUnlocked(w.n || w.week || 1, { state: S }).unlocked === true;
    }
    if (w.n === 1 || isTeacherDemo() || (S.settings && S.settings.unlockAll)) return true;
    const wp = progress(w);
    if (wp.total === 0) return true; // Previewable coming-soon roadmap week
    if (wp.n > 0) return true;
    // Preserve access for returning students who already progressed into later worlds
    for (let idx = w.n; idx < C.worlds.length; idx++) {
      if (C.worlds[idx] && progress(C.worlds[idx]).n > 0) return true;
    }
    const prev = C.worlds[w.n - 2];
    if (!prev) return true;
    const p = progress(prev);
    if (p.total === 0) return true;
    return p.n >= Math.ceil(p.total / 2);
  };
  const currentWorld = () => {
    if (!Array.isArray(C.worlds) || !C.worlds.length) return null;
    if (globalThis.PQPacing && typeof PQPacing.getEffectivePacing === "function") {
      const eff = PQPacing.getEffectivePacing({ state: S });
      if (eff && eff.hasCalendar && eff.currentWeek) {
        const match = C.worlds.find((w) => Number(w.n || w.week) === eff.currentWeek);
        if (match) return match;
      }
    }
    let cur = C.worlds[0];
    for (const w of C.worlds) {
      if (unlocked(w)) {
        cur = w;
        const p = progress(w);
        if (p.total > 0 && p.n < p.total) break;
      }
    }
    return cur;
  };
  const nextMission = () => {
    for (const w of C.worlds || []) {
      if (!unlocked(w)) break;
      const m = (w.missions || []).find((x) => !isDone(x));
      if (m) return { mission: m, world: w };
    }
    return null;
  };
  const missionMeta = (m) => {
    const mt = (m && (m.type || m.activity_type)) || "code";
    if (mt === "quiz" || mt === "predict" || mt === "exception" || mt === "detective" || mt === "concept" || mt === "explain" || mt === "trace") {
      const q = bankById[m.item || m.id] || m || { diff: 1, skills: [], kind: mt };
      const qk = q.kind || q.activity_type || mt;
      return {
        title: m.title || q.title || "Quiz Challenge",
        diff: q.diff || q.difficulty || 1,
        skills: q.skills || m.skills || [],
        kind: qk === "trace" ? "Trace" : (qk === "predict" || qk === "exception" ? "Predict" : "Detective"),
        icon: "puzzles",
        xp: 30
      };
    }
    if (mt === "bug") {
      const b = bugById[m.bug || m.id] || m || { title: "Bug Hunt", diff: 1, skills: [] };
      const diff = b.diff || b.difficulty || 1;
      return { title: b.title || m.title || "Bug Hunt", diff, skills: b.skills || m.skills || [], kind: "Bug hunt", icon: "bughunt", xp: [50, 70, 90, 110][diff - 1] || 70 };
    }
    if (mt === "bot") {
      const l = levelById[m.level || m.id] || m || { title: "CodeBot", diff: 1, skills: [] };
      const diff = l.diff || l.difficulty || 1;
      return { title: l.title || m.title || "CodeBot", diff, skills: l.skills || m.skills || [], kind: "CodeBot", icon: "codebots", xp: [40, 60, 80, 100][diff - 1] || 60 };
    }
    if (mt === "decompose") {
      const d = decomposeById[m.decompose || m.id] || m;
      const diff = d.diff || d.difficulty || 1;
      return { title: d.title || m.title || "Plan the Algorithm", diff, skills: d.skills || m.skills || [], kind: "Plan & Build", icon: "bulb", xp: [45, 65, 85, 110][diff - 1] || 65 };
    }
    if (mt === "parsons") {
      const diff = m.diff || m.difficulty || 1;
      return { title: m.title || "Guess the Code", diff, skills: m.skills || [], kind: "Guess the code", icon: "puzzles", xp: [40, 55, 70, 90][diff - 1] || 55 };
    }
    if (mt === "write_tests") {
      const diff = m.diff || m.difficulty || 1;
      return { title: m.title || m.id || "Write the Tests", diff, skills: m.skills || [], kind: "Write the tests", icon: "check", xp: [45, 70, 95, 130][diff - 1] || 70 };
    }
    if (mt === "refactor") {
      const diff = m.diff || m.difficulty || 1;
      return { title: m.title || m.id || "Refactor Code", diff, skills: m.skills || [], kind: "Refactor", icon: "sandbox", xp: [50, 75, 105, 140][diff - 1] || 75 };
    }
    const diff = m.diff || m.difficulty || 1;
    return { title: m.title || m.id || "Code Challenge", diff, skills: m.skills || [], kind: mt === "measure" ? "Benchmark" : "Code", icon: "sandbox", xp: [40, 70, 100, 140][diff - 1] || 70 };
  };

  // ------------------------------------------------------------ xp, levels, streak
  const xpAt = (L) => 25 * L * (L - 1);
  const levelOf = (xp) => { let L = 1; while (xpAt(L + 1) <= xp) L++; return L; };
  const levelInfo = () => {
    const L = levelOf(S.xp);
    return { level: L, into: S.xp - xpAt(L), need: xpAt(L + 1) - xpAt(L), frac: (S.xp - xpAt(L)) / (xpAt(L + 1) - xpAt(L)) };
  };
  const DEFAULT_PACE = { rookie: 55, loop: 95, bug: 80, algo: 150 };
  const DEFAULT_BOT_EXPLORER_PROFILES = {
    rookie: { baseScore: 145, weeks: 3, strong: 2, bosses: 0, tier: 2, rank: "Wanderer" },
    bug: { baseScore: 285, weeks: 5, strong: 3, bosses: 1, tier: 3, rank: "Explorer" },
    loop: { baseScore: 445, weeks: 7, strong: 5, bosses: 2, tier: 4, rank: "Investigator" },
    algo: { baseScore: 635, weeks: 10, strong: 7, bosses: 3, tier: 5, rank: "Pathfinder" }
  };
  function leagueRows(now = new Date()) {
    const wi = PQ.weekInfo(now);
    const day = wi.progress * 7;
    const myMetrics = getLeagueMetrics();
    const pack = PQ.getActivePack();
    const leagueCfg = (pack && pack.modes && pack.modes.league) || {};
    const paceMap = { ...DEFAULT_PACE, ...(leagueCfg.botPace || {}) };
    const profMap = { ...DEFAULT_BOT_EXPLORER_PROFILES, ...(leagueCfg.botExplorerProfiles || {}) };
    const maxWks = Math.max(1, PQ.getActiveWeekCount() || 14);
    const rows = (C.arenaBots || []).map((b) => {
      const r = C.rng(C.hash(wi.key + b.id));
      const basePace = Number(paceMap[b.id]) || 75;
      const pace = basePace * (0.8 + r.next() * 0.4), phase = r.next() * 6;
      const xp = Math.max(0, Math.round(pace * (day + 0.4 * Math.sin(2 * day + phase) - 0.4 * Math.sin(phase))));
      const prof = profMap[b.id] || DEFAULT_BOT_EXPLORER_PROFILES.rookie;
      const league_score = Math.min(960, Math.round(prof.baseScore + wi.progress * 45 + (r.next() * 16 - 8)));
      return {
        id: b.id, name: b.name, bot: true,
        league_score, explorer_rank: prof.rank, explorer_tier: prof.tier,
        weeks_covered: Math.min(maxWks, prof.weeks), strong_topics: prof.strong, bosses_defeated: prof.bosses,
        xp, solved: Math.round(xp / 55), bugs: Math.round(xp / 260), wins: Math.round(xp / 190)
      };
    });
    rows.push({
      id: "me", name: S.name || "You", me: true,
      league_score: myMetrics.league_score,
      explorer_rank: myMetrics.explorer_rank,
      explorer_tier: myMetrics.explorer_tier,
      weeks_covered: myMetrics.weeks_covered,
      strong_topics: myMetrics.strong_topics,
      bosses_defeated: myMetrics.bosses_defeated,
      xp: S.xp, solved: S.week.solved, bugs: S.week.bugs, wins: S.week.wins
    });
    return rows;
  }
  const rankBy = (rows, key) => rows.slice().sort((a, b) => (b[key] || 0) - (a[key] || 0) || (b.weeks_covered || 0) - (a.weeks_covered || 0) || (b.xp || 0) - (a.xp || 0) || (a.me ? -1 : 1));
  function rollWeek() {
    if (isTeacherDemo()) return;
    const wi = PQ.weekInfo();
    if (S.week.key === wi.key) return;
    if (S.week.xp > 0) {
      const closing = new Date(wi.end.getTime() - 7 * 864e5 - 1000);
      const rows = rankBy(leagueRows(closing).map((r) => (r.me ? { ...r, xp: S.week.xp } : r)), "league_score");
      S.lastWeek = { key: S.week.key, xp: S.week.xp, rank: rows.findIndex((r) => r.me) + 1, of: rows.length };
    }
    S.week = { key: wi.key, xp: 0, solved: 0, bugs: 0, wins: 0 };
  }
  function touchStreak() {
    if (isTeacherDemo()) return;
    const today = PQ.utcDayKey(), st = S.streak, wk = PQ.utcIsoWeekKey();
    if (st.last === today) return;
    const gap = st.last ? PQ.dayNumber(today) - PQ.dayNumber(st.last) : null;
    if (gap === 1) st.count++;
    else if (gap === 2 && st.count >= 2 && st.freezeWeek !== wk) {
      st.count++; st.freezeWeek = wk;
      PQ.toast("Streak kept", "You missed a day. One free pass a week is on the house.", Sprites.icon("flame", 26));
    } else st.count = 1;
    st.last = today;
    st.best = Math.max(st.best, st.count);
  }

  // ------------------------------------------------------------ authoritative idempotent reward engine
  const ALLOWED_FAMILIES = new Set([
    "code", "quiz", "bug", "codebots", "decompose", "parsons", "explain",
    "arena_duel", "bugbot", "professor", "golf", "escape",
    "output_race", "detective", "daily_bite", "drill",
    "boss_defeat", "boss_raid", "mock_final", "sensor_project", "class_battle",
    "algo_arena", "trace", "measure",
    "build_structure", "trace_structure", "measure_ops",
    "write_tests", "refactor", "checkpoint", "diagnostic", "project"
  ]);
  const ALLOWED_REWARD_TYPES = new Set([
    "first_solve", "first_no_hint", "first_harder_variant", "first_transfer",
    "star_2", "star_3", "golf_shortest", "golf_readable", "golf_fastest", "golf_elegant",
    "escape_clue", "escape_door", "boss_defeat", "boss_raid_daily",
    "daily_bite", "race_daily", "detective_daily", "drill_daily",
    "duel_win_1", "duel_win_2", "mock_final_run", "class_battle_round", "explain_why",
    "checkpoint_complete", "diagnostic_complete", "legacy_backfill"
  ]);
  const getQuizAlias = (id) => {
    if (C.quizAliases && C.quizAliases[id]) return C.quizAliases[id];
    if (C.QUIZ_ALIAS_MAP && C.QUIZ_ALIAS_MAP[id]) return C.QUIZ_ALIAS_MAP[id];
    const pk = PQ.getActivePack();
    if (pk && pk.modes && pk.modes.quizAliases && pk.modes.quizAliases[id]) return pk.modes.quizAliases[id];
    return null;
  };
  const inFlightClaims = new Map();
  const activeAttempts = new Map();
  const inFlightAttempts = new Map();
  const STRIPPED_TIMING_KEYS = [
    "inTime", "completed_in", "completedIn", "elapsed_ms", "elapsedMs",
    "elapsedSec", "elapsed_sec", "speed_bonus", "speedBonus",
    "client_time", "clientTime", "duration_ms", "durationMs"
  ];
  const ATTEMPT_REJECTION_CODES = new Set([
    "ATTEMPT_EXPIRED", "ATTEMPT_ALREADY_FINALIZED", "INVALID_ATTEMPT"
  ]);

  function getActiveAttempt(activityId, family = null) {
    const cid = canonicalActivityId(activityId, family);
    if (!cid) return null;
    const entry = activeAttempts.get(cid);
    if (!entry) return null;
    if (entry.expiresAt) {
      const expMs = Date.parse(entry.expiresAt);
      if (Number.isFinite(expMs) && Date.now() > expMs) {
        activeAttempts.delete(cid);
        return null;
      }
    }
    return { ...entry };
  }

  function clearActiveAttempt(activityId, family = null) {
    const cid = canonicalActivityId(activityId, family);
    if (!cid) return;
    activeAttempts.delete(cid);
  }

  async function beginAttempt(activityId, activityFamily = "code", variantId = null, opts = {}) {
    if (isTeacherDemo()) {
      return { ok: true, demo: true };
    }
    if (!isSignedInStudent()) {
      return { ok: true, guest: true };
    }
    const fam = String(activityFamily || "code");
    const cid = canonicalActivityId(activityId, fam);
    if (!cid) return { ok: false, error: "Invalid activity id." };
    const varStr = variantId == null || variantId === "" ? null : String(variantId);

    const force = !!(opts && (opts.force || opts.forceNew));
    const existing = !force ? getActiveAttempt(cid, fam) : null;
    if (existing && (!varStr || !existing.variantId || existing.variantId === varStr)) {
      return { ok: true, cached: true, ...existing };
    }

    if (!force && inFlightAttempts.has(cid)) {
      return inFlightAttempts.get(cid);
    }

    if (!globalThis.PQCloud || typeof PQCloud.startChallengeAttempt !== "function") {
      return { ok: false, unavailable: true };
    }

    const req = (async () => {
      try {
        const res = await PQCloud.startChallengeAttempt({
          activityId: cid,
          activityFamily: fam,
          variantId: varStr,
          ttlSeconds: opts && opts.ttlSeconds,
          metadata: opts && opts.metadata,
          forceNew: force
        });
        if (res && res.ok && (res.attempt_id || res.attemptId) && res.nonce) {
          const rec = {
            attemptId: String(res.attempt_id || res.attemptId),
            nonce: String(res.nonce),
            expiresAt: res.expires_at || res.expiresAt || null,
            activityId: res.activity_id ? String(res.activity_id) : cid,
            activityFamily: fam,
            variantId: varStr
          };
          activeAttempts.set(cid, rec);
          if (rec.activityId && rec.activityId !== cid) {
            activeAttempts.set(rec.activityId, rec);
          }
          return { ok: true, ...rec };
        }
        return res || { ok: false };
      } catch (err) {
        return { ok: false, offline: true, error: (err && err.message) || "Could not start challenge attempt." };
      }
    })();

    inFlightAttempts.set(cid, req);
    try {
      return await req;
    } finally {
      if (inFlightAttempts.get(cid) === req) {
        inFlightAttempts.delete(cid);
      }
    }
  }

  function isSignedInStudent() {
    const cl = globalThis.PQCloud;
    if (!cl) return false;
    if (typeof cl.isTeacher === "function" && cl.isTeacher()) return false;
    if (typeof cl.isRosterStudent === "function" && cl.isRosterStudent()) return true;
    if (typeof cl.isGuest === "function" && cl.isGuest()) return false;
    return !!(typeof cl.getSession === "function" && cl.getSession());
  }

  function canonicalActivityId(rawId, family) {
    let id = String(rawId == null ? "" : rawId).trim();
    if (!id) return "";
    // Strip redundant legacy prefixes that differ from quiz_attempts.item_id
    if (id.startsWith("golf:") && (!family || family === "golf")) id = id.slice(5);
    else if (id.startsWith("bugbot:") && (!family || family === "bugbot")) id = id.slice(7);
    else if (id.startsWith("prof:") && (!family || family === "professor")) id = id.slice(5);
    else if (id.startsWith("escape:") && (!family || family === "escape")) id = id.slice(7);
    else if (id.startsWith("explain:") && (!family || family === "explain")) id = id.slice(8);
    // Resolve campaign wrapper mission IDs (e.g. w1-signpost -> q-copy-int)
    const m = missionById[id];
    if (m) {
      if (m.type === "quiz" && m.item) id = m.item;
      else if (m.type === "bug" && m.bug) id = m.bug;
      else if (m.type === "bot" && m.level) id = m.level;
      else if (m.type === "decompose" && m.decompose) id = m.decompose;
    } else {
      const aliased = getQuizAlias(id);
      if (aliased) id = aliased;
    }
    if (family === "boss_defeat" && !id.startsWith("boss:")) {
      id = "boss:" + id;
    }
    return id.slice(0, 120);
  }

  function makeClaimKey(activityId, rewardType = "first_solve", rewardVersion = 1) {
    return String(activityId) + "|" + String(rewardType || "first_solve") + "|" + Math.max(1, Math.round(Number(rewardVersion) || 1));
  }

  function resolveWeekAndTopic(activityId, weekHint, topicHint) {
    const pack = PQ.getActivePack();
    const maxWk = Math.max(1, PQ.getActiveWeekCount() || 14);
    let wk = Number(weekHint);
    let topic = topicHint ? String(topicHint) : null;
    const item = itemById[activityId] || bankById[activityId] || bugById[activityId] || levelById[activityId] || decomposeById[activityId] || codeById[activityId] || parsonsById[activityId] || null;
    if (!(wk >= 1 && wk <= maxWk)) {
      if (item) wk = Number(item.week || item.w || (worldOfMission[item.id] && worldOfMission[item.id].n) || 0);
      else if (worldOfMission[activityId]) wk = Number(worldOfMission[activityId].n || 0);
      else if (activityId.startsWith("boss:")) {
        const bId = activityId.slice(5);
        const b = (C.bosses || []).find((x) => x.id === bId);
        const w = b && (C.worlds || []).find((x) => x.id === b.world || x.n === (b.week || b.w));
        wk = Number((b && (b.week || (Array.isArray(b.weeks) && b.weeks[0]))) || (w && w.n) || 1);
      } else {
        const m = /\bw0?(\d{1,2})\b|^w0?(\d{1,2})[-_]/i.exec(activityId);
        if (m) wk = Number(m[1] || m[2]);
      }
    }
    wk = Math.max(1, Math.min(maxWk, Math.round(wk || 1)));
    if (!topic) {
      if (item && (item.topicId || item.topic)) topic = String(item.topicId || item.topic);
      else {
        const wObj = (C.worlds || []).find((x) => x.n === wk);
        const pkWk = pack && Array.isArray(pack.weeks) ? pack.weeks.find((x) => (x.week || x.n) === wk) : null;
        const matWk = globalThis.PQC_MATRIX && PQC_MATRIX.BY_WEEK ? PQC_MATRIX.BY_WEEK[wk] : null;
        const packFallback = (pack && pack.modes && Array.isArray(pack.modes.fallbackTopicByWeek) && pack.modes.fallbackTopicByWeek[wk])
          || (Array.isArray(C.FALLBACK_TOPIC_BY_WEEK) && C.FALLBACK_TOPIC_BY_WEEK[wk])
          || null;
        const firstTopic = (C.worlds && C.worlds[0] && C.worlds[0].topicId)
          || (pack && Array.isArray(pack.weeks) && pack.weeks[0] && pack.weeks[0].topicId)
          || ("w" + String(wk).padStart(2, "0") + "_topic");
        topic = (wObj && wObj.topicId) || (pkWk && pkWk.topicId) || (matWk && matWk.topicId) || packFallback || firstTopic;
      }
    }
    return { week: wk, topic };
  }

  function computeScheduledXp(family, rewardType, difficulty = 1, metadata = {}) {
    const fam = String(family || "code");
    const rType = String(rewardType || "first_solve");
    const d = Math.max(1, Math.min(4, Math.round(Number(difficulty) || 1)));
    if (rType === "legacy_backfill") return 0;

    if (globalThis.PQMastery) {
      if (typeof PQMastery.resolveRewardXp === "function") {
        const val = Number(PQMastery.resolveRewardXp(fam, rType, d, metadata || {}));
        if (Number.isFinite(val) && val >= 0) return Math.max(0, Math.min(300, Math.round(val)));
      }
      const sched = PQMastery.REWARD_XP_SCHEDULE;
      if (sched && typeof sched === "object") {
        const entry = (sched[fam] && sched[fam][rType]) !== undefined ? sched[fam][rType] : sched[rType];
        if (typeof entry === "function") {
          const val = Number(entry(d, metadata || {}));
          if (Number.isFinite(val) && val >= 0) return Math.max(0, Math.min(300, Math.round(val)));
        } else if (Array.isArray(entry)) {
          const val = Number(entry[d - 1] ?? entry[0] ?? 0);
          if (Number.isFinite(val) && val >= 0) return Math.max(0, Math.min(300, Math.round(val)));
        } else if (typeof entry === "number" && Number.isFinite(entry)) {
          return Math.max(0, Math.min(300, Math.round(entry)));
        }
      }
    }

    // Deterministic fallback matching server reward schedule (never reads caller XP)
    const meta = metadata || {};
    if (rType === "first_solve") {
      if (fam === "code" || fam === "sensor_project" || fam === "algo_arena" || fam === "measure") return [40, 70, 100, 140][d - 1];
      if (fam === "build_structure" || fam === "refactor") return [50, 75, 105, 140][d - 1];
      if (fam === "trace_structure") return [35, 50, 65, 85][d - 1];
      if (fam === "measure_ops" || fam === "write_tests") return [45, 70, 95, 130][d - 1];
      if (fam === "project") return [60, 85, 115, 140][d - 1];
      if (fam === "checkpoint") return 50;
      if (fam === "diagnostic") return 30;
      if (fam === "bug") return [50, 70, 90, 110][d - 1];
      if (fam === "codebots") return [32, 48, 64, 80][d - 1];
      if (fam === "decompose") return [35, 55, 75, 100][d - 1];
      if (fam === "parsons") return [40, 55, 70, 90][d - 1];
      if (fam === "quiz" || fam === "trace") return [25, 30, 35, 45][d - 1];
      if (fam === "bugbot") return 40;
      if (fam === "professor") return 80;
      if (fam === "golf") return 40;
      if (fam === "explain") return 15;
      return 30;
    }
    if (rType === "checkpoint_complete") return 50;
    if (rType === "diagnostic_complete") return 30;
    if (rType === "first_no_hint") {
      if (fam === "code" || fam === "sensor_project" || fam === "bug" || fam === "build_structure" || fam === "measure_ops" || fam === "write_tests" || fam === "refactor" || fam === "project") return [8, 12, 15, 20][d - 1];
      if (fam === "decompose" || fam === "parsons" || fam === "trace_structure") return 10;
      return 5;
    }
    if (rType === "first_harder_variant" || rType === "first_transfer") return 15;
    if (rType === "star_2" || rType === "star_3") return [8, 12, 16, 20][d - 1];
    if (rType === "golf_shortest" || rType === "golf_readable" || rType === "golf_fastest" || rType === "golf_elegant") return 40;
    if (rType === "escape_clue") return 15;
    if (rType === "escape_door") return d >= 3 ? 160 : 120;
    if (rType === "boss_defeat") return 150;
    if (rType === "boss_raid_daily") return 15;
    if (rType === "daily_bite") return meta.correct === false ? 5 : 25;
    if (rType === "race_daily") {
      const n = Number(meta.correct_count !== undefined ? meta.correct_count : meta.correctCount);
      return Number.isFinite(n) ? Math.min(25, Math.max(0, Math.round(n * 2.5))) : 25;
    }
    if (rType === "detective_daily") {
      const n = Number(meta.correct_count !== undefined ? meta.correct_count : meta.correctCount);
      return Number.isFinite(n) ? Math.min(25, Math.max(0, Math.round(n * 4.2))) : 25;
    }
    if (rType === "drill_daily") {
      const n = Number(meta.correct_count !== undefined ? meta.correct_count : meta.correctCount);
      return Number.isFinite(n) ? Math.min(20, Math.max(0, Math.round(n * 6.7))) : 20;
    }
    if (rType === "duel_win_1" || rType === "duel_win_2") return 25;
    if (rType === "mock_final_run") return 40;
    if (rType === "class_battle_round") return meta.correct === false ? 5 : 10;
    if (rType === "explain_why") return 15;
    return 0;
  }

  function normalizeClaimRecord(raw) {
    if (!raw || typeof raw !== "object") return null;
    const fam = String(raw.activity_family || raw.activityFamily || "code");
    const rType = String(raw.reward_type || raw.rewardType || "first_solve");
    const rVer = Math.max(1, Math.round(Number(raw.reward_version || raw.rewardVersion) || 1));
    const cid = canonicalActivityId(raw.activity_id || raw.activityId || "", fam);
    if (!cid || !ALLOWED_FAMILIES.has(fam) || !ALLOWED_REWARD_TYPES.has(rType)) return null;
    const diff = Math.max(1, Math.min(4, Math.round(Number(raw.difficulty || raw.diff) || 1)));
    const wt = resolveWeekAndTopic(cid, raw.week, raw.topic);
    const meta = (raw.metadata && typeof raw.metadata === "object" && !Array.isArray(raw.metadata)) ? raw.metadata : {};
    return {
      activity_id: cid,
      activity_family: fam,
      reward_type: rType,
      reward_version: rVer,
      awarded_xp: Math.max(0, Math.min(300, Math.round(Number(raw.awarded_xp ?? raw.awardedXp) || 0))),
      week: wt.week,
      topic: wt.topic,
      mode: String(raw.mode || "campaign"),
      difficulty: diff,
      metadata: meta,
      awarded_at: typeof (raw.awarded_at || raw.awardedAt) === "string" ? (raw.awarded_at || raw.awardedAt) : new Date().toISOString()
    };
  }

  function collectMergedClaims() {
    const byKey = new Map();
    for (const raw of Object.values(S.rewardClaims || {})) {
      const rec = normalizeClaimRecord(raw);
      if (rec) byKey.set(makeClaimKey(rec.activity_id, rec.reward_type, rec.reward_version), rec);
    }
    if (!isSignedInStudent() && globalThis.PQCloud && typeof PQCloud.getGuestClaims === "function") {
      try {
        const gClaims = PQCloud.getGuestClaims();
        if (Array.isArray(gClaims)) {
          for (const raw of gClaims) {
            const rec = normalizeClaimRecord(raw);
            if (!rec) continue;
            const k = makeClaimKey(rec.activity_id, rec.reward_type, rec.reward_version);
            if (!byKey.has(k)) byKey.set(k, rec);
          }
        }
      } catch {}
    }
    return [...byKey.values()];
  }

  function isClaimed(activityId, rewardType = "first_solve", rewardVersion = 1, family = null) {
    const cid = canonicalActivityId(activityId, family);
    if (!cid) return false;
    const key = makeClaimKey(cid, rewardType, rewardVersion);
    if (S.rewardClaims && S.rewardClaims[key]) return true;
    if (!isSignedInStudent() && globalThis.PQCloud && typeof PQCloud.getGuestClaims === "function") {
      try {
        const gClaims = PQCloud.getGuestClaims();
        if (Array.isArray(gClaims)) {
          return gClaims.some((c) => {
            if (!c) return false;
            const cCid = canonicalActivityId(c.activity_id || c.activityId || "", c.activity_family || c.activityFamily || family);
            const cType = String(c.reward_type || c.rewardType || "first_solve");
            const cVer = Math.max(1, Math.round(Number(c.reward_version || c.rewardVersion) || 1));
            return cCid === cid && cType === String(rewardType || "first_solve") && cVer === Math.max(1, Math.round(Number(rewardVersion) || 1));
          });
        }
      } catch {}
    }
    return false;
  }

  function getLeagueMetrics() {
    const serverBd = S.leagueBreakdown && typeof S.leagueBreakdown === "object" ? S.leagueBreakdown : {};
    const hasServerMetrics = isSignedInStudent() && (
      Number(S.leagueScore) > 0 ||
      Number(S.explorerTier) > 1 ||
      Object.keys(serverBd).length > 0
    );
    if (hasServerMetrics) {
      return {
        league_score: Number(S.leagueScore) || 0,
        explorer_rank: S.explorerRank || "Rookie",
        explorer_tier: Number(S.explorerTier) || 1,
        breakdown: serverBd,
        next_rank: serverBd.next_rank || serverBd.nextRank || null,
        weeks_covered: Number(serverBd.weeks_covered ?? (serverBd.breadth && serverBd.breadth.weeksCovered) ?? 0) || 0,
        practicing_topics: Number(serverBd.practicing_topics ?? (serverBd.mastery && serverBd.mastery.practicingTopics) ?? 0) || 0,
        strong_topics: Number(serverBd.strong_topics ?? (serverBd.mastery && serverBd.mastery.strongTopics) ?? 0) || 0,
        mastered_topics: Number(serverBd.mastered_topics ?? (serverBd.mastery && serverBd.mastery.masteredTopics) ?? 0) || 0,
        bosses_defeated: Number(serverBd.bosses_defeated ?? (serverBd.diversity && serverBd.diversity.bossesDefeated) ?? 0) || 0,
        activity_families: Number(serverBd.activity_families ?? (serverBd.diversity && serverBd.diversity.families) ?? 0) || 0,
        active_days: Number(serverBd.active_days ?? (serverBd.consistency && serverBd.consistency.activeDays) ?? 0) || 0
      };
    }
    const claims = collectMergedClaims();
    if (globalThis.PQMastery && typeof PQMastery.computeLeagueMetrics === "function") {
      const m = PQMastery.computeLeagueMetrics(claims, S.evidence || {}, { state: S, legacyXpOffset: S.legacyXpOffset || 0 });
      if (m && typeof m === "object") {
        const breakdown = m.breakdown || m.league_breakdown || {};
        return {
          league_score: Number(m.league_score ?? m.leagueScore) || 0,
          explorer_rank: m.explorer_rank || m.explorerRank || "Rookie",
          explorer_tier: Number(m.explorer_tier ?? m.explorerTier) || 1,
          breakdown,
          next_rank: m.next_rank || m.nextRank || breakdown.next_rank || null,
          weeks_covered: Number(m.weeks_covered ?? m.weeksCovered ?? breakdown.weeks_covered ?? 0) || 0,
          practicing_topics: Number(m.practicing_topics ?? m.practicingTopics ?? breakdown.practicing_topics ?? (breakdown.mastery && breakdown.mastery.practicingTopics) ?? 0) || 0,
          strong_topics: Number(m.strong_topics ?? m.strongTopics ?? breakdown.strong_topics ?? 0) || 0,
          mastered_topics: Number(m.mastered_topics ?? m.masteredTopics ?? breakdown.mastered_topics ?? 0) || 0,
          bosses_defeated: Number(m.bosses_defeated ?? m.bossesDefeated ?? breakdown.bosses_defeated ?? 0) || 0,
          activity_families: Number(m.activity_families ?? m.activityFamilies ?? breakdown.activity_families ?? 0) || 0,
          active_days: Number(m.active_days ?? m.activeDays ?? breakdown.active_days ?? 0) || 0
        };
      }
    }
    return {
      league_score: Number(S.leagueScore) || 0,
      explorer_rank: S.explorerRank || "Rookie",
      explorer_tier: Number(S.explorerTier) || 1,
      breakdown: serverBd,
      next_rank: serverBd.next_rank || null,
      weeks_covered: Number(serverBd.weeks_covered) || 0,
      practicing_topics: Number(serverBd.practicing_topics) || 0,
      strong_topics: Number(serverBd.strong_topics) || 0,
      mastered_topics: Number(serverBd.mastered_topics) || 0,
      bosses_defeated: Number(serverBd.bosses_defeated) || 0,
      activity_families: Number(serverBd.activity_families) || 0,
      active_days: Number(serverBd.active_days) || 0
    };
  }

  function applyAuthoritativeMetrics(m, opts = {}) {
    if (isTeacherDemo() || !m || typeof m !== "object") return;
    const beforeLevel = levelOf(S.xp);
    const nextXp = m.authoritative_xp !== undefined ? m.authoritative_xp : m.total_xp;
    if (nextXp !== undefined && nextXp !== null && Number.isFinite(Number(nextXp))) {
      S.xp = Math.max(0, Math.round(Number(nextXp)));
    }
    if (m.legacy_xp_offset !== undefined && m.legacy_xp_offset !== null && Number.isFinite(Number(m.legacy_xp_offset))) {
      S.legacyXpOffset = Math.max(0, Math.round(Number(m.legacy_xp_offset)));
    }
    if (m.league_score !== undefined && Number.isFinite(Number(m.league_score))) {
      S.leagueScore = Math.max(0, Math.min(1000, Math.round(Number(m.league_score))));
    }
    if (typeof m.explorer_rank === "string" && m.explorer_rank) {
      S.explorerRank = m.explorer_rank;
    }
    if (m.explorer_tier !== undefined && Number.isFinite(Number(m.explorer_tier))) {
      S.explorerTier = Math.max(1, Math.min(7, Math.round(Number(m.explorer_tier))));
    }
    const bd = m.league_breakdown || m.breakdown;
    if (bd && typeof bd === "object") {
      S.leagueBreakdown = bd;
    }
    enforceUnlockedCosmetics();
    const afterLevel = levelOf(S.xp);
    if (opts.toastLevelUp !== false && afterLevel > beforeLevel) {
      const unlockedSkin = (C.skins || []).find((k) => k.level > beforeLevel && k.level <= afterLevel);
      const skinLabel = PQ.hasNavRoute("bots") ? "New CodeBot paint job: " : "New avatar theme: ";
      PQ.toast("Level " + afterLevel, unlockedSkin ? skinLabel + unlockedSkin.name : "Keep going.", Sprites.img("avatar", 36, Sprites.skinSwap(skin())));
    }
    if (opts.persist !== false) persist();
    if (opts.emit !== false) PQ.emit("change");
  }

  function recomputeGuestMetrics({ toastLevelUp = false } = {}) {
    if (isTeacherDemo()) return getLeagueMetrics();
    const beforeLevel = levelOf(S.xp);
    const claims = collectMergedClaims();
    const curIsoWeek = PQ.utcIsoWeekKey();
    let totalXp = Math.max(0, Math.round(Number(S.legacyXpOffset) || 0));
    let weekXp = 0;
    for (const c of claims) {
      const pts = Math.max(0, Math.min(300, Math.round(Number(c.awarded_xp) || 0)));
      totalXp += pts;
      try {
        if (c.awarded_at && PQ.utcIsoWeekKey(new Date(c.awarded_at)) === curIsoWeek) weekXp += pts;
      } catch {}
    }
    S.xp = totalXp;
    enforceUnlockedCosmetics();
    rollWeek();
    S.week.xp = weekXp;
    const metrics = getLeagueMetrics();
    S.leagueScore = metrics.league_score;
    S.explorerRank = metrics.explorer_rank;
    S.explorerTier = metrics.explorer_tier;
    S.leagueBreakdown = metrics.breakdown || {};
    const afterLevel = levelOf(S.xp);
    if (toastLevelUp && afterLevel > beforeLevel) {
      const unlockedSkin = (C.skins || []).find((k) => k.level > beforeLevel && k.level <= afterLevel);
      const skinLabel = PQ.hasNavRoute("bots") ? "New CodeBot paint job: " : "New avatar theme: ";
      PQ.toast("Level " + afterLevel, unlockedSkin ? skinLabel + unlockedSkin.name : "Keep going.", Sprites.img("avatar", 36, Sprites.skinSwap(skin())));
    }
    return metrics;
  }

  function checkGuestCap(claims, { activityId, rewardType, metadata }) {
    const utcDay = PQ.utcDayKey();
    const utcWeek = PQ.utcIsoWeekKey();
    const sameUtcDay = (c) => {
      try { return c.awarded_at && PQ.utcDayKey(new Date(c.awarded_at)) === utcDay; } catch { return false; }
    };
    const sameUtcWeek = (c) => {
      try { return c.awarded_at && PQ.utcIsoWeekKey(new Date(c.awarded_at)) === utcWeek; } catch { return false; }
    };
    if (rewardType === "daily_bite") {
      return claims.some((c) => c.reward_type === "daily_bite" && (c.activity_id === "daily:" + utcDay || sameUtcDay(c)));
    }
    if (rewardType === "race_daily") {
      return claims.some((c) => c.reward_type === "race_daily" && (c.activity_id === "race:" + utcDay || sameUtcDay(c)));
    }
    if (rewardType === "detective_daily") {
      return claims.some((c) => c.reward_type === "detective_daily" && (c.activity_id === "det:" + utcDay || sameUtcDay(c)));
    }
    if (rewardType === "drill_daily") {
      if (claims.some((c) => c.reward_type === "drill_daily" && c.activity_id === activityId)) return true;
      const todayDrills = claims.filter((c) => c.reward_type === "drill_daily" && sameUtcDay(c)).length;
      return todayDrills >= 2;
    }
    if (rewardType === "duel_win_1" || rewardType === "duel_win_2") {
      if (claims.some((c) => c.reward_type === rewardType && (c.activity_id === "duel:" + utcDay || sameUtcDay(c)))) return true;
      const todayWins = claims.filter((c) => (c.reward_type === "duel_win_1" || c.reward_type === "duel_win_2") && sameUtcDay(c)).length;
      return todayWins >= 2;
    }
    if (rewardType === "boss_raid_daily") {
      if (metadata && metadata.alreadyDefeated) return true;
      const rawBoss = (metadata && (metadata.boss_id || metadata.bossId))
        || (String(activityId || "").startsWith("boss:") ? String(activityId).slice(5) : "");
      const bossSlug = String(rawBoss || "").toLowerCase().replace(/^boss:/, "").trim();
      if (bossSlug) {
        if (claims.some((c) => c.activity_family === "boss_defeat" && (c.activity_id === "boss:" + bossSlug || c.activity_id === bossSlug))) return true;
        const bossObj = (C.bosses || []).find((b) => b.id === bossSlug);
        const bs = S.bosses && S.bosses[bossSlug];
        if (bossObj && bs && bs.dmg >= bossObj.hp) return true;
      }
      return claims.some((c) => c.reward_type === "boss_raid_daily" && (c.activity_id === "raid:" + utcDay || sameUtcDay(c)));
    }
    if (rewardType === "mock_final_run") {
      const gcRaw = metadata && (metadata.graded_count !== undefined ? metadata.graded_count : metadata.gradedCount);
      if (gcRaw !== undefined && Number(gcRaw) < 10) return true;
      return claims.some((c) => c.reward_type === "mock_final_run" && (c.activity_id === "mock_final:" + utcWeek || sameUtcWeek(c)));
    }
    if (rewardType === "class_battle_round") {
      const todayBattles = claims.filter((c) => c.reward_type === "class_battle_round" && sameUtcDay(c)).length;
      return todayBattles >= 10;
    }
    return false;
  }

  async function claimReward(spec = {}) {
    if (isTeacherDemo()) {
      return {
        ok: true, demo: true, awarded: false, already_claimed: false, awarded_xp: 0,
        total_xp: S.xp, level: levelOf(S.xp),
        league_score: S.leagueScore || 0, explorer_rank: S.explorerRank || "Rookie",
        explorer_tier: S.explorerTier || 1, breakdown: S.leagueBreakdown || {}
      };
    }
    const activityFamily = String(spec.activityFamily || spec.activity_family || "code");
    const rewardType = String(spec.rewardType || spec.reward_type || "first_solve");
    const rewardVersion = Math.max(1, Math.round(Number(spec.rewardVersion || spec.reward_version) || 1));
    const canonicalId = canonicalActivityId(spec.activityId || spec.activity_id || "", activityFamily);
    const difficulty = Math.max(1, Math.min(4, Math.round(Number(spec.difficulty || spec.diff) || 1)));
    const mode = String(spec.mode || "campaign");
    const rawMeta = (spec.metadata && typeof spec.metadata === "object" && !Array.isArray(spec.metadata)) ? spec.metadata : {};
    const metadata = { ...rawMeta };
    for (const tk of STRIPPED_TIMING_KEYS) {
      if (Object.prototype.hasOwnProperty.call(metadata, tk)) delete metadata[tk];
    }
    if (metadata.correctCount !== undefined && metadata.correct_count === undefined) metadata.correct_count = metadata.correctCount;
    if (metadata.gradedCount !== undefined && metadata.graded_count === undefined) metadata.graded_count = metadata.gradedCount;
    if (metadata.bossId !== undefined && metadata.boss_id === undefined) metadata.boss_id = metadata.bossId;
    const { week, topic } = resolveWeekAndTopic(canonicalId, spec.week, spec.topic);

    if (!canonicalId || !ALLOWED_FAMILIES.has(activityFamily) || !ALLOWED_REWARD_TYPES.has(rewardType)) {
      return {
        ok: false, awarded: false, already_claimed: false, awarded_xp: 0,
        total_xp: S.xp, level: levelOf(S.xp), error: "Invalid reward claim parameters."
      };
    }

    const explicitAttemptId = spec.attemptId || spec.attempt_id || null;
    const explicitAttemptNonce = spec.attemptNonce || spec.attempt_nonce || null;

    const claimKey = makeClaimKey(canonicalId, rewardType, rewardVersion);
    if (!explicitAttemptId && !explicitAttemptNonce && isClaimed(canonicalId, rewardType, rewardVersion, activityFamily)) {
      const curM = getLeagueMetrics();
      return {
        ok: true, awarded: false, already_claimed: true, awarded_xp: 0,
        total_xp: S.xp, level: levelOf(S.xp),
        league_score: curM.league_score, explorer_rank: curM.explorer_rank,
        explorer_tier: curM.explorer_tier, breakdown: curM.breakdown
      };
    }

    if (inFlightClaims.has(claimKey)) {
      return inFlightClaims.get(claimKey);
    }

    const task = (async () => {
      if (isSignedInStudent() && globalThis.PQCloud && typeof PQCloud.claimActivityReward === "function") {
        const activeAtt = (!explicitAttemptId && !explicitAttemptNonce) ? getActiveAttempt(canonicalId, activityFamily) : null;
        const attemptId = explicitAttemptId || (activeAtt && activeAtt.attemptId) || null;
        const attemptNonce = explicitAttemptNonce || (activeAtt && activeAtt.nonce) || null;
        try {
          const res = await PQCloud.claimActivityReward({
            activityId: canonicalId,
            activityFamily,
            rewardType,
            week,
            topic,
            mode,
            difficulty,
            metadata,
            rewardVersion,
            attemptId,
            attemptNonce
          });
          if (res && res.ok) {
            clearActiveAttempt(canonicalId, activityFamily);
            if (res.activity_id) clearActiveAttempt(res.activity_id, activityFamily);
            if (res.demo) {
              return { ok: true, demo: true, awarded: false, already_claimed: false, awarded_xp: 0, total_xp: S.xp, level: levelOf(S.xp) };
            }
            const awardedXp = Math.max(0, Math.round(Number(res.awarded_xp) || 0));
            const serverActId = res.activity_id ? String(res.activity_id) : canonicalId;
            const serverRType = res.reward_type ? String(res.reward_type) : rewardType;
            const rec = {
              activity_id: serverActId,
              activity_family: res.activity_family ? String(res.activity_family) : activityFamily,
              reward_type: serverRType,
              reward_version: rewardVersion,
              awarded_xp: awardedXp,
              week,
              topic,
              mode,
              difficulty,
              metadata,
              awarded_at: res.awarded_at || new Date().toISOString()
            };
            S.rewardClaims = S.rewardClaims || {};
            S.rewardClaims[claimKey] = rec;
            const serverKey = makeClaimKey(serverActId, serverRType, rewardVersion);
            if (serverKey !== claimKey) S.rewardClaims[serverKey] = rec;
            if (res.awarded && awardedXp > 0) {
              rollWeek();
              S.week.xp = (Number(S.week.xp) || 0) + awardedXp;
              touchStreak();
            }
            applyAuthoritativeMetrics(res, { toastLevelUp: true, persist: false, emit: false });
            checkBadges();
            checkMeaningfulBadges();
            save();
            return {
              ok: true,
              awarded: !!res.awarded,
              already_claimed: !!res.already_claimed,
              awarded_xp: awardedXp,
              total_xp: S.xp,
              level: levelOf(S.xp),
              league_score: S.leagueScore || 0,
              explorer_rank: S.explorerRank || "Rookie",
              explorer_tier: S.explorerTier || 1,
              breakdown: S.leagueBreakdown || {}
            };
          }
          const code = res && res.code ? String(res.code) : "";
          if (ATTEMPT_REJECTION_CODES.has(code)) {
            clearActiveAttempt(canonicalId, activityFamily);
          }
          const msg = (res && res.error)
            || (code === "RATE_LIMITED"
              ? "You're submitting very quickly — wait a moment and try again. Your code is safe."
              : code === "ATTEMPT_EXPIRED"
                ? "This activity session expired. Re-submit to record your solution."
                : code === "ATTEMPT_ALREADY_FINALIZED"
                  ? "This attempt was already finalized (+0 XP)."
                  : "Offline — your work is safe and this reward will retry when you reconnect.");
          PQ.toast(code === "RATE_LIMITED" ? "Please wait a moment" : ATTEMPT_REJECTION_CODES.has(code) ? "Attempt notice" : "Reward pending sync", msg);
          if (spec.noticeHost && spec.noticeHost.append) {
            spec.noticeHost.append(PQ.h("div.note.warn.small", { role: "status" }, msg));
          }
          return {
            ok: false,
            code: code || undefined,
            offline: !!(res && res.offline),
            queued: !!(res && res.queued),
            awarded: false,
            already_claimed: code === "ATTEMPT_ALREADY_FINALIZED",
            awarded_xp: 0,
            total_xp: S.xp,
            level: levelOf(S.xp),
            error: msg
          };
        } catch (err) {
          const msg = (err && err.message) || "Could not verify reward online right now. Your code is safe — retry when connected.";
          PQ.toast("Reward pending sync", msg);
          if (spec.noticeHost && spec.noticeHost.append) {
            spec.noticeHost.append(PQ.h("div.note.warn.small", { role: "status" }, msg));
          }
          return {
            ok: false, offline: true, queued: false,
            awarded: false, already_claimed: false, awarded_xp: 0,
            total_xp: S.xp, level: levelOf(S.xp), error: msg
          };
        }
      }

      // Guest / local device mode: enforce deterministic UTC caps + authoritative schedule
      const existingClaims = collectMergedClaims();
      if (checkGuestCap(existingClaims, { activityId: canonicalId, rewardType, metadata })) {
        const curM = getLeagueMetrics();
        return {
          ok: true, awarded: false, already_claimed: true, capped: true, awarded_xp: 0,
          total_xp: S.xp, level: levelOf(S.xp),
          league_score: curM.league_score, explorer_rank: curM.explorer_rank,
          explorer_tier: curM.explorer_tier, breakdown: curM.breakdown
        };
      }
      const awardedXp = computeScheduledXp(activityFamily, rewardType, difficulty, metadata);
      const claimObj = {
        activity_id: canonicalId,
        activity_family: activityFamily,
        reward_type: rewardType,
        reward_version: rewardVersion,
        awarded_xp: awardedXp,
        week,
        topic,
        mode,
        difficulty,
        metadata,
        awarded_at: new Date().toISOString()
      };
      S.rewardClaims = S.rewardClaims || {};
      S.rewardClaims[claimKey] = claimObj;
      if (globalThis.PQCloud && typeof PQCloud.recordGuestClaim === "function") {
        try { PQCloud.recordGuestClaim(claimObj); } catch {}
      }
      if (awardedXp > 0) touchStreak();
      const metrics = recomputeGuestMetrics({ toastLevelUp: true });
      checkBadges();
      checkMeaningfulBadges();
      save();
      return {
        ok: true,
        awarded: awardedXp > 0,
        already_claimed: false,
        awarded_xp: awardedXp,
        total_xp: S.xp,
        level: levelOf(S.xp),
        league_score: metrics.league_score,
        explorer_rank: metrics.explorer_rank,
        explorer_tier: metrics.explorer_tier,
        breakdown: metrics.breakdown
      };
    })();

    inFlightClaims.set(claimKey, task);
    try {
      return await task;
    } finally {
      inFlightClaims.delete(claimKey);
    }
  }

  // Locked down: console PQ.State.addXp(5000) CANNOT inflate XP or sync to cloud.
  function addXp() {
    if (typeof console !== "undefined" && console.warn) {
      console.warn("PyQuest: PQ.State.addXp() is locked. All rewards must go through PQ.State.claimReward().");
    }
    return 0;
  }

  // ------------------------------------------------------------ skills and misconceptions
  function skill(ids, score) {
    if (isTeacherDemo()) return;
    for (const id of ids || []) {
      const k = S.skills[id] || (S.skills[id] = { m: 0, n: 0 });
      k.m = k.n === 0 ? score : k.m + (score - k.m) * 0.3;
      k.n++;
    }
  }
  const skillStars = (id) => {
    const k = S.skills[id];
    if (!k || !k.n) return 0;
    if (k.n >= 6 && k.m >= 0.8) return 3;
    if (k.n >= 3 && k.m >= 0.6) return 2;
    return k.m >= 0.25 ? 1 : 0;
  };
  const skillPct = (id) => {
    const k = S.skills[id];
    return k ? Math.round(k.m * Math.min(1, k.n / 5) * 100) : 0;
  };
  function mis(tag, weight = 1, weekHint = null) {
    if (isTeacherDemo()) return;
    if (!tag) return;
    const cleanTag = String(tag).trim();
    if (!cleanTag) return;
    if (C.mis && C.mis[cleanTag]) {
      const m = S.mis[cleanTag] || (S.mis[cleanTag] = { n: 0, t: 0 });
      m.n = Math.min(9, m.n + weight);
      m.t = Date.now();
    }
    S.misconceptions = (S.misconceptions && typeof S.misconceptions === "object") ? S.misconceptions : {};
    const curRec = S.misconceptions[cleanTag];
    const prevCount = typeof curRec === "number" ? curRec : Number(curRec && curRec.count) || 0;
    const resolvedWeek = Number(weekHint) || (currentWorld() ? Number(currentWorld().n) : 1) || 1;
    S.misconceptions[cleanTag] = {
      count: Math.min(99, prevCount + Math.max(1, Math.round(Number(weight) || 1))),
      week: resolvedWeek,
      last_at: new Date().toISOString()
    };
  }
  function syncCoreByWeek() {
    if (isTeacherDemo()) return;
    if (!globalThis.PQPacing || typeof PQPacing.buildCoreProgressMap !== "function") return;
    try {
      S.coreByWeek = PQPacing.buildCoreProgressMap({ state: S });
    } catch {}
  }
  const ease = (tag) => {
    if (isTeacherDemo()) return;
    const m = S.mis[tag];
    if (m) m.n = Math.max(0, m.n - 1);
  };
  const topMis = () => Object.entries(S.mis).filter(([, v]) => v.n >= 2).sort((a, b) => b[1].n - a[1].n || b[1].t - a[1].t).map(([k]) => k);
  const misFromError = (err) => { if (err) mis(C.errorMis[err.type]); };

  const DEFAULT_MIS_SKILLS = {
    strnum: ["io", "str"], assigncompare: ["cond"], elif: ["cond"], precedence: ["cond"],
    infinite: ["while"], offbyone: ["for", "list"], initacc: ["for", "list"], printreturn: ["func"],
    index: ["str", "list"], alias: ["list"], keyerr: ["dict"], zerodiv: ["cond"], scope: ["func"],
    truthy: ["cond"], boundary: ["cond"], empty: ["list", "str"], value: ["io", "file"],
    exceptions: ["file"], immutable: ["str"], intdiv: ["vars"], nested: ["for"]
  };
  function recommend() {
    const pack = PQ.getActivePack();
    const packMisSkills = (pack && pack.modes && pack.modes.misSkills) || {};
    for (const tag of topMis()) {
      if (!C.mis || !C.mis[tag]) continue;
      const sks = (C.mis[tag] && Array.isArray(C.mis[tag].skills) && C.mis[tag].skills)
        || packMisSkills[tag]
        || DEFAULT_MIS_SKILLS[tag]
        || [];
      const items = (C.bank || []).filter((q) => (q.skills || []).some((s) => sks.includes(s))).map((q) => q.id);
      const bug = (C.bugs || []).find((b) => (b.skills || []).some((s) => sks.includes(s)) && !S.done[b.id]);
      if (items.length >= 2) return { tag, items: C.rng(C.hash(tag + PQ.dayKey())).shuffle(items).slice(0, 3), bug: bug ? bug.id : null };
      if (bug) return { tag, items: [], bug: bug.id };
      return { tag, items: [], bug: null };
    }
    return null;
  }

  // ------------------------------------------------------------ completing things
  function checkMeaningfulBadges() {
    if (isTeacherDemo() || !globalThis.PQMastery || typeof PQMastery.evaluateMeaningfulBadges !== "function") return;
    const allItems = PQMastery.collectAllItems ? PQMastery.collectAllItems() : [];
    const list = PQMastery.evaluateMeaningfulBadges(S, allItems);
    S.meaningfulBadges = S.meaningfulBadges || {};
    for (const b of list) {
      if (b.earned && !S.meaningfulBadges[b.id]) {
        S.meaningfulBadges[b.id] = Date.now();
        PQ.toast("Mastery Badge: " + b.name, b.description, Sprites.img("medal", 36));
      }
    }
  }

  function isActiveReviewCourse() {
    if (isTeacherDemo()) return false;
    const cid = stateCourseId || PQ.getActiveCourseId();
    if (!cid) return false;
    if (globalThis.PQCloud && typeof PQCloud.isReviewOnlyCourse === "function") {
      if (PQCloud.isReviewOnlyCourse(cid)) return true;
    }
    if (globalThis.PQPacing && typeof PQPacing.getEffectivePacing === "function") {
      try {
        const eff = PQPacing.getEffectivePacing({ courseId: cid, state: S });
        if (eff && eff.isReview === true) return true;
      } catch {}
    }
    return false;
  }

  function recordItemFailure(itemId) {
    if (isTeacherDemo() || !itemId) return 0;
    const raw = String(itemId).trim();
    if (!raw) return 0;
    const cid = canonicalActivityId(raw) || raw;
    if (S.done[cid] || S.done[raw]) return 0;
    S.itemFailures = (S.itemFailures && typeof S.itemFailures === "object") ? S.itemFailures : {};
    const next = Math.max(Number(S.itemFailures[cid]) || 0, Number(S.itemFailures[raw]) || 0) + 1;
    S.itemFailures[cid] = next;
    if (raw !== cid) S.itemFailures[raw] = next;
    save();
    return next;
  }

  function clearItemFailure(itemId) {
    if (isTeacherDemo() || !itemId || !S.itemFailures || typeof S.itemFailures !== "object") return;
    const raw = String(itemId).trim();
    if (!raw) return;
    const cid = canonicalActivityId(raw) || raw;
    let changed = false;
    if (Object.prototype.hasOwnProperty.call(S.itemFailures, cid)) { delete S.itemFailures[cid]; changed = true; }
    if (Object.prototype.hasOwnProperty.call(S.itemFailures, raw)) { delete S.itemFailures[raw]; changed = true; }
    if (changed) save();
  }

  function getItemFailures(itemId) {
    if (!itemId || !S.itemFailures || typeof S.itemFailures !== "object") return 0;
    const raw = String(itemId).trim();
    const cid = canonicalActivityId(raw) || raw;
    if (S.done[cid] || S.done[raw]) return 0;
    return Math.max(Number(S.itemFailures[cid]) || 0, Number(S.itemFailures[raw]) || 0);
  }

  const lastReviewOpenSent = new Map();
  function trackReviewActivity(itemOrId, { completed = false, skillId = null } = {}) {
    if (isTeacherDemo() || !itemOrId) return;
    if (!isActiveReviewCourse()) return;
    const activeCid = stateCourseId || PQ.getActiveCourseId();
    const item = typeof itemOrId === "object" ? itemOrId : (itemById[itemOrId] || { id: String(itemOrId) });
    const rawId = item && item.id ? String(item.id).trim() : "";
    if (!rawId) return;
    const cid = canonicalActivityId(rawId) || rawId;

    // Deduplicate rapid duplicate open notifications within 1.5s; always send completions
    if (!completed) {
      const prevTs = lastReviewOpenSent.get(activeCid + ":" + cid) || 0;
      if (Date.now() - prevTs < 1500) return;
      lastReviewOpenSent.set(activeCid + ":" + cid, Date.now());
    }

    const retCtx = (globalThis.PQReviewBridge && typeof PQReviewBridge.getReturnContext === "function")
      ? PQReviewBridge.getReturnContext(activeCid)
      : null;
    const itemSkills = Array.isArray(item.skills) ? item.skills.filter(Boolean).map(String) : [];
    let resolvedSkill = skillId ? String(skillId) : null;
    if (!resolvedSkill) {
      if (retCtx && retCtx.skillId && (!itemSkills.length || itemSkills.includes(retCtx.skillId))) {
        resolvedSkill = retCtx.skillId;
      } else if (itemSkills.length) {
        resolvedSkill = itemSkills[0];
      } else if (retCtx && retCtx.skillId) {
        resolvedSkill = retCtx.skillId;
      }
    }

    S.reviewActivity = (S.reviewActivity && typeof S.reviewActivity === "object") ? S.reviewActivity : {};
    const prev = S.reviewActivity[cid] && typeof S.reviewActivity[cid] === "object" ? S.reviewActivity[cid] : {};
    S.reviewActivity[cid] = {
      itemId: cid,
      skillId: resolvedSkill || prev.skillId || null,
      visited: (Number(prev.visited) || 0) + (completed ? (prev.visited ? 0 : 1) : 1),
      completed: Boolean(prev.completed || completed),
      lastAt: Date.now()
    };
    save();

    if (globalThis.PQCloud && typeof PQCloud.recordReviewActivity === "function") {
      const granting = typeof PQCloud.getGrantingClassForReview === "function"
        ? PQCloud.getGrantingClassForReview(activeCid)
        : null;
      PQCloud.recordReviewActivity({
        reviewCourseId: activeCid,
        itemId: cid,
        skillId: resolvedSkill,
        completed: !!completed,
        sourceCourseId: (retCtx && retCtx.fromCourseId) || (granting && granting.course_id) || null,
        sourceClassId: (retCtx && retCtx.fromClassId) || (granting && granting.class_id) || null
      }).catch(() => {});
    }
  }

  function recordLearningOutcome(item, {
    solved = false,
    attempts = 1,
    hintsUsed = 0,
    baseXp,
    errorType = null,
    misconception = null,
    firstSolve,
    elapsedSec = null,
    doneKey = null
  } = {}) {
    if (isTeacherDemo() || !item) return { gain: 0, xpInfo: null, first: false };
    const id = doneKey || item.id;
    const prev = S.done[id];
    const isFirst = firstSolve !== undefined ? !!firstSolve : !prev;

    if (globalThis.PQMastery && typeof PQMastery.recordEvidence === "function") {
      PQMastery.recordEvidence(S, {
        itemId: item.id || id,
        week: item.week || item.w,
        topicId: item.topicId,
        kind: item.kind || item.type || "code",
        diff: item.diff || 1,
        solved: !!solved,
        attemptsDelta: 1,
        hintsUsed: Math.max(0, Math.round(Number(hintsUsed) || 0)),
        independent: solved ? (Number(hintsUsed) || 0) === 0 : false,
        errorType: errorType || misconception || null,
        cognitive: item.cognitive || null,
        coreSyllabus: item.coreSyllabus !== false
      });
    }

    if (!solved) {
      recordItemFailure(item.id || id);
      if (misconception) {
        mis(misconception, 1, item.week || item.w || null);
      }
    } else {
      clearItemFailure(item.id || id);
      if (isActiveReviewCourse()) {
        trackReviewActivity(item, { completed: true });
      }
    }

    let gain = 0;
    let xpInfo = null;
    if (solved) {
      if (globalThis.PQMastery && typeof PQMastery.computeLearningXp === "function") {
        xpInfo = PQMastery.computeLearningXp({
          baseXp,
          diff: item.diff || 1,
          hintsUsed: Math.max(0, Math.round(Number(hintsUsed) || 0)),
          attempts: Math.max(1, Math.round(Number(attempts) || 1)),
          firstSolve: isFirst,
          independent: (Number(hintsUsed) || 0) === 0,
          corrected: (Number(attempts) || 1) > 1
        });
        gain = xpInfo.total;
      } else {
        gain = isFirst ? Math.round(baseXp || 40) : 0;
      }

      if (elapsedSec != null && elapsedSec > 0 && isFinite(elapsedSec)) {
        S.bests = S.bests || {};
        if (!S.bests.fastestSolveSec || elapsedSec < S.bests.fastestSolveSec) {
          S.bests.fastestSolveSec = Math.round(elapsedSec * 10) / 10;
        }
      }
      if ((item.kind === "decompose" || item.type === "decompose") && isFirst) {
        S.bests = S.bests || {};
        S.bests.totalDecompose = (S.bests.totalDecompose || 0) + 1;
      }
      checkMeaningfulBadges();
      syncCoreByWeek();
    }
    save();
    return { gain, xpInfo, first: isFirst };
  }

  function complete(id, { stars = 1, hints = 0, tries = 1, rewardGain = 0 } = {}) {
    if (isTeacherDemo()) return { gain: 0, first: false };
    const cid = canonicalActivityId(id);
    const prev = S.done[cid] || S.done[id];
    const bestHints = prev && prev.hints != null ? Math.min(Number(prev.hints), hints) : hints;
    S.done[cid] = { t: (prev && prev.t) || Date.now(), stars: Math.max(stars, prev ? prev.stars : 0), hints: bestHints, tries, n: (prev ? prev.n : 0) + 1 };
    clearItemFailure(cid);
    if (id && id !== cid) clearItemFailure(id);
    rollWeek();
    if (!prev) S.week.solved++;
    checkBadges();
    checkMeaningfulBadges();
    syncCoreByWeek();
    save();
    return { gain: Math.max(0, Math.round(Number(rewardGain) || 0)), first: !prev };
  }
  function hitBoss(id, dmg) {
    if (isTeacherDemo()) return 0;
    const boss = C.bosses.find((b) => b.id === id);
    if (!boss) return 0;
    const b = S.bosses[id] || (S.bosses[id] = { dmg: 0, raids: 0, seen: {} });
    const was = b.dmg >= boss.hp;
    if (was) return 0;
    dmg = Math.max(0, Math.round(dmg));
    const applied = Math.min(dmg, Math.max(0, boss.hp - b.dmg));
    b.dmg = Math.min(boss.hp, b.dmg + applied);
    if (!was && b.dmg >= boss.hp) {
      b.down = Date.now();
      const w = C.worlds.find((x) => x.id === boss.world || x.n === (boss.week || boss.w));
      const wk = Number((Array.isArray(boss.weeks) && boss.weeks[0]) || boss.week || (w && w.n) || 1);
      claimReward({
        activityId: "boss:" + id,
        activityFamily: "boss_defeat",
        rewardType: "boss_defeat",
        week: wk,
        topic: w ? w.topicId : null,
        mode: "boss",
        difficulty: 3,
        metadata: { boss_id: id }
      }).then((res) => {
        const xpTxt = res && res.awarded && res.awarded_xp > 0 ? "+" + res.awarded_xp + " XP" : "Boss defeated!";
        PQ.toast(boss.name + " defeated", xpTxt, Sprites.img(PQ.bossSprite(boss), 40));
      }).catch(() => {
        PQ.toast(boss.name + " defeated", "Victory recorded.", Sprites.img(PQ.bossSprite(boss), 40));
      });
    }
    checkBadges();
    save();
    return applied;
  }
  const bossState = (boss) => {
    const b = S.bosses[boss.id] || { dmg: 0, raids: 0, seen: {} };
    return { ...b, left: Math.max(0, boss.hp - b.dmg), frac: Math.max(0, 1 - b.dmg / boss.hp), down: b.dmg >= boss.hp };
  };
  function missionDamage(worldId, { hints = 0, firstTry = false }) {
    if (isTeacherDemo()) return 0;
    const w = C.worlds.find((x) => x.id === worldId);
    if (!w || !w.boss) return 0;
    const R = C.bossRules;
    let dmg = R.solve + (hints === 0 ? R.noHints : 0);
    if (firstTry) dmg *= R.firstTry;
    return hitBoss(w.boss, dmg);
  }

  const CORE_BADGES = {
    "first-mission": () => Object.keys(S.done).filter((k) => !k.includes(":")).length >= 1,
    "bug-hunter": () => (C.bugs || []).filter((b) => S.done[b.id]).length >= 8,
    "own-hands": () => S.counters.noHintBest >= 5,
    "edge-finder": () => S.counters.mystery >= 8,
    "boss-1": () => (C.bosses || []).some((b) => bossState(b).down),
    "boss-all": () => {
      const list = (C.bosses || []).filter((b) => !b.milestone);
      return list.length > 0 && list.every((b) => bossState(b).down);
    },
    "duel-1": () => S.arena.wins >= 1,
    "speed-coder": () => S.arena.fast,
    "giant-killer": () => S.arena.beatAlgo,
    "bot-breaker": () => Object.keys(S.arena.broke).length >= 5,
    professor: () => Object.values(S.prof).some((p) => p.beat),
    "clean-code": () => Object.values(S.golf).some((g) => g.readable),
    golfer: () => Object.values(S.golf).some((g) => g.shortest),
    escape: () => Object.values(S.rooms).some((r) => r.out),
    "bot-stars": () => (C.botLevels || []).filter((l) => (S.done[l.id] || {}).stars >= 3).length >= 5,
    "streak-3": () => S.streak.best >= 3,
    "streak-7": () => S.streak.best >= 7,
    "daily-10": () => Object.values(S.daily).filter((v) => v === 1).length >= 10,
    "level-10": () => levelOf(S.xp) >= 10,
  };
  const BADGE = { ...CORE_BADGES };
  syncWorldBadges = () => {
    for (const k of Object.keys(BADGE)) delete BADGE[k];
    Object.assign(BADGE, CORE_BADGES);
    (C.worlds || []).forEach((w) => {
      BADGE["world-" + w.n] = () => Array.isArray(w.missions) && w.missions.length > 0 && w.missions.every(isDone);
    });
    const pack = PQ.getActivePack();
    const hookPreds = pack && pack.hooks && pack.hooks.badgePredicates;
    if (typeof hookPreds === "function") {
      try {
        const extra = hookPreds(PQ.State || { get s() { return S; }, isDone, keyOf, canonicalIdOf, bossState }, C);
        if (extra && typeof extra === "object") {
          for (const [bid, fn] of Object.entries(extra)) {
            if (typeof fn === "function") BADGE[bid] = fn;
          }
        }
      } catch (e) { console.error("pack.hooks.badgePredicates failed:", e); }
    } else if (hookPreds && typeof hookPreds === "object") {
      for (const [bid, fn] of Object.entries(hookPreds)) {
        if (typeof fn === "function") BADGE[bid] = () => fn(PQ.State || { get s() { return S; }, isDone }, C);
      }
    }
  };
  syncWorldBadges();
  function checkBadges() {
    if (isTeacherDemo()) return;
    for (const b of C.badges) {
      if (S.badges[b.id] || !BADGE[b.id]) continue;
      let ok = false;
      try { ok = BADGE[b.id](); } catch { ok = false; }
      if (ok) {
        S.badges[b.id] = Date.now();
        PQ.toast("Badge: " + b.name, b.desc + (b.title ? " New title unlocked." : ""), Sprites.img("medal", 36));
      }
    }
  }
  function skinOpen(k) {
    if (!k) return false;
    return isTeacherDemo() ? true : k.badge ? !!(S.badges && S.badges[k.badge]) : levelOf(S.xp) >= k.level;
  }
  function skin() {
    const list = Array.isArray(C.skins) && C.skins.length ? C.skins : PQC_DEFAULT_SKINS;
    const classic = list.find((k) => k.id === "classic") || list[0];
    const equipped = list.find((k) => k.id === S.skin);
    return (equipped && skinOpen(equipped)) ? equipped : classic;
  }
  function enforceUnlockedCosmetics() {
    if (isTeacherDemo()) return;
    const list = Array.isArray(C.skins) && C.skins.length ? C.skins : PQC_DEFAULT_SKINS;
    const equipped = list.find((k) => k.id === S.skin);
    if (!equipped || !skinOpen(equipped)) {
      S.skin = "classic";
    }
    if (S.title) {
      const hasTitleBadge = (C.badges || []).some((b) => b && b.title === S.title && S.badges && S.badges[b.id]);
      if (!hasTitleBadge) {
        S.title = null;
      }
    }
  }

  const backup = () => "PQB." + PQ.pack(S);
  function sanitizeGuestBackupClaims(rawClaims) {
    const out = {};
    const acceptedList = [];
    if (!rawClaims || typeof rawClaims !== "object") return out;
    const entries = Array.isArray(rawClaims) ? rawClaims : Object.values(rawClaims);
    for (const raw of entries) {
      const rec = normalizeClaimRecord(raw);
      if (!rec || rec.reward_type === "legacy_backfill") continue;
      const key = makeClaimKey(rec.activity_id, rec.reward_type, rec.reward_version);
      if (out[key]) continue;
      if (checkGuestCap(acceptedList, { activityId: rec.activity_id, rewardType: rec.reward_type, metadata: rec.metadata })) continue;
      rec.awarded_xp = computeScheduledXp(rec.activity_family, rec.reward_type, rec.difficulty, rec.metadata);
      out[key] = rec;
      acceptedList.push(rec);
    }
    return out;
  }
  function restore(code, opts = {}) {
    if (isTeacherDemo()) return;
    const m = /PQB\.([A-Za-z0-9_-]+)/.exec(code || "");
    if (!m) throw new Error("That is not a backup code. Backup codes start with PQB.");
    let s;
    try { s = PQ.unpack(m[1]); } catch { throw new Error("The code is damaged. Copy the whole code and try again."); }
    if (!s || s.v !== 1 || typeof s.xp !== "number") throw new Error("The code is not from this version of PyQuest Arena.");
    const next = migrate(s);
    if (opts && opts.trustedRemote === true) {
      S = next;
    } else if (isSignedInStudent()) {
      // Signed-in accounts NEVER allow manual PQB backup to overwrite server-authoritative XP/League/claims.
      const prevAuth = {
        xp: S.xp,
        legacyXpOffset: S.legacyXpOffset || 0,
        creditedIds: S.creditedIds || {},
        rewardClaims: S.rewardClaims || {},
        leagueScore: S.leagueScore || 0,
        explorerRank: S.explorerRank || "Rookie",
        explorerTier: S.explorerTier || 1,
        leagueBreakdown: S.leagueBreakdown || {},
        weekXp: (S.week && S.week.xp) || 0
      };
      S = next;
      S.xp = prevAuth.xp;
      S.legacyXpOffset = prevAuth.legacyXpOffset;
      S.creditedIds = prevAuth.creditedIds;
      S.rewardClaims = prevAuth.rewardClaims;
      S.leagueScore = prevAuth.leagueScore;
      S.explorerRank = prevAuth.explorerRank;
      S.explorerTier = prevAuth.explorerTier;
      S.leagueBreakdown = prevAuth.leagueBreakdown;
      if (S.week) S.week.xp = prevAuth.weekXp;
    } else {
      // Guest restore: strip forged xp/legacyXpOffset and recompute strictly from validated deduplicated rewardClaims.
      S = next;
      S.legacyXpOffset = 0;
      S.creditedIds = {};
      S.rewardClaims = sanitizeGuestBackupClaims(next.rewardClaims);
      if (globalThis.PQCloud && typeof PQCloud.clearGuestClaims === "function" && typeof PQCloud.recordGuestClaim === "function") {
        try {
          PQCloud.clearGuestClaims();
          for (const rec of Object.values(S.rewardClaims)) PQCloud.recordGuestClaim(rec);
        } catch {}
      }
      recomputeGuestMetrics({ toastLevelUp: false });
    }
    enforceUnlockedCosmetics();
    persist();
    PQ.emit("change");
  }
  function reset() {
    S = fresh();
    activeAttempts.clear();
    if (!isTeacherDemo()) {
      if (!isSignedInStudent() && globalThis.PQCloud && typeof PQCloud.clearGuestClaims === "function") {
        try { PQCloud.clearGuestClaims(); } catch {}
      }
      persist();
    }
    PQ.emit("change");
  }
  function resetInMemory() {
    clearTimeout(saveTimer);
    activeAttempts.clear();
    inFlightClaims.clear();
    inFlightAttempts.clear();
    stateCourseId = null;
    S = fresh();
  }

  function boot() {
    clearTimeout(saveTimer);
    activeAttempts.clear();
    stateCourseId = PQ.getActiveCourseId();
    let loaded = null;
    const stateKey = getStateKey(stateCourseId);
    const guestKey = getGuestKey(stateCourseId);
    try {
      // Never load earlier anonymous guest progress into a signed-in roster student session
      const guestActive = !isRosterSession() && !!(globalThis.PQCloud && typeof PQCloud.isGuest === "function" && PQCloud.isGuest());
      const primaryRaw = guestActive
        ? (localStorage.getItem(guestKey) || localStorage.getItem(stateKey))
        : localStorage.getItem(stateKey);
      if (primaryRaw) loaded = JSON.parse(primaryRaw);
    } catch { loaded = null; }
    S = loaded && loaded.v === 1 ? migrate(loaded) : fresh();
    rollWeek();
    if (!isTeacherDemo() && !isSignedInStudent()) {
      const mergedClaims = collectMergedClaims();
      if (mergedClaims.length > 0) {
        S.rewardClaims = S.rewardClaims || {};
        for (const c of mergedClaims) {
          S.rewardClaims[makeClaimKey(c.activity_id, c.reward_type, c.reward_version)] = c;
        }
        recomputeGuestMetrics({ toastLevelUp: false });
      } else {
        const m = getLeagueMetrics();
        S.leagueScore = m.league_score;
        S.explorerRank = m.explorer_rank;
        S.explorerTier = m.explorer_tier;
        S.leagueBreakdown = m.breakdown || {};
      }
    }
    enforceUnlockedCosmetics();
    syncCoreByWeek();
    if (!isTeacherDemo() && loaded && loaded.v === 1) {
      try { localStorage.setItem(stateKey, JSON.stringify(S)); } catch {}
    }
  }

  PQ.State = {
    get s() { return S; },
    get: () => S,
    boot, save, persistNow, complete, addXp, claimReward, isClaimed,
    beginAttempt, getActiveAttempt, clearActiveAttempt,
    applyAuthoritativeMetrics, getLeagueMetrics, canonicalActivityId, canonicalIdOf,
    recordLearningOutcome, checkMeaningfulBadges, syncCoreByWeek,
    recordItemFailure, clearItemFailure, getItemFailures, trackReviewActivity, isActiveReviewCourse,
    skill, skillStars, skillPct, mis, ease, topMis, misFromError, recommend,
    levelOf, levelInfo, xpAt, leagueRows, rankBy, rollWeek, hitBoss, bossState, missionDamage, checkBadges, skinOpen, skin,
    backup, restore, reset, resetInMemory, rebuildLookups, getStateKey, getGuestKey,
    isDone, keyOf, progress, unlocked, currentWorld, nextMission, missionMeta,
    missionById, worldOfMission, bankById, bugById, levelById, decomposeById, codeById, parsonsById, itemById,
  };
})();
// Code on screen: editor, accessible read-only/selectable listings, output console, and step-through player.
(() => {
  const h = PQ.h, esc = PQ.esc;
  const KW = new Set("and as assert break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield".split(" "));
  const CN = new Set(["True", "False", "None"]);
  const BI = new Set(("print input len range int float str bool list dict set tuple sum min max abs round sorted reversed enumerate zip open type isinstance any all map filter chr ord " +
    "move turn_left turn_right attack say wall_ahead enemy_ahead path_ahead path_left path_right coin_ahead at_goal energy coins_left enemies_left").split(" "));
  const TOKEN = /(#[^\n]*)|((?:[fFrRbB]{1,2})?(?:"""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$)|"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?))|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)|([\s\S])/g;

  PQ.highlight = (code) => {
    let out = "", prev = "", m;
    TOKEN.lastIndex = 0;
    while ((m = TOKEN.exec(String(code == null ? "" : code)))) {
      if (m[1] !== undefined) out += `<span class="t-com">${esc(m[1])}</span>`;
      else if (m[2] !== undefined) out += `<span class="t-str">${esc(m[2])}</span>`;
      else if (m[3] !== undefined) out += `<span class="t-num">${esc(m[3])}</span>`;
      else if (m[4] !== undefined) {
        const w = m[4];
        const cls = prev === "def" || prev === "class" ? "t-fn" : KW.has(w) ? "t-kw" : CN.has(w) ? "t-cn" : BI.has(w) ? "t-bi" : "";
        out += cls ? `<span class="${cls}">${esc(w)}</span>` : esc(w);
        prev = w;
        continue;
      } else out += esc(m[5]);
      if (m[5] === undefined || /\S/.test(m[5])) prev = "";
    }
    return out;
  };
  PQ.hl = PQ.highlight;

  const LINE = 22, PAD = 10;
  let edSeq = 0;
  PQ.Editor = ({ value = "", onChange, minLines = 9, label = "Code editor" } = {}) => {
    const hintId = "ed-hint-" + (++edSeq);
    const gutter = h("div.ed-gutter", { "aria-hidden": "true" });
    const code = h("code");
    const pre = h("pre.ed-hl", { "aria-hidden": "true" }, code);
    const ta = h("textarea.ed-ta", {
      spellcheck: "false", autocapitalize: "off", autocomplete: "off", autocorrect: "off",
      "aria-label": label, "aria-describedby": hintId, wrap: "off"
    });
    const marks = h("div.ed-marks", { "aria-hidden": "true" });
    const body = h("div.ed-body", marks, pre, ta);
    const frame = h("div.ed", gutter, body);
    const hint = h("div.ed-kbd-hint", { id: hintId }, "Tab indents · Esc leaves editor · Ctrl/⌘+Enter runs");
    const el = h("div.stack", { style: { gap: "6px" } }, frame, hint);
    const activeMarks = [];

    const measureMetrics = () => {
      try {
        const cs = getComputedStyle(pre);
        const lh = parseFloat(cs.lineHeight);
        const pt = parseFloat(cs.paddingTop);
        return {
          lh: Number.isFinite(lh) && lh > 8 ? lh : LINE,
          pt: Number.isFinite(pt) && pt >= 0 ? pt : PAD
        };
      } catch {
        return { lh: LINE, pt: PAD };
      }
    };

    const renderMarks = () => {
      marks.textContent = "";
      const maxLines = ta.value.split("\n").length;
      const { lh, pt } = measureMetrics();
      for (const m of activeMarks) {
        if (m.line > 0 && m.line <= maxLines) {
          marks.append(h("div.ed-mark." + m.cls, {
            style: { top: (pt + (m.line - 1) * lh) + "px", height: lh + "px" }
          }));
        }
      }
    };

    const syncScroll = () => {
      pre.scrollLeft = ta.scrollLeft;
      pre.scrollTop = ta.scrollTop;
      gutter.scrollTop = ta.scrollTop;
      marks.style.transform = ta.scrollTop ? "translateY(" + (-ta.scrollTop) + "px)" : "";
    };

    const refreshLayout = () => {
      const { lh, pt } = measureMetrics();
      pre.style.minHeight = (minLines * lh + pt * 2) + "px";
      syncScroll();
      renderMarks();
    };

    const paint = () => {
      const v = ta.value;
      code.innerHTML = PQ.highlight(v) + "\n";
      const n = v.split("\n").length;
      gutter.textContent = Array.from({ length: Math.max(n, minLines) }, (_, i) => (i < n ? i + 1 : "")).join("\n");
      syncScroll();
    };
    const changed = () => { paint(); api.clearMarks(); if (onChange) onChange(ta.value); };
    ta.addEventListener("input", changed);
    ta.addEventListener("scroll", syncScroll);
    ta.addEventListener("keydown", (e) => {
      const { selectionStart: a, selectionEnd: b, value: v } = ta;
      const put = (text, from, to, caretA, caretB) => {
        ta.setRangeText(text, from, to, "end");
        if (caretA !== undefined) ta.setSelectionRange(caretA, caretB ?? caretA);
        changed();
      };
      if (e.key === "Tab") {
        e.preventDefault();
        const ls = v.lastIndexOf("\n", a - 1) + 1;
        if (a === b && !e.shiftKey) { put("    ".slice(0, 4 - ((a - ls) % 4)), a, b); return; }
        const block = v.slice(ls, b);
        const next = e.shiftKey ? block.replace(/^ {1,4}/gm, "") : block.replace(/^/gm, "    ");
        put(next, ls, b, ls, ls + next.length);
      } else if (e.key === "Enter" && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        const ls = v.lastIndexOf("\n", a - 1) + 1;
        const line = v.slice(ls, a);
        let indent = line.match(/^ */)[0];
        if (/:\s*(#.*)?$/.test(line)) indent += "    ";
        put("\n" + indent, a, b);
      } else if (e.key === "Backspace" && a === b) {
        const ls = v.lastIndexOf("\n", a - 1) + 1;
        const before = v.slice(ls, a);
        if (before.length && /^ +$/.test(before)) {
          e.preventDefault();
          const cut = (before.length - 1) % 4 + 1;
          put("", a - cut, a);
        }
      } else if (e.key === "Escape") {
        ta.blur();
      }
    });

    let ro = null;
    if (typeof ResizeObserver === "function") {
      ro = new ResizeObserver(() => refreshLayout());
      ro.observe(frame);
    }
    const onWinResize = () => refreshLayout();
    window.addEventListener("resize", onWinResize);
    const offLayout = PQ.on("layout-change", refreshLayout);
    const offProj = PQ.on("projector", refreshLayout);

    const api = {
      el, frame, ta,
      get: () => ta.value,
      set: (v) => { ta.value = v; paint(); api.clearMarks(); },
      focus: () => ta.focus(),
      refresh: refreshLayout,
      clearMarks: () => { activeMarks.length = 0; marks.textContent = ""; },
      mark: (line, cls = "err") => {
        activeMarks.push({ line: Number(line), cls });
        renderMarks();
      },
      onlyMark: (line, cls = "run") => {
        activeMarks.length = 0;
        activeMarks.push({ line: Number(line), cls });
        renderMarks();
      },
      destroy: () => {
        if (ro) { try { ro.disconnect(); } catch {} ro = null; }
        window.removeEventListener("resize", onWinResize);
        offLayout();
        offProj();
      }
    };
    ta.value = value;
    pre.style.minHeight = minLines * LINE + PAD * 2 + "px";
    paint();
    requestAnimationFrame(refreshLayout);
    return api;
  };

  // Accessible code listing. Uses .cv-pick (never colliding .pick) and semantic <button> rows when selectable.
  PQ.CodeView = (code, { onPick, label = "Program lines" } = {}) => {
    const lines = String(code || "").replace(/\n$/, "").split("\n");
    const html = lines.map((l) => PQ.highlight(l));
    const el = h("div.cv" + (onPick ? ".cv-pick" : ""), {
      role: onPick ? "group" : null,
      "aria-label": onPick ? label : null
    });
    const tags = [];
    const rows = lines.map((rawLine, i) => {
      const body = h("span.cv-code");
      body.innerHTML = html[i] || "\u00A0";
      const num = h("i.cv-n", { "aria-hidden": "true" }, i + 1);
      const tag = h("span.cv-tag.hide", { "aria-hidden": "true" });
      tags.push(tag);
      const row = onPick
        ? h("button.cv-l", {
            type: "button",
            "aria-label": "Line " + (i + 1) + ": " + (rawLine.trim() || "blank line"),
            "aria-pressed": "false",
            data: { line: String(i + 1) }
          }, num, body, tag)
        : h("div.cv-l", { data: { line: String(i + 1) } }, num, body, tag);

      if (onPick) {
        row.addEventListener("click", () => onPick(i + 1, row));
        row.addEventListener("keydown", (e) => {
          if (e.key === "ArrowDown" && rows[i + 1]) { e.preventDefault(); rows[i + 1].focus(); }
          else if (e.key === "ArrowUp" && rows[i - 1]) { e.preventDefault(); rows[i - 1].focus(); }
          else if (e.key === "Home" && rows[0]) { e.preventDefault(); rows[0].focus(); }
          else if (e.key === "End" && rows[rows.length - 1]) { e.preventDefault(); rows[rows.length - 1].focus(); }
        });
      }
      el.append(row);
      return row;
    });

    const setTag = (idx, text) => {
      const t = tags[idx];
      if (!t) return;
      if (text) { t.textContent = text; t.classList.remove("hide"); }
      else { t.textContent = ""; t.classList.add("hide"); }
    };

    const clear = (cls) => {
      rows.forEach((r, idx) => {
        if (!cls) {
          r.classList.remove("run", "err", "hit", "miss", "wrong", "good", "correct", "bug-reveal", "selected");
          if (onPick) r.setAttribute("aria-pressed", "false");
          setTag(idx, "");
        } else if (r.classList.contains(cls)) {
          r.classList.remove(cls);
          if (cls === "selected" && onPick) r.setAttribute("aria-pressed", "false");
          if (!r.classList.contains("good") && !r.classList.contains("bug-reveal") && !r.classList.contains("miss") && !r.classList.contains("wrong") && !r.classList.contains("hit")) {
            setTag(idx, "");
          }
        }
      });
    };

    const mark = (line, cls, tagText) => {
      clear(cls);
      const r = rows[line - 1];
      if (!r) return;
      r.classList.add(cls);
      if (cls === "selected" && onPick) r.setAttribute("aria-pressed", "true");
      if (tagText !== undefined) setTag(line - 1, tagText);
    };

    const markMany = (lineNums, cls, tagText) => {
      clear(cls);
      const set = new Set((Array.isArray(lineNums) ? lineNums : [lineNums]).map(Number));
      set.forEach((ln) => {
        const r = rows[ln - 1];
        if (!r) return;
        r.classList.add(cls);
        if (tagText !== undefined) setTag(ln - 1, tagText);
      });
    };

    const addMark = (line, cls, tagText) => {
      const r = rows[line - 1];
      if (!r) return;
      r.classList.add(cls);
      if (tagText !== undefined) setTag(line - 1, tagText);
    };

    return { el, rows, mark, markMany, addMark, clear, setTag };
  };

  // Output panel with auto-scroll, separate stderr styling, and plain-language error hints.
  PQ.Console = () => {
    const el = h("div.console", { role: "log", "aria-live": "polite", "aria-label": "Program output" });
    const scrollBottom = () => { el.scrollTop = el.scrollHeight; };
    const api = {
      el,
      clear: () => { el.textContent = ""; },
      sys: (t) => { el.append(h("span.sys", t + "\n")); scrollBottom(); },
      out: (t) => { if (t) { el.append(document.createTextNode(t)); scrollBottom(); } },
      stderr: (t) => { if (t) { el.append(h("span.stderr", t)); scrollBottom(); } },
      chunks: (list) => {
        for (const entry of list || []) {
          const kind = Array.isArray(entry) ? entry[0] : (entry && entry.kind);
          const text = Array.isArray(entry) ? entry[1] : (entry && entry.text);
          if (!text) continue;
          if (kind === "err") el.append(h("span.stderr", text));
          else if (kind === "echo") el.append(h("span.echo", text));
          else el.append(document.createTextNode(text));
        }
        scrollBottom();
      },
      error: (err) => {
        if (!err) return;
        el.append(h("span.err", (el.textContent && !el.textContent.endsWith("\n") ? "\n" : "") + err.tb + "\n"));
        const help = PQC.errorHelp[err.type];
        if (help) el.append(h("span.sys", "↳ " + help + "\n"));
        scrollBottom();
      },
      result: (r) => {
        api.clear();
        if (r.chunks && r.chunks.length) api.chunks(r.chunks);
        else { api.out(r.shown); api.stderr(r.stderr); }
        api.error(r.error);
        if (!(r.chunks && r.chunks.length) && !r.shown && !r.stderr && !r.error && !(r.plots && r.plots.length)) {
          api.sys("(the program printed nothing)");
        }
      },
    };
    api.sys("Output appears here.");
    return api;
  };

  // Step through a recorded run: clears exited call frames accurately, tracks del & globals, auto-scrolls output.
  PQ.TracePlayer = ({ code, steps, err, offset = 0, truncated = false }) => {
    const norm = (steps || []).map((s) => ({
      l: s.l,
      v: s.v || {},
      del: s.del || [],
      gv: s.gv || {},
      gdel: s.gdel || [],
      d: s.d || 0,
      f: s.f || "<module>",
      o: s.o || "",
      r: s.r,
      e: !!(s.e || s.end)
    }));
    const view = PQ.CodeView(code);
    const varsEl = h("div.vars");
    const outEl = h("div.console", { role: "log", "aria-label": "Traced output" });
    const label = h("span.small.dim", { role: "status", "aria-live": "polite" });
    const truncNote = truncated
      ? h("div.note.warn.small", "Showing the first " + norm.length + " steps of a longer run (trace limit reached).")
      : null;
    const range = h("input", {
      type: "range", min: "0", max: String(Math.max(0, norm.length - 1)), value: "0", "aria-label": "Execution step"
    });
    let i = 0, timer = null;
    const stop = () => { clearInterval(timer); timer = null; playBtn.textContent = "Play"; };

    const show = (k) => {
      if (!norm.length) return;
      i = PQ.clamp(k, 0, norm.length - 1);
      range.value = String(i);
      const frames = [];
      let out = "";
      for (let j = 0; j <= i; j++) {
        const s = norm[j];
        frames.length = Math.max(frames.length, s.d + 1);
        const f = frames[s.d] || (frames[s.d] = { name: s.f, vars: {} });
        f.name = s.f;
        Object.assign(f.vars, s.v);
        for (const dk of s.del) delete f.vars[dk];
        if (s.d > 0 && frames[0]) {
          Object.assign(frames[0].vars, s.gv);
          for (const gdk of s.gdel) delete frames[0].vars[gdk];
        }
        out += s.o;
        // Pop finished frames strictly BEFORE subsequent steps so sequential calls at same depth start fresh!
        if (j < i && s.e) {
          frames.length = s.d;
        }
      }
      const s = norm[i];
      view.clear("run");
      view.clear("err");
      const last = i === norm.length - 1;
      const displayLine = Math.max(1, (s.l || 1) - offset);
      if (last && err && err.line) {
        view.mark(Math.max(1, err.line - offset), "err", err.type);
      } else if (!s.e) {
        view.mark(displayLine, "run", "Next");
      }

      varsEl.textContent = "";
      frames.forEach((f, depth) => {
        if (!f) return;
        varsEl.append(h("h4", f.name === "<module>" ? "Variables (global)" : "Inside " + f.name + "()"));
        const names = Object.keys(f.vars);
        if (!names.length) varsEl.append(h("div.dim.small", "nothing yet"));
        for (const n of names) {
          const isNew = (depth === s.d && n in s.v) || (depth === 0 && n in s.gv);
          varsEl.append(h("div.var" + (isNew ? ".new" : ""), h("span", n), h("span", f.vars[n])));
        }
      });

      outEl.textContent = out;
      if (last && err) {
        outEl.append(h("span.err", (out && !out.endsWith("\n") ? "\n" : "") + err.type + (err.msg ? ": " + err.msg : "")));
      }
      if (!outEl.textContent) outEl.append(h("span.sys", "(nothing printed yet)"));
      outEl.scrollTop = outEl.scrollHeight;

      label.textContent = last
        ? (err ? "Stopped with " + err.type : s.r !== undefined ? "Returns " + s.r : "Finished") + (truncated ? " (trace cut short)" : "")
        : s.e
          ? (s.r !== undefined ? "Returns " + s.r : "Frame finished")
          : "Step " + (i + 1) + " of " + norm.length + ": about to run line " + displayLine;
    };

    const playBtn = h("button.btn.plain.sm", {
      type: "button",
      onclick: () => {
        if (timer) return stop();
        if (i >= norm.length - 1) show(0);
        playBtn.textContent = "Pause";
        timer = setInterval(() => { if (i >= norm.length - 1) stop(); else show(i + 1); }, 650);
      }
    }, "Play");
    range.addEventListener("input", () => { stop(); show(Number(range.value)); });
    const ctl = h("div.trace-ctl",
      h("button.btn.plain.sm", { type: "button", "aria-label": "First step", onclick: () => { stop(); show(0); } }, "⏮"),
      h("button.btn.plain.sm", { type: "button", "aria-label": "Previous step", onclick: () => { stop(); show(i - 1); } }, "◀"),
      playBtn,
      h("button.btn.plain.sm", { type: "button", "aria-label": "Next step", onclick: () => { stop(); show(i + 1); } }, "▶"),
      range
    );
    const el = h("div.stack",
      truncNote,
      h("div.trace", h("div.stack", view.el, ctl, label), h("div.trace-side", varsEl, outEl))
    );
    if (norm.length) {
      show(0);
    } else if (err) {
      label.textContent = "Stopped with " + err.type + (err.msg ? ": " + err.msg : "");
      outEl.append(h("span.err", err.tb || (err.type + ": " + (err.msg || ""))));
    } else {
      label.textContent = "Nothing executable to step through.";
      outEl.append(h("span.sys", "(no traced lines)"));
    }
    return { el, destroy: stop, show };
  };
})();

// Core activity builders: CodeTask, Quiz, clearPanel, explainCard, BugGame, BotGame, Parsons.
// All grading uses protected Supabase RPCs (zero public answers/solutions/hidden expectations).
(() => {
  const h = PQ.h, C = PQC, St = PQ.State, Py = PQ.Py;

  function renderPlots(box, plots) {
    if (!box) return;
    if (!plots || !plots.length) {
      box.classList.add("hide");
      box.textContent = "";
      return;
    }
    box.classList.remove("hide");
    box.replaceChildren(
      h("div.eyebrow", plots.length > 1 ? "Matplotlib plots" : "Matplotlib plot"),
      ...plots.map((src, idx) => h("img", { src, alt: "Matplotlib plot " + (idx + 1) }))
    );
  }

  function Foes(initialTests) {
    const el = h("div.foes", { "aria-label": "Tests" });
    const kv = (pairs) => h("dl.kv", pairs.filter(Boolean).map(([k, v]) => [h("dt", k), h("dd", v === "" ? "(nothing)" : String(v))]));
    let rows = [];

    function buildRows(tests) {
      el.textContent = "";
      rows = (tests || []).map((t) => {
        const state = h("span.pill", "waiting");
        const name = h("b", t.hidden ? "Mystery test" : (t.name || "Test"));
        const head = h("button.foe-h", { type: "button", "aria-expanded": "false" }, Sprites.img("critter", 24), name, state);
        const body = h("div.foe-b.hide");
        const row = h("div.foe.wait", head, body);
        head.addEventListener("click", () => {
          if (!body.childNodes.length) return;
          const closed = body.classList.toggle("hide");
          head.setAttribute("aria-expanded", String(!closed));
        });
        el.append(row);
        return { row, state, body, head, name };
      });
    }
    buildRows(initialTests || []);

    function show(results, tries, onLine) {
      if (results.length !== rows.length) buildRows(results);
      let opened = false;
      results.forEach((r, i) => {
        const { row, state, body, head, name } = rows[i];
        name.textContent = r.hidden ? "Mystery test" : (r.name || "Test " + (i + 1));
        setTimeout(() => {
          row.className = "foe pop " + (r.ok ? "ok" : "bad");
          state.className = "pill " + (r.ok ? "ok" : "bad");
          state.textContent = r.ok ? "✓ passed" : "✗ failed";
        }, Math.min(i * 70, 500));
        body.textContent = "";
        body.classList.add("hide");
        head.setAttribute("aria-expanded", "false");
        if (r.ok) return;
        if (r.hidden) {
          const clue = tries >= 2 && r.mis && C.mis[r.mis]
            ? " Clue: this test checks " + C.mis[r.mis].name.toLowerCase() + "."
            : (tries >= 2 ? " Clue: test an edge case such as empty, zero, negative, or boundary input." : "");
          body.append(h("div", (r.message || "A mystery test failed. Think about edge cases your code has not handled yet.") + clue));
        } else if (r.error) {
          body.append(...[
            kv([r.expr ? ["Call", r.expr] : r.stdin ? ["Input", String(r.stdin).replace(/\n$/, "")] : null]),
            h("pre.console", h("span.err", r.error.tb || (r.error.type + ": " + (r.error.msg || "")))),
            C.errorHelp[r.error.type] ? h("div.small.dim", C.errorHelp[r.error.type]) : null
          ].filter(Boolean));
          if (r.error.line && onLine) {
            body.append(h("button.linkish", { type: "button", onclick: () => onLine(r.error.line) }, "Highlight line " + r.error.line));
          }
        } else if (r.kind === "value") {
          body.append(kv([
            r.expr ? ["Call", r.expr] : null,
            r.expected !== undefined ? ["Expected", r.expected] : null,
            r.got !== undefined ? ["Your result", r.got] : null
          ]));
          if (r.printed) body.append(h("div.note.warn", "Your function printed the answer but returned None. Use return to hand the value back."));
        } else if (r.kind === "output") {
          body.append(kv([
            r.stdin ? ["Input", String(r.stdin).replace(/\n$/, "")] : null,
            r.expected !== undefined ? ["Expected", String(r.expected).replace(/\n$/, "")] : null,
            r.got !== undefined ? ["Your output", String(r.got).replace(/\n$/, "")] : null
          ]));
        } else {
          body.append(h("div", r.message || "This test did not pass."));
        }
        if (!opened && !r.hidden) {
          opened = true;
          body.classList.remove("hide");
          head.setAttribute("aria-expanded", "true");
        }
      });
    }
    return { el, show, reset: () => buildRows(initialTests || []) };
  }

  PQ.evalMetricOp = (measured, op, limit) => {
    const a = Number(measured);
    const b = Number(limit);
    if (!Number.isFinite(a) || !Number.isFinite(b)) return false;
    const o = String(op || "<=").trim();
    if (o === "<=") return a <= b;
    if (o === "<") return a < b;
    if (o === ">=") return a >= b;
    if (o === ">") return a > b;
    if (o === "==" || o === "=") return a === b;
    if (o === "!=" || o === "<>") return a !== b;
    return false;
  };

  PQ.CodeTask = (opt) => {
    const mode = opt.mode || (opt.grader && opt.grader.mode) || "function";
    const isExprMode = mode === "function" || mode === "class";
    const kind = opt.kind || opt.activity_type || "code";
    const isRefactor = kind === "refactor" || opt.activity_type === "refactor" || (Array.isArray(opt.qualityGoals) && opt.qualityGoals.length > 0);
    const qualityGoals = Array.isArray(opt.qualityGoals) ? opt.qualityGoals : [];
    const starterText = opt.starter !== undefined ? opt.starter : (opt.starter_code || "");
    const taskText = opt.task !== undefined ? opt.task : (opt.prompt || "");
    const S = St.s;
    const itemId = opt.answerKeyId || opt.draftKey || opt.id || null;
    const initialVal = (!PQ.isTeacherDemo() && opt.draftKey && S.drafts[opt.draftKey] && S.drafts[opt.draftKey].trim())
      ? S.drafts[opt.draftKey]
      : (opt.initialCode !== undefined ? opt.initialCode : starterText);
    const visibleTests = opt.tests || (opt.grader && opt.grader.visible_tests) || [];
    let tries = 0, hintsUsed = 0, busy = false, destroyed = false, tp = null, nextActHandle = null, liveAnalyzeTimer = null;
    const startedAt = performance.now();
    const noted = new Set();
    const note = (tag) => { if (!PQ.isTeacherDemo() && tag && !noted.has(tag)) { noted.add(tag); St.mis(tag); } };
    const canonicalItemId = itemId ? St.canonicalActivityId(itemId, kind) : null;
    if (canonicalItemId && kind !== "duel") {
      const attFam = kind === "golf" ? "golf"
        : kind === "professor" ? "professor"
        : kind === "bug" ? "bug"
        : kind === "refactor" ? "refactor"
        : PQ.resolveActivityFamily({ ...opt, id: canonicalItemId }, "code");
      St.beginAttempt(canonicalItemId, attFam, opt.variantId || null).catch(() => {});
      St.trackReviewActivity({ id: canonicalItemId, skills: opt.skills || [] }, { completed: false });
    }
    const isItemSolved = () => !PQ.isTeacherDemo() && kind !== "duel" && !!(
      canonicalItemId && (
        S.done[canonicalItemId] ||
        S.done[itemId] ||
        St.isClaimed(canonicalItemId, "first_solve", 1, kind) ||
        (kind === "golf" && S.golf && S.golf[canonicalItemId] && S.golf[canonicalItemId].any) ||
        (kind === "professor" && S.prof && S.prof[canonicalItemId] && S.prof[canonicalItemId].beat)
      )
    );
    const practiceBadge = h("span.pill.pq-practice-badge" + (isItemSolved() ? "" : ".hide"), "COMPLETED · PRACTICE MODE");
    const syncPracticeBadge = () => {
      practiceBadge.classList.toggle("hide", !isItemSolved());
    };

    const qualityHost = isRefactor ? h("div.card.flat.stack.pq-quality-card", { data: { pqQualityChecklist: "true" } }) : null;
    const formatQualityLabel = (g) => {
      if (g.label) return String(g.label);
      const names = {
        max_nesting: "Max nesting",
        short_names: "1-letter variable names",
        func_count: "Functions",
        docstrings: "Docstrings",
        mutable_defaults: "Mutable defaults",
        global_writes: "Global writes",
        max_func_lines: "Max function lines"
      };
      return (names[g.metric] || g.metric || "Quality rule") + " " + (g.op || "<=") + " " + g.limit;
    };
    const renderQualityChecklist = (analysis, serverMetricResults) => {
      if (!qualityHost) return;
      const srvById = new Map();
      const srvByMetric = new Map();
      for (const r of serverMetricResults || []) {
        if (r && r.id) srvById.set(r.id, r);
        if (r && r.metric) srvByMetric.set(r.metric, r);
      }
      const rows = qualityGoals.length
        ? qualityGoals
        : (serverMetricResults || []).map((r) => ({ id: r.id, label: r.name, metric: r.metric, op: "", limit: "" }));
      let metCount = 0;
      const listItems = rows.map((g) => {
        const srv = (g.id && srvById.get(g.id)) || (g.metric && srvByMetric.get(g.metric)) || null;
        let state = "pending";
        let detail = "Not checked yet";
        if (srv) {
          state = srv.ok ? "ok" : "bad";
          detail = srv.measured !== undefined && srv.measured !== null
            ? ("Measured: " + srv.measured)
            : (srv.message || (srv.ok ? "Passed" : "Needs work"));
        } else if (analysis && analysis.ok && g.metric && analysis[g.metric] !== undefined) {
          const val = analysis[g.metric];
          const met = PQ.evalMetricOp(val, g.op, g.limit);
          state = met ? "ok" : "bad";
          detail = "Measured: " + val;
          if (g.metric === "short_names" && Array.isArray(analysis.short_name_list) && analysis.short_name_list.length) {
            detail += " (" + analysis.short_name_list.join(", ") + ")";
          }
        } else if (analysis && !analysis.ok && analysis.error) {
          state = "bad";
          detail = "Syntax error on line " + (analysis.error.line || "?");
        }
        if (state === "ok") metCount++;
        const pillCls = state === "ok" ? "pill ok" : state === "bad" ? "pill bad" : "pill";
        const pillTxt = state === "ok" ? "Pass ✓" : state === "bad" ? "Needs work" : "Pending";
        return h("div.pq-quality-row." + state,
          h("span.grow", h("div.pq-quality-lbl", formatQualityLabel(g)), h("div.small.dim", detail)),
          h("span", { class: pillCls }, pillTxt)
        );
      });
      const summaryPill = rows.length
        ? h("span", { class: "pill" + (metCount === rows.length && (analysis || (serverMetricResults && serverMetricResults.length)) ? " ok" : "") },
            (analysis || (serverMetricResults && serverMetricResults.length)) ? (metCount + " / " + rows.length + " met") : (rows.length + " goals"))
        : null;
      qualityHost.replaceChildren(
        h("div.row", h("div.eyebrow.grow", "Code Quality Checklist"), summaryPill),
        rows.length
          ? h("div.pq-quality-list", listItems)
          : h("div.small.dim", "Keep all tests passing while improving code structure.")
      );
    };
    if (isRefactor) renderQualityChecklist(null, null);

    const scheduleLiveQualityCheck = () => {
      if (!isRefactor || !qualityHost) return;
      clearTimeout(liveAnalyzeTimer);
      liveAnalyzeTimer = setTimeout(async () => {
        if (destroyed || busy || Py.status !== "ready") return;
        try {
          const a = await Py.analyze(ed.get());
          if (!destroyed) renderQualityChecklist(a, null);
        } catch {}
      }, 650);
    };

    const ed = PQ.Editor({
      value: initialVal,
      minLines: opt.minLines || 10,
      onChange: (v) => {
        scheduleLiveQualityCheck();
        if (PQ.isTeacherDemo() || !opt.draftKey) return;
        if (v.length < 4000) S.drafts[opt.draftKey] = v;
        clearTimeout(ed._t);
        ed._t = setTimeout(() => St.save(), 800);
      }
    });
    const con = PQ.Console();
    const plotBox = h("div.pq-plot-wrap.hide");
    const traceHost = h("div.stack");
    const foes = Foes(visibleTests);
    const first = visibleTests.find((t) => !t.hidden) || visibleTests[0] || {};
    const tryId = "try-" + (opt.draftKey || itemId || "x");
    const tryBox = isExprMode
      ? h("input.input.mono.grow", { type: "text", id: tryId, value: first.expr || "", "aria-label": "Expression to try when you press Run" })
      : h("textarea.input.mono.grow", { rows: "2", id: tryId, "aria-label": "Input for the program when you press Run" }, (first.stdin || "").replace(/\n$/, ""));
    const status = h("span.small.dim", { role: "status", "aria-live": "polite" });
    const runBtn = h("button.btn.plain", { type: "button" }, "Run");
    try {
      if (globalThis.PQHelp && typeof PQHelp.attachOneTimeTip === "function") {
        PQHelp.attachOneTimeTip(runBtn, "run");
      }
    } catch {}
    const subBtn = h("button.btn", { type: "button" }, opt.submitLabel || (isRefactor ? "Run & Check" : "Submit"));
    const stopBtn = h("button.btn.danger.sm", { type: "button", disabled: true, onclick: () => { if (busy) Py.cancel(); } }, "Stop");
    const clearOutBtn = h("button.btn.plain.sm", {
      type: "button",
      onclick: () => {
        if (busy) return;
        con.clear();
        con.sys("Output appears here.");
        renderPlots(plotBox, []);
        ed.clearMarks();
        if (tp) { tp.destroy(); tp = null; traceHost.textContent = ""; }
      }
    }, "Clear output");
    const resetBtn = h("button.btn.plain.sm", {
      type: "button",
      onclick: () => {
        if (busy) return;
        ed.set(starterText);
        ed.clearMarks();
        if (!PQ.isTeacherDemo() && opt.draftKey) {
          delete S.drafts[opt.draftKey];
          St.save();
        }
        con.clear();
        con.sys("Output appears here.");
        renderPlots(plotBox, []);
        foes.reset();
        if (isRefactor) renderQualityChecklist(null, null);
        panel.textContent = "";
        nextActionsHost.textContent = "";
        if (nextActHandle && nextActHandle.destroy) { nextActHandle.destroy(); nextActHandle = null; }
        if (tp) { tp.destroy(); tp = null; traceHost.textContent = ""; }
        status.textContent = "Code reset to starter.";
      }
    }, "Reset code");
    const panel = h("div.stack");
    const prereqReviewHost = h("div.stack");
    const nextActionsHost = h("div.stack");
    const coachHost = h("div.stack");
    const teacherHost = h("div.stack");
    const prereqReview = PQ.mountPrereqReviewCard(prereqReviewHost, {
      id: canonicalItemId || itemId,
      title: opt.title,
      skills: opt.skills || [],
      prerequisites: opt.prerequisites || opt.prereqs || [],
      review_prerequisites: opt.review_prerequisites || [],
      week: opt.week || opt.w
    });

    const setBusy = (b, text) => {
      if (destroyed) return;
      busy = b;
      const pyReady = Py.status === "ready";
      runBtn.disabled = subBtn.disabled = b || !pyReady;
      stopBtn.disabled = !b;
      clearOutBtn.disabled = resetBtn.disabled = b;
      status.textContent = text || (pyReady ? (Py.detail || "") : Py.status === "error" ? "Python could not start." : (Py.detail || "Python is starting…"));
    };
    const offPy = PQ.on("py", () => setBusy(busy));

    const coach = globalThis.PQCoach && PQCoach.mount
      ? PQCoach.mount(coachHost, {
          itemId,
          kind,
          week: opt.week || opt.w,
          topicId: opt.topicId,
          skills: opt.skills || [],
          hints: opt.hints || [],
          prompt: taskText || opt.story || "",
          starterCode: starterText,
          state: S,
          onHintUsed: () => { hintsUsed++; },
          getContext: () => ({ code: ed.get() })
        })
      : { notifyAttempt: () => {}, openTopic: () => {}, reset: () => {}, destroy: () => {} };

    async function runCode(codeOverride) {
      if (busy) return { skipped: true, reason: "busy" };
      if (destroyed) return { skipped: true, reason: "destroyed" };
      setBusy(true, "Running…");
      ed.clearMarks();
      renderPlots(plotBox, []);
      const code = codeOverride !== undefined ? codeOverride : ed.get();
      let r;
      try {
        if (isExprMode) {
          const expr = tryBox.value.trim();
          r = await Py.run({ code: code + (expr ? "\nprint(repr(" + expr + "))\n" : ""), files: opt.files, plots: true });
          if (destroyed) return;
          if (expr && !r.error && !r.cancelled) {
            if (Array.isArray(r.chunks)) {
              r.chunks = [{ kind: "echo", text: ">>> " + expr + "\n" }, ...r.chunks];
            }
            if (r.shown) {
              r.shown = ">>> " + expr + "\n" + r.shown;
            }
          }
        } else {
          r = await Py.run({ code, stdin: tryBox.value, files: opt.files, plots: true });
          if (destroyed) return;
        }
        con.result(r);
        renderPlots(plotBox, r.plots);
        if (isRefactor) {
          try {
            const a = await Py.analyze(code);
            if (!destroyed) renderQualityChecklist(a, null);
          } catch {}
        }
        if (r.error && !r.cancelled) {
          note(C.errorMis[r.error.type]);
          if (r.error.line) ed.mark(r.error.line);
          coach.notifyAttempt({ ok: false, error: r.error, errorType: r.error.type, detail: r.error.msg });
        }
      } catch (e) {
        if (destroyed) return;
        con.clear();
        con.sys("Python is not available: " + e.message);
      }
      setBusy(false);
      return true;
    }

    async function runStepThrough(codeOverride) {
      if (busy) return { skipped: true, reason: "busy" };
      if (destroyed) return { skipped: true, reason: "destroyed" };
      setBusy(true, "Tracing execution…");
      const code = codeOverride !== undefined ? codeOverride : ed.get();
      try {
        const expr = isExprMode ? tryBox.value.trim() : "";
        const traceCode = isExprMode && expr ? code + "\nprint(repr(" + expr + "))\n" : code;
        const r = await Py.run({ code: traceCode, stdin: isExprMode ? undefined : tryBox.value, files: opt.files, trace: true });
        if (destroyed) return;
        if (tp) { tp.destroy(); tp = null; }
        if (r.cancelled) {
          con.result(r);
          traceHost.textContent = "";
        } else if (r.error && r.error.syntax) {
          con.clear();
          con.error(r.error);
          traceHost.textContent = "";
        } else {
          tp = PQ.TracePlayer({ code: traceCode, steps: r.steps || [], err: r.error, truncated: r.truncated });
          traceHost.replaceChildren(h("div.card.stack", h("div.eyebrow", "Step through"), tp.el));
        }
      } catch (e) {
        if (destroyed) return;
        con.clear();
        con.sys("Step through unavailable: " + e.message);
      }
      setBusy(false);
      return true;
    }

    async function submit() {
      if (busy) return { skipped: true, reason: "busy" };
      if (destroyed) return { skipped: true, reason: "destroyed" };
      if (!PQ.hasAppAccess()) {
        panel.replaceChildren(PQ.classAccessNotice("Enter your class code to submit code against protected tests."));
        return;
      }
      setBusy(true, "Loading protected test harness…");
      ed.clearMarks();
      const code = ed.get();
      const isDemo = PQ.isTeacherDemo();
      let harness, runRes, graded, analysis = null;
      try {
        harness = await PQCloud.getActivityTestHarness(itemId);
        if (destroyed) return;
        if (!harness || !harness.ok || !Array.isArray(harness.tests)) {
          if (harness && harness.code === "CLASS_REQUIRED") {
            PQ.handleGradingError(harness, panel);
            setBusy(false);
            return;
          }
          throw new Error((harness && harness.error) || "Protected test harness is not ready for this task.");
        }
        const behavTests = harness.tests.filter((t) => t && t.kind !== "metric");
        const metricTests = harness.tests.filter((t) => t && t.kind === "metric");
        setBusy(true, metricTests.length ? "Running tests and checking code quality…" : "Running tests in Python…");
        runRes = behavTests.length
          ? await Py.runHarness({
              code,
              tests: behavTests,
              files: harness.files || opt.files,
              ops: !!(opt.ops || kind === "golf" || kind === "professor" || kind === "duel"),
              budget: opt.budget
            })
          : { results: [], ops: 0, lines: 0 };
        if (destroyed) return;
        if (runRes && runRes.cancelled) {
          con.clear();
          con.sys("Stopped by user. Python is restarting cleanly…");
          setBusy(false, "Stopped");
          return;
        }
        const subPayload = (runRes.results || []).map((r) => {
          const item = { idx: r.idx };
          if (r.out !== undefined) item.out = r.out;
          if (r.val !== undefined) item.val = r.val;
          if (r.val_json !== undefined) item.val_json = r.val_json;
          if (r.val_type !== undefined) item.val_type = r.val_type;
          if (r.printed) item.printed = true;
          if (r.err) item.err = r.err;
          return item;
        });
        if (metricTests.length || isRefactor) {
          analysis = await Py.analyze(code);
          if (destroyed) return;
          for (const mt of metricTests) {
            const mIdx = mt.idx !== undefined ? mt.idx : subPayload.length;
            if (!analysis || !analysis.ok) {
              const errMsg = (analysis && analysis.error && (analysis.error.type + ": " + (analysis.error.msg || ""))) || "SyntaxError";
              subPayload.push({ idx: mIdx, id: mt.id, err: errMsg });
            } else {
              const measured = Number(analysis[mt.metric]);
              const okVal = Number.isFinite(measured) && PQ.evalMetricOp(measured, mt.op, mt.limit);
              subPayload.push({
                idx: mIdx,
                id: mt.id,
                val: okVal ? "PASS" : "FAIL",
                val_json: Number.isFinite(measured) ? measured : null,
                val_type: "int"
              });
            }
          }
          subPayload.sort((a, b) => (Number(a.idx) || 0) - (Number(b.idx) || 0));
        }
        setBusy(true, "Verifying results…");
        graded = await PQCloud.gradeCodeSubmission(itemId, subPayload, runRes.ops, { demo: isDemo });
        if (destroyed) return;
        if (!graded || !graded.ok) {
          if (graded && graded.code === "CLASS_REQUIRED") {
            PQ.handleGradingError(graded, panel);
            setBusy(false);
            return;
          }
          throw new Error((graded && graded.error) || "Server grading failed.");
        }
      } catch (e) {
        if (destroyed) return;
        PQ.handleGradingError(e, panel, "Tests could not be graded right now. Your code is still safe in the editor.");
        setBusy(false);
        return;
      }

      tries++;
      const runByIdx = new Map((runRes.results || []).map((r) => [r.idx, r]));
      const hByIdx = new Map(harness.tests.map((t, i) => [t.idx !== undefined ? t.idx : i, t]));
      const combined = (graded.results || []).map((gr) => {
        const local = runByIdx.get(gr.idx) || {};
        const ht = hByIdx.get(gr.idx) || {};
        return {
          ...gr,
          expr: gr.hidden ? undefined : ht.expr,
          stdin: gr.hidden ? undefined : ht.stdin,
          got: gr.hidden ? undefined : (local.val !== undefined ? local.val : local.out),
          error: gr.hidden ? null : (local.error || null)
        };
      });

      const behavioralCombined = combined.filter((r) => r.kind !== "metric");
      const metricCombined = combined.filter((r) => r.kind === "metric");
      if (isRefactor) {
        renderQualityChecklist(analysis, metricCombined);
      }
      foes.show(behavioralCombined.length ? behavioralCombined : combined, tries, (line) => {
        ed.onlyMark(line, "err");
        ed.el.scrollIntoView({ block: "nearest", behavior: "smooth" });
      });

      let firstErrType = null;
      for (const r of combined) {
        if (r.ok) continue;
        note(r.mis);
        if (r.error) { note(C.errorMis[r.error.type]); if (!firstErrType) firstErrType = r.error.type; }
        if (r.printed) note("printreturn");
      }
      const firstErr = combined.find((r) => r.error && !r.hidden);
      if (firstErr && firstErr.error.line) ed.mark(firstErr.error.line);

      const passed = !!graded.all_passed;
      coach.notifyAttempt({
        ok: passed,
        errorType: passed ? null : (firstErrType || "wrong_output"),
        detail: passed ? "" : (graded.passed + " of " + graded.total + " tests passed")
      });

      setBusy(false, passed ? "All " + graded.total + " tests passed." : graded.passed + " of " + graded.total + " tests passed.");

      const resCompat = {
        results: combined,
        passed: graded.passed,
        total: graded.total,
        ops: runRes.ops,
        ref_ops_met: !!graded.ref_ops_met,
        ops_ratio: graded.ops_ratio || null,
        professor_ops: graded.professor_ops || 0,
        short_par: graded.short_par || null,
        first_solve: !!graded.first_solve,
        demo: isDemo
      };

      const elapsedSec = (performance.now() - startedAt) / 1000;
      const itemMetaObj = {
        id: itemId,
        kind,
        type: kind,
        week: opt.week || opt.w,
        topicId: opt.topicId,
        diff: opt.diff || 1,
        skills: opt.skills || [],
        title: opt.title,
        cognitive: opt.cognitive
      };

      if (!isDemo && !passed) {
        St.recordLearningOutcome(itemMetaObj, {
          solved: false,
          attempts: tries,
          hintsUsed,
          errorType: firstErrType || "wrong_output"
        });
      }
      prereqReview.refresh();

      if (isDemo) {
        if (opt.onSubmit) {
          await opt.onSubmit({ res: resCompat, passed, tries, hints: hintsUsed, code, mystery: 0, demo: true, elapsedSec }, api);
        }
        if (!panel.childNodes.length) {
          panel.replaceChildren(PQ.demoNotice("Teaching demo: " + graded.passed + " of " + graded.total + " tests passed. No XP, streak, badge, or mission progress was changed."));
        }
      } else if (opt.onSubmit) {
        const mystery = tries === 1 ? combined.filter((r) => r.hidden && r.ok).length : 0;
        await opt.onSubmit({ res: resCompat, passed, tries, hints: hintsUsed, code, mystery, demo: false, elapsedSec }, api);
      }

      if (nextActHandle && nextActHandle.destroy) { nextActHandle.destroy(); nextActHandle = null; }
      nextActionsHost.textContent = "";
      const alreadyHasNext = Boolean(
        panel.querySelector(".pq-fe-next-actions") ||
        (el.parentElement && el.parentElement.querySelector(".pq-fe-next-actions"))
      );
      if (!opt.disableNextActions && !alreadyHasNext && kind !== "duel" && globalThis.PQFinalExam && typeof PQFinalExam.renderNextActions === "function") {
        nextActHandle = PQFinalExam.renderNextActions(nextActionsHost, {
          item: itemMetaObj,
          correct: passed,
          lastError: passed ? null : (firstErrType || "wrong_output"),
          state: S,
          onOpenItem: PQ.openItemRoute,
          onLaunchPractice: PQ.launchPracticeRoute,
          onOpenCoach: () => coach.openTopic && coach.openTopic(opt.topicId || (opt.skills && opt.skills[0]))
        });
      }
    }

    runBtn.addEventListener("click", () => runCode());
    subBtn.addEventListener("click", submit);
    ed.ta.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        (e.shiftKey ? submit : runCode)();
      }
    });

    const examples = (opt.examples || []).map((ex) => h("div.ex",
      ex.call
        ? [h("b", "Example"), ex.call + "  →  " + ex.out]
        : [h("b", "Input"), (ex.stdin || "").replace(/\n$/, "") || "(none)", h("b", { style: { marginTop: "6px" } }, "Output"), ex.out]
    ));
    const filesEl = opt.files ? h("details.card.flat",
      h("summary", h("b", "Files in this room: "), Object.keys(opt.files).join(", ")),
      Object.entries(opt.files).map(([n, t]) => h("div.ex", { style: { marginTop: "8px" } }, h("b", n), t === "" ? "(empty file)" : t.replace(/\n$/, "")))
    ) : null;

    const brief = h("div.brief",
      h("div.row", opt.eyebrow ? h("div.eyebrow.grow", opt.eyebrow) : null, practiceBadge),
      h("h1", opt.title),
      opt.story ? h("p.story", PQ.rich(opt.story)) : null,
      taskText ? PQ.md(taskText) : null,
      examples,
      filesEl,
      qualityHost,
      opt.briefExtra || null,
      coachHost,
      teacherHost
    );

    const work = h("div.work",
      ed.el,
      h("div.toolbar", runBtn, subBtn, stopBtn, clearOutBtn, resetBtn, status),
      h("label.field", { for: tryId }, isExprMode ? "Run tries this call" : "Run feeds the program this input (one line per input() call)", h("div.row", tryBox)),
      con.el,
      plotBox,
      traceHost,
      prereqReviewHost,
      panel,
      nextActionsHost,
      h("div.stack",
        h("div.row", h("div.eyebrow", isRefactor ? "Behavior tests" : "Tests to beat"), h("span.small.dim", isRefactor ? "Run & Check verifies behavior and code quality goals." : "Submit checks all tests including hidden edge cases.")),
        foes.el
      )
    );
    const el = h("div.bench", brief, work);

    const teacherBar = globalThis.PQTeacher && PQTeacher.mountBar
      ? PQTeacher.mountBar(teacherHost, {
          itemId,
          kind,
          title: opt.title,
          prompt: taskText || opt.story || "",
          starterCode: starterText,
          getEditorCode: () => ed.get(),
          onUseSolution: (sol) => { ed.set(sol); },
          onRunSolution: async (sol) => runCode(sol),
          onStepThrough: async (sol) => runStepThrough(sol),
          onResetDemo: () => {
            ed.set(starterText);
            ed.clearMarks();
            con.clear();
            con.sys("Output appears here.");
            renderPlots(plotBox, []);
            panel.textContent = "";
            nextActionsHost.textContent = "";
            if (nextActHandle && nextActHandle.destroy) { nextActHandle.destroy(); nextActHandle = null; }
            foes.reset();
            if (isRefactor) renderQualityChecklist(null, null);
            if (tp) { tp.destroy(); tp = null; traceHost.textContent = ""; }
            coach.reset();
          },
          projectRoot: el
        })
      : { destroy: () => {} };

    setBusy(false);
    const api = {
      el, ed, con, panel, brief, work,
      tries: () => tries,
      hints: () => hintsUsed,
      isDestroyed: () => destroyed,
      markCompleted: syncPracticeBadge,
      destroy: () => {
        destroyed = true;
        if (busy) Py.cancel();
        offPy();
        clearTimeout(ed._t);
        clearTimeout(liveAnalyzeTimer);
        if (ed.destroy) ed.destroy();
        if (tp) tp.destroy();
        if (nextActHandle && nextActHandle.destroy) nextActHandle.destroy();
        prereqReview.destroy();
        coach.destroy();
        teacherBar.destroy();
      }
    };
    return api;
  };

  // ---------------------------------------------------------------- Write the Tests ("write_tests")
  // Student writes Python assert statements against a function contract; Pyodide executes them
  // against server-supplied reference + hidden mutant implementations, and server grades verdicts!
  PQ.WriteTestsTask = (opt) => {
    const kind = "write_tests";
    const starterText = opt.starter !== undefined ? opt.starter : (opt.starter_code || "");
    const taskText = opt.task !== undefined ? opt.task : (opt.prompt || "");
    const S = St.s;
    const itemId = opt.answerKeyId || opt.draftKey || opt.id || null;
    const minAsserts = Math.max(1, Number(opt.minAsserts || opt.min_asserts || 1) || 1);
    const initialVal = (!PQ.isTeacherDemo() && opt.draftKey && S.drafts[opt.draftKey] && S.drafts[opt.draftKey].trim())
      ? S.drafts[opt.draftKey]
      : (opt.initialCode !== undefined ? opt.initialCode : starterText);
    let tries = 0, hintsUsed = 0, busy = false, destroyed = false, nextActHandle = null;
    const startedAt = performance.now();
    const noted = new Set();
    const note = (tag) => { if (!PQ.isTeacherDemo() && tag && !noted.has(tag)) { noted.add(tag); St.mis(tag); } };
    const canonicalItemId = itemId ? St.canonicalActivityId(itemId, kind) : null;
    if (canonicalItemId) {
      St.beginAttempt(canonicalItemId, "write_tests", opt.variantId || null).catch(() => {});
      St.trackReviewActivity({ id: canonicalItemId, skills: opt.skills || [] }, { completed: false });
    }

    const isItemSolved = () => !PQ.isTeacherDemo() && !!(
      canonicalItemId && (
        S.done[canonicalItemId] ||
        S.done[itemId] ||
        St.isClaimed(canonicalItemId, "first_solve", 1, "write_tests")
      )
    );
    const practiceBadge = h("span.pill.pq-practice-badge" + (isItemSolved() ? "" : ".hide"), "COMPLETED · PRACTICE MODE");
    const syncPracticeBadge = () => { practiceBadge.classList.toggle("hide", !isItemSolved()); };

    const ed = PQ.Editor({
      value: initialVal,
      minLines: opt.minLines || 10,
      label: "Python assert test suite editor",
      onChange: (v) => {
        if (PQ.isTeacherDemo() || !opt.draftKey) return;
        if (v.length < 4000) S.drafts[opt.draftKey] = v;
        clearTimeout(ed._t);
        ed._t = setTimeout(() => St.save(), 800);
      }
    });
    const con = PQ.Console();
    const boardHost = h("div.card.flat.stack.pq-wt-board", { data: { pqWriteTestsBoard: "true" } });
    const status = h("span.small.dim", { role: "status", "aria-live": "polite" });
    const checkBtn = h("button.btn", { type: "button", data: { pqRunWriteTests: "true" } }, opt.submitLabel || "Run & Check");
    const stopBtn = h("button.btn.danger.sm", { type: "button", disabled: true, onclick: () => { if (busy) Py.cancel(); } }, "Stop");
    const resetBtn = h("button.btn.plain.sm", {
      type: "button",
      onclick: () => {
        if (busy) return;
        ed.set(starterText);
        ed.clearMarks();
        if (!PQ.isTeacherDemo() && opt.draftKey) {
          delete S.drafts[opt.draftKey];
          St.save();
        }
        con.clear();
        con.sys("Write Python assert statements above, then click Run & Check.");
        renderBoard(null, 0, minAsserts);
        panel.textContent = "";
        nextActionsHost.textContent = "";
        if (nextActHandle && nextActHandle.destroy) { nextActHandle.destroy(); nextActHandle = null; }
        status.textContent = "Tests reset to starter.";
      }
    }, "Reset code");

    const panel = h("div.stack");
    const prereqReviewHost = h("div.stack");
    const nextActionsHost = h("div.stack");
    const coachHost = h("div.stack");
    const teacherHost = h("div.stack");
    const prereqReview = PQ.mountPrereqReviewCard(prereqReviewHost, {
      id: canonicalItemId || itemId,
      title: opt.title,
      skills: opt.skills || [],
      prerequisites: opt.prerequisites || opt.prereqs || [],
      review_prerequisites: opt.review_prerequisites || [],
      week: opt.week || opt.w
    });

    function renderBoard(results, assertCount, reqAsserts) {
      const req = Math.max(1, Number(reqAsserts || minAsserts) || 1);
      if (!Array.isArray(results) || !results.length) {
        boardHost.replaceChildren(
          h("div.row",
            h("div.eyebrow.grow", "Test Coverage"),
            h("span.pill", "Not checked")
          ),
          h("div.small.dim", "Click Run & Check to test your asserts against the correct implementation and hidden bugs.")
        );
        return;
      }
      const mutants = results.filter((r) => r.role === "mutant");
      const caughtCount = mutants.filter((r) => r.ok).length;
      const allOk = results.every((r) => r.ok);
      const summaryTxt = mutants.length
        ? (caughtCount + " / " + mutants.length + " bugs caught")
        : (results.filter((r) => r.ok).length + " / " + results.length + " passed");
      const assertWarning = (assertCount < req)
        ? h("div.note.warn.small", "Found " + assertCount + " assert statement(s). Write at least " + req + " assert statement(s) to check the function.")
        : null;
      let bugNum = 0;
      const rows = results.map((r) => {
        const isRef = r.role === "reference";
        if (!isRef) bugNum++;
        const title = isRef
          ? (r.label || "Correct implementation")
          : ("Bug " + bugNum + (r.label ? (" · " + r.label) : ""));
        let pillTxt = "";
        let pillCls = "pill ";
        if (r.verdict === "ERROR" || r.error) {
          pillTxt = "Error";
          pillCls += "warn";
        } else if (isRef) {
          pillTxt = r.ok ? "Passed ✓" : "Failed ✗";
          pillCls += r.ok ? "ok" : "bad";
        } else {
          pillTxt = r.ok ? "Caught ✓" : "Missed ✗";
          pillCls += r.ok ? "ok" : "bad";
        }
        const detailTxt = r.detail || r.message || "";
        return h("div.pq-wt-row." + (r.ok ? "ok" : "bad"),
          h("div.grow",
            h("div.pq-wt-title", title),
            detailTxt ? h("div.small.dim", detailTxt) : null
          ),
          h("span", { class: pillCls }, pillTxt)
        );
      });
      boardHost.replaceChildren(...[
        h("div.row",
          h("div.eyebrow.grow", "Test Coverage"),
          h("span.pill", "Asserts: " + assertCount),
          h("span", { class: "pill " + (allOk ? "ok" : "warn") }, summaryTxt)
        ),
        assertWarning,
        h("div.pq-wt-list", rows)
      ].filter(Boolean));
    }
    con.sys("Write Python assert statements above, then click Run & Check.");
    renderBoard(null, 0, minAsserts);

    const setBusy = (b, text) => {
      if (destroyed) return;
      busy = b;
      const pyReady = Py.status === "ready";
      checkBtn.disabled = b || !pyReady;
      stopBtn.disabled = !b;
      resetBtn.disabled = b;
      status.textContent = text || (pyReady ? (Py.detail || "") : Py.status === "error" ? "Python could not start." : (Py.detail || "Python is starting…"));
    };
    const offPy = PQ.on("py", () => setBusy(busy));

    const coach = globalThis.PQCoach && PQCoach.mount
      ? PQCoach.mount(coachHost, {
          itemId,
          kind,
          week: opt.week || opt.w,
          topicId: opt.topicId,
          skills: opt.skills || [],
          hints: opt.hints || [],
          prompt: taskText || opt.story || "",
          starterCode: starterText,
          state: S,
          onHintUsed: () => { hintsUsed++; },
          getContext: () => ({ code: ed.get() })
        })
      : { notifyAttempt: () => {}, openTopic: () => {}, reset: () => {}, destroy: () => {} };

    async function checkTests(codeOverride) {
      if (busy) return { skipped: true, reason: "busy" };
      if (destroyed) return { skipped: true, reason: "destroyed" };
      if (!PQ.hasAppAccess()) {
        panel.replaceChildren(PQ.classAccessNotice("Enter your class code to check your tests."));
        return;
      }
      setBusy(true, "Loading test targets…");
      ed.clearMarks();
      con.clear();
      const code = codeOverride !== undefined ? codeOverride : ed.get();
      const isDemo = PQ.isTeacherDemo();
      let harness, runRes, graded;
      try {
        harness = await PQCloud.getActivityTestHarness(itemId);
        if (destroyed) return;
        if (!harness || !harness.ok || !Array.isArray(harness.cases) || !harness.cases.length) {
          if (harness && harness.code === "CLASS_REQUIRED") {
            PQ.handleGradingError(harness, panel);
            setBusy(false);
            return;
          }
          throw new Error((harness && harness.error) || "Test targets are not configured for this item.");
        }
        const reqAsserts = Math.max(1, Number(harness.min_asserts || minAsserts) || 1);
        setBusy(true, "Running your tests against reference & hidden bugs…");
        runRes = await Py.runWriteTests({
          code,
          cases: harness.cases,
          min_asserts: reqAsserts,
          files: harness.files || opt.files,
          budget: opt.budget
        });
        if (destroyed) return;
        if (runRes && runRes.cancelled) {
          con.sys("Stopped by user. Python is restarting cleanly…");
          setBusy(false, "Stopped");
          return;
        }
        const assertCount = Number(runRes.assert_count) || 0;
        if (runRes.syntax_error) {
          con.error(runRes.syntax_error);
          if (runRes.syntax_error.line) ed.mark(runRes.syntax_error.line);
        } else {
          const refLocal = (runRes.results || []).find((r) => r.role === "reference");
          if (refLocal && refLocal.error) {
            con.error(refLocal.error);
            if (refLocal.error.line) ed.mark(refLocal.error.line);
          } else if (refLocal && refLocal.shown) {
            con.sys(refLocal.shown);
          } else {
            con.sys("Ran " + assertCount + " assert statement(s) against " + harness.cases.length + " target(s).");
          }
        }
        const subPayload = (runRes.results || []).map((r) => {
          const row = {
            idx: r.idx,
            id: r.id,
            val: r.verdict,
            verdict: r.verdict,
            assert_count: assertCount,
            val_json: assertCount,
            val_type: "write_tests"
          };
          if (r.err) row.err = r.err;
          return row;
        });
        setBusy(true, "Verifying coverage on server…");
        graded = await PQCloud.gradeCodeSubmission(itemId, subPayload, runRes.ops || 0, { demo: isDemo });
        if (destroyed) return;
        if (!graded || !graded.ok) {
          if (graded && graded.code === "CLASS_REQUIRED") {
            PQ.handleGradingError(graded, panel);
            setBusy(false);
            return;
          }
          throw new Error((graded && graded.error) || "Server grading failed.");
        }

        tries++;
        const localById = new Map((runRes.results || []).map((r) => [r.id || String(r.idx), r]));
        const combined = (graded.results || []).map((gr) => {
          const loc = localById.get(gr.id || String(gr.idx)) || {};
          return {
            ...gr,
            detail: gr.ok ? (loc.detail || gr.message) : (gr.message || loc.detail),
            error: loc.error || null
          };
        });
        renderBoard(combined, assertCount, reqAsserts);

        let firstErrType = null;
        for (const r of combined) {
          if (r.ok) continue;
          note(r.mis);
          if (r.error && !firstErrType) firstErrType = r.error.type;
        }
        const passed = !!graded.all_passed;
        coach.notifyAttempt({
          ok: passed,
          errorType: passed ? null : (firstErrType || "untested_edge"),
          detail: passed ? "" : (graded.passed + " of " + graded.total + " targets matched")
        });
        setBusy(false, passed ? "All targets matched." : graded.passed + " of " + graded.total + " targets matched.");

        const elapsedSec = (performance.now() - startedAt) / 1000;
        const itemMetaObj = {
          id: itemId,
          kind,
          type: kind,
          week: opt.week || opt.w,
          topicId: opt.topicId,
          diff: opt.diff || 1,
          skills: opt.skills || [],
          title: opt.title
        };
        if (!isDemo && !passed) {
          St.recordLearningOutcome(itemMetaObj, {
            solved: false,
            attempts: tries,
            hintsUsed,
            errorType: firstErrType || "untested_edge"
          });
        }
        prereqReview.refresh();

        const resCompat = {
          results: combined,
          passed: graded.passed,
          total: graded.total,
          ops: runRes.ops || 0,
          first_solve: !!graded.first_solve,
          demo: isDemo
        };
        if (isDemo) {
          if (opt.onSubmit) {
            await opt.onSubmit({ res: resCompat, passed, tries, hints: hintsUsed, code, mystery: 0, demo: true, elapsedSec }, api);
          }
          if (!panel.childNodes.length) {
            panel.replaceChildren(PQ.demoNotice("Teaching demo: " + graded.passed + " of " + graded.total + " targets matched. No XP or progress was changed."));
          }
        } else if (opt.onSubmit) {
          await opt.onSubmit({ res: resCompat, passed, tries, hints: hintsUsed, code, mystery: 0, demo: false, elapsedSec }, api);
        }

        if (nextActHandle && nextActHandle.destroy) { nextActHandle.destroy(); nextActHandle = null; }
        nextActionsHost.textContent = "";
        const alreadyHasNext = Boolean(
          panel.querySelector(".pq-fe-next-actions") ||
          (el.parentElement && el.parentElement.querySelector(".pq-fe-next-actions"))
        );
        if (!opt.disableNextActions && !alreadyHasNext && globalThis.PQFinalExam && typeof PQFinalExam.renderNextActions === "function") {
          nextActHandle = PQFinalExam.renderNextActions(nextActionsHost, {
            item: itemMetaObj,
            correct: passed,
            lastError: passed ? null : (firstErrType || "untested_edge"),
            state: S,
            onOpenItem: PQ.openItemRoute,
            onLaunchPractice: PQ.launchPracticeRoute,
            onOpenCoach: () => coach.openTopic && coach.openTopic(opt.topicId || (opt.skills && opt.skills[0]))
          });
        }
      } catch (e) {
        if (destroyed) return;
        PQ.handleGradingError(e, panel, "Tests could not be graded right now. Your code is still safe in the editor.");
        setBusy(false);
      }
    }

    checkBtn.addEventListener("click", () => checkTests());
    ed.ta.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        checkTests();
      }
    });

    const contractBox = (opt.signature || (Array.isArray(opt.contract) && opt.contract.length))
      ? h("div.card.flat.stack.pq-wt-contract",
          h("div.eyebrow", "Function Contract"),
          opt.signature ? PQ.CodeView(opt.signature).el : null,
          Array.isArray(opt.contract) && opt.contract.length
            ? h("ul.pq-teacher-list", opt.contract.map((c) => h("li", String(c))))
            : null,
          h("div.small.dim", "Write at least " + minAsserts + " assert statement" + (minAsserts === 1 ? "" : "s") + " calling the function directly.")
        )
      : null;

    const brief = h("div.brief",
      h("div.row", opt.eyebrow ? h("div.eyebrow.grow", opt.eyebrow) : null, practiceBadge),
      h("h1", opt.title || "Write the Tests"),
      opt.story ? h("p.story", PQ.rich(opt.story)) : null,
      taskText ? PQ.md(taskText) : null,
      contractBox,
      opt.briefExtra || null,
      coachHost,
      teacherHost
    );

    const work = h("div.work",
      ed.el,
      h("div.toolbar", checkBtn, stopBtn, resetBtn, status),
      boardHost,
      con.el,
      prereqReviewHost,
      panel,
      nextActionsHost
    );
    const el = h("div.bench", brief, work);

    const teacherBar = globalThis.PQTeacher && PQTeacher.mountBar
      ? PQTeacher.mountBar(teacherHost, {
          itemId,
          kind,
          title: opt.title,
          prompt: taskText || opt.story || "",
          starterCode: starterText,
          getEditorCode: () => ed.get(),
          onUseSolution: (sol) => { ed.set(sol); },
          onRunSolution: async (sol) => checkTests(sol),
          onResetDemo: () => {
            ed.set(starterText);
            ed.clearMarks();
            con.clear();
            con.sys("Write Python assert statements above, then click Run & Check.");
            renderBoard(null, 0, minAsserts);
            panel.textContent = "";
            nextActionsHost.textContent = "";
            if (nextActHandle && nextActHandle.destroy) { nextActHandle.destroy(); nextActHandle = null; }
            coach.reset();
          },
          projectRoot: el
        })
      : { destroy: () => {} };

    setBusy(false);
    const api = {
      el, ed, con, panel, brief, work,
      tries: () => tries,
      hints: () => hintsUsed,
      isDestroyed: () => destroyed,
      markCompleted: syncPracticeBadge,
      destroy: () => {
        destroyed = true;
        if (busy) Py.cancel();
        offPy();
        clearTimeout(ed._t);
        if (ed.destroy) ed.destroy();
        if (nextActHandle && nextActHandle.destroy) nextActHandle.destroy();
        prereqReview.destroy();
        coach.destroy();
        teacherBar.destroy();
      }
    };
    return api;
  };

  // Protected multiple-choice question. ZERO client-side options[0] knowledge!
  // Uses PQDeck.shuffleOptions, Predict-Run-Compare (RUN IT), and PQFinalExam.renderNextActions.
  PQ.Quiz = ({ item: rawItem, onAnswer, seed = 0, timeLimit = 0, big = false, reveal = true, mode = "quiz", disableNextActions = false }) => {
    const item = PQ.normalizeItem(rawItem || {});
    const shuf = globalThis.PQDeck && typeof PQDeck.shuffleOptions === "function"
      ? PQDeck.shuffleOptions(item.options || [], item.id + ":" + seed)
      : null;
    const order = shuf ? shuf.map : C.rng(C.hash(item.id) + seed * 101).shuffle((item.options || []).map((_, i) => i));
    const textual = item.kind === "detective" || item.kind === "concept" || item.kind === "explain" || (item.kind !== "predict" && (item.options || []).some((o) => o.length > 22));
    const started = performance.now();
    let answered = false, hintsUsed = 0, timer = null, tp = null, nextActHandle = null;
    if (item && item.id && mode !== "class-battle" && mode !== "race" && mode !== "det" && mode !== "drill") {
      if (mode === "daily") {
        St.beginAttempt("daily:" + PQ.utcDayKey(), "daily_bite", item.id).catch(() => {});
      } else {
        St.beginAttempt(item.id, "quiz", seed != null ? String(seed) : null).catch(() => {});
        St.trackReviewActivity(item, { completed: false });
      }
    }
    const after = h("div.stack");
    const prereqReviewHost = h("div.stack");
    const runCompareHost = h("div.stack");
    const traceHost = h("div.stack");
    const nextActionsHost = h("div.stack");
    const coachHost = h("div.stack");
    const teacherHost = h("div.stack");
    const prereqReview = PQ.mountPrereqReviewCard(prereqReviewHost, item);
    const quizCode = item.code !== undefined ? item.code : (item.starter_code || "");
    const quizQ = item.q || item.prompt || "";
    const quizKind = item.kind || item.activity_type || "predict";
    const view = quizCode ? PQ.CodeView(quizCode) : null;
    const labelOf = quizKind === "exception"
      ? (o) => (/Error$/.test(o) ? "It stops with " + o : /^(It|Nothing)/.test(o) ? o : "It prints " + o)
      : (o) => o;

    const marks = [];
    const btns = order.map((oi, k) => {
      const m = h("span.opt-mark.hide", { "aria-hidden": "true" });
      marks.push(m);
      return h("button.opt" + (textual ? ".text" : ""), {
        type: "button",
        onclick: () => choose(oi, k)
      }, h("kbd", "ABCD"[k]), h("span", labelOf(item.options[oi])), m);
    });
    const bar = timeLimit ? h("div.timer", { role: "progressbar", "aria-label": "Time remaining", "aria-valuemin": "0", "aria-valuemax": "100", "aria-valuenow": "100" }, h("i")) : null;

    const coach = globalThis.PQCoach && PQCoach.mount
      ? PQCoach.mount(coachHost, {
          itemId: item.id,
          kind: "quiz",
          week: item.week || item.w,
          topicId: item.topicId,
          skills: item.skills || [],
          hints: item.hints || [],
          prompt: quizQ,
          starterCode: quizCode,
          state: St.s,
          onHintUsed: () => { hintsUsed++; }
        })
      : { notifyAttempt: () => {}, openTopic: () => {}, reset: () => {}, destroy: () => {} };

    function buildTraceSpec(explicitCode) {
      if (explicitCode) return { code: explicitCode, offset: 0, stdin: item.stdin, files: item.files };
      if (item.demo) {
        const pre = item.demo.pre || "";
        const post = item.demo.post || "";
        const offset = pre ? pre.replace(/\n$/, "").split("\n").length : 0;
        return { code: pre + item.code + (item.code.endsWith("\n") ? "" : "\n") + post, offset, stdin: item.stdin, files: item.files };
      }
      return { code: item.code || "", offset: 0, stdin: item.stdin, files: item.files };
    }

    let busyTrace = false, destroyed = false;

    async function openLiveTrace(explicitCode) {
      if (destroyed) return false;
      if (busyTrace) return { skipped: true, reason: "busy" };
      if (!explicitCode && !item.code) return false;
      busyTrace = true;
      traceHost.replaceChildren(h("div.small.dim", "Running live step-through trace in Python…"));
      try {
        if (Py.status !== "ready") await Py.ensure();
        if (destroyed) return false;
        const spec = buildTraceSpec(explicitCode);
        const r = await Py.run({ code: spec.code, stdin: spec.stdin, files: spec.files, trace: true });
        if (destroyed) return false;
        if (tp) { tp.destroy(); tp = null; }
        if (r && r.cancelled) {
          traceHost.replaceChildren(h("div.note", "Stopped by user. Python is restarting cleanly…"));
          return false;
        }
        tp = PQ.TracePlayer({ code: spec.code, steps: r.steps || [], err: r.error, offset: 0, truncated: r.truncated });
        traceHost.replaceChildren(h("div.card.stack", h("div.eyebrow", "Live step-through"), tp.el));
        return true;
      } catch (e) {
        if (!destroyed) traceHost.replaceChildren(h("div.note.warn", "Step-through requires Python runtime: " + e.message));
        return false;
      } finally {
        busyTrace = false;
      }
    }

    async function runAndCompare(predictedRaw, explanation) {
      if (destroyed || busyTrace || !item.code) return;
      busyTrace = true;
      runCompareHost.replaceChildren(h("div.small.dim", "Running this exact snippet in Python 3.12…"));
      try {
        if (Py.status !== "ready") await Py.ensure();
        if (destroyed) return;
        const spec = buildTraceSpec();
        const r = await Py.run({ code: spec.code, stdin: spec.stdin, files: spec.files, plots: true });
        if (destroyed) return;
        if (r && r.cancelled) {
          runCompareHost.replaceChildren(h("div.note", "Stopped by user. Python is restarting cleanly…"));
          return;
        }
        const actualText = r.error
          ? (r.error.type + (r.error.msg ? ": " + r.error.msg : ""))
          : ((r.stdout || r.shown || "").replace(/\n$/, "") || "(nothing printed)");
        const predNorm = String(predictedRaw == null ? "" : predictedRaw).trim();
        const actCompare = r.error ? r.error.type : String(r.stdout || r.shown || "").trim();
        const matched = predNorm === actCompare || predNorm === actualText.trim();
        const plotEl = h("div.pq-plot-wrap.hide");
        if (r.plots && r.plots.length) renderPlots(plotEl, r.plots);

        runCompareHost.replaceChildren(
          h("div.card.stack.pq-prc-card", { role: "region", "aria-label": "Predict, Run, Compare result" },
            h("div.row",
              h("div.eyebrow.grow", "Predict → Run → Compare"),
              h("span.pill." + (matched ? "ok" : "warn"), matched ? "✓ Matches your prediction" : "≠ Different from your prediction")
            ),
            h("div.pq-prc-grid",
              h("div.pq-prc-col",
                h("div.eyebrow", "Your prediction"),
                h("pre.console", labelOf(predictedRaw))
              ),
              h("div.pq-prc-col",
                h("div.eyebrow", "Actual Python output"),
                h("pre.console", r.error ? h("span.err", actualText) : actualText)
              )
            ),
            plotEl,
            explanation ? h("div.small.dim", h("strong", "Why: "), explanation) : null
          )
        );
      } catch (e) {
        if (!destroyed) runCompareHost.replaceChildren(h("div.note.warn", "Live Python run unavailable right now: " + ((e && e.message) || e)));
      } finally {
        busyTrace = false;
      }
    }

    async function choose(oi, btnIdx) {
      if (answered) return;
      if (oi === -1) {
        answered = true;
        clearInterval(timer);
        document.removeEventListener("keydown", onKey);
        btns.forEach((b) => (b.disabled = true));
        if (reveal) after.replaceChildren(h("div.note.bad", h("b", "Time is up. "), "Review the code and try again when ready."));
        if (onAnswer) onAnswer({ correct: false, choice: -1, ms: performance.now() - started, timedOut: true, misconception: null, firstSolve: false, hintsUsed, demo: PQ.isTeacherDemo() });
        return;
      }
      if (!PQ.hasAppAccess()) {
        after.replaceChildren(PQ.classAccessNotice("Enter your class code to submit quiz answers."));
        return;
      }

      answered = true;
      clearInterval(timer);
      document.removeEventListener("keydown", onKey);
      btns.forEach((b) => (b.disabled = true));
      after.replaceChildren(h("div.small.dim", "Checking answer…"));

      let graded;
      try {
        graded = await PQCloud.gradeQuizAnswer(item.id, item.options[oi], { mode, demo: PQ.isTeacherDemo() });
        if (destroyed) return;
        if (!graded || !graded.ok) {
          if (graded && graded.code === "CLASS_REQUIRED") {
            answered = false;
            btns.forEach((b) => (b.disabled = false));
            document.addEventListener("keydown", onKey);
            PQ.handleGradingError(graded, after);
            return;
          }
          throw new Error((graded && graded.error) || "Could not grade answer.");
        }
      } catch (e) {
        answered = false;
        btns.forEach((b) => (b.disabled = false));
        document.addEventListener("keydown", onKey);
        PQ.handleGradingError(e, after, "Could not verify answer right now.");
        return;
      }

      const correct = !!graded.correct;
      const k = btnIdx !== undefined ? btnIdx : order.indexOf(oi);
      if (reveal && k >= 0 && btns[k]) {
        btns[k].classList.add(correct ? "right" : "wrong");
        marks[k].textContent = correct ? "✓ Correct" : "✗ Incorrect";
        marks[k].classList.remove("hide");
      } else if (!reveal && k >= 0 && btns[k]) {
        marks[k].textContent = "Selected";
        marks[k].classList.remove("hide");
      }

      coach.notifyAttempt({ ok: correct, errorType: correct ? null : "wrong_choice" });

      if (reveal) {
        after.textContent = "";
        runCompareHost.textContent = "";
        const canRunPredict = !!(item.code && (item.kind === "predict" || item.kind === "exception" || item.kind === "trace"));
        const actionRow = h("div.row");

        if (correct) {
          after.append(h("div.note.ok", h("b", "Correct. "), graded.explanation || ""));
          if (PQ.isTeacherDemo()) after.append(PQ.demoNotice("Teaching demo: no XP or attempt was recorded."));
        } else {
          const misObj = graded.misconception && C.mis[graded.misconception];
          after.append(h("div.note.bad", h("b", "Not this time. "), "Check the values line by line, run it in Python, or open WHY? below."));
          if (misObj) after.append(h("div.note.warn", h("b", misObj.name + ": "), misObj.fix));
          if (PQ.isTeacherDemo()) after.append(PQ.demoNotice("Teaching demo: no attempt was recorded."));
        }

        if (canRunPredict) {
          actionRow.append(h("button.btn.blue.sm", {
            type: "button",
            onclick: () => runAndCompare(item.options[oi], correct ? (graded.explanation || "") : "")
          }, "RUN IT"));
        }
        if (item.code) {
          const stepTraceBtn = h("button.btn.plain.sm", { type: "button", onclick: () => openLiveTrace() }, "Step through");
          try {
            if (globalThis.PQHelp && typeof PQHelp.attachOneTimeTip === "function") {
              PQHelp.attachOneTimeTip(stepTraceBtn, "step");
            }
          } catch {}
          actionRow.append(stepTraceBtn);
        }
        if (actionRow.childNodes.length) {
          after.append(actionRow, runCompareHost, traceHost);
        }

        if (!disableNextActions && globalThis.PQFinalExam && typeof PQFinalExam.renderNextActions === "function") {
          if (nextActHandle && nextActHandle.destroy) nextActHandle.destroy();
          nextActHandle = PQFinalExam.renderNextActions(nextActionsHost, {
            item,
            correct,
            lastError: correct ? null : "wrong_choice",
            misconception: graded.misconception || null,
            state: St.s,
            onOpenItem: PQ.openItemRoute,
            onLaunchPractice: PQ.launchPracticeRoute,
            onOpenCoach: () => coach.openTopic && coach.openTopic(item.topicId || (item.skills && item.skills[0]))
          });
          after.append(nextActionsHost);
        }
      } else {
        after.textContent = "";
      }

      if (onAnswer) {
        await onAnswer({
          correct,
          choice: oi,
          ms: performance.now() - started,
          timedOut: false,
          misconception: graded.misconception || null,
          firstSolve: !!graded.first_solve,
          hintsUsed,
          demo: PQ.isTeacherDemo()
        });
      }
      prereqReview.refresh();
    }

    const onKey = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target;
      if (t && (/^(INPUT|TEXTAREA|SELECT|BUTTON|A)$/.test(t.tagName) || t.isContentEditable)) return;
      const k = "abcd".indexOf(e.key.toLowerCase());
      const n = k >= 0 ? k : "1234".indexOf(e.key);
      if (n >= 0 && n < order.length) choose(order[n], n);
    };
    document.addEventListener("keydown", onKey);

    if (timeLimit) {
      timer = setInterval(() => {
        const left = 1 - (performance.now() - started) / (timeLimit * 1000);
        const pct = Math.max(0, left) * 100;
        bar.firstChild.style.width = pct + "%";
        bar.setAttribute("aria-valuenow", String(Math.round(pct)));
        bar.classList.toggle("low", left < 0.25);
        if (left <= 0) choose(-1);
      }, 100);
    }

    const question = item.q || (item.kind === "predict" ? "What does this program print?" : "What happens when this runs?");
    const el = h("div.stack", bar, h(big ? "h2" : "h3", PQ.rich(question)), view ? view.el : null, h("div.opts", btns), prereqReviewHost, coachHost, teacherHost, after);

    const teacherBar = globalThis.PQTeacher && PQTeacher.mountBar
      ? PQTeacher.mountBar(teacherHost, {
          itemId: item.id,
          kind: "quiz",
          title: question,
          prompt: item.code || item.q || "",
          hasRunnableCode: !!item.code,
          onRevealHighlight: (key, shown) => {
            const ans = key && (key.correct_option || key.answer);
            btns.forEach((b, k) => {
              const isAns = ans && item.options[order[k]] === ans;
              if (shown && isAns) {
                b.classList.add("right");
                marks[k].textContent = "✓ Answer";
                marks[k].classList.remove("hide");
              } else if (!answered) {
                b.classList.remove("right", "wrong");
                marks[k].classList.add("hide");
              }
            });
          },
          onStepThrough: item.code ? async (code) => {
            after.append(traceHost);
            return openLiveTrace(code);
          } : undefined,
          onResetDemo: () => {
            answered = false;
            btns.forEach((b, k) => { b.disabled = false; b.classList.remove("right", "wrong"); marks[k].classList.add("hide"); });
            after.textContent = "";
            runCompareHost.textContent = "";
            traceHost.textContent = "";
            nextActionsHost.textContent = "";
            if (tp) { tp.destroy(); tp = null; }
            if (nextActHandle && nextActHandle.destroy) { nextActHandle.destroy(); nextActHandle = null; }
            coach.reset();
          },
          projectRoot: el
        })
      : { destroy: () => {} };

    const api = {
      el,
      destroy: () => {
        destroyed = true;
        if (busyTrace) Py.cancel();
        clearInterval(timer);
        document.removeEventListener("keydown", onKey);
        if (tp) tp.destroy();
        if (nextActHandle && nextActHandle.destroy) nextActHandle.destroy();
        prereqReview.destroy();
        coach.destroy();
        teacherBar.destroy();
      }
    };
    return api;
  };

  PQ.isReviewMode = () => !!(St && typeof St.isActiveReviewCourse === "function" && St.isActiveReviewCourse());

  PQ.renderReturnAfterSolve = () => {
    if (!PQ.isReviewMode()) return null;
    if (!globalThis.PQReviewBridge || typeof PQReviewBridge.getReturnContext !== "function") return null;
    const retCtx = PQReviewBridge.getReturnContext(PQ.getActiveCourseId());
    if (!retCtx || !retCtx.fromCourseId) return null;
    const fromShort = retCtx.fromCourseShortTitle || retCtx.fromCourseId.toUpperCase();
    const rawItemTitle = retCtx.fromItemTitle ? String(retCtx.fromItemTitle).trim() : "";
    const distinctTitle = rawItemTitle && rawItemTitle.toLowerCase() !== fromShort.toLowerCase() ? rawItemTitle : "";
    const labelTarget = fromShort + (distinctTitle ? (": " + distinctTitle) : "");
    return h("div.pq-review-return-solve", { data: { pqReturnAfterSolveBox: "true" } },
      h("button.btn.blue", {
        type: "button",
        data: { pqReturnAfterSolve: "true" },
        onclick: () => PQReviewBridge.returnToMainCourse(retCtx)
      }, "Ready to go back? Return to " + labelTarget)
    );
  };

  PQ.mountPrereqReviewCard = (host, item) => {
    if (!host || !item || typeof item !== "object") {
      return { refresh: () => {}, destroy: () => {} };
    }
    let destroyed = false;
    const paint = () => {
      if (destroyed || !host) return;
      if (PQ.isTeacherDemo() || PQ.isReviewMode()) {
        host.textContent = "";
        return;
      }
      if (!globalThis.PQReviewBridge || typeof PQReviewBridge.buildItemReviewSuggestions !== "function") {
        host.textContent = "";
        return;
      }
      const itemId = item.id || item.answerKeyId || item.draftKey;
      const fails = itemId && St && typeof St.getItemFailures === "function" ? St.getItemFailures(itemId) : 0;
      if (fails < 2) {
        host.textContent = "";
        return;
      }
      const suggestions = PQReviewBridge.buildItemReviewSuggestions(item, {
        state: St.s,
        returnHash: location.hash || "#home"
      });
      if (!suggestions.length) {
        const primerSugs = (PQ.getActiveCourseId() === "dsa" && typeof PQReviewBridge.buildClassesPrimerSuggestions === "function")
          ? PQReviewBridge.buildClassesPrimerSuggestions({ state: St.s, force: Array.isArray(item.skills) && item.skills.includes("classes_primer"), limit: 2 })
          : [];
        if (!primerSugs.length) {
          host.textContent = "";
          return;
        }
        host.replaceChildren(
          h("div.card.stack.pq-prereq-review-card", { role: "region", "aria-label": "Python Classes Primer review", data: { pqClassesPrimerReview: "true" } },
            h("div.row", { style: { gap: "8px" } },
              h("span.pill.blue", "Python Classes Primer"),
              h("strong", PQ.rich("Need a quick refresher on `self` and `__init__`?"))
            ),
            h("p.small.dim", "Review one quick Python Classes Primer item from Weeks 1–2, then return right here."),
            h("div.row", { style: { gap: "8px", flexWrap: "wrap" } },
              primerSugs.map((sug) =>
                h("button.btn.sm.blue", {
                  type: "button",
                  onclick: () => PQ.go(sug.route)
                }, "Review: " + sug.title)
              )
            )
          )
        );
        return;
      }
      const skillNames = [...new Set(suggestions.map((s) => s.skillLabel).filter(Boolean))];
      const courseShort = suggestions[0].reviewCourseShortTitle || String(suggestions[0].reviewCourseId || "").toUpperCase();
      host.replaceChildren(
        h("div.card.stack.pq-prereq-review-card", { role: "region", "aria-label": "Prerequisite review suggestion", data: { pqPrereqReview: "true" } },
          h("div.row", { style: { gap: "8px" } },
            h("span.pill.blue", courseShort + " Review"),
            h("strong", "Need a quick review first?")
          ),
          h("p.small.dim", "This item uses " + skillNames.join(" and ") + " from " + courseShort + ". Practice one quick problem there, then return right here."),
          h("div.row", { style: { gap: "8px", flexWrap: "wrap" } },
            suggestions.slice(0, 2).map((sug) =>
              h("button.btn.sm.blue", {
                type: "button",
                data: { pqJumpReview: sug.reviewCourseId + ":" + sug.itemId },
                onclick: () => PQReviewBridge.jumpToReviewSuggestion(sug)
              }, "Review " + sug.skillLabel + " in " + sug.reviewCourseShortTitle + " · " + sug.title)
            )
          )
        )
      );
    };
    const offPack = PQ.on("pack-loaded", paint);
    paint();
    return {
      refresh: paint,
      destroy: () => {
        destroyed = true;
        offPack();
        host.textContent = "";
      }
    };
  };

  PQ.clearPanel = ({ title = "Mission clear", stars, gain, xpLabel, practice = false, dmg, bossName, lines = [], actions = [] }) => {
    const returnSolveEl = PQ.renderReturnAfterSolve();
    const inReview = PQ.isReviewMode();
    return h("div.card.clear.pq-celebrate", { role: "status" },
      h("div.row",
        h("h2", title),
        practice && !PQ.isTeacherDemo() ? h("span.pill.pq-practice-badge", "COMPLETED · PRACTICE MODE") : null,
        stars ? PQ.stars(stars, 3, "lg") : null
      ),
      h("div.gain",
        xpLabel ? h("span", xpLabel)
          : gain > 0 ? h("span", "+" + gain + " XP")
          : h("span.dim", PQ.isTeacherDemo() ? "Teacher demo (0 XP)" : inReview ? "Review practice saved" : "+0 XP · Practice mode (already completed)"),
        dmg && !inReview ? h("span", "−" + PQ.fmtNum(dmg) + " HP " + bossName) : null
      ),
      lines.map((l) => (typeof l === "string" ? h("div", l) : l)),
      returnSolveEl,
      actions.length ? h("div.row", actions) : null
    );
  };

  // Follow-up explanation question (server-graded via gradeQuizAnswer, zero options[0] hardcoding).
  PQ.explainCard = (ex, id, skills = []) => {
    const itemId = id + ":why";
    const order = C.rng(C.hash(itemId)).shuffle(ex.options.map((_, i) => i));
    const out = h("div.stack");
    const coachHost = h("div.stack");
    const teacherHost = h("div.stack");
    const S = St.s;
    let answered = false;

    const marks = [];
    const btns = order.map((oi, k) => {
      const m = h("span.opt-mark.hide", { "aria-hidden": "true" });
      marks.push(m);
      return h("button.opt.text", {
        type: "button",
        onclick: async () => {
          if (answered) return;
          if (!PQ.hasAppAccess()) {
            out.replaceChildren(PQ.classAccessNotice("Enter your class code to check your explanation."));
            return;
          }
          answered = true;
          btns.forEach((b) => (b.disabled = true));
          try {
            const graded = await PQCloud.gradeQuizAnswer(itemId, ex.options[oi], { mode: "explain", demo: PQ.isTeacherDemo() });
            if (!graded || !graded.ok) {
              if (graded && graded.code === "CLASS_REQUIRED") {
                answered = false;
                btns.forEach((b) => (b.disabled = false));
                PQ.handleGradingError(graded, out);
                return;
              }
              throw new Error((graded && graded.error) || "Could not grade explanation.");
            }
            btns[k].classList.add(graded.correct ? "right" : "wrong");
            marks[k].textContent = graded.correct ? "✓ Correct" : "✗ Incorrect";
            marks[k].classList.remove("hide");
            if (graded.correct) {
              let gain = 0;
              let already = false;
              let offlineNote = null;
              if (!PQ.isTeacherDemo()) {
                const parentItem = St.itemById[id] || St.missionById[id] || null;
                const wk = parentItem ? (parentItem.week || parentItem.w || (St.worldOfMission[id] && St.worldOfMission[id].n) || 1) : 1;
                const claim = await St.claimReward({
                  activityId: itemId,
                  activityFamily: "explain",
                  rewardType: "explain_why",
                  week: wk,
                  topic: parentItem ? parentItem.topicId : null,
                  mode: "explain",
                  difficulty: 1
                });
                if (claim && claim.ok) {
                  S.done[itemId] = { t: (S.done[itemId] && S.done[itemId].t) || Date.now(), stars: 0, n: ((S.done[itemId] && S.done[itemId].n) || 0) + 1 };
                  St.save();
                }
                gain = claim && claim.awarded ? (claim.awarded_xp || 0) : 0;
                already = !!(claim && claim.already_claimed);
                if (claim && !claim.ok && claim.offline) offlineNote = claim.error;
              }
              out.replaceChildren(...[
                h("div.note.ok", h("b", "Exactly. " + (gain > 0 ? "+" + gain + " XP. " : already ? "+0 XP (already completed). " : "")), graded.explanation || ""),
                offlineNote ? h("div.note.warn.small", offlineNote) : null
              ].filter(Boolean));
              if (PQ.isTeacherDemo()) out.append(PQ.demoNotice("Teaching demo: no XP or progress recorded."));
            } else {
              out.replaceChildren(
                h("div.note.bad", h("b", "Not quite. "), "Think carefully about what Python actually evaluates here."),
                h("div", h("button.btn.plain.sm", {
                  type: "button",
                  onclick: () => {
                    answered = false;
                    btns.forEach((b, idx) => { b.disabled = false; b.classList.remove("right", "wrong"); marks[idx].classList.add("hide"); });
                    out.textContent = "";
                  }
                }, "Try again"))
              );
            }
          } catch (e) {
            answered = false;
            btns.forEach((b) => (b.disabled = false));
            PQ.handleGradingError(e, out, "Could not verify explanation right now.");
          }
        }
      }, h("span", ex.options[oi]), m);
    });

    const card = h("div.card.stack",
      h("div.eyebrow", "Explain your solution"),
      h("h3", ex.q),
      h("div.opts", { style: { gridTemplateColumns: "minmax(0, 1fr)" } }, btns),
      coachHost,
      teacherHost,
      out
    );

    if (globalThis.PQCoach && PQCoach.mount) {
      PQCoach.mount(coachHost, { itemId, kind: "explain", skills, prompt: ex.q });
    }
    if (globalThis.PQTeacher && PQTeacher.mountBar) {
      PQTeacher.mountBar(teacherHost, {
        itemId,
        kind: "explain",
        title: ex.q,
        onRevealHighlight: (key, shown) => {
          const ans = key && (key.correct_option || key.answer);
          btns.forEach((b, k) => {
            if (shown && ans && ex.options[order[k]] === ans) {
              b.classList.add("right");
              marks[k].textContent = "✓ Answer";
              marks[k].classList.remove("hide");
            } else if (!answered) {
              b.classList.remove("right", "wrong");
              marks[k].classList.add("hide");
            }
          });
        },
        onResetDemo: () => {
          answered = false;
          btns.forEach((b, k) => { b.disabled = false; b.classList.remove("right", "wrong"); marks[k].classList.add("hide"); });
          out.textContent = "";
        },
        projectRoot: card
      });
    }
    return card;
  };
})();

// Bug Hunt, CodeBots, and Guess the Code (Parsons).
(() => {
  const h = PQ.h, C = PQC, St = PQ.State, Py = PQ.Py;

  // ---------------------------------------------------------------- Bug Hunt
  PQ.BugGame = ({ bug: rawBug, onDone, seconds = 45, eyebrow = "Bug hunt" }) => {
    const bug = PQ.normalizeItem(rawBug || {});
    if (!bug.symptom) bug.symptom = "bug";
    const host = h("div.stack");
    let misses = 0, timer = null, task = null, found = false, destroyed = false, busyRun1 = false;
    let offPy1 = null, coach1 = null, teacher1 = null, tp1 = null, prereqReview1 = null;
    const t0 = performance.now();
    if (bug && bug.id) {
      St.beginAttempt(bug.id, "bug", null).catch(() => {});
      St.trackReviewActivity(bug, { completed: false });
    }

    function cleanupStage1() {
      clearInterval(timer); timer = null;
      if (busyRun1) { busyRun1 = false; Py.cancel(); }
      if (offPy1) { offPy1(); offPy1 = null; }
      if (coach1) { coach1.destroy(); coach1 = null; }
      if (teacher1) { teacher1.destroy(); teacher1 = null; }
      if (tp1) { tp1.destroy(); tp1 = null; }
      if (prereqReview1) { prereqReview1.destroy(); prereqReview1 = null; }
    }

    function stage1() {
      cleanupStage1();
      if (task) { task.destroy(); task = null; }
      misses = 0; found = false; busyRun1 = false;
      const triedLines = new Set();
      let busyPick = false;

      const con = PQ.Console();
      con.clear();
      con.sys("Press Run it to observe the bug in action.");
      const traceHost = h("div.stack");
      const prereqReviewHost1 = h("div.stack");
      prereqReview1 = PQ.mountPrereqReviewCard(prereqReviewHost1, bug);
      const coachHost = h("div.stack");
      const teacherHost = h("div.stack");
      const nextHost = h("div.row");
      const bar = h("div.timer", { role: "progressbar", "aria-label": "Practice pace timer", "aria-valuemin": "0", "aria-valuemax": "100", "aria-valuenow": "100" }, h("i"));
      const msg = h("div.note", { role: "status", "aria-live": "polite" }, "Select the line that causes the bug (use click or Arrow keys + Enter).");

      const demoIdx = typeof bug.demoTest === "number" ? bug.demoTest : 0;
      const demoTest = (bug.tests && bug.tests[demoIdx]) || (bug.tests && bug.tests[0]) || {};

      const runBtn = h("button.btn.plain.sm", {
        type: "button",
        onclick: async () => {
          if (busyRun1 || Py.status !== "ready" || destroyed) return;
          busyRun1 = true;
          syncPy1();
          con.clear();
          con.sys("Running…");
          try {
            const r = demoTest.expr
              ? await Py.run({ code: bug.code + "\nprint(repr(" + demoTest.expr + "))\n", files: bug.files })
              : await Py.run({ code: bug.code, stdin: demoTest.stdin, files: bug.files });
            if (destroyed) return;
            if (demoTest.expr && !r.error && !r.cancelled && Array.isArray(r.chunks)) {
              r.chunks = [{ kind: "echo", text: ">>> " + demoTest.expr + "\n" }, ...r.chunks];
            }
            con.result(r);
            if (!r.error && !r.cancelled && bug.symptom === "wrong output") {
              con.sys("No crash, but that result does not match what the program should produce.");
            }
          } catch (e) {
            if (destroyed) return;
            con.clear();
            con.sys("Python is not available: " + e.message);
          } finally {
            busyRun1 = false;
            syncPy1();
          }
        }
      }, "Run it");
      const stopBtn1 = h("button.btn.danger.sm", {
        type: "button",
        disabled: true,
        onclick: () => { if (busyRun1) Py.cancel(); }
      }, "Stop");
      const pyHint = h("span.small.dim");
      const syncPy1 = () => {
        if (destroyed) return;
        runBtn.disabled = busyRun1 || Py.status !== "ready";
        stopBtn1.disabled = !busyRun1;
        pyHint.textContent = busyRun1
          ? (Py.detail || "Running…")
          : Py.status === "ready" ? "" : Py.status === "error" ? "Python could not load." : (Py.detail || "Python is starting…");
      };
      offPy1 = PQ.on("py", syncPy1);
      syncPy1();

      const view = PQ.CodeView(bug.code, {
        label: "Buggy program lines",
        onPick: async (line) => {
          if (found || busyPick) return;
          if (triedLines.has(line)) {
            msg.className = "note warn";
            msg.textContent = "Line " + line + " was already checked. Inspect a different line.";
            return;
          }
          if (!PQ.hasAppAccess()) {
            nextHost.replaceChildren(PQ.classAccessNotice("Enter your class code to check buggy lines and continue to repair."));
            return;
          }
          busyPick = true;
          view.mark(line, "selected", "Checking…");
          try {
            const res = await PQCloud.gradeBugLine(bug.id, line, { demo: PQ.isTeacherDemo() });
            if (destroyed) return;
            if (!res || !res.ok) {
              view.clear("selected");
              if (res && res.code === "CLASS_REQUIRED") {
                PQ.handleGradingError(res, nextHost);
                return;
              }
              throw new Error((res && res.error) || "Could not check line.");
            }
            view.clear("selected");
            if (res.correct) {
              found = true;
              clearInterval(timer);
              view.clear("miss");
              const targets = Array.isArray(res.bug_lines) && res.bug_lines.length ? res.bug_lines : [line];
              view.markMany(targets, "good", "✓ Faulty line");
              msg.className = "note ok";
              msg.textContent = "Found it! Line " + line + " triggers the " + (res.error_type || bug.symptom) + ". Continue to Stage 2 to fix it.";
              coach1 && coach1.notifyAttempt({ ok: true });
              const goStage2 = h("button.btn", { type: "button", onclick: () => stage2() }, "Continue to Repair (Stage 2) →");
              nextHost.replaceChildren(goStage2);
              goStage2.focus();
            } else {
              triedLines.add(line);
              misses++;
              if (!PQ.isTeacherDemo()) St.recordItemFailure(bug.id);
              view.addMark(line, "miss", "Not this line");
              msg.className = "note warn";
              msg.textContent = "Line " + line + " is doing its job. Look closely at what causes the " + bug.symptom + ".";
              coach1 && coach1.notifyAttempt({ ok: false, errorType: "wrong_line", detail: "Line " + line + " was not the faulty line." });
              if (prereqReview1) prereqReview1.refresh();
              if (misses >= 3) {
                nextHost.replaceChildren(h("button.btn.plain", { type: "button", onclick: () => stage2() }, "Skip to Repair (Stage 2) →"));
              }
            }
          } catch (e) {
            view.clear("selected");
            PQ.handleGradingError(e, nextHost, "Could not check line right now.");
          } finally {
            busyPick = false;
          }
        }
      });

      timer = setInterval(() => {
        const left = 1 - (performance.now() - t0) / (seconds * 1000);
        const pct = Math.max(0, left) * 100;
        bar.firstChild.style.width = pct + "%";
        bar.setAttribute("aria-valuenow", String(Math.round(pct)));
        bar.classList.toggle("low", left < 0.25);
        if (left <= 0) {
          clearInterval(timer);
          if (!found) {
            msg.className = "note";
            msg.textContent = "Take your time and inspect each line carefully — accuracy matters more than speed.";
          }
        }
      }, 100);

      coach1 = globalThis.PQCoach && PQCoach.mount
        ? PQCoach.mount(coachHost, {
            itemId: bug.id,
            kind: "bug",
            week: bug.week || bug.w,
            topicId: bug.topicId,
            skills: bug.skills || [],
            hints: bug.hints || [],
            prompt: (bug.story || "") + " Symptom: " + bug.symptom,
            starterCode: bug.code,
            state: St.s
          })
        : null;

      let bugTip = null;
      try {
        if (globalThis.PQHelp && typeof PQHelp.mountContextTip === "function") {
          bugTip = PQHelp.mountContextTip("bughunt");
        }
      } catch {}

      const bugSolved = !PQ.isTeacherDemo() && !!(St.s.done[bug.id] || St.isClaimed(bug.id, "first_solve", 1, "bug"));
      const stage1El = h("div.bench.one", h("div.stack",
        h("div.row", h("div.eyebrow.grow", eyebrow + " · stage 1 of 2"), bugSolved ? h("span.pill.pq-practice-badge", "COMPLETED · PRACTICE MODE") : null),
        h("h1", bug.title),
        h("p.story", PQ.rich(bug.story)),
        bugTip,
        h("div.row", h("span.pill.bad", "Symptom: " + bug.symptom), h("span.small.dim", "Select the faulty line (take your time — no speed penalty).")),
        bar,
        view.el,
        msg,
        prereqReviewHost1,
        nextHost,
        h("div.row", runBtn, stopBtn1, pyHint),
        con.el,
        traceHost,
        coachHost,
        teacherHost
      ));

      teacher1 = globalThis.PQTeacher && PQTeacher.mountBar
        ? PQTeacher.mountBar(teacherHost, {
            itemId: bug.id,
            kind: "bug",
            title: bug.title,
            prompt: bug.story,
            starterCode: bug.code,
            onRevealHighlight: (key, shown) => {
              if (shown && key && Array.isArray(key.bug_lines)) {
                view.markMany(key.bug_lines, "bug-reveal", "Faulty line");
              } else {
                view.clear("bug-reveal");
              }
            },
            onUseSolution: (sol) => { stage2(sol); },
            onRunSolution: async (sol) => {
              if (busyRun1) return { skipped: true, reason: "busy" };
              if (destroyed) return false;
              if (Py.status !== "ready") {
                con.clear();
                con.sys("Loading Python runtime…");
                try { await Py.ensure(); } catch (e) { con.sys("Python is not available: " + e.message); return false; }
              }
              if (destroyed) return false;
              busyRun1 = true;
              syncPy1();
              con.clear();
              con.sys("Running corrected demo solution…");
              try {
                const r = demoTest.expr
                  ? await Py.run({ code: sol + "\nprint(repr(" + demoTest.expr + "))\n", files: bug.files })
                  : await Py.run({ code: sol, stdin: demoTest.stdin, files: bug.files });
                if (destroyed) return false;
                if (demoTest.expr && !r.error && !r.cancelled && Array.isArray(r.chunks)) {
                  r.chunks = [{ kind: "echo", text: ">>> " + demoTest.expr + "\n" }, ...r.chunks];
                }
                con.result(r);
                return true;
              } catch (e) {
                if (!destroyed) { con.clear(); con.sys("Python is not available: " + e.message); }
                return false;
              } finally {
                busyRun1 = false;
                syncPy1();
              }
            },
            onStepThrough: async (sol) => {
              if (busyRun1) return { skipped: true, reason: "busy" };
              if (destroyed) return false;
              if (Py.status !== "ready") {
                try { await Py.ensure(); } catch (e) { con.clear(); con.sys("Python is not available: " + e.message); return false; }
              }
              if (destroyed) return false;
              busyRun1 = true;
              syncPy1();
              try {
                const baseCode = sol || bug.code;
                const codeToTrace = demoTest.expr ? baseCode + "\nprint(repr(" + demoTest.expr + "))\n" : baseCode;
                const r = await Py.run({ code: codeToTrace, stdin: demoTest.expr ? undefined : demoTest.stdin, files: bug.files, trace: true });
                if (destroyed) return false;
                if (tp1) { tp1.destroy(); tp1 = null; }
                if (r && r.cancelled) {
                  con.result(r);
                  traceHost.textContent = "";
                  return false;
                }
                tp1 = PQ.TracePlayer({ code: codeToTrace, steps: r.steps || [], err: r.error, truncated: r.truncated });
                traceHost.replaceChildren(h("div.card.stack", h("div.eyebrow", "Step through"), tp1.el));
                return true;
              } catch (e) {
                if (!destroyed) { con.clear(); con.sys("Step through unavailable: " + e.message); }
                return false;
              } finally {
                busyRun1 = false;
                syncPy1();
              }
            },
            onResetDemo: () => stage1(),
            projectRoot: stage1El
          })
        : null;

      host.replaceChildren(stage1El);
    }

    function stage2(prefillCode) {
      cleanupStage1();
      const firstT = (bug.tests && bug.tests[0]) || {};
      task = PQ.CodeTask({
        eyebrow: eyebrow + " · stage 2 of 2",
        title: bug.title,
        story: bug.story + " Repair the program so every test passes.",
        kind: "bug",
        week: bug.week || bug.w,
        topicId: bug.topicId,
        diff: bug.diff || 1,
        cognitive: bug.cognitive,
        mode: bug.mode || (firstT.expr ? "function" : "program"),
        starter: bug.code,
        initialCode: prefillCode || bug.code,
        tests: bug.tests,
        files: bug.files,
        skills: bug.skills,
        prerequisites: bug.prerequisites || bug.prereqs || [],
        review_prerequisites: bug.review_prerequisites || [],
        answerKeyId: bug.id,
        hints: (Array.isArray(bug.hints) && bug.hints.length) ? bug.hints : [
          "Focus on the reported symptom (" + bug.symptom + ") and trace a small concrete input line by line.",
          "Make the smallest targeted fix on the faulty line, then verify both normal and boundary cases."
        ],
        minLines: 8,
        onSubmit: async ({ passed, tries, hints, demo, elapsedSec }, api) => {
          if (!passed) return;
          if (demo || PQ.isTeacherDemo()) {
            api.panel.replaceChildren(PQ.demoNotice("Teaching demo: the repaired program passes all tests. No XP, stars, or progress was changed."));
            return;
          }
          const stars = misses === 0 && tries === 1 ? 3 : misses <= 1 ? 2 : 1;
          const S = St.s;
          const wk = bug.week || bug.w || 1;
          const firstTime = !S.done[bug.id] && !St.isClaimed(bug.id, "first_solve", 1, "bug");
          St.recordLearningOutcome(
            { ...bug, kind: "bug" },
            { solved: true, attempts: tries + misses, hintsUsed: hints || 0, firstSolve: firstTime, elapsedSec, doneKey: bug.id }
          );
          if (globalThis.PQDeck) PQDeck.recordSeen("bughunt", bug.id);
          St.skill(bug.skills, stars === 3 ? 1 : stars === 2 ? 0.75 : 0.5);
          if (firstTime) { St.rollWeek(); S.week.bugs++; }
          const claim1 = await St.claimReward({
            activityId: bug.id,
            activityFamily: "bug",
            rewardType: "first_solve",
            week: wk,
            topic: bug.topicId,
            mode: "bughunt",
            difficulty: bug.diff || 1,
            metadata: { tries, misses, hints: hints || 0 }
          });
          let claim2 = null;
          if (claim1 && claim1.ok && (hints || 0) === 0 && !St.isClaimed(bug.id, "first_no_hint", 1, "bug")) {
            claim2 = await St.claimReward({
              activityId: bug.id,
              activityFamily: "bug",
              rewardType: "first_no_hint",
              week: wk,
              topic: bug.topicId,
              mode: "bughunt",
              difficulty: bug.diff || 1,
              metadata: { tries, misses }
            });
          }
          if (destroyed) return;
          const gain = (claim1 && claim1.awarded ? claim1.awarded_xp : 0) + (claim2 && claim2.awarded ? claim2.awarded_xp : 0);
          if (claim1 && claim1.ok) {
            St.complete(bug.id, { stars, hints: hints || 0, tries, rewardGain: gain });
            if (api.markCompleted) api.markCompleted();
          }
          const world = (C.worlds || []).find((w) => w.n === wk);
          const dmg = firstTime && claim1 && claim1.ok ? St.missionDamage(world ? world.id : ("w" + wk), { hints: hints || 0, firstTry: tries === 1 && misses === 0 }) : 0;
          const boss = world && (C.bosses || []).find((b) => b.id === world.boss);
          const xpParts = [];
          if (claim1 && claim1.awarded && claim1.awarded_xp > 0) xpParts.push("+" + claim1.awarded_xp + " first solve");
          if (claim2 && claim2.awarded && claim2.awarded_xp > 0) xpParts.push("+" + claim2.awarded_xp + " hint-free");
          api.panel.replaceChildren(...[
            PQ.clearPanel({
              title: "Bug squashed",
              stars,
              gain,
              practice: !firstTime && gain === 0,
              xpLabel: gain > 0 ? ("+" + gain + " XP" + (xpParts.length > 1 ? " (" + xpParts.join(", ") + ")" : "")) : undefined,
              dmg,
              bossName: boss ? boss.name : "",
              actions: onDone ? onDone({ stars, gain }) : []
            }),
            claim1 && !claim1.ok && claim1.offline ? h("div.note.warn.small", claim1.error) : null
          ].filter(Boolean));
          api.panel.scrollIntoView({ block: "nearest", behavior: "smooth" });
        }
      });
      host.replaceChildren(task.el);
    }

    stage1();
    return {
      el: host,
      destroy: () => {
        destroyed = true;
        cleanupStage1();
        if (task) task.destroy();
      }
    };
  };

  // ---------------------------------------------------------------- CodeBots
  const TILE = 12;
  const css = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  PQ.BotView = (map, swap) => {
    const rows = map.grid.length, cols = map.grid[0].length;
    const k = Math.max(2, Math.min(5, Math.floor(600 / (cols * TILE))));
    const cv = h("canvas.botcanvas", { width: cols * TILE * k, height: rows * TILE * k, role: "img", "aria-label": "CodeBot map, " + cols + " by " + rows + " squares" });
    cv.style.maxWidth = cols * TILE * k + "px";
    const ctx = cv.getContext("2d");
    let st, runId = 0;
    const reset = () => {
      st = { x: 0, y: 0, d: 1, energy: map.energy, coins: new Set(), guards: new Set(), say: null, flash: null, shake: 0 };
      map.grid.forEach((row, y) => [...row].forEach((c, x) => {
        if ("^>v<".includes(c)) { st.x = x; st.y = y; st.d = "^>v<".indexOf(c); }
        if (c === "c") st.coins.add(x + "," + y);
        if (c === "E") st.guards.add(x + "," + y);
      }));
      st.fx = st.x; st.fy = st.y; st.fa = st.d * 90;
      draw();
    };
    function draw() {
      const u = TILE * k;
      ctx.imageSmoothingEnabled = false;
      const a = css("--card") || "#fff", b = css("--sunk") || "#e2e7f4";
      ctx.fillStyle = b; ctx.fillRect(0, 0, cv.width, cv.height);
      const sx = st.shake ? (Math.random() - 0.5) * 6 : 0;
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
        const c = map.grid[y][x];
        if (c === "#") { ctx.drawImage(Sprites.render("wall"), x * u, y * u, u, u); continue; }
        ctx.fillStyle = (x + y) % 2 ? a : b; ctx.fillRect(x * u, y * u, u, u);
        if (c === "G") ctx.drawImage(Sprites.render("flag"), x * u, y * u, u, u);
        if (st.coins.has(x + "," + y)) ctx.drawImage(Sprites.render("coin"), x * u, y * u, u, u);
        if (st.guards.has(x + "," + y)) ctx.drawImage(Sprites.render("guard"), x * u, y * u, u, u);
      }
      if (st.flash) { ctx.fillStyle = "rgba(246,198,60,0.7)"; ctx.fillRect(st.flash[0] * u, st.flash[1] * u, u, u); }
      ctx.save();
      ctx.translate(st.fx * u + u / 2 + sx, st.fy * u + u / 2);
      ctx.rotate((st.fa * Math.PI) / 180);
      ctx.drawImage(Sprites.render("bot", swap), -u / 2, -u / 2, u, u);
      ctx.restore();
      if (st.say) {
        ctx.font = "600 " + Math.max(12, k * 5) + "px " + (css("--f-body") || "sans-serif");
        const w = Math.min(cv.width - 8, ctx.measureText(st.say).width + 14), bh = k * 8 + 4;
        const bx = PQ.clamp(st.fx * u + u / 2 - w / 2, 4, cv.width - w - 4), by = Math.max(2, st.fy * u - bh - 2);
        ctx.fillStyle = "#fff"; ctx.strokeStyle = "#141a33"; ctx.lineWidth = 2;
        ctx.fillRect(bx, by, w, bh); ctx.strokeRect(bx, by, w, bh);
        ctx.fillStyle = "#141a33"; ctx.textBaseline = "middle"; ctx.fillText(st.say, bx + 7, by + bh / 2, w - 12);
      }
    }
    const tween = (ms, step) => new Promise((res) => {
      const id = runId, t0 = performance.now();
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) ms = 0;
      const tick = (now) => {
        if (id !== runId) return res(false);
        const p = ms <= 0 ? 1 : Math.min(1, (now - t0) / ms);
        step(p); draw();
        if (p < 1) requestAnimationFrame(tick); else res(true);
      };
      requestAnimationFrame(tick);
    });
    async function play(events, { speed = 1, onStep } = {}) {
      const id = ++runId;
      reset();
      for (const [kind, x, y, d, energy, line, extra] of events) {
        if (id !== runId) return false;
        if (onStep) onStep({ line, energy, coins: st.coins.size });
        const fromX = st.fx, fromY = st.fy, fromA = st.fa;
        st.say = null;
        if (kind === "move") {
          await tween(170 / speed, (p) => { st.fx = fromX + (x - fromX) * p; st.fy = fromY + (y - fromY) * p; });
          if (extra === "coin") st.coins.delete(x + "," + y);
        } else if (kind === "turn") {
          let to = d * 90, diff = ((to - fromA + 540) % 360) - 180;
          await tween(130 / speed, (p) => { st.fa = fromA + diff * p; });
          st.fa = to;
        } else if (kind === "attack") {
          const dx = [0, 1, 0, -1][d], dy = [-1, 0, 1, 0][d];
          st.flash = [x + dx, y + dy];
          await tween(160 / speed, () => {});
          if (extra === "hit") st.guards.delete(x + dx + "," + (y + dy));
          st.flash = null;
        } else if (kind === "bump" || kind === "tired") {
          st.shake = 1; await tween(260 / speed, () => {}); st.shake = 0;
        } else if (kind === "say") {
          st.say = String(extra); await tween(700 / speed, () => {});
        }
        st.x = x; st.y = y; st.d = d; st.energy = energy; st.fx = x; st.fy = y;
        if (onStep) onStep({ line, energy, coins: st.coins.size });
        draw();
      }
      return id === runId;
    }
    reset();
    return { el: cv, reset: () => { runId++; reset(); }, play, stop: () => { runId++; }, redraw: draw };
  };

  const WHY = {
    wall: (r) => "The bot drove into a wall" + lineOf(r) + ".",
    enemy: (r) => "The bot drove into a guard bug" + lineOf(r) + ". Zap it first with attack().",
    energy: () => "The bot ran out of energy before it was done.",
    actions: () => "The bot was still going after 400 orders, so it was stopped. Is a loop stuck?",
    nogoal: () => "The program ended, but the bot is not standing on the goal.",
    coins: () => "The bot reached the goal but left coins behind.",
    enemies: () => "The bot reached the goal but guard bugs are still about.",
  };
  const lineOf = (r) => { const e = r.events[r.events.length - 1]; return e && e[5] ? " on line " + e[5] : ""; };

  PQ.BotGame = ({ level: rawLevel, onDone, eyebrow = "CodeBots" }) => {
    const level = PQ.normalizeItem(rawLevel || {});
    const S = St.s;
    const swap = Sprites.skinSwap(St.skin());
    let mapIdx = 0, speed = 1, runs = 0, hintsUsed = 0, busy = false, destroyed = false;
    if (level && level.id) {
      St.beginAttempt(level.id, "codebots", null).catch(() => {});
      St.trackReviewActivity(level, { completed: false });
    }
    const views = level.maps.map((m) => PQ.BotView(m, swap));
    const stageBox = h("div");
    const isBotSolved = () => !PQ.isTeacherDemo() && !!(S.done[level.id] || St.isClaimed(level.id, "first_solve", 1, "codebots"));
    const practiceBadge = h("span.pill.pq-practice-badge" + (isBotSolved() ? "" : ".hide"), "COMPLETED · PRACTICE MODE");
    const syncPracticeBadge = () => { practiceBadge.classList.toggle("hide", !isBotSolved()); };
    const energyEl = h("span.num"), coinEl = h("span.num");
    const syncMapHud = (i) => {
      const m = level.maps[i];
      if (!m) return;
      energyEl.textContent = m.energy;
      coinEl.textContent = (m.grid.join("").match(/c/g) || []).length;
    };
    const showMap = (i, internal = false) => {
      if (busy && !internal) return;
      mapIdx = i;
      stageBox.replaceChildren(views[i].el);
      if (tabs) [...tabs.children].forEach((b, j) => { b.classList.toggle("on", j === i); b.setAttribute("aria-pressed", String(j === i)); });
      syncMapHud(i);
      views[i].redraw();
    };
    const tabs = level.maps.length > 1
      ? h("div.seg", { role: "group", "aria-label": "Maps" }, level.maps.map((_, i) => h("button", { type: "button", "aria-pressed": i === 0 ? "true" : "false", onclick: () => showMap(i, false) }, "Map " + "ABC"[i])))
      : null;
    const ed = PQ.Editor({
      value: (!PQ.isTeacherDemo() && S.drafts[level.id]) || level.starter,
      minLines: 9,
      label: "CodeBot program",
      onChange: (v) => {
        if (PQ.isTeacherDemo()) return;
        if (v.length < 3000) S.drafts[level.id] = v;
        clearTimeout(ed._t);
        ed._t = setTimeout(() => St.save(), 800);
      }
    });
    const con = PQ.Console();
    con.clear(); con.sys("Write orders for the bot, then press Run.");
    const result = h("div.stack");
    const status = h("span.small.dim", { role: "status", "aria-live": "polite" });
    const runBtn = h("button.btn", { type: "button" }, "Run");
    const stopBtn = h("button.btn.danger.sm", {
      type: "button",
      disabled: true,
      onclick: () => {
        if (!busy) return;
        views.forEach((v) => v.stop());
        Py.cancel();
      }
    }, "Stop");
    const resetBotBtn = h("button.btn.plain.sm", {
      type: "button",
      onclick: () => {
        if (busy) return;
        views[mapIdx].reset();
        syncMapHud(mapIdx);
        ed.clearMarks();
        con.clear();
        con.sys("Bot reset. Write orders for the bot, then press Run.");
        status.textContent = "";
      }
    }, "Reset bot");
    const resetCodeBtn = h("button.btn.plain.sm", {
      type: "button",
      onclick: () => {
        if (busy) return;
        ed.set(level.starter);
        ed.clearMarks();
        if (!PQ.isTeacherDemo()) { delete S.drafts[level.id]; St.save(); }
        views.forEach((v) => v.reset());
        syncMapHud(mapIdx);
        con.clear();
        con.sys("Code reset to starter.");
        result.textContent = "";
        status.textContent = "";
      }
    }, "Reset code");
    const setBusy = (b, text) => {
      if (destroyed) return;
      busy = b;
      const pyReady = Py.status === "ready";
      runBtn.disabled = b || !pyReady;
      stopBtn.disabled = !b;
      resetBotBtn.disabled = b;
      resetCodeBtn.disabled = b;
      if (tabs) [...tabs.children].forEach((btn) => { btn.disabled = b; });
      status.textContent = text || (pyReady ? (b ? (Py.detail || "Running…") : "") : Py.status === "error" ? "Python could not start." : (Py.detail || "Python is starting…"));
    };
    const offPy = PQ.on("py", () => setBusy(busy));
    const speedBtn = h("button.btn.plain.sm", {
      type: "button",
      "aria-pressed": "false",
      onclick: () => {
        speed = speed === 1 ? 3 : 1;
        speedBtn.textContent = speed === 1 ? "Speed ×1" : "Speed ×3";
        speedBtn.setAttribute("aria-pressed", String(speed === 3));
      }
    }, "Speed ×1");

    const goals = () => {
      const d = S.done[level.id], b = S.bots[level.id];
      const line = (ok, text) => h("div.row", h("span.stars", (() => { const s = Sprites.icon("star"); if (ok) s.classList.add("on"); return s; })()), h("span", text));
      const mapPhrase = level.maps.length > 1 ? " on all " + level.maps.length + " maps" : "";
      const hasBestRun = b && b.bestRunStatements !== undefined && b.bestRunEnergy !== undefined;
      const bestStmtOk = d && (d.stars >= 3 || (hasBestRun ? b.bestRunStatements <= level.par.statements : (d.stars >= 2 && b && b.statements <= level.par.statements)));
      const bestEnergyOk = d && (d.stars >= 3 || (hasBestRun ? b.bestRunEnergy <= level.par.energy : (d.stars >= 2 && !bestStmtOk && b && b.energy <= level.par.energy)));
      const splitWarn = d && d.stars === 2 && b && b.statements <= level.par.statements && b.energy <= level.par.energy;
      return h("div.stack", { style: { gap: "4px" } },
        line(!!d, "Finish on the goal" + (level.coins ? " with every coin" : "") + (level.clear ? " with all guards cleared" : "") + mapPhrase),
        line(!!bestStmtOk, "Use at most " + level.par.statements + " statements" + (b && b.statements < 1e8 ? " (your best: " + b.statements + ")" : "")),
        line(!!bestEnergyOk, "Use at most " + level.par.energy + " energy" + (b && b.energy < 1e8 ? " (your best: " + b.energy + ")" : "")),
        splitWarn ? h("div.small.dim", "Meet both statement and energy pars in a single run for 3 stars.") : null
      );
    };
    const goalBox = h("div", goals());
    const coachHost = h("div.stack");
    const teacherHost = h("div.stack");

    const coach = globalThis.PQCoach && PQCoach.mount
      ? PQCoach.mount(coachHost, {
          itemId: level.id,
          kind: "bot",
          week: level.week || level.w,
          topicId: level.topicId,
          skills: level.skills || [],
          hints: level.hints || [],
          prompt: level.task,
          starterCode: level.starter,
          state: S,
          onHintUsed: () => { hintsUsed++; }
        })
      : { notifyAttempt: () => {}, openTopic: () => {}, reset: () => {}, destroy: () => {} };

    async function run(codeOverride) {
      if (busy) return { skipped: true, reason: "busy" };
      if (destroyed) return { skipped: true, reason: "destroyed" };
      setBusy(true, "Running…");
      ed.clearMarks(); result.textContent = ""; con.clear(); con.sys("Running…");
      const code = codeOverride !== undefined ? codeOverride : ed.get();
      let res;
      try { res = await Py.bot({ code, maps: level.maps, coins: !!level.coins, clear: !!level.clear }); }
      catch (e) { if (!destroyed) { con.clear(); con.sys("Python is not available: " + e.message); setBusy(false); } return false; }
      if (destroyed) return false;
      if (res && res.cancelled) {
        con.clear();
        con.sys("Stopped by user. Python is restarting cleanly…");
        setBusy(false, "Stopped");
        return false;
      }
      runs++;
      con.clear();
      const errRun = res.runs.find((r) => r.error);
      if (errRun) {
        con.error(errRun.error);
        if (!PQ.isTeacherDemo()) St.mis(C.errorMis[errRun.error.type]);
        if (errRun.error.line) ed.mark(errRun.error.line);
        coach.notifyAttempt({ ok: false, error: errRun.error, errorType: errRun.error.type, detail: errRun.error.msg });
      } else {
        con.sys("Program accepted. Watch the bot.");
      }
      let allOk = true;
      for (let i = 0; i < res.runs.length; i++) {
        const r = res.runs[i];
        showMap(i, true);
        const done = await views[i].play(r.events, { speed, onStep: ({ line, energy, coins }) => { if (line) ed.onlyMark(line, "run"); energyEl.textContent = energy; coinEl.textContent = coins; } });
        if (destroyed) return false;
        if (!done) {
          ed.clearMarks();
          con.sys("Animation stopped.");
          setBusy(false, "Stopped");
          return false;
        }
        if (!r.win) {
          allOk = false;
          const why = r.reason === "error" ? "The program stopped with an error. Read the message below the editor." : (WHY[r.reason] || (() => "The run did not succeed."))(r);
          result.replaceChildren(h("div.note.bad", h("b", level.maps.length > 1 ? "Map " + "ABC"[i] + ": " : ""), why));
          if (!errRun) coach.notifyAttempt({ ok: false, errorType: "wrong_output", detail: why });
          break;
        }
      }
      ed.clearMarks();
      if (allOk) {
        coach.notifyAttempt({ ok: true });
        const energy = Math.max(...res.runs.map((r) => r.energyUsed));
        const metStmt = res.statements <= level.par.statements;
        const metEnergy = energy <= level.par.energy;
        const stars = 1 + (metStmt ? 1 : 0) + (metEnergy ? 1 : 0);
        if (PQ.isTeacherDemo()) {
          result.replaceChildren(PQ.demoNotice("Teaching demo: goal reached (" + res.statements + " statements, " + energy + " energy). No XP, badge, or progress was changed."));
          setBusy(false);
          return true;
        }
        const prev = S.bots[level.id];
        const prevBestStars = (prev && prev.bestRunStars) || (S.done[level.id] && S.done[level.id].stars) || 0;
        const betterRun = stars > prevBestStars || (stars === prevBestStars && (!prev || (res.statements + energy) < ((prev.bestRunStatements || 1e9) + (prev.bestRunEnergy || 1e9))));
        const wk = level.week || level.w || 1;
        const firstTime = !S.done[level.id] && !St.isClaimed(level.id, "first_solve", 1, "codebots");

        // Finite one-time reward claims ONLY: first_solve (1★ base), star_2 (statements<=par), star_3 (energy<=par).
        const claim1 = await St.claimReward({
          activityId: level.id,
          activityFamily: "codebots",
          rewardType: "first_solve",
          week: wk,
          topic: level.topicId,
          mode: "codebots",
          difficulty: level.diff || 1,
          metadata: { statements: res.statements, energy, stars }
        });
        let claim2 = null, claim3 = null;
        if (claim1 && claim1.ok && metStmt) {
          claim2 = await St.claimReward({
            activityId: level.id,
            activityFamily: "codebots",
            rewardType: "star_2",
            week: wk,
            topic: level.topicId,
            mode: "codebots",
            difficulty: level.diff || 1,
            metadata: { statements: res.statements, par: level.par.statements }
          });
        }
        if (claim1 && claim1.ok && metEnergy) {
          claim3 = await St.claimReward({
            activityId: level.id,
            activityFamily: "codebots",
            rewardType: "star_3",
            week: wk,
            topic: level.topicId,
            mode: "codebots",
            difficulty: level.diff || 1,
            metadata: { energy, par: level.par.energy }
          });
        }
        if (destroyed) return true;
        const gain = (claim1 && claim1.awarded ? claim1.awarded_xp : 0)
          + (claim2 && claim2.awarded ? claim2.awarded_xp : 0)
          + (claim3 && claim3.awarded ? claim3.awarded_xp : 0);
        const xpParts = [];
        if (claim1 && claim1.awarded && claim1.awarded_xp > 0) xpParts.push("+" + claim1.awarded_xp + " clear");
        if (claim2 && claim2.awarded && claim2.awarded_xp > 0) xpParts.push("+" + claim2.awarded_xp + " statements par");
        if (claim3 && claim3.awarded && claim3.awarded_xp > 0) xpParts.push("+" + claim3.awarded_xp + " energy par");

        let dmg = 0;
        if (claim1 && claim1.ok) {
          S.bots[level.id] = {
            statements: Math.min(res.statements, prev && prev.statements != null ? prev.statements : 1e9),
            energy: Math.min(energy, prev && prev.energy != null ? prev.energy : 1e9),
            bestRunStars: betterRun ? stars : prevBestStars,
            bestRunStatements: betterRun ? res.statements : (prev && prev.bestRunStatements != null ? prev.bestRunStatements : res.statements),
            bestRunEnergy: betterRun ? energy : (prev && prev.bestRunEnergy != null ? prev.bestRunEnergy : energy)
          };
          St.recordLearningOutcome(
            { ...level, kind: "codebots" },
            { solved: true, attempts: runs, hintsUsed, firstSolve: firstTime, doneKey: level.id }
          );
          St.skill(level.skills, 0.4 + 0.2 * stars);
          St.complete(level.id, { stars, hints: hintsUsed, tries: runs, rewardGain: gain });
          syncPracticeBadge();
          const world = (C.worlds || []).find((w) => w.n === wk);
          dmg = firstTime ? St.missionDamage(world ? world.id : ("w" + wk), { hints: hintsUsed, firstTry: runs === 1 }) : 0;
        }
        const worldObj = (C.worlds || []).find((w) => w.n === wk);
        const boss = (C.bosses || []).find((b) => (worldObj && b.id === worldObj.boss) || b.world === (worldObj ? worldObj.id : ("w" + wk)));
        result.replaceChildren(...[
          PQ.clearPanel({
            title: "Goal reached",
            stars,
            gain,
            practice: !firstTime && gain === 0,
            xpLabel: gain > 0 ? ("+" + gain + " XP" + (xpParts.length > 1 ? " (" + xpParts.join(", ") + ")" : "")) : undefined,
            dmg,
            bossName: boss ? boss.name : "",
            lines: [res.statements + " statements, " + energy + " energy." + (stars < 3 ? " Fewer statements or less energy earns more stars." : "")],
            actions: onDone ? onDone({ stars, gain }) : []
          }),
          claim1 && !claim1.ok && claim1.offline ? h("div.note.warn.small", claim1.error) : null
        ].filter(Boolean));
        goalBox.replaceChildren(goals());
      }
      setBusy(false);
      return true;
    }

    runBtn.addEventListener("click", () => run());
    ed.ta.addEventListener("keydown", (e) => { if ((e.ctrlKey || e.metaKey) && e.key === "Enter") { e.preventDefault(); run(); } });
    const apiList = h("div.api", level.api.map((a) => [h("code", a), h("span", C.botApi[a])]));
    const brief = h("div.brief",
      h("div.row", h("div.eyebrow.grow", eyebrow), practiceBadge), h("h1", level.title), h("p.story", PQ.rich(level.story)), PQ.md(level.task),
      h("div.card.flat.stack", h("div.eyebrow", "Stars"), goalBox),
      h("div.card.flat.stack", h("div.eyebrow", "Orders your bot understands"), apiList),
      coachHost,
      teacherHost
    );
    const stage = h("div.botstage",
      tabs, stageBox,
      h("div.botbar", h("span.row", Sprites.icon("bolt", 16), "Energy ", energyEl), level.coins ? h("span.row", Sprites.img("coin", 18), "Coins left ", coinEl) : null, speedBtn),
      ed.el,
      h("div.toolbar", runBtn, stopBtn, resetBotBtn, resetCodeBtn, status),
      con.el, result
    );
    const el = h("div.botwrap", brief, stage);

    const teacherBar = globalThis.PQTeacher && PQTeacher.mountBar
      ? PQTeacher.mountBar(teacherHost, {
          itemId: level.id,
          kind: "bot",
          title: level.title,
          prompt: level.task,
          starterCode: level.starter,
          getEditorCode: () => ed.get(),
          onUseSolution: (sol) => { ed.set(sol); },
          onRunSolution: async (sol) => run(sol),
          onResetDemo: () => {
            if (busy) { views.forEach((v) => v.stop()); Py.cancel(); }
            ed.set(level.starter);
            views.forEach((v) => v.reset());
            syncMapHud(mapIdx);
            result.textContent = "";
            con.clear(); con.sys("Write orders for the bot, then press Run.");
            coach.reset();
          },
          projectRoot: el
        })
      : { destroy: () => {} };

    showMap(0, true);
    setBusy(false);
    return {
      el,
      destroy: () => {
        destroyed = true;
        if (busy) Py.cancel();
        offPy();
        views.forEach((v) => v.stop());
        clearTimeout(ed._t);
        if (ed.destroy) ed.destroy();
        coach.destroy();
        teacherBar.destroy();
      }
    };
  };

  PQ.botThumb = (level) => PQ.BotView(level.maps[0], Sprites.skinSwap(St.skin())).el;

  // ---------------------------------------------------------------- Guess the Code (Parsons)
  // Uses deterministically shuffled `item.pool`, non-nested accessible buttons, and protected server grading.
  PQ.Parsons = ({ item: rawItem, onDone, eyebrow = "Guess the code" }) => {
    const item = PQ.normalizeItem(rawItem || {});
    const rawPool = item.pool || [];
    const all = globalThis.PQDeck && typeof PQDeck.shuffle === "function"
      ? PQDeck.shuffle(rawPool.map((t, idx) => ({ t, k: idx })), item.id + ":ui")
      : C.rng(C.hash(item.id + ":ui")).shuffle(rawPool.map((t, idx) => ({ t, k: idx })));
    let bank = all.slice(), sol = [], tries = 0, hintsUsed = 0, busy = false, destroyed = false, nextActHandle = null;
    const startedAt = performance.now();
    if (item && item.id) {
      St.beginAttempt(item.id, "parsons", null).catch(() => {});
      St.trackReviewActivity(item, { completed: false });
    }
    const isParsonsSolved = () => !PQ.isTeacherDemo() && !!(St.s.done[item.id] || St.isClaimed(item.id, "first_solve", 1, "parsons"));
    const practiceBadge = h("span.pill.pq-practice-badge" + (isParsonsSolved() ? "" : ".hide"), "COMPLETED · PRACTICE MODE");
    const syncPracticeBadge = () => { practiceBadge.classList.toggle("hide", !isParsonsSolved()); };
    const bankEl = h("div.strips", { "aria-label": "Available code strips" });
    const solEl = h("div.strips.sol", { "aria-label": "Your assembled program" });
    const result = h("div.stack");
    const prereqReviewHost = h("div.stack");
    const nextActionsHost = h("div.stack");
    const coachHost = h("div.stack");
    const teacherHost = h("div.stack");
    const prereqReview = PQ.mountPrereqReviewCard(prereqReviewHost, item);
    const checkBtn = h("button.btn", { type: "button" }, "Check");
    const stopBtn = h("button.btn.danger.sm", { type: "button", disabled: true, onclick: () => { if (busy) Py.cancel(); } }, "Stop");
    const resetPuzzleBtn = h("button.btn.plain.sm", {
      type: "button",
      onclick: () => {
        if (busy) return;
        bank = all.slice(); sol = []; paint(); result.textContent = ""; nextActionsHost.textContent = "";
      }
    }, "Reset puzzle");
    const status = h("span.small.dim", { role: "status" });

    const strip = (s, inSol, i) => {
      const code = h("span");
      code.innerHTML = PQ.highlight(s.t);
      const move = (d) => () => {
        const j = i + d;
        if (j < 0 || j >= sol.length) return;
        [sol[i], sol[j]] = [sol[j], sol[i]];
        paint();
      };
      const mainBtn = h("button.strip-btn", {
        type: "button",
        "aria-label": (inSol ? "Remove from program: " : "Add to program: ") + s.t.trim(),
        onclick: () => {
          if (inSol) { sol.splice(i, 1); bank.push(s); }
          else { bank.splice(bank.indexOf(s), 1); sol.push(s); }
          paint();
        }
      }, code);
      const controls = inSol ? h("span.mv",
        h("button", { type: "button", "aria-label": "Move line up: " + s.t.trim(), disabled: i === 0 || null, onclick: move(-1) }, "▲"),
        h("button", { type: "button", "aria-label": "Move line down: " + s.t.trim(), disabled: i === sol.length - 1 || null, onclick: move(1) }, "▼")
      ) : null;
      return h("div.strip", mainBtn, controls);
    };

    const paint = () => {
      bankEl.replaceChildren(...(bank.length ? bank.map((s) => strip(s, false)) : [h("div.small.dim", "All strips are in use.")]));
      solEl.replaceChildren(...(sol.length ? sol.map((s, i) => strip(s, true, i)) : [h("div.small", { style: { color: "var(--code-dim)" } }, "Select strips on the left to build the program here, top to bottom.")]));
    };

    const setBusy = (b, txt) => {
      if (destroyed) return;
      busy = b;
      checkBtn.disabled = b || Py.status !== "ready";
      stopBtn.disabled = !b;
      resetPuzzleBtn.disabled = b;
      status.textContent = txt || (Py.status === "ready" ? "" : Py.status === "error" ? "Python could not start." : "Python is starting…");
    };
    const offPy = PQ.on("py", () => setBusy(busy));

    const coach = globalThis.PQCoach && PQCoach.mount
      ? PQCoach.mount(coachHost, {
          itemId: item.id,
          kind: "parsons",
          week: item.week || item.w,
          topicId: item.topicId,
          skills: item.skills || [],
          hints: item.hints || [],
          prompt: item.story || item.prompt || item.task || item.title,
          state: St.s,
          onHintUsed: () => { hintsUsed++; }
        })
      : { notifyAttempt: () => {}, openTopic: () => {}, reset: () => {}, destroy: () => {} };

    function mountNext(correct, lastError) {
      if (!globalThis.PQFinalExam || typeof PQFinalExam.renderNextActions !== "function") return;
      if (nextActHandle && nextActHandle.destroy) nextActHandle.destroy();
      nextActHandle = PQFinalExam.renderNextActions(nextActionsHost, {
        item: { ...item, kind: "parsons" },
        correct,
        lastError,
        state: St.s,
        onOpenItem: PQ.openItemRoute,
        onLaunchPractice: PQ.launchPracticeRoute,
        onOpenCoach: () => coach.openTopic && coach.openTopic(item.topicId || (item.skills && item.skills[0]))
      });
    }

    async function checkProgram() {
      if (busy) return { skipped: true, reason: "busy" };
      if (destroyed) return { skipped: true, reason: "destroyed" };
      if (!sol.length) { result.replaceChildren(h("div.note.warn", "Build a program first.")); return false; }
      if (!PQ.hasAppAccess()) {
        result.replaceChildren(PQ.classAccessNotice("Enter your class code to check your rebuilt program."));
        return false;
      }
      setBusy(true, "Checking program…");
      const code = sol.map((s) => s.t).join("\n") + "\n";
      try {
        const harness = await PQCloud.getActivityTestHarness(item.id);
        if (destroyed) return false;
        if (!harness || !harness.ok || !Array.isArray(harness.tests)) {
          if (harness && harness.code === "CLASS_REQUIRED") {
            PQ.handleGradingError(harness, result);
            setBusy(false);
            return false;
          }
          throw new Error((harness && harness.error) || "Protected grader is not ready for this puzzle.");
        }
        const runRes = await Py.runHarness({ code, tests: harness.tests, files: harness.files });
        if (destroyed) return false;
        if (runRes && runRes.cancelled) {
          result.replaceChildren(h("div.note", "Stopped by user. Python is restarting cleanly…"));
          setBusy(false, "Stopped");
          return false;
        }
        const subPayload = runRes.results.map((r) => {
          const o = { idx: r.idx };
          if (r.out !== undefined) o.out = r.out;
          if (r.val !== undefined) o.val = r.val;
          if (r.val_json !== undefined) o.val_json = r.val_json;
          if (r.val_type !== undefined) o.val_type = r.val_type;
          if (r.printed) o.printed = true;
          if (r.err) o.err = r.err;
          return o;
        });
        const graded = await PQCloud.gradeCodeSubmission(item.id, subPayload, runRes.ops, { demo: PQ.isTeacherDemo() });
        if (destroyed) return false;
        if (!graded || !graded.ok) {
          if (graded && graded.code === "CLASS_REQUIRED") {
            PQ.handleGradingError(graded, result);
            setBusy(false);
            return false;
          }
          throw new Error((graded && graded.error) || "Could not grade puzzle.");
        }
        tries++;
        if (graded.all_passed) {
          coach.notifyAttempt({ ok: true });
          if (PQ.isTeacherDemo()) {
            result.replaceChildren(PQ.demoNotice("Teaching demo: the assembled program passes every test. No XP or progress was changed."));
            mountNext(true, null);
            setBusy(false);
            return true;
          }
          const wk = item.week || item.w || 1;
          const firstTime = !St.s.done[item.id] && !St.isClaimed(item.id, "first_solve", 1, "parsons");
          St.recordLearningOutcome(
            { ...item, kind: "parsons" },
            { solved: true, attempts: tries, hintsUsed, firstSolve: firstTime, elapsedSec: (performance.now() - startedAt) / 1000, doneKey: item.id }
          );
          if (globalThis.PQDeck) PQDeck.recordSeen("parsons", item.id);
          const stars = tries === 1 ? 3 : tries <= 3 ? 2 : 1;
          St.skill(item.skills, tries === 1 ? 1 : 0.7);
          const claim1 = await St.claimReward({
            activityId: item.id,
            activityFamily: "parsons",
            rewardType: "first_solve",
            week: wk,
            topic: item.topicId,
            mode: "parsons",
            difficulty: item.diff || 1,
            metadata: { tries, hints: hintsUsed }
          });
          let claim2 = null;
          if (claim1 && claim1.ok && hintsUsed === 0 && !St.isClaimed(item.id, "first_no_hint", 1, "parsons")) {
            claim2 = await St.claimReward({
              activityId: item.id,
              activityFamily: "parsons",
              rewardType: "first_no_hint",
              week: wk,
              topic: item.topicId,
              mode: "parsons",
              difficulty: item.diff || 1,
              metadata: { tries }
            });
          }
          if (destroyed) return true;
          const gain = (claim1 && claim1.awarded ? claim1.awarded_xp : 0) + (claim2 && claim2.awarded ? claim2.awarded_xp : 0);
          if (claim1 && claim1.ok) {
            St.complete(item.id, { stars, hints: hintsUsed, tries, rewardGain: gain });
            syncPracticeBadge();
          }
          result.replaceChildren(...[
            PQ.clearPanel({
              title: "It runs",
              stars,
              gain,
              practice: !firstTime && gain === 0,
              actions: onDone ? onDone({ stars, gain, first: firstTime }) : []
            }),
            claim1 && !claim1.ok && claim1.offline ? h("div.note.warn.small", claim1.error) : null
          ].filter(Boolean));
          mountNext(true, null);
        } else {
          const badIdx = (graded.results || []).findIndex((r) => !r.ok);
          const bad = graded.results[badIdx] || {};
          const local = runRes.results.find((r) => r.idx === bad.idx) || {};
          let why, errKind = "wrong_output";
          if (local.error) {
            errKind = local.error.type;
            why = local.error.type + ": " + local.error.msg + ". " + (C.errorHelp[local.error.type] || "");
            if (!PQ.isTeacherDemo()) St.mis(C.errorMis[local.error.type]);
            coach.notifyAttempt({ ok: false, error: local.error, errorType: local.error.type, detail: local.error.msg });
          } else {
            why = bad.message || "The program runs, but its output does not match yet.";
            if (!bad.hidden && local.out !== undefined) why += "\nIt printed:\n" + (local.out.replace(/\n$/, "") || "(nothing)");
            coach.notifyAttempt({ ok: false, errorType: "wrong_output", detail: why });
          }
          if (!PQ.isTeacherDemo()) {
            St.recordLearningOutcome({ ...item, kind: "parsons" }, { solved: false, attempts: tries, hintsUsed, errorType: errKind });
          }
          prereqReview.refresh();
          result.replaceChildren(h("div.note.bad", { style: { whiteSpace: "pre-wrap" } }, why));
          mountNext(false, errKind);
        }
      } catch (e) {
        if (!destroyed) PQ.handleGradingError(e, result, "Could not check puzzle right now.");
      }
      setBusy(false);
      return true;
    }

    checkBtn.addEventListener("click", checkProgram);

    const el = h("div.bench.one", h("div.stack",
      h("div.row", h("div.eyebrow.grow", eyebrow), practiceBadge), h("h1", item.title), item.story ? h("p.story", PQ.rich(item.story)) : null,
      h("p", "Rebuild the program that turns this input into this output. Some strips are decoys."),
      h("div.grid2", h("div.ex", h("b", "Input"), item.goal ? item.goal.input : "(none)"), h("div.ex", h("b", "Output"), item.goal ? item.goal.output : "")),
      h("div.grid2", h("div.stack", h("div.eyebrow", "Available strips"), bankEl), h("div.stack", h("div.eyebrow", "Your program"), solEl)),
      coachHost,
      teacherHost,
      h("div.row", checkBtn, stopBtn, resetPuzzleBtn, status),
      prereqReviewHost,
      result,
      nextActionsHost
    ));

    const teacherBar = globalThis.PQTeacher && PQTeacher.mountBar
      ? PQTeacher.mountBar(teacherHost, {
          itemId: item.id,
          kind: "parsons",
          title: item.title,
          onUseSolution: (orderedCode) => {
            const targetLines = String(orderedCode || "").replace(/\n$/, "").split("\n");
            const remaining = all.slice();
            sol = [];
            for (const line of targetLines) {
              const idx = remaining.findIndex((x) => x.t === line);
              if (idx >= 0) sol.push(remaining.splice(idx, 1)[0]);
              else sol.push({ t: line, k: -1 });
            }
            bank = remaining;
            paint();
          },
          onRunSolution: async () => checkProgram(),
          onResetDemo: () => {
            if (busy) Py.cancel();
            bank = all.slice();
            sol = [];
            paint();
            result.textContent = "";
            nextActionsHost.textContent = "";
            if (nextActHandle && nextActHandle.destroy) { nextActHandle.destroy(); nextActHandle = null; }
            coach.reset();
          },
          projectRoot: el
        })
      : { destroy: () => {} };

    paint();
    setBusy(false);
    return {
      el,
      destroy: () => {
        destroyed = true;
        if (busy) Py.cancel();
        offPy();
        if (nextActHandle && nextActHandle.destroy) nextActHandle.destroy();
        prereqReview.destroy();
        coach.destroy();
        teacherBar.destroy();
      }
    };
  };
})();
// Shell, router, Campaign, Bug Hunt, CodeBots, League, Sandbox, Profile.
(() => {
  const h = PQ.h, C = PQC, St = PQ.State, Py = PQ.Py;
  const coreRoutes = (PQ.coreRoutes = []);
  const packRoutes = (PQ.packRoutes = []);
  Object.defineProperty(PQ, "routes", {
    get: () => [...packRoutes, ...coreRoutes],
    enumerable: true,
    configurable: true
  });
  PQ.route = (re, section, fn) => coreRoutes.push({ re, section, fn });
  PQ.packRoute = (re, section, fn) => packRoutes.push({ re, section, fn });
  PQ.clearPackRoutes = () => { packRoutes.length = 0; };
  PQ.go = (hash) => { if (location.hash === "#" + hash) PQ.render(); else location.hash = hash; };
  PQ.link = (hash, attrs, ...kids) => h("a", { href: "#" + hash, ...(attrs || {}) }, ...kids);
  const worldOf = (n) => (C.worlds || []).find((w) => w.n === n) || (C.worlds || [])[n - 1] || null;
  const S = () => St.s;
  const safeIcon = PQ.safeIcon;
  const safeArt = PQ.safeArt;
  const canShowAllCourses = () => {
    if (globalThis.PQPlatform && typeof PQPlatform.canShowCourseHome === "function") {
      return PQPlatform.canShowCourseHome() === true;
    }
    if (PQ.isTeacher()) return true;
    const cl = globalThis.PQCloud;
    if (cl) {
      const enrolled = typeof cl.getEnrolledCourses === "function" ? cl.getEnrolledCourses() : [];
      const review = typeof cl.getReviewCourses === "function" ? cl.getReviewCourses() : [];
      const all = new Set([...(enrolled || []), ...(review || [])]);
      if (all.size > 1) return true;
    }
    return false;
  };
  const weekCountOrDefault = PQ.weekCountOrDefault;

  // Non-writable, server-backed teacher role checks (blocks DevTools PQ.isTeacher spoofing).
  const checkTeacher = () => !!(globalThis.PQCloud && typeof PQCloud.isTeacher === "function" && PQCloud.isTeacher() === true);
  const checkTeacherDemo = () => !!(
    (globalThis.PQTeacher && typeof PQTeacher.isDemoMode === "function" && PQTeacher.isDemoMode()) ||
    checkTeacher()
  );
  Object.defineProperty(PQ, "isTeacher", { value: checkTeacher, writable: false, configurable: false, enumerable: true });
  Object.defineProperty(PQ, "isTeacherDemo", { value: checkTeacherDemo, writable: false, configurable: false, enumerable: true });

  // ------------------------------------------------------------ shell
  let main, hud, pyStat, hudPy, hudHelpBtn, demoBannerHost, reviewBannerHost, current = null, lastTeacherState = null, lastAccessState = null, hasRenderedOnce = false;
  let shellUnsubs = [];
  let railSwitcherHandle = null;

  PQ.buildShell = (root) => {
    if (current && current.destroy) {
      try { current.destroy(); } catch (e) { console.error(e); }
    }
    current = null;
    if (railSwitcherHandle && typeof railSwitcherHandle.destroy === "function") {
      try { railSwitcherHandle.destroy(); } catch {}
    }
    railSwitcherHandle = null;
    for (const off of shellUnsubs) { try { off(); } catch {} }
    shellUnsubs = [];
    lastTeacherState = null;
    lastAccessState = globalThis.PQCloud && typeof PQCloud.getAccessState === "function" ? PQCloud.getAccessState() : null;
    hasRenderedOnce = false;

    const pack = PQ.getActivePack();
    const idMeta = (pack && pack.identity) || {};
    const brandLabel = idMeta.brandLabel || "PyQuest";
    const brandAccent = idMeta.brandAccent || (pack && pack.shortTitle) || "Arena";
    const badgeIcon = idMeta.badgeIcon || "snake";
    const wkCount = PQ.getActiveWeekCount();
    const footerLabel = idMeta.footerLabel || ((wkCount ? wkCount + " weeks · " : "") + PQ.getActiveCourseShortTitle() + " Curriculum");
    if (typeof document !== "undefined" && document.documentElement) {
      if (idMeta.accentHex) document.documentElement.style.setProperty("--pq-course-accent", idMeta.accentHex);
      else document.documentElement.style.removeProperty("--pq-course-accent");
      document.documentElement.dataset.pqCourse = (pack && pack.course_id) || "";
    }

    const navItems = PQ.getActiveNavigation();
    const skip = h("a.skip-link", { href: "#main" }, "Skip to main content");
    const nav = h("nav.nav", { "aria-label": "Places" }, navItems.map((n, i) => {
      if (!n) {
        const nextItem = navItems[i + 1];
        const teacherSep = !!(nextItem && nextItem.teacherOnly);
        return h("div.nav-sep" + (teacherSep ? ".teacher-only.hide" : ""));
      }
      return h("a.nav-i" + (n.teacherOnly ? ".teacher-only.hide" : ""), { href: "#" + n.route, data: { sec: n.route } }, safeIcon(n.icon, 18), n.label);
    }));
    const allCoursesLink = h("a.pq-all-courses-link" + (canShowAllCourses() ? "" : ".hide"), {
      href: "#courses",
      onclick: (e) => {
        e.preventDefault();
        if (globalThis.PQPlatform && typeof PQPlatform.showCourseHome === "function") {
          PQPlatform.showCourseHome();
        }
      }
    }, "← All courses");
    const railSwitcherSlot = h("div.pq-course-switcher-slot.pq-course-switcher-rail.teacher-only.hide", { id: "pq-rail-course-switcher" });

    pyStat = h("div.pystat", { role: "status", "aria-live": "polite" }, h("span.dot", { "aria-hidden": "true" }), h("span", "Python is starting…"));
    hudPy = h("span.hud-py", { role: "status", "aria-live": "polite" }, h("span.dot", { "aria-hidden": "true" }), h("span", "Py…"));
    hudHelpBtn = h("button.pq-help-btn", {
      type: "button",
      id: "pq-hud-help-btn",
      "aria-label": "How to Play",
      title: "How to Play",
      onclick: () => {
        try {
          if (globalThis.PQHelp && typeof PQHelp.openHowToPlay === "function") {
            PQHelp.openHowToPlay({ triggerEl: hudHelpBtn });
          }
        } catch (err) {
          console.error("How to Play failed:", err);
        }
      }
    },
      h("span.pq-help-q", { "aria-hidden": "true" }, "?"),
      h("span.pq-help-label-full", "How to Play"),
      h("span.pq-help-label-short", { "aria-hidden": "true" }, "Help")
    );
    const cloudSlot = h("div", { id: "pq-cloud-slot", class: "pq-cloud-slot" });
    const rail = h("aside.rail",
      PQ.link("home", { class: "brand", "aria-label": brandLabel + " " + brandAccent + " home" }, safeArt(badgeIcon, 34), h("span.brand-name", brandLabel, h("b", brandAccent))),
      allCoursesLink,
      railSwitcherSlot,
      nav,
      cloudSlot,
      h("div.rail-foot", pyStat, h("span", footerLabel))
    );
    hud = h("header.hud");
    demoBannerHost = h("div.pq-demo-banner-host");
    reviewBannerHost = h("div.pq-review-banner-host");
    main = h("main.view", { id: "main", tabindex: "-1" });
    root.replaceChildren(skip, h("div.shell", rail, h("div.stage", hud, demoBannerHost, reviewBannerHost, main)), h("div", { id: "toasts", "aria-live": "polite" }));
    shellUnsubs.push(PQ.on("py", paintPy));
    paintPy();
    shellUnsubs.push(PQ.on("change", paintHud));

    const paintAllCoursesLink = () => {
      if (!allCoursesLink || !allCoursesLink.isConnected) return;
      allCoursesLink.classList.toggle("hide", !canShowAllCourses());
    };

    const paintReviewBanner = () => {
      if (!reviewBannerHost || !reviewBannerHost.isConnected) return;
      if (!PQ.isReviewMode()) {
        reviewBannerHost.textContent = "";
        return;
      }
      const activeCid = PQ.getActiveCourseId();
      const courseTitle = PQ.getActiveCourseTitle();
      const topBanner = h("div.pq-review-banner", { role: "region", "aria-label": "Review mode notice", data: { pqReviewBanner: "true" } },
        h("span",
          h("strong", "Review mode · " + courseTitle),
          " — Practice only (all built weeks unlocked, no checkpoints or grades, not ranked in this course's league)"
        )
      );
      const retCtx = (globalThis.PQReviewBridge && typeof PQReviewBridge.getReturnContext === "function")
        ? PQReviewBridge.getReturnContext(activeCid)
        : null;
      const fromShort = retCtx && retCtx.fromCourseId ? (retCtx.fromCourseShortTitle || retCtx.fromCourseId.toUpperCase()) : "";
      const rawRetTitle = retCtx && retCtx.fromItemTitle ? String(retCtx.fromItemTitle).trim() : "";
      const distinctRetTitle = rawRetTitle && rawRetTitle.toLowerCase() !== fromShort.toLowerCase() ? rawRetTitle : "";
      const returnBar = retCtx && retCtx.fromCourseId
        ? h("div.pq-review-return-bar", { role: "region", "aria-label": "Return to main course", data: { pqReturnBar: "true" } },
            h("span.pq-review-return-text",
              "Reviewing ", h("strong", retCtx.skillLabel || "prerequisite skill"),
              " for ", h("strong", fromShort),
              distinctRetTitle ? (": " + distinctRetTitle) : ""
            ),
            h("button.btn.sm.blue", {
              type: "button",
              data: { pqReturnMain: "true" },
              onclick: () => PQReviewBridge.returnToMainCourse(retCtx)
            }, "Return to " + fromShort)
          )
        : null;
      reviewBannerHost.replaceChildren(...[topBanner, returnBar].filter(Boolean));
    };
    PQ._paintReviewBanner = paintReviewBanner;

    const paintTeacherAccess = () => {
      if (!main || !main.isConnected) return;
      const allowed = PQ.isTeacher();
      document.querySelectorAll(".teacher-only").forEach((el) => el.classList.toggle("hide", !allowed));
      paintAllCoursesLink();
      if (railSwitcherHandle && typeof railSwitcherHandle.destroy === "function") {
        try { railSwitcherHandle.destroy(); } catch {}
        railSwitcherHandle = null;
      }
      if (allowed && globalThis.PQTeacher && typeof PQTeacher.renderCourseSwitcher === "function") {
        try {
          railSwitcherHandle = PQTeacher.renderCourseSwitcher(railSwitcherSlot, { variant: "rail" }) || null;
        } catch (err) { console.error("Rail course switcher failed:", err); }
      } else {
        railSwitcherSlot.textContent = "";
      }
      if (allowed && globalThis.PQTeacher && PQTeacher.renderBanner) {
        const b = PQTeacher.renderBanner({ projectRoot: main });
        if (b) { demoBannerHost.replaceChildren(b); demoBannerHost.style.paddingTop = "12px"; }
      } else {
        demoBannerHost.textContent = "";
        demoBannerHost.style.paddingTop = "0";
      }
      if (lastTeacherState !== null && lastTeacherState !== allowed) {
        PQ.render();
      }
      lastTeacherState = allowed;
    };
    const paintAccessState = (info) => {
      if (!main || !main.isConnected) return;
      paintAllCoursesLink();
      const nextState = info && info.state;
      if (!nextState) return;
      const prevState = lastAccessState;
      lastAccessState = nextState;
      if (prevState === "guest" && nextState === "student") {
        St.boot();
        paintTeacherAccess();
        PQ.render();
      } else if (prevState !== null && prevState !== nextState && (nextState === "guest" || nextState === "student" || nextState === "teacher")) {
        paintTeacherAccess();
        PQ.render();
      }
    };
    shellUnsubs.push(PQ.on("auth-role", () => { paintTeacherAccess(); paintReviewBanner(); }));
    shellUnsubs.push(PQ.on("auth-access", (info) => { paintAccessState(info); paintReviewBanner(); }));
    shellUnsubs.push(PQ.on("class-status", () => { paintAllCoursesLink(); paintReviewBanner(); }));
    shellUnsubs.push(PQ.on("pacing-updated", () => {
      if (!main || !main.isConnected) return;
      paintReviewBanner();
      const curHash = decodeURIComponent(location.hash.slice(1)) || "home";
      if (curHash === "home" || curHash === "progress" || curHash.startsWith("world-")) {
        PQ.render();
      }
    }));
    shellUnsubs.push(PQ.on("pack-loaded", () => {
      if (!main || !main.isConnected) return;
      const curHash = decodeURIComponent(location.hash.slice(1)) || "home";
      if (curHash === "home" || curHash === "progress") {
        PQ.render();
      }
    }));
    paintTeacherAccess();
    paintReviewBanner();
  };

  function paintPy() {
    if (!pyStat || !pyStat.isConnected) return;
    const s = Py.status;
    pyStat.dataset.s = s;
    pyStat.lastChild.textContent = s === "ready"
      ? (Py.detail || "Python 3.12 ready")
      : s === "error" ? "Python could not load" : (Py.detail || "Python is starting…");
    if (hudPy) {
      hudPy.dataset.s = s;
      hudPy.lastChild.textContent = s === "ready" ? "Py ready" : s === "error" ? "Py error" : "Py loading…";
    }
  }

  const EXPLORER_TIER_CLS = ["", "t1", "t2", "t3", "t4", "t5", "t6", "t7"];
  PQ.explorerRankBadge = (rank, tier = 1) => {
    const t = Math.max(1, Math.min(7, Math.round(Number(tier) || 1)));
    return h("span.pill.pq-rank-pill." + (EXPLORER_TIER_CLS[t] || "t1"), { title: "Explorer Rank (Tier " + t + " of 7)" }, String(rank || "Rookie"));
  };

  let crumbs = [];
  function paintHud() {
    if (!hud || !hud.isConnected) return;
    const s = S(), L = St.levelInfo(), sk = St.skin(), lm = St.getLeagueMetrics();
    const inReview = PQ.isReviewMode();
    const title = h("div.hud-title", crumbs.map((c, i) => [i ? h("span.sep", "/") : null, c[1] && i < crumbs.length - 1 ? PQ.link(c[1], null, c[0]) : h("span", c[0])]));
    hud.replaceChildren(...[
      title,
      hudHelpBtn,
      hudPy,
      inReview ? null : PQ.link("league", {
        class: "hud-chip hud-league",
        title: "League Score: " + PQ.fmtNum(lm.league_score) + " / 1,000 (" + lm.explorer_rank + ")",
        "aria-label": "League Score " + PQ.fmtNum(lm.league_score) + ", " + lm.explorer_rank
      }, Sprites.icon("league", 17), h("span", PQ.fmtNum(lm.league_score))),
      h("span.hud-chip.fire", { title: "Days in a row", "aria-label": s.streak.count + " day streak" }, Sprites.icon("flame", 18), h("span", s.streak.count)),
      h("span.hud-chip", { title: "Total XP", "aria-label": PQ.fmtNum(s.xp) + " total XP" }, Sprites.icon("bolt", 18), h("span", PQ.fmtNum(s.xp))),
      PQ.link("profile", { class: "hud-me", "aria-label": "Your profile, Level " + L.level + ", " + lm.explorer_rank },
        Sprites.img("avatar", 34, Sprites.skinSwap(sk)),
        h("div.hud-me-t", h("div.hud-me-n", h("span", s.name || (PQ.isTeacher() ? "Teacher" : PQ.isRoster() ? ((globalThis.PQCloud && PQCloud.getRosterIdentity && PQCloud.getRosterIdentity() && (PQCloud.getRosterIdentity().fullName || PQCloud.getRosterIdentity().studentNo)) || "Student") : PQ.isGuest() ? "Guest" : "Player")), h("span.dim", "Lv " + L.level)), PQ.bar(L.frac, "thin", "XP progress to next level"))
      )
    ].filter(Boolean));
  }

  PQ.render = () => {
    if (!main || !main.isConnected) return;
    try {
      if (globalThis.PQHelp && typeof PQHelp.dismissActiveTooltip === "function") PQHelp.dismissActiveTooltip();
      else document.querySelectorAll(".pq-tip-pop").forEach((n) => n.remove());
    } catch {}
    const hash = decodeURIComponent(location.hash.slice(1)) || "home";
    const allRoutes = [...packRoutes, ...coreRoutes];
    let found = null, m = null;
    for (const r of allRoutes) { m = r.re.exec(hash); if (m) { found = r; break; } }
    if (current && current.destroy) { try { current.destroy(); } catch (e) { console.error(e); } }
    let v;
    let activeSectionOverride = null;
    if (!found) {
      const navMatch = PQ.getActiveNavigation().find((n) => n && n.route === hash && !n.teacherOnly);
      if (navMatch) {
        activeSectionOverride = navMatch.route;
        const pack = PQ.getActivePack();
        v = {
          el: h("div.stack",
            h("div",
              h("div.eyebrow", PQ.getActiveCourseShortTitle() + " · Coming soon"),
              h("h1", navMatch.label),
              h("p", "Interactive " + navMatch.label + " activities for " + PQ.getActiveCourseTitle() + " are being prepared.")
            ),
            h("div.card.stack",
              h("p.small", (pack && pack.tagline) || "Explore the weekly roadmap or experiment in the Python 3.12 Sandbox while this mode is being built."),
              h("div.row",
                h("button.btn", { type: "button", onclick: () => PQ.go("home") }, "View Course Roadmap"),
                h("button.btn.plain", { type: "button", onclick: () => PQ.go("sandbox") }, "Open Sandbox")
              )
            )
          ),
          crumbs: [[navMatch.label]],
          section: navMatch.route
        };
      } else {
        found = coreRoutes[0];
        m = ["home"];
      }
    }
    if (!v && found) {
      if (found.section === "teacher" && !PQ.isTeacher()) {
        v = {
          el: h("div.stack",
            h("div", h("div.eyebrow", "Protected area"), h("h1", "Teacher access only")),
            h("div.note.warn", "This page is available only to verified teacher accounts. Guest and student sessions cannot open or use teacher tools."),
            h("div", h("button.btn", { type: "button", onclick: () => PQ.go("home") }, "Back to Campaign"))
          ),
          crumbs: [["Teacher"]]
        };
      } else {
        try { v = found.fn(...m.slice(1)) || {}; }
        catch (e) { console.error(e); v = { el: h("div.note.bad", "This page could not be drawn: " + e.message), crumbs: [["Error"]] }; }
      }
    }
    current = v;
    crumbs = v.crumbs || [];
    main.replaceChildren(v.el);
    const activePack = PQ.getActivePack();
    const brandTitle = activePack && activePack.shortTitle ? ("PyQuest · " + activePack.shortTitle) : "PyQuest Arena";
    document.title = (crumbs.length ? crumbs[crumbs.length - 1][0] + " · " : "") + brandTitle;
    const activeSec = v.section || activeSectionOverride || (found && found.section) || "home";
    document.querySelectorAll(".nav-i").forEach((a) => {
      const on = a.dataset.sec === activeSec;
      a.classList.toggle("on", on);
      if (on) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    paintHud();
    if (typeof PQ._paintReviewBanner === "function") PQ._paintReviewBanner();
    window.scrollTo(0, 0);
    if (hasRenderedOnce) {
      try { main.focus({ preventScroll: true }); } catch {}
    }
    hasRenderedOnce = true;
    if (v.after) requestAnimationFrame(v.after);
  };

  // ------------------------------------------------------------ helpers
  const missionIcon = { quiz: "puzzles", code: "sandbox", bug: "bughunt", bot: "codebots", parsons: "puzzles", decompose: "bulb" };
  function nextAfter(id) {
    const w = St.worldOfMission[id];
    if (!w) return null;
    const i = w.missions.findIndex((m) => m.id === id);
    const later = [...w.missions.slice(i + 1), ...w.missions.slice(0, i)].find((m) => !St.isDone(m));
    if (later) return later;
    const nw = C.worlds[w.n];
    return nw && St.unlocked(nw) ? nw.missions.find((m) => !St.isDone(m)) || null : null;
  }
  PQ.nextButtons = (id) => {
    const n = nextAfter(id), w = St.worldOfMission[id];
    return [
      n ? h("button.btn", { type: "button", onclick: () => PQ.go("mission-" + n.id) }, "Next mission") : null,
      w ? h("button.btn.plain", { type: "button", onclick: () => PQ.go("world-" + w.id) }, "Back to " + w.name) : h("button.btn.plain", { type: "button", onclick: () => PQ.go("home") }, "Back to Campaign")
    ];
  };
  const diffDots = (d) => {
    const v = Math.max(1, Math.min(4, Number(d) || 1));
    return h("span.small.dim", { title: "Difficulty " + v + " of 4", "aria-label": "Difficulty " + v + " of 4" }, h("span", { "aria-hidden": "true" }, "●".repeat(v) + "○".repeat(4 - v)));
  };
  PQ.missionRow = (m, w) => {
    const meta = St.missionMeta(m), ck = St.canonicalIdOf(m), k = St.keyOf(m);
    const d = S().done[ck] || S().done[k];
    const solvedEv = S().evidence && ((S().evidence[ck] && S().evidence[ck].solvedAt) || (S().evidence[k] && S().evidence[k].solvedAt));
    const isSolved = !!(d || solvedEv);
    const locked = !St.unlocked(w);
    const tag = locked ? "div.mrow.locked" : ("a.mrow" + (isSolved ? ".done" : ""));
    return h(tag, { href: locked ? null : "#mission-" + m.id, "aria-disabled": locked ? "true" : null },
      h("span.mrow-k", Sprites.icon(isSolved ? "check" : (missionIcon[m.type] || "sandbox"), 20)),
      h("span", h("div.mrow-t", meta.title), h("div.mrow-s", h("span.pill", meta.kind), diffDots(meta.diff), meta.skills.map((skId) => { const sk = C.skills.find((x) => x.id === skId); return sk ? sk.name : skId; }).join(", "))),
      h("span.mrow-r", d ? PQ.stars(d.stars) : isSolved ? h("span.pill.ok", "Done") : locked ? [Sprites.icon("lock", 14), "Locked"] : h("span", "+" + meta.xp + " XP"))
    );
  };

  // ------------------------------------------------------------ Step 3 pacing, weekly progress & checkpoint helpers
  function getPacingProgress() {
    if (!globalThis.PQPacing || typeof PQPacing.computeStudentProgress !== "function") return null;
    try {
      return PQPacing.computeStudentProgress({ state: S() });
    } catch (err) {
      console.error("Pacing calculation skipped:", err);
      return null;
    }
  }

  function lockedWeekView(wk, crumbs) {
    const lock = globalThis.PQPacing && typeof PQPacing.isWeekUnlocked === "function"
      ? PQPacing.isWeekUnlocked(wk, { state: S() })
      : null;
    if (!lock || lock.unlocked || !lock.hasCalendar) return null;
    const eff = PQPacing.getEffectivePacing({ state: S() });
    const openTxt = lock.openDate
      ? ("Scheduled to open on " + PQPacing.formatDateShort(lock.openDate) + ".")
      : "Your teacher has not opened this week yet.";
    const curW = worldOf(eff.currentWeek || 1);
    return {
      el: h("div.card.stack.pq-locked-week-card", { data: { pqLockedWeek: String(wk) } },
        h("div.eyebrow", "Week " + wk + " · Locked"),
        h("h1", "Week " + wk + " is not open yet"),
        h("p", openTxt + " Keep working on Practice and Challenge items in your open weeks."),
        h("div.row",
          curW ? h("button.btn", { type: "button", onclick: () => PQ.go("world-" + curW.id) }, "Go to Week " + curW.n) : null,
          h("button.btn.plain", { type: "button", onclick: () => PQ.go("progress") }, "Weekly Progress"),
          h("button.btn.plain", { type: "button", onclick: () => PQ.go("home") }, "Back to Campaign")
        )
      ),
      crumbs: crumbs || [["Campaign", "home"], ["Week " + wk]]
    };
  }

  function partPillClass(part) {
    const p = String(part || "").toLowerCase();
    if (p === "core") return "pill blue";
    if (p === "checkpoint") return "pill ok";
    if (p === "challenge") return "pill yolk";
    return "pill";
  }

  function openNextAction(act) {
    if (act && (act.isCrossCourse || act.source === "cross_course") && globalThis.PQReviewBridge && typeof PQReviewBridge.jumpToReviewSuggestion === "function") {
      const sug = act.suggestion || {
        reviewCourseId: act.reviewCourseId || act.courseId,
        reviewCourseShortTitle: act.reviewCourseShortTitle,
        reviewCourseTitle: act.reviewCourseTitle,
        itemId: act.itemId,
        title: act.title,
        week: act.week,
        route: act.route,
        skillId: act.skillId,
        skillLabel: act.skillLabel,
        returnCourseId: act.returnCourseId || PQ.getActiveCourseId(),
        returnCourseShortTitle: act.returnCourseShortTitle || PQ.getActiveCourseShortTitle(),
        returnCourseTitle: act.returnCourseTitle || PQ.getActiveCourseTitle(),
        returnClassId: act.returnClassId,
        returnItemId: act.returnItemId,
        returnItemTitle: act.returnItemTitle,
        returnHash: act.returnHash || (location.hash || "#home")
      };
      PQReviewBridge.jumpToReviewSuggestion(sug);
      return;
    }
    PQ.go((act && act.route) || "home");
  }

  function renderNextForYouCard(prog) {
    if (!prog || !prog.nextForYou || !prog.nextForYou.primary) return null;
    const primary = prog.nextForYou.primary;
    const queue = Array.isArray(prog.nextForYou.queue) ? prog.nextForYou.queue : [];
    const isCross = Boolean(primary.isCrossCourse || primary.source === "cross_course");
    let upNext = queue.slice(1, 4);
    if (!isCross && !upNext.some((q) => q && (q.isCrossCourse || q.source === "cross_course"))) {
      const topCross = queue.slice(4).find((q) => q && (q.isCrossCourse || q.source === "cross_course"));
      if (topCross) {
        upNext = upNext.slice(0, 2).concat([topCross]);
      }
    }
    const partLabel = primary.kind === "checkpoint"
      ? "CHECKPOINT"
      : primary.kind === "core" || primary.kind === "catchup"
        ? "CORE"
        : primary.kind === "review"
          ? (isCross && primary.reviewCourseShortTitle ? (primary.reviewCourseShortTitle + " REVIEW") : "REVIEW")
          : primary.kind === "challenge"
            ? "CHALLENGE"
            : "PRACTICE";
    return h("section.card.pq-next-card", {
      "aria-label": "Next for you",
      data: {
        pqNextKind: primary.kind,
        pqNextWeek: String(primary.week || ""),
        pqNextCrossCourse: isCross ? String(primary.reviewCourseId || primary.courseId || "") : ""
      }
    },
      h("div.pq-next-main",
        h("div.row", { style: { gap: "8px" } },
          h("span.eyebrow", "Next for you"),
          h("span", { class: isCross ? "pill blue" : partPillClass(primary.part || primary.kind) }, partLabel),
          primary.week ? h("span.pill", (isCross && primary.reviewCourseShortTitle ? (primary.reviewCourseShortTitle + " ") : "") + "Week " + primary.week) : null,
          prog.isReview ? h("span.pill.blue", "Open for review") : null
        ),
        h("h2.pq-next-title", primary.title),
        h("p.small.dim.pq-next-reason", primary.reason)
      ),
      h("div.pq-next-actions",
        h("button.btn.big", {
          type: "button",
          data: { pqNextAction: "primary" },
          onclick: () => openNextAction(primary)
        }, primary.cta || "Start")
      ),
      upNext.length
        ? h("div.pq-next-queue",
            h("span.small.dim", "Up next: "),
            upNext.map((q) => {
              const qCross = Boolean(q.isCrossCourse || q.source === "cross_course");
              return h("a.pq-next-chip", {
                href: "#" + (q.route || "home"),
                onclick: qCross ? (e) => { e.preventDefault(); openNextAction(q); } : null
              },
                qCross
                  ? ((q.reviewCourseShortTitle || String(q.reviewCourseId || q.courseId || "Review").toUpperCase()) + " · " + q.title)
                  : ((q.week ? ("W" + q.week + " · ") : "") + q.title)
              );
            })
          )
        : null
    );
  }

  function renderWeeklyProgressStrip(prog) {
    if (!prog) return null;
    const tw = prog.thisWeek;
    const cp = tw.checkpoint;
    const statusCls = prog.isReview ? "pill blue" : ("pill" + (prog.statusTone ? (" " + prog.statusTone) : ""));
    const statusText = prog.isReview ? "Practice only" : prog.statusLabel;
    const cpSummary = prog.isReview
      ? "All built weeks unlocked · No checkpoints or grades"
      : cp
        ? (cp.excused
            ? "Checkpoint excused"
            : cp.effectiveScore != null
              ? ("Checkpoint " + Math.round(cp.effectiveScore) + "%" + (cp.isLate ? " (Late)" : ""))
              : (cp.dueHint ? ("Checkpoint · " + cp.dueHint) : "Checkpoint open"))
        : (tw.isExamWeek ? "Exam week" : "No checkpoint due");
    return h("section.card.pq-progress-strip", { "aria-label": "Weekly progress summary", data: { pqStatusLabel: statusText } },
      h("div.pq-progress-strip-top",
        h("div.row", { style: { gap: "8px" } },
          h("strong", "Week " + tw.week + " CORE"),
          h("span.num.small", tw.coreDone + "/" + tw.coreTotal),
          h("span", { class: statusCls, data: { pqStatusPill: "true" } }, statusText)
        ),
        h("div.row", { style: { gap: "8px" } },
          h("span.small.dim", cpSummary),
          h("button.btn.plain.sm", { type: "button", onclick: () => PQ.go("progress") }, "Weekly progress")
        )
      ),
      h("div.pq-progress-strip-bar", PQ.bar(tw.coreTotal > 0 ? (tw.coreDone / tw.coreTotal) : 0, tw.coreTotal > 0 && tw.coreDone >= tw.coreTotal ? "ok" : "blue", "Week " + tw.week + " CORE progress"))
    );
  }

  function getActiveDiagnostic() {
    const pk = PQ.getActivePack();
    const diag = (pk && pk.diagnostic) || (C && C.diagnostic) || null;
    if (!diag || typeof diag !== "object" || !Array.isArray(diag.items) || !diag.items.length) return null;
    return diag;
  }

  function getSavedDiagnosticResult(diagId) {
    if (!diagId) return null;
    const cid = PQ.getActiveCourseId();
    const pacing = (globalThis.PQCloud && typeof PQCloud.getCachedPacing === "function")
      ? PQCloud.getCachedPacing(cid)
      : null;
    if (pacing && Array.isArray(pacing.diagnostics)) {
      const hit = pacing.diagnostics.find((d) => d && d.diagnostic_id === diagId);
      if (hit) return hit;
    }
    const st = S();
    if (st && st.diagnostics && st.diagnostics[diagId]) return st.diagnostics[diagId];
    return null;
  }

  function renderDiagnosticBanner(weekContext) {
    const diag = getActiveDiagnostic();
    if (!diag || PQ.isReviewMode()) return null;
    if (weekContext !== "home" && weekContext !== 1) return null;
    const saved = getSavedDiagnosticResult(diag.id);
    const skillScores = (saved && saved.skill_scores && typeof saved.skill_scores === "object") ? saved.skill_scores : null;
    const totalSkills = skillScores ? Object.keys(skillScores).length : (Array.isArray(diag.skills) ? diag.skills.length : 0);
    const weakList = (saved && Array.isArray(saved.weak_skills)) ? saved.weak_skills : [];
    const strongCount = skillScores ? Math.max(0, totalSkills - weakList.length) : 0;

    const titleTxt = diag.bannerTitle || "CP1 Placement Check (Not graded)";
    let bodyTxt = diag.bannerBody || "Quick check of CP1 Python foundations. Does not count toward your grade.";
    if (saved) {
      const strongLabel = diag.skillsLabel || (PQ.getActiveCourseId() === "dsa" ? "CP1 & CP2 skills" : "CP1 skills");
      bodyTxt = weakList.length > 0
        ? ("Completed · " + strongCount + " of " + totalSkills + " strong · Review suggested for " + weakList.length + " skill" + (weakList.length === 1 ? "" : "s") + ".")
        : ("Completed · Strong across all " + totalSkills + " " + strongLabel + ".");
    }
    return h("section.card.pq-diag-banner", { data: { pqDiagnosticBanner: diag.id } },
      h("div.grow.stack", { style: { gap: "4px" } },
        h("div.row", { style: { gap: "8px" } },
          h("span.pill.blue", "Not graded"),
          saved ? h("span.pill.ok", "Completed") : h("span.pill", diag.items.length + " questions")
        ),
        h("h3", titleTxt),
        h("p.small.dim", bodyTxt)
      ),
      h("div.row",
        h("button.btn" + (saved ? ".plain" : ".blue"), {
          type: "button",
          data: { pqDiagnosticCta: "true" },
          onclick: () => PQ.go("diagnostic")
        }, saved ? "View results / Retake" : "Start diagnostic")
      )
    );
  }

  function renderInClassScheduleCard(pack) {
    if (PQ.isReviewMode()) return null;
    const cid = PQ.getActiveCourseId();
    if (!cid || cid === "cp1") return null;
    const sched = (globalThis.PQPlatform && typeof PQPlatform.getInClassSchedule === "function")
      ? PQPlatform.getInClassSchedule(cid)
      : null;
    const rawPackSched = pack && typeof pack.inClassSchedule === "string" ? pack.inClassSchedule.trim() : "";
    const hoursLabel = (sched && sched.hoursLabel) || (cid === "cp2" ? "5 h / week" : cid === "dsa" ? "3 h / week" : "");
    const bodyText = (sched && sched.text) || rawPackSched;
    if (!bodyText) return null;
    const hasProjRoute = cid === "cp2" || cid === "dsa" || (pack && Array.isArray(pack.projects) && pack.projects.length > 0);
    return h("section.card.pq-schedule-strip", {
      "aria-label": "Weekly in-class schedule",
      data: { pqScheduleCard: cid }
    },
      h("div.grow.stack", { style: { gap: "3px" } },
        h("div.row", { style: { gap: "8px" } },
          h("span.eyebrow", "Weekly in-class schedule"),
          hoursLabel ? h("span.pill.blue", hoursLabel) : null
        ),
        h("p.small", bodyText)
      ),
      hasProjRoute
        ? h("button.btn.plain.sm", {
            type: "button",
            data: { pqOpenProjects: "true" },
            onclick: () => PQ.go("projects")
          }, "Project Lab")
        : null
    );
  }

  // ------------------------------------------------------------ home: campaign map
  PQ.route(/^home$/, "home", () => {
    const pack = PQ.getActivePack();
    const idMeta = (pack && pack.identity) || {};
    const allWorlds = Array.isArray(C.worlds) ? C.worlds : [];
    const isReviewMode = PQ.isReviewMode();
    const builtSummary = (globalThis.PQReviewBridge && typeof PQReviewBridge.getBuiltWeeksSummary === "function")
      ? PQReviewBridge.getBuiltWeeksSummary(pack, C)
      : null;
    const builtWeekSet = builtSummary ? new Set(builtSummary.builtWeekNums) : null;
    const worlds = (isReviewMode && builtWeekSet)
      ? allWorlds.filter((w) => builtWeekSet.has(Number(w.n || w.week)))
      : allWorlds;
    const total = worlds.reduce((a, w) => a + ((w.missions && w.missions.length) || 0), 0);
    const doneN = worlds.reduce((a, w) => a + St.progress(w).n, 0);
    const isComingSoon = !isReviewMode && (Boolean(pack && pack.status === "coming_soon") || (allWorlds.length > 0 && total === 0));
    const wkCount = worlds.length || (isReviewMode ? 0 : (pack && Array.isArray(pack.weeks) ? pack.weeks.length : 0));
    const numWords = { 1: "One", 2: "Two", 3: "Three", 4: "Four", 5: "Five", 6: "Six", 7: "Seven", 8: "Eight", 9: "Nine", 10: "Ten", 11: "Eleven", 12: "Twelve", 13: "Thirteen", 14: "Fourteen", 15: "Fifteen", 16: "Sixteen" };
    const worldWord = numWords[wkCount] || String(wkCount);
    const eyebrowTxt = idMeta.campaignEyebrow || idMeta.footerLabel || ((wkCount ? wkCount + " weeks · " : "") + PQ.getActiveCourseTitle());
    const headingTxt = isReviewMode
      ? (PQ.getActiveCourseShortTitle() + " Review Practice")
      : (idMeta.campaignTitle || (wkCount > 0 ? (worldWord + (wkCount === 1 ? " world, one course" : " worlds, one course")) : PQ.getActiveCourseTitle()));

    if (!worlds.length) {
      const retCtx = (isReviewMode && globalThis.PQReviewBridge && PQReviewBridge.getReturnContext)
        ? PQReviewBridge.getReturnContext(PQ.getActiveCourseId())
        : null;
      const emptyMap = h("section.map.stack",
        h("div.map-head",
          h("div", h("div.eyebrow", eyebrowTxt), h("h1", PQ.getActiveCourseTitle())),
          h("span.pill.blue", isReviewMode ? "Open for review" : "Coming soon")
        ),
        isReviewMode
          ? h("div.note", { data: { pqBuiltWeeksNote: "true" } }, "Showing built weeks only. More weeks appear as they are added.")
          : null,
        h("div.card.stack",
          h("h2", isReviewMode ? ("No built weeks in " + PQ.getActiveCourseShortTitle() + " yet") : (PQ.getActiveCourseShortTitle() + " content is on the way")),
          h("p", isReviewMode
            ? "More weeks will appear here as they are added. You can still use the Python Sandbox anytime."
            : ((pack && pack.tagline) || "Weekly worlds and missions for this course are being prepared. Use the Python Sandbox anytime.")),
          h("div.row",
            retCtx ? h("button.btn.blue", { type: "button", onclick: () => PQReviewBridge.returnToMainCourse(retCtx) }, "Return to " + (retCtx.fromCourseShortTitle || retCtx.fromCourseId.toUpperCase())) : null,
            h("button.btn", { type: "button", onclick: () => PQ.go("sandbox") }, "Open Sandbox"),
            canShowAllCourses() ? h("button.btn.plain", { type: "button", onclick: () => globalThis.PQPlatform && PQPlatform.showCourseHome && PQPlatform.showCourseHome() }, "← All courses") : null
          )
        )
      );
      return { el: h("div.home", emptyMap, homeSide()), crumbs: [["Campaign"]] };
    }

    const prog = !isComingSoon ? getPacingProgress() : null;
    const cur = St.currentWorld();
    const grid = h("div.map-grid");
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "map-path"); svg.setAttribute("aria-hidden", "true");
    const nodes = worlds.map((w) => {
      const lock = prog && prog.locksByWeek && prog.locksByWeek[w.n]
        ? prog.locksByWeek[w.n]
        : (globalThis.PQPacing ? PQPacing.isWeekUnlocked(w.n, { state: S() }) : null);
      const parts = prog && prog.partsByWeek && prog.partsByWeek[w.n] ? prog.partsByWeek[w.n] : null;
      const p = parts && parts.coreTotal > 0 ? { n: parts.coreDone, total: parts.coreTotal } : St.progress(w);
      const open = isReviewMode ? true : (lock ? lock.unlocked : St.unlocked(w));
      const done = p.total > 0 && p.n === p.total;
      const upcoming = !isReviewMode && p.total === 0 && (!lock || !lock.hasCalendar);
      const boss = !isReviewMode && w.boss ? (C.bosses || []).find((b) => b.id === w.boss) : null;
      const bs = boss ? St.bossState(boss) : null;
      const cpRow = !isReviewMode && prog && prog.checkpoints ? prog.checkpoints.find((c) => c.week === w.n) : null;
      const spot = h("span.node-spot", safeArt(w.sprite, 56, null, ""), h("span.node-n", w.n), (!isComingSoon && w === cur) ? h("span.node-bot", Sprites.img("avatar", 30, Sprites.skinSwap(St.skin()))) : null);
      const prevW = worldOf(w.n - 1);
      const openDateShort = lock && lock.openDate && globalThis.PQPacing ? PQPacing.formatDateShort(lock.openDate) : "";
      const lockLabel = (lock && lock.hasCalendar && openDateShort) ? ("Opens " + openDateShort) : "Locked";
      const lockMsg = (lock && lock.hasCalendar)
        ? (openDateShort ? ("Opens on " + openDateShort + ". Finish Practice or Challenge items in your open weeks first.") : "Your teacher has not opened this week yet.")
        : ("Finish half of " + (prevW ? prevW.name : "the previous week") + " to open it.");
      const el = h(open ? "a.node" : "button.node", {
        href: open ? "#world-" + w.id : null,
        type: open ? null : "button",
        class: (done ? "done " : "") + (!isComingSoon && w === cur ? "here " : "") + (open ? "" : "locked"),
        data: { pqWeek: String(w.n), pqUnlocked: String(open) },
        onclick: open ? null : () => PQ.toast("Week " + w.n + " is locked", lockMsg, Sprites.icon("lock", 24))
      },
        spot, h("span.node-name", w.name), h("span.node-sub", w.topic),
        h("span.node-prog", upcoming
          ? h("span.pill", "Coming soon")
          : open
            ? [
                isReviewMode && p.total === 0
                  ? ((parts ? parts.all.length : 0) + " practice items")
                  : ("CORE " + p.n + "/" + p.total),
                !isReviewMode && cpRow && cpRow.effectiveScore != null
                  ? h("span.pill." + (cpRow.isLate ? "warn" : "ok"), Math.round(cpRow.effectiveScore) + "%")
                  : (bs ? (bs.down ? h("span.pill.ok", "boss down") : h("span.pill", boss.name.split(" ")[0] + " " + Math.round(bs.frac * 100) + "%")) : null)
              ]
            : [Sprites.icon("lock", 14), lockLabel])
      );
      grid.append(el);
      return el;
    });
    grid.prepend(svg);
    const layout = () => {
      if (!grid.isConnected || !nodes.length) return;
      const cols = Math.max(1, getComputedStyle(grid).gridTemplateColumns.split(" ").length);
      nodes.forEach((n, i) => { const r = Math.floor(i / cols), c = i % cols; n.style.order = r * cols + (r % 2 ? cols - 1 - c : c) + 1; });
      const g = grid.getBoundingClientRect();
      const pts = nodes.map((n) => { const b = n.querySelector(".node-spot").getBoundingClientRect(); return [b.left - g.left + b.width / 2, b.top - g.top + b.height / 2]; });
      svg.setAttribute("viewBox", `0 0 ${g.width} ${g.height}`);
      svg.replaceChildren();
      for (let i = 1; i < pts.length; i++) {
        const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
        const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
        const my = (y0 + y1) / 2;
        path.setAttribute("d", y0 === y1 ? `M${x0} ${y0} L${x1} ${y1}` : `M${x0} ${y0} C${x0} ${my} ${x1} ${my} ${x1} ${y1}`);
        if (isReviewMode || St.unlocked(worlds[i])) path.setAttribute("class", "walked");
        svg.append(path);
      }
    };
    const ro = new ResizeObserver(() => layout());
    ro.observe(grid);
    const totalCatalog = globalThis.PQMastery && PQMastery.collectAllItems ? PQMastery.collectAllItems().length : total;
    const builtWeeksNote = (isReviewMode && builtSummary && builtSummary.hasUnbuiltWeeks)
      ? h("div.note", { style: { marginBottom: "14px" }, data: { pqBuiltWeeksNote: "true" } },
          "Showing built weeks only. More weeks appear as they are added."
        )
      : null;
    const comingSoonBanner = isComingSoon
      ? h("div.note", { style: { marginBottom: "14px" } },
          h("b", PQ.getActiveCourseTitle() + " (" + PQ.getActiveCourseShortTitle() + ") · Roadmap preview. "),
          (pack && pack.tagline ? pack.tagline + " — " : "") + "Interactive missions for these weeks are coming soon. Click any week to inspect its syllabus outcomes or open the Python Sandbox."
        )
      : null;
    const diagBanner = renderDiagnosticBanner("home");
    const nextCard = prog ? renderNextForYouCard(prog) : null;
    const progressStrip = prog ? renderWeeklyProgressStrip(prog) : null;
    const scheduleCard = !isComingSoon ? renderInClassScheduleCard(pack) : null;
    const rawTagline = (!isReviewMode && !isComingSoon && pack && pack.tagline) ? String(pack.tagline).trim() : "";
    const taglineTxt = (rawTagline
      && rawTagline.toLowerCase() !== String(headingTxt || "").trim().toLowerCase()
      && rawTagline.toLowerCase() !== String(eyebrowTxt || "").trim().toLowerCase())
      ? rawTagline
      : null;
    const map = h("section.map",
      h("div.map-head",
        h("div",
          h("div.eyebrow", eyebrowTxt),
          h("h1", headingTxt),
          taglineTxt ? h("p.small.dim", { style: { margin: "4px 0 0" } }, taglineTxt) : null
        ),
        h("div.small.dim", isComingSoon
          ? (wkCount + "-week syllabus roadmap")
          : isReviewMode
            ? (worlds.length + " built week" + (worlds.length === 1 ? "" : "s") + " unlocked · " + totalCatalog + " practice activities")
            : (doneN + " of " + total + " campaign missions · " + totalCatalog + " total activities"))
      ),
      builtWeeksNote,
      comingSoonBanner,
      grid
    );
    const mainColumn = (diagBanner || nextCard || progressStrip || scheduleCard)
      ? h("div.stack", ...[diagBanner, nextCard, progressStrip, scheduleCard, map].filter(Boolean))
      : map;
    return { el: h("div.home", mainColumn, homeSide()), crumbs: [["Campaign"]], destroy: () => ro.disconnect(), after: layout };
  });

  // ------------------------------------------------------------ Step 7 Term Projects Workspace (#projects for CP2 & DSA)
  PQ.route(/^projects$/, "projects", () => {
    const cid = PQ.getActiveCourseId();
    const pack = PQ.getActivePack();
    if (cid === "cp1") {
      // Keep CP1's Sensor Project route completely untouched
      setTimeout(() => PQ.go("sensor-project"), 0);
      return { el: h("div.small.dim", "Opening Sensor Project…"), crumbs: [["Sensor Project"]] };
    }
    const mount = h("div.stack.pq-proj-root");
    if (globalThis.PQProjectLab && typeof PQProjectLab.render === "function") {
      const handle = PQProjectLab.render(mount, PQ, pack) || null;
      return {
        el: mount,
        crumbs: (handle && handle.crumbs) || [["Project Lab"]],
        section: "projects",
        destroy: () => {
          if (handle && typeof handle.destroy === "function") {
            try { handle.destroy(); } catch (err) { console.error("PQProjectLab destroy error:", err); }
          }
        }
      };
    }
    return {
      el: h("div.card.stack",
        h("div.eyebrow", PQ.getActiveCourseShortTitle() + " · Project Lab"),
        h("h1", "Term Projects"),
        h("div.note.warn", "Project Lab module is still loading. Please reload or return to Campaign."),
        h("div.row", h("button.btn.plain", { type: "button", onclick: () => PQ.go("home") }, "Back to Campaign"))
      ),
      crumbs: [["Project Lab"]],
      section: "projects"
    };
  });

  // ------------------------------------------------------------ Ungraded Placement Diagnostic (#diagnostic)
  PQ.route(/^diagnostic$/, "home", () => {
    const diag = getActiveDiagnostic();
    const crumbs = [["Campaign", "home"], [diag ? (diag.title || "Placement Check") : "Placement Check"]];
    if (!diag) {
      return {
        el: h("div.card.stack",
          h("div.eyebrow", PQ.getActiveCourseShortTitle() + " · Placement Check"),
          h("h1", "No placement check in this course"),
          h("p.small.dim", "This course does not include a placement check."),
          h("div.row", h("button.btn", { type: "button", onclick: () => PQ.go("home") }, "Back to Campaign"))
        ),
        crumbs
      };
    }

    const host = h("div.stack.pq-diagnostic-view", { data: { pqDiagnosticId: diag.id } });
    const skillLabelById = new Map();
    for (const sk of (Array.isArray(diag.skills) ? diag.skills : [])) {
      if (sk && sk.id) skillLabelById.set(String(sk.id).toLowerCase(), sk.label || sk.name || sk.id);
    }
    const labelForSkill = (skId) => {
      const k = String(skId || "").toLowerCase();
      if (skillLabelById.has(k)) return skillLabelById.get(k);
      if (globalThis.PQReviewBridge && typeof PQReviewBridge.getSkillLabel === "function") {
        return PQReviewBridge.getSkillLabel(skId);
      }
      return String(skId || "Skill").replace(/^cp1:/i, "").replace(/[_-]+/g, " ");
    };

    let destroyed = false;
    let lastResult = null;

    function renderResultsView(res) {
      lastResult = res;
      const skillScores = (res && res.skill_scores && typeof res.skill_scores === "object") ? res.skill_scores : {};
      const weakSkills = (res && Array.isArray(res.weak_skills)) ? res.weak_skills : [];
      const orderedSkillKeys = [];
      const seenSk = new Set();
      for (const sk of (Array.isArray(diag.skills) ? diag.skills : [])) {
        const k = String(sk && sk.id || "").toLowerCase();
        if (k && Object.prototype.hasOwnProperty.call(skillScores, k) && !seenSk.has(k)) {
          seenSk.add(k);
          orderedSkillKeys.push(k);
        }
      }
      for (const k of Object.keys(skillScores)) {
        if (!seenSk.has(k)) { seenSk.add(k); orderedSkillKeys.push(k); }
      }

      const skillCards = orderedSkillKeys.map((skKey) => {
        const row = skillScores[skKey] || { correct: 0, total: 0, score: 0 };
        const pct = Math.max(0, Math.min(100, Math.round(Number(row.score) || 0)));
        const isStrong = pct >= 70;
        return h("div.pq-diag-skill-row", { data: { pqDiagSkill: skKey } },
          h("div.row",
            h("strong.grow", labelForSkill(skKey)),
            h("span.small.dim", (row.correct || 0) + "/" + (row.total || 0)),
            h("span", { class: "pill " + (isStrong ? "ok" : "warn") }, isStrong ? "Strong" : "Review recommended")
          ),
          PQ.bar(pct / 100, isStrong ? "ok" : "warn", labelForSkill(skKey) + " score")
        );
      });

      const reviewSuggestions = [];
      if (weakSkills.length && globalThis.PQReviewBridge && typeof PQReviewBridge.findReviewItemsForSkill === "function") {
        const revCourses = (globalThis.PQCloud && typeof PQCloud.getReviewCourses === "function")
          ? PQCloud.getReviewCourses().map((rc) => String(rc && (rc.course_id || rc.course_key) || "").toLowerCase())
          : [];
        const revSet = new Set(revCourses.filter(Boolean));
        if (revSet.size > 0) {
          for (const wsk of weakSkills) {
            const parsed = PQReviewBridge.parsePrerequisite
              ? PQReviewBridge.parsePrerequisite(wsk, { defaultCourseId: "cp1" })
              : null;
            const targetCid = (parsed && parsed.courseId) || "cp1";
            if (!revSet.has(targetCid)) continue;
            const targetSkill = (parsed && parsed.skillId) || wsk;
            const matches = PQReviewBridge.findReviewItemsForSkill(targetCid, targetSkill, { limit: 1 });
            if (matches && matches[0]) {
              const m = matches[0];
              reviewSuggestions.push({
                reviewCourseId: targetCid,
                reviewCourseShortTitle: targetCid.toUpperCase(),
                itemId: m.itemId,
                title: m.title,
                week: m.week,
                route: m.route,
                skillId: targetSkill,
                skillLabel: labelForSkill(wsk),
                returnCourseId: PQ.getActiveCourseId(),
                returnHash: "#diagnostic"
              });
            }
          }
        }
      }

      const strongScope = diag.skillsLabel || (PQ.getActiveCourseId() === "dsa" ? "CP1 & CP2 foundation skills" : "CP1 foundation skills");
      const reviewBox = weakSkills.length
        ? h("div.card.stack",
            h("div.eyebrow", "Recommended Review (Weeks 1–3)"),
            h("p.small.dim", "These skills are added to your \"Next for you\" path during Weeks 1–3 so you can refresh them anytime."),
            reviewSuggestions.length
              ? h("div.mlist", reviewSuggestions.map((sug) => {
                  const targetLabel = sug.reviewCourseShortTitle || "CP1";
                  return h("div.mrow",
                    h("span.mrow-k", Sprites.icon("puzzles", 18)),
                    h("span.grow",
                      h("div.mrow-t", sug.title),
                      h("div.mrow-s", h("span.pill.blue", sug.skillLabel), targetLabel + " · Week " + sug.week)
                    ),
                    h("button.btn.sm.blue", {
                      type: "button",
                      data: { pqDiagReviewJump: sug.reviewCourseId + ":" + sug.itemId },
                      onclick: () => PQReviewBridge.jumpToReviewSuggestion(sug)
                    }, "Review in " + targetLabel)
                  );
                }))
              : h("div.row", { style: { flexWrap: "wrap", gap: "6px" } },
                  weakSkills.map((sk) => h("span.pill.warn", labelForSkill(sk)))
                )
          )
        : h("div.note.ok", "All " + strongScope + " look strong. You are ready for Week 1.");

      const passedItems = res && res.passed_items != null ? res.passed_items : null;
      const totalItems = res && res.total_items != null ? res.total_items : diag.items.length;
      const overallPct = res && res.overall_score != null ? Math.round(Number(res.overall_score)) : null;

      host.replaceChildren(
        h("div.card.stack.pq-diag-results", { data: { pqDiagResults: "true" } },
          h("div.row",
            h("div.eyebrow.grow", PQ.getActiveCourseShortTitle() + " · " + (diag.title || "CP1 Placement Check")),
            h("span.pill.blue", "Not graded")
          ),
          h("h1", "Placement Check Results"),
          h("p.small.dim", "This check never counts toward your course grade. It only personalizes your review suggestions."),
          h("div.statgrid",
            h("div.statbox", h("b", overallPct != null ? (overallPct + "%") : "—"), h("span", passedItems != null ? (passedItems + " of " + totalItems + " correct") : "Overall")),
            h("div.statbox", h("b", String(Math.max(0, orderedSkillKeys.length - weakSkills.length))), h("span", "Strong skills")),
            h("div.statbox", h("b", String(weakSkills.length)), h("span", "Review recommended")),
            h("div.statbox", h("b", "0%"), h("span", "Grade weight"))
          ),
          h("div.stack.pq-diag-skill-grid", skillCards),
          h("div.row",
            h("button.btn.blue", { type: "button", onclick: () => PQ.go("world-w1") }, "Go to Week 1"),
            h("button.btn.plain", { type: "button", onclick: () => renderQuizView() }, "Retake diagnostic"),
            h("button.btn.plain", { type: "button", onclick: () => PQ.go("home") }, "Back to Campaign")
          )
        ),
        reviewBox
      );
    }

    function renderQuizView() {
      lastResult = null;
      const answers = new Map(); // item_id -> answer string
      const progressText = h("span.small.dim", "0 / " + diag.items.length + " answered");
      const updateProgress = () => {
        progressText.textContent = answers.size + " / " + diag.items.length + " answered";
      };

      const cards = diag.items.map((it, idx) => {
        const badge = h("span.pill", "Not answered");
        const opts = Array.isArray(it.options) ? it.options : [];
        const btnEls = [];
        const optGrid = h("div.opts", opts.map((optText, oi) => {
          const b = h("button.opt" + (String(optText).length > 36 ? ".text" : ""), {
            type: "button",
            "aria-pressed": "false",
            onclick: () => {
              answers.set(it.id, String(optText));
              btnEls.forEach((x, j) => {
                const on = j === oi;
                x.classList.toggle("pq-chk-selected", on);
                x.setAttribute("aria-pressed", String(on));
              });
              badge.className = "pill blue";
              badge.textContent = "Selected";
              updateProgress();
            }
          }, h("kbd", String.fromCharCode(65 + oi)), h("span", String(optText)));
          btnEls.push(b);
          return b;
        }));
        const skillTag = Array.isArray(it.skills) && it.skills[0] ? labelForSkill(it.skills[0]) : "";
        return h("section.card.stack.pq-diag-item", { data: { pqDiagItemId: it.id } },
          h("div.row",
            h("span.eyebrow.grow", "Question " + (idx + 1) + " of " + diag.items.length + (skillTag ? (" · " + skillTag) : "")),
            badge
          ),
          it.title ? h("h3", it.title) : null,
          it.code ? PQ.CodeView(it.code).el : null,
          h("p", PQ.rich(it.q || it.prompt || "Choose the best answer.")),
          optGrid
        );
      });

      const statusBox = h("div.small", { role: "status", "aria-live": "polite" });
      const submitBtn = h("button.btn.big", {
        type: "button",
        data: { pqSubmitDiagnostic: "true" },
        onclick: async () => {
          if (!PQ.hasAppAccess()) {
            statusBox.replaceChildren(PQ.classAccessNotice("Enter your class code to run the placement check."));
            return;
          }
          if (answers.size < diag.items.length) {
            statusBox.replaceChildren(h("div.note.warn", "Please answer all " + diag.items.length + " questions before submitting (" + answers.size + " answered)."));
            return;
          }
          submitBtn.disabled = true;
          submitBtn.textContent = "Checking your skills…";
          statusBox.replaceChildren(h("div.note", "Grading placement check on server (not graded for course score)…"));
          try {
            const cid = PQ.getActiveCourseId();
            const classId = (globalThis.PQCloud && typeof PQCloud.getActiveClassId === "function")
              ? PQCloud.getActiveClassId(cid)
              : null;
            const submissions = diag.items.map((it) => ({
              item_id: it.id,
              mode: "quiz",
              answer: answers.get(it.id) || "",
              skills: Array.isArray(it.skills) ? it.skills : []
            }));
            const res = await PQCloud.submitPlacementDiagnostic(classId, cid, diag.id, submissions);
            if (destroyed) return;
            if (!res || !res.ok) {
              submitBtn.disabled = false;
              submitBtn.textContent = "Check my skills";
              statusBox.replaceChildren(h("div.note.bad", (res && (res.message || res.error)) || "Could not submit diagnostic right now."));
              return;
            }
            if (!PQ.isTeacherDemo()) {
              const st = S();
              if (!st.diagnostics || typeof st.diagnostics !== "object") st.diagnostics = {};
              st.diagnostics[diag.id] = {
                diagnostic_id: diag.id,
                overall_score: res.overall_score,
                passed_items: res.passed_items,
                total_items: res.total_items,
                skill_scores: res.skill_scores || {},
                weak_skills: Array.isArray(res.weak_skills) ? res.weak_skills : [],
                counts_toward_grade: false,
                completed_at: res.completed_at || new Date().toISOString()
              };
              St.save();
            }
            renderResultsView(res);
          } catch (err) {
            if (destroyed) return;
            submitBtn.disabled = false;
            submitBtn.textContent = "Check my skills";
            statusBox.replaceChildren(h("div.note.bad", (err && err.message) || "Submission failed. Your selections are still here."));
          }
        }
      }, "Check my skills");

      const prevSaved = getSavedDiagnosticResult(diag.id);
      host.replaceChildren(
        h("div.card.stack",
          h("div.row",
            h("div.eyebrow.grow", PQ.getActiveCourseShortTitle() + " · Placement Check"),
            h("span.pill.blue", "Not graded"),
            progressText
          ),
          h("h1", diag.title || "CP1 Placement Check"),
          h("p.small.dim", diag.bannerBody || "Answer these short CP1 review questions. Results never affect your grade — they only highlight topics to refresh during Weeks 1–3."),
          PQ.isTeacherDemo() ? PQ.demoNotice("Teacher demo: you can run the check and preview results without saving a student record.") : null
        ),
        ...cards,
        statusBox,
        h("div.row",
          submitBtn,
          prevSaved ? h("button.btn.plain", { type: "button", onclick: () => renderResultsView(prevSaved) }, "View previous results") : null,
          h("button.btn.plain", { type: "button", onclick: () => PQ.go("home") }, "Back to Campaign")
        )
      );
    }

    const onReviewContextReady = () => {
      if (!destroyed && lastResult) renderResultsView(lastResult);
    };
    const offPack = PQ.on("pack-loaded", onReviewContextReady);
    const offAccess = PQ.on("access", onReviewContextReady);

    const existing = getSavedDiagnosticResult(diag.id);
    if (existing) renderResultsView(existing);
    else renderQuizView();

    return {
      el: host,
      crumbs,
      destroy: () => {
        destroyed = true;
        offPack();
        offAccess();
      }
    };
  });

  PQ.route(/^courses$/, "home", () => {
    if (globalThis.PQPlatform && typeof PQPlatform.showCourseHome === "function") {
      setTimeout(() => PQPlatform.showCourseHome(), 0);
      return { el: h("div.small.dim", "Opening courses…"), crumbs: [["Courses"]] };
    }
    return { el: h("div.note", "Course selector is unavailable."), crumbs: [["Courses"]] };
  });

  function homeSide() {
    const s = S(), L = St.levelInfo(), lm = St.getLeagueMetrics();
    const pack = PQ.getActivePack();
    const inReview = PQ.isReviewMode();
    const wkTotal = weekCountOrDefault();
    const totalMissions = (C.worlds || []).reduce((a, w) => a + ((w.missions && w.missions.length) || 0), 0);
    const nameIn = h("input.input", { id: "hero-name", maxlength: "24", placeholder: "Your name or a nickname", value: s.name });
    const me = h("div.card.me-card",
      h("div.me-top", Sprites.img("avatar", 56, Sprites.skinSwap(St.skin())), h("div.grow", h("div.me-lv", "Level " + L.level + (s.title ? " · " + s.title : "")), h("div.me-name", s.name || (PQ.isTeacher() ? "Teacher" : "New player")), h("div.row", { style: { marginTop: "4px", gap: "6px" } }, inReview ? h("span.pill.blue", "Review practice") : PQ.explorerRankBadge(lm.explorer_rank, lm.explorer_tier)))),
      h("div.pq-me-metrics",
        inReview ? null : PQ.link("league", { class: "pq-me-metric" },
          h("span.small.dim", "League Score"),
          h("b.num", PQ.fmtNum(lm.league_score), h("small.dim", " / 1,000")),
          h("span.small.dim", lm.weeks_covered + "/" + wkTotal + " weeks")
        ),
        PQ.link("profile", { class: "pq-me-metric" },
          h("span.small.dim", "Personal XP"),
          h("b.num", PQ.fmtNum(s.xp)),
          h("span.small.dim", PQ.fmtNum(L.into) + "/" + PQ.fmtNum(L.need) + " to Lv " + (L.level + 1))
        )
      ),
      h("div", PQ.bar(L.frac, "", "Level XP progress")),
      h("div.row.small", h("span.hud-chip.fire", Sprites.icon("flame", 16), s.streak.count + "-day streak"), inReview ? h("span.dim", "Practice only") : h("span.dim", "Arena rating " + Math.round(s.arena.rating))),
      (s.name || PQ.isTeacherDemo() || inReview) ? null : h("form.stack", { onsubmit: (e) => { e.preventDefault(); s.name = nameIn.value.trim().slice(0, 24); St.save(); PQ.render(); } },
        h("label.field", { for: "hero-name" }, "What should the league call you?", nameIn), h("button.btn.sm.blue", { type: "submit" }, "Save name"))
    );
    let smartRecCard = null;
    try {
      if (totalMissions > 0 && globalThis.PQHelp && typeof PQHelp.renderRecommendedCard === "function") {
        const allItems = globalThis.PQMastery && PQMastery.collectAllItems ? PQMastery.collectAllItems() : undefined;
        smartRecCard = PQHelp.renderRecommendedCard(s, allItems);
      }
    } catch (err) {
      console.error("Recommended card skipped:", err);
    }
    const nx = St.nextMission();
    const cap = PQ.getActiveCapstone();
    const doneHints = [
      PQ.hasNavRoute("final-prep") ? "Exam Prep" : null,
      cap ? cap.title : null,
      PQ.hasNavRoute("boss") && (C.bosses || []).length ? "a boss raid" : null,
      "the Sandbox"
    ].filter(Boolean);
    const today = nx ? h("div.card.today",
      h("div.eyebrow", "Today's mission · Week " + nx.world.n), h("h2", St.missionMeta(nx.mission).title),
      h("div.small.dim", nx.world.name + " · " + St.missionMeta(nx.mission).kind), h("div.row", diffDots(St.missionMeta(nx.mission).diff), h("span.small", "Reward " + St.missionMeta(nx.mission).xp + " XP")),
      h("button.btn.big", { type: "button", onclick: () => PQ.go("mission-" + nx.mission.id) }, "Start mission"))
      : totalMissions === 0
        ? h("div.card.today",
            h("div.eyebrow", PQ.getActiveCourseShortTitle() + " · Coming soon"),
            h("h2", "Missions coming soon"),
            h("p", "Preview the weekly topics or try code in the Python 3.12 Sandbox."),
            h("button.btn", { type: "button", onclick: () => PQ.go("sandbox") }, "Open Sandbox")
          )
        : h("div.card.today", h("div.eyebrow", "Campaign complete"), h("h2", "Every open mission is done"), h("p", "Try " + doneHints.slice(0, 3).join(", ") + "."));
    const rec = St.recommend();
    const recCard = (rec && C.mis && C.mis[rec.tag]) ? h("div.card.stack", h("div.eyebrow", "Your next practice"), h("h3", C.mis[rec.tag].name), h("p.small", C.mis[rec.tag].fix),
      h("div.row", rec.items.length ? h("button.btn.sm.blue", { type: "button", onclick: () => PQ.go("drill") }, "3-question drill") : null,
        rec.bug ? h("button.btn.sm.plain", { type: "button", onclick: () => PQ.go("play-bug-" + rec.bug) }, "Bug hunt on it") : null)) : null;

    const navItems = PQ.getActiveNavigation().filter((n) => n && !n.teacherOnly && n.route !== "home" && n.route !== "profile" && n.route !== "sandbox" && (!inReview || n.route !== "league"));
    const explicitTiles = navItems.filter((n) => n.showTile === true || (n.showTile !== false && typeof n.tileSub === "string" && n.tileSub.length > 0));
    const tileList = (explicitTiles.length ? explicitTiles : navItems.filter((n) => n.tile !== false)).slice(0, 8);
    const tilesEl = tileList.length
      ? h("div.tiles", tileList.map((n) => PQ.link(n.route, { class: "tile" }, safeIcon(n.icon, 24), h("span", n.tileLabel || n.label, h("small", n.tileSub || (pack && pack.status === "coming_soon" ? "Preview" : "Explore"))))))
      : null;

    const dailyEl = PQ.dailyItem() ? PQ.dailyCard() : null;
    return h("div.side", smartRecCard, me, today, dailyEl, recCard, tilesEl);
  }

  PQ.dailyItem = () => {
    const worlds = C.worlds || [];
    const unlockedNums = worlds.filter(St.unlocked).map((w) => w.n);
    const maxW = PQ.isTeacher() ? Math.max(1, worlds.length) : Math.max(1, ...(unlockedNums.length ? unlockedNums : [1]));
    const pool = (C.bank || []).filter((q) => (q.week || q.w || 1) <= maxW && (q.kind === "predict" || q.kind === "exception" || q.activity_type === "predict" || q.activity_type === "exception"));
    if (!pool.length) return null;
    const utcDay = PQ.utcDayKey();
    if (globalThis.PQDeck && typeof PQDeck.draw === "function" && pool.length) {
      const drawn = PQDeck.draw(pool, { bucket: "daily", count: 1, seed: "daily:" + utcDay, record: false });
      if (drawn && drawn[0]) return drawn[0];
    }
    return C.rng(C.hash("daily" + utcDay)).pick(pool);
  };
  PQ.dailyCard = () => {
    const s = S(), key = PQ.utcDayKey();
    const doneVal = s.daily[key] !== undefined ? s.daily[key] : s.daily[PQ.dayKey()];
    const box = h("div.card.stack", h("div.row", h("div.eyebrow.grow", "Today's Python bite"), h("span.small.dim", Sprites.icon("flame", 14), " " + s.streak.count)));
    if (doneVal !== undefined) {
      box.append(h("p", doneVal === 1 ? "Solved. Come back tomorrow for the next bite." : "Answered. A new bite arrives tomorrow."), PQ.link("lab-daily", null, "See today's bite again"));
      return box;
    }
    box.append(h("button.btn.sm.blue", { type: "button", onclick: () => PQ.go("lab-daily") }, "Take today's bite (1 minute)"));
    return box;
  };

  // ------------------------------------------------------------ a world (active course week — 4-part weekly model)
  PQ.route(/^world-([a-z0-9_-]+)$/, "home", (id) => {
    const w = (C.worlds || []).find((x) => x.id === id);
    if (!w) return { el: h("p", "No such world."), crumbs: [["Campaign", "home"]] };
    const blocked = lockedWeekView(w.n, [["Campaign", "home"], ["Week " + w.n + " · " + w.name]]);
    if (blocked) return blocked;

    const prog = getPacingProgress();
    const parts = (prog && prog.partsByWeek && prog.partsByWeek[w.n])
      || (globalThis.PQPacing ? PQPacing.getWeekParts(w.n, { state: S() }) : null);
    const lock = (prog && prog.locksByWeek && prog.locksByWeek[w.n])
      || (globalThis.PQPacing ? PQPacing.isWeekUnlocked(w.n, { state: S() }) : null);
    const cpSpec = globalThis.PQPacing ? PQPacing.getWeekCheckpointSpec(w.n, { state: S() }) : null;
    const cpRow = prog && prog.checkpoints ? prog.checkpoints.find((c) => c.week === w.n) : null;
    const isReview = !!(prog && prog.isReview) || PQ.isReviewMode();

    if (isReview && parts && parts.all.length === 0) {
      return {
        el: h("div.card.stack",
          h("div.eyebrow", "Week " + w.n + " · Review mode"),
          h("h1", w.name),
          h("div.note", { data: { pqBuiltWeeksNote: "true" } }, "Showing built weeks only. More weeks appear as they are added."),
          h("div.row", h("button.btn", { type: "button", onclick: () => PQ.go("home") }, "Back to built weeks"))
        ),
        crumbs: [["Campaign", "home"], ["Week " + w.n + " · " + w.name]]
      };
    }

    const p = parts && parts.coreTotal > 0 ? { n: parts.coreDone, total: parts.coreTotal } : St.progress(w);
    const open = lock ? lock.unlocked : St.unlocked(w);
    const boss = w.boss ? C.bosses.find((b) => b.id === w.boss) : null;
    const bs = boss ? St.bossState(boss) : null;
    const cat = C.getWeekCatalog ? C.getWeekCatalog(w.n) : { campaign: w.missions, code: [], bugs: [], decompose: [], quiz: [], parsons: [], bots: [], all: [] };
    const mastery = globalThis.PQMastery && PQMastery.computeTopicMastery
      ? PQMastery.computeTopicMastery(w.topicId || w.n, S())
      : null;

    let activeTab = "core";
    let practiceFilter = "all";
    const tabHost = h("div.stack");

    const dueHintTxt = (!isReview && lock && lock.dueAt && globalThis.PQPacing)
      ? ("Checkpoint " + PQPacing.formatDueHint(lock.dueAt).toLowerCase())
      : "";
    const head = h("div.world-head", safeArt(w.sprite, 96), h("div.grow.stack", { style: { gap: "4px" } },
      h("div.row", { style: { gap: "8px" } },
        h("div.eyebrow", "Week " + w.n + " · " + w.topic),
        isReview ? h("span.pill.blue", "Open for review") : null,
        lock && lock.isExamWeek ? h("span.pill.warn", "Exam week") : null,
        dueHintTxt ? h("span.pill", dueHintTxt) : null
      ),
      h("h1", w.name),
      h("p", w.intro),
      w.engineeringFocus ? h("div.small.dim", h("strong", "Engineering focus: "), w.engineeringFocus) : null,
      h("div.row",
        h("div", { style: { width: "220px", maxWidth: "100%" } }, PQ.bar(p.n / Math.max(1, p.total), "ok", "Week CORE progress")),
        h("span.small", "CORE " + p.n + "/" + p.total + " · " + (parts ? parts.all.length : cat.all.length) + " total activities"),
        mastery ? h("span.pill." + (mastery.state === "Mastered" || mastery.state === "Strong" ? "ok" : mastery.state === "Not started" ? "" : "blue"), mastery.state) : null
      )
    ));
    const bossEl = boss ? h("div.card.boss-strip", Sprites.img(PQ.bossSprite(boss), 72), h("div.stack", { style: { gap: "4px" } },
      h("div.eyebrow", "World boss"), h("h3", boss.name), h("p.small.dim", boss.line), PQ.bar(bs.frac, "bad", "Boss health"),
      h("div.small", bs.down ? "Defeated." : PQ.fmtNum(bs.left) + " of " + PQ.fmtNum(boss.hp) + " HP left. Every mission you clear in this world hits it.")),
      h("button.btn", { type: "button", onclick: () => PQ.go("raid-" + boss.id), disabled: !open || null }, bs.down ? "Raid again" : "Raid")) : null;

    const coreList = parts ? parts.core : (w.missions || []);
    const pracList = parts ? parts.practice : cat.all;
    const chalList = parts ? parts.challenge : [];
    const tabs = [
      ["core", "CORE (" + (parts ? (parts.coreDone + "/" + parts.coreTotal) : w.missions.length) + ")"],
      ["practice", "PRACTICE (" + pracList.length + ")"],
      ["challenge", "CHALLENGE (" + chalList.length + ")"]
    ];
    if (!isReview) {
      const cpTag = cpRow && cpRow.effectiveScore != null
        ? ("CHECKPOINT (" + Math.round(cpRow.effectiveScore) + "%)")
        : "CHECKPOINT";
      tabs.push(["checkpoint", cpTag]);
    }
    tabs.push(["review", "Topic Review"]);

    const tabBar = h("div.seg.pq-part-tabs", { role: "tablist", "aria-label": "Week parts" }, tabs.map(([tid, label]) => h("button", {
      type: "button",
      role: "tab",
      class: tid === activeTab ? "on" : "",
      "aria-selected": String(tid === activeTab),
      data: { pqPartTab: tid },
      onclick: () => {
        activeTab = tid;
        [...tabBar.children].forEach((b, idx) => {
          const on = tabs[idx][0] === activeTab;
          b.classList.toggle("on", on);
          b.setAttribute("aria-selected", String(on));
        });
        paintTab();
      }
    }, label)));

    function itemDone(it) {
      if (globalThis.PQPacing && typeof PQPacing.isItemSolved === "function") {
        return PQPacing.isItemSolved(it, S());
      }
      const s = S();
      return !!(s.done[it.id] || (s.evidence && s.evidence[it.id] && s.evidence[it.id].solvedAt));
    }

    function iconForItem(it) {
      const rawType = String(it.activity_type || it.kind || it.type || "").toLowerCase();
      if (rawType === "write_tests") return "check";
      if (rawType === "refactor") return "sandbox";
      const fmt = (globalThis.PQMastery && PQMastery.resolveItemFormat)
        ? PQMastery.resolveItemFormat(it)
        : (rawType || "code");
      if (fmt === "bug" || fmt === "bugbot") return "bughunt";
      if (fmt === "decompose") return "bulb";
      if (fmt === "bot") return "codebots";
      if (fmt === "predict" || fmt === "exception" || fmt === "concept" || fmt === "explain" || fmt === "detective" || fmt === "parsons" || fmt === "trace") return "puzzles";
      return "sandbox";
    }

    function activityRow(it, partLabel) {
      if (it._missionId && St.missionById[it._missionId]) {
        return PQ.missionRow(St.missionById[it._missionId], w);
      }
      const done = itemDone(it);
      const title = globalThis.PQPacing ? PQPacing.itemDisplayTitle(it) : (it.title || it.id);
      const kindLabel = globalThis.PQPacing ? PQPacing.itemKindLabel(it) : (it.kind || it.type || "Activity");
      const hash = globalThis.PQPacing ? PQPacing.routeForItem(it) : ("play-code-" + it.id);
      const skillsTxt = (it.skills || []).map((k) => { const sk = C.skills.find((x) => x.id === k); return sk ? sk.name : k; }).join(", ");
      const locked = !open;
      const tag = locked ? "div.mrow.locked" : ("a.mrow" + (done ? ".done" : ""));
      return h(tag, { href: locked ? null : "#" + hash, "aria-disabled": locked ? "true" : null },
        h("span.mrow-k", Sprites.icon(done ? "check" : iconForItem(it), 20)),
        h("span",
          h("div.mrow-t", title),
          h("div.mrow-s",
            partLabel ? h("span", { class: partPillClass(partLabel) }, partLabel.toUpperCase()) : null,
            h("span.pill", kindLabel),
            diffDots(it.diff || 1),
            skillsTxt
          )
        ),
        h("span.mrow-r", done ? h("span.pill.ok", "Done") : locked ? [Sprites.icon("lock", 14), "Locked"] : h("span.small", "Open →"))
      );
    }

    function switchToTab(tid) {
      const idx = tabs.findIndex((t) => t[0] === tid);
      if (idx >= 0 && tabBar.children[idx]) tabBar.children[idx].click();
    }

    function paintTab() {
      if (activeTab === "core") {
        if (!coreList.length) {
          tabHost.replaceChildren(
            h("div.card.stack",
              h("div.eyebrow", PQ.getActiveCourseShortTitle() + " · Week " + w.n),
              h("h3", "Missions coming soon"),
              h("p.small", "Interactive CORE activities for Week " + w.n + " (" + w.topic + ") are being prepared. Check Topic Review for learning outcomes or practice in the Sandbox."),
              h("div.row",
                h("button.btn.sm", { type: "button", onclick: () => PQ.go("sandbox") }, "Open Sandbox"),
                h("button.btn.sm.plain", { type: "button", onclick: () => PQ.go("home") }, "Back to Campaign")
              )
            )
          );
          return;
        }
        const allCoreDone = coreList.every(itemDone);
        const fastFinishBanner = (open && allCoreDone)
          ? h("div.note.ok.row",
              h("span.grow", h("b", "Week " + w.n + " CORE complete. "), "Keep building depth with Practice, Challenge" + (!isReview && cpSpec && cpSpec.hasItems ? ", or take the Week " + w.n + " Checkpoint." : ".")),
              pracList.length ? h("button.btn.plain.sm", { type: "button", onclick: () => switchToTab("practice") }, "Practice") : null,
              chalList.length ? h("button.btn.plain.sm", { type: "button", onclick: () => switchToTab("challenge") }, "Challenge") : null,
              (!isReview && cpSpec && cpSpec.hasItems) ? h("button.btn.sm", { type: "button", onclick: () => PQ.go("checkpoint-" + w.n) }, "Checkpoint") : null
            )
          : null;
        tabHost.replaceChildren(...[
          h("div.pq-part-intro.small.dim", h("strong", "CORE: "), "Weekly minimum (~60–90 min). Finish these to stay on track."),
          open ? null : h("div.note.warn", "Locked. Finish half of " + (worldOf(w.n - 1) ? worldOf(w.n - 1).name : "the previous week") + " to open this week."),
          fastFinishBanner,
          h("div.mlist", coreList.map((it) => activityRow(it, "core")))
        ].filter(Boolean));
        return;
      }

      if (activeTab === "practice") {
        const formatOf = (it) => {
          const raw = String(it.activity_type || it.kind || it.type || "").toLowerCase();
          if (raw === "write_tests" || raw === "refactor" || raw === "build_structure" || raw === "trace_structure" || raw === "measure_ops") return raw;
          return (globalThis.PQMastery && PQMastery.resolveItemFormat)
            ? PQMastery.resolveItemFormat(it)
            : (raw || "code");
        };
        const isQuizFmt = (f) => ["predict", "exception", "concept", "explain", "detective", "trace", "quiz", "pattern"].includes(f);
        const counts = {
          code: pracList.filter((it) => formatOf(it) === "code" || formatOf(it) === "measure").length,
          build_structure: pracList.filter((it) => formatOf(it) === "build_structure").length,
          trace_structure: pracList.filter((it) => formatOf(it) === "trace_structure").length,
          measure_ops: pracList.filter((it) => formatOf(it) === "measure_ops").length,
          refactor: pracList.filter((it) => formatOf(it) === "refactor").length,
          write_tests: pracList.filter((it) => formatOf(it) === "write_tests").length,
          bug: pracList.filter((it) => formatOf(it) === "bug").length,
          decompose: pracList.filter((it) => formatOf(it) === "decompose").length,
          quiz: pracList.filter((it) => isQuizFmt(formatOf(it))).length,
          parsons: pracList.filter((it) => formatOf(it) === "parsons").length
        };
        const groups = [
          ["all", "All (" + pracList.length + ")"],
          ["build_structure", "Structure Lab (" + counts.build_structure + ")"],
          ["trace_structure", "Trace It (" + counts.trace_structure + ")"],
          ["measure_ops", "Complexity Lab (" + counts.measure_ops + ")"],
          ["code", "Code (" + counts.code + ")"],
          ["refactor", "Refactor (" + counts.refactor + ")"],
          ["write_tests", "Write Tests (" + counts.write_tests + ")"],
          ["bug", "Bug Hunt (" + counts.bug + ")"],
          ["decompose", "Plan & Build (" + counts.decompose + ")"],
          ["quiz", "Predict & Quiz (" + counts.quiz + ")"],
          ["parsons", "Parsons (" + counts.parsons + ")"]
        ].filter(([k]) => k === "all" || counts[k] > 0);

        const filterBar = h("div.seg", { role: "group", "aria-label": "Filter practice by activity type" }, groups.map(([k, lbl]) => h("button", {
          type: "button",
          class: k === practiceFilter ? "on" : "",
          "aria-pressed": String(k === practiceFilter),
          onclick: () => { practiceFilter = k; paintTab(); }
        }, lbl)));

        const filtered = pracList.filter((it) => {
          if (practiceFilter === "all") return true;
          const f = formatOf(it);
          if (practiceFilter === "quiz") return isQuizFmt(f);
          if (practiceFilter === "code") return f === "code" || f === "measure";
          return f === practiceFilter;
        });

        const quickBtn = h("button.btn.blue.sm", {
          type: "button",
          onclick: () => {
            const pool = filtered.length ? filtered : pracList;
            const drawn = globalThis.PQDeck && PQDeck.draw
              ? PQDeck.draw(pool, { bucket: "world:" + w.id, count: 1, prioritizeWeak: true, state: S() })
              : [pool[0]];
            if (drawn && drawn[0]) PQ.go(globalThis.PQPacing ? PQPacing.routeForItem(drawn[0]) : ("play-code-" + drawn[0].id));
          }
        }, "Draw random Week " + w.n + " practice");

        tabHost.replaceChildren(...[
          h("div.pq-part-intro.small.dim", h("strong", "PRACTICE: "), "Extra repetition on Week " + w.n + " skills."),
          pracList.length ? h("div.row", filterBar, quickBtn) : null,
          filtered.length
            ? h("div.mlist", filtered.map((it) => activityRow(it, "practice")))
            : h("div.note", pracList.length ? ("No practice activities in this filter for Week " + w.n + ".") : ("Practice activities for Week " + w.n + " are coming soon."))
        ].filter(Boolean));
        return;
      }

      if (activeTab === "challenge") {
        tabHost.replaceChildren(
          h("div.pq-part-intro.small.dim", h("strong", "CHALLENGE: "), "Harder problems for fast finishers in Week " + w.n + "."),
          chalList.length
            ? h("div.mlist", chalList.map((it) => activityRow(it, "challenge")))
            : h("div.note", "No extra challenge items for Week " + w.n + " yet.")
        );
        return;
      }

      if (activeTab === "checkpoint" && !isReview) {
        const hasChk = !!(cpSpec && cpSpec.hasItems);
        const statusPill = cpRow
          ? h("span", { class: "pill" + (cpRow.statusTone ? (" " + cpRow.statusTone) : "") }, cpRow.statusLabel)
          : h("span.pill", "Not started");
        const dueLabel = cpRow && cpRow.dueDate
          ? (cpRow.dueDate + (cpRow.dueHint ? (" · " + cpRow.dueHint) : ""))
          : "No due date set";
        const attemptsTxt = cpRow
          ? (cpRow.attemptCount + " / " + cpRow.maxAttempts + " used")
          : ("0 / " + ((prog && prog.policy && prog.policy.max_attempts) || 2) + " used");
        const scoreTxt = cpRow && cpRow.effectiveScore != null
          ? (Math.round(cpRow.effectiveScore) + "%" + (cpRow.isLate ? " (Late)" : ""))
          : "—";
        tabHost.replaceChildren(
          h("div.card.stack.pq-checkpoint-summary",
            h("div.row",
              h("div.eyebrow.grow", "Week " + w.n + " · Graded Checkpoint"),
              statusPill
            ),
            h("h3", (cpSpec && cpSpec.title) || ("Week " + w.n + " Checkpoint")),
            h("p.small.dim", "Short server-graded check on Week " + w.n + " core skills. Grades are calculated only on the server."),
            h("div.statgrid",
              h("div.statbox", h("b", scoreTxt), h("span", "Best score")),
              h("div.statbox", h("b", attemptsTxt), h("span", "Attempts")),
              h("div.statbox", h("b", dueLabel), h("span", "Due date"))
            ),
            cpRow && cpRow.excused
              ? h("div.note.ok", "Excused by your teacher" + (cpRow.excusedReason ? (": " + cpRow.excusedReason) : "."))
              : null,
            cpRow && cpRow.isPastDue && !cpRow.excused
              ? h("div.note.warn", "Past due. Late submissions are still accepted" + (prog && prog.policy && prog.policy.late_penalty_pct > 0 ? (" (" + prog.policy.late_penalty_pct + "% late penalty).") : " (no late penalty)."))
              : null,
            hasChk
              ? h("div.row",
                  h("button.btn", {
                    type: "button",
                    onclick: () => PQ.go("checkpoint-" + w.n)
                  }, cpRow && cpRow.attemptCount > 0 ? "Open Checkpoint" : "Start Checkpoint"),
                  h("button.btn.plain", { type: "button", onclick: () => PQ.go("progress") }, "My Checkpoint Scores")
                )
              : h("div.note", "No checkpoint items are published for Week " + w.n + " yet.")
          )
        );
        return;
      }

      // Topic Review tab
      const outcomesEl = (w.outcomes && w.outcomes.length)
        ? h("ul.pq-teacher-list", w.outcomes.map((o) => h("li", o)))
        : null;
      tabHost.replaceChildren(
        h("div.card.stack",
          h("div.row",
            h("div.eyebrow.grow", "Week " + w.n + " · Transfer Mastery & Topic Review"),
            mastery ? h("span.pill." + (mastery.state === "Mastered" || mastery.state === "Strong" ? "ok" : "blue"), mastery.state + " (" + mastery.distinctSolved + " distinct)") : null
          ),
          mastery ? h("div.statgrid",
            h("div.statbox", h("b", mastery.distinctSolved), h("span", "Distinct solved")),
            h("div.statbox", h("b", (mastery.formatsSolved || []).length), h("span", "Formats mastered")),
            h("div.statbox", h("b", mastery.substantiveSolved || 0), h("span", "Coding / Bug / Plan")),
            h("div.statbox", h("b", mastery.accuracy + "%"), h("span", "Accuracy"))
          ) : null,
          outcomesEl ? h("div.stack", h("div.eyebrow", PQ.getActiveCourseTitle() + " Learning Outcomes"), outcomesEl) : null,
          (() => {
            const cap = PQ.getActiveCapstone();
            const capWeek = cap ? (cap.week != null ? Number(cap.week) : weekCountOrDefault()) : null;
            const showCap = !!(cap && cap.route && w.n === capWeek);
            const hasItems = cat.all.length > 0;
            return h("div.row",
              hasItems ? h("button.btn.blue", { type: "button", onclick: () => PQ.launchPracticeRoute({ topicId: w.topicId, week: w.n, length: 5 }) }, "Start 5-item Topic Review") : null,
              hasItems ? h("button.btn.plain", { type: "button", onclick: () => PQ.launchPracticeRoute({ topicId: w.topicId, week: w.n, length: 10 }) }, "Start 10-item Deep Review") : null,
              showCap ? h("button.btn.plain", { type: "button", onclick: () => PQ.go(cap.route) }, cap.buttonLabel || ("Open " + cap.title)) : null,
              !hasItems ? h("button.btn.plain", { type: "button", onclick: () => PQ.go("sandbox") }, "Try in Sandbox") : null
            );
          })()
        )
      );
    }

    paintTab();
    const wkDiagBanner = renderDiagnosticBanner(w.n);
    return {
      el: h("div.stack", ...[wkDiagBanner, head, bossEl, tabBar, tabHost].filter(Boolean)),
      crumbs: [["Campaign", "home"], ["Week " + w.n + " · " + w.name]]
    };
  });

  // ------------------------------------------------------------ Student Weekly Progress (per course, ZERO rankings)
  PQ.route(/^progress$/, "home", () => {
    const prog = getPacingProgress();
    if (!prog) {
      return {
        el: h("div.note.warn", "Weekly progress view is unavailable right now."),
        crumbs: [["Campaign", "home"], ["Weekly Progress"]]
      };
    }

    const tw = prog.thisWeek;
    const cp = tw.checkpoint;
    const statusCls = prog.isReview ? "pill blue" : ("pill" + (prog.statusTone ? (" " + prog.statusTone) : ""));
    const statusText = prog.isReview ? "Practice only" : prog.statusLabel;
    const nextCard = renderNextForYouCard(prog);

    const head = h("div.stack", { style: { gap: "6px" } },
      h("div.row", { style: { gap: "10px" } },
        h("div.eyebrow.grow", PQ.getActiveCourseShortTitle() + " · Personal Weekly Progress"),
        h("span", { class: statusCls, data: { pqStatusPill: "true" } }, statusText)
      ),
      h("h1", "Weekly Progress"),
      h("p.small.dim", prog.isReview
        ? "Practice any built week at your own pace. Review mode has no checkpoints, grades, or rankings."
        : "Your own weekly pace, core completion, checkpoints, review cards, and open challenges."),
      prog.isReview ? h("div.note", "Review course — all built weeks are unlocked, with no checkpoints or grades.") : null
    );

    const curW = worldOf(tw.week);
    const thisWeekCard = h("section.card.stack", { "aria-label": "This week progress" },
      h("div.row",
        h("div.eyebrow.grow", "Week " + tw.week + " · " + tw.title),
        h("span.pill.blue", "CORE " + tw.coreDone + "/" + tw.coreTotal)
      ),
      PQ.bar(tw.coreTotal > 0 ? (tw.coreDone / tw.coreTotal) : 0, tw.coreTotal > 0 && tw.coreDone >= tw.coreTotal ? "ok" : "blue", "This week CORE progress"),
      h("div.statgrid",
        h("div.statbox", h("b", tw.coreDone + "/" + tw.coreTotal), h("span", "Week " + tw.week + " CORE")),
        h("div.statbox", h("b", statusText), h("span", "Status")),
        !prog.isReview
          ? h("div.statbox",
              h("b", cp && cp.effectiveScore != null ? (Math.round(cp.effectiveScore) + "%") : (cp ? cp.statusLabel : "—")),
              h("span", "Week " + tw.week + " checkpoint" + (cp && cp.dueDate ? (" · Due " + cp.dueDate) : ""))
            )
          : null,
        h("div.statbox", h("b", String(prog.reviewCards.length)), h("span", "Review cards due"))
      ),
      h("div.row",
        curW ? h("button.btn", { type: "button", onclick: () => PQ.go("world-" + curW.id) }, "Open Week " + tw.week) : null,
        (!prog.isReview && cp && cp.canStart) ? h("button.btn.blue", { type: "button", onclick: () => PQ.go("checkpoint-" + tw.week) }, cp.attemptCount > 0 ? "Retry Checkpoint" : "Start Checkpoint") : null
      )
    );

    // My Checkpoint Scores table (own scores ONLY, server-calculated average, ZERO rankings!)
    const checkpointsSection = !prog.isReview
      ? h("section.card.stack", { "aria-label": "My Checkpoint Scores", data: { pqMyCheckpoints: "true" } },
          h("div.row",
            h("div.eyebrow.grow", "My Checkpoint Scores"),
            prog.grade && prog.grade.checkpoint_avg != null
              ? h("span.pill.ok", "Average: " + Number(prog.grade.checkpoint_avg).toFixed(1) + "%")
              : h("span.pill", "No graded checkpoints yet")
          ),
          h("div.statgrid",
            h("div.statbox", h("b", prog.grade && prog.grade.checkpoint_avg != null ? (Number(prog.grade.checkpoint_avg).toFixed(1) + "%") : "—"), h("span", "Server checkpoint average")),
            h("div.statbox", h("b", prog.grade && prog.grade.weighted_grade != null ? (Number(prog.grade.weighted_grade).toFixed(1) + " / " + prog.policy.grade_weight_pct) : "—"), h("span", "Course grade share (" + prog.policy.grade_weight_pct + "%)")),
            h("div.statbox", h("b", prog.policy.late_penalty_pct > 0 ? (prog.policy.late_penalty_pct + "% off") : "0%"), h("span", prog.policy.late_penalty_pct > 0 ? "Late penalty" : "No late penalty")),
            h("div.statbox", h("b", String(prog.policy.drop_lowest || 0)), h("span", "Lowest scores dropped"))
          ),
          prog.checkpoints.length
            ? h("div.scroll-x", h("table.tbl",
                h("thead", h("tr",
                  h("th", "Week"),
                  h("th", "Due date"),
                  h("th", "Status"),
                  h("th.r", "Attempts"),
                  h("th.r", "Score"),
                  h("th.r", "Action")
                )),
                h("tbody", prog.checkpoints.map((c) => h("tr",
                  h("td", h("b", "Week " + c.week), " · ", c.worldName),
                  h("td.small", c.dueDate || "—"),
                  h("td", h("span", { class: "pill" + (c.statusTone ? (" " + c.statusTone) : "") }, c.statusLabel)),
                  h("td.r.num", c.attemptCount + "/" + c.maxAttempts),
                  h("td.r.num", c.excused ? "Excused" : (c.effectiveScore != null ? (Math.round(c.effectiveScore) + "%") : "—")),
                  h("td.r", c.hasItems
                    ? h("button.btn.plain.sm", { type: "button", onclick: () => PQ.go("checkpoint-" + c.week) }, c.canStart ? (c.attemptCount > 0 ? "Retry" : "Start") : "View")
                    : h("span.small.dim", "—"))
                )))
              ))
            : h("p.small.dim", "No unlocked checkpoints yet.")
        )
      : null;

    // Catch-up list (earlier missed CORE)
    const catchUpSection = h("section.card.stack", { "aria-label": "Catch-up list" },
      h("div.row",
        h("div.eyebrow.grow", "Catch-up list"),
        h("span.pill." + (prog.catchUpItems.length ? "warn" : "ok"), prog.catchUpItems.length ? (prog.catchUpItems.length + " missed CORE") : "All caught up")
      ),
      prog.catchUpItems.length
        ? h("div.mlist", prog.catchUpItems.slice(0, 12).map((ci) => h("a.mrow", { href: "#" + ci.route },
            h("span.mrow-k", Sprites.icon("campaign", 20)),
            h("span", h("div.mrow-t", ci.title), h("div.mrow-s", h("span.pill.blue", "Week " + ci.week + " CORE"))),
            h("span.mrow-r", h("span.btn.sm", "Start"))
          )))
        : h("p.small.dim", "No earlier CORE items missed.")
    );

    // Review cards due (spaced review + weak skills/misconceptions)
    const reviewSection = h("section.card.stack", { "aria-label": "Review cards due" },
      h("div.row",
        h("div.eyebrow.grow", "Review cards due"),
        h("span.pill", String(prog.reviewCards.length) + " due")
      ),
      prog.reviewCards.length
        ? h("div.mlist", prog.reviewCards.slice(0, 8).map((rc) => {
            const isCross = Boolean(rc.isCrossCourse || rc.source === "cross_course");
            return h("a.mrow", {
              href: "#" + (rc.route || "home"),
              onclick: isCross ? (e) => { e.preventDefault(); openNextAction(rc); } : null
            },
              h("span.mrow-k", Sprites.icon("bulb", 20)),
              h("span",
                h("div.mrow-t", rc.title),
                h("div.mrow-s",
                  isCross && rc.reviewCourseShortTitle ? h("span.pill.blue", rc.reviewCourseShortTitle + " Review") : null,
                  rc.week ? h("span.pill", "Week " + rc.week) : null,
                  rc.reason
                )
              ),
              h("span.mrow-r", h("span.btn.plain.sm", isCross ? ("Review in " + (rc.reviewCourseShortTitle || "Review")) : "Review"))
            );
          }))
        : h("p.small.dim", "No review cards due right now.")
    );

    // Unlocked challenges (NEVER locked future weeks!)
    const openChallenges = prog.unlockedChallenges.filter((x) => !x.done).slice(0, 8);
    const challengeSection = h("section.card.stack", { "aria-label": "Unlocked challenges" },
      h("div.row",
        h("div.eyebrow.grow", "Unlocked challenges"),
        h("span.pill.yolk", openChallenges.length + " open")
      ),
      openChallenges.length
        ? h("div.mlist", openChallenges.map((ch) => h("a.mrow", { href: "#" + ch.route },
            h("span.mrow-k", Sprites.icon("star", 20)),
            h("span", h("div.mrow-t", ch.title), h("div.mrow-s", h("span.pill.yolk", "Week " + ch.week + " CHALLENGE"), h("span.pill", ch.kindLabel), diffDots(ch.diff))),
            h("span.mrow-r", h("span.btn.plain.sm", "Try"))
          )))
        : h("p.small.dim", "No unfinished challenges in your unlocked weeks.")
    );

    return {
      el: h("div.stack.pq-progress-view", head, nextCard, thisWeekCard, checkpointsSection, h("div.grid2", catchUpSection, reviewSection), challengeSection),
      crumbs: [["Campaign", "home"], ["Weekly Progress"]]
    };
  });

  // ------------------------------------------------------------ Server-Graded Checkpoint Runner (#checkpoint-<week>)
  PQ.route(/^checkpoint-(\d+)$/, "home", (wkStr) => {
    const wk = Math.max(1, Math.round(Number(wkStr) || 1));
    const w = worldOf(wk);
    const crumbs = [["Campaign", "home"], w ? ["Week " + w.n + " · " + w.name, "world-" + w.id] : ["Week " + wk], ["Checkpoint"]];

    const blocked = lockedWeekView(wk, crumbs);
    if (blocked) return blocked;

    const prog = getPacingProgress();
    if (!prog || !globalThis.PQPacing) {
      return { el: h("div.note.warn", "Checkpoint module is unavailable right now."), crumbs };
    }
    if (prog.isReview) {
      return {
        el: h("div.card.stack",
          h("h2", "Checkpoints are hidden in review courses"),
          h("p.small.dim", "This course is open for review. Practice any week without graded checkpoints."),
          h("div.row", h("button.btn", { type: "button", onclick: () => PQ.go("home") }, "Back to Campaign"))
        ),
        crumbs
      };
    }

    const spec = PQPacing.getWeekCheckpointSpec(wk, { state: S() });
    if (!spec || !spec.hasItems) {
      return {
        el: h("div.card.stack",
          h("h2", "Week " + wk + " Checkpoint"),
          h("p.small.dim", "No checkpoint items are published for Week " + wk + " yet."),
          h("div.row", w ? h("button.btn.plain", { type: "button", onclick: () => PQ.go("world-" + w.id) }, "Back to Week " + wk) : null)
        ),
        crumbs
      };
    }

    const host = h("div.stack.pq-checkpoint-runner", { data: { pqCheckpointWeek: String(wk) } });
    const cpRow = prog.checkpoints.find((c) => c.week === wk) || null;
    const isTeacherDemo = PQ.isTeacherDemo();
    let destroyed = false;
    let activeEditors = [];

    const cleanupEditors = () => {
      for (const ed of activeEditors) {
        try { if (ed && typeof ed.destroy === "function") ed.destroy(); } catch {}
      }
      activeEditors = [];
    };

    function renderOverview(errorText) {
      cleanupEditors();
      const freshProg = getPacingProgress() || prog;
      const cp = freshProg.checkpoints.find((c) => c.week === wk) || cpRow;
      const attemptsUsed = cp ? cp.attemptCount : 0;
      const maxAttempts = cp ? cp.maxAttempts : (freshProg.policy.max_attempts || 2);
      const attemptsLeft = cp ? cp.attemptsRemaining : Math.max(0, maxAttempts - attemptsUsed);
      const isLateNow = !!(cp && cp.isPastDue);
      const excused = !!(cp && cp.excused);
      const startBtn = h("button.btn.big", {
        type: "button",
        disabled: (!isTeacherDemo && (excused || attemptsLeft <= 0)) || null,
        data: { pqStartCheckpoint: "true" },
        onclick: () => beginAttempt(startBtn)
      }, isTeacherDemo ? "Preview Checkpoint (Demo)" : (attemptsUsed > 0 ? "Start Retry" : "Start Checkpoint"));

      const statusMsg = h("div.small", { role: "status", "aria-live": "polite" },
        errorText ? h("div.note.bad", errorText) : null
      );

      host.replaceChildren(
        h("div.card.stack",
          h("div.row",
            h("div.eyebrow.grow", PQ.getActiveCourseShortTitle() + " · Week " + wk + " Checkpoint"),
            cp ? h("span", { class: "pill" + (cp.statusTone ? (" " + cp.statusTone) : "") }, cp.statusLabel) : h("span.pill", "Not started")
          ),
          h("h1", spec.title),
          h("p.small.dim", "Short assessment on Week " + wk + " core skills. Every item is graded on the server."),
          h("div.statgrid",
            h("div.statbox", h("b", cp && cp.dueDate ? cp.dueDate : "None"), h("span", cp && cp.dueHint ? cp.dueHint : "Due date")),
            h("div.statbox", h("b", attemptsUsed + " / " + maxAttempts), h("span", "Attempts used")),
            h("div.statbox", h("b", cp && cp.effectiveScore != null ? (Math.round(cp.effectiveScore) + "%") : "—"), h("span", "Best server score")),
            h("div.statbox", h("b", String(spec.variantCount)), h("span", freshProg.policy.retry_new_variant && spec.variantCount > 1 ? "Variants (new on retry)" : "Variant"))
          ),
          isLateNow && !excused
            ? h("div.note.warn", "Past due. Late submissions are accepted" + (freshProg.policy.late_penalty_pct > 0 ? (" with a " + freshProg.policy.late_penalty_pct + "% late penalty.") : " with no late penalty."))
            : null,
          excused
            ? h("div.note.ok", "Excused by your teacher" + (cp.excusedReason ? (": " + cp.excusedReason) : "."))
            : null,
          !isTeacherDemo && !excused && attemptsLeft <= 0
            ? h("div.note", "All " + maxAttempts + " attempts have been used.")
            : null,
          isTeacherDemo
            ? PQ.demoNotice("Teacher preview: inspecting checkpoint items without creating a student attempt or grade.")
            : null,
          statusMsg,
          h("div.row",
            startBtn,
            w ? h("button.btn.plain", { type: "button", onclick: () => PQ.go("world-" + w.id) }, "Back to Week " + wk) : null,
            h("button.btn.plain", { type: "button", onclick: () => PQ.go("progress") }, "Weekly Progress")
          )
        )
      );
    }

    async function beginAttempt(btn) {
      if (isTeacherDemo) {
        const items = spec.getItemsForVariant(0);
        renderAttemptRunner({
          demo: true,
          attempt_id: null,
          attempt_number: 1,
          max_attempts: prog.policy.max_attempts || 2,
          variant_index: 0,
          is_late_now: false
        }, items);
        return;
      }
      if (!globalThis.PQCloud || typeof PQCloud.startCheckpointAttempt !== "function") {
        renderOverview("Checkpoint service is not available right now.");
        return;
      }
      btn.disabled = true;
      btn.textContent = "Starting…";
      try {
        const classId = prog.classId || (PQCloud.getActiveClassId ? PQCloud.getActiveClassId() : null);
        // Pin item IDs when a week has a single fixed variant; when multiple variants exist,
        // the server assigns variant_index first and the client submits that exact variant's items.
        const pinnedIds = spec.variantCount === 1
          ? spec.getItemsForVariant(0).map((it) => PQPacing.canonicalIdOf(it)).filter(Boolean)
          : [];
        const res = await PQCloud.startCheckpointAttempt(classId, wk, {
          courseId: PQ.getActiveCourseId(),
          variantCount: spec.variantCount,
          itemIds: pinnedIds
        });
        if (destroyed) return;
        if (!res || !res.ok) {
          renderOverview((res && (res.message || res.error)) || "Could not start this checkpoint.");
          return;
        }
        const vIdx = Number(res.variant_index) || 0;
        const items = spec.getItemsForVariant(vIdx);
        renderAttemptRunner(res, items);
      } catch (err) {
        if (destroyed) return;
        renderOverview((err && err.message) || "Could not start this checkpoint right now.");
      }
    }

    function renderAttemptRunner(attemptMeta, items) {
      cleanupEditors();
      const responses = new Map(); // canonicalId -> { mode, answer?, line?, code?, steps? }
      const itemStatusBadges = new Map();
      const progressText = h("span.small.dim", "0 / " + items.length + " answered");

      const refreshAnsweredCount = () => {
        let answered = 0;
        for (const it of items) {
          const r = responses.get(PQPacing.canonicalIdOf(it));
          if (!r) continue;
          if (r.mode === "quiz" && r.answer) answered++;
          else if (r.mode === "bug" && r.line > 0) answered++;
          else if (r.mode === "decompose" && Array.isArray(r.steps) && r.steps.length > 0) answered++;
          else if (r.mode === "measure_ops" && ((r.growth_class && String(r.growth_class).trim().length > 0) || (typeof r.code === "string" && r.code.trim().length > 0))) answered++;
          else if ((r.mode === "code" || r.mode === "refactor" || r.mode === "write_tests" || r.mode === "build_structure" || r.mode === "trace_structure") && typeof r.code === "string" && r.code.trim().length > 0) answered++;
        }
        progressText.textContent = answered + " / " + items.length + " answered";
      };

      const cards = items.map((it, idx) => {
        const cid = PQPacing.canonicalIdOf(it);
        const mode = PQPacing.checkpointSubmissionMode(it);
        const badge = h("span.pill", "Not answered");
        itemStatusBadges.set(cid, badge);
        const body = h("div.stack");

        if (mode === "quiz") {
          const opts = Array.isArray(it.options) ? it.options : [];
          if (it.code) body.append(PQ.CodeView(it.code).el);
          const btnEls = [];
          const optGrid = h("div.opts", opts.map((optText, oi) => {
            const b = h("button.opt" + (String(optText).length > 36 ? ".text" : ""), {
              type: "button",
              "aria-pressed": "false",
              onclick: () => {
                responses.set(cid, { mode: "quiz", answer: String(optText) });
                btnEls.forEach((x, j) => {
                  const on = j === oi;
                  x.classList.toggle("pq-chk-selected", on);
                  x.setAttribute("aria-pressed", String(on));
                });
                badge.className = "pill blue";
                badge.textContent = "Selected";
                refreshAnsweredCount();
              }
            }, h("kbd", String.fromCharCode(65 + oi)), h("span", String(optText)));
            btnEls.push(b);
            return b;
          }));
          body.append(h("p", PQ.rich(it.q || it.prompt || "Choose the best answer.")), optGrid);
        } else if (mode === "bug") {
          const codeSrc = it.buggy || it.code || it.starter_code || "";
          if (it.story || it.prompt) body.append(h("p.small", PQ.rich(it.story || it.prompt)));
          if (it.symptom) body.append(h("div.small.dim", h("strong", "Symptom: "), it.symptom));
          const pickedNote = h("div.small.dim", "Click the faulty line number below.");
          const cv = PQ.CodeView(codeSrc, {
            label: "Select the buggy line",
            onPick: (lineNum) => {
              responses.set(cid, { mode: "bug", line: lineNum });
              pickedNote.textContent = "Selected line " + lineNum + ".";
              badge.className = "pill blue";
              badge.textContent = "Line " + lineNum;
              refreshAnsweredCount();
            }
          });
          body.append(pickedNote, cv.el);
        } else if (mode === "decompose") {
          const stepsPool = Array.isArray(it.pool) ? it.pool : (Array.isArray(it.steps) ? it.steps : []);
          const chosen = [];
          const chosenHost = h("div.stack", { style: { gap: "6px" } });
          const promptTxt = it.prompt || it.story || it.task || "Order the steps for this algorithm.";
          const repaintSteps = () => {
            responses.set(cid, { mode: "decompose", steps: chosen.slice() });
            badge.className = chosen.length ? "pill blue" : "pill";
            badge.textContent = chosen.length ? (chosen.length + " steps") : "Not answered";
            chosenHost.replaceChildren(
              chosen.length
                ? h("ol.pq-chk-step-list", chosen.map((s, si) => h("li.row",
                    h("span.grow", s),
                    h("button.btn.plain.sm", { type: "button", onclick: () => { chosen.splice(si, 1); repaintSteps(); } }, "Remove")
                  )))
                : h("div.small.dim", "Click steps below in order.")
            );
            refreshAnsweredCount();
          };
          const poolButtons = h("div.stack", { style: { gap: "6px" } }, stepsPool.map((stepText) => h("button.btn.plain.sm", {
            type: "button",
            style: { justifyContent: "flex-start", textAlign: "left", textTransform: "none" },
            onclick: () => {
              if (!chosen.includes(stepText)) {
                chosen.push(stepText);
                repaintSteps();
              }
            }
          }, "+ " + stepText)));
          repaintSteps();
          body.append(h("p", PQ.rich(promptTxt)), chosenHost, poolButtons);
        } else if (mode === "measure_ops") {
          const starter = it.starter || it.starter_code || "";
          const sizes = Array.isArray(it.sizes) && it.sizes.length ? it.sizes : [20, 40, 80, 160, 320];
          const drvTpl = it.driverTemplate || it.driver_template || "";
          const askGrowth = it.askGrowthClass !== false;
          const growthChoices = (Array.isArray(it.growthOptions) && it.growthOptions.length)
            ? it.growthOptions
            : ["O(1)", "O(log n)", "O(n)", "O(n log n)", "O(n^2)"];
          const stateRec = { mode: "measure_ops", code: starter, growth_class: "", points: [] };
          responses.set(cid, stateRec);

          const ed = it.readOnlyCode
            ? null
            : PQ.Editor({
                value: starter,
                minLines: 7,
                label: "Checkpoint measure code editor for item " + (idx + 1),
                onChange: (val) => {
                  stateRec.code = val;
                  if (val.trim() || stateRec.growth_class) { badge.className = "pill blue"; badge.textContent = stateRec.growth_class || "Code entered"; }
                  refreshAnsweredCount();
                }
              });
          if (ed) activeEditors.push(ed);
          const chartBox = h("div.stack");
          const measBtn = h("button.btn.plain.sm", {
            type: "button",
            onclick: async () => {
              measBtn.disabled = true;
              chartBox.replaceChildren(h("div.small.dim", "Counting operations…"));
              try {
                const mr = await Py.measureOps(ed ? ed.get() : starter, drvTpl, sizes);
                if (destroyed) return;
                stateRec.points = (mr && Array.isArray(mr.points)) ? mr.points : [];
                if (globalThis.PQDsaLabs && typeof PQDsaLabs.renderOpsChartSVG === "function") {
                  chartBox.replaceChildren(PQDsaLabs.renderOpsChartSVG([{ label: "Measured", color: "#6d28d9", points: stateRec.points }], { opBudget: it.opBudget || null }));
                } else {
                  chartBox.replaceChildren(h("pre.console", stateRec.points.map((p) => "n=" + p.n + ": " + p.ops + " ops").join("\n")));
                }
              } catch (e) {
                chartBox.replaceChildren(h("div.note.bad.small", (e && e.message) || "Measurement error."));
              }
              measBtn.disabled = false;
            }
          }, "Run & Measure");

          const gBtns = [];
          const growthEl = askGrowth
            ? h("div.row.pq-dsa-growth-row", growthChoices.map((gc) => {
                const gb = h("button.btn.plain.sm.pq-dsa-growth-btn", {
                  type: "button",
                  "aria-pressed": "false",
                  onclick: () => {
                    stateRec.growth_class = gc;
                    for (const b of gBtns) {
                      const on = b === gb;
                      b.classList.toggle("active", on);
                      b.setAttribute("aria-pressed", String(on));
                    }
                    badge.className = "pill blue";
                    badge.textContent = gc;
                    refreshAnsweredCount();
                  }
                }, gc);
                gBtns.push(gb);
                return gb;
              }))
            : null;

          body.append(...[
            h("p", PQ.rich(it.task || it.prompt || "Measure operations and identify the growth class.")),
            it.readOnlyCode ? PQ.CodeView(starter).el : ed.el,
            h("div.row", measBtn),
            chartBox,
            growthEl
          ].filter(Boolean));
        } else {
          const editorMode = (mode === "write_tests" || mode === "refactor" || mode === "build_structure" || mode === "trace_structure") ? mode : "code";
          const starter = it.starter || it.starter_code || (it.fn ? ("def " + it.fn + "():\n    pass\n") : "");
          responses.set(cid, { mode: editorMode, code: starter });
          const ed = PQ.Editor({
            value: starter,
            minLines: 7,
            label: "Checkpoint code editor for item " + (idx + 1),
            onChange: (val) => {
              responses.set(cid, { mode: editorMode, code: val });
              badge.className = val.trim() ? "pill blue" : "pill";
              badge.textContent = val.trim() ? "Code entered" : "Not answered";
              refreshAnsweredCount();
            }
          });
          activeEditors.push(ed);
          const outConsole = h("pre.console.hide");
          const runBtn = h("button.btn.plain.sm", {
            type: "button",
            onclick: async () => {
              runBtn.disabled = true;
              outConsole.classList.remove("hide");
              outConsole.textContent = "Running…";
              try {
                const r = await Py.run({ code: ed.get(), stdin: it.stdin || "" });
                if (destroyed) return;
                outConsole.textContent = r.error ? (r.error.tb || r.error.msg || "Error") : (r.shown || "(no output)");
              } catch (e) {
                outConsole.textContent = "Run error: " + ((e && e.message) || e);
              }
              runBtn.disabled = false;
            }
          }, "Run locally");
          const contractEl = (editorMode === "write_tests" && it.signature)
            ? PQ.CodeView(it.signature).el
            : (editorMode === "build_structure" && it.classContract && Array.isArray(it.classContract.methods))
              ? h("div.small.dim", h("strong", (it.classContract.className || "Class") + " methods: "), it.classContract.methods.map((m) => m.sig || m.name).join(" · "))
              : null;
          const goalsEl = (editorMode === "refactor" && Array.isArray(it.qualityGoals) && it.qualityGoals.length)
            ? h("div.small.dim", h("strong", "Quality goals: "), it.qualityGoals.map((g) => g.label || (g.metric + " " + g.op + " " + g.limit)).join(" · "))
            : null;
          body.append(...[
            h("p", PQ.rich(it.task || it.prompt || (editorMode === "write_tests" ? "Write Python assert statements for this function." : "Write Python to solve this task."))),
            contractEl,
            goalsEl,
            ed.el,
            h("div.row", runBtn),
            outConsole
          ].filter(Boolean));
        }

        return h("section.card.stack.pq-chk-item", { data: { pqChkItemId: cid } },
          h("div.row",
            h("span.eyebrow.grow", "Item " + (idx + 1) + " of " + items.length + " · " + PQPacing.itemKindLabel(it)),
            badge
          ),
          h("h3", PQPacing.itemDisplayTitle(it)),
          body
        );
      });

      const submitStatus = h("div.small", { role: "status", "aria-live": "polite" });
      const submitBtn = h("button.btn.big", {
        type: "button",
        disabled: attemptMeta.demo || null,
        data: { pqSubmitCheckpoint: "true" },
        onclick: async () => {
          submitBtn.disabled = true;
          submitBtn.textContent = "Grading on server…";
          submitStatus.replaceChildren(h("div.note", "Running code checks and sending answers to the server…"));
          try {
            const submissions = [];
            for (const it of items) {
              const cid = PQPacing.canonicalIdOf(it);
              const mode = PQPacing.checkpointSubmissionMode(it);
              const resp = responses.get(cid) || { mode };
              if (mode === "write_tests") {
                let results = [];
                let ops = 0;
                try {
                  const harness = await PQCloud.getActivityTestHarness(cid);
                  if (harness && harness.ok && Array.isArray(harness.cases)) {
                    const runRes = await Py.runWriteTests({
                      code: resp.code || "",
                      cases: harness.cases,
                      min_asserts: harness.min_asserts || it.minAsserts || 1,
                      files: harness.files || it.files
                    });
                    if (runRes && Array.isArray(runRes.results)) {
                      const ac = Number(runRes.assert_count) || 0;
                      results = runRes.results.map((r) => ({
                        idx: r.idx,
                        val: r.verdict,
                        val_json: ac,
                        val_type: "write_tests",
                        err: r.err || undefined
                      }));
                      ops = runRes.ops || 0;
                    }
                  }
                } catch (hErr) {
                  console.warn("Checkpoint write_tests run warning:", hErr);
                }
                submissions.push(PQPacing.buildCheckpointSubmissionItem(it, { results, ops }));
              } else if (mode === "measure_ops") {
                let results = [];
                let ops = 0;
                let points = Array.isArray(resp.points) ? resp.points : [];
                try {
                  const harness = await PQCloud.getActivityTestHarness(cid);
                  if (harness && harness.ok) {
                    const effSizes = (Array.isArray(harness.sizes) && harness.sizes.length) ? harness.sizes : (it.sizes || [20, 40, 80, 160, 320]);
                    const effDrv = harness.driver_template || it.driverTemplate || it.driver_template || "";
                    const mRes = await Py.measureOps(resp.code || it.starter || it.starter_code || "", effDrv, effSizes);
                    if (mRes && Array.isArray(mRes.points)) {
                      points = mRes.points;
                      ops = mRes.max_n_ops || 0;
                    }
                    if (Array.isArray(harness.tests) && harness.tests.length) {
                      const runRes = await Py.runHarness({ code: resp.code || it.starter || it.starter_code || "", tests: harness.tests, files: harness.files || it.files });
                      if (runRes && Array.isArray(runRes.results)) results = runRes.results.slice();
                    }
                  }
                } catch (hErr) {
                  console.warn("Checkpoint measure_ops run warning:", hErr);
                }
                submissions.push(PQPacing.buildCheckpointSubmissionItem(it, {
                  results,
                  ops,
                  growth_class: resp.growth_class || "",
                  points
                }));
              } else if (mode === "code" || mode === "refactor" || mode === "build_structure" || mode === "trace_structure") {
                let results = [];
                let ops = 0;
                try {
                  const harness = await PQCloud.getActivityTestHarness(cid);
                  if (harness && harness.ok && Array.isArray(harness.tests)) {
                    const behavTests = harness.tests.filter((t) => t && t.kind !== "metric");
                    const metricTests = harness.tests.filter((t) => t && t.kind === "metric");
                    const runRes = behavTests.length
                      ? await Py.runHarness({
                          code: resp.code || "",
                          tests: behavTests,
                          files: harness.files || it.files
                        })
                      : { results: [], ops: 0 };
                    if (runRes && Array.isArray(runRes.results)) {
                      results = runRes.results.slice();
                      ops = runRes.ops || 0;
                    }
                    if (metricTests.length) {
                      const analysis = await Py.analyze(resp.code || "");
                      for (const mt of metricTests) {
                        const mIdx = mt.idx !== undefined ? mt.idx : results.length;
                        if (!analysis || !analysis.ok) {
                          results.push({ idx: mIdx, err: "SyntaxError" });
                        } else {
                          const measured = Number(analysis[mt.metric]);
                          const okVal = Number.isFinite(measured) && PQ.evalMetricOp(measured, mt.op, mt.limit);
                          results.push({
                            idx: mIdx,
                            val: okVal ? "PASS" : "FAIL",
                            val_json: Number.isFinite(measured) ? measured : null,
                            val_type: "int"
                          });
                        }
                      }
                      results.sort((a, b) => (Number(a.idx) || 0) - (Number(b.idx) || 0));
                    }
                  }
                } catch (hErr) {
                  console.warn("Checkpoint harness run warning:", hErr);
                }
                submissions.push(PQPacing.buildCheckpointSubmissionItem(it, { results, ops }));
              } else {
                submissions.push(PQPacing.buildCheckpointSubmissionItem(it, resp));
              }
            }
            if (destroyed) return;
            const graded = await PQCloud.submitCheckpointAttempt(attemptMeta.attempt_id, submissions, { courseId: PQ.getActiveCourseId() });
            if (destroyed) return;
            if (!graded || !graded.ok) {
              submitBtn.disabled = false;
              submitBtn.textContent = "Submit Checkpoint";
              submitStatus.replaceChildren(h("div.note.bad", (graded && (graded.message || graded.error)) || "Could not submit checkpoint."));
              return;
            }
            // Record server-returned misconceptions into student state for Teacher Mode & review
            if (!PQ.isTeacherDemo() && Array.isArray(graded.item_results)) {
              let recordedAny = false;
              for (const ir of graded.item_results) {
                if (ir && !ir.correct && ir.misconception) {
                  St.mis(ir.misconception, 1, wk);
                  recordedAny = true;
                }
              }
              if (recordedAny) St.save();
            }
            renderResults(graded, items);
          } catch (err) {
            if (destroyed) return;
            submitBtn.disabled = false;
            submitBtn.textContent = "Submit Checkpoint";
            submitStatus.replaceChildren(h("div.note.bad", (err && err.message) || "Submission failed. Your answers are still here."));
          }
        }
      }, attemptMeta.demo ? "Submit disabled in Demo" : "Submit Checkpoint");

      refreshAnsweredCount();
      host.replaceChildren(
        h("div.card.row",
          h("div.grow",
            h("div.eyebrow", spec.title),
            h("div.row", { style: { gap: "8px", marginTop: "4px" } },
              h("span.pill.blue", "Attempt " + (attemptMeta.attempt_number || 1) + " of " + (attemptMeta.max_attempts || 2)),
              h("span.pill", "Variant " + ((Number(attemptMeta.variant_index) || 0) + 1)),
              attemptMeta.is_late_now ? h("span.pill.warn", "Late submission") : null
            )
          ),
          progressText
        ),
        ...cards,
        submitStatus,
        h("div.row",
          submitBtn,
          h("button.btn.plain", { type: "button", onclick: () => renderOverview() }, "Back")
        )
      );
    }

    function renderResults(graded, items) {
      cleanupEditors();
      const titleById = new Map(items.map((it) => [PQPacing.canonicalIdOf(it), PQPacing.itemDisplayTitle(it)]));
      const itemRows = Array.isArray(graded.item_results) ? graded.item_results : [];
      const rawScore = graded.raw_score != null ? Number(graded.raw_score) : null;
      const effScore = graded.effective_score != null ? Number(graded.effective_score) : rawScore;
      const left = Number(graded.attempts_remaining) || 0;
      const gSum = graded.grade_summary || null;

      host.replaceChildren(
        h("div.card.stack.pq-chk-results", { data: { pqChkGraded: "true" } },
          h("div.row",
            h("div.eyebrow.grow", spec.title + " · Graded on server"),
            graded.is_late ? h("span.pill.warn", "Late") : h("span.pill.ok", "On time")
          ),
          h("h2", (effScore != null ? (Math.round(effScore) + "%") : "Submitted") + " · " + (graded.passed_items ?? 0) + " of " + (graded.total_items ?? itemRows.length) + " passed"),
          h("div.statgrid",
            h("div.statbox", h("b", rawScore != null ? (Math.round(rawScore) + "%") : "—"), h("span", "Raw score")),
            h("div.statbox", h("b", effScore != null ? (Math.round(effScore) + "%") : "—"), h("span", graded.is_late && graded.late_penalty_pct > 0 ? ("Effective (-" + graded.late_penalty_pct + "% late)") : "Effective score")),
            h("div.statbox", h("b", String(left)), h("span", "Attempts left")),
            gSum && gSum.checkpoint_avg != null
              ? h("div.statbox", h("b", Number(gSum.checkpoint_avg).toFixed(1) + "%"), h("span", "Updated course average"))
              : null
          ),
          itemRows.length
            ? h("div.scroll-x", h("table.tbl",
                h("thead", h("tr", h("th", "Item"), h("th", "Result"), h("th", "Note"))),
                h("tbody", itemRows.map((ir) => h("tr",
                  h("td", titleById.get(ir.item_id) || ir.item_id),
                  h("td", h("span", { class: "pill " + (ir.correct ? "ok" : "bad") }, ir.correct ? "Pass" : "Incorrect")),
                  h("td.small", ir.message || (ir.misconception ? ("Check: " + ir.misconception) : "—"))
                )))
              ))
            : null,
          h("div.row",
            left > 0 ? h("button.btn", { type: "button", onclick: () => renderOverview() }, "Retry with new variant") : null,
            h("button.btn.blue", { type: "button", onclick: () => PQ.go("progress") }, "Weekly Progress"),
            w ? h("button.btn.plain", { type: "button", onclick: () => PQ.go("world-" + w.id) }, "Back to Week " + wk) : null
          )
        )
      );
    }

    renderOverview();
    return {
      el: host,
      crumbs,
      destroy: () => {
        destroyed = true;
        cleanupEditors();
      }
    };
  });

  // ------------------------------------------------------------ playing a mission
  async function rewardCode(m, w, { passed, tries, hints, mystery, demo, elapsedSec }, api) {
    if (!passed) return;
    if (demo || PQ.isTeacherDemo()) {
      api.panel.replaceChildren(PQ.demoNotice("Teaching demo: every test passed! No XP, streak, badge, or mission progress was changed."));
      if (m.explain) api.panel.append(PQ.explainCard(m.explain, m.id, m.skills));
      return;
    }
    const s = S();
    const wk = m.week || (w ? w.n : 1);
    const topic = m.topicId || (w ? w.topicId : null);
    const rawKind = String(m.activity_type || m.kind || m.type || "code").toLowerCase();
    const fallbackFam = (rawKind === "write_tests" || rawKind === "refactor" || rawKind === "build_structure" || rawKind === "trace_structure" || rawKind === "measure_ops") ? rawKind : "code";
    const family = PQ.resolveActivityFamily(m, fallbackFam);
    const stars = tries === 1 && hints === 0 ? 3 : tries <= 3 && hints <= 1 ? 2 : 1;
    const first = !s.done[m.id] && !St.isClaimed(m.id, "first_solve", 1, family);

    const claim1 = await St.claimReward({
      activityId: m.id,
      activityFamily: family,
      rewardType: "first_solve",
      week: wk,
      topic,
      mode: w ? "campaign" : "practice",
      difficulty: m.diff || 1,
      metadata: { tries, hints: hints || 0 }
    });
    let claim2 = null;
    if (claim1 && claim1.ok && (hints || 0) === 0 && !St.isClaimed(m.id, "first_no_hint", 1, family)) {
      claim2 = await St.claimReward({
        activityId: m.id,
        activityFamily: family,
        rewardType: "first_no_hint",
        week: wk,
        topic,
        mode: w ? "campaign" : "practice",
        difficulty: m.diff || 1,
        metadata: { tries }
      });
    }
    if (api.isDestroyed && api.isDestroyed()) return;
    const gain = (claim1 && claim1.awarded ? claim1.awarded_xp : 0) + (claim2 && claim2.awarded ? claim2.awarded_xp : 0);
    const xpParts = [];
    if (claim1 && claim1.awarded && claim1.awarded_xp > 0) xpParts.push("+" + claim1.awarded_xp + " first solve");
    if (claim2 && claim2.awarded && claim2.awarded_xp > 0) xpParts.push("+" + claim2.awarded_xp + " hint-free");

    let dmg = 0;
    if (claim1 && claim1.ok) {
      // Only increment streak/mystery counters on FIRST verified solve (prevents repeat-Submit badge farming).
      if (first) {
        if (hints === 0) { s.counters.noHintRun++; s.counters.noHintBest = Math.max(s.counters.noHintBest, s.counters.noHintRun); }
        else { s.counters.noHintRun = 0; }
        s.counters.mystery += mystery;
      }
      St.recordLearningOutcome(
        { ...m, kind: fallbackFam, week: wk, topicId: topic },
        { solved: true, attempts: tries, hintsUsed: hints || 0, firstSolve: first, elapsedSec, doneKey: m.id }
      );
      if (globalThis.PQDeck) PQDeck.recordSeen(fallbackFam, m.id);
      St.skill(m.skills, stars === 3 ? 1 : stars === 2 ? 0.75 : 0.5);
      St.complete(m.id, { stars, hints, tries, rewardGain: gain });
      if (api.markCompleted) api.markCompleted();
      dmg = first && w ? St.missionDamage(w.id, { hints, firstTry: tries === 1 }) : 0;
    }
    const boss = w && C.bosses.find((b) => b.id === w.boss);
    api.panel.replaceChildren(...[
      PQ.clearPanel({
        stars,
        gain,
        practice: !first && gain === 0,
        xpLabel: gain > 0 ? ("+" + gain + " XP" + (xpParts.length > 1 ? " (" + xpParts.join(", ") + ")" : "")) : undefined,
        dmg,
        bossName: boss ? boss.name : "",
        lines: [tries === 1 ? "Every test passed on the first submit." : "Solved after " + tries + " submits."],
        actions: w ? PQ.nextButtons(m.id) : [h("button.btn.plain", { type: "button", onclick: () => PQ.go("home") }, "Back to Campaign")]
      }),
      claim1 && !claim1.ok && claim1.offline ? h("div.note.warn.small", claim1.error) : null
    ].filter(Boolean));
    if (m.explain) api.panel.append(PQ.explainCard(m.explain, m.id, m.skills));
    api.panel.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }

  PQ.playQuiz = (item, { id, onDone, eyebrow, title, story, worldId } = {}) => {
    const host = h("div.stack");
    let attempt = 0, quiz = null;
    const canonicalId = St.canonicalActivityId(item.id || id, "quiz");
    const isQuizSolved = () => !PQ.isTeacherDemo() && !!(
      S().done[canonicalId] || (id && S().done[id]) || St.isClaimed(canonicalId, "first_solve", 1, "quiz")
    );
    const draw = () => {
      if (quiz) quiz.destroy();
      const solvedNow = isQuizSolved();
      quiz = PQ.Quiz({
        item,
        seed: attempt,
        mode: worldId ? "campaign" : "quiz",
        onAnswer: async ({ correct, misconception, hintsUsed, ms, demo }) => {
          if (demo || PQ.isTeacherDemo()) {
            if (!correct) {
              quiz.el.append(h("div", h("button.btn.plain", { type: "button", onclick: () => { attempt++; draw(); } }, "Try again (demo)")));
            }
            return;
          }
          const s = S();
          const first = !s.done[canonicalId] && !(id && s.done[id]) && !St.isClaimed(canonicalId, "first_solve", 1, "quiz");
          St.skill(item.skills, correct ? (attempt === 0 ? 1 : 0.6) : 0);
          if (!correct && misconception) St.mis(misconception);
          St.recordLearningOutcome(
            item,
            {
              solved: correct,
              attempts: attempt + 1,
              hintsUsed: hintsUsed || 0,
              misconception,
              firstSolve: first,
              elapsedSec: ms ? ms / 1000 : null,
              doneKey: canonicalId
            }
          );
          if (globalThis.PQDeck) PQDeck.recordSeen("quiz", item.id);
          if (correct) {
            const stars = attempt === 0 ? 3 : 2;
            const w = C.worlds.find((x) => x.id === worldId);
            const wk = item.week || item.w || (w ? w.n : 1);
            const claim = await St.claimReward({
              activityId: canonicalId,
              activityFamily: "quiz",
              rewardType: "first_solve",
              week: wk,
              topic: item.topicId || (w ? w.topicId : null),
              mode: worldId ? "campaign" : "quiz",
              difficulty: item.diff || 1,
              metadata: { attempts: attempt + 1, hints: hintsUsed || 0 }
            });
            const gain = claim && claim.awarded ? (claim.awarded_xp || 0) : 0;
            if (claim && claim.ok) {
              St.complete(canonicalId, { stars, hints: hintsUsed || 0, tries: attempt + 1, rewardGain: gain });
            }
            const dmg = first && worldId && claim && claim.ok ? St.missionDamage(worldId, { hints: hintsUsed || 0, firstTry: attempt === 0 }) : 0;
            const boss = w && C.bosses.find((b) => b.id === w.boss);
            quiz.el.append(...[
              PQ.clearPanel({
                title: "Correct",
                stars,
                gain,
                practice: !first && gain === 0,
                dmg,
                bossName: boss ? boss.name : "",
                actions: onDone ? onDone() : []
              }),
              claim && !claim.ok && claim.offline ? h("div.note.warn.small", claim.error) : null
            ].filter(Boolean));
          } else {
            quiz.el.append(h("div", h("button.btn.plain", { type: "button", onclick: () => { attempt++; draw(); } }, "Try again with the answers reshuffled")));
          }
        }
      });
      host.replaceChildren(h("div.bench.one", h("div.stack",
        (eyebrow || solvedNow) ? h("div.row", eyebrow ? h("div.eyebrow.grow", eyebrow) : null, solvedNow ? h("span.pill.pq-practice-badge", "COMPLETED · PRACTICE MODE") : null) : null,
        title ? h("h1", title) : null,
        story ? h("p.story", PQ.rich(story)) : null,
        quiz.el
      )));
    };
    draw();
    return { el: host, destroy: () => quiz && quiz.destroy() };
  };

  PQ.route(/^mission-([a-z0-9_-]+)$/, "home", (id) => {
    const m = St.missionById[id];
    if (!m) return { el: h("p", "No such mission."), crumbs: [["Campaign", "home"]] };
    const w = St.worldOfMission[id];
    const crumbs = [["Campaign", "home"], [w.name, "world-" + w.id], [St.missionMeta(m).title]];
    const calLock = lockedWeekView(w.n, crumbs);
    if (calLock) return calLock;
    if (!St.unlocked(w)) return { el: h("div.note.warn", "This world is locked. Finish half of " + (worldOf(w.n - 1) ? worldOf(w.n - 1).name : "the previous world") + " first."), crumbs };
    const eyebrow = "Week " + w.n + " · " + w.name;
    let v;
    const mt = m.type || m.activity_type || "code";
    if (mt === "quiz" || mt === "predict" || mt === "exception" || mt === "detective" || mt === "concept" || mt === "explain" || mt === "trace") {
      v = PQ.playQuiz(St.bankById[m.item || m.id] || m, { id: m.id, eyebrow, title: m.title, story: m.story, worldId: w.id, onDone: () => PQ.nextButtons(m.id) });
    } else if (mt === "bug") v = PQ.BugGame({ bug: St.bugById[m.bug || m.id] || m, eyebrow, onDone: () => PQ.nextButtons(m.id) });
    else if (mt === "bot") v = PQ.BotGame({ level: St.levelById[m.level || m.id] || m, eyebrow, onDone: () => PQ.nextButtons(m.id) });
    else if (mt === "decompose" && globalThis.PQFinalExam && PQFinalExam.mountDecomposeGame) {
      const decItem = St.decomposeById[m.decompose || m.id] || m;
      const decKey = St.keyOf(m);
      const wasSolvedBefore = !!(S().done[decKey] || St.isClaimed(decKey, "first_solve", 1, "decompose"));
      let dealtDamage = false;
      St.trackReviewActivity(decItem, { completed: false });
      const prereqHost = h("div.stack");
      const returnHost = h("div.stack");
      const prereqHandle = PQ.mountPrereqReviewCard(prereqHost, decItem);
      const g = PQFinalExam.mountDecomposeGame(decItem, {
        state: S(),
        onOpenItem: PQ.openItemRoute,
        onLaunchPractice: PQ.launchPracticeRoute,
        onDone: ({ correct, demo }) => {
          if (correct && !demo && !PQ.isTeacherDemo()) {
            if (!wasSolvedBefore && !dealtDamage) { dealtDamage = true; St.missionDamage(w.id, {}); }
            St.complete(decKey, { stars: 3, tries: 1 });
            St.trackReviewActivity(decItem, { completed: true });
            const retEl = PQ.renderReturnAfterSolve();
            if (retEl) returnHost.replaceChildren(retEl);
          } else if (!correct && !demo && !PQ.isTeacherDemo()) {
            St.recordItemFailure(decItem.id || decKey);
          }
          prereqHandle.refresh();
        }
      });
      v = {
        el: h("div.bench.one", h("div.stack", g.el, prereqHost, returnHost, h("div.row", PQ.nextButtons(m.id)))),
        destroy: () => { prereqHandle.destroy(); if (g.destroy) g.destroy(); }
      };
    }
    else if (mt === "parsons") v = PQ.Parsons({ item: m, eyebrow, onDone: ({ first }) => { if (first && !PQ.isTeacherDemo()) St.missionDamage(w.id, {}); return PQ.nextButtons(m.id); } });
    else if (mt === "write_tests") v = PQ.WriteTestsTask({ ...m, kind: "write_tests", answerKeyId: m.id, eyebrow: eyebrow + " · Write the Tests", draftKey: m.id, onSubmit: (r, api) => rewardCode(m, w, r, api) });
    else if (mt === "refactor") v = PQ.CodeTask({ ...m, kind: "refactor", submitLabel: "Run & Check", answerKeyId: m.id, eyebrow: eyebrow + " · Refactor", draftKey: m.id, examples: m.examples || (C.pre && C.pre.examples && C.pre.examples[m.id]), onSubmit: (r, api) => rewardCode(m, w, r, api) });
    else if (mt === "build_structure" && globalThis.PQDsaLabs) v = PQDsaLabs.BuildStructureTask({ ...m, kind: "build_structure", answerKeyId: m.id, eyebrow: eyebrow + " · Structure Lab", draftKey: m.id, onSubmit: (r, api) => rewardCode(m, w, r, api) });
    else if (mt === "trace_structure" && globalThis.PQDsaLabs) v = PQDsaLabs.TraceStructureTask({ ...m, kind: "trace_structure", answerKeyId: m.id, eyebrow: eyebrow + " · Trace It", draftKey: m.id, onSubmit: (r, api) => rewardCode(m, w, r, api), onDone: () => PQ.nextButtons(m.id) });
    else if (mt === "measure_ops" && globalThis.PQDsaLabs) v = PQDsaLabs.MeasureOpsTask({ ...m, kind: "measure_ops", answerKeyId: m.id, eyebrow: eyebrow + " · Complexity Lab", draftKey: m.id, onSubmit: (r, api) => rewardCode(m, w, r, api) });
    else v = PQ.CodeTask({ ...m, kind: "code", answerKeyId: m.id, eyebrow, draftKey: m.id, examples: m.examples || (C.pre && C.pre.examples && C.pre.examples[m.id]), onSubmit: (r, api) => rewardCode(m, w, r, api) });
    return { el: v.el, destroy: v.destroy, crumbs };
  });

  // ------------------------------------------------------------ Exam Prep & Problem Decomposition (course-specific capstone routes live in pack.hooks.registerRoutes)
  PQ.route(/^final-prep$/, "final-prep", () => {
    const pending = PQ._pendingFinalPrep || {};
    PQ._pendingFinalPrep = null;
    if (!globalThis.PQFinalExam || typeof PQFinalExam.renderHub !== "function") {
      return { el: h("div.note.warn", "Final Exam Prep module is not loaded."), crumbs: [["Final Exam Prep"]] };
    }
    const allItems = globalThis.PQMastery && PQMastery.collectAllItems ? PQMastery.collectAllItems() : [];
    const hub = PQFinalExam.renderHub({
      ...pending,
      allItems,
      state: S()
    });
    return { el: hub.el, destroy: hub.destroy, crumbs: hub.crumbs || [["Final Exam Prep"]] };
  });

  PQ.route(/^decompose$/, "decompose", () => {
    const s = S();
    const list = C.decompose || [];
    let weekFilter = 0, diffFilter = 0;
    const listHost = h("div.stack");

    const wkTotal = weekCountOrDefault();
    const courseShort = PQ.getActiveCourseShortTitle();
    const weekSel = h("select.input", {
      id: "dec-week-filter",
      "aria-label": "Filter by " + courseShort + " week",
      onchange: () => { weekFilter = Number(weekSel.value) || 0; paint(); }
    },
      h("option", { value: "0" }, "All " + wkTotal + " Weeks (" + list.length + ")"),
      C.worlds.map((w) => {
        const cnt = list.filter((d) => (d.week || d.w) === w.n).length;
        return h("option", { value: String(w.n) }, "Week " + w.n + ": " + w.shortTitle + " (" + cnt + ")");
      })
    );
    const diffSeg = h("div.seg", { role: "group", "aria-label": "Filter by difficulty" }, [
      [0, "All"], [1, "Basic"], [2, "Intermediate"], [3, "Challenging"], [4, "Stretch"]
    ].map(([dv, lbl]) => h("button", {
      type: "button",
      class: dv === diffFilter ? "on" : "",
      "aria-pressed": String(dv === diffFilter),
      onclick: (e) => {
        diffFilter = dv;
        [...diffSeg.children].forEach((b) => { const on = b === e.currentTarget; b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); });
        paint();
      }
    }, lbl)));

    const isSolved = (d) => !!(s.done[d.id] || (s.evidence && s.evidence[d.id] && s.evidence[d.id].solvedAt));
    const solvedTotal = list.filter(isSolved).length;

    const quickBtn = h("button.btn.blue.sm", {
      type: "button",
      onclick: () => {
        const filtered = list.filter((d) => (!weekFilter || (d.week || d.w) === weekFilter) && (!diffFilter || (d.diff || 1) === diffFilter));
        const pool = filtered.length ? filtered : list;
        const drawn = globalThis.PQDeck && PQDeck.draw
          ? PQDeck.draw(pool, { bucket: "decompose", count: 1, prioritizeWeak: true, state: S() })
          : [pool[0]];
        if (drawn && drawn[0]) PQ.go("play-dec-" + drawn[0].id);
      }
    }, "Quick Play Random Plan");

    function paint() {
      const filtered = list.filter((d) => (!weekFilter || (d.week || d.w) === weekFilter) && (!diffFilter || (d.diff || 1) === diffFilter));
      if (!filtered.length) {
        listHost.replaceChildren(h("div.note", "No decomposition activities match those filters."));
        return;
      }
      const byWeek = new Map();
      for (const d of filtered) {
        const wk = d.week || d.w || 1;
        if (!byWeek.has(wk)) byWeek.set(wk, []);
        byWeek.get(wk).push(d);
      }
      const blocks = [...byWeek.entries()].sort((a, b) => a[0] - b[0]).map(([wk, items]) => {
        const w = C.worlds.find((x) => x.n === wk);
        return h("div.stack",
          h("h3", "Week " + wk + (w ? " · " + w.shortTitle : "")),
          h("div.mlist", items.map((d) => {
            const done = isSolved(d);
            return h("a.mrow" + (done ? ".done" : ""), { href: "#play-dec-" + d.id },
              h("span.mrow-k", Sprites.icon(done ? "check" : "bulb", 20)),
              h("span", h("div.mrow-t", PQ.rich(d.title || d.id)), h("div.mrow-s", h("span.pill.blue", "Plan & Build"), diffDots(d.diff || 1), d.expectedCount ? d.expectedCount + " steps" : "")),
              h("span.mrow-r", done ? h("span.pill.ok", "Planned") : h("span", "+" + ([45, 65, 85, 110][(d.diff || 1) - 1] || 65) + " XP"))
            );
          }))
        );
      });
      listHost.replaceChildren(...blocks);
    }
    paint();

    let decTip = null;
    try {
      if (globalThis.PQHelp && typeof PQHelp.mountContextTip === "function") {
        decTip = PQHelp.mountContextTip("decompose");
      }
    } catch {}

    const decLabel = PQ.getNavLabel("decompose", "Plan & Build");
    return {
      el: h("div.stack",
        h("div",
          h("div.eyebrow", "Problem Decomposition · Weeks 1–" + wkTotal),
          h("h1", decLabel),
          h("p", list.length
            ? ("Decompose " + courseShort + " problems into clean algorithmic stages before translating to Python. " + solvedTotal + " of " + list.length + " plans completed.")
            : (decLabel + " activities for " + courseShort + " are coming soon."))
        ),
        decTip,
        list.length ? h("div.row", weekSel, diffSeg, quickBtn) : null,
        list.length ? listHost : h("div.note", "No decomposition activities are published for " + courseShort + " yet.")
      ),
      crumbs: [[decLabel]]
    };
  });

  // ------------------------------------------------------------ Unified direct activity routes (#play-code-*, #play-quiz-*, #play-bug-*, #play-dec-*, #play-parsons-*, #play-write-tests-*, #play-refactor-*)
  const findCatalogItem = (id) => {
    if (St.itemById[id]) return St.itemById[id];
    if (globalThis.PQMastery && PQMastery.collectAllItems) {
      return PQMastery.collectAllItems().find((x) => x && x.id === id) || null;
    }
    return null;
  };

  PQ.route(/^play-dec-([a-z0-9_-]+)$/, "decompose", (id) => {
    const decLabel = PQ.getNavLabel("decompose", "Plan & Build");
    const item = St.decomposeById[id] || findCatalogItem(id);
    if (!item) return { el: h("div.note.warn", "Decomposition activity not found."), crumbs: [[decLabel, "decompose"]] };
    const decLock = lockedWeekView(item.week || item.w || 1, [[decLabel, "decompose"], [item.title || item.id]]);
    if (decLock) return decLock;
    if (!globalThis.PQFinalExam || !PQFinalExam.mountDecomposeGame) {
      return { el: h("div.note.warn", "Decomposition game module not loaded."), crumbs: [[decLabel, "decompose"]] };
    }
    const allItems = globalThis.PQMastery && PQMastery.collectAllItems ? PQMastery.collectAllItems() : [];
    St.trackReviewActivity(item, { completed: false });
    const prereqHost = h("div.stack");
    const returnHost = h("div.stack");
    const prereqHandle = PQ.mountPrereqReviewCard(prereqHost, item);
    const g = PQFinalExam.mountDecomposeGame(item, {
      allItems,
      state: S(),
      onOpenItem: PQ.openItemRoute,
      onLaunchPractice: PQ.launchPracticeRoute,
      onDone: ({ correct, demo }) => {
        if (correct && !demo && !PQ.isTeacherDemo()) {
          if (!S().done[item.id]) S().done[item.id] = { t: Date.now(), stars: 3, n: 1 };
          St.clearItemFailure(item.id);
          St.trackReviewActivity(item, { completed: true });
          St.checkMeaningfulBadges();
          St.save();
          const retEl = PQ.renderReturnAfterSolve();
          if (retEl) returnHost.replaceChildren(retEl);
        } else if (!correct && !demo && !PQ.isTeacherDemo()) {
          St.recordItemFailure(item.id);
        }
        prereqHandle.refresh();
      }
    });
    const wk = item.week || item.w || 1;
    return {
      el: h("div.bench.one", h("div.stack", g.el, prereqHost, returnHost, h("div.row", h("button.btn.plain.sm", { type: "button", onclick: () => PQ.go("decompose") }, "All " + decLabel), h("button.btn.plain.sm", { type: "button", onclick: () => { const wObj = worldOf(wk); PQ.go("world-" + (wObj ? wObj.id : ("w" + wk))); } }, "Back to Week " + wk)))),
      destroy: () => { prereqHandle.destroy(); if (g.destroy) g.destroy(); },
      crumbs: [[decLabel, "decompose"], [item.title || item.id]]
    };
  });

  PQ.route(/^play-write-tests-([a-z0-9_-]+)$/, "home", (id) => {
    const item = St.codeById[id] || St.missionById[id] || findCatalogItem(id);
    if (!item) return { el: h("div.note.warn", "Write-the-tests activity not found."), crumbs: [["Campaign", "home"]] };
    const wk = item.week || item.w || 1;
    const wtLock = lockedWeekView(wk, [["Campaign", "home"], [item.title || item.id]]);
    if (wtLock) return wtLock;
    const w = C.worlds.find((x) => x.n === wk) || null;
    const task = PQ.WriteTestsTask({
      ...item,
      kind: "write_tests",
      answerKeyId: item.id,
      draftKey: item.id,
      eyebrow: "Week " + wk + (w ? " · " + w.name : "") + " · Write the Tests",
      task: item.task || item.prompt || "",
      onSubmit: (r, api) => rewardCode(item, w, r, api)
    });
    return {
      el: task.el,
      destroy: task.destroy,
      crumbs: [["Campaign", "home"], w ? ["Week " + w.n + " · " + w.name, "world-" + w.id] : ["Practice"], [item.title || item.id]]
    };
  });

  PQ.route(/^play-refactor-([a-z0-9_-]+)$/, "home", (id) => {
    const item = St.codeById[id] || St.missionById[id] || findCatalogItem(id);
    if (!item) return { el: h("div.note.warn", "Refactor activity not found."), crumbs: [["Campaign", "home"]] };
    const wk = item.week || item.w || 1;
    const refLock = lockedWeekView(wk, [["Campaign", "home"], [item.title || item.id]]);
    if (refLock) return refLock;
    const w = C.worlds.find((x) => x.n === wk) || null;
    const task = PQ.CodeTask({
      ...item,
      kind: "refactor",
      submitLabel: "Run & Check",
      answerKeyId: item.id,
      draftKey: item.id,
      eyebrow: "Week " + wk + (w ? " · " + w.name : "") + " · Refactor",
      task: item.task || item.prompt || "",
      examples: item.examples || (C.pre && C.pre.examples && C.pre.examples[item.id]) || (item.visibleExample ? [item.visibleExample] : []),
      onSubmit: (r, api) => rewardCode(item, w, r, api)
    });
    return {
      el: task.el,
      destroy: task.destroy,
      crumbs: [["Campaign", "home"], w ? ["Week " + w.n + " · " + w.name, "world-" + w.id] : ["Practice"], [item.title || item.id]]
    };
  });

  PQ.route(/^play-build-([a-z0-9_-]+)$/, "structure-lab", (id) => {
    const item = St.codeById[id] || St.missionById[id] || findCatalogItem(id);
    if (!item) return { el: h("div.note.warn", "Structure Lab activity not found."), crumbs: [["Structure Lab", "structure-lab"]] };
    const wk = item.week || item.w || 1;
    const bLock = lockedWeekView(wk, [["Structure Lab", "structure-lab"], [item.title || item.id]]);
    if (bLock) return bLock;
    const w = C.worlds.find((x) => x.n === wk) || null;
    if (!globalThis.PQDsaLabs || typeof PQDsaLabs.BuildStructureTask !== "function") {
      return { el: h("div.note.warn", "DSA Labs module is not loaded."), crumbs: [["Structure Lab", "structure-lab"]] };
    }
    const task = PQDsaLabs.BuildStructureTask({
      ...item,
      kind: "build_structure",
      answerKeyId: item.id,
      draftKey: item.id,
      eyebrow: "Week " + wk + (w ? " · " + w.name : "") + " · Structure Lab",
      task: item.task || item.prompt || "",
      onSubmit: (r, api) => rewardCode(item, w, r, api)
    });
    return {
      el: task.el,
      destroy: task.destroy,
      crumbs: [["Structure Lab", "structure-lab"], w ? ["Week " + w.n + " · " + w.name, "world-" + w.id] : ["Practice"], [item.title || item.id]]
    };
  });

  PQ.route(/^play-trace-([a-z0-9_-]+)$/, "trace-it", (id) => {
    const item = St.codeById[id] || St.missionById[id] || findCatalogItem(id);
    if (!item) return { el: h("div.note.warn", "Trace It activity not found."), crumbs: [["Trace It", "trace-it"]] };
    const wk = item.week || item.w || 1;
    const tLock = lockedWeekView(wk, [["Trace It", "trace-it"], [item.title || item.id]]);
    if (tLock) return tLock;
    const w = C.worlds.find((x) => x.n === wk) || null;
    if (!globalThis.PQDsaLabs || typeof PQDsaLabs.TraceStructureTask !== "function") {
      return { el: h("div.note.warn", "DSA Labs module is not loaded."), crumbs: [["Trace It", "trace-it"]] };
    }
    const task = PQDsaLabs.TraceStructureTask({
      ...item,
      kind: "trace_structure",
      answerKeyId: item.id,
      draftKey: item.id,
      eyebrow: "Week " + wk + (w ? " · " + w.name : "") + " · Trace It",
      onSubmit: (r, api) => rewardCode(item, w, r, api),
      onDone: () => [w ? h("button.btn.plain", { type: "button", onclick: () => PQ.go("world-" + w.id) }, "Back to Week " + w.n) : h("button.btn.plain", { type: "button", onclick: () => PQ.go("trace-it") }, "All Trace Missions")]
    });
    return {
      el: task.el,
      destroy: task.destroy,
      crumbs: [["Trace It", "trace-it"], w ? ["Week " + w.n + " · " + w.name, "world-" + w.id] : ["Practice"], [item.title || item.id]]
    };
  });

  PQ.route(/^play-measure-([a-z0-9_-]+)$/, "complexity-lab", (id) => {
    const item = St.codeById[id] || St.missionById[id] || findCatalogItem(id);
    if (!item) return { el: h("div.note.warn", "Complexity Lab activity not found."), crumbs: [["Complexity Lab", "complexity-lab"]] };
    const wk = item.week || item.w || 1;
    const mLock = lockedWeekView(wk, [["Complexity Lab", "complexity-lab"], [item.title || item.id]]);
    if (mLock) return mLock;
    const w = C.worlds.find((x) => x.n === wk) || null;
    if (!globalThis.PQDsaLabs || typeof PQDsaLabs.MeasureOpsTask !== "function") {
      return { el: h("div.note.warn", "DSA Labs module is not loaded."), crumbs: [["Complexity Lab", "complexity-lab"]] };
    }
    const task = PQDsaLabs.MeasureOpsTask({
      ...item,
      kind: "measure_ops",
      answerKeyId: item.id,
      draftKey: item.id,
      eyebrow: "Week " + wk + (w ? " · " + w.name : "") + " · Complexity Lab",
      task: item.task || item.prompt || "",
      onSubmit: (r, api) => rewardCode(item, w, r, api)
    });
    return {
      el: task.el,
      destroy: task.destroy,
      crumbs: [["Complexity Lab", "complexity-lab"], w ? ["Week " + w.n + " · " + w.name, "world-" + w.id] : ["Practice"], [item.title || item.id]]
    };
  });

  PQ.route(/^structure-lab$/, "structure-lab", () => globalThis.PQDsaLabs ? PQDsaLabs.renderStructureLab(PQ) : { el: h("div.note.warn", "Structure Lab is not loaded."), crumbs: [["Structure Lab"]] });
  PQ.route(/^trace-it$/, "trace-it", () => globalThis.PQDsaLabs ? PQDsaLabs.renderTraceIt(PQ) : { el: h("div.note.warn", "Trace It is not loaded."), crumbs: [["Trace It"]] });
  PQ.route(/^complexity-lab$/, "complexity-lab", () => globalThis.PQDsaLabs ? PQDsaLabs.renderComplexityLab(PQ) : { el: h("div.note.warn", "Complexity Lab is not loaded."), crumbs: [["Complexity Lab"]] });
  PQ.route(/^algo-arena$/, "algo-arena", () => globalThis.PQDsaLabs ? PQDsaLabs.renderAlgoArena(PQ) : { el: h("div.note.warn", "Algorithm Arena is not loaded."), crumbs: [["Algorithm Arena"]] });
  PQ.route(/^graph-quest$/, "graph-quest", () => globalThis.PQDsaLabs ? PQDsaLabs.renderGraphQuest(PQ) : { el: h("div.note.warn", "Graph Quest is not loaded."), crumbs: [["Graph Quest"]] });

  PQ.route(/^play-code-([a-z0-9_-]+)$/, "home", (id) => {
    const item = St.codeById[id] || St.missionById[id] || findCatalogItem(id);
    if (!item) return { el: h("div.note.warn", "Coding activity not found."), crumbs: [["Campaign", "home"]] };
    const rawTyp = String(item.activity_type || item.kind || item.type || "code").toLowerCase();
    if (rawTyp === "write_tests") { setTimeout(() => PQ.go("play-write-tests-" + id), 0); return { el: h("div.small.dim", "Opening activity…"), crumbs: [["Campaign", "home"]] }; }
    if (rawTyp === "refactor") { setTimeout(() => PQ.go("play-refactor-" + id), 0); return { el: h("div.small.dim", "Opening activity…"), crumbs: [["Campaign", "home"]] }; }
    if (rawTyp === "build_structure") { setTimeout(() => PQ.go("play-build-" + id), 0); return { el: h("div.small.dim", "Opening activity…"), crumbs: [["Structure Lab", "structure-lab"]] }; }
    if (rawTyp === "trace_structure") { setTimeout(() => PQ.go("play-trace-" + id), 0); return { el: h("div.small.dim", "Opening activity…"), crumbs: [["Trace It", "trace-it"]] }; }
    if (rawTyp === "measure_ops") { setTimeout(() => PQ.go("play-measure-" + id), 0); return { el: h("div.small.dim", "Opening activity…"), crumbs: [["Complexity Lab", "complexity-lab"]] }; }
    const wk = item.week || item.w || 1;
    const codeLock = lockedWeekView(wk, [["Campaign", "home"], [item.title || item.id]]);
    if (codeLock) return codeLock;
    const w = C.worlds.find((x) => x.n === wk) || null;
    const task = PQ.CodeTask({
      ...item,
      kind: "code",
      answerKeyId: item.id,
      draftKey: item.id,
      eyebrow: "Week " + wk + (w ? " · " + w.name : "") + " · Code Practice",
      task: item.task || item.prompt || "",
      examples: item.examples || (C.pre && C.pre.examples && C.pre.examples[item.id]) || (item.visibleExample ? [item.visibleExample] : []),
      onSubmit: (r, api) => rewardCode(item, w, r, api)
    });
    return {
      el: task.el,
      destroy: task.destroy,
      crumbs: [["Campaign", "home"], w ? ["Week " + w.n + " · " + w.name, "world-" + w.id] : ["Practice"], [item.title || item.id]]
    };
  });

  PQ.route(/^play-quiz-([a-z0-9_-]+)$/, "home", (id) => {
    const item = St.bankById[id] || findCatalogItem(id);
    if (!item) return { el: h("div.note.warn", "Quiz item not found."), crumbs: [["Campaign", "home"]] };
    const wk = item.week || item.w || 1;
    const quizLock = lockedWeekView(wk, [["Campaign", "home"], [item.title || item.id]]);
    if (quizLock) return quizLock;
    const w = C.worlds.find((x) => x.n === wk) || null;
    const v = PQ.playQuiz(item, {
      id: item.id,
      eyebrow: "Week " + wk + (w ? " · " + w.name : "") + " · Quiz Practice",
      title: item.title || null,
      worldId: w ? w.id : null,
      onDone: () => [
        w ? h("button.btn.plain", { type: "button", onclick: () => PQ.go("world-" + w.id) }, "Back to Week " + wk) : null,
        h("button.btn.plain", { type: "button", onclick: () => PQ.go("final-prep") }, "Final Exam Prep")
      ]
    });
    return {
      el: v.el,
      destroy: v.destroy,
      crumbs: [["Campaign", "home"], w ? ["Week " + w.n + " · " + w.name, "world-" + w.id] : ["Quiz"], [item.title || item.id]]
    };
  });

  PQ.route(/^play-bug-([a-z0-9_-]+)$/, "bugs", (id) => {
    const bugLabel = PQ.getNavLabel("bugs", "Bug Hunt");
    const bug = St.bugById[id] || findCatalogItem(id);
    if (!bug) return { el: h("div.note.warn", bugLabel + " item not found."), crumbs: [[bugLabel, "bugs"]] };
    const bugLock = lockedWeekView(bug.week || bug.w || 1, [[bugLabel, "bugs"], [bug.title || bug.id]]);
    if (bugLock) return bugLock;
    const v = PQ.BugGame({
      bug,
      eyebrow: bugLabel + " · Week " + (bug.week || bug.w || 1),
      onDone: () => [h("button.btn", { type: "button", onclick: () => PQ.go("bugs") }, "More bugs")]
    });
    return { el: v.el, destroy: v.destroy, crumbs: [[bugLabel, "bugs"], [bug.title || bug.id]] };
  });

  PQ.route(/^play-parsons-([a-z0-9_-]+)$/, "lab", (id) => {
    const item = St.parsonsById[id] || findCatalogItem(id);
    if (!item) return { el: h("div.note.warn", "Parsons puzzle not found."), crumbs: [["Puzzle Lab", "lab"]] };
    const parLock = lockedWeekView(item.week || item.w || 1, [["Puzzle Lab", "lab"], [item.title || item.id]]);
    if (parLock) return parLock;
    const v = PQ.Parsons({
      item,
      eyebrow: "Week " + (item.week || item.w || 1) + " · Guess the Code",
      onDone: () => [h("button.btn.plain", { type: "button", onclick: () => PQ.go("lab") }, "Back to Puzzle Lab")]
    });
    return { el: v.el, destroy: v.destroy, crumbs: [["Puzzle Lab", "lab"], [item.title || item.id]] };
  });

  // Bug Hunt, CodeBots, and universal standalone fallback route
  PQ.route(/^play-([a-z0-9_-]+)$/, "bugs", (id) => {
    const bug = St.bugById[id], lvl = St.levelById[id];
    if (bug) {
      const bugLock = lockedWeekView(bug.week || bug.w || 1, [["Bug Hunt", "bugs"], [bug.title]]);
      if (bugLock) return bugLock;
      const v = PQ.BugGame({ bug, onDone: () => [h("button.btn", { type: "button", onclick: () => PQ.go("bugs") }, "More bugs")] });
      return { el: v.el, destroy: v.destroy, crumbs: [["Bug Hunt", "bugs"], [bug.title]], section: "bugs" };
    }
    if (lvl) {
      const lvlLock = lockedWeekView(lvl.week || lvl.w || 1, [["CodeBots", "bots"], [lvl.title]]);
      if (lvlLock) return lvlLock;
      const v = PQ.BotGame({ level: lvl, onDone: () => [h("button.btn", { type: "button", onclick: () => PQ.go("bots") }, "More levels")] });
      return { el: v.el, destroy: v.destroy, crumbs: [["CodeBots", "bots"], [lvl.title]], section: "bots" };
    }
    const any = findCatalogItem(id);
    if (any) {
      setTimeout(() => PQ.openItemRoute(any), 0);
      return { el: h("div.small.dim", "Opening activity…"), crumbs: [["Activity"]] };
    }
    return { el: h("p", "Nothing here."), crumbs: [["Bug Hunt", "bugs"]] };
  });

  PQ.route(/^bugs$/, "bugs", () => {
    const s = S(), n = (C.bugs || []).filter((b) => s.done[b.id]).length;
    const wkTotal = weekCountOrDefault();
    const courseShort = PQ.getActiveCourseShortTitle();
    let weekFilter = 0;
    const listHost = h("div.stack");

    const weekSel = h("select.input", {
      id: "bugs-week-filter",
      "aria-label": "Filter bugs by " + courseShort + " week",
      onchange: () => { weekFilter = Number(weekSel.value) || 0; paint(); }
    },
      h("option", { value: "0" }, "All " + wkTotal + " Weeks (" + (C.bugs || []).length + " bugs)"),
      C.worlds.map((w) => {
        const cnt = C.bugs.filter((b) => (b.week || b.w) === w.n).length;
        return h("option", { value: String(w.n) }, "Week " + w.n + ": " + w.name + " (" + cnt + ")");
      })
    );

    const quickPlayBtn = h("button.btn.blue", {
      type: "button",
      onclick: () => {
        const pool = C.bugs.filter((b) => !weekFilter || (b.week || b.w) === weekFilter);
        const drawn = globalThis.PQDeck && PQDeck.draw
          ? PQDeck.draw(pool, { bucket: "bughunt", count: 1, prioritizeWeak: true, state: S() })
          : [pool[0]];
        if (drawn && drawn[0]) PQ.go("play-bug-" + drawn[0].id);
      }
    }, "Quick Play Random Bug");

    function paint() {
      const sections = C.worlds
        .filter((w) => !weekFilter || w.n === weekFilter)
        .map((w) => {
          const bugs = C.bugs.filter((b) => (b.week || b.w) === w.n);
          if (!bugs.length) return null;
          return h("div.stack", h("h3", "Week " + w.n + " · " + w.name), h("div.mlist", bugs.map((b) => {
            const d = s.done[b.id];
            return h("a.mrow" + (d ? ".done" : ""), { href: "#play-bug-" + b.id },
              h("span.mrow-k", Sprites.icon(d ? "check" : "bughunt", 20)),
              h("span", h("div.mrow-t", b.title), h("div.mrow-s", h("span.pill.bad", b.symptom), diffDots(b.diff || 1), h("span", PQ.rich(b.story)))),
              h("span.mrow-r", d ? PQ.stars(d.stars) : "+" + ([50, 70, 90, 110][(b.diff || 1) - 1] || 70) + " XP")
            );
          })));
        }).filter(Boolean);
      listHost.replaceChildren(...sections);
    }
    paint();

    const bugLabel = PQ.getNavLabel("bugs", "Bug Hunt");
    return {
      el: h("div.stack",
        h("div", h("div.eyebrow", bugLabel + " · All " + wkTotal + " Weeks"), h("h1", "Find it. Fix it."), h("p", (C.bugs || []).length
          ? ("Each program is broken. First select the faulty line, then repair it until every test passes. " + n + " of " + C.bugs.length + " fixed.")
          : ("Debugging challenges for " + courseShort + " are coming soon."))),
        (C.bugs || []).length ? h("div.row", quickPlayBtn, weekSel) : null,
        (C.bugs || []).length ? listHost : h("div.note", "No " + bugLabel + " challenges are published for " + courseShort + " yet.")
      ),
      crumbs: [[bugLabel]]
    };
  });

  PQ.route(/^bots$/, "bots", () => {
    const s = S();
    const cards = C.botLevels.map((l) => {
      const wk = l.week || l.w || 1;
      const w = worldOf(wk) || C.worlds[0], open = St.unlocked(w), d = s.done[l.id];
      return h(open ? "a.card.lvl" : "div.card.lvl", { href: open ? "#play-" + l.id : null, style: open ? null : { opacity: 0.55 } },
        PQ.botThumb(l), h("div.row", h("b.grow", l.title), d ? PQ.stars(d.stars) : open ? diffDots(l.diff || 1) : h("span.small", Sprites.icon("lock", 14), " " + w.name)),
        h("div.small.dim", "Week " + wk + " · " + l.api.length + " commands" + (l.maps.length > 1 ? " · " + l.maps.length + " maps" : "")));
    });
    return {
      el: h("div.stack",
        h("div", h("div.eyebrow", "CodeBots"), h("h1", "Program the robot"), h("p", cards.length
          ? "Write Python, press Run, and watch the bot carry it out on the grid. Three stars need the fewest statements and the least energy."
          : ("CodeBots is not part of " + PQ.getActiveCourseShortTitle() + "."))),
        cards.length ? h("div.grid-auto", cards) : h("div.note", "No CodeBots levels are configured for this course.")
      ),
      crumbs: [["CodeBots"]]
    };
  });

  // ------------------------------------------------------------ league (Explorer League: Class Leaderboard + Practice Bots)
  function getRankGatesFallback() {
    const wkTotal = weekCountOrDefault();
    const scaleWk = (w) => Math.max(1, Math.min(wkTotal, Math.round((w / 14) * wkTotal)));
    const cap = PQ.getActiveCapstone();
    const tier7Extra = cap ? (cap.title + " or Mock Final (≥70%)") : "Capstone project or Mock Final (≥70%)";
    return [
      { tier: 1, name: "Rookie", minScore: 0, minWeeks: 0, minTopicsLabel: "Starting rank", minFamilies: 0, minDays: 0, extra: "" },
      { tier: 2, name: "Wanderer", minScore: 120, minWeeks: scaleWk(2), minTopicsLabel: "≥2 Practicing+ topics", minFamilies: 2, minDays: 2, extra: "≥1 Code or debugging solve" },
      { tier: 3, name: "Explorer", minScore: 260, minWeeks: scaleWk(4), minTopicsLabel: "≥2 Strong+ topics", minFamilies: 3, minDays: 4, extra: "≥2 substantive solves" },
      { tier: 4, name: "Investigator", minScore: 420, minWeeks: scaleWk(6), minTopicsLabel: "≥4 Strong+ topics", minFamilies: 4, minDays: 6, extra: "≥3 debugging or trace solves across ≥2 weeks" },
      { tier: 5, name: "Pathfinder", minScore: 580, minWeeks: scaleWk(9), minTopicsLabel: "≥6 Strong+ (≥2 Mastered)", minFamilies: 5, minDays: 8, extra: "≥3 Challenging (diff ≥3) solves" },
      { tier: 6, name: "Code Adventurer", minScore: 740, minWeeks: scaleWk(12), minTopicsLabel: "≥9 Strong+ (≥4 Mastered)", minFamilies: 6, minDays: 10, extra: "≥1 Boss defeat, Escape Room, or Mock Final" },
      { tier: 7, name: "Master Explorer", minScore: 880, minWeeks: wkTotal, minTopicsLabel: "≥12 Strong+ (≥7 Mastered)", minFamilies: 7, minDays: 12, extra: tier7Extra }
    ];
  }

  function buildPersonalLeagueCard(lm, s) {
    const L = St.levelInfo();
    const bd = lm.breakdown || {};
    const wkTotal = weekCountOrDefault();
    const courseShort = PQ.getActiveCourseShortTitle();
    const rankGates = getRankGatesFallback();
    const readPillar = (...vals) => {
      for (const v of vals) {
        if (typeof v === "number" && Number.isFinite(v)) return Math.round(v);
        if (v && typeof v === "object" && typeof v.score === "number" && Number.isFinite(v.score)) return Math.round(v.score);
      }
      return 0;
    };
    const p1 = readPillar(bd.p1_breadth, bd.curriculum_breadth, bd.breadth, bd.p1);
    const p2 = readPillar(bd.p2_mastery, bd.topic_mastery, bd.mastery, bd.p2);
    const p3 = readPillar(bd.p3_diversity, bd.activity_diversity, bd.diversity, bd.p3);
    const p4 = readPillar(bd.p4_consistency, bd.consistency, bd.p4);
    const p5 = readPillar(bd.p5_volume, bd.activity_volume, bd.volume, bd.p5);

    const pillars = [
      { label: "Curriculum Breadth", pts: p1, max: 350, pct: "35%", detail: lm.weeks_covered + "/" + wkTotal + " weeks explored", cls: "blue" },
      { label: "Topic & Mastery Breadth", pts: p2, max: 300, pct: "30%", detail: lm.strong_topics + " strong · " + lm.mastered_topics + " mastered", cls: "ok" },
      { label: "Mode & Challenge Diversity", pts: p3, max: 200, pct: "20%", detail: lm.activity_families + "/8 modes · " + lm.bosses_defeated + " boss" + (lm.bosses_defeated === 1 ? "" : "es"), cls: "blue" },
      { label: "Consistency", pts: p4, max: 100, pct: "10%", detail: lm.active_days + " active UTC day" + (lm.active_days === 1 ? "" : "s"), cls: "ok" },
      { label: "Activity Volume (Capped)", pts: p5, max: 50, pct: "5%", detail: "Capped per week & mode", cls: "" }
    ];

    // Next Explorer Rank checklist
    const nextTier = lm.explorer_tier < 7 ? lm.explorer_tier + 1 : null;
    const nr = lm.next_rank || (nextTier ? rankGates[nextTier - 1] : null);
    let checklistEl = null;
    if (nextTier && nr) {
      let checks = [];
      const reqList = Array.isArray(nr.requirements) ? nr.requirements : Array.isArray(nr.checks) ? nr.checks : null;
      if (reqList && reqList.length) {
        checks = reqList.map((c) => {
          const prog = (c.current !== undefined && c.target !== undefined)
            ? " (" + c.current + " / " + c.target + ")"
            : "";
          return { ok: !!c.met, text: (c.label || c.text || "") + prog };
        });
      } else if (nr.min_score !== undefined || nr.extra_gate !== undefined) {
        // Server breakdown.next_rank format
        const minScore = Number(nr.min_score) || 0;
        const minWeeks = Number(nr.min_weeks) || 0;
        const minPrac = Number(nr.min_practicing_topics) || 0;
        const minStrong = Number(nr.min_strong_topics) || 0;
        const minMast = Number(nr.min_mastered_topics) || 0;
        const minFams = Number(nr.min_families) || 0;
        const minDays = Number(nr.min_active_days) || 0;
        const pracTopics = Number(lm.practicing_topics ?? bd.practicing_topics ?? 0) || 0;
        checks.push({ ok: lm.league_score >= minScore, text: "League Score ≥ " + minScore + " (now " + lm.league_score + ")" });
        checks.push({ ok: lm.weeks_covered >= minWeeks, text: "Explore ≥ " + minWeeks + " " + courseShort + " weeks (now " + lm.weeks_covered + "/" + wkTotal + ")" });
        if (minPrac > 0) checks.push({ ok: pracTopics >= minPrac, text: "≥ " + minPrac + " Practicing+ topics (now " + pracTopics + ")" });
        if (minStrong > 0) checks.push({ ok: lm.strong_topics >= minStrong, text: "≥ " + minStrong + " Strong+ topics (now " + lm.strong_topics + ")" });
        if (minMast > 0) checks.push({ ok: lm.mastered_topics >= minMast, text: "≥ " + minMast + " Mastered topics (now " + lm.mastered_topics + ")" });
        checks.push({ ok: lm.activity_families >= minFams, text: "Try ≥ " + minFams + " distinct activity modes (now " + lm.activity_families + "/8)" });
        checks.push({ ok: lm.active_days >= minDays, text: "Active on ≥ " + minDays + " distinct UTC days (now " + lm.active_days + ")" });
        if (nr.extra_gate) checks.push({ ok: !!nr.extra_gate_met, text: String(nr.extra_gate) });
      } else {
        const ref = rankGates[nextTier - 1];
        const pracTopics = Number(lm.practicing_topics ?? bd.practicing_topics ?? 0) || 0;
        checks = [
          { ok: lm.league_score >= ref.minScore, text: "League Score ≥ " + ref.minScore + " (now " + lm.league_score + ")" },
          { ok: lm.weeks_covered >= ref.minWeeks, text: "Explore ≥ " + ref.minWeeks + " " + courseShort + " weeks (now " + lm.weeks_covered + "/" + wkTotal + ")" },
          { ok: nextTier === 2 ? pracTopics >= 2 : lm.strong_topics >= (nextTier === 3 ? 2 : nextTier === 4 ? 4 : nextTier === 5 ? 6 : nextTier === 6 ? 9 : 12), text: ref.minTopicsLabel },
          { ok: lm.activity_families >= ref.minFamilies, text: "Try ≥ " + ref.minFamilies + " distinct activity modes (now " + lm.activity_families + "/8)" },
          { ok: lm.active_days >= ref.minDays, text: "Active on ≥ " + ref.minDays + " distinct UTC days (now " + lm.active_days + ")" },
          ref.extra ? { ok: false, text: ref.extra } : null
        ].filter(Boolean);
      }
      checklistEl = h("div.pq-league-next",
        h("div.row",
          h("div.eyebrow.grow", "Next Explorer Rank"),
          PQ.explorerRankBadge(nr.name || nr.rank || (rankGates[nextTier - 1] && rankGates[nextTier - 1].name), nextTier)
        ),
        h("ul.pq-rank-checklist", checks.map((c) => h("li" + (c.ok ? ".done" : ""),
          h("span.pq-check-ic", { "aria-hidden": "true" }, c.ok ? "✓" : "○"),
          h("span", c.text)
        )))
      );
    } else {
      checklistEl = h("div.note.ok.small", h("b", "Master Explorer reached! "), "You have met all 7 " + courseShort + " Explorer League progression tiers.");
    }

    return h("section.card.stack.pq-league-hero", { "aria-label": "Your Explorer League breakdown" },
      h("div.pq-league-hero-top",
        h("div.stack", { style: { gap: "4px" } },
          h("div.eyebrow", "Your Explorer Standing"),
          h("div.row",
            PQ.explorerRankBadge(lm.explorer_rank, lm.explorer_tier),
            h("span.small.dim", "Tier " + lm.explorer_tier + " of 7")
          )
        ),
        h("div.pq-league-hero-nums",
          h("div.pq-league-big", h("b.num", PQ.fmtNum(lm.league_score)), h("span.small.dim", " / 1,000 League Score")),
          h("div.small.dim", "Personal XP: " + PQ.fmtNum(s.xp) + " · Level " + L.level)
        )
      ),
      h("div.pq-pillar-grid", pillars.map((p) => h("div.pq-pillar",
        h("div.pq-pillar-head",
          h("b", p.label),
          h("span.num.small", p.pts + " / " + p.max)
        ),
        PQ.bar(p.pts / Math.max(1, p.max), p.cls, p.label),
        h("div.small.dim", p.pct + " weight · " + p.detail)
      ))),
      checklistEl
    );
  }

  function buildHowLeagueWorksCard() {
    const wkTotal = weekCountOrDefault();
    const courseShort = PQ.getActiveCourseShortTitle();
    return h("details.card.flat.pq-how-league", { open: true },
      h("summary.pq-how-league-sum", h("span.eyebrow", "How the League Works"), h("span.small.dim", "Breadth & mastery, not grinding")),
      h("div.stack", { style: { marginTop: "10px", gap: "8px" } },
        h("div.pq-fair-play", { role: "note", "aria-label": "League Fair Play" },
          h("div.eyebrow", "League Fair Play"),
          h("p.small", "PyQuest rewards learning across the whole " + courseShort + " course. Repeating the same solved activity does not keep increasing your League position. Explore different topics, solve coding problems, and build mastery to move up.")
        ),
        h("p.small", h("strong", "The League rewards exploration and learning across " + courseShort + " — not repeating the same easy activity. "),
          "Repeating an already-completed activity gives ", h("strong", "+0 XP"), " and never inflates your League Score. Instead, your ", h("strong", "League Score (0–1,000)"), " combines 5 transparent pillars:"),
        h("div.pq-how-grid",
          h("div.pq-how-item", h("b", "35% Curriculum Breadth"), h("span.small.dim", "Explore all " + wkTotal + " " + courseShort + " weeks — grinding Week 1 caps at 25 pts.")),
          h("div.pq-how-item", h("b", "30% Topic Mastery"), h("span.small.dim", "Build transfer across code, bugs, plans & quizzes.")),
          h("div.pq-how-item", h("b", "20% Diversity & Challenges"), h("span.small.dim", "Try all 8 activity modes, hard problems & bosses (single boss ≤ 15 pts).")),
          h("div.pq-how-item", h("b", "10% Consistency"), h("span.small.dim", "Steady practice across active UTC days & weeks.")),
          h("div.pq-how-item", h("b", "5% Capped Volume"), h("span.small.dim", "Diminishing cap per week & mode so volume farming cannot win.")),
          h("div.pq-how-item", h("b", "XP vs. League Score"), h("span.small.dim", "XP tracks personal progress & unlocks skins; League Score ranks exploration."))
        )
      )
    );
  }

  PQ.route(/^league$/, "league", () => {
    St.rollWeek();
    const s = S(), wi = PQ.weekInfo();
    const wkTotal = weekCountOrDefault();
    const courseShort = PQ.getActiveCourseShortTitle();
    if (PQ.isReviewMode()) {
      const retCtx = (globalThis.PQReviewBridge && typeof PQReviewBridge.getReturnContext === "function")
        ? PQReviewBridge.getReturnContext(PQ.getActiveCourseId())
        : null;
      return {
        el: h("div.stack",
          h("div",
            h("div.eyebrow", courseShort + " · Review mode"),
            h("h1", "League")
          ),
          h("div.card.stack", { data: { pqReviewLeagueNote: "true" } },
            h("div.note", "Review practice is not shown in this course's league"),
            h("p.small.dim", "You are practicing " + courseShort + " in review mode. All built weeks are unlocked for practice only, with no checkpoints, grades, or league rankings."),
            h("div.row",
              h("button.btn", { type: "button", onclick: () => PQ.go("home") }, "Back to " + courseShort + " practice"),
              retCtx && retCtx.fromCourseId
                ? h("button.btn.plain", { type: "button", onclick: () => PQReviewBridge.returnToMainCourse(retCtx) }, "Return to " + (retCtx.fromCourseShortTitle || retCtx.fromCourseId.toUpperCase()))
                : null
            )
          )
        ),
        crumbs: [["League"]]
      };
    }
    const myMetrics = St.getLeagueMetrics();
    const isAnonGuest = PQ.isAnonymousGuest();
    const isRosterUser = PQ.isRoster();
    const activeClassId = globalThis.PQCloud && typeof PQCloud.getActiveClassId === "function"
      ? PQCloud.getActiveClassId()
      : null;
    const isEnrolledOrTeacher = !isAnonGuest && (
      PQ.isTeacher() ||
      (isRosterUser && !!activeClassId) ||
      !!(globalThis.PQCloud && PQCloud.isEnrolled && PQCloud.isEnrolled() && activeClassId)
    );
    let mode = isEnrolledOrTeacher ? "class" : "bots";
    const boards = [["league_score", "League Score"], ["xp", "Total XP"], ["solved", "Solved this week"], ["bugs", "Bugs fixed"], ["wins", "Duel wins"]];
    let key = "league_score";
    const heroHost = h("div", buildPersonalLeagueCard(myMetrics, s));
    const modeHost = h("div.stack");

    const modeSeg = h("div.seg", { role: "tablist", "aria-label": "Leaderboard view" }, [
      ["class", "Class League"],
      ["bots", "Practice League"]
    ].map(([mKey, label]) => h("button", {
      type: "button",
      role: "tab",
      class: mKey === mode ? "on" : "",
      "aria-selected": String(mKey === mode),
      onclick: () => {
        mode = mKey;
        [...modeSeg.children].forEach((b, idx) => {
          const on = (idx === 0 ? "class" : "bots") === mode;
          b.classList.toggle("on", on);
          b.setAttribute("aria-selected", String(on));
        });
        paintMode();
      }
    }, label)));

    const switchToPracticeBtn = () => h("button.btn.sm.plain", {
      type: "button",
      onclick: () => {
        mode = "bots";
        [...modeSeg.children].forEach((b, idx) => {
          const on = idx === 1;
          b.classList.toggle("on", on);
          b.setAttribute("aria-selected", String(on));
        });
        paintMode();
      }
    }, "View Practice League");

    async function loadClassBoard(target) {
      const hasSessionOrRoster = !!(globalThis.PQCloud && ((PQCloud.getSession && PQCloud.getSession()) || (PQCloud.isRosterStudent && PQCloud.isRosterStudent())));
      if (isAnonGuest || !hasSessionOrRoster) {
        target.replaceChildren(PQ.guestUpgradeCard({
          title: "Practice freely as Guest · Join the Official Class League",
          message: "Guest practice stays local on this device — you never have to log in to learn. Sign in with Google anytime to join the official Class League and sync progress across devices.",
          buttonLabel: "SIGN IN WITH GOOGLE",
          extra: switchToPracticeBtn()
        }));
        return;
      }
      if (!PQ.isTeacher() && !isRosterUser && PQCloud.isClassReady && PQCloud.isClassReady() && !PQCloud.isEnrolled()) {
        target.replaceChildren(PQ.classEnrollmentCard({ inline: true, reason: "Join your " + courseShort + " class to see your Class Explorer League." }));
        return;
      }
      if (!PQ.isTeacher() && !activeClassId) {
        target.replaceChildren(
          h("div.card.stack",
            h("div.eyebrow", courseShort + " · Open for review"),
            h("p.small.dim", "You are practicing " + courseShort + " in review mode. The official Class Explorer League is shown for your enrolled courses."),
            h("div", switchToPracticeBtn())
          )
        );
        return;
      }
      target.replaceChildren(h("div.note", "Loading Class Explorer League…"));
      try {
        const res = await PQCloud.getClassLeaderboard(activeClassId || undefined);
        if (!res || !res.ok) {
          PQ.handleGradingError(res || { error: "Could not load class leaderboard." }, target);
          return;
        }
        const rawEntries = Array.isArray(res.entries) ? res.entries : [];
        // Sort strictly by League Score (fallback weeks_covered -> strong_topics -> xp)
        const entries = rawEntries.slice().sort((a, b) =>
          (Number(b.league_score) || 0) - (Number(a.league_score) || 0) ||
          (Number(b.weeks_covered) || 0) - (Number(a.weeks_covered) || 0) ||
          (Number(b.strong_topics) || 0) - (Number(a.strong_topics) || 0) ||
          (Number(b.xp) || 0) - (Number(a.xp) || 0)
        );
        const meRow = entries.find((r) => r && r.is_me);
        if (meRow && !PQ.isTeacherDemo()) {
          St.applyAuthoritativeMetrics({
            authoritative_xp: meRow.xp,
            league_score: meRow.league_score,
            explorer_rank: meRow.explorer_rank,
            explorer_tier: meRow.explorer_tier,
            breakdown: meRow.breakdown
          }, { toastLevelUp: false, persist: true, emit: false });
          heroHost.replaceChildren(buildPersonalLeagueCard(St.getLeagueMetrics(), S()));
          paintHud();
        }
        const refreshBtn = h("button.btn.plain.sm", { type: "button", onclick: () => loadClassBoard(target) }, "Refresh");
        if (!entries.length) {
          target.replaceChildren(
            h("div.card.stack",
              h("div.row", h("div.eyebrow.grow", (res.display_name || (courseShort + " Class")) + (res.academic_year ? " · " + res.academic_year : "")), refreshBtn),
              h("p.small.dim", "No enrolled classmates have synced progress yet. Complete a mission to appear first on the Explorer League!")
            )
          );
          return;
        }
        target.replaceChildren(
          h("div.card.stack",
            h("div.row",
              h("div.stack", { style: { gap: "2px", flex: "1 1 auto" } },
                h("div.eyebrow", (res.display_name || (courseShort + " Class")) + (res.academic_year ? " · " + res.academic_year : "") + " · Ranked by League Score"),
                h("div.small.dim", entries.length + " enrolled student" + (entries.length === 1 ? "" : "s"))
              ),
              refreshBtn
            ),
            h("div.scroll-x", h("table.tbl.pq-league-tbl",
              h("thead", h("tr",
                h("th", "#"),
                h("th", "Student"),
                h("th", "Explorer Rank"),
                h("th.r", "Weeks"),
                h("th.r", "Strong Skills"),
                h("th.r", "Bosses"),
                h("th.r", "League Score"),
                h("th.r.pq-league-xp-col", "XP")
              )),
              h("tbody", entries.map((r, idx) => h("tr" + (r.is_me ? ".me" : ""),
                h("td.num", r.rank || (idx + 1)),
                h("td", h("span.row.pq-league-name", r.is_me ? Sprites.img("avatar", 22, Sprites.skinSwap(St.skin())) : Sprites.icon("profile", 18), h("span", r.name || "Student"), r.is_me ? h("span.pill.blue", "You") : null)),
                h("td", PQ.explorerRankBadge(r.explorer_rank || "Rookie", r.explorer_tier || 1)),
                h("td.r.num", (Number(r.weeks_covered) || 0) + "/" + wkTotal),
                h("td.r.num", Number(r.strong_topics) || 0),
                h("td.r.num", Number(r.bosses_defeated) || 0),
                h("td.r.num.pq-league-score-cell", PQ.fmtNum(Number(r.league_score) || 0)),
                h("td.r.num.pq-league-xp-sub", PQ.fmtNum(Number(r.xp) || 0))
              )))
            ))
          )
        );
      } catch (e) {
        PQ.handleGradingError(e, target, "Class leaderboard is temporarily unavailable.");
      }
    }

    function paintMode() {
      if (mode === "class") {
        const box = h("div.stack");
        modeHost.replaceChildren(box);
        loadClassBoard(box);
        return;
      }
      const table = h("div.scroll-x");
      const seg = h("div.seg", { role: "group", "aria-label": "Practice League boards" }, boards.map(([k, t]) => h("button", {
        type: "button",
        class: k === key ? "on" : "",
        "aria-pressed": String(k === key),
        onclick: (e) => {
          key = k;
          [...seg.children].forEach((b) => { const on = b === e.currentTarget; b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); });
          paintBots();
        }
      }, t)));
      const paintBots = () => {
        const rows = St.rankBy(St.leagueRows(), key);
        if (key === "league_score") {
          table.replaceChildren(h("table.tbl.pq-league-tbl",
            h("thead", h("tr",
              h("th", "#"),
              h("th", "Player"),
              h("th", "Explorer Rank"),
              h("th.r", "Weeks"),
              h("th.r", "Strong Skills"),
              h("th.r", "Bosses"),
              h("th.r", "League Score"),
              h("th.r.pq-league-xp-col", "XP")
            )),
            h("tbody", rows.map((r, i) => h("tr" + (r.me ? ".me" : ""),
              h("td.num", i + 1),
              h("td", h("span.row.pq-league-name", r.me ? Sprites.img("avatar", 22, Sprites.skinSwap(St.skin())) : Sprites.icon("codebots", 18), h("span", r.name), r.bot ? h("span.pill", "practice bot") : h("span.pill.blue", "You"))),
              h("td", PQ.explorerRankBadge(r.explorer_rank || "Rookie", r.explorer_tier || 1)),
              h("td.r.num", (Number(r.weeks_covered) || 0) + "/" + wkTotal),
              h("td.r.num", Number(r.strong_topics) || 0),
              h("td.r.num", Number(r.bosses_defeated) || 0),
              h("td.r.num.pq-league-score-cell", PQ.fmtNum(Number(r.league_score) || 0)),
              h("td.r.num.pq-league-xp-sub", PQ.fmtNum(Number(r.xp) || 0))
            )))
          ));
        } else {
          table.replaceChildren(h("table.tbl",
            h("thead", h("tr", h("th", "#"), h("th", "Player"), h("th", "Explorer Rank"), h("th.r", boards.find((b) => b[0] === key)[1]))),
            h("tbody", rows.map((r, i) => h("tr" + (r.me ? ".me" : ""),
              h("td.num", i + 1),
              h("td", h("span.row", r.me ? Sprites.img("avatar", 22, Sprites.skinSwap(St.skin())) : Sprites.icon("codebots", 18), r.name, r.bot ? h("span.pill", "practice bot") : null)),
              h("td", PQ.explorerRankBadge(r.explorer_rank || "Rookie", r.explorer_tier || 1)),
              h("td.r.num", PQ.fmtNum(r[key] || 0))
            )))
          ));
        }
      };
      paintBots();
      modeHost.replaceChildren(...[
        isAnonGuest ? PQ.guestUpgradeCard({
          compact: true,
          title: "Guest practice stays local · Official Class League",
          message: "You can practice all " + courseShort + " activities freely as Guest on this device. Signing in with Google joins the official Class League and syncs your Explorer standing across devices.",
          buttonLabel: "SIGN IN WITH GOOGLE"
        }) : null,
        seg,
        h("div.card", table),
        h("div.note", "Practice League previews your Explorer League Score locally against steady " + courseShort + " practice bots.")
      ].filter(Boolean));
    }
    paintMode();

    const days = Math.ceil((wi.end - new Date()) / 864e5);
    return {
      el: h("div.stack",
        h("div", h("div.eyebrow", courseShort + " Explorer League · Week " + wi.week), h("h1", courseShort + " Explorer League"), h("p", "Ranked by breadth and mastery across all " + wkTotal + " " + courseShort + " weeks — not repeating easy tasks. Practice bots refresh in " + days + " day" + (days === 1 ? "" : "s") + ".")),
        heroHost,
        buildHowLeagueWorksCard(),
        modeSeg,
        modeHost
      ),
      crumbs: [["League"]]
    };
  });

  // ------------------------------------------------------------ sandbox (redesigned responsive workspace)
  const getSandboxExamples = () => {
    const pack = PQ.getActivePack();
    const fromPack = pack && pack.identity && Array.isArray(pack.identity.sandboxExamples) && pack.identity.sandboxExamples.length
      ? pack.identity.sandboxExamples : null;
    if (fromPack) return fromPack;
    if (Array.isArray(C.sandboxExamples) && C.sandboxExamples.length) return C.sandboxExamples;
    if (Array.isArray(C.TEACHER_SANDBOX_EXAMPLES) && C.TEACHER_SANDBOX_EXAMPLES.length) return C.TEACHER_SANDBOX_EXAMPLES;
    return PQC_DEFAULT_SANDBOX_EXAMPLES;
  };

  PQ.route(/^sandbox$/, "sandbox", () => {
    const s = S();
    const sandboxExamples = getSandboxExamples();
    const START = (sandboxExamples[0] && sandboxExamples[0][1]) || PQC_DEFAULT_SANDBOX_EXAMPLES[0][1];
    const initialCode = (!PQ.isTeacherDemo() && s.drafts.sandbox) ? s.drafts.sandbox : START;
    const isNarrow = window.innerWidth < 960;
    let lines = [], busy = false, destroyed = false, tp = null, runSeed = (Math.random() * 1e9) >>> 0;

    const con = PQ.Console();
    const plotBox = h("div.pq-plot-wrap.hide");
    const traceBox = h("div.stack");
    const coachHost = h("div.stack");
    const teacherHost = h("div.stack");
    const statusEl = h("span.sandbox-status", { role: "status", "aria-live": "polite" });

    const inLabel = h("label.console-in-label", { for: "sb-input" }, "Program input:");
    const inp = h("input", {
      id: "sb-input",
      type: "text",
      autocomplete: "off",
      placeholder: "Type input and press Enter",
      "aria-label": "Type the answer to input() and press Enter"
    });
    const inBtn = h("button.btn.sm", { type: "submit" }, "Enter");
    const inRow = h("form.console-in.hide", {
      onsubmit: (e) => {
        e.preventDefault();
        if (busy) return;
        lines.push(inp.value);
        inp.value = "";
        go();
      }
    }, inLabel, h("div.console-in-row", inp, inBtn));

    const ed = PQ.Editor({
      value: initialCode,
      minLines: isNarrow ? 8 : 14,
      label: "Python sandbox editor",
      onChange: (v) => {
        lines = [];
        inRow.classList.add("hide");
        if (PQ.isTeacherDemo()) return;
        if (v.length < 8000) s.drafts.sandbox = v;
        clearTimeout(ed._t);
        ed._t = setTimeout(() => St.save(), 800);
      }
    });

    const runBtn = h("button.btn", {
      type: "button",
      onclick: () => { if (busy) return; lines = []; runSeed = (Math.random() * 1e9) >>> 0; go(); }
    }, "Run");
    const stopBtn = h("button.btn.danger.sm", {
      type: "button",
      disabled: true,
      onclick: () => { if (busy) Py.cancel(); }
    }, "Stop");
    const stepBtn = h("button.btn.plain", { type: "button", onclick: () => trace() }, "Step through");
    const clearOutBtn = h("button.btn.plain.sm", {
      type: "button",
      onclick: () => {
        if (busy) return;
        con.clear();
        con.sys("Output appears here.");
        plotBox.classList.add("hide");
        plotBox.textContent = "";
        ed.clearMarks();
        if (tp) { tp.destroy(); tp = null; traceBox.textContent = ""; }
      }
    }, "Clear output");
    try {
      if (globalThis.PQHelp && typeof PQHelp.attachOneTimeTip === "function") {
        PQHelp.attachOneTimeTip(runBtn, "run");
        PQHelp.attachOneTimeTip(stepBtn, "step");
      }
    } catch {}

    const coach = globalThis.PQCoach && PQCoach.mount
      ? PQCoach.mount(coachHost, { itemId: "sandbox", kind: "sandbox", skills: [] })
      : { notifyAttempt: () => {}, reset: () => {}, destroy: () => {} };

    const setBusy = (b, labelText) => {
      if (destroyed) return;
      busy = b;
      const pyReady = Py.status === "ready";
      runBtn.disabled = stepBtn.disabled = b || !pyReady;
      stopBtn.disabled = !b;
      clearOutBtn.disabled = b;
      inp.disabled = inBtn.disabled = b;
      if (labelText) {
        statusEl.textContent = labelText;
      } else if (!pyReady) {
        statusEl.textContent = Py.status === "error" ? "Python could not load" : (Py.detail || "Starting Python 3.12…");
      } else if (b) {
        statusEl.textContent = Py.detail || "Running…";
      } else {
        statusEl.textContent = "Python 3.12 ready";
      }
    };
    const off = PQ.on("py", () => setBusy(busy));

    function resetAll() {
      if (busy) Py.cancel();
      lines = [];
      runSeed = (Math.random() * 1e9) >>> 0;
      inRow.classList.add("hide");
      inp.value = "";
      ed.set(START);
      if (!PQ.isTeacherDemo()) {
        delete s.drafts.sandbox;
        St.save();
      }
      con.clear();
      con.sys("Output appears here.");
      plotBox.classList.add("hide");
      plotBox.textContent = "";
      if (tp) { tp.destroy(); tp = null; }
      traceBox.textContent = "";
      coach.reset();
      setBusy(false, Py.status === "ready" ? "Reset complete" : undefined);
    }

    const resetBtn = h("button.btn.plain.sm", { type: "button", onclick: resetAll }, "Reset");

    async function go() {
      if (busy) return { skipped: true, reason: "busy" };
      if (destroyed) return { skipped: true, reason: "destroyed" };
      setBusy(true, "Running…");
      ed.clearMarks();
      plotBox.classList.add("hide");
      plotBox.textContent = "";
      try {
        const r = await Py.run({
          code: ed.get(),
          stdin: lines,
          interactive: true,
          budget: 350000,
          time_budget: 3.5,
          seed: runSeed,
          plots: true
        });
        if (destroyed) return;
        con.result(r);
        if (r.plots && r.plots.length) {
          plotBox.classList.remove("hide");
          plotBox.replaceChildren(
            h("div.eyebrow", r.plots.length > 1 ? "Plots" : "Plot"),
            ...r.plots.map((src, idx) => h("img", { src, alt: "Matplotlib plot " + (idx + 1) }))
          );
        }
        if (r.error && !r.cancelled) {
          if (r.error.line) ed.mark(r.error.line);
          coach.notifyAttempt({ ok: false, error: r.error, errorType: r.error.type, detail: r.error.msg });
        } else if (!r.need_input && !r.cancelled) {
          coach.notifyAttempt({ ok: true });
        }
        inRow.classList.toggle("hide", !r.need_input);
        if (r.need_input) {
          const promptTxt = (r.input_prompt || "").trim();
          inLabel.textContent = promptTxt ? "Input requested — " + promptTxt : "Program is waiting for input():";
          setBusy(false, "Waiting for input…");
          inp.focus();
          inRow.scrollIntoView({ block: "nearest", behavior: "smooth" });
          return true;
        }
      } catch (e) {
        if (destroyed) return;
        con.clear();
        con.sys("Python is not available: " + e.message);
      }
      setBusy(false);
      return true;
    }

    async function trace() {
      if (busy) return { skipped: true, reason: "busy" };
      if (destroyed) return { skipped: true, reason: "destroyed" };
      const code = ed.get();
      const stripped = code.replace(/#[^\n]*/g, "");
      if (/\binput\s*\(/.test(stripped) && lines.length === 0) {
        con.clear();
        con.sys("This program calls input(). Answer the prompt below first, then press Step through to trace with those inputs.");
        await go();
        return true;
      }
      setBusy(true, "Tracing steps…");
      ed.clearMarks();
      try {
        const r = await Py.run({ code, stdin: lines, trace: true, budget: 250000, time_budget: 3.5, seed: runSeed, plots: true });
        if (destroyed) return;
        if (tp) { tp.destroy(); tp = null; }
        if (r.cancelled) {
          con.result(r);
          traceBox.textContent = "";
        } else if (r.error && (r.error.syntax || (!r.steps || !r.steps.length))) {
          con.result(r);
          if (r.error.line) ed.mark(r.error.line);
          traceBox.textContent = "";
        } else {
          tp = PQ.TracePlayer({ code, steps: r.steps || [], err: r.error, truncated: r.truncated });
          traceBox.replaceChildren(h("div.card.stack",
            h("div.eyebrow", "Step through" + (lines.length ? " (replaying " + lines.length + " typed input" + (lines.length === 1 ? "" : "s") + ")" : "")),
            tp.el
          ));
          if (r.error && r.error.type === "EOFError") {
            con.clear();
            con.sys("Step through needed more input() answers than were entered so far. Run the program to enter all inputs, then press Step through again.");
          }
          traceBox.scrollIntoView({ block: "nearest", behavior: "smooth" });
        }
      } catch (e) {
        if (destroyed) return;
        con.clear();
        con.sys("Python is not available: " + e.message);
      }
      setBusy(false);
      return true;
    }

    ed.ta.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        if (busy) return;
        lines = [];
        runSeed = (Math.random() * 1e9) >>> 0;
        go();
      }
    });

    const teacherExampleBar = (PQ.isTeacher() && sandboxExamples.length) ? (() => {
      const sel = h("select.input", {
        id: "sb-teacher-ex",
        "aria-label": "Load teaching example",
        onchange: () => {
          const idx = Number(sel.value);
          if (!isNaN(idx) && sandboxExamples[idx]) {
            lines = [];
            inRow.classList.add("hide");
            ed.set(sandboxExamples[idx][1]);
            con.clear(); con.sys("Loaded teaching example: " + sandboxExamples[idx][0]);
            if (tp) { tp.destroy(); tp = null; traceBox.textContent = ""; }
            plotBox.classList.add("hide"); plotBox.textContent = "";
          }
        }
      }, sandboxExamples.map(([label], i) => h("option", { value: String(i) }, label)));
      return h("div.row", h("label.small.dim", { for: "sb-teacher-ex" }, "Teaching example:"), sel);
    })() : null;

    let sandboxTip = null;
    try {
      if (globalThis.PQHelp && typeof PQHelp.mountContextTip === "function") {
        sandboxTip = PQHelp.mountContextTip("sandbox");
      }
    } catch {}

    const sandboxRoot = h("div.stack",
      h("div", h("div.eyebrow", "Sandbox"), h("h1", "Experiment freely"), h("p", "Nothing is graded here. Run real Python 3.12, NumPy, or Matplotlib in your browser; when code asks for input(), the input box appears right below the output.")),
      sandboxTip,
      teacherExampleBar,
      h("div.sandbox-grid",
        h("div.sandbox-editor-pane", ed.el, h("div.toolbar", runBtn, stopBtn, stepBtn, clearOutBtn, resetBtn)),
        h("div.sandbox-output-pane",
          h("div.sandbox-output-head", h("div.eyebrow", "Output"), statusEl),
          con.el,
          plotBox,
          inRow
        )
      ),
      traceBox,
      coachHost,
      teacherHost
    );

    const teacherBar = globalThis.PQTeacher && PQTeacher.mountBar
      ? PQTeacher.mountBar(teacherHost, {
          kind: "sandbox",
          title: "Python Sandbox",
          capabilities: { showSolution: false, explain: false, useSolution: false, runSolution: true, stepThrough: true, resetDemo: true, projectView: true },
          getEditorCode: () => ed.get(),
          onRunSolution: async () => { if (busy) return { skipped: true, reason: "busy" }; lines = []; runSeed = (Math.random() * 1e9) >>> 0; return go(); },
          onStepThrough: async () => trace(),
          onResetDemo: () => resetAll(),
          projectRoot: sandboxRoot
        })
      : { destroy: () => {} };

    setBusy(false);
    return {
      el: sandboxRoot,
      crumbs: [["Sandbox"]],
      destroy: () => {
        destroyed = true;
        if (busy) Py.cancel();
        off();
        clearTimeout(ed._t);
        if (ed.destroy) ed.destroy();
        if (tp) tp.destroy();
        coach.destroy();
        teacherBar.destroy();
      }
    };
  });

  // ------------------------------------------------------------ profile
  PQ.route(/^profile$/, "profile", () => {
    const s = S(), L = St.levelInfo(), lm = St.getLeagueMetrics();
    const isT = PQ.isTeacher();
    const pack = PQ.getActivePack();
    const wkTotal = weekCountOrDefault();
    const courseShort = PQ.getActiveCourseShortTitle();
    const courseTitle = PQ.getActiveCourseTitle();
    const cap = PQ.getActiveCapstone();
    const nameIn = h("input.input", { id: "p-name", maxlength: "24", value: s.name, placeholder: "Name or nickname", disabled: isT || null });
    const titles = C.badges.filter((b) => b.title && s.badges[b.id]);
    const titleSel = h("select.input", {
      id: "p-title",
      disabled: isT || null,
      onchange: () => { if (PQ.isTeacherDemo()) return; s.title = titleSel.value; St.save(); PQ.render(); }
    }, h("option", { value: "" }, "No title"), titles.map((b) => h("option", { value: b.title, selected: s.title === b.title || null }, b.title)));
    const stat = (n, t) => h("div.statbox", h("b", n), h("span", t));
    const solved = Object.keys(s.done).filter((k) => !k.includes(":")).length;
    const head = h("div.card.stack",
      isT ? PQ.demoNotice("Teacher account active: all " + wkTotal + " worlds are unlocked for classroom demonstration and your demos never alter XP, streaks, or cloud progress.") : null,
      h("div.row", Sprites.img("avatar", 72, Sprites.skinSwap(St.skin())), h("div.grow",
        h("div.row", { style: { gap: "8px" } }, h("div.me-lv", "Level " + L.level + (s.title ? " · " + s.title : "")), PQ.explorerRankBadge(lm.explorer_rank, lm.explorer_tier)),
        h("h1", s.name || (isT ? "Teacher" : "New player")),
        h("div", { style: { maxWidth: "360px" } }, PQ.bar(L.frac, "", "Level XP progress")),
        h("div.small.dim", PQ.fmtNum(L.into) + " / " + PQ.fmtNum(L.need) + " XP to the next level")
      )),
      h("div.statgrid",
        stat(PQ.fmtNum(lm.league_score), "League Score"),
        stat(lm.weeks_covered + "/" + wkTotal, "Weeks explored"),
        stat(PQ.fmtNum(s.xp), "Personal XP"),
        stat(L.level, "Level"),
        stat(solved, "Problems solved"),
        stat(s.streak.count, "Current streak"),
        stat(s.streak.best, "Best streak"),
        stat(Math.round(s.arena.rating), "Arena rating")
      ),
      isT ? null : h("form.row", { onsubmit: (e) => { e.preventDefault(); s.name = nameIn.value.trim().slice(0, 24); St.save(); PQ.render(); } },
        h("label.field.grow", { for: "p-name" }, "Name in the league", nameIn), h("label.field", { for: "p-title" }, "Title", titleSel), h("button.btn.sm.blue", { type: "submit", style: { alignSelf: "flex-end" } }, "Save"))
    );

    const readiness = globalThis.PQMastery && PQMastery.computeReadiness
      ? PQMastery.computeReadiness(s)
      : null;
    const meaningfulBadges = globalThis.PQMastery && PQMastery.evaluateMeaningfulBadges
      ? PQMastery.evaluateMeaningfulBadges(s)
      : [];
    const bests = s.bests || {};
    const personalBestsCard = h("div.card.stack",
      h("div.row",
        h("div.eyebrow.grow", "Personal Bests & " + wkTotal + "-Week Readiness"),
        readiness ? h("span.pill." + (readiness.overallPct >= 70 ? "ok" : readiness.overallPct >= 40 ? "blue" : "warn"), readiness.band + " · " + readiness.overallPct + "%") : null
      ),
      h("div.statgrid",
        stat(s.lab && s.lab.raceBest ? PQ.fmtNum(s.lab.raceBest) : "—", "Output Race best"),
        stat(s.lab && s.lab.detBest ? PQ.fmtNum(s.lab.detBest) : "—", "Detective best"),
        stat(s.streak.best + "d", "Longest streak"),
        stat(s.counters.noHintBest || 0, "Hint-free run"),
        stat(bests.fastestSolveSec ? bests.fastestSolveSec + "s" : "—", "Fastest solve"),
        stat(Object.values(s.evidence || {}).filter((e) => e && e.solvedAt).length, "Distinct mastery items")
      ),
      h("div.row",
        h("button.btn.sm", { type: "button", onclick: () => PQ.go("progress") }, "Weekly Progress"),
        PQ.hasNavRoute("final-prep") ? h("button.btn.sm.blue", { type: "button", onclick: () => PQ.go("final-prep") }, "Open Exam Prep") : null,
        cap && cap.route ? h("button.btn.sm.plain", { type: "button", onclick: () => PQ.go(cap.route) }, cap.title || "Capstone Project") : null
      )
    );

    const masteryBadgesCard = meaningfulBadges.length ? h("div.card.stack",
      h("div.eyebrow", courseShort + " Mastery Achievements · " + meaningfulBadges.filter((b) => b.earned).length + " of " + meaningfulBadges.length),
      h("div.pq-fe-badge-grid", meaningfulBadges.map((b) => h("div.pq-fe-badge" + (b.earned ? ".earned" : ""),
        h("div.row", h("span", { "aria-hidden": "true" }, b.icon || "🏅"), h("b.grow", b.name), h("span.pill." + (b.earned ? "ok" : ""), b.earned ? "Earned" : b.pct + "%")),
        h("div.small.dim", b.description),
        PQ.bar((b.pct || 0) / 100, b.earned ? "ok" : "blue", b.name + " progress")
      )))
    ) : null;

    const classStatusObj = globalThis.PQCloud && PQCloud.getClassStatus ? PQCloud.getClassStatus() : null;
    const enrolledList = globalThis.PQCloud && PQCloud.getEnrolledCourses ? PQCloud.getEnrolledCourses() : [];
    const classNames = enrolledList.length
      ? enrolledList.map((c) => c.display_name || c.course_key).filter(Boolean)
      : ((classStatusObj && Array.isArray(classStatusObj.classes)) ? classStatusObj.classes.map((c) => c.display_name || c.course_key).filter(Boolean) : []);
    const guestGrant = globalThis.PQCloud && PQCloud.getGuestGrant ? PQCloud.getGuestGrant() : null;
    const isAnonGuest = PQ.isAnonymousGuest();
    const isRosterUser = PQ.isRoster();
    const identity = globalThis.PQCloud && typeof PQCloud.getStudentIdentity === "function"
      ? PQCloud.getStudentIdentity()
      : null;
    const pendingLink = globalThis.PQCloud && typeof PQCloud.getPendingGoogleLink === "function"
      ? PQCloud.getPendingGoogleLink()
      : null;

    const classCard = isT
      ? null
      : isAnonGuest
        ? PQ.guestUpgradeCard({
            title: "Playing as Guest · Progress saved on this device",
            message: "Class access active" + (guestGrant && guestGrant.displayName ? " (" + guestGrant.displayName + ")" : "") + ". Your XP, level, mastery map, badges, and personal bests are saved on this device. Sign in with Google anytime to back up and sync across devices."
          })
        : isRosterUser
          ? h("div.note.ok", h("b", "Enrolled in class: "), classNames.length ? classNames.join(", ") : ((guestGrant && guestGrant.displayName) || (courseShort + " — " + courseTitle)))
          : (globalThis.PQCloud && PQCloud.getSession && PQCloud.getSession() && PQCloud.isEnrolled && PQCloud.isEnrolled())
            ? h("div.note.ok", h("b", "Enrolled in class: "), classNames.length ? classNames.join(", ") : (courseShort + " — " + courseTitle))
            : null;

    const accountLinkingCard = (() => {
      if (isT || isAnonGuest || !identity || (identity.authMode !== "google" && identity.authMode !== "pin")) {
        return null;
      }
      const hasStudentNo = !!(identity.studentNo || (identity.authMode === "pin"));
      const hasGoogle = !!identity.hasGoogle;
      const statusRow = h("div.pq-link-status-row",
        h("span.pill" + (hasStudentNo ? ".ok" : ""), hasStudentNo
          ? ("Student number linked" + (identity.studentNo ? " · " + identity.studentNo : ""))
          : "Student number not linked"),
        h("span.pill" + (hasGoogle ? ".ok" : ""), hasGoogle
          ? ("Google linked" + (identity.email ? " · " + identity.email : ""))
          : "Google not linked")
      );

      let body = null;
      if (hasStudentNo && hasGoogle) {
        body = h("div.note.ok.small",
          "Your student number" + (identity.studentNo ? " (" + identity.studentNo + ")" : "") +
          " and Google account are linked. Sign in with either method to reach the same progress across your courses."
        );
      } else if (identity.authMode === "google" && !hasStudentNo) {
        const linkSnoIn = h("input.input.mono", {
          id: "p-link-student-no",
          type: "text",
          autocomplete: "username",
          autocapitalize: "characters",
          spellcheck: "false",
          maxlength: "24",
          value: (pendingLink && pendingLink.studentNo) || "",
          placeholder: "Student number"
        });
        const linkPinIn = h("input.input.mono.pq-link-pin-input", {
          id: "p-link-pin",
          type: "password",
          inputmode: "numeric",
          autocomplete: "current-password",
          maxlength: "6",
          placeholder: "6-digit PIN"
        });
        const linkMsg = h("div.small.pq-link-msg", { id: "p-link-msg", role: "status", "aria-live": "polite" });
        const linkBtn = h("button.btn.sm.blue", { type: "submit" }, "Link student number & PIN");

        const setLinkMsg = (text, tone) => {
          linkMsg.textContent = text || "";
          linkMsg.className = text ? ("note " + (tone || "bad") + " small pq-link-msg") : "small pq-link-msg";
        };

        body = h("form.pq-link-form", {
          novalidate: true,
          onsubmit: async (ev) => {
            ev.preventDefault();
            if (!globalThis.PQCloud || typeof PQCloud.linkGoogleWithPin !== "function") {
              setLinkMsg("Account linking is not available right now.", "warn");
              return;
            }
            const sno = linkSnoIn.value.trim();
            const pin = linkPinIn.value.trim();
            if (!sno || !pin) {
              setLinkMsg("Enter your student number and 6-digit PIN.", "warn");
              (!sno ? linkSnoIn : linkPinIn).focus();
              return;
            }
            linkSnoIn.disabled = true;
            linkPinIn.disabled = true;
            linkBtn.disabled = true;
            linkBtn.textContent = "Linking…";
            setLinkMsg("", "");
            try {
              const res = await PQCloud.linkGoogleWithPin(sno, pin);
              if (res && res.ok) {
                PQ.toast("Accounts linked", "Both Google and your student PIN now open the same record.");
                PQ.render();
                return;
              }
              const waitSecs = res && Number(res.retry_after_seconds) || 0;
              const waitText = waitSecs > 60
                ? " Please wait about " + Math.ceil(waitSecs / 60) + " minute(s)."
                : waitSecs > 0
                  ? " Please wait " + Math.ceil(waitSecs) + " seconds."
                  : "";
              setLinkMsg(((res && res.error) || "Student number or PIN did not match.") + waitText, (res && (res.locked || res.rate_limited)) ? "warn" : "bad");
            } catch (err) {
              setLinkMsg((err && err.message) || "Could not link your student number right now.", "bad");
            }
            linkSnoIn.disabled = false;
            linkPinIn.disabled = false;
            linkBtn.disabled = false;
            linkBtn.textContent = "Link student number & PIN";
            linkPinIn.value = "";
            linkPinIn.focus();
          }
        },
          h("p.small.dim", pendingLink && pendingLink.studentNo
            ? "Google signed in. Enter your 6-digit PIN once to finish linking your accounts."
            : "Link your student number and teacher-issued PIN so both Google and PIN reach the same student record."),
          h("div.pq-link-fields",
            h("label.field", { for: "p-link-student-no" }, "Student number", linkSnoIn),
            h("label.field", { for: "p-link-pin" }, "6-digit PIN", linkPinIn)
          ),
          h("div.row", { style: { gap: "8px", flexWrap: "wrap" } }, linkBtn),
          linkMsg
        );
      } else if (identity.authMode === "pin" && !hasGoogle) {
        const googleLinkBtn = h("button.btn.sm.blue", {
          type: "button",
          onclick: async () => {
            if (!globalThis.PQCloud || typeof PQCloud.startLinkGoogleAccount !== "function") return;
            googleLinkBtn.disabled = true;
            googleLinkBtn.textContent = "Opening Google sign-in…";
            try {
              await PQCloud.startLinkGoogleAccount();
            } catch {
              googleLinkBtn.disabled = false;
              googleLinkBtn.textContent = "Link Google account";
            }
          }
        }, "Link Google account");

        body = h("div.pq-link-google-panel",
          h("div.stack.grow", { style: { gap: "3px", minWidth: "200px" } },
            h("strong", "Link Google account"),
            h("p.small.dim", "Sign in with Google so both Google and your student PIN reach the same progress. You will confirm your PIN once after Google sign-in.")
          ),
          googleLinkBtn
        );
      }

      return h("section.card.pq-link-card", { id: "pq-account-linking", "aria-label": "Account linking" },
        h("div.eyebrow", "Account Linking"),
        statusRow,
        body
      );
    })();

    const tree = h("div.stack", { style: { gap: "6px" } });
    let group = null;
    const treeTitle = (pack && pack.identity && pack.identity.skillTreeTitle) || (courseShort + " Foundations");
    tree.append(h("div.tree", treeTitle));
    (C.skills || []).forEach((k, i) => {
      const last = i === C.skills.length - 1;
      if (k.group && k.group !== group) { group = k.group; tree.append(h("div.tree", "├── " + group)); }
      if (!k.group) group = null;
      const nextIsSub = C.skills[i + 1] && C.skills[i + 1].group === k.group && k.group;
      const prefix = k.group ? "│   " + (nextIsSub ? "├── " : "└── ") : last ? "└── " : "├── ";
      tree.append(h("div.tree-row", h("span.tree", prefix + k.name), PQ.stars(St.skillStars(k.id)), h("div", { style: { maxWidth: "260px" } }, PQ.bar(St.skillPct(k.id) / 100, "blue", k.name + " mastery"))));
    });
    const weak = C.skills.filter((k) => s.skills[k.id] && s.skills[k.id].n >= 2).sort((a, b) => St.skillPct(a.id) - St.skillPct(b.id))[0];
    const strong = C.skills.filter((k) => St.skillStars(k.id) >= 2).map((k) => k.name);
    const summary = weak ? "You " + (strong.length ? "are solid on " + strong.slice(0, 2).join(" and ") + ", but " : "") + weak.name.toLowerCase() + " needs the most work." : "Solve a few missions and your skill tree fills in.";

    const top = St.topMis().filter((t) => C.mis && C.mis[t]);
    const misCard = h("div.card.stack", h("div.eyebrow", "Slips the game has noticed"),
      top.length ? top.slice(0, 5).map((t) => h("div.row", h("span.pill.warn", "×" + s.mis[t].n), h("div.grow", h("b", C.mis[t].name), h("div.small", C.mis[t].fix)))) : h("p.small.dim", "Nothing repeated yet. When you make the same kind of slip twice it shows up here, with a drill to fix it."),
      top.length ? h("div", h("button.btn.sm.blue", { type: "button", onclick: () => PQ.go("drill") }, "Practise the top one")) : null);
    const badges = h("div.badges", C.badges.map((b) => h("div.badge" + (s.badges[b.id] ? "" : ".off"), Sprites.img("medal", 34), h("div", h("b", b.name), b.desc, b.title ? h("div.dim", "Title: " + b.title) : null))));
    const activeSkinId = St.skin().id;
    const skins = h("div.skins", C.skins.map((k) => {
      const open = St.skinOpen(k);
      const on = open && activeSkinId === k.id;
      return h("button.skin" + (on ? ".on" : ""), {
        type: "button",
        disabled: !open || isT || null,
        "aria-pressed": String(on),
        onclick: () => { if (PQ.isTeacherDemo() || !St.skinOpen(k)) return; s.skin = k.id; St.save(); PQ.render(); }
      }, Sprites.img("bot", 40, Sprites.skinSwap(k)), h("span", k.name), h("span.dim", open ? (on ? "In use" : "Use") : k.badge ? "Badge: " + (C.badges.find((b) => b.id === k.badge) || { name: k.badge }).name : "Level " + k.level));
    }));

    const restoreIn = h("textarea.input.mono", { id: "p-restore", rows: "2", placeholder: "Paste a backup code (PQB.…)" });
    const restoreMsg = h("div.small", { role: "status" });
    let resetArm = false;
    const resetBtn = h("button.btn.sm.plain", {
      type: "button",
      onclick: () => {
        if (PQ.isTeacherDemo()) return;
        if (!resetArm) { resetArm = true; resetBtn.textContent = "Press again to erase all progress"; setTimeout(() => { resetArm = false; resetBtn.textContent = "Erase all progress"; }, 4000); return; }
        St.reset(); PQ.go("home");
      }
    }, "Erase all progress");

    const helpQuickCard = h("div.card.row", { style: { justifyContent: "space-between", flexWrap: "wrap", gap: "10px" } },
      h("div.stack", { style: { gap: "2px" } },
        h("div.eyebrow", "Help & Guide"),
        h("p.small.dim", "Review PyQuest controls, modes, and learning tools anytime.")
      ),
      h("div.row",
        h("button.btn.sm.plain", {
          type: "button",
          onclick: (e) => {
            try { globalThis.PQHelp && PQHelp.openHowToPlay && PQHelp.openHowToPlay({ triggerEl: e.currentTarget }); } catch {}
          }
        }, "How to Play"),
        h("button.btn.sm.plain", {
          type: "button",
          onclick: (e) => {
            try { globalThis.PQHelp && PQHelp.openOnboarding && PQHelp.openOnboarding({ replay: true, triggerEl: e.currentTarget }); } catch {}
          }
        }, "Show Intro Again")
      )
    );

    return {
      el: h("div.stack", head, classCard, accountLinkingCard, helpQuickCard, personalBestsCard, masteryBadgesCard,
        h("div.grid2", h("div.card.stack", h("div.eyebrow", "Skill tree"), h("p", summary), tree), misCard),
        (C.badges || []).length ? h("div.card.stack", h("div.eyebrow", "Badges · " + Object.keys(s.badges).length + " of " + C.badges.length), badges) : null,
        (C.skins || []).length ? h("div.card.stack", h("div.eyebrow", PQ.hasNavRoute("bots") ? "CodeBot paint jobs" : "Avatar themes"), skins) : null,
        h("div.grid2",
          h("div.card.stack", h("div.eyebrow", "Cloud progress"),
            h("p.small", isT
              ? "Signed in as verified Teacher. Demo runs never overwrite student or cloud progress."
              : isRosterUser
                ? "Your progress is saved to your student account across lab computers. Use Sign out when leaving a shared computer."
                : isAnonGuest
                  ? "Playing as Guest · Progress saved on this device. Sign in with Google anytime to keep your XP and mastery synced across school and home devices."
                  : "Your progress is linked to your Google account and syncs automatically across your devices."),
            isAnonGuest ? h("div", h("button.btn.sm.blue", { type: "button", onclick: () => globalThis.PQCloud && PQCloud.signIn && PQCloud.signIn() }, "Save Progress with Google")) : null),
          isT ? null : h("div.card.stack", h("div.eyebrow", "Manual backup"), h("p.small", "Cloud sync is the normal method. This backup code is only an extra safety copy."),
            h("div.row", PQ.copyBtn(() => St.backup(), "Copy backup code")),
            h("label.field", { for: "p-restore" }, "Restore from a backup code", restoreIn),
            h("div.row", h("button.btn.sm.blue", { type: "button", onclick: () => { try { St.restore(restoreIn.value.trim()); PQ.toast("Progress restored", "Welcome back."); PQ.render(); } catch (e) { restoreMsg.textContent = e.message; } } }, "Restore"), resetBtn), restoreMsg)
        )
      ),
      crumbs: [["Profile"]]
    };
  });
})();
// Arena, Puzzle Lab, Boss Raids, Drills, Teacher Class View, and Class Battle.
(() => {
  const h = PQ.h, C = PQC, St = PQ.State, Py = PQ.Py;
  const S = () => St.s;
  const safeArt = PQ.safeArt, weekCountOrDefault = PQ.weekCountOrDefault;
  const backBtn = (hash, label) => h("button.btn.plain", { type: "button", onclick: () => PQ.go(hash) }, label);

  // ================================================================ ARENA
  let duelSetup = null;
  PQ.on("pack-hydrated", () => { duelSetup = null; });
  PQ.on("course-change", () => { duelSetup = null; });
  const catName = (id) => ((C.duelCats || []).find((c) => c.id === id) || { name: "Random" }).name;
  const DEFAULT_DUEL_SKILL_MAP = {
    loops: ["for", "while"],
    functions: ["func", "adv_funcs", "docstrings"],
    lists: ["list"],
    strings: ["str"],
    dicts: ["dict", "dict_pipeline"],
    refactor: ["refactor", "config"],
    pipelines: ["decomposition", "contracts"]
  };
  const getDuelSkillMap = () => {
    const pk = PQ.getActivePack();
    return (pk && pk.modes && pk.modes.duelSkillMap) || DEFAULT_DUEL_SKILL_MAP;
  };

  function arenaMissionPool(cat, tier) {
    const all = [];
    const seen = new Set();
    const consider = (m, world) => {
      if (!m || !m.id || seen.has(m.id)) return;
      const rawTyp = String(m.activity_type || m.kind || m.type || "code").toLowerCase();
      if (rawTyp !== "code") return;
      const partLow = String(m.part || "").toLowerCase();
      if (partLow === "checkpoint") return;
      const hasContent = Boolean((Array.isArray(m.tests) && m.tests.length) || m.task || m.prompt || m.starter || m.starter_code);
      if (!hasContent) return;
      if ((m.diff || 1) > tier) return;
      const skills = m.skills || [];
      if (cat !== "random" && cat !== "debugging") {
        const map = getDuelSkillMap();
        const wanted = map[cat] || [cat];
        if (!wanted.some((s) => skills.includes(s))) return;
      }
      seen.add(m.id);
      all.push({ id: m.id, mission: m, world });
    };
    for (const w of C.worlds || []) for (const m of w.missions || []) consider(m, w);
    for (const c of C.codeBank || []) consider(c, C.worlds.find((w) => w.n === (c.week || c.w)) || null);
    return all;
  }

  function missionProblem(entry, cat) {
    const m = entry.mission;
    return {
      cat, title: m.title, prompt: m.task || m.prompt || "", starter: m.starter !== undefined ? m.starter : (m.starter_code || ""), tests: Array.isArray(m.tests) ? m.tests : [], files: m.files,
      mode: m.mode || "function", skills: m.skills || [], tpl: "mission:" + m.id, answerKeyId: m.id
    };
  }

  function makeProblem(cat, tier, seed, isSharedFriend = false) {
    const r = C.rng(seed);
    if (cat === "random") {
      const nonDbg = (C.duelCats || []).filter((x) => x.id !== "debugging");
      cat = nonDbg.length ? r.pick(nonDbg).id : "random";
    }
    if (cat === "debugging" && (C.bugs || []).length) {
      let pool = C.bugs.filter((b) => (b.diff || 1) <= Math.min(3, tier));
      if (!pool.length) pool = C.bugs.slice();
      const best = Math.max(...pool.map((b) => b.diff || 1));
      const topPool = pool.filter((x) => (x.diff || 1) === best);
      let b;
      if (globalThis.PQDeck && typeof PQDeck.draw === "function" && topPool.length) {
        b = PQDeck.draw(topPool, isSharedFriend
          ? { bucket: "arena-friend-bug", count: 1, seed, record: false }
          : { bucket: "arena:debugging", count: 1, state: S() }
        )[0];
      }
      if (!b) b = r.pick(topPool);
      const bTests = Array.isArray(b.tests) ? b.tests : [];
      return {
        cat, title: b.title, prompt: (b.story || b.prompt || "") + " Repair the program so every test passes.",
        starter: b.code || b.buggy || b.starter_code || "", tests: bTests, files: b.files,
        mode: b.mode || (bTests[0] && bTests[0].expr ? "function" : "program"),
        skills: b.skills || [], tpl: "bug:" + b.id, answerKeyId: b.id
      };
    }
    let pool = arenaMissionPool(cat, tier);
    if (!pool.length) pool = arenaMissionPool("random", tier);
    if (!pool.length) pool = arenaMissionPool("random", 4);
    const best = Math.max(...pool.map((x) => x.mission.diff || 1));
    const topPool = pool.filter((x) => (x.mission.diff || 1) === best);
    let entry;
    if (globalThis.PQDeck && typeof PQDeck.draw === "function" && topPool.length) {
      entry = PQDeck.draw(topPool, isSharedFriend
        ? { bucket: "arena-friend-" + cat, count: 1, seed, record: false }
        : { bucket: "arena:" + cat, count: 1, state: S() }
      )[0];
    }
    if (!entry) entry = r.pick(topPool);
    return missionProblem(entry, cat);
  }

  function problemFromTpl(tpl) {
    if (tpl.startsWith("bug:")) {
      const b = St.bugById[tpl.slice(4)];
      if (!b) throw new Error("Challenge bug is no longer available.");
      const bTests = Array.isArray(b.tests) ? b.tests : [];
      return {
        cat: "debugging", title: b.title, prompt: (b.story || b.prompt || "") + " Repair the program so every test passes.",
        starter: b.code || b.buggy || b.starter_code || "", tests: bTests, files: b.files,
        mode: b.mode || (bTests[0] && bTests[0].expr ? "function" : "program"),
        skills: b.skills || [], tpl, answerKeyId: b.id
      };
    }
    if (tpl.startsWith("mission:")) {
      const id = tpl.slice(8);
      const m = St.missionById[id] || St.codeById[id];
      if (!m || (m.type && m.type !== "code")) throw new Error("Challenge problem is no longer available.");
      const entry = { mission: m, world: C.worlds.find((w) => w.missions.includes(m)) || null };
      const cat = Object.entries(getDuelSkillMap()).find(([, skills]) => skills.some((s) => (m.skills || []).includes(s)))?.[0] || ((C.duelCats && C.duelCats[0] && C.duelCats[0].id) || "random");
      return missionProblem(entry, cat);
    }
    throw new Error("Unknown or old challenge template.");
  }

  function compare(a, b) {
    const ca = a.passed / Math.max(1, a.total), cb = b.passed / Math.max(1, b.total);
    if (Math.abs(ca - cb) > 1e-9) return ca - cb;
    if (a.attempts !== b.attempts) return b.attempts - a.attempts;
    if (Math.abs(a.ratio - b.ratio) > 0.05 * Math.min(a.ratio, b.ratio)) return b.ratio - a.ratio;
    return b.time - a.time;
  }

  function simulateBot(bot, seed, total, par) {
    const r = C.rng(seed ^ C.hash(bot.id));
    const lerp = ([a, b]) => a + (b - a) * r.next();
    const passed = Math.max(1, Math.min(total, Math.round(lerp(bot.acc) * total)));
    return { name: bot.name, passed, total, attempts: Math.round(lerp(bot.attempts)), ratio: lerp(bot.eff), time: par * lerp(bot.speed) };
  }

  const statsCard = (p, win, label) => h("div.card.side-card" + (win ? ".win" : ""),
    h("div.opp", p.me ? Sprites.img("avatar", 40, Sprites.skinSwap(St.skin())) : Sprites.img("bot", 40, Sprites.tint("#8a95b8", "#56628f", "#e0584c")), h("div", h("b", p.name), h("div.small.dim", label))),
    PQ.bar(p.passed / Math.max(1, p.total), p.passed === p.total ? "ok" : "bad", "Tests passed"),
    h("div.stat", h("span", "Tests"), h("b", p.passed + "/" + p.total)),
    h("div.stat", h("span", "Attempts"), h("b", p.attempts || "–")),
    h("div.stat", h("span", "Work vs. reference"), h("b", isFinite(p.ratio) ? "×" + p.ratio.toFixed(2) : "–")),
    h("div.stat", h("span", "Time"), h("b", PQ.fmtTime(p.time)))
  );

  PQ.route(/^arena$/, "arena", () => {
    const s = S();
    const botsAvail = (C.arenaBots || []).filter((b) => !b.special);
    const hasDuelPool = arenaMissionPool("random", 4).length > 0 || (C.bugs || []).length > 0;
    if (!botsAvail.length && !(C.bugbot || []).length && !(C.professor || []).length) {
      return {
        el: h("div.stack",
          h("div", h("div.eyebrow", PQ.getActiveCourseShortTitle() + " Arena"), h("h1", "Code duels"), h("p", "Arena duels and efficiency challenges for " + PQ.getActiveCourseTitle() + " are coming soon.")),
          h("div.card.stack",
            h("p.small", "Practice in the Python Sandbox or inspect the weekly roadmap while Arena challenges are being prepared."),
            h("div.row", h("button.btn", { type: "button", onclick: () => PQ.go("home") }, "View Roadmap"), h("button.btn.plain", { type: "button", onclick: () => PQ.go("sandbox") }, "Open Sandbox"))
          )
        ),
        crumbs: [["Arena"]]
      };
    }
    let opp = (botsAvail[0] && botsAvail[0].id) || "rookie", cat = "random", tier = ((C.duelTiers && C.duelTiers[0] && C.duelTiers[0].id) || 1);
    const mark = (host, target) => [...host.children].forEach((b) => { const on = b === target; b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); });

    const oppSel = h("div.opp-pick", { role: "group", "aria-label": "Choose opponent" }, C.arenaBots.filter((b) => !b.special).map((b, idx) => h("button", {
      type: "button",
      class: idx === 0 ? "on" : "",
      "aria-pressed": String(idx === 0),
      data: { id: b.id },
      onclick: (e) => { opp = b.id; mark(oppSel, e.currentTarget); }
    }, Sprites.img("bot", 40, Sprites.tint(["#8a95b8", "#3fb27f", "#e0584c", "#8b6fd6"][C.arenaBots.indexOf(b)], "#2a3358", "#f6c63c")),
      h("span", h("b", b.name), h("div.small.dim", "Rating " + b.rating + ". " + b.blurb)))));

    const catSeg = h("div.seg", { role: "group", "aria-label": "Choose category" }, [{ id: "random", name: "Random" }, ...C.duelCats].map((c) => h("button", {
      type: "button",
      class: c.id === cat ? "on" : "",
      "aria-pressed": String(c.id === cat),
      onclick: (e) => { cat = c.id; mark(catSeg, e.currentTarget); }
    }, c.name)));

    const tierSeg = h("div.seg", { role: "group", "aria-label": "Choose difficulty" }, C.duelTiers.map((t) => h("button", {
      type: "button",
      class: t.id === tier ? "on" : "",
      "aria-pressed": String(t.id === tier),
      onclick: (e) => { tier = t.id; mark(tierSeg, e.currentTarget); }
    }, t.name)));

    const start = (friend) => {
      if (!friend && !hasDuelPool) {
        PQ.toast("Coming soon", "No duel problems are published for " + PQ.getActiveCourseShortTitle() + " yet.");
        return;
      }
      const seed = (Math.random() * 2 ** 31) >>> 0;
      duelSetup = friend || { kind: "bot", bot: opp, cat, tier, seed, problem: makeProblem(cat, tier, seed) };
      PQ.go("duel");
    };

    const chMsg = h("div.small", { role: "status" });
    const chIn = h("textarea.input.mono", { id: "ch-in", rows: "2", placeholder: "Paste a challenge code (PQD.…) or a result code (PQX.…)" });
    const chOut = h("div");
    const makeCh = () => {
      const seed = (Math.random() * 2 ** 31) >>> 0;
      const p = makeProblem(cat, tier, seed, true);
      const ch = { k: "d", id: Math.random().toString(36).slice(2, 8), tpl: p.tpl, seed, cat: p.cat, tier, from: s.name || "A classmate" };
      const code = "PQD." + PQ.pack(ch);
      if (!PQ.isTeacherDemo()) { s.duels[ch.id] = { ch, mine: null, theirs: null, made: Date.now() }; St.save(); }
      chOut.replaceChildren(h("div.stack",
        h("p.small", "Send this code to a classmate, then play your side:"),
        h("div.codebox", code),
        h("div.row", PQ.copyBtn(() => code, "Copy challenge"), h("button.btn.sm", { type: "button", onclick: () => start({ kind: "friend", ch, problem: problemFromTpl(ch.tpl) }) }, "Play my side"))
      ));
    };
    const useCode = () => {
      const txt = chIn.value.trim();
      try {
        const m = /PQ([DX])\.([A-Za-z0-9_-]+)/.exec(txt);
        if (!m) throw new Error("Paste a code that starts with PQD. or PQX.");
        const data = PQ.unpack(m[2]);
        if (m[1] === "D") {
          if (!data.tpl) throw new Error("This challenge is from another version of PyQuest.");
          const prob = problemFromTpl(data.tpl);
          if (!PQ.isTeacherDemo()) { s.duels[data.id] = s.duels[data.id] || { ch: data, mine: null, theirs: null, made: Date.now() }; St.save(); }
          start({ kind: "friend", ch: data, problem: prob });
        } else {
          const d = s.duels[data.ch];
          if (!d) throw new Error("This result belongs to a challenge you have not played on this device.");
          if (data.pid === s.pid) throw new Error("That is your own result. Paste your classmate's.");
          if (!PQ.isTeacherDemo()) { d.theirs = data; St.save(); PQ.render(); }
        }
      } catch (e) { chMsg.textContent = e.message || "That code could not be read."; }
    };

    const duels = Object.values(s.duels).sort((a, b) => b.made - a.made).slice(0, 6);
    const duelRows = duels.map((d) => {
      const name = d.theirs ? d.theirs.name : d.ch.from === (s.name || "A classmate") ? "waiting for a result" : d.ch.from;
      let verdict = "Not played yet";
      if (d.mine && d.theirs) { const c = compare(d.mine, d.theirs); verdict = c > 0 ? "You won" : c < 0 ? "You lost" : "Draw"; }
      else if (d.mine) verdict = "Played; paste their result code";
      const tObj = (C.duelTiers || []).find((t) => t.id === d.ch.tier) || { name: "Tier " + (d.ch.tier || 1) };
      return h("div.row.small", h("span.pill", catName(d.ch.cat) + " · " + tObj.name), h("span.grow", "vs " + name), h("b", verdict),
        d.mine ? PQ.copyBtn(() => "PQX." + PQ.pack(d.mine), "Copy my result") : null);
    });
    const log = s.arena.log.slice(-6).reverse();
    const brokeN = Object.keys(s.arena.broke).length;
    let arenaTip = null;
    try {
      if (globalThis.PQHelp && typeof PQHelp.mountContextTip === "function") {
        arenaTip = PQHelp.mountContextTip("arena");
      }
    } catch {}
    return {
      el: h("div.stack",
        h("div", h("div.eyebrow", "Arena · rating " + Math.round(s.arena.rating) + " · " + s.arena.wins + " wins, " + s.arena.losses + " losses"), h("h1", "Code duels"),
          h("p", "Both sides get an equivalent problem. The winner is decided by correctness first, then by how much work the code does, and only then by time.")),
        arenaTip,
        h("div.card.stack", h("h3", "1. Choose an opponent"), oppSel, h("h3", "2. Choose a category"), catSeg, h("h3", "3. Choose a difficulty"), tierSeg,
          h("div", h("button.btn.big", { type: "button", onclick: () => start() }, "Start duel"))),
        h("div.grid2",
          h("div.card.stack", h("div.eyebrow", "Challenge a classmate"), h("p.small", "Uses the category and difficulty chosen above."), h("div", h("button.btn.sm.blue", { type: "button", onclick: makeCh }, "Create a challenge code")), chOut,
            h("label.field", { for: "ch-in" }, "Got a code from a classmate?", chIn), h("div.row", h("button.btn.sm", { type: "button", onclick: useCode }, "Use code")), chMsg, duelRows.length ? h("div.stack", h("div.eyebrow", "Your challenges"), duelRows) : null),
          h("div.stack",
            (C.bugbot || []).length ? h("div.card.stack", h("div.row", Sprites.img("bot", 48, Sprites.tint("#e0584c", "#8c2a22", "#f6c63c")), h("div.grow", h("h3", "Defeat BugBot"), h("p.small", "BugBot writes confident code with a hole in it. Win by finding an input that breaks it. " + brokeN + " of " + C.bugbot.length + " broken."))),
              h("div", h("button.btn.sm", { type: "button", onclick: () => PQ.go("bugbot") }, "Face BugBot"))) : null,
            (C.professor || []).length ? h("div.card.stack", h("div.row", Sprites.img("wizard", 48), h("div.grow", h("h3", "Beat the Professor"), h("p.small", "The professor's code is correct but wasteful. Solve the same problem with fewer operations."))),
              h("div.mlist", C.professor.map((p) => h("a.mrow" + (s.prof[p.id] && s.prof[p.id].beat ? ".done" : ""), { href: "#professor-" + p.id },
                h("span.mrow-k", Sprites.icon(s.prof[p.id] && s.prof[p.id].beat ? "check" : "teacher", 20)),
                h("span", h("div.mrow-t", p.title), h("div.mrow-s", "Difficulty " + p.diff)),
                h("span.mrow-r", s.prof[p.id] && s.prof[p.id].beat ? "Defeated" : "+80 XP")
              )))) : null
          )
        ),
        log.length ? h("div.card.stack", h("div.eyebrow", "Recent duels"), log.map((l) => h("div.row.small", h("span.pill." + (l.r === "win" ? "ok" : l.r === "loss" ? "bad" : "blue"), l.r), h("span.grow", "vs " + l.o + " · " + l.t), h("span.num", (l.d >= 0 ? "+" : "") + l.d)))) : null
      ),
      crumbs: [["Arena"]]
    };
  });

  PQ.route(/^duel$/, "arena", () => {
    if (!duelSetup) { setTimeout(() => PQ.go("arena")); return { el: h("p", "Back to the Arena…"), crumbs: [["Arena", "arena"]] }; }
    const setup = duelSetup, p = setup.problem, s = S();
    if (setup.kind === "bot") {
      St.beginAttempt("duel:" + PQ.utcDayKey(), "arena_duel", String(setup.seed || "")).catch(() => {});
    }
    const tierInfo = C.duelTiers.find((t) => t.id === (setup.tier || setup.ch.tier));
    const par = tierInfo.par;
    const bot = setup.kind === "bot" ? C.arenaBots.find((b) => b.id === setup.bot) : null;
    let t0 = performance.now(), last = null, attempts = 0, over = false;
    const clock = h("span.num", "0:00");
    const oppBar = PQ.bar(0, "bad", "Opponent progress"), oppTxt = h("div.small.dim", bot ? bot.name + " is reading the problem…" : "Your classmate plays on their own device.");
    const botRun = bot ? simulateBot(bot, setup.seed, Math.max(1, p.tests.length), par) : null;
    const tick = setInterval(() => {
      const el = (performance.now() - t0) / 1000;
      clock.textContent = PQ.fmtTime(el) + " / par " + PQ.fmtTime(par);
      if (botRun) {
        const f = Math.min(1, el / botRun.time);
        oppBar.firstChild.style.width = f * 100 + "%";
        oppBar.setAttribute("aria-valuenow", String(Math.round(f * 100)));
        oppTxt.textContent = f >= 1 ? bot.name + " has submitted its final answer." : bot.name + " is typing… attempt " + Math.min(botRun.attempts, 1 + Math.floor(f * botRun.attempts));
      }
    }, 500);
    const giveUp = h("button.btn.plain.sm", { type: "button", onclick: () => finish() }, "End duel now");
    const side = h("div.card.stack",
      h("div.row", h("span.pill.yolk", tierInfo.name), h("span.pill", catName(p.cat)), h("span.grow"), Sprites.icon("clock", 16), clock),
      bot ? h("div.stack", { style: { gap: "4px" } }, h("div.small", h("b", "Opponent: " + bot.name + " (practice bot)")), oppBar, oppTxt) : h("div.small", oppTxt),
      h("div.small.dim", "Submit as often as you like; every submit counts as an attempt. The duel ends when all tests pass or when you end it."),
      h("div", giveUp)
    );
    const task = PQ.CodeTask({
      eyebrow: "Duel", kind: "duel", title: p.title, task: p.prompt, starter: p.starter, tests: p.tests, files: p.files, mode: p.mode,
      ops: true, skills: p.skills || [], answerKeyId: p.answerKeyId, hints: [], briefExtra: side, submitLabel: "Submit",
      onSubmit: ({ res, passed }) => { attempts++; last = res; if (passed) finish(); },
    });

    async function finish() {
      if (over) return;
      over = true;
      clearInterval(tick);
      const time = (performance.now() - t0) / 1000;
      const totalT = last ? last.total : Math.max(1, p.tests.length);
      const ratio = last && last.passed === totalT && last.ops_ratio ? Number(last.ops_ratio) : Infinity;
      const me = { me: true, name: s.name || "You", passed: last ? last.passed : 0, total: totalT, attempts, ratio, time };
      task.work.querySelectorAll("button").forEach((b) => (b.disabled = true));
      giveUp.disabled = true;
      const isDemo = PQ.isTeacherDemo();
      let panel;
      if (bot) {
        const them = { ...botRun, total: totalT, passed: Math.min(totalT, botRun.passed), name: bot.name };
        const c = compare(me, them);
        const result = c > 0 ? "win" : c < 0 ? "loss" : "draw";
        let delta = 0, gain = 0, capMsg = "";
        if (!isDemo) {
          const exp = 1 / (1 + 10 ** ((bot.rating - s.arena.rating) / 400));
          delta = Math.round(32 * ((result === "win" ? 1 : result === "draw" ? 0.5 : 0) - exp));
          s.arena.rating += delta;
          St.rollWeek();
          if (result === "win") { s.arena.wins++; s.week.wins++; if (time < par / 2) s.arena.fast = true; if (bot.id === "algo") s.arena.beatAlgo = true; } else if (result === "loss") s.arena.losses++;
          s.arena.log.push({ r: result, o: bot.name, t: p.title, d: delta, at: Date.now() });
          if (s.arena.log.length > 30) s.arena.log.shift();
          St.skill(C.duelCats.some((x) => x.id === p.cat) ? { loops: ["for", "while"], functions: ["func"], lists: ["list"], strings: ["str"], dicts: ["dict"], debugging: [] }[p.cat] : [], me.passed / me.total);
          if (result === "win" && me.passed === me.total) {
            const utcDay = PQ.utcDayKey();
            const duelKey = "duel:" + utcDay;
            const slot = !St.isClaimed(duelKey, "duel_win_1", 1, "arena_duel")
              ? "duel_win_1"
              : !St.isClaimed(duelKey, "duel_win_2", 1, "arena_duel")
                ? "duel_win_2"
                : null;
            if (slot) {
              const claim = await St.claimReward({
                activityId: duelKey,
                activityFamily: "arena_duel",
                rewardType: slot,
                week: 1,
                mode: "duel",
                difficulty: tierInfo.id || 1,
                metadata: { bot: bot.id, cat: p.cat, item_id: p.answerKeyId }
              });
              gain = claim && claim.awarded ? (claim.awarded_xp || 0) : 0;
              if (claim && claim.already_claimed) capMsg = "Daily duel XP cap reached (2 rewarded wins/day). Elo rating & practice still update.";
            } else {
              capMsg = "Daily duel XP cap reached (2 rewarded wins/day). Elo rating & practice still update.";
            }
          }
          St.checkBadges(); St.save();
        }
        const why = c === 0 ? "Dead even." : Math.abs(me.passed / me.total - them.passed / them.total) > 1e-9 ? "Decided by correctness: tests passed." : me.attempts !== them.attempts ? "Same tests passed; decided by attempts." : Math.abs(me.ratio - them.ratio) > 0.05 * Math.min(me.ratio, them.ratio) ? "Same correctness; decided by efficiency." : "Same correctness and efficiency; decided by time.";
        panel = h("div.stack",
          isDemo ? PQ.demoNotice("Teaching demo duel ended: no rating, XP, win/loss log, or student progress was changed.") : null,
          h("div.banner" + (result === "win" ? "" : ".lose"), (result === "win" ? "Victory" : result === "draw" ? "Draw" : "Defeat") + (gain > 0 ? "  +" + gain + " XP" : "")),
          capMsg ? h("div.note.small", capMsg) : null,
          h("div.versus", statsCard(me, c > 0, isDemo ? "Demo run (rating unchanged)" : "Rating " + Math.round(s.arena.rating) + " (" + (delta >= 0 ? "+" : "") + delta + ")"), h("div.vs", "VS"), statsCard(them, c < 0, "Practice bot · rating " + bot.rating)),
          h("p.small", why),
          h("div.row", h("button.btn", { type: "button", onclick: () => { const seed = (Math.random() * 2 ** 31) >>> 0; duelSetup = { ...setup, seed, problem: makeProblem(setup.cat, setup.tier, seed) }; PQ.render(); } }, "Rematch"), backBtn("arena", "Back to the Arena"))
        );
      } else {
        const d = s.duels[setup.ch.id];
        const mine = { ch: setup.ch.id, pid: s.pid, name: s.name || "Classmate", passed: me.passed, total: me.total, attempts, ratio: isFinite(me.ratio) ? +me.ratio.toFixed(3) : 99, time: Math.round(time) };
        if (!isDemo && d && !d.mine) { d.mine = mine; St.save(); }
        const code = "PQX." + PQ.pack(d && d.mine ? d.mine : mine);
        panel = h("div.stack",
          isDemo ? PQ.demoNotice("Teaching demo duel ended: no progress saved.") : null,
          h("div.banner", me.passed === me.total ? "All tests passed" : me.passed + " of " + me.total + " tests"),
          h("p", "Send your result code to your opponent and paste theirs in the Arena to see who won. Friend challenges are for practice & bragging rights (+0 XP)."), h("div.codebox", code),
          h("div.row", PQ.copyBtn(() => code, "Copy my result"), backBtn("arena", "Back to the Arena"))
        );
      }
      task.panel.replaceChildren(panel);
      task.panel.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
    return { el: task.el, crumbs: [["Arena", "arena"], ["Duel"]], destroy: () => { clearInterval(tick); task.destroy(); } };
  });

  // ---------------------------------------------------------------- BugBot (server-graded counterexamples)
  PQ.route(/^bugbot$/, "arena", () => {
    const s = S();
    const cleanups = [];
    let destroyed = false;
    cleanups.push(() => { destroyed = true; });
    const cards = C.bugbot.map((b) => {
      const won = !!s.arena.broke[b.id];
      const args = h("input.input.mono.grow", {
        id: "bb-" + b.id,
        value: b.sample,
        "aria-label": "Arguments for " + b.fn,
        onfocus: () => { St.beginAttempt(b.id, "bugbot", null).catch(() => {}); }
      });
      const out = h("div.stack");
      const coachHost = h("div.stack");
      const teacherHost = h("div.stack");
      let tries = 0, busy = false;

      const coach = globalThis.PQCoach && PQCoach.mount
        ? PQCoach.mount(coachHost, { itemId: b.id, kind: "bugbot", skills: b.skills || ["func"], hints: b.hint ? [b.hint] : [], prompt: b.promise, starterCode: b.buggy })
        : { notifyAttempt: () => {}, reset: () => {}, destroy: () => {} };
      cleanups.push(() => coach.destroy());

      async function runTest() {
        if (busy || destroyed) return { skipped: true, reason: "busy" };
        if (!PQ.hasAppAccess()) {
          out.replaceChildren(PQ.classAccessNotice("Enter your class code to test BugBot counterexamples."));
          return false;
        }
        busy = true;
        testBtn.disabled = true;
        try {
          if (!St.getActiveAttempt(b.id, "bugbot")) {
            await St.beginAttempt(b.id, "bugbot", null).catch(() => {});
          }
          if (destroyed) return false;
          const local = await Py.runBuggy({ buggy: b.buggy, fn: b.fn, args: args.value });
          if (destroyed) return false;
          if (local && local.cancelled) {
            out.replaceChildren(h("div.note", "Stopped by user. Python is restarting cleanly…"));
            return false;
          }
          if (!local.ok) {
            out.replaceChildren(h("div.note.warn", "Python could not read those arguments. Write them as inside a call, e.g. " + b.sample));
            coach.notifyAttempt({ ok: false, errorType: "SyntaxError" });
            return false;
          }
          const r = await PQCloud.gradeBugbotInput(b.id, args.value, local.got, local.err, { demo: PQ.isTeacherDemo() });
          if (destroyed) return false;
          if (r && r.code === "CLASS_REQUIRED") {
            PQ.handleGradingError(r, out);
            return false;
          }
          tries++;
          if (!r || !r.ok) {
            out.replaceChildren(h("div.note.warn", (r && r.message) || "That input is outside BugBot's promise. Read the promise carefully."));
            coach.notifyAttempt({ ok: false, errorType: "wrong_output", detail: r && r.message });
          } else if (!r.broke) {
            out.replaceChildren(h("div.note", b.fn + "(" + r.args + ") gave " + r.got + ", which matches the promise. BugBot smirks!", tries >= 2 && b.hint ? [" Hint: ", ...PQ.rich(b.hint)] : null));
            coach.notifyAttempt({ ok: false, errorType: "wrong_output", detail: "BugBot returned the right value on this input." });
          } else {
            coach.notifyAttempt({ ok: true });
            if (PQ.isTeacherDemo()) {
              out.replaceChildren(
                h("div.note.ok", h("b", "BugBot broken! "), b.fn + "(" + r.args + ") should be " + r.exp + " but BugBot says " + r.got + ". ", r.explanation ? PQ.rich(r.explanation) : null),
                PQ.demoNotice("Teaching demo: no XP or BugBot badge was changed.")
              );
            } else {
              const first = !s.arena.broke[b.id] && !St.isClaimed(b.id, "first_solve", 1, "bugbot");
              const claim = await St.claimReward({
                activityId: b.id,
                activityFamily: "bugbot",
                rewardType: "first_solve",
                week: b.week || b.w || 1,
                topic: b.topicId,
                mode: "bugbot",
                difficulty: b.diff || 2
              });
              if (destroyed) return true;
              const gain = claim && claim.awarded ? (claim.awarded_xp || 0) : 0;
              if (claim && claim.ok) {
                s.arena.broke[b.id] = s.arena.broke[b.id] || Date.now();
                St.recordLearningOutcome({ ...b, kind: "bugbot" }, { solved: true, attempts: tries, firstSolve: first, doneKey: b.id });
                St.checkBadges(); St.save();
                card.classList.add("clear");
              }
              out.replaceChildren(...[
                h("div.note.ok", h("b", "BugBot is defeated. " + (gain > 0 ? "+" + gain + " XP. " : claim && claim.ok ? "+0 XP (already broken · practice mode). " : "")), b.fn + "(" + r.args + ") should be " + r.exp + " but BugBot says " + r.got + ". ", r.explanation ? PQ.rich(r.explanation) : null),
                claim && !claim.ok && claim.offline ? h("div.note.warn.small", claim.error) : null
              ].filter(Boolean));
            }
          }
          return true;
        } catch (e) {
          if (!destroyed) PQ.handleGradingError(e, out, "Could not test input right now.");
          return false;
        } finally {
          busy = false;
          if (!destroyed) testBtn.disabled = false;
        }
      }

      const testBtn = h("button.btn.sm", { type: "button", onclick: runTest }, "Test it");
      const card = h("div.card.stack" + (won ? ".clear" : ""),
        h("div.row", h("h3.grow", b.fn + "()"), won ? h("span.pill.ok", "broken") : null),
        h("p", h("b", "BugBot promises: "), PQ.rich(b.promise)),
        PQ.CodeView(b.buggy).el,
        h("label.field", { for: "bb-" + b.id }, "Call " + b.fn + "( … ) with", h("div.row", args, testBtn)),
        out,
        coachHost,
        teacherHost
      );

      if (globalThis.PQTeacher && PQTeacher.mountBar) {
        const tb = PQTeacher.mountBar(teacherHost, {
          itemId: b.id,
          kind: "bugbot",
          title: "Defeat BugBot: " + b.fn + "()",
          prompt: b.promise,
          onUseSolution: (counterexample) => { args.value = String(counterexample || ""); },
          onRunSolution: async (counterexample) => { if (counterexample) args.value = String(counterexample); await runTest(); },
          onResetDemo: () => { args.value = b.sample; out.textContent = ""; coach.reset(); },
          projectRoot: card
        });
        cleanups.push(() => tb.destroy());
      }
      return card;
    });

    return {
      el: h("div.stack",
        h("div.row", Sprites.img("bot", 72, Sprites.tint("#e0584c", "#8c2a22", "#f6c63c")),
          h("div.grow", h("div.eyebrow", "Arena"), h("h1", "Defeat BugBot"),
            h("p", "Each function passes BugBot's own sample. Find an input that obeys the promise but gets the wrong answer."))),
        h("div.grid2", cards)
      ),
      crumbs: [["Arena", "arena"], ["BugBot"]],
      destroy: () => cleanups.forEach((f) => f())
    };
  });

  // ---------------------------------------------------------------- Beat the Professor
  PQ.route(/^professor-([a-z0-9-]+)$/, "arena", (id) => {
    const p = C.professor.find((x) => x.id === id);
    if (!p) return { el: h("p", "No such problem."), crumbs: [["Arena", "arena"]] };
    const s = S();
    const profView = h("div.stack", h("div.eyebrow", "The professor's baseline solution"), PQ.CodeView(p.professor).el);
    const task = PQ.CodeTask({
      eyebrow: "Beat the Professor", kind: "professor", title: p.title, task: p.task, starter: p.professor, tests: p.tests,
      mode: "function", ops: true, skills: p.skills || ["func"], draftKey: p.id, answerKeyId: p.id, briefExtra: profView,
      hints: ["Look at what the professor repeats inside loops. Can you cache seen values, stop early, or compute directly?"],
      submitLabel: "Challenge",
      onSubmit: async ({ res, passed, demo }, api) => {
        if (!passed) { api.panel.replaceChildren(h("div.note.bad", "A wrong answer cannot beat anyone. Pass every test first.")); return; }
        const profOps = res.professor_ops || 0;
        const beat = !!res.ref_ops_met;
        let gain = 0, offlineNote = null;
        if (!demo && !PQ.isTeacherDemo()) {
          const rec = s.prof[p.id] || (s.prof[p.id] = { best: Infinity });
          rec.best = Math.min(rec.best, res.ops);
          if (beat) {
            const claim = await St.claimReward({
              activityId: p.id,
              activityFamily: "professor",
              rewardType: "first_solve",
              week: p.week || p.w || 1,
              topic: p.topicId,
              mode: "professor",
              difficulty: p.diff || 3,
              metadata: { ops: res.ops, professor_ops: profOps }
            });
            if (api.isDestroyed && api.isDestroyed()) return;
            gain = claim && claim.awarded ? (claim.awarded_xp || 0) : 0;
            if (claim && !claim.ok && claim.offline) offlineNote = claim.error;
            if (claim && claim.ok) {
              rec.beat = rec.beat || Date.now();
              St.skill(["func"], 1);
              if (api.markCompleted) api.markCompleted();
            }
          }
          St.checkBadges(); St.save();
        }
        const pct = profOps ? Math.round((1 - res.ops / profOps) * 100) : 0;
        api.panel.replaceChildren(h("div.card.stack" + (beat ? ".clear" : ""),
          (demo || PQ.isTeacherDemo()) ? PQ.demoNotice("Teaching demo: no XP or professor record was modified.") : null,
          h("div.banner" + (beat ? "" : ".lose"), beat ? "Professor defeated" + (gain > 0 ? "  +" + gain + " XP" : "  (+0 XP · Practice)") : "The professor holds on"),
          offlineNote ? h("div.note.warn.small", offlineNote) : null,
          h("div.grid2",
            h("div.statbox", h("b", profOps ? PQ.fmtNum(profOps) : "—"), h("span", "Professor's operations")),
            h("div.statbox", h("b", PQ.fmtNum(res.ops)), h("span", "Your operations"))
          ),
          h("p", beat ? "Your code did " + pct + "% less work on the same tests." : "Your code is correct, but it did not use fewer operations than the professor yet. Try removing repeated work."),
          h("div.small.dim", "Operations are Python bytecode steps counted deterministically across all tests."),
          h("div.row", backBtn("arena", "Back to the Arena"))
        ));
      }
    });
    return { el: task.el, destroy: task.destroy, crumbs: [["Arena", "arena"], [p.title]] };
  });

  // ================================================================ PUZZLE LAB
  const poolPredict = () => {
    const worlds = C.worlds || [];
    const unlockedNums = worlds.filter(St.unlocked).map((w) => w.n);
    const maxW = PQ.isTeacher() ? Math.max(1, worlds.length) : Math.max(1, ...(unlockedNums.length ? unlockedNums : [1]));
    return (C.bank || []).filter((q) => (q.kind === "predict" || q.kind === "exception" || q.activity_type === "predict" || q.activity_type === "exception") && (q.week || q.w || 1) <= maxW);
  };
  const poolDetective = () => [...(C.bank || []).filter((q) => q.kind === "detective" || q.kind === "concept" || q.activity_type === "detective" || q.activity_type === "concept"), ...(C.explain || [])];

  PQ.route(/^lab$/, "lab", () => {
    const s = S(), lab = s.lab;
    const card = (sprite, title, text, hash, extra) => h("a.card.stack.tile", { href: "#" + hash, style: { alignItems: "flex-start", flexDirection: "column" } },
      h("div.row", safeArt(sprite, 40), h("h3", title)), h("p.small", { style: { fontWeight: 400 } }, text), extra || null);
    const roomCards = (C.rooms || []).map((room) =>
      card("door", room.title, room.intro || "A locked lab, four clues in code, one door code.", "lab-escape-" + room.id, s.rooms[room.id] && s.rooms[room.id].out ? h("span.pill.ok", "escaped") : h("span.pill", "+" + (room.xp || 120) + " XP"))
    );
    const topCards = [
      poolPredict().length ? card("computer", "Output Race", "Ten programs, twenty seconds each: what do they print? After solving, run or step through.", "lab-race", lab.raceBest ? h("span.pill.yolk", "Best " + lab.raceBest) : null) : null,
      poolDetective().length ? card("keeper", "Code Detective", "Code by a mystery programmer. Work out what it is really for.", "lab-detective", lab.detBest ? h("span.pill.yolk", "Best " + lab.detBest) : null) : null,
      PQ.dailyItem() ? card("snake", "Today's Python Bite", "One question a day keeps your streak alive.", "lab-daily", (s.daily[PQ.utcDayKey()] !== undefined || s.daily[PQ.dayKey()] !== undefined) ? h("span.pill.ok", "done today") : h("span.pill", "new")) : null,
      ...roomCards,
      card("arena", "Join a class battle", "Your teacher shows a question on the projector; answer it here.", "class-join")
    ].filter(Boolean);
    const hasParsons = (C.parsons || []).length > 0;
    const hasGolf = (C.golf || []).length > 0;
    return {
      el: h("div.stack",
        h("div", h("div.eyebrow", "Puzzle Lab"), h("h1", "Short puzzles, many angles"), h("p", "Not everything is writing a full program. Read code, predict it, rebuild it, shorten it.")),
        h("div.grid-auto", topCards),
        hasParsons ? h("h2", "Guess the Code (" + C.parsons.length + ")") : null,
        hasParsons ? h("p", "Input and output are given. Rebuild the program from strips, watching out for decoys.") : null,
        hasParsons ? h("div.mlist", C.parsons.map((p) => h("a.mrow" + (s.done[p.id] ? ".done" : ""), { href: "#lab-guess-" + p.id },
          h("span.mrow-k", Sprites.icon(s.done[p.id] ? "check" : "puzzles", 20)),
          h("span", h("div.mrow-t", p.title), h("div.mrow-s", "Week " + (p.week || p.w || 1) + " · Difficulty " + (p.diff || 1))),
          h("span.mrow-r", s.done[p.id] ? PQ.stars(s.done[p.id].stars) : "+" + ([40, 55, 70, 90][(p.diff || 1) - 1] || 55) + " XP")))) : null,
        hasGolf ? h("h2", "Code Golf (" + C.golf.length + ")") : null,
        hasGolf ? h("p", "Four medals, not one: Shortest, Readable, Fastest and Elegant.") : null,
        hasGolf ? h("div.mlist", C.golf.map((g) => {
          const r = s.golf[g.id] || {};
          return h("a.mrow" + (r.any ? ".done" : ""), { href: "#lab-golf-" + g.id },
            h("span.mrow-k", Sprites.icon("league", 20)),
            h("span", h("div.mrow-t", g.title), h("div.mrow-s", ["shortest", "readable", "fastest", "elegant"].map((k) => h("span.pill" + (r[k] ? ".yolk" : ""), k)))),
            h("span.mrow-r", r.any ? "Played" : "+40 XP per medal"));
        })) : null
      ),
      crumbs: [["Puzzle Lab"]]
    };
  });

  function Race({ items, perQ = 20, onEnd, title, eyebrow, mode = "race" }) {
    const host = h("div.stack");
    let i = 0, score = 0, right = 0, quiz = null;
    const tStart = performance.now();
    const touchedTopics = new Set();
    const head = h("div.row", h("div.eyebrow.grow", eyebrow), h("span.num", ""));
    const next = () => {
      if (quiz) quiz.destroy();
      if (i >= items.length) return end();
      head.lastChild.textContent = "Question " + (i + 1) + " / " + items.length + " · score " + score;
      const item = items[i];
      if (item && item.topicId) touchedTopics.add(item.topicId);
      const nextBtn = h("button.btn", { type: "button", onclick: () => { i++; next(); } }, i + 1 < items.length ? "Next question" : "See results");
      quiz = PQ.Quiz({
        item, seed: i, timeLimit: perQ, mode, disableNextActions: true,
        onAnswer: ({ correct, misconception, ms, hintsUsed, demo }) => {
          if (!demo && !PQ.isTeacherDemo()) {
            St.skill(item.skills, correct ? 1 : 0);
            if (!correct && misconception) St.mis(misconception);
            St.recordLearningOutcome(item, {
              solved: correct,
              attempts: 1,
              hintsUsed: hintsUsed || 0,
              misconception,
              elapsedSec: ms ? ms / 1000 : null
            });
            if (globalThis.PQDeck) PQDeck.recordSeen("lab-" + mode, item.id);
          }
          if (correct) { right++; score += 100 + Math.round(Math.max(0, perQ - ms / 1000) * 5); }
          head.lastChild.textContent = "Question " + (i + 1) + " / " + items.length + " · score " + score;
          quiz.el.append(h("div", nextBtn));
          nextBtn.focus();
        }
      });
      host.replaceChildren(head, h("h1", title), quiz.el);
    };
    const end = async () => {
      const elapsedSec = Math.round((performance.now() - tStart) / 1000);
      const endRes = await onEnd({ score, right, total: items.length, elapsedSec, touchedTopics: [...touchedTopics] });
      const extra = Array.isArray(endRes) ? endRes : (endRes && endRes.nodes ? endRes.nodes : []);
      const xpEarned = Array.isArray(endRes) ? 0 : (Number(endRes && endRes.xpEarned) || 0);
      if (globalThis.PQMastery && typeof PQMastery.renderSessionSummary === "function") {
        const readiness = PQMastery.computeReadiness(S());
        const topicsTouched = [...touchedTopics].map((tid) => PQMastery.computeTopicMastery(tid, S())).filter(Boolean);
        const summaryCard = PQMastery.renderSessionSummary({
          eyebrow: eyebrow + " · Score " + score,
          title: right + " of " + items.length + " correct",
          solved: right,
          total: items.length,
          xpEarned: PQ.isTeacherDemo() ? 0 : xpEarned,
          elapsedSec,
          demo: PQ.isTeacherDemo(),
          topicsTouched,
          nextRecommendation: readiness.weakRecommendations && readiness.weakRecommendations[0],
          onRetry: () => PQ.render(),
          onBack: () => PQ.go("lab"),
          backLabel: "Back to Puzzle Lab"
        }, (rec) => PQ.launchPracticeRoute({ topicId: rec.topicId, week: rec.week, length: 5 }));
        host.replaceChildren(summaryCard, h("div.stack", extra));
      } else {
        host.replaceChildren(h("div.card.clear.stack", h("h2", right + " of " + items.length + " correct"), h("div.gain", "Score " + score), extra));
      }
    };
    next();
    return { el: host, destroy: () => quiz && quiz.destroy() };
  }

  const raceRoute = (key, best, title, poolFn, n, perQ) => () => {
    const isRace = key === "race";
    St.beginAttempt((isRace ? "race:" : "det:") + PQ.utcDayKey(), isRace ? "output_race" : "detective", null).catch(() => {});
    const pool = poolFn();
    const count = Math.min(n, pool.length);
    const maxW = PQ.isTeacher() ? C.worlds.length : Math.max(1, ...C.worlds.filter(St.unlocked).map((w) => w.n));
    const items = globalThis.PQDeck && typeof PQDeck.draw === "function"
      ? PQDeck.draw(pool, { bucket: "lab-" + key, count, prioritizeWeak: true, spacedReviewRatio: 0.25, currentWeek: maxW, state: S() })
      : C.rng((Math.random() * 1e9) >>> 0).shuffle(pool).slice(0, count);
    const v = Race({
      items, perQ, title, eyebrow: "Puzzle Lab · " + title, mode: key,
      onEnd: async ({ score, right, total }) => {
        if (PQ.isTeacherDemo()) {
          return { xpEarned: 0, nodes: [PQ.demoNotice("Teaching demo complete: no best score or XP was recorded.")] };
        }
        const lab = S().lab, rec = score > (lab[best] || 0);
        lab[best] = Math.max(lab[best] || 0, score);
        const utcDay = PQ.utcDayKey();
        const isRace = key === "race";
        const claim = right > 0
          ? await St.claimReward({
              activityId: (isRace ? "race:" : "det:") + utcDay,
              activityFamily: isRace ? "output_race" : "detective",
              rewardType: isRace ? "race_daily" : "detective_daily",
              week: 1,
              mode: key,
              difficulty: 1,
              metadata: { score, correct_count: right, correctCount: right, total }
            })
          : { ok: true, awarded: false, awarded_xp: 0 };
        const gain = claim && claim.awarded ? (claim.awarded_xp || 0) : 0;
        St.checkBadges(); St.save();
        const xpNote = gain > 0
          ? "+" + gain + " XP daily reward earned."
          : claim && claim.already_claimed
            ? "+0 XP (today's daily reward already claimed — replays still count for personal bests!)."
            : "+0 XP.";
        return {
          xpEarned: gain,
          nodes: [
            h("div.note.ok", (rec ? "New personal best: " + score + "! " : "Best so far: " + lab[best] + ". ") + xpNote),
            claim && !claim.ok && claim.offline ? h("div.note.warn.small", claim.error) : null
          ].filter(Boolean)
        };
      }
    });
    return { el: v.el, destroy: v.destroy, crumbs: [["Puzzle Lab", "lab"], [title]] };
  };
  PQ.route(/^lab-race$/, "lab", raceRoute("race", "raceBest", "Output Race", poolPredict, 10, 20));
  PQ.route(/^lab-detective$/, "lab", raceRoute("det", "detBest", "Code Detective", poolDetective, 6, 45));

  PQ.route(/^lab-daily$/, "lab", () => {
    const s = S(), key = PQ.utcDayKey(), item = PQ.dailyItem();
    if (!item) return { el: h("div.stack", h("h1", "Today's bite"), h("div.note", "Daily bite questions for " + PQ.getActiveCourseShortTitle() + " are coming soon."), h("div", backBtn("home", "Back to Campaign"))), crumbs: [["Puzzle Lab", "lab"], ["Today's bite"]] };
    const done = s.daily[key] !== undefined ? s.daily[key] : s.daily[PQ.dayKey()];
    const q = PQ.Quiz({
      item, seed: PQ.dayNumber(key), mode: "daily",
      onAnswer: async ({ correct, misconception, hintsUsed, ms, demo }) => {
        if (demo || PQ.isTeacherDemo()) return;
        if (s.daily[key] !== undefined) return;
        s.daily[key] = correct ? 1 : 0;
        St.skill(item.skills, correct ? 1 : 0);
        if (!correct && misconception) St.mis(misconception);
        St.recordLearningOutcome(item, {
          solved: correct,
          attempts: 1,
          hintsUsed: hintsUsed || 0,
          misconception,
          elapsedSec: ms ? ms / 1000 : null
        });
        const claim = await St.claimReward({
          activityId: "daily:" + key,
          activityFamily: "daily_bite",
          rewardType: "daily_bite",
          week: item.week || item.w || 1,
          topic: item.topicId,
          mode: "daily",
          difficulty: item.diff || 1,
          metadata: { correct, itemId: item.id }
        });
        const gain = claim && claim.awarded ? (claim.awarded_xp || 0) : 0;
        St.checkBadges(); St.save();
        q.el.append(...[
          h("div.card.clear.pq-celebrate.stack",
            h("h3", (correct ? "Bite solved" : "Bite completed") + (gain > 0 ? ". +" + gain + " XP" : ". +0 XP (already claimed today)")),
            h("p", "Streak: " + s.streak.count + " day" + (s.streak.count === 1 ? "" : "s") + "."),
            h("div", backBtn("home", "Back to the map"))
          ),
          claim && !claim.ok && claim.offline ? h("div.note.warn.small", claim.error) : null
        ].filter(Boolean));
      }
    });
    const el = h("div.bench.one", h("div.stack",
      h("div.row", h("div.eyebrow.grow", "Today's Python Bite · " + key + " UTC"), done !== undefined && !PQ.isTeacherDemo() ? h("span.pill.pq-practice-badge", "COMPLETED · PRACTICE MODE") : null),
      done !== undefined && !PQ.isTeacherDemo() ? h("div.note", "You already answered today's bite. You can review it anytime (+0 XP).") : null,
      q.el
    ));
    return { el, destroy: q.destroy, crumbs: [["Puzzle Lab", "lab"], ["Today's bite"]] };
  });

  PQ.route(/^drill$/, "home", () => {
    const rec = St.recommend();
    if (!rec || !rec.items.length) return { el: h("div.stack", h("h1", "Nothing to drill"), h("p", "When you repeat the same kind of slip, a short drill on it appears here."), h("div", backBtn("home", "Back to the map"))), crumbs: [["Drill"]] };
    const items = rec.items.map((id) => St.bankById[id]).filter(Boolean);
    St.beginAttempt("drill:" + rec.tag + ":" + PQ.utcDayKey(), "drill", rec.tag).catch(() => {});
    const v = Race({
      items, perQ: 60, title: C.mis[rec.tag].name, eyebrow: "Practice drill", mode: "drill",
      onEnd: async ({ right, total }) => {
        if (PQ.isTeacherDemo()) {
          return { xpEarned: 0, nodes: [PQ.demoNotice("Teaching demo drill complete: no XP or misconception stats changed."), h("div.row", backBtn("home", "Back to the map"))] };
        }
        for (let k = 0; k < right; k++) St.ease(rec.tag);
        const utcDay = PQ.utcDayKey();
        const claim = right > 0
          ? await St.claimReward({
              activityId: "drill:" + rec.tag + ":" + utcDay,
              activityFamily: "drill",
              rewardType: "drill_daily",
              week: 1,
              mode: "drill",
              difficulty: 1,
              metadata: { tag: rec.tag, correct_count: right, correctCount: right, total }
            })
          : { ok: true, awarded: false, awarded_xp: 0 };
        const gain = claim && claim.awarded ? (claim.awarded_xp || 0) : 0;
        St.save();
        const xpLine = gain > 0
          ? "+" + gain + " XP."
          : claim && claim.already_claimed
            ? "+0 XP (daily drill reward limit reached — up to 2 drills/day earn XP, practice is always open)."
            : "+0 XP.";
        return {
          xpEarned: gain,
          nodes: [
            h("div.note", h("b", "Remember: "), C.mis[rec.tag].fix),
            h("p", xpLine + (right === total ? " This slip is fading." : "")),
            claim && !claim.ok && claim.offline ? h("div.note.warn.small", claim.error) : null,
            h("div.row", backBtn("home", "Back to the map"))
          ].filter(Boolean)
        };
      }
    });
    return { el: h("div.stack", h("div.note.warn", h("b", "Why this drill: "), "the game noticed " + C.mis[rec.tag].name.toLowerCase() + " more than once in your answers."), v.el), destroy: v.destroy, crumbs: [["Campaign", "home"], ["Drill"]] };
  });

  PQ.route(/^lab-guess-([a-z0-9-]+)$/, "lab", (id) => {
    const item = C.parsons.find((p) => p.id === id);
    if (!item) return { el: h("p", "No such puzzle."), crumbs: [["Puzzle Lab", "lab"]] };
    const v = PQ.Parsons({ item, eyebrow: "Puzzle Lab · Guess the Code", onDone: () => [backBtn("lab", "Back to the Lab")] });
    return { el: v.el, destroy: v.destroy, crumbs: [["Puzzle Lab", "lab"], [item.title]] };
  });

  PQ.route(/^lab-golf-([a-z0-9-]+)$/, "lab", (id) => {
    const g = C.golf.find((x) => x.id === id);
    if (!g) return { el: h("p", "No such hole."), crumbs: [["Puzzle Lab", "lab"]] };
    const s = S();
    const rules = h("div.card.flat.stack", h("div.eyebrow", "Medals"), PQ.md(
      "- **Shortest**: at most " + g.short + " statements (the `def` line counts).\n- **Readable**: no line over 79 characters, no nesting deeper than 3, no `;`, and no one-letter names except loop counters such as i, j, n, x.\n- **Fastest**: no more operations than the reference solution.\n- **Elegant**: Readable and at most " + (g.short + 2) + " statements."
    ));
    const task = PQ.CodeTask({
      eyebrow: "Puzzle Lab · Code Golf", kind: "golf", title: g.title, task: g.task, starter: g.starter, tests: g.tests,
      mode: "function", ops: true, skills: g.skills || ["func"], draftKey: g.id, answerKeyId: g.id, briefExtra: rules, hints: [], submitLabel: "Putt",
      onSubmit: async ({ res, passed, code, demo }, api) => {
        if (!passed) { api.panel.replaceChildren(h("div.note.bad", "Only a correct solution earns medals.")); return; }
        let a;
        try { a = await Py.analyze(code); } catch { return; }
        if (!a || !a.ok || (api.isDestroyed && api.isDestroyed())) return;
        const par = res.short_par || g.short;
        const readable = a.maxLine <= 79 && a.depth <= 3 && !a.semicolons && a.shortNames.length === 0;
        const got = { shortest: a.statements <= par, readable, fastest: !!res.ref_ops_met, elegant: readable && a.statements <= par + 2 };
        let gain = 0, offlineNote = null, anyOk = false;
        if (!demo && !PQ.isTeacherDemo()) {
          const rec = s.golf[g.id] || (s.golf[g.id] = {});
          for (const k of Object.keys(got)) {
            if (got[k]) {
              const rType = "golf_" + k;
              const claim = await St.claimReward({
                activityId: g.id,
                activityFamily: "golf",
                rewardType: rType,
                week: g.week || g.w || 1,
                topic: g.topicId,
                mode: "golf",
                difficulty: g.diff || 2,
                metadata: { ops: res.ops, statements: a.statements }
              });
              if (api.isDestroyed && api.isDestroyed()) return;
              if (claim && claim.ok) {
                anyOk = true;
                if (!rec[k]) rec[k] = Date.now();
                if (claim.awarded) gain += claim.awarded_xp || 0;
              } else if (claim && claim.offline) {
                offlineNote = claim.error;
                break;
              }
            }
          }
          if (anyOk || !offlineNote) {
            rec.any = true;
            St.checkBadges(); St.save();
            if (api.markCompleted) api.markCompleted();
          }
        }
        const why = {
          shortest: a.statements + " statements (need " + par + " or fewer)",
          readable: readable ? "clear to read" : [a.maxLine > 79 ? "a line of " + a.maxLine + " characters" : null, a.depth > 3 ? "nesting depth " + a.depth : null, a.semicolons ? "semicolons" : null, a.shortNames.length ? "one-letter names: " + a.shortNames.join(", ") : null].filter(Boolean).join("; "),
          fastest: PQ.fmtNum(res.ops) + " operations" + (got.fastest ? " (at or under reference)" : " (above reference)"),
          elegant: got.elegant ? "readable and compact" : "needs Readable and at most " + (par + 2) + " statements"
        };
        api.panel.replaceChildren(h("div.card.stack",
          (demo || PQ.isTeacherDemo()) ? PQ.demoNotice("Teaching demo scorecard: no medals or XP recorded.") : null,
          h("h2", "Scorecard" + (gain > 0 ? "  +" + gain + " XP" : "  (+0 XP · Practice)")),
          offlineNote ? h("div.note.warn.small", offlineNote) : null,
          ["shortest", "readable", "fastest", "elegant"].map((k) => h("div.row", h("span.pill." + (got[k] ? "yolk" : "bad"), got[k] ? "✓ medal" : "no medal"), h("b", k[0].toUpperCase() + k.slice(1)), h("span.small.dim", why[k]))),
          h("p.small", "Try more than one solution: the shortest and the most readable are rarely the same code."),
          h("div", backBtn("lab", "Back to the Lab"))
        ));
      }
    });
    return { el: task.el, destroy: task.destroy, crumbs: [["Puzzle Lab", "lab"], [g.title]] };
  });

  PQ.route(/^lab-escape(?:-([a-z0-9_-]+))?$/, "lab", (roomId) => {
    const room = (roomId ? (C.rooms || []).find((r) => r.id === roomId) : null) || (C.rooms || [])[0];
    if (!room) return { el: h("div.stack", h("h1", "Escape Room"), h("div.note", "No escape rooms are available for " + PQ.getActiveCourseShortTitle() + " yet."), h("div", backBtn("lab", "Back to Puzzle Lab"))), crumbs: [["Puzzle Lab", "lab"], ["Escape Room"]] };
    const s = S();
    const isDemo = PQ.isTeacherDemo();
    const rec = isDemo
      ? { found: {}, wrong: {}, out: null }
      : (s.rooms[room.id] || (s.rooms[room.id] = { found: {}, wrong: {} }));
    const detail = h("div.stack");
    const things = [...room.objects, { ...room.door, id: "door" }];
    const row = h("div.room");
    let tp = null, curCoach = null, curTeacher = null, destroyed = false, tracing = false;

    function clearDetailHooks() {
      if (tracing) { tracing = false; Py.cancel(); }
      if (tp) { tp.destroy(); tp = null; }
      if (curCoach) { curCoach.destroy(); curCoach = null; }
      if (curTeacher) { curTeacher.destroy(); curTeacher = null; }
    }

    const paint = () => row.replaceChildren(...things.map((o) => {
      const open = o.id === "door" ? rec.out : rec.found[o.id];
      const locked = o.id === "door" && room.objects.some((x) => !rec.found[x.id]);
      return h("button.thing" + (open ? ".open" : ""), {
        type: "button",
        "aria-pressed": "false",
        data: { key: open ? (o.id === "door" ? "OPEN" : rec.found[o.id]) : "" },
        onclick: () => show(o)
      }, Sprites.img(o.sprite, 56), o.name, locked && !open ? h("span.small.dim", Sprites.icon("lock", 12), " locked") : null);
    }));

    function buildDoorCode() {
      let code = room.door.template;
      for (const o of room.objects) {
        const val = rec.found[o.id] || "???";
        code = code.replace("{" + o.id + "}", JSON.stringify(val));
      }
      return code;
    }

    function show(o) {
      clearDetailHooks();
      const isDoor = o.id === "door";
      if (isDoor && room.objects.some((x) => !rec.found[x.id])) {
        const lockedNotice = h("div.note.warn", "The keypad stays dark. Solve the other four objects first; their clues feed the door's program.");
        if (isDemo && globalThis.PQTeacher && PQTeacher.mountBar) {
          const doorTeacherHost = h("div.stack");
          const lockedCard = h("div.card.stack", h("h3", o.name), lockedNotice, doorTeacherHost);
          curTeacher = PQTeacher.mountBar(doorTeacherHost, {
            itemId: room.id + ":door",
            kind: "escape",
            title: room.title + " · " + o.name,
            prompt: o.ask,
            capabilities: { solution: true, explain: true, use: false, run: false, step: false, reset: true, project: true },
            projectRoot: lockedCard
          });
          detail.replaceChildren(lockedCard);
        } else {
          detail.replaceChildren(lockedNotice);
        }
        return;
      }
      const stepKey = room.id + ":" + o.id;
      if (!(isDoor ? rec.out : rec.found[o.id])) {
        St.beginAttempt(stepKey, "escape", o.id).catch(() => {});
      }
      const code = isDoor ? buildDoorCode() : o.code;
      const inp = h("input.input.mono", { id: "esc-" + o.id, autocomplete: "off", "aria-label": "Your answer" });
      const msg = h("div.stack", { role: "status" });
      const traceHost = h("div.stack");
      const coachHost = h("div.stack");
      const teacherHost = h("div.stack");

      async function openTrace() {
        if (destroyed || tracing) return { skipped: true, reason: "busy" };
        tracing = true;
        try {
          if (Py.status !== "ready") await Py.ensure();
          if (destroyed) return false;
          const r = await Py.run({ code, trace: true });
          if (destroyed) return false;
          if (tp) { tp.destroy(); tp = null; }
          if (r && r.cancelled) {
            traceHost.replaceChildren(h("div.note", "Stopped by user. Python is restarting cleanly…"));
            return false;
          }
          tp = PQ.TracePlayer({ code, steps: r.steps || [], err: r.error, truncated: r.truncated });
          traceHost.replaceChildren(h("div.card.stack", h("div.eyebrow", "Step through"), tp.el));
          return true;
        } catch (e) {
          if (!destroyed) traceHost.replaceChildren(h("div.note.warn", "Step through unavailable: " + e.message));
          return false;
        } finally {
          tracing = false;
        }
      }

      const submitBtn = h("button.btn", { type: "submit", style: { alignSelf: "flex-end" } }, "Try it");
      let checking = false;

      const check = async (e) => {
        if (e) e.preventDefault();
        if (checking || destroyed) return;
        const v = inp.value.trim();
        if (!v) return;
        if (!PQ.hasAppAccess()) {
          msg.replaceChildren(PQ.classAccessNotice("Enter your class code to unlock Escape Room clues."));
          return;
        }
        checking = true;
        submitBtn.disabled = true;
        inp.disabled = true;
        try {
          const graded = await PQCloud.gradeQuizAnswer(stepKey, v, { mode: "escape", demo: isDemo });
          if (destroyed) return;
          if (!graded || !graded.ok) {
            if (graded && graded.code === "CLASS_REQUIRED") {
              PQ.handleGradingError(graded, msg);
              return;
            }
            throw new Error((graded && graded.error) || "Could not verify clue.");
          }
          if (graded.correct) {
            curCoach && curCoach.notifyAttempt({ ok: true });
            const resolvedVal = graded.clue || v;
            if (isDoor) {
              let gain = 0, offlineNote = null, claimOk = isDemo;
              if (!isDemo) {
                const claim = await St.claimReward({
                  activityId: stepKey,
                  activityFamily: "escape",
                  rewardType: "escape_door",
                  week: room.week || room.w || 1,
                  mode: "escape",
                  difficulty: Number(room.diff || room.difficulty) || 2
                });
                if (destroyed) return;
                claimOk = !!(claim && claim.ok);
                gain = claim && claim.awarded ? (claim.awarded_xp || 0) : 0;
                if (claim && !claim.ok && claim.offline) offlineNote = claim.error;
                if (claimOk) {
                  rec.out = rec.out || Date.now();
                  St.checkBadges(); St.save();
                }
              } else {
                rec.out = rec.out || Date.now();
              }
              msg.replaceChildren(...[
                isDemo ? PQ.demoNotice("Teaching demo: escaped " + room.title + "! No XP or badge recorded.") : null,
                h("div.card.clear.pq-celebrate.stack", h("h2", "You escaped: " + room.title), h("div.gain", gain > 0 ? "+" + gain + " XP" : isDemo ? "Demo complete" : claimOk ? "+0 XP (already escaped)" : "+0 XP (pending sync)"), h("div", backBtn("lab", "Back to the Lab"))),
                offlineNote ? h("div.note.warn.small", offlineNote) : null
              ].filter(Boolean));
            } else {
              let gain = 0, offlineNote = null, claimOk = isDemo;
              if (!isDemo) {
                const claim = await St.claimReward({
                  activityId: stepKey,
                  activityFamily: "escape",
                  rewardType: "escape_clue",
                  week: room.week || room.w || 1,
                  mode: "escape",
                  difficulty: 2
                });
                if (destroyed) return;
                claimOk = !!(claim && claim.ok);
                gain = claim && claim.awarded ? (claim.awarded_xp || 0) : 0;
                if (claim && !claim.ok && claim.offline) offlineNote = claim.error;
                if (claimOk) {
                  rec.found[o.id] = resolvedVal;
                  St.save();
                }
              } else {
                rec.found[o.id] = resolvedVal;
              }
              msg.replaceChildren(...[
                h("div.note.ok", "Correct! " + (gain > 0 ? "+" + gain + " XP. " : "") + "The " + o.name.toLowerCase() + " opens and reveals clue: " + resolvedVal + "."),
                offlineNote ? h("div.note.warn.small", offlineNote) : null,
                isDemo ? PQ.demoNotice("Teaching demo: clue unlocked in-memory only (0 XP).") : null
              ].filter(Boolean));
            }
            paint();
          } else {
            rec.wrong[o.id] = (rec.wrong[o.id] || 0) + 1;
            if (!isDemo) St.save();
            curCoach && curCoach.notifyAttempt({ ok: false, errorType: "wrong_output", detail: "Entered " + v });
            msg.replaceChildren(h("div.note.bad", "Nothing happens. " + (rec.wrong[o.id] >= 2 ? "Step through the program below to watch every value." : "Trace it line by line.")));
            if (rec.wrong[o.id] >= 2 && !tp) openTrace();
          }
        } catch (err) {
          if (!destroyed) PQ.handleGradingError(err, msg, "Could not verify answer right now.");
        } finally {
          checking = false;
          if (!destroyed) {
            submitBtn.disabled = false;
            inp.disabled = false;
          }
        }
      };

      const card = h("div.card.stack",
        h("h3", o.name), h("p", o.ask), PQ.CodeView(code).el,
        (isDoor ? rec.out : rec.found[o.id])
          ? h("div.note.ok", "Solved: " + (isDoor ? "OPEN" : rec.found[o.id]))
          : h("form.row", { onsubmit: check }, h("label.field.grow", { for: "esc-" + o.id }, "Answer", inp), submitBtn),
        msg, traceHost, coachHost, teacherHost
      );

      if (globalThis.PQCoach && PQCoach.mount) {
        curCoach = PQCoach.mount(coachHost, { itemId: stepKey, kind: "escape", skills: room.skills || ["for", "while", "str"], prompt: o.ask, starterCode: code });
      }
      if (globalThis.PQTeacher && PQTeacher.mountBar) {
        curTeacher = PQTeacher.mountBar(teacherHost, {
          itemId: stepKey,
          kind: "escape",
          title: room.title + " · " + o.name,
          prompt: o.ask,
          onUseSolution: (ans) => { inp.value = String(ans || ""); },
          onStepThrough: async () => { await openTrace(); },
          onResetDemo: () => { inp.value = ""; msg.textContent = ""; traceHost.textContent = ""; if (tp) { tp.destroy(); tp = null; } },
          projectRoot: card
        });
      }

      detail.replaceChildren(card);
      if (inp.isConnected) inp.focus();
    }

    paint();
    return {
      el: h("div.stack", h("div", h("div.eyebrow", "Puzzle Lab · Escape room"), h("h1", room.title), h("p", room.intro)), row, detail),
      crumbs: [["Puzzle Lab", "lab"], [room.title]],
      destroy: () => { destroyed = true; clearDetailHooks(); }
    };
  });

  // ================================================================ BOSS RAID
  PQ.route(/^boss$/, "boss", () => {
    const R = C.bossRules || PQC_DEFAULT_BOSS_RULES;
    if (!(C.bosses || []).length) {
      return {
        el: h("div.stack",
          h("div", h("div.eyebrow", PQ.getActiveCourseShortTitle() + " · Boss Raid"), h("h1", "Course bosses"), h("p", "Boss encounters for " + PQ.getActiveCourseTitle() + " are coming soon.")),
          h("div.card.stack",
            h("p.small", "Explore the course roadmap or experiment in the Sandbox while boss problems are being prepared."),
            h("div.row", h("button.btn", { type: "button", onclick: () => PQ.go("home") }, "View Roadmap"), h("button.btn.plain", { type: "button", onclick: () => PQ.go("sandbox") }, "Open Sandbox"))
          )
        ),
        crumbs: [["Boss Raid"]]
      };
    }
    return {
      el: h("div.stack",
        h("div", h("div.eyebrow", "Boss Raid"), h("h1", C.bosses.length + " course bosses"), h("p", "Every mission you clear in a boss's world hits that boss. A raid is a quick round of shuffled questions across that boss's weeks: right answers deal damage, wrong ones cost a heart.")),
        h("div.card.scroll-x", h("table.tbl", h("thead", h("tr", h("th", "How damage is dealt"), h("th.r", "Damage"))), h("tbody",
          h("tr", h("td", "Clear a mission in the boss's world"), h("td.r.num", "+" + R.solve)),
          h("tr", h("td", "… without using a hint"), h("td.r.num", "+" + R.noHints)),
          h("tr", h("td", "… with every test passing on the first submit"), h("td.r.num", "×" + R.firstTry)),
          h("tr", h("td", "Right answer in a raid"), h("td.r.num", "+" + R.raidHit)),
          h("tr", h("td", "… answered within 10 seconds"), h("td.r.num", "+" + R.raidQuick)),
          h("tr", h("td", "Right answer to a question you have already seen in a raid"), h("td.r.num", "+" + R.raidRepeat))
        ))),
        h("div.grid2", C.bosses.map((b) => {
          const st = St.bossState(b);
          const w = C.worlds.find((x) => x.id === b.world) || C.worlds.find((x) => x.n === (b.week || b.w)) || C.worlds[0];
          const open = b.milestone ? true : St.unlocked(w);
          const wkLabel = Array.isArray(b.weeks) && b.weeks.length > 1
            ? "Weeks " + Math.min(...b.weeks) + "–" + Math.max(...b.weeks)
            : "Week " + w.n + " · " + w.name;
          return h(open ? "a.card.bosscard" : "div.card.bosscard", { href: open ? "#raid-" + b.id : null, class: st.down ? "down" : "", style: open ? null : { opacity: 0.55 } }, Sprites.img(PQ.bossSprite(b), 72),
            h("div.stack", { style: { gap: "4px" } }, h("div.row", h("h3.grow", b.name), st.down ? h("span.pill.ok", "defeated") : b.milestone ? h("span.pill.blue", "milestone") : open ? null : h("span.pill", Sprites.icon("lock", 12), " locked")),
              h("div.small.dim", wkLabel), PQ.bar(st.frac, "bad", b.name + " health"), h("div.small.num", PQ.fmtNum(st.left) + " / " + PQ.fmtNum(b.hp) + " HP")));
        })),
        h("div.note", "Progress syncs automatically when you sign in with Google so your instructor can track class mastery in the Teacher dashboard.")
      ),
      crumbs: [["Boss Raid"]]
    };
  });

  PQ.route(/^raid-([a-z0-9_-]+)$/, "boss", (id) => {
    const boss = C.bosses.find((b) => b.id === id);
    if (!boss) return { el: h("p", "No such boss."), crumbs: [["Boss Raid", "boss"]] };
    const w = C.worlds.find((x) => x.id === boss.world) || C.worlds.find((x) => x.n === (boss.week || boss.w)) || C.worlds[0];
    const s = S();
    if (!boss.milestone && !St.unlocked(w)) return { el: h("div.note.warn", "Open " + w.name + " first."), crumbs: [["Boss Raid", "boss"], [boss.name]] };
    const isDemo = PQ.isTeacherDemo();
    const wasDefeatedBeforeRaid = St.bossState(boss).down;
    if (!isDemo && !wasDefeatedBeforeRaid) {
      St.beginAttempt("raid:" + PQ.utcDayKey(), "boss_raid", id).catch(() => {});
    }
    const R = C.bossRules;
    const rec = isDemo ? { dmg: 0, raids: 0, seen: {} } : (s.bosses[id] || (s.bosses[id] = { dmg: 0, raids: 0, seen: {} }));
    const bossWeeks = Array.isArray(boss.weeks) && boss.weeks.length ? boss.weeks : [boss.week || w.n];
    const weekSet = new Set(bossWeeks);
    const rawPool = [
      ...C.bank.filter((q) => weekSet.has(q.week || q.w) && q.kind !== "concept").map((q) => ({ id: q.id, q, week: q.week || q.w, topicId: q.topicId, diff: q.diff })),
      ...C.bugs.filter((b) => weekSet.has(b.week || b.w)).map((b) => ({ id: b.id, b, week: b.week || b.w, topicId: b.topicId, diff: b.diff }))
    ];
    const rounds = globalThis.PQDeck && typeof PQDeck.draw === "function"
      ? PQDeck.draw(rawPool, { bucket: "boss:" + boss.id, count: Math.min(8, rawPool.length), prioritizeWeak: true, state: S() })
      : C.rng((Math.random() * 1e9) >>> 0).shuffle(rawPool).slice(0, 8);
    let i = 0, hearts = 3, dealt = 0, cur = null, curCoach = null, curTeacher = null;
    const img = h("div.boss-img", Sprites.img(PQ.bossSprite(boss), 128));
    const hpBar = PQ.bar(St.bossState(boss).frac, "bad", boss.name + " HP"), hpTxt = h("div.small.num");
    const heartsEl = h("div.hearts", { role: "img", "aria-label": "3 of 3 hearts remaining" });
    const stage = h("div.stack");

    function clearRoundHooks() {
      if (cur && cur.destroy) { cur.destroy(); cur = null; }
      if (curCoach) { curCoach.destroy(); curCoach = null; }
      if (curTeacher) { curTeacher.destroy(); curTeacher = null; }
    }

    const paintTop = () => {
      const st = St.bossState(boss);
      const frac = isDemo ? Math.max(0, 1 - dealt / boss.hp) : st.frac;
      hpBar.firstChild.style.width = frac * 100 + "%";
      hpBar.setAttribute("aria-valuenow", String(Math.round(frac * 100)));
      hpTxt.textContent = PQ.fmtNum(isDemo ? Math.max(0, boss.hp - dealt) : st.left) + " / " + PQ.fmtNum(boss.hp) + " HP · round " + Math.min(i + 1, rounds.length) + " of " + rounds.length + " · damage dealt " + PQ.fmtNum(dealt);
      heartsEl.setAttribute("aria-label", Math.max(0, hearts) + " of 3 hearts remaining");
      heartsEl.replaceChildren(...[0, 1, 2].map((k) => { const im = Sprites.img("heart", 26); if (k >= hearts) im.classList.add("off"); return im; }));
    };

    const hit = (dmg) => {
      dealt += isDemo ? Math.round(dmg) : St.hitBoss(id, dmg);
      img.classList.remove("hit"); void img.offsetWidth; img.classList.add("hit");
      img.append(h("span.dmg", "−" + Math.round(dmg)));
      setTimeout(() => img.querySelector(".dmg") && img.querySelector(".dmg").remove(), 900);
    };

    const after = (correct, ms, key, tag) => {
      const seen = rec.seen[key];
      rec.seen[key] = 1;
      if (correct) hit(seen ? R.raidRepeat : R.raidHit + (ms < 10000 ? R.raidQuick : 0));
      else { hearts--; if (!isDemo && tag) St.mis(tag); }
      if (!isDemo) St.save();
      paintTop();
      const last = hearts <= 0 || i + 1 >= rounds.length;
      stage.append(h("div", h("button.btn", { type: "button", onclick: () => { i++; last ? end() : round(); } }, last ? "End raid" : "Next round")));
    };

    function round() {
      clearRoundHooks();
      paintTop();
      const r = rounds[i];
      if (!r) return end();
      if (r.q) {
        cur = PQ.Quiz({
          item: r.q, seed: i + 7, timeLimit: 30, mode: "raid", disableNextActions: true,
          onAnswer: ({ correct, misconception, hintsUsed, ms }) => {
            if (!isDemo) {
              St.skill(r.q.skills, correct ? 1 : 0);
              St.recordLearningOutcome(r.q, { solved: correct, attempts: 1, hintsUsed: hintsUsed || 0, misconception });
            }
            after(correct, ms, r.q.id, misconception);
          }
        });
        stage.replaceChildren(cur.el);
      } else {
        const b = r.b, t0 = performance.now();
        let done = false;
        const msg = h("div.stack");
        const coachHost = h("div.stack");
        const teacherHost = h("div.stack");
        const view = PQ.CodeView(b.code, {
          label: "Buggy program lines",
          onPick: async (line) => {
            if (done) return;
            if (!PQ.hasAppAccess()) {
              msg.replaceChildren(PQ.classAccessNotice("Enter your class code to check lines during a Boss Raid."));
              return;
            }
            done = true;
            try {
              const res = await PQCloud.gradeBugLine(b.id, line, { demo: isDemo });
              if (!res || !res.ok) {
                done = false;
                if (res && res.code === "CLASS_REQUIRED") {
                  PQ.handleGradingError(res, msg);
                  return;
                }
                throw new Error((res && res.error) || "Could not verify line.");
              }
              const ok = !!res.correct;
              if (ok) {
                view.markMany(res.bug_lines || [line], "good", "✓ Faulty line");
                msg.replaceChildren(h("div.note.ok", h("b", "Direct hit! "), "Line " + line + " triggers the " + (res.error_type || b.symptom) + "."));
              } else {
                view.addMark(line, "wrong", "Not this line");
                msg.replaceChildren(h("div.note.bad", h("b", "Not line " + line + ". "), "Review what causes the " + b.symptom + "."));
              }
              if (!isDemo) St.recordLearningOutcome({ ...b, kind: "bug" }, { solved: ok, attempts: 1, errorType: ok ? null : "wrong_line" });
              curCoach && curCoach.notifyAttempt({ ok, errorType: ok ? null : "wrong_line" });
              after(ok, performance.now() - t0, b.id, null);
            } catch (e) {
              done = false;
              PQ.handleGradingError(e, msg, "Could not check line right now.");
            }
          }
        });
        if (globalThis.PQCoach && PQCoach.mount) {
          curCoach = PQCoach.mount(coachHost, { itemId: b.id, kind: "bug", week: b.week || b.w, topicId: b.topicId, skills: b.skills || [], hints: b.hints || [], prompt: b.story + " Symptom: " + b.symptom, starterCode: b.code, state: S() });
        }
        if (globalThis.PQTeacher && PQTeacher.mountBar) {
          curTeacher = PQTeacher.mountBar(teacherHost, {
            itemId: b.id, kind: "bug", title: "Boss Raid · " + b.title, prompt: b.story,
            onRevealHighlight: (key, shown) => shown && key && Array.isArray(key.bug_lines) ? view.markMany(key.bug_lines, "bug-reveal", "Faulty line") : view.clear("bug-reveal"),
            onResetDemo: () => { done = false; view.clear(); msg.textContent = ""; },
            projectRoot: stage
          });
        }
        stage.replaceChildren(h("h3", "Which line holds the bug?"), h("p.small", PQ.rich(b.story + " Symptom: " + b.symptom + ".")), view.el, msg, coachHost, teacherHost);
      }
    }

    async function end() {
      clearRoundHooks();
      let gain = 0, noteTxt = "", offlineNote = null;
      if (!isDemo) {
        rec.raids++;
        if (wasDefeatedBeforeRaid) {
          noteTxt = "Boss already defeated — practice raid (+0 XP)";
        } else if (dealt > 0) {
          const utcDay = PQ.utcDayKey();
          const claim = await St.claimReward({
            activityId: "raid:" + utcDay,
            activityFamily: "boss_raid",
            rewardType: "boss_raid_daily",
            week: bossWeeks[0] || 1,
            mode: "raid",
            difficulty: 2,
            metadata: { boss_id: id, dealt, alreadyDefeated: false }
          });
          gain = claim && claim.awarded ? (claim.awarded_xp || 0) : 0;
          if (claim && claim.already_claimed) noteTxt = "+0 XP (daily boss raid reward already claimed today)";
          if (claim && !claim.ok && claim.offline) offlineNote = claim.error;
        }
        St.save();
      }
      paintTop();
      const st = St.bossState(boss);
      stage.replaceChildren(h("div.card.stack" + (st.down ? ".clear.pq-celebrate" : ""),
        isDemo ? PQ.demoNotice("Teaching demo raid finished: no boss HP, XP, or badges were changed.") : null,
        h("h2", st.down ? boss.name + " is defeated" : hearts <= 0 ? "Out of hearts" : "Raid over"),
        h("div.gain", h("span", "−" + PQ.fmtNum(dealt) + " HP"), gain > 0 ? h("span", "+" + gain + " XP") : h("span.dim", isDemo ? "Demo raid" : (noteTxt || "+0 XP"))),
        offlineNote ? h("div.note.warn.small", offlineNote) : null,
        h("p", st.down ? "The boss falls. Its domain is safe." : PQ.fmtNum(st.left) + " HP left. Clearing missions keeps hurting it between raids."),
        h("div.row", st.down ? null : h("button.btn", { type: "button", onclick: () => PQ.render() }, "Raid again"), backBtn("boss", "All bosses"))
      ));
    }

    const wkSpanTxt = bossWeeks.length > 1 ? "Weeks " + Math.min(...bossWeeks) + "–" + Math.max(...bossWeeks) : w.name;
    stage.append(h("div.stack", h("p", boss.line), h("p", rounds.length + " shuffled rounds, 3 hearts, 30 seconds per question. Questions come from " + wkSpanTxt + "."), h("div", h("button.btn.big", { type: "button", onclick: round }, "Begin raid"))));
    paintTop();
    return {
      el: h("div.stack", h("div.card.bossbox", img, h("div.stack", h("div.eyebrow", "Boss raid · " + wkSpanTxt), h("h1", boss.name), hpBar, hpTxt, heartsEl)), stage),
      crumbs: [["Boss Raid", "boss"], [boss.name]],
      destroy: () => clearRoundHooks()
    };
  });

  // ================================================================ TEACHER DASHBOARD
  PQ.route(/^teacher$/, "teacher", () => {
    const host = h("div.stack");
    const wkTotal = weekCountOrDefault();
    const courseShort = PQ.getActiveCourseShortTitle();
    const courseTitle = PQ.getActiveCourseTitle();
    const hubSwitcherSlot = h("div.pq-course-switcher-slot.pq-course-switcher-hub", { id: "pq-teacher-course-switcher" });
    let switcherHandle = null;
    if (PQ.isTeacher() && globalThis.PQTeacher && typeof PQTeacher.renderCourseSwitcher === "function") {
      try {
        switcherHandle = PQTeacher.renderCourseSwitcher(hubSwitcherSlot, { variant: "hub" }) || null;
      } catch (err) { console.error("Teacher Hub course switcher failed:", err); }
    }
    const head = h("div.stack",
      hubSwitcherSlot,
      h("div", h("div.eyebrow", "Teacher · " + courseTitle), h("h1", courseShort + " Instructor Hub"),
        h("p", "Manage class enrollment codes, inspect " + wkTotal + "-week curriculum & readiness coverage, monitor student progress, and check the protected answer vault."))
    );

    let activeTab = "progress";
    let pendingTabOpts = null;
    let classMgrHandle = null;
    let currDashHandle = null;
    let leagueHandle = null;
    let pacingHandle = null;
    let calendarHandle = null;
    let reviewHandle = null;
    let projectsHandle = null;
    let cachedRows = [];
    let cachedVault = null;
    let loaded = false;

    const cleanupHandles = (keepSwitcher = false) => {
      if (classMgrHandle && classMgrHandle.destroy) { classMgrHandle.destroy(); classMgrHandle = null; }
      if (currDashHandle && currDashHandle.destroy) { currDashHandle.destroy(); currDashHandle = null; }
      if (leagueHandle && leagueHandle.destroy) { leagueHandle.destroy(); leagueHandle = null; }
      if (pacingHandle && pacingHandle.destroy) { pacingHandle.destroy(); pacingHandle = null; }
      if (calendarHandle && calendarHandle.destroy) { calendarHandle.destroy(); calendarHandle = null; }
      if (reviewHandle && reviewHandle.destroy) { reviewHandle.destroy(); reviewHandle = null; }
      if (projectsHandle && projectsHandle.destroy) { projectsHandle.destroy(); projectsHandle = null; }
      if (!keepSwitcher && switcherHandle && typeof switcherHandle.destroy === "function") {
        try { switcherHandle.destroy(); } catch {}
        switcherHandle = null;
      }
    };

    const levelOfXp = (xp) => { let level = 1; const at = (n) => 25 * n * (n - 1); while (at(level + 1) <= xp) level++; return level; };
    const missionKey = (m) => m.type === "bot" ? m.level : m.type === "bug" ? m.bug : m.type === "decompose" ? (m.decompose || m.id) : m.id;
    const studentWorld = (state) => {
      const done = state.done || {};
      let last = 1;
      for (const w of C.worlds) if (w.missions.some((m) => done[missionKey(m)] || done[St.canonicalIdOf(m)])) last = w.n;
      return last;
    };
    const skillScoreOf = (raw) => {
      if (typeof raw === "number") return raw;
      if (raw && typeof raw === "object" && Number(raw.n) > 0) return Math.round((Number(raw.m) || 0) * Math.min(1, Number(raw.n) / 5) * 100);
      return 0;
    };
    const misCountOf = (raw) => {
      if (typeof raw === "number") return raw;
      if (raw && typeof raw === "object") return Number(raw.n) || 0;
      return 0;
    };

    const tabsDef = [
      ["progress", "Class Progress"],
      ["pacing", "Pacing & Grades"],
      ["calendar", "Calendar & Policy"],
      ["review", "Review Access"],
      ["projects", "Projects"],
      ["league", "League"],
      ["access", "Class Access"],
      ["curriculum", wkTotal + "-Week Curriculum"],
      ["vault", "Vault & Backup"]
    ];
    function switchTeacherTab(tid, opts = null) {
      if (!tabsDef.some(([id]) => id === tid)) return;
      activeTab = tid;
      pendingTabOpts = (opts && typeof opts === "object") ? opts : null;
      [...tabBar.children].forEach((b, idx) => {
        const on = tabsDef[idx][0] === activeTab;
        b.classList.toggle("on", on);
        b.setAttribute("aria-selected", String(on));
      });
      paintTab();
    }
    const tabBar = h("div.seg", { role: "tablist", "aria-label": "Teacher dashboard sections" }, tabsDef.map(([tid, lbl]) => h("button", {
      type: "button",
      role: "tab",
      class: tid === activeTab ? "on" : "",
      "aria-selected": String(tid === activeTab),
      onclick: () => switchTeacherTab(tid, null)
    }, lbl)));
    const tabPanel = h("div.stack");

    function buildProgressTab(rows) {
      const students = rows.map((row) => {
        const state = row.state || {};
        const doneKeys = Object.keys(state.done || {}).filter((k) => !k.includes(":"));
        const xpVal = Number(row.authoritative_xp ?? state.xp) || 0;
        return {
          id: row.user_id,
          name: state.name || "Student",
          xp: xpVal,
          level: levelOfXp(xpVal),
          missions: doneKeys.length,
          world: studentWorld(state),
          skills: state.skills || {},
          mis: state.mis || {},
          updated: row.updated_at
        };
      }).sort((a, b) => b.xp - a.xp);

      const N = students.length;
      const avgSkill = (id) => N ? students.reduce((sum, s) => sum + skillScoreOf(s.skills[id]), 0) / N : 0;
      const mastery = h("div.stack", C.skills.map((k) =>
        h("div.hbar",
          h("span", k.group ? k.group + ": " + k.name : k.name),
          PQ.bar(Math.max(0, Math.min(1, avgSkill(k.id) / 100)), "blue", k.name + " class mastery"),
          h("span.num", Math.round(avgSkill(k.id)) + "%")
        )
      ));
      const misRows = Object.keys(C.mis).map((tag) => ({
        tag,
        share: N ? students.filter((s) => misCountOf(s.mis[tag]) >= 2).length / N : 0
      })).filter((x) => x.share > 0).sort((a, b) => b.share - a.share).slice(0, 6);

      const roster = h("div.scroll-x", h("table.tbl",
        h("thead", h("tr", h("th", "Student"), h("th.r", "Level"), h("th.r", "XP"), h("th.r", "Missions"), h("th.r", "Week"), h("th.r", "Last sync"))),
        h("tbody", students.map((s) => h("tr",
          h("td", s.name), h("td.r.num", s.level), h("td.r.num", PQ.fmtNum(s.xp)),
          h("td.r.num", s.missions), h("td.r.num", s.world),
          h("td.r.small", s.updated ? new Date(s.updated).toLocaleString() : "—")
        )))
      ));

      return h("div.stack",
        h("div.card.row", Sprites.img("computer", 48),
          h("div.grow", h("h3", "Class battle & live games"), h("p.small", "Project live classroom questions across all " + wkTotal + " " + courseShort + " weeks.")),
          h("button.btn", { type: "button", onclick: () => PQ.go("class-battle") }, "Start class battle")),
        N ? h("div.stack",
          h("div.statgrid",
            h("div.statbox", h("b", PQ.fmtNum(N)), h("span", "Students")),
            h("div.statbox", h("b", PQ.fmtNum(Math.round(students.reduce((a, s) => a + s.xp, 0) / N))), h("span", "Average XP")),
            h("div.statbox", h("b", PQ.fmtNum(Math.round(students.reduce((a, s) => a + s.missions, 0) / N))), h("span", "Average missions"))),
          h("div.grid2",
            h("div.card.stack", h("div.eyebrow", "Class mastery"), mastery),
            h("div.card.stack", h("div.eyebrow", "Topics to review"),
              misRows.length ? misRows.map((x) =>
                h("div.stack", { style: { gap: "2px" } },
                  h("div.row", h("span.pill.warn", Math.round(x.share * 100) + "%"), h("b", C.mis[x.tag].name)),
                  h("div.small.dim", C.mis[x.tag].fix)))
              : h("p.small.dim", "No repeated misconception is recorded yet."))),
          h("div.card.stack", h("div.eyebrow", "Students"), roster)
        ) : h("div.note", "No signed-in student progress is available yet.")
      );
    }

    function buildVaultTab(vaultStatus) {
      const importStatus = h("div.small.dim", { role: "status" });
      const fileIn = h("input", {
        type: "file",
        accept: "application/json",
        class: "hide",
        onchange: async () => {
          const f = fileIn.files && fileIn.files[0];
          if (!f) return;
          importStatus.textContent = "Importing private JSON backup…";
          try {
            const data = JSON.parse(await f.text());
            let kCount = 0, gCount = 0;
            if (Array.isArray(data.answer_keys) && data.answer_keys.length) {
              for (let i = 0; i < data.answer_keys.length; i += 40) {
                kCount += await PQCloud.upsertAnswerKeys(data.answer_keys.slice(i, i + 40));
              }
            }
            if (Array.isArray(data.grader_cases) && data.grader_cases.length) {
              for (let i = 0; i < data.grader_cases.length; i += 25) {
                gCount += await PQCloud.upsertGraderCases(data.grader_cases.slice(i, i + 25));
              }
            }
            importStatus.textContent = "Imported " + kCount + " answer keys and " + gCount + " grader cases.";
          } catch (err) {
            importStatus.textContent = "Import failed: " + ((err && err.message) || err);
          }
          fileIn.value = "";
        }
      });
      return h("div.card.stack",
        h("div.eyebrow", "Protected Answer Vault & Graders"),
        vaultStatus && vaultStatus.ok
          ? h("div.statgrid",
              h("div.statbox", h("b", PQ.fmtNum(vaultStatus.answer_keys_count || 0)), h("span", "Private answer keys")),
              h("div.statbox", h("b", PQ.fmtNum(vaultStatus.grader_cases_count || 0)), h("span", "Protected grader cases"))
            )
          : h("div.note.warn", "Vault status could not be loaded yet. Run the private Supabase migration SQL in your Supabase SQL Editor."),
        h("p.small.dim", "All reference solutions, quiz keys, bug line targets, decomposition orders, and hidden test expectations live exclusively inside Supabase behind teacher-only RLS and SECURITY DEFINER RPCs."),
        h("div.row",
          h("button.btn.plain.sm", { type: "button", onclick: () => load() }, "Refresh status"),
          h("button.btn.plain.sm", { type: "button", onclick: () => fileIn.click() }, "Import private JSON backup"),
          fileIn
        ),
        importStatus
      );
    }

    function paintTab() {
      cleanupHandles(true);
      if (!loaded) {
        tabPanel.replaceChildren(h("div.note", "Loading class progress & vault status…"));
        return;
      }
      if (activeTab === "pacing") {
        const box = h("div.stack");
        tabPanel.replaceChildren(box);
        const tabOpts = pendingTabOpts;
        pendingTabOpts = null;
        if (globalThis.PQTeacher && typeof PQTeacher.renderPacingGrades === "function") {
          pacingHandle = PQTeacher.renderPacingGrades(box, { ...(tabOpts || {}), onOpenTab: switchTeacherTab }) || null;
        } else {
          box.replaceChildren(h("div.note.warn", "Pacing & Grades view is loading or unavailable."));
        }
        return;
      }
      if (activeTab === "calendar") {
        const box = h("div.stack");
        tabPanel.replaceChildren(box);
        const tabOpts = pendingTabOpts;
        pendingTabOpts = null;
        if (globalThis.PQTeacher && typeof PQTeacher.renderCalendarPolicy === "function") {
          calendarHandle = PQTeacher.renderCalendarPolicy(box, { ...(tabOpts || {}), onOpenTab: switchTeacherTab }) || null;
        } else {
          box.replaceChildren(h("div.note.warn", "Calendar & Policy editor is loading or unavailable."));
        }
        return;
      }
      if (activeTab === "review") {
        const box = h("div.stack");
        tabPanel.replaceChildren(box);
        const tabOpts = pendingTabOpts;
        pendingTabOpts = null;
        if (globalThis.PQTeacher && typeof PQTeacher.renderReviewAccess === "function") {
          reviewHandle = PQTeacher.renderReviewAccess(box, { ...(tabOpts || {}), onOpenTab: switchTeacherTab }) || null;
        } else {
          box.replaceChildren(h("div.note.warn", "Review Access view is loading or unavailable."));
        }
        return;
      }
      if (activeTab === "projects") {
        const box = h("div.stack");
        tabPanel.replaceChildren(box);
        const tabOpts = pendingTabOpts;
        pendingTabOpts = null;
        if (globalThis.PQTeacher && typeof PQTeacher.renderProjectManager === "function") {
          projectsHandle = PQTeacher.renderProjectManager(box, { ...(tabOpts || {}), onOpenTab: switchTeacherTab }) || null;
        } else {
          box.replaceChildren(h("div.note.warn", "Project Manager view is loading or unavailable."));
        }
        return;
      }
      if (activeTab === "league") {
        const box = h("div.stack");
        tabPanel.replaceChildren(box);
        if (globalThis.PQTeacher && typeof PQTeacher.renderLeagueAnalytics === "function") {
          leagueHandle = PQTeacher.renderLeagueAnalytics(box) || null;
        } else {
          box.replaceChildren(h("div.note.warn", "Teacher League Analytics module is loading or unavailable."));
        }
        return;
      }
      if (activeTab === "access") {
        const box = h("div.stack");
        tabPanel.replaceChildren(box);
        if (globalThis.PQTeacher && typeof PQTeacher.renderClassManager === "function") {
          classMgrHandle = PQTeacher.renderClassManager(box);
        } else {
          box.replaceChildren(h("div.note.warn", "Class Access Manager module is unavailable."));
        }
        return;
      }
      if (activeTab === "curriculum") {
        const box = h("div.stack");
        tabPanel.replaceChildren(box);
        if (globalThis.PQTeacher && typeof PQTeacher.renderCurriculumDashboard === "function") {
          const allItems = globalThis.PQMastery && PQMastery.collectAllItems ? PQMastery.collectAllItems() : [];
          currDashHandle = PQTeacher.renderCurriculumDashboard(box, allItems, cachedRows);
        } else {
          box.replaceChildren(h("div.note.warn", "Curriculum Dashboard module is unavailable."));
        }
        return;
      }
      if (activeTab === "vault") {
        tabPanel.replaceChildren(buildVaultTab(cachedVault));
        return;
      }
      tabPanel.replaceChildren(buildProgressTab(cachedRows));
    }

    async function load() {
      loaded = false;
      host.replaceChildren(head, tabBar, tabPanel);
      paintTab();
      try {
        if (!globalThis.PQCloud || !PQCloud.getClassProgress || !PQ.isTeacher()) throw new Error("Teacher access required.");
        const [rows, vaultStatus] = await Promise.all([
          PQCloud.getClassProgress(),
          PQCloud.getVaultStatus ? PQCloud.getVaultStatus().catch(() => null) : Promise.resolve(null)
        ]);
        cachedRows = Array.isArray(rows) ? rows : [];
        cachedVault = vaultStatus;
        loaded = true;
        paintTab();
      } catch (e) {
        console.error(e);
        cleanupHandles(true);
        host.replaceChildren(head,
          h("div.note.bad", "Teacher data is locked. Verify your Supabase migration and teacher role assignment."),
          h("p.small.dim", "PyQuest fails closed whenever teacher authorization cannot be verified.")
        );
      }
    }

    let destroyed = false;
    host.replaceChildren(head, tabBar, tabPanel);
    paintTab();
    const loadTimer = setTimeout(() => { if (!destroyed) load(); }, 0);
    return {
      el: host,
      crumbs: [["Teacher"]],
      destroy: () => {
        destroyed = true;
        clearTimeout(loadTimer);
        cleanupHandles(false);
      }
    };
  });

  // ---------------------------------------------------------------- Class Battle (Dynamic Weeks + Seeded Deck)
  const roomName = (code) => "pq-battle-" + code.toLowerCase();
  async function getRoom() {
    try {
      const provider = globalThis.PYQUEST_ROOM_PROVIDER;
      if (provider) return typeof provider === "function" ? await provider() : provider;
      return null;
    } catch { return null; }
  }
  const battlePoolFor = (gameMode, weekNum) => {
    const matchWeek = (it) => !weekNum || (it.week || it.w || 1) === weekNum;
    if (gameMode === "bug-race") {
      return C.bugs.filter(matchWeek);
    }
    if (gameMode === "predict-first") {
      return C.bank.filter((q) => (q.kind === "predict" || q.kind === "exception" || q.kind === "trace") && q.code && matchWeek(q));
    }
    return [...C.bank, ...(C.explain || [])].filter((q) => Array.isArray(q.options) && q.options.length >= 2 && matchWeek(q));
  };

  PQ.route(/^class-battle$/, "teacher", () => {
    const code = Array.from({ length: 4 }, () => "ABCDEFGHJKLMNPQRSTUVWXYZ"[Math.floor(Math.random() * 24)]).join("");
    let gameMode = "class-battle"; // "class-battle" | "predict-first" | "bug-race"
    let world = 0, round = 0, item = null, open = false, revealed = false, room = null, live = null, offPeers = null, tp = null, closed = false;
    let cachedKey = null;
    const usedIds = [];
    const seed = (Math.random() * 1e6) | 0;
    const status = h("div.small.dim", { role: "status" }, "Connecting…");
    const stageEl = h("div.stagebig");
    const answered = h("div.num", { style: { fontSize: "22px" } });

    const wkTotal = weekCountOrDefault();
    const courseShort = PQ.getActiveCourseShortTitle();
    const modeDefs = [
      ["class-battle", "Class Battle"],
      ["predict-first", "Predict First"],
      ...((C.bugs || []).length ? [["bug-race", "Bug Hunt Race"]] : [])
    ];
    const modeLabel = () => (modeDefs.find((m) => m[0] === gameMode) || modeDefs[0])[1];

    const worldSel = h("select.input", { id: "cb-world", onchange: () => { world = +worldSel.value; } });
    function syncWorldOptions() {
      const all = battlePoolFor(gameMode, 0);
      worldSel.replaceChildren(
        h("option", { value: "0" }, "All " + wkTotal + " " + courseShort + " Weeks (" + all.length + " items)"),
        ...C.worlds.map((w) => {
          const count = battlePoolFor(gameMode, w.n).length;
          return h("option", { value: String(w.n), disabled: count === 0 }, "Week " + w.n + ": " + w.name + " (" + count + ")");
        })
      );
      worldSel.value = String(world);
    }
    syncWorldOptions();

    const modeSeg = h("div.seg", { role: "group", "aria-label": "Classroom game mode" }, modeDefs.map(([mk, lbl]) => h("button", {
      type: "button",
      class: mk === gameMode ? "on" : "",
      "aria-pressed": String(mk === gameMode),
      onclick: (e) => {
        gameMode = mk;
        [...modeSeg.children].forEach((b) => { const on = b === e.currentTarget; b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); });
        syncWorldOptions();
      }
    }, lbl)));

    const order = () => {
      if (!item || !Array.isArray(item.options)) return [];
      if (globalThis.PQDeck && typeof PQDeck.shuffleOptions === "function") {
        return PQDeck.shuffleOptions(item.options, item.id + ":" + round).map;
      }
      return C.rng(C.hash(item.id) + round * 101).shuffle(item.options.map((_, i) => i));
    };
    const answers = () => {
      if (!live) return [];
      return live.peers().filter((p) => !p.isMe && p.presence && p.presence.role === "player" && p.presence.round === round && typeof p.presence.ans === "number").map((p) => p.presence.ans);
    };
    const push = () => { if (live) live.presence({ role: "host", code, gameMode, round, qid: item ? item.id : null, open, seed }).catch(() => {}); };
    const paintCount = () => { if (item && open) { const n = answers().length; answered.textContent = live ? n + " answer" + (n === 1 ? "" : "s") + " in" : ""; } };

    const projBtn = () => (globalThis.PQTeacher && PQTeacher.Projector)
      ? h("button.btn.plain", { type: "button", onclick: () => PQTeacher.Projector.toggle(stageEl, { title: modeLabel() + " · Round " + (round || 1) }) }, PQTeacher.Projector.isActive() ? "Exit projector" : "Project view")
      : null;

    function renderQuestion(showAnswer) {
      if (tp) { tp.destroy(); tp = null; }
      revealed = showAnswer;
      const got = answers(), n = got.length;
      const explanation = (cachedKey && cachedKey.explanation) || "";

      if (gameMode === "bug-race") {
        const view = PQ.CodeView(item.code);
        const bugLines = Array.isArray(cachedKey && cachedKey.bug_lines) ? cachedKey.bug_lines : [];
        if (showAnswer && bugLines.length) {
          view.markMany(bugLines, "good", "✓ Faulty line");
        }
        const codeBox = h("div", { style: { width: "100%", display: "flex", justifyContent: "center" } }, view.el);
        const solBox = showAnswer && cachedKey && cachedKey.solution
          ? h("div.stack", { style: { width: "100%", textAlign: "left" } }, h("div.eyebrow", "Fixed code"), PQ.CodeView(cachedKey.solution).el)
          : null;
        stageEl.replaceChildren(...[
          h("div.eyebrow", "Bug Hunt Race · Round " + round + " · Week " + (item.week || item.w || 1) + (showAnswer ? " · answer revealed" : "")),
          h("h1", item.title || "Spot the faulty line!"),
          h("p", PQ.rich((item.story || "") + " Symptom: " + (item.symptom || "bug"))),
          codeBox,
          !showAnswer ? answered : null,
          showAnswer && bugLines.length ? h("h2", "Faulty line" + (bugLines.length > 1 ? "s" : "") + ": " + bugLines.join(", ")) : null,
          showAnswer && explanation ? h("div.note", { style: { textAlign: "left", width: "100%" } }, explanation) : null,
          solBox,
          h("div.row",
            showAnswer
              ? h("button.btn.plain", { type: "button", onclick: () => { open = true; push(); renderQuestion(false); } }, "Hide answer")
              : h("button.btn.big", { type: "button", onclick: reveal }, "Reveal faulty line"),
            showAnswer ? h("button.btn.big", { type: "button", onclick: next }, "Next bug") : null,
            projBtn()
          )
        ].filter(Boolean));
        paintCount();
        return;
      }

      const ord = order();
      const counts = item.options.map((_, oi) => got.filter((a) => a === oi).length);
      const ansText = cachedKey && (cachedKey.correct_option || cachedKey.answer);
      const correctIndex = ansText ? item.options.indexOf(ansText) : -1;

      const codeBox = item.code ? h("div", { style: { width: "100%", display: "flex", justifyContent: "center" } }, PQ.CodeView(item.code).el) : null;
      const runOutHost = h("div", { style: { width: "100%", textAlign: "left" } });
      const traceHost = h("div", { style: { width: "100%", textAlign: "left" } });
      let traceOpen = false;

      const runLiveBtn = showAnswer && item.code ? h("button.btn.blue", {
        type: "button",
        onclick: async () => {
          runOutHost.replaceChildren(h("div.small.dim", "Running live in Python 3.12…"));
          try {
            const demo = item.demo;
            const runCode = demo ? (demo.pre || "") + item.code + (item.code.endsWith("\n") ? "" : "\n") + (demo.post || "") : item.code;
            const r = await Py.run({ code: runCode, stdin: item.stdin, files: item.files, plots: true });
            const outTxt = r.error ? (r.error.type + ": " + r.error.msg) : ((r.stdout || r.shown || "").replace(/\n$/, "") || "(nothing printed)");
            runOutHost.replaceChildren(h("div.card.stack", h("div.eyebrow", "Live Python Output"), h("pre.console", r.error ? h("span.err", outTxt) : outTxt)));
          } catch (e) {
            runOutHost.replaceChildren(h("div.note.warn", "Python run unavailable: " + e.message));
          }
        }
      }, "Run Live in Python") : null;

      const traceBtn = showAnswer && item.code ? h("button.btn.plain", {
        type: "button",
        onclick: async () => {
          if (traceOpen) {
            traceOpen = false;
            if (tp) { tp.destroy(); tp = null; }
            traceHost.textContent = "";
            if (codeBox) codeBox.classList.remove("hide");
            traceBtn.textContent = "Step through trace";
            return;
          }
          traceBtn.disabled = true;
          traceBtn.textContent = "Tracing…";
          try {
            const demo = item.demo;
            const traceCode = demo ? (demo.pre || "") + item.code + (item.code.endsWith("\n") ? "" : "\n") + (demo.post || "") : item.code;
            const r = await Py.run({ code: traceCode, stdin: item.stdin, files: item.files, trace: true });
            tp = PQ.TracePlayer({ code: traceCode, steps: r.steps || [], err: r.error, truncated: r.truncated });
            traceHost.replaceChildren(tp.el);
            if (codeBox) codeBox.classList.add("hide");
            traceOpen = true;
            traceBtn.textContent = "Hide trace";
          } catch (e) {
            traceHost.replaceChildren(h("div.note.warn", "Trace unavailable: " + e.message));
            traceBtn.textContent = "Step through trace";
          }
          traceBtn.disabled = false;
        }
      }, "Step through trace") : null;

      stageEl.replaceChildren(...[
        h("div.eyebrow", modeLabel() + " · Round " + round + " · Week " + (item.week || item.w || 1) + (showAnswer ? " · answer revealed" : "")),
        h("h1", PQ.rich(item.q || (item.kind === "predict" ? "What does this program print?" : "What happens when this runs?"))),
        codeBox,
        runOutHost,
        traceHost,
        h("div.opts", ord.map((oi, k) => h("div.opt" + (showAnswer && oi === correctIndex ? ".right" : ""),
          h("kbd", "ABCD"[k]),
          h("span.grow", item.options[oi]),
          showAnswer && oi === correctIndex ? h("span.opt-mark", "✓ Correct") : null,
          showAnswer && live ? h("b.num", n ? Math.round((counts[oi] / n) * 100) + "%" : "0%") : null
        ))),
        !showAnswer ? answered : null,
        showAnswer && live && n && correctIndex >= 0 ? h("h2", "Correct: " + Math.round((counts[correctIndex] / n) * 100) + "% of " + n) : null,
        showAnswer && explanation ? h("div.note", { style: { textAlign: "left", width: "100%" } }, explanation) : null,
        h("div.row",
          showAnswer
            ? h("button.btn.plain", { type: "button", onclick: () => { open = true; push(); renderQuestion(false); } }, "Hide answer")
            : h("button.btn.big", { type: "button", onclick: reveal }, "Reveal answer"),
          runLiveBtn,
          traceBtn,
          showAnswer ? h("button.btn.big", { type: "button", onclick: next }, "Next question") : null,
          projBtn()
        )
      ].filter(Boolean));
      paintCount();
    }

    function next() {
      if (tp) { tp.destroy(); tp = null; }
      const pool = battlePoolFor(gameMode, world);
      if (!pool.length) {
        stageEl.replaceChildren(h("div.note.warn", "No items available for this selection. Choose another mode or week."), h("div.row", modeSeg, worldSel, h("button.btn", { type: "button", onclick: next }, "Start")));
        return;
      }
      if (usedIds.length >= pool.length) usedIds.length = 0;
      const drawn = globalThis.PQDeck && typeof PQDeck.draw === "function"
        ? PQDeck.draw(pool, { bucket: "class-battle:" + gameMode + ":" + world, count: 1, seed: seed + ":" + round, excludeIds: usedIds, record: false })
        : [C.rng(seed + round * 977).pick(pool)];
      item = (drawn && drawn[0]) || pool[0];
      usedIds.push(item.id);
      cachedKey = null;
      round++; open = true;
      push();
      renderQuestion(false);
    }

    async function reveal() {
      open = false; push();
      try {
        if (!cachedKey && globalThis.PQCloud && PQCloud.getTeacherAnswerKey) {
          cachedKey = await PQCloud.getTeacherAnswerKey(item.id);
        }
      } catch (e) {
        stageEl.append(h("div.note.bad", "Could not fetch private answer key: " + ((e && e.message) || e)));
        return;
      }
      renderQuestion(true);
    }

    (async () => {
      const r = await getRoom();
      if (closed) return;
      if (!r || !r.join) { status.textContent = "Projector mode: run the game with a show of hands or click Project view."; return; }
      try {
        room = r; live = await r.join(roomName(code));
        if (closed) { live.leave(); return; }
        offPeers = live.onPeers(() => paintCount());
        status.textContent = "Live. Students open Puzzle Lab → Join a class battle and enter the code.";
        push();
      } catch { status.textContent = "Live answers are not available here, so this runs in projector mode."; }
    })();

    stageEl.append(
      h("div.eyebrow", "Join code"),
      h("div.bigcode", code),
      status,
      h("div.stack", { style: { alignItems: "center" } }, h("div.eyebrow", "Classroom game mode"), modeSeg),
      h("label.field", { for: "cb-world", style: { textAlign: "left" } }, "Questions from (Weeks 1–" + wkTotal + ")", worldSel),
      h("div.row", h("button.btn.big", { type: "button", onclick: next }, "Start round 1"), projBtn())
    );
    return {
      el: h("div.stack", stageEl),
      crumbs: [["Teacher", "teacher"], ["Class battle"]],
      destroy: () => { closed = true; if (tp) tp.destroy(); if (offPeers) offPeers(); if (live) live.leave().catch(() => {}); }
    };
  });

  PQ.route(/^class-join$/, "lab", () => {
    const inp = h("input.input.mono", { id: "cj-code", maxlength: "4", autocomplete: "off", style: { textTransform: "uppercase", fontSize: "28px", width: "8ch", letterSpacing: "0.2em" }, "aria-label": "Join code" });
    const box = h("div.stack");
    let live = null, off = null, closed = false, shown = null, quiz = null;
    const join = async (e) => {
      e.preventDefault();
      const code = inp.value.trim().toUpperCase();
      if (!/^[A-Z]{4}$/.test(code)) { box.replaceChildren(h("div.note.warn", "The code has four letters.")); return; }
      const r = await getRoom();
      if (!r || !r.join) { box.replaceChildren(h("div.note.warn", "Live room joining is not configured on this site. Answer along with the projected question for now.")); return; }
      try { live = await r.join(roomName(code)); } catch { box.replaceChildren(h("div.note.bad", "Could not join. Check the code with your teacher.")); return; }
      if (closed) { live.leave(); return; }
      box.replaceChildren(h("div.note", "Joined. Waiting for the teacher's question…"));
      live.presence({ role: "player", round: 0, ans: null }).catch(() => {});
      off = live.onPeers(({ peers }) => {
        const host = peers.find((p) => !p.isMe && p.presence && p.presence.role === "host" && p.presence.code === code);
        if (!host) return;
        const { round, qid, open, gameMode } = host.presence;
        const key = round + ":" + qid;
        if (gameMode === "bug-race") {
          const bug = typeof qid === "string" && St.bugById[qid];
          if (!bug) return;
          if (shown !== key) {
            shown = key;
            if (quiz) { quiz.destroy(); quiz = null; }
            const msg = h("div.stack");
            let picked = false;
            const view = PQ.CodeView(bug.code, {
              label: "Buggy program lines",
              onPick: async (line) => {
                if (picked) return;
                picked = true;
                live.presence({ role: "player", round, ans: line }).catch(() => {});
                view.mark(line, "selected", "Locked in");
                msg.replaceChildren(h("div.note", "Line " + line + " locked in. Watch the projector."));
              }
            });
            box.replaceChildren(h("div.eyebrow", "Bug Hunt Race · Round " + round), h("h3", bug.title), h("p.small", PQ.rich(bug.story + " Symptom: " + bug.symptom)), view.el, msg);
          }
          return;
        }
        const item = typeof qid === "string" && St.bankById[qid];
        if (!item) return;
        if (shown !== key) {
          shown = key;
          if (quiz) quiz.destroy();
          St.beginAttempt("battle:" + code + ":" + round, "class_battle", String(round)).catch(() => {});
          quiz = PQ.Quiz({
            item, seed: round, reveal: false, mode: "class-battle", disableNextActions: true,
            onAnswer: async ({ choice, correct, misconception, demo }) => {
              live.presence({ role: "player", round, ans: choice }).catch(() => {});
              if (!demo && !PQ.isTeacherDemo()) {
                St.skill(item.skills, correct ? 1 : 0);
                if (!correct && misconception) St.mis(misconception);
                St.recordLearningOutcome(item, { solved: correct, attempts: 1, misconception });
                await St.claimReward({
                  activityId: "battle:" + code + ":" + round,
                  activityFamily: "class_battle",
                  rewardType: "class_battle_round",
                  week: item.week || item.w || 1,
                  topic: item.topicId,
                  mode: "class-battle",
                  difficulty: item.diff || 1,
                  metadata: { correct, code, round }
                });
              }
              quiz.el.append(h("div.note", "Answer locked in. Watch the projector."));
            }
          });
          box.replaceChildren(h("div.eyebrow", "Round " + round), quiz.el);
        }
        if (!open && quiz && !quiz._revealed) { quiz._revealed = true; quiz.el.append(h("div.note", "The teacher has revealed the answer on the projector.")); }
      });
    };
    return {
      el: h("div.bench.one", h("div.stack", h("div.eyebrow", "Puzzle Lab"), h("h1", "Join a class battle"), h("p", "Enter the four-letter code on your teacher's screen."),
        h("form.row", { onsubmit: join }, inp, h("button.btn", { type: "submit" }, "Join")), box)),
      crumbs: [["Puzzle Lab", "lab"], ["Class battle"]],
      destroy: () => { closed = true; if (off) off(); if (quiz) quiz.destroy(); if (live) live.leave().catch(() => {}); }
    };
  });
})();
// Course pack hydration & idempotent multi-course boot.
// Invoked by platform-shell.js ONLY after server-verified access and dynamic pack load.
// Preserves the already-warm Pyodide Web Worker across CP1 <-> CP2 <-> DSA switches.
(() => {
  const cloneData = (val) => {
    if (val === null || typeof val !== "object") return val;
    if (Array.isArray(val)) return val.map(cloneData);
    const out = {};
    for (const k of Object.keys(val)) out[k] = cloneData(val[k]);
    return out;
  };

  function appendUnique(target, list) {
    if (!Array.isArray(target) || !Array.isArray(list)) return;
    const seen = new Set(target.map((x) => x && x.id).filter(Boolean));
    for (const item of list) {
      if (!item || typeof item !== "object" || !item.id || seen.has(item.id)) continue;
      seen.add(item.id);
      target.push(item);
    }
  }

  function buildWorldFromWeek(wd, idx, pack) {
    const wk = Number(wd.week || wd.n || (idx + 1)) || (idx + 1);
    const wid = wd.worldId || wd.id || ("w" + wk);
    const tid = wd.topicId || ("w" + String(wk).padStart(2, "0") + "_topic");
    const missions = Array.isArray(wd.missions)
      ? wd.missions.map((m) => PQ.normalizeItem(cloneData(m), pack))
      : [];
    return {
      id: wid,
      n: wk,
      week: wk,
      topicId: tid,
      name: wd.name || wd.worldName || wd.shortTitle || wd.title || ("Week " + wk),
      topic: wd.title || wd.topic || wd.shortTitle || ("Week " + wk),
      shortTitle: wd.shortTitle || wd.name || wd.title || ("Week " + wk),
      engineeringFocus: wd.engineeringFocus || "",
      outcomes: Array.isArray(wd.outcomes) ? wd.outcomes.slice() : [],
      sprite: wd.sprite || "house",
      boss: wd.boss || null,
      intro: wd.intro || "",
      prereqs: Array.isArray(wd.prereqs) ? wd.prereqs.slice() : [],
      skills: Array.isArray(wd.skills) ? wd.skills.slice() : [],
      status: wd.status || (pack && pack.status) || "ready",
      missions
    };
  }

  function projectUnifiedItems(pack) {
    const rawItems = Array.isArray(pack && pack.items) ? pack.items : [];
    const normalizedAll = [];
    const existingIds = new Set();
    const collectExisting = (arr) => {
      for (const it of arr || []) if (it && it.id) existingIds.add(it.id);
    };
    collectExisting(PQC.bank);
    collectExisting(PQC.bugs);
    collectExisting(PQC.codeBank);
    collectExisting(PQC.decompose);
    collectExisting(PQC.parsons);
    collectExisting(PQC.botLevels);
    collectExisting(PQC.explain);
    collectExisting(PQC.bugbot);
    collectExisting(PQC.professor);
    collectExisting(PQC.golf);
    collectExisting(PQC.rooms);
    for (const w of PQC.worlds || []) collectExisting(w.missions);

    for (const raw of rawItems) {
      if (!raw || typeof raw !== "object" || !raw.id) continue;
      const item = PQ.normalizeItem(cloneData(raw), pack);
      normalizedAll.push(item);

      if (!existingIds.has(item.id)) {
        existingIds.add(item.id);
        const fam = String(item.activity_family || item.family || "");
        const typ = String(item.activity_type || item.kind || item.type || "code");
        const itemPartLow = String(item.part || "").trim().toLowerCase();
        if (typ === "checkpoint" || fam === "checkpoint" || itemPartLow === "checkpoint") {
          if (!Array.isArray(PQC.checkpoints)) PQC.checkpoints = [];
          PQC.checkpoints.push(item);
        } else if (fam === "bugbot") PQC.bugbot.push(item);
        else if (fam === "professor") PQC.professor.push(item);
        else if (fam === "golf") PQC.golf.push(item);
        else if (fam === "escape") PQC.rooms.push(item);
        else if (typ === "bug" || fam === "bug") PQC.bugs.push(item);
        else if (typ === "bot" || fam === "codebots") PQC.botLevels.push(item);
        else if (typ === "decompose" || fam === "decompose") PQC.decompose.push(item);
        else if (typ === "parsons" || fam === "parsons") PQC.parsons.push(item);
        else if (typ === "explain" || fam === "explain") PQC.explain.push(item);
        else if (typ === "trace_structure") {
          item.type = "trace_structure";
          PQC.codeBank.push(item);
        } else if ((typ === "predict" || typ === "exception" || typ === "detective" || typ === "concept" || typ === "quiz" || typ === "trace") && Array.isArray(item.options)) {
          PQC.bank.push(item);
        } else {
          if (!item.type) item.type = (typ === "write_tests" || typ === "refactor" || typ === "build_structure" || typ === "measure_ops") ? typ : "code";
          PQC.codeBank.push(item);
        }

        // Attach campaign & core items to their matching world if not already listed (never checkpoints)
        if (itemPartLow === "campaign" || itemPartLow === "core") {
          const w = (PQC.worlds || []).find((x) => x.n === item.week);
          if (w && Array.isArray(w.missions) && !w.missions.some((m) => m && (m.id === item.id || m.item === item.id || m.bug === item.id || m.level === item.id || m.decompose === item.id))) {
            if (typ === "bug") w.missions.push({ id: item.id, type: "bug", bug: item.id, week: item.week, w: item.week, topicId: item.topicId });
            else if (typ === "bot") w.missions.push({ id: item.id, type: "bot", level: item.id, week: item.week, w: item.week, topicId: item.topicId });
            else if (typ === "decompose") w.missions.push({ id: item.id, type: "decompose", decompose: item.id, week: item.week, w: item.week, topicId: item.topicId, title: item.title, diff: item.diff, skills: item.skills });
            else if (typ === "trace_structure") {
              w.missions.push({ ...item, type: "trace_structure" });
            } else if ((typ === "predict" || typ === "exception" || typ === "detective" || typ === "concept" || typ === "quiz" || typ === "trace") && Array.isArray(item.options)) {
              w.missions.push({ id: item.id, type: "quiz", item: item.id, week: item.week, w: item.week, topicId: item.topicId, title: item.title, story: item.story || item.prompt });
            } else {
              const mType = (typ === "parsons" || typ === "write_tests" || typ === "refactor" || typ === "build_structure" || typ === "measure_ops") ? typ : "code";
              w.missions.push({ ...item, type: mType });
            }
          }
        }
      }
    }

    PQC.items = normalizedAll;
  }

  PQ.hydrateFromPack = function hydrateFromPack(pack, opts = {}) {
    const prevPack = PQ._activePack || null;
    const platformAlreadySwitched = !!(globalThis.PQPlatform && typeof PQPlatform.getActivePack === "function" && PQPlatform.getActivePack() === pack);
    if (prevPack && prevPack !== pack && !opts.skipDeactivate && !platformAlreadySwitched && prevPack.hooks && typeof prevPack.hooks.onDeactivate === "function") {
      try { prevPack.hooks.onDeactivate(PQ, prevPack); } catch (e) { console.error("pack.hooks.onDeactivate failed:", e); }
    }

    // 1. Reset all course-specific catalogs & pack routes cleanly
    PQC._resetToDefaults();
    PQ.clearPackRoutes();
    PQ._pendingFinalPrep = null;
    PQ._activePack = pack || null;
    PQC.activePack = pack || null;

    if (!pack || typeof pack !== "object") {
      if (PQ.State && typeof PQ.State.rebuildLookups === "function") PQ.State.rebuildLookups();
      return PQC;
    }

    // 2. Apply course accent & root metadata
    const idMeta = pack.identity || {};
    if (typeof document !== "undefined" && document.documentElement) {
      if (idMeta.accentHex) document.documentElement.style.setProperty("--pq-course-accent", idMeta.accentHex);
      else document.documentElement.style.removeProperty("--pq-course-accent");
      document.documentElement.dataset.pqCourse = pack.course_id || "";
    }

    // 3. Populate base catalogs from pack manifest
    if (Array.isArray(pack.skills)) PQC.skills = cloneData(pack.skills);
    if (pack.misconceptions && typeof pack.misconceptions === "object") PQC.mis = cloneData(pack.misconceptions);
    else if (pack.mis && typeof pack.mis === "object") PQC.mis = cloneData(pack.mis);

    const modes = pack.modes || {};
    if (modes.botApi && typeof modes.botApi === "object") PQC.botApi = cloneData(modes.botApi);
    if (Array.isArray(modes.botLevels)) PQC.botLevels = cloneData(modes.botLevels).map((x) => PQ.normalizeItem(x, pack));
    if (Array.isArray(modes.duelCats)) PQC.duelCats = cloneData(modes.duelCats);
    if (Array.isArray(modes.duelTiers) && modes.duelTiers.length) PQC.duelTiers = cloneData(modes.duelTiers);
    if (Array.isArray(modes.templates)) PQC.templates = cloneData(modes.templates);
    if (Array.isArray(modes.arenaBots)) PQC.arenaBots = cloneData(modes.arenaBots);
    if (Array.isArray(modes.bugbot)) PQC.bugbot = cloneData(modes.bugbot);
    if (Array.isArray(modes.professor)) PQC.professor = cloneData(modes.professor);
    if (Array.isArray(modes.parsons)) PQC.parsons = cloneData(modes.parsons).map((x) => PQ.normalizeItem(x, pack));
    if (Array.isArray(modes.golf)) PQC.golf = cloneData(modes.golf);
    if (Array.isArray(modes.rooms)) PQC.rooms = cloneData(modes.rooms);
    if (Array.isArray(modes.bosses)) PQC.bosses = cloneData(modes.bosses);
    if (modes.bossRules && typeof modes.bossRules === "object") {
      PQC.bossRules = { ...PQC_DEFAULT_BOSS_RULES, ...cloneData(modes.bossRules) };
    }
    if (Array.isArray(modes.badges)) PQC.badges = cloneData(modes.badges);
    if (Array.isArray(modes.skins) && modes.skins.length) PQC.skins = cloneData(modes.skins);
    if (modes.pre && typeof modes.pre === "object") PQC.pre = cloneData(modes.pre);
    else if (modes.preExamples && typeof modes.preExamples === "object") PQC.pre = { examples: cloneData(modes.preExamples) };
    if (modes.quizAliases && typeof modes.quizAliases === "object") PQC.quizAliases = cloneData(modes.quizAliases);
    if (Array.isArray(modes.bank)) PQC.bank = cloneData(modes.bank).map((x) => PQ.normalizeItem(x, pack));
    if (Array.isArray(modes.bugs)) PQC.bugs = cloneData(modes.bugs).map((x) => PQ.normalizeItem(x, pack));
    if (Array.isArray(modes.decompose)) PQC.decompose = cloneData(modes.decompose).map((x) => PQ.normalizeItem(x, pack));
    if (Array.isArray(modes.codeBank)) PQC.codeBank = cloneData(modes.codeBank).map((x) => PQ.normalizeItem(x, pack));
    if (Array.isArray(modes.explain)) PQC.explain = cloneData(modes.explain).map((x) => PQ.normalizeItem(x, pack));

    if (Array.isArray(idMeta.sandboxExamples) && idMeta.sandboxExamples.length) {
      PQC.sandboxExamples = cloneData(idMeta.sandboxExamples);
    }

    if (Array.isArray(pack.weeks) && pack.weeks.length) {
      PQC.worlds = pack.weeks.map((wd, idx) => buildWorldFromWeek(wd, idx, pack));
    }

    // 4. Optional pack-specific custom hydration hook (e.g. CP1 legacy catalog + expansion merge)
    if (pack.hooks && typeof pack.hooks.hydrate === "function") {
      try {
        pack.hooks.hydrate(pack, PQC);
      } catch (e) {
        console.error("pack.hooks.hydrate failed:", e);
      }
    }

    // Ensure safe defaults and convenience mirrors after hooks.hydrate
    if (!PQC.bossRules || typeof PQC.bossRules.solve !== "number") {
      PQC.bossRules = { ...PQC_DEFAULT_BOSS_RULES, ...(PQC.bossRules || {}) };
    }
    if (!Array.isArray(PQC.skins) || !PQC.skins.length) {
      PQC.skins = PQC_DEFAULT_SKINS.map((x) => ({ ...x }));
    }
    if (!Array.isArray(PQC.duelTiers) || !PQC.duelTiers.length) {
      PQC.duelTiers = PQC_DEFAULT_DUEL_TIERS.map((x) => ({ ...x }));
    }
    if (PQC.QUIZ_ALIAS_MAP && typeof PQC.QUIZ_ALIAS_MAP === "object") {
      PQC.quizAliases = { ...PQC.QUIZ_ALIAS_MAP, ...(PQC.quizAliases || {}) };
    }
    if ((!PQC.sandboxExamples || !PQC.sandboxExamples.length) && Array.isArray(PQC.TEACHER_SANDBOX_EXAMPLES) && PQC.TEACHER_SANDBOX_EXAMPLES.length) {
      PQC.sandboxExamples = cloneData(PQC.TEACHER_SANDBOX_EXAMPLES);
    }
    if (!PQC.getWeekCatalog) PQC.getWeekCatalog = PQC._defaultGetWeekCatalog;

    // 5. Project unified schema items (deduplicated against hooks.hydrate collections)
    PQC.diagnostic = pack.diagnostic ? cloneData(pack.diagnostic) : null;
    if (Array.isArray(pack.projects) && pack.projects.length) {
      PQC.projects = cloneData(pack.projects);
    }
    if (pack.inClassSchedule) {
      PQC.inClassSchedule = typeof pack.inClassSchedule === "string"
        ? pack.inClassSchedule
        : cloneData(pack.inClassSchedule);
    }
    projectUnifiedItems(pack);

    // 6. Load Learning Coach pack lessons
    const coachData = (modes && modes.coach) || pack.coach || null;
    PQC.coach = coachData;
    if (globalThis.PQCoach && typeof PQCoach.loadPack === "function") {
      try { PQCoach.loadPack(coachData, pack); } catch (e) { console.error("PQCoach.loadPack failed:", e); }
    }

    // 7. Register pack-scoped routes (cleared on every course switch)
    if (pack.hooks && typeof pack.hooks.registerRoutes === "function") {
      try {
        pack.hooks.registerRoutes((re, section, fn) => PQ.packRoute(re, section, fn), PQ, pack);
      } catch (e) {
        console.error("pack.hooks.registerRoutes failed:", e);
      }
    }
    // Auto-wire generic capstone route if pack declares modes.capstone.route without custom route registration
    if (modes.capstone && modes.capstone.route) {
      const capRoute = String(modes.capstone.route).replace(/^#/, "");
      const alreadyRegistered = PQ.packRoutes.some((r) => r.re && r.re.test(capRoute));
      if (!alreadyRegistered) {
        const escaped = capRoute.replace(/[.*+?^$()|[\]\\]/g, "\\$&");
        PQ.packRoute(new RegExp("^" + escaped + "$"), capRoute, () => {
          const h = PQ.h;
          const cap = modes.capstone;
          if (!globalThis.PQFinalExam || (typeof PQFinalExam.renderCapstoneProject !== "function" && typeof PQFinalExam.renderSensorProject !== "function")) {
            return { el: h("div.note.warn", (cap.title || "Capstone Project") + " module is not loaded."), crumbs: [[cap.title || "Capstone"]] };
          }
          const allItems = globalThis.PQMastery && PQMastery.collectAllItems ? PQMastery.collectAllItems() : (PQC.items || []);
          const ctx = { allItems, state: PQ.State.s, capstone: cap };
          const proj = typeof PQFinalExam.renderCapstoneProject === "function"
            ? PQFinalExam.renderCapstoneProject(ctx)
            : PQFinalExam.renderSensorProject(ctx);
          return { el: proj.el, destroy: proj.destroy, crumbs: proj.crumbs || [[cap.title || "Capstone"]] };
        });
      }
    }

    // 8. Rebuild lookups and dynamic badge predicates (including pack.hooks.badgePredicates)
    if (PQ.State && typeof PQ.State.rebuildLookups === "function") {
      PQ.State.rebuildLookups();
    }

    PQ.emit("pack-hydrated", { courseId: pack.course_id || null, pack });
    return PQC;
  };

  let pqBooted = false;
  let pqShellMount = null;
  let pqHashBound = false;
  let pqActiveCourseId = null;

  globalThis.PQBootCourse = function PQBootCourse(opts = {}) {
    const mountEl = (opts && opts.mountEl) || document.getElementById("pq-app-root") || document.getElementById("app");
    const pack = (opts && opts.pack) || PQ.getActivePack();
    const nextCourseId = (pack && pack.course_id) ? String(pack.course_id).toLowerCase() : PQ.getActiveCourseId();
    const courseChanged = pqBooted && (nextCourseId !== pqActiveCourseId || (pack && pack !== PQ._activePack));

    // Flush outgoing course state BEFORE switching course-scoped storage keys
    if (courseChanged && PQ.State && typeof PQ.State.persistNow === "function") {
      PQ.State.persistNow();
    }

    if (pack && (!pqBooted || courseChanged || (opts && opts.forceHydrate))) {
      PQ.hydrateFromPack(pack);
    } else if (!pqBooted) {
      if (globalThis.PQC && typeof PQC.mergeExpandedBanks === "function") {
        PQC.mergeExpandedBanks();
      }
      PQ.State.rebuildLookups();
    }

    if (!pqBooted) {
      PQ.State.boot();
      pqBooted = true;
    } else if (courseChanged || (opts && opts.reloadState)) {
      PQ.State.resetInMemory();
      PQ.State.boot();
    }

    pqActiveCourseId = nextCourseId;

    if (mountEl && (pqShellMount !== mountEl || !mountEl.querySelector(".shell") || courseChanged || (opts && opts.rebuildShell))) {
      PQ.buildShell(mountEl);
      pqShellMount = mountEl;
    }

    if (!pqHashBound) {
      window.addEventListener("hashchange", PQ.render);
      pqHashBound = true;
    }

    if (opts && opts.returnHash !== undefined && opts.returnHash !== null) {
      const cleanHash = String(opts.returnHash).replace(/^#/, "").trim();
      if (cleanHash && (PQ.isTeacher() || (cleanHash !== "teacher" && cleanHash !== "class-battle"))) {
        if (location.hash !== "#" + cleanHash) {
          try { history.replaceState(null, "", "#" + cleanHash); } catch { location.hash = cleanHash; }
        }
      }
    } else if (courseChanged) {
      const curHash = decodeURIComponent(location.hash.slice(1)) || "home";
      const keepHashes = new Set(["home", "teacher", "profile", "sandbox"]);
      if (!keepHashes.has(curHash)) {
        const navRoutes = new Set(PQ.getActiveNavigation().filter(Boolean).map((n) => n.route));
        if (!navRoutes.has(curHash)) {
          try { history.replaceState(null, "", "#home"); } catch { location.hash = "home"; }
        }
      }
    }

    if (globalThis.PQCloud && typeof PQCloud.attachApp === "function") {
      PQCloud.attachApp();
    } else if (globalThis.PQCloud && typeof PQCloud.mountUi === "function") {
      PQCloud.mountUi();
    }

    PQ.render();
    // Keep the warm Pyodide Web Worker alive across course switches (Py.ensure is idempotent)
    PQ.Py.warm();

    try {
      if (!PQ.isReviewMode() && globalThis.PQHelp && typeof PQHelp.shouldAutoShowOnboarding === "function" && PQHelp.shouldAutoShowOnboarding(PQ.State.s)) {
        PQHelp.openOnboarding({
          onFinish: (rec) => {
            try {
              if (!rec || rec.skipped || rec.googleSignIn) return;
              const recBtn = document.querySelector(".pq-rec-card .btn, .today .btn");
              if (recBtn) {
                recBtn.classList.add("pq-rec-highlight");
                setTimeout(() => recBtn.classList.remove("pq-rec-highlight"), 2400);
                if (document.activeElement === document.body && typeof recBtn.focus === "function") {
                  recBtn.focus({ preventScroll: true });
                }
              }
            } catch {}
          }
        });
      }
    } catch (err) {
      console.error("Onboarding launch skipped:", err);
    }

    // Live Top 3 Explorer League spotlight for authenticated Google students
    try {
      if (globalThis.PQHelp && typeof PQHelp.maybeShowTop3Spotlight === "function") {
        if (typeof PQHelp.startTop3AutoCheck === "function") PQHelp.startTop3AutoCheck();
        if (!PQ._top3Bound) {
          PQ._top3Bound = true;
          const trySpotlight = () => {
            try {
              if (globalThis.PQHelp && typeof PQHelp.maybeShowTop3Spotlight === "function") {
                PQHelp.maybeShowTop3Spotlight();
              }
            } catch {}
          };
          PQ.on("class-status", () => setTimeout(trySpotlight, 450));
          PQ.on("auth-role", () => setTimeout(trySpotlight, 550));
          window.addEventListener("hashchange", () => setTimeout(trySpotlight, 250));
        }
        setTimeout(() => {
          try {
            if (globalThis.PQHelp && typeof PQHelp.maybeShowTop3Spotlight === "function") {
              PQHelp.maybeShowTop3Spotlight();
            }
          } catch {}
        }, 700);
      }
    } catch (err) {
      console.error("Top 3 spotlight init skipped:", err);
    }

    return PQ;
  };

  // Compatibility alias for callers using legacy PQBootApp()
  globalThis.PQBootApp = function PQBootApp(opts = {}) {
    return globalThis.PQBootCourse(opts);
  };
})();
