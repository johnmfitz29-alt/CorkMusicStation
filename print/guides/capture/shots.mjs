import { fileURLToPath } from "node:url";
// Walks through each task in the real admin screens (local copy) and saves a picture of every step.
// Usage: node shots.mjs <task> [explore]
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { launch } from "./cdp.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = "C:/Cork Music Station/print/guides/img";
const SITE = "C:/Cork Music Station/site";
fs.mkdirSync(OUT, { recursive: true });
const task = process.argv[2];
const explore = process.argv[3] === "explore";

const server = spawn(process.execPath, [path.join(HERE, "guide-server.mjs"), "8323"], { stdio: ["ignore", "pipe", "pipe"] });
server.stderr.on("data", (d) => process.stderr.write(`[server] ${d}`));
await new Promise((r) => server.stdout.once("data", r));

const b = await launch({ width: 820, height: 300 });
let n = 0;
// press: the button to ring in the picture. "~text" matches a button containing the text; [text, nth] picks the nth.
async function step(label, press) {
  n++;
  const file = path.join(OUT, `${task}-${String(n).padStart(2, "0")}.png`);
  await b.sleep(400);
  // Pictures further down load only when scrolled to, so load them all before the picture is taken.
  await b.eval(`Promise.all([...document.images].map(i => { i.loading = "eager"; return i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; setTimeout(r, 8000); }); }))`);
  await b.sleep(300);
  await b.shot(file);
  const info = { label, width: 820, height: await b.eval("Math.ceil(document.documentElement.scrollHeight)") };
  if (press) {
    const [want, nth] = Array.isArray(press) ? press : [press, 0];
    const has = want.startsWith("~");
    const text = has ? want.slice(1) : want;
    info.press = await b.eval(`(() => { const l = [...document.querySelectorAll("button")].filter(x => ${has} ? x.textContent.includes(${JSON.stringify(text)}) : x.textContent.trim() === ${JSON.stringify(text)}); const e = l[${nth || 0}]; if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height }; })()`);
    if (!info.press) throw new Error(`step ${n}: no button "${want}" to ring`);
  }
  fs.writeFileSync(file.replace(/\.png$/, ".json"), JSON.stringify(info));
  const t = (await b.text()).replace(/\n+/g, " / ").slice(0, 400);
  console.log(`\n#${n} ${label}\n  text: ${t}\n  buttons: ${await b.buttons()}`);
}
const today = new Date();
const iso = (d) => d.toISOString().slice(0, 10);
const plusDays = (k) => iso(new Date(today.getTime() + k * 86400000));
async function setInput(selector, value) {
  await b.eval(`(() => { const i = document.querySelector(${JSON.stringify(selector)}); const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set; set.call(i, ${JSON.stringify(value)}); i.dispatchEvent(new Event("input", { bubbles: true })); i.dispatchEvent(new Event("change", { bubbles: true })); })()`);
}
async function setSelect(nth, valueOrText) {
  await b.eval(`(() => { const s = document.querySelectorAll("select")[${nth}]; const o = [...s.options].find(o => o.value === ${JSON.stringify(valueOrText)} || o.text.trim() === ${JSON.stringify(valueOrText)}); if (!o) throw new Error("no option " + ${JSON.stringify(valueOrText)} + " in " + [...s.options].map(o => o.text).join(",")); s.value = o.value; s.dispatchEvent(new Event("change", { bubbles: true })); })()`);
}
async function finish() {
  await b.click("Put It On The Website");
  await b.waitText("It's on the website.", 60000);
}

try {
  await b.go("http://127.0.0.1:8323/admin/");
  await b.waitText("What would you like to do?");
  const tasks = await import(`./task-${task}.mjs`);
  await tasks.default({ b, step, setInput, setSelect, finish, plusDays, SITE, explore });
} catch (e) {
  console.error("STOPPED:", e.message);
  try { await b.shot(path.join(OUT, `${task}-stopped.png`)); } catch {}
} finally {
  await b.close();
  server.kill();
}
