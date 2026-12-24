// Local preview of the prebuilt starter. No package install or network access needed.
const { spawn } = require("node:child_process");
const { createReadStream, readFileSync } = require("node:fs");
const { lstat } = require("node:fs/promises");
const { createServer } = require("node:http");
const { extname, join } = require("node:path");

const origin = new URL("http://127.0.0.1");
const types = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".woff2": "font/woff2", ".svg": "image/svg+xml",
  ".jpg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".avif": "image/avif",
  ".mp4": "video/mp4", ".mp3": "audio/mpeg", ".wav": "audio/wav",
};

// Support browser seeking in the sample movies.
function byteRange(value, size) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(value);
  if (!match || (!match[1] && !match[2])) return;
  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
  const end = match[1] && match[2] ? Math.min(size - 1, Number(match[2])) : size - 1;
  if (start <= end) return { start, end };
}

const server = createServer(async (req, res) => {
  function fail(code) { res.writeHead(code).end(); }
  if (req.headers.host !== origin.host) return fail(403);
  if (req.method !== "GET" && req.method !== "HEAD") return fail(405);
  try {
    const path = decodeURIComponent(new URL(req.url, origin).pathname).slice(1) || "index.html";
    const type = types[extname(path)];
    if (!type || !/^(?:[\w-][\w.-]*\/)*[\w-][\w.-]*$/.test(path)) return fail(404);
    if (path.includes("/") && !/^(?:assets|brand|chrome|media|src\/feed\/media)\//.test(path)) return fail(404);

    let file = __dirname;
    let info;
    for (const part of path.split("/")) {
      file = join(file, part);
      info = await lstat(file);
      if (info.isSymbolicLink()) return fail(404);
    }
    if (!info.isFile()) return fail(404);

    const { size } = info;
    const range = byteRange(req.headers.range, size);
    if (req.headers.range && !range) {
      res.setHeader("Content-Range", "bytes */" + size);
      return fail(416);
    }
    res.setHeader("Content-Type", type);
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Accept-Ranges", "bytes");
    res.setHeader("Content-Length", range ? range.end - range.start + 1 : size);
    if (range) {
      res.statusCode = 206;
      res.setHeader("Content-Range", "bytes " + range.start + "-" + range.end + "/" + size);
    }
    if (req.method === "HEAD") return res.end();
    const stream = createReadStream(file, range);
    stream.on("error", () => res.destroy());
    res.on("close", () => stream.destroy());
    stream.pipe(res);
  } catch {
    fail(404);
  }
});

function openBrowser(url) {
  const [cmd, ...args] = process.platform === "darwin" ? ["open", url]
    : process.platform === "win32" ? ["rundll32.exe", "url.dll,FileProtocolHandler", url]
    : ["xdg-open", url];
  const child = spawn(cmd, args, { stdio: "ignore" });
  const fallback = () => console.warn("Open this link in your browser: " + url);
  child.once("error", fallback);
  child.once("exit", code => { if (code) fallback(); });
}

const brief = readFileSync(join(__dirname, "BRIEF.md"), "utf8");
server.listen(0, origin.hostname, () => {
  origin.port = String(server.address().port);
  const marketplace = new URL("index.html#/video-presets", origin).href;
  const post = "media/autohdr-instagram.mp4";
  console.log("Models · Video Presets  " + marketplace);
  console.log("Example · Five Shot Sunlit Architecture Montage  " + new URL("#/video-presets/clip-five-shot-sunlit-architecture-montage", marketplace).href);
  console.log("Live feed       " + new URL("#/feed/shoot", origin).href);
  console.log("Keep this terminal open. Press Ctrl+C to stop.\n");
  console.log(brief.replaceAll(post, new URL(post, origin).href));
  if (!process.argv.includes("--no-open")) openBrowser(marketplace);
});
