/* Ported from Vercel AI Elements (https://github.com/vercel/ai-elements), reasoning.tsx.
   Copyright 2023 Vercel, Inc. Licensed under the Apache License, Version 2.0 (see ./LICENSE).
   Changes: JSX instead of TSX. Tailwind classes became ds- classes. Same parts and props:
   Reasoning, ReasoningTrigger, ReasoningContent, useReasoning (isStreaming, open, defaultOpen,
   onOpenChange, duration, getThinkingMessage).
   Differences: defaultOpen is false, so it starts collapsed. The auto-close timer is gone. Streamdown
   (markdown) is replaced by plain text, since our lines are one or two sentences. The default trigger text
   is "Why these inputs" and the icon is a lightbulb. useControllableState is a small local version. */
import React, { createContext, memo, useContext, useEffect, useState } from "react";
import * as Collapsible from "@radix-ui/react-collapsible";
import { ChevronDown, Lightbulb } from "lucide-react";
import { cn } from "@/shared/utils/cn";
import { Icon } from "../icons";
import { Shimmer } from "../GenerationLoading";

const ReasoningContext = createContext(null);
export const useReasoning = () => {
  const ctx = useContext(ReasoningContext);
  if (!ctx) throw new Error("Reasoning components must be used within Reasoning");
  return ctx;
};

function useControllableState({ prop, defaultProp, onChange }) {
  const [inner, setInner] = useState(defaultProp);
  const controlled = prop !== undefined;
  const value = controlled ? prop : inner;
  const set = (next) => {
    if (!controlled) setInner(next);
    if (next !== value) onChange?.(next);
  };
  return [value, set];
}

export const Reasoning = memo(function Reasoning({ className, isStreaming = false, open, defaultOpen = false, onOpenChange, duration: durationProp, children, ...props }) {
  const [isOpen, setIsOpen] = useControllableState({ prop: open, defaultProp: defaultOpen, onChange: onOpenChange });
  const [duration, setDuration] = useState(durationProp);
  const [startTime, setStartTime] = useState(null);

  useEffect(() => {
    if (isStreaming) {
      if (startTime === null) setStartTime(Date.now());
    } else if (startTime !== null) {
      setDuration(Math.ceil((Date.now() - startTime) / 1000));
      setStartTime(null);
    }
  }, [isStreaming, startTime]);

  return (
    <ReasoningContext.Provider value={{ isStreaming, isOpen, setIsOpen, duration: durationProp ?? duration }}>
      <Collapsible.Root className={cn("ds-reason", className)} open={isOpen} onOpenChange={setIsOpen} {...props}>
        {children}
      </Collapsible.Root>
    </ReasoningContext.Provider>
  );
});

const defaultGetThinkingMessage = (isStreaming) =>
  isStreaming ? <Shimmer duration={1}>Checking inputs</Shimmer> : <span>Why these inputs</span>;

export const ReasoningTrigger = memo(function ReasoningTrigger({ className, children, getThinkingMessage = defaultGetThinkingMessage, ...props }) {
  const { isStreaming, isOpen, duration } = useReasoning();
  return (
    <Collapsible.Trigger className={cn("ds-reason__trigger", className)} {...props}>
      {children ?? (
        <>
          <Icon icon={Lightbulb} size={16} />
          {getThinkingMessage(isStreaming, duration)}
          <Icon icon={ChevronDown} size={16} className="ds-reason__chev" data-open={isOpen} />
        </>
      )}
    </Collapsible.Trigger>
  );
});

export const ReasoningContent = memo(function ReasoningContent({ className, children, ...props }) {
  return (
    <Collapsible.Content className={cn("ds-reason__content", className)} {...props}>
      <p>{children}</p>
    </Collapsible.Content>
  );
});
