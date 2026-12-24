// Editor settings: which sections a tool shows, the default value of every control, and per-tool overrides.
// Everything is simulated. Values drive live CSS filters on the canvas and are stored with each version.
import { hash } from "./data";

export const SECTION_IDS = ["inputs", "adjust", "light", "sky", "style", "output"];

// Slider specs: min, max, step, default and how the value reads in mono.
const signed = (v, d = 0) => (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v).toFixed(d);
export const SLIDERS = {
  exposure: { label: "Exposure", min: -2, max: 2, step: 0.1, def: 0, fmt: (v) => `${signed(v, 1)} EV` },
  contrast: { label: "Contrast", min: -100, max: 100, step: 1, def: 0, fmt: (v) => signed(v) },
  highlights: { label: "Highlights", min: -100, max: 100, step: 1, def: 0, fmt: (v) => signed(v) },
  shadows: { label: "Shadows", min: -100, max: 100, step: 1, def: 0, fmt: (v) => signed(v) },
  temp: { label: "Temperature", min: 3000, max: 8000, step: 50, def: 5500, fmt: (v) => `${v}K` },
  tint: { label: "Tint", min: -50, max: 50, step: 1, def: 0, fmt: (v) => signed(v) },
  vertical: { label: "Vertical correction", min: 0, max: 100, step: 1, def: 80, fmt: (v) => `${v}%` },
  glow: { label: "Window glow", min: 0, max: 100, step: 1, def: 40, fmt: (v) => `${v}%` },
  sun: { label: "Sun angle", min: 0, max: 90, step: 1, def: 35, fmt: (v) => `${v}°` },
  warmth: { label: "Lamp warmth", min: 2200, max: 4500, step: 50, def: 2900, fmt: (v) => `${v}K` },
  clouds: { label: "Cloud amount", min: 0, max: 100, step: 1, def: 30, fmt: (v) => `${v}%` },
  strength: { label: "Strength", min: 0, max: 100, step: 1, def: 70, fmt: (v) => `${v}` },
};

export const SKIES = [
  { id: "clear", label: "Clear" },
  { id: "dusk", label: "Dusk" },
  { id: "blue", label: "Blue hour" },
  { id: "overcast", label: "Overcast" },
  { id: "golden", label: "Golden" },
];
// The sky is a soft-light gradient over the top of the frame. Cloud amount adds a grey veil.
export const SKY_LAYER = {
  clear: "linear-gradient(180deg, rgb(110 170 255 / 45%), transparent 55%)",
  dusk: "linear-gradient(180deg, rgb(255 120 80 / 60%), rgb(150 80 170 / 30%) 40%, transparent 65%)",
  blue: "linear-gradient(180deg, rgb(30 60 170 / 70%), rgb(40 70 160 / 30%) 45%, transparent 70%)",
  overcast: "linear-gradient(180deg, rgb(170 175 185 / 65%), transparent 60%)",
  golden: "linear-gradient(180deg, rgb(255 180 70 / 60%), rgb(255 150 60 / 20%) 45%, transparent 70%)",
};

export const PHOTO_ASPECTS = [{ value: "native", label: "Native" }, { value: "3:2", label: "3:2" }, { value: "4:5", label: "4:5" }, { value: "9:16", label: "9:16" }];
export const RESOLUTIONS = [{ value: "2k", label: "2K" }, { value: "4k", label: "4K" }, { value: "mls", label: "MLS-ready" }];
export const FORMATS = [{ value: "jpeg", label: "JPEG" }, { value: "png", label: "PNG" }, { value: "tiff", label: "TIFF" }];

const BASE = {
  adjust: { exposure: 0, contrast: 0, highlights: 0, shadows: 0, temp: 5500, tint: 0, vertical: 80 },
  light: { glow: 40, interior: true, sun: 35, warmth: 2900 },
  sky: { preset: "clear", clouds: 30 },
  style: { strength: 70, match: false, notes: "" },
};

// Per type: the sections shown and the defaults that differ from BASE.
const TYPE_DEFAULTS = {
  "photo-models": { sections: ["inputs", "adjust", "light", "sky", "style", "output"], output: { aspect: "native", resolution: "4k", format: "jpeg" } },
  "photo-presets": { sections: ["inputs", "adjust", "light", "sky", "style", "output"], style: { strength: 80 }, output: { aspect: "native", resolution: "4k", format: "jpeg" } },
  "video-templates": { sections: ["inputs", "adjust", "light", "sky", "style", "output"], output: { duration: "native", music: true, safe: false } },
  "video-presets": { sections: ["inputs", "adjust", "light", "sky", "style", "output"], output: { duration: "native", music: true, safe: false } },
};

// Per tool: anything a tool needs that its type does not give it.
const TOOL_OVERRIDES = {
  "clip-five-shot-sunlit-architecture-montage": { light: { sun: 28, glow: 55 }, style: { strength: 75 } },
  "model-twilight-pink": { sky: { preset: "dusk", clouds: 20 }, light: { interior: true, glow: 70 } },
  "model-twilight-purple": { sky: { preset: "dusk", clouds: 25 }, light: { glow: 70 } },
  "model-twilight-golden": { sky: { preset: "golden", clouds: 15 }, light: { glow: 60 } },
};

const merge = (a, b) => {
  const out = { ...a };
  Object.entries(b || {}).forEach(([k, v]) => { out[k] = v && typeof v === "object" && !Array.isArray(v) ? { ...(a[k] || {}), ...v } : v; });
  return out;
};

export function sectionsFor(tool) {
  const o = TOOL_OVERRIDES[tool.id];
  if (o?.sections) return o.sections;
  const base = TYPE_DEFAULTS[tool.type]?.sections || ["inputs", "style", "output"];
  return base;
}

export function defaultsFor(tool) {
  const { sections, ...typeVals } = TYPE_DEFAULTS[tool.type] || {};
  const { sections: _s, ...toolVals } = TOOL_OVERRIDES[tool.id] || {};
  return merge(merge(BASE, typeVals), toolVals);
}

// Recreate: the source post's settings. Deterministic per post, so the same post always fills the same way.
const NOTES = ["Keep verticals straight. Pull the windows so the view reads.", "Warm the lamps, keep the whites neutral.", "Soft sky, no blown highlights on the facade.", "Match the dusk glow from the original."];
export function prefillFromPost(post, tool) {
  const d = defaultsFor(tool);
  const h = hash(post.id + tool.id);
  const pick = (arr, k) => arr[(h >> k) % arr.length];
  return merge(d, {
    adjust: { exposure: Math.round(((h % 9) - 3) / 10 * 10) / 10, contrast: (h % 30) - 8, highlights: -((h >> 3) % 40), shadows: (h >> 5) % 35, temp: 5200 + ((h >> 7) % 12) * 50, tint: ((h >> 9) % 9) - 4 },
    light: { glow: 45 + ((h >> 4) % 40), sun: 20 + ((h >> 6) % 40) },
    sky: { preset: /twilight|dusk|night/i.test(`${post.title} ${tool.name}`) ? "dusk" : pick(["clear", "golden", "blue"], 2), clouds: 10 + ((h >> 8) % 50) },
    style: { strength: 60 + (h % 35), match: true, notes: pick(NOTES, 3) },
  });
}

// The live preview: Adjust, Light and Style as one CSS filter string.
export function cssFilter(p, sections) {
  const has = (s) => sections.includes(s);
  const a = has("adjust") ? p.adjust : BASE.adjust;
  const l = has("light") ? p.light : { ...BASE.light, glow: 40 };
  const st = has("style") ? p.style : BASE.style;
  const warm = Math.max(0, (a.temp - 5500) / 2500);
  const cool = Math.max(0, (5500 - a.temp) / 2500);
  const lamp = has("light") && l.interior ? Math.max(0, (3300 - l.warmth) / 1100) * 0.12 : 0;
  const bright = 1 + a.exposure * 0.22 + (l.glow - 40) / 500 + a.shadows / 900 + a.highlights / 1500;
  const contrast = 1 + a.contrast / 220 - a.shadows / 1100 + a.highlights / 1400;
  const sat = 0.9 + st.strength / 400 - cool * 0.08;
  return [
    `brightness(${bright.toFixed(3)})`,
    `contrast(${contrast.toFixed(3)})`,
    `saturate(${sat.toFixed(3)})`,
    `sepia(${(warm * 0.35 + lamp).toFixed(3)})`,
    `hue-rotate(${(a.tint * 0.4 - cool * 12).toFixed(1)}deg)`,
  ].join(" ");
}

// A short slot hint from the tool's long instruction, like "Exterior, distant view".
export function shortHint(desc = "", name = "") {
  const d = `${desc} ${name}`.toLowerCase();
  if (/distant view/.test(d)) return "Exterior, distant view";
  if (/sky above|exterior and sky/.test(d)) return "Exterior, full sky";
  if (/golden hour|sunset/.test(d)) return "Exterior, golden hour";
  if (/light hitting|sunlit/.test(d)) return "Interior, window light";
  if (/window/.test(d) && /sky/.test(d)) return "Interior, windows with sky";
  if (/exterior|front of the home|facade/.test(d)) return "Exterior, straight on";
  if (/bracket|raw/.test(d)) return "RAW brackets or JPEG";
  if (/room|interior/.test(d)) return "Interior, wide angle";
  const first = desc.split(/[.,]/)[0].trim();
  return first.length > 40 ? first.slice(0, 38) + "…" : first || "One clear photo";
}

export const VIDEO_DURATIONS = (native) => [
  { value: "native", label: "Native" },
  { value: "15", label: "0:15" },
  { value: "30", label: "0:30" },
];

export const GEN_STEPS = ["Reading the light…", "Balancing windows…", "Adding sky…", "Finishing"];
