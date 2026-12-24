import React, { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";
import { cn } from "@/shared/utils/cn";
import { Icon, useNativeAspect, fitFor, ratioOf } from "@/shared/design";
export { fitFor, pairFit } from "@/shared/design";
import { fmtTime, reduced, useActiveSegment } from "./ui";

// ---------- thumbnail fill ----------
// A thumbnail image that fills its parent frame by the fitFor rule. The parent needs .iso-fithost
// (position relative, overflow hidden) and a fixed ratio. The frame ratio is read from the parent's box
// and the asset ratio from naturalWidth/naturalHeight on load. Until then it covers.
// When the fit is contain, a blurred, darkened copy of the image fills the bars.
export function FitImg({ src, alt = "", className, frame, onFit, ...props }) {
  const [fit, setFit] = useState("cover");
  const load = (e) => {
    const el = e.currentTarget;
    const host = el.parentElement;
    const f = frame || (host && host.clientHeight ? host.clientWidth / host.clientHeight : 1.5);
    const next = fitFor(ratioOf(el), f);
    setFit(next);
    onFit?.(next, ratioOf(el));
  };
  return (
    <>
      {fit === "contain" && <img className="iso-fit__bg" src={src} alt="" aria-hidden="true" draggable="false" />}
      <img className={cn("iso-fit", className)} src={src} alt={alt} draggable="false" loading="lazy" decoding="async" data-fit={fit} style={{ objectFit: fit }} onLoad={load} {...props} />
    </>
  );
}

// Before and after slider for photo tools. Keeps the photo's own ratio, shown whole on black.
export function CompareSlider({ before, after, alt = "", ratio }) {
  const native = useNativeAspect(after);
  const [v, setV] = useState(50);
  const box = useRef(null);
  const drag = useRef(false);
  const move = (e) => {
    const r = box.current.getBoundingClientRect();
    setV(Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100)));
  };
  return (
    <div className="iso-cmp" ref={box} style={{ aspectRatio: ratio || native, "--x": `${v}%` }}
      onPointerDown={(e) => { drag.current = true; e.currentTarget.setPointerCapture(e.pointerId); move(e); }}
      onPointerMove={(e) => drag.current && move(e)}
      onPointerUp={() => (drag.current = false)}
      onPointerCancel={() => (drag.current = false)}>
      <img className="iso-cmp__img" src={after} alt={alt} draggable="false" />
      {before && <img className="iso-cmp__img iso-cmp__before" src={before} alt="" draggable="false" style={{ clipPath: `inset(0 ${100 - v}% 0 0)` }} />}
      {before && (
        <>
          <span className="iso-cmp__line" style={{ left: `${v}%` }} aria-hidden="true"><i /></span>
          <span className="iso-cmp__lbl iso-cmp__lbl--l ds-mono" aria-hidden="true">Before</span>
          <span className="iso-cmp__lbl iso-cmp__lbl--r ds-mono" aria-hidden="true">After</span>
          <input className="iso-cmp__range" type="range" min="0" max="100" value={v} onChange={(e) => setV(Number(e.target.value))} aria-label="Before and after" />
        </>
      )}
    </div>
  );
}

// Scrubber with a cut marker between shots. Click or use the arrow keys to seek.
export function Scrubber({ videoRef, duration, timeline, labels = [], onSeek }) {
  const { time, idx } = useActiveSegment(videoRef, timeline, duration, true);
  const bar = useRef(null);
  const total = duration || videoRef.current?.duration || 1;
  const seek = (t) => { const v = videoRef.current; if (v) { v.currentTime = Math.min(total - 0.01, Math.max(0, t)); onSeek?.(t); } };
  return (
    <div className="iso-scrub">
      <div
        ref={bar}
        className="iso-scrub__bar"
        role="slider"
        tabIndex={0}
        aria-label="Seek"
        aria-valuemin={0}
        aria-valuemax={Math.round(total * 10) / 10}
        aria-valuenow={Math.round(time * 10) / 10}
        aria-valuetext={`${fmtTime(time)} of ${fmtTime(total)}`}
        onClick={(e) => { const r = bar.current.getBoundingClientRect(); seek(((e.clientX - r.left) / r.width) * total); }}
        onKeyDown={(e) => { if (e.key === "ArrowRight") { e.preventDefault(); seek(time + 0.5); } if (e.key === "ArrowLeft") { e.preventDefault(); seek(time - 0.5); } }}
      >
        {timeline?.length ? timeline.map((s, n) => (
          <span key={n} className="iso-scrub__seg" data-now={n === idx} style={{ flexGrow: s.endSeconds - s.startSeconds }} title={labels[s.inputIndex] || `Shot ${n + 1}`} />
        )) : <span className="iso-scrub__seg" style={{ flexGrow: 1 }} />}
        <span className="iso-scrub__head" style={{ left: `${Math.min(100, (time / total) * 100)}%` }} />
      </div>
      <span className="iso-scrub__time ds-mono">{fmtTime(time)} / {fmtTime(total)}</span>
    </div>
  );
}

// Result video for video tools. Autoplays muted and loops, with a sound toggle and the timeline scrubber.
// Exposes seek(seconds) and the playing input index through onActive.
export const VideoResult = forwardRef(function VideoResult({ src, poster, timeline, duration, labels, onActive, soundLabel = "Sound", autoPlay = true }, ref) {
  const v = useRef(null);
  const [muted, setMuted] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [ratio, setRatio] = useState(null);
  const { idx } = useActiveSegment(v, timeline, duration, true);
  const inputIndex = timeline?.[idx]?.inputIndex ?? -1;
  useEffect(() => { onActive?.(inputIndex); }, [inputIndex]);
  useEffect(() => { if (v.current) v.current.muted = muted; }, [muted]);
  useImperativeHandle(ref, () => ({
    seek(t) { if (v.current) { v.current.currentTime = t; v.current.play().catch(() => {}); } },
    el: v,
  }));
  const toggle = () => { const el = v.current; if (!el) return; el.paused ? el.play().catch(() => {}) : el.pause(); };
  return (
    <div className="iso-vres">
      <div className="iso-vres__frame" style={{ aspectRatio: ratio || 16 / 9 }}>
        <video
          ref={v} src={src} poster={poster} muted loop playsInline preload="auto" autoPlay={autoPlay && !reduced()}
          onLoadedMetadata={(e) => e.currentTarget.videoWidth && setRatio(e.currentTarget.videoWidth / e.currentTarget.videoHeight)}
          onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onClick={toggle}
        />
        <button type="button" className="iso-vres__play ds-glass iso-abs" aria-label={playing ? "Pause" : "Play"} onClick={toggle}><Icon icon={playing ? Pause : Play} size={20} /></button>
        <button type="button" className="iso-vres__sound ds-glass iso-abs" aria-pressed={!muted} onClick={() => setMuted((m) => !m)}>
          <Icon icon={muted ? VolumeX : Volume2} size={18} />{soundLabel}
        </button>
      </div>
      <Scrubber videoRef={v} duration={duration} timeline={timeline} labels={labels} />
    </div>
  );
});
