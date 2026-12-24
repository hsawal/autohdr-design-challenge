// Simulated app state in localStorage. Nothing leaves the browser: likes, ratings, follows, comments,
// votes, credits, gallery items and published posts all live under one key.
import { useSyncExternalStore } from "react";
import { tools, toolById, CLOCK, hash, ME, handleOf, DAY, mediaOf, toolByDataId, commentsFor } from "./data";
import { postEngagement, threadTotal } from "./mockEngagement";

const KEY = "isoroom.v1";
const NEW_FOLLOWS = Object.fromEntries(["@owen.frames", "@caleb.rivers", "@milesbennett.co", "@ryan.ortiz.photo", "@hannah.kim.re", "@isla.moreno", "@mia.laurent", "@elena.vasquez"].map((h) => [h, true]));
let state = null;
const listeners = new Set();

function seed() {
  // Harold's gallery starts with real before and after pairs from the kit's tool examples.
  const pairs = tools.filter((t) => t.before && t.after && (t.type === "photo-models" || t.type === "photo-presets")).slice(0, 9);
  const names = [["Barton Creek House", 4], ["Hedgerow Cottage", 3], ["Salt Marsh Estate", 2]];
  const gallery = [];
  let n = 0;
  names.forEach(([property, count], si) => {
    for (let i = 0; i < count && n < pairs.length; i++, n++) {
      const t = pairs[n];
      gallery.push({
        id: `g-seed-${n}`, kind: "photo", toolId: t.id, src: t.after, before: t.before, inputs: [{ src: t.before, alt: `${property} before editing`, index: 0 }], alt: `${property} edited with ${t.name}`, ratio: 1.5,
        property, title: property, createdAt: CLOCK - n * 7 * 3600000 - DAY,
        status: si === 0 || (si === 1 && i === 0) ? "published" : "draft",
      });
    }
  });
  gallery.push(...lookoutShoot());
  const published = gallery.filter((g) => g.status === "published").map((g, n) => ({ id: "u-" + g.id, itemIds: [g.id], kind: "photo", caption: g.title, publishedAt: CLOCK - (n + 1) * 5 * 3600000, likes: 40 + (hash(g.id) % 160), rating: 4.2 + (hash(g.id) % 7) / 10, ratingCount: 12 }));
  published.forEach((p) => { gallery.find((g) => g.id === p.itemIds[0]).postId = p.id; });
  return {
    v: 1, seed: 4, credits: 240, liked: {}, rated: {}, follows: { "@maya.shoots": true, "@zoe.lane": true, ...NEW_FOLLOWS }, comments: {}, elo: {}, pairs: 0, payouts: 0,
    gallery, published, recreations: {}, challenge: [], seen: false, as: ME.handle, notify: true, actRead: {}, activity: [], clock: CLOCK, nav: { collapsed: false }, reposts: [], sent: 0, cliked: {}, saved: {},
  };
}

// A whole shoot that is not posted yet, for Post to feed: the kit's The Lookout shoot, 10 photos and 4 videos, as Harold's drafts.
function lookoutShoot() {
  const sh = (window.KIT?.shoots || []).find((x) => x.name === "The Lookout");
  if (!sh) return [];
  return sh.assets.map((a, i) => {
    const m = mediaOf(a, toolByDataId.get(a.toolId));
    if (!m.src) return null;
    return {
      id: `g-lk-${i}`, kind: m.video ? "video" : "photo", toolId: m.toolId, src: m.src, before: m.before, video: m.video, poster: m.poster, duration: m.duration, timeline: m.timeline,
      inputs: m.inputs, alt: m.alt, ratio: m.ratio || 1.5, property: "The Lookout", title: "The Lookout", createdAt: CLOCK - 2 * 3600000 - i * 60000, status: "draft",
    };
  }).filter(Boolean);
}

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const s = JSON.parse(raw);
      if (s.v === 1) {
        const st = { reposts: [], sent: 0, cliked: {}, saved: {}, actRead: {}, activity: [], ...s };
        // Seed 2: the old three-photo "The Lookout" becomes Hedgerow Cottage and the real shoot is added.
        if (st.seed !== 2) {
          st.gallery = st.gallery.map((g) => (g.id.startsWith("g-seed-") && g.property === "The Lookout" ? { ...g, property: "Hedgerow Cottage", title: "Hedgerow Cottage" } : g));
          if (!st.gallery.some((g) => g.id.startsWith("g-lk-"))) st.gallery = [...st.gallery, ...lookoutShoot()];
          st.seed = 2;
        }
        // Seed 3: some seeded photos paired a catalog card with another shoot's original. Refresh their media.
        if (st.seed === 2) {
          const fresh = new Map(seed().gallery.map((g) => [g.id, g]));
          st.gallery = st.gallery.map((g) => {
            const f = g.id.startsWith("g-seed-") && fresh.get(g.id);
            return f ? { ...g, toolId: f.toolId, src: f.src, before: f.before, inputs: f.inputs, alt: `${g.property} edited with ${f.alt.split(" edited with ")[1] ?? ""}` } : g;
          });
          st.seed = 3;
        }
        // The demo clock moved: shift saved dates by the same amount so ages stay the same.
        if (st.clock !== CLOCK) {
          const d = CLOCK - (st.clock || 1797703200000);
          const mv = (t) => (typeof t === "number" ? t + d : t);
          st.published = (st.published || []).map((p) => ({ ...p, publishedAt: Math.min(CLOCK - 60000, mv(p.publishedAt)) }));
          st.gallery = (st.gallery || []).map((g) => ({ ...g, createdAt: mv(g.createdAt) }));
          st.activity = (st.activity || []).map((a) => ({ ...a, t: Math.min(CLOCK - 1000, mv(a.t)) }));
          st.applications = (st.applications || []).map((a) => ({ ...a, t: Math.min(CLOCK, mv(a.t)) }));
          st.clock = CLOCK;
        }
        // Seed 4: thirteen new people joined. Harold follows eight of them, unless he already chose otherwise.
        if (st.seed === 3) {
          st.follows = { ...NEW_FOLLOWS, ...st.follows };
          st.seed = 4;
        }
        return st;
      }
    }
  } catch { /* storage blocked: stay in memory */ }
  return seed();
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* ignore */ } }
state = load();

export const getState = () => state;
function set(patch) {
  state = { ...state, ...(typeof patch === "function" ? patch(state) : patch) };
  save();
  listeners.forEach((l) => l());
}
export function useStore(selector = (s) => s) {
  return useSyncExternalStore((cb) => { listeners.add(cb); return () => listeners.delete(cb); }, () => selector(state));
}
// Sign out: clear everything this device remembers and start again from the first screen.
export const signOut = () => {
  try { localStorage.removeItem(KEY); sessionStorage.clear(); } catch { /* ignore */ }
  location.replace(location.pathname + "#/feed");
  location.reload();
};
export const resetDemo = signOut;

// ---------- actions ----------
export const actions = {
  setNotify: (on) => set({ notify: on }),
  replyReview: (id, text) => set((s) => ({ reviewReplies: { ...(s.reviewReplies || {}), [id]: text } })),
  // Create tool: publish a new tool. It joins Tools right away and stays in isoroom.v1.
  createTool: (d) => { set((s) => ({ createdTools: [d, ...(s.createdTools || [])] })); actions.pushActivity({ kind: "toolpub", tool: { id: d.id, name: d.name, type: d.type, thumb: d.after } }); },
  // Activity: read state per item, and items pushed by your own actions (posting, badges, applications).
  readActivity: (ids) => set((s) => ({ actRead: { ...s.actRead, ...Object.fromEntries([].concat(ids).map((id) => [id, true])) } })),
  pushActivity: (x) => set((s) => ({ activity: [{ id: `act-u${(s.activity || []).length + 1}-${Date.now().toString(36)}`, pushed: true, ...x, t: CLOCK - 59000 + Math.min(58, (s.activity || []).length) * 1000 }, ...(s.activity || [])].slice(0, 40) })),
  apply: (a) => { set((s) => ({ applications: [{ id: `app-${(s.applications || []).length + 1}`, t: CLOCK, ...a }, ...(s.applications || [])] })); actions.pushActivity({ kind: "apply", advertiser: a.advertiser, role: a.role, n: a.posts?.length || 0 }); },
  toggleLike: (id) => set((s) => ({ liked: { ...s.liked, [id]: !s.liked[id] } })),
  // Repost to Your feed: keeps credit to the photographer and tool creator. Toggles.
  toggleRepost(postId) {
    const had = state.reposts.some((r) => r.postId === postId);
    set((s) => ({ reposts: had ? s.reposts.filter((r) => r.postId !== postId) : [{ postId, at: s.reposts.length }, ...s.reposts] }));
    return !had;
  },
  sent: (n) => set((s) => ({ sent: s.sent + n })),
  like: (id) => set((s) => (s.liked[id] ? s : { liked: { ...s.liked, [id]: true } })),
  rate: (id, n) => set((s) => ({ rated: { ...s.rated, [id]: n } })),
  toggleFollow: (handle) => set((s) => ({ follows: { ...s.follows, [handle]: !s.follows[handle] } })),
  setFollow: (handle, on) => set((s) => ({ follows: { ...s.follows, [handle]: Boolean(on) } })),
  // parent is the thread id when replying. Your comments are stored per post and count toward the post's total.
  addComment: (id, text, parent = null) => set((s) => ({ comments: { ...s.comments, [id]: [...(s.comments[id] || []), { id: `mine-${id}-${(s.comments[id] || []).length}`, by: ME.handle, text, t: Date.now(), parent }] } })),
  toggleCommentLike: (cid) => set((s) => ({ cliked: { ...s.cliked, [cid]: !s.cliked[cid] } })),
  toggleSave: (id) => set((s) => ({ saved: { ...s.saved, [id]: !s.saved[id] } })),
  // Badges Harold has already been told about, as "id:tier" keys, so each earn toast shows once.
  setBadgesSeen: (keys) => set({ badgesSeen: keys }),
  spend(n) { if (state.credits < n) return false; set((s) => ({ credits: s.credits - n })); return true; },
  earn: (n) => set((s) => ({ credits: s.credits + n })),
  addGallery: (items) => set((s) => ({ gallery: [...items, ...s.gallery] })),
  bumpRecreation: (toolId) => set((s) => ({ recreations: { ...s.recreations, [toolId]: (s.recreations[toolId] || 0) + 1 } })),
  enterChallenge: (itemId) => set((s) => ({ challenge: s.challenge.includes(itemId) || s.challenge.length >= 3 ? s.challenge : [...s.challenge, itemId] })),
  // Swap one of your Weekly challenge entries for another result, until the week closes.
  swapChallenge: (oldId, newId) => set((s) => ({ challenge: s.challenge.map((id) => (id === oldId ? newId : id)) })),
  setCollapsed: (v) => set((s) => ({ nav: { ...s.nav, collapsed: v } })),
  // Head to head vote: Elo with a larger step for the post with fewer votes so rising photographers move faster.
  vote(winnerId, loserId, wElo, lElo) {
    const exp = 1 / (1 + Math.pow(10, (lElo - wElo) / 400));
    const kw = (state.elo[winnerId + ":n"] || 0) < 5 ? 40 : 24;
    const kl = (state.elo[loserId + ":n"] || 0) < 5 ? 40 : 24;
    set((s) => {
      const elo = { ...s.elo };
      elo[winnerId] = (elo[winnerId] || 0) + Math.round(kw * (1 - exp));
      elo[loserId] = (elo[loserId] || 0) - Math.round(kl * (1 - exp));
      elo[winnerId + ":n"] = (elo[winnerId + ":n"] || 0) + 1;
      elo[loserId + ":n"] = (elo[loserId + ":n"] || 0) + 1;
      const pairs = s.pairs + 1;
      const bonus = pairs % 10 === 0 ? 5 : 0;
      return { elo, pairs, credits: s.credits + bonus, payouts: s.payouts + (bonus ? 1 : 0) };
    });
  },
  // Publish gallery items as a feed post. A shoot is several items from one property.
  publish({ itemIds, caption }) {
    const items = state.gallery.filter((g) => itemIds.includes(g.id));
    if (!items.length) return null;
    const id = "u-" + Date.now().toString(36);
    const kind = items.length > 1 ? "shoot" : items[0].kind;
    const n = state.published.length;
    // Newer than everything in the kit (its newest post is 40 minutes old), never in the future.
    const post = { id, itemIds, kind, caption, publishedAt: Math.min(CLOCK - 60000, CLOCK - 30 * 60000 + n * 60000), likes: 0, rating: 0, ratingCount: 0 };
    set((s) => ({
      published: [post, ...s.published],
      gallery: s.gallery.map((g) => (itemIds.includes(g.id) ? { ...g, status: "published", postId: id } : g)),
    }));
    actions.pushActivity({ kind: "posted", post: { id, property: caption || items[0].property, thumb: items[0].poster || items[0].src } });
    return id;
  },
};

export const eloOf = (p, s = state) => 1000 + Math.round((p.rating - 3) * 90) + (hash(p.id) % 30) + (s.elo[p.id] || 0);
export const likesOf = (p, s = state) => p.likes + (s.liked[p.id] ? 1 : 0);
export function ratingOf(p, s = state) {
  const mine = s.rated[p.id];
  if (!mine) return { value: p.rating, count: p.ratingCount };
  return { value: Math.round(((p.rating * p.ratingCount + mine) / (p.ratingCount + 1)) * 10) / 10, count: p.ratingCount + 1 };
}
export const commentCount = (p, s = state) => (p.comments || 0) + (s.comments[p.id]?.length || 0);

// Posts published by the user, in the same shape as the kit's posts.
export function userPosts(s = state) {
  return s.published.map((u) => {
    const items = u.itemIds.map((id) => s.gallery.find((g) => g.id === id)).filter(Boolean).map((g) => ({
      id: g.id, toolId: g.toolId, tool: toolById.get(g.toolId), alt: g.alt || g.title, src: g.src, video: g.video, poster: g.poster || g.src, before: g.before,
      inputs: g.inputs || [], timeline: g.timeline, duration: g.duration, ratio: g.ratio || 1.5,
    }));
    // Harold's seeded posts get mock engagement. Anything he posts in the demo starts at zero.
    const e = u.id.startsWith("u-g-seed-") ? postEngagement(u.id) : { likes: u.likes, rating: u.rating || 4.5, ratingCount: u.ratingCount, shares: 0, saves: 0, views: 0, recreations: 0 };
    return { id: u.id, kind: u.kind, author: "Harold", handle: ME.handle, publishedAt: u.publishedAt, likes: e.likes, rating: e.rating || 4.5, ratingCount: e.ratingCount, shares: e.shares, saves: e.saves, views: e.views, recreations: e.recreations, property: items[0] ? s.gallery.find((g) => g.id === u.itemIds[0])?.property : "", title: u.caption, items, mine: true, comments: 0, seeded: u.id.startsWith("u-g-seed-"), tool: items[0]?.tool, toolIds: [...new Set(items.map((i) => i.toolId).filter(Boolean))], toolCreator: items[0]?.tool?.creator || "AutoHDR" };
  }).filter((p) => p.items.length).map((p) => (p.seeded ? { ...p, comments: threadTotal(commentsFor(p)) } : p));
}
export { handleOf };
