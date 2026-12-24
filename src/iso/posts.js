import { useMemo } from "react";
import { basePosts, CLOCK, DAY, findTool, originalPost } from "./data";
import { useStore, userPosts } from "./store";
import { ME } from "./data";

// All posts the app can show: the kit's posts plus anything the user published.
export function usePosts() {
  const published = useStore((s) => s.published);
  const gallery = useStore((s) => s.gallery);
  return useMemo(() => {
    const mine = userPosts({ published, gallery });
    return [...mine, ...basePosts].sort((a, b) => b.publishedAt - a.publishedAt);
  }, [published, gallery]);
}
// Posts for the feed: everything plus the user's reposts. A repost keeps the original photographer and tool
// credits and carries repostedBy. Other screens use usePosts so reposts never count twice in boards.
export function useFeedPosts() {
  const posts = usePosts();
  const reposts = useStore((s) => s.reposts);
  return useMemo(() => {
    const byId = new Map(posts.map((p) => [p.id, p]));
    const rp = reposts.map((r) => byId.get(r.postId) && { ...byId.get(r.postId), id: "rp-" + r.postId, origId: r.postId, repostedBy: ME.handle, publishedAt: CLOCK - 20 * 60000 + Math.min(600, r.at) * 1000, mine: false }).filter(Boolean);
    return [...rp, ...posts].sort((a, b) => b.publishedAt - a.publishedAt);
  }, [posts, reposts]);
}
// Find a post by its id, a shoot id, or "orig-<toolId>" for a creator's own example.
export function usePost(id) {
  const posts = useFeedPosts();
  return useMemo(() => {
    if (id?.startsWith("orig-")) { const t = findTool(id.slice(5)); return t ? originalPost(t) : null; }
    return posts.find((p) => p.id === id) || posts.find((p) => p.shootId === id && p.kind === "shoot") || null;
  }, [posts, id]);
}
export const WEEK = 7 * DAY;
export const inLast = (p, days) => CLOCK - p.publishedAt <= days * DAY;
