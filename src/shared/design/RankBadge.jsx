import React from "react";
import { Crown } from "lucide-react";
import { cn } from "@/shared/utils/cn";
import { Icon } from "./icons";

// Rank is light, not metal. No gold, silver or bronze.
//  #1        animated mint to blue gradient border plus sheen sweep
//  top 3     solid white outline (mint is only for #1 and for you)
//  top 10    white 40% outline
//  top 100   white 40% outline
export function rankTier(rank) {
  if (rank === 1) return "crown";
  if (rank <= 3) return "top3";
  if (rank <= 10) return "top10";
  if (rank <= 100) return "top100";
  return "none";
}

// display lets a caller animate the digits while the tier styling stays fixed to the real rank.
export function RankBadge({ rank, display, className }) {
  const tier = rankTier(rank);
  return (
    <span
      className={cn("ds-rank ds-mono", className)}
      data-tier={tier}
      role="img"
      aria-label={`Rank ${rank}`}
    >
      {tier === "crown" && <Icon icon={Crown} size={16} />}
      <span aria-hidden="true">#{display ?? rank}</span>
    </span>
  );
}
