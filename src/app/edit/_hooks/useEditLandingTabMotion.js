import { animate, useReducedMotion } from "framer-motion";
import { useEffect, useRef } from "react";
const MOBILE_TABS_QUERY = "(max-width: 767px)";
const TAB_SCROLL_TRANSITION = {
  type: "spring",
  bounce: 0.3,
  duration: 0.6
};
function useEditLandingTabMotion(navigationRef, selectedIndex, tabsVisible = true) {
  const previousIndex = useRef(null);
  const reducedMotion = useReducedMotion();
  useEffect(() => {
    if (!tabsVisible) return;
    const navigation = navigationRef.current;
    const strip = navigation?.querySelector("ul");
    const button = navigation?.querySelectorAll("button")[selectedIndex];
    if (!navigation || !strip || !button) return;
    const changed = previousIndex.current !== null && previousIndex.current !== selectedIndex;
    previousIndex.current = selectedIndex;
    let stopAnimation;
    let width = navigation.clientWidth;
    const stop = () => stopAnimation?.();
    const centerSelected = (smooth) => {
      stop();
      const tab = button.getBoundingClientRect();
      const viewport = strip.getBoundingClientRect();
      const target = Math.max(
        0,
        Math.min(
          strip.scrollWidth - strip.clientWidth,
          strip.scrollLeft + (tab.left + tab.right - viewport.left - viewport.right) / 2
        )
      );
      if (smooth && !reducedMotion) {
        const animation = animate(strip.scrollLeft, target, {
          ...TAB_SCROLL_TRANSITION,
          onUpdate: (left) => {
            strip.scrollLeft = left;
          }
        });
        stopAnimation = () => animation.stop();
      } else {
        strip.scrollTo({ left: target, behavior: "instant" });
      }
    };
    centerSelected(changed && window.matchMedia(MOBILE_TABS_QUERY).matches);
    const observer = new ResizeObserver(() => {
      if (navigation.clientWidth === width) return;
      width = navigation.clientWidth;
      centerSelected(false);
    });
    observer.observe(navigation);
    strip.addEventListener("pointerdown", stop, { passive: true });
    strip.addEventListener("wheel", stop, { passive: true });
    return () => {
      stop();
      observer.disconnect();
      strip.removeEventListener("pointerdown", stop);
      strip.removeEventListener("wheel", stop);
    };
  }, [navigationRef, reducedMotion, selectedIndex, tabsVisible]);
}
export {
  useEditLandingTabMotion
};
