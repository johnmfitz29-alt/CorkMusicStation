// A tiny driver for headless Edge over the DevTools protocol, for screenshots and PDFs.
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const EDGE = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function launch({ width = 1000, height = 900, port = 9333 } = {}) {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), "cdp-"));
  const proc = spawn(EDGE, ["--headless=new", "--disable-gpu", "--hide-scrollbars", `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, "--no-first-run", `--window-size=${width},${height}`, "about:blank"], { stdio: "ignore" });
  let targets;
  for (let i = 0; i < 50; i++) {
    try { targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); if (targets.some((t) => t.type === "page")) break; } catch {}
    await sleep(200);
  }
  const page = targets.find((t) => t.type === "page");
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener("open", r, { once: true }));
  let id = 0;
  const waiting = new Map();
  const listeners = [];
  ws.addEventListener("message", (e) => {
    const m = JSON.parse(e.data);
    if (m.id && waiting.has(m.id)) { const { ok, no } = waiting.get(m.id); waiting.delete(m.id); m.error ? no(new Error(JSON.stringify(m.error))) : ok(m.result); }
    else if (m.method) for (const l of listeners) l(m);
  });
  const send = (method, params = {}) => new Promise((ok, no) => { const n = ++id; waiting.set(n, { ok, no }); ws.send(JSON.stringify({ id: n, method, params })); });
  await send("Page.enable");
  await send("Runtime.enable");
  await send("DOM.enable");
  await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: false });

  const b = {
    send,
    sleep,
    async go(url) { await send("Page.navigate", { url }); await sleep(1200); },
    async eval(expr) {
      const r = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
      return r.result.value;
    },
    // Waits until some visible text appears on the page.
    async waitText(text, ms = 20000) {
      const end = Date.now() + ms;
      while (Date.now() < end) {
        if (await b.eval(`document.body && document.body.innerText.includes(${JSON.stringify(text)})`)) return;
        await sleep(200);
      }
      throw new Error(`Timed out waiting for: ${text}\nPage says: ${await b.eval("document.body.innerText.slice(0,600)")}`);
    },
    // Clicks the button whose text is exactly this (or the nth such).
    async click(text, nth = 0) {
      const ok = await b.eval(`(() => { const l = [...document.querySelectorAll("button")].filter(x => x.textContent.trim() === ${JSON.stringify(text)} && !x.disabled); if (!l[${nth}]) return false; l[${nth}].click(); return true; })()`);
      if (!ok) throw new Error(`No button "${text}". Buttons: ${await b.buttons()}`);
      await sleep(500);
    },
    buttons: () => b.eval(`[...document.querySelectorAll("button")].map(x => x.textContent.trim()).join(" | ")`),
    text: () => b.eval("document.querySelector('main') ? document.querySelector('main').innerText : document.body.innerText"),
    async files(selector, paths) {
      const { root } = await send("DOM.getDocument", { depth: -1 });
      const { nodeId } = await send("DOM.querySelector", { nodeId: root.nodeId, selector });
      await send("DOM.setFileInputFiles", { nodeId, files: paths });
    },
    // Saves a picture of the page. clip: "main" for the main area, or full page.
    async shot(file, { full = true, transparent = false } = {}) {
      if (transparent) await send("Emulation.setDefaultBackgroundColorOverride", { color: { r: 0, g: 0, b: 0, a: 0 } });
      await sleep(300);
      let params = { format: "png" };
      if (full) {
        const h = await b.eval("Math.ceil(document.documentElement.scrollHeight)");
        params = { format: "png", captureBeyondViewport: true, clip: { x: 0, y: 0, width, height: Math.max(h, 10), scale: 1 } };
      }
      const r = await send("Page.captureScreenshot", params);
      fs.writeFileSync(file, Buffer.from(r.data, "base64"));
      return file;
    },
    async pdf(file) {
      const r = await send("Page.printToPDF", { preferCSSPageSize: true, printBackground: true, displayHeaderFooter: false, marginTop: 0, marginBottom: 0, marginLeft: 0, marginRight: 0 });
      fs.writeFileSync(file, Buffer.from(r.data, "base64"));
      return file;
    },
    async size(w, h) { await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: false }); },
    async close() { try { await send("Browser.close"); } catch {} ws.close(); proc.kill(); },
  };
  return b;
}
