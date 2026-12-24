import React, { useState } from "react";
import { ThumbsDown, ThumbsUp } from "lucide-react";
import { cn } from "@/shared/utils/cn";
import { Icon } from "./icons";

// Thumbs up and down under a result. The pressed thumb pops with ease-out-back.
// value: "up" | "down" | null. Press the same thumb again to clear.
export function ResultFeedback({ value, onChange, counts, label = "Good result?", className }) {
  const [pops, setPops] = useState({ up: 0, down: 0 });
  const press = (kind) => {
    const next = value === kind ? null : kind;
    if (next) setPops((p) => ({ ...p, [kind]: p[kind] + 1 }));
    onChange?.(next);
  };
  const item = (kind, GlyphIcon, name) => (
    <button
      type="button"
      className="ds-fb__btn"
      aria-pressed={value === kind}
      aria-label={name}
      onClick={() => press(kind)}
    >
      <span key={pops[kind]} className={cn("ds-fb__icon", pops[kind] > 0 && value === kind && "ds-fb__icon--pop")}>
        <Icon icon={GlyphIcon} size={20} />
      </span>
      {counts && <span className="ds-fb__count ds-mono">{counts[kind] + (value === kind ? 1 : 0)}</span>}
    </button>
  );
  return (
    <div className={cn("ds-fb", className)} role="group" aria-label={label}>
      <span className="ds-fb__label">{label}</span>
      {item("up", ThumbsUp, "Good result")}
      {item("down", ThumbsDown, "Bad result")}
    </div>
  );
}
