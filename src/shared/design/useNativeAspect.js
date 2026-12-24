import { useEffect, useState } from "react";

// Media keeps its own aspect ratio. Photographers shoot 3:2 and 16:9, so 3:2 is the fallback
// until the asset reports its size. Never force a portrait crop. Pass a video url or an image url.
export const FALLBACK_RATIO = 3 / 2;
const cache = new Map();

export function toRatio(value) {
  if (typeof value === "number") return value;
  const m = /^\s*([\d.]+)\s*[/:]\s*([\d.]+)\s*$/.exec(value ?? "");
  return m ? Number(m[1]) / Number(m[2]) : null;
}

export function useNativeAspect(src, { video = false, fallback = FALLBACK_RATIO } = {}) {
  const [ratio, setRatio] = useState(() => cache.get(src) ?? null);
  useEffect(() => {
    if (!src) return;
    if (cache.has(src)) return setRatio(cache.get(src));
    let live = true;
    const done = (w, h) => {
      if (!w || !h) return;
      cache.set(src, w / h);
      if (live) setRatio(w / h);
    };
    if (video) {
      const v = document.createElement("video");
      v.preload = "metadata";
      v.onloadedmetadata = () => done(v.videoWidth, v.videoHeight);
      v.src = src;
      return () => { live = false; v.removeAttribute("src"); };
    }
    const img = new Image();
    img.onload = () => done(img.naturalWidth, img.naturalHeight);
    img.src = src;
    return () => { live = false; };
  }, [src, video]);
  return ratio ?? fallback;
}
