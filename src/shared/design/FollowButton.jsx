import React, { useEffect, useRef, useState } from "react";
import { FloatingFocusManager, FloatingPortal, autoUpdate, flip, offset, shift, useDismiss, useFloating, useInteractions, useRole } from "@floating-ui/react";
import { UserMinus, UserPlus } from "lucide-react";
import { cn } from "@/shared/utils/cn";
import { Icon } from "./icons";
import { burst } from "./reactionFx";

// One Follow button for the whole app. Presentational: the screen owns the follow state.
//
// Not following: flat secondary (neutral fill, strong line, white text, user-plus).
// Following: solid mint fill, mint-ink text, a check that draws in ("yours" job for mint, no glow).
// Hover while following (mouse): after 300ms the label swaps to "Unfollow" with user-minus, a neutral
// fill and a red-tinted border. Click unfollows. Touch: tapping "Following" asks "Unfollow @handle?".
// Follow animation, about 400ms, transform and opacity only: press 0.94 (80ms), mint wipes in from the
// left (220ms) while the labels slide up, the check draws in (180ms from 120ms), a 1.04 settle, and
// six tiny mint dots that fade within 400ms. Unfollow reverses in 200ms with no burst.
// Reduced motion: an instant swap with a 150ms crossfade and no burst.
// The labels share one grid cell, so the button keeps the width of its widest label.
//
//   following  bool     onChange(next)  called with the new state
//   handle     "@x"     used in labels and the confirm
//   size       "default" | "sm" | "chip" (36px shape, 44px hit) | "xs" (28px shape, 44px hit)
//   preview    "unfollow" forces the hover state (design-system showcase only)
const reduced = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

export function FollowButton({ following, onChange, handle = "", size = "default", preview, className, disabled, offLabel = "Follow" }) {
  const ref = useRef(null);
  const timer = useRef(0);
  const pointer = useRef("mouse");
  const [unf, setUnf] = useState(false);
  const [dir, setDir] = useState(null); // "on" while animating to following, "off" while reversing
  const [confirm, setConfirm] = useState(false);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => { if (!following) setUnf(false); }, [following]);

  const { refs, floatingStyles, context, isPositioned } = useFloating({
    open: confirm, onOpenChange: setConfirm, placement: "bottom", transform: false,
    whileElementsMounted: autoUpdate, middleware: [offset(8), flip(), shift({ padding: 12 })],
  });
  const dismiss = useDismiss(context);
  const role = useRole(context, { role: "alertdialog" });
  const { getReferenceProps, getFloatingProps } = useInteractions([dismiss, role]);
  const setRef = (el) => { ref.current = el; refs.setReference(el); };

  const settle = (to) => {
    setDir(to);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setDir(null), to === "on" ? 420 : 220);
  };
  const follow = () => {
    onChange?.(true);
    if (!reduced()) {
      settle("on");
      requestAnimationFrame(() => { if (ref.current) burst(ref.current); });
    }
  };
  const unfollow = () => { setUnf(false); setConfirm(false); onChange?.(false); if (!reduced()) settle("off"); };
  const click = () => {
    if (disabled) return;
    if (!following) { follow(); return; }
    if (pointer.current === "touch" || pointer.current === "pen") { setConfirm(true); return; }
    unfollow();
  };
  const enter = (e) => {
    if (e.pointerType !== "mouse" || !following) return;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setUnf(true), 300);
  };
  const leave = () => { clearTimeout(timer.current); setUnf(false); };
  const showUnf = following && (unf || preview === "unfollow");
  const label = following ? `Following ${handle}. Press to unfollow` : `${offLabel} ${handle}`;

  return (
    <>
      <button
        ref={setRef}
        type="button"
        className={cn("ds-follow", size === "sm" && "ds-follow--sm", (size === "chip" || size === "xs") && "ds-follow--chip", size === "xs" && "ds-follow--xs", className)}
        data-on={following || undefined}
        data-unf={showUnf || undefined}
        data-dir={dir || undefined}
        aria-pressed={following}
        aria-label={label.trim()}
        disabled={disabled}
        onPointerDown={(e) => { pointer.current = e.pointerType; }}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") pointer.current = "keyboard"; }}
        onPointerEnter={enter}
        onPointerLeave={leave}
        {...getReferenceProps({ onClick: click })}
      >
        <span className="ds-follow__fill" aria-hidden="true" />
        <span className="ds-follow__labels" aria-hidden="true">
          <span className="ds-follow__l ds-follow__l--off"><Icon icon={UserPlus} size={size === "xs" ? 14 : size === "default" ? 18 : 16} />{offLabel}</span>
          <span className="ds-follow__l ds-follow__l--on">
            <svg className="ds-follow__check" viewBox="0 0 24 24" width={size === "xs" ? 14 : size === "default" ? 18 : 16} height={size === "xs" ? 14 : size === "default" ? 18 : 16} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" pathLength="1" /></svg>
            Following
          </span>
          <span className="ds-follow__l ds-follow__l--unf"><Icon icon={UserMinus} size={size === "xs" ? 14 : size === "default" ? 18 : 16} />Unfollow</span>
        </span>
      </button>
      {confirm && (
        <FloatingPortal>
          <FloatingFocusManager context={context} modal={false} initialFocus={1}>
            <div ref={refs.setFloating} style={{ ...floatingStyles, visibility: isPositioned ? "visible" : "hidden" }} className="ds-pop ds-glass ds-follow__confirm" {...getFloatingProps()}>
              <p className="ds-follow__q">Unfollow {handle}?</p>
              <div className="ds-follow__acts">
                <button type="button" className="ds-follow__cancel" onClick={() => setConfirm(false)}>Cancel</button>
                <button type="button" className="ds-follow__yes" onClick={unfollow}><Icon icon={UserMinus} size={16} />Unfollow</button>
              </div>
            </div>
          </FloatingFocusManager>
        </FloatingPortal>
      )}
    </>
  );
}
