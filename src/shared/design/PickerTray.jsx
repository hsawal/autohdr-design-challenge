import React, { useState } from "react";
import {
  FloatingFocusManager,
  FloatingPortal,
  autoUpdate,
  flip,
  offset,
  shift,
  size,
  useClick,
  useDismiss,
  useFloating,
  useInteractions,
  useRole,
} from "@floating-ui/react";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/shared/utils/cn";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";
import { Icon } from "./icons";
import { Sheet } from "./Sheet";

// A picker that is a popover from md up and a Vaul bottom sheet on phones.
// children: node, or ({ close }) => node. fit makes the phone sheet as tall as its content.
export function PickerTray({ label, value, icon, title, children, className, trigger, fit = false }) {
  const desktop = useMediaQuery("(min-width: 600px)");
  const [open, setOpen] = useState(false);
  const { refs, floatingStyles, context, isPositioned } = useFloating({
    open: open && desktop,
    onOpenChange: setOpen,
    placement: "bottom-start",
    // top/left instead of a transform, so the scale-in animation cannot move the popover off its anchor.
    transform: false,
    whileElementsMounted: autoUpdate,
    middleware: [
      offset(8),
      flip(),
      shift({ padding: 12 }),
      size({ apply({ availableHeight, elements }) { elements.floating.style.maxHeight = `${Math.max(160, availableHeight - 12)}px`; } }),
    ],
  });
  const click = useClick(context);
  const dismiss = useDismiss(context, { enabled: desktop });
  const role = useRole(context, { role: "dialog", enabled: desktop });
  const { getReferenceProps, getFloatingProps } = useInteractions([click, dismiss, role]);

  const close = () => setOpen(false);
  const body = typeof children === "function" ? children({ close }) : children;
  const heading = title ?? label;

  return (
    <>
      {trigger ? (
        trigger({ ref: refs.setReference, props: getReferenceProps(), open })
      ) : (
        <button
          ref={refs.setReference}
          type="button"
          className={cn("ds-picker__trigger ds-glass", className)}
          aria-expanded={open}
          aria-haspopup="dialog"
          {...getReferenceProps()}
        >
          {icon && <Icon icon={icon} />}
          <span className="ds-picker__label">{label}</span>
          {value != null && <span className="ds-picker__value">{value}</span>}
          <Icon icon={ChevronDown} size={16} />
        </button>
      )}

      {desktop && open && (
        <FloatingPortal>
          <FloatingFocusManager context={context} modal={false}>
            <div ref={refs.setFloating} style={{ ...floatingStyles, visibility: isPositioned ? "visible" : "hidden" }} className="ds-pop ds-glass" {...getFloatingProps()}>
              <p className="ds-pop__title">{heading}</p>
              {body}
            </div>
          </FloatingFocusManager>
        </FloatingPortal>
      )}

      {!desktop && (
        <Sheet open={open} onOpenChange={setOpen} title={heading} fit={fit}>
          {body}
        </Sheet>
      )}
    </>
  );
}

// Simple option list for ratio, style or model pickers.
export function PickerList({ options, value, onChange, close }) {
  return (
    <ul className="ds-opts" role="listbox">
      {options.map((o) => (
        <li key={o.value} role="presentation">
          <button
            type="button"
            role="option"
            aria-selected={o.value === value}
            className="ds-opt"
            onClick={() => {
              onChange?.(o.value);
              close?.();
            }}
          >
            <span>{o.label}</span>
            {o.meta && <span className="ds-opt__meta ds-mono">{o.meta}</span>}
            {o.value === value && <Icon icon={Check} size={18} className="ds-opt__check" />}
          </button>
        </li>
      ))}
    </ul>
  );
}
