import {
  autoUpdate,
  FloatingPortal,
  flip,
  offset,
  shift,
  useDismiss,
  useFloating,
  useFocus,
  useHover,
  useInteractions
} from "@floating-ui/react";
import { useState } from "react";
import { cn } from "@/shared/utils/cn";
const TOOLTIP_OFFSET = 8;
const VIEWPORT_PADDING = 8;
const OPEN_DELAY_MS = 200;
function Tooltip({
  content,
  children,
  placement = "bottom",
  openDelayMs = OPEN_DELAY_MS,
  className,
  panelClassName
}) {
  const [open, setOpen] = useState(false);
  const { refs, context, floatingStyles } = useFloating({
    open,
    onOpenChange: setOpen,
    whileElementsMounted: autoUpdate,
    placement,
    middleware: [
      offset(TOOLTIP_OFFSET),
      flip(),
      shift({ padding: VIEWPORT_PADDING })
    ]
  });
  const { getReferenceProps, getFloatingProps } = useInteractions([
    useHover(context, {
      delay: { open: openDelayMs, close: 0 },
      move: false
    }),
    useFocus(context),
    useDismiss(context)
  ]);
  return <>
      <span
    ref={(r) => refs.setReference(r)}
    {...getReferenceProps()}
    className={cn("flex", className)}
  >
        {children}
        <span className="sr-only">{content}</span>
      </span>
      <FloatingPortal>
        {open && <div
    ref={(r) => refs.setFloating(r)}
    style={floatingStyles}
    {...getFloatingProps()}
    aria-hidden
    className={cn(
      "z-50 max-w-60 rounded-lg border border-white/10 bg-black/80 px-2.5 py-1.5 text-center body-text-12-16 leading-tight tracking-2 text-white/90 backdrop-blur-md",
      panelClassName
    )}
  >
            {content}
          </div>}
      </FloatingPortal>
    </>;
}
export {
  Tooltip
};
