import React from "react";
import { Check } from "lucide-react";
import { cn } from "@/shared/utils/cn";
import { Icon } from "./icons";
import { useNativeAspect } from "./useNativeAspect";

// One card in a pairwise pick. The photo keeps its own ratio (3:2 until it loads) and the label sits below it.
// The chosen card scales with ease-out-back and glows mint.
// state: idle | chosen | other
export const VoteCard = React.forwardRef(function VoteCard(
  { src, alt = "", label, state = "idle", disabled, onPick, className, ...props },
  ref
) {
  const ratio = useNativeAspect(src);
  return (
    <button
      ref={ref}
      type="button"
      role="radio"
      aria-checked={state === "chosen"}
      data-state={state}
      disabled={disabled}
      className={cn("ds-vote__card", className)}
      onClick={onPick}
      {...props}
    >
      <span className="ds-vote__frame" style={{ aspectRatio: ratio }}>
        <img className="ds-vote__img" src={src} alt={alt} draggable="false" />
      </span>
      <span className="ds-vote__foot">
        <span>{label}</span>
        {state === "chosen" && (
          <span className="ds-vote__pick select-check-pop" aria-hidden="true"><Icon icon={Check} size={14} strokeWidth={2} /></span>
        )}
      </span>
    </button>
  );
});

// Two cards, one pick. Controlled by value (an option id) and onChange.
export function VotePair({ options, value, onChange, label = "Pick one", className }) {
  return (
    <div className={cn("ds-vote", className)} role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <VoteCard
          key={o.id}
          src={o.src}
          alt={o.alt}
          label={o.label}
          state={value == null ? "idle" : value === o.id ? "chosen" : "other"}
          onPick={() => onChange?.(o.id)}
        />
      ))}
    </div>
  );
}
