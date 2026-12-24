import { useMemo } from "react";

// Reaction animations for like, rate, comment, share, recreate and follow buttons.
// Ported from the wireframe's "reactions" script. Web Animations API only. Particles live in one fixed,
// pointer-events-none layer that removes itself when empty. Mint only (--accent).
// With prefers-reduced-motion nothing is drawn or animated: callers still update their own state.

const reduced = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
const EASE = "cubic-bezier(0.16, 1, 0.3, 1)";

const HEART = '<svg viewBox="0 0 24 24" width="{S}" height="{S}" fill="currentColor" aria-hidden="true"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>';
const STAR = '<svg viewBox="0 0 24 24" width="{S}" height="{S}" fill="currentColor" aria-hidden="true"><polygon points="12,2 15.1,8.6 22,9.3 16.8,14 18.2,21 12,17.4 5.8,21 7.2,14 2,9.3 8.9,8.6"/></svg>';
const DOT = '<svg viewBox="0 0 10 10" width="{S}" height="{S}" aria-hidden="true"><circle cx="5" cy="5" r="4" fill="currentColor"/></svg>';

let layerEl = null;
function layer() {
  if (!layerEl || !layerEl.isConnected) {
    layerEl = document.createElement("div");
    layerEl.className = "ds-fx-layer";
    layerEl.setAttribute("aria-hidden", "true");
    document.body.appendChild(layerEl);
  }
  return layerEl;
}
function drop(node) {
  node.remove();
  if (layerEl && !layerEl.childElementCount) { layerEl.remove(); layerEl = null; }
}
function spawn(svg, size) {
  const d = document.createElement("div");
  d.className = "ds-fx";
  d.innerHTML = svg.replaceAll("{S}", size);
  layer().appendChild(d);
  return d;
}
export const center = (el) => {
  const r = el.getBoundingClientRect();
  return [r.left + r.width / 2, r.top + r.height / 2];
};

// Particles float up with random drift, rotation and fade.
export function floatUp(x, y, svg = HEART, n = 7, spread = 70, rise = 180) {
  if (reduced()) return;
  for (let i = 0; i < n; i++) {
    const s = 12 + Math.random() * 14, d = spawn(svg, s);
    const dx = (Math.random() - 0.5) * spread, dy = -(rise * 0.6 + Math.random() * rise * 0.5), r = (Math.random() - 0.5) * 60;
    const o = `translate(${x - s / 2}px,${y - s / 2}px)`;
    d.animate([
      { transform: o + " scale(.3)", opacity: 0 },
      { transform: `translate(${x - s / 2 + dx * 0.3}px,${y - s / 2 + dy * 0.3}px) scale(1.15) rotate(${r / 3}deg)`, opacity: 1, offset: 0.3 },
      { transform: `translate(${x - s / 2 + dx}px,${y - s / 2 + dy}px) scale(.7) rotate(${r}deg)`, opacity: 0 },
    ], { duration: 1100 + Math.random() * 600, delay: i * 60, easing: EASE, fill: "both" }).onfinish = () => drop(d);
  }
}
// Particles burst outward from a point.
export function radial(x, y, svg = DOT, n = 8, dist = 46) {
  if (reduced()) return;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + Math.random() * 0.3, s = 8 + Math.random() * 8, d = spawn(svg, s);
    const tx = Math.cos(a) * dist * (0.8 + Math.random() * 0.5), ty = Math.sin(a) * dist * (0.8 + Math.random() * 0.5);
    d.animate([
      { transform: `translate(${x - s / 2}px,${y - s / 2}px) scale(.2)`, opacity: 1 },
      { transform: `translate(${x - s / 2 + tx}px,${y - s / 2 + ty}px) scale(1) rotate(90deg)`, opacity: 1, offset: 0.6 },
      { transform: `translate(${x - s / 2 + tx * 1.2}px,${y - s / 2 + ty * 1.2}px) scale(0) rotate(160deg)`, opacity: 0 },
    ], { duration: 700, easing: EASE, fill: "both" }).onfinish = () => drop(d);
  }
}
// A ring that pulses out from an element.
export function ring(el) {
  if (reduced() || !el) return;
  const r = el.getBoundingClientRect(), d = document.createElement("div");
  d.className = "ds-fx-ring";
  Object.assign(d.style, { left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px" });
  layer().appendChild(d);
  d.animate([{ transform: "scale(1)", opacity: 0.9 }, { transform: "scale(1.8)", opacity: 0 }], { duration: 600, easing: EASE }).onfinish = () => drop(d);
}
// Restart a CSS class animation. The classes are no-ops with reduced motion (see design.css).
export function bump(el, cls = "ds-fx-bump") {
  if (!el) return;
  el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls);
}
export function tick(el) { bump(el, "ds-fx-tick"); }

// Follow: six tiny mint dots leave the button's edge and fade within 400ms. Flat, no glow.
export function burst(el, n = 6) {
  if (reduced() || !el) return;
  const r = el.getBoundingClientRect();
  const x = r.left + r.width / 2, y = r.top + r.height / 2;
  const rx = r.width / 2, ry = r.height / 2;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2, s = 4, d = spawn(DOT, s);
    d.classList.add("ds-fx--flat");
    const sx = x + Math.cos(a) * rx - s / 2, sy = y + Math.sin(a) * ry - s / 2;
    const tx = Math.cos(a) * 14, ty = Math.sin(a) * 14;
    d.animate([
      { transform: `translate(${sx}px,${sy}px) scale(1)`, opacity: 0.8 },
      { transform: `translate(${sx + tx}px,${sy + ty}px) scale(0.6)`, opacity: 0 },
    ], { duration: 380, easing: "ease-out", fill: "both" }).onfinish = () => drop(d);
  }
}

export const reactionFx = {
  floatUp, radial, ring, bump, tick, center,
  // Like: pop, 8 hearts, a dot burst and a ring. Unlike calls bump only.
  like(btn) {
    bump(btn);
    const [x, y] = center(btn);
    floatUp(x, y, HEART, 8);
    radial(x, y, DOT, 6, 34);
    ring(btn);
  },
  // Rate: stars burst outward from the picked star. 4 and 5 also float up from the rate button.
  rate(starEl, n, rateBtn) {
    bump(rateBtn);
    const [cx, cy] = center(starEl);
    radial(cx, cy, STAR, n * 2, 40 + n * 6);
    if (n >= 4) { const [bx, by] = center(rateBtn); floatUp(bx, by, STAR, n, 60, 150); }
  },
  comment(btn) {
    bump(btn, "ds-fx-wob");
    const [x, y] = center(btn);
    radial(x, y, DOT, 5, 28);
  },
  // Share: the plane flies off and comes back, plus a ring.
  share(btn) {
    const ic = btn.querySelector("svg");
    if (ic && !reduced()) {
      ic.animate([
        { transform: "none", opacity: 1 },
        { transform: "translate(22px,-22px) rotate(12deg) scale(.6)", opacity: 0, offset: 0.45 },
        { transform: "translate(-14px,14px) scale(.6)", opacity: 0, offset: 0.5 },
        { transform: "none", opacity: 1 },
      ], { duration: 700, easing: EASE });
    }
    ring(btn);
  },
  // Recreate: the icon spins 360 and a ring pulses.
  spin(btn) {
    const ic = btn.querySelector("svg");
    if (ic && !reduced()) ic.animate([{ transform: "rotate(0)" }, { transform: "rotate(360deg)" }], { duration: 600, easing: EASE });
    ring(btn);
  },
  follow(btn) {
    bump(btn);
    ring(btn);
    const [x, y] = center(btn);
    radial(x, y, DOT, 8, 36);
  },
  // Double click or double tap on a post: a big heart at the pointer.
  bigHeart(x, y) {
    if (reduced()) return;
    const s = 96, d = spawn(HEART, s), o = `translate(${x - s / 2}px,${y - s / 2}px)`, r = (Math.random() - 0.5) * 30;
    d.animate([
      { transform: o + ` scale(0) rotate(${r}deg)`, opacity: 1 },
      { transform: o + ` scale(1.2) rotate(${r}deg)`, opacity: 1, offset: 0.25 },
      { transform: o + ` scale(1) rotate(${r}deg)`, opacity: 1, offset: 0.45 },
      { transform: `translate(${x - s / 2}px,${y - s / 2 - 80}px) scale(.8) rotate(${r}deg)`, opacity: 0 },
    ], { duration: 1100, easing: EASE }).onfinish = () => drop(d);
    floatUp(x, y, HEART, 6, 110, 160);
  },
};

export const useReactionFx = () => useMemo(() => reactionFx, []);
