import React, { useCallback, useEffect, useRef, useState } from "react";
import { Info, Star, Volume2, VolumeX, Sprout } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/shared/utils/cn";
import { FollowButton, Icon, ToolGlyph, SplitWipe, useToast } from "@/shared/design";
import { ToolLogo } from "./toolLogos";
import { initials, compact, TYPE_BY_ID, avatarOf } from "./data";
import { personByKey } from "./people";
import { actions, useStore } from "./store";
import { ME } from "./data";

export const reduced = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
export const fmtTime = (t) => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, "0")}`;
export const pad2 = (n) => String(n).padStart(2, "0");

// A real portrait from the kit. Initials show if the image cannot load.
export function Avatar({ name, handle, src, size = 40, ring, className }) {
  const person = (handle && personByKey(handle)) || personByKey(name);
  const url = src || person?.src || avatarOf(name);
  const brand = person?.brand || /autohdr\.svg$/.test(url || "");
  const [bad, setBad] = useState(null); // the url that failed, so a new url gets a fresh try
  return (
    <span className={cn("iso-ava", ring && "iso-ava--ring", brand && "iso-ava--brand", className)} style={{ width: size, height: size, fontSize: Math.max(13, size * 0.36) }} aria-hidden="true">
      {url && bad !== url ? <img src={url} alt="" draggable="false" onError={() => setBad(url)} /> : <span>{initials(name)}</span>}
    </span>
  );
}

// Five stars. Read only unless onChange is given.
// The average rating: a filled Lucide star plus the number in mono. White, never mint (mint is for "yours").
// lg sits beside 28px digits (22px star, 6px gap), md beside 16 to 20px numbers, sm is about 1em inline.
export function Rating({ value, size = "sm", digits = 1, suffix, className, label }) {
  const v = Number(value || 0).toFixed(digits);
  return (
    <span className={cn("iso-rating", `iso-rating--${size}`, className)} role="img" aria-label={label || `${v} average rating`}>
      <Icon icon={Star} className="iso-rating__star" aria-hidden="true" />
      <span className="iso-rating__v ds-mono" aria-hidden="true">{v}{suffix}</span>
    </span>
  );
}

export function Stars({ value = 0, onChange, size = 18, label = "Rating" }) {
  const [hover, setHover] = useState(0);
  const shown = hover || Math.round(value);
  return (
    <span className="iso-stars" role={onChange ? "radiogroup" : "img"} aria-label={`${label} ${value} of 5`}>
      {[1, 2, 3, 4, 5].map((n) => {
        const on = n <= shown;
        const icon = <Icon icon={Star} size={size} className={cn("iso-star", on && "is-on")} />;
        return onChange ? (
          <button key={n} type="button" role="radio" aria-checked={Math.round(value) === n} aria-label={`${n} star${n > 1 ? "s" : ""}`} className="iso-starbtn" onMouseEnter={() => setHover(n)} onMouseLeave={() => setHover(0)} onFocus={() => setHover(n)} onBlur={() => setHover(0)} onClick={() => onChange(n)}>{icon}</button>
        ) : <span key={n}>{icon}</span>;
      })}
    </span>
  );
}

// A small info button with a popover. Explains a term once, so labels stay short.
export function InfoPop({ label, children, className, size = 20, id }) {
  const [open, setOpen] = useState(false);
  const wrap = useRef(null);
  useEffect(() => {
    if (!open) return;
    const down = (e) => { if (!wrap.current?.contains(e.target)) setOpen(false); };
    const key = (e) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", down);
    document.addEventListener("keydown", key);
    return () => { document.removeEventListener("pointerdown", down); document.removeEventListener("keydown", key); };
  }, [open]);
  return (
    <span ref={wrap} className={cn("iso-lbinfo", className)}>
      <button type="button" className="iso-lbinfo__btn" aria-label={label} aria-expanded={open} aria-controls={id} onClick={() => setOpen((v) => !v)}><Icon icon={Info} size={size} /></button>
      <AnimatePresence>
        {open && (
          <motion.span id={id} role="dialog" aria-label={label} className="iso-lbinfo__pop"
            initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.15, ease: "easeOut" }}>
            {children}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}

export function RisingBadge() {
  return <span className="iso-rising"><Icon icon={Sprout} size={14} />Rising</span>;
}

export function useCountdown(target) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  const ms = Math.max(0, target - now);
  const h = Math.floor(ms / 3600000), m = Math.floor((ms % 3600000) / 60000), s = Math.floor((ms % 60000) / 1000);
  return { ms, text: `${pad2(h)}:${pad2(m)}:${pad2(s)}` };
}
// The next local midnight (used for daily resets).
export const nextMidnight = () => { const d = new Date(); d.setHours(24, 0, 0, 0); return d.getTime(); };

// Before and after wipe on hover. Keeps the photo's own ratio (3:2 frame, shown whole on black).
export function BAWipe({ before, after, alt = "", ratio = 3 / 2, className, children, fit = "contain" }) {
  // The split follows the pointer. On touch, drag sideways or tap. See SplitWipe.
  return <SplitWipe className={cn("iso-ba", className)} before={before} after={after} alt={alt} ratio={ratio} fit={fit}>{children}</SplitWipe>;
}

// Which timeline segment is playing now.
export function activeIndex(timeline, duration, v) {
  if (!timeline?.length) return -1;
  const t = v.currentTime;
  const seg = t >= duration || v.ended ? timeline.at(-1) : timeline.find((s) => s.startSeconds <= t && t < s.endSeconds) || timeline[0];
  return timeline.indexOf(seg);
}
// Subscribe to the playing segment. Uses requestVideoFrameCallback when the browser has it.
export function useActiveSegment(videoRef, timeline, duration, enabled = true) {
  const [idx, setIdx] = useState(0);
  const [time, setTime] = useState(0);
  useEffect(() => {
    const v = videoRef.current;
    if (!v || !timeline?.length || !enabled) return;
    let raf = 0, cancelled = false;
    const update = () => { setIdx(activeIndex(timeline, duration, v)); setTime(v.currentTime); };
    const frame = () => { if (cancelled) return; update(); raf = v.requestVideoFrameCallback(frame); };
    const evs = ["loadedmetadata", "seeking", "seeked", "ended", "play", "pause"];
    evs.forEach((e) => v.addEventListener(e, update));
    if ("requestVideoFrameCallback" in v) raf = v.requestVideoFrameCallback(frame);
    else v.addEventListener("timeupdate", update);
    update();
    return () => { cancelled = true; evs.forEach((e) => v.removeEventListener(e, update)); v.removeEventListener("timeupdate", update); if (raf && v.cancelVideoFrameCallback) v.cancelVideoFrameCallback(raf); };
  }, [videoRef, timeline, duration, enabled]);
  return { idx, time };
}

// One continuous time bar: a 4px track with a mint fill that grows with currentTime on every animation frame.
// Input boundaries from output.timeline show as 1px dark notches. Click or drag to seek, arrow keys nudge.
export function ProgressBar({ videoRef, timeline, duration }) {
  const bar = useRef(null), fill = useRef(null), knob = useRef(null);
  const drag = useRef(false);
  const total = useCallback(() => { const v = videoRef.current; return (v && Number.isFinite(v.duration) && v.duration) || duration || timeline?.at(-1)?.endSeconds || 1; }, [videoRef, duration, timeline]);
  const paint = useCallback(() => {
    const v = videoRef.current;
    if (!v || !fill.current) return;
    const p = Math.min(1, Math.max(0, v.currentTime / total()));
    fill.current.style.transform = `scaleX(${p})`;
    knob.current.style.left = `${p * 100}%`;
    bar.current.setAttribute("aria-valuenow", String(Math.round(v.currentTime * 10) / 10));
  }, [videoRef, total]);
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    let id = 0, running = false;
    const loop = () => { paint(); if (running) id = requestAnimationFrame(loop); };
    const start = () => { if (!running) { running = true; id = requestAnimationFrame(loop); } };
    const stop = () => { running = false; cancelAnimationFrame(id); paint(); };
    const evs = [["play", start], ["playing", start], ["pause", stop], ["ended", stop], ["seeking", paint], ["seeked", paint], ["loadedmetadata", paint], ["durationchange", paint]];
    evs.forEach(([e, f]) => v.addEventListener(e, f));
    if (!v.paused) start(); else paint();
    return () => { running = false; cancelAnimationFrame(id); evs.forEach(([e, f]) => v.removeEventListener(e, f)); };
  }, [videoRef, paint]);
  const seekTo = (clientX) => {
    const v = videoRef.current;
    if (!v) return;
    const r = bar.current.getBoundingClientRect();
    v.currentTime = Math.min(1, Math.max(0, (clientX - r.left) / r.width)) * total();
    paint();
  };
  const t = total();
  return (
    <div
      ref={bar}
      className="iso-pbar"
      role="slider"
      tabIndex={0}
      aria-label="Seek"
      aria-valuemin={0}
      aria-valuemax={Math.round(t * 10) / 10}
      aria-valuenow={0}
      onPointerDown={(e) => { drag.current = true; e.currentTarget.setPointerCapture(e.pointerId); bar.current.dataset.drag = "true"; seekTo(e.clientX); }}
      onPointerMove={(e) => drag.current && seekTo(e.clientX)}
      onPointerUp={() => { drag.current = false; delete bar.current.dataset.drag; }}
      onPointerCancel={() => { drag.current = false; delete bar.current.dataset.drag; }}
      onKeyDown={(e) => {
        const v = videoRef.current;
        if (!v) return;
        if (e.key === "ArrowRight") { e.preventDefault(); v.currentTime = Math.min(t, v.currentTime + 0.5); paint(); }
        if (e.key === "ArrowLeft") { e.preventDefault(); v.currentTime = Math.max(0, v.currentTime - 0.5); paint(); }
      }}
    >
      <span ref={fill} className="iso-pbar__fill" />
      <span ref={knob} className="iso-pbar__knob" />
    </div>
  );
}

// Feed media. Photo: hold to see the before. Video: hold to pause on the input photo playing now.
// The frame keeps the asset's own ratio. Captions are not drawn on it.
export function HoldMedia({ item, active = true, className, onRatio, belowFrame }) {
  const vref = useRef(null);
  const [vr, setVr] = useState(null); // the video reports its own ratio
  const ratio = vr || item.ratio || (item.video ? 16 / 9 : 3 / 2);
  const [holding, setHolding] = useState(false);
  const [muted, setMuted] = useState(true);
  const timeline = item.timeline;
  const { idx } = useActiveSegment(vref, timeline, item.duration, Boolean(item.video));
  const seg = timeline?.[idx];
  const input = seg ? item.inputs[seg.inputIndex] : item.inputs?.[0];
  const canHold = item.video ? Boolean(input && timeline) : Boolean(item.before);

  useEffect(() => {
    const v = vref.current;
    if (!v) return;
    if (!active || reduced()) v.pause();
    else v.play().catch(() => {});
  }, [active]);
  useEffect(() => { if (vref.current) vref.current.muted = muted; }, [muted]);

  const start = useCallback(() => { if (!canHold) return; setHolding(true); vref.current?.pause(); }, [canHold]);
  const stop = useCallback(() => { setHolding(false); if (active && !reduced()) vref.current?.play().catch(() => {}); }, [active]);
  const shownSrc = item.video ? input?.src : item.before;
  const label = item.video ? `Input ${pad2((seg?.inputIndex ?? 0) + 1)} of ${pad2(item.inputs.length)}` : "Before";

  return (
    <div className={cn("iso-hold", className)}>
      <div
        className="iso-hold__frame"
        style={{ aspectRatio: ratio }}
        tabIndex={canHold ? 0 : undefined}
        role="img"
        aria-label={item.alt}
        data-holding={holding}
        onPointerDown={start}
        onPointerUp={stop}
        onPointerLeave={() => holding && stop()}
        onPointerCancel={stop}
        onKeyDown={(e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); start(); } }}
        onKeyUp={(e) => { if (e.key === " " || e.key === "Enter") stop(); }}
        onContextMenu={(e) => canHold && e.preventDefault()}
      >
        {item.video ? (
          <video ref={vref} className="iso-hold__asset" src={item.video} poster={item.poster} muted loop playsInline preload={active ? "auto" : "metadata"} onLoadedMetadata={(e) => { const v = e.currentTarget; if (v.videoWidth) { setVr(v.videoWidth / v.videoHeight); onRatio?.(v.videoWidth / v.videoHeight); } }} />
        ) : (
          <img className="iso-hold__asset" src={item.src} alt="" draggable="false" />
        )}
        {holding && shownSrc && <img className="iso-hold__input" src={shownSrc} alt="" draggable="false" />}
        {holding && <span className="iso-hold__tag ds-mono">{label}</span>}
        {item.video && (
          <button type="button" className="iso-hold__sound ds-glass iso-abs" aria-pressed={!muted} aria-label={muted ? "Turn sound on" : "Turn sound off"} onPointerDown={(e) => e.stopPropagation()} onClick={() => setMuted((m) => !m)}>
            <Icon icon={muted ? VolumeX : Volume2} size={18} />
          </button>
        )}
      </div>
      {item.video && <ProgressBar videoRef={vref} timeline={timeline} duration={item.duration} />}
      {belowFrame}
      {canHold && <p className="iso-hold__hint">{item.video ? "Hold to see the input photo playing now" : "Hold to see the before"}</p>}
    </div>
  );
}

export function ToolTag({ tool, className }) {
  if (!tool) return null;
  return (
    <a className={cn("iso-tag", className)} href={`#/${tool.type}/${tool.id}/made-with`}>
      #{tool.name.replace(/[^A-Za-z0-9]+/g, "")}
    </a>
  );
}

// The shared tool chip: 28px tall, icon and name on one line, a 44px hit area from a pseudo-element.
export function ToolChip({ tool, className }) {
  if (!tool) return null;
  return (
    <a className={cn("iso-toolchip", className)} href={`#/${tool.type}/${tool.id}`} title={tool.name}>
      <ToolLogo tool={tool} size={18} className="iso-toolchip__logo" /><span className="iso-toolchip__label">{tool.name}</span>
    </a>
  );
}

export function TypeLabel({ type }) {
  return <span className="iso-typelabel"><ToolGlyph type={type} size={16} />{TYPE_BY_ID[type]?.label}</span>;
}

export const stat = (n) => compact(n);

// Shows the value at once on load. When the value changes later (after something the user did),
// it counts from the old value to the new one. Reduced motion jumps straight to the value.
export function useCountUp(target, ms = 900) {
  const [v, setV] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    const start = from.current;
    from.current = target;
    if (start === target) return undefined;
    if (reduced()) { setV(target); return undefined; }
    let raf, t0;
    const f = (t) => { t0 = t0 ?? t; const p = Math.min((t - t0) / ms, 1); setV(start + (target - start) * (1 - Math.pow(1 - p, 3))); if (p < 1) raf = requestAnimationFrame(f); };
    raf = requestAnimationFrame(f);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return v;
}

// The app's Follow button: the shared FollowButton wired to the store (persisted in isoroom.v1), so
// every copy and the Following feed stay in sync.
export function Follow({ handle, size, className, label }) {
  const following = useStore((s) => !!s.follows[handle]);
  const toast = useToast();
  if (!handle || handle === ME.handle) return null;
  return (
    <FollowButton handle={handle} following={following} size={size} className={className} offLabel={label}
      onChange={(on) => { actions.setFollow(handle, on); if (on) toast(`Following ${handle}. Their posts now show in Following.`); }} />
  );
}
