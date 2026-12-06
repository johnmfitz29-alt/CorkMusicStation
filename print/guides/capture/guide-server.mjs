// Runs the real admin functions on this computer against the stand-in GitHub, for screenshots.
// Nothing here touches GitHub, Cloudflare or the live site.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = "C:/Cork Music Station";
const load = (p) => import(pathToFileURL(path.join(ROOT, p)).href);
const { FakeGitHub, ENV, token } = await load("tests/fake-github.mjs");
const handlers = {
  "/api/admin/upload": (await load("functions/api/admin/upload.js")).onRequestPost,
  "/api/admin/publish": (await load("functions/api/admin/publish.js")).onRequestPost,
  "/api/admin/undo": (await load("functions/api/admin/undo.js")).onRequestPost,
  "/api/admin/notify": (await load("functions/api/admin/notify.js")).onRequestPost,
  "/api/admin/changes": (await load("functions/api/admin/changes.js")).onRequestGet,
  "/api/admin/confirm": (await load("functions/api/admin/confirm.js")).onRequestGet,
};
const adminPage = (await load("functions/admin/[[path]].js")).onRequestGet;

const PORT = Number(process.argv[2] || 8323);
const HOME = `http://127.0.0.1:${PORT}`;
const gh = new FakeGitHub();
gh.branch = "main";
gh.install();
const realFetch = gh.real;
const env = {
  ...ENV,
  PUBLISH_BRANCH: "main",
  ASSETS: { fetch: async (url) => serveFile(new URL(url).pathname) },
};

const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8", ".css": "text/css", ".json": "application/json", ".jpg": "image/jpeg", ".png": "image/png", ".svg": "image/svg+xml", ".ico": "image/x-icon", ".woff2": "font/woff2", ".wasm": "application/wasm" };

// Data files and new pictures come from the stand-in GitHub, so changes show up; everything else from the site folder.
function serveFile(pathname) {
  const p = decodeURIComponent(pathname);
  const ext = path.extname(p).toLowerCase();
  const inRepo = gh.text(`site${p}`);
  if (inRepo !== undefined && (p.startsWith("/data/") || !fs.existsSync(path.join(ROOT, "site", p)))) {
    const body = ext === ".jpg" && !inRepo.startsWith("image ") ? Buffer.from(inRepo, "base64") : inRepo;
    return new Response(body, { headers: { "content-type": TYPES[ext] || "application/octet-stream" } });
  }
  const file = path.join(ROOT, "site", p);
  if (!file.startsWith(path.join(ROOT, "site")) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) return new Response("not found", { status: 404 });
  return new Response(fs.readFileSync(file), { headers: { "content-type": TYPES[ext] || "application/octet-stream" } });
}

http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, HOME);
    const chunks = [];
    for await (const c of req) chunks.push(c);
    const headers = new Headers();
    for (const [k, v] of Object.entries(req.headers)) if (typeof v === "string") headers.set(k, v);
    headers.set("Cf-Access-Jwt-Assertion", await token());
    const request = new Request(url, { method: req.method, headers, body: chunks.length ? Buffer.concat(chunks) : undefined, duplex: "half" });
    let response;
    if (handlers[url.pathname]) response = await handlers[url.pathname]({ request, env });
    else if (url.pathname === "/admin" || url.pathname.startsWith("/admin/")) response = await adminPage({ request, env });
    else response = serveFile(url.pathname);
    res.writeHead(response.status, Object.fromEntries(response.headers));
    res.end(Buffer.from(await response.arrayBuffer()));
  } catch (e) {
    console.error(e);
    res.writeHead(500); res.end(String(e));
  }
}).listen(PORT, "127.0.0.1", () => console.log(`admin copy at ${HOME}/admin/`));
export { realFetch };
