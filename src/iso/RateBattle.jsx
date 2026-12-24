import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useSpring } from "framer-motion";
import { Swords, Trophy } from "lucide-react";
import { DsButton, Icon, ToolGlyph } from "@/shared/design";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";
import { ME, compact, hash, isRising } from "./data";
import { actions, eloOf, getState, useStore } from "./store";
import { usePosts } from "./posts";
import { shooterRows } from "./boards";
import { pairVotes, RATING_NOW } from "./mockEngagement";
import { ConfirmDialog } from "./Confirm";
import { weekEntries } from "./challenges";
import { useAchievementsFor } from "./achievements";
import { Badge } from "./badges";
import { FitImg } from "./media";
import { spaceOf } from "./space";
import { Avatar, reduced } from "./ui";

// Rate: a head to head between two real posts by different photographers, ideally of the same space.
// Pick with a click or tap, the arrow keys, or a swipe on phones. Space skips. The pick reveal follows the
// DESIGN.md exception "Rate pick reveal, up to 700ms": press 120ms, winner spring and stamp 300ms,
// a 400ms dot burst, vote bars, then a 700ms hold and a 300ms slide to the next pair.

const ROUND = 10;
const T = { press: 120, reveal: 300, hold: 700, out: 300 };

export { spaceOf };
const coarse = (sp) => (sp === "exterior" ? "out" : sp === "other" ? "other" : "in");

// Real photo posts only: no videos, no tool examples, nothing of Harold's, never the brand account.
function poolOf(posts) {
  return posts.filter((p) => p.kind !== "video" && !p.items[0]?.video && (p.items[0]?.poster || p.items[0]?.src) && !p.synthetic && !p.repostedBy && p.handle !== ME.handle && p.handle !== "@autohdr");
}
// Fewer picks first (rising photographers get a head start), then a near match on Elo from a different
// photographer, preferring the same space. Which side each post lands on is part of the seed.
// The last two pairs' photographers sit out the next pick when there are enough others, so faces vary.
const recent = [];
export function pickPair(pool, s, salt = 0) {
  if (pool.length < 2) return null;
  const fresh = pool.filter((p) => !recent.includes(p.handle));
  if (new Set(fresh.map((p) => p.handle)).size >= 4) pool = fresh;
  const seed = hash(`pair${s.pairs}:${salt}`);
  const votes = (p) => (s.elo[p.id + ":n"] || 0) - (isRising(p.author) ? 2 : 0);
  const low = [...pool].sort((a, b) => votes(a) - votes(b) || hash(a.id + seed) - hash(b.id + seed));
  const a = low[seed % Math.min(12, low.length)];
  const others = pool.filter((p) => p.handle !== a.handle);
  const sa = spaceOf(a);
  const same = others.filter((p) => spaceOf(p) === sa);
  const near = others.filter((p) => coarse(spaceOf(p)) === coarse(sa));
  const cand = (same.length ? same : near.length ? near : others).sort((x, y) => Math.abs(eloOf(x, s) - eloOf(a, s)) - Math.abs(eloOf(y, s) - eloOf(a, s)));
  const b = cand[(seed >>> 3) % Math.min(6, cand.length)];
  if (!b) return null;
  recent.push(a.handle, b.handle);
  recent.splice(0, Math.max(0, recent.length - 4));
  return seed & 1 ? [a, b] : [b, a];
}

// Tiny mint and white dots that fade within 400ms. No glow.
function burst(el) {
  if (!el || reduced()) return;
  const r = el.getBoundingClientRect();
  const cx = r.left + r.width / 2, cy = r.top + r.height * 0.42;
  const layer = document.createElement("div");
  layer.className = "iso-rburst";
  document.body.append(layer);
  for (let i = 0; i < 14; i++) {
    const d = document.createElement("i");
    const a = (i / 14) * Math.PI * 2 + Math.random() * 0.4, dist = 40 + Math.random() * 60, s = 3 + Math.random() * 3;
    d.style.cssText = `width:${s}px;height:${s}px;left:${cx}px;top:${cy}px;background:${i % 3 ? "var(--accent)" : "#fff"}`;
    layer.append(d);
    d.animate([{ transform: "translate(-50%,-50%) scale(1)", opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(a) * dist}px), calc(-50% + ${Math.sin(a) * dist}px)) scale(0.4)`, opacity: 0 }], { duration: 400, easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "forwards" });
  }
  setTimeout(() => layer.remove(), 450);
}

function Card({ post, side, role, phase, pct, phone, rm, hovered, setHovered, onPick }) {
  const item = post.items[0];
  const tool = item.tool;
  const before = item.before || item.inputs?.[0]?.src;
  const [holding, setHolding] = useState(false);
  const holdT = useRef(0), held = useRef(false), ref = useRef(null);
  const rx = useSpring(useMotionValue(0), { stiffness: 260, damping: 26 });
  const ry = useSpring(useMotionValue(0), { stiffness: 260, damping: 26 });
  const idle = phase === "idle";
  const tilt = !phone && !rm && idle;
  const onMove = (e) => {
    if (!tilt) return;
    const r = e.currentTarget.getBoundingClientRect();
    ry.set(((e.clientX - r.left) / r.width - 0.5) * 8); // up to 4 degrees each way
    rx.set(-((e.clientY - r.top) / r.height - 0.5) * 8);
  };
  const reset = () => { rx.set(0); ry.set(0); };
  // Hold to see the before. A hold never counts as a pick.
  const down = () => { held.current = false; clearTimeout(holdT.current); if (before) holdT.current = setTimeout(() => { held.current = true; setHolding(true); }, 320); };
  const up = () => { clearTimeout(holdT.current); setHolding(false); };
  useEffect(() => () => clearTimeout(holdT.current), []);

  // Motion per phase. Sides move toward the seam (winner) or away from it (loser).
  const toward = side === "a" ? 1 : -1;
  const axis = phone ? "y" : "x";
  const dim = idle && hovered && hovered !== side;
  let animate = { scale: idle && hovered === side && !phone && !rm ? 1.02 : 1, opacity: dim ? 0.85 : 1, x: 0, y: 0, filter: "grayscale(0)" };
  let transition = { duration: 0.2, ease: [0.16, 1, 0.3, 1] };
  if (role === "win" && phase === "press") { animate = { ...animate, scale: rm ? 1 : 0.97, opacity: 1 }; transition = { duration: T.press / 1000, ease: "easeOut" }; }
  if (role === "win" && (phase === "reveal" || phase === "out")) {
    animate = { ...animate, scale: rm ? 1 : 1.04, opacity: 1, [axis]: rm ? 0 : `${4 * toward}%` };
    transition = rm ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 17, mass: 0.9 }; // the overshoot is the reaction
  }
  if (role === "lose" && phase !== "idle") {
    animate = { ...animate, scale: rm ? 1 : 0.94, opacity: 0.4, [axis]: rm ? 0 : `${-3 * toward}%`, filter: "grayscale(0.6)" };
    transition = { duration: rm ? 0.2 : T.reveal / 1000, ease: [0.16, 1, 0.3, 1] };
  }
  const label = `${side === "a" ? "A" : "B"}: ${tool?.name ?? "Photo"} by ${post.handle}. ${phone ? "Tap" : "Click or press " + (side === "a" ? "the left arrow" : "the right arrow")} to pick. Hold to see the before.`;
  return (
    <motion.button
      ref={ref}
      type="button"
      className="iso-rcard"
      data-side={side}
      data-role={role || undefined}
      aria-label={label}
      aria-pressed={role === "win"}
      disabled={!idle}
      animate={animate}
      transition={transition}
      style={{ rotateX: rx, rotateY: ry, transformPerspective: 900 }}
      onPointerEnter={() => idle && setHovered(side)}
      onPointerLeave={() => { setHovered(null); reset(); up(); }}
      onPointerMove={onMove}
      onPointerDown={down}
      onPointerUp={up}
      onClick={() => { if (held.current) { held.current = false; return; } onPick(post.id, ref.current); }}
      drag={phone && idle && !rm ? "x" : false}
      dragSnapToOrigin
      dragElastic={0.5}
      onDragEnd={(e, info) => { if (Math.abs(info.offset.x) > 90) onPick(post.id, ref.current); }}
    >
      <span className="iso-rcard__media iso-fithost">
        <FitImg src={item.poster || item.src} alt={item.alt || post.property} frame={phone ? undefined : 3 / 2} draggable="false" />
        {before && <span className="iso-rcard__before iso-fithost" data-on={holding || undefined} aria-hidden="true"><FitImg src={before} alt="" frame={phone ? undefined : 3 / 2} draggable="false" /><span className="iso-rcard__tag ds-mono">Before</span></span>}
      </span>
      <span className="iso-rcard__hint ds-mono" aria-hidden="true">{side === "a" ? (phone ? "A" : "← A") : (phone ? "B" : "B →")}</span>
      <span className="iso-rcard__scrim">
        <Avatar name={post.author} handle={post.handle} src={post.avatar} size={28} />
        <span className="iso-rcard__who"><b>{post.handle}</b>{tool && <span className="iso-rcard__tool"><ToolGlyph type={tool.type} size={14} />{tool.name}<span className="iso-rcard__by">by {tool.creatorHandle}</span></span>}</span>
      </span>
      {role === "win" && phase !== "idle" && phase !== "press" && (
        <>
          <motion.span className="iso-rcard__trace" aria-hidden="true" initial={{ opacity: rm ? 1 : 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.15 }} />
          <motion.span className="iso-rstamp" initial={rm ? false : { rotate: -8, scale: 1.5, opacity: 0, y: -12 }} animate={{ rotate: 0, scale: 1, opacity: 1, y: 0 }}
            transition={rm ? { duration: 0 } : { type: "spring", stiffness: 520, damping: 14 }}>
            <Icon icon={Trophy} size={16} />Winner
          </motion.span>
        </>
      )}
      {pct != null && phase !== "idle" && phase !== "press" && (
        <span className="iso-rcard__pct" data-win={role === "win" || undefined}>
          <span className="ds-mono">{pct}%{role === "win" ? " picked this" : ""}</span>
          <span className="iso-rcard__bar"><motion.i initial={{ width: rm ? `${pct}%` : 0 }} animate={{ width: `${pct}%` }} transition={{ duration: rm ? 0 : 0.3, ease: "easeOut" }} /></span>
        </span>
      )}
    </motion.button>
  );
}

export function RateBattle({ challengeOnly = false }) {
  const posts = usePosts();
  const state = useStore();
  const phone = useMediaQuery("(max-width: 599px)");
  const rm = reduced();
  // "Rate entries" from the Weekly challenge narrows the pairs to this week's entries.
  const pool = useMemo(() => { const all = poolOf(posts); if (!challengeOnly) return all; const ids = new Set(weekEntries(posts).map((p) => p.id)); const only = all.filter((p) => ids.has(p.id)); return only.length >= 4 ? only : all; }, [posts, challengeOnly]);
  const [salt, setSalt] = useState(0);
  const [pair, setPair] = useState(() => pickPair(pool, state, 0));
  const [phase, setPhase] = useState("idle"); // idle | press | reveal | out
  const [win, setWin] = useState(null);
  const [hovered, setHovered] = useState(null);
  const [done, setDone] = useState(null); // completion summary
  const [winners, setWinners] = useState([]);
  const timers = useRef([]);
  const startRanks = useRef(null);
  const [exitAsk, setExitAsk] = useState(false);
  const round = state.pairs % ROUND;
  const me = useAchievementsFor(ME.handle);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  // The month board when the round starts, so the summary can say who moved up.
  const snapshot = () => new Map(shooterRows(posts, "month", { liked: getState().liked, elo: getState().elo }).map((r) => [r.handle, r.rank]));
  useEffect(() => { if (!startRanks.current) startRanks.current = snapshot(); }, []);
  // On phones the page header would push the second card below the tab bar, so the round starts in view.
  const rootRef = useRef(null);
  useEffect(() => { if (phone) rootRef.current?.scrollIntoView({ block: "start" }); }, [phone]);

  const next = useCallback((s, bump = 0) => {
    const n = salt + bump;
    setSalt(n);
    setPair(pickPair(pool, s, n));
    setWin(null);
    setHovered(null);
    setPhase("idle");
  }, [pool, salt]);

  const choose = useCallback((id, el) => {
    if (phase !== "idle" || !pair) return;
    const [a, b] = pair;
    const w = id === a.id ? a : b, l = id === a.id ? b : a;
    const s0 = getState();
    const after = (s0.pairs + 1) % ROUND === 0;
    setWin(id);
    setPhase("press");
    const at = (ms, fn) => timers.current.push(setTimeout(fn, ms));
    const pressMs = rm ? 0 : T.press;
    at(pressMs, () => {
      actions.vote(w.id, l.id, eloOf(w, s0), eloOf(l, s0));
      setWinners((list) => [...list, w]);
      setPhase("reveal");
      burst(el);
    });
    const outAt = pressMs + (rm ? 200 : T.reveal) + T.hold;
    at(outAt, () => setPhase("out"));
    at(outAt + (rm ? 200 : T.out), () => {
      const s1 = getState();
      if (after) {
        const now = new Map(shooterRows(posts, "month", { liked: s1.liked, elo: s1.elo }).map((r) => [r.handle, r.rank]));
        const before = startRanks.current || now;
        const moved = [...now].filter(([h, r]) => before.has(h) && r < before.get(h)).length;
        setDone({ moved });
      }
      next(s1, 1);
    });
  }, [phase, pair, rm, posts, next]);

  const skip = useCallback(() => { if (phase === "idle" && !done) next(getState(), 1); }, [phase, done, next]);

  // ← and → pick (↑ and ↓ too when the cards stack), Space skips.
  useEffect(() => {
    const k = (e) => {
      if (/input|textarea|select/i.test(e.target.tagName) || e.target.isContentEditable || document.querySelector("[role=dialog]")) return;
      if (done || !pair) return;
      if (e.key === "ArrowLeft" || (phone && e.key === "ArrowUp")) { e.preventDefault(); choose(pair[0].id, document.querySelector('.iso-rcard[data-side="a"]')); }
      else if (e.key === "ArrowRight" || (phone && e.key === "ArrowDown")) { e.preventDefault(); choose(pair[1].id, document.querySelector('.iso-rcard[data-side="b"]')); }
      else if (e.key === " " && !/button|a/i.test(e.target.tagName)) { e.preventDefault(); skip(); }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [pair, choose, skip, phone, done]);

  const restart = () => { setDone(null); setWinners([]); startRanks.current = snapshot(); };
  const shown = done ? ROUND : phase !== "idle" && phase !== "press" ? (round === 0 ? ROUND : round) : round;

  const votes = pair ? pairVotes(pair[0].id, pair[1].id) : null;
  const pctOf = (side) => {
    if (!votes || !win) return null;
    const va = votes.a + (win === pair[0].id ? 1 : 0), vb = votes.b + (win === pair[1].id ? 1 : 0);
    const pa = Math.round((va / (va + vb)) * 100);
    return side === "a" ? pa : 100 - pa;
  };
  const roleOf = (p) => (!win ? null : p.id === win ? "win" : "lose");

  return (
    <div className="iso-rate" ref={rootRef}>
      <header className="iso-rate__head">
        <div>
          <p className="iso-typelabel"><Icon icon={Swords} size={16} />Rate</p>
          <h2 className="iso-rate__title">Pick the better shot</h2>
          <p className="iso-sub">Ten pairs earn <span className="ds-mono">5</span> credits. Your picks move the rankings.</p>
        </div>
      </header>
      {exitAsk && <ConfirmDialog id="rate-cf" title="Leave this round?" body="Picks so far still count." onCancel={() => setExitAsk(false)}
        actions={[{ label: "Keep rating", variant: "ghost", onClick: () => setExitAsk(false) }, { label: "Leave round", variant: "danger", onClick: () => { setExitAsk(false); location.hash = "#/leaderboard"; } }]} />}
      <div className="iso-rate__progrow">
        <div className="iso-rate__prog" role="progressbar" aria-label="Pairs rated this round" aria-valuemin={0} aria-valuemax={ROUND} aria-valuenow={shown}>
          {Array.from({ length: ROUND }, (_, i) => <i key={i} data-on={i < shown || undefined} />)}
        </div>
        <p className="iso-rate__count ds-mono" aria-label={`${shown} of ${ROUND} pairs`}>{shown} / {ROUND}</p>
        {!done && <button type="button" className="iso-textbtn iso-rate__exit" onClick={() => (shown > 0 ? setExitAsk(true) : (location.hash = "#/leaderboard"))}>Exit round</button>}
      </div>

      {done ? (
        <motion.section className="iso-rdone" aria-live="polite" initial={{ opacity: 0, y: rm ? 0 : 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: rm ? 0.2 : 0.3, ease: [0.16, 1, 0.3, 1] }}>
          <p className="iso-rdone__credits">+<span className="ds-mono">5</span> credits</p>
          <p className="iso-sub">Round complete. <span className="ds-mono">{state.credits}</span> credits now.</p>
          <ul className="iso-rdone__grid" aria-label="Your ten winners">
            {winners.slice(-ROUND).map((p, i) => <li key={p.id + i} className="iso-fithost"><FitImg src={p.items[0].poster || p.items[0].src} alt={`${p.property}, by ${p.handle}`} frame={3 / 2} /></li>)}
          </ul>
          <p className="iso-rdone__moved">{done.moved > 0
            ? <>Your picks moved <span className="ds-mono">{done.moved}</span> {done.moved === 1 ? "photographer" : "photographers"} up the rankings.</>
            : "Your picks are in. The rankings shift as more photographers rate."}</p>
          {me && (() => {
            const t = me.items.find((i) => i.id === "rater");
            return (
              <div className="iso-rdone__badge">
                <Badge id="rater" locked={!t.earned} size={40} />
                <span><b>Trusted rater</b><span className="ds-mono">{me.stats.rated.toLocaleString("en-US")} pairs rated</span>{t.earned ? " · earned" : ` · ${t.progress?.text}`}</span>
              </div>
            );
          })()}
          <div className="iso-rdone__acts">
            <DsButton variant="primary" onClick={restart}>Rate 10 more</DsButton>
            <DsButton variant="secondary" as="a" href="#/leaderboard">See the Leaderboard</DsButton>
          </div>
        </motion.section>
      ) : !pair ? (
        <p className="iso-sub">Not enough posts to rate yet. Check back after more photographers post.</p>
      ) : (
        <>
          <div className="iso-arena-wrap">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div
                key={pair[0].id + pair[1].id}
                className="iso-arena"
                data-phase={phase}
                initial={rm ? { opacity: 0 } : { x: "60%", opacity: 0 }}
                animate={phase === "out" && !rm ? { x: "-60%", opacity: 0 } : { x: 0, opacity: 1 }}
                exit={rm ? { opacity: 0 } : { x: "-60%", opacity: 0 }}
                transition={{ duration: (rm ? 200 : T.out) / 1000, ease: [0.16, 1, 0.3, 1] }}
              >
                {pair.map((p, i) => (
                  <Card key={p.id} post={p} side={i ? "b" : "a"} role={roleOf(p)} phase={phase} pct={pctOf(i ? "b" : "a")} phone={phone} rm={rm}
                    hovered={hovered} setHovered={setHovered} onPick={choose} />
                ))}
                <motion.span className="iso-vs ds-mono" aria-hidden="true"
                  animate={phase === "idle" || phase === "press" ? { rotate: 0, scale: 1, opacity: 1 } : { rotate: rm ? 0 : 180, scale: rm ? 1 : 0.2, opacity: 0 }}
                  transition={{ duration: rm ? 0 : 0.25, ease: "easeIn" }}>VS</motion.span>
              </motion.div>
            </AnimatePresence>
          </div>
          <footer className="iso-rate__foot">
            <DsButton variant="ghost" onClick={skip} disabled={phase !== "idle"}>Skip pair</DsButton>
            <p className="iso-rate__note">Rising photographers get guaranteed exposure. Posts with fewer picks appear more often.</p>
            <p className="iso-rate__live"><span className="ds-mono">{RATING_NOW}</span> photographers rating now</p>
          </footer>
          <p className="iso-sr" aria-live="polite">{win ? `You picked ${pair.find((p) => p.id === win)?.handle}. ${pctOf(pair[0].id === win ? "a" : "b")}% picked this.` : ""}</p>
        </>
      )}
    </div>
  );
}
