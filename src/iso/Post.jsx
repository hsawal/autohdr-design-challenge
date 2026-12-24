import React, { useMemo, useState } from "react";
import { FitImg } from "./media";
import { Bookmark, ChevronRight, Heart, MessageCircle, Repeat2, Send } from "lucide-react";
import { DsButton, Icon, useToast } from "@/shared/design";
import { ago, compact, editHref, isRising, postsForTool, toolHref, toolStats, hash, madeWithHref } from "./data";
import { actions, commentCount, likesOf, ratingOf, useStore } from "./store";
import { CommentsSheet } from "./Comments";
import { FeaturedBadges } from "./AchievementsUI";
import { usePost, usePosts } from "./posts";
import { Avatar, Follow, HoldMedia, Rating, RisingBadge, Stars, ToolChip, pad2 } from "./ui";
import { useShare } from "./ShareSheet";
import { postHref, EmptyState, recreationsOf, ViewAllLink } from "./Cards";
import { PostPills } from "./PostActions";
import { BAWipe } from "./ui";

// Full view of a post or a whole shoot: media, inputs and outputs, credits, recreation chain.
export function PostPage({ route }) {
  const post = usePost(route.id);
  if (!post) return <div className="iso-page"><EmptyState title="Post not found" text="It may have been removed." action={<a className="iso-link" href="#/explore">Back to Explore</a>} /></div>;
  return <PostInner key={post.id} post={post} focusComment={route.query?.get("comment")} />;
}

function PostInner({ post, focusComment }) {
  const toast = useToast();
  const share = useShare();
  const state = useStore();
  const posts = usePosts();
  const [sel, setSel] = useState(0);
  const item = post.items[Math.min(sel, post.items.length - 1)];
  const tool = item.tool;
  const followed = useStore((s) => !!s.follows[post.handle]);
  const rating = ratingOf(post, state);
  const chain = useMemo(() => (tool ? recreationsOf(post, item, tool, posts) : []), [tool, post.id, item.id, posts]);
  const times = (tool ? post.recreations || 0 : 0) + (state.recreations[tool?.id] || 0);
  const [comments, setComments] = useState(Boolean(focusComment));
  const saved = !!state.saved?.[post.id];
  const ratio = item.ratio || (item.video ? 16 / 9 : 3 / 2);

  return (
    <div className="iso-page iso-page--wide iso-postpage">
      <div className="iso-postpage__grid">
        <div className="iso-postpage__media">
          <div className="iso-postpage__frame" style={{ "--ratio": ratio }}>
            <HoldMedia key={item.id} item={item} active />
          </div>
          {post.items.length > 1 && (
            <ul className="iso-thumbs" aria-label={`Photos in ${post.property}`}>
              {post.items.map((it, n) => (
                <li key={it.id}>
                  <button type="button" aria-pressed={n === sel} aria-label={`Photo ${n + 1}`} onClick={() => setSel(n)}>
                    <FitImg src={it.poster || it.src} frame={3 / 2} /><span className="ds-mono">{pad2(n + 1)}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <aside className="iso-postpage__side">
          <div className="iso-caption__who">
            <Avatar name={post.author} src={post.avatar} size={44} />
            <div className="iso-postpage__who"><a href={`#/${post.handle}`}><b>{post.handle}</b></a><span>Photographer · {ago(post.publishedAt)} ago</span></div>
            {isRising(post.author) && !post.mine && <RisingBadge />}
            {!post.mine && <Follow handle={post.handle} />}
          </div>
          <h1 className="iso-h2">{post.property || post.title}</h1>
          {post.kind === "shoot" && <p className="iso-sub">Whole shoot, <span className="ds-mono">{post.items.length}</span> photos</p>}
          <div className="iso-credits">
            <h2 className="iso-h3">Credits</h2>
            <p className="iso-credits__row"><span className="iso-credits__lbl">Shot by</span><span className="iso-credits__val iso-credits__val--badges"><a href={`#/${post.handle}`}>{post.handle}</a><FeaturedBadges handle={post.handle} size={20} className="iso-credits__badges" /></span></p>
            {tool && <p className="iso-credits__row"><span className="iso-credits__lbl">Tool by</span><span className="iso-credits__val"><a href={`#/${tool.creatorHandle}`}>{tool.creatorHandle}</a><ToolChip tool={tool} /></span></p>}
          </div>
          <PostPills post={post} onComments={() => setComments(true)} onShare={() => share(post)} />
          {tool && (
            <a className="ds-btn ds-btn--primary btn-stars iso-postpage__rec" href={editHref(tool, post.origId || post.id)}>
              <span className="btn-stars__field" aria-hidden="true" />
              <span className="btn-stars__content"><Icon icon={Repeat2} />Recreate<span className="ds-cost ds-mono">{tool.cost}</span></span>
            </a>
          )}
          {item.inputs.length > 0 && (
            <div className="iso-io">
              <h2 className="iso-h3">Inputs and output</h2>
              <div className="iso-io__row">
                <ol className="iso-io__in" aria-label="Inputs in order">
                  {item.inputs.slice(0, 8).map((i, n) => <li key={n} className="iso-mini iso-fithost"><FitImg src={i.src} alt={i.alt || `Input ${n + 1}`} frame={3 / 2} /><span className="ds-mono">{pad2(n + 1)}</span></li>)}
                </ol>
                <span className="iso-io__arrow" aria-hidden="true">to</span>
                <span className="iso-mini iso-mini--out iso-fithost"><FitImg src={item.poster || item.src} alt="Output" frame={3 / 2} /></span>
              </div>
            </div>
          )}
        </aside>
      </div>

      <CommentsSheet post={post} open={comments} onOpenChange={setComments} focusId={focusComment} />
      {tool && (
        <section className="iso-recs" aria-labelledby="iso-recs-h">
          <div className="iso-recs__head">
            <h2 id="iso-recs-h" className="iso-recs__h"><span className="ds-mono">{Math.max(times, chain.length)}</span> {Math.max(times, chain.length) === 1 ? "recreation" : "recreations"}</h2>
            <ViewAllLink n={Math.max(times, chain.length)} tool={tool} />
          </div>
          {chain.length === 0 ? <p className="iso-sub">No recreations yet. Recreate this edit to be the first.</p> : (
            <ul className="iso-recs__grid" data-n={Math.min(chain.length, 4)}>
              {chain.map(({ p, out }) => (
                <li key={p.id}>
                  <a href={postHref(p)} className="iso-rec" aria-label={`${p.author}'s recreation, ${p.property}`}>
                    <span className="iso-rec__media iso-fithost">
                      <FitImg src={out.poster || out.src} alt="" frame={4 / 3} />
                      {!out.video && <span className="iso-rec__was iso-fithost" aria-hidden="true"><FitImg src={item.poster || item.src} alt="" frame={4 / 3} /></span>}
                      {!out.video && <i className="iso-rec__cut" aria-hidden="true" />}
                      {!out.video && <span className="iso-rec__lbl iso-rec__lbl--l ds-mono" aria-hidden="true">Original</span>}
                      {!out.video && <span className="iso-rec__lbl iso-rec__lbl--r ds-mono" aria-hidden="true">Recreation</span>}
                    </span>
                    <span className="iso-rec__who"><Avatar name={p.author} handle={p.handle} size={24} /><span>{p.author}</span></span>
                    <span className="iso-rec__meta ds-mono">{ago(p.publishedAt)} ago · <Rating value={p.rating} /></span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}

