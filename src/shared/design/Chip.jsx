import React from "react";
import { cva } from "class-variance-authority";
import { Check } from "lucide-react";
import { cn } from "@/shared/utils/cn";
import { motion } from "framer-motion";
import { Icon } from "./icons";

const chipVariants = cva("ds-chip", {
  variants: { kind: { filter: "", nudge: "ds-chip--nudge" } },
  defaultVariants: { kind: "filter" },
});

// Filter chip. Selected = mint tint fill with mint text, check pops in with select-pop.
export const Chip = React.forwardRef(function Chip(
  { className, selected = false, icon, kind, layoutId, children, ...props },
  ref
) {
  if (kind === "nudge") {
    // Streaks and close call nudges. Not interactive.
    return (
      <span className={cn(chipVariants({ kind }), className)} {...props}>
        {icon && <Icon icon={icon} size={16} />}
        {children}
      </span>
    );
  }
  return (
    <button
      ref={ref}
      type="button"
      aria-pressed={selected}
      className={cn(chipVariants({ kind }), layoutId && "ds-chip--slide", className)}
      {...props}
    >
      {/* With layoutId, the selected mint background slides from chip to chip. */}
      {layoutId && selected && <motion.span layoutId={layoutId} className="ds-chip__ind" aria-hidden="true" transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }} />}
      {selected ? <Icon icon={Check} size={16} className="select-check-pop" /> : icon && <Icon icon={icon} size={16} />}
      {children}
    </button>
  );
});
