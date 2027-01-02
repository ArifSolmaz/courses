// PyQuest Arena — Step 7 Term Project Lab Student Workspace Engine
// Loaded lazily ONLY after server-verified access via platform-shell.js (`ENGINE_SCRIPTS`).
// Exports frozen, non-writable `window.PQProjectLab`.
// PUBLIC REPOSITORY FILE: ZERO answers, reference solutions, expected variant outputs, or fault details.
(() => {
  "use strict";

  const DEMO_RUBRIC = Object.freeze({
    0: "Not ready / cannot explain",
    1: "Works, weak explanation",
    2: "Works & explains clearly"
  });

  const LIVE_CHANGE_LABELS = Object.freeze({
    yes: { label: "Yes", tone: "ok" },
    partly: { label: "Partly", tone: "warn" },
    no: { label: "No", tone: "bad" }
  });

  const FALLBACK_SCHEDULES = Object.freeze({
    cp2: Object.freeze({
      hoursLabel: "5 h / week",
      text: "About 2 h lecture · 1.5 h PyQuest · 1.5 h project with random demos. Midterm week & Week 14: presentations for everyone."
    }),
    dsa: Object.freeze({
      hoursLabel: "3 h / week",
      text: "1 h lecture · 1 h PyQuest · 1 h project with random demos. Midterm week & Week 14: about 2 h of presentations for everyone."
    })
  });

  function getCatalog(courseId, pack) {
    const cid = String(courseId || (pack && pack.course_id) || "").toLowerCase();
    if (pack && Array.isArray(pack.projects) && pack.projects.length) {
      return pack.projects.slice();
    }
    if (cid === "cp2" && Array.isArray(globalThis.PQ_CP2_PROJECTS)) {
      return globalThis.PQ_CP2_PROJECTS.slice();
    }
    if (cid === "dsa" && Array.isArray(globalThis.PQ_DSA_PROJECTS)) {
      return globalThis.PQ_DSA_PROJECTS.slice();
    }
    if (globalThis.PQC && Array.isArray(PQC.projects) && PQC.projects.length) {
      return PQC.projects.slice();
    }
    return [];
  }

  function findCatalogProject(catalog, slug) {
    if (!slug || !Array.isArray(catalog)) return null;
    const target = String(slug).trim().toLowerCase();
    return catalog.find((p) => p && String(p.slug || p.project_slug || "").toLowerCase() === target) || null;
  }

  function resolveProjectSpecUrl(project, cid) {
    const slug = project && (project.slug || project.project_slug);
    const course = String((project && project.course_id) || cid || "").toLowerCase();
    if (slug && (course === "cp2" || course === "dsa") && globalThis.PQPlatform && typeof PQPlatform.getPlatformRoot === "function") {
      try {
        return new URL("../spring/" + course + "/projects/" + slug + ".html", PQPlatform.getPlatformRoot()).href;
      } catch {}
    }
    return (project && project.websiteUrl) || "#";
  }

  function getScheduleInfo(cid, pack) {
    if (globalThis.PQPlatform && typeof PQPlatform.getInClassSchedule === "function") {
      const info = PQPlatform.getInClassSchedule(cid);
      if (info && info.text) return info;
    }
    const base = FALLBACK_SCHEDULES[cid] || null;
    if (pack && typeof pack.inClassSchedule === "string" && pack.inClassSchedule.trim()) {
      return {
        hoursLabel: base ? base.hoursLabel : "In class",
        text: base ? base.text : pack.inClassSchedule.trim()
      };
    }
    return base;
  }

  function formatDateShort(isoOrDate) {
    if (!isoOrDate) return "";
    if (globalThis.PQPacing && typeof PQPacing.formatDateShort === "function") {
      try {
        const s = PQPacing.formatDateShort(isoOrDate);
        if (s) return s;
      } catch {}
    }
    const d = new Date(isoOrDate);
    if (Number.isNaN(d.getTime())) return String(isoOrDate).slice(0, 10);
    return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
  }

  function formatDateTimeShort(iso) {
    if (!iso) return "—";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return String(iso);
    return d.toLocaleString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
  }

  function formatElapsed(seconds) {
    const total = Math.max(0, Math.floor(Number(seconds) || 0));
    const hrs = Math.floor(total / 3600);
    const mins = Math.floor((total % 3600) / 60);
    const secs = total % 60;
    if (hrs > 0) return hrs + "h " + String(mins).padStart(2, "0") + "m " + String(secs).padStart(2, "0") + "s";
    if (mins > 0) return mins + "m " + String(secs).padStart(2, "0") + "s";
    return secs + "s";
  }

  function formatPct(val) {
    if (val === null || val === undefined || val === "") return "—";
    const n = Number(val);
    if (!Number.isFinite(n)) return "—";
    return (Math.round(n * 10) / 10) + "%";
  }

  function formatStatusBadge(step) {
    const st = String((step && step.status) || "not_started").toLowerCase();
    if (st === "on_time") {
      return { label: "On time", cls: "pill ok", rowCls: "done" };
    }
    if (st === "late") {
      const eff = step && step.effective_score != null ? Math.round(Number(step.effective_score) || 0) : 0;
      return {
        label: eff === 0 ? "Late (0 pts · done)" : ("Late (" + eff + "% · done)"),
        cls: "pill warn",
        rowCls: "late"
      };
    }
    if (st === "failed") {
      return { label: "Needs fix", cls: "pill bad", rowCls: "" };
    }
    if (st === "missing") {
      return { label: "Missing", cls: "pill bad", rowCls: "missing" };
    }
    return { label: "Not started", cls: "pill", rowCls: "" };
  }

  function formatGradeBreakdown(policy) {
    const p = policy && typeof policy === "object" ? policy : {};
    const stepsW = Number.isFinite(Number(p.steps_weight_pct)) ? Number(p.steps_weight_pct) : 30;
    const demosW = Number.isFinite(Number(p.demos_weight_pct)) ? Number(p.demos_weight_pct) : 30;
    const finalW = Number.isFinite(Number(p.final_weight_pct)) ? Number(p.final_weight_pct) : 40;
    const reqFinal = p.require_final_pass !== false;
    return stepsW + "% weekly steps · " + demosW + "% random demos · " + finalW + "% final live presentation" +
      (reqFinal ? " · Must pass final live presentation" : "");
  }

  function coerceScalar(raw) {
    const s = String(raw == null ? "" : raw).trim();
    if (!s) return "";
    if (/^[+-]?\d+$/.test(s)) {
      const n = Number(s);
      if (Number.isSafeInteger(n)) return n;
    }
    if (/^[+-]?(?:\d+\.\d*|\.\d+)(?:[eE][+-]?\d+)?$/.test(s)) {
      const n = Number(s);
      if (Number.isFinite(n)) return n;
    }
    return s;
  }

  function splitDelimitedRow(line, delim) {
    if (delim === "|") {
      return line.split("|").map((c) => c.trim());
    }
    const out = [];
    let cur = "";
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === "\"") {
        if (inQuotes && line[i + 1] === "\"") {
          cur += "\"";
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === delim && !inQuotes) {
        out.push(cur.trim());
        cur = "";
      } else {
        cur += ch;
      }
    }
    out.push(cur.trim());
    return out;
  }

  function parseTabularLines(dataLines, headers, delim) {
    const cols = headers.map((h) => String(h || "").trim()).filter(Boolean);
    const rows = [];
    for (const line of dataLines) {
      if (!line || !line.trim()) continue;
      const cells = splitDelimitedRow(line, delim);
      if (!cols.length) {
        rows.push(cells.map(coerceScalar));
        continue;
      }
      const obj = {};
      for (let i = 0; i < cols.length; i++) {
        obj[cols[i]] = i < cells.length ? coerceScalar(cells[i]) : "";
      }
      rows.push(obj);
    }
    return rows;
  }

  function parsePracticeParams(commentLines) {
    const params = {};
    for (const ln of commentLines) {
      const cleaned = ln.replace(/^#\s*(?:Practice\s+(?:params|setup)\s*:\s*)?/i, "");
      const re = /\b([A-Za-z_][A-Za-z0-9_]*)\s*=\s*([+-]?\d+(?:\.\d+)?|[A-Za-z0-9_-]+)/g;
      let m;
      while ((m = re.exec(cleaned)) !== null) {
        params[m[1]] = coerceScalar(m[2]);
      }
    }
    return params;
  }

  function parsePublicSampleToDataset(project) {
    if (!project || typeof project !== "object") return null;
    const sample = project.publicSample;
    if (sample === null || sample === undefined) return null;
    if (typeof sample === "object") return sample;

    const rawText = String(sample).replace(/\r\n/g, "\n");
    const lines = rawText.split("\n");
    const trimmed = rawText.trim();
    if (!trimmed) {
      return {
        project_slug: project.slug || "",
        course_id: project.course_id || "",
        preview: true,
        raw_text: rawText,
        lines,
        rows: []
      };
    }

    // 1. JSON object public samples (e.g., CP2 battery-discharge, greenhouse-log, pid-tuning)
    if (trimmed.startsWith("{")) {
      try {
        const parsed = JSON.parse(trimmed);
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
          const out = { ...parsed };
          if (!Object.prototype.hasOwnProperty.call(out, "raw_text")) out.raw_text = rawText;
          if (!Object.prototype.hasOwnProperty.call(out, "lines")) out.lines = lines;
          if (!Object.prototype.hasOwnProperty.call(out, "rows")) {
            if (Array.isArray(parsed.samples)) out.rows = parsed.samples;
            else if (Array.isArray(parsed.records)) out.rows = parsed.records;
            else if (Array.isArray(parsed.runs)) out.rows = parsed.runs;
          }
          return out;
        }
      } catch {}
    }

    // 2. Multi-section `# filename (col1,col2,...)` blocks (all 12 DSA projects)
    const sectionHeaderRe = /^#\s*([A-Za-z0-9_.-]+\.(?:csv|txt|tsv))\s*(?:\(([^)]*)\))?/i;
    const hasSections = lines.some((l) => sectionHeaderRe.test(l.trim()));
    if (hasSections) {
      const blocks = [];
      let cur = null;
      const topComments = [];
      for (const rawLine of lines) {
        const t = rawLine.trim();
        const hm = sectionHeaderRe.exec(t);
        if (hm) {
          cur = {
            filename: hm[1],
            key: hm[1].replace(/\.[A-Za-z0-9]+$/, "").replace(/[^A-Za-z0-9_]+/g, "_").toLowerCase(),
            spec: (hm[2] || "").trim(),
            comments: [],
            dataLines: []
          };
          blocks.push(cur);
          continue;
        }
        if (!t) continue;
        if (t.startsWith("#")) {
          if (cur) cur.comments.push(t);
          else topComments.push(t);
          continue;
        }
        if (cur) cur.dataLines.push(rawLine.trim());
      }

      const dataset = {
        project_slug: project.slug || "",
        course_id: project.course_id || "",
        preview: true,
        raw_text: rawText,
        lines,
        sections: {},
        rows: []
      };
      const allNotes = topComments.slice();
      let primaryRows = [];
      for (const blk of blocks) {
        allNotes.push(...blk.comments);
        const hasPipe = blk.spec.includes("|");
        const hasComma = blk.spec.includes(",");
        const isGrid = !hasPipe && !hasComma && (/grid/i.test(blk.key) || /\brows?\s*x\s*\d+\s*cols?/i.test(blk.spec));
        if (isGrid) {
          dataset.sections[blk.key] = blk.dataLines.slice();
          dataset[blk.key] = blk.dataLines.slice();
          if (!dataset.grid) dataset.grid = blk.dataLines.slice();
        } else if (hasPipe || hasComma) {
          const delim = hasPipe ? "|" : ",";
          const headers = blk.spec.split(delim).map((c) => c.trim()).filter(Boolean);
          const parsedRows = parseTabularLines(blk.dataLines, headers, delim);
          dataset.sections[blk.key] = parsedRows;
          dataset[blk.key] = parsedRows;
          primaryRows = parsedRows;
        } else {
          dataset.sections[blk.key] = blk.dataLines.slice();
          dataset[blk.key] = blk.dataLines.slice();
        }
      }
      dataset.rows = primaryRows;
      const params = parsePracticeParams(allNotes);
      if (Object.keys(params).length) dataset.params = params;
      if (allNotes.length) dataset.notes = allNotes;
      return dataset;
    }

    // 3. Single-table CSV with header row (CP2 CSV projects)
    const nonEmpty = lines.map((l) => l.trim()).filter((l) => l && !l.startsWith("#") && !l.startsWith(";"));
    if (nonEmpty.length >= 2 && nonEmpty[0].includes(",")) {
      const candidateHeaders = splitDelimitedRow(nonEmpty[0], ",");
      const looksLikeHeader = candidateHeaders.length >= 2 &&
        candidateHeaders.every((h) => /^[A-Za-z_][A-Za-z0-9_ .-]*$/.test(h));
      if (looksLikeHeader) {
        const rows = parseTabularLines(nonEmpty.slice(1), candidateHeaders, ",");
        return {
          project_slug: project.slug || "",
          course_id: project.course_id || "",
          preview: true,
          raw_text: rawText,
          lines,
          headers: candidateHeaders,
          rows
        };
      }
    }

    // 4. Plain text / G-code script fallback
    return {
      project_slug: project.slug || "",
      course_id: project.course_id || "",
      preview: true,
      raw_text: rawText,
      lines,
      rows: nonEmpty
    };
  }

  // Public practice only. Never transform server-issued student variants here.
  function practiceDataset(project, step) {
    const sample = parsePublicSampleToDataset(project);
    if (!sample || project.course_id !== "cp2" || !step || !project.practiceBoundary) return sample;
    const config = project.practiceConfig;
    const field = Object.keys(project.practiceBoundary).find(key => key !== "name");
    const input = field === "data" ? JSON.parse(project.publicSample) : project.publicSample;
    const payload = { ...sample, config, [field]: input };
    if (step.step_id === "w03_plan") {
      const stages = project.stages.slice();
      // A small practice graph with two independent outputs.
      const edges = stages.slice(1).map((stage, i) => [
        stages[Math.min(i, stages.length - 3)], stage
      ]);
      return { preview: true, stages, edges, orchestrator: "run_pipeline" };
    }
    if (step.step_id === "w09_tests") {
      return { preview: true, config, cases: [
        { name: "public_sample", [field]: input, config },
        { ...project.practiceBoundary, config }
      ] };
    }
    if (step.step_id === "w10_modules") {
      payload.modules = ["loader", "cleaner", "analyzer", "reporter"];
    }
    return payload;
  }

  function formatDatasetPreview(payload, expanded) {
    if (payload === null || payload === undefined) return "(empty dataset)";
    let txt = "";
    try {
      txt = typeof payload === "string" ? payload : JSON.stringify(payload, null, 2);
    } catch {
      txt = String(payload);
    }
    const maxLen = expanded ? 18000 : 2200;
    if (txt.length <= maxLen) return txt;
    return txt.slice(0, maxLen) + "\n… (" + (txt.length - maxLen) + " more characters)";
  }

  function extractOutputObject(runRes) {
    if (!runRes || runRes.error) return null;
    if (runRes.value_json && typeof runRes.value_json === "object" && !Array.isArray(runRes.value_json)) {
      return runRes.value_json;
    }
    const out = String(runRes.stdout || "").trim();
    if (!out) return null;
    try {
      const parsed = JSON.parse(out);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) return parsed;
    } catch {}
    const lines = out.split("\n").map((l) => l.trim()).filter(Boolean);
    for (let i = lines.length - 1; i >= 0; i--) {
      if (!lines[i].startsWith("{")) continue;
      try {
        const parsed = JSON.parse(lines[i]);
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) return parsed;
      } catch {}
    }
    return null;
  }

  function readDraft(PQ, key) {
    try {
      if (PQ && typeof PQ.isTeacherDemo === "function" && PQ.isTeacherDemo()) return "";
      if (PQ && typeof PQ.isReviewMode === "function" && PQ.isReviewMode()) return "";
      const s = PQ && PQ.State && PQ.State.s;
      if (s && s.drafts && typeof s.drafts[key] === "string") return s.drafts[key];
    } catch {}
    return "";
  }

  function saveDraft(PQ, key, value) {
    try {
      if (PQ && typeof PQ.isTeacherDemo === "function" && PQ.isTeacherDemo()) return;
      if (PQ && typeof PQ.isReviewMode === "function" && PQ.isReviewMode()) return;
      const s = PQ && PQ.State && PQ.State.s;
      if (!s) return;
      if (!s.drafts || typeof s.drafts !== "object") s.drafts = {};
      if (value && value.length <= 8000) {
        s.drafts[key] = value;
      } else if (!value) {
        delete s.drafts[key];
      }
      if (typeof PQ.State.save === "function") PQ.State.save();
    } catch {}
  }

  function clearDraft(PQ, key) {
    try {
      if (PQ && typeof PQ.isTeacherDemo === "function" && PQ.isTeacherDemo()) return;
      if (PQ && typeof PQ.isReviewMode === "function" && PQ.isReviewMode()) return;
      const s = PQ && PQ.State && PQ.State.s;
      if (s && s.drafts && Object.prototype.hasOwnProperty.call(s.drafts, key)) {
        delete s.drafts[key];
        if (typeof PQ.State.save === "function") PQ.State.save();
      }
    } catch {}
  }

  function runPythonWithDataset(PQ, code, datasetPayload) {
    const files = {};
    if (datasetPayload !== null && datasetPayload !== undefined) {
      try {
        files["dataset.json"] = JSON.stringify(datasetPayload, null, 2);
      } catch {}
    }
    return PQ.Py.run({
      code: String(code || ""),
      dataset: datasetPayload,
      files,
      call_fn: "run_step",
      ops: true,
      plots: true,
      op_budget: 4000000,
      budget: 400000
    });
  }

  function renderRunOutput(h, PQ, runRes, parsedOutput) {
    const box = h("div.stack", { style: { gap: "8px" } });
    if (!runRes) return box;

    if (runRes.error) {
      const help = (globalThis.PQC && PQC.errorHelp && PQC.errorHelp[runRes.error.type]) || "";
      box.append(
        h("div.note.bad",
          h("strong", (runRes.error.type || "Error") + (runRes.error.line ? (" (line " + runRes.error.line + ")") : "") + ": "),
          runRes.error.msg || "Your code stopped with an error."
        ),
        runRes.error.tb ? h("pre.pq-proj-pre", runRes.error.tb) : null,
        help ? h("p.small.dim", help) : null
      );
      return box;
    }

    const metricsRow = h("div.row", { style: { gap: "8px" } },
      h("span.pill.blue", "Ops: " + (PQ.fmtNum ? PQ.fmtNum(runRes.ops || 0) : String(runRes.ops || 0))),
      h("span.pill", "Lines run: " + (PQ.fmtNum ? PQ.fmtNum(runRes.lines || 0) : String(runRes.lines || 0))),
      parsedOutput
        ? h("span.pill.ok", "Structured JSON captured (" + Object.keys(parsedOutput).length + " keys)")
        : h("span.pill.warn", "No JSON dict returned from run_step(DATASET)")
    );
    box.append(metricsRow);

    if (parsedOutput) {
      box.append(
        h("div.eyebrow", "Returned JSON result"),
        h("pre.pq-proj-pre", JSON.stringify(parsedOutput, null, 2))
      );
    } else if (runRes.has_value && runRes.value !== undefined) {
      box.append(
        h("div.note.warn", "run_step(DATASET) returned " + String(runRes.value_type || "a value") + " instead of a JSON dictionary. Return a dict matching the required output keys."),
        h("pre.pq-proj-pre", String(runRes.value))
      );
    } else {
      box.append(
        h("div.note.warn", "Define def run_step(dataset): and return a dictionary with the required output keys so the server can grade your result.")
      );
    }

    if (runRes.stdout && runRes.stdout.trim()) {
      box.append(
        h("div.eyebrow", "Printed output"),
        h("pre.pq-proj-pre", runRes.stdout)
      );
    }
    if (runRes.stderr && runRes.stderr.trim()) {
      box.append(
        h("div.eyebrow", "Warnings / stderr"),
        h("pre.pq-proj-pre", runRes.stderr)
      );
    }
    if (Array.isArray(runRes.plots) && runRes.plots.length) {
      box.append(
        h("div.eyebrow", "Captured plots"),
        h("div.pq-proj-plots", runRes.plots.map((src, idx) =>
          h("img", { src, alt: "Generated project plot " + (idx + 1) })
        ))
      );
    }
    return box;
  }

  function renderServerVerdict(h, res, mode) {
    if (!res) return null;
    if (!res.ok) {
      return h("div.note.bad", res.error || res.message || "Could not grade submission right now.");
    }
    const passed = mode === "drop" ? Boolean(res.output_passed) : Boolean(res.passed || res.step_passed);
    const isLate = mode !== "drop" && Boolean(res.is_late);
    let headline = "";
    let tone = "bad";
    if (mode === "drop") {
      tone = passed ? "ok" : "bad";
      headline = passed
        ? "Live output verified by server (" + (res.matched_keys || 0) + "/" + (res.total_keys || 0) + " keys matched)."
        : "Live output did not match (" + (res.matched_keys || 0) + "/" + (res.total_keys || 0) + " keys matched). Check your code and try again.";
    } else if (passed && !isLate) {
      tone = "ok";
      headline = "Passed on time! (" + (res.matched_keys || 0) + "/" + (res.total_keys || 0) + " keys matched · 100%)";
    } else if (passed && isLate) {
      tone = "warn";
      const eff = Math.round(Number(res.effective_score) || 0);
      headline = eff === 0
        ? "Passed late — recorded as done (0 pts · " + (res.matched_keys || 0) + "/" + (res.total_keys || 0) + " keys matched)."
        : "Passed late — recorded as done (" + eff + "% · " + (res.matched_keys || 0) + "/" + (res.total_keys || 0) + " keys matched).";
    } else {
      tone = "bad";
      headline = "Not passed yet (" + (res.matched_keys || 0) + "/" + (res.total_keys || 0) + " keys matched). Fix the mismatched keys below and resubmit.";
    }

    const detailChips = Array.isArray(res.details) && res.details.length
      ? h("div.pq-proj-keys", { style: { marginTop: "6px" } },
          res.details.map((d) => {
            const ok = Boolean(d && d.matched);
            const reason = d && d.reason === "missing_key" ? "missing" : (ok ? "ok" : "mismatch");
            return h("span", { class: "pill " + (ok ? "ok" : "bad") }, String((d && d.key) || "") + ": " + reason);
          })
        )
      : null;

    const elapsedNote = mode === "drop" && res.elapsed_seconds != null
      ? h("div.small.dim", { style: { marginTop: "4px" } }, "Recorded elapsed time: " + formatElapsed(res.elapsed_seconds))
      : null;

    return h("div.note." + tone,
      h("strong", headline),
      elapsedNote,
      detailChips
    );
  }

  function renderScheduleBanner(h, cid, pack) {
    const sched = getScheduleInfo(cid, pack);
    if (!sched || !sched.text) return null;
    return h("section.card.pq-schedule-strip", {
      "aria-label": "Weekly in-class schedule",
      data: { pqProjectsSchedule: cid }
    },
      h("div.grow.stack", { style: { gap: "3px" } },
        h("div.row", { style: { gap: "8px" } },
          h("span.eyebrow", "Weekly in-class schedule"),
          sched.hoursLabel ? h("span.pill.blue", sched.hoursLabel) : null
        ),
        h("p.small", sched.text)
      )
    );
  }

  function renderReviewOnlyNotice(mount, PQ, cid, pack) {
    const h = PQ.h;
    const courseShort = (pack && pack.shortTitle) || String(cid || "").toUpperCase();
    const retCtx = (globalThis.PQReviewBridge && typeof PQReviewBridge.getReturnContext === "function")
      ? PQReviewBridge.getReturnContext(cid)
      : null;
    mount.replaceChildren(
      h("div.card.stack", { data: { pqProjectReviewOnly: "true" } },
        h("div.row", { style: { gap: "8px" } },
          h("span.eyebrow", courseShort + " · Project Lab"),
          h("span.pill.blue", "Review mode")
        ),
        h("h1", "Term projects are for enrolled students only"),
        h("p", "You have review access to " + courseShort + " for practice. Term projects, weekly step grading, random demos, and live data drops are only for students enrolled in this course."),
        h("div.row",
          retCtx
            ? h("button.btn.blue", {
                type: "button",
                onclick: () => PQReviewBridge.returnToMainCourse(retCtx)
              }, "Return to " + (retCtx.fromCourseShortTitle || retCtx.fromCourseId.toUpperCase()))
            : null,
          h("button.btn.plain", { type: "button", onclick: () => PQ.go("home") }, "Back to Campaign")
        )
      )
    );
    return { el: mount, crumbs: [["Project Lab"]], destroy: () => {} };
  }

  function render(mount, PQ, pack) {
    const h = PQ.h;
    const cid = String((pack && pack.course_id) || (PQ.getActiveCourseId && PQ.getActiveCourseId()) || "").toLowerCase();
    const courseShort = (pack && pack.shortTitle) || cid.toUpperCase();
    const catalog = getCatalog(cid, pack);

    // Review-only guard BEFORE any RPC
    if (PQ.isReviewMode && PQ.isReviewMode()) {
      return renderReviewOnlyNotice(mount, PQ, cid, pack);
    }

    let destroyed = false;
    const cleanupFns = [];
    const registerCleanup = (fn) => { if (typeof fn === "function") cleanupFns.push(fn); };
    const runCleanups = () => {
      while (cleanupFns.length) {
        const fn = cleanupFns.pop();
        try { fn(); } catch {}
      }
    };

    const loadedDatasets = new Map();
    const lastRuns = new Map();
    const lastVerdicts = new Map();
    const lastDropRuns = new Map();
    const lastDropVerdicts = new Map();
    let statusData = null;
    let selectedStepId = null;
    let previewSlug = (catalog[0] && catalog[0].slug) || null;
    let previewStepId = null;

    function destroyAll() {
      destroyed = true;
      runCleanups();
    }

    // -----------------------------------------------------------------------
    // Catalog Preview View (Teacher Demo preview OR before random draw runs)
    // -----------------------------------------------------------------------
    function renderCatalogPreview({ isTeacherDemo, noteText }) {
      runCleanups();
      const schedEl = renderScheduleBanner(h, cid, pack);
      const selectedProj = findCatalogProject(catalog, previewSlug) || catalog[0] || null;
      if (selectedProj) previewSlug = selectedProj.slug;
      const steps = (selectedProj && Array.isArray(selectedProj.steps)) ? selectedProj.steps : [];
      if (!previewStepId || !steps.some((s) => s.step_id === previewStepId)) {
        previewStepId = (steps[0] && steps[0].step_id) || null;
      }
      const activeStep = steps.find((s) => s.step_id === previewStepId) || steps[0] || null;

      const headerCard = h("section.card.pq-proj-header",
        h("div.row", { style: { justifyContent: "space-between" } },
          h("div.row", { style: { gap: "8px" } },
            h("span.eyebrow", courseShort + " · Project Lab"),
            h("span.pill.blue", isTeacherDemo ? "Teacher preview" : "Waiting for draw"),
            h("span.pill", catalog.length + " projects")
          ),
          isTeacherDemo
            ? h("button.btn.sm.blue", {
                type: "button",
                onclick: () => PQ.go("teacher")
              }, "Open Teacher Hub")
            : null
        ),
        h("h1", courseShort + " Term Projects"),
        h("div.note", noteText),
        h("div.pq-proj-grade-breakdown",
          h("strong", "Grading: "),
          formatGradeBreakdown(statusData && statusData.policy)
        )
      );

      const gridCard = h("section.card.stack",
        h("div.eyebrow", "All " + catalog.length + " " + courseShort + " projects"),
        catalog.length
          ? h("div.pq-proj-catalog-grid", catalog.map((proj) => {
              const isSel = selectedProj && proj.slug === selectedProj.slug;
              const numLabel = "#" + String(proj.number || "").padStart(2, "0");
              return h("article.pq-proj-catalog-card" + (isSel ? ".selected" : ""), {
                data: { pqProjectSlug: proj.slug }
              },
                h("div.row", { style: { justifyContent: "space-between", gap: "6px" } },
                  h("span.pill.blue", numLabel),
                  h("span.small.dim", (Array.isArray(proj.steps) ? proj.steps.length : 0) + " steps")
                ),
                h("h3", proj.title),
                h("p.small.dim", proj.summary || ""),
                h("div.row", { style: { marginTop: "auto", gap: "8px" } },
                  h("button.btn.sm" + (isSel ? ".blue" : ".plain"), {
                    type: "button",
                    onclick: () => {
                      previewSlug = proj.slug;
                      previewStepId = null;
                      renderCatalogPreview({ isTeacherDemo, noteText });
                    }
                  }, isSel ? "Inspecting" : "Inspect"),
                  h("a.btn.plain.sm", {
                    href: resolveProjectSpecUrl(proj, cid),
                    target: "_blank",
                    rel: "noopener noreferrer"
                  }, "Spec ↗")
                )
              );
            }))
          : h("div.note.warn", "Project catalog is not loaded for this course yet.")
      );

      let inspectCard = null;
      if (selectedProj) {
        const sampleData = practiceDataset(selectedProj, activeStep);
        const starter = (activeStep && activeStep.starterCode) || selectedProj.starterCode || "# Practice on DATASET below\ndef run_step(dataset):\n    return {}\n";
        const ed = PQ.Editor({
          value: starter,
          minLines: 10,
          label: "Preview code editor for " + selectedProj.title
        });
        if (ed && typeof ed.destroy === "function") registerCleanup(() => ed.destroy());

        const previewOutBox = h("div.stack");
        const runSampleBtn = h("button.btn.blue", {
          type: "button",
          onclick: async () => {
            runSampleBtn.disabled = true;
            runSampleBtn.textContent = "Running…";
            previewOutBox.replaceChildren(h("div.small.dim", "Running on public practice sample…"));
            try {
              const r = await runPythonWithDataset(PQ, ed.get(), sampleData);
              if (destroyed) return;
              const parsed = extractOutputObject(r);
              previewOutBox.replaceChildren(renderRunOutput(h, PQ, r, parsed));
            } catch (err) {
              if (destroyed) return;
              previewOutBox.replaceChildren(h("div.note.bad", (err && err.message) || "Could not run Python right now."));
            }
            if (!destroyed) {
              runSampleBtn.disabled = false;
              runSampleBtn.textContent = "Run on Public Sample";
            }
          }
        }, "Run on Public Sample");

        const outputKeys = (activeStep && Array.isArray(activeStep.outputKeys)) ? activeStep.outputKeys : [];

        inspectCard = h("section.card.stack.pq-proj-workspace",
          h("div.row", { style: { justifyContent: "space-between" } },
            h("div.stack", { style: { gap: "4px" } },
              h("div.row", { style: { gap: "8px" } },
                h("span.pill.blue", "Project #" + String(selectedProj.number || "").padStart(2, "0")),
                h("span.pill", "Public practice sample")
              ),
              h("h2", selectedProj.title),
              h("p.small.dim", selectedProj.summary || "")
            ),
            h("a.btn.plain.sm", {
              href: resolveProjectSpecUrl(selectedProj, cid),
              target: "_blank",
              rel: "noopener noreferrer"
            }, "Full specification ↗")
          ),
          selectedProj.complexityTrajectory
            ? h("div.small", h("strong", "Complexity trajectory: "), selectedProj.complexityTrajectory)
            : null,
          h("div.seg", { role: "tablist", "aria-label": "Project milestone steps" },
            steps.map((st) => h("button", {
              type: "button",
              role: "tab",
              class: activeStep && st.step_id === activeStep.step_id ? "on" : "",
              "aria-selected": String(Boolean(activeStep && st.step_id === activeStep.step_id)),
              onclick: () => {
                previewStepId = st.step_id;
                renderCatalogPreview({ isTeacherDemo, noteText });
              }
            }, "W" + (st.due_week || st.week || "") + " · " + (st.label || st.step_id)))
          ),
          activeStep
            ? h("div.stack", { style: { gap: "8px" } },
                h("h3", activeStep.label || activeStep.step_id),
                activeStep.prompt ? h("div.md", PQ.rich ? PQ.rich(activeStep.prompt) : activeStep.prompt) : null,
                outputKeys.length
                  ? h("div.stack", { style: { gap: "4px" } },
                      h("div.eyebrow", "Required output keys"),
                      h("div.pq-proj-keys", outputKeys.map((k) =>
                        h("span.pq-proj-key-chip",
                          h("code", k.key),
                          k.type ? h("span.dim", "(" + k.type + ")") : null,
                          k.desc ? h("span.dim", "— " + k.desc) : null
                        )
                      ))
                    )
                  : null
              )
            : null,
          sampleData
            ? h("div.stack", { style: { gap: "4px" } },
                h("div.eyebrow", "Public practice sample (DATASET)"),
                selectedProj.course_id === "cp2" && activeStep && activeStep.step_id === "w03_plan"
                  ? h("p.small", "A → B means B needs A. First list stages with no incoming arrows. Choose the alphabetically first one, cross out its outgoing arrows and repeat. Try read → clean → plot on paper first.")
                  : h("p.small", "Practice inputs illustrate this step. Your assigned dataset may use different values."),
                h("pre.pq-proj-pre", formatDatasetPreview(sampleData, false))
              )
            : null,
          ed.el,
          h("div.row",
            runSampleBtn,
            h("span.small.dim", "Preview mode — graded submissions open once projects are assigned to enrolled students.")
          ),
          previewOutBox
        );
      }

      mount.replaceChildren(...[schedEl, headerCard, inspectCard, gridCard].filter(Boolean));
    }

    // -----------------------------------------------------------------------
    // Live Data Drop Section (Midterm & Final Presentations)
    // -----------------------------------------------------------------------
    function renderDataDropsSection(status, catProject) {
      const drops = Array.isArray(status && status.data_drops) ? status.data_drops : [];
      if (!drops.length) return null;

      // Show unsubmitted drops first, then most recent
      const sorted = drops.slice().sort((a, b) => {
        const aSub = a && a.submitted_at ? 1 : 0;
        const bSub = b && b.submitted_at ? 1 : 0;
        if (aSub !== bSub) return aSub - bSub;
        return Date.parse((b && b.released_at) || 0) - Date.parse((a && a.released_at) || 0);
      });

      const cards = sorted.map((drop) => {
        const dropId = drop.drop_id || drop.id;
        const phaseRaw = String(drop.phase || "final").toLowerCase();
        const phaseTitle = phaseRaw === "midterm" ? "Midterm Presentation" : "Final Presentation";
        const isSubmitted = Boolean(drop.submitted_at);
        const passed = Boolean(drop.output_passed);

        const startMs = (!isSubmitted && drop.released_at) ? (Date.parse(drop.released_at) || Date.now()) : null;
        const initialTimerTxt = isSubmitted && drop.elapsed_seconds != null
          ? ("Elapsed: " + formatElapsed(drop.elapsed_seconds))
          : startMs != null
            ? ("Elapsed: " + formatElapsed(Math.max(0, Math.floor((Date.now() - startMs) / 1000))))
            : "Elapsed: 0s";

        const timerEl = h("span.pq-proj-timer", { data: { pqDropTimer: dropId } }, initialTimerTxt);

        let tickIv = null;
        if (!isSubmitted && startMs != null) {
          const updateTick = () => {
            if (destroyed || !timerEl.isConnected) return;
            const sec = Math.max(0, Math.floor((Date.now() - startMs) / 1000));
            timerEl.textContent = "Elapsed: " + formatElapsed(sec);
          };
          tickIv = setInterval(updateTick, 1000);
          registerCleanup(() => { if (tickIv) { clearInterval(tickIv); tickIv = null; } });
        }

        let datasetExpanded = false;
        const dsPre = h("pre.pq-proj-pre", formatDatasetPreview(drop.dataset_payload, false));
        const toggleDsBtn = h("button.btn.plain.sm", {
          type: "button",
          onclick: () => {
            datasetExpanded = !datasetExpanded;
            dsPre.textContent = formatDatasetPreview(drop.dataset_payload, datasetExpanded);
            toggleDsBtn.textContent = datasetExpanded ? "Collapse dataset" : "Show full dataset";
          }
        }, "Show full dataset");

        const draftKey = "proj:" + cid + ":" + (drop.project_slug || "") + ":" + (drop.step_id || phaseRaw);
        const catSteps = (catProject && Array.isArray(catProject.steps)) ? catProject.steps : [];
        const matchedStep = catSteps.find((s) => s.step_id === drop.step_id) || catSteps[catSteps.length - 1] || null;
        const initialCode = readDraft(PQ, draftKey)
          || (matchedStep && matchedStep.starterCode)
          || (catProject && catProject.starterCode)
          || "def run_step(dataset):\n    # Compute the required output dict on DATASET\n    return {}\n";

        const dropEditor = PQ.Editor({
          value: initialCode,
          minLines: 10,
          label: phaseTitle + " live data drop code editor",
          onChange: (v) => saveDraft(PQ, draftKey, v)
        });
        if (dropEditor && typeof dropEditor.destroy === "function") {
          registerCleanup(() => dropEditor.destroy());
        }

        const outBox = h("div.stack", { style: { gap: "8px" } });
        const verdictBox = h("div.stack");

        if (lastDropRuns.has(dropId)) {
          const prevDropRun = lastDropRuns.get(dropId);
          outBox.replaceChildren(renderRunOutput(h, PQ, prevDropRun.runRes, prevDropRun.output));
        }
        if (lastDropVerdicts.has(dropId)) {
          verdictBox.replaceChildren(renderServerVerdict(h, lastDropVerdicts.get(dropId), "drop"));
        }

        const runAndSubmit = async (submitNow) => {
          submitBtn.disabled = true;
          testBtn.disabled = true;
          submitBtn.textContent = submitNow ? "Running & submitting…" : "Run & Submit Live Output";
          outBox.replaceChildren(h("div.small.dim", "Running your code on the unseen dataset…"));
          verdictBox.replaceChildren();
          try {
            const r = await runPythonWithDataset(PQ, dropEditor.get(), drop.dataset_payload);
            if (destroyed) return;
            const parsed = extractOutputObject(r);
            lastDropRuns.set(dropId, { runRes: r, output: parsed });
            outBox.replaceChildren(renderRunOutput(h, PQ, r, parsed));
            if (submitNow) {
              if (r.error) {
                verdictBox.replaceChildren(h("div.note.bad", "Fix the Python error before submitting your live output."));
              } else if (!parsed) {
                verdictBox.replaceChildren(h("div.note.warn", "Return a JSON dictionary from run_step(dataset) before submitting."));
              } else {
                const subRes = await PQCloud.submitProjectDataDrop(dropId, parsed, r.ops);
                if (destroyed) return;
                lastDropVerdicts.set(dropId, subRes);
                verdictBox.replaceChildren(renderServerVerdict(h, subRes, "drop"));
                if (subRes && subRes.ok) {
                  if (tickIv) { clearInterval(tickIv); tickIv = null; }
                  drop.submitted_at = subRes.submitted_at || new Date().toISOString();
                  drop.elapsed_seconds = subRes.elapsed_seconds;
                  drop.output_passed = Boolean(subRes.output_passed);
                  drop.ops_count = r.ops;
                  timerEl.textContent = "Elapsed: " + formatElapsed(drop.elapsed_seconds);
                  // Refresh full server status cleanly while preserving verdict & output boxes
                  refreshStatusInBackground();
                }
              }
            }
          } catch (err) {
            if (destroyed) return;
            verdictBox.replaceChildren(h("div.note.bad", (err && err.message) || "Could not submit live output right now."));
          }
          if (!destroyed) {
            submitBtn.disabled = false;
            testBtn.disabled = false;
            submitBtn.textContent = "Run & Submit Live Output";
          }
        };

        const submitBtn = h("button.btn", {
          type: "button",
          data: { pqSubmitDrop: dropId },
          onclick: () => runAndSubmit(true)
        }, "Run & Submit Live Output");

        const testBtn = h("button.btn.plain", {
          type: "button",
          onclick: () => runAndSubmit(false)
        }, "Test Run Locally");

        // Live change & teacher presentation score summary (if recorded)
        const lcInfo = drop.live_change_status
          ? (LIVE_CHANGE_LABELS[String(drop.live_change_status).toLowerCase()] || { label: String(drop.live_change_status), tone: "blue" })
          : null;
        const hasTeacherEval = Boolean(drop.live_change_task || drop.live_change_status || drop.scored_at || drop.presentation_score != null || drop.teacher_note);
        const evalCard = hasTeacherEval
          ? h("div.card.stack", { style: { gap: "6px", background: "var(--sunk)" } },
              h("div.eyebrow", "Live presentation result"),
              drop.live_change_task
                ? h("div.small", h("strong", "Live change task: "), drop.live_change_task)
                : null,
              h("div.row", { style: { gap: "8px" } },
                lcInfo ? h("span", { class: "pill " + lcInfo.tone }, "Live change: " + lcInfo.label) : null,
                drop.presentation_score != null ? h("span.pill.blue", "Presentation score: " + formatPct(drop.presentation_score)) : null,
                drop.scored_at
                  ? h("span", { class: "pill " + (drop.presentation_passed ? "ok" : "bad") }, drop.presentation_passed ? "Presentation passed" : "Presentation not passed")
                  : null
              ),
              drop.teacher_note
                ? h("p.small.dim", h("strong", "Teacher note: "), drop.teacher_note)
                : null
            )
          : null;

        const statusBadge = isSubmitted
          ? h("span", { class: "pill " + (passed ? "ok" : "bad") }, passed ? "Submitted: Passed" : "Submitted: Failed")
          : h("span.pill.warn", "Waiting for your run");

        return h("section.card.stack.pq-proj-drop-alert" + (isSubmitted && passed ? ".passed" : ""), {
          "aria-label": "Live Data Drop — " + phaseTitle,
          data: { pqDataDrop: dropId, pqDropPhase: phaseRaw }
        },
          h("div.row", { style: { justifyContent: "space-between", gap: "8px" } },
            h("div.stack", { style: { gap: "4px" } },
              h("div.row", { style: { gap: "8px" } },
                h("span.pill.warn", "Live Data Drop"),
                h("span.pill.blue", "Unseen Variant #" + (drop.variant_index ?? "—")),
                statusBadge
              ),
              h("h2", "Live Data Drop Released — " + phaseTitle),
              h("p.small.dim", "Released " + formatDateTimeShort(drop.released_at) + " · Run your code on this unseen dataset and submit your output live.")
            ),
            timerEl
          ),
          evalCard,
          h("div.stack", { style: { gap: "6px" } },
            h("div.row", { style: { justifyContent: "space-between" } },
              h("div.eyebrow", "Unseen dataset preview (DATASET)"),
              toggleDsBtn
            ),
            dsPre
          ),
          dropEditor.el,
          h("div.row", submitBtn, testBtn),
          verdictBox,
          outBox
        );
      });

      return h("div.stack", cards);
    }

    // -----------------------------------------------------------------------
    // My Project Grade Card (Strictly Server-Computed)
    // -----------------------------------------------------------------------
    function renderGradeCard(status) {
      const g = status && status.grade ? status.grade : null;
      const policy = (g && g.policy) || (status && status.policy) || {};
      const reqFinal = policy.require_final_pass !== false;
      const projectPassed = Boolean(g && g.project_passed === true);
      const finalPassed = Boolean(g && g.final_passed === true);

      let gatePill = null;
      if (!g) {
        gatePill = h("span.pill", "Not graded yet");
      } else if (projectPassed) {
        gatePill = h("span.pill.ok", { data: { pqProjectPassGate: "passed" } }, "Passed");
      } else if (reqFinal && !finalPassed) {
        gatePill = h("span.pill.bad", { data: { pqProjectPassGate: "final_required" } }, "Not passed — final live presentation required");
      } else {
        gatePill = h("span.pill.bad", { data: { pqProjectPassGate: "failed" } }, "Not passed");
      }

      const stepsSub = g
        ? ((g.steps_on_time || 0) + " on time · " + (g.steps_late || 0) + " late · " + (g.steps_total || 0) + " total")
        : "0 steps submitted";
      const demosSub = g && (g.demos_count || 0) > 0
        ? (g.demos_count + " scored · avg " + (Math.round((Number(g.demos_avg_2) || 0) * 100) / 100) + "/2")
        : "No scored demos yet";
      const finalSub = g && g.final_passed
        ? "Passed final live presentation"
        : (reqFinal ? "Must pass to pass project" : "Pending final presentation");
      const overallSub = g && !projectPassed && reqFinal && !finalPassed && Number(g.raw_project_grade || 0) > 0
        ? ("Raw weighted average: " + formatPct(g.raw_project_grade) + " (held until final pass)")
        : "Server-computed project grade";

      return h("section.card.stack", {
        "aria-label": "My project grade",
        data: { pqProjectGradeCard: "true" }
      },
        h("div.row", { style: { justifyContent: "space-between", gap: "8px" } },
          h("div",
            h("div.eyebrow", "My Project Grade (Server-Computed)"),
            h("h2", "Project Grade Summary")
          ),
          gatePill
        ),
        h("div.pq-proj-grade-grid",
          h("div.pq-proj-stat",
            h("b", g ? formatPct(g.steps_score_pct) : "0%"),
            h("span", "Weekly Steps (" + (policy.steps_weight_pct ?? 30) + "%)"),
            h("span", stepsSub)
          ),
          h("div.pq-proj-stat",
            h("b", g ? formatPct(g.demos_score_pct) : "0%"),
            h("span", "Random Demos (" + (policy.demos_weight_pct ?? 30) + "%)"),
            h("span", demosSub)
          ),
          h("div.pq-proj-stat",
            h("b", g && g.final_score_pct != null ? formatPct(g.final_score_pct) : "Pending"),
            h("span", "Final Live Presentation (" + (policy.final_weight_pct ?? 40) + "%)"),
            h("span", finalSub)
          ),
          h("div.pq-proj-stat",
            h("b", g ? formatPct(g.weighted_score) : "0%"),
            h("span", "Overall Project Grade"),
            h("span", overallSub)
          )
        )
      );
    }

    // -----------------------------------------------------------------------
    // My Random In-Class Demos Card (OWN Demos ONLY)
    // -----------------------------------------------------------------------
    function renderDemosCard(status) {
      const demos = Array.isArray(status && status.demos) ? status.demos : [];
      return h("section.card.stack", {
        "aria-label": "My random in-class demos",
        data: { pqProjectDemosCard: "true" }
      },
        h("div.row", { style: { justifyContent: "space-between", gap: "8px" } },
          h("div",
            h("div.eyebrow", "Random In-Class Demos"),
            h("h2", "My Demo History")
          ),
          h("span.pill", demos.length + " recorded")
        ),
        demos.length
          ? h("div.pq-proj-demo-list", demos.map((d) => {
              const sc = d.score != null ? Number(d.score) : null;
              const rubric = sc != null && DEMO_RUBRIC[sc] ? DEMO_RUBRIC[sc] : "Scored";
              const pillCls = sc === 2 ? "pill ok" : sc === 1 ? "pill warn" : "pill bad";
              const whenParts = [];
              if (d.week) whenParts.push("Week " + d.week);
              if (d.session_label) whenParts.push(d.session_label);
              whenParts.push(formatDateShort(d.scored_at || d.drawn_at));
              return h("div.pq-proj-demo-item",
                h("div.stack", { style: { gap: "3px" } },
                  h("strong", whenParts.filter(Boolean).join(" · ")),
                  h("span.small", rubric),
                  d.note ? h("span.small.dim", "Note: " + d.note) : null
                ),
                h("span", { class: pillCls }, (sc != null ? sc : "—") + "/2")
              );
            }))
          : h("p.small.dim", "No scored in-class demos yet. During class project time, your teacher draws students at random to run and explain their work (0 = Not ready / cannot explain · 1 = Works, weak explanation · 2 = Works & explains clearly).")
      );
    }

    // -----------------------------------------------------------------------
    // Assigned Student Main View
    // -----------------------------------------------------------------------
    function renderAssignedView(status) {
      runCleanups();
      const schedEl = renderScheduleBanner(h, cid, pack);
      const asgn = status.assignment || {};
      const srvProj = status.project || {};
      const slug = asgn.project_slug || srvProj.project_slug || "";
      const catProj = findCatalogProject(catalog, slug);
      const projNum = asgn.project_number || srvProj.project_number || (catProj && catProj.number) || "";
      const projTitle = asgn.title || srvProj.title || (catProj && catProj.title) || slug;
      const projSummary = asgn.summary || srvProj.summary || (catProj && catProj.summary) || "";
      const variantIndex = asgn.variant_index != null ? asgn.variant_index : 0;
      const specUrl = resolveProjectSpecUrl(catProj || { slug, course_id: cid }, cid);

      const srvSteps = Array.isArray(status.steps) ? status.steps : [];
      const catSteps = (catProj && Array.isArray(catProj.steps)) ? catProj.steps : [];
      const metaSteps = (srvProj && Array.isArray(srvProj.steps_meta)) ? srvProj.steps_meta : [];
      const baseSteps = srvSteps.length ? srvSteps : (catSteps.length ? catSteps : metaSteps);
      const mergedSteps = baseSteps.map((st, idx) => {
        const catMatch = catSteps.find((c) => c && c.step_id === st.step_id) || catSteps[idx] || {};
        return {
          ...catMatch,
          ...st,
          label: st.label || catMatch.label || st.step_id,
          prompt: catMatch.prompt || st.prompt || "",
          outputKeys: Array.isArray(catMatch.outputKeys) ? catMatch.outputKeys : [],
          starterCode: catMatch.starterCode || (catProj && catProj.starterCode) || "def run_step(dataset):\n    return {}\n"
        };
      });

      if (!selectedStepId || !mergedSteps.some((s) => s.step_id === selectedStepId)) {
        const firstIncomplete = mergedSteps.find((s) => s.status !== "on_time" && s.status !== "late");
        selectedStepId = (firstIncomplete && firstIncomplete.step_id) || (mergedSteps[0] && mergedSteps[0].step_id) || null;
      }
      const activeStep = mergedSteps.find((s) => s.step_id === selectedStepId) || mergedSteps[0] || null;

      // 1. Assigned Project Header Card
      const headerCard = h("section.card.pq-proj-header", { data: { pqAssignedProject: slug } },
        h("div.row", { style: { justifyContent: "space-between", gap: "8px" } },
          h("div.row", { style: { gap: "8px" } },
            h("span.eyebrow", courseShort + " · Assigned Term Project"),
            projNum ? h("span.pill.blue", "Project #" + String(projNum).padStart(2, "0")) : null,
            h("span.pill.yolk", { data: { pqDatasetVariant: String(variantIndex) } }, "Your Dataset Variant #" + variantIndex)
          ),
          h("div.row", { style: { gap: "8px" } },
            h("a.btn.plain.sm", {
              href: specUrl,
              target: "_blank",
              rel: "noopener noreferrer"
            }, "Full specification ↗"),
            h("button.btn.plain.sm", {
              type: "button",
              onclick: () => loadProjectStatus()
            }, "Refresh")
          )
        ),
        h("h1", projTitle),
        projSummary ? h("p", projSummary) : null,
        catProj && catProj.complexityTrajectory
          ? h("p.small.dim", h("strong", "Complexity path: "), catProj.complexityTrajectory)
          : null,
        h("div.pq-proj-grade-breakdown",
          h("strong", "Project grade: "),
          formatGradeBreakdown(status.policy)
        )
      );

      // 2. Live Data Drops (Midterm / Final) — prominently above steps when released
      const dropsSection = renderDataDropsSection(status, catProj);

      // 3. Weekly Steps List
      const stepsListCard = h("section.card.stack", { "aria-label": "Weekly project steps" },
        h("div.row", { style: { justifyContent: "space-between" } },
          h("div",
            h("div.eyebrow", "Weekly Milestones"),
            h("h2", "Project Steps (" + mergedSteps.length + ")")
          ),
          h("span.small.dim", "Late submissions are still recorded as done")
        ),
        h("div.pq-proj-step-list", mergedSteps.map((st, idx) => {
          const badge = formatStatusBadge(st);
          const isOpen = activeStep && st.step_id === activeStep.step_id;
          const dueTxt = st.due_date || st.due_at
            ? ("Due " + formatDateShort(st.due_date || st.due_at))
            : (st.due_week ? ("Due Week " + st.due_week) : "");
          return h("div.pq-proj-step-row" + (badge.rowCls ? ("." + badge.rowCls) : "") + (isOpen ? ".active" : ""), {
            data: { pqStepRow: st.step_id }
          },
            h("div.grow.stack", { style: { gap: "3px" } },
              h("div.row", { style: { gap: "8px" } },
                h("strong", "Step " + (st.order_idx || (idx + 1)) + " · " + st.label),
                h("span", { class: badge.cls, data: { pqStepStatus: st.status || "not_started" } }, badge.label)
              ),
              h("div.small.dim",
                [
                  dueTxt,
                  st.attempt_count ? (st.attempt_count + (st.attempt_count === 1 ? " attempt" : " attempts")) : null,
                  st.ops_count != null ? ("Last ops: " + (PQ.fmtNum ? PQ.fmtNum(st.ops_count) : st.ops_count)) : null
                ].filter(Boolean).join(" · ")
              )
            ),
            h("button.btn.sm" + (isOpen ? ".blue" : ".plain"), {
              type: "button",
              data: { pqOpenStep: st.step_id },
              onclick: () => {
                selectedStepId = st.step_id;
                renderAssignedView(status);
              }
            }, isOpen ? "Opened" : "Open step")
          );
        }))
      );

      // 4. Active Step PyQuest Editor Workspace
      let workspaceCard = null;
      if (activeStep) {
        const stepId = activeStep.step_id;
        const badge = formatStatusBadge(activeStep);
        const dueTxt = activeStep.due_date || activeStep.due_at
          ? ("Due " + formatDateShort(activeStep.due_date || activeStep.due_at))
          : (activeStep.due_week ? ("Due Week " + activeStep.due_week) : "");
        const draftKey = "proj:" + cid + ":" + slug + ":" + stepId;
        const initialCode = readDraft(PQ, draftKey) || activeStep.starterCode;

        const ed = PQ.Editor({
          value: initialCode,
          minLines: 12,
          label: "Python code editor for " + activeStep.label,
          onChange: (v) => saveDraft(PQ, draftKey, v)
        });
        if (ed && typeof ed.destroy === "function") registerCleanup(() => ed.destroy());

        const datasetBox = h("div.stack", { style: { gap: "6px" } });
        const outputBox = h("div.stack", { style: { gap: "8px" } });
        const verdictBox = h("div.stack");

        const paintDatasetBox = (payload, varIdx) => {
          if (!payload) {
            datasetBox.replaceChildren(
              h("p.small.dim", "Click \"Load My Dataset\" to fetch your personal Variant #" + variantIndex + " dataset and inject DATASET into Python.")
            );
            return;
          }
          let expanded = false;
          const pre = h("pre.pq-proj-pre", formatDatasetPreview(payload, false));
          const toggleBtn = h("button.btn.plain.sm", {
            type: "button",
            onclick: () => {
              expanded = !expanded;
              pre.textContent = formatDatasetPreview(payload, expanded);
              toggleBtn.textContent = expanded ? "Collapse" : "Show full dataset";
            }
          }, "Show full dataset");
          datasetBox.replaceChildren(
            h("div.row", { style: { justifyContent: "space-between", gap: "8px" } },
              h("div.row", { style: { gap: "8px" } },
                h("span.pill.ok", "DATASET loaded"),
                h("span.pill", "Your Dataset Variant #" + (varIdx != null ? varIdx : variantIndex))
              ),
              toggleBtn
            ),
            h("p.small.dim", "Your dataset is injected into Python as global DATASET (and written to dataset.json)."),
            pre
          );
        };

        if (loadedDatasets.has(stepId)) {
          const cached = loadedDatasets.get(stepId);
          paintDatasetBox(cached.payload, cached.variant_index);
        } else {
          paintDatasetBox(null, variantIndex);
        }

        if (lastRuns.has(stepId)) {
          const prev = lastRuns.get(stepId);
          outputBox.replaceChildren(renderRunOutput(h, PQ, prev.runRes, prev.output));
        }
        if (lastVerdicts.has(stepId)) {
          verdictBox.replaceChildren(renderServerVerdict(h, lastVerdicts.get(stepId), "step"));
        }

        const ensureDatasetLoaded = async () => {
          if (loadedDatasets.has(stepId)) return loadedDatasets.get(stepId);
          loadDsBtn.disabled = true;
          loadDsBtn.textContent = "Loading dataset…";
          try {
            const res = await PQCloud.getProjectStepDataset(status.class_id, stepId);
            if (destroyed) return null;
            if (!res || !res.ok) {
              datasetBox.replaceChildren(h("div.note.bad", (res && (res.error || res.message)) || "Could not load your dataset right now."));
              return null;
            }
            const rec = { payload: res.dataset_payload, variant_index: res.variant_index };
            loadedDatasets.set(stepId, rec);
            paintDatasetBox(rec.payload, rec.variant_index);
            return rec;
          } catch (err) {
            if (!destroyed) {
              datasetBox.replaceChildren(h("div.note.bad", (err && err.message) || "Could not load your dataset right now."));
            }
            return null;
          } finally {
            if (!destroyed) {
              loadDsBtn.disabled = false;
              loadDsBtn.textContent = loadedDatasets.has(stepId) ? "Reload My Dataset" : "Load My Dataset";
            }
          }
        };

        const runOnDataset = async () => {
          const dsRec = await ensureDatasetLoaded();
          if (!dsRec || destroyed) return null;
          runBtn.disabled = true;
          submitBtn.disabled = true;
          runBtn.textContent = "Running…";
          outputBox.replaceChildren(h("div.small.dim", "Running on your Variant #" + (dsRec.variant_index ?? variantIndex) + " dataset…"));
          try {
            const code = ed.get();
            const r = await runPythonWithDataset(PQ, code, dsRec.payload);
            if (destroyed) return null;
            const parsed = extractOutputObject(r);
            const rec = { code, runRes: r, output: parsed, ops: r.ops || 0 };
            lastRuns.set(stepId, rec);
            outputBox.replaceChildren(renderRunOutput(h, PQ, r, parsed));
            return rec;
          } catch (err) {
            if (!destroyed) {
              outputBox.replaceChildren(h("div.note.bad", (err && err.message) || "Could not run Python right now."));
            }
            return null;
          } finally {
            if (!destroyed) {
              runBtn.disabled = false;
              submitBtn.disabled = false;
              runBtn.textContent = "Run on My Dataset";
            }
          }
        };

        const submitToServer = async () => {
          const curCode = ed.get();
          let runRec = lastRuns.get(stepId);
          if (!runRec || runRec.code !== curCode || !runRec.output || (runRec.runRes && runRec.runRes.error)) {
            runRec = await runOnDataset();
          }
          if (!runRec || destroyed) return;
          if (runRec.runRes && runRec.runRes.error) {
            verdictBox.replaceChildren(h("div.note.bad", "Fix the Python error above before submitting to the server."));
            return;
          }
          if (!runRec.output) {
            verdictBox.replaceChildren(h("div.note.warn", "Return a JSON dictionary from run_step(dataset) matching the required output keys before submitting."));
            return;
          }
          submitBtn.disabled = true;
          runBtn.disabled = true;
          submitBtn.textContent = "Submitting…";
          verdictBox.replaceChildren(h("div.small.dim", "Verifying output on server…"));
          try {
            const res = await PQCloud.submitProjectStep(status.class_id, stepId, runRec.output, runRec.ops);
            if (destroyed) return;
            lastVerdicts.set(stepId, res);
            if (res && res.ok) {
              // Update step & grade in statusData and re-render cleanly so step badges + grade card update immediately
              if (res.grade) status.grade = res.grade;
              const targetStep = Array.isArray(status.steps) ? status.steps.find((s) => s && s.step_id === stepId) : null;
              if (targetStep) {
                targetStep.passed = Boolean(res.passed || res.step_passed);
                targetStep.passed_on_time = Boolean(res.passed_on_time);
                targetStep.is_late = Boolean(res.is_late);
                targetStep.status = res.status || (targetStep.passed ? (targetStep.is_late ? "late" : "on_time") : "failed");
                targetStep.raw_score = res.raw_score;
                targetStep.effective_score = res.effective_score;
                targetStep.attempt_count = res.attempt_count;
                targetStep.ops_count = runRec.ops;
              }
              renderAssignedView(status);
              return;
            }
            verdictBox.replaceChildren(renderServerVerdict(h, res, "step"));
          } catch (err) {
            if (!destroyed) {
              verdictBox.replaceChildren(h("div.note.bad", (err && err.message) || "Submission failed. Your code is still here."));
            }
          }
          if (!destroyed) {
            submitBtn.disabled = false;
            runBtn.disabled = false;
            submitBtn.textContent = "Submit Step to Server";
          }
        };

        // Ctrl/Cmd + Enter shortcut in editor
        const onEdKey = (e) => {
          if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
            e.preventDefault();
            runOnDataset();
          }
        };
        ed.ta.addEventListener("keydown", onEdKey);
        registerCleanup(() => ed.ta.removeEventListener("keydown", onEdKey));

        const loadDsBtn = h("button.btn.plain", {
          type: "button",
          data: { pqLoadDataset: stepId },
          onclick: () => ensureDatasetLoaded()
        }, loadedDatasets.has(stepId) ? "Reload My Dataset" : "Load My Dataset");

        const runBtn = h("button.btn.blue", {
          type: "button",
          data: { pqRunDataset: stepId },
          onclick: () => runOnDataset()
        }, "Run on My Dataset");

        const submitBtn = h("button.btn", {
          type: "button",
          data: { pqSubmitStep: stepId },
          onclick: () => submitToServer()
        }, "Submit Step to Server");

        const resetBtn = h("button.btn.plain.sm", {
          type: "button",
          onclick: () => {
            clearDraft(PQ, draftKey);
            ed.set(activeStep.starterCode);
          }
        }, "Reset starter");

        workspaceCard = h("section.card.pq-proj-workspace", {
          "aria-label": "Step workspace: " + activeStep.label,
          data: { pqStepWorkspace: stepId }
        },
          h("div.row", { style: { justifyContent: "space-between", gap: "8px" } },
            h("div.stack", { style: { gap: "4px" } },
              h("div.row", { style: { gap: "8px" } },
                h("span.eyebrow", "Step " + (activeStep.order_idx || "")),
                h("span", { class: badge.cls }, badge.label),
                dueTxt ? h("span.pill", dueTxt) : null
              ),
              h("h2", activeStep.label)
            ),
            resetBtn
          ),
          activeStep.prompt
            ? h("div.md", PQ.rich ? PQ.rich(activeStep.prompt) : activeStep.prompt)
            : null,
          activeStep.outputKeys && activeStep.outputKeys.length
            ? h("div.stack", { style: { gap: "4px" } },
                h("div.eyebrow", "Required output keys (returned by run_step(dataset))"),
                h("div.pq-proj-keys", activeStep.outputKeys.map((k) =>
                  h("span.pq-proj-key-chip",
                    h("code", k.key),
                    k.type ? h("span.dim", "(" + k.type + ")") : null,
                    k.desc ? h("span.dim", "— " + k.desc) : null
                  )
                ))
              )
            : null,
          h("div.row", loadDsBtn),
          datasetBox,
          ed.el,
          h("div.row", runBtn, submitBtn),
          verdictBox,
          outputBox
        );
      }

      // 5. Server-Computed Project Grade Card & My Random Demos Card
      const gradeCard = renderGradeCard(status);
      const demosCard = renderDemosCard(status);

      mount.replaceChildren(...[
        schedEl,
        headerCard,
        dropsSection,
        gradeCard,
        stepsListCard,
        workspaceCard,
        demosCard
      ].filter(Boolean));
    }

    async function refreshStatusInBackground() {
      if (destroyed || !globalThis.PQCloud || typeof PQCloud.getMyProjectStatus !== "function") return;
      try {
        const fresh = await PQCloud.getMyProjectStatus(cid);
        if (destroyed || !fresh || !fresh.ok) return;
        statusData = fresh;
        if (fresh.is_review) {
          renderReviewOnlyNotice(mount, PQ, cid, pack);
        } else if (fresh.assigned && !fresh.demo) {
          renderAssignedView(fresh);
        }
      } catch {}
    }

    async function loadProjectStatus() {
      runCleanups();
      const schedEl = renderScheduleBanner(h, cid, pack);
      mount.replaceChildren(...[
        schedEl,
        h("div.card.stack",
          h("div.eyebrow", courseShort + " · Project Lab"),
          h("p.small.dim", "Loading your term project…")
        )
      ].filter(Boolean));

      // Teacher preview mode: inspect any of the 12 projects without creating student records
      if (PQ.isTeacher && PQ.isTeacher()) {
        try {
          if (globalThis.PQCloud && typeof PQCloud.getMyProjectStatus === "function") {
            const st = await PQCloud.getMyProjectStatus(cid).catch(() => null);
            if (!destroyed && st && st.ok) statusData = st;
          }
        } catch {}
        if (destroyed) return;
        renderCatalogPreview({
          isTeacherDemo: true,
          noteText: "Teacher Demo preview — inspect any of the 12 " + courseShort + " projects, weekly steps, and public practice samples below. Open Teacher Hub → Projects to run the random draw, score random demos, and release live data drops."
        });
        return;
      }

      if (!globalThis.PQCloud || typeof PQCloud.getMyProjectStatus !== "function") {
        if (destroyed) return;
        renderCatalogPreview({
          isTeacherDemo: false,
          noteText: "Cloud project status is unavailable right now. You can inspect the 12 " + courseShort + " projects below."
        });
        return;
      }

      try {
        const res = await PQCloud.getMyProjectStatus(cid);
        if (destroyed) return;
        if (!res || !res.ok) {
          mount.replaceChildren(...[
            schedEl,
            h("div.card.stack",
              h("div.eyebrow", courseShort + " · Project Lab"),
              h("h1", "Term Projects"),
              h("div.note.bad", (res && (res.error || res.message)) || "Could not load your term project right now."),
              h("div.row",
                h("button.btn.sm", { type: "button", onclick: () => loadProjectStatus() }, "Try again"),
                h("button.btn.plain.sm", { type: "button", onclick: () => PQ.go("home") }, "Back to Campaign")
              )
            )
          ].filter(Boolean));
          return;
        }
        statusData = res;
        if (res.is_review === true) {
          renderReviewOnlyNotice(mount, PQ, cid, pack);
          return;
        }
        if (res.demo === true) {
          renderCatalogPreview({
            isTeacherDemo: true,
            noteText: "Teacher Demo preview — inspect any of the 12 " + courseShort + " projects, weekly steps, and public practice samples below."
          });
          return;
        }
        if (!res.assigned) {
          renderCatalogPreview({
            isTeacherDemo: false,
            noteText: "Your teacher has not assigned term projects yet. Once the random draw runs, your assigned project and fixed dataset variant will appear here. Preview the 12 " + courseShort + " projects below."
          });
          return;
        }
        renderAssignedView(res);
      } catch (err) {
        if (destroyed) return;
        mount.replaceChildren(...[
          schedEl,
          h("div.card.stack",
            h("div.eyebrow", courseShort + " · Project Lab"),
            h("h1", "Term Projects"),
            h("div.note.warn", (err && err.message) || "Could not reach the server to load your term project."),
            h("div.row",
              h("button.btn.sm", { type: "button", onclick: () => loadProjectStatus() }, "Try again"),
              h("button.btn.plain.sm", { type: "button", onclick: () => PQ.go("home") }, "Back to Campaign")
            )
          )
        ].filter(Boolean));
      }
    }

    loadProjectStatus();

    return {
      el: mount,
      crumbs: [["Project Lab"]],
      destroy: destroyAll
    };
  }

  const api = Object.freeze({
    render,
    getCatalog,
    resolveProjectSpecUrl,
    parsePublicSampleToDataset,
    formatElapsed,
    formatStatusBadge,
    formatGradeBreakdown
  });

  try {
    Object.defineProperty(globalThis, "PQProjectLab", {
      value: api,
      writable: false,
      configurable: false,
      enumerable: true
    });
  } catch {
    globalThis.PQProjectLab = api;
  }
})();
