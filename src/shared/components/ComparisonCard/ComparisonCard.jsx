import clsx from "clsx";
import Image from "@/image";
import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState
} from "react";
import { GlassBadge } from "@/shared/components/GlassBadge/GlassBadge";
import s from "./ComparisonCard.styles";
const DEFAULT_POSITION_PCT = 50;
const MAX_POSITION_PCT = 100;
const DEFAULT_POSITION_ANIMATION_MS = 500;
const clampPosition = (positionPct) => Math.min(MAX_POSITION_PCT, Math.max(0, positionPct));
const easeInOutCubic = (progress) => progress < 0.5 ? 4 * progress * progress * progress : 1 - (-2 * progress + 2) ** 3 / 2;
const ComparisonCard = forwardRef(
  ({
    before,
    after,
    onPositionChange,
    badgeType = "default",
    badgeText,
    variant = "default",
    ariaLabel = "Before and after comparison",
    imageLoading,
    defaultPositionPct = DEFAULT_POSITION_PCT,
    positionTriggerToken,
    positionTriggerPct,
    positionTriggerDurationMs = DEFAULT_POSITION_ANIMATION_MS
  }, ref) => {
    const isCompact = variant !== "default";
    const containerRef = useRef(null);
    const draggingRef = useRef(false);
    const animationFrameRef = useRef(null);
    const positionRef = useRef(clampPosition(defaultPositionPct));
    const [positionPct, setPositionPct] = useState(
      () => clampPosition(defaultPositionPct)
    );
    const cancelPositionAnimation = useCallback(() => {
      if (animationFrameRef.current === null) return;
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }, []);
    const setClampedPosition = useCallback(
      (nextPositionPct) => {
        const clampedPosition = clampPosition(nextPositionPct);
        positionRef.current = clampedPosition;
        setPositionPct(clampedPosition);
        onPositionChange?.(clampedPosition);
      },
      [onPositionChange]
    );
    useEffect(() => {
      if (typeof positionTriggerToken !== "number" || typeof positionTriggerPct !== "number" || draggingRef.current) {
        return;
      }
      cancelPositionAnimation();
      const from = positionRef.current;
      const to = clampPosition(positionTriggerPct);
      const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      if (reducedMotion || positionTriggerDurationMs <= 0) {
        setClampedPosition(to);
        return;
      }
      const start = performance.now();
      const tick = (now) => {
        const progress = Math.min(1, (now - start) / positionTriggerDurationMs);
        setClampedPosition(from + (to - from) * easeInOutCubic(progress));
        animationFrameRef.current = progress < 1 ? requestAnimationFrame(tick) : null;
      };
      animationFrameRef.current = requestAnimationFrame(tick);
      return cancelPositionAnimation;
    }, [
      positionTriggerToken,
      positionTriggerPct,
      positionTriggerDurationMs,
      setClampedPosition,
      cancelPositionAnimation
    ]);
    const updateFromClientX = useCallback(
      (clientX) => {
        const el = containerRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const x = (clientX - rect.left) / rect.width * 100;
        setClampedPosition(x);
      },
      [setClampedPosition]
    );
    useImperativeHandle(
      ref,
      () => ({
        pointerDownAt: (nextPositionPct) => {
          cancelPositionAnimation();
          draggingRef.current = true;
          setClampedPosition(nextPositionPct);
        },
        pointerMoveAt: (nextPositionPct) => {
          if (!draggingRef.current) return;
          setClampedPosition(nextPositionPct);
        },
        pointerUp: () => {
          draggingRef.current = false;
        },
        setPositionPct: (nextPositionPct) => {
          cancelPositionAnimation();
          setClampedPosition(nextPositionPct);
        }
      }),
      [setClampedPosition, cancelPositionAnimation]
    );
    const onPointerDown = (e) => {
      if (isCompact) e.stopPropagation();
      cancelPositionAnimation();
      draggingRef.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      updateFromClientX(e.clientX);
    };
    const onPointerMove = (e) => {
      if (!draggingRef.current) return;
      updateFromClientX(e.clientX);
    };
    const onPointerUp = (e) => {
      draggingRef.current = false;
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
      }
    };
    const onKeyDown = (event) => {
      const next = event.key === "Home" ? 0 : event.key === "End" ? 100 : event.key === "ArrowLeft" || event.key === "ArrowDown" ? positionPct - 5 : event.key === "ArrowRight" || event.key === "ArrowUp" ? positionPct + 5 : null;
      if (next === null) return;
      event.preventDefault();
      cancelPositionAnimation();
      setClampedPosition(next);
    };
    const sliderProps = isCompact ? {} : {
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel: onPointerUp,
      onKeyDown,
      tabIndex: 0
    };
    const handleProps = isCompact ? {
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel: onPointerUp,
      onKeyDown,
      tabIndex: 0
    } : {};
    return <div
      className={clsx(
        s.comparisonCard,
        isCompact && s.comparisonCardCompact,
        variant === "gallery" && s.comparisonCardGallery
      )}
    >
        <div className={s.row}>
          {badgeType === "default" && <>
              <GlassBadge text="Before (Original)" />
              <GlassBadge text="After (Edited)" />
            </>}
          {badgeType === "single" && badgeText && <>
              <div />
              <GlassBadge text={badgeText} />
            </>}
        </div>

        {
      /* biome-ignore lint/a11y/useAriaPropsSupportedByRole: role and aria-value* are both gated on the same isCompact condition, so they are always consistent at runtime */
    }
        <div
      ref={containerRef}
      className={clsx(s.image, isCompact && s.imageCompact)}
      {...sliderProps}
      role={isCompact ? void 0 : "slider"}
      aria-valuemin={isCompact ? void 0 : 0}
      aria-valuemax={isCompact ? void 0 : 100}
      aria-valuenow={isCompact ? void 0 : Math.round(positionPct)}
      aria-label={isCompact ? void 0 : ariaLabel}
    >
          <Image
      className={s.before}
      src={before}
      alt="Before"
      loading={imageLoading}
      fill
      sizes="(max-width: 768px) 100vw, 695px"
      draggable={false}
    />
          <Image
      className={s.after}
      src={after}
      alt="After"
      loading={imageLoading}
      fill
      sizes="(max-width: 768px) 100vw, 695px"
      draggable={false}
      style={{
        clipPath: `inset(0 0 0 ${positionPct}%)`
      }}
    />
          {
      /* biome-ignore lint/a11y/useAriaPropsSupportedByRole: role and aria-value* are both gated on the same isCompact condition, so they are always consistent at runtime */
    }
          <div
      className={clsx(s.devider, isCompact && s.deviderCompact)}
      style={{ left: `${positionPct}%` }}
      data-comparison-handle={isCompact ? "" : void 0}
      role={isCompact ? "slider" : void 0}
      aria-valuemin={isCompact ? 0 : void 0}
      aria-valuemax={isCompact ? 100 : void 0}
      aria-valuenow={isCompact ? Math.round(positionPct) : void 0}
      aria-label={isCompact ? ariaLabel : void 0}
      {...handleProps}
    >
            {isCompact ? <span className={s.deviderLine} aria-hidden /> : null}
          </div>
        </div>
      </div>;
  }
);
ComparisonCard.displayName = "ComparisonCard";
export {
  ComparisonCard
};
