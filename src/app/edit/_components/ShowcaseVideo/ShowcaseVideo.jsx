"use client";
import clsx from "clsx";
import { useCallback, useEffect, useRef, useState } from "react";
import { PlayIcon } from "./PlayIcon";
import s from "./ShowcaseVideo.styles";
const CORNER_FRAME = "./assets/images/edit/showcase/corner-frame.svg";
const ENTER_TOTAL_MS = 380 + 180 + 420 + 1e3;
const DEFAULT_VOLUME = 0.75;
function ShowcaseVideo({
  sources,
  poster,
  captions,
  label,
  className
}) {
  const videoRef = useRef(null);
  const [hasStarted, setHasStarted] = useState(false);
  const hasVideo = sources.length > 0;
  const [entered, setEntered] = useState(false);
  useEffect(() => {
    let second = 0;
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => setEntered(true));
    });
    return () => {
      cancelAnimationFrame(first);
      cancelAnimationFrame(second);
    };
  }, []);
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(true), ENTER_TOTAL_MS);
    return () => clearTimeout(timer);
  }, []);
  const start = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = false;
    video.volume = DEFAULT_VOLUME;
    setHasStarted(true);
    video.play().catch(() => setHasStarted(false));
  }, []);
  return (
    // .module reserves the final footprint so the layout never moves; .grow is
    // the box that actually animates, centred inside it.
    <div className={clsx(s.module, className)}>
      <div
      className={s.grow}
      data-entered={entered || void 0}
      data-settled={settled || void 0}
    >
        {
      /* Sits outside the surface and slightly proud of it: the stroke is
         drawn half a pixel beyond the SVG's own box, which is what the
         design's -0.25%/-0.12% inset accounts for. */
    }
        <img className={s.frame} src={CORNER_FRAME} alt="" aria-hidden="true" />

        <div className={s.surface}>
          {
      /* biome-ignore lint/a11y/useMediaCaption: captions are rendered when a track is supplied; none exists for this video yet */
    }
          <video
      ref={videoRef}
      className={s.video}
      poster={poster}
      preload="none"
      playsInline
      disablePictureInPicture
      controlsList="nodownload noplaybackrate"
      controls={hasStarted}
      aria-label={label}
      onPlay={() => setHasStarted(true)}
    >
            {
      /* Empty while the tier is still resolving, and for the whole life
         of a poster-only showcase. The play button stays inert for
         ENTER_TOTAL_MS, far longer than the tier takes, and is not
         rendered at all without sources — so it is never clickable
         before a source is in place. */
    }
            {sources.map((source) => <source key={source.src} src={source.src} type={source.type} />)}
            {captions && <track kind="captions" src={captions} default />}
          </video>

          {!hasStarted && hasVideo && <>
              <div className={s.scrim} />
              <div className={s.playSlot}>
                <button type="button" className={s.play} onClick={start} aria-label="Play video">
                  <PlayIcon className={s.playIcon} />
                </button>
              </div>
            </>}
        </div>
      </div>
    </div>
  );
}
export {
  ShowcaseVideo
};
