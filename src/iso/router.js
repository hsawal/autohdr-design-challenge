import { useEffect, useState } from "react";

// Hash router. Old starter routes are rewritten to the new ones so every README link keeps working.
const TYPES = ["photo-models", "photo-presets", "video-templates", "video-presets"];
const FEED_CHIPS = { shoot: "shoots", "photo-models": "photo-models", "video-templates": "video-templates", "photo-presets": "photo-presets", "video-presets": "video-presets", examples: "examples" };

export function legacyRedirect(hash, search = "") {
  const [pathPart, query = ""] = hash.replace(/^#\/?/, "").split("?");
  const seg = pathPart.split("/").filter(Boolean);
  const qp = new URLSearchParams(query);
  qp.delete("tab"); qp.delete("sample"); qp.delete("example");
  const q = qp.toString() ? "?" + qp : "";
  if (!seg.length) return "#/feed";
  const [a, b, c] = seg;
  if (a === "discover") return "#/feed" + (b === "following" ? "/following" : "");
  if (a === "challenge") return "#/leaderboard?tab=challenge";
  if (a === "feed" && b && b !== "following") {
    if (b === "empty") return "#/feed/following?empty=1";
    if (FEED_CHIPS[b]) return `#/explore?chip=${FEED_CHIPS[b]}`;
  }
  if (TYPES.includes(a) && !b) return `#/tools/${a}${q}`;
  if (TYPES.includes(a) && b && c === "outputs") return `#/${a}/${b}/made-with${q}`;
  // ?sample=1 on tool routes used the old sample renderer. The tool page now covers it.
  if (new URLSearchParams(search).has("sample") && TYPES.includes(a) && b) return `#/${a}/${b}${q}`;
  return null;
}

export function parseHash(hash = location.hash) {
  const [pathPart, query = ""] = hash.replace(/^#\/?/, "").split("?");
  const seg = pathPart.split("/").filter(Boolean).map(decodeURIComponent);
  const query_ = new URLSearchParams(query);
  const [a, b, c] = seg;
  let route = { name: "feed", sub: null };
  if (!a || a === "feed") route = { name: "feed", sub: b === "following" ? "following" : null };
  else if (a === "explore") route = { name: "explore" };
  else if (a === "tools") route = { name: "tools", type: TYPES.includes(b) ? b : null };
  else if (a === "leaderboard") route = { name: "leaderboard" };
  else if (a === "gallery") route = b ? { name: "galleryitem", id: b } : { name: "gallery" };
  else if (a === "activity") route = { name: "feed", sub: null, openActivity: true }; // old links: the feed with Activity open
  else if (a === "create-tool") route = { name: "createtool" };
  else if (a === "upload") route = { name: "upload" };
  else if (a === "publish") route = { name: "publish" };
  else if (a === "edit" && b) route = { name: "edit", id: b };
  else if (a === "post") route = { name: "post", id: b };
  else if (a === "shoot") route = { name: "shoot", id: b };
  else if (a === "design-system") route = { name: "design-system" };
  else if (a?.startsWith("@")) route = { name: "profile", handle: a };
  else if (a === "u" && b) route = { name: "profile", handle: b.startsWith("@") ? b : "@" + b };
  else if (TYPES.includes(a) && b) route = c === "made-with" ? { name: "madewith", type: a, id: b } : { name: "tool", type: a, id: b };
  else route = { name: "notfound" };
  return { ...route, query: query_, seg };
}

export function navigate(to) {
  if (to.startsWith("#")) location.hash = to;
  else location.assign(to);
}

export function useRoute() {
  const boot = () => {
    const r = legacyRedirect(location.hash, location.search);
    if (r || new URLSearchParams(location.search).has("sample")) {
      const url = new URL(location.href);
      url.searchParams.delete("sample"); url.searchParams.delete("example");
      history.replaceState(null, "", url.pathname + (url.search || "") + (r || location.hash || "#/feed"));
    } else if (!location.hash) history.replaceState(null, "", location.pathname + location.search + "#/feed");
    return parseHash();
  };
  const [route, setRoute] = useState(boot);
  useEffect(() => {
    const on = () => {
      const r = legacyRedirect(location.hash, location.search);
      if (r) { location.replace(r); return; }
      setRoute(parseHash());
    };
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  return route;
}
