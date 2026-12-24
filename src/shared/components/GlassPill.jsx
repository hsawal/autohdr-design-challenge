import { cn } from "@/shared/utils/cn";
const GlassPill = ({
  className,
  children
}) => {
  return <span
    className={cn(
      "grad-border back-blur flex h-10 min-w-20 grad-spin items-center justify-center rounded-40 px-4.5 body-text-16-20 tracking-2 text-white glass-shadow-5 grad-glass-2 before:opacity-50 after:bg-black/24 [--blur]:6px",
      className
    )}
  >
      {children}
    </span>;
};
const GlassPillWhite = ({
  className,
  children,
  onClick,
  ariaLabel
}) => {
  const classes = cn(
    "grad-border backdrop-blur-sm flex h-8 min-w-20  items-center justify-center rounded-20 px-4 body-text-14-20 font-medium tracking-2 text-white shadow-[inset_4px_4px_8px_-2px_rgba(0,0,0,0.1),inset_-4px_-4px_8px_-3px_rgba(255,255,255,0.15)] grad-glass-2 grad-angle-50 before:opacity-50 bg-white/4 outline outline-white/8 outline-offset-0 isolate",
    onClick && "cursor-pointer transition-colors hover:bg-white/8",
    className
  );
  if (onClick) {
    return <button
      type="button"
      aria-label={ariaLabel}
      onClick={onClick}
      className={classes}
    >
        {children}
      </button>;
  }
  return <span className={classes}>{children}</span>;
};
const GlassPillBlue = ({
  className,
  children
}) => {
  return <span
    className={cn(
      "grad-border backdrop-blur-sm flex h-8 min-w-20 items-center justify-center rounded-20 px-4 body-text-14-20 font-medium tracking-2 text-white shadow-[inset_4px_4px_8px_-2px_rgba(0,0,0,0.1),inset_-4px_-4px_8px_-3px_rgba(48,212,241,0.25)] grad-glass-2 grad-angle-50 before:opacity-50 bg-mint/20 outline outline-mint/40 outline-offset-0 isolate",
      className
    )}
  >
      {children}
    </span>;
};
export {
  GlassPill,
  GlassPillBlue,
  GlassPillWhite
};
