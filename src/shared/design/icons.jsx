import React from "react";
import { Aperture, SwatchBook, Film, Clapperboard } from "lucide-react";

// Lucide at 1.5 stroke. 20px in UI, 24px in navigation.
export function Icon({ icon: Glyph, size = 20, className, ...props }) {
  return <Glyph size={size} strokeWidth={1.5} aria-hidden="true" focusable="false" className={className} {...props} />;
}

// Tool type glyphs, used the same way everywhere.
export const TOOL_GLYPHS = {
  "photo-model": { icon: Aperture, label: "Photo model" },
  "photo-preset": { icon: SwatchBook, label: "Photo preset" },
  "video-template": { icon: Film, label: "Video template" },
  "video-preset": { icon: Clapperboard, label: "Video preset" },
};

export function ToolGlyph({ type, size = 16, ...props }) {
  const entry = TOOL_GLYPHS[type] ?? TOOL_GLYPHS[String(type).replace(/s$/, "")];
  return entry ? <Icon icon={entry.icon} size={size} {...props} /> : null;
}
