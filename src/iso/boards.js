import { useMemo } from "react";
import { CLOCK, DAY, ME, TYPE_BY_ID, hash, rel, handleOf, isRising, periodWeight, postScore, tools, postsForTool, toolStats } from "./data";
import { eloOf, useStore } from "./store";
import { PEOPLE, HAROLD, AUTOHDR } from "./people";
import { usePosts } from "./posts";
import { bestReview, challengeEntryCount, ratingDist, toolMomentum } from "./mockEngagement";

// Where people work and what they shoot, from people.js. Shown on the Leaderboard cards and profiles.
export const PROFILES = Object.fromEntries([...PEOPLE, HAROLD, AUTOHDR].map((p) => [p.handle, { city: p.city || "", tags: p.tags || [] }]));

export const profileOf = (handle) => PROFILES[handle] || { city: "", tags: [] };

const recreationsOf = (p) => p.recreations || 0;
// The best-rated photo post, so a card always leads with someone's strongest edit.
function bestPost(list) {
  const photos = list.filter((p) => p.kind !== "video" && p.items[0]?.src);
  const pool = photos.length ? photos : list;
  return [...pool].sort((a, b) => (b.items[0]?.before ? 1 : 0) - (a.items[0]?.before ? 1 : 0) || b.rating - a.rating || b.likes - a.likes)[0] || null;
}
const coverOf = (p) => (p ? { src: p.items[0].poster || p.items[0].src, before: p.items[0].video ? undefined : p.items[0].before, alt: p.items[0].alt || p.title, postId: p.id } : null);

// Rank movement since the last period, consistent with the board size. #1 held the spot, people whose
// first post is under 30 days old are "new", and everyone else gets a previous rank from a small
// deterministic shuffle of the current order, so every up or down fits inside the board.
export function withMoves(rows, period, board) {
  const isNew = (r) => board !== "tools" && r.rising && r.first != null && CLOCK - r.first < 30 * DAY;
  const pool = rows.filter((r) => r.rank !== 1 && !isNew(r));
  const prev = [...pool].sort((x, y) => (x.rank + ((hash(x.handle + period + board + "mv") % 5) - 2) * 1.1) - (y.rank + ((hash(y.handle + period + board + "mv") % 5) - 2) * 1.1) || x.rank - y.rank);
  // Last period's places reuse this period's slots, so ups and downs balance even with new people on the board.
  const slots = pool.map((r) => r.rank).sort((x, y) => x - y);
  const prevRank = new Map(prev.map((r, i) => [r.handle, slots[i]]));
  // One outlier per DESIGN.md: on a long enough board someone near the bottom dropped 14 places.
  if (board === "photographers" && period === "month") {
    // Move them up the previous order to rank - 14 and slide everyone in between down one place.
    const faller = [...pool].reverse().find((r) => r.rank >= 16 && !r.me);
    if (faller) {
      const order = [...pool].sort((x, y) => prevRank.get(x.handle) - prevRank.get(y.handle)).filter((r) => r !== faller);
      const at = slots.indexOf(slots.find((n) => n >= faller.rank - 14));
      order.splice(at, 0, faller);
      order.forEach((r, i) => prevRank.set(r.handle, slots[i]));
    }
  }
  rows.forEach((r) => {
    r.move = r.rank === 1 ? { n: 0 } : isNew(r) ? { isNew: true } : { n: prevRank.get(r.handle) - r.rank };
  });
  return rows;
}

// Points share of #1 by place, a Pareto spread: a few people far ahead, then a long tail.
// 23 photographers, plus Harold, who is placed separately.
const CURVE = [1, 0.71, 0.53, 0.36, 0.28, 0.225, 0.183, 0.15, 0.124, 0.104, 0.088, 0.075, 0.064, 0.055, 0.047, 0.04, 0.034, 0.029, 0.025, 0.021, 0.018, 0.015, 0.013, 0.011];
// Set places before Harold is added. Caleb Rivers is top 5 this month (#4 among the photographers).
const PINS = { "@caleb.rivers": { month: 3 } };
// Where Harold (the signed-in photographer) lands. His points are set between his neighbours, so the
// gap to the next place up reads as reachable.
const ME_RANK = { week: 5, month: 8, all: 9, day: 5 };

function rowFromPosts(handle, name, list, period, s) {
  const row = { handle, name, score: 0, posts: 0, ratingSum: 0, elo: 0, likes: 0, first: null, recreations: 0 };
  list.forEach((p) => {
    const w = period ? periodWeight(p, period) : 1;
    const likes = p.likes + (s.liked[p.id] ? 1 : 0);
    // Rate picks count: each point of Elo a post gains or loses in head to heads is worth 12 points here,
    // so a round of ten picks can move the people close to each other on the board.
    row.score += (likes + p.rating * 30 + (s.elo?.[p.id] || 0) * 12) * w;
    row.posts += 1;
    row.likes += likes;
    row.ratingSum += p.rating;
    row.elo += eloOf(p, s);
    row.recreations += recreationsOf(p);
    row.first = row.first == null ? p.publishedAt : Math.min(row.first, p.publishedAt);
  });
  return row;
}

// Leaderboards cover real people only: the ten photographers with headshots and Harold.
// Order comes from their posts in the period (then all time). Points follow the Pareto curve from the
// period's real top score. People with no posts at all (Theo Vance, Ethan Brooks) rank from their tools'
// own examples, and their cover is one of those examples, so every cover belongs to its owner.
export function shooterRows(posts, period, s) {
  const mine = new Map();
  posts.forEach((p) => { if (p.handle !== "@autohdr") (mine.get(p.handle) || mine.set(p.handle, []).get(p.handle)).push(p); });
  const people = PEOPLE.filter((person) => person.handle !== ME.handle).map((person) => {
    const all = mine.get(person.handle) || [];
    const inWindow = all.filter((p) => periodWeight(p, period) > 0);
    const own = tools.filter((t) => t.creatorHandle === person.handle);
    let row;
    if (all.length) {
      row = rowFromPosts(person.handle, person.name, inWindow.length ? inWindow : all, inWindow.length ? period : null, s);
      if (!inWindow.length) row.score = 0;
      row.order = [inWindow.length ? row.score : 0, rowFromPosts(person.handle, person.name, all, null, s).score];
      row.cover = coverOf(bestPost(inWindow.length ? inWindow : all));
    } else {
      const best = [...own].sort((a, b) => (b.before && b.after ? 1 : 0) - (a.before && a.after ? 1 : 0) || b.rating - a.rating).find((t) => diptychOf(t));
      const d = best && diptychOf(best);
      row = {
        handle: person.handle, name: person.name, score: 0, posts: own.length, ratingSum: own.reduce((a, t) => a + t.rating, 0), elo: 0, likes: 0, first: null,
        recreations: own.reduce((a, t) => a + Math.round(t.recreated * (period === "all" ? 1 : period === "month" ? 0.3 : 0.1)), 0),
        order: [0, own.reduce((a, t) => a + t.rating * 20 + t.recreated * 0.6, 0)],
        // Input and output of the same example, like the Tool creators board.
        cover: d ? { src: d.src, before: d.before, video: d.video, at: d.at, alt: d.alt, diptych: true, tool: best.name, postId: `orig-${best.id}` } : null,
      };
    }
    const n = Math.max(1, row.posts);
    return { ...row, avg: row.ratingSum / n, elo: Math.round(row.elo / n), rising: isRising(person.name) && row.first != null, me: false };
  });
  people.sort((a, b) => b.order[0] - a.order[0] || b.order[1] - a.order[1]);
  Object.entries(PINS).forEach(([handle, at]) => {
    const i = people.findIndex((r) => r.handle === handle);
    if (i < 0 || at[period] == null) return;
    const [row] = people.splice(i, 1);
    people.splice(at[period], 0, row);
  });
  const top = Math.max(1000, ...people.map((r) => r.order[0]));
  people.forEach((r, i) => { r.score = top * CURVE[i] * (0.985 + (hash(r.handle + period + "j") % 4) / 100); delete r.order; });

  const hp = mine.get(ME.handle) || [];
  const meRow = rowFromPosts(ME.handle, ME.name, hp.filter((p) => periodWeight(p, period) > 0).length ? hp.filter((p) => periodWeight(p, period) > 0) : hp, null, s);
  const at = Math.min(people.length, (ME_RANK[period] || 8) - 1);
  const above = people[at - 1], below = people[at];
  meRow.score = below ? below.score + (above.score - below.score) * 0.56 : above.score * 0.8;
  const meN = Math.max(1, meRow.posts);
  const rows = [...people, { ...meRow, avg: meRow.ratingSum / meN, elo: Math.round(meRow.elo / meN), rising: false, me: true, cover: coverOf(bestPost(hp)) }];
  rows.sort((a, b) => b.score - a.score);
  rows.forEach((r, i) => { r.rank = i + 1; });
  return withMoves(rows, period, "photographers");
}

// Input and output from one tool example, so both halves of a diptych come from the same shoot.
export function diptychOf(t) {
  if (t.before && t.after) return { before: t.before, src: t.after, alt: t.alt || t.name };
  const ex = t.asset;
  const out = ex?.output;
  if (!out?.src) return null;
  // A video's poster can be any frame, so pair the first timeline photo with the video frame from its own segment.
  const seg = out.timeline?.[0];
  const inp = seg && ex.inputs?.[seg.inputIndex];
  if (!inp?.src || /\.(mp4|webm|mov)$/i.test(inp.src)) return null;
  if (!/\.(mp4|webm|mov)$/i.test(out.src)) return { before: rel(inp.src), src: rel(out.src), alt: out.alt || t.name };
  const mid = Math.round(((seg.startSeconds + seg.endSeconds) / 2) * 100) / 100;
  return { before: rel(inp.src), src: rel(out.poster || inp.src), video: rel(out.src), at: mid, alt: out.alt || t.name };
}

// Tool creators rank on the tools they made: uses, recreations and ratings in the period.
// The visible totals (uses, recreations, ★ avg) are all time, so they match the Tools cards and Tool pages.
// Points use the period's share: a recreation counts 3 uses, a rating counts its stars times 2.
export const TOOL_PIN = "@marcus.reed";
export function toolCreatorRows(posts, period) {
  const by = new Map();
  tools.forEach((t) => {
    const st = toolStats(t);
    const mo = toolMomentum(t.id);
    const pUses = period === "all" ? st.usedIn : (period === "week" ? mo.week : period === "day" ? Math.round(mo.week / 7) : mo.month) + st.real;
    const share = Math.min(1, pUses / Math.max(1, st.usedIn));
    const pts = pUses + 3 * t.recreated * share + 2 * t.rating * t.ratingCount * share;
    const row = by.get(t.creatorHandle) || { handle: t.creatorHandle, name: t.creator, list: [], uses: 0, recreated: 0, ratings: 0, starSum: 0, score: 0 };
    row.list.push({ tool: t, uses: st.usedIn, usesToday: st.usesToday, recreated: t.recreated, rating: t.rating, ratingCount: t.ratingCount, trend: mo.trend, pts });
    row.uses += st.usedIn;
    row.recreated += t.recreated;
    row.ratings += t.ratingCount;
    row.starSum += t.rating * t.ratingCount;
    row.score += pts;
    by.set(t.creatorHandle, row);
  });
  const rows = [...by.values()].map((r) => {
    const list = r.list.sort((a, b) => b.pts - a.pts);
    const own = new Set(list.map((x) => x.tool.id));
    // Recent recreations: other people's posts made with this creator's tools, newest first.
    const recs = posts.filter((p) => p.handle !== r.handle && !p.synthetic && p.toolIds?.some((id) => own.has(id))).sort((a, b) => b.publishedAt - a.publishedAt);
    const dist = [0, 0, 0, 0, 0];
    list.forEach((x) => ratingDist(x.tool).forEach((c, i) => { dist[i] += c; }));
    return {
      handle: r.handle, name: r.name, score: r.score, tools: list.length, uses: r.uses, recreated: r.recreated, ratings: r.ratings,
      avg: r.starSum / Math.max(1, r.ratings), dist, toolList: list, top: list[0],
      review: (() => { const rv = bestReview(list[0].tool, CLOCK); return rv && { ...rv, tool: list[0].tool }; })(),
      recent: recs.slice(0, 3),
      me: r.handle === ME.handle, rising: list.length <= 2,
    };
  });
  rows.sort((a, b) => b.score - a.score);
  // Harold's call: Marcus Reed leads the Tool creators board in every period, with points set just above
  // the honest leader (@autohdr). His card keeps its real tools, uses and reviews; everyone else keeps their order.
  const pin = rows.findIndex((r) => r.handle === TOOL_PIN);
  if (pin > 0) {
    const [m] = rows.splice(pin, 1);
    m.score = Math.round(rows[0].score * 1.035);
    rows.unshift(m);
  }
  const pinnedOut = pin > 0 ? rows[1]?.handle : null; // the honest leader, moved down by the pin
  rows.forEach((r, i) => { r.rank = i + 1; });
  const out = withMoves(rows, period, "tools");
  out.forEach((r) => { if (r.handle === pinnedOut) r.move = { n: 0 }; });
  return out;
}

// Rising photographers: first post within the last 90 days, ranked on their own board so newcomers get seen.
export function newRows(posts, period, s) {
  const rows = shooterRows(posts, period === "day" ? "week" : period, s).filter((r) => r.rising && r.first != null && CLOCK - r.first <= 90 * DAY).map((r, i) => ({ ...r, rank: i + 1 }));
  return withMoves(rows, period, "rising");
}

export function useShooterBoard(period = "month") {
  const posts = usePosts();
  const liked = useStore((s) => s.liked);
  const elo = useStore((s) => s.elo);
  return useMemo(() => shooterRows(posts, period, { liked, elo }), [posts, period, liked, elo]);
}

// How many points you are from the top 5 this month. The board has 11 people, so top 5 is the goal.
export const TOP_N = 5;
export function closeCall(rows) {
  const me = rows.find((r) => r.me);
  const nth = rows[TOP_N - 1];
  if (!me) return { text: "Post your first result to join the leaderboard.", gap: null };
  if (me.rank <= TOP_N) return { text: `You are #${me.rank} this month. Hold the spot.`, gap: 0 };
  const gap = Math.max(1, Math.round(nth.score - me.score));
  return { text: `You are ${gap.toLocaleString("en-US")} points from the top ${TOP_N} this month.`, gap, rank: me.rank };
}


export function myStats(rows, posts) {
  const mine = posts.filter((p) => p.handle === ME.handle);
  const avg = mine.length ? mine.reduce((a, p) => a + p.rating, 0) / mine.length : 0;
  const me = rows.find((r) => r.me);
  const recreated = mine.reduce((a, p) => a + (p.recreations || 0), 0);
  return { posts: mine.length, avg, recreated, rank: me?.rank ?? null, score: me?.score ?? 0, mine };
}
export { handleOf };
