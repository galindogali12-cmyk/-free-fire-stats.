const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = Number(process.env.PORT || 3000);
const API_BASE = "https://freefireinfo-zy9l.onrender.com/api/v1";
const PUBLIC_DIR = path.join(__dirname, "public");
const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml"
};

function sendJson(res, status, data) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff"
  });
  res.end(JSON.stringify(data));
}

async function getProviderJson(url) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(url, {
      method: "GET",
      headers: { "Accept": "application/json", "User-Agent": "FreeFireStatsCommunityWeb/1.0" },
      signal: controller.signal
    });
    const body = await response.text();
    let parsed;
    try { parsed = JSON.parse(body); }
    catch { throw new Error("El proveedor devolvió una respuesta que no es JSON."); }
    if (!response.ok) {
      const error = new Error("El proveedor respondió HTTP " + response.status + ".");
      error.status = response.status;
      throw error;
    }
    return parsed;
  } finally {
    clearTimeout(timeout);
  }
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);

  if (url.pathname === "/api/health") {
    return sendJson(res, 200, { ok: true, service: "Free Fire Stats", region: "US" });
  }

  if (url.pathname === "/api/player" && req.method === "GET") {
    const uid = (url.searchParams.get("uid") || "").trim();
    if (!/^[0-9]{5,15}$/.test(uid)) {
      return sendJson(res, 400, { ok: false, error: "Escribe un ID numérico de 5 a 15 cifras." });
    }

    try {
      const profileUrl = `${API_BASE}/player-profile?uid=${encodeURIComponent(uid)}&server=US`;
      const statsUrl = `${API_BASE}/player-stats?uid=${encodeURIComponent(uid)}&server=US&gamemode=br&matchmode=CAREER`;
      const [profile, stats] = await Promise.all([
        getProviderJson(profileUrl),
        getProviderJson(statsUrl)
      ]);
      return sendJson(res, 200, { ok: true, uid, region: "US", profile, stats });
    } catch (error) {
      const status = error.name === "AbortError" ? 504 : 502;
      return sendJson(res, status, {
        ok: false,
        error: error.name === "AbortError"
          ? "El proveedor tardó demasiado en responder."
          : (error.message || "No se pudo consultar el proveedor."),
        detail: "La API es comunitaria y no oficial. Puede estar temporalmente fuera de servicio."
      });
    }
  }

  // Serve only files inside /public.
  const requested = url.pathname === "/" ? "/index.html" : decodeURIComponent(url.pathname);
  const normalized = path.normalize(requested).replace(/^(\.\.[/\\])+/, "");
  const filePath = path.join(PUBLIC_DIR, normalized);
  if (!filePath.startsWith(PUBLIC_DIR + path.sep)) {
    res.writeHead(403); return res.end("Forbidden");
  }
  fs.readFile(filePath, (err, data) => {
    if (err) { res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }); return res.end("No encontrado"); }
    res.writeHead(200, {
      "Content-Type": MIME[path.extname(filePath)] || "application/octet-stream",
      "X-Content-Type-Options": "nosniff"
    });
    res.end(data);
  });
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Free Fire Stats escuchando en el puerto ${PORT}`);
});
