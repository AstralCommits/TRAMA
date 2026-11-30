// Servidor de produção do front: entrega o build do Vite (dist/) e responde /api/health.
// Sem dependências: só o Node. Toda rota que não é arquivo devolve o index.html,
// porque quem decide a página é o roteador no navegador.
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { createServer } from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DIST = path.join(path.dirname(fileURLToPath(import.meta.url)), "dist");
const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || "0.0.0.0";

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".txt": "text/plain; charset=utf-8",
  ".woff2": "font/woff2",
};

const SECURITY_HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-Frame-Options": "DENY",
};

async function fileFor(urlPath) {
  let decoded;
  try {
    decoded = decodeURIComponent(urlPath);
  } catch {
    return null;
  }
  const target = path.normalize(path.join(DIST, decoded));
  if (!target.startsWith(DIST + path.sep)) return null;
  try {
    const info = await stat(target);
    return info.isFile() ? { target, size: info.size } : null;
  } catch {
    return null;
  }
}

function send(res, status, file, headers = {}) {
  res.writeHead(status, {
    ...SECURITY_HEADERS,
    "Content-Type": TYPES[path.extname(file.target).toLowerCase()] || "application/octet-stream",
    "Content-Length": file.size,
    ...headers,
  });
  createReadStream(file.target).pipe(res);
}

const server = createServer(async (req, res) => {
  const { pathname } = new URL(req.url || "/", "http://localhost");

  if (pathname === "/api/health") {
    res.writeHead(200, { ...SECURITY_HEADERS, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
    res.end(JSON.stringify({ status: "UP" }));
    return;
  }

  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405, { ...SECURITY_HEADERS, Allow: "GET, HEAD" });
    res.end();
    return;
  }

  const file = await fileFor(pathname);
  if (file) {
    // Os arquivos de /assets têm hash no nome, então podem ficar em cache por um ano.
    const cache = pathname.startsWith("/assets/") ? "public, max-age=31536000, immutable" : "public, max-age=3600";
    send(res, 200, file, { "Cache-Control": cache });
    return;
  }

  // Um arquivo com extensão que não existe é 404 de verdade; o resto é uma página do app.
  if (path.extname(pathname)) {
    res.writeHead(404, { ...SECURITY_HEADERS, "Content-Type": "text/plain; charset=utf-8" });
    res.end("Não encontrado");
    return;
  }

  const index = await fileFor("/index.html");
  if (!index) {
    res.writeHead(503, { ...SECURITY_HEADERS, "Content-Type": "text/plain; charset=utf-8" });
    res.end("Build não encontrado. Rode npm run build antes de npm start.");
    return;
  }
  send(res, 200, index, { "Cache-Control": "no-cache" });
});

server.listen(PORT, HOST, () => {
  console.log(`TRAMA web em http://${HOST === "0.0.0.0" ? "localhost" : HOST}:${PORT}`);
});

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => server.close(() => process.exit(0)));
}
