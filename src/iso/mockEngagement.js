// Mock engagement for ISO Room. Every number and comment the app shows for likes, ratings, recreations,
// shares, saves, followers, tool use, reviews and activity comes from here, so counts agree everywhere.
// A seeded random number generator keyed on ids keeps it stable across reloads. Spreads are long tail:
// a few posts and people go big, most stay modest. Only the real people (the ten headshots, Harold and
// AutoHDR) ever comment, review or show up in activity.
import { PEOPLE, HAROLD, AUTOHDR, personByKey } from "./people";

// ---------- seeded random ----------
function hashStr(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
// mulberry32
export function rng(seed) {
  let a = hashStr(String(seed));
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const clamp01 = (x) => Math.min(1, Math.max(0, x));
// Long tail between min and max: most values sit near min, a few reach max.
const tail = (r, min, max, k = 2.2) => Math.round(min * Math.pow(max / min, Math.pow(r, k)));
function shuffle(list, rand) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
const HOUR = 3600000, MIN = 60000, DAY = 86400000;

// ---------- posts ----------
const postCache = new Map();
// likes 12 to 4.8K, ratings, recreations 0 to 60, shares, saves and views for one post id.
// boost (0 to 1) puts a post at least that far up the long tail, for the pinned first post in the feed.
export function postEngagement(id, boost = 0) {
  if (postCache.has(id) && !boost) return postCache.get(id);
  const r = rng(id + ":eng");
  const pop = Math.max(boost, r()); // how far this post travelled
  const likes = tail(pop, 12, 4800, 2.4);
  const tier = Math.log(likes / 12) / Math.log(400); // 0 to 1
  const ratingCount = Math.max(3, Math.round(likes * (0.06 + r() * 0.08) + r() * 6));
  // J-shaped: most averages between 4.0 and 4.7, a few at 4.9, a tail down to 3.4.
  const rating = Math.round((4.9 - 1.5 * Math.pow(r(), 1.5)) * 10) / 10;
  const recreations = Math.min(60, Math.round(60 * Math.pow(clamp01(0.7 * tier + 0.3 * r()), 1.6)));
  const shares = Math.round(likes * (0.02 + r() * 0.04) + r() * 4);
  const saves = Math.round(likes * (0.05 + r() * 0.09) + r() * 6);
  const views = Math.round(likes * (8 + r() * 7));
  const out = { likes, rating, ratingCount, recreations, shares, saves, views, tier };
  postCache.set(id, out);
  return out;
}

// ---------- comments ----------
// Questions the photographer answers, craft praise they thank people for, and tool questions the tool creator answers.
const Q = [
  ["How many brackets on this one?", ["Five, two stops apart.", "Seven. The windows needed the extra stops.", "Three on a tripod, nothing fancy."]],
  ["Did you flash the room or is this all ambient?", ["All ambient, then the tool did the blend.", "One bounced flash for the window pull, the rest is ambient."]],
  ["What lens? The verticals are dead straight.", ["16-35 at 18mm, leveled on the tripod.", "Tilt-shift. Worth every penny for interiors.", "14mm, corrected in the tool."]],
  ["What time of day did you shoot this?", ["Late morning so the sun was off the windows.", "Right at golden hour. I had about ten minutes.", "Early afternoon with every blind open."]],
  ["Was the sky like that or replaced?", ["Replaced. The real one was flat grey.", "Real sky. I just held the highlights back."]],
  ["How did the client react?", ["They made it the hero shot on the listing.", "The agent asked me to redo the whole shoot this way.", "Listing went pending in four days, so a happy client."]],
  ["Is this MLS-ready straight out of the tool?", ["Straight out. I only cropped it.", "Pretty much. I nudged the white balance."]],
  ["How long did the edit take you?", ["Under a minute once the brackets were in.", "Two runs. The first one came out a bit warm."]],
  ["Tripod height? The space feels so open.", ["Chest height, about 4 feet.", "Low, around 40 inches. Agents love it."]],
];
const PRAISE = [
  ["The window pull on this is so clean.", ["Thanks! It took one extra bracket for the view.", "Appreciate it. That view sold the house."]],
  ["Those verticals are perfect.", ["Thank you. Tripod and patience."]],
  ["No halos around the windows at all. Impressive.", ["That was my biggest worry with this room. Glad it held."]],
  ["Colors look true. No orange cast.", ["Thanks, I fought the mixed light for a while."]],
  ["This is the look my agents keep asking for.", ["Send them my way 😄", "Same here. It's the only look they want now."]],
  ["Recreating this on my listing tomorrow.", ["Tag me when you post it!", "Let me know how it goes."]],
  ["Clean highlights, nothing blown out. Nice work.", ["Thanks, I added a darker bracket for those."]],
  ["🔥🔥", []],
  ["Love how natural the light feels.", ["Thank you! I kept the lamps off for this one."]],
  ["This would have taken me an hour in Lightroom.", ["Same, that's why I switched."]],
  ["Flambient look without the flash. Wild.", ["Right? I didn't even bring my strobes."]],
  ["Shadows still have detail. That's rare.", ["Thanks, I underexposed the base frame a little."]],
  ["📸👏", []],
];
const TOOLQ = [
  ["Which strength did you use on {tool}?", ["Middle setting.", "High, the room was really dark."], ["Middle is the sweet spot for most rooms. High is for very dark interiors."]],
  ["Does {tool} handle mixed lighting? My kitchens always go orange.", [], ["It does. It balances tungsten against the window light before the blend.", "Yes, mixed light is most of what it was tuned on."]],
  ["Does this work on drone shots too?", [], ["It works, but the sky setting does more on ground level shots.", "Yes. Keep the horizon level and it holds up."]],
  ["Can I run {tool} on a whole shoot at once?", ["I did the whole house in one go."], ["Yes, drop the whole folder in. It keeps the look the same across rooms."]],
  ["Any tips for windows with a busy view?", [], ["Shoot one frame exposed for the view. The tool uses it for the window pull."]],
];
const TWILIGHT = [
  ["That twilight sky is perfect. Real or replaced?", ["Real. I got lucky with the clouds.", "Replaced, the real one was clear and boring."]],
  ["How did you time the twilight? The interior lights are perfectly balanced.", ["Started 15 minutes after sunset and shot every few minutes.", "Blue hour, about 25 minutes after sunset."]],
];
const BRAND = [["Great use of {tool}. Mind if we feature this?", ["Of course, go ahead!", "Would love that, thank you."]], ["This is a textbook window pull.", ["Thanks, AutoHDR!"]]];
const PRAISE_REPLY = ["Thank you!", "Appreciate it.", "Thanks, means a lot.", "Glad you like it."];
const CREATOR_EXTRA = ["Glad it held up on those verticals.", "Love seeing it used on a room like this.", "This is exactly what I built it for."];
const OTHERS = ["Same question, following this.", "Good tip, thanks.", "Trying this on Thursday's shoot.", "This thread is gold.", "I want to know too.", "Noted for my next listing."];
const isTwilight = (post) => /twilight|dusk|pool|blue hour|night|sunset/i.test(`${post.property || ""} ${post.title || ""}`);

const COMMENTERS = [...PEOPLE, HAROLD, AUTOHDR];
const threadCache = new Map();

// Threads for one post: [{ id, by, text, t, likes, replies: [{ id, by, text, t, likes }] }], top liked first.
// ctx: { handle (the photographer), creatorHandle, toolName, publishedAt, clock }.
export function threadsFor(post, ctx) {
  const key = post.id;
  if (threadCache.has(key)) return threadCache.get(key);
  const r = rng(key + ":c");
  const eng = postEngagement(post.id);
  // 3 to 14 comments in total, replies included. Most posts sit at the low end.
  const total = 3 + Math.round(11 * Math.pow(clamp01(0.6 * eng.tier + 0.4 * r()), 1.5));
  const n = Math.max(2, Math.round(total * 0.58));
  let budget = total - n; // replies
  const owner = ctx.handle;
  const creator = ctx.creatorHandle;
  const tool = ctx.toolName || "this tool";
  const pool = shuffle(COMMENTERS.filter((p) => p.handle !== owner), r);
  // Draw templates without repeats inside one post.
  const deck = shuffle([
    ...Q.map((x) => ({ kind: "q", text: x[0], owner: x[1], creator: [] })),
    ...PRAISE.map((x) => ({ kind: "p", text: x[0], owner: x[1], creator: [] })),
    ...(creator ? TOOLQ.map((x) => ({ kind: "t", text: x[0], owner: x[1], creator: x[2] })) : []),
    ...(isTwilight(post) ? TWILIGHT.map((x) => ({ kind: "q", text: x[0], owner: x[1], creator: [] })) : []),
  ], r);
  const brandDeck = shuffle(BRAND, r);
  // Comments spread over the post's life, so an older post shows "3w", "12d", "2d" and "5h" rather than one repeated stamp.
  const span = Math.max(30 * MIN, ctx.clock - ctx.publishedAt - 4 * MIN);
  const at = (from, max) => Math.min(ctx.clock - 2 * MIN, from + 4 * MIN + Math.pow(r(), 1.1) * max);
  const fill = (s) => s.replace("{tool}", tool);
  const threads = [];
  const lines = new Map(); // what the photographer could say back to each thread
  for (let i = 0; i < n; i++) {
    const by = pool[i % pool.length].handle;
    const tpl = by === AUTOHDR.handle && brandDeck.length
      ? (() => { const b = brandDeck.shift(); return { kind: "p", text: b[0], owner: b[1], creator: [] }; })()
      : deck[i % deck.length].kind === "t" && by === creator
        ? (() => { const q = Q[i % Q.length]; return { kind: "q", text: q[0], owner: q[1], creator: [] }; })() // a tool creator never asks about their own tool
        : deck[i % deck.length];
    const t = at(ctx.publishedAt, span);
    const th = { id: `${key}-c${i}`, by, text: fill(tpl.text), t, likes: tail(r(), 1, 121, 3) - 1, replies: [] };
    const reply = (who, text) => budget > 0 && th.replies.length < 4 && (budget--, th.replies.push({ id: `${th.id}-r${th.replies.length}`, by: who, text: fill(text), t: at(th.replies.at(-1)?.t ?? t, 20 * HOUR), likes: tail(r(), 1, 41, 3) - 1 }));
    // The photographer answers about 40% of threads.
    if (owner && by !== owner && tpl.owner.length && r() < 0.45) reply(owner, tpl.owner[Math.floor(r() * tpl.owner.length)]);
    // The tool creator answers tool questions most of the time and drops in now and then elsewhere.
    if (creator && by !== creator && creator !== owner) {
      if (tpl.kind === "t" && tpl.creator.length && r() < 0.75) reply(creator, tpl.creator[Math.floor(r() * tpl.creator.length)]);
      else if (r() < 0.07) reply(creator, CREATOR_EXTRA[Math.floor(r() * CREATOR_EXTRA.length)]);
    }
    // Other people chime in on questions.
    if (tpl.kind !== "p" && r() < 0.3) {
      const extra = 1 + Math.floor(r() * 2);
      for (let k = 0; k < extra; k++) {
        const who = pool[(i + 3 + k * 5) % pool.length].handle;
        if (who !== by) reply(who, OTHERS[Math.floor(r() * OTHERS.length)]);
      }
    }
    th.replies.sort((a, b) => a.t - b.t);
    threads.push(th);
    lines.set(th.id, tpl.owner.length ? tpl.owner : tpl.kind === "p" ? PRAISE_REPLY : []);
  }
  // Any reply budget left goes to the photographer on unanswered questions, then to anyone.
  let answered = threads.filter((th) => th.replies.some((x) => x.by === owner)).length;
  for (const th of threads) {
    if (budget <= 0 || answered >= Math.round(threads.length * 0.4)) break;
    const say = lines.get(th.id);
    if (!th.replies.length && th.by !== owner && owner && say.length) {
      th.replies.push({ id: `${th.id}-r0`, by: owner, text: fill(say[Math.floor(r() * say.length)]), t: at(th.t, 20 * HOUR), likes: tail(r(), 1, 41, 3) - 1 });
      budget--; answered++;
    }
  }
  // Answers that only work after a question: a photographer reply to a pure emoji has no template, so it is skipped above.
  threads.sort((a, b) => b.likes - a.likes || a.t - b.t);
  threadCache.set(key, threads);
  return threads;
}
export const threadTotal = (threads) => threads.reduce((a, th) => a + 1 + th.replies.length, 0);

// ---------- tools ----------
const toolCache = new Map();
// Uses, uses today, rating count and recreations for one tool. Rating counts are uneven (7, 212, 1,043).
export function toolEngagement(id) {
  if (toolCache.has(id)) return toolCache.get(id);
  const r = rng(id + ":tool");
  const pop = r();
  const uses = tail(pop, 120, 9800, 1.6);
  const usesToday = Math.max(1, Math.round(uses * (0.004 + r() * 0.012)));
  const ratingCount = Math.max(7, Math.min(1043, Math.round(uses * (0.05 + r() * 0.07))));
  const recreated = Math.round(uses * (0.12 + r() * 0.18));
  // J-shaped tool averages between 3.6 and 4.9. data.js sets one outlier to 3.2.
  const rating = Math.round((4.9 - 1.3 * Math.pow(r(), 1.4)) * 10) / 10;
  const out = { uses, usesToday, ratingCount, recreated, rating };
  toolCache.set(id, out);
  return out;
}

// This week against last week, for the "Trending" chip and the period boards. Week uses come from uses today.
const momentumCache = new Map();
export function toolMomentum(id) {
  if (momentumCache.has(id)) return momentumCache.get(id);
  const e = toolEngagement(id);
  const r = rng(id + ":mom");
  const week = Math.max(e.usesToday, Math.round(e.usesToday * 7 * (0.85 + r() * 0.3)));
  const month = Math.min(e.uses, Math.round(week * 4.3 * (0.9 + r() * 0.2)));
  // Most tools drift between -12% and +20%. About one in five is having a big week.
  const trend = r() < 0.2 ? Math.round(25 + r() * 40) : Math.round(-12 + r() * 32);
  const out = { week, month, all: e.uses, trend };
  momentumCache.set(id, out);
  return out;
}

// How a tool's ratings split across 5 to 1 stars. A J-shaped curve solved so its mean matches the
// tool's average, then rounded so the five counts add up to the rating count.
const distCache = new Map();
export function ratingDist(tool) {
  const key = tool.id + ":" + tool.rating;
  if (distCache.has(key)) return distCache.get(key);
  const mean = (a) => { let w = 0, m = 0; for (let k = 1; k <= 5; k++) { const x = Math.exp(a * k); w += x; m += k * x; } return m / w; };
  let lo = -6, hi = 6;
  for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; if (mean(mid) < tool.rating) lo = mid; else hi = mid; }
  const ws = [5, 4, 3, 2, 1].map((k) => Math.exp(lo * k));
  const sum = ws.reduce((x, y) => x + y, 0);
  const n = tool.ratingCount;
  const counts = ws.map((w) => Math.floor((w / sum) * n));
  let left = n - counts.reduce((x, y) => x + y, 0);
  for (let i = 0; left > 0; i = (i + 1) % 5, left--) counts[i]++;
  distCache.set(key, counts); // [5 stars, 4, 3, 2, 1]
  return counts;
}

// Reviews read like photographers talking about their own shoots. Photo tools and video tools get their own lines.
const REVIEW_TEXT = {
  photo: {
    5: ["Best window pull I've used. No halos on the frames.", "Saves me an hour per listing and my agents noticed.", "Handles mixed lighting better than my manual blends.", "Verticals stay straight and the colors stay true.", "Ran a whole 40 photo shoot through it. Every room matched.", "My go-to for dark kitchens. The cabinets keep their detail.", "Ceilings stay white. No more yellow cast from the can lights."],
    4: ["Great on interiors. Skies can run a little saturated.", "Really solid. I drop the strength one step for bright rooms.", "Fast, and the look holds across a whole shoot.", "Clean results. Wood floors come out a touch warm for me.", "Almost always MLS ready. I crop and send."],
    3: ["Good results, but dark rooms come out a bit flat.", "Works well with five brackets, less so with three.", "Nice on exteriors. Interiors need a second pass.", "Fine for vacant rooms. Busy rooms get muddy."],
    2: ["Struggled with a busy window view. Hoping for a fix.", "Grass went neon on my last two shoots.", "Too warm for the agents I work with."],
    1: ["Halos around every window on my shoot. Went back to manual."],
  },
  video: {
    5: ["Agents share these clips more than the photos.", "The pacing feels like a real edit. Nobody guesses it came from stills.", "Five photos in and a listing reel out. It sells my packages.", "Moves are smooth and the music sync lands every time.", "Easy upsell. Clients book it as an add-on now.", "Looks great on Instagram and the listing page."],
    4: ["Great clip. I'd like a slower pace option for luxury homes.", "Solid motion. Pick your photos carefully and it shines.", "Clients love it. Render time is a little long.", "Nice transitions. One cut felt quick on my last listing."],
    3: ["Good start, but wide shots can warp at the edges.", "Works, though it needs very clean photos to look right.", "Decent. The exterior moves are better than the interior ones."],
    2: ["The camera moves felt too fast for the rooms I shot.", "Hard to get a good result from a small condo."],
    1: ["Warped the doorframes on every room in my shoot."],
  },
};
// Three to six reviews from real people, never the tool creator. More ratings means more written reviews.
// Stars are drawn from the tool's own distribution, so a 4.8 tool reads mostly 5s and the 3.2 tool shows its 2s.
// Helpful counts are long tail. The list is sorted most helpful first.
const reviewCache = new Map();
export function toolReviews(tool, clock) {
  if (tool.created || !tool.ratingCount) return [];
  const key = tool.id + ":" + tool.rating;
  if (reviewCache.has(key)) return reviewCache.get(key);
  const r = rng(tool.id + ":rev");
  const n = Math.max(3, Math.min(6, 3 + Math.round((Math.log(tool.ratingCount / 7) / Math.log(150)) * 3)));
  const people = shuffle(PEOPLE.filter((p) => p.handle !== tool.creatorHandle), r);
  const pool = REVIEW_TEXT[tool.type?.startsWith("video") ? "video" : "photo"];
  const dist = ratingDist(tool);
  const total = dist.reduce((a, b) => a + b, 0) || 1;
  const draw = () => { let x = r() * total; for (let i = 0; i < 5; i++) { x -= dist[i]; if (x < 0) return 5 - i; } return 5; };
  const used = new Set();
  const list = Array.from({ length: n }, (_, i) => {
    // The first review for a well-rated tool is a 4 or 5, so the quote on the leaderboard reads true to the average.
    const stars = i === 0 && tool.rating >= 3.8 ? Math.max(4, Math.round(tool.rating)) : draw();
    const lines = pool[stars].filter((l) => !used.has(l));
    const text = lines[Math.floor(r() * lines.length)] || pool[stars][Math.floor(r() * pool[stars].length)];
    used.add(text);
    const helpful = tail(r(), 1, Math.max(8, Math.round(tool.ratingCount / 12)), 2.2) - 1 + (i === 0 ? 4 : 0);
    return { id: `${tool.id}-rev${i}`, by: people[i].handle, name: people[i].name, stars, text, helpful, t: clock - Math.round(Math.pow(r(), 1.6) * 40 * DAY) - 20 * MIN - i * 3 * HOUR };
  });
  list.sort((a, b) => b.helpful - a.helpful || b.t - a.t);
  reviewCache.set(key, list);
  return list;
}
// The review to quote for a tool: highest stars, then most helpful.
export function bestReview(tool, clock) {
  return [...toolReviews(tool, clock)].sort((a, b) => b.stars - a.stars || b.helpful - a.helpful)[0];
}

// ---------- people ----------
const peopleCache = new Map();
// Followers and following. people.js sets them for everyone with a headshot. Harold sits at about 1.2K.
const FOLLOW_R = { "@theo.vance": 0.97, "@zoe.lane": 0.86, "@maya.shoots": 0.8 };
export function profileEngagement(handle) {
  if (peopleCache.has(handle)) return peopleCache.get(handle);
  const r = rng(handle + ":ppl");
  let followers, following;
  const person = personByKey(handle);
  if (handle === HAROLD.handle) { followers = 1214; following = 186; }
  else if (person?.followers != null) { followers = person.followers; following = person.following; }
  else if (handle === AUTOHDR.handle) { followers = 48200; following = 12; }
  else {
    const pop = FOLLOW_R[handle] ?? r() * 0.85;
    followers = tail(pop, 40, 9600, 1.4);
    following = 30 + Math.round(r() * 520);
  }
  const out = { followers, following };
  peopleCache.set(handle, out);
  return out;
}

// ---------- leaderboard ----------
export function challengeEntryCount(real) { return 118 + (hashStr("challenge-day") % 30) + real; }
export function pairVotes(a, b) { const r = rng(`${a}|${b}:votes`); return { a: tail(r(), 24, 640, 1.6), b: tail(r(), 24, 640, 1.6) }; }
export const RATING_NOW = 12;

// ---------- activity ----------
// About 20 things that happened to the signed-in person over the last 7 days. Real people only.
// mine: [{ id, property, thumb, toolName, recs: [{ id, thumb, by }], comments: [{ id, by, text }] }] for their posts.
// ctx: { handle, badge: { id, tier, name } | null, rank: { n, from, board } | null, challenge: { prompt, place, of } | null,
//        tools: [{ id, name, thumb, usesToday }] for tool creators }.
// The four newest items start unread.
export function activityFor(mine, clock, ctx = {}) {
  const me = ctx.handle;
  const r = rng(`${me}:activity:v2`);
  const people = shuffle(PEOPLE.filter((p) => p.handle !== me), r);
  let pi = 0;
  const who = () => people[pi++ % people.length].handle;
  const post = (i) => mine.length ? mine[i % mine.length] : null;
  const ago = [9 * MIN, 38 * MIN, 2 * HOUR, 5 * HOUR, 9 * HOUR, 14 * HOUR, DAY + 2 * HOUR, DAY + 8 * HOUR, 2 * DAY + HOUR, 2 * DAY + 9 * HOUR,
    3 * DAY + 3 * HOUR, 3 * DAY + 11 * HOUR, 4 * DAY + 2 * HOUR, 4 * DAY + 15 * HOUR, 5 * DAY + 4 * HOUR, 5 * DAY + 13 * HOUR, 6 * DAY + 1 * HOUR, 6 * DAY + 10 * HOUR, 6 * DAY + 18 * HOUR, 6 * DAY + 22 * HOUR];
  const out = [];
  const add = (x) => out.push({ ...x, id: `act-${out.length}`, t: clock - ago[Math.min(out.length, ago.length - 1)] });
  const rec = (i) => { const p = post(i); const c = p?.recs?.[Math.floor(i / Math.max(1, mine.length)) % Math.max(1, p.recs.length)]; return p && c ? { kind: "recreate", by: c.by, post: p, rec: c } : null; };
  const rate = (i, stars) => { const p = post(i); return p ? { kind: "rate", by: who(), post: p, stars } : null; };
  const comment = (i) => { const p = post(i); const c = p?.comments?.find((x) => x.by !== me && !out.some((o) => o.commentId === x.id)); return p && c ? { kind: "comment", by: c.by, post: p, text: c.text, commentId: c.id } : null; };
  const tool = (i) => { const t = ctx.tools?.[i % ctx.tools.length]; return t ? { kind: "tool", tool: t, n: Math.max(3, t.usesToday) } : null; };
  const plan = [
    rec(0), rate(1, 5), ctx.tools?.length ? tool(0) : { kind: "follow", by: who() }, comment(0),
    ctx.badge && { kind: "badge", badge: ctx.badge },
    { kind: "follows", people: [who(), who(), who()] },
    rec(1), { kind: "like", by: who(), others: 41, post: post(1) },
    ctx.rank && { kind: "rank", rank: ctx.rank },
    rate(2, 4), comment(1), { kind: "follow", by: who() },
    ctx.challenge && { kind: "challenge", challenge: ctx.challenge },
    rec(2), rate(0, 5), ctx.tools?.length > 1 ? tool(1) : rate(3, 4), comment(2),
    { kind: "like", by: who(), others: 18, post: post(2) }, { kind: "follow", by: who() }, rec(3),
  ].filter((x) => x && (x.post !== null || !("post" in x)));
  plan.forEach(add);
  // Wednesday of the Weekly challenge: where your entry stands halfway through.
  if (ctx.challenge?.halfway) { const h = ctx.challenge.halfway; out.push({ kind: "halfway", prompt: h.prompt, place: h.place, of: h.of, t: h.t, id: `act-${out.length}` }); out.sort((a, b) => b.t - a.t); }
  out.forEach((x, i) => { x.seedUnread = i < 4; });
  return out;
}

export const personOf = (handle) => personByKey(handle);
