import React, { useRef, useState } from "react";
import { pairFit, ratioOf } from "./fit";
import { cn } from "@/shared/utils/cn";

// Before and after that follows the pointer. On pointer move, --x is the pointer's x as a percentage of the width,
// clamped 0 to 100. The before image is clipped to inset(0 calc(100% - var(--x)) 0 0) and the mint divider sits at
// left: var(--x). No transition runs while tracking, so the split stays on the cursor. On leave it eases back to hidden.
// Touch: drag sideways to move it (touch-action: pan-y keeps vertical scroll), tap to toggle it. A tap that toggles
// the split does not follow a surrounding link.
// The element with the handlers carries data-split="on" while the split shows. Anything inside can use --x.
export function useSplitWipe() {
  const ref = useRef(null);
  const touch = useRef(null);
  const suppress = useRef(false);
  const pct = (e) => {
    const r = ref.current.getBoundingClientRect();
    return Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100));
  };
  const place = (e) => ref.current.style.setProperty("--x", `${pct(e)}%`);
  const show = () => { ref.current.dataset.split = "on"; };
  const hide = () => { delete ref.current.dataset.split; };
  const shown = () => ref.current.dataset.split === "on";

  const handlers = {
    onPointerEnter(e) { if (e.pointerType === "touch") return; place(e); show(); },
    onPointerMove(e) {
      if (e.pointerType !== "touch") { place(e); show(); return; }
      const t = touch.current;
      if (!t) return;
      const dx = e.clientX - t.x, dy = e.clientY - t.y;
      if (!t.drag && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) { t.drag = true; try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* ignore */ } }
      if (t.drag) { place(e); show(); suppress.current = true; }
    },
    onPointerLeave(e) { if (e.pointerType !== "touch") hide(); },
    onPointerDown(e) { if (e.pointerType === "touch") touch.current = { x: e.clientX, y: e.clientY, at: performance.now(), drag: false }; },
    onPointerUp(e) {
      const t = touch.current;
      touch.current = null;
      if (e.pointerType !== "touch" || !t || t.drag) return;
      if (performance.now() - t.at < 450 && Math.abs(e.clientX - t.x) < 10 && Math.abs(e.clientY - t.y) < 10) {
        if (shown()) hide(); else { place(e); show(); }
        suppress.current = true;
      }
    },
    onPointerCancel() { touch.current = null; },
    onClickCapture(e) { if (suppress.current) { suppress.current = false; e.preventDefault(); e.stopPropagation(); } },
  };
  return { ref, handlers };
}

// The images, divider and labels. Pass interactive={false} when a parent owns the handlers (see MediaCard).
// show forces the split on at the middle, for callers that control hover themselves.
// fit="auto" is for thumbnails: both images share one fit from pairFit (see fit.js). Full-view callers
// pass "contain" and keep the native frame.
export function SplitWipe({ before, after, alt = "", ratio = 3 / 2, fit: fitProp = "contain", className, children, interactive = true, show, style }) {
  const { ref, handlers } = useSplitWipe();
  const [ra, setRa] = useState(0), [rb, setRb] = useState(0);
  const auto = fitProp === "auto";
  // Until the before loads (it can wait for the first hover), the after alone decides.
  const fit = auto ? (ra ? pairFit(ra, before ? rb : 0, ratio) : "cover") : fitProp;
  return (
    <div ref={interactive ? ref : undefined} data-split={show ? "on" : undefined} className={cn("ds-split", className)} style={{ aspectRatio: ratio, ...style }} {...(interactive ? handlers : null)}>
      {fit === "contain" && <img className="ds-split__bg" src={after} alt="" aria-hidden="true" loading="lazy" decoding="async" draggable="false" />}
      <img className="ds-split__a" src={after} alt={alt} loading="lazy" decoding="async" draggable="false" data-fit={fit} style={{ objectFit: fit }} onLoad={auto ? (e) => setRa(ratioOf(e.currentTarget)) : undefined} />
      {before && (
        <>
          <img className="ds-split__b" src={before} alt="" loading="lazy" decoding="async" draggable="false" data-fit={fit} style={{ objectFit: fit }} onLoad={auto ? (e) => setRb(ratioOf(e.currentTarget)) : undefined} />
          <span className="ds-split__line" aria-hidden="true" />
          <span className="ds-split__lbl ds-split__lbl--l ds-mono" aria-hidden="true">Before</span>
          <span className="ds-split__lbl ds-split__lbl--r ds-mono" aria-hidden="true">After</span>
        </>
      )}
      {children}
    </div>
  );
}
