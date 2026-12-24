import React, { createContext, useContext } from "react";
import * as RadixTabs from "@radix-ui/react-tabs";
import { motion } from "framer-motion";
import { cn } from "@/shared/utils/cn";

// Underline tabs. Active label is white, the underline is mint.
// Pass slideId to make the 2px underline slide between tabs (a shared layoutId).
const TabsCtx = createContext(null);
export function DsTabs({ slideId, value, children, ...props }) {
  return (
    <TabsCtx.Provider value={slideId ? { slideId, value } : null}>
      <RadixTabs.Root value={value} {...props}>{children}</RadixTabs.Root>
    </TabsCtx.Provider>
  );
}

export const DsTabsList = React.forwardRef(function DsTabsList({ className, ...props }, ref) {
  return <RadixTabs.List ref={ref} className={cn("ds-tabs__list", className)} {...props} />;
});

export const DsTabsTrigger = React.forwardRef(function DsTabsTrigger({ className, children, value, ...props }, ref) {
  const ctx = useContext(TabsCtx);
  return (
    <RadixTabs.Trigger ref={ref} value={value} className={cn("ds-tabs__trigger", ctx && "ds-tabs__trigger--slide", className)} {...props}>
      {children}
      {ctx && ctx.value === value && <motion.span layoutId={ctx.slideId} className="ds-tabs__ind" aria-hidden="true" transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }} />}
    </RadixTabs.Trigger>
  );
});

export const DsTabsContent = React.forwardRef(function DsTabsContent({ className, ...props }, ref) {
  return <RadixTabs.Content ref={ref} className={cn("ds-tabs__content", className)} {...props} />;
});
