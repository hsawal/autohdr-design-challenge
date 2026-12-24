import React, { useEffect, useRef, useState } from "react";
import { Crop, ImagePlus, Images, Upload } from "lucide-react";
import { cn } from "@/shared/utils/cn";
import { DsButton } from "./Button";
import { Cropper } from "./Cropper";
import { Icon } from "./icons";
import { PickerTray } from "./PickerTray";
import { pad2 } from "./UploadSlot";

const TOLERANCE = 0.02;

function measure(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img.naturalWidth / img.naturalHeight);
    img.onerror = reject;
    img.src = src;
  });
}

// One dropzone for a drag, a click, or a pick from your shoots. When the photo's aspect
// ratio does not match the slot, the cropper opens on its own.
//
// Simulated: nothing is uploaded. A dropped image file is shown through a local blob URL
// and stays in the browser. Click uses the bundled `samples` in turn, no file dialog.
//   aspect  slot ratio as a number, for example 16 / 9
//   shoots  [{ id, name, photos: [{ src, alt }] }]
//   value   { src, focus: {x, y} } or null
export function DropZone({ index, label, hint, aspect = 16 / 9, example, shoots = [], samples = [], value, onChange, className }) {
  const [over, setOver] = useState(false);
  const [pending, setPending] = useState(null); // { src, ratio }
  const [error, setError] = useState("");
  const next = useRef(0);
  const blobs = useRef(new Set());
  useEffect(() => () => blobs.current.forEach((u) => URL.revokeObjectURL(u)), []);

  async function accept(src) {
    setError("");
    try {
      const ratio = await measure(src);
      if (Math.abs(ratio - aspect) / aspect > TOLERANCE) setPending({ src, ratio });
      else onChange?.({ src, focus: { x: 0.5, y: 0.5 } });
    } catch {
      setError("Could not open that photo.");
    }
  }

  function simulateUpload() {
    if (!samples.length) return;
    accept(samples[next.current++ % samples.length]);
  }

  function onDrop(e) {
    e.preventDefault();
    setOver(false);
    const file = [...(e.dataTransfer?.files ?? [])].find((f) => f.type.startsWith("image/"));
    if (!file) return setError("Drop a photo.");
    const url = URL.createObjectURL(file);
    blobs.current.add(url);
    accept(url);
  }

  const hasValue = Boolean(value?.src);
  const recrop = async () => {
    const ratio = await measure(value.src).catch(() => aspect);
    setPending({ src: value.src, ratio, initial: value.focus });
  };

  return (
    <div className={cn("ds-dropwrap", className)}>
      <div
        className="ds-drop"
        data-over={over}
        data-filled={hasValue}
        role="button"
        tabIndex={0}
        aria-label={`${label}. Drop a photo or press Enter to add one.`}
        onClick={simulateUpload}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), simulateUpload())}
        onDragEnter={(e) => (e.preventDefault(), setOver(true))}
        onDragOver={(e) => (e.preventDefault(), setOver(true))}
        onDragLeave={() => setOver(false)}
        onDrop={onDrop}
      >
        <span className="ds-slot__box" style={{ aspectRatio: aspect }}>
          {hasValue ? (
            <img
              key={value.src}
              className="ds-drop__img"
              src={value.src}
              alt=""
              draggable="false"
              style={{ objectFit: "cover", objectPosition: `${(value.focus?.x ?? 0.5) * 100}% ${(value.focus?.y ?? 0.5) * 100}%` }}
            />
          ) : (
            <>
              {example && <img className="ds-slot__ghost" src={example} alt="" draggable="false" />}
              <span className="ds-drop__prompt">
                <Icon icon={ImagePlus} size={24} />
                <span>{over ? "Drop it" : "Drop a photo"}</span>
              </span>
            </>
          )}
          <span className="ds-slot__top">
            {index != null && <span className="ds-slot__num ds-mono">{pad2(index)}</span>}
          </span>
        </span>
        <span className="ds-slot__foot">
          <span className="ds-slot__label">{label}</span>
          {!hasValue && hint && <span className="ds-slot__hint">{hint}</span>}
        </span>
      </div>

      <div className="ds-drop__actions">
        <DsButton variant="secondary" size="default" onClick={simulateUpload}>
          <Icon icon={Upload} />Upload
        </DsButton>
        <PickerTray label="Pick from your shoots" title="Your shoots" icon={Images}>
          {({ close }) => (
            <div className="ds-shoots">
              {shoots.map((s) => (
                <div key={s.id} className="ds-shoots__group">
                  <p className="ds-shoots__name">{s.name}</p>
                  <div className="ds-shoots__grid">
                    {s.photos.map((p) => (
                      <button
                        key={p.src}
                        type="button"
                        className="ds-shoots__photo"
                        aria-label={p.alt || `Photo from ${s.name}`}
                        onClick={() => {
                          close();
                          accept(p.src);
                        }}
                      >
                        <img src={p.src} alt="" loading="lazy" draggable="false" />
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </PickerTray>
        {hasValue && (
          <DsButton variant="ghost" onClick={recrop}>
            <Icon icon={Crop} />Crop
          </DsButton>
        )}
      </div>
      <p className="ds-drop__note" data-error={Boolean(error)}>{error || "Private until you post it."}</p>

      {pending && (
        <Cropper
          src={pending.src}
          ratio={pending.ratio}
          aspect={aspect}
          initial={pending.initial}
          onCancel={() => setPending(null)}
          onApply={(focus) => {
            onChange?.({ src: pending.src, focus });
            setPending(null);
          }}
        />
      )}
    </div>
  );
}
