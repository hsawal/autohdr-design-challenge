"use client";
import Image from "@/image";
import { useEffect, useRef, useState } from "react";
import { GlassIconButton } from "@/shared/components/GlassIconButton";
import {
  MutedGlyph,
  SpeakerGlyph
} from "@/shared/listing/components/PropertyVideoCatalog/catalog-glyphs";
import {
  isMotionPresetPreview,
  isVideoPresetPreview
} from "@/shared/listing/config/preset-preview";
import { cn } from "@/shared/utils/cn";
import {
  autoplayPreview,
  mutePreviewAudio,
  togglePreviewAudio
} from "@/shared/utils/preview-audio";
function ModelCardImage({
  src,
  playSrc,
  hovered = false,
  autoPlayWhenVisible = false,
  showSoundControl = false,
  alt,
  className
}) {
  const videoRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const hoverPlayback = !autoPlayWhenVisible && hovered;
  const videoSrc = playSrc && isVideoPresetPreview(playSrc) && playSrc || (isVideoPresetPreview(src) ? src : void 0);
  const gifSrc = !videoSrc && playSrc && isMotionPresetPreview(playSrc) ? playSrc : void 0;
  const remote = src.startsWith("data:") || /^https?:\/\//.test(src);
  const poster = src && !isVideoPresetPreview(src) ? src : void 0;
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    let visible = false;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncPlayback = () => {
      const shouldPlay = !document.hidden && (autoPlayWhenVisible ? visible && (!reducedMotion.matches || !video.muted) : hoverPlayback);
      if (shouldPlay) autoplayPreview(video);
      else {
        mutePreviewAudio(video);
        video.pause();
        if (!autoPlayWhenVisible) video.currentTime = 0;
      }
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        syncPlayback();
      },
      { threshold: 0.2 }
    );
    if (autoPlayWhenVisible) observer.observe(video);
    document.addEventListener("visibilitychange", syncPlayback);
    reducedMotion.addEventListener("change", syncPlayback);
    syncPlayback();
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", syncPlayback);
      reducedMotion.removeEventListener("change", syncPlayback);
      mutePreviewAudio(video);
      video.pause();
    };
  }, [hoverPlayback, autoPlayWhenVisible, videoSrc]);
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    mutePreviewAudio(video);
  }, [showSoundControl, videoSrc]);
  if (videoSrc) {
    return <>
        <video
      ref={videoRef}
      src={videoSrc}
      poster={poster}
      muted={muted}
      loop
      playsInline
      preload="metadata"
      onPlaying={() => setPlaying(true)}
      onPause={() => setPlaying(false)}
      onEmptied={() => setPlaying(false)}
      onError={() => setPlaying(false)}
      onVolumeChange={(event) => setMuted(event.currentTarget.muted)}
      className={cn("absolute inset-0 size-full object-cover", className)}
    />
        {showSoundControl && <GlassIconButton
      data-slot="model-card-sound"
      active={!muted}
      className="absolute! top-2 right-2 z-20 rounded-full bg-black/45 text-white backdrop-blur-sm transition-opacity hover:bg-black/70 focus-visible:outline-2 focus-visible:outline-white [&_svg]:size-5"
      aria-label={`${muted ? "Unmute" : "Mute"} ${alt}`}
      aria-pressed={!muted}
      onPointerDown={(event) => event.stopPropagation()}
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        if (videoRef.current) togglePreviewAudio(videoRef.current);
      }}
    >
            {muted ? <MutedGlyph /> : <SpeakerGlyph />}
          </GlassIconButton>}
        {poster && !playing && <img
      src={poster}
      alt={alt}
      className={cn(
        "pointer-events-none absolute inset-0 size-full object-cover",
        className
      )}
    />}
      </>;
  }
  if (gifSrc || remote) {
    return <img
      src={gifSrc ?? src}
      alt={alt}
      className={cn("absolute inset-0 size-full object-cover", className)}
    />;
  }
  return <Image
    src={src}
    alt={alt}
    fill
    sizes="(max-width: 768px) 100vw, 315px"
    className={cn("object-cover", className)}
  />;
}
export {
  ModelCardImage
};
