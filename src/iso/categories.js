// Tool categories, straight from the starter kit's own preview design. Labels and capitalization are the
// starter's (src/shared/models/config). A tool can sit in more than one category. Membership follows the
// starter's tag mapping over each tool's catalog tags. Tools that exist only in data.js have no catalog
// tags; for those, the starter tags are inferred from the tool's name and summary (INFER), and nothing
// outside the starter's tag vocabulary is ever added.
import { HDR_MODEL_CATALOG_TABS } from "@/shared/models/config/model-catalog-tabs";
import { PHOTO_PRESET_CATEGORIES } from "@/shared/models/config/photo-preset-categories";
import { PROPERTY_TOUR_CATEGORIES } from "@/shared/models/config/property-tour-categories";
import { FEATURED_VIDEO_PRESET_ID, VIDEO_PRESET_CATEGORIES } from "@/shared/models/config/video-preset-categories";
import { tools } from "./data";

const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const ALL_LABEL = { "photo-models": "All Photo Models", "photo-presets": "All Photo Presets", "video-templates": "All Video Templates", "video-presets": "All Video Presets" };
export const FEATURED_VIDEO_PRESET = FEATURED_VIDEO_PRESET_ID;

// [{ id, label, tags, featured }] per type, in the starter's order. "All …" is not in the list.
export const CATEGORIES = {
  "photo-models": HDR_MODEL_CATALOG_TABS.filter((t) => t.value !== "all").map((t) => ({ id: slug(t.label), label: t.label, tags: [t.value] })),
  "photo-presets": PHOTO_PRESET_CATEGORIES.map((c) => ({ id: slug(c.label), label: c.label, tags: c.tags })),
  "video-templates": PROPERTY_TOUR_CATEGORIES.map((c) => ({ id: slug(c.label), label: c.label, tags: [c.value], featured: c.featuredAssetId })),
  "video-presets": VIDEO_PRESET_CATEGORIES.map((c) => ({ id: slug(c.label), label: c.label, tags: c.tags })),
};

// Starter tags inferred for tools without catalog tags, from words in their name and summary.
const INFER = {
  "photo-models": [[/./, (t) => (t.creator === "AutoHDR" ? "AutoHDR models" : "Creator models")]],
  "photo-presets": [[/twilight|dusk|night|midnight|evening/i, "Twilight"], [/golden|sunset/i, "Golden Hour"], [/natural|daylight/i, "Natural Light"], [/flash|fire|creative|detail|generator/i, "Creative"], [/moody|noir|dark/i, "Moody"], [/cinematic|film|grade/i, "Cinematic Grade"]],
  "video-templates": [[/rizz|vice|reel|trend/i, "Trendy Reels"], [/last light|rain|evening|cinematic/i, "Cinematic"], [/living|allure|floor|penthouse|luxury|estate/i, "Luxury Homes"], [/lifestyle/i, "Lifestyle"], [/basic|simple/i, "Basic Homes"]],
  "video-presets": [[/orbit/i, "Orbit"], [/season|snow|summer/i, "Seasonal"], [/twilight|day to night|night/i, "Day to Night"], [/relight|sun/i, "Sun Flare"], [/boomerang|composite|storyboard|slideshow|voiceover/i, "Creative"], [/montage|detail|interior/i, "Gimbal"], [/tour|overview|highlights|commercial/i, "Tracking"], [/transition|conversion/i, "Transitions"]],
};
const tagCache = new Map();
export function tagsOf(t) {
  if (tagCache.has(t.id)) return tagCache.get(t.id);
  let tags = [...t.categories];
  if (!tags.length) {
    const hay = `${t.name} ${t.summary}`;
    (INFER[t.type] || []).forEach(([rx, tag]) => { if (rx.test(hay)) tags.push(typeof tag === "function" ? tag(t) : tag); });
    tags = [...new Set(tags)];
  }
  tagCache.set(t.id, tags);
  return tags;
}
export const inferred = (t) => !t.categories.length;
export const catsOf = (t) => (CATEGORIES[t.type] || []).filter((c) => c.tags.some((g) => tagsOf(t).includes(g)));
export const catById = (type, id) => (CATEGORIES[type] || []).find((c) => c.id === id) || null;
export const inCat = (t, cat) => !cat || cat.tags.some((g) => tagsOf(t).includes(g));

// The featured card for a category: the starter's featuredAssetId, or the featured video preset where it fits.
export function featuredFor(type, cat) {
  if (cat?.featured) return cat.featured;
  if (type === "video-presets") { const f = tools.find((t) => t.id === FEATURED_VIDEO_PRESET_ID); return f && inCat(f, cat) ? f.id : null; }
  return null;
}

// "Photo preset · Twilight · Relight" for Tool pages, Made with headers, the editor and spec rows.
export function metaLine(t, single) {
  const cats = catsOf(t).map((c) => c.label);
  return [single, ...cats].filter(Boolean).join(" · ");
}

// Video presets: the starter's input mode, shown as the "You bring" chip and used for editor slots.
const PRESET_CAPTIONS = {
  "Warm Bathroom Shadow Detail and Reveal": "Just End Frame",
  "Courtyard Sunrise and Coastal Rush Montage": "Start Frame + End Frame",
  "Exterior Lights Out and Interior Reveal": "Just Start Frame",
  "Pool Terrace Lifestyle": "Reference Photo",
};
export function inputModeOf(t) {
  if (t.type !== "video-presets") return null;
  return PRESET_CAPTIONS[t.name] ?? ((t.labels || []).includes("video-to-video") || /video to video/i.test(t.name) ? "Video to Video" : "Photo to Video");
}
