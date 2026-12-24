import React, { useEffect, useMemo, useState } from "react";
import { Camera, ChevronRight, MapPin } from "lucide-react";
import { Icon } from "@/shared/design";
import { compact, isRising, tools } from "./data";
import { useStore } from "./store";
import { usePosts } from "./posts";
import { personByKey } from "./people";
import { profileEngagement } from "./mockEngagement";
import { AchievementsSection, FeaturedBadges } from "./AchievementsUI";
import { ME } from "./data";
import { Avatar, Follow, RisingBadge } from "./ui";
import { PostCard, EmptyState } from "./Cards";
import { ToolCard } from "./Tools";
import { AchievementsRow, FollowListSheet, StatCard, StatGrid, myPoints } from "./ProfileBits";
import { myStats, shooterRows } from "./boards";


// Photographer or tool creator page. Lightweight on purpose: portfolios are out of scope.
export function ProfilePage({ route }) {
  const handle = route.handle;
  const posts = usePosts();
  const followed = useStore((s) => !!s.follows[handle]);
  const mine = useMemo(() => posts.filter((p) => p.handle === handle), [posts, handle]);
  const made = useMemo(() => tools.filter((t) => t.creatorHandle === handle), [handle]);
  // "+3 more tools" on the Leaderboard opens the profile at its Tools section.
  const at = route.query?.get("at");
  useEffect(() => {
    if (at !== "tools") return;
    const id = setTimeout(() => document.getElementById("tools")?.scrollIntoView({ block: "start", behavior: "auto" }), 60);
    return () => clearTimeout(id);
  }, [at, handle]);
  const name = mine[0]?.author || made[0]?.creator || handle.slice(1);
  const person = personByKey(handle);
  const eng = profileEngagement(handle);
  // Followers include you once you follow them, so the number moves with the Follow button.
  const followers = eng.followers + (followed ? 1 : 0);
  const recreations = mine.reduce((a, p) => a + (p.recreations || 0), 0) + made.reduce((a, t) => a + t.recreated, 0);
  // Your own profile shows the same numbers as Your gallery.
  const state = useStore();
  const isMe = handle === ME.handle;
  const mineStats = useMemo(() => (isMe ? myStats(shooterRows(posts, "month", state), posts) : null), [isMe, posts, state.liked, state.elo]);
  const recre = state.recreations || {};
  const postCount = isMe ? mineStats.posts : mine.length;
  const avg = isMe ? mineStats.avg : mine.length ? mine.reduce((a, p) => a + (p.rating || 0), 0) / mine.length : 0;
  const recCount = isMe ? mineStats.recreated + Object.values(recre).reduce((a, b) => a + b, 0) : recreations;
  const [list, setList] = useState(null);
  const toPosts = () => document.getElementById("posts")?.scrollIntoView({ block: "start" });
  return (
    <div className="iso-page iso-page--wide">
      <header className="iso-ghead">
        <Avatar name={name} handle={handle} size={72} ring />
        <div className="iso-ghead__who">
          <h1 className="iso-h1">{person?.name || name}</h1>
          <p className="iso-sub">{handle} {isRising(name) && mine.length > 0 && <RisingBadge />}</p>
        </div>
        {handle !== ME.handle && <Follow handle={handle} size="chip" className="iso-ghead__follow" />}
      </header>
      {person && (person.bio || person.city) && (
        <div className="iso-pbio">
          {person.bio && <p className="iso-pbio__text">{person.bio}</p>}
          <ul className="iso-pbio__facts">
            {person.city && <li className="iso-locmeta" title={person.city}><Icon icon={MapPin} size={16} /><span>{person.city}</span></li>}
            {person.since && <li>Shooting since <span className="ds-mono">{person.since}</span></li>}
            {person.gear && <li><Icon icon={Camera} size={16} />{person.gear}</li>}
          </ul>
          {person.tags?.length > 0 && <ul className="iso-lbtags" aria-label="Shoots">{person.tags.map((t) => <li key={t}>{t}</li>)}</ul>}
        </div>
      )}
      <AchievementsRow handle={handle} next={isMe ? { label: "Top 5 this month", points: myPoints(mineStats, state) } : null} />
      <StatGrid n={avg ? 5 : 4} className="iso-pstatgrid">
        <StatCard label={postCount === 1 ? "Post" : "Posts"} value={postCount} onClick={postCount ? toPosts : undefined} />
        <StatCard label="Followers" value={followers} onClick={() => setList("followers")} />
        <StatCard label="Following" value={eng.following} onClick={() => setList("following")} />
        <StatCard label="Recreations" value={recCount} tip="Times others recreated their work" />
        {avg > 0 && <StatCard label="Avg rating" value={avg} rating />}
      </StatGrid>
      <FollowListSheet handle={handle} kind={list} onClose={() => setList(null)} />
      <AchievementsSection handle={handle} />
      {(made.length > 0 || handle === ME.handle) && <><div className="iso-sechead"><h2 className="iso-h2 iso-anchor" id="tools">Tools</h2>{handle === ME.handle && <a className="iso-link" href="#/create-tool">Create a tool<Icon icon={ChevronRight} size={16} /></a>}</div>{made.length ? <div className="iso-specgrid">{made.map((t) => <ToolCard key={t.id} tool={t} />)}</div> : <p className="iso-sub">Tools you publish show up here, and in Tools for everyone.</p>}</>}
      {mine.length > 0 && <><h2 className="iso-h2 iso-anchor" id="posts">Posts</h2><div className="iso-grid">{mine.map((p) => <PostCard key={p.id} post={p} showShooter={false} />)}</div></>}
      {!mine.length && !made.length && <EmptyState title="Nothing here yet" text="This photographer hasn't posted yet. Their posts will show here." />}
    </div>
  );
}
