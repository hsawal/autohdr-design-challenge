import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ChevronDown, Lock } from "lucide-react";
import { Icon, PickerTray, useToast, reactionFx } from "@/shared/design";
import { Badge } from "./badges";
import { ME } from "./data";
import { useAchievements, useAchievementsFor, TOTAL_BADGES } from "./achievements";
import { actions, useStore } from "./store";
import { reduced } from "./ui";

// The detail shown in the popover (desktop) or the sheet (phones).
function BadgeDetail({ item }) {
  const p = item.progress;
  const pct = p?.need ? Math.min(100, Math.round((p.have / p.need) * 100)) : 0;
  return (
    <div className="iso-bdetail">
      <Badge id={item.id} tier={Math.max(0, item.tier)} locked={!item.earned} size={120} className="iso-bdetail__art" />
      {item.tierLabel && <p className="iso-bdetail__tier ds-mono">{item.tierLabel}</p>}
      <p className="iso-bdetail__how">{item.def.how}</p>
      {item.earned
        ? <p className="iso-bdetail__meta ds-mono">Earned {item.when}</p>
        : <p className="iso-bdetail__meta">Not earned yet</p>}
      <p className="iso-bdetail__meta">Held by <span className="ds-mono">{item.share}%</span> of photographers</p>
      {p && (
        <div className="iso-bdetail__next">
          <p>{item.earned && p.label ? <>Next tier: {p.label}</> : "Progress"}<span className="ds-mono">{p.text}</span></p>
          {p.need && <div className="iso-bar" role="progressbar" aria-label={p.text} aria-valuenow={Math.min(p.have, p.need)} aria-valuemin={0} aria-valuemax={p.need}><i style={{ width: `${pct}%` }} /></div>}
        </div>
      )}
    </div>
  );
}

function BadgeTile({ item }) {
  const line = item.earned ? [item.tierLabel, item.when].filter(Boolean).join(" · ") : item.progress?.text || "Locked";
  return (
    <li>
      <PickerTray title={item.name} fit trigger={({ ref, props, open }) => (
        <button ref={ref} type="button" className="iso-btile" data-locked={!item.earned || undefined} aria-expanded={open} aria-haspopup="dialog"
          aria-label={`${item.name}${item.earned ? `, ${line}` : `, locked, ${line}`}`} {...props}>
          <span className="iso-btile__art">
            <Badge id={item.id} tier={Math.max(0, item.tier)} locked={!item.earned} size={64} />
            {!item.earned && <span className="iso-btile__lock" aria-hidden="true"><Icon icon={Lock} size={12} /></span>}
          </span>
          <span className="iso-btile__name">{item.name}</span>
          <span className="iso-btile__line ds-mono">{line}</span>
        </button>
      )}>
        <BadgeDetail item={item} />
      </PickerTray>
    </li>
  );
}

// "Achievements · 6 of 16", earned badges by rarity, then the locked ones behind a toggle.
export function AchievementsSection({ handle }) {
  const a = useAchievementsFor(handle);
  const [showLocked, setShowLocked] = useState(false);
  const ref = useRef(null);
  // #/@handle?section=achievements lands here.
  useEffect(() => {
    if (new URLSearchParams(location.hash.split("?")[1] || "").get("section") === "achievements") setTimeout(() => ref.current?.scrollIntoView({ block: "start" }), 60);
  }, [handle]);
  if (!a) return null;
  return (
    <section ref={ref} id="achievements" className="iso-ach" aria-labelledby="iso-ach-h">
      <div className="iso-ach__head">
        <h2 id="iso-ach-h" className="iso-ach__h">Achievements <span className="iso-ach__count">· <span className="ds-mono">{a.earned.length}</span> of <span className="ds-mono">{TOTAL_BADGES}</span></span></h2>
        {a.locked.length > 0 && (
          <button type="button" className="iso-ach__toggle" aria-expanded={showLocked} aria-controls="iso-ach-locked" onClick={() => setShowLocked((v) => !v)}>
            <span>{showLocked ? "Hide locked" : <>Show locked (<span className="ds-mono">{a.locked.length}</span>)</>}</span>
            <Icon icon={ChevronDown} size={16} className="iso-ach__chev" data-open={showLocked || undefined} />
          </button>
        )}
      </div>
      {a.earned.length === 0
        ? <p className="iso-sub">No badges yet. Post to feed to earn First post.</p>
        : <ul className="iso-bgrid" aria-label="Earned badges">{a.earned.map((i) => <BadgeTile key={i.id} item={i} />)}</ul>}
      {showLocked && <ul id="iso-ach-locked" className="iso-bgrid iso-bgrid--locked" aria-label="Locked badges">{a.locked.map((i) => <BadgeTile key={i.id} item={i} />)}</ul>}
    </section>
  );
}

// Up to three featured badges in a small row: under profile names, on Leaderboard cards, comment authors
// (max 1) and post credits. Decorative; the names are read out as one label.
export function FeaturedBadges({ handle, max = 3, size = 28, className }) {
  const a = useAchievementsFor(handle);
  const list = a ? a.featured.slice(0, max) : [];
  if (!list.length) return null;
  return (
    <span className={["iso-bfeat", className].filter(Boolean).join(" ")} role="img" aria-label={`Badges: ${list.map((i) => i.name + (i.tierLabel ? `, ${i.tierLabel}` : "")).join("; ")}`}>
      {list.map((i) => <span key={i.id} title={i.tierLabel ? `${i.name}, ${i.tierLabel}` : i.name}><Badge id={i.id} tier={Math.max(0, i.tier)} size={size} /></span>)}
    </span>
  );
}

// The badge in an earn toast: a one-time 400ms scale-in with a short fading burst. Reduced motion just shows it.
function EarnArt({ item }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || reduced()) return;
    el.animate([{ transform: "scale(0.5)", opacity: 0 }, { transform: "scale(1)", opacity: 1 }], { duration: 400, easing: "cubic-bezier(0.16, 1, 0.3, 1)" });
    const t = setTimeout(() => { const r = el.getBoundingClientRect(); reactionFx.radial(r.left + r.width / 2, r.top + r.height / 2, undefined, 8, 34); }, 160);
    return () => clearTimeout(t);
  }, []);
  return <span ref={ref} className="iso-earn"><Badge id={item.id} tier={Math.max(0, item.tier)} size={40} /></span>;
}

// Watches Harold's badges. A badge that is new since the last visit gets a toast once.
// On the very first visit everything already earned is recorded quietly.
export function EarnWatcher() {
  const toast = useToast();
  const all = useAchievements();
  const seen = useStore((s) => s.badgesSeen);
  const mine = all.get(ME.handle);
  useEffect(() => {
    if (!mine) return;
    const keys = mine.earned.map((i) => `${i.id}:${i.tier}`);
    if (!seen) { actions.setBadgesSeen(keys); return; }
    const fresh = mine.earned.filter((i) => !seen.includes(`${i.id}:${i.tier}`));
    if (!fresh.length) return;
    actions.setBadgesSeen([...new Set([...seen, ...keys])]);
    fresh.forEach((i) => actions.pushActivity({ kind: "badge", badge: { id: i.id, tier: Math.max(0, i.tier), name: i.name } }));
    fresh.forEach((i) => toast(<span className="iso-earn__text"><b>Badge earned: {i.name}{i.tierLabel ? `, ${i.tierLabel}` : ""}</b><a href={`#/${ME.handle}?section=achievements`}>See your achievements</a></span>, "success", <EarnArt item={i} />));
  }, [mine, seen]);
  return null;
}
