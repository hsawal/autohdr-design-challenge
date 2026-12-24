"use client";
import Link from "@/link";
import { useState } from "react";
import { TraceBorder } from "@/shared/components/TraceBorder/TraceBorder";
import { AddModelIcon } from "@/shared/icons/AddModelIcon";
import s from "./CatalogBrowser.styles";
function CreatePresetCard({
  onSelect,
  compact = false
}) {
  const [hovered, setHovered] = useState(false);
  const props = {
    className: `${s.trainCard} ${compact ? s.createCompact : ""} relative overflow-hidden border-white/10 bg-mint/4 backdrop-blur-2xl before:u-border-gradient-[linear-gradient(135deg,transparent_20%,#30D4F1,transparent_80%)]`,
    onMouseEnter: () => setHovered(true),
    onMouseLeave: () => setHovered(false),
    onFocus: () => setHovered(true),
    onBlur: () => setHovered(false)
  };
  const children = <>
      <TraceBorder active={hovered} />
      <AddModelIcon />
      <span>Create your own</span>
    </>;
  return onSelect ? <button type="button" {...props} onClick={onSelect}>
      {children}
    </button> : <Link
    {...props}
  >
      {children}
    </Link>;
}
export {
  CreatePresetCard
};
