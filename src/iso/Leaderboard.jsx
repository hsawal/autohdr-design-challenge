import { catsOf, metaLine } from "./categories";
import { RateBattle } from "./RateBattle";
import { WeeklyChallenge } from "./Challenge";
import { FeaturedBadges } from "./AchievementsUI";
import { useAchievementsFor } from "./achievements";
import { pairVotes, RATING_NOW } from "./mockEngagement";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { FitImg } from "./media";
import { ArrowDown, ArrowUp, Calendar, Camera, ChevronRight, Crown, Flame, Info, MapPin, Sprout, Swords, Timer, Trophy, Wrench } from "lucide-react";
import { ToolGlyph } from "@/shared/design";
import { TYPE_BY_ID, ago, editHref, oneLiner, toolHref } from "./data";
import { bringOf } from "./Tools";
import { ToolLogo } from "./toolLogos";
import { RatingBars } from "./ToolPage";
import { postHref } from "./Cards";
import { Rating, Stars } from "./ui";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { PickerList, PickerTray, Segmented, SplitWipe, DsButton, DsTabs, DsTabsList, DsTabsTrigger, DsTabsContent, Icon, Sheet, VotePair, useToast } from "@/shared/design";
import { cn } from "@/shared/utils/cn";
import { CLOCK, DAY, ME, compact, hash, isRising } from "./data";
import { actions, eloOf, useStore } from "./store";
import { usePosts } from "./posts";
import { newRows, profileOf, shooterRows, toolCreatorRows } from "./boards";
import { Avatar, Follow, InfoPop, useCountdown, nextMidnight } from "./ui";
import { PostCard, EmptyState } from "./Cards";
import { StickyBar } from "./motion";
import { useRemembered } from "./nav";

const BOARDS = [
  { value: "photographers", label: "Photographers", icon: Camera },
  { value: "tools", label: "Tool creators", icon: Wrench },
  { value: "rising", label: <><span className="iso-lbseg__long">Rising photographers</span><span className="iso-lbseg__short">Rising</span></>, icon: Sprout },
];
const OLD_BOARD = { shooters: "photographers", new: "rising" };
const LB_PERIODS = [["week", "This week"], ["month", "This month"], ["all", "All time"]];
const PHRASE = { week: "this week", month: "this month", all: "all time" };
// When each period resets, from the demo clock: weeks reset on Monday, months on the 1st.
const NEXT_MONTH = new Date(new Date(CLOCK).getFullYear(), new Date(CLOCK).getMonth() + 1, 1);
const PERIOD_META = { week: "Resets Monday", month: `Resets ${NEXT_MONTH.toLocaleDateString("en-US", { month: "short", day: "numeric" })}`, all: "" };
const pts = (n) => compact(Math.round(n));

function firstPostText(t) {
  const d = Math.max(1, Math.round((CLOCK - t) / DAY));
  if (d < 14) return `First post ${d} days ago`;
  if (d < 60) return `First post ${Math.round(d / 7)} weeks ago`;
  return `First post ${Math.round(d / 30)} months ago`;
}
// Movement since the last period comes from boards.js (withMoves), so it always fits the board size.
const moveOf = (r) => r.move || { n: 0 };
function Move({ m }) {
  if (m.isNew) return <span className="iso-lbmove" data-dir="new">new</span>;
  if (!m.n) return <span className="iso-lbmove" data-dir="same" aria-label="No change">same</span>;
  return <span className="iso-lbmove ds-mono" data-dir={m.n > 0 ? "up" : "down"} role="img" aria-label={`${m.n > 0 ? "Up" : "Down"} ${Math.abs(m.n)} places`}><Icon icon={m.n > 0 ? ArrowUp : ArrowDown} size={16} />{Math.abs(m.n)}</span>;
}
function metaOf(r, board) {
  if (board === "rising") return firstPostText(r.first);
  return profileOf(r.handle).city;
}
const tagsOf = (r, board) => (board === "tools" ? r.tags || [] : profileOf(r.handle).tags);
function statsOf(r, board) {
  if (board === "tools") return [[r.tools, r.tools === 1 ? "tool" : "tools"], [compact(r.uses), "uses"], [compact(r.recreated), "recreations"]];
  return [[r.posts, r.posts === 1 ? "post" : "posts"], [<Rating value={r.avg} size="md" />, "rating"], [compact(r.recreations), "recreations"]];
}
function Who({ r, className }) {
  return <a className={className} href={`#/${r.handle}`}>{r.name}</a>;
}

// Covers. Photographers lead with their best-rated post. Tool creators show input and output side by side,
// both from the same tool example.
// Input and output of the same tool example in one frame, split down the middle.
function Diptych({ c, className }) {
  if (c.video) {
    return (
      <span className={cn("iso-lbcover iso-lbdip iso-lbdip--video", className)}>
        <video className="iso-lbdip__out" src={`${c.video}#t=${c.at}`} muted playsInline preload="metadata" aria-label={c.alt} />
        <span className="iso-lbdip__in"><img src={c.before} alt="" loading="lazy" decoding="async" draggable="false" /></span>
        <span className="iso-lbdip__line" aria-hidden="true" />
        <span className="iso-lbdip__lbl ds-mono" data-side="l">Input</span>
        <span className="iso-lbdip__lbl ds-mono" data-side="r">Output</span>
      </span>
    );
  }
  return (
    <SplitWipe className={cn("iso-lbcover iso-lbdip", className)} interactive={false} show before={c.before} after={c.src} alt={c.alt} ratio={3 / 2} fit="auto">
      <span className="iso-lbdip__lbl ds-mono" data-side="l">Input</span>
      <span className="iso-lbdip__lbl ds-mono" data-side="r">Output</span>
    </SplitWipe>
  );
}
function Cover({ r, split, className }) {
  const c = r.cover;
  if (!c) return <span className={cn("iso-lbcover iso-lbcover--empty", className)} />;
  if (c.diptych) return <Diptych c={c} className={className} />;
  if (split && c.before) return <SplitWipe className={cn("iso-lbcover", className)} before={c.before} after={c.src} alt={c.alt} ratio={3 / 2} fit="auto" />;
  return <span className={cn("iso-lbcover iso-fithost", className)}><FitImg src={c.src} alt={c.alt} /></span>;
}

function RankInfo({ board, period }) {
  return (
    <InfoPop label="How ranks work" id="iso-lbinfo">
      {board === "tools" ? `Tool creator ranks come from uses, recreations and ratings of the tools they made ${PHRASE[period]}.` : `Ranks come from ratings and recreations of your posts ${PHRASE[period]}.`}
    </InfoPop>
  );
}

const FollowBtn = ({ handle, size }) => <Follow handle={handle} size={size} />;

function Hero({ r, board, period }) {
  // Never longer than the person has been posting.
  const age = r.first != null ? Math.floor((CLOCK - r.first) / (7 * DAY)) : 52;
  // Photographers use the same weeks at #1 as their Held #1 badge, so the card and the badge agree.
  const ach = useAchievementsFor(r.handle);
  const weeks = board === "tools" ? Math.min(2 + (hash(r.handle + period + board) % 4), age) : ach?.stats.weeks ?? 0;
  return (
    <article className="iso-lbhero" data-me={r.me || undefined} data-me-anchor={r.me || undefined}>
      <span className="iso-lbhero__mw"><Cover r={r} className="iso-lbhero__media" /></span>
      <div className="iso-lbhero__body">
        <div className="iso-lbhero__top">
          <Avatar name={r.name} handle={r.handle} size={72} />
          <span className="iso-crown"><Icon icon={Crown} size={16} />#1 {PHRASE[period]}</span>
        </div>
        <div className="iso-lbhero__who">
          <h2 className="iso-lbhero__name"><Who r={r} /></h2>
          <p className="iso-lbhero__handle">{r.handle}</p>
          <FeaturedBadges handle={r.handle} className="iso-lbbadges" />
          {metaOf(r, board) && <p className="iso-lbmeta iso-locmeta" title={metaOf(r, board)}>{board === "rising" ? <Icon icon={Sprout} size={16} /> : <Icon icon={MapPin} size={16} />}<span>{metaOf(r, board)}</span></p>}
        </div>
        {tagsOf(r, board).length > 0 && <ul className="iso-lbtags" aria-label={board === "tools" ? "Makes" : "Shoots"}>{tagsOf(r, board).map((t) => <li key={t}>{t}</li>)}</ul>}
        <p className="iso-lbhero__pts"><span className="ds-mono">{pts(r.score)}</span> points</p>
        <dl className="iso-lbstats">{statsOf(r, board).map(([v, l]) => <div key={l}><dt>{l}</dt><dd className="ds-mono">{v}</dd></div>)}</dl>
        <p className="iso-lbhero__move">{weeks >= 2 ? `Held #1 for ${weeks} weeks` : "New at #1"}</p>
        <div className="iso-lbhero__acts">
          <a className="iso-link" href={`#/${r.handle}`}>View profile<Icon icon={ChevronRight} size={16} /></a>
          <FollowBtn handle={r.handle} />
        </div>
      </div>
    </article>
  );
}

function Runner({ r, board, period }) {
  return (
    <article className="iso-lbduo__card" data-me={r.me || undefined} data-me-anchor={r.me || undefined}>
      <span className="iso-lbduo__media"><Cover r={r} /><Avatar name={r.name} handle={r.handle} size={48} className="iso-lbover" /></span>
      <div className="iso-lbduo__body">
        <span className="iso-lbchip ds-mono">#{r.rank}</span>
        <h3 className="iso-lbname"><Who r={r} /></h3>
        <p className="iso-lbhandle">{r.handle}</p>
        <FeaturedBadges handle={r.handle} className="iso-lbbadges" />
        {metaOf(r, board) && <p className="iso-lbmeta iso-locmeta" title={metaOf(r, board)}>{board === "rising" ? <Icon icon={Sprout} size={16} /> : <Icon icon={MapPin} size={16} />}<span>{metaOf(r, board)}</span></p>}
        <p className="iso-lbpts"><span className="ds-mono">{pts(r.score)}</span> points</p>
        <FollowBtn handle={r.handle} size="sm" />
      </div>
    </article>
  );
}

function GridCard({ r, board, period }) {
  const tags = tagsOf(r, board).slice(0, 2);
  return (
    <li className="iso-lbcard" data-me={r.me || undefined} data-me-anchor={r.me || undefined}>
      <span className="iso-lbcard__media">
        <Cover r={r} split />
        <span className="iso-lbcard__rank ds-mono">#{r.rank}</span>
        <Avatar name={r.name} handle={r.handle} size={40} className="iso-lbover" />
      </span>
      <div className="iso-lbcard__body">
        <p className="iso-lbcard__who"><Who r={r} className="iso-lbname" /><span className="iso-lbhandle">{r.handle}</span>{r.me && <span className="iso-you">You</span>}</p>
        <FeaturedBadges handle={r.handle} className="iso-lbbadges" />
        {metaOf(r, board) && <p className="iso-lbmeta iso-locmeta" title={metaOf(r, board)}>{board === "rising" ? <Icon icon={Sprout} size={16} /> : <Icon icon={MapPin} size={16} />}<span>{metaOf(r, board)}</span></p>}
        {tags.length > 0 && <ul className="iso-lbtags">{tags.map((t) => <li key={t}>{t}</li>)}</ul>}
      </div>
      <footer className="iso-lbcard__foot"><span className="iso-lbpts"><span className="ds-mono">{pts(r.score)}</span> points</span><Move m={moveOf(r)} /><FollowBtn handle={r.handle} size="sm" /></footer>
    </li>
  );
}

// #13 and below: one compact row each, so a 24 person board stays scannable.
function ListRow({ r, board }) {
  return (
    <li className="iso-lbrow" data-me={r.me || undefined} data-me-anchor={r.me || undefined} tabIndex={r.me ? -1 : undefined}>
      <span className="iso-lbrow__rank ds-mono">#{r.rank}</span>
      <Avatar name={r.name} handle={r.handle} size={32} />
      <span className="iso-lbrow__who"><Who r={r} className="iso-lbname" />{r.me && <span className="iso-you">You</span>}<span className="iso-lbrow__meta iso-locmeta" title={metaOf(r, board)}>{board === "rising" ? <Icon icon={Sprout} size={14} /> : <Icon icon={MapPin} size={14} />}<span>{metaOf(r, board)}</span></span></span>
      <span className="iso-lbpts"><span className="ds-mono">{pts(r.score)}</span><span className="iso-lbrow__unit"> points</span></span>
      <Move m={moveOf(r)} />
    </li>
  );
}
const GRID_END = 12;

// ---------- Tool creators board ----------
// About the tools: each creator shows what they built in the Tools spec-card language (in and out
// thumbs, what you bring, a mono stats line), with numbers from the same source as the Tools cards.
const n0 = (n) => n.toLocaleString("en-US");
const plural = (n, one, many) => (n === 1 ? one : many);
function CreatorSummary({ r, className }) {
  return (
    <p className={cn("iso-tcsum ds-mono", className)}>
      <span>{r.tools} {plural(r.tools, "tool", "tools")}</span><i aria-hidden="true">·</i>
      <span>{compact(r.uses)} uses</span><i aria-hidden="true">·</i>
      <span>{n0(r.recreated)} {plural(r.recreated, "recreation", "recreations")}</span><i aria-hidden="true">·</i>
      <Rating value={r.avg} suffix=" avg" />
    </p>
  );
}
// "Trending" when this week is well ahead of last week, otherwise "Used N times today" when it is busy.
function Pulse({ x }) {
  if (x.trend >= 25) return <span className="iso-tcpulse"><Icon icon={ArrowUp} size={14} />Trending {x.trend}% this week</span>;
  if (x.usesToday >= 10) return <span className="iso-tcpulse">Used {x.usesToday} times today</span>;
  return null;
}
// One tool as a compact spec row with its logo. The whole row opens the Tool page. Rows sit inside a
// creator's own card, so they carry no "Created by" line.
function SpecRow({ x, bring = true, pulse = true }) {
  const t = x.tool;
  const chips = bring ? bringOf(t) : [];
  return (
    <li className="iso-tcrow">
      <ToolLogo tool={t} size={40} className="iso-tcrow__logo" />
      <div className="iso-tcrow__body">
        <p className="iso-tcrow__top">
          <a className="iso-spec__link iso-tcrow__name" href={toolHref(t, "leaderboard")}>{t.name}</a>
          <span className="iso-spec__type" title={metaLine(t, TYPE_BY_ID[t.type].single)}><ToolGlyph type={t.type} size={14} />{[TYPE_BY_ID[t.type].single, catsOf(t)[0]?.label].filter(Boolean).join(" · ")}</span>
          {pulse && <Pulse x={x} />}
        </p>
        <p className="iso-spec__line" title={oneLiner(t)}>{oneLiner(t)}</p>
        {chips.length > 0 && <ul className="iso-spec__bring iso-tcrow__bring" aria-label="You bring">{chips.map((b) => <li key={b.label}><Icon icon={b.icon} size={14} />{b.label}</li>)}</ul>}
        <p className="iso-tcrow__stats ds-mono">
          <span><Rating value={x.rating} label={`${x.rating.toFixed(1)} avg rating from ${n0(x.ratingCount)} reviews`} /> ({n0(x.ratingCount)} {plural(x.ratingCount, "review", "reviews")})</span>
          <i aria-hidden="true">·</i><span>{n0(x.uses)} uses</span>
          <i aria-hidden="true">·</i><span>{n0(x.recreated)} recreations</span>
          <i aria-hidden="true">·</i><span>{t.cost} {plural(t.cost, "credit", "credits")}</span>
        </p>
      </div>
    </li>
  );
}
function BestReview({ rv }) {
  if (!rv) return null;
  return (
    <a className="iso-tcquote" href={`${toolHref(rv.tool)}?at=reviews`} aria-label={`Review of ${rv.tool.name} by ${rv.by}, ${rv.stars} stars: ${rv.text} Open all reviews`}>
      <span className="iso-tcquote__lbl">Top review · {rv.tool.name}</span>
      <span className="iso-tcquote__row">
        <Avatar name={rv.name} handle={rv.by} size={24} />
        <span className="iso-tcquote__stars"><Stars value={rv.stars} size={14} label="Rated" /></span>
        <q className="iso-tcquote__text">{rv.text}</q>
      </span>
      <span className="iso-tcquote__by"><span>{rv.by}</span><i aria-hidden="true">·</i><span className="ds-mono">{ago(rv.t)}</span><Icon icon={ChevronRight} size={14} /></span>
    </a>
  );
}
function ToolHero({ r, period }) {
  // Weeks at #1 come from achievements, so the hero line and the Held #1 badge agree.
  const ach = useAchievementsFor(r.handle);
  const weeks = ach?.stats.weeks || Math.min(2 + (hash(r.handle + period + "tools") % 4), 52);
  const more = r.tools - 3;
  return (
    <article className="iso-tchero" data-me={r.me || undefined} data-me-anchor={r.me || undefined}>
      <div className="iso-tchero__who">
        <div className="iso-lbhero__top">
          <Avatar name={r.name} handle={r.handle} size={72} />
          <span className="iso-crown"><Icon icon={Crown} size={16} />#1 {PHRASE[period]}</span>
        </div>
        <div className="iso-lbhero__who">
          <h2 className="iso-lbhero__name"><Who r={r} /></h2>
          <p className="iso-lbhero__handle">{r.handle}</p>
        </div>
        <p className="iso-lbhero__pts"><span className="ds-mono">{pts(r.score)}</span> points</p>
        <CreatorSummary r={r} />
        <FeaturedBadges handle={r.handle} max={3} className="iso-lbbadges" />
        <p className="iso-lbhero__move">{weeks >= 2 ? `Held #1 for ${weeks} weeks` : "New at #1"}</p>
        <div className="iso-lbhero__acts">
          <a className="iso-link" href={`#/${r.handle}`}>View profile<Icon icon={ChevronRight} size={16} /></a>
          <FollowBtn handle={r.handle} />
        </div>
      </div>
      <div className="iso-tchero__tools">
        <h3 className="iso-tchero__h">Their tools</h3>
        <ol className="iso-tclist" aria-label={`Top tools by ${r.name}`}>{r.toolList.slice(0, 3).map((x) => <SpecRow key={x.tool.id} x={x} />)}</ol>
        {more > 0 && <a className="iso-link iso-tchero__more" href={`#/${r.handle}?at=tools`}>+{more} more {plural(more, "tool", "tools")}<Icon icon={ChevronRight} size={16} /></a>}
        <BestReview rv={r.review} />
      </div>
    </article>
  );
}
function RecentRecs({ r }) {
  if (!r.recent.length) return null;
  const rest = Math.max(0, r.recreated - r.recent.length);
  return (
    <div className="iso-tcrecs">
      <span className="iso-tcrecs__lbl">Recent recreations</span>
      <ul className="iso-tcrecs__list">
        {r.recent.map((p) => {
          const it = p.items?.[0];
          return <li key={p.id}><a className="iso-tcrecs__th" href={postHref(p)} aria-label={`${p.property || p.title}, by ${p.handle}`}><img src={it?.poster || it?.src} alt="" loading="lazy" decoding="async" draggable="false" /></a></li>;
        })}
        {rest > 0 && <li><a className="iso-tcrecs__more ds-mono" href={`#/${r.handle}?at=tools`} aria-label={`${n0(rest)} more recreations`}>+{compact(rest)}</a></li>}
      </ul>
    </div>
  );
}
// On your own card: the gap to the next place and what earns points.
function NextStep({ r, rows }) {
  if (!r.me || r.rank === 1) return null;
  const above = rows[r.rank - 2];
  const gap = Math.max(1, Math.round(above.score - r.score));
  return <p className="iso-tcnext"><span className="ds-mono">{compact(gap)}</span> points to #{r.rank - 1}. Each use is 1 point, a recreation 3, and a review 2 times its stars. Share a Tool page to get more uses.</p>;
}
function ToolRunner({ r, rows }) {
  return (
    <article className="iso-tcrun" data-me={r.me || undefined} data-me-anchor={r.me || undefined}>
      <header className="iso-tcrun__head">
        <Avatar name={r.name} handle={r.handle} size={48} />
        <span className="iso-tcrun__who"><Who r={r} className="iso-lbname" /><span className="iso-lbhandle">{r.handle}</span></span>
        <span className="iso-lbchip ds-mono">#{r.rank}</span>
      </header>
      <CreatorSummary r={r} />
      <ol className="iso-tclist" aria-label={`Top tool by ${r.name}`}><SpecRow x={r.top} /></ol>
      <div className="iso-tcstrip">
        <p className="iso-tcstrip__avg"><Rating value={r.avg} size="md" /><span className="iso-tcstrip__n"><span className="ds-mono">{n0(r.ratings)}</span> reviews</span></p>
        <RatingBars dist={r.dist} className="iso-rbars--mini" />
      </div>
      <NextStep r={r} rows={rows} />
      <RecentRecs r={r} />
      <footer className="iso-tcrun__foot"><span className="iso-lbpts"><span className="ds-mono">{pts(r.score)}</span> points</span><Move m={moveOf(r)} /><FollowBtn handle={r.handle} size="sm" /></footer>
    </article>
  );
}
function ToolGridCard({ r, rows }) {
  const t = r.top.tool;
  return (
    <li className="iso-tccard" data-me={r.me || undefined} data-me-anchor={r.me || undefined}>
      <header className="iso-tccard__head">
        <Avatar name={r.name} handle={r.handle} size={40} />
        <span className="iso-tcrun__who"><Who r={r} className="iso-lbname" /><span className="iso-lbhandle"><span className="ds-mono">{pts(r.score)}</span> points</span></span>
        <span className="iso-tccard__rank ds-mono">#{r.rank}</span>
        <Move m={moveOf(r)} />
      </header>
      <a className="iso-tccard__tool" href={toolHref(t, "leaderboard")}>
        <ToolLogo tool={t} size={40} className="iso-tcrow__logo" />
        <span className="iso-tccard__tname"><b>{t.name}</b><span>Top tool · <Rating value={t.rating} /></span></span>
        <Icon icon={ChevronRight} size={16} className="iso-tccard__chev" />
      </a>
      <NextStep r={r} rows={rows} />
      <footer className="iso-tccard__foot ds-mono">{r.tools} {plural(r.tools, "tool", "tools")} · {compact(r.uses)} uses · {compact(r.recreated)} recreations · <Rating value={r.avg} /></footer>
    </li>
  );
}
function ToolBoard({ rows, period }) {
  const [first, second, third, ...rest] = rows;
  return (
    <>
      {first && <ToolHero r={first} period={period} />}
      {second && <div className="iso-tcduo">{[second, third].filter(Boolean).map((r) => <ToolRunner key={r.handle} r={r} rows={rows} />)}</div>}
      {rest.length > 0 && <ol className="iso-tcgrid" aria-label={`Ranks 4 to ${3 + rest.length}`}>{rest.map((r) => <ToolGridCard key={r.handle} r={r} rows={rows} />)}</ol>}
    </>
  );
}

function Boards({ route }) {
  const posts = usePosts();
  const liked = useStore((s) => s.liked);
  const elo = useStore((s) => s.elo);
  const q = route.query.get("board");
  const [board, setBoardRaw] = useRemembered("lb.board", () => OLD_BOARD[q] || (BOARDS.some((b) => b.value === q) ? q : "photographers"));
  const qp = route.query.get("period");
  const [period, setPeriodRaw] = useRemembered("lb.period", () => (PHRASE[qp] ? qp : "month"));
  // Board and period live in the address too, so Back and shared links land on the same view.
  const sync = (b, p) => history.replaceState(history.state, "", `#/leaderboard?board=${b}${p !== "month" ? `&period=${p}` : ""}`);
  const setBoard = (b) => { setBoardRaw(b); sync(b, period); };
  const setPeriod = (p) => { setPeriodRaw(p); sync(board, p); };
  // A link that names a board or period wins over the remembered one.
  useEffect(() => { const b = OLD_BOARD[q] || q; if (b && BOARDS.some((x) => x.value === b)) setBoardRaw(b); if (PHRASE[qp]) setPeriodRaw(qp); }, [q, qp]);
  const rows = useMemo(() => {
    const s = { liked, elo };
    if (board === "tools") return toolCreatorRows(posts, period);
    if (board === "rising") return newRows(posts, period, s);
    return shooterRows(posts, period, s);
  }, [posts, board, period, liked, elo]);

  const listKey = `${board}|${period}`;

  const [first, second, third] = rows;
  const grid = rows.slice(3, GRID_END);
  const list = rows.slice(GRID_END);
  return (
    <div className="iso-boards iso-lb">
      <StickyBar className="iso-lbbar">
        <Segmented className="iso-lbbar__board" label="Leaderboard" layoutId="lb-board" options={BOARDS} value={board} onChange={setBoard} />
        <div className="iso-lbbar__period">
          {PERIOD_META[period] && <span className="iso-lbbar__meta ds-mono">{PERIOD_META[period]}</span>}
          <PickerTray label={LB_PERIODS.find(([id]) => id === period)[1]} icon={Calendar} title="Period" className="iso-lbbar__pick">
            {({ close }) => <PickerList options={LB_PERIODS.map(([value, label]) => ({ value, label, meta: PERIOD_META[value] || undefined }))} value={period} onChange={setPeriod} close={close} />}
          </PickerTray>
          <RankInfo board={board} period={period} />
        </div>
      </StickyBar>
      {board === "rising" && <p className="iso-sub iso-lbnote"><Icon icon={Sprout} size={16} />First post in the last 90 days</p>}
      {rows.length === 0 ? <EmptyState title="No one here yet" text={board === "tools" ? "Tools show up here once photographers post with them." : "Post a result to join the leaderboard."} /> : (
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={listKey} className="iso-lbstack" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15, ease: "easeOut" }}>
            {board === "tools" ? <ToolBoard rows={rows} period={period} /> : <>
            {first && <Hero r={first} board={board} period={period} />}
            {second && <div className="iso-lbduo">{[second, third].filter(Boolean).map((r) => <Runner key={r.handle} r={r} board={board} period={period} />)}</div>}
            {grid.length > 0 && <ol className="iso-lbgrid" aria-label={`Ranks 4 to ${3 + grid.length}`}>{grid.map((r) => <GridCard key={r.handle} r={r} board={board} period={period} />)}</ol>}
            {list.length > 0 && <ol className="iso-lblist" aria-label={`Ranks ${GRID_END + 1} to ${GRID_END + list.length}`}>{list.map((r) => <ListRow key={r.handle} r={r} board={board} />)}</ol>}
            </>}
            {board === "rising" && <p className="iso-sub iso-lbempty">New photographers show up here after their first post.</p>}
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  );
}

export function LeaderboardPage({ route }) {
  const [tab, setTab] = useState(route.query.get("tab") || "boards");
  useEffect(() => setTab(route.query.get("tab") || "boards"), [route.query.toString()]);
  return (
    <div className="iso-page iso-page--wide">
      <header className="iso-pagehead"><h1 className="iso-h1">Leaderboard</h1><p className="iso-sub">Photographers and tool creators, ranked by points.</p></header>
      <DsTabs value={tab} onValueChange={(v) => { setTab(v); history.replaceState(null, "", `#/leaderboard${v === "boards" ? "" : `?tab=${v}`}`); }}>
        <DsTabsList>
          <DsTabsTrigger value="boards"><span className="iso-tabtrig"><Icon icon={Trophy} size={18} />Ranks</span></DsTabsTrigger>
          <DsTabsTrigger value="challenge"><span className="iso-tabtrig"><Icon icon={Timer} size={18} />Weekly challenge<span className="iso-live"><i /></span></span></DsTabsTrigger>
          <DsTabsTrigger value="rate"><span className="iso-tabtrig"><Icon icon={Swords} size={18} />Rate</span></DsTabsTrigger>
        </DsTabsList>
        <DsTabsContent value="boards"><Boards route={route} /></DsTabsContent>
        <DsTabsContent value="challenge"><WeeklyChallenge /></DsTabsContent>
        <DsTabsContent value="rate"><RateBattle challengeOnly={route.query.get("challenge") === "1"} /></DsTabsContent>
      </DsTabs>
    </div>
  );
}
