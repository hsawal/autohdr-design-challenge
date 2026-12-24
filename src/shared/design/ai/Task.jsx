/* Ported from Vercel AI Elements (https://github.com/vercel/ai-elements), task.tsx.
   Copyright 2023 Vercel, Inc. Licensed under the Apache License, Version 2.0 (see ./LICENSE).
   Changes: JSX instead of TSX. Tailwind classes became ds- classes. Same parts and props:
   Task, TaskTrigger, TaskContent, TaskItem, TaskItemFile.
   Added: TaskItem takes an optional status ("pending" | "active" | "done") and TaskTrigger takes an
   optional icon. useSimulatedSteps() is a mock runner with no network calls. */
import React, { useCallback, useEffect, useRef, useState } from "react";
import * as Collapsible from "@radix-ui/react-collapsible";
import { Check, ChevronDown, ListChecks } from "lucide-react";
import { cn } from "@/shared/utils/cn";
import { Icon } from "../icons";
import { Loader } from "../GenerationLoading";

export const TaskItemFile = ({ children, className, ...props }) => (
  <div className={cn("ds-task__file", className)} {...props}>{children}</div>
);

export const TaskItem = ({ children, className, status, ...props }) => (
  <div className={cn("ds-task__item", className)} data-status={status} {...props}>
    {status && (
      <span className="ds-task__mark" aria-hidden="true">
        {status === "done" ? <span className="select-check-pop ds-task__done"><Icon icon={Check} size={12} strokeWidth={2} /></span>
          : status === "active" ? <Loader size={14} /> : <span className="ds-task__dot" />}
      </span>
    )}
    <div className="ds-task__text">{children}</div>
    {status === "done" && <span className="ds-sr">, done</span>}
  </div>
);

export const Task = ({ defaultOpen = true, className, ...props }) => (
  <Collapsible.Root className={cn("ds-task", className)} defaultOpen={defaultOpen} {...props} />
);

export const TaskTrigger = ({ children, className, title, icon = ListChecks, meta, ...props }) => (
  <Collapsible.Trigger asChild className={cn("ds-task__trigger", className)} {...props}>
    {children ?? (
      <button type="button">
        <Icon icon={icon} size={16} />
        <span>{title}</span>
        {meta != null && <span className="ds-mono ds-task__meta">{meta}</span>}
        <Icon icon={ChevronDown} size={16} className="ds-task__chev" />
      </button>
    )}
  </Collapsible.Trigger>
);

export const TaskContent = ({ children, className, ...props }) => (
  <Collapsible.Content className={cn("ds-task__content", className)} {...props}>
    <div className="ds-task__list">{children}</div>
  </Collapsible.Content>
);

// Mock runner: ticks each step to done in order. Nothing is sent anywhere.
// Returns { statuses, running, finished, run, reset }.
export function useSimulatedSteps(steps, { interval = 900 } = {}) {
  const [index, setIndex] = useState(-1); // -1 idle, steps.length finished
  const timer = useRef(0);
  const run = useCallback(() => setIndex(0), []);
  const reset = useCallback(() => setIndex(-1), []);
  useEffect(() => {
    if (index < 0 || index >= steps.length) return;
    timer.current = setTimeout(() => setIndex((i) => i + 1), interval);
    return () => clearTimeout(timer.current);
  }, [index, steps.length, interval]);
  const statuses = steps.map((_, i) => (index < 0 ? "pending" : i < index ? "done" : i === index ? "active" : "pending"));
  return { statuses, running: index >= 0 && index < steps.length, finished: index >= steps.length, run, reset };
}
