// Self-contained Chrome DevTools Protocol helper (Node 22+ built-in WebSocket, zero npm deps).
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const CHROME_BIN = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

export async function launchChrome() {
  if (!fs.existsSync(CHROME_BIN)) {
    throw new Error("Google Chrome not found at " + CHROME_BIN);
  }
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), "dsa-chrome-"));
  const proc = spawn(
    CHROME_BIN,
    [
      "--headless=new",
      "--disable-gpu",
      "--no-first-run",
      "--no-default-browser-check",
      "--remote-debugging-port=0",
      `--user-data-dir=${userDataDir}`,
      "about:blank",
    ],
    { stdio: ["ignore", "pipe", "pipe"] }
  );

  const wsUrl = await new Promise((resolve, reject) => {
    let stderr = "";
    const timer = setTimeout(() => reject(new Error("Chrome launch timeout: " + stderr)), 15000);
    proc.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
      const m = stderr.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (m) {
        clearTimeout(timer);
        resolve(m[1]);
      }
    });
    proc.on("exit", (code) => {
      clearTimeout(timer);
      reject(new Error(`Chrome exited early (${code}): ${stderr}`));
    });
  });

  const ws = new WebSocket(wsUrl);
  await new Promise((resolve, reject) => {
    ws.addEventListener("open", resolve, { once: true });
    ws.addEventListener("error", (e) => reject(new Error("CDP WS error: " + e.message)), { once: true });
  });

  let nextId = 1;
  const pending = new Map();
  const listeners = new Map();

  ws.addEventListener("message", (ev) => {
    const msg = JSON.parse(String(ev.data));
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(msg.error.message || JSON.stringify(msg.error)));
      else resolve(msg.result);
    } else if (msg.method) {
      const key = `${msg.sessionId || ""}:${msg.method}`;
      for (const fn of listeners.get(key) || []) fn(msg.params);
      for (const fn of listeners.get(`*:${msg.method}`) || []) fn(msg.params, msg.sessionId);
    }
  });

  function send(method, params = {}, sessionId = undefined) {
    const id = nextId++;
    const payload = sessionId ? { id, method, params, sessionId } : { id, method, params };
    return new Promise((resolve, reject) => {
      pending.set(id, { resolve, reject });
      ws.send(JSON.stringify(payload));
    });
  }

  function on(method, fn, sessionId = "") {
    const key = `${sessionId}:${method}`;
    if (!listeners.has(key)) listeners.set(key, []);
    listeners.get(key).push(fn);
  }

  const { targetInfos } = await send("Target.getTargets");
  let pageTarget = targetInfos.find((t) => t.type === "page");
  if (!pageTarget) {
    const res = await send("Target.createTarget", { url: "about:blank" });
    pageTarget = { targetId: res.targetId };
  }
  const { sessionId } = await send("Target.attachToTarget", {
    targetId: pageTarget.targetId,
    flatten: true,
  });

  const cdp = (method, params = {}) => send(method, params, sessionId);
  await cdp("Page.enable");
  await cdp("Runtime.enable");
  await cdp("Network.enable");
  await cdp("DOM.enable");

  const consoleErrors = [];
  const pageErrors = [];
  on("Runtime.consoleAPICalled", (p) => {
    if (p.type === "error") {
      consoleErrors.push(p.args.map((a) => a.value ?? a.description ?? "").join(" "));
    }
  }, sessionId);
  on("Runtime.exceptionThrown", (p) => {
    const d = p.exceptionDetails;
    pageErrors.push(d.exception?.description || d.text || "Unknown exception");
  }, sessionId);

  return {
    async setOffline(offline) {
      await cdp("Network.emulateNetworkConditions", {
        offline,
        latency: 0,
        downloadThroughput: offline ? 0 : -1,
        uploadThroughput: offline ? 0 : -1,
      });
    },
    async setViewport(width, height, isMobile = false) {
      await cdp("Emulation.setDeviceMetricsOverride", {
        width,
        height,
        deviceScaleFactor: 2,
        mobile: isMobile,
      });
    },
    async goto(url) {
      const loaded = new Promise((resolve) => {
        const handler = () => resolve();
        on("Page.loadEventFired", handler, sessionId);
      });
      await cdp("Page.navigate", { url });
      await loaded;
      await new Promise((r) => setTimeout(r, 150));
    },
    async evalJs(expr) {
      const res = await cdp("Runtime.evaluate", {
        expression: expr,
        awaitPromise: true,
        returnByValue: true,
      });
      if (res.exceptionDetails) {
        throw new Error(res.exceptionDetails.exception?.description || res.exceptionDetails.text);
      }
      return res.result?.value;
    },
    async waitFor(fnExpr, timeoutMs = 30000) {
      const start = Date.now();
      while (Date.now() - start < timeoutMs) {
        const val = await this.evalJs(`Boolean((${fnExpr})())`);
        if (val) return true;
        await new Promise((r) => setTimeout(r, 100));
      }
      throw new Error("Timeout waiting for: " + fnExpr);
    },
    async screenshot(filePath, fullPage = false) {
      let clip;
      if (fullPage) {
        const metrics = await cdp("Page.getLayoutMetrics");
        const contentSize = metrics.cssContentSize || metrics.contentSize;
        clip = {
          x: 0,
          y: 0,
          width: Math.ceil(contentSize.width),
          height: Math.min(Math.ceil(contentSize.height), 4200),
          scale: 1,
        };
      }
      const { data } = await cdp("Page.captureScreenshot", clip ? { format: "png", clip } : { format: "png" });
      fs.mkdirSync(path.dirname(filePath), { recursive: true });
      fs.writeFileSync(filePath, Buffer.from(data, "base64"));
    },
    clearErrors() {
      consoleErrors.length = 0;
      pageErrors.length = 0;
    },
    getErrors() {
      return { consoleErrors: [...consoleErrors], pageErrors: [...pageErrors] };
    },
    async close() {
      try { ws.close(); } catch {}
      try {
        proc.kill("SIGKILL");
        await new Promise((r) => setTimeout(r, 200));
      } catch {}
      try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch {}
    },
  };
}
