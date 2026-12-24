// Adapted from AutoHDR shared/feed/components/FeedDropdown.tsx for the offline design kit.
import { useCallback, useId, useRef, useState } from "react";
import { Button } from "@/shared/components/Button";
import { ChevronRightIcon } from "@/shared/icons/ChevronRightIcon";
import { ModelVariantMenu } from "@/shared/listing/components/ModelVariantMenu";
function FeedDropdown({ options, value, onChange, ariaLabel, className }) {
  const [open, setOpen] = useState(false);
  const anchorRef = useRef(null);
  const menuId = useId();
  const close = useCallback(() => setOpen(false), []);
  const selectedIndex = Math.max(
    0,
    options.findIndex((option) => option.value === value),
  );
  return (
    <div className={className}>
      <Button
        ref={anchorRef}
        type="button"
        variant="outline"
        size="sm"
        aria-label={`${ariaLabel}: ${options[selectedIndex].label}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? menuId : void 0}
        className="h-auto gap-3 rounded-full px-5 py-2.5 font-normal focus-visible:ring-1 focus-visible:ring-mint/60"
        onClick={() => setOpen((current) => !current)}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            setOpen(true);
          }
        }}
      >
        <span>{options[selectedIndex].label}</span>
        <ChevronRightIcon
          className={`shrink-0 transition-transform duration-200 motion-reduce:transition-none ${open ? "rotate-90" : ""}`}
        />
      </Button>
      <ModelVariantMenu
        id={menuId}
        anchorRef={anchorRef}
        open={open}
        onClose={close}
        options={options.map((option) => option.label)}
        selectedIndex={selectedIndex}
        onSelect={(index) => onChange(options[index].value)}
        heading={null}
        align="end"
        ariaLabel={ariaLabel}
        focusOnOpen
        maxHeight={320}
      />
    </div>
  );
}
export { FeedDropdown };
