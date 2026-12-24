import React, { useId } from "react";
import { cn } from "@/shared/utils/cn";
import { pad2 } from "./UploadSlot";

// Snaps to a few labeled stops instead of a raw number. Native range input underneath,
// so keyboard, touch and screen readers work. stops: [{ value, label }].
export function StepSlider({ label, stops, value, onChange, index, className }) {
  const id = useId();
  const last = Math.max(1, stops.length - 1);
  const found = stops.findIndex((s) => s.value === value);
  const i = found < 0 ? 0 : found;
  return (
    <div className={cn("ds-field ds-step", className)}>
      <div className="ds-field__head">
        {index != null && <span className="ds-field__num ds-mono">{pad2(index)}</span>}
        <label htmlFor={id}>{label}</label>
        <span className="ds-step__current ds-mono">{stops[i]?.label}</span>
      </div>
      <div className="ds-step__track" style={{ "--f": i / last }}>
        <input
          id={id}
          className="ds-step__input"
          type="range"
          min={0}
          max={stops.length - 1}
          step={1}
          value={i}
          aria-valuetext={stops[i]?.label}
          onChange={(e) => onChange?.(stops[Number(e.target.value)].value)}
        />
        {stops.map((s, n) => (
          <span key={String(s.value)} className="ds-step__tick" data-on={n <= i} style={{ "--f": n / last }} aria-hidden="true" />
        ))}
      </div>
      <div className="ds-step__labels">
        {stops.map((s, n) => (
          <span key={String(s.value)} className="ds-step__lab" style={{ "--f": n / last }}>
            <button type="button" className="ds-step__stop" aria-pressed={n === i} onClick={() => onChange?.(s.value)}>
              {s.label}
            </button>
          </span>
        ))}
      </div>
    </div>
  );
}
