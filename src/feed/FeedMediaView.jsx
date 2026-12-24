// Adapted from AutoHDR shared/feed/components/FeedMediaView.tsx for the offline design kit.
import { useEffect, useRef, useState } from "react";
import { Button } from "@/shared/components/Button";
import { ComparisonCard } from "@/shared/components/ComparisonCard/ComparisonCard";
import { GlassTabs } from "@/shared/components/GlassTabs";
import { Modal } from "@/shared/components/Modal";
import s from "./OutputFeed.styles";
const MODES = [
  { value: "edited", label: "Edited" },
  { value: "side", label: "Side by side" },
  { value: "slider", label: "Slider" },
  { value: "toggle", label: "Before / after" },
];
function FeedMediaView({ media, active, controls = true }) {
  const [mode, setMode] = useState(media.type === "photo-preset" ? "side" : "edited");
  const [before, setBefore] = useState(false);
  if (media.other) {
    const output = media.other;
    return (
      <div className="kit-feed-output">
        <h2>{media.assetName}</h2>
        {output.kind === "audio" ? (
          <audio controls preload="metadata" src={active ? output.src : void 0} />
        ) : (
          <pre>
            {typeof output.text === "string"
              ? output.text
              : JSON.stringify(output.value ?? output.alt ?? output.name, null, 2)}
          </pre>
        )}
      </div>
    );
  }
  if (media.video) return <FeedClip media={media} active={active} />;
  const input = media.inputs[0];
  return (
    <div className={s.photoView}>
      {input && controls && (
        <GlassTabs
          options={MODES}
          value={mode}
          onChange={(value) => setMode(value)}
          className={s.compareTabs}
          itemClassName="px-3! py-2! text-xs!"
        />
      )}
      <div className={`${s.photoCanvas} ${mode === "side" && input ? s.sideBySide : ""}`}>
        {mode === "slider" && input ? (
          <div className={s.slider}>
            <ComparisonCard
              before={input.src}
              after={media.src}
              variant="gallery"
              ariaLabel={`${media.assetName} before and after`}
            />
          </div>
        ) : mode === "side" && input ? (
          <>
            <figure>
              <Photo src={input.src} alt="Original input" />
              <figcaption>Input</figcaption>
            </figure>
            <figure>
              <Photo src={media.src} alt={media.assetName} />
              <figcaption>Output</figcaption>
            </figure>
          </>
        ) : (
          <figure>
            <Photo
              src={mode === "toggle" && before && input ? input.src : media.src}
              alt={mode === "toggle" && before ? "Original input" : media.assetName}
            />
            {mode === "toggle" && input && (
              <Button
                variant="glass"
                size="sm"
                className={s.beforeToggle}
                onClick={() => setBefore(!before)}
              >
                {before ? "Show edited" : "Show original"}
              </Button>
            )}
          </figure>
        )}
      </div>
    </div>
  );
}
function Photo({ src, alt }) {
  const [zoom, setZoom] = useState(0);
  return (
    <>
      <button
        type="button"
        className="kit-feed-photo"
        aria-label={"Zoom " + alt}
        onClick={() => setZoom(1)}
      >
        <img src={src} alt={alt} />
      </button>
      {zoom > 0 && (
        <Modal
          open
          onClose={() => setZoom(0)}
          bare
          className={s.viewerDialog}
          contentClassName="kit-feed-zoom"
        >
          <div className="kit-feed-zoom-tools">
            <Button
              variant="glass"
              size="sm"
              disabled={zoom <= 1}
              onClick={() => setZoom(Math.max(1, zoom - 0.5))}
              aria-label="Zoom out"
            >
              −
            </Button>
            <span>{Math.round(zoom * 100)}%</span>
            <Button
              variant="glass"
              size="sm"
              disabled={zoom >= 4}
              onClick={() => setZoom(Math.min(4, zoom + 0.5))}
              aria-label="Zoom in"
            >
              +
            </Button>
            <Button variant="glass" size="sm" onClick={() => setZoom(0)} aria-label="Close photo">
              ×
            </Button>
          </div>
          <div className="kit-feed-zoom-viewport" onDoubleClick={() => setZoom(zoom === 1 ? 2 : 1)}>
            <img
              src={src}
              alt={alt}
              style={{ width: zoom * 100 + "%", height: zoom * 100 + "%" }}
            />
          </div>
        </Modal>
      )}
    </>
  );
}
const timeLabel = (seconds) =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
function FeedClip({ media, active }) {
  const video = useRef(null);
  const inputVideo = useRef(null);
  const sourceStrip = useRef(null);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [paused, setPaused] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [muted, setMuted] = useState(true);
  const [seeking, setSeeking] = useState(false);
  const [selectedInput, setSelectedInput] = useState(0);
  const cuts = media.timeline;
  const currentCut =
    cuts?.length && time >= duration && duration > 0
      ? cuts.at(-1)
      : cuts?.find((cue) => cue.startSeconds <= time && time < cue.endSeconds);
  const cueIndex = currentCut
    ? media.inputs.findIndex((input2) => input2.sourceIndex === currentCut.inputIndex)
    : media.inputs.findLastIndex(
        (input2) => input2.startSeconds !== void 0 && input2.startSeconds <= time,
      );
  const activeInput = cueIndex < 0 ? selectedInput : cueIndex;
  const input = media.inputs[activeInput];
  useEffect(() => {
    const strip = sourceStrip.current;
    const selected = strip?.querySelector('[aria-pressed="true"]');
    if (strip && selected)
      strip.scrollTo({
        left:
          selected.offsetLeft - strip.offsetLeft - (strip.clientWidth - selected.clientWidth) / 2,
        behavior: "auto",
      });
  }, [activeInput]);
  useEffect(() => {
    const element = video.current;
    if (!element) return;
    const sourceVideo = inputVideo.current;
    const sync = () => {
      if (!active || paused || document.hidden) {
        element.pause();
        sourceVideo?.pause();
      } else {
        void element.play().catch(() => {
          if (
            element.isConnected &&
            element.paused &&
            !document.hidden &&
            element.hasAttribute("src")
          )
            setPaused(true);
        });
        void sourceVideo?.play().catch(() => {});
      }
    };
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => {
      element.pause();
      sourceVideo?.pause();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [active, paused, input?.video, input?.video ? input.src : ""]);
  useEffect(() => {
    const player = video.current;
    if (!player || !active || seeking) return;
    let request;
    const refresh = () => {
      const t = player.ended ? player.duration : player.currentTime;
      if (!Number.isFinite(t)) return;
      setTime(t);
      const original = inputVideo.current;
      if (original && original.duration > 0 && player.duration > 0) {
        const originalTime = (t / player.duration) * original.duration;
        if (Math.abs(original.currentTime - originalTime) > 0.09)
          original.currentTime = originalTime;
      }
    };
    const events = ["loadedmetadata", "seeking", "seeked", "ended", "timeupdate"];
    events.forEach((event) => player.addEventListener(event, refresh));
    if (player.requestVideoFrameCallback) {
      const step = () => {
        refresh();
        request = player.requestVideoFrameCallback(step);
      };
      request = player.requestVideoFrameCallback(step);
    }
    return () => {
      if (request != null) player.cancelVideoFrameCallback(request);
      events.forEach((event) => player.removeEventListener(event, refresh));
    };
  }, [active, seeking]);
  const seek = (value) => {
    setTime(value);
    if (video.current) video.current.currentTime = value;
    if (inputVideo.current?.duration && duration)
      inputVideo.current.currentTime = (value / duration) * inputVideo.current.duration;
  };
  return (
    <div className={s.clip}>
      <div className={`${s.clipPanels} ${input ? "" : s.outputOnly}`}>
        {input && (
          <figure className={s.inputPanel}>
            {input.video ? (
              <video
                ref={inputVideo}
                src={active ? input.src : void 0}
                poster={input.poster}
                muted
                playsInline
                loop
                preload="none"
              />
            ) : (
              <img src={input.src} alt={input.label} />
            )}
            <figcaption>
              Input{" "}
              <span>
                {activeInput + 1} / {media.inputs.length}
              </span>
            </figcaption>
          </figure>
        )}
        <figure className={s.outputPanel}>
          <video
            ref={video}
            src={active ? media.video : void 0}
            poster={media.poster ?? media.src}
            playsInline
            muted={muted}
            loop
            preload="metadata"
            onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)}
            onPlay={() => setPaused(false)}
          />
          <figcaption>Output</figcaption>
          <div className={s.playbackButtons}>
            <Button
              variant="glass"
              size="icon"
              aria-label={paused ? "Play video" : "Pause video"}
              onClick={() => {
                if (paused) {
                  void video.current?.play().catch(() => {});
                  setPaused(false);
                } else {
                  video.current?.pause();
                  setPaused(true);
                }
              }}
            >
              {paused ? "▶" : "Ⅱ"}
            </Button>
            <Button
              variant="glass"
              size="icon"
              aria-label={muted ? "Unmute video" : "Mute video"}
              onClick={() => setMuted(!muted)}
            >
              {muted ? <MuteIcon /> : <SoundIcon />}
            </Button>
          </div>
        </figure>
      </div>
      <div className={s.timeline}>
        {media.inputs.length > 1 && (
          <section ref={sourceStrip} className={s.inputStrip} aria-label="Source photos">
            {media.inputs.map((photo, index) => (
              <button
                type="button"
                key={photo.src + "-" + index}
                className={index === activeInput ? s.inputActive : ""}
                aria-label={`View input ${index + 1}`}
                aria-pressed={index === activeInput}
                onClick={() => {
                  setSelectedInput(index);
                  if (photo.startSeconds !== void 0) seek(photo.startSeconds);
                }}
              >
                <img src={photo.poster ?? photo.src} alt={photo.label} loading="lazy" />
              </button>
            ))}
          </section>
        )}
        <div className={s.seekTrack}>
          {seeking && (
            <div
              className={s.seekPreview}
              style={{ left: `${duration ? (time / duration) * 100 : 0}%` }}
            >
              <img
                src={input?.poster ?? (input?.video ? media.src : input?.src) ?? media.src}
                alt="Seek preview"
              />
              <span>{timeLabel(time)}</span>
            </div>
          )}
          <input
            type="range"
            min={0}
            max={duration || 1}
            step={0.05}
            value={time}
            aria-label="Seek video"
            style={{
              background: `linear-gradient(to right, #63e5d4 ${duration ? (time / duration) * 100 : 0}%, #ffffff40 0%)`,
            }}
            onPointerDown={() => setSeeking(true)}
            onPointerUp={() => setSeeking(false)}
            onPointerCancel={() => setSeeking(false)}
            onBlur={() => setSeeking(false)}
            onChange={(event) => seek(Number(event.target.value))}
          />
        </div>
        <div className={s.timeLabels}>
          <span>{timeLabel(time)}</span>
          <span>{timeLabel(duration)}</span>
        </div>
      </div>
    </div>
  );
}
function MuteIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M11 4 6 8H3v8h3l5 4V4Zm5 5 5 6m0-6-5 6" />
    </svg>
  );
}
function SoundIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M11 4 6 8H3v8h3l5 4V4Zm4 4a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14" />
    </svg>
  );
}
export { FeedMediaView };
