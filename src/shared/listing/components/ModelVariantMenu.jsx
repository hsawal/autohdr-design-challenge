"use client";
import clsx from "clsx";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState
} from "react";
import { createPortal } from "react-dom";
const MENU_WIDTH = 256;
const MENU_MAX_HEIGHT = 280;
function ModelVariantMenu({
  anchorRef,
  triggerRef,
  open,
  onClose,
  options,
  selectedIndex,
  onSelect,
  heading,
  align = "center",
  id,
  ariaLabel = "Model variants",
  focusOnOpen = false,
  maxHeight = MENU_MAX_HEIGHT
}) {
  const menuRef = useRef(null);
  const [portalTarget, setPortalTarget] = useState(null);
  const [focusedIndex, setFocusedIndex] = useState(selectedIndex);
  useEffect(() => {
    const anchor = anchorRef.current;
    if (!anchor) return;
    setPortalTarget(anchor.closest("dialog") ?? document.body);
  }, [anchorRef]);
  useLayoutEffect(() => {
    if (!open) return;
    const updatePosition = () => {
      const anchor = anchorRef.current;
      const menu = menuRef.current;
      if (!anchor || !menu) return;
      const rect = anchor.getBoundingClientRect();
      const width = Math.min(MENU_WIDTH, window.innerWidth - 32);
      const ideal = align === "end" ? rect.right - width : rect.left + rect.width / 2 - width / 2;
      const left = Math.min(
        Math.max(ideal, 16),
        window.innerWidth - 16 - width
      );
      const top = rect.bottom + 8;
      const availableHeight = Math.max(
        96,
        Math.min(maxHeight, window.innerHeight - top - 12)
      );
      menu.style.top = `${top}px`;
      menu.style.left = `${left}px`;
      menu.style.width = `${width}px`;
      menu.style.maxHeight = `${availableHeight}px`;
    };
    const handleOutsideInteraction = (event) => {
      const target = event.target;
      if (!(target instanceof Node)) return;
      const trigger = triggerRef?.current ?? anchorRef.current;
      if (!trigger?.contains(target) && !anchorRef.current?.contains(target) && !menuRef.current?.contains(target)) {
        onClose();
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        anchorRef.current?.focus({ preventScroll: focusOnOpen });
        return;
      }
      const menu = menuRef.current;
      if (!(event.target instanceof Node) || !menu?.contains(event.target))
        return;
      if (event.key === "Tab" && focusOnOpen) {
        onClose();
        anchorRef.current?.focus({ preventScroll: true });
        return;
      }
      const items = Array.from(
        menu.querySelectorAll('[role="option"]')
      );
      if (!items.length) return;
      const current = document.activeElement instanceof HTMLButtonElement ? items.indexOf(document.activeElement) : -1;
      const next = event.key === "ArrowDown" ? (current + 1) % items.length : event.key === "ArrowUp" ? (current - 1 + items.length) % items.length : event.key === "Home" ? 0 : event.key === "End" ? items.length - 1 : null;
      if (next === null) return;
      event.preventDefault();
      items[next].focus({ preventScroll: true });
      items[next].scrollIntoView({ block: "nearest", inline: "nearest" });
    };
    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, {
      capture: true,
      passive: true
    });
    document.addEventListener("pointerdown", handleOutsideInteraction);
    if (focusOnOpen)
      document.addEventListener("focusin", handleOutsideInteraction);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, { capture: true });
      document.removeEventListener("pointerdown", handleOutsideInteraction);
      if (focusOnOpen)
        document.removeEventListener("focusin", handleOutsideInteraction);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [
    open,
    anchorRef,
    triggerRef,
    onClose,
    align,
    maxHeight,
    focusOnOpen,
    portalTarget
  ]);
  useLayoutEffect(() => {
    if (!open || !focusOnOpen || !portalTarget) return;
    const menu = menuRef.current;
    const option = menu?.querySelector(
      '[role="option"][aria-selected="true"]'
    ) ?? menu?.querySelector('[role="option"]');
    option?.focus({ preventScroll: true });
    option?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [open, focusOnOpen, portalTarget]);
  if (!open || !portalTarget) return null;
  return createPortal(
    <div
      ref={menuRef}
      id={id}
      role="listbox"
      aria-label={ariaLabel}
      style={{
        position: "fixed",
        zIndex: portalTarget instanceof HTMLDialogElement ? 50 : 1200
      }}
      className="animate-[model-variant-menu-fade_0.16s_ease_both] rounded-2xl grad-border glass-shadow-1 grad-white-5 outline-none before:opacity-35"
    >
      {
      /* Solid panel: the menu floats over busy card imagery and backdrop-blur
         doesn't composite reliably under the grad-border mask, so any alpha
         lets the cards ghost straight through. */
    }
      <div className="flex max-h-[inherit] flex-col gap-0.5 overflow-y-auto overscroll-contain rounded-2xl bg-[#0c0c0c] p-2 shadow-[0_8px_24px_rgba(0,0,0,0.45)]">
        {heading !== null && <p className="px-3 pt-2 pb-1 text-left body-text-16-20 text-white select-none">
            {heading ?? `This style has ${options.length} models`}
          </p>}
        {options.map((label, i) => <button
      key={label}
      type="button"
      role="option"
      aria-selected={i === selectedIndex}
      tabIndex={focusOnOpen ? i === focusedIndex ? 0 : -1 : void 0}
      onFocus={() => setFocusedIndex(i)}
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(i);
        onClose();
        if (focusOnOpen)
          anchorRef.current?.focus({ preventScroll: true });
      }}
      className={clsx(
        "w-full cursor-pointer rounded-xl px-3 py-2.5 text-left body-text-16-20 transition-colors duration-200",
        focusOnOpen && "focus-visible:bg-white/10 focus-visible:text-white focus-visible:ring-1 focus-visible:ring-white/40 focus-visible:ring-inset focus-visible:outline-none",
        i === selectedIndex ? "bg-white/12 text-white grad-border grad-white-5 before:opacity-25" : "text-white/55 hover:bg-white/6 hover:text-white/90"
      )}
    >
            {label}
          </button>)}
      </div>
    </div>,
    portalTarget
  );
}
export {
  ModelVariantMenu
};
