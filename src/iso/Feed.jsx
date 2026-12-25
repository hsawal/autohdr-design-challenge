import React, { createContext, useContext, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";
import { Check, X, ChevronLeft, ChevronRight, Heart, MessageCircle, Plus, Repeat2, Search, Send, Star, Swords, Timer, TrendingUp } from "lucide-react";
import { cn } from "@/shared/utils/cn";
import { DsButton, Icon, RankBadge, Sheet, useToast, TypedInput, useReactionFx } from "@/shared/design";
import { CLOCK, DAY, ago, compact, editHref, hash, isRising, toolHref, madeWithHref, handleOf, ME, shareUrl } from "./data";
import { actions, commentCount, likesOf, ratingOf, useStore } from "./store";
import { useFeedPosts, usePosts } from "./posts";
import { useShare, SharePane, ShareBottomSheet } from "./ShareSheet";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";
import { closeCall, useShooterBoard } from "./boards";
import { challenge as weekly, entryCount as weeklyCount, left, nowClock } from "./challenges";
import { Avatar, Follow, HoldMedia, RisingBadge, Stars, ToolChip, ToolTag, useCountdown, nextMidnight, pad2, reduced } from "./ui";
import { CommentsPane, CommentsSheet } from "./Comments";
import { AdCard, AdScreen, withAds } from "./Ads";
import { Drawer } from "vaul";

export function sharePost(post, toast) {
  const url = shareUrl(`#/post/${post.origId || post.id}`);
  const done = () => toast("Link copied");
  if (navigator.clipboard?.writeText) navigator.clipboard.writeText(url).then(done, () => fallbackCopy(url, done));
  else fallbackCopy(url, done);
}
function fallbackCopy(text, done) {
  const t = document.createElement("textarea");
  t.value = text; t.style.position = "fixed"; t.style.opacity = "0";
  document.body.append(t); t.select();
  try { document.execCommand("copy"); } catch { /* ignore */ }
  t.remove(); done();
}

// For You: a mix of fresh and well rated posts, and every fourth post goes to a rising photographer,
// so they are guaranteed exposure. The first post is a video with an input timeline.
export function orderForYou(posts) {
  const fresh = (p) => (p.mine || p.repostedBy) && p.publishedAt > CLOCK;
  const mineNew = posts.filter(fresh);
  const rest = posts.filter((p) => !fresh(p));
  const pinned = rest.find((p) => p.items[0]?.tool?.id === "clip-five-shot-sunlit-architecture-montage" && p.items[0].video) || rest.find((p) => p.kind === "video" && p.items[0].timeline?.length > 3);
  const scored = rest.filter((p) => p !== pinned).map((p) => ({ p, v: Math.log(2 + p.likes) + p.rating * 0.9 + (CLOCK - p.publishedAt < 7 * DAY ? 1.2 : 0) + (hash(p.id + "fy") % 100) / 100 }));
  scored.sort((a, b) => b.v - a.v);
  const all = scored.map((x) => x.p);
  const main = all.filter((p) => !isRising(p.author));
  const rising = all.filter((p) => isRising(p.author));
  const out = [];
  while (main.length || rising.length) {
    for (let i = 0; i < 3 && main.length; i++) out.push(main.shift());
    if (rising.length) out.push(rising.shift());
    else if (!main.length) break;
  }
  return [...mineNew, ...(pinned ? [pinned] : []), ...out];
}

// Right drawer for 600 to 1199px. kind is "comments" or "share".
function PanelDrawer({ kind, post, open, onOpenChange }) {
  const closeRef = useRef(null);
  const close = () => onOpenChange(false);
  return (
    <Drawer.Root open={open} onOpenChange={onOpenChange} direction="right">
      <Drawer.Portal>
        <Drawer.Overlay className="iso-cdrawer__overlay" />
        <Drawer.Content className="iso-cdrawer ds-glass" aria-describedby={undefined} onOpenAutoFocus={(e) => { e.preventDefault(); closeRef.current?.focus(); }}>
          <Drawer.Title className="iso-sr">{kind === "share" ? "Share" : "Comments"}</Drawer.Title>
          {post && (kind === "share"
            ? <SharePane post={post} onClose={close} closeRef={closeRef} />
            : <CommentsPane post={post} onClose={close} closeRef={closeRef} Title="p" />)}
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}

// The feed owns where comments open. Without a provider the rail falls back to its own bottom sheet.
const CommentsCtx = createContext(null);

// Five stars in a small popover. It sits to the left of a vertical rail and above a horizontal one.
// Hovering lights the stars. Picking one bursts stars outward.
function RatePop({ anchor, vertical, value, onPick, onClose }) {
  const ref = useRef(null);
  const [pos, setPos] = useState({ left: -999, top: -999 });
  const [hover, setHover] = useState(0);
  useLayoutEffect(() => {
    const r = anchor.getBoundingClientRect();
    const pw = ref.current.offsetWidth, ph = ref.current.offsetHeight; // layout size, not the animated one
    const left = vertical ? r.left - pw - 10 : Math.min(innerWidth - pw - 8, Math.max(8, r.left + r.width / 2 - pw / 2));
    const top = vertical ? r.top + r.height / 2 - ph / 2 : r.top - ph - 10;
    setPos({ left, top: Math.max(8, top) });
  }, [anchor, vertical]);
  useEffect(() => {
    const out = (e) => { if (!ref.current?.contains(e.target) && !anchor.contains(e.target)) onClose(); };
    const key = (e) => e.key === "Escape" && (onClose(), anchor.focus());
    document.addEventListener("pointerdown", out);
    document.addEventListener("keydown", key);
    ref.current.querySelector("button")?.focus();
    return () => { document.removeEventListener("pointerdown", out); document.removeEventListener("keydown", key); };
  }, [anchor, onClose]);
  const lit = hover || value;
  return createPortal(
    <div ref={ref} className="iso-ratepop ds-glass" style={pos} role="group" aria-label="Rate this post" onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button key={n} type="button" className="iso-ratepop__star" data-lit={n <= lit} aria-label={`${n} star${n > 1 ? "s" : ""}`}
          onMouseEnter={() => setHover(n)} onFocus={() => setHover(n)} onBlur={() => setHover(0)} onClick={(e) => onPick(n, e.currentTarget)}>
          <Icon icon={Star} size={24} />
        </button>
      ))}
    </div>, document.body);
}

// Recreate opens the tool. The icon spins first, so the link waits a moment unless reduced motion is on.
function RecreateLink({ tool, post, className, children, label }) {
  const fx = useReactionFx();
  const href = editHref(tool, post.origId || post.id);
  return (
    <a className={className} href={href} aria-label={label} onClick={(e) => {
      if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || reduced()) return;
      e.preventDefault();
      fx.spin(e.currentTarget);
      setTimeout(() => { location.hash = href; }, 450);
    }}>
      <span className="btn-stars__field" aria-hidden="true" />
      <span className="btn-stars__content">{children}</span>
    </a>
  );
}

// The follow badge on an avatar, TikTok style: a white + at rest. Following morphs it to a check on a
// mint fill with a pop, then it fades out after 1.2s. Once you follow someone the + is gone; unfollow
// from their profile or the Post page. Used on the rail avatar (desktop) and the caption avatar (phones).
function FollowBadge({ post, className }) {
  const toast = useToast();
  const followed = useStore((s) => !!s.follows[post.handle]);
  const [justFollowed, setJustFollowed] = useState(false);
  const [fading, setFading] = useState(false);
  const timers = useRef([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  if (post.mine || (followed && !justFollowed)) return null;
  const onFollow = () => {
    if (followed) return;
    actions.setFollow(post.handle, true);
    toast(`Following ${post.handle}. Their posts now show in Following.`);
    setJustFollowed(true);
    timers.current.push(setTimeout(() => setFading(true), 1200), setTimeout(() => { setJustFollowed(false); setFading(false); }, 1200 + (reduced() ? 150 : 250)));
  };
  return (
    <button type="button" className={cn("iso-rail__follow iso-abs", className)} data-on={followed || undefined} data-fade={fading || undefined} aria-pressed={followed} aria-label={followed ? `Following ${post.handle}` : `Follow ${post.handle}`} onClick={onFollow} disabled={followed}>
      <Icon icon={Plus} size={14} strokeWidth={2} className="iso-rail__plus" />
      <Icon icon={Check} size={14} strokeWidth={2.25} className="iso-rail__check" />
    </button>
  );
}

export function Rail({ post, item, className, pulse }) {
  const toast = useToast();
  const share = useShare();
  const fx = useReactionFx();
  const liked = useStore((s) => !!s.liked[post.id]);
  const state = useStore();
  const rating = ratingOf(post, state);
  const mine = state.rated[post.id] || 0;
  const [rateOpen, setRateOpen] = useState(false);
  const [comments, setComments] = useState(false);
  const cctx = useContext(CommentsCtx);
  const commentsOn = cctx ? cctx.isOpen("comments", post.id) : comments;
  const shareOn = cctx ? cctx.isOpen("share", post.id) : false;
  const railRef = useRef(null), likeRef = useRef(null), likeCount = useRef(null), rateRef = useRef(null), rateCount = useRef(null);
  const commentRef = useRef(null), shareRef = useRef(null);
  const tool = item?.tool;
  const vertical = () => getComputedStyle(railRef.current).flexDirection === "column";

  // A double click on the post likes it. The big heart is drawn by the post, the button pops here.
  useEffect(() => { if (pulse) { fx.bump(likeRef.current); fx.tick(likeCount.current); } }, [pulse]);

  const onLike = () => {
    const was = liked;
    actions.toggleLike(post.id);
    if (!was) fx.like(likeRef.current); else fx.bump(likeRef.current);
    fx.tick(likeCount.current);
  };
  const onPick = (n, starEl) => {
    actions.rate(post.id, n);
    fx.rate(starEl, n, rateRef.current);
    fx.tick(rateCount.current);
    toast(`You rated this ${n} star${n > 1 ? "s" : ""}`);
    setTimeout(() => setRateOpen(false), 180);
  };
  return (
    <div ref={railRef} className={cn("iso-rail", className)}>
      {/* Desktop: the avatar heads the rail. Phones: the caption avatar carries it, and Recreate takes this slot. */}
      <div className="iso-rail__avatar">
        <a href={`#/${post.handle}`} aria-label={`Open ${post.handle}`}><Avatar name={post.author} handle={post.handle} src={post.avatar} size={48} /></a>
        <FollowBadge post={post} />
      </div>
      {tool && (
        <div className="iso-rail__item iso-rail__recitem">
          <RecreateLink tool={tool} post={post} className="iso-rail__btn iso-rail__recbtn btn-stars" label={`Recreate with ${tool.name}, ${tool.cost} ${tool.cost === 1 ? "credit" : "credits"}`}><Icon icon={Repeat2} size={22} /></RecreateLink>
          <span className="ds-mono" aria-label={`${post.recreations || 0} recreations`}>{compact(post.recreations || 0)}</span>
        </div>
      )}
      <div className="iso-rail__item">
        <button ref={likeRef} type="button" className="iso-rail__btn" data-on={liked} aria-pressed={liked} aria-label={liked ? "Unlike" : "Like"} onClick={onLike}>
          <Icon icon={Heart} size={22} />
        </button>
        <span ref={likeCount} className="ds-mono" data-mine={liked}>{compact(likesOf(post, state))}</span>
      </div>
      <div className="iso-rail__item">
        <button ref={rateRef} type="button" className="iso-rail__btn" data-on={mine > 0} aria-expanded={rateOpen} aria-haspopup="dialog" aria-label="Rate this post" onClick={() => setRateOpen((o) => !o)}>
          <Icon icon={Star} size={22} />
        </button>
        <span ref={rateCount} className="ds-mono" data-mine={mine > 0}>{rating.value.toFixed(1)}</span>
        {rateOpen && <RatePop anchor={rateRef.current} vertical={vertical()} value={mine} onPick={onPick} onClose={() => setRateOpen(false)} />}
      </div>
      <div className="iso-rail__item">
        <button ref={commentRef} type="button" className="iso-rail__btn" data-comment data-active={commentsOn || undefined} aria-pressed={commentsOn} aria-label={`Comments, ${commentCount(post, state)}`} onClick={() => { fx.comment(commentRef.current); if (cctx) cctx.toggle("comments", post, commentRef.current); else setComments(true); }}><Icon icon={MessageCircle} size={22} /></button>
        <span className="ds-mono">{commentCount(post, state)}</span>
      </div>
      <div className="iso-rail__item">
        <button ref={shareRef} type="button" className="iso-rail__btn" data-share data-active={shareOn || undefined} aria-pressed={shareOn} aria-label={`Share, ${post.shares || 0}`} onClick={() => { fx.share(shareRef.current); if (cctx) cctx.toggle("share", post, shareRef.current); else share(post); }}><Icon icon={Send} size={22} /></button>
        <span className="ds-mono">{compact(post.shares || 0)}</span>
      </div>
      {tool && (
        <RecreateLink tool={tool} post={post} className="iso-rail__rec ds-btn ds-btn--primary btn-stars"><Icon icon={Repeat2} />Recreate</RecreateLink>
      )}
      {tool && (
        <a className="iso-disc" href={madeWithHref(tool)} aria-label={`Open Made with ${tool.name}`} title={`Made with ${tool.name}`} style={{ backgroundImage: `url(${tool.poster || tool.after})` }} />
      )}
      {!cctx && <CommentsSheet post={post} open={comments} onOpenChange={setComments} />}
    </div>
  );
}

function Caption({ post, item }) {
  const tool = item?.tool;
  const tools = post.kind === "shoot" ? [...new Map(post.items.map((i) => [i.toolId, i.tool]).filter(([id]) => id)).values()].slice(0, 3) : tool ? [tool] : [];
  return (
    <div className="iso-caption">
      {post.repostedBy && <p className="iso-caption__repost"><Icon icon={Repeat2} size={14} />Reposted by <a href={`#/${post.repostedBy}`}>{post.repostedBy}</a></p>}
      <div className="iso-caption__who">
        <span className="iso-caption__ava">
          <a href={`#/${post.handle}`} aria-label={`Open ${post.handle}`} tabIndex={-1}><Avatar name={post.author} handle={post.handle} src={post.avatar} size={32} /></a>
          <FollowBadge post={post} className="iso-caption__follow" />
        </span>
        <a href={`#/${post.handle}`}><b>{post.handle}</b></a>
        {isRising(post.author) && !post.mine && <RisingBadge />}
        <span className="iso-caption__time">{ago(post.publishedAt)}</span>
      </div>
      <p className="iso-caption__title"><a href={post.kind === "shoot" ? `#/shoot/${post.origId || post.id}` : `#/post/${post.origId || post.id}`}>{post.property || post.title}</a>{post.kind === "shoot" && <span className="ds-mono iso-caption__count"> {post.items.length} photos</span>}</p>
      {tool && <p className="iso-caption__credit">Tool by <a href={`#/${tool.creatorHandle}`}>{tool.creatorHandle}</a>{post.kind === "shoot" && <> · this photo</>}</p>}
      <div className="iso-caption__tags">{tools.map((t) => <ToolChip key={t.id} tool={t} />)}</div>
    </div>
  );
}

function PostScreen({ post, active, idx, setIdx, index }) {
  const item = post.items[Math.min(idx, post.items.length - 1)];
  const [nr, setNr] = useState({});
  const ratio = nr[item.id] || item.ratio || (item.video ? 16 / 9 : 3 / 2);
  const multi = post.items.length > 1;
  const touch = useRef(null);
  const tap = useRef({ t: 0, x: 0, y: 0 });
  const fx = useReactionFx();
  const [pulse, setPulse] = useState(0);
  const likeAt = (x, y) => { actions.like(post.id); fx.bigHeart(x, y); setPulse((n) => n + 1); };
  const step = (d) => setIdx(post.id, (idx + d + post.items.length) % post.items.length);
  // Dots sit 8px under the photo, above the hold hint and clear of the caption.
  const dots = multi ? (
    <div className="iso-dots ds-mono" role="tablist" aria-label="Photos in this shoot" onPointerUp={(e) => e.stopPropagation()} onDoubleClick={(e) => e.stopPropagation()} onTouchEnd={(e) => e.stopPropagation()}>
              {post.items.slice(0, 14).map((it, n) => <button key={it.id} type="button" role="tab" aria-selected={n === idx} aria-label={`Photo ${n + 1}`} data-on={n === idx} onClick={() => setIdx(post.id, n)} />)}
              <span>{pad2(idx + 1)} / {pad2(post.items.length)}</span>
            </div>
  ) : null;
  return (
    <section className="iso-post" data-index={index} aria-label={post.property}>
      <div className="iso-post__stage">
        <div className="iso-post__col" style={{ "--ratio": ratio }}>
          <div
            className="iso-post__media"
            onDoubleClick={(e) => likeAt(e.clientX, e.clientY)}
            onPointerUp={(e) => {
              if (e.pointerType !== "touch") return;
              const now = performance.now(), l = tap.current;
              if (now - l.t < 320 && Math.hypot(e.clientX - l.x, e.clientY - l.y) < 40) { likeAt(e.clientX, e.clientY); tap.current = { t: 0, x: 0, y: 0 }; }
              else tap.current = { t: now, x: e.clientX, y: e.clientY };
            }}
            onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
            onTouchEnd={(e) => { if (multi && touch.current != null) { const dx = e.changedTouches[0].clientX - touch.current; if (Math.abs(dx) > 60) step(dx < 0 ? 1 : -1); } touch.current = null; }}
          >
            <HoldMedia key={item.id} item={item} active={active} belowFrame={dots} onRatio={(r) => setNr((m) => (m[item.id] === r ? m : { ...m, [item.id]: r }))} />
            {multi && (
              <>
                <button type="button" className="iso-post__arrow iso-post__arrow--l ds-glass iso-abs" aria-label="Previous photo" onClick={() => step(-1)}><Icon icon={ChevronLeft} /></button>
                <button type="button" className="iso-post__arrow iso-post__arrow--r ds-glass iso-abs" aria-label="Next photo" onClick={() => step(1)}><Icon icon={ChevronRight} /></button>
              </>
            )}
          </div>
          <Caption post={post} item={item} />
        </div>
        <Rail post={post} item={item} pulse={pulse} />
      </div>
    </section>
  );
}

// One compact card for the phone feed: This week's top 3, the Weekly challenge or Rate, in turn.
// It is its own short screen in the feed, never drawn over a post.
function CompactCard({ slot }) {
  const rows = useShooterBoard("week");
  const posts = usePosts();
  const entered = useStore((s) => s.challenge);
  const pairs = useStore((s) => s.pairs);
  const kind = ["week", "challenge", "rate"][slot % 3];
  return (
    <aside className="iso-fcard" aria-label={kind === "week" ? "This week" : kind === "challenge" ? "Weekly challenge" : "Rate"}>
      {kind === "week" ? (
        <a className="iso-box iso-fcard__box" href="#/leaderboard">
          <Icon icon={TrendingUp} />
          <span><b>This week</b><br />{rows.slice(0, 3).map((r, i) => <span key={r.handle} className="iso-fcard__rank"><span className="ds-mono">#{i + 1}</span> {r.handle}</span>)}</span>
        </a>
      ) : kind === "challenge" ? (
        <a className="iso-box iso-fcard__box" href="#/leaderboard?tab=challenge">
          <Icon icon={Timer} />
          <span><b>Weekly challenge</b><br />{weekly.prompt}<br /><span className="ds-mono iso-box__mint">{weeklyCount(posts, entered).toLocaleString("en-US")}</span> entries · Closes in <span className="ds-mono">{left(weekly.closes - nowClock())}</span></span>
        </a>
      ) : (
        <a className="iso-box iso-fcard__box" href="#/leaderboard?tab=rate">
          <Icon icon={Swords} />
          <span><b>Rate 10 pairs</b><br />Pick the better shot, earn <span className="ds-mono">5</span> credits<br /><span className="ds-mono">{pairs % 10}/10</span> this round</span>
        </a>
      )}
    </aside>
  );
}

export function SidePanel({ inline, open }) {
  const rows = useShooterBoard("week");
  const month = useShooterBoard("month");
  const posts = usePosts();
  const entered = useStore((s) => s.challenge);
  const pairs = useStore((s) => s.pairs);
  const cd = useCountdown(nextMidnight());
  const cc = closeCall(month);
  const top = rows.slice(0, 3);
  if (open) {
    return (
      <aside className={cn("iso-side iso-side--comments", open.kind === "share" && "iso-side--share")} aria-label={open.kind === "share" ? "Share" : "Comments"}>
        <div key={open.kind + open.post.id} className="iso-side__swap">
          {open.kind === "share"
            ? <SharePane post={open.post} onClose={open.onClose} closeRef={open.closeRef} />
            : <CommentsPane post={open.post} onClose={open.onClose} closeRef={open.closeRef} />}
        </div>
      </aside>
    );
  }
  return (
    <aside className={cn("iso-side", inline && "iso-side--inline")} aria-label="This week">
      <div className="iso-side__swap">
      <h2 className="iso-side__h">This week <a href="#/leaderboard">See all</a></h2>
      <ol className="iso-side__rank">
        {top.map((r, i) => (
          <li key={r.handle}><RankBadge rank={i + 1} /><a href={`#/${r.handle}`}>{r.handle}</a><span className="ds-mono">{compact(Math.round(r.score))}</span></li>
        ))}
      </ol>
      <p className="iso-nudge"><Icon icon={TrendingUp} size={18} /><span>{cc.text}</span></p>
      <a className="iso-box" href="#/leaderboard?tab=challenge">
        <Icon icon={Timer} />
        <span><b>Weekly challenge</b><br />{weekly.prompt}<br /><span className="ds-mono iso-box__mint">{weeklyCount(posts, entered).toLocaleString("en-US")}</span> entries · Closes in <span className="ds-mono">{left(weekly.closes - nowClock())}</span></span>
      </a>
      <a className="iso-box" href="#/leaderboard?tab=rate">
        <Icon icon={Swords} />
        <span><b>Rate 10 pairs</b><br />Pick the better shot, earn <span className="ds-mono">5</span> credits<br /><span className="ds-mono">{pairs % 10}/10</span> this round</span>
      </a>
      {!inline && <AdCard />}
      </div>
    </aside>
  );
}

// For You and Following. Equal-width tabs with a sliding mint underline. From 600px up each post
// carries the pair inside its media column (left 50%, translateX(-50%), 24px above the media), so it is
// centered on the media by construction. On phones and on empty screens the overlay copy shows instead.
function FeedTabs({ following, layoutId = "feed-tab" }) {
  const tabs = [["#/feed", "For You", !following], ["#/feed/following", "Following", following]];
  return (
    <nav className="iso-feedtabs" role="tablist" aria-label="Feed">
      {tabs.map(([href, label, on]) => (
        <a key={href} role="tab" href={href} aria-selected={on} className="iso-feedtabs__tab">
          {label}
          {on && <motion.span layoutId={layoutId} className="iso-feedtabs__ind" aria-hidden="true" transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }} />}
        </a>
      ))}
    </nav>
  );
}

export function FeedPage({ route, openSearch }) {
  const all = useFeedPosts();
  const compact = useMediaQuery("(max-width: 599px)");
  const panelMode = useMediaQuery("(min-width: 1200px)"); // same breakpoint that shows the side panel
  const follows = useStore((s) => s.follows);
  const following = route.sub === "following";
  const forceEmpty = route.query.get("empty") === "1";
  const list = useMemo(() => {
    if (following) return forceEmpty ? [] : all.filter((p) => follows[p.handle] || p.mine || p.repostedBy).sort((a, b) => b.publishedAt - a.publishedAt);
    return orderForYou(all);
  }, [all, following, follows, forceEmpty]);
  // On compact screens one compact card (This week, Weekly challenge or Rate, in turn) follows every eighth post.
  // For You carries a sample sponsored post after post 3, then every 9 posts. Hide ad removes it for the session.
  const [adsHidden, setAdsHidden] = useState(false);
  const items = useMemo(() => {
    const base = compact && !forceEmpty ? list.flatMap((p, i) => (i % 8 === 7 ? [p, { card: true, id: "card-" + i, slot: Math.floor(i / 8) }] : [p])) : list;
    return following || forceEmpty || adsHidden ? base : withAds(base);
  }, [list, compact, forceEmpty, following, adsHidden]);
  const [active, setActive] = useState(0);
  const [shootIdx, setShootIdx] = useState({});
  const scroller = useRef(null);
  const mainRef = useRef(null);
  const setIdx = useCallback((id, n) => setShootIdx((s) => ({ ...s, [id]: n })), []);

  useEffect(() => {
    const root = scroller.current;
    if (!root) return;
    root.scrollTop = 0;
    setActive(0);
    const want = route.query.get("post");
    if (want) { const i = items.findIndex((p) => p.id === want); if (i > 0) setTimeout(() => root.querySelector(`[data-index="${i}"]`)?.scrollIntoView(), 50); }
  }, [following, forceEmpty, route.query.get("post")]);

  useEffect(() => {
    const root = scroller.current;
    if (!root) return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting && e.intersectionRatio > 0.55) setActive(Number(e.target.dataset.index)); });
    }, { root, threshold: [0.55, 0.8] });
    root.querySelectorAll("[data-index]").forEach((n) => io.observe(n));
    return () => io.disconnect();
  }, [items, active]);

  useEffect(() => {
    const k = (e) => {
      if (document.querySelector(".ds-sheet, .iso-cdrawer")) return;
      if (/input|textarea|select/i.test(e.target.tagName) || e.target.isContentEditable || e.target.closest?.("[role=dialog]")) return;
      const root = scroller.current;
      if (!root) return;
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        const next = Math.min(items.length - 1, Math.max(0, active + (e.key === "ArrowDown" ? 1 : -1)));
        root.querySelector(`[data-index="${next}"]`)?.scrollIntoView({ behavior: "smooth" });
      } else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        const p = items[active];
        if (p?.items?.length > 1) { e.preventDefault(); const cur = shootIdx[p.id] || 0; setIdx(p.id, (cur + (e.key === "ArrowRight" ? 1 : -1) + p.items.length) % p.items.length); }
      }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [items, active, shootIdx, setIdx]);

  // The current post is full strength; the peeking neighbours are dimmed (CSS).
  useEffect(() => {
    scroller.current?.querySelectorAll(":scope > [data-index]").forEach((n) => n.toggleAttribute("data-current", Number(n.dataset.index) === active));
  }, [active, items]);

  const current = items[active]?.card || items[active]?.ad ? null : items[active];
  // While Comments or Share is open in the side panel, an ad or card on screen keeps the last post in the
  // panel, so the column never changes width (and the tabs never move) because of scrolling.
  const lastPost = useRef(null);
  if (current) lastPost.current = current;
  const panelPost = current || lastPost.current;

  // The tabs are centered on the feed column, never on a post: every post's media is centered in the
  // same column (CSS), so tabs and media share one center whatever the ratio. The center is recomputed
  // only when the column itself changes size (window resize, side panel, sidebar collapse), never on
  // scroll, snap or post change. The first placement doesn't animate; later ones slide (transform, 150ms).
  useLayoutEffect(() => {
    const main = mainRef.current;
    if (!main) return;
    const place = () => main.style.setProperty("--cx", `${Math.round(main.clientWidth / 2)}px`);
    place();
    const t = requestAnimationFrame(() => main.setAttribute("data-tabs-ready", ""));
    const ro = new ResizeObserver(place);
    ro.observe(main);
    return () => { cancelAnimationFrame(t); ro.disconnect(); };
  }, []);

  // Comments and Share share one panel slot. Wide screens show it in the side panel for whichever
  // post is on screen. Narrower screens use a right drawer (600px and up) or a bottom sheet (compact).
  const [panel, setPanel] = useState(null); // { kind, id }
  const pTrigger = useRef(null);
  const closeRef = useRef(null);
  const panelId = panel ? (panelMode ? panelPost?.id ?? null : panel.id) : null;
  const closePanel = useCallback(() => {
    const kind = panel?.kind;
    setPanel(null);
    const btn = scroller.current?.querySelector(`[data-index="${active}"] [data-${kind === "share" ? "share" : "comment"}]`) || pTrigger.current;
    btn?.focus({ preventScroll: true });
  }, [active, panel]);
  const cctx = useMemo(() => ({
    isOpen: (kind, id) => Boolean(panel && panel.kind === kind && panelId === id),
    toggle(kind, post, el) {
      pTrigger.current = el;
      if (panel && panel.kind === kind && panelId === post.id) { setPanel(null); return; }
      setPanel({ kind, id: post.id });
    },
  }), [panel, panelId]);
  useEffect(() => { if (panel && panelMode) closeRef.current?.focus({ preventScroll: true }); }, [panel?.kind, panelMode]);
  useEffect(() => {
    if (!panel || !panelMode) return;
    const k = (e) => { if (e.key === "Escape" && !document.querySelector(".iso-rail__pop, [role=dialog]")) { e.preventDefault(); closePanel(); } };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [panel, panelMode, closePanel]);
  useEffect(() => { setPanel(null); }, [following, forceEmpty]);
  const pPost = panel ? all.find((p) => p.id === panel.id) || null : null;
  const suggestions = useMemo(() => [...new Map(all.map((p) => [p.handle, p])).values()].filter((p) => !p.mine && !follows[p.handle]).slice(0, 6), [all, follows]);

  return (
    <CommentsCtx.Provider value={cctx}>
    <div className="iso-feed">
      <div className="iso-feed__body">
        <div className="iso-feed__main" ref={mainRef}>
        {/* One tab bar for the whole feed: a solid strip above the scroller; posts scroll and snap under it. */}
        <div className="iso-feed__top">
          <button type="button" className="iso-iconbtn iso-feed__search" aria-label="Search and explore" onClick={openSearch}><Icon icon={Search} /></button>
          <FeedTabs following={following} />
        </div>
        <div className="iso-feedscroll" ref={scroller} tabIndex={-1} onClickCapture={(e) => {
          // The dimmed peek of the next (or previous) post: a click brings it up instead of acting on it.
          const sec = e.target.closest?.("[data-index]");
          if (!sec || Number(sec.dataset.index) === active) return;
          e.preventDefault(); e.stopPropagation();
          sec.scrollIntoView({ behavior: reduced() ? "auto" : "smooth" });
        }}>
          {items.length === 0 && (
            <section className="iso-post iso-post--empty">
              <div className="iso-empty">
                <h2>{forceEmpty ? "Nothing here yet" : "Follow photographers to fill this feed"}</h2>
                <p>Pick a few photographers. Their posts land here.</p>
                <ul className="iso-empty__list">
                  {suggestions.map((p) => (
                    <li key={p.handle}><Avatar name={p.author} src={p.avatar} size={40} /><a href={`#/${p.handle}`}>{p.handle}</a><Follow handle={p.handle} size="sm" /></li>
                  ))}
                </ul>
                <DsButton variant="ghost" as="a" href="#/feed">Back to For You</DsButton>
              </div>
            </section>
          )}
          {items.map((p, i) => (
            p.card ? <section key={p.id} className="iso-post iso-post--card" data-index={i}><CompactCard slot={p.slot} /></section>
            : p.ad ? <AdScreen key={p.id} item={p} index={i} onHide={() => setAdsHidden(true)} />
            : Math.abs(i - active) <= 1
              ? <PostScreen key={p.id} post={p} index={i} active={i === active} idx={Math.min(shootIdx[p.id] || 0, p.items.length - 1)} setIdx={setIdx} />
              : <section key={p.id} className="iso-post" data-index={i} aria-hidden="true" />
          ))}
          {items.length > 0 && <p className="iso-feedend"><span>You're all caught up</span><span aria-hidden="true">·</span><a href="#/explore">Explore more<Icon icon={ChevronRight} size={16} /></a></p>}
        </div>
        </div>
        <SidePanel open={panelMode && panel && panelPost ? { kind: panel.kind, post: panelPost, onClose: closePanel, closeRef } : null} />
      </div>
      {!panelMode && pPost && (compact
        ? (panel.kind === "share"
          ? <ShareBottomSheet post={pPost} open onOpenChange={(v) => !v && closePanel()} />
          : <CommentsSheet post={pPost} open onOpenChange={(v) => !v && closePanel()} />)
        : <PanelDrawer kind={panel.kind} post={pPost} open onOpenChange={(v) => !v && closePanel()} />)}
    </div>
    </CommentsCtx.Provider>
  );
}
