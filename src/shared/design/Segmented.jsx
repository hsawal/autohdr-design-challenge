import React, { useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/shared/utils/cn";
import { Icon } from "./icons";

// Segmented control for a primary category: equal segments in one rounded glass track.
// The selected segment's mint tint slides between options (shared layoutId). No check icons.
// Keyboard: arrow keys move the selection, as in a radio group.
//   options  [{ value, label, icon }]
export function Segmented({ options, value, onChange, label, layoutId = "ds-seg", className }) {
  const reduce = useReducedMotion();
  const refs = useRef([]);
  const move = (i) => {
    const n = (i + options.length) % options.length;
    onChange(options[n].value);
    refs.current[n]?.focus();
  };
  return (
    <div className={cn("ds-seg2 ds-glass", className)} role="radiogroup" aria-label={label} style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}>
      {options.map((o, i) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            ref={(el) => (refs.current[i] = el)}
            type="button"
            role="radio"
            aria-checked={on}
            tabIndex={on ? 0 : -1}
            className="ds-seg2__btn"
            onClick={() => onChange(o.value)}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); move(i + 1); }
              if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); move(i - 1); }
            }}
          >
            {on && <motion.span layoutId={layoutId} className="ds-seg2__ind" aria-hidden="true" transition={reduce ? { duration: 0 } : { duration: 0.3, ease: [0.16, 1, 0.3, 1] }} />}
            {o.icon && <Icon icon={o.icon} size={16} className="ds-seg2__icon" />}
            <span className="ds-seg2__label">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}
