import React from "react";

// Badge illustrations for ISO Room. Hand-built SVG on a 64 unit grid, drawn as one set:
// a neutral grey base, one tier tint for the rim and the motif (duotone), a 1.5 line at 64px and one soft
// inner highlight. Ranks sit on a shield, Craft on a round seal, Community on a hexagon.
// Tints: copper (tier 1), steel (tier 2), mint (top tier and Held #1 only). Locked badges draw grey.
export const TINT = { copper: "#b9825a", steel: "#a8b3bd", mint: "#30d4f1", locked: "#8a8a8a" };
const BASE = "#1f2124"; // neutral base fill
const BASE_LINE = "#3a3d42"; // inner frame line

const poly = (n, r, rot = -90, cx = 32, cy = 32) => Array.from({ length: n }, (_, i) => {
  const a = ((rot + (360 / n) * i) * Math.PI) / 180;
  return `${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`;
}).join(" ");
// Seal edge: 32 points alternating between two radii, so the rim reads as a pressed seal.
const seal = (r1, r2, n = 32) => Array.from({ length: n }, (_, i) => {
  const a = ((-90 + (360 / n) * i) * Math.PI) / 180, r = i % 2 ? r2 : r1;
  return `${(32 + r * Math.cos(a)).toFixed(2)},${(32 + r * Math.sin(a)).toFixed(2)}`;
}).join(" ");
const star = (cx, cy, R, r) => Array.from({ length: 10 }, (_, i) => {
  const a = ((-90 + 36 * i) * Math.PI) / 180, rr = i % 2 ? r : R;
  return `${(cx + rr * Math.cos(a)).toFixed(2)},${(cy + rr * Math.sin(a)).toFixed(2)}`;
}).join(" ");

const SHIELD = "M32 4.5 L53 11 V29.5 C53 43.5 44 53.5 32 59.5 C20 53.5 11 43.5 11 29.5 V11 Z";
const SHIELD_IN = "M32 9 L48.5 14.2 V29.8 C48.5 41 41.4 49.4 32 54.4 C22.6 49.4 15.5 41 15.5 29.8 V14.2 Z";
const SHIELD_HI = "M32 9 L48.5 14.2 V22 C40 19.5 25 19.5 15.5 23 V14.2 Z";

// The frame for a category. tint colors the rim, everything else stays neutral.
function Frame({ shape, tint }) {
  if (shape === "shield") return (
    <>
      <path d={SHIELD} fill={BASE} stroke={tint} strokeWidth="1.5" strokeLinejoin="round" />
      <path d={SHIELD_HI} fill="#fff" opacity="0.05" />
      <path d={SHIELD_IN} fill="none" stroke={BASE_LINE} strokeWidth="1.5" strokeLinejoin="round" />
    </>
  );
  if (shape === "seal") return (
    <>
      <polygon points={seal(28.5, 26.6)} fill={BASE} stroke={tint} strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M12.5 26 A20 20 0 0 1 51.5 26 C42 22 22 22 12.5 26 Z" fill="#fff" opacity="0.05" />
      <circle cx="32" cy="32" r="21.5" fill="none" stroke={BASE_LINE} strokeWidth="1.5" />
    </>
  );
  return (
    <>
      <polygon points={poly(6, 28.5)} fill={BASE} stroke={tint} strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M32 9.5 L51.5 20.7 V25 C41 21 23 21 12.5 25 V20.7 Z" fill="#fff" opacity="0.05" />
      <polygon points={poly(6, 23)} fill="none" stroke={BASE_LINE} strokeWidth="1.5" strokeLinejoin="round" />
    </>
  );
}

// Shared drawing props for a motif: tinted line, tinted fill at low opacity for the second tone.
const L = (t) => ({ fill: "none", stroke: t, strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" });
const F = (t) => ({ fill: t, fillOpacity: 0.2, stroke: t, strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" });

// ---------- motifs, one per badge ----------
export function HeldOneArt({ t }) { // crown
  return (<g>
    <path d="M20.5 39 L22 26.5 L28 32 L32 23.5 L36 32 L42 26.5 L43.5 39 Z" {...F(t)} />
    <path d="M20.5 42.5 H43.5" {...L(t)} />
    <circle cx="22" cy="25" r="1.4" fill={t} /><circle cx="32" cy="22" r="1.4" fill={t} /><circle cx="42" cy="25" r="1.4" fill={t} />
  </g>);
}
export function TopFiveArt({ t }) { // podium with a star over the top step
  return (<g>
    <path d="M20 44 V36 H26 V31 H38 V38 H44 V44 Z" {...F(t)} />
    <path d="M26 36 V44 M38 38 V44" {...L(t)} />
    <polygon points={star(32, 23.5, 4.6, 2)} {...F(t)} />
  </g>);
}
export function DailyWinnerArt({ t }) { // stopwatch with a check
  return (<g>
    <circle cx="32" cy="34" r="10" {...F(t)} />
    <path d="M29.5 21.5 H34.5 M32 21.5 V24 M40 26.5 L42 24.5" {...L(t)} />
    <path d="M27.5 34.2 L30.8 37.4 L36.6 30.8" {...L(t)} />
  </g>);
}
export function StreakArt({ t }) { // flame
  return (<g>
    <path d="M32 21 C35 26 40 28.5 40 35.5 C40 40.5 36.4 44 32 44 C27.6 44 24 40.5 24 35.8 C24 31.5 26.6 29.5 28.2 27 C28.6 30 29.8 31.4 31 32 C30.6 27.8 31.2 24.4 32 21 Z" {...F(t)} />
    <path d="M32 44 C29.8 44 28.6 42.2 28.6 40.4 C28.6 38 30.4 36.8 31.4 35 C32.6 37 35.4 38.2 35.4 40.6 C35.4 42.4 34 44 32 44 Z" {...L(t)} />
  </g>);
}
export function OutdoorArt({ t }) { // house with the sun setting behind it
  return (<g>
    <path d="M19 41 A13 13 0 0 1 45 41" {...L(t)} opacity="0.7" />
    <path d="M24 41 V33 L32 26.5 L40 33 V41" {...F(t)} />
    <path d="M30 41 V36 H34 V41 M16 41 H48" {...L(t)} />
  </g>);
}
export function TwilightArt({ t }) { // crescent moon over a roofline
  return (<g>
    <path d="M37.5 18.5 A7 7 0 1 0 44.5 27.5 A5.6 5.6 0 1 1 37.5 18.5 Z" {...F(t)} />
    <path d="M16 44 V36 L25 29 L34 36 V44 M34 39 H40 V33 L44 30 L48 33 V44 M14 44 H50" {...L(t)} />
    <rect x="22.5" y="37" width="5" height="4" rx="0.5" fill={t} fillOpacity="0.55" />
  </g>);
}
export function InteriorArt({ t }) { // window with light rays falling into the room
  return (<g>
    <rect x="19" y="18" width="14" height="16" rx="1" {...F(t)} />
    <path d="M26 18 V34 M19 26 H33" {...L(t)} />
    <path d="M33 22 L46 37 M33 28 L44 41 M30 34 L38 44" {...L(t)} opacity="0.7" />
    <path d="M16 44 H48" {...L(t)} />
  </g>);
}
export function DroneArt({ t }) { // quadcopter from above
  return (<g>
    <rect x="28" y="28" width="8" height="8" rx="2" {...F(t)} />
    <path d="M28.5 28.5 L23 23 M35.5 28.5 L41 23 M28.5 35.5 L23 41 M35.5 35.5 L41 41" {...L(t)} />
    <circle cx="21.5" cy="21.5" r="4.5" {...L(t)} /><circle cx="42.5" cy="21.5" r="4.5" {...L(t)} />
    <circle cx="21.5" cy="42.5" r="4.5" {...L(t)} /><circle cx="42.5" cy="42.5" r="4.5" {...L(t)} />
  </g>);
}
export function VideoArt({ t }) { // film clapper
  return (<g>
    <rect x="19" y="30" width="26" height="14" rx="1.5" {...F(t)} />
    <path d="M19 30 L44 23.5 L45.2 27.6 L19.6 33.8" {...L(t)} />
    <path d="M25 28.4 L27.6 32.2 M31.5 26.7 L34 30.6 M38 25 L40.4 28.9" {...L(t)} />
  </g>);
}
export function StagingArt({ t }) { // sofa
  return (<g>
    <path d="M22 33 V28 C22 26.3 23.3 25 25 25 H39 C40.7 25 42 26.3 42 28 V33" {...L(t)} />
    <path d="M18 34 C18 32.3 19.3 31 21 31 C22.7 31 24 32.3 24 34 V36 H40 V34 C40 32.3 41.3 31 43 31 C44.7 31 46 32.3 46 34 V41 H18 Z" {...F(t)} />
    <path d="M21 41 V44 M43 41 V44" {...L(t)} />
  </g>);
}
function aperture(cx, cy, r, t) {
  const inner = 0.42 * r;
  const blades = Array.from({ length: 6 }, (_, i) => {
    const a = ((i * 60 - 90) * Math.PI) / 180, b = ((i * 60 - 30) * Math.PI) / 180;
    return `M${(cx + inner * Math.cos(a)).toFixed(2)} ${(cy + inner * Math.sin(a)).toFixed(2)} L${(cx + r * Math.cos(b + 0.35)).toFixed(2)} ${(cy + r * Math.sin(b + 0.35)).toFixed(2)}`;
  }).join(" ");
  return (<g>
    <circle cx={cx} cy={cy} r={r} {...F(t)} />
    <polygon points={poly(6, inner, -90, cx, cy)} {...L(t)} />
    <path d={blades} {...L(t)} />
  </g>);
}
export function ToolCreatorArt({ t }) { // aperture with a wrench across it
  return (<g>
    {aperture(29, 30, 10, t)}
    <path d="M36.2 37.2 L44 45" stroke={t} strokeWidth="3.4" strokeLinecap="round" />
    <path d="M38.8 33.4 A4.6 4.6 0 1 1 32.6 39.6 L35 37.2 L36.8 37.2 L36.8 35.4 Z" {...F(t)} />
  </g>);
}
export function TopToolArt({ t }) { // aperture with rising bars
  return (<g>
    {aperture(27, 30, 9.5, t)}
    <path d="M39 44 V38 M43 44 V33 M47 44 V27" {...L(t)} />
    <path d="M17 44 H48" {...L(t)} />
  </g>);
}
export function RecreatedArt({ t }) { // stacked frames
  return (<g>
    <rect x="25" y="19" width="20" height="15" rx="2" {...L(t)} opacity="0.6" />
    <rect x="22" y="24" width="20" height="15" rx="2" {...L(t)} opacity="0.8" />
    <rect x="19" y="29" width="20" height="15" rx="2" {...F(t)} />
    <path d="M22 41 L27 35.5 L30.5 39 L33 36.5 L36 41" {...L(t)} />
  </g>);
}
export function RisingArt({ t }) { // sprout
  return (<g>
    <path d="M32 45 V30" {...L(t)} />
    <path d="M32 33 C32 27 28 23.5 21.5 23.5 C21.5 29.5 25.5 33 32 33 Z" {...F(t)} />
    <path d="M32 30 C32 24.5 35.8 20.5 42.5 20.5 C42.5 26.5 38.6 30 32 30 Z" {...F(t)} />
    <path d="M25 45 H39" {...L(t)} />
  </g>);
}
export function RaterArt({ t }) { // a pair of stars, one picked
  return (<g>
    <polygon points={star(26, 34, 9, 3.9)} {...F(t)} />
    <polygon points={star(41.5, 26, 5.6, 2.4)} {...L(t)} />
  </g>);
}
export function FirstPostArt({ t }) { // camera
  return (<g>
    <path d="M18 27 C18 25.9 18.9 25 20 25 H25 L27.5 21.5 H36.5 L39 25 H44 C45.1 25 46 25.9 46 27 V41 C46 42.1 45.1 43 44 43 H20 C18.9 43 18 42.1 18 41 Z" {...F(t)} />
    <circle cx="32" cy="34" r="5.5" {...L(t)} />
    <circle cx="41.5" cy="29" r="1" fill={t} />
  </g>);
}

export const ART = {
  held1: HeldOneArt, top5: TopFiveArt, daily: DailyWinnerArt, streak: StreakArt,
  outdoor: OutdoorArt, twilight: TwilightArt, interior: InteriorArt, drone: DroneArt, video: VideoArt, staging: StagingArt,
  creator: ToolCreatorArt, toptool: TopToolArt, recreated: RecreatedArt, rising: RisingArt, rater: RaterArt, first: FirstPostArt,
};

// One badge illustration. tint is a TINT key. locked draws the whole badge in grey.
export function BadgeArt({ id, shape, tint = "steel", locked = false, size = 64, title, className }) {
  const Motif = ART[id];
  const t = TINT[locked ? "locked" : tint] || TINT.steel;
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 64 64" role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true} focusable="false"
      style={locked ? { opacity: 0.4 } : undefined}>
      <Frame shape={shape} tint={t} />
      {Motif && <Motif t={t} />}
    </svg>
  );
}
