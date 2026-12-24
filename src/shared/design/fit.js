// How a thumbnail fills its frame. Within about 20% of the frame's ratio: cover, centered, no bars.
// Further off (a portrait photo or a 9:16 video in a 3:2 frame): contain, uncropped, over a blurred,
// darkened copy of the same image. Unknown ratio (still loading): cover.
// Full-view surfaces (feed post, post page, tool result, lightbox) do not use this; they stay native.
export const FIT_TOLERANCE = 0.2;
export function fitFor(assetRatio, frameRatio) {
  if (!(assetRatio > 0) || !(frameRatio > 0)) return "cover";
  return Math.abs(assetRatio / frameRatio - 1) <= FIT_TOLERANCE ? "cover" : "contain";
}
// Two images compared by a divider must share one fit. Different ratios: cover both.
export function pairFit(afterRatio, beforeRatio, frameRatio) {
  if (afterRatio > 0 && beforeRatio > 0 && Math.abs(afterRatio / beforeRatio - 1) > 0.02) return "cover";
  return fitFor(afterRatio, frameRatio);
}
export const ratioOf = (el) => {
  if (!el) return 0;
  const w = el.naturalWidth || el.videoWidth, h = el.naturalHeight || el.videoHeight;
  return w && h ? w / h : 0;
};
