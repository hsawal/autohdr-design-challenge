import React from "react";
import { Coins } from "lucide-react";
import { DsButton } from "./Button";
import { Icon } from "./icons";

// The one primary button, with the credit cost inside it in mono tabular numbers.
// cost 0 reads "Free". Leave cost undefined to hide it.
export const GenerateButton = React.forwardRef(function GenerateButton(
  { cost, busy, label = "Generate", busyLabel = "Generating", disabled, className, ...props },
  ref
) {
  const text = busy ? busyLabel : label;
  const hasCost = cost !== undefined && cost !== null;
  return (
    <DsButton
      ref={ref}
      variant="primary"
      busy={busy}
      disabled={disabled}
      className={className}
      aria-label={hasCost ? `${text}, ${cost === 0 ? "free" : `${cost} credits`}` : undefined}
      {...props}
    >
      <span>{text}</span>
      {hasCost && (
        <span className="ds-cost ds-mono" aria-hidden="true">
          {cost === 0 ? "Free" : (<><Icon icon={Coins} size={16} /><span className="ds-cost__num">{cost}</span></>)}
        </span>
      )}
    </DsButton>
  );
});
