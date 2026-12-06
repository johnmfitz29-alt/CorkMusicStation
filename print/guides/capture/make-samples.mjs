import { fileURLToPath } from "node:url";
// Example pictures for the guides, clearly marked as examples, so no real poster or person is shown as new.
import fs from "node:fs";
import path from "node:path";
import { launch } from "./cdp.mjs";

const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), "samples");
fs.mkdirSync(OUT, { recursive: true });
const font = "file:///C:/Cork%20Music%20Station/site/assets/fonts/atkinson-hyperlegible-latin-700-normal.woff2";
const page = (w, h, body, bg) => `<!doctype html><html><head><style>@font-face{font-family:A;src:url("${font}")}html,body{margin:0;width:${w}px;height:${h}px;overflow:hidden;font-family:A,Verdana,sans-serif}body{background:${bg};display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;color:#fff}</style></head><body>${body}</body></html>`;

const items = [
  ["poster", 900, 1270, "linear-gradient(160deg,#1f3b6e,#0d1a33)", `<div style="font-size:60px;color:#ffd83d">EXAMPLE POSTER</div><div style="font-size:120px;line-height:1;margin:40px 0">Country<br>Dance</div><div style="font-size:54px">Saturday Night</div><div style="font-size:44px;margin-top:30px">Example Hall</div><div style="font-size:40px;margin-top:60px;opacity:.8">Music from 9 pm</div>`],
  ["photo1", 1200, 900, "linear-gradient(180deg,#f3e3a1 0%,#f3e3a1 45%,#1d3b1f 46%,#1d3b1f 100%)", `<div style="font-size:90px;color:#1d1416;margin-bottom:300px">Example photo 1</div>`],
  ["photo2", 1200, 900, "linear-gradient(90deg,#101010 0%,#101010 50%,#e8e8e8 50%,#e8e8e8 100%)", `<div style="font-size:90px;color:#7a7a7a">Example photo 2</div>`],
  ["photo3", 1200, 900, "radial-gradient(circle at 50% 50%,#ffffff 0%,#ffffff 25%,#1b2a55 26%)", `<div style="font-size:80px;color:#1b2a55">Example photo 3</div>`],
  ["photo4", 1200, 900, "repeating-linear-gradient(45deg,#5e0f20 0 150px,#e6c172 150px 300px)", `<div style="font-size:90px;background:#fff;color:#5e0f20;padding:10px 30px">Example photo 4</div>`],
  ["presenter", 800, 800, "linear-gradient(135deg,#444,#888)", `<div style="font-size:70px">Example<br>presenter photo</div>`],
  ["link", 800, 800, "linear-gradient(135deg,#123c4a,#3f8ea6)", `<div style="font-size:70px">Example<br>link picture</div>`],
];

const b = await launch({ width: 1200, height: 1300, port: 9335 });
for (const [name, w, h, bg, body] of items) {
  await b.size(w, h);
  await b.go("data:text/html;base64," + Buffer.from(page(w, h, body, bg)).toString("base64"));
  await b.sleep(300);
  const r = await b.send("Page.captureScreenshot", { format: "jpeg", quality: 90, clip: { x: 0, y: 0, width: w, height: h, scale: 1 } });
  fs.writeFileSync(path.join(OUT, `${name}.jpg`), Buffer.from(r.data, "base64"));
}
await b.close();
console.log(fs.readdirSync(OUT).join(", "));
