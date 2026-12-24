import React, { useMemo, useRef, useState } from "react";
import { FitImg } from "./media";
import { SwapGrid, useScrollAnchor } from "./motion";
import { Award, BriefcaseBusiness, ChevronRight, Eye, Heart, Maximize2, MessageCircle, Repeat2, Send, Star, BarChart3, UserPlus } from "lucide-react";
import { FeaturedBadges } from "./AchievementsUI";
import { useAchievementsFor, TOTAL_BADGES } from "./achievements";
import { DsButton, DsTabs, DsTabsList, DsTabsTrigger, Icon } from "@/shared/design";
import { CLOCK, ME, ago, compact, postsForTool, toolById, toolHref } from "./data";
import { profileEngagement } from "./mockEngagement";
import { ActivityStrip } from "./Activity";
import { AchievementsRow, StatCard, StatGrid, myPoints } from "./ProfileBits";
import { actions, likesOf, useStore } from "./store";
import { usePosts } from "./posts";
import { shooterRows, myStats } from "./boards";
import { Avatar, InfoPop, ToolChip, useCountUp } from "./ui";
import { MediaTile } from "./tile";
import { PostCard, postHref, EmptyState, recreationsOf, ViewAllLink } from "./Cards";

// Same movement the Leaderboard shows for you, so the two never disagree.
const moveText = (m) => (!m || m.isNew ? "" : m.n > 0 ? `↑ ${m.n} since last month` : m.n < 0 ? `↓ ${-m.n} since last month` : "");

function Tile({ g, post }) {
  const published = g.status === "published";
  const state = useStore();
  const tool = toolById.get(g.toolId);
  const href = published ? `#/post/${g.postId}` : tool ? toolHref(tool) : "#/tools";
  return (
    <article className="iso-card iso-gtile">
      <div className="iso-card__link iso-lift iso-gtile__media">
        <MediaTile type={g.video ? "video" : "photo"} still={g.poster || g.src} before={undefined} poster={g.poster} video={g.video} duration={g.duration} alt={g.alt || g.title}>
          <span className="iso-gtile__status ds-mono" data-shared={published}>{published ? "Posted" : "Not posted"}</span>
        </MediaTile>
        <div className="iso-gtile__acts">
          {!published && <a className="iso-gtile__act iso-gtile__act--mint" href={`#/publish?item=${g.id}`}><Icon icon={Send} size={14} />Post</a>}
          {published && <a className="iso-gtile__act" href={href}><Icon icon={BarChart3} size={14} />Stats</a>}
          <a className="iso-gtile__act" href={href}><Icon icon={Maximize2} size={14} />Open</a>
        </div>
      </div>
      <div className="iso-card__cap">
        <span className="iso-card__title">{g.property}</span>
        <span className="iso-card__line">{tool?.name}</span>
        {published && post && (
          <span className="iso-card__line iso-gtile__stats ds-mono">
            <span aria-label={`${post.views} views`}><Icon icon={Eye} size={14} />{compact(post.views || 0)}</span>
            <span aria-label={`${likesOf(post, state)} likes`}><Icon icon={Heart} size={14} />{compact(likesOf(post, state))}</span>
          </span>
        )}
      </div>
    </article>
  );
}

export function GalleryPage() {
  const state = useStore();
  const posts = usePosts();
  const [tab, setTab] = useState("all");
  const rowRef = useRef(null);
  const anchor = useScrollAnchor(rowRef);
  const rows = useMemo(() => shooterRows(posts, "month", state), [posts, state.liked, state.elo]);
  const stats = myStats(rows, posts);
  const drafts = state.gallery.filter((g) => g.status !== "published");
  const recre = state.recreations;
  const myRecreated = stats.recreated + Object.values(recre).reduce((a, b) => a + b, 0);
  const points = myPoints(stats, state);
  const myAch = useAchievementsFor(ME.handle);
  const groups = useMemo(() => {
    const by = new Map();
    state.gallery.forEach((g) => by.set(g.property, [...(by.get(g.property) || []), g]));
    return [...by.entries()];
  }, [state.gallery]);
  const myPosts = posts.filter((p) => p.handle === ME.handle);
  // Other people's posts with the tools you used: unique posts, at most two per person.
  const recreations = useMemo(() => {
    const seen = new Set(), per = {};
    return myPosts.flatMap((mp) => {
      const t = mp.items[0]?.tool;
      return t ? recreationsOf(mp, mp.items[0], t, posts, 4).map(({ p }) => ({ p, of: mp })) : [];
    }).filter(({ p }) => {
      if (seen.has(p.id) || (per[p.handle] || 0) >= 2) return false;
      seen.add(p.id); per[p.handle] = (per[p.handle] || 0) + 1; return true;
    }).slice(0, 12);
  }, [myPosts.length, posts]);

  // The tool behind most recreations of your posts, for "View all N with Tool". Same counts as the Recreations KPI.
  const topRec = useMemo(() => {
    const by = new Map();
    myPosts.forEach((p) => { const t = p.items[0]?.tool; if (t) by.set(t.id, { tool: t, n: (by.get(t.id)?.n || 0) + (p.recreations || 0) }); });
    by.forEach((v, id) => { v.n += recre[id] || 0; });
    return [...by.values()].sort((a, b) => b.n - a.n)[0] || null;
  }, [myPosts.length, posts, recre]);

  let list = state.gallery;
  if (tab === "photos") list = list.filter((g) => !g.video);
  if (tab === "videos") list = list.filter((g) => g.video);
  if (tab === "unshared") list = drafts;

  return (
    <div className="iso-page iso-page--wide">
      <header className="iso-ghead">
        <Avatar name={ME.name} handle={ME.handle} size={72} ring />
        <div className="iso-ghead__who"><h1 className="iso-h1">Your gallery</h1><p className="iso-sub">{ME.handle} · {ME.city} · shooting since {ME.since}</p><p className="iso-sub"><span className="ds-mono">{compact(profileEngagement(ME.handle).followers)}</span> followers · <span className="ds-mono">{profileEngagement(ME.handle).following}</span> following</p></div>
      </header>

      <AchievementsRow handle={ME.handle} next={{ label: "Top 5 this month", points }} />
      <StatGrid n={4}>
        <StatCard label="Posts" value={stats.posts} onClick={() => document.getElementById("gallery-grid")?.scrollIntoView({ block: "start" })} />
        <StatCard label="Avg rating" value={stats.avg} rating />
        <StatCard label="Recreations" value={myRecreated} tip="Times others recreated your work" />
        <StatCard label="Rank this month" value={stats.rank || 0} prefix="#" delta={moveText(rows.find((r) => r.me)?.move)} />
      </StatGrid>

      <ActivityStrip />

      {drafts.length > 0 && (
        <section className="iso-ready" aria-label="Ready to post">
          <div className="iso-ready__stack">{drafts.slice(0, 3).map((g, i) => <span key={g.id} className="iso-fithost" style={{ "--i": i }}><FitImg src={g.src} frame={3 / 2} /></span>)}</div>
          <p><b>{drafts.length} result{drafts.length > 1 ? "s" : ""} ready to post.</b> Posting today counts toward this week's leaderboard.</p>
          <DsButton variant="primary" as="a" href="#/publish"><Icon icon={Send} />Post to feed</DsButton>
        </section>
      )}

      <div id="gallery-grid" className="iso-anchor" />
      <DsTabs slideId="gallery-tab" value={tab} onValueChange={(v) => anchor(() => setTab(v))}>
        <DsTabsList ref={rowRef}>
          <DsTabsTrigger value="all">All</DsTabsTrigger>
          <DsTabsTrigger value="shoots">Shoots</DsTabsTrigger>
          <DsTabsTrigger value="photos">Photos</DsTabsTrigger>
          <DsTabsTrigger value="videos">Videos</DsTabsTrigger>
          <DsTabsTrigger value="unshared"><span className="iso-tabtrig">Not posted {drafts.length > 0 && <span className="iso-count ds-mono">{drafts.length}</span>}</span></DsTabsTrigger>
          <DsTabsTrigger value="recreations">Recreations of my work</DsTabsTrigger>
        </DsTabsList>
      </DsTabs>

      {tab === "recreations" && recreations.length > 0 && (
        <div className="iso-recs__head iso-galrecs__head">
          <h2 className="iso-recs__h"><span className="ds-mono">{myRecreated.toLocaleString("en-US")}</span> {myRecreated === 1 ? "recreation" : "recreations"} of your work</h2>
          {topRec && topRec.n > 0 && <ViewAllLink n={topRec.n} tool={topRec.tool} withName />}
        </div>
      )}
      {tab === "recreations" && recreations.length === 0 ? <EmptyState title="No recreations yet" text="When someone recreates your work, it shows here." />
        : tab !== "shoots" && tab !== "recreations" && list.length === 0 ? <EmptyState title="Nothing here yet" text="Make a result in Tools and it lands here." action={<DsButton variant="secondary" as="a" href="#/tools">Browse tools</DsButton>} />
        : (
        <SwapGrid gridKey={tab} className="iso-grid"
          items={tab === "shoots" ? groups.map(([name, items]) => ({ k: "s" + name, name, items })) : tab === "recreations" ? recreations.map((r) => ({ k: r.p.id + r.of.id, ...r })) : list.map((g) => ({ k: g.id, g }))}
          getKey={(x) => x.k}
          render={(x) => tab === "shoots" ? (
            <article className="iso-card">
              <a className="iso-card__link iso-lift" href={x.items.every((g) => g.status === "published") && x.items[0].postId ? `#/post/${x.items[0].postId}` : `#/publish?shoot=${encodeURIComponent(x.name)}`}>
                <MediaTile type="shoot" still={x.items[0].src} photos={x.items.map((g) => g.poster || g.src)} count={x.items.length} alt={x.name} />
              </a>
              <div className="iso-card__cap"><span className="iso-card__title">{x.name}</span><span className="iso-card__line">{x.items.filter((g) => g.status !== "published").length} not posted</span></div>
            </article>
          ) : tab === "recreations" ? <PostCard post={x.p}><span className="iso-card__line">Recreation of your {x.of.property}</span></PostCard>
            : <Tile g={x.g} post={x.g.postId ? posts.find((p) => p.id === x.g.postId) : null} />} />
      )}
    </div>
  );
}
