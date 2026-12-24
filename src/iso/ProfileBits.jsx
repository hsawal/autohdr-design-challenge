import React, { useMemo, useState } from "react";
import { Award, ChevronRight, Info, X } from "lucide-react";
import { Drawer } from "vaul";
import { Icon } from "@/shared/design";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";
import { cn } from "@/shared/utils/cn";
import { ME, compact } from "./data";
import { useStore } from "./store";
import { PEOPLE, HAROLD } from "./people";
import { profileEngagement, rng } from "./mockEngagement";
import { FeaturedBadges } from "./AchievementsUI";
import { useAchievementsFor, TOTAL_BADGES } from "./achievements";
import { Avatar, Follow, InfoPop, Rating, useCountUp } from "./ui";

// ---------- stat cards ----------
// One card: a big mono number and a label. Used on Your gallery and on every profile.
// A card with onClick or href is a button or link (Followers, Following, Posts).
export function StatCard({ label, value, digits = 0, prefix = "", delta, rating, tip, onClick, href, display }) {
  const v = useCountUp(value);
  const num = display ?? (rating ? null : `${prefix}${digits ? v.toFixed(digits) : Math.round(v) >= 10000 ? compact(Math.round(v)) : Math.round(v).toLocaleString("en-US")}`);
  const body = (
    <>
      <span className="iso-kpi__row">
        {rating ? <Rating value={value} size="lg" /> : <b className="ds-mono">{num}</b>}
        {delta ? (typeof delta === "string" ? <span className="iso-kpi__delta ds-mono">{delta}</span>
          : <span className="iso-kpi__delta ds-mono" data-dir={delta.dir}><span className="iso-kpi__dlong">{delta.long}</span><span className="iso-kpi__dshort">{delta.short}</span></span>) : null}
      </span>
      <span className="iso-kpi__label">{label}{tip && <span className="iso-kpi__tip" title={tip}><Icon icon={Info} size={14} aria-hidden="true" /><span className="iso-sr">{tip}</span></span>}</span>
    </>
  );
  if (href) return <a className="iso-kpi iso-kpi--act" href={href}>{body}</a>;
  if (onClick) return <button type="button" className="iso-kpi iso-kpi--act" onClick={onClick}>{body}</button>;
  return <div className="iso-kpi">{body}</div>;
}
export function StatGrid({ children, className, n }) {
  return <div className={cn("iso-kpis iso-statgrid", className)} style={{ "--n": n }}>{children}</div>;
}

// ---------- followers and following ----------
// Real people only. The count stays the full number; the list shows the people on ISO Room you can follow from here.
export function useFollowLists(handle) {
  const follows = useStore((s) => s.follows);
  return useMemo(() => {
    const everyone = [...PEOPLE, HAROLD].filter((p) => p.handle !== handle);
    const r = rng(handle + ":lists");
    const pick = (n) => everyone.map((p) => [r(), p]).sort((a, b) => a[0] - b[0]).slice(0, n).map(([, p]) => p);
    const isMe = handle === ME.handle;
    const following = isMe ? everyone.filter((p) => follows[p.handle]) : pick(14);
    let followers = isMe ? pick(16) : pick(16).filter((p) => p.handle !== ME.handle);
    if (!isMe && follows[handle]) followers = [everyone.find((p) => p.handle === ME.handle) || { ...HAROLD }, ...followers];
    return { followers, following };
  }, [handle, follows]);
}
export function FollowListSheet({ handle, kind, onClose }) {
  const side = useMediaQuery("(min-width: 600px)");
  const lists = useFollowLists(handle);
  const eng = profileEngagement(handle);
  const followed = useStore((s) => !!s.follows[handle]);
  const total = kind === "followers" ? eng.followers + (followed && handle !== ME.handle ? 1 : 0) : eng.following;
  const list = kind ? lists[kind] : [];
  const title = kind === "followers" ? "Followers" : "Following";
  return (
    <Drawer.Root open={!!kind} onOpenChange={(o) => !o && onClose()} direction={side ? "right" : "bottom"}>
      <Drawer.Portal>
        <Drawer.Overlay className="iso-cdrawer__overlay" />
        <Drawer.Content className={side ? "iso-cdrawer iso-flist ds-glass" : "iso-csheet iso-flist ds-glass"} aria-describedby={undefined}>
          {!side && <Drawer.Handle className="iso-csheet__grab" />}
          {kind && (
            <>
              <header className="iso-flist__head">
                <Drawer.Title className="iso-flist__title">{title} <span className="ds-mono">{compact(total)}</span></Drawer.Title>
                <button type="button" className="iso-iconbtn" aria-label={`Close ${title.toLowerCase()}`} onClick={onClose}><Icon icon={X} /></button>
              </header>
              <ul className="iso-flist__list" data-vaul-no-drag>
                {list.map((p) => (
                  <li key={p.handle} className="iso-flist__row">
                    <a href={`#/${p.handle}`} className="iso-flist__who" onClick={onClose}><Avatar name={p.name} handle={p.handle} size={40} /><span><b>{p.name}</b><small>{p.handle}</small></span></a>
                    <Follow handle={p.handle} size="sm" />
                  </li>
                ))}
              </ul>
              {total > list.length && <p className="iso-flist__more"><span className="ds-mono">{compact(total - list.length)}</span> more {kind === "followers" ? "followers" : "accounts"} outside your network</p>}
            </>
          )}
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}

// ---------- achievements row ----------
// Badges, "Achievements · 5 of 16 ›" and, for you, the next badge with its bar and points.
// Sits between the name block and the stat cards on Your gallery and on profiles.
export function AchievementsRow({ handle, next }) {
  const a = useAchievementsFor(handle);
  const bar = useCountUp(next ? next.points / 10 : 0, 1200);
  return (
    <section className="iso-progress iso-achrow" aria-label="Badges and points">
      <a className="iso-achsum" href={`#/${handle}?section=achievements`}>
        <FeaturedBadges handle={handle} size={32} />
        <span className="iso-achsum__text">Achievements · <span className="ds-mono">{a?.earned.length ?? 0}</span> of <span className="ds-mono">{TOTAL_BADGES}</span></span>
        <Icon icon={ChevronRight} size={16} />
      </a>
      {next && (
        <span className="iso-achrow__next">
          <a className="iso-season iso-season--link" href={`#/${handle}?section=achievements`} aria-label={`Next badge: ${next.label}. ${next.points.toLocaleString("en-US")} of 1,000 points. Open achievements`}>
            <span className="iso-season__label"><Icon icon={Award} size={16} />Next badge: {next.label}</span>
            <div className="iso-bar" role="progressbar" aria-label={`Points to the ${next.label} badge`} aria-valuenow={next.points} aria-valuemin={0} aria-valuemax={1000}><i style={{ width: `${bar}%` }} /></div>
          </a>
          {/* Points and the info icon stay together, so the icon always sits right after "points". */}
          <span className="iso-achrow__pts">
            <span className="iso-season__pts"><span className="ds-mono">{next.points.toLocaleString("en-US")}</span> of <span className="ds-mono">1,000</span> points</span>
            <InfoPop label="What points are" id={`iso-pointsinfo-${handle}`} size={16} className="iso-infoghost">You earn points when people rate your posts and recreate your work.</InfoPop>
          </span>
        </span>
      )}
    </section>
  );
}

// Your points toward the next badge, the same number Your gallery and your profile show.
export const myPoints = (stats, s) => Math.min(1000, stats.posts * 60 + s.pairs * 6 + s.challenge.length * 50 + 120);
