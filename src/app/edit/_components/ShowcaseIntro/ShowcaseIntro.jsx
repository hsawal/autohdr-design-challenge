"use client";
import clsx from "clsx";
import { useRef } from "react";
import { ShowcaseVideo } from "@/app/edit/_components/ShowcaseVideo/ShowcaseVideo";
import { useVideoTier } from "@/app/edit/_hooks/useVideoTier";
import { useDeepText } from "@/shared/hooks/useDeepText";
import s from "./ShowcaseIntro.styles";
const HEADING_GRADIENT = `url("data:image/svg+xml;utf8,<svg viewBox='0 0 640 64' xmlns='http://www.w3.org/2000/svg' preserveAspectRatio='none'><rect x='0' y='0' height='100%' width='100%' fill='url(%23g)' opacity='1'/><defs><radialGradient id='g' gradientUnits='userSpaceOnUse' cx='0' cy='0' r='10' gradientTransform='matrix(5.1242 11.15 -77.419 8.1335 320 43.25)'><stop stop-color='rgba(255,255,255,1)' offset='0'/><stop stop-color='rgba(214,223,224,0.845)' offset='0.5'/><stop stop-color='rgba(172,190,193,0.69)' offset='1'/></radialGradient></defs></svg>")`;
const SUB_DELAY_S = 0.3;
const SUB_REVEAL_S = 0.3;
function ShowcaseIntro({
  heading,
  subheading1,
  subheading2,
  sources,
  poster,
  captions,
  className
}) {
  const copyRef = useRef(null);
  const headingRef = useRef(null);
  const subheading1Ref = useRef(null);
  const subheading2Ref = useRef(null);
  const tier = useVideoTier();
  const tierSources = tier && sources ? sources[tier] : [];
  useDeepText({
    el: headingRef,
    type: "words",
    unifiedGradient: true,
    gradientImage: HEADING_GRADIENT,
    innerTag: "div",
    innerClassName: "deep-txt-inner",
    staggerCoeff: 0.065,
    animationDelay: 0,
    customYTrigger: 1,
    customElTrigger: copyRef,
    forced: true,
    enableScrollTrigger: false
  });
  useDeepText({
    el: subheading1Ref,
    type: "lines",
    innerTag: "div",
    innerClassName: "deep-txt-inner",
    animationDelay: SUB_DELAY_S,
    customYTrigger: 1,
    customElTrigger: copyRef,
    forced: true,
    enableScrollTrigger: false
  });
  useDeepText({
    el: subheading2Ref,
    type: "lines",
    innerTag: "div",
    innerClassName: "deep-txt-inner",
    animationDelay: SUB_DELAY_S + SUB_REVEAL_S,
    customYTrigger: 1,
    customElTrigger: copyRef,
    forced: true,
    enableScrollTrigger: false
  });
  return <div className={clsx(s.module, className)}>
      <div ref={copyRef} className={s.copy}>
        <h2 ref={headingRef} className={s.heading} style={{ backgroundImage: HEADING_GRADIENT }}>
          {heading}
        </h2>
        <div className={s.subheadings}>
          <p ref={subheading1Ref} className={s.subheading}>
            {subheading1}
          </p>
          <p ref={subheading2Ref} className={s.subheading}>
            {subheading2}
          </p>
        </div>
      </div>
      <div className={s.video}>
        <ShowcaseVideo
    sources={tierSources}
    poster={poster}
    captions={captions}
    label={heading}
  />
      </div>
    </div>;
}
export {
  ShowcaseIntro
};
