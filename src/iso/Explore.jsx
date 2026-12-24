import { metaLine } from "./categories";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Collapse, EASE_POP, SwapGrid, scrollUnder, useScrollAnchor, useStuck } from "./motion";
import { useRemembered } from "./nav";
import { Clapperboard, Clock, Compass, Film, Flame, Frame, LayoutGrid, Layers, Search, SwatchBook, Aperture, Sprout, Star, Calendar, SlidersHorizontal } from "lucide-react";
import { Chip, DsButton, Icon, PickerList, PickerTray, RankBadge, Sheet } from "@/shared/design";
import { CLOCK, DAY, isRising, periodWeight, postScore, tools, TYPE_BY_ID } from "./data";
import { usePosts } from "./posts";
import { PostCard, EmptyState } from "./Cards";
import { eloOf, useStore } from "./store";

const CHIPS = [
  { id: "all", label: "All" },
  { id: "trending", label: "Trending", icon: Flame },
  { id: "new", label: "New", icon: Clock },
  { id: "rising", label: "Rising photographers", icon: Sprout },
  { id: "photo-models", label: "Photo models", icon: Aperture },
  { id: "photo-presets", label: "Photo presets", icon: SwatchBook },
  { id: "video-templates", label: "Video templates", icon: Film },
  { id: "video-presets", label: "Video presets", icon: Clapperboard },
  { id: "shoots", label: "Whole shoots", icon: Layers },
  { id: "examples", label: "Examples", icon: LayoutGrid },
  { id: "twilight", label: "Twilight", style: /twilight|dusk|blue hour|night/i },
  { id: "luxury", label: "Luxury Homes", style: /luxury|penthouse|estate|villa/i },
  { id: "vacant", label: "Vacant", style: /vacant|empty|staging|declutter|de-clutter/i },
  { id: "cinematic", label: "Cinematic", style: /cinematic|montage|reveal/i },
];
const TIMES = [{ value: "all", label: "All time" }, { value: "week", label: "This week", days: 7 }, { value: "month", label: "This month", days: 30 }];
const RATINGS = [{ value: 0, label: "Any rating" }, { value: 4, label: "4 stars and up" }, { value: 4.5, label: "4.5 stars and up" }];
const KINDS = [{ value: "all", label: "All posts" }, { value: "shoot", label: "Shoots" }, { value: "photo", label: "Photos" }, { value: "video", label: "Videos" }];

const text = (p) => `${p.property} ${p.title} ${p.tool?.name ?? ""} ${p.tool?.summary ?? ""} ${(p.tool?.categories || []).join(" ")}`;

export function momentum(p) { return postScore(p) * (periodWeight(p, "day") || 0.15); }

export function ExplorePage({ route }) {
  const all = usePosts();
  const state = useStore();
  // Filters are remembered for the session, so Back from a post lands on the same results.
  const [chip, setChip] = useRemembered("ex.chip", () => route.query.get("chip") || "all");
  const [tool, setTool] = useRemembered("ex.tool", "any");
  const [rating, setRating] = useRemembered("ex.rating", 0);
  const [time, setTime] = useRemembered("ex.time", "all");
  const [kind, setKind] = useRemembered("ex.kind", "all");
  const [limit, setLimit] = useState(24);
  const [sheet, setSheet] = useState(false);
  const q = (route.query.get("q") || "").toLowerCase();
  useEffect(() => { const c = route.query.get("chip"); if (c) setChip(c); setLimit(24); }, [route.query.toString()]);

  const week = useMemo(() => all.filter((p) => periodWeight(p, "week") > 0).sort((a, b) => postScore(b) - postScore(a)).slice(0, 3), [all]);
  const toolOptions = useMemo(() => {
    const counts = new Map();
    all.forEach((p) => p.toolIds.forEach((id) => counts.set(id, (counts.get(id) || 0) + 1)));
    const top = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 14).map(([id]) => tools.find((t) => t.id === id)).filter(Boolean);
    return [{ value: "any", label: "Any tool" }, ...top.map((t) => ({ value: t.id, label: t.name, meta: metaLine(t, TYPE_BY_ID[t.type].single) }))];
  }, [all]);

  const list = useMemo(() => {
    const def = CHIPS.find((c) => c.id === chip);
    const days = TIMES.find((t) => t.value === time)?.days;
    let out = all.filter((p) => {
      if (days && CLOCK - p.publishedAt > days * DAY) return false;
      if (rating && ratingVal(p) < rating) return false;
      if (kind !== "all" && p.kind !== kind) return false;
      if (tool !== "any" && !p.toolIds.includes(tool)) return false;
      if (q && !text(p).toLowerCase().includes(q) && !p.handle.includes(q)) return false;
      if (["photo-models", "photo-presets", "video-templates", "video-presets"].includes(chip) && !p.items.some((i) => i.tool?.type === chip)) return false;
      if (chip === "rising" && !isRising(p.author)) return false;
      if (chip === "shoots" && p.kind !== "shoot") return false;
      if (chip === "examples" && !p.items.some((i) => i.tool?.comparison)) return false;
      if (def?.style && !def.style.test(text(p))) return false;
      return true;
    });
    if (chip === "trending") out = [...out].sort((a, b) => momentum(b) - momentum(a));
    else if (chip === "new") out = [...out].sort((a, b) => b.publishedAt - a.publishedAt);
    else out = [...out].sort((a, b) => eloOf(b, state) - eloOf(a, state));
    return out;
  }, [all, chip, tool, rating, time, kind, q, state.elo]);
  function ratingVal(p) { return p.rating; }

  const rowRef = useRef(null);
  const sentinel = useRef(null);
  const results = useRef(null);
  const stuck = useStuck(sentinel, rowRef);
  const keep = useScrollAnchor(rowRef);
  // While the bar is stuck, a filter change scrolls to the top of the results under the bar.
  // Before that, the bar holds its place on screen as the hero collapses.
  const anchor = (change) => (stuck ? (change(), scrollUnder(rowRef.current, results.current)) : keep(change));
  const set = (k) => (v) => anchor(() => { k(v); setLimit(24); });
  const pick = (id) => anchor(() => { setChip(id); setLimit(24); });
  const clear = () => anchor(() => { setTool("any"); setRating(0); setTime("all"); setKind("all"); });
  const filtered = tool !== "any" || rating || time !== "all" || kind !== "all";
  const nFilters = [tool !== "any", rating, time !== "all", kind !== "all"].filter(Boolean).length;
  const layoutT = { duration: 0.35, ease: EASE_POP };
  const heroOn = !q && chip === "all" && !filtered;

  return (
    <div className="iso-page iso-page--wide">
      <Collapse show={heroOn} className="iso-collapse">
        <header className="iso-pagehead"><h1 className="iso-h1 iso-h1--serif">Explore</h1></header>
        <section className="iso-hero3" aria-label="Top 3 this week">
          {week.map((p, i) => <PostCard key={p.id} post={p} rank={i + 1} className="iso-hero3__card" />)}
        </section>
      </Collapse>
      {q && <header className="iso-pagehead"><h1 className="iso-h1">Explore</h1><p className="iso-sub">Results for “{route.query.get("q")}”. <a href="#/explore">Clear</a></p></header>}
      {!heroOn && !q && <h1 className="iso-sr">Explore</h1>}
      <div ref={sentinel} className="iso-sticky__sentinel" aria-hidden="true" />
      <motion.div ref={rowRef} layout transition={layoutT} className="iso-sticky iso-stickybar" data-stuck={stuck || undefined}>
        <motion.div layout="position" transition={layoutT} className="iso-stickybar__chips">
          <motion.div layoutScroll className="iso-chiprow" role="group" aria-label="Browse">
            {CHIPS.map((c) => <Chip key={c.id} layoutId="explore-chip" selected={chip === c.id} icon={c.icon} onClick={() => pick(c.id)}>{c.label}</Chip>)}
          </motion.div>
          <DsButton variant="secondary" className="iso-filterbtn" onClick={() => setSheet(true)} aria-label={nFilters ? `Filters, ${nFilters} on` : "Filters"}>
            <Icon icon={SlidersHorizontal} />Filters{nFilters ? <span className="iso-filterbtn__n ds-mono"> · {nFilters}</span> : null}
          </DsButton>
        </motion.div>
        <motion.div layout="position" transition={layoutT} className="iso-filters" role="group" aria-label="Filters">
          <span className="iso-filters__inline">
            <PickerTray label="Tool" icon={Frame} value={toolOptions.find((o) => o.value === tool)?.label} title="Tool">{({ close }) => <PickerList options={toolOptions} value={tool} onChange={set(setTool)} close={close} />}</PickerTray>
            <PickerTray label="Rating" icon={Star} value={RATINGS.find((o) => o.value === rating)?.label} title="Rating">{({ close }) => <PickerList options={RATINGS} value={rating} onChange={set(setRating)} close={close} />}</PickerTray>
            <PickerTray label="Time" icon={Calendar} value={TIMES.find((o) => o.value === time)?.label} title="Time">{({ close }) => <PickerList options={TIMES} value={time} onChange={set(setTime)} close={close} />}</PickerTray>
            <PickerTray label="Type" icon={Layers} value={KINDS.find((o) => o.value === kind)?.label} title="Post type">{({ close }) => <PickerList options={KINDS} value={kind} onChange={set(setKind)} close={close} />}</PickerTray>
          </span>
          {filtered && <DsButton variant="ghost" className="iso-filters__clear" onClick={clear}>Clear filters</DsButton>}
          <span className="iso-filters__count ds-mono">{list.length} posts</span>
        </motion.div>
      </motion.div>
      <p className="iso-xcount ds-mono">{list.length} posts{nFilters ? ` · ${nFilters} ${nFilters === 1 ? "filter" : "filters"} on` : ""}</p>
      <Sheet open={sheet} onOpenChange={setSheet} title="Filters" description={`${list.length} posts`} snapPoints={[0.9]}>
        <div className="iso-filtersheet">
          {[["Tool", toolOptions, tool, setTool], ["Rating", RATINGS, rating, setRating], ["Time", TIMES, time, setTime], ["Type", KINDS, kind, setKind]].map(([label, opts, val, setter]) => (
            <section key={label}><h3>{label}</h3><PickerList options={opts} value={val} onChange={set(setter)} /></section>
          ))}
          <DsButton variant="primary" onClick={() => setSheet(false)}>Show {list.length} posts</DsButton>
        </div>
      </Sheet>
      <div ref={results} className="iso-results">
      {list.length === 0 ? (
        <EmptyState title="Nothing matches" text="Try a wider time range or fewer filters." action={<DsButton variant="secondary" onClick={() => anchor(() => { setTool("any"); setRating(0); setTime("all"); setKind("all"); setChip("all"); })}>Reset</DsButton>} />
      ) : (
        <>
          <SwapGrid gridKey={`${chip}|${tool}|${rating}|${time}|${kind}|${q}`} className="iso-grid" items={list.slice(0, limit)} getKey={(p) => p.id} render={(p) => <PostCard post={p} />} />
          {limit < list.length && <div className="iso-more"><DsButton variant="secondary" onClick={() => setLimit((n) => n + 24)}>Show more</DsButton></div>}
        </>
      )}
      </div>
    </div>
  );
}
