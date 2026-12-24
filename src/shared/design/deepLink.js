import { useCallback, useEffect, useRef, useState } from "react";

// Deep links for tool routes, so Recreate and affiliate links can open a tool with
// its settings filled in. Not wired into any existing page yet.
//
//   #/video-presets/<toolId>?from=<postId>   fill the tool from a post's inputs
//   ?sample=1  or  #/...?sample=1            fill the tool from the creator example
//
// Parameters are read from the hash query and from location.search. The hash query
// wins. start.js strips ?sample=1 from non-sample routes, so the hash form is the
// reliable one for the editor.

const PLURAL = {
  "photo-model": "photo-models",
  "photo-preset": "photo-presets",
  "video-template": "video-templates",
  "video-preset": "video-presets",
};
export const TOOL_TYPES = Object.values(PLURAL);
export const toPluralType = (type) => PLURAL[type] ?? type;

// Strip anything that is not a plain id character so values are safe to reuse.
const clean = (v) => (typeof v === "string" ? v.trim().replace(/[^\w.\-:]/g, "").slice(0, 120) : "");

export function parseToolLocation(loc = typeof location !== "undefined" ? location : { hash: "", search: "" }) {
  const [path = "", hashQuery = ""] = (loc.hash || "").replace(/^#\/?/, "").split("?");
  const [type = "", id = ""] = path.split("/");
  const hashParams = new URLSearchParams(hashQuery);
  const searchParams = new URLSearchParams(loc.search || "");
  const get = (k) => hashParams.get(k) ?? searchParams.get(k);
  const from = clean(get("from") ?? "");
  const sample = get("sample") === "1";
  return {
    toolType: TOOL_TYPES.includes(type) ? type : null,
    toolId: TOOL_TYPES.includes(type) ? clean(id) || null : null,
    from: from || null,
    sample,
  };
}

// Build a tool route. type accepts singular or plural.
export function buildToolHref({ type, id }, { from, sample } = {}) {
  const params = new URLSearchParams();
  if (from) params.set("from", from);
  if (sample) params.set("sample", "1");
  const q = params.toString();
  return `#/${toPluralType(type)}/${id}${q ? `?${q}` : ""}`;
}

// Default lookups read window.KIT when data.js has loaded it (feed and sample pages).
// The editor bundle gets no window.KIT, so pass resolve and resolveSample from the screen.
const examplesOf = (tool) => [tool.creator, ...(tool.examples ?? [])].filter(Boolean);
const snapshotOf = (tool, ex) => ({
  postId: ex.id,
  toolId: tool.id,
  inputs: (ex.inputs ?? []).map((i) => ({ src: i.src, alt: i.alt ?? "" })),
  settings: ex.settings ?? {},
});
function defaultResolve(postId) {
  for (const tool of window.KIT?.tools ?? []) {
    const ex = examplesOf(tool).find((e) => e.id === postId);
    if (ex) return snapshotOf(tool, ex);
  }
  return null;
}
function defaultResolveSample(toolId) {
  const tool = (window.KIT?.tools ?? []).find((t) => t.id === toolId);
  return tool?.creator ? snapshotOf(tool, tool.creator) : null;
}

// status: none (no params) | loading | ready | missing (params but nothing found)
// snapshot: { postId, toolId, inputs: [{src, alt}], settings } or null
export function useToolPrefill({ resolve = defaultResolve, resolveSample = defaultResolveSample } = {}) {
  const read = () => parseToolLocation();
  const [link, setLink] = useState(read);
  const [state, setState] = useState({ status: "none", snapshot: null });
  const fns = useRef({ resolve, resolveSample });
  fns.current = { resolve, resolveSample }; // inline functions are fine, they never retrigger the lookup

  useEffect(() => {
    const update = () => setLink(read());
    window.addEventListener("hashchange", update);
    window.addEventListener("popstate", update);
    return () => {
      window.removeEventListener("hashchange", update);
      window.removeEventListener("popstate", update);
    };
  }, []);

  const { from, sample, toolId } = link;
  useEffect(() => {
    if (!from && !sample) {
      setState({ status: "none", snapshot: null });
      return;
    }
    let live = true;
    setState({ status: "loading", snapshot: null });
    const run = async () => {
      const found = (from && (await fns.current.resolve(from))) || (sample && toolId && (await fns.current.resolveSample(toolId))) || null;
      if (live) setState({ status: found ? "ready" : "missing", snapshot: found });
    };
    run();
    return () => {
      live = false;
    };
  }, [from, sample, toolId]);

  // Drop the prefill params from the URL without leaving the page.
  const clear = useCallback(() => {
    const [path] = location.hash.split("?");
    history.replaceState(history.state, "", location.pathname + location.search.replace(/([?&])(from|sample)=[^&]*&?/g, "$1").replace(/[?&]$/, "") + path);
    setLink(read());
  }, []);

  return { ...link, ...state, clear };
}
