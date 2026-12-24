// In-app navigation memory: a small route stack for back labels, scroll positions to restore on back,
// remembered filters, and an optional guard that can stop a navigation (unsaved work).
// The listener is registered at import time, before the router's, so it sees every hash change first.
import { useState } from "react";
import { TYPE_BY_ID, findTool, basePosts } from "./data";
import { catById } from "./categories";

const pathOf = (h) => (h || "").replace(/^#\/?/, "").split("?")[0];
const stack = [{ hash: location.hash || "#/feed", scroll: 0 }];
let restore = null; // scroll to apply after a back navigation
let guard = null;   // (nextHash) => true to allow, false to block

if (typeof window !== "undefined") {
  window.addEventListener("hashchange", (e) => {
    const oldH = "#" + (e.oldURL.split("#")[1] || "");
    const newH = location.hash;
    if (guard && pathOf(oldH) !== pathOf(newH) && !guard(newH, oldH)) {
      // Blocked: put the address back. The page shows its own confirm.
      history.replaceState(history.state, "", oldH);
      e.stopImmediatePropagation();
      return;
    }
    const top = stack[stack.length - 1];
    top.hash = oldH;
    top.scroll = window.scrollY;
    if (pathOf(oldH) === pathOf(newH)) { top.hash = newH; return; } // same page, new filters
    const prev = stack[stack.length - 2];
    if (prev && pathOf(prev.hash) === pathOf(newH)) {
      stack.pop();
      prev.hash = newH;
      restore = prev.scroll;
    } else {
      stack.push({ hash: newH, scroll: 0 });
      restore = null;
      if (stack.length > 50) stack.shift();
    }
  }, true);
}

// The scroll to restore after a back navigation, once. null means start at the top.
export function takeRestore() { const r = restore; restore = null; return r; }
export const setLeaveGuard = (fn) => { guard = fn; };
export const prevHash = () => stack[stack.length - 2]?.hash || null;

const TOP = { feed: "Your feed", explore: "Explore", tools: "Tools", leaderboard: "Leaderboard", gallery: "Your gallery", upload: "Upload" };
export const TOP_LEVEL = new Set(Object.keys(TOP));
export const SUBPAGES = new Set(["post", "shoot", "tool", "madewith", "profile", "activity", "galleryitem", "notfound"]);
export const TASKS = new Set(["edit", "publish", "upload", "createtool"]);

function postTitle(id) {
  const p = basePosts.find((x) => x.id === id || x.origId === id);
  return p?.property || p?.title || null;
}
// What a route is called in "Back to …" and in the phone top bar.
export function labelOf(hash) {
  const [a, b, c] = pathOf(hash).split("/").map(decodeURIComponent);
  if (!a || a === "feed") return "Your feed";
  if (TOP[a]) {
    if (a === "tools") {
      const q = new URLSearchParams((hash.split("?")[1]) || "");
      const ty = TYPE_BY_ID[b] ? b : q.get("type");
      const cat = ty && catById(ty, q.get("cat"));
      if (ty && cat) return `${TYPE_BY_ID[ty].label} · ${cat.label}`;
      if (ty && TYPE_BY_ID[ty]) return `Tools · ${TYPE_BY_ID[ty].label}`;
    }
    return TOP[a];
  }
  if (a.startsWith("@")) return a;
  if (a === "post" || a === "shoot") return postTitle(b) || "the post";
  if (a === "activity") return "Activity";
  if (a === "publish") return "Post to feed";
  if (a === "create-tool") return "Create a tool";
  if (TYPE_BY_ID[a]) { const t = findTool(b); if (!t) return null; return c === "made-with" ? `Made with ${t.name}` : t.name; }
  if (a === "edit") { const t = findTool(b); return t ? t.name : "the editor"; }
  return null;
}
// Where a subpage goes when there is no in-app history (a deep link, a fresh tab).
export function parentOf(route) {
  switch (route.name) {
    case "post": case "shoot": case "activity": case "notfound": return "#/feed";
    case "tool": { const t = findTool(route.id); return t ? `#/tools/${t.type}` : "#/tools"; }
    case "madewith": { const t = findTool(route.id); return t ? `#/${t.type}/${t.id}` : "#/tools"; }
    case "profile": return "#/leaderboard";
    default: return "#/feed";
  }
}
// The back control for the current page: a label naming the destination and what to do.
export function backFor(route) {
  const prev = stack[stack.length - 2];
  if (prev) {
    const l = labelOf(prev.hash);
    return { label: l ? `Back to ${l}` : "Back", go: () => history.back(), hash: prev.hash };
  }
  const to = parentOf(route);
  return { label: `Back to ${labelOf(to) || "Your feed"}`, go: () => { location.hash = to; }, hash: to };
}

// Filters that survive leaving the page and coming back (Explore, Leaderboard).
const memory = new Map();
export function useRemembered(key, init) {
  const [v, setV] = useState(() => (memory.has(key) ? memory.get(key) : typeof init === "function" ? init() : init));
  return [v, (next) => setV((cur) => { const val = typeof next === "function" ? next(cur) : next; memory.set(key, val); return val; })];
}
