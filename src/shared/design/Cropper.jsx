import React, { useEffect, useRef, useState } from "react";
import { DsButton } from "./Button";

const clamp = (n) => Math.min(1, Math.max(0, n));

// Small framing dialog. The photo fills a frame with the slot's aspect ratio.
// Drag, or use the arrow keys, to choose which part stays in view. Returns a focus
// point { x, y } (0 to 1) used as object-position. Nothing is rendered to a file.
export function Cropper({ src, ratio, aspect, initial = { x: 0.5, y: 0.5 }, onApply, onCancel }) {
  const [focus, setFocus] = useState(initial);
  const frame = useRef(null);
  const drag = useRef(null);
  const applyRef = useRef(null);

  const cancelRef = useRef(onCancel);
  cancelRef.current = onCancel;
  useEffect(() => {
    applyRef.current?.focus();
    const onKey = (e) => e.key === "Escape" && cancelRef.current?.();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const wide = ratio > aspect; // photo is wider than the frame: pan sideways
  const pan = (dx, dy) => {
    const box = frame.current.getBoundingClientRect();
    setFocus((f) => {
      if (wide) {
        const overflow = box.height * ratio - box.width;
        return { ...f, x: clamp(f.x - dx / Math.max(1, overflow)) };
      }
      const overflow = box.width / ratio - box.height;
      return { ...f, y: clamp(f.y - dy / Math.max(1, overflow)) };
    });
  };

  return (
    <div className="ds-crop__scrim" role="presentation">
      <div className="ds-crop ds-glass" role="dialog" aria-modal="true" aria-label="Frame your photo">
        <p className="ds-crop__title">Frame your photo</p>
        <p className="ds-crop__hint">Drag to choose what stays in view.</p>
        <div
          ref={frame}
          className="ds-crop__frame"
          style={{ aspectRatio: aspect }}
          tabIndex={0}
          role="application"
          aria-label="Crop frame. Use the arrow keys to move the photo."
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            drag.current = { x: e.clientX, y: e.clientY };
          }}
          onPointerMove={(e) => {
            if (!drag.current) return;
            pan(e.clientX - drag.current.x, e.clientY - drag.current.y);
            drag.current = { x: e.clientX, y: e.clientY };
          }}
          onPointerUp={() => (drag.current = null)}
          onPointerCancel={() => (drag.current = null)}
          onKeyDown={(e) => {
            const step = 24;
            const d = { ArrowLeft: [step, 0], ArrowRight: [-step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] }[e.key];
            if (d) {
              e.preventDefault();
              pan(d[0], d[1]);
            }
          }}
        >
          <img src={src} alt="" draggable="false" style={{ objectPosition: `${focus.x * 100}% ${focus.y * 100}%` }} />
        </div>
        <div className="ds-crop__actions">
          <DsButton variant="ghost" onClick={onCancel}>Cancel</DsButton>
          <DsButton ref={applyRef} variant="primary" onClick={() => onApply?.(focus)}>Use this crop</DsButton>
        </div>
      </div>
    </div>
  );
}
