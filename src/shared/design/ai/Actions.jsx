/* Ported from Vercel AI Elements (https://github.com/vercel/ai-elements), the actions row
   (MessageActions and MessageAction in message.tsx, earlier published as Actions and Action).
   Copyright 2023 Vercel, Inc. Licensed under the Apache License, Version 2.0 (see ./LICENSE).
   Changes: JSX instead of TSX. The shadcn Button and Radix Tooltip became ds- classes and a title
   attribute. Same props: Action { tooltip, label, ...button props }. Both names are exported.
   Added: ResultActions, the row under a result: Regenerate, Post to feed, Download and ResultFeedback. */
import React from "react";
import { Download, RefreshCw, Send } from "lucide-react";
import { cn } from "@/shared/utils/cn";
import { Icon } from "../icons";
import { ResultFeedback } from "../ResultFeedback";

export const MessageActions = ({ className, children, ...props }) => (
  <div className={cn("ds-actions", className)} role="toolbar" aria-label="Result actions" {...props}>{children}</div>
);

export const MessageAction = ({ tooltip, children, label, variant = "ghost", className, ...props }) => (
  <button type="button" className={cn("ds-action", className)} data-variant={variant} title={tooltip} {...props}>
    {children}
    <span className="ds-sr">{label || tooltip}</span>
  </button>
);

export const Actions = MessageActions;
export const Action = MessageAction;

// Regenerate, Post to feed, Download, thumbs. Every handler is optional and nothing is sent.
export function ResultActions({ feedback, onFeedback, counts, onRegenerate, onShare, onDownload, className }) {
  return (
    <div className={cn("ds-result-actions", className)}>
      <MessageActions>
        <MessageAction tooltip="Regenerate" label="Regenerate" onClick={onRegenerate}><Icon icon={RefreshCw} /></MessageAction>
        <MessageAction tooltip="Post to feed" label="Post to feed" onClick={onShare}><Icon icon={Send} /></MessageAction>
        <MessageAction tooltip="Download" label="Download" onClick={onDownload}><Icon icon={Download} /></MessageAction>
      </MessageActions>
      <ResultFeedback value={feedback} onChange={onFeedback} counts={counts} label="Good result?" />
    </div>
  );
}
