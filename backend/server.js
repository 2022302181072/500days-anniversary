const fs = require("fs");
const path = require("path");
const http = require("http");
const os = require("os");
const { URL } = require("url");

const PORT = Number(process.env.PORT, 10) || 3344;
const PROJECT_ROOT = path.resolve(__dirname, "..");
const dataFile = path.join(PROJECT_ROOT, "data", "content.json");
const frontendIndex = path.join(PROJECT_ROOT, "frontend", "index.html");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2"
};

function isInsideRoot(filePath) {
  const root = path.resolve(PROJECT_ROOT);
  const resolved = path.resolve(filePath);
  const rel = path.relative(root, resolved);
  return rel && !rel.startsWith("..") && !path.isAbsolute(rel);
}

function readContent() {
  return JSON.parse(fs.readFileSync(dataFile, "utf-8"));
}

function writeContent(content) {
  fs.writeFileSync(dataFile, JSON.stringify(content, null, 2), "utf-8");
}

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(payload));
}

function sendFile(res, filePath) {
  if (!isInsideRoot(filePath) || !fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not Found");
    return;
  }
  const ext = path.extname(filePath).toLowerCase();
  const type = MIME[ext] || "application/octet-stream";
  res.writeHead(200, { "Content-Type": type });
  res.end(fs.readFileSync(filePath));
}

function requestHandler(req, res) {
  const reqUrl = new URL(req.url, `http://${req.headers.host}`);
  const pathname = reqUrl.pathname;

  if (req.method === "GET" && pathname === "/api/content") {
    try {
      sendJson(res, 200, readContent());
    } catch (error) {
      sendJson(res, 500, { message: "读取失败", error: error.message });
    }
    return;
  }

  if (req.method === "POST" && pathname === "/api/content") {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
    });
    req.on("end", () => {
      try {
        writeContent(body ? JSON.parse(body) : {});
        sendJson(res, 200, { ok: true });
      } catch (error) {
        sendJson(res, 500, { message: "保存失败", error: error.message });
      }
    });
    return;
  }

  if (req.method === "GET" && (pathname === "/" || pathname === "/index.html")) {
    sendFile(res, frontendIndex);
    return;
  }

  if (req.method === "GET" && pathname !== "/") {
    const relative = decodeURIComponent(pathname.replace(/^\//, ""));
    const filePath = path.normalize(path.join(PROJECT_ROOT, relative));
    if (isInsideRoot(filePath) && fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
      sendFile(res, filePath);
      return;
    }
  }

  res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
  res.end("Not Found");
}

function getLanIPv4s() {
  const nets = os.networkInterfaces();
  const ips = [];
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      const isV4 = net.family === "IPv4" || net.family === 4;
      if (isV4 && !net.internal) ips.push(net.address);
    }
  }
  return [...new Set(ips)];
}

http.createServer(requestHandler).listen(PORT, "0.0.0.0", () => {
  console.log(`本机打开: http://localhost:${PORT}`);
  const lan = getLanIPv4s();
  if (lan.length) {
    console.log("");
    console.log("同一 WiFi 下，别人用手机/别的电脑可访问（你这台电脑要一直开着服务）：");
    for (const ip of lan) {
      console.log(`  http://${ip}:${PORT}`);
    }
    console.log("");
    console.log("若对方打不开：检查是否同一 WiFi；本机 Windows 防火墙是否放行 Node（专用网络）。");
  }
});
