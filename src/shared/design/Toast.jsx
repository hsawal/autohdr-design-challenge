import React, { createContext, useCallback, useContext, useState } from "react";
import * as RadixToast from "@radix-ui/react-toast";
import { Check, TriangleAlert } from "lucide-react";
import { Icon } from "./icons";

const ToastContext = createContext(null);
export const TOAST_MS = 4000;

// Glass toast, bottom center, 4s. Wrap the page once, then call useToast()(message, tone, icon).
// icon is an optional element that replaces the check, for example a badge illustration.
export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);
  const push = useCallback((message, tone = "success", icon = null) => {
    setItems((list) => [...list, { id: `${Date.now()}-${Math.random()}`, message, tone, icon }]);
  }, []);
  const remove = (id) => setItems((list) => list.filter((t) => t.id !== id));
  return (
    <ToastContext.Provider value={push}>
      <RadixToast.Provider duration={TOAST_MS} swipeDirection="down" label="Notification">
        {children}
        {items.map((t) => (
          <RadixToast.Root
            key={t.id}
            className="ds-toast ds-glass"
            data-tone={t.tone}
            onOpenChange={(open) => !open && remove(t.id)}
          >
            {t.icon ? <span className="ds-toast__art">{t.icon}</span> : <Icon icon={t.tone === "error" ? TriangleAlert : Check} size={20} className="ds-toast__icon" />}
            <RadixToast.Description>{t.message}</RadixToast.Description>
          </RadixToast.Root>
        ))}
        <RadixToast.Viewport className="ds-toast__viewport" />
      </RadixToast.Provider>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const push = useContext(ToastContext);
  if (!push) throw new Error("useToast needs a ToastProvider");
  return push;
}
