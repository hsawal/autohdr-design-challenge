import React from "react";
import "./badges.css";
import { BadgeArt, TINT, ART } from "./art";
import { BADGES, BADGE_BY_ID, shapeOf, tintOf } from "./defs";

// A badge by id at a tier (0 based). locked greys it out. Used by profiles, the Gallery, Leaderboard cards,
// comments, post credits, the earn toast and the design system page.
export function Badge({ id, tier = 0, locked = false, size = 64, title, className }) {
  const b = BADGE_BY_ID[id];
  if (!b) return null;
  return <BadgeArt id={id} shape={shapeOf(b)} tint={tintOf(b, tier)} locked={locked} size={size} title={title} className={className} />;
}

export { BadgeArt, TINT, ART, BADGES, BADGE_BY_ID, shapeOf, tintOf };
