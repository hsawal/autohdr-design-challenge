import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useLayoutEffect } from "react";
import { bindSplitTextGradient } from "./split-text-gradient";
gsap.registerPlugin(ScrollTrigger, SplitText);
function resolveElements(target) {
  if (!target) return [];
  if (typeof target === "string")
    return Array.from(document.querySelectorAll(target));
  const el = target.current;
  return el ? [el] : [];
}
function clamp01(value) {
  if (Number.isNaN(value)) return 0.75;
  return Math.min(1, Math.max(0, value));
}
function prepareNodeForSplit(node) {
  if (node.getAttribute("aria-label") && !node.querySelector(".deep-txt-init, .deep-txt-added")) {
    node.removeAttribute("aria-label");
  }
}
function useDeepText({
  el,
  type,
  initialClassName = "deep-txt-init",
  addedClassName = "deep-txt-added",
  innerTag,
  innerClassName,
  customYTrigger = 0.75,
  customElTrigger,
  forced = false,
  staggerCoeff = 0.05,
  animationDelay = 0,
  rerunKey = "",
  enableScrollTrigger = true,
  unifiedGradient = false,
  gradientImage
}) {
  useLayoutEffect(() => {
    if (typeof window === "undefined") return;
    let disposed = false;
    let cleanup;
    let retryFrame = 0;
    const mount = () => {
      cleanup?.();
      cleanup = void 0;
      const targets = resolveElements(el);
      if (!targets.length) return false;
      const splits = [];
      const delayedCalls = [];
      const triggers = [];
      const gradientCleanups = [];
      const unsubscribers = [];
      const wrapInner = (parts) => {
        if (!innerTag) return;
        for (const part of parts) {
          const el2 = part;
          const wrapper = document.createElement(innerTag);
          if (innerClassName) wrapper.className = innerClassName;
          while (el2.firstChild) wrapper.appendChild(el2.firstChild);
          el2.appendChild(wrapper);
        }
      };
      const doSplit = (node) => {
        node.style.visibility = "hidden";
        prepareNodeForSplit(node);
        const split = new SplitText(node, { type });
        const parts = split[type] ?? [];
        for (const part of parts) part.classList.add(initialClassName);
        wrapInner(parts);
        node.style.visibility = "visible";
        return { split, parts };
      };
      const addClassesStaggered = (parts) => {
        for (let i = 0; i < parts.length; i++) {
          const part = parts[i];
          const tween = gsap.delayedCall(
            animationDelay + i * staggerCoeff,
            () => {
              part.classList.add(addedClassName);
            }
          );
          delayedCalls.push(tween);
        }
      };
      for (const node of targets) {
        const splitInst = doSplit(node);
        splits.push(splitInst);
        if (unifiedGradient) {
          gradientCleanups.push(bindSplitTextGradient(node, gradientImage));
        }
        if (forced) {
          addClassesStaggered(splitInst.parts);
          continue;
        }
        if (!enableScrollTrigger) continue;
        const triggerEl = resolveElements(customElTrigger)[0] ?? node;
        const y = clamp01(customYTrigger);
        let hasAnimated = false;
        const playAnimation = () => {
          if (hasAnimated) return;
          hasAnimated = true;
          addClassesStaggered(splitInst.parts);
        };
        const isInViewport = () => {
          const rect = triggerEl.getBoundingClientRect();
          const threshold = window.innerHeight * y;
          return rect.top <= threshold && rect.bottom >= 0;
        };
        const maybePlay = (trigger2) => {
          if (hasAnimated) return;
          if (trigger2 && (trigger2.progress > 0 || trigger2.isActive)) {
            playAnimation();
            return;
          }
          if (isInViewport()) playAnimation();
        };
        const trigger = ScrollTrigger.create({
          trigger: triggerEl,
          start: `top ${Math.round(y * 100)}%`,
          once: true,
          onEnter: playAnimation,
          onUpdate: (self) => maybePlay(self),
          onRefresh: (self) => maybePlay(self)
        });
        triggers.push(trigger);
        requestAnimationFrame(() => {
          ScrollTrigger.refresh();
          maybePlay(trigger);
        });
        const handleFallbackCheck = () => maybePlay(trigger);
        window.addEventListener("scroll", handleFallbackCheck, {
          passive: true
        });
        window.addEventListener("resize", handleFallbackCheck);
        unsubscribers.push(() => {
          window.removeEventListener("scroll", handleFallbackCheck);
          window.removeEventListener("resize", handleFallbackCheck);
        });
      }
      cleanup = () => {
        for (const unbindGradient of gradientCleanups) unbindGradient();
        for (const trigger of triggers) trigger.kill();
        for (const tween of delayedCalls) tween.kill();
        for (const unsubscribe of unsubscribers) unsubscribe();
        for (const split of splits) split.split.revert();
      };
      return true;
    };
    const tryMount = () => {
      if (disposed) return;
      if (mount()) return;
      retryFrame = requestAnimationFrame(tryMount);
    };
    tryMount();
    return () => {
      disposed = true;
      cancelAnimationFrame(retryFrame);
      cleanup?.();
    };
  }, [rerunKey]);
}
export {
  useDeepText
};
