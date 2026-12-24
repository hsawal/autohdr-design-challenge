/* Loader and Shimmer are ported from Vercel AI Elements (https://github.com/vercel/ai-elements),
   Copyright 2023 Vercel, Inc., Apache License 2.0 (see ai/LICENSE). Changes: JSX instead of TSX,
   the spinner is mint and uses a ds- class, and Shimmer runs on a CSS animation instead of framer-motion.
   They live here so the app has one loading pattern. */
import React, { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/shared/utils/cn";
import { toRatio, useNativeAspect } from "./useNativeAspect";

const SPOKES = [
  ["M8 0V4", 1], ["M8 16V12", 0.5], ["M3.29773 1.52783L5.64887 4.7639", 0.9], ["M12.7023 1.52783L10.3511 4.7639", 0.1],
  ["M12.7023 14.472L10.3511 11.236", 0.4], ["M3.29773 14.472L5.64887 11.236", 0.6], ["M15.6085 5.52783L11.8043 6.7639", 0.2],
  ["M0.391602 10.472L4.19583 9.23598", 0.7], ["M15.6085 10.4722L11.8043 9.2361", 0.3], ["M0.391602 5.52783L4.19583 6.7639", 0.8],
];

// Spinning spoke loader. Stays still with reduced motion.
export const Loader = ({ className, size = 16, ...props }) => (
  <div className={cn("ds-loader", className)} role="status" aria-label="Loading" {...props}>
    <svg height={size} width={size} viewBox="0 0 16 16" strokeLinejoin="round" aria-hidden="true">
      {SPOKES.map(([d, o]) => <path key={d} d={d} opacity={o} stroke="currentColor" strokeWidth="1.5" fill="none" />)}
    </svg>
  </div>
);

// Text with a light sweep. duration in seconds, spread scales the highlight width.
export const Shimmer = ({ children, as: Tag = "span", className, duration = 2, spread = 2 }) => (
  <Tag
    className={cn("ds-shimmer", className)}
    style={{ "--ds-spread": `${(String(children).length || 1) * spread}px`, "--ds-shimmer-dur": `${duration}s` }}
  >
    {children}
  </Tag>
);

export const GEN_STEPS = ["Reading the light…", "Balancing windows…", "Adding sky…", "Finishing"];

// Determinate progress from 0 to 1 over duration ms, started when running turns true. rAF driven.
export function useTimedProgress(running, duration) {
  const [p, setP] = useState(0);
  useEffect(() => {
    if (!running) { setP(0); return undefined; }
    const t0 = performance.now();
    let raf = 0;
    const tick = (now) => {
      const x = Math.min(1, (now - t0) / duration);
      setP(1 - (1 - x) * (1 - x) * 0.35 - 0.65 * (1 - x)); // gentle ease-out, still reaches 1
      if (x < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [running, duration]);
  return p;
}

// The working state over the input photo: a slight dim with mint 0s and 1s drifting up at low
// opacity ("bits to house"). No glow, transform-only motion. DESIGN.md allows the digits only while
// generating. Reduced motion: the dim only, no digits.
const COLS = 18;
const ROWS = 36;
function bitColumns() {
  let s = 11;
  const rnd = () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);
  return Array.from({ length: COLS }, () => ({ chars: Array.from({ length: ROWS }, () => (rnd() > 0.5 ? "1" : "0")).join("\n"), delay: -rnd() * 18, dur: 12 + rnd() * 6 }));
}
const BIT_COLS = bitColumns();
export function GenSweep({ className }) {
  return (
    <span className={cn("ds-gensweep", className)} aria-hidden="true">
      <span className="ds-genbits">
        {BIT_COLS.map((c, i) => (
          <span key={i} className="ds-genbits__col ds-mono" style={{ left: `${((i + 0.5) / COLS) * 100}%`, animationDuration: `${c.dur}s`, animationDelay: `${c.delay}s` }}>{c.chars}</span>
        ))}
      </span>
    </span>
  );
}
export const GenBits = GenSweep;

// Thin determinate bar with the current step and a mono percentage. Step text follows progress.
export function GenProgress({ progress = 0, steps = GEN_STEPS, className }) {
  const p = Math.min(1, Math.max(0, progress));
  const step = steps[Math.min(steps.length - 1, Math.floor(p * steps.length))];
  const pct = Math.round(p * 100);
  return (
    <div className={cn("ds-genprog", className)} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-valuetext={`${step} ${pct}%`}>
      <span className="ds-genprog__row"><span className="ds-genprog__step" aria-live="polite">{step}</span><span className="ds-genprog__pct ds-mono">{pct}%</span></span>
      <span className="ds-genprog__bar"><i style={{ transform: `scaleX(${p})` }} /></span>
    </div>
  );
}

// Before to after reveal: the before photo's window slides off to the right over 600ms while the
// photo itself stays put, so the result shows from the left. Transform only. Reduced motion: crossfade.
export function RevealWipe({ before, className, fit = "contain" }) {
  const reduce = useReducedMotion();
  if (!before) return null;
  const img = <img src={before} alt="" draggable="false" style={{ objectFit: fit }} />;
  if (reduce) {
    return <motion.span className={cn("ds-reveal", className)} aria-hidden="true" initial={{ opacity: 1 }} animate={{ opacity: 0 }} transition={{ duration: 0.25, ease: "easeOut" }}>{img}</motion.span>;
  }
  const t = { duration: 0.6, ease: "easeOut" };
  return (
    <motion.span className={cn("ds-reveal", className)} aria-hidden="true" initial={{ x: "0%" }} animate={{ x: "100%" }} transition={t}>
      <motion.span className="ds-reveal__in" initial={{ x: "0%" }} animate={{ x: "-100%" }} transition={t}>{img}</motion.span>
      <i className="ds-reveal__line" />
    </motion.span>
  );
}

// Generating to result, for tool pages and the showcase. While state is "loading" the input photo
// sits dimmed under drifting mint bits, with the step bar below. On "done" the result wipes in.
//   input, result  image urls   progress  0 to 1 (optional, otherwise timed over duration ms)   state  "loading" | "done"
export function GenerationLoading({ input, result, state = "loading", progress, duration = 3600, steps = GEN_STEPS, aspect, alt = "", className }) {
  const native = useNativeAspect(result ?? input);
  const ratio = toRatio(aspect) ?? native;
  const loading = state === "loading";
  const timed = useTimedProgress(loading && progress == null, duration);
  const p = loading ? (progress ?? timed) : 1;
  return (
    <div className={cn("ds-gen", className)} data-state={state} aria-busy={loading}>
      <div className="ds-gen__frame" style={{ aspectRatio: ratio }} role="img" aria-label={loading ? "Generating" : alt || "Result"}>
        {loading
          ? input && <img className="ds-gen__img" src={input} alt="" draggable="false" />
          : result && <img className="ds-gen__img" src={result} alt="" draggable="false" />}
        {loading && <GenSweep />}
        {!loading && <RevealWipe before={input} />}
      </div>
      <GenProgress className="ds-gen__foot" progress={p} steps={loading ? steps : [...steps.slice(0, -1), "Done"]} />
    </div>
  );
}
