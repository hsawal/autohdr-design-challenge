import { motion } from "framer-motion";
import Link from "@/link";
import { usePathname, useRouter, useSearchParams } from "@/routing";
import React, { useEffect, useId, useRef, useState } from "react";
import { confirmHidingUploadProgress } from "@/fixtures";
import { cn } from "@/shared/utils/cn";
const Tabs = ({
  tabs,
  onChange,
  className,
  containerClassName,
  itemClassName,
  queryParam = "tab",
  defaultTabId,
  value,
  guardInFlightUpload = false,
  indicatorTransition
}) => {
  const id = useId();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const isClicked = useRef(false);
  const isControlled = value !== void 0;
  const tabParam = searchParams.get(queryParam);
  const urlTab = tabs.find((tab) => tab.id === tabParam)?.id ?? tabs.find((tab) => tab.id === defaultTabId)?.id ?? tabs[0].id;
  const [activeTab, setActiveTab] = useState(urlTab);
  const current = isControlled ? value : activeTab;
  useEffect(() => {
    if (isControlled) return;
    if (isClicked.current) {
      isClicked.current = false;
      return;
    }
    setActiveTab(urlTab);
    onChange?.(urlTab);
  }, [urlTab, isControlled]);
  const handlePress = (tabId) => {
    if (guardInFlightUpload && tabId !== current && !confirmHidingUploadProgress())
      return;
    onChange?.(tabId);
    if (isControlled) return;
    isClicked.current = true;
    setActiveTab(tabId);
    const params = new URLSearchParams(searchParams.toString());
    params.set(queryParam, tabId);
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  };
  return <div
    className={cn(
      "relative max-w-full shrink-0 overflow-hidden rounded-4xl bg-white/4 bg-[url(/images/glass/tabs.png)] bg-cover p-1 before:drop-shadow-[0_3px_3px_rgba(10,10,10,0.5)]",
      containerClassName
    )}
  >
      <div
    className={cn(
      "grad-move grad-border h-11 overflow-hidden rounded-4xl bg-white/4 px-2 glass-shadow-1 grad-glass-1 before:opacity-40",
      className
    )}
  >
        <motion.ul
    layoutScroll
    className="flex h-full items-center overflow-y-auto scrollbar-hide"
  >
          {tabs.map((tab, index) => {
    const isActive = !tab.href && current === tab.id;
    const itemClasses = cn(
      "relative cursor-pointer px-4 py-3 body-text-16-20 text-nowrap whitespace-nowrap",
      isActive ? "text-white" : "text-white/60 hover:text-white/80",
      itemClassName
    );
    return <React.Fragment key={tab.id}>
                <li
      className="relative flex h-full grow cursor-pointer items-center justify-center"
      onClick={tab.href ? void 0 : () => handlePress(tab.id)}
    >
                  {tab.href ? <Link href={tab.href} className={itemClasses}>
                      {tab.label}
                    </Link> : <button type="button" className={itemClasses}>
                      {tab.label}
                      {isActive && <motion.div
      layoutId={id}
      className="absolute bottom-0 left-1/2 h-0.5 w-1/2 -translate-x-1/2 bg-mint shadow-[0px_0px_6px_1px_var(--color-mint)]"
      transition={indicatorTransition ?? {
        type: "spring",
        bounce: 0.3,
        duration: 0.6
      }}
    />}
                    </button>}
                </li>
                {index < tabs.length - 1 && <div className="h-4 w-px grow-0 bg-white/10" />}
              </React.Fragment>;
  })}
        </motion.ul>
      </div>
    </div>;
};
export {
  Tabs
};
