import React, { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { cn } from "@/shared/utils/cn";
import { Icon, ToolGlyph, TOOL_GLYPHS } from "./icons";
import { toRatio, useNativeAspect } from "./useNativeAspect";
import { SplitWipe, useSplitWipe } from "./SplitWipe";

const reduceMotion = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

// Media at its own aspect ratio (3:2 until the asset reports its size), 20 radius, shown whole
// (object-fit contain on black). Caption and credit sit below the media, never over it.
// Pass `before` for a before and after that follows the pointer (drag or tap on touch). Pass `aspect` only to override. Video plays muted and loops with a visible sound toggle.
// With reduced motion it stays on the poster.
export function MediaCard({ src, before, poster, video, alt = "", aspect, tool, shotBy, toolBy, badge, href, linkLabel, className, style }) {
  const ref = useRef(null);
  const [muted, setMuted] = useState(true);
  useEffect(() => {
    if (ref.current) ref.current.muted = muted;
  }, [muted]);
  const native = useNativeAspect(video ? video : src, { video: Boolean(video) });
  const split = useSplitWipe(); // before and after follows the pointer when a before image is given
  const ratio = toRatio(aspect) ?? native;
  const credit = [shotBy && `Shot by ${shotBy}`, toolBy && `Tool by ${toolBy}`].filter(Boolean).join(" · ");

  return (
    <figure className={cn("ds-media", className)} style={style}>
      <div ref={before && !video ? split.ref : undefined} className="ds-media__frame" style={{ aspectRatio: ratio }} {...(before && !video ? split.handlers : null)}>
        {video ? (
          <video ref={ref} className="ds-media__asset" src={video} poster={poster} muted loop playsInline autoPlay={!reduceMotion()} preload="metadata" aria-label={alt} />
        ) : before ? (
          <SplitWipe interactive={false} className="ds-media__asset" before={before} after={src} alt={alt} ratio={ratio} fit="contain" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
        ) : (
          <img className="ds-media__asset" src={src} alt={alt} loading="lazy" draggable="false" />
        )}
        {href && <a className="ds-media__link" href={href} aria-label={linkLabel ?? alt ?? "Open"} />}
        {video && (
          <button type="button" className="ds-media__sound ds-glass" aria-pressed={!muted} aria-label={muted ? "Turn sound on" : "Turn sound off"} onClick={() => setMuted((m) => !m)}>
            <Icon icon={muted ? VolumeX : Volume2} size={18} />
          </button>
        )}
      </div>
      {(tool || credit || badge) && (
        <figcaption className="ds-media__cap">
          <span className="ds-media__row">
            {badge}
            {tool && (
              <span className="ds-toolchip ds-glass">
                <ToolGlyph type={tool.type} />
                {tool.name ?? TOOL_GLYPHS[tool.type]?.label}
              </span>
            )}
          </span>
          {credit && <span className="ds-media__credit">{credit}</span>}
        </figcaption>
      )}
    </figure>
  );
}
