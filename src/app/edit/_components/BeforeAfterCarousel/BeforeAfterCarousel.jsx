"use client";
import clsx from "clsx";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { defaultCentreIndex, useDragSnapCarousel } from "@/shared/hooks/useDragSnapCarousel";
import { DotPagination } from "@/shared/components/DotPagination/DotPagination";
import s from "./BeforeAfterCarousel.styles";
import { CurvedComparisonCarousel } from "@/shared/components/CurvedComparisonCarousel/CurvedComparisonCarousel";
const DEFAULT_SPLIT = 50;
const BADGE_AFTER = "After (Edited)";
const BADGE_BEFORE = "Before (Original)";
const CARD_WIDTH_RATIO = 460.528 / 1137;
const GAP_RATIO = 21.6 / 1137;
const ENTER_MS = 700;
const SPIN_TAIL_MS = 1e3;
const SPIN_MS = ENTER_MS + SPIN_TAIL_MS;
const SPIN_SLIDES = 7;
function BeforeAfterCarousel({ pairs, initialIndex, leadId, className }) {
  const ordered = useMemo(() => {
    const lead = leadId ? pairs.findIndex((p) => p.id === leadId) : -1;
    if (lead < 0) return pairs;
    const centre = initialIndex ?? defaultCentreIndex(pairs.length);
    const size = pairs.length;
    return pairs.map((_, i) => pairs[((i - centre + lead) % size + size) % size]);
  }, [pairs, leadId, initialIndex]);
  const layoutRef = useRef(null);
  const [positions, setPositions] = useState(() => ordered.map(() => DEFAULT_SPLIT));
  const { bandRef, offset, activeIndex, isDragging, settled, metrics, sliderHandlers, onKeyDown } = useDragSnapCarousel({
    count: ordered.length,
    initialIndex,
    strideRatio: CARD_WIDTH_RATIO + GAP_RATIO,
    slideRatio: CARD_WIDTH_RATIO,
    loop: true,
    spinSlides: SPIN_SLIDES,
    spinMs: SPIN_MS
  });
  const [entered, setEntered] = useState(false);
  useEffect(() => {
    let second = 0;
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => setEntered(true));
    });
    return () => {
      cancelAnimationFrame(first);
      cancelAnimationFrame(second);
    };
  }, []);
  const { bandWidth, slideWidth, stride } = metrics;
  const track = stride * ordered.length;
  const wrappedX = (index) => {
    const raw = index * stride + offset;
    if (!track) return raw;
    const half = track / 2;
    return ((raw + half) % track + track) % track - half;
  };
  const cards = useMemo(
    () => ordered.map((p) => ({
      before: p.before,
      after: p.after,
      name: BADGE_AFTER,
      beforeName: BADGE_BEFORE
    })),
    [ordered]
  );
  const setSplit = useCallback((index, positionPct) => {
    setPositions((current) => {
      if (current[index] === positionPct) return current;
      const next = [...current];
      next[index] = positionPct;
      return next;
    });
  }, []);
  const noop = useCallback(() => {
  }, []);
  return <div
    className={clsx(s.module, className)}
    data-entered={entered || void 0}
    data-settled={settled || void 0}
  >
      {
    /* The scene reads card size and placement off the mirrored DOM row via
       offsetLeft/offsetTop, mixing them with the canvas's viewport rect —
       which is only correct while the canvas is inset:0 inside the SAME
       positioned ancestor that is the row's offsetParent. Keep .band
       position:relative and both children absolutely placed within it. */
  }
      <section
    ref={bandRef}
    className={s.band}
    data-dragging={isDragging || void 0}
    tabIndex={0}
    aria-label="Before and after comparisons"
    onKeyDown={onKeyDown}
  >
        <CurvedComparisonCarousel
    cards={cards}
    positions={positions}
    sliderOffset={offset}
    layoutRef={layoutRef}
    className={s.canvas}
    showBeforeBadge
    showHandle
    comparableIndex={activeIndex}
    onCardPointerDown={setSplit}
    onCardPointerMove={setSplit}
    onCardPointerUp={noop}
    {...sliderHandlers}
  />
        {
    /* The scene measures these, never paints them.
       sliderOffset does double duty in the renderer: it is the ONLY
       per-frame signal that re-syncs the scene to the DOM, and it is also
       added to every card as a uniform shift. Our placement is per-card
       (each wrapped to its nearest equivalent), not uniform, so the offset
       is passed to keep the re-sync alive and subtracted back out of each
       card's left. Pinning it to 0 stops the scene re-reading the DOM at
       all — the cards move and nothing on screen does. */
  }
        <div ref={layoutRef} className={s.domCards}>
          {ordered.map((pair, index) => <div
    key={pair.id}
    className={s.domCard}
    style={{
      left: `${bandWidth / 2 + wrappedX(index) - slideWidth / 2 - offset}px`
    }}
  />)}
        </div>
      </section>

      <DotPagination items={ordered} activeItemIndex={activeIndex} />
    </div>;
}
export {
  BeforeAfterCarousel
};
