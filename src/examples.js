import extraTools from "./feed/extra-tools.json";
import comparisons from "./comparisons.json";

// Append to the original kit fixtures so existing post IDs and examples stay valid.
const {tools, posts} = window.KIT;
tools.push(...extraTools, ...comparisons);
comparisons.forEach((tool, index) => {
  tool.creator.output = tool.creator.outputs[0];
  posts.push({
    id: "post-" + tool.id,
    type: tool.type,
    assetId: tool.creator.id,
    author: "AutoHDR",
    title: tool.sampleName,
    publishedAt: Date.UTC(2026, 11, 19, 18, 0, -index),
  });
});
