// Regenerates sample-data.json from the project's real data: data.js (tools, shoots, posts),
// src/catalog.json and assets/images/models/raw-to-edit-cards. Run: node src/shared/design/sample-data.gen.cjs
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "../../..");
global.window = {};
require(path.join(root, "data.js"));
const K = window.KIT;
const catalog = require(path.join(root, "src/catalog.json"));

const five = K.tools.find((t) => t.id === "five-shot-sunlit-architecture-montage");
const fiveCatalog = catalog.find((t) => t.id === "clip-five-shot-sunlit-architecture-montage");
const ex = five.creator;
const rel = (p) => "./" + p.replace(/^\.\//, "");

const pairsDir = "assets/images/models/raw-to-edit-cards";
const files = fs.readdirSync(path.join(root, pairsDir));
const pairs = files.filter((f) => /before/.test(f)).map((b) => {
  const base = b.replace(/-?(card-)?before.*$/, "");
  const after = files.find((f) => f !== b && /after/.test(f) && f.startsWith(base));
  return after ? { id: base, before: `./${pairsDir}/${b}`, after: `./${pairsDir}/${after}` } : null;
}).filter(Boolean);

const toolInfo = (id) => {
  const t = K.tools.find((x) => x.id === id);
  const c = catalog.find((x) => x.title === t?.name);
  return { id, name: t?.name ?? id, type: t?.type ?? "photo-models", creator: c?.creator ?? "AutoHDR" };
};
const out = {
  fiveShot: {
    id: five.id,
    catalogId: fiveCatalog.id,
    name: five.name,
    type: five.type,
    creator: fiveCatalog.creator,
    rating: fiveCatalog.rating,
    inputs: five.inputs.map((i, n) => ({ name: i.name, description: i.description, src: rel(ex.inputs[n].src), alt: ex.inputs[n].alt, timeRanges: ex.inputs[n].timeRanges })),
    output: { src: rel(ex.output.src), poster: rel(ex.output.poster), durationSeconds: ex.output.durationSeconds, timeline: ex.output.timeline },
  },
  shoots: K.shoots.slice(0, 4).map((s) => ({
    id: s.id, name: s.name, author: s.author,
    assets: s.assets.filter((a) => a.output && a.inputs?.[0]).slice(0, 4).map((a) => ({
      id: a.id, toolId: a.toolId, tool: toolInfo(a.toolId), before: rel(a.inputs[0].src), after: rel(a.output.src), alt: a.output.alt,
    })),
  })),
  posts: K.posts.slice(0, 8).map((p) => ({ id: p.id, type: p.type, shootId: p.shootId, author: p.author, likes: p.likes, rating: p.rating, assetId: p.assetId })),
  pairs: pairs.slice(0, 6),
  audioTools: K.tools.filter((t) => (t.inputs ?? []).some((i) => /audio|music/i.test(i.name))).map((t) => t.name).slice(0, 3),
  tools: catalog.map((t) => ({ id: t.id, kind: t.kind, title: t.title, summary: t.summary, creator: t.creator, credits: t.credits, rating: t.rating, poster: t.poster, after: t.after, before: t.before, inputs: (t.inputs ?? []).map((i) => i.label) })),
};
fs.writeFileSync(path.join(__dirname, "sample-data.json"), JSON.stringify(out, null, 1));
console.log("pairs", pairs.length, "shoots", out.shoots.length, "tools", out.tools.length);
