// Achievements: which badges each person has earned, at what tier, since when, and how close they are
// to the next one. Deterministic from the app's own data:
// - ranks from boards.js (this week's and this month's photographer boards),
// - craft from each person's posts (property, title, tool names and alt text), with a lifetime floor from
//   ARCHIVE for work posted before the demo window,
// - community from tool ownership, toolStats uses, post recreations and ratings.
import { useMemo } from "react";
import { BADGES, BADGE_BY_ID, shapeOf, tintOf } from "./badges/defs";
import { CLOCK, DAY, ME, tools, toolStats } from "./data";
import { PEOPLE, HAROLD, AUTOHDR } from "./people";
import { shooterRows } from "./boards";
import { rng } from "./mockEngagement";
import { usePosts } from "./posts";
import { useStore } from "./store";

// Lifetime counts that include work from before the demo window. The visible posts can only raise them.
// weeks: weeks at #1. daily / exterior: Weekly challenge wins. streak: consecutive weeks entered. Craft keys count qualifying posts. rated: pairs rated.
const ARCHIVE = {
  "@harold.lens": { twilight: 27, streak: 1, rated: 512, weeks: 0 },
  "@jordan.hale": { weeks: 5, drone: 14, streak: 9, twilight: 8, rated: 260 },
  "@ryan.ortiz.photo": { drone: 12, streak: 3, video: 3 },
  "@owen.frames": { drone: 7, interior: 6 },
  "@caleb.rivers": { twilight: 38, daily: 2, exterior: 1, streak: 5 },
  "@mia.laurent": { twilight: 13, daily: 1, exterior: 1 },
  "@zoe.lane": { twilight: 54, daily: 1, weeks: 1, rated: 210 },
  "@milesbennett.co": { video: 9, interior: 7 },
  "@hannah.kim.re": { staging: 14, interior: 8 },
  "@maya.shoots": { interior: 18, rated: 620, streak: 4 },
  "@grace.turner": { interior: 11 },
  "@chloe.adams": { interior: 10 },
  "@isla.moreno": { interior: 5, twilight: 6 },
  "@ava.morgan": { weeks: 2, interior: 9, rated: 505, streak: 4 },
  "@nora.patel": { weeks: 1, twilight: 11 },
  "@lily.santos": { streak: 2 },
  "@sam.whitaker": { rated: 530, streak: 3, staging: 4 },
  "@ruby.fischer": { daily: 1 },
  "@lucas.cole": { weeks: 1, twilight: 9 },
  "@marcus.reed": { video: 2, weeks: 6 }, // #1 on the Tool creators board, see TOOL_PIN in boards.js
  "@theo.vance": { rated: 140 },
};

const textOf = (p) => [p.property, p.title, ...p.items.flatMap((i) => [i.alt, i.tool?.name, i.tool?.summary])].filter(Boolean).join(" ");
const RX = {
  twilight: /twilight|dusk|blue hour|night|sunset|evening|lights out/i,
  interior: /room|kitchen|interior|bath|living|bedroom|dining|foyer|loft|hallway/i,
  drone: /aerial|drone|from above|overhead|bird'?s eye/i,
  staging: /stag|hosting|furnish/i,
};
function craftCounts(list) {
  const c = { twilight: 0, interior: 0, drone: 0, video: 0, staging: 0 };
  list.forEach((p) => {
    const t = textOf(p);
    if (RX.twilight.test(t) && p.rating >= 4.5) c.twilight++;
    if (RX.interior.test(t) && p.rating >= 4.5 && p.kind !== "video") c.interior++;
    if (RX.drone.test(t)) c.drone++;
    if (p.items.some((i) => i.tool?.type === "video-presets")) c.video++;
    if (RX.staging.test(t)) c.staging++;
  });
  return c;
}

const monthYear = (t) => new Date(t).toLocaleDateString("en-US", { month: "short", year: "numeric" });
// When someone joined ISO Room: their first visible post for Rising photographers and anyone new,
// otherwise a stable date up to 20 months back (never before they started shooting).
function joinedAt(handle, person, first) {
  if (person?.rising && first) return first;
  const r = rng(`${handle}:joined`)();
  const earliest = Math.max(person?.since ? Date.UTC(person.since, 0, 15) : 0, CLOCK - 600 * DAY);
  return Math.min(first ?? CLOCK, Math.round(earliest + r * 180 * DAY));
}
// A stable earned date between joining and the demo clock. Rank badges are recent.
function earnedAt(handle, id, joined) {
  const r = rng(`${handle}:${id}:at`)();
  const recent = /^(top5|held1)/.test(id);
  const start = recent ? Math.max(joined, CLOCK - 110 * DAY) : joined;
  return Math.round(start + r * Math.max(DAY, CLOCK - DAY - start));
}

// One person's numbers for every badge.
function statsFor(handle, ctx) {
  const mine = ctx.byHandle.get(handle) || [];
  const arc = ARCHIVE[handle] || {};
  const craft = craftCounts(mine);
  const made = tools.filter((t) => t.creatorHandle === handle);
  const week = ctx.week.get(handle), month = ctx.month.get(handle);
  const enteredThisWeek = handle === ME.handle && ctx.enteredThisWeek;
  const out = {
    posts: mine.length,
    first: mine.length ? Math.min(...mine.map((p) => p.publishedAt)) : null,
    weeks: (arc.weeks || 0) + (week === 1 ? 1 : 0),
    monthRank: month ?? null, weekRank: week ?? null,
    daily: arc.daily || 0, exterior: arc.exterior || 0,
    streak: (arc.streak || 0) + (enteredThisWeek ? 1 : 0),
    twilight: Math.max(arc.twilight || 0, craft.twilight), interior: Math.max(arc.interior || 0, craft.interior),
    drone: Math.max(arc.drone || 0, craft.drone), video: Math.max(arc.video || 0, craft.video), staging: Math.max(arc.staging || 0, craft.staging),
    tools: made.length,
    topUses: made.reduce((m, t) => Math.max(m, toolStats(t).usedIn), 0),
    recreations: mine.reduce((a, p) => a + (p.recreations || 0), 0) + made.reduce((a, t) => a + t.recreated, 0),
    rated: (arc.rated || 0) + (handle === ME.handle ? ctx.pairs : 0),
    rising: Boolean(ctx.person(handle)?.rising) && mine.length > 0 && ctx.firstOk(mine),
  };
  out.joined = joinedAt(handle, ctx.person(handle), out.first);
  return out;
}

// The count behind a badge, for earning and for progress lines.
const have = (b, s) => ({
  held1: s.weeks, daily: s.daily, outdoor: s.exterior, streak: s.streak, twilight: s.twilight, interior: s.interior, drone: s.drone,
  video: s.video, staging: s.staging, creator: s.tools, toptool: s.topUses, recreated: s.recreations, rater: s.rated, first: s.posts,
}[b.id]);

function judge(b, s, handle, person) {
  // Top 5 is the month board first, then this week's.
  if (b.id === "top5") {
    const inMonth = s.monthRank && s.monthRank <= 5, inWeek = s.weekRank && s.weekRank <= 5;
    return inMonth || inWeek
      ? { earned: true, name: inMonth ? "Top 5 this month" : "Top 5 this week", tier: 0, detail: `#${inMonth ? s.monthRank : s.weekRank} ${inMonth ? "this month" : "this week"}` }
      : { earned: false, progress: s.monthRank ? { text: `Now #${s.monthRank} this month` } : null };
  }
  if (b.id === "rising") return s.rising ? { earned: true, tier: 0, at: s.first } : { earned: false, progress: null };
  const n = have(b, s) || 0;
  if (b.tiers) {
    let tier = -1;
    b.tiers.forEach((t, i) => { if (n >= t.need) tier = i; });
    const next = b.tiers[tier + 1];
    const progress = next && !(tier < 0 && n === 0 && next.need <= 1) ? { have: n, need: next.need, text: `${Math.min(n, next.need).toLocaleString("en-US")} of ${next.need.toLocaleString("en-US")} ${b.unit}`, label: next.label } : null;
    return tier >= 0 ? { earned: true, tier, progress } : { earned: false, progress };
  }
  const need = b.need ?? 1;
  return n >= need
    ? { earned: true, tier: 0, at: b.id === "first" ? s.first : undefined }
    : { earned: false, progress: b.unit && !(n === 0 && (need <= 1 || b.id === "toptool")) ? { have: n, need, text: `${Math.min(n, need).toLocaleString("en-US")} of ${need.toLocaleString("en-US")} ${b.unit}` } : null };
}

export const EVERYONE = [...PEOPLE, HAROLD, AUTOHDR];
// Achievements for every person, plus how rare each badge is among photographers (everyone but @autohdr).
export function computeAchievements(posts, state) {
  const byHandle = new Map();
  posts.forEach((p) => { if (!p.repostedBy) (byHandle.get(p.handle) || byHandle.set(p.handle, []).get(p.handle)).push(p); });
  const s = { liked: state.liked || {}, elo: state.elo || {} };
  const rankMap = (rows) => new Map(rows.map((r) => [r.handle, r.rank]));
  const ctx = {
    byHandle,
    week: rankMap(shooterRows(posts, "week", s)), month: rankMap(shooterRows(posts, "month", s)),
    pairs: state.pairs || 0,
    enteredThisWeek: (state.challenge || []).length > 0,
    person: (h) => EVERYONE.find((p) => p.handle === h),
    firstOk: (list) => CLOCK - Math.min(...list.map((p) => p.publishedAt)) <= 90 * DAY,
  };
  const out = new Map();
  EVERYONE.forEach((person) => {
    const st = statsFor(person.handle, ctx);
    const items = BADGES.map((b) => {
      const j = judge(b, st, person.handle, person);
      const tier = j.earned ? j.tier : -1;
      // Fixed anchors keep the dates in a believable order: first post at joining, the first tool soon after,
      // Top 5 is this period's standing, and a tool's 1,000th use comes after it was published.
      const created = st.joined + 21 * DAY;
      const at = !j.earned ? null
        : b.id === "first" || b.id === "rising" ? st.joined
        : b.id === "creator" ? created
        : b.id === "top5" ? CLOCK - 2 * DAY
        : b.id === "toptool" ? earnedAt(person.handle, b.id, created + 30 * DAY)
        : earnedAt(person.handle, b.id + tier, st.joined);
      return {
        id: b.id, def: b, name: j.name || b.name, shape: shapeOf(b), earned: j.earned, tier,
        tint: tintOf(b, Math.max(0, tier)), tierLabel: j.earned && b.tiers ? b.tiers[tier].label : j.detail || null,
        at, when: at ? monthYear(at) : null, progress: j.progress || null,
      };
    });
    out.set(person.handle, { person, stats: st, items });
  });
  // Rarity: share of photographers (23 people plus Harold) holding each badge at any tier.
  const pool = [...out.values()].filter((x) => x.person.handle !== AUTOHDR.handle);
  const held = Object.fromEntries(BADGES.map((b) => [b.id, pool.filter((x) => x.items.find((i) => i.id === b.id).earned).length]));
  out.forEach((x) => {
    x.items.forEach((i) => { i.holders = held[i.id]; i.share = Math.max(1, Math.round((held[i.id] / pool.length) * 100)); });
    x.earned = x.items.filter((i) => i.earned).sort((a, b) => a.holders - b.holders || b.tier - a.tier);
    x.locked = x.items.filter((i) => !i.earned);
    x.featured = x.earned.slice(0, 3);
  });
  return out;
}

// One shared result for every badge row on screen: recomputed only when an input actually changes.
let last = { key: null, value: null };
function cached(...key) {
  if (last.key && key.every((k, i) => k === last.key[i])) return last.value;
  const [posts, liked, elo, pairs, published, challenge] = key;
  last = { key, value: computeAchievements(posts, { liked, elo, pairs, published, challenge }) };
  return last.value;
}
export function useAchievements() {
  const posts = usePosts();
  const liked = useStore((s) => s.liked);
  const elo = useStore((s) => s.elo);
  const pairs = useStore((s) => s.pairs);
  const published = useStore((s) => s.published);
  const challenge = useStore((s) => s.challenge);
  return useMemo(() => cached(posts, liked, elo, pairs, published, challenge), [posts, liked, elo, pairs, published, challenge]);
}
export function useAchievementsFor(handle) {
  return useAchievements().get(handle) || null;
}
export { BADGES, BADGE_BY_ID };
export const TOTAL_BADGES = BADGES.length;
