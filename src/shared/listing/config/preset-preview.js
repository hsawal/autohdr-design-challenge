function previewPath(url) {
  return url.split("?")[0].split("#")[0].toLowerCase();
}
function isVideoPresetPreview(url) {
  return /\.(mp4|webm|mov|m4v)$/.test(previewPath(url));
}
function isMotionPresetPreview(url) {
  return isVideoPresetPreview(url) || /\.gif$/.test(previewPath(url));
}
function presetPlaySrc(preset) {
  const output = preset.example_output_url;
  if (output && isMotionPresetPreview(output)) return output;
  const input = preset.example_input_url;
  if (input && isMotionPresetPreview(input)) return input;
  return void 0;
}
function presetStillSrc(preset) {
  const play = presetPlaySrc(preset);
  const output = preset.example_output_url ?? "";
  const input = preset.example_input_url ?? "";
  if (play && isVideoPresetPreview(play)) {
    return play === output ? input : output;
  }
  if (play) return "";
  return output || input;
}
export {
  isMotionPresetPreview,
  isVideoPresetPreview,
  presetPlaySrc,
  presetStillSrc
};
