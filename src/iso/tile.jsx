import React, { useEffect, useRef, useState } from "react";
import { Columns2, Image as ImageIcon, Layers, Play } from "lucide-react";
import { useReducedMotion } from "framer-motion";
import { cn } from "@/shared/utils/cn";
import { Icon } from "@/shared/design";
import { BAWipe } from "./ui";
import { FitImg } from "./media";
import { fitFor, ratioOf } from "@/shared/design";

// Grid tile media. Every tile gets one type badge in the top right; the top left stays free for
// rank and status chips. Video tiles preview on hover (desktop) or when 60% in view (touch).
// Shoot tiles cycle their first four photos on hover.

export const fmtDur = (s) => (s > 0 ? `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}` : "");

// The tile type for a post item. A before/after comparison is an example from a comparison tool.
export function tileTypeOf({ kind, video, tool }) {
  if (kind === "shoot") return "shoot";
  if (video) return "video";
  if (tool?.comparison) return "compare";
  return "photo";
}

export function TypeBadge({ type, duration, count }) {
  const [icon, word] = { photo: [ImageIcon, "Photo"], video: [Play, "Video"], shoot: [Layers, "Shoot"], compare: [Columns2, "Before/after"] }[type];
  const n = type === "video" ? fmtDur(duration) : type === "shoot" ? String(count) : "";
  // On narrow tiles the word hides and the icon plus number stay (see the container query in iso.css).
  return (
    <span className="iso-badge" role="img" aria-label={n ? `${word}, ${type === "shoot" ? `${n} items` : n}` : word}>
      <Icon icon={icon} size={14} />
      <span className="iso-badge__l">{word}</span>
      {n && <span className="iso-badge__n"><span className="iso-badge__sep"> · </span><span className="ds-mono">{n}</span></span>}
    </span>
  );
}

// One preview at a time, across every grid on the page.
let activePreview = null;
const claim = (ctrl) => { if (activePreview && activePreview !== ctrl) activePreview.stop(); activePreview = ctrl; };
const release = (ctrl) => { if (activePreview === ctrl) activePreview = null; };
// Touch: of the tiles at least 60% in view, the one nearest the middle of the screen plays.
// Waiting for scrolling to settle keeps fly-by tiles from loading their video.
const inView = new Map(); // ctrl -> element
let pickTimer = 0;
function schedulePick() {
  clearTimeout(pickTimer);
  pickTimer = setTimeout(() => {
    const mid = innerHeight / 2;
    let best = null, bestD = Infinity;
    inView.forEach((el, c) => { const r = el.getBoundingClientRect(); const d = Math.abs(r.top + r.height / 2 - mid); if (d < bestD) { bestD = d; best = c; } });
    if (best) best.start(); else if (activePreview) activePreview.stop();
  }, 250);
}
const finePointer = () => typeof matchMedia === "function" && matchMedia("(hover: hover) and (pointer: fine)").matches;

function Backdrop({ src }) {
  return <img className="iso-tile__bg" src={src} alt="" aria-hidden="true" loading="lazy" decoding="async" draggable="false" />;
}

export function VideoTile({ poster, video, duration, alt, children }) {
  const reduce = useReducedMotion();
  const frame = useRef(null), vref = useRef(null), fill = useRef(null);
  const [dur, setDur] = useState(duration || 0);
  const [fit, setFit] = useState("cover"); // from the poster on load, then the video's own size
  const ctrl = useRef(null);
  const fitFrom = (el) => { const r = ratioOf(el); if (r) setFit(fitFor(r, 3 / 2)); };

  if (!ctrl.current) {
    let raf = 0, timer = 0, win = null, playing = false;
    const draw = () => {
      const v = vref.current;
      if (!v || !playing) return;
      if (win && v.currentTime >= win.end - 0.05) v.currentTime = win.start;
      if (fill.current && win) fill.current.style.transform = `scaleX(${Math.min(1, Math.max(0, (v.currentTime - win.start) / (win.end - win.start)))})`;
      raf = requestAnimationFrame(draw);
    };
    const setWindow = (v) => {
      const d = v.duration || duration || 0;
      if (d) setDur(d);
      // About 3s from 20% in, or the whole clip when it is short.
      win = d > 3.5 ? { start: d * 0.2, end: Math.min(d, d * 0.2 + 3) } : { start: 0, end: d || 3 };
    };
    ctrl.current = {
      start() {
        const v = vref.current;
        if (!v || playing) return;
        claim(ctrl.current);
        playing = true;
        if (!v.getAttribute("src")) { v.preload = "auto"; v.src = video; }
        const go = () => {
          if (!playing) return;
          setWindow(v);
          if (v.currentTime < win.start || v.currentTime >= win.end) v.currentTime = win.start;
          v.play().then(() => { if (playing) frame.current.dataset.playing = "true"; }).catch(() => {});
          cancelAnimationFrame(raf); raf = requestAnimationFrame(draw);
        };
        if (v.readyState >= 1) go(); else v.addEventListener("loadedmetadata", go, { once: true });
      },
      stop() {
        playing = false;
        clearTimeout(timer);
        cancelAnimationFrame(raf);
        const v = vref.current;
        if (v) v.pause();
        if (frame.current) delete frame.current.dataset.playing;
        if (fill.current) fill.current.style.transform = "scaleX(0)";
        release(ctrl.current);
      },
      intent() { clearTimeout(timer); timer = setTimeout(() => ctrl.current.start(), 150); },
    };
  }

  // Touch: play when at least 60% of the tile is in view. The most recent tile to cross wins.
  useEffect(() => {
    if (reduce || finePointer() || typeof IntersectionObserver !== "function") return;
    const c = ctrl.current, el = frame.current;
    const io = new IntersectionObserver(([e]) => {
      if (e.intersectionRatio >= 0.6) inView.set(c, el);
      else { inView.delete(c); c.stop(); }
      schedulePick();
    }, { threshold: [0, 0.6, 1] });
    io.observe(el);
    return () => { io.disconnect(); inView.delete(c); };
  }, [reduce]);
  useEffect(() => () => ctrl.current.stop(), []);
  useEffect(() => { if (reduce) ctrl.current.stop(); }, [reduce]);

  const hover = !reduce && {
    onPointerEnter: (e) => { if (e.pointerType === "mouse") ctrl.current.intent(); },
    onPointerLeave: (e) => { if (e.pointerType === "mouse") ctrl.current.stop(); },
    onFocus: () => finePointer() && ctrl.current.intent(),
    onBlur: () => ctrl.current.stop(),
  };
  return (
    <div ref={frame} className="iso-tile iso-tile--video" style={{ aspectRatio: 3 / 2 }} {...hover}>
      {fit === "contain" && <Backdrop src={poster} />}
      <img className="iso-tile__img" src={poster} alt={alt} loading="lazy" decoding="async" draggable="false" data-fit={fit} style={{ objectFit: fit }} onLoad={(e) => fitFrom(e.currentTarget)} />
      <video ref={vref} className="iso-tile__video" muted playsInline preload="none" poster={poster} aria-hidden="true" tabIndex={-1} data-fit={fit} style={{ objectFit: fit }} onLoadedMetadata={(e) => fitFrom(e.currentTarget)} />
      <span className="iso-tile__play" aria-hidden="true"><Icon icon={Play} size={20} /></span>
      <span className="iso-tile__track" aria-hidden="true"><i ref={fill} /></span>
      <TypeBadge type="video" duration={dur} />
      {children}
    </div>
  );
}

export function ShootTile({ photos, alt, count, children }) {
  const reduce = useReducedMotion();
  const [idx, setIdx] = useState(0);
  const [warm, setWarm] = useState(false); // load photos 2 to 4 only after the first hover
  const timer = useRef(0);
  const list = photos.slice(0, 4);
  const start = () => {
    if (reduce || list.length < 2) return;
    setWarm(true);
    clearInterval(timer.current);
    timer.current = setInterval(() => setIdx((i) => (i + 1) % list.length), 700);
  };
  const stop = () => { clearInterval(timer.current); setIdx(0); };
  useEffect(() => () => clearInterval(timer.current), []);
  return (
    <div className="iso-tile iso-tile--shoot" style={{ aspectRatio: 3 / 2 }}
      onPointerEnter={(e) => e.pointerType === "mouse" && start()} onPointerLeave={stop} onFocus={() => finePointer() && start()} onBlur={stop}>
      {list.map((src, i) => (i === 0 || warm) && (
        <span key={src + i} className="iso-tile__frame iso-fithost" data-on={i === idx} aria-hidden={i === 0 ? undefined : "true"}>
          <FitImg src={src} alt={i === 0 ? alt : ""} frame={3 / 2} />
        </span>
      ))}
      {list.length > 1 && <span className="iso-tile__dots" aria-hidden="true">{list.map((_, i) => <i key={i} data-on={i === idx} />)}</span>}
      <TypeBadge type="shoot" count={count} />
      {children}
    </div>
  );
}

// Photo or before/after tile: the pointer-following split when there is a before, plain still otherwise.
export function StillTile({ type, before, after, alt, children }) {
  // Result only (Your gallery): a plain still with the blurred fill for off-ratio photos, no split.
  if (!before) return (
    <div className="iso-tile iso-tile--still iso-fithost">
      <FitImg src={after} alt={alt} frame={3 / 2} />
      <TypeBadge type={type} />
      {children}
    </div>
  );
  return (
    <BAWipe before={before} after={after} alt={alt} ratio={3 / 2} fit="auto">
      <TypeBadge type={type} />
      {children}
    </BAWipe>
  );
}

// Picks the right tile for a post item, tool or gallery result.
export function MediaTile({ type, still, before, poster, video, duration, photos, count, alt, children, className }) {
  const body = type === "video" && video
    ? <VideoTile poster={poster || still} video={video} duration={duration} alt={alt}>{children}</VideoTile>
    : type === "shoot"
      ? <ShootTile photos={photos?.length ? photos : [still]} count={count} alt={alt}>{children}</ShootTile>
      : <StillTile type={type} before={before} after={still} alt={alt}>{children}</StillTile>;
  return className ? <div className={cn(className)}>{body}</div> : body;
}
