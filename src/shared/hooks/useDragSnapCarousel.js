import { useCallback, useEffect, useRef, useState } from "react";
const SNAP_DURATION_MS = 680;
const MOBILE_SNAP_DURATION_MS = 560;
const FLICK_UNIT_VELOCITY = 3.3;
const FLICK_RESPONSE = 2;
const MAX_FLICK_SLIDES = 14;
const FLICK_BASE_MS = 320;
const FLICK_PER_SLIDE_MS = 80;
const FLICK_MAX_MS = 1500;
const MIN_INERTIA_VELOCITY_PX_PER_MS = 1;
const SWIPE_THRESHOLD_PX = 34;
const MOBILE_SWIPE_THRESHOLD_PX = 20;
const MOBILE_BREAKPOINT = 768;
const VELOCITY_STALE_MS = 80;
const WHEEL_IDLE_MS = 90;
const WHEEL_LINE_PX = 16;
const WHEEL_PAGE_PX = 400;
const defaultCentreIndex = (count) => Math.floor((count - 1) / 2);
const easeOutCubic = (value) => 1 - (1 - value) ** 3;
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const EMPTY_METRICS = {
  bandWidth: 0,
  bandHeight: 0,
  slideWidth: 0,
  stride: 0
};
function useDragSnapCarousel({
  count,
  enabled = true,
  preservePositionOnChange = false,
  initialIndex,
  strideRatio,
  slideRatio,
  loop = false,
  spinSlides = 0,
  spinMs = 0
}) {
  const wrapIndex = useCallback(
    (index) => (index % count + count) % count,
    [count]
  );
  const bandRef = useRef(null);
  const [offset, setOffset] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [settled, setSettled] = useState(spinSlides <= 0);
  const [metrics, setMetrics] = useState(EMPTY_METRICS);
  const offsetRef = useRef(0);
  const metricsRef = useRef(EMPTY_METRICS);
  const animationRef = useRef(null);
  const drag = useRef(null);
  const wheel = useRef(null);
  const centred = useRef(false);
  const spinUntil = useRef(0);
  const activeIndexRef = useRef(0);
  const resumeAnimation = useRef(false);
  const nearestIndex = useCallback(
    (candidate) => {
      const { stride } = metricsRef.current;
      if (stride === 0) return 0;
      const nearest = Math.round(-candidate / stride);
      return loop ? nearest : clamp(nearest, 0, count - 1);
    },
    [count, loop]
  );
  const setOffsetValue = useCallback(
    (next) => {
      offsetRef.current = next;
      setOffset(next);
      const nearest = nearestIndex(next);
      setActiveIndex(loop ? wrapIndex(nearest) : nearest);
    },
    [loop, nearestIndex, wrapIndex]
  );
  const offsetForIndex = useCallback(
    (index) => -index * metricsRef.current.stride,
    []
  );
  const clampOffset = useCallback(
    (candidate) => loop ? candidate : clamp(candidate, offsetForIndex(count - 1), offsetForIndex(0)),
    [count, loop, offsetForIndex]
  );
  const stopAnimation = useCallback(() => {
    if (animationRef.current !== null) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }
  }, []);
  const animateTo = useCallback(
    (target, durationMs) => {
      stopAnimation();
      const start = offsetRef.current;
      const distance = target - start;
      if (Math.abs(distance) < 0.5) {
        setOffsetValue(target);
        return;
      }
      const startTime = performance.now();
      const tick = (now) => {
        const progress = Math.min(1, (now - startTime) / durationMs);
        setOffsetValue(start + distance * easeOutCubic(progress));
        if (progress < 1) {
          animationRef.current = requestAnimationFrame(tick);
        } else {
          animationRef.current = null;
          setOffsetValue(target);
        }
      };
      animationRef.current = requestAnimationFrame(tick);
    },
    [setOffsetValue, stopAnimation]
  );
  const goToIndex = useCallback(
    (index, animate = true, durationMs) => {
      const bounded = loop ? index : clamp(index, 0, count - 1);
      const target = clampOffset(offsetForIndex(bounded));
      activeIndexRef.current = bounded;
      if (animate) {
        animateTo(
          target,
          durationMs ?? (window.innerWidth <= MOBILE_BREAKPOINT ? MOBILE_SNAP_DURATION_MS : SNAP_DURATION_MS)
        );
      } else {
        stopAnimation();
        setOffsetValue(target);
      }
    },
    [
      animateTo,
      clampOffset,
      count,
      loop,
      offsetForIndex,
      setOffsetValue,
      stopAnimation
    ]
  );
  useEffect(() => {
    if (spinSlides <= 0) return;
    setSettled(false);
    spinUntil.current = performance.now() + spinMs;
    const timer = setTimeout(() => setSettled(true), spinMs);
    return () => {
      clearTimeout(timer);
      spinUntil.current = 0;
    };
  }, [spinSlides, spinMs]);
  useEffect(() => {
    const band = bandRef.current;
    if (!band) return;
    let reconcile = true;
    const measure = () => {
      const bandWidth = band.clientWidth;
      const previous = metricsRef.current;
      const next = {
        bandWidth,
        bandHeight: band.clientHeight,
        slideWidth: bandWidth * slideRatio,
        stride: bandWidth * strideRatio
      };
      const unchanged = next.bandWidth === previous.bandWidth && next.bandHeight === previous.bandHeight && next.slideWidth === previous.slideWidth && next.stride === previous.stride;
      if (unchanged && (!preservePositionOnChange || !reconcile)) {
        return;
      }
      reconcile = false;
      metricsRef.current = next;
      if (!unchanged) setMetrics(next);
      if (next.bandWidth === 0) return;
      if (!preservePositionOnChange && centred.current && next.bandWidth === previous.bandWidth && next.slideWidth === previous.slideWidth && next.stride === previous.stride)
        return;
      if (preservePositionOnChange && centred.current) {
        const wasAnimating = resumeAnimation.current || animationRef.current !== null;
        resumeAnimation.current = false;
        stopAnimation();
        const position = previous.stride > 0 ? -offsetRef.current / previous.stride : 0;
        const nextOffset = clampOffset(-position * next.stride);
        setOffsetValue(nextOffset);
        for (const gesture of [drag.current, wheel.current]) {
          if (!gesture) continue;
          gesture.startOffset = nextOffset;
          gesture.travelled = 0;
          gesture.velocity = 0;
        }
        if (wasAnimating && enabled && !drag.current && !wheel.current) {
          goToIndex(activeIndexRef.current);
        } else {
          activeIndexRef.current = nearestIndex(nextOffset);
        }
        return;
      }
      if (!centred.current) {
        centred.current = true;
        const target = initialIndex ?? defaultCentreIndex(count);
        if (spinSlides > 0) {
          goToIndex(target - spinSlides, false);
          goToIndex(target, true, spinMs);
        } else {
          goToIndex(target, false);
        }
        return;
      }
      const remaining = spinUntil.current - performance.now();
      goToIndex(
        activeIndexRef.current,
        remaining > 0,
        remaining > 0 ? remaining : void 0
      );
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(band);
    return () => {
      observer.disconnect();
      if (preservePositionOnChange) {
        resumeAnimation.current = animationRef.current !== null;
        stopAnimation();
        return;
      }
      stopAnimation();
      centred.current = false;
      metricsRef.current = EMPTY_METRICS;
    };
  }, [
    count,
    enabled,
    initialIndex,
    strideRatio,
    slideRatio,
    spinSlides,
    spinMs,
    goToIndex,
    stopAnimation,
    preservePositionOnChange,
    clampOffset,
    nearestIndex,
    setOffsetValue
  ]);
  useEffect(() => {
    if (enabled) return;
    stopAnimation();
    resumeAnimation.current = false;
    drag.current = null;
    wheel.current = null;
    setIsDragging(false);
  }, [enabled, stopAnimation]);
  const advance = useCallback(
    (gesture, delta, now) => {
      const elapsed = now - gesture.lastTime;
      if (elapsed > 0) {
        gesture.velocity = gesture.velocity * 0.7 + delta / elapsed * 0.3;
        gesture.lastTime = now;
      }
      gesture.travelled += delta;
      const candidate = gesture.startOffset + gesture.travelled;
      const next = clampOffset(candidate);
      if (!loop && next !== candidate) {
        gesture.startOffset = next;
        gesture.travelled = 0;
        gesture.velocity = 0;
      }
      return next;
    },
    [clampOffset, loop]
  );
  const settle = useCallback(
    (gesture, endedAt) => {
      const restedFor = endedAt - gesture.lastTime;
      const velocity = restedFor > VELOCITY_STALE_MS ? 0 : gesture.velocity;
      const isMobile = window.innerWidth <= MOBILE_BREAKPOINT;
      const threshold = isMobile ? MOBILE_SWIPE_THRESHOLD_PX : SWIPE_THRESHOLD_PX;
      const hasInertia = Math.abs(velocity) >= MIN_INERTIA_VELOCITY_PX_PER_MS;
      const hasSwipe = Math.abs(gesture.travelled) >= threshold;
      const from = nearestIndex(offsetRef.current);
      if (!hasInertia && !hasSwipe) {
        goToIndex(from);
        return;
      }
      const throwSlides = (Math.abs(velocity) / FLICK_UNIT_VELOCITY) ** FLICK_RESPONSE;
      const direction = velocity < 0 ? 1 : -1;
      let target = from + direction * Math.round(throwSlides);
      if (hasInertia && target === nearestIndex(gesture.startOffset)) {
        target += direction;
      }
      target = from + clamp(target - from, -MAX_FLICK_SLIDES, MAX_FLICK_SLIDES);
      const slides = Math.abs(target - from);
      const duration = Math.min(
        FLICK_MAX_MS,
        FLICK_BASE_MS + slides * FLICK_PER_SLIDE_MS
      );
      goToIndex(target, true, duration);
    },
    [goToIndex, nearestIndex]
  );
  const onSliderDragStart = useCallback(() => {
    if (!enabled) return;
    stopAnimation();
    wheel.current = null;
    drag.current = {
      startOffset: offsetRef.current,
      lastTime: performance.now(),
      velocity: 0,
      travelled: 0
    };
    setIsDragging(true);
  }, [enabled, stopAnimation]);
  const onSliderDrag = useCallback(
    (deltaX) => {
      if (!enabled) return;
      const active = drag.current;
      if (!active) return;
      const next = advance(active, deltaX, performance.now());
      setOffsetValue(next);
      activeIndexRef.current = nearestIndex(next);
    },
    [advance, enabled, nearestIndex, setOffsetValue]
  );
  const onSliderDragEnd = useCallback(() => {
    const active = drag.current;
    if (!active) return;
    drag.current = null;
    setIsDragging(false);
    settle(active, performance.now());
  }, [settle]);
  useEffect(() => {
    const band = bandRef.current;
    if (!band || !enabled) return;
    let idle = null;
    const onWheel = (event) => {
      if (metricsRef.current.stride === 0 || drag.current) return;
      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      event.preventDefault();
      const now = performance.now();
      if (!wheel.current) {
        stopAnimation();
        wheel.current = {
          startOffset: offsetRef.current,
          lastTime: now,
          velocity: 0,
          travelled: 0
        };
      }
      const scale = event.deltaMode === 1 ? WHEEL_LINE_PX : event.deltaMode === 2 ? WHEEL_PAGE_PX : 1;
      const next = advance(wheel.current, -event.deltaX * scale, now);
      setOffsetValue(next);
      activeIndexRef.current = nearestIndex(next);
      if (idle) clearTimeout(idle);
      idle = setTimeout(() => {
        idle = null;
        const gesture = wheel.current;
        wheel.current = null;
        if (gesture) settle(gesture, gesture.lastTime);
      }, WHEEL_IDLE_MS);
    };
    band.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      band.removeEventListener("wheel", onWheel);
      if (idle) clearTimeout(idle);
      wheel.current = null;
    };
  }, [advance, enabled, nearestIndex, setOffsetValue, settle, stopAnimation]);
  const onKeyDown = useCallback(
    (event) => {
      if (!enabled) return;
      const step = event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0;
      if (!step) return;
      event.preventDefault();
      goToIndex(activeIndexRef.current + step);
    },
    [enabled, goToIndex]
  );
  return {
    bandRef,
    offset,
    activeIndex,
    isDragging,
    settled,
    metrics,
    sliderHandlers: { onSliderDragStart, onSliderDrag, onSliderDragEnd },
    onKeyDown,
    goToIndex
  };
}
export {
  defaultCentreIndex,
  useDragSnapCarousel
};
