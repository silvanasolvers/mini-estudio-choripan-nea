const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "public");
const port = Number(process.env.PORT || 3000);

const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".ttf": "font/ttf"
};

function reply(res, status, body, type = "text/plain; charset=utf-8") {
  res.writeHead(status, {
    "content-type": type,
    "cache-control": status === 200 ? "public, max-age=300" : "no-store",
    "x-content-type-options": "nosniff"
  });
  res.end(body);
}

function resolveFile(urlPath) {
  const cleaned = decodeURIComponent(urlPath.split("?")[0]).replace(/^\/+/, "");
  const requested = path.normalize(cleaned || "index.html");
  const fullPath = path.join(root, requested);
  return fullPath.startsWith(root) ? fullPath : null;
}

const server = http.createServer((req, res) => {
  const requestUrl = new URL(req.url || "/", "http://localhost");

  if (requestUrl.pathname === "/health") {
    reply(res, 200, JSON.stringify({ ok: true, study: "choripan-nea-pedidos-y-reservas" }), "application/json; charset=utf-8");
    return;
  }

  if (req.method && !["GET", "HEAD"].includes(req.method)) {
    reply(res, 405, "Method not allowed");
    return;
  }

  const filePath = resolveFile(req.url || "/");
  if (!filePath) {
    reply(res, 403, "Forbidden");
    return;
  }

  fs.readFile(filePath, (error, body) => {
    if (error) {
      if (error.code === "ENOENT") {
        reply(res, 404, "Not found");
        return;
      }
      reply(res, 500, "Unable to load page");
      return;
    }
    if (req.method === "HEAD") {
      reply(res, 200, "", types[path.extname(filePath)] || "application/octet-stream");
      return;
    }
    reply(res, 200, body, types[path.extname(filePath)] || "application/octet-stream");
  });
});

server.listen(port, () => {
  console.log("Mini-estudio Choripán NEA running on port " + port);
});
