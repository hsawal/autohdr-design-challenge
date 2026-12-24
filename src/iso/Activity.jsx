import { ToolLogo } from "./toolLogos";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Bell, BriefcaseBusiness, ChevronRight, Heart, MessageCircle, Repeat2, Send, Star, Timer, Trophy, UserPlus, Wrench, X } from "lucide-react";
import { FloatingFocusManager, FloatingPortal, autoUpdate, flip, offset, shift, useDismiss, useFloating, useInteractions, useRole } from "@floating-ui/react";
import { DsTabs, DsTabsList, DsTabsTrigger, Icon, Sheet } from "@/shared/design";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";
import { cn } from "@/shared/utils/cn";
import { CLOCK, DAY, ME, ago, commentsFor, toolHref, toolStats, tools, findTool } from "./data";
import { actions, useStore } from "./store";
import { usePosts } from "./posts";
import { recreationsOf } from "./Cards";
import { activityFor } from "./mockEngagement";
import { shooterRows, toolCreatorRows } from "./boards";
import { challenge as weekly, entryCount as weeklyCount, pastChallenges } from "./challenges";
import { useAchievementsFor } from "./achievements";
import { Badge } from "./badges";
import { Avatar, Follow, Rating } from "./ui";

// ---------- data ----------
const NONE = [];
// Everything that happened to the signed-in person: their own actions (pushed to isoroom.v1) plus
// the activity from mockEngagement, newest first, with read state.
export function useActivity() {
  const posts = usePosts();
  const state = useStore();
  const pushed = useStore((s) => s.activity) || NONE;
  const read = useStore((s) => s.actRead) || NONE;
  const ach = useAchievementsFor(ME.handle);
  const base = useMemo(() => {
    const mine = posts.filter((p) => p.handle === ME.handle).map((p) => {
      const item = p.items[0];
      const tool = item?.tool;
      const recs = tool ? recreationsOf(p, item, tool, posts, 4).map(({ p: r, out }) => ({ id: r.origId || r.id, thumb: out.poster || out.src, by: r.handle })) : [];
      const comments = commentsFor(p).map((th) => ({ id: th.id, by: th.by, text: th.text }));
      return { id: p.origId || p.id, property: p.property || p.title, thumb: item?.poster || item?.src, recs, comments };
    });
    // One post per property first, so the list walks through different shoots; each recreation appears once.
    const seenProp = new Set(), seenRec = new Set();
    const firsts = mine.filter((m) => !seenProp.has(m.property) && seenProp.add(m.property));
    const ordered = [...firsts, ...mine.filter((m) => !firsts.includes(m))];
    ordered.forEach((m) => { m.recs = m.recs.filter((r) => !seenRec.has(r.id) && seenRec.add(r.id)); });
    const earned = ach?.earned?.length ? [...ach.earned].sort((a, b) => (b.at || 0) - (a.at || 0))[0] : null;
    const own = tools.filter((t) => t.creatorHandle === ME.handle).map((t) => ({ t, st: toolStats(t) })).sort((a, b) => b.st.usesToday - a.st.usesToday)
      .slice(0, 2).map(({ t, st }) => ({ id: t.id, name: t.name, type: t.type, thumb: t.poster || t.after, usesToday: st.usesToday }));
    const rows = own.length ? toolCreatorRows(posts, "month") : shooterRows(posts, "month", state);
    const meRow = rows.find((r) => r.handle === ME.handle);
    const lastWeek = pastChallenges(posts)[0];
    const rank = meRow ? { n: meRow.rank, up: Math.max(0, meRow.move?.n || 0), board: own.length ? "Tool creators" : "Photographers" } : null;
    return activityFor(ordered.filter((m) => m.recs.length || m.comments.length), CLOCK, {
      handle: ME.handle,
      badge: earned ? { id: earned.id, tier: Math.max(0, earned.tier), name: earned.name } : null,
      rank,
      challenge: mine.length ? { prompt: lastWeek.prompt, place: 12, of: lastWeek.entries, halfway: { prompt: weekly.prompt, place: 41, of: weeklyCount(posts, state.challenge), t: weekly.start + 2 * DAY + 9 * 3600000 } } : null,
      tools: own,
    });
    // Rebuild when posts change; read state is applied below.
  }, [posts.length, ach]);
  const items = useMemo(() => [...pushed, ...base].sort((a, b) => b.t - a.t).map((x) => ({ ...x, unread: (x.pushed || x.seedUnread) && !read[x.id] })), [pushed, base, read]);
  return { items, unread: items.filter((x) => x.unread).length };
}

export const FILTERS = [["all", "All"], ["recreate", "Recreations"], ["rate", "Ratings"], ["comment", "Comments"], ["follow", "Follows"]];
const IN = { recreate: ["recreate"], rate: ["rate"], comment: ["comment"], follow: ["follow", "follows"] };
const ICON = { toolpub: Wrench, halfway: Timer, recreate: Repeat2, rate: Star, comment: MessageCircle, like: Heart, follow: UserPlus, follows: UserPlus, badge: Trophy, rank: Trophy, challenge: Timer, apply: BriefcaseBusiness, tool: Wrench, posted: Send };

function hrefOf(x) {
  switch (x.kind) {
    case "recreate": return `#/post/${x.rec.id}`;
    case "comment": return `#/post/${x.post.id}?comment=${encodeURIComponent(x.commentId)}`;
    case "rate": case "like": case "posted": return `#/post/${x.post.id}`;
    case "follow": return `#/${x.by}`;
    case "follows": return `#/${x.people[0]}`;
    case "badge": return `#/${ME.handle}?section=achievements`;
    case "rank": return "#/leaderboard";
    case "challenge": case "halfway": return "#/leaderboard?tab=challenge";
    case "tool": case "toolpub": return toolHref(x.tool);
    default: return "#/gallery";
  }
}
const B = ({ children }) => <b className="iso-actrow__b">{children}</b>;
function textOf(x) {
  switch (x.kind) {
    case "recreate": return <><B>{x.rec.by}</B> recreated your <B>{x.post.property}</B></>;
    case "rate": return <><B>{x.by}</B> rated your <B>{x.post.property}</B></>;
    case "comment": return <><B>{x.by}</B> commented on <B>{x.post.property}</B>: “{x.text}”</>;
    case "like": return <><B>{x.by}</B> and <span className="ds-mono">{x.others}</span> others liked your <B>{x.post.property}</B></>;
    case "follow": return <><B>{x.by}</B> started following you</>;
    case "follows": return <><B>{x.people[0]}</B>, <B>{x.people[1]}</B> and <span className="ds-mono">{x.people.length - 2}</span> {x.people.length - 2 === 1 ? "other" : "others"} followed you</>;
    case "badge": return <>You earned the <B>{x.badge.name}</B> badge</>;
    case "rank": return x.rank.up > 0 ? <>You moved up to <B>#{x.rank.n}</B> this month on {x.rank.board}</> : <>You're <B>#{x.rank.n}</B> this month on {x.rank.board}</>;
    case "halfway": return <>Halfway through <B>{x.prompt}</B>. You&apos;re <span className="ds-mono">#{x.place}</span> of <span className="ds-mono">{x.of.toLocaleString("en-US")}</span>.</>;
    case "challenge": return <>Your Weekly challenge entry for <B>{x.challenge.prompt}</B> placed <span className="ds-mono">#{x.challenge.place}</span> of <span className="ds-mono">{x.challenge.of}</span></>;
    case "apply": return <>You applied to <B>{x.role}</B> with <span className="ds-mono">{x.n}</span> posts from your portfolio</>;
    case "tool": return <><B><span className="ds-mono">{x.n}</span> people</B> used <B>{x.tool.name}</B> today</>;
    case "posted": return <>You posted <B>{x.post.property}</B> to Your feed</>;
    case "toolpub": return <>You published <B>{x.tool.name}</B>. It&apos;s live in Tools.</>;
    default: return null;
  }
}
const thumbOf = (x) => (x.kind === "recreate" ? x.rec.thumb : x.kind === "tool" || x.kind === "toolpub" ? x.tool.thumb : x.post?.thumb);
const when = (t) => (t >= CLOCK - 60000 ? "Just now" : ago(t));

// ---------- row ----------
// 32px actor with a 16px action badge, up to 2 lines of text with the time under it, a 40px thumb on the right.
// Unread rows sit on --surface-3 with a 6px mint dot. The text is the link; Follow back sits above it.
export function ActivityRow({ x, onOpen }) {
  const href = hrefOf(x);
  const thumb = thumbOf(x);
  const actor = x.kind === "recreate" ? x.rec.by : x.by;
  const open = () => { actions.readActivity(x.id); onOpen?.(); };
  return (
    <li className="iso-actrow" data-unread={x.unread || undefined}>
      {x.unread && <span className="iso-actrow__dot" aria-hidden="true" />}
      <span className="iso-actrow__who" aria-hidden="true">
        {x.kind === "follows" ? (
          <span className="iso-actrow__stack">{x.people.slice(0, 3).map((h) => <Avatar key={h} handle={h} name={h} size={20} />)}</span>
        ) : x.kind === "badge" ? <Badge id={x.badge.id} tier={x.badge.tier} size={32} />
          : actor ? <Avatar handle={actor} name={actor} size={32} />
          : <span className="iso-actrow__sys"><Icon icon={ICON[x.kind]} size={16} /></span>}
        {(actor || x.kind === "follows") && <span className="iso-actrow__kind"><Icon icon={ICON[x.kind]} size={10} strokeWidth={2} /></span>}
      </span>
      <span className="iso-actrow__body">
        <a className="iso-actrow__link" href={href} onClick={open}>
          <span className="iso-actrow__text">{textOf(x)}</span>
          {x.unread && <span className="iso-sr">, unread</span>}
        </a>
        <span className="iso-actrow__meta">
          {x.kind === "rate" && <Rating value={x.stars} digits={0} label={`Rated ${x.stars} stars`} className="iso-actrow__rating" />}
          <span className="ds-mono">{when(x.t)}</span>
        </span>
      </span>
      {x.kind === "follow" ? <Follow handle={x.by} size="xs" className="iso-actrow__follow" label="Follow back" />
        : x.kind === "tool" || x.kind === "toolpub" ? <ToolLogo tool={findTool(x.tool.id) || x.tool} size={40} className="iso-actrow__logo" />
        : thumb ? <img className="iso-actrow__thumb" src={thumb} alt="" loading="lazy" decoding="async" draggable="false" /> : null}
    </li>
  );
}

// ---------- list ----------
function groupOf(t) {
  // Today in Central Time, the same day the Weekly challenge and the demo clock use.
  const CT = -6 * 3600000;
  const start = CLOCK - ((CLOCK + CT) % DAY + DAY) % DAY;
  if (t >= start) return "Today";
  if (t >= CLOCK - 7 * DAY) return "This week";
  return "Earlier";
}
export function ActivityList({ items, filter = "all", limit, onOpen, groups = true }) {
  const list = (filter === "all" ? items : items.filter((x) => IN[filter].includes(x.kind))).slice(0, limit || undefined);
  if (!list.length) return <p className="iso-act__empty">{filter === "all" ? "Recreations, ratings, comments and new followers on your work show up here." : `No ${FILTERS.find(([f]) => f === filter)[1].toLowerCase()} yet. They show up here when they happen.`}</p>;
  if (!groups) return <ul className="iso-actlist">{list.map((x) => <ActivityRow key={x.id} x={x} onOpen={onOpen} />)}</ul>;
  const by = [];
  list.forEach((x) => { const g = groupOf(x.t); const last = by.at(-1); if (last && last[0] === g) last[1].push(x); else by.push([g, [x]]); });
  return by.map(([g, xs]) => (
    <section key={g} className="iso-actgroup" aria-label={g}>
      <h3 className="iso-actgroup__h">{g}</h3>
      <ul className="iso-actlist">{xs.map((x) => <ActivityRow key={x.id} x={x} onOpen={onOpen} />)}</ul>
    </section>
  ));
}

function Filters({ value, onChange }) {
  return (
    <DsTabs value={value} onValueChange={onChange} className="iso-act__tabs">
      <DsTabsList aria-label="Filter activity">{FILTERS.map(([v, l]) => <DsTabsTrigger key={v} value={v}>{l}</DsTabsTrigger>)}</DsTabsList>
    </DsTabs>
  );
}

function Panel({ onClose, closeRef }) {
  const { items, unread } = useActivity();
  const [filter, setFilter] = useState("all");
  return (
    <div className="iso-act">
      <header className="iso-act__head">
        <p className="iso-act__title">Activity</p>
        {closeRef && <button ref={closeRef} type="button" className="iso-iconbtn iso-act__close" aria-label="Close activity" onClick={onClose}><Icon icon={X} /></button>}
      </header>
      <Filters value={filter} onChange={setFilter} />
      <div className="iso-act__scroll"><ActivityList items={items} filter={filter} onOpen={onClose} /></div>
      <footer className="iso-act__foot"><button type="button" className="iso-textbtn iso-act__markall" disabled={!unread} onClick={() => actions.readActivity(items.map((x) => x.id))}>Mark all read</button></footer>
    </div>
  );
}

// ---------- entry point ----------
// Activity lives only in the popover (desktop) or sheet (phones). Anything that used to link to a page
// calls openActivity(); the bell that is on screen opens.
export const OPEN_ACTIVITY = "iso:open-activity";
// Deferred a tick so the click that asked for it doesn't count as a click outside the new popover.
// It also stays pending until a visible bell picks it up, for cold loads where no bell has mounted yet.
let pending = false;
export function openActivity() { pending = true; setTimeout(() => window.dispatchEvent(new CustomEvent(OPEN_ACTIVITY)), 0); }
// The bell: a mint unread count, no pulse. Desktop opens a popover to the right of the sidebar, phones a sheet.
export function ActivityBell({ className, variant = "nav" }) {
  const { unread } = useActivity();
  const desktop = useMediaQuery("(min-width: 600px)");
  const [open, setOpen] = useState(false);
  const [anchor, setAnchor] = useState(null);
  useEffect(() => {
    const on = () => { if (anchor && anchor.offsetParent !== null) { pending = false; setOpen(true); } };
    window.addEventListener(OPEN_ACTIVITY, on);
    if (pending) on();
    return () => window.removeEventListener(OPEN_ACTIVITY, on);
  }, [anchor]);
  const label = unread ? `Activity, ${unread} unread` : "Activity";
  return (
    <>
      <button ref={setAnchor} type="button" className={cn("iso-iconbtn iso-bell", className)} aria-label={label} title="Activity" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        <Icon icon={Bell} />
        {unread > 0 && <span className="iso-bell__n ds-mono" aria-hidden="true">{unread > 9 ? "9+" : unread}</span>}
      </button>
      {variant === "nav" && desktop && <ActivityPopover open={open} onOpenChange={setOpen} anchor={anchor} />}
      {(!desktop || variant === "top") && <Sheet open={open && !desktop} onOpenChange={setOpen} title="Activity" fit className="iso-act-sheet"><Panel onClose={() => setOpen(false)} /></Sheet>}
    </>
  );
}

// Phones on a page without a visible bell (the feed hides the top bar): the same sheet opens from here.
export function ActivityHost() {
  const desktop = useMediaQuery("(min-width: 600px)");
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (desktop) return undefined;
    const on = () => {
      const visibleBell = [...document.querySelectorAll(".iso-bell")].some((b) => b.offsetParent !== null);
      if (!visibleBell) { pending = false; setOpen(true); }
    };
    window.addEventListener(OPEN_ACTIVITY, on);
    if (pending) setTimeout(on, 0);
    return () => window.removeEventListener(OPEN_ACTIVITY, on);
  }, [desktop]);
  if (desktop) return null;
  return <Sheet open={open} onOpenChange={setOpen} title="Activity" fit className="iso-act-sheet"><Panel onClose={() => setOpen(false)} /></Sheet>;
}

export function ActivityPopover({ open, onOpenChange, anchor }) {
  const { refs, floatingStyles, context, isPositioned } = useFloating({
    open, onOpenChange, placement: "right-end", transform: false,
    elements: { reference: anchor },
    whileElementsMounted: autoUpdate,
    middleware: [offset(() => { const nav = document.querySelector(".iso-nav"); return nav && anchor ? Math.max(8, nav.getBoundingClientRect().right - anchor.getBoundingClientRect().right + 8) : 12; }), flip({ fallbackPlacements: ["top-start"] }), shift({ padding: 12 })],
  });
  const dismiss = useDismiss(context);
  const role = useRole(context, { role: "dialog" });
  const { getFloatingProps } = useInteractions([dismiss, role]);
  const closeRef = useRef(null);
  if (!open) return null;
  return (
    <FloatingPortal>
      <FloatingFocusManager context={context} modal={false} initialFocus={closeRef} returnFocus>
        <div ref={refs.setFloating} className="iso-actpop" aria-label="Activity" style={{ ...floatingStyles, visibility: isPositioned ? "visible" : "hidden" }} {...getFloatingProps()}>
          <Panel onClose={() => onOpenChange(false)} closeRef={closeRef} />
        </div>
      </FloatingFocusManager>
    </FloatingPortal>
  );
}

// ---------- Gallery strip ----------
export function ActivityStrip() {
  const { items } = useActivity();
  if (!items.length) return null;
  return (
    <section className="iso-actstrip" aria-labelledby="iso-actstrip-h">
      <div className="iso-sechead">
        <h2 id="iso-actstrip-h" className="iso-h3">Latest</h2>
        <button type="button" className="iso-link iso-actstrip__all" aria-haspopup="dialog" onClick={openActivity}>See all activity<Icon icon={ChevronRight} size={16} /></button>
      </div>
      <ActivityList items={items} limit={3} groups={false} />
    </section>
  );
}
