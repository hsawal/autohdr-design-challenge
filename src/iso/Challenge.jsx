import React, { useEffect, useMemo, useState } from "react";
import { ChevronDown, ChevronRight, Scale, Send, Swords, Timer, Trophy } from "lucide-react";
import { DsButton, Icon, Segmented, Sheet, useToast } from "@/shared/design";
import { cn } from "@/shared/utils/cn";
import { hash } from "./data";
import { actions, useStore } from "./store";
import { usePosts } from "./posts";
import { FitImg } from "./media";
import { PostCard, postHref, EmptyState } from "./Cards";
import { Avatar } from "./ui";
import { Badge } from "./badges";
import {
  NEXT, byRank, challenge as C, challengeWeekLabel, dayOfWeek, entryCount, fmtDay, left, nowClock, pastChallenges, photographerCount, statusAt, weekEntries,
} from "./challenges";

const MAX = 3;
const STATUS = { open: "Open", judging: "Judging", winners: "Winners announced" };
const closesAt = fmtDay(C.closes, { weekday: "short" }) + ", 11:59 PM CT";
const winnersAtText = fmtDay(C.winnersAt, { weekday: "short" }) + ", 9 AM CT";
const rankOf = (id, of) => Math.min(of, 18 + (hash(id + C.id) % 60)); // your entry's live place so far

function useNow() {
  const [t, setT] = useState(nowClock);
  useEffect(() => { const id = setInterval(() => setT(nowClock()), 30000); return () => clearInterval(id); }, []);
  return t;
}

// Pick a result from Your gallery: enter it, or swap it in for one of your entries.
function PickSheet({ open, onOpenChange, swapFor }) {
  const gallery = useStore((s) => s.gallery);
  const entered = useStore((s) => s.challenge);
  const toast = useToast();
  const eligible = gallery.filter((g) => !entered.includes(g.id));
  const pick = (g) => {
    if (g.status !== "published") actions.publish({ itemIds: [g.id], caption: C.prompt });
    if (swapFor) { actions.swapChallenge(swapFor, g.id); toast("Entry swapped"); }
    else { actions.enterChallenge(g.id); actions.earn(10); toast("You're in. 10 credits added"); }
    onOpenChange(false);
  };
  return (
    <Sheet open={open} onOpenChange={onOpenChange} title={swapFor ? "Swap your entry" : "Enter from your gallery"} description={swapFor ? "Your new pick replaces this entry." : "Entering posts the result to Your feed."}>
      {eligible.length === 0 ? <p className="iso-sub">Nothing left to enter. Make something in Tools first.</p> : (
        <ul className="iso-pick">
          {eligible.map((g) => (
            <li key={g.id}><button type="button" onClick={() => pick(g)}><span className="iso-pick__img iso-fithost"><FitImg src={g.poster || g.src} alt={g.alt || g.title} frame={3 / 2} /></span><span>{g.property}</span></button></li>
          ))}
        </ul>
      )}
    </Sheet>
  );
}

function Results({ week, onClose }) {
  return (
    <Sheet open={!!week} onOpenChange={(o) => !o && onClose()} title={week ? `${week.label}: ${week.prompt}` : "Results"} description={week ? `Winner ${week.winner} · ${week.entries.toLocaleString("en-US")} entries` : undefined}>
      {week && (
        <ol className="iso-chres">
          {week.top.map((p, i) => (
            <li key={p.id}>
              <span className="iso-chres__n ds-mono">#{i + 1}</span>
              <a className="iso-chres__img iso-fithost" href={postHref(p)} onClick={onClose}><FitImg src={p.items[0]?.poster || p.items[0]?.src} alt={p.property || p.title} frame={3 / 2} /></a>
              <span className="iso-chres__who"><a href={`#/${p.handle}`} onClick={onClose}><Avatar handle={p.handle} name={p.author} size={24} /><b>{p.handle}</b></a><span>{p.property}</span></span>
              {i < 3 && <span className="iso-chres__prize ds-mono">{["2,000", "1,000", "500"][i]} cr</span>}
            </li>
          ))}
        </ol>
      )}
    </Sheet>
  );
}

export function WeeklyChallenge() {
  const posts = usePosts();
  const entered = useStore((s) => s.challenge);
  const gallery = useStore((s) => s.gallery);
  const now = useNow();
  const status = statusAt(now);
  const [pick, setPick] = useState(false);
  const [swapFor, setSwapFor] = useState(null);
  const [sort, setSort] = useState("top");
  const [week, setWeek] = useState(null);
  const entries = useMemo(() => weekEntries(posts, entered), [posts, entered]);
  const total = entryCount(posts, entered);
  const people = photographerCount(posts, entered);
  const top5 = useMemo(() => byRank(entries).slice(0, 5), [entries]);
  const grid = useMemo(() => (sort === "top" ? byRank(entries) : [...entries].sort((a, b) => b.publishedAt - a.publishedAt)), [entries, sort]);
  const past = useMemo(() => pastChallenges(posts), [posts]);
  const mine = entered.map((id) => gallery.find((g) => g.id === id)).filter(Boolean);
  const day = dayOfWeek(now);
  const closesIn = left(C.closes - now);
  const countdown = status === "open" ? `Closes in ${closesIn} · ${closesAt}` : status === "judging" ? `Judging · Winners ${winnersAtText}` : "Winners announced";
  const primaryLabel = mine.length === 0 ? "Enter from your gallery" : mine.length < MAX ? "Add another entry" : "Change entry";
  const onPrimary = () => { if (mine.length >= MAX) setSwapFor(mine[0].id); setPick(true); };
  const primary = <DsButton variant="primary" stars={false} onClick={onPrimary} disabled={status !== "open"}><Icon icon={Send} />{primaryLabel}</DsButton>;
  return (
    <div className="iso-wch">
      <section className="iso-wch__head" aria-labelledby="iso-wch-h">
        <div className="iso-wch__top">
          <p className="iso-typelabel"><Icon icon={Timer} size={16} />Weekly challenge · {challengeWeekLabel()}</p>
          <span className="iso-wch__status" data-s={status}>{status === "open" && <i aria-hidden="true" />}{STATUS[status]}</span>
        </div>
        <h2 id="iso-wch-h" className="iso-wch__title">{C.prompt}</h2>
        <p className="iso-wch__brief">{C.brief}</p>
        <p className="iso-wch__time ds-mono">{countdown}</p>
        <div className="iso-wch__day">
          <div className="iso-bar" role="progressbar" aria-label={`Day ${day} of 7`} aria-valuemin={1} aria-valuemax={7} aria-valuenow={day}><i style={{ width: `${(day / 7) * 100}%` }} /></div>
          <span className="ds-mono">Day {day} of 7</span>
        </div>
        <dl className="iso-wch__stats">
          <div><dt>Entries</dt><dd className="ds-mono">{total.toLocaleString("en-US")}</dd></div>
          <div><dt>Photographers</dt><dd className="ds-mono">{people.toLocaleString("en-US")}</dd></div>
          <div><dt>Your entries</dt><dd className="ds-mono">{mine.length} of {MAX}</dd></div>
          <div><dt>Rating ends in</dt><dd className="ds-mono">{left(C.ratingEnds - now)}</dd></div>
        </dl>
        {mine.length > 0 && (
          <ul className="iso-wch__mine" aria-label="Your entries">
            {mine.map((g) => (
              <li key={g.id}>
                <span className="iso-wch__mthumb iso-fithost"><FitImg src={g.poster || g.src} alt={g.property} frame={3 / 2} /></span>
                <span className="iso-wch__mtext"><b>{g.property}</b><span><span className="ds-mono">#{rankOf(g.id, total)}</span> of <span className="ds-mono">{total.toLocaleString("en-US")}</span> so far</span></span>
                {status === "open" && <button type="button" className="iso-textbtn" onClick={() => { setSwapFor(g.id); setPick(true); }}>Swap</button>}
              </li>
            ))}
          </ul>
        )}
        <div className="iso-wch__acts">
          {primary}
          <DsButton variant="secondary" as="a" href={`#/tools/${C.cat.type}?cat=${C.cat.id}`}>Use a tool for this</DsButton>
        </div>
      </section>

      {top5.length > 0 && (
        <section className="iso-wch__sec" aria-labelledby="iso-wch-top">
          <div className="iso-sechead"><h3 id="iso-wch-top" className="iso-h3">Top entries so far</h3><a className="iso-link" href="#/leaderboard?tab=rate&challenge=1">Rate entries<Icon icon={ChevronRight} size={16} /></a></div>
          <ol className="iso-wch__top5">
            {top5.map((p, i) => (
              <li key={p.id}><a href={postHref(p)} className="iso-wch__t5"><span className="iso-fithost iso-wch__t5img"><FitImg src={p.items[0]?.poster || p.items[0]?.src} alt={p.property || p.title} frame={3 / 2} /><span className="iso-wch__t5n ds-mono">#{i + 1}</span></span><span className="iso-wch__t5who">{p.handle}</span></a></li>
            ))}
          </ol>
        </section>
      )}

      <div className="iso-wch__pair">
        <section className="iso-wch__card" aria-labelledby="iso-wch-how">
          <h3 id="iso-wch-how" className="iso-h3">How it works</h3>
          <ol className="iso-wch__steps">
            <li><span className="iso-wch__ic"><Icon icon={Send} size={16} /></span><span>Post up to 3 results made with any ISO Room tool before Sunday, 11:59 PM CT.</span></li>
            <li><span className="iso-wch__ic"><Icon icon={Swords} size={16} /></span><span>Photographers rate entries head to head in Rate. Rising photographers get extra exposure.</span></li>
            <li><span className="iso-wch__ic"><Icon icon={Trophy} size={16} /></span><span>Top 3 by rating when voting closes Monday night. Ties go to more recreations.</span></li>
          </ol>
        </section>
        <section className="iso-wch__card" aria-labelledby="iso-wch-judged">
          <h3 id="iso-wch-judged" className="iso-h3">What's judged</h3>
          <ul className="iso-wch__judged">
            <li><Icon icon={Scale} size={16} />Light balance between the interior and the sky</li>
            <li><Icon icon={Scale} size={16} />Straight verticals and a clean composition</li>
            <li><Icon icon={Scale} size={16} />Fits the prompt</li>
            <li><Icon icon={Scale} size={16} />A natural edit that isn't overcooked</li>
          </ul>
        </section>
      </div>

      <section className="iso-wch__sec" aria-labelledby="iso-wch-prizes">
        <h3 id="iso-wch-prizes" className="iso-h3">Prizes</h3>
        <ul className="iso-wch__prizes">
          <li><Badge id="daily" size={64} /><b>1st</b><span><span className="ds-mono">2,000</span> credits, the Weekly challenge winner badge, and featured at the top of Explore for the following week</span></li>
          <li><Badge id="top5" tier={1} size={64} /><b>2nd</b><span><span className="ds-mono">1,000</span> credits</span></li>
          <li><Badge id="top5" tier={0} size={64} /><b>3rd</b><span><span className="ds-mono">500</span> credits</span></li>
        </ul>
        <p className="iso-sub iso-wch__note">Every entry earns <span className="ds-mono">10</span> credits and counts toward the Streak badge (2, 4 and 8 weeks in a row).</p>
        <details className="iso-wch__rules">
          <summary><Icon icon={ChevronDown} size={16} />Rules</summary>
          <ul>
            <li>Your own shoot only.</li>
            <li>Any ISO Room tool. Tool credit shows automatically.</li>
            <li>No faces in focus.</li>
            <li>Swap entries any time until Sunday, 11:59 PM CT.</li>
            <li>AutoHDR staff can't win.</li>
          </ul>
        </details>
      </section>

      <section className="iso-wch__sec" aria-labelledby="iso-wch-entries">
        <div className="iso-sechead">
          <h3 id="iso-wch-entries" className="iso-h3">Entries <span className="ds-mono iso-wch__count">{total.toLocaleString("en-US")}</span></h3>
          <div className="iso-wch__sort">
            <Segmented label="Sort entries" layoutId="wch-sort" options={[{ value: "top", label: "Top rated" }, { value: "new", label: "Newest" }]} value={sort} onChange={setSort} />
            <a className="iso-link" href="#/leaderboard?tab=rate&challenge=1">Rate entries<Icon icon={ChevronRight} size={16} /></a>
          </div>
        </div>
        {grid.length === 0 ? <EmptyState title="No entries yet" text="Entries show up here as photographers post them this week." /> : <div className="iso-grid">{grid.slice(0, 24).map((p) => <PostCard key={p.id} post={p} />)}</div>}
      </section>

      <section className="iso-wch__sec" aria-labelledby="iso-wch-past">
        <h3 id="iso-wch-past" className="iso-h3">Past challenges</h3>
        <ul className="iso-wch__past">
          {past.map((w) => (
            <li key={w.id}>
              <button type="button" className="iso-wch__pastbtn" onClick={() => setWeek(w)}>
                <span className="iso-wch__pastimg iso-fithost">{w.top[0] && <FitImg src={w.top[0].items[0]?.poster || w.top[0].items[0]?.src} alt="" frame={3 / 2} />}</span>
                <span className="iso-wch__pasttext"><b>{w.label}: {w.prompt}</b><span>Winner {w.winner}</span></span>
                <Icon icon={ChevronRight} size={16} />
              </button>
            </li>
          ))}
        </ul>
        <p className="iso-wch__next">Next week: <b>{NEXT.prompt}</b></p>
      </section>

      <div className="iso-wch__bar">{primary}</div>
      <PickSheet open={pick} onOpenChange={(o) => { setPick(o); if (!o) setSwapFor(null); }} swapFor={swapFor} />
      <Results week={week} onClose={() => setWeek(null)} />
    </div>
  );
}
