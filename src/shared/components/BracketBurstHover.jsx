import Image from "@/image";
import { useEffect, useRef, useState } from "react";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";
import { cn } from "@/shared/utils/cn";
const BURST = [
  { frame: "darkest", ms: 140 },
  { frame: "mid", ms: 120 },
  { frame: "bright", ms: 530 }
];
const FADE_IN_MS = 250;
const FINAL_HOLD_MS = 2e3;
const FADE_OUT_MS = 600;
const START_HOLD_MS = 800;
const BracketBurstHover = ({
  frames,
  alt,
  className,
  imageClassName,
  sizes = "(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 480px",
  hovered: hoveredProp
}) => {
  const [internalHovered, setInternalHovered] = useState(false);
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  const touchOnly = useMediaQuery("(hover: none)");
  const rootRef = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    if (!touchOnly) return;
    const root = rootRef.current;
    if (!root) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry?.isIntersecting ?? false),
      { threshold: 0.15 }
    );
    observer.observe(root);
    return () => observer.disconnect();
  }, [touchOnly]);
  const hovered = hoveredProp ?? internalHovered;
  const playing = !reduced && (touchOnly && inView || hovered);
  const [shown, setShown] = useState("start");
  const [finalFade, setFinalFade] = useState(null);
  useEffect(() => {
    if (!playing) {
      setShown("start");
      setFinalFade(null);
      return;
    }
    const timers = [];
    const run = () => {
      let at = 0;
      for (const { frame, ms } of BURST) {
        timers.push(window.setTimeout(() => setShown(frame), at));
        at += ms;
      }
      timers.push(
        window.setTimeout(() => {
          setShown("final");
          setFinalFade("in");
        }, at)
      );
      at += FADE_IN_MS;
      timers.push(window.setTimeout(() => setFinalFade(null), at));
      at += FINAL_HOLD_MS;
      timers.push(
        window.setTimeout(() => {
          setShown("start");
          setFinalFade("out");
        }, at)
      );
      at += FADE_OUT_MS;
      timers.push(window.setTimeout(() => setFinalFade(null), at));
      at += START_HOLD_MS;
      timers.push(window.setTimeout(run, at));
    };
    run();
    return () => {
      for (const t of timers) window.clearTimeout(t);
    };
  }, [playing]);
  return <div
    ref={rootRef}
    className={cn("relative overflow-hidden", className)}
    onMouseEnter={() => setInternalHovered(true)}
    onMouseLeave={() => setInternalHovered(false)}
  >
      {
    /* All five frames stay mounted (decoded once, then instant cuts); the
       active frame is simply the non-transparent layer. Bracket cuts are
       hard (no transition); final renders last (topmost) and cross-fades:
       in over the still-held bright frame, out over the start frame. */
  }
      {Object.keys(frames).map((key) => <Image
    key={key}
    src={frames[key]}
    alt={key === "final" ? alt : `${alt} ${key} bracket`}
    fill
    sizes={sizes}
    className={cn(
      "absolute inset-0 size-full object-cover",
      imageClassName,
      // Bright stays visible beneath final while it fades in, so the
      // fade is a true cross-fade (nothing beneath flashes through).
      shown !== key && !(key === "bright" && finalFade === "in") && "opacity-0",
      key === "final" && finalFade === "in" && "transition-opacity duration-[250ms] ease-out",
      key === "final" && finalFade === "out" && "transition-opacity duration-[600ms] ease-in-out"
    )}
  />)}
    </div>;
};
export {
  BracketBurstHover
};
