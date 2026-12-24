import { metaLine } from "./categories";
import React, { useMemo, useRef, useState } from "react";
import { FitImg } from "./media";
import { SwapGrid, useScrollAnchor } from "./motion";
import { ArrowUpRight, Repeat2, Send } from "lucide-react";
import { DsButton, DsTabs, DsTabsList, DsTabsTrigger, Icon, RankBadge, ToolGlyph, useToast } from "@/shared/design";
import { ToolLogo } from "./toolLogos";
import { TYPE_BY_ID, editHref, findTool, madeWithFor, toolHref, toolStats, originalPost, postScore, handleOf } from "./data";
import { actions, useStore } from "./store";
import { PostCard, EmptyState } from "./Cards";
import { toolCreatorRows } from "./boards";
import { Avatar, Stars, pad2, Follow } from "./ui";
import { usePosts } from "./posts";
import { useShare } from "./ShareSheet";
import { periodWeight } from "./data";

// Like TikTok's sound page, for a tool. Opened from the tool disc, a #tag, or View examples.
export function MadeWithPage({ route }) {
  const tool = findTool(route.id);
  if (!tool) return <div className="iso-page"><h1 className="iso-h1">Tool not found</h1><a className="iso-link" href="#/tools">Browse tools</a></div>;
  return <MadeWithInner key={tool.id} tool={tool} />;
}

function MadeWithInner({ tool }) {
  const toast = useToast();
  const shareSheet = useShare();
  const posts = usePosts();
  const follows = useStore((s) => s.follows);
  const [tab, setTab] = useState("top");
  const st = toolStats(tool);
  const rank = useMemo(() => toolCreatorRows(posts, "month").find((r) => r.name === tool.creator)?.rank, [posts, tool]);
  const all = useMemo(() => madeWithFor(tool), [tool, posts]);
  const list = useMemo(() => {
    let l = [...all];
    if (tab === "top") l.sort((a, b) => postScore(b) - postScore(a));
    if (tab === "new") l.sort((a, b) => b.publishedAt - a.publishedAt);
    if (tab === "week") l = l.filter((p) => periodWeight(p, "week") > 0).sort((a, b) => postScore(b) - postScore(a));
    if (tab === "following") l = l.filter((p) => follows[p.handle]);
    return l;
  }, [all, tab, follows]);
  const original = originalPost(tool);
  const inputs = (tool.collection ? tool.collectionExamples : tool.inputs.map((i) => ({ src: i.example, alt: i.name }))).filter((i) => i.src);
  const share = () => shareSheet(original);
  const rowRef = useRef(null);
  const anchor = useScrollAnchor(rowRef);
  return (
    <div className="iso-page iso-page--wide iso-mw">
      <header className="iso-mwhead">
        <div className="iso-mwhead__disc" style={{ backgroundImage: `url(${tool.poster || tool.after})` }} role="img" aria-label={`${tool.name} artwork`} />
        <div className="iso-mwhead__info">
          <span className="iso-typelabel"><ToolLogo tool={tool} size={24} />{metaLine(tool, TYPE_BY_ID[tool.type].single)}</span>
          <h1 className="iso-h1">{tool.name}</h1>
          <p className="iso-mwhead__by">By <a href={`#/${tool.creatorHandle}`} className="iso-cmeta__who"><Avatar name={tool.creator} handle={tool.creatorHandle} size={24} /><span>{tool.creatorHandle}</span></a> <Follow handle={tool.creatorHandle} size="sm" className="iso-mwhead__follow" />{rank && <> <RankBadge rank={rank} /> <span className="iso-mwhead__rank">tool creator this month</span></>}</p>
          <p className="iso-mwhead__stats ds-mono"><span>{st.usedIn.toLocaleString("en-US")} uses</span><span>{st.recreated.toLocaleString("en-US")} recreations</span><span><Stars value={tool.rating} size={14} /> {tool.rating.toFixed(1)}</span></p>
          <div className="iso-mwhead__inputs" aria-label="Inputs in order">
            {inputs.slice(0, 8).map((i, n) => <span key={n} className="iso-mini iso-fithost" title={i.alt}><FitImg src={i.src} alt={i.alt || `Input ${n + 1}`} frame={3 / 2} /><span className="ds-mono">{pad2(n + 1)}</span></span>)}
            {inputs.length > 8 && <span className="iso-mini iso-mini--more ds-mono">+{inputs.length - 8}</span>}
          </div>
        </div>
        <div className="iso-mwhead__acts">
          <a className="ds-btn ds-btn--primary btn-stars" href={editHref(tool, `orig-${tool.id}`)}>
            <span className="btn-stars__field" aria-hidden="true" />
            <span className="btn-stars__content"><Icon icon={Repeat2} />Recreate<span className="ds-cost ds-mono">{tool.cost}</span></span>
          </a>
          <DsButton variant="secondary" as="a" href={toolHref(tool)}><Icon icon={ArrowUpRight} />Open tool page</DsButton>
          <DsButton variant="secondary" onClick={share}><Icon icon={Send} />Share</DsButton>
        </div>
      </header>
      <DsTabs slideId="madewith-tab" value={tab} onValueChange={(v) => anchor(() => setTab(v))}>
        <DsTabsList ref={rowRef}>
          <DsTabsTrigger value="top">Top</DsTabsTrigger><DsTabsTrigger value="new">New</DsTabsTrigger>
          <DsTabsTrigger value="week">This week</DsTabsTrigger><DsTabsTrigger value="following">Following</DsTabsTrigger>
        </DsTabsList>
      </DsTabs>
      <SwapGrid gridKey={tab} className="iso-grid" items={[{ pinned: true, p: original }, ...(list.length ? list.map((p) => ({ p })) : [{ empty: true }])]}
        getKey={(x) => (x.pinned ? "pinned" : x.empty ? "empty" : x.p.id)} cellClass={(x) => (x.empty ? "iso-cell--fill" : "")}
        cellProps={(x) => (x.empty ? { "data-n": 1, style: { "--n": 1 } } : null)}
        render={(x) => (x.pinned ? <PostCard post={x.p} className="iso-pinned"><span className="iso-pin">Tool creator’s original</span></PostCard>
          : x.empty ? <EmptyState title="Nothing here yet" text={tab === "following" ? "Follow photographers to see their posts with this tool." : "No posts in this window."} />
          : <PostCard post={x.p} />)} />
      <div className="iso-mwbar ds-glass">
        <a className="ds-btn ds-btn--primary btn-stars" href={editHref(tool, `orig-${tool.id}`)}>
          <span className="btn-stars__field" aria-hidden="true" />
          <span className="btn-stars__content"><Icon icon={Repeat2} />Recreate<span className="ds-cost ds-mono">{tool.cost}</span></span>
        </a>
        <DsButton variant="secondary" size="icon" aria-label="Share" onClick={share}><Icon icon={Send} /></DsButton>
      </div>
    </div>
  );
}
