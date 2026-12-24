let audiblePreview = null;
let playbackRequest = 0;
const pausedBySwitch = /* @__PURE__ */ new WeakSet();
function autoplayPreview(video) {
  if (!pausedBySwitch.has(video)) void video.play().catch(() => {
  });
}
function mutePreviewAudio(video) {
  video.muted = true;
  if (audiblePreview === video) {
    audiblePreview = null;
    playbackRequest += 1;
  }
}
function togglePreviewAudio(video) {
  if (!video.muted) {
    mutePreviewAudio(video);
    return;
  }
  if (audiblePreview && audiblePreview !== video) {
    const previous = audiblePreview;
    pausedBySwitch.add(previous);
    mutePreviewAudio(previous);
    previous.pause();
  }
  pausedBySwitch.delete(video);
  audiblePreview = video;
  const request = ++playbackRequest;
  video.muted = false;
  if (video.volume === 0) video.volume = 1;
  const failed = () => {
    if (audiblePreview === video && playbackRequest === request) {
      mutePreviewAudio(video);
    }
  };
  try {
    void video.play()?.catch(failed);
  } catch {
    failed();
  }
}
export {
  autoplayPreview,
  mutePreviewAudio,
  togglePreviewAudio
};
