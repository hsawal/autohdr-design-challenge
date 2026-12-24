import React, { useEffect, useRef, useState } from "react";
import { cva } from "class-variance-authority";
import { Check, Plus } from "lucide-react";
import { cn } from "@/shared/utils/cn";
import { TraceBorder } from "@/shared/components/TraceBorder/TraceBorder";
import { Icon } from "./icons";

export const pad2 = (n) => String(n).padStart(2, "0");

const slotVariants = cva("ds-slot", { variants: {}, defaultVariants: {} });

// States: empty (dashed, ghosted creator example), filled (photo in, not checked),
// valid (mint check), error (danger border + message).
// No file input here on purpose: the parent decides what onPick does. In this
// starter it only swaps in example media, nothing is uploaded.
export const UploadSlot = React.forwardRef(function UploadSlot(
  { index, label, hint, example, value, alt = "", status, error, busy, onPick, className, ...props },
  ref
) {
  const state = status ?? (error ? "error" : value ? "valid" : "empty");
  const [pulse, setPulse] = useState(0);
  const prev = useRef(value);
  useEffect(() => {
    if (value && value !== prev.current) setPulse((n) => n + 1);
    prev.current = value;
  }, [value]);

  return (
    <div className="ds-slot-wrap">
      <button
        ref={ref}
        type="button"
        data-state={state}
        className={cn(slotVariants(), className)}
        onClick={onPick}
        aria-label={`${index != null ? `Slot ${index}, ` : ""}${label}, ${state === "empty" ? "empty" : state}`}
        {...props}
      >
        <span className="ds-slot__box">
          {value ? (
            <img key={value} className="ds-slot__media" src={value} alt={alt} draggable="false" />
          ) : (
            <>
              {example && <img className="ds-slot__ghost" src={example} alt="" draggable="false" />}
              <span className="ds-slot__plus"><Icon icon={Plus} size={24} /></span>
            </>
          )}
          <span className="ds-slot__top">
            {index != null && <span className="ds-slot__num ds-mono">{pad2(index)}</span>}
            {state === "valid" && (
              <span key={value} className="ds-slot__check select-check-pop" aria-hidden="true">
                <Icon icon={Check} size={14} strokeWidth={2} />
              </span>
            )}
          </span>
          {busy && <span className="edit-shimmer-bar" aria-hidden="true" />}
        </span>
        <span className="ds-slot__foot">
          <span className="ds-slot__label">{label}</span>
          {state === "empty" && hint && <span className="ds-slot__hint">{hint}</span>}
          {state === "error" && error && <span className="ds-slot__error">{error}</span>}
        </span>
      </button>
      {pulse > 0 && <TraceBorder key={pulse} active once variant="teal" />}
    </div>
  );
});
