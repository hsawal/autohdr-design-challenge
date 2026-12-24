import React, { forwardRef, useId } from "react";
import { cn } from "@/shared/utils/cn";
import { MentionEditor } from "./MentionEditor";
import { pad2 } from "./UploadSlot";

// Text input in the slot shell. Typing @ inserts a pill that points to an upload slot.
// Single line: Enter does nothing. Backspace removes a whole pill. See MentionEditor for the value shape.
export const MentionField = forwardRef(function MentionField(
  { slots, defaultValue, onChange, onPointSlot, label, index, placeholder = "Describe the move. Type @ to add a photo.", className },
  ref
) {
  const id = useId();
  return (
    <div className={cn("ds-field ds-mention", className)}>
      <div className="ds-field__head">
        {index != null && <span className="ds-field__num ds-mono">{pad2(index)}</span>}
        <span id={`${id}-label`}>{label}</span>
      </div>
      <MentionEditor
        ref={ref}
        slots={slots}
        defaultValue={defaultValue}
        onChange={onChange}
        onPointSlot={onPointSlot}
        placeholder={placeholder}
        ariaLabelledBy={`${id}-label`}
      />
    </div>
  );
});
