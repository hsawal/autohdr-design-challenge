const TITLE_TEXT_GRADIENT = "linear-gradient(152deg, rgba(172, 190, 193, 0.5) 28.52%, #fff 54.84%)";
const SYNC_LOOP_MS = 2e3;
function syncSplitTextGradient(container, gradient = TITLE_TEXT_GRADIENT) {
  const parts = container.querySelectorAll(".deep-txt-inner");
  if (!parts.length) return false;
  const width = container.clientWidth;
  const height = container.clientHeight;
  if (width <= 0 || height <= 0) return false;
  const origin = container.getBoundingClientRect();
  parts.forEach((part) => {
    const rect = part.getBoundingClientRect();
    const x = Math.round(rect.left - origin.left);
    const y = Math.round(rect.top - origin.top);
    part.style.backgroundImage = gradient;
    part.style.backgroundRepeat = "no-repeat";
    part.style.backgroundSize = `${width}px ${height}px`;
    part.style.backgroundPosition = `${-x}px ${-y}px`;
  });
  return true;
}
function bindSplitTextGradient(container, gradient = TITLE_TEXT_GRADIENT) {
  let frame = 0;
  let syncLoopFrame = 0;
  let syncLoopUntil = 0;
  let disposed = false;
  const apply = () => {
    if (!disposed) syncSplitTextGradient(container, gradient);
  };
  const scheduleApply = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(apply);
    });
  };
  const runSyncLoop = () => {
    syncLoopUntil = performance.now() + SYNC_LOOP_MS;
    if (syncLoopFrame) return;
    const tick = (now) => {
      if (disposed || now >= syncLoopUntil) {
        syncLoopFrame = 0;
        apply();
        return;
      }
      apply();
      syncLoopFrame = requestAnimationFrame(tick);
    };
    syncLoopFrame = requestAnimationFrame(tick);
  };
  apply();
  scheduleApply();
  const onTransitionStart = (event) => {
    if (event.propertyName === "transform") runSyncLoop();
  };
  const onTransitionEnd = (event) => {
    if (event.propertyName === "transform" || event.propertyName === "opacity") {
      scheduleApply();
    }
  };
  container.addEventListener("transitionstart", onTransitionStart);
  container.addEventListener("transitionend", onTransitionEnd);
  container.addEventListener("transitionrun", onTransitionStart);
  const resizeObserver = new ResizeObserver(scheduleApply);
  resizeObserver.observe(container);
  void document.fonts?.ready.then(() => {
    if (!disposed) scheduleApply();
  });
  return () => {
    disposed = true;
    cancelAnimationFrame(frame);
    cancelAnimationFrame(syncLoopFrame);
    container.removeEventListener("transitionstart", onTransitionStart);
    container.removeEventListener("transitionend", onTransitionEnd);
    container.removeEventListener("transitionrun", onTransitionStart);
    resizeObserver.disconnect();
  };
}
export {
  TITLE_TEXT_GRADIENT,
  bindSplitTextGradient,
  syncSplitTextGradient
};
