import React, { useState } from "react";
import { Drawer } from "vaul";
import { X } from "lucide-react";
import { cn } from "@/shared/utils/cn";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";

export const SHEET_SNAP_POINTS = [0.4, 0.9];

// Glass bottom sheet on Vaul. Opens at 40%, drags up to 90%. At 600px and up it is a right side panel
// instead, so nothing opens as a bottom drawer on desktop.
// Controlled: open + onOpenChange. `title` is required for screen readers.
// fit: no snap points, the sheet is as tall as its content (short menus such as Settings).
export function Sheet({ open, onOpenChange, title, description, children, className, snapPoints = SHEET_SNAP_POINTS, fit = false }) {
  const side = useMediaQuery("(min-width: 600px)");
  const [snap, setSnap] = useState(snapPoints[0]);
  const expanded = side || fit || snap === snapPoints[snapPoints.length - 1];
  const snapProps = side ? { direction: "right" } : fit ? {} : { snapPoints, activeSnapPoint: snap, setActiveSnapPoint: setSnap, fadeFromIndex: 0 };
  return (
    <Drawer.Root
      open={open}
      onOpenChange={(next) => {
        if (next) setSnap(snapPoints[0]);
        onOpenChange?.(next);
      }}
      {...snapProps}
    >
      <Drawer.Portal>
        <Drawer.Overlay className="ds-sheet__overlay" />
        <Drawer.Content className={cn("ds-sheet ds-glass", fit && "ds-sheet--fit", side && "ds-sheet--side", className)}>
          {!side && <Drawer.Handle className="ds-sheet__grabber" />}
          <div className="ds-sheet__head">
            <Drawer.Title className="ds-sheet__title">{title}</Drawer.Title>
            <Drawer.Close className="ds-sheet__close" aria-label={`Close ${String(title || "").toLowerCase()}`}><X size={20} strokeWidth={1.5} aria-hidden="true" /></Drawer.Close>
            {description ? (
              <Drawer.Description className="ds-sheet__desc">{description}</Drawer.Description>
            ) : (
              <Drawer.Description className="ds-sheet__desc" style={{ display: "none" }}>{title}</Drawer.Description>
            )}
          </div>
          <div className="ds-sheet__body" style={{ overflowY: expanded ? "auto" : "hidden" }}>{children}</div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
