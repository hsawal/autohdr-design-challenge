"use client";
import { useCallback, useId, useRef, useState } from "react";
import { Button } from "@/shared/components/Button";
import { ChevronRightIcon } from "@/shared/icons/ChevronRightIcon";
import { ModelVariantMenu } from "@/shared/listing/components/ModelVariantMenu";
import {
  CATALOG_SORT_OPTIONS
} from "../config/catalog-sort";
const SORT_MENU_MAX_HEIGHT = 360;
function CatalogSort({
  value,
  onChange,
  className
}) {
  const [open, setOpen] = useState(false);
  const anchorRef = useRef(null);
  const menuId = useId();
  const close = useCallback(() => setOpen(false), []);
  const selectedIndex = CATALOG_SORT_OPTIONS.findIndex(
    (option) => option.value === value
  );
  const label = CATALOG_SORT_OPTIONS[selectedIndex].label;
  return <div className={className}>
      <Button
    ref={anchorRef}
    type="button"
    variant="outline"
    size="sm"
    aria-label={`Sort: ${label}`}
    aria-haspopup="listbox"
    aria-expanded={open}
    aria-controls={open ? menuId : void 0}
    title={value === "trending" ? "Recent activity ranking is not available yet." : void 0}
    className="h-auto gap-3 rounded-full px-5 py-2.5 font-normal focus-visible:ring-1 focus-visible:ring-mint/60"
    onClick={() => setOpen((value2) => !value2)}
    onKeyDown={(event) => {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        setOpen(true);
      }
    }}
  >
        <span>{label}</span>
        <ChevronRightIcon
    className={`shrink-0 transition-transform duration-200 motion-reduce:transition-none ${open ? "rotate-90" : ""}`}
  />
      </Button>
      <ModelVariantMenu
    id={menuId}
    anchorRef={anchorRef}
    open={open}
    onClose={close}
    options={CATALOG_SORT_OPTIONS.map((option) => option.label)}
    selectedIndex={selectedIndex}
    onSelect={(index) => onChange(CATALOG_SORT_OPTIONS[index].value)}
    heading={null}
    align="end"
    ariaLabel="Sort models and presets"
    focusOnOpen
    maxHeight={SORT_MENU_MAX_HEIGHT}
  />
    </div>;
}
export {
  CatalogSort
};
