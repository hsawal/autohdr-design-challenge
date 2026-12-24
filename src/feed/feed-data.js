import samples from "./samples.json";

export const FEED_CATEGORIES = [
  { value: "shoot", label: "Entire Photoshoots" },
  { value: "photo-models", label: "Photo Models" },
  { value: "video-templates", label: "Video Templates" },
  { value: "photo-presets", label: "Photo Presets" },
  { value: "video-presets", label: "Video Presets" },
];

// Group model results by shoot. Presets and templates each have one result.
function stockPosts(category) {
  if (category === "shoot") return samples;
  return samples.flatMap((post) => {
    const media = post.media.filter((asset) => asset.type + "s" === category);
    if (category !== "photo-models")
      return media.map((asset) => ({
        ...post,
        id: post.id + ":" + asset.id,
        media: [asset],
      }));
    return [...new Set(media.map((asset) => asset.assetId))].map((assetId) => ({
      ...post,
      id: post.id + ":" + assetId,
      media: media.filter((asset) => asset.assetId === assetId),
    }));
  });
}

const isVideo = (item) => item.kind === "video" || /\.(mp4|webm|mov|m4v)$/i.test(item.src);
const visual = (item) =>
  item?.src &&
  (isVideo(item) || item.kind === "photo" || /\.(png|jpe?g|avif|webp|gif)$/i.test(item.src));

function mediaFromAsset(asset, tool) {
  // The feed presents the final cut. The comparison page also has the other files.
  const outputs = !tool?.comparison && asset.outputs?.length ? asset.outputs : [asset.output];
  return outputs.filter(Boolean).map((output, index) => {
    const timeline = output.timeline || [];
    const inputs = (asset.inputs || []).flatMap((input, sourceIndex) => {
      if (!visual(input)) return [];
      return [
        {
          src: input.src,
          poster: input.poster,
          label: input.alt || input.name || "Original input",
          video: isVideo(input),
          sourceIndex,
          startSeconds: timeline.find((cue) => cue.inputIndex === sourceIndex)?.startSeconds,
        },
      ];
    });
    const video = isVideo(output);
    return {
      id: index ? asset.id + "." + index : asset.id,
      src: video ? output.poster : output.src,
      poster: output.poster,
      video: video ? output.src : undefined,
      other: visual(output) ? undefined : output,
      assetName: tool?.name || output.alt || "Output",
      assetId: asset.toolId,
      comparison: tool?.comparison,
      type: tool?.type?.replace(/s$/, ""),
      href: tool ? "?sample=1#/" + tool.type + "/" + tool.id : undefined,
      inputs: video ? inputs : inputs.filter((input) => !input.video),
      timeline,
    };
  });
}

export function buildPosts(kit) {
  const shoots = new Map(kit.shoots.map((shoot) => [shoot.id, shoot]));
  const tools = new Map(kit.tools.map((tool) => [tool.id, tool]));
  const assets = new Map();
  for (const tool of kit.tools)
    for (const item of [tool.creator, ...(tool.examples || [])])
      if (item) assets.set(item.id, item);
  for (const shoot of kit.shoots) for (const item of shoot.assets) assets.set(item.id, item);

  return kit.posts.flatMap((post) => {
    const shoot = shoots.get(post.shootId);
    const items = post.type === "shoot" ? shoot?.assets : [assets.get(post.assetId)];
    const media = (items || [])
      .filter(Boolean)
      .flatMap((item) => mediaFromAsset(item, tools.get(item.toolId)));
    if (!media.length) return [];
    return [
      {
        id: post.id,
        original: post,
        category: post.type,
        shootId: post.shootId,
        title: post.title || media[0].assetName,
        address: shoot?.name || post.title || media[0].assetName,
        creatorName: post.author || shoot?.author || "AutoHDR",
        avatar: post.avatar,
        likes: post.likes ?? 0,
        rating: post.rating ?? 0,
        ratingCount: post.ratingCount ?? (post.rating ? 1 : 0),
        publishedAt:
          typeof post.publishedAt === "number" ? post.publishedAt : Date.parse(post.publishedAt),
        sample: true,
        media,
      },
    ];
  });
}

export function postsForCategory(posts, category) {
  const kitPosts = posts.filter(
    (post) =>
      post.category === category ||
      ((post.category === "photo" || post.category === "video") &&
        post.media.some((asset) => asset.type + "s" === category)),
  );

  return [...stockPosts(category), ...kitPosts];
}

// Reactions for this exercise stay in this browser, including in file mode.
const storageKey = "designer-kit-feed-reactions-v1";
let reactions = {};
try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  if (saved && typeof saved === "object") reactions = saved;
} catch {
  /* Storage may be disabled on local files. */
}
const subscribers = new Set();
export function subscribeLocalFeed(listener) {
  subscribers.add(listener);
  return () => subscribers.delete(listener);
}
export function readFeedReactions() {
  return reactions;
}
export function updateFeedReaction(id, patch) {
  reactions = { ...reactions, [id]: { ...reactions[id], ...patch } };
  try {
    localStorage.setItem(storageKey, JSON.stringify(reactions));
  } catch {
    /* Session only. */
  }
  subscribers.forEach((listener) => listener());
}
