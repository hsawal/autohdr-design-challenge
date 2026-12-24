import { tools } from "./data";

// Ask ISO Room: a scripted keyword match over the real catalog. No model, no network.
const HINTS = [
  [/twilight|dusk|blue hour|night|lit/, "Twilight works best on a daytime exterior with the sky in view."],
  [/pool|water|terrace|lake|coast|ocean/, "Water and pools read best in a wide exterior."],
  [/sun|window|warm|golden|light/, "Window light is the look. Use rooms where sun lands on a surface."],
  [/vacant|empty|stag|furnish|declutter|clean/, "Empty rooms need clear floors and straight lines."],
  [/tour|walkthrough|music|luxury|penthouse|cinematic/, "A tour needs a full set of shots from one shoot."],
  [/sky|cloud|rain|overcast|grey|gray/, "Only the sky changes here. Keep open sky above the roofline."],
];
const STOP = new Set(["with", "the", "and", "for", "a", "an", "of", "in", "on", "my", "to", "make", "get", "want", "like"]);

export function matchIntent(text, pool = tools) {
  const words = text.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 2 && !STOP.has(w));
  if (!words.length) return { words, picks: [], reason: "" };
  const scored = pool.map((t) => {
    const hay = `${t.name} ${t.summary} ${t.categories.join(" ")}`.toLowerCase();
    const hits = words.filter((w) => hay.includes(w));
    return { t, hits, score: hits.length * 10 + t.rating };
  }).filter((x) => x.hits.length).sort((a, b) => b.score - a.score);
  const picks = scored.slice(0, 3).map((x) => x.t);
  const hint = HINTS.find(([re]) => re.test(text.toLowerCase()))?.[1];
  const reason = picks.length
    ? `Matched on ${[...new Set(scored.slice(0, 3).flatMap((x) => x.hits))].slice(0, 3).join(", ")}. ${hint ?? "Pick one and add your photos."}`
    : "No exact match. Try a look like twilight, sunlit rooms or a tour.";
  return { words, picks, reason };
}
export const INTENTS = [
  { id: "twilight", label: "Twilight", re: /twilight|dusk|blue hour/i },
  { id: "sunlit", label: "Relight", re: /sun|window|light/i },
  { id: "vacant", label: "Vacant staging", re: /vacant|empty|staging|declutter|furnish/i },
  { id: "luxury", label: "Luxury Homes", re: /luxury|penthouse|estate/i },
  { id: "cinematic", label: "Cinematic Movements", re: /cinematic|montage|reveal|push/i },
  { id: "sky", label: "Better sky", re: /sky|cloud|rain/i },
];
