// The Weekly challenge: this week's brief, its timeline on the demo clock, the past weeks with their winners,
// and next week's prompt. Entries are real posts matched by space type (spaces.json via spaceOf) and the
// prompt's words; winners are real people, consistent with their Weekly challenge winner badges.
// Timeline (Central Time): entries Mon 12:00 AM to Sun 11:59 PM, rating runs all week and 24 hours past
// close (Mon 11:59 PM), winners Tue 9 AM.
import { CLOCK, DAY, weekStartOf } from "./data";
export { weekStartOf };
import { spaceOf } from "./space";

const HOUR = 3600000, MIN = 60000;
const CT = -6 * HOUR; // Central Standard Time. The demo clock sits in December.
const ctDate = (t) => new Date(t + CT); // read with getUTC* for Central Time fields

const WEEK_START = weekStartOf(CLOCK);

function timeline(start) {
  const closes = start + 7 * DAY - MIN;           // Sun 11:59 PM
  return { start, closes, ratingEnds: closes + DAY, winnersAt: start + 8 * DAY + 9 * HOUR };
}
export const fmtDay = (t, opts) => ctDate(t).toLocaleDateString("en-US", { timeZone: "UTC", ...opts });

const CURRENT = {
  id: `week-${fmtDay(WEEK_START, { year: "numeric", month: "2-digit", day: "2-digit" }).replace(/\//g, "-")}`,
  prompt: "Twilight curb appeal",
  brief: "Shoot a front exterior in the 20 minutes after sunset. Every window lit, sky still blue.",
  space: "exterior",
  test: /twilight|dusk|blue hour|night|evening|lights|sunset/i,
  cat: { type: "photo-presets", id: "twilight" },
  // Day 3 of 7: about half the entries a full week brings.
  base: { entries: 285, photographers: 205 },
  ...timeline(WEEK_START),
};
// Past weeks, newest first. Winner handles match the Weekly challenge winner badges in achievements.js.
const PAST_DEF = [
  { prompt: "Kitchen in natural light", space: "kitchen", test: /kitchen/i, winner: "@caleb.rivers", entries: 588 },
  { prompt: "Primary bedroom calm", space: "bedroom", test: /bed/i, winner: "@mia.laurent", entries: 541 },
  { prompt: "Living room at golden hour", space: "living", test: /living|golden/i, winner: "@zoe.lane", entries: 602 },
  { prompt: "Pool and patio", space: "exterior", test: /pool|patio/i, winner: "@ruby.fischer", entries: 517 },
  { prompt: "Dining room symmetry", space: "dining", test: /dining/i, winner: "@caleb.rivers", entries: 463 },
];
export const NEXT = { prompt: "Drone reveal", start: WEEK_START + 7 * DAY };

export const challenge = CURRENT;
export const challengeWeekLabel = (c = CURRENT) => `Week of ${fmtDay(c.start, { month: "short", day: "numeric" })}`;

// Where the week is, on the demo clock (plus however long this tab has been open, so countdowns tick).
const OPENED = Date.now();
export const nowClock = () => CLOCK + (Date.now() - OPENED);
export function statusAt(t, c = CURRENT) {
  if (t <= c.closes) return "open";
  if (t < c.winnersAt) return "judging";
  return "winners";
}
export const dayOfWeek = (t, c = CURRENT) => Math.min(7, Math.max(1, Math.floor((t - c.start) / DAY) + 1));
// "4d 6h", or "6h 12m" under 24 hours.
export function left(ms) {
  ms = Math.max(0, ms);
  const d = Math.floor(ms / DAY), h = Math.floor((ms % DAY) / HOUR), m = Math.floor((ms % HOUR) / MIN);
  return d >= 1 ? `${d}d ${h}h` : `${h}h ${m}m`;
}

// Entries this week: real posts of the prompt's space that match its words, plus your entries.
const isEntry = (p, c) => !p.synthetic && !p.repostedBy && p.handle !== "@autohdr" && (spaceOf(p) === c.space || c.test.test(`${p.property} ${p.title}`));
export function weekEntries(posts, enteredIds = []) {
  const mine = posts.filter((p) => p.items.some((i) => enteredIds.includes(i.id)) || (p.itemIds && p.itemIds.some((id) => enteredIds.includes(id))));
  const pool = posts.filter((p) => CURRENT.start - 14 * DAY <= p.publishedAt && isEntry(p, CURRENT));
  return [...new Map([...mine, ...pool].map((p) => [p.id, p])).values()];
}
export const entryCount = (posts, enteredIds = []) => CURRENT.base.entries + weekEntries(posts, enteredIds).length;
export const photographerCount = (posts, enteredIds = []) => CURRENT.base.photographers + new Set(weekEntries(posts, enteredIds).map((p) => p.handle)).size;
// Live rank so far: rating, then recreations.
export const byRank = (list) => [...list].sort((a, b) => (b.rating || 0) - (a.rating || 0) || (b.recreations || 0) - (a.recreations || 0));

// Past weeks with their results: the winner's best post in that space first, then the top rated others.
export function pastChallenges(posts) {
  return PAST_DEF.map((d, i) => {
    const start = WEEK_START - (i + 1) * 7 * DAY;
    const pool = posts.filter((p) => !p.synthetic && !p.repostedBy && p.handle !== "@autohdr" && (spaceOf(p) === d.space || d.test.test(`${p.property} ${p.title}`)));
    const ranked = byRank(pool);
    const winPost = ranked.find((p) => p.handle === d.winner) || posts.find((p) => p.handle === d.winner) || null;
    const others = ranked.filter((p) => p !== winPost && p.handle !== d.winner);
    const seen = new Set([d.winner]);
    const rest = others.filter((p) => !seen.has(p.handle) && seen.add(p.handle));
    const top = [winPost, ...rest].filter(Boolean).slice(0, 10);
    return { id: `past-${i + 1}`, ...d, ...timeline(start), label: i === 0 ? "Last week" : challengeWeekLabel({ start }), top, entries: d.entries };
  });
}
