const path = require("node:path");
const esbuild = require("esbuild");

// The generated browser bundle works from a static host or by opening index.html.
esbuild.buildSync({
  absWorkingDir: __dirname,
  nodePaths: process.env.NODE_PATH?.split(path.delimiter) ?? [],
  entryPoints: {
    editor: "src/main.jsx",
    community: "src/community.jsx",
    examples: "src/examples.js",
    iso: "src/iso/main.jsx",
  },
  outdir: ".",
  // Keep a single React instance even when using dependencies from a workspace.
  alias: {
    "@": path.join(__dirname, "src"),
    react: path.dirname(require.resolve("react/package.json")),
    "react-dom": path.dirname(require.resolve("react-dom/package.json")),
  },
  bundle: true,
  platform: "browser",
  format: "iife",
  target: ["es2020"],
  jsx: "automatic",
  charset: "utf8",
  minify: true,
  legalComments: "eof",
  define: { "process.env.NODE_ENV": '"production"' },
});

// Cache-busting: stamp every bundle URL with a hash of the built files, so a stale cache can never hide a change.
const crypto = require("node:crypto");
const fs = require("node:fs");
const stampFiles = ["iso.js", "iso.css", "editor.js", "editor.css", "community.js", "community.css", "examples.js", "data.js", "editor-base.css", "assets/fonts/fonts.css"];
const h = crypto.createHash("sha1");
for (const f of stampFiles) { try { h.update(fs.readFileSync(path.join(__dirname, f))); } catch { /* missing bundle */ } }
const version = h.digest("hex").slice(0, 10);
const startPath = path.join(__dirname, "start.js");
fs.writeFileSync(startPath, fs.readFileSync(startPath, "utf8").replace(/const V = "[^"]*";/, `const V = "${version}";`));
const indexPath = path.join(__dirname, "index.html");
fs.writeFileSync(indexPath, fs.readFileSync(indexPath, "utf8").replace(/src="start\.js(?:\?v=[^"]*)?"/, `src="start.js?v=${version}"`));
console.log("Build " + version);
