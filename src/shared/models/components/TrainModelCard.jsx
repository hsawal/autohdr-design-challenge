import Link from "@/link";
import { useState } from "react";
import { TraceBorder } from "@/shared/components/TraceBorder/TraceBorder";
import { AddModelIcon } from "@/shared/icons/AddModelIcon";
import s from "./CatalogBrowser.styles";
function TrainModelCard() {
  const [hovered, setHovered] = useState(false);
  return <Link
    className={`${s.trainCard} relative overflow-hidden border-white/10 bg-mint/4 backdrop-blur-2xl before:u-border-gradient-[linear-gradient(135deg,transparent_20%,#30D4F1,transparent_80%)]`}
    onMouseEnter={() => setHovered(true)}
    onMouseLeave={() => setHovered(false)}
    onFocus={() => setHovered(true)}
    onBlur={() => setHovered(false)}
  >
      <TraceBorder active={hovered} />
      <AddModelIcon />
      <span>Train your own model</span>
    </Link>;
}
export {
  TrainModelCard
};
