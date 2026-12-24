import { motion } from "framer-motion";
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "@/shared/utils/cn";
const GlassTabs = ({
  options,
  value: externalValue,
  onChange,
  className,
  itemClassName,
  containerClassName,
  variant = "grey",
  columns,
  activeProgress
}) => {
  const [internalTab, setInternalTab] = useState(options[0]?.value);
  const isControlled = externalValue !== void 0;
  const activeTab = isControlled ? externalValue : internalTab;
  const id = useId();
  const scrollRef = useRef(null);
  const isDown = useRef(false);
  const startX = useRef(0);
  const scrollLeft = useRef(0);
  const [isDragging, setIsDragging] = useState(false);
  const handleSelect = (val) => {
    if (isDragging) return;
    if (!isControlled) {
      setInternalTab(val);
    }
    onChange?.(val);
  };
  const handleMouseDown = (e) => {
    if (!scrollRef.current) return;
    isDown.current = true;
    setIsDragging(false);
    startX.current = e.clientX;
    scrollLeft.current = scrollRef.current.scrollLeft;
  };
  useEffect(() => {
    const handleGlobalMouseMove = (e) => {
      if (!isDown.current || !scrollRef.current) return;
      const xDiff = e.clientX - startX.current;
      const walk = xDiff * 1;
      if (Math.abs(walk) > 10) {
        setIsDragging(true);
        scrollRef.current.scrollLeft = scrollLeft.current - walk;
      }
    };
    const handleGlobalMouseUp = () => {
      if (isDown.current) {
        isDown.current = false;
        setTimeout(() => setIsDragging(false), 50);
      }
    };
    window.addEventListener("mousemove", handleGlobalMouseMove);
    window.addEventListener("mouseup", handleGlobalMouseUp);
    return () => {
      window.removeEventListener("mousemove", handleGlobalMouseMove);
      window.removeEventListener("mouseup", handleGlobalMouseUp);
    };
  }, []);
  return <div
    className={cn(
      "relative flex rounded-full p-0.5",
      "grad-border isolate shrink-0 overflow-hidden bg-white/6 grad-glass-5 before:opacity-60",
      "select-none",
      columns && "rounded-2xl",
      variant === "grey-blue" && "bg-transparent",
      className
    )}
  >
      <div
    ref={scrollRef}
    onMouseDown={columns ? void 0 : handleMouseDown}
    className={cn(
      "w-full flex-1",
      columns ? "grid gap-y-0.5 rounded-2xl" : "flex overflow-x-auto rounded-full scrollbar-hide touch-pan-x active:cursor-grabbing",
      containerClassName,
      isDragging && "*:pointer-events-none"
    )}
    style={columns ? { gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` } : {
      scrollbarWidth: "none",
      WebkitOverflowScrolling: "touch"
    }}
  >
        {options.map((option) => {
    const isActive = activeTab === option.value;
    return <button
      key={option.value}
      type="button"
      aria-pressed={isActive}
      onClick={() => handleSelect(option.value)}
      className={cn(
        "relative flex-1 rounded-40 px-2 py-1.5 transition-colors duration-300 outline-none",
        "z-10 h-full body-text-14-20 tracking-2 text-nowrap whitespace-nowrap",
        isActive ? "text-white" : "cursor-pointer text-white/50 hover:text-white/72",
        itemClassName
      )}
    >
              {isActive && <motion.div
      initial={false}
      layoutId={activeProgress === void 0 ? id : void 0}
      id={id}
      className={cn(
        "grad-border absolute inset-0 -z-1 overflow-clip rounded-[inherit]",
        variant === "grey" && "bg-white/10 glass-shadow-6 grad-glass-4 before:opacity-50",
        variant === "mint" && "bg-mint/8 glass-shadow-6 grad-glass-3",
        variant === "grey-blue" && "grad-glass-4 before:z-20 before:opacity-50"
      )}
      transition={{
        type: "spring",
        stiffness: 400,
        damping: 30
      }}
    >
                  {activeProgress !== void 0 && <motion.div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 origin-left rounded-[inherit] bg-mint/20"
      style={{
        scaleX: typeof activeProgress === "number" ? Math.min(1, Math.max(0, activeProgress)) : activeProgress
      }}
    />}
                  {variant === "grey-blue" && <>
                      <div
      className={cn(
        "pointer-events-none absolute inset-0 z-10 rounded-full bg-grey-blue/24 mix-blend-overlay"
      )}
    />
                      <div
      className={cn(
        "pointer-events-none absolute bottom-0 -left-2 z-30 h-4 w-12 rounded-full bg-super-light-blue mix-blend-overlay blur-xl"
      )}
    />
                    </>}
                </motion.div>}
              <span className="relative z-10">{option.label}</span>
            </button>;
  })}
      </div>
    </div>;
};
export {
  GlassTabs
};
