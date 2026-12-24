import React, { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

// Shared filter transition for Explore, Tools, Made with and Gallery.
// Collapse: the hero block fades, rises 16px and shrinks to 0 over 350ms on ease-pop.
// Grid: old cards fade out in 120ms, new cards fade in and rise 12px, 30ms stagger capped at 12.
// Reduced motion: plain crossfades, no movement and no height animation.
export const EASE_POP = [0.16, 1, 0.3, 1];
const GAP = 20; // .iso-page gap, cancelled while the block is collapsed

export function Collapse({ show, children, className }) {
  const reduce = useReducedMotion();
  // Clip only while the height animates, so the hero's hover states are not cut off at rest.
  const [clip, setClip] = useState(false);
  const hidden = reduce
    ? { opacity: 0, height: 0, marginBottom: -GAP, transition: { duration: 0.15 } }
    : { opacity: 0, y: -16, height: 0, marginBottom: -GAP };
  return (
    <AnimatePresence initial={false}>
      {show && (
        <motion.div
          key="collapse"
          className={className}
          initial={hidden}
          animate={{ opacity: 1, y: 0, height: "auto", marginBottom: 0 }}
          exit={hidden}
          style={{ overflow: clip ? "hidden" : "visible" }}
          onAnimationStart={() => setClip(true)}
          onAnimationComplete={() => setClip(false)}
          transition={{ duration: reduce ? 0.15 : 0.35, ease: EASE_POP }}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// A grid whose contents swap when gridKey changes. popLayout keeps the page height steady during the swap.
export function SwapGrid({ gridKey, className, items, render, getKey, cellClass, cellProps }) {
  const reduce = useReducedMotion();
  return (
    <div className="iso-swap">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.div
          key={gridKey}
          className={className}
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: reduce ? 0.15 : 0.12, ease: "easeOut" } }}
        >
          {items.map((it, i) => (
            <motion.div
              key={getKey(it)}
              className={cellClass ? `iso-cell ${cellClass(it) || ""}`.trim() : "iso-cell"}
              {...(cellProps ? cellProps(it) : null)}
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduce ? 0.15 : 0.32, ease: EASE_POP, delay: reduce ? 0 : 0.06 + Math.min(i % 24, 12) * 0.03 }}
            >
              {render(it, i)}
            </motion.div>
          ))}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

// Sliding mint background or underline. Render it inside the selected control only.
export function Indicator({ id, className = "iso-ind" }) {
  const reduce = useReducedMotion();
  return <motion.span layoutId={id} className={className} aria-hidden="true" transition={reduce ? { duration: 0 } : { duration: 0.35, ease: EASE_POP }} />;
}

// Keeps an element (the chip row) at the same spot on screen while content above it changes height.
// If the page cannot scroll far enough (at the top), the element moves up into the freed space instead.
export function useScrollAnchor(ref, ms = 450) {
  const raf = useRef(0);
  return useCallback((change) => {
    const el = ref.current;
    if (!el) { change(); return; }
    const y0 = el.getBoundingClientRect().top;
    const root = document.scrollingElement || document.documentElement;
    const prev = root.style.overflowAnchor;
    root.style.overflowAnchor = "none";
    change();
    cancelAnimationFrame(raf.current);
    const end = performance.now() + ms;
    const tick = () => {
      const dy = el.getBoundingClientRect().top - y0;
      if (Math.abs(dy) > 0.5 && window.scrollY > 0) window.scrollBy(0, dy);
      if (performance.now() < end) raf.current = requestAnimationFrame(tick);
      else root.style.overflowAnchor = prev;
    };
    raf.current = requestAnimationFrame(tick);
  }, [ref, ms]);
}

// Sticky filter bars. A 1px sentinel sits just above the bar; once it scrolls past the bar's sticky
// top, the bar is stuck (data-stuck), which turns on the glass and the bottom hairline.
// The sentinel cancels its parent's row gap so it adds no space.
export function useStuck(sentinelRef, barRef) {
  const [stuck, setStuck] = useState(false);
  useEffect(() => {
    const s = sentinelRef.current, b = barRef.current;
    if (!s || !b || !("IntersectionObserver" in window)) return undefined;
    let io;
    const make = () => {
      io?.disconnect();
      const gap = parseFloat(getComputedStyle(s.parentElement).rowGap) || 0;
      s.style.marginBottom = `${-(gap + 1)}px`;
      const top = parseFloat(getComputedStyle(b).top) || 0;
      io = new IntersectionObserver(([e]) => setStuck(!e.isIntersecting && e.boundingClientRect.top < top + 1), { rootMargin: `${-Math.round(top) - 1}px 0px 0px 0px`, threshold: 0 });
      io.observe(s);
    };
    make();
    window.addEventListener("resize", make);
    return () => { io?.disconnect(); window.removeEventListener("resize", make); };
  }, [sentinelRef, barRef]);
  return stuck;
}

// Scroll so the results start just under a stuck bar (not the page top), so the bar stays pinned
// and never covers the first row. Runs again after the 350ms hero collapse settles.
export function scrollUnder(bar, results) {
  const go = () => {
    if (!bar || !results) return;
    const top = parseFloat(getComputedStyle(bar).top) || 0;
    const y = window.scrollY + results.getBoundingClientRect().top - (top + bar.offsetHeight) - 12;
    window.scrollTo({ top: Math.max(0, y), behavior: "auto" });
  };
  requestAnimationFrame(() => requestAnimationFrame(go));
  setTimeout(go, 380);
}

export const StickyBar = forwardRef(function StickyBar({ className, children, onStuck, ...rest }, ref) {
  const sentinel = useRef(null);
  const bar = useRef(null);
  useImperativeHandle(ref, () => bar.current);
  const stuck = useStuck(sentinel, bar);
  useEffect(() => { onStuck?.(stuck); }, [stuck]);
  return (
    <>
      <div ref={sentinel} className="iso-sticky__sentinel" aria-hidden="true" />
      <div ref={bar} className={["iso-sticky", className].filter(Boolean).join(" ")} data-stuck={stuck || undefined} {...rest}>{children}</div>
    </>
  );
});
