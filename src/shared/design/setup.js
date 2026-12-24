// Single entry for the design foundation. Imported once per bundle entry
// (editor and community are separate bundles, so each imports this once).
import "./tokens.css";

export const isFaceSafe = () => typeof location !== "undefined" && new URLSearchParams(location.search).get("facesafe") === "1";
// Turn the face-safe outline on or off without a reload. The state lives in ?facesafe=1.
export function setFaceSafe(on) {
  const q = new URLSearchParams(location.search);
  if (on) q.set("facesafe", "1"); else q.delete("facesafe");
  const s = q.toString();
  history.replaceState(history.state, "", `${location.pathname}${s ? `?${s}` : ""}${location.hash}`);
  if (on) mountFaceSafeOverlay(); else document.querySelector(".ds-facesafe-debug")?.remove();
}

function mountFaceSafeOverlay() {
  if (typeof document === "undefined") return;
  if (!isFaceSafe()) return;
  if (document.querySelector(".ds-facesafe-debug")) return;
  const el = document.createElement("div");
  el.className = "ds-facesafe-debug";
  el.setAttribute("aria-hidden", "true");
  el.textContent = "face safe 34 x 26";
  document.body.append(el);
}

if (document.body) mountFaceSafeOverlay();
else document.addEventListener("DOMContentLoaded", mountFaceSafeOverlay, { once: true });

// Input modality. Radix tabs move focus with .focus() on mousedown, and Chrome then matches
// :focus-visible, which drew a ring box around a clicked tab. Rings for tabs key off this instead.
function trackModality() {
  const root = document.documentElement;
  const set = (m) => { if (root.dataset.modality !== m) root.dataset.modality = m; };
  window.addEventListener("pointerdown", () => set("pointer"), true);
  window.addEventListener("keydown", (e) => { if (!e.metaKey && !e.altKey && !e.ctrlKey) set("keyboard"); }, true);
}
if (typeof window !== "undefined") trackModality();
