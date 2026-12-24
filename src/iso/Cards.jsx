import React from "react";
import { ChevronRight, Heart, MessageCircle, Play, Star } from "lucide-react";
import { cn } from "@/shared/utils/cn";
import { DsButton, Icon, RankBadge } from "@/shared/design";
import { compact, hash, isRising, madeWithHref } from "./data";
import { commentCount, likesOf, ratingOf, useStore } from "./store";
import { Avatar, Rating, RisingBadge, ToolChip, ToolTag } from "./ui";
import { MediaTile, tileTypeOf } from "./tile";

export const postHref = (p) => (p.kind === "shoot" ? `#/shoot/${p.origId || p.id}` : `#/post/${p.origId || p.id}`);
export const plays = (p) => p.views || p.likes * 9 + (hash(p.id + "p") % 400);

// A grid card. 3:2 frame, shown whole on black. Hover lifts the card, traces a mint border
// and wipes between before and after. Captions sit below the media.
export function PostCard({ post, rank, className, children, showShooter = true }) {
  const state = useStore();
  const item = post.items[0];
  const video = Boolean(item.video);
  const rating = ratingOf(post, state);
  return (
    <article className={cn("iso-card", rank === 1 && "iso-card--crown", className)}>
      <a className="iso-card__link iso-lift" href={postHref(post)} aria-label={`${post.property}, by ${post.handle}`}>
        <MediaTile type={tileTypeOf({ kind: post.kind, video: item.video, tool: item.tool })} still={item.poster || item.src} before={item.before} poster={item.poster} video={item.video} duration={item.duration}
          photos={post.items.map((i) => i.poster || i.src)} count={post.items.length} alt={item.alt}>
          {rank && <span className="iso-card__rank"><RankBadge rank={rank} /></span>}
        </MediaTile>
      </a>
      <div className="iso-card__stats ds-mono">
        <span>{video ? <><Icon icon={Play} size={14} />{compact(plays(post))}</> : <><Icon icon={Heart} size={14} />{compact(likesOf(post, state))}</>}</span>
        <span><Rating value={rating.value} /></span>
        <span aria-label={`${commentCount(post, state)} comments`}><Icon icon={MessageCircle} size={14} />{compact(commentCount(post, state))}</span>
      </div>
      <div className="iso-card__cap">
        <a className="iso-card__title" href={postHref(post)}>{post.property || post.title}</a>
        <span className="iso-card__line">
          {item.tool && <ToolChip tool={item.tool} />}
          {showShooter && <a className="iso-whoa" href={`#/${post.handle}`}><Avatar name={post.author} src={post.avatar} size={24} />{post.handle}</a>}
          {isRising(post.author) && !post.mine && <RisingBadge />}
        </span>
        {children}
      </div>
    </article>
  );
}

export function EmptyState({ title, text, action }) {
  return (
    <div className="iso-emptyblock">
      <h3>{title}</h3>
      <p>{text}</p>
      {action}
    </div>
  );
}

// Real posts by other people that used the same tool, newest first. Never the post's own photographer
// or the brand account, at most two per person, authors interleaved so the same face does not repeat.
export function recreationsOf(post, item, tool, posts, max = 8) {
  const pool = posts
    .filter((p) => p.id !== post.id && p.handle !== post.handle && p.handle !== "@autohdr" && !p.synthetic)
    .map((p) => ({ p, out: p.items.find((i) => i.toolId === tool.id || i.tool?.id === tool.id) }))
    .filter((x) => x.out && (x.out.poster || x.out.src))
    .sort((a, b) => b.p.publishedAt - a.p.publishedAt);
  const by = new Map();
  pool.forEach((x) => { const l = by.get(x.p.handle) || []; if (l.length < 2) { l.push(x); by.set(x.p.handle, l); } });
  const lanes = [...by.values()];
  const out = [];
  for (let round = 0; out.length < max && round < 2; round++) lanes.forEach((l) => { if (l[round] && out.length < max) out.push(l[round]); });
  return out;
}

// "View all 34 ›" next to a simulated count that sits above fewer real cards, so the number explains the gap.
// Opens the tool's Made with page. With withName, the tool name follows and truncates before the chevron.
export function ViewAllLink({ n, tool, withName = false, className }) {
  if (!tool) return null;
  const count = n.toLocaleString("en-US");
  return (
    <a className={cn("iso-link iso-viewall", className)} href={madeWithHref(tool)} title={`View all ${count} made with ${tool.name}`} aria-label={`View all ${count} made with ${tool.name}`}>
      <span className="iso-viewall__text">View all <span className="ds-mono">{count}</span>{withName && <> with {tool.name}</>}</span>
      <Icon icon={ChevronRight} size={16} />
    </a>
  );
}
