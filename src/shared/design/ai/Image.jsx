/* Ported from Vercel AI Elements (https://github.com/vercel/ai-elements), image.tsx.
   Copyright 2023 Vercel, Inc. Licensed under the Apache License, Version 2.0 (see ./LICENSE).
   Changes: JSX instead of TSX. The AI SDK GeneratedImage type is gone. base64 and mediaType still work
   (a data URL), and src is new. A `before` image turns the result into our before and after hover
   (BeforeAfterHover). The frame uses the photo's own ratio (3:2 until it loads), shown whole on black, radius 20. */
import React from "react";
import { cn } from "@/shared/utils/cn";
import { BeforeAfterHover } from "@/shared/components/BeforeAfterHover";
import { toRatio, useNativeAspect } from "../useNativeAspect";

export const Image = ({ base64, uint8Array, mediaType = "image/jpeg", src, before, alt = "", aspect, className, ...props }) => {
  const native = useNativeAspect(src ?? (base64 ? `data:${mediaType};base64,${base64}` : undefined));
  const ratio = toRatio(aspect) ?? native;
  const url = src ?? (base64 ? `data:${mediaType};base64,${base64}` : undefined);
  if (before) {
    return (
      <div className={cn("ds-ai-image", className)} style={{ aspectRatio: ratio }}>
        <BeforeAfterHover editImage={url} rawImage={before} alt={alt} unoptimized imageClassName="object-contain bg-black" className="ds-ai-image__ba" />
      </div>
    );
  }
  return (
    <div className={cn("ds-ai-image", className)} style={{ aspectRatio: ratio }}>
      <img {...props} src={url} alt={alt} draggable="false" />
    </div>
  );
};
