// One line per tool for cards and the tool page: what the result looks like, then what to bring.
// 65 characters or fewer, one line on spec cards. Plain words, no em or en dashes.
// Written from catalog.json (summary, requirements, ports, inputMode) and display.json family labels.
// Video template photo counts come from the example shoot behind each template, rounded to a range.
export const toolBlurbs = {
  // Photo models
  "model-iris": "Our flagship HDR edit. Merges dark, middle and bright brackets.",
  "model-ember": "Golden skies and glowing pavement. Upload RAW brackets or JPEGs.",
  "model-ai-re-edit": "Changes a finished photo the way you describe. Upload an edit.",
  "model-luma": "Natural light, carefully refined. Upload RAW brackets or JPEGs.",
  "model-pure": "Luxurious light and honest color. Upload RAW brackets or JPEGs.",
  "model-folio": "Portfolio light with real depth. Upload RAW brackets or JPEGs.",
  "model-pulse": "Warm tones and moody depth. Upload RAW brackets or JPEGs.",
  "model-melt": "A base edit for Melt creator presets. Upload RAW brackets.",
  "model-true": "Clean, accurate color that looks like the room did.",
  "model-luxe": "Precise light, natural balance. Upload RAW brackets or JPEGs.",
  "model-editorial": "Magazine contrast that still looks real. Upload RAW brackets.",
  "model-kasl": "Natural light, color and contrast. Upload RAW brackets or JPEGs.",
  "model-fuse": "The deepest window pull, handheld to full flash. Upload brackets.",
  "model-brut": "A creator edit for interiors and exteriors. Upload RAW brackets.",
  "model-aura": "A handcrafted flash composite look. Upload RAW brackets or JPEGs.",
  "model-classic": "A natural, bright look for interiors. Upload RAW brackets.",
  "model-lisa": "Extra pop and deep window pulls. Upload RAW brackets or JPEGs.",
  "model-staging": "Furnishes an empty room. Upload a vacant interior.",
  "model-grass": "Turns patchy or dead lawns lush and green.",
  "model-de-clutter": "Clears junk and clutter from a finished photo.",
  "model-autoremove": "Erases signs, cars and objects so it looks untouched.",
  "model-re-paint": "Repaints walls to any HEX color. Upload a finished photo.",
  "model-twilight-purple": "Day to dusk with a purple sky. Upload a daytime exterior.",
  "model-twilight-pink": "Day to dusk with a pink sky. Upload a daytime exterior.",
  "model-twilight-golden": "Day to dusk with a golden sky. Upload a daytime exterior.",
  "kasl-balanced": "Balanced, true-to-life tones from your brackets.",
  "editorial-moody": "Deep shadows and magazine contrast. Upload RAW brackets.",

  // Photo presets
  "preset-pink-silk": "Hyper-real twilight. Upload a hero exterior or a sky view room.",
  "preset-skyfall": "Moody light with long window shadows. Upload a luxury room.",
  "preset-nantucket-summer-hosting": "Staged summer hosting look, airy light. Upload a furnished room.",
  "preset-golden-edge": "Golden hour warmth and soft edge light. Upload a sunlit exterior.",
  "preset-spectral-offset": "Monochrome architecture, red and cyan echoes. Upload a crisp one.",
  "preset-cloud-streak-architecture": "Streaking clouds over architecture. Upload a cloudy exterior.",
  "preset-noir-echo": "Black and white with exposure trails. Upload a bold luxury shot.",
  "preset-melt-descent": "Adds a woman walking downstairs. Upload a clear staircase.",
  "preset-melt-blue-hour": "Deep blue, long exposure twilight. Upload an open sky exterior.",
  "preset-melt-golden-hour": "Late day light, distant birds. Upload an open sky exterior.",
  "preset-melt-afternoon-rain": "A clearing sky with a faint rainbow. Upload a daytime exterior.",
  "preset-melt-natural-light-birds": "Clean daylight, distant birds. Upload an open sky exterior.",
  "preset-melt-construction": "Adds workers to a progress photo. Upload an active work area.",
  "preset-melt-learning": "Adds teachers and students. Upload a finished school interior.",
  "preset-melt-classic": "Adds a couple and a classic Mercedes. Upload the driveway.",
  "preset-melt-flex": "Parks luxury cars out front. Upload a home with its driveway.",
  "preset-stark-coastal-light": "Lights off, rays through the windows. Upload a sunlit room.",
  "preset-nantucket": "Coastal mist and golden summer light. Upload an edit or brackets.",
  "preset-flash-fire": "A fiery sunset sky and warm flash. Upload a room with sky views.",
  "preset-midnight-in-aspen": "A night look for mountain views. Upload big windows on peaks.",
  "example-12": "Close detail shots made from one photo. Upload a finished photo.",

  // Video presets
  "clip-lamborghini-arrival-v1": "A 6 shot supercar arrival. Bring living, aerial, drive and entry.",
  "clip-low-exterior-tilt-and-rush": "Tilts up low and rushes the home. Bring one low exterior.",
  "clip-pool-pullback-and-whip": "Pulls back from the pool, then whips away. Bring a pool shot.",
  "clip-car-arrival-and-walk-to-door": "A car pulls up, someone walks in. Bring the entry and driveway.",
  "clip-arrival-kitchen-and-living-lifestyle": "Everyday moments, entry to living room. Bring one photo.",
  "clip-warm-bathroom-shadow-detail-and-reveal": "Warm shadows into a bathroom reveal. Bring a bath with a tub.",
  "clip-courtyard-sunrise-and-coastal-rush-montage": "A sunrise to coast montage. Bring yard, drone and shore shots.",
  "clip-five-shot-sunlit-architecture-montage": "A 5 shot sunlit montage. Bring views, windows, a room, exterior.",
  "clip-pool-terrace-lifestyle": "A 2 shot poolside lifestyle clip. Bring 2 wide pool angles.",
  "clip-exterior-lights-out-and-interior-reveal": "Drone style lights out reveal. Bring a wide exterior and bedroom.",
  "clip-kitchen-wide-and-detail-burst": "A wide kitchen bursts into details. Bring one kitchen photo.",
  "clip-glass-doors-and-curtains-close": "Doors and curtains close the tour. Bring a room with glass doors.",
  "two-angle-interior-detail-montage": "A 2 shot room montage with texture cuts. Bring both angles.",
  "snow-to-summer-orbit": "Snow turns to summer as the camera circles. Bring a snowy video.",
  "example-01": "Turns a daytime clip into twilight. Bring one property video.",
  "example-02": "Changes the season in a property clip. Bring one property video.",
  "example-03": "Swaps an overcast day for sunshine. Bring one property video.",
  "example-04": "Turns one photo into a short moving shot. Bring one photo.",
  "example-05": "Plays a clip forward and back in a loop. Bring a property video.",
  "example-06": "Adds a voiceover to your tour. Bring one property video.",
  "example-07": "A 2 photo slideshow set to your audio. Bring 2 photos, a track.",
  "example-08": "Blends new elements into your footage. Bring one property video.",
  "example-09": "A 6 shot commercial property tour. Bring 6 building photos.",
  "example-10": "A 6 shot highlight reel for a commercial listing. Bring 6 photos.",
  "example-11": "A 6 shot overview of a commercial property. Bring 6 photos.",

  // Video templates
  "film-sunrise-autumn": "Sunrise, autumn color, day to night cuts. Needs 25 to 35 photos.",
  "film-smooth-living": "Natural color and flowing transitions. Needs 20 to 30 photos.",
  "film-aspirational-journey": "Bold architecture to scenic grounds. Needs 39+ photos, 10 aerial.",
  "film-driven-together": "Sports cars and lifestyle moments. Needs 15 to 25 listing photos.",
  "film-groove-estate": "Rhythmic cuts in clean color. Needs 20 to 30 listing photos.",
  "film-perfect-world": "Golden hour into evening, inside and out. Needs 45 to 55 photos.",
  "film-the-one": "Romantic, dramatic light and elegant cuts. Needs 15 to 25 photos.",
  "film-golden-penthouse": "A vertical tour in golden light. Needs 5 to 15 listing photos.",
  "film-i-had-to-tell-ya": "Lighting changes timed to the beat. Needs 10 to 20 photos.",
  "film-lumiere": "Warm, resort inspired, elegant details. Needs 25 to 35 photos.",
  "film-modern-hype": "Energetic and cinematic, inside and out. Needs 45 to 55 photos.",
  "film-morning-veil": "Soft morning light, warm interiors. Needs 30 to 40 photos.",
  "film-swift-tour": "Fast cuts in clean color. Needs 20 to 30 listing photos.",
  "evening-rizz": "Vertical, sunlit rooms to blue hour. Needs 20 to 30 photos.",
  "last-light": "Widescreen, late sun out to the pool. Needs 45 to 55 photos.",
  "vice-city": "Fast vertical cuts, details to wide views. Needs 10 to 20 photos.",
  "pure-allure": "A short widescreen tour, details to wide. Needs 10 to 20 photos.",
  "velvet-living": "Relaxed widescreen, textures then rooms. Needs 15 to 25 photos.",
  "the-50th-floor": "Vertical, warm light indoors and out. Needs 5 to 15 photos.",
  "afternoon-rain": "Slow movement, soft afternoon palette. Needs 20 to 30 photos.",
};

// For tools added later. Result first (the summary's first sentence), then what to bring.
const NUM = ["", "one", "2", "3", "4", "5", "6", "7", "8", "9"];
const clip = (s, n) => (s.length <= n ? s : s.slice(0, s.lastIndexOf(" ", n)).replace(/[,;:]$/, ""));
export function generatedBlurb(t, labels = []) {
  const lead = clip((t.summary || t.name).split(/(?<=[.!?])\s/)[0].replace(/[\u2013\u2014]/g, ",").replace(/\.$/, ""), 52);
  let bring;
  if (t.type === "video-templates") {
    const n = t.collectionExamples?.length || 0;
    const r = Math.max(5, Math.round(n / 5) * 5);
    bring = n ? `Needs ${r - 5} to ${r + 5} listing photos` : "Bring a full listing shoot";
  } else if (t.inputs.length > 1) {
    bring = `Bring ${NUM[t.inputs.length] || t.inputs.length} photos: ${t.inputs.map((i) => i.name.toLowerCase()).join(", ")}`;
  } else if (t.inputs[0]?.kind === "video") bring = "Bring one property video";
  else if (t.inputMode === "raw") bring = "Upload RAW brackets or JPEGs";
  else if (labels.includes("edit-to-edit") || t.inputMode === "photo-batch") bring = "Upload a finished photo";
  else bring = t.type.startsWith("video") ? "Bring one photo" : "Upload one photo";
  return clip(`${lead}. ${bring}.`, 92).replace(/([^.])$/, "$1.");
}
