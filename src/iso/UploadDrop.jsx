import React, { forwardRef, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from "react";
import { Check, ImagePlus, X } from "lucide-react";
import { useReducedMotion } from "framer-motion";
import { Icon } from "@/shared/design";

// The Upload page drop zone. Simulated: nothing is uploaded. A dropped file is shown through a
// local blob URL; a click loads the next bundled sample. Dimensions are read from the image itself.
//
// Motion, in order: the dashed border draws in (700ms, ease-pop), the icon rises. Idle: dashes crawl over 20s and the icon floats. Hover: mint border, a
// pointer-following glow, icon lifts 4px. A file anywhere over the window: zone scales to 1.02,
// solid mint border, "Drop it.", plus a full-page outline.
// Drop: the photo wipes out from the center (600ms), a ring pulses, the frame settles to the
// photo's ratio and a "Ready" chip shows the real size. Reduced motion: static border, instant swap.


export function readPhoto(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve({ src, w: img.naturalWidth, h: img.naturalHeight, img });
    img.onerror = reject;
    img.src = src;
  });
}

// ref exposes { accept(src), sample() } for the page buttons and recent shoots.
export const HeroDrop = forwardRef(function HeroDrop({ value, onChange, samples = [], label = "Your photo" }, ref) {
  const reduce = useReducedMotion();
  const root = useRef(null);
  const [phase, setPhase] = useState(value ? "ready" : "idle"); // idle | in | ready | out
  const [drag, setDrag] = useState(false);
  const [width, setWidth] = useState(0);
  const [error, setError] = useState("");
  const next = useRef(0);
  const blobs = useRef(new Set());

  useEffect(() => () => blobs.current.forEach((u) => URL.revokeObjectURL(u)), []);
  useLayoutEffect(() => {
    const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width));
    ro.observe(root.current);
    return () => ro.disconnect();
  }, []);


  async function accept(src, name = "") {
    setError("");
    try {
      const p = await readPhoto(src);
      onChange({ src: p.src, w: p.w, h: p.h, name, focus: { x: 0.5, y: 0.5 }, img: p.img });
      setPhase(reduce ? "ready" : "in");
    } catch {
      setError("That file could not be opened as a photo.");
    }
  }
  const sample = () => samples.length && accept(samples[next.current++ % samples.length]);
  useImperativeHandle(ref, () => ({ accept, sample }));
  const fromFiles = (files) => {
    const file = [...(files ?? [])].find((f) => f.type.startsWith("image/"));
    if (!file) { setError("Drop a photo file, like a JPEG or PNG."); return; }
    const url = URL.createObjectURL(file);
    blobs.current.add(url);
    accept(url, file.name);
  };

  // A file anywhere over the window counts as a drag over the zone.
  useEffect(() => {
    let depth = 0;
    const hasFiles = (e) => [...(e.dataTransfer?.types ?? [])].includes("Files");
    const enter = (e) => { if (!hasFiles(e)) return; depth++; setDrag(true); };
    const over = (e) => { if (hasFiles(e)) e.preventDefault(); };
    const leave = (e) => { if (!hasFiles(e)) return; depth = Math.max(0, depth - 1); if (!depth) setDrag(false); };
    const drop = (e) => { if (!hasFiles(e)) return; e.preventDefault(); depth = 0; setDrag(false); fromFiles(e.dataTransfer.files); };
    window.addEventListener("dragenter", enter);
    window.addEventListener("dragover", over);
    window.addEventListener("dragleave", leave);
    window.addEventListener("drop", drop);
    return () => { window.removeEventListener("dragenter", enter); window.removeEventListener("dragover", over); window.removeEventListener("dragleave", leave); window.removeEventListener("drop", drop); };
  }, [reduce]);

  useEffect(() => { if (phase === "in") { const t = setTimeout(() => setPhase("ready"), 1100); return () => clearTimeout(t); } }, [phase]);
  useEffect(() => { if (!value && phase !== "out") setPhase("idle"); }, [value]);

  const remove = (e) => {
    e.stopPropagation();
    if (reduce) { onChange(null); setPhase("idle"); return; }
    setPhase("out");
    setTimeout(() => { onChange(null); setPhase("idle"); }, 260);
  };
  const move = (e) => {
    const r = root.current.getBoundingClientRect();
    root.current.style.setProperty("--px", `${e.clientX - r.left}px`);
    root.current.style.setProperty("--py", `${e.clientY - r.top}px`);
  };

  // The frame settles to the photo's ratio, kept between square and 2:1 so a portrait stays usable.
  const ratio = value ? Math.min(2, Math.max(1, value.w / value.h)) : 3 / 2;
  const filled = Boolean(value) && phase !== "idle";
  return (
    <div className="iso-hdwrap">
      {drag && <div className="iso-hd-page" aria-hidden="true"><span>Drop it anywhere</span></div>}
      <div
        ref={root}
        className="iso-hd"
        data-phase={phase}
        data-drag={drag}
        data-filled={filled}
        data-reduce={reduce || undefined}
        style={{ height: width ? width / ratio : undefined, aspectRatio: width ? undefined : "3 / 2" }}
        role="button"
        tabIndex={0}
        aria-label={filled ? `${label}, ${value.w} by ${value.h}. Press Enter to replace it.` : `${label}. Drop a photo, or press Enter to pick one from your shoots.`}
        onClick={sample}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), sample())}
        onPointerMove={move}
      >
        <span className="iso-hd__glow" aria-hidden="true" />
        <svg className="iso-hd__border" aria-hidden="true">
          <defs>
            <mask id="iso-hd-draw"><rect className="iso-hd__drawmask" pathLength="1000" /></mask>
          </defs>
          <rect className="iso-hd__ants" pathLength="1000" mask="url(#iso-hd-draw)" />
        </svg>

        {!filled && (
          <span className="iso-hd__prompt">
            <span className="iso-hd__icon"><Icon icon={ImagePlus} size={24} /></span>
            <span className="iso-hd__title">{drag ? "Drop it." : "Drop a photo"}</span>
            <span className="iso-hd__hint">or click to pick one from your shoots</span>
          </span>
        )}

        {filled && (
          <span className="iso-hd__photo">
            <img className="iso-hd__bg" src={value.src} alt="" aria-hidden="true" draggable="false" />
            <img className="iso-hd__img" src={value.src} alt={label} draggable="false" />
            <span className="iso-hd__ring" aria-hidden="true" />
            <span className="iso-hd__ready"><Icon icon={Check} size={14} />Ready, <span className="ds-mono">{value.w} x {value.h}</span></span>
            <button type="button" className="iso-hd__x iso-abs" aria-label="Remove photo" onClick={remove}><Icon icon={X} size={18} /></button>
          </span>
        )}
      </div>
      {error && <p className="iso-hd__err" role="alert">{error}</p>}
    </div>
  );
});
