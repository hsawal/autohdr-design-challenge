import React from "react";
import { cn } from "@/shared/utils/cn";
import { buildToolHref } from "./deepLink";
import { ToolGlyph } from "./icons";

// "Made with <tool> · by <creator>". Carries the tool and the person through shares.
// The tool name links to the tool route. Pass href to override it, or from to add ?from=<postId>.
export function CreditChip({ tool, creator, from, href, className }) {
  const to = href ?? buildToolHref(tool, { from });
  return (
    <span className={cn("ds-credit ds-glass", className)}>
      <ToolGlyph type={tool.type} />
      <span className="ds-credit__text" title={`Made with ${tool.name}${creator ? ` · by ${creator}` : ""}`}>
        Made with <a className="ds-credit__tool" href={to}>{tool.name}</a>
        {creator && <> · by <span className="ds-credit__by">{creator}</span></>}
      </span>
    </span>
  );
}
