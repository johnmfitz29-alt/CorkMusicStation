// Draws the two desktop icons at four sizes and packs each into a Windows .ico file.
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { launch } from "./cdp.mjs";

const dir = process.argv[2];
const b = await launch({ width: 256, height: 256, port: 9334 });
for (const name of ["live", "practice"]) {
  const svg = fs.readFileSync(path.join(dir, `${name}.svg`), "utf8");
  const pngs = [];
  for (const s of [256, 48, 32, 16]) {
    await b.size(s, s);
    const html = `<!doctype html><html><body style="margin:0;background:transparent">${svg.replace("<svg ", `<svg width="${s}" height="${s}" style="display:block" `)}</body></html>`;
    await b.go("data:text/html;base64," + Buffer.from(html).toString("base64"));
    const file = path.join(dir, `${name}-${s}.png`);
    await b.shot(file, { full: false, transparent: true });
    pngs.push({ s, data: fs.readFileSync(file) });
  }
  // ICO: a 6-byte header, a 16-byte entry per picture, then the PNG data.
  const head = Buffer.alloc(6 + 16 * pngs.length);
  head.writeUInt16LE(0, 0); head.writeUInt16LE(1, 2); head.writeUInt16LE(pngs.length, 4);
  let offset = head.length;
  pngs.forEach((p, i) => {
    const o = 6 + 16 * i;
    head.writeUInt8(p.s === 256 ? 0 : p.s, o); head.writeUInt8(p.s === 256 ? 0 : p.s, o + 1);
    head.writeUInt8(0, o + 2); head.writeUInt8(0, o + 3);
    head.writeUInt16LE(1, o + 4); head.writeUInt16LE(32, o + 6);
    head.writeUInt32LE(p.data.length, o + 8); head.writeUInt32LE(offset, o + 12);
    offset += p.data.length;
  });
  fs.writeFileSync(path.join(dir, `${name}.ico`), Buffer.concat([head, ...pngs.map((p) => p.data)]));
  console.log(`${name}.ico made`);
}
await b.close();
