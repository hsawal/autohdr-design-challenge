import React, { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";
import { DsButton } from "@/shared/design";
import { cn } from "@/shared/utils/cn";

// A confirm before discarding work. Buttons sit right-aligned with the primary last.
// actions: [{ label, onClick, variant: "secondary" | "ghost" | "primary" | "danger" }]. Escape and the
// backdrop run onCancel. Focus starts on the first (safest) action.
export function ConfirmDialog({ title, body, actions, onCancel, id = "iso-cf" }) {
  const first = useRef(null);
  useEffect(() => {
    first.current?.focus();
    const k = (e) => { if (e.key === "Escape") { e.stopPropagation(); onCancel(); } };
    window.addEventListener("keydown", k, true);
    return () => window.removeEventListener("keydown", k, true);
  }, []);
  return createPortal(
    <div className="iso-edconfirm iso-confirm" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && onCancel()}>
      <motion.div className="iso-edconfirm__box" role="alertdialog" aria-modal="true" aria-labelledby={`${id}-h`} aria-describedby={body ? `${id}-p` : undefined}
        initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.18, ease: "easeOut" }}>
        <h2 id={`${id}-h`}>{title}</h2>
        {body && <p id={`${id}-p`}>{body}</p>}
        <div className="iso-edconfirm__acts iso-confirm__acts">
          {actions.map((a, i) => (
            <DsButton key={a.label} ref={i === 0 ? first : undefined} variant={a.variant === "danger" ? "primary" : a.variant || "secondary"} stars={false}
              className={cn(a.variant === "danger" && "iso-confirm__danger")} onClick={a.onClick}>{a.label}</DsButton>
          ))}
        </div>
      </motion.div>
    </div>,
    document.body
  );
}
