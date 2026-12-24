// ISO Room data layer. Everything is built from the starter kit's real files:
// data.js + src/examples.js (window.KIT), src/catalog.json, src/display.json and src/feed/samples.json.
// Nothing here is invented art or text. Counts such as comments and recreations are derived
// deterministically from ids so the demo looks the same on every load.
import catalog from "../catalog.json";
import { toolBlurbs, generatedBlurb } from "./toolBlurbs";
import display from "../display.json";
import feedSamples from "../feed/samples.json";

const K = window.KIT || { tools: [], shoots: [], posts: [] };
export const DAY = 86400000;

// ---------- small helpers ----------
export function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0);
}
export const rel = (p) => (p ? (p.startsWith("./") || p.startsWith("http") ? p : "./" + p.replace(/^\//, "")) : p);
export const isVideoSrc = (s) => /\.(mp4|webm|mov|m4v)$/i.test(s || "");
export const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
import { personFor, personByKey, HAROLD } from "./people";
import { postEngagement, threadsFor, threadTotal, toolEngagement } from "./mockEngagement";
export const handleOf = (name) => personByKey(name)?.handle ?? "@" + slug(name).replace(/-/g, ".");
export const nameOfHandle = (h) => h;

export const TYPES = [
  { id: "photo-models", label: "Photo models", single: "Photo model", glyph: "photo-model" },
  { id: "photo-presets", label: "Photo presets", single: "Photo preset", glyph: "photo-preset" },
  { id: "video-templates", label: "Video templates", single: "Video template", glyph: "video-template" },
  { id: "video-presets", label: "Video presets", single: "Video preset", glyph: "video-preset" },
];
export const TYPE_BY_ID = Object.fromEntries(TYPES.map((t) => [t.id, t]));
const TYPE_OF_KIND = { models: "photo-models", photo: "photo-presets", video: "video-presets", templates: "video-templates" };
const DEFAULT_COST = { "photo-models": 1, "photo-presets": 5, "video-presets": 40, "video-templates": 60 };
const strip = (id) => id.replace(/^(model|preset|clip|film)-/, "");

// ---------- tools ----------
const dataTools = K.tools || [];
const dataById = new Map(dataTools.map((t) => [t.id, t]));
const media = (src) => (src ? rel(src) : undefined);

function inputKind(name = "") {
  if (/audio|music/i.test(name)) return "audio";
  if (/video/i.test(name)) return "video";
  return "photo";
}

// Tools that moved to the new tool creators. Everything else keeps its kit creator.
const TOOL_CREATOR = {
  "clip-exterior-lights-out-and-interior-reveal": "ryan", // drone style exterior to interior reveal
  "preset-nantucket-summer-hosting": "hannah", // staged summer living look
  "preset-golden-edge": "mia", // golden hour warmth
};
function buildTool(c, disp, d) {
  const type = c ? TYPE_OF_KIND[c.kind] : d.type;
  const ex = d?.creator;
  const out = ex?.output;
  const id = c ? c.id : d.id;
  const name = c ? c.title : d.name;
  const isTemplate = type === "video-templates";
  const exInputs = (ex?.inputs ?? []).map((i) => ({ src: isVideoSrc(i.src) ? media(i.poster) : media(i.src), alt: i.alt, timeRanges: i.timeRanges, kind: i.kind }));
  const catInputs = (c?.inputs ?? []).map((i) => ({ src: media(i.url), alt: i.label }));
  // Input definitions: what the creator asks for, in order.
  let inputs;
  if (d?.inputs?.length && !isTemplate && d.inputs.length === exInputs.length) {
    inputs = d.inputs.map((i, n) => ({ name: i.name, description: i.description || "", kind: inputKind(i.name), example: exInputs[n]?.src, alt: exInputs[n]?.alt, timeRanges: exInputs[n]?.timeRanges }));
  } else if (c?.ports?.length) {
    inputs = c.ports.map((p, n) => ({ name: p.label, description: p.instruction || "", kind: "photo", example: catInputs[n]?.src ?? exInputs[n]?.src, alt: catInputs[n]?.alt, timeRanges: exInputs[n]?.timeRanges }));
  } else if (d?.inputs?.length) {
    inputs = d.inputs.map((i, n) => ({ name: i.name, description: i.description || "", kind: inputKind(i.name), example: exInputs[n]?.src ?? catInputs[n]?.src, alt: exInputs[n]?.alt }));
  } else {
    inputs = isTemplate
      ? [{ name: "Listing photos", description: "Include the front of the home, your best interiors and a wide view of the grounds.", kind: "photo", example: (catInputs[0] ?? exInputs[0])?.src }]
      : [{ name: "Original photo", description: "One clear photo with the whole scene in view.", kind: "photo", example: (catInputs[0] ?? exInputs[0])?.src }];
  }
  // A collection input holds many photos (video templates and batches).
  const collection = isTemplate || (inputs.length === 1 && Math.max(exInputs.length, catInputs.length) > 3);
  const collectionExamples = collection ? (exInputs.length ? exInputs : catInputs).filter((i) => i.src && !isVideoSrc(i.src)) : [];

  // The creator example video is the one the timeline describes, so prefer it.
  const outputVideo = out && isVideoSrc(out.src) ? media(out.src) : c?.video ? media(c.video) : undefined;
  const poster = media(c?.poster) || media(out?.poster) || media(out?.src);
  const exAfter = out && !isVideoSrc(out.src) ? media(out.src) : undefined;
  const after = media(c?.after) || exAfter;
  // The example's input is only a valid "before" when the "after" is that same example's output.
  // Otherwise (e.g. a catalog card image) the two would come from different shoots.
  const before = media(c?.before) || (after && after === exAfter && exInputs[0] && !isVideoSrc(exInputs[0].src) && !outputVideo ? exInputs[0].src : undefined);
  const members = (disp?.family?.members ?? []).map((m, n) => ({ n, title: m.title, label: m.variantLabel || m.title, image: media(m.image), before: media(m.beforeImage), after: media(m.afterImage), examples: (m.examples ?? []).map((e) => media(e.image)) }));
  const ratio = c?.aspect ? (c.aspect.includes(":") ? Number(c.aspect.split(":")[0]) / Number(c.aspect.split(":")[1]) : 3 / 2) : out?.src ? (out.width && out.height ? out.width / out.height : 16 / 9) : 3 / 2;
  const cost = c?.credits ?? DEFAULT_COST[type] ?? 5;
  const rating = toolEngagement(id).rating;
  const tool = {
    id, type, kind: type, name,
    cid: c?.id ?? null, did: d?.id ?? null,
    summary: c?.summary || d?.description || "",
    creator: creatorOf(c?.id ?? d?.id, c?.creator).name, creatorHandle: creatorOf(c?.id ?? d?.id, c?.creator).handle,
    cost, rating, ratingCount: toolEngagement(id).ratingCount,
    categories: c?.categories ?? [], featured: d?.featuredLabel,
    poster, before, after, video: outputVideo, ratio,
    inputs, collection, collectionExamples,
    requirements: c?.requirements ?? [],
    timeline: out?.timeline, duration: out?.durationSeconds, alt: out?.alt,
    members, comparison: Boolean(d?.comparison),
    asset: ex, dataTool: d,
    inputMode: c?.inputMode,
    labels: disp?.family?.labels ?? [],
  };
  tool.recreated = toolEngagement(id).recreated;
  return tool;
}

function creatorOf(id, name) { return (TOOL_CREATOR[id] && personByKey(TOOL_CREATOR[id])) || personFor(name || "AutoHDR"); }
export const tools = [];
const usedData = new Set();
catalog.forEach((c, i) => {
  const d = dataById.get(strip(c.id));
  if (d) usedData.add(d.id);
  tools.push(buildTool(c, display[i], d));
});
dataTools.forEach((d) => { if (!usedData.has(d.id)) tools.push(buildTool(null, null, d)); });

// One outlier with a low rating, per DESIGN.md: the least used photo preset.
{
  const low = tools.filter((t) => t.type === "photo-presets").sort((a, b) => toolEngagement(a.id).uses - toolEngagement(b.id).uses)[0];
  if (low) low.rating = 3.2;
}
export const toolById = new Map(tools.map((t) => [t.id, t]));
const toolByDataId = new Map(tools.filter((t) => t.did).map((t) => [t.did, t]));
const toolAlias = new Map();
tools.forEach((t) => {
  [t.id, t.did, t.cid && strip(t.cid), slug(t.name)].filter(Boolean).forEach((k) => { if (!toolAlias.has(k)) toolAlias.set(k, t); });
});
// Tools people publish with Create tool. They live in isoroom.v1 (createdTools) and join the same lists as
// the kit's tools, so Tools, Tool pages, profiles and the editor treat them alike. New tools start at zero.
export function makeCreatedTool(d) {
  return {
    id: d.id, type: d.type, kind: d.type, name: d.name, cid: null, did: null, created: true,
    summary: d.blurb, blurb: d.blurb, creator: d.creator, creatorHandle: d.creatorHandle,
    cost: d.cost, rating: 0, ratingCount: 0, categories: d.categories || [], featured: null,
    poster: d.after, before: d.before, after: d.after, video: undefined, ratio: 1.5,
    inputs: d.inputs.map((i, n) => ({ name: i.name, description: i.description || "", kind: "photo", example: n === 0 ? d.before : undefined })),
    collection: false, collectionExamples: [], requirements: [], timeline: undefined, duration: undefined, alt: `${d.name}, example result`,
    members: [], comparison: false, asset: null, dataTool: null, inputMode: undefined, labels: [], recreated: 0, publishedAt: d.publishedAt,
    categoryId: d.categoryId, logoSeed: d.logoSeed || 0,
  };
}
export function registerTool(d) {
  if (toolById.has(d.id)) return toolById.get(d.id);
  const t = makeCreatedTool(d);
  tools.push(t);
  toolById.set(t.id, t);
  [t.id, slug(t.name)].forEach((k) => { if (!toolAlias.has(k)) toolAlias.set(k, t); });
  return t;
}
try { (JSON.parse(localStorage.getItem("isoroom.v1") || "null")?.createdTools || []).forEach(registerTool); } catch { /* storage blocked */ }

export function findTool(id) {
  if (!id) return null;
  return toolById.get(id) || toolAlias.get(id) || toolAlias.get(slug(id)) || toolAlias.get("model-" + id) || null;
}
export const toolHref = (t, from) => `#/${t.type}/${t.id}${from ? `?from=${from}` : ""}`;
export const madeWithHref = (t) => `#/${t.type}/${t.id}/made-with`;
// The editor. from is the post being recreated (or orig-<toolId> for the tool creator's example).
export const editHref = (t, from, sample) => `#/edit/${t.id}${from || sample ? "?" : ""}${from ? `from=${encodeURIComponent(from)}` : ""}${from && sample ? "&" : ""}${sample ? "sample=1" : ""}`;

// "Upload X, get Y." one liner for every tool.
// Card and tool page subtext. Hand-written per tool, generated only for tools not in the map.
export function oneLiner(t) {
  return toolBlurbs[t.id] ?? generatedBlurb(t, t.labels);
}

// ---------- assets and posts ----------
const assets = new Map();
const addAsset = (a, shoot) => { if (a?.id && !assets.has(a.id)) assets.set(a.id, { ...a, shoot }); };
(K.shoots || []).forEach((s) => s.assets.forEach((a) => addAsset(a, s)));
dataTools.forEach((t) => { addAsset(t.creator, null); (t.examples || []).forEach((a) => addAsset(a, (K.shoots || []).find((s) => s.id === a.shootId) || null)); });

function mediaOf(asset, tool) {
  const outs = asset.outputs?.length ? asset.outputs : [asset.output];
  const output = outs[0];
  const video = isVideoSrc(output?.src);
  const inputs = (asset.inputs || []).filter((i) => i.src && (!isVideoSrc(i.src) || i.poster)).map((i, n) => ({ src: media(i.src), alt: i.alt || i.name || `Photo ${n + 1}`, timeRanges: i.timeRanges, video: isVideoSrc(i.src), poster: media(i.poster), index: n }));
  const still = video ? media(output.poster) : media(output.src);
  const ratio = output?.width && output?.height ? output.width / output.height : undefined;
  return {
    id: asset.id, toolId: tool?.id, tool, alt: output?.alt || tool?.name || "Result",
    src: still, video: video ? media(output.src) : undefined, poster: media(output.poster) || still,
    before: !video && inputs[0] ? inputs[0].src : undefined, inputs,
    timeline: output?.timeline, duration: output?.durationSeconds, ratio,
    outputs: (asset.outputs || []).map((o) => ({ src: media(o.src), poster: media(o.poster), name: o.name, alt: o.alt, video: isVideoSrc(o.src) })),
  };
}

// Threads from mockEngagement: real people only, photographer and tool creator replies carry chips.
export function commentsFor(post) {
  const tool = post.tool || post.items?.[0]?.tool;
  return threadsFor(post, { handle: post.handle, creatorHandle: tool?.creatorHandle, toolName: tool?.name, publishedAt: post.publishedAt, clock: CLOCK_REF.t });
}
const CLOCK_REF = { t: 0 };
// Likes, ratings, shares, saves and views for a post id, from mockEngagement.
const engage = (id) => { const e = postEngagement(id); return { likes: e.likes, rating: e.rating, ratingCount: e.ratingCount, shares: e.shares, saves: e.saves, views: e.views, recreations: e.recreations }; };

const authorNames = [...new Set((K.posts || []).map((p) => personFor(p.author || "AutoHDR").name))];
let posts = [];
const shootById = new Map((K.shoots || []).map((s) => [s.id, s]));
(K.posts || []).forEach((p) => {
  const when = typeof p.publishedAt === "number" ? p.publishedAt : Date.parse(p.publishedAt);
  const who = personFor(p.author || "AutoHDR");
  const base = { id: p.id, author: who.name, handle: who.handle, avatar: who.src, publishedAt: when, ...engage(p.id) };
  if (p.type === "shoot") {
    const s = shootById.get(p.shootId);
    if (!s) return;
    const items = s.assets.map((a) => mediaOf(a, toolByDataId.get(a.toolId))).filter((m) => m.src);
    posts.push({ ...base, kind: "shoot", property: s.name, shootId: s.id, title: s.name, items });
    return;
  }
  const a = assets.get(p.assetId);
  if (!a) return;
  const tool = toolByDataId.get(a.toolId);
  const m = mediaOf(a, tool);
  if (!m.src) return;
  const s = a.shoot || shootById.get(p.shootId) || shootById.get(a.shootId);
  posts.push({ ...base, kind: m.video ? "video" : "photo", property: s?.name || p.title || a.output?.alt || tool?.name, shootId: s?.id || null, title: p.title || s?.name || tool?.name, items: [m] });
});
// Feed sample shoots with their own media.
feedSamples.forEach((s) => {
  const items = s.media.map((m) => {
    const t = toolById.get(m.assetId) || findTool(m.assetId);
    return { id: m.id, toolId: t?.id, tool: t, alt: m.assetName, src: rel(m.src), poster: rel(m.src), before: rel(m.inputs?.[0]?.src), inputs: (m.inputs || []).map((i, n) => ({ src: rel(i.src), alt: i.label, index: n })), ratio: m.width && m.height ? m.width / m.height : 1.5 };
  });
  posts.push({ id: s.id, kind: s.media.length > 1 ? "shoot" : "photo", author: personFor(s.creatorName).name, handle: personFor(s.creatorName).handle, avatar: personFor(s.creatorName).src, publishedAt: s.publishedAt, ...engage(s.id), property: s.address, shootId: s.shootId, title: s.title, items });
});

// Who shot what. Each shoot (or standalone sample) belongs to one photographer, so every post from a
// property moves together and an original never meets another shoot's result. Fit follows the media:
// Cedar Cabin to Ryan (mountain cabins), First Frame to Sam (new construction), The 50th Floor shoot to
// Isla (high-rise), Garden House and its Golden Edge edits to Mia, and so on. The kit's own names stay
// on the shoots that are not listed.
const SHOOT_OWNER = {
  "shoot-01": "jordan", "shoot-02": "maya", "shoot-03": "caleb", "shoot-04": "zoe", "shoot-05": "mia",
  "shoot-06": "nora", "shoot-07": "jordan", "shoot-08": "isla", "shoot-09": "lily", "shoot-10": "lucas",
  "shoot-11": "ava", "shoot-12": "grace", "shoot-13": "miles", "shoot-14": "grace", "shoot-15": "chloe",
  "shoot-16": "ryan", "shoot-17": "sam", "shoot-18": "hannah", "shoot-19": "owen", "shoot-20": "ruby",
  "sample-complete": "marcus", "sample-four": "marcus", "sample-six": "elena", "sample-single": "elena",
  "sample-mixed": "sophie", "sample-pair": "sophie",
};
// The demo clock, the one place "now" is set: Wednesday Dec 23, 2026, 12:00 PM Central Time.
// The kit's own dates are shifted together so its newest post lands 40 minutes before now; every
// relative date (ages, windows, countdowns, weeks) derives from CLOCK.
export const DEMO_NOW = Date.UTC(2026, 11, 23, 18, 0, 0); // 12:00 PM CST
{
  const latest = Math.max(...posts.map((p) => p.publishedAt));
  const shift = DEMO_NOW - 40 * 60000 - latest;
  posts.forEach((p) => { p.publishedAt += shift; });
}
// Rising photographers posted recently: Elena's first post is 3 weeks old, Sophie's 6 weeks.
const FIRST_POSTS = { elena: [21, 8], sophie: [42, 12] };
{
  const clock0 = Math.max(...posts.map((p) => p.publishedAt));
  const seen = {};
  posts.forEach((p) => {
    const key = SHOOT_OWNER[p.shootId] || SHOOT_OWNER[p.id];
    const who = key && personByKey(key);
    if (!who || p.handle === "@autohdr") return;
    Object.assign(p, { author: who.name, handle: who.handle, avatar: who.src });
    const days = FIRST_POSTS[key];
    if (days) { const n = seen[key] = (seen[key] || 0) + 1; p.publishedAt = clock0 - (days[n - 1] ?? days.at(-1)) * DAY + n * 3600000; }
  });
  // Nora is Rising, so her first post stays inside the 90 day window. Her posts keep their order.
  const nora = posts.filter((p) => p.handle === "@nora.patel").sort((a, b) => a.publishedAt - b.publishedAt);
  const floor = clock0 - 75 * DAY;
  if (nora.length && nora[0].publishedAt < floor) {
    const span = clock0 - nora[0].publishedAt;
    nora.forEach((p) => { p.publishedAt = floor + ((p.publishedAt - nora[0].publishedAt) / span) * (clock0 - floor - DAY); });
  }
}

export const CLOCK = DEMO_NOW;
CLOCK_REF.t = CLOCK;
posts.sort((a, b) => b.publishedAt - a.publishedAt);
// The feed pins the five shot montage first, so it carries big-post engagement.
{
  const pin = posts.find((p) => p.items[0]?.tool?.id === "clip-five-shot-sunlit-architecture-montage" && p.items[0].video);
  if (pin) { const e = postEngagement(pin.id, 0.9); Object.assign(pin, { likes: e.likes, rating: e.rating, ratingCount: e.ratingCount, shares: e.shares, saves: e.saves, views: e.views, recreations: e.recreations }); }
}
posts.forEach((p) => {
  p.tool = p.items[0]?.tool;
  p.toolIds = [...new Set(p.items.map((i) => i.toolId).filter(Boolean))];
  p.toolCreator = p.tool?.creator || "AutoHDR";
  p.comments = threadTotal(commentsFor(p));
});
// Recreations never read lower than the real posts the Post page lists for the same tool.
posts.forEach((p) => {
  const t = p.tool;
  if (!t) { p.recreations = 0; return; }
  const real = new Set(posts.filter((q) => q.id !== p.id && q.handle !== p.handle && q.handle !== "@autohdr" && q.toolIds.includes(t.id)).map((q) => q.id)).size;
  p.recreations = Math.max(p.recreations, Math.min(8, real));
});
export { posts as basePosts, assets as allAssets, mediaOf, toolByDataId };

// ---------- photographers ----------
export const shooterNames = [...new Set(posts.map((p) => p.author))];
const firstPost = {};
posts.forEach((p) => { firstPost[p.author] = Math.min(firstPost[p.author] ?? Infinity, p.publishedAt); });
const postCount = {};
posts.forEach((p) => { postCount[p.author] = (postCount[p.author] || 0) + 1; });
// A "rising" photographer is new, or posts rarely, so the feed can guarantee them exposure.
export const isRising = (author) => Boolean(personFor(author).rising);
export const initials = (name) => name.replace(/^@/, "").split(/[ .]/).filter(Boolean).slice(0, 2).map((s) => s[0].toUpperCase()).join("");

export function postsForTool(toolId) {
  return posts.filter((p) => p.toolIds.includes(toolId));
}

// Made with: real posts that used the tool, plus the tool's own gallery examples when it has none.
export function madeWithFor(tool) {
  const real = postsForTool(tool.id);
  if (real.length >= 4) return real;
  const extras = [];
  const members = tool.members.length ? tool.members : [];
  const urls = [...new Set(members.flatMap((m) => m.examples))].filter(Boolean).slice(0, 8);
  urls.forEach((src, n) => {
    const author = shooterNames[(hash(tool.id) + n * 3) % shooterNames.length];
    extras.push({
      id: `ex-${tool.id}-${n}`, kind: "photo", author, handle: handleOf(author), publishedAt: CLOCK - (n + 1) * 5 * 3600000,
      ...engage(`ex-${tool.id}-${n}`),
      property: tool.name + " example", title: tool.name + " example", toolIds: [tool.id], tool, toolCreator: tool.creator, comments: 0, synthetic: true,
      items: [{ id: `ex-${tool.id}-${n}`, toolId: tool.id, tool, alt: `${tool.name} example ${n + 1}`, src, poster: src, inputs: [], ratio: 1.5 }],
    });
  });
  extras.forEach((x) => { x.comments = threadTotal(commentsFor(x)); });
  return [...real, ...extras];
}

// ---------- scores and boards ----------
// Leaderboard periods. No seasons: This week, This month and All time only.
export const PERIODS = [["week", "This week"], ["month", "This month"], ["all", "All time"]];
const WINDOW = { day: 7, week: 7, month: 30, all: 10000 };
export const postScore = (p, extra = 0) => p.likes + p.rating * 30 + extra;
// Today ranks by momentum: the last week's posts, weighted by how fresh they are.
// Monday 12:00 AM Central Time of the week that contains t. "This week" on the Leaderboard and the Weekly
// challenge share this week. The demo clock is in December, so CT is UTC-6.
export function weekStartOf(t) {
  const CT = -6 * 3600000;
  const d = new Date(t + CT);
  const back = (d.getUTCDay() + 6) % 7;
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - back) - CT;
}
export function periodWeight(p, period, clock = CLOCK) {
  if (period === "week") return p.publishedAt >= weekStartOf(clock) && p.publishedAt <= clock + 7 * DAY ? 1 : 0;
  const age = (clock - p.publishedAt) / DAY;
  if (age > WINDOW[period]) return 0;
  return period === "day" ? Math.exp(-age / 1.5) : 1;
}
export function inWindow(p, period, clock = CLOCK) { return periodWeight(p, period, clock) > 0; }

// Who is signed in. Harold by default. A hidden ?as=handle parameter (for flow checks) switches the
// person and is remembered in isoroom.v1 until sign out. Nothing in the UI mentions it.
function personaHandle() {
  try {
    const q = new URLSearchParams(location.search).get("as") || new URLSearchParams(location.hash.split("?")[1] || "").get("as");
    const raw = localStorage.getItem("isoroom.v1");
    const st = raw ? JSON.parse(raw) : null;
    if (q) {
      const h = "@" + q.replace(/^@/, "");
      if (st) { st.as = h; localStorage.setItem("isoroom.v1", JSON.stringify(st)); }
      return h;
    }
    return st?.as || HAROLD.handle;
  } catch { return HAROLD.handle; }
}
const PERSONA = personByKey(personaHandle());
// A link to a route on this deployment, as people would paste it. Hidden parameters are left out.
export function shareUrl(hash) {
  const u = new URL(location.href);
  ["as", "sample", "example", "from"].forEach((k) => u.searchParams.delete(k));
  u.hash = hash.replace(/^#?/, "#");
  return u.toString();
}
// Download a file this app already has (a result or a post), named after the tool and version.
export function downloadFile(src, name) {
  if (!src) return false;
  const ext = (src.split("?")[0].match(/\.([a-z0-9]{2,4})$/i) || [, "jpg"])[1];
  const a = document.createElement("a");
  a.href = src;
  a.download = `${slug(name || "iso-room")}.${ext}`;
  a.rel = "noopener";
  document.body.appendChild(a);
  a.click();
  a.remove();
  return true;
}
export const ME = PERSONA && PERSONA.handle !== HAROLD.handle && !PERSONA.brand
  ? { name: PERSONA.name, handle: PERSONA.handle, city: (PERSONA.city || "").split(",")[0], since: PERSONA.since || 2019, src: PERSONA.src }
  : { name: "Harold", handle: "@harold.lens", city: "Austin", since: 2019, src: HAROLD.src };

export function ago(t, clock = CLOCK) {
  const d = Math.max(0, clock - t);
  if (d < 3600000) return Math.max(1, Math.round(d / 60000)) + "m";
  if (d < DAY) return Math.round(d / 3600000) + "h";
  if (d < 30 * DAY) return Math.round(d / DAY) + "d";
  return Math.round(d / (30 * DAY)) + "mo";
}
export const compact = (n) => (n >= 10000 ? (n / 1000).toFixed(n >= 100000 ? 0 : 1).replace(/\.0$/, "") + "K" : n >= 1000 ? (n / 1000).toFixed(1).replace(/\.0$/, "") + "K" : String(n));

// Real shoots for "pick from your shoots": the original photos of the first shoots.
export const pickShoots = (K.shoots || []).slice(0, 5).map((s) => ({
  id: s.id, name: s.name,
  photos: s.assets.slice(0, 6).map((a) => ({ src: media(a.inputs?.[0]?.src), alt: `${s.name}, before editing` })).filter((p) => p.src),
}));

export function toolStats(t) {
  const real = postsForTool(t.id).length;
  if (t.created) return { usedIn: real, usesToday: 0, recreated: 0, rating: 0, ratingCount: 0, real };
  const e = toolEngagement(t.id);
  return { usedIn: real + e.uses, usesToday: e.usesToday, recreated: t.recreated, rating: t.rating, ratingCount: t.ratingCount, real };
}

// The creator's own example, shaped like a post so it can be pinned first on Made with.
export function originalPost(t) {
  const ex = t.asset;
  const item = {
    id: `orig-item-${t.id}`, toolId: t.id, tool: t, alt: t.alt || `${t.name}, tool creator’s example`,
    src: t.poster || t.after, poster: t.poster || t.after, video: t.video, before: t.video ? undefined : t.before,
    inputs: (t.collection ? t.collectionExamples : t.inputs.map((i, n) => ({ src: i.example, alt: i.name, timeRanges: i.timeRanges, index: n }))).filter((i) => i.src).map((i, n) => ({ ...i, index: n })),
    timeline: t.timeline, duration: t.duration, ratio: t.ratio,
  };
  const post = {
    id: `orig-${t.id}`, kind: t.video ? "video" : "photo", author: t.creator, handle: t.creatorHandle, publishedAt: CLOCK - 20 * DAY,
    ...engage(`orig-${t.id}`), rating: t.rating, ratingCount: t.ratingCount, property: `${t.name}, tool creator’s example`, title: t.name,
    items: [item], tool: t, toolIds: [t.id], toolCreator: t.creator, comments: 0, original: true,
  };
  post.comments = threadTotal(commentsFor(post));
  return post;
}

// Avatars are the headshots in assets/people. A name, a handle or a person key finds the photo.
// Anyone without a headshot gets initials on a teal circle (the Avatar component does that).
export const avatarOf = (name) => personByKey(name)?.src ?? null;

