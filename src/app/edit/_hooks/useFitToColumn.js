import { useLayoutEffect } from "react";
const COMFORT = 0.97;
const MAX_PASSES = 4;
function useFitToColumn(ref, enabled = true) {
  useLayoutEffect(() => {
    const el = ref.current;
    const box = el?.parentElement;
    if (!el || !box) return;
    if (!enabled) {
      el.style.width = "";
      return;
    }
    const measure = () => {
      el.style.height = "auto";
      el.style.alignSelf = "flex-start";
      const size = { width: el.clientWidth, height: el.offsetHeight };
      el.style.height = "";
      el.style.alignSelf = "";
      return size;
    };
    const resize = () => {
      el.style.width = "";
      const available = box.clientHeight * COMFORT;
      if (available <= 0) return;
      for (let pass = 0; pass < MAX_PASSES; pass++) {
        const { width, height } = measure();
        if (!width || !height || height <= available) break;
        el.style.width = `${Math.floor(width * (available / height))}px`;
      }
    };
    resize();
    void document.fonts?.ready.then(resize);
    const observer = new ResizeObserver(resize);
    observer.observe(box);
    window.addEventListener("resize", resize);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, [ref, enabled]);
}
export {
  useFitToColumn
};
