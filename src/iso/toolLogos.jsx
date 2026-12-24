// Tool logos: a deterministic inline SVG mark for every tool, built from the tool itself.
// Container shape by type (the Achievements badge family): photo model = rounded square,
// photo preset = circle, video template = 4:3 rounded rectangle, video preset = squircle with a
// play notch. Center motif by starter category, in 1.5px line work that reads at 40px. A seeded
// accent from 8 muted tones (a subtle 2-stop tint, no neon, no glow) and the tool's initials keep
// tools in the same category distinct. Duotone on surface-2 with a 1px line ring.
import React, { useId } from "react";
import { catsOf } from "./categories";

// 8 muted tones: slate, sage, sand, clay, stone, olive, terracotta, mauve grey. No purple, no teal
// (mint stays the only blue-green), no neon.
export const LOGO_TONES = ["#8fa9bf", "#93b59c", "#c4a57e", "#bf9090", "#a9a08f", "#b9ad78", "#c2937a", "#b3a1a0"];

const hashStr = (s) => { let h = 2166136261; for (const ch of String(s)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const initialsOf = (name = "") => name.replace(/\(.*?\)/g, "").split(/[\s-]+/).filter((w) => /[A-Za-z0-9]/.test(w)).slice(0, 2).map((w) => w[0].toUpperCase()).join("");

// Starter category id (slug of the label) to motif.
const MOTIF_BY_CAT = {
  twilight: "moon", relight: "sun", editorial: "aperture", people: "figure", cars: "car", weather: "cloud",
  construction: "crane", aesthetics: "brush", trendy: "burst", "trendy-reels": "burst", "trendy-effects": "burst",
  timelapses: "clock", "basic-movements": "path", "cinematic-movements": "path", transitions: "frames",
  "lifestyle-shots": "sofa", "luxury-homes": "columns", "basic-homes": "house", cinematic: "film",
  "autohdr-models": "stack", "creator-models": "monogram",
};
const MOTIF_BY_TYPE = { "photo-models": "stack", "photo-presets": "brush", "video-templates": "film", "video-presets": "path" };

// What the mark is made of. seed reshuffles the accent (Create tool's "Shuffle").
export function logoSpec(tool, seed = tool?.logoSeed || 0) {
  let cats = [];
  try { cats = tool?.type ? catsOf(tool) : []; } catch { cats = []; }
  const catId = tool?.categoryId || cats[0]?.id || null;
  let motif = (catId && MOTIF_BY_CAT[catId]) || MOTIF_BY_TYPE[tool?.type] || "stack";
  const autohdr = /autohdr/i.test(tool?.creatorHandle || tool?.creator || "");
  if (tool?.type === "photo-models" && !catId) motif = autohdr ? "stack" : "monogram";
  const h = hashStr(`${tool?.id || tool?.name || "tool"}:${seed}`);
  return {
    shape: tool?.type || "photo-models",
    motif,
    accent: LOGO_TONES[h % LOGO_TONES.length],
    initials: initialsOf(tool?.name),
    monogram: (tool?.creator || tool?.creatorHandle || "?").replace(/^@/, "").charAt(0).toUpperCase(),
  };
}

// Container shapes in a 48 by 48 box.
function Container({ shape, fill, ring }) {
  const common = { fill, stroke: ring, strokeWidth: 1, vectorEffect: "non-scaling-stroke" };
  if (shape === "photo-presets") return <circle cx="24" cy="24" r="22.5" {...common} />;
  if (shape === "video-templates") return <rect x="1.5" y="7.5" width="45" height="33" rx="6" {...common} />;
  if (shape === "video-presets") return (
    <>
      <path d="M24 1.5c13.5 0 22.5 3.6 22.5 22.5S37.5 46.5 24 46.5 1.5 42.9 1.5 24 10.5 1.5 24 1.5z" {...common} />
      <path d="M38 9.5l4 2.5-4 2.5z" fill={ring} stroke="none" />
    </>
  );
  return <rect x="1.5" y="1.5" width="45" height="45" rx="11" {...common} />;
}

// Motifs drawn around the center (14 to 34). The stroke width is set from the rendered size, so the
// line work is 1.5px at 24, 40, 56 and 96px alike.
const M = {
  moon: <><path d="M13 32l11-8 11 8" /><path d="M16 30.5V34h16v-3.5" /><path d="M30.5 12.5a5 5 0 1 0 4.5 7 4 4 0 0 1-4.5-7z" /></>,
  sun: <><circle cx="24" cy="24" r="4.5" />{[0, 45, 90, 135, 180, 225, 270, 315].map((a) => { const r = (a * Math.PI) / 180; return <path key={a} d={`M${24 + 7.5 * Math.cos(r)} ${24 + 7.5 * Math.sin(r)}L${24 + 10.5 * Math.cos(r)} ${24 + 10.5 * Math.sin(r)}`} />; })}</>,
  aperture: <><circle cx="24" cy="24" r="10.5" />{[0, 60, 120, 180, 240, 300].map((a) => { const r = (a * Math.PI) / 180, r2 = ((a + 75) * Math.PI) / 180; return <path key={a} d={`M${24 + 4.5 * Math.cos(r)} ${24 + 4.5 * Math.sin(r)}L${24 + 10.5 * Math.cos(r2)} ${24 + 10.5 * Math.sin(r2)}`} />; })}</>,
  figure: <><circle cx="24" cy="17" r="3.5" /><path d="M16 34c0-5 3.6-8 8-8s8 3 8 8" /></>,
  car: <><path d="M14 30v-4l3.5-6.5h13L34 26v4z" /><path d="M18.5 21.5h11" /><circle cx="18.5" cy="26.8" r="1.2" /><circle cx="29.5" cy="26.8" r="1.2" /><path d="M16.5 30v3M31.5 30v3" /></>,
  cloud: <path d="M17.5 31.5h13.5a5 5 0 0 0 .6-9.97A7 7 0 0 0 18.3 20a5.75 5.75 0 0 0-.8 11.5z" />,
  crane: <><path d="M18 34V14" /><path d="M13 16.5h21" /><path d="M18 14l12 2.5" /><path d="M30.5 16.5V23" /><path d="M28.5 25.5h4" /><path d="M14.5 34h7" /></>,
  brush: <><path d="M32 13.5L23 25" /><path d="M23 25c-3.2-.3-5.6 1.8-5.6 4.7 0 2-1 3.2-3 3.6 4.6 1.2 9.6-.2 10.8-4.4" /></>,
  burst: <path d="M24 13v6.5M24 28.5V35M13 24h6.5M28.5 24H35M16.6 16.6l3.8 3.8M27.6 27.6l3.8 3.8M31.4 16.6l-3.8 3.8M20.4 27.6l-3.8 3.8" />,
  clock: <><circle cx="24" cy="24" r="10.5" /><path d="M24 17.5V24l4.5 3" /></>,
  path: <><rect x="17" y="13.5" width="14" height="9.5" rx="2" /><circle cx="24" cy="18.25" r="2.5" /><path d="M12 33c6-6 18 3.5 24-3" strokeDasharray="2.5 2.5" /></>,
  frames: <><rect x="13.5" y="15" width="14.5" height="11.5" rx="2" /><rect x="20" y="21.5" width="14.5" height="11.5" rx="2" /></>,
  sofa: <><path d="M14.5 30.5v-6a2 2 0 0 1 4 0v2h11v-2a2 2 0 0 1 4 0v6z" /><path d="M18.5 26.5v-4a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v4" /><path d="M16 30.5v2.5M32 30.5v2.5" /></>,
  columns: <><path d="M13.5 21L24 14l10.5 7z" /><path d="M17 22.5v9.5M21.5 22.5v9.5M26.5 22.5v9.5M31 22.5v9.5" /><path d="M13.5 33.5h21" /></>,
  house: <><path d="M14.5 24.5L24 16l9.5 8.5" /><path d="M17 22.5V33h14V22.5" /><path d="M22 33v-6h4v6" /></>,
  film: <><rect x="15" y="12.5" width="18" height="23" rx="2" /><rect x="20.5" y="16.5" width="7" height="15" rx="1" /><path d="M17.7 16v1.2M17.7 20v1.2M17.7 24v1.2M17.7 28v1.2M17.7 32v1.2M30.3 16v1.2M30.3 20v1.2M30.3 24v1.2M30.3 28v1.2M30.3 32v1.2" /></>,
  stack: <><rect x="15.5" y="13" width="17" height="6" rx="2" /><rect x="13.5" y="21" width="21" height="6" rx="2" /><rect x="15.5" y="29" width="17" height="6" rx="2" /></>,
};

// The mark. size is the rendered square in px (16 to 96). Below 40px the initials are left out.
export function ToolLogo({ tool, size = 56, seed, className, title }) {
  const uid = useId().replace(/:/g, "");
  const s = logoSpec(tool, seed);
  const showInitials = size >= 40 && s.motif !== "monogram" && s.initials;
  return (
    <svg className={["iso-tlogo", className].filter(Boolean).join(" ")} width={size} height={size} viewBox="0 0 48 48"
      role={title ? "img" : undefined} aria-label={title || undefined} aria-hidden={title ? undefined : true} focusable="false"
      data-shape={s.shape} data-motif={s.motif}>
      <defs>
        <linearGradient id={`tl-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={s.accent} stopOpacity="0.24" />
          <stop offset="1" stopColor={s.accent} stopOpacity="0.08" />
        </linearGradient>
      </defs>
      <Container shape={s.shape} fill="rgb(255 255 255 / 7%)" ring="rgb(255 255 255 / 9%)" />
      <Container shape={s.shape} fill={`url(#tl-${uid})`} ring="rgb(255 255 255 / 9%)" />
      {s.motif === "monogram"
        ? <text x="24" y="25" textAnchor="middle" dominantBaseline="central" fill={s.accent} fontFamily="var(--font-serif, Georgia, serif)" fontSize="22">{s.monogram}</text>
        : <g fill="none" stroke={s.accent} strokeWidth={(1.5 * 48) / size} strokeLinecap="round" strokeLinejoin="round">{M[s.motif]}</g>}
      {showInitials && <text x={s.shape === "video-templates" ? 40 : 41} y={s.shape === "video-templates" ? 37.5 : 41.5} textAnchor="end" fill={s.accent} fillOpacity="0.85" fontFamily="var(--font-mono, ui-monospace, monospace)" fontSize="6.5" letterSpacing="0.3">{s.initials}</text>}
    </svg>
  );
}
