/* Ported from Vercel AI Elements (https://github.com/vercel/ai-elements), suggestion.tsx.
   Copyright 2023 Vercel, Inc. Licensed under the Apache License, Version 2.0 (see ./LICENSE).
   Changes: JSX instead of TSX. The shadcn Button and ScrollArea became a ds- pill and a plain
   horizontal scroller. Same props: Suggestions, Suggestion { suggestion, onClick(suggestion), children }.
   Added: Suggestion takes href (renders a link, for "Try this look" tool chips), icon and kind. */
import React from "react";
import { cn } from "@/shared/utils/cn";
import { Icon } from "../icons";

export const Suggestions = ({ className, children, ...props }) => (
  <div className="ds-suggest__scroll" {...props}>
    <div className={cn("ds-suggest__row", className)}>{children}</div>
  </div>
);

export const Suggestion = ({ suggestion, onClick, className, children, href, icon, kind = "prompt", ...props }) => {
  const cls = cn("ds-suggest", className);
  const body = (
    <>
      {icon && <Icon icon={icon} size={16} />}
      {children || suggestion}
    </>
  );
  if (href) {
    return <a className={cls} data-kind={kind} href={href} {...props}>{body}</a>;
  }
  return (
    <button type="button" className={cls} data-kind={kind} onClick={() => onClick?.(suggestion)} {...props}>
      {body}
    </button>
  );
};
