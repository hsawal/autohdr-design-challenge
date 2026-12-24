const interviewRoot = "https://autohdr-bounty-demo.vercel.app/interviews";
const HD_MIN_WIDTH = 768;
const FHD_MIN_WIDTH = 1280;
const SD_QUERY = `(max-width: ${HD_MIN_WIDTH - 1}px)`;
const HD_QUERY = `(min-width: ${HD_MIN_WIDTH}px) and (max-width: ${FHD_MIN_WIDTH - 1}px)`;
const FHD_QUERY = `(min-width: ${FHD_MIN_WIDTH}px)`;
const SHOWCASE_EXIT_MS = 260;
const SUBSTYLES = ["airy", "balanced", "moody"];
function previewPairs(dir, slug, count, modelName) {
  return Array.from({ length: count }, (_, i) => {
    const n = i + 1;
    const id = String(n).padStart(2, "0");
    return {
      id: `${slug}-${id}`,
      before: `${dir}/${slug}-${id}-before.jpg`,
      after: `${dir}/${slug}-${id}-after.jpg`,
      alt: `Real estate photo enhanced with ${modelName}, example ${n}`
    };
  });
}
function videoRenditions(slug) {
  const src = (height) => interviewRoot + "/" + slug + "-" + height + ".mp4";
  return {
    sd: [{ src: src(540), type: "video/mp4" }],
    hd: [{ src: src(720), type: "video/mp4" }],
    fhd: [{ src: src(1080), type: "video/mp4" }]
  };
}
const AURA = {
  key: "aura",
  heading: "Create with Aura",
  subheading1: "The first flash composite model. Capable of blending any number of input images, removing people, and even re-creating",
  subheading2: "the flash look on HDR input images. This model always leaves the original sky, adds fire, and blacks out TVs.",
  poster: "./assets/images/edit/aura-video/aura-video-poster.jpg",
  sources: videoRenditions("aura"),
  pairs: previewPairs("./assets/images/edit/aura-previews", "aura", 9, "Aura"),
  leadId: "aura-01"
};
const BRUT = {
  key: "brut",
  heading: "Create with Brut",
  subheading1: "Andrew has developed his style for over 20+ years. He shoots with a flash to amplify natural light sources, illuminating furniture and",
  subheading2: "dramatizing shadows. For the first time, you can leverage his style on flash or HDR. Bring your best compositions!",
  poster: "./assets/images/edit/brut-video/brut-video-poster.jpg",
  sources: videoRenditions("brut"),
  pairs: previewPairs("./assets/images/edit/brut-previews", "brut", 12, "Brut"),
  leadId: "brut-01"
};
const FUSE = {
  key: "fuse",
  heading: "Create with Fuse",
  subheading1: "Vibrant, warm, and inviting. Two flash frames or twenty, Fuse is trained for true",
  subheading2: "flambient blending and deep window pulls.",
  poster: "./assets/images/edit/fuse-video/fuse-video-poster.jpg",
  sources: videoRenditions("fuse"),
  pairs: previewPairs("./assets/images/edit/fuse-previews", "fuse", 12, "Fuse"),
  leadId: "fuse-01"
};
const KASL = {
  key: "kasl",
  heading: "Create with Kasl",
  subheading1: "One style doesn’t fit every space. Kasl was trained around three distinct approaches to architectural and interior photography:",
  subheading2: "Airy, Balanced and Moody. Each keeps color natural and light believable while giving you control over how the space feels.",
  poster: "./assets/images/edit/kasl-video/kasl-video-poster.jpg",
  pairs: previewPairs("./assets/images/edit/kasl-previews", "kasl", 11, "Kasl"),
  leadId: "kasl-01",
  substyles: { options: SUBSTYLES, base: "balanced" }
};
const EDITORIAL = {
  key: "editorial",
  heading: "Create with Editorial",
  subheading1: "Show more than just square footage. Carefully shaped and fine-tuned by a published architecture & interiors photographer, Editorial brings out",
  subheading2: "the light, color, and material details that give spaces their character, with a polished, magazine-inspired look that still feels true to life.",
  poster: "./assets/images/edit/editorial-video/editorial-video-poster.jpg",
  pairs: previewPairs("./assets/images/edit/editorial-previews", "editorial", 12, "Editorial"),
  leadId: "editorial-01",
  substyles: { options: ["bright", "moody"], base: "bright" }
};
const LUXE = {
  key: "luxe",
  heading: "Create with Luxe",
  subheading1: "Luca’s model is centered around his precise control of light, refined exposure blending, and meticulous color accuracy",
  subheading2: "to create images that feel natural, balanced, and true to the architecture.",
  poster: "./assets/images/edit/luxe-video/luxe-video-poster.jpg",
  pairs: previewPairs("./assets/images/edit/luxe-previews", "luxe", 13, "Luxe"),
  leadId: "luxe-01"
};
const TRUE = {
  key: "true",
  heading: "Create with True",
  subheading1: "A third-generation photographer with roots in studio portraiture, Brian Cole brings an artist’s eye and 12 years of photography experience to",
  subheading2: "True. This model creates an organic, subtly enhanced look that brings out the character of each home while keeping the edit understated.",
  poster: "./assets/images/edit/true-video/true-video-poster.jpg",
  pairs: previewPairs("./assets/images/edit/true-previews", "true", 8, "True"),
  leadId: "true-01"
};
const MELT = {
  key: "melt",
  heading: "Create with Melt",
  subheading1: "Trevor built his signature look one layer at a time, hand-blending light, windows, shadows, and color to capture homes as they feel in person.",
  subheading2: "Melt brings luxury care to your images: real light, clean windows, true color, and warmth that belongs to the room.",
  poster: "./assets/images/edit/melt-video/melt-video-poster.jpg",
  pairs: previewPairs("./assets/images/edit/melt-previews", "melt", 6, "Melt"),
  leadId: "melt-01"
};
const FOLIO = {
  key: "folio",
  heading: "Create with Folio",
  subheading1: "Every space has its own character. Built on Fraser Almeida’s creative eye and hand-blended approach, FOLIO enhances",
  subheading2: "light directionality, color, and depth while honoring what makes each space unique.",
  poster: "./assets/images/edit/folio-video/folio-video-poster.jpg",
  pairs: previewPairs("./assets/images/edit/folio-previews", "folio", 7, "Folio"),
  leadId: "folio-01"
};
const PURE = {
  key: "pure",
  heading: "Create with Pure",
  subheading1: "For photographers whose clients demand more, Pure delivers rich, inviting light and a high-end architectural look.",
  subheading2: "From WTF Workshop’s Tony Colangelo, mentor to top photographers.",
  poster: "./assets/images/edit/pure-video/pure-video-poster.jpg",
  pairs: previewPairs("./assets/images/edit/pure-previews", "pure", 6, "Pure"),
  leadId: "pure-01"
};
const LUMA = {
  key: "luma",
  heading: "Create with Luma",
  subheading1: "Great architectural photography begins with light.",
  subheading2: "Wayne Capili's style preserves natural illumination, accurate color, and intentional contrast to create refined, authentic images that feel real.",
  poster: "./assets/images/edit/luma-video/luma-video-poster.jpg",
  pairs: previewPairs("./assets/images/edit/luma-previews", "luma", 6, "Luma"),
  leadId: "luma-01"
};
const PULSE = {
  key: "pulse",
  heading: "Create with Pulse",
  subheading1: "Built on years of experience photographing luxury real estate, Brian Kitts’ model reflects his signature editing style. His aesthetic",
  subheading2: "evokes a sense of warmth, depth, and atmosphere while enhancing the natural textures and architectural character of each space.",
  poster: "./assets/images/edit/pulse-video/pulse-video-poster.jpg",
  pairs: previewPairs("./assets/images/edit/pulse-previews", "pulse", 5, "Pulse"),
  leadId: "pulse-01"
};
const SHOWCASES = [
  AURA,
  BRUT,
  FUSE,
  KASL,
  EDITORIAL,
  LUXE,
  TRUE,
  MELT,
  PULSE,
  FOLIO,
  PURE,
  LUMA
];
export {
  FHD_QUERY,
  HD_QUERY,
  SD_QUERY,
  SHOWCASES,
  SHOWCASE_EXIT_MS,
  SUBSTYLES
};
