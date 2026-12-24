// Lokale server: serveert public/ met dezelfde headers als Vercel en draait api/aanvraag.js.
import http from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import * as api from "../api/aanvraag.js";

const PUB = new URL("../public", import.meta.url).pathname;
const { headers } = JSON.parse(await readFile(new URL("../vercel.json", import.meta.url)));
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".jpg": "image/jpeg", ".webp": "image/webp", ".xml": "application/xml", ".txt": "text/plain" };

http.createServer(async (req, res) => {
  for (const h of headers[0].headers) if (h.key !== "Strict-Transport-Security") res.setHeader(h.key, h.value);
  const pad = new URL(req.url, "http://x").pathname;
  if (pad === "/api/aanvraag") {
    const delen = [];
    for await (const d of req) delen.push(d);
    const body = req.method === "POST" ? Buffer.concat(delen) : undefined;
    const fn = api[req.method];
    const r = fn ? await fn(new Request(`http://${req.headers.host}${req.url}`, { method: req.method, headers: req.headers, body })) : new Response(null, { status: 405 });
    res.writeHead(r.status, Object.fromEntries(r.headers));
    return res.end(Buffer.from(await r.arrayBuffer()));
  }
  const schoon = normalize(pad).replace(/^(\.\.[/\\])+/, "");
  for (const p of [schoon === "/" ? "/index.html" : schoon, `${schoon}.html`]) {
    try {
      const inhoud = await readFile(join(PUB, p));
      res.writeHead(200, { "Content-Type": TYPES[extname(p)] || "application/octet-stream" });
      return res.end(inhoud);
    } catch { /* volgende */ }
  }
  res.writeHead(404, { "Content-Type": TYPES[".html"] });
  res.end(await readFile(join(PUB, "404.html")));
}).listen(process.env.PORT || 3000, "127.0.0.1");
