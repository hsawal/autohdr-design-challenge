import React from "react";
import { cva } from "class-variance-authority";
import { cn } from "@/shared/utils/cn";

// 48px on phones, 44px on desktop (--control-h in tokens.css).
export const dsButtonVariants = cva("ds-btn", {
  variants: {
    variant: {
      primary: "ds-btn--primary btn-stars",
      secondary: "ds-btn--secondary ds-glass",
      ghost: "ds-btn--ghost",
    },
    size: {
      default: "",
      icon: "ds-btn--icon",
    },
  },
  defaultVariants: { variant: "secondary", size: "default" },
});

// One primary button per view. `busy` shows the edit-shimmer sweep.
// `stars={false}` drops the star field, which DESIGN.md reserves for Recreate.
export const DsButton = React.forwardRef(function DsButton(
  { className, variant, size, busy, stars = true, as: Tag = "button", children, ...props },
  ref
) {
  const primary = variant === "primary";
  const field = primary && stars;
  return (
    <Tag
      ref={ref}
      type={Tag === "button" ? "button" : undefined}
      aria-busy={busy || undefined}
      className={cn(dsButtonVariants({ variant, size }), !field && "btn-stars--off", className)}
      {...props}
    >
      {field && <span className="btn-stars__field" aria-hidden="true" />}
      <span className={primary ? "btn-stars__content" : "ds-btn__content"} style={primary ? undefined : { display: "inline-flex", alignItems: "center", gap: 8 }}>
        {children}
      </span>
      {busy && <span className="edit-shimmer-bar" aria-hidden="true" />}
    </Tag>
  );
});
