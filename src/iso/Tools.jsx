import React, { useEffect, useMemo, useRef, useState } from "react";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";
import {
  ArrowRight, ArrowUp, ChevronDown, ChevronRight, Clapperboard, CloudMoon, DoorOpen, Eraser, Film, House, Image as ImageIcon, Images, Layers, LayoutGrid,
  ListOrdered, Music, Palette, Play, Plus, Route, Sofa, Sun, Tag, Trees, Video,
  Sparkles, // the only Sparkles in the app, per DESIGN.md: small and grey in the Ask ISO Room field
} from "lucide-react";
import { DsButton, DsTabs, DsTabsList, DsTabsTrigger, Icon, Loader, Segmented, Sheet, ToolGlyph } from "@/shared/design";
import { Suggestions, Suggestion } from "@/shared/design/ai";
import { TYPES, TYPE_BY_ID, editHref, findTool, oneLiner, toolHref, toolStats, tools } from "./data";
import { cn } from "@/shared/utils/cn";
import { matchIntent } from "./intent";
import { ALL_LABEL, CATEGORIES, catsOf, featuredFor, inCat, inputModeOf, metaLine, tagsOf } from "./categories";
import { Avatar, Rating } from "./ui";
import { FitImg } from "./media";
import { diptychOf } from "./boards";
import { AnimatePresence, motion } from "framer-motion";
import { scrollUnder, useScrollAnchor, useStuck } from "./motion";

// The tool creator on one line, then "★ 4.6 · 1,204 uses · 5 credits".
export function CreatorMeta({ tool, className }) {
  const st = toolStats(tool);
  return (
    <span className={cn("iso-cmeta", className)}>
      <a href={`#/${tool.creatorHandle}`} className="iso-cmeta__who" aria-label={`${tool.creatorHandle}, tool creator, open profile`}><Avatar name={tool.creator} handle={tool.creatorHandle} size={24} /><span>{tool.creatorHandle}</span></a>
      <span className="iso-cmeta__stats ds-mono">
        <Rating value={tool.rating} />
        <span className="iso-cmeta__sep" aria-hidden="true">·</span>
        <span>{st.usedIn.toLocaleString("en-US")} uses</span>
        <span className="iso-cmeta__sep" aria-hidden="true">·</span>
        <span>{tool.cost} {tool.cost === 1 ? "credit" : "credits"}</span>
      </span>
    </span>
  );
}

// What the photographer brings, from the tool's input spec.
export function bringOf(t) {
  // Video presets lead with the starter's input mode ("Just End Frame", "Photo to Video").
  const mode = inputModeOf(t);
  if (mode) return [{ icon: Film, label: mode }, ...bringBase(t).filter((b) => !/clip|photo$/i.test(b.label) || b.label === "Music")].slice(0, 3);
  return bringBase(t);
}
function bringBase(t) {
  if (t.collection) {
    const n = Math.max(4, Math.min(12, t.collectionExamples.length || 8));
    return [{ icon: Images, label: `${n}+ photos` }];
  }
  const photos = t.inputs.filter((i) => i.kind === "photo").length;
  const clips = t.inputs.filter((i) => i.kind === "video").length;
  const audio = t.inputs.some((i) => i.kind === "audio");
  const out = [];
  if (photos > 1) out.push({ icon: ListOrdered, label: `${photos} photos in order` });
  if (clips) out.push({ icon: Video, label: `${clips} ${clips === 1 ? "clip" : "clips"}` });
  if (audio) out.push({ icon: Music, label: "Music" });
  if (photos === 1) {
    const i = t.inputs.find((x) => x.kind === "photo");
    const hay = `${i.name} ${i.description} ${t.summary} ${oneLiner(t)}`.toLowerCase();
    if (/bracket|raw/.test(hay)) out.push({ icon: Layers, label: "RAW brackets" });
    if (/vacant|empty/.test(hay)) out.push({ icon: DoorOpen, label: "Vacant room" });
    else if (/finished/.test(hay)) out.push({ icon: ImageIcon, label: "Finished photo" });
    else if (/exterior|lawn|grass|sky|twilight|front of/.test(hay) && !out.length) out.push({ icon: House, label: "Exterior photo" });
    if (t.type.startsWith("video")) { if (!out.length) out.push({ icon: ImageIcon, label: "1 photo" }); }
    else if (!out.length || /jpe?g/.test(hay)) out.push({ icon: ImageIcon, label: "1 JPEG" });
  }
  return out.slice(0, 3);
}
const TIME = { "photo-models": "~10s", "photo-presets": "~20s", "video-presets": "~2 min", "video-templates": "~3 min" };
const clock = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}`;

// Input and output of the same example. Video tools show their ordered inputs and the clip.
function specMedia(t) {
  if (t.type.startsWith("video")) {
    const ins = (t.collection ? t.collectionExamples.map((x) => x.src) : t.inputs.map((i) => i.example)).filter(Boolean);
    return { video: true, ins: ins.slice(0, 5), total: t.collection ? t.collectionExamples.length : ins.length, poster: t.poster, clip: t.video, duration: t.duration };
  }
  const d = diptychOf(t);
  if (d && !d.video) return { before: d.before, after: d.src };
  return { after: t.after || t.poster };
}

function Thumb({ src, label, children, className, empty = ImageIcon }) {
  return (
    <span className={cn("iso-spec__th iso-fithost", className)}>
      {src ? <FitImg src={src} alt="" frame={1} /> : <span className="iso-spec__none" aria-hidden="true"><Icon icon={empty} size={18} /></span>}
      {children}
      {label && <span className="iso-spec__tl ds-mono">{label}</span>}
    </span>
  );
}

export function Diptych({ t, hover }) {
  const m = specMedia(t);
  if (m.video) {
    return (
      <span className="iso-spec__dip" aria-hidden="true">
        <span className="iso-spec__fan" style={{ "--n": m.ins.length }}>
          {m.ins.map((src, i) => (
            <span key={i} className="iso-spec__fanth iso-fithost" style={{ "--i": i }}><FitImg src={src} alt="" frame={1} /><span className="iso-spec__fann ds-mono">{i + 1}</span></span>
          ))}
          <span className="iso-spec__tl ds-mono">In{m.total > 1 ? ` ×${m.total}` : ""}</span>
        </span>
        <Icon icon={ChevronRight} size={16} className="iso-spec__arrow" />
        <Thumb src={m.poster} label="Out">
          {hover && m.clip && <video className="iso-spec__clip" src={m.clip} muted autoPlay loop playsInline />}
          <span className="iso-spec__play ds-mono"><Icon icon={Play} size={12} />{m.duration ? clock(m.duration) : "Clip"}</span>
        </Thumb>
      </span>
    );
  }
  return (
    <span className="iso-spec__dip" aria-hidden="true">
      <Thumb src={m.before} label="In" empty={bringOf(t)[0]?.icon} />
      <Icon icon={ChevronRight} size={16} className="iso-spec__arrow" />
      {/* Small in→out pairs have no hover split (Harold). The In thumb already shows the before. */}
      <Thumb src={m.after} label="Out" />
    </span>
  );
}

// The spec card: in and out, what it does, what you bring, and the numbers. The whole card opens the
// Tool page. "Use tool" opens the editor.
export function ToolCard({ tool, from }) {
  const [hover, setHover] = useState(false);
  const st = toolStats(tool);
  const bring = bringOf(tool);
  return (
    <article className="iso-spec" onPointerEnter={(e) => e.pointerType === "mouse" && setHover(true)} onPointerLeave={() => setHover(false)}>
      <Diptych t={tool} hover={hover} />
      <div className="iso-spec__head">
        <h3 className="iso-spec__name"><a className="iso-spec__link" href={toolHref(tool, from)}>{tool.name}</a></h3>
        <span className="iso-spec__type"><ToolGlyph type={tool.type} size={14} />{TYPE_BY_ID[tool.type].single}</span>
        <p className="iso-spec__line" title={oneLiner(tool)}>{oneLiner(tool)}</p>
      </div>
      <ul className="iso-spec__bring" aria-label="You bring">
        {bring.map((b) => <li key={b.label}><Icon icon={b.icon} size={14} />{b.label}</li>)}
      </ul>
      <footer className="iso-spec__foot">
        <span className="iso-spec__stats ds-mono">{tool.ratingCount ? <Rating value={tool.rating} /> : <span className="iso-spec__new">New</span>} · {st.usedIn.toLocaleString("en-US")} uses · {tool.cost} cr · {TIME[tool.type]}</span>
        <a className="iso-spec__by" href={`#/${tool.creatorHandle}`} title={tool.creatorHandle} aria-label={`Tool creator ${tool.creatorHandle}`}><Avatar name={tool.creator} handle={tool.creatorHandle} size={24} /></a>
        <a className="iso-spec__use" href={editHref(tool, from)} aria-label={`Use ${tool.name}`}>Use tool<Icon icon={ChevronRight} size={14} /></a>
      </footer>
    </article>
  );
}

// Common workflows: the order a listing usually goes through. Each step opens its tool.
const FLOWS = [
  { title: "Twilight listing", steps: ["model-iris", "model-twilight-golden", "clip-five-shot-sunlit-architecture-montage"] },
  { title: "Vacant listing", steps: ["model-de-clutter", "model-staging", "film-smooth-living"] },
  { title: "Curb appeal", steps: ["model-grass", "model-autoremove", "preset-golden-edge"] },
];
const flowList = () => FLOWS.map((f) => ({ ...f, tools: f.steps.map((id) => findTool(id)).filter(Boolean) })).filter((f) => f.tools.length > 1);
function Workflows({ inSheet }) {
  const flows = flowList();
  return (
    <section className={cn("iso-flows", inSheet && "iso-flows--sheet")} aria-labelledby={inSheet ? undefined : "iso-flows-h"} aria-label={inSheet ? "Common workflows" : undefined}>
      {!inSheet && <h2 id="iso-flows-h" className="iso-flows__h">Common workflows</h2>}
      <ol className="iso-flows__list">
        {flows.map((f) => (
          <li key={f.title} className="iso-flow">
            <div className="iso-flow__title">
              <span className="iso-flow__t"><span>{f.title}</span><small>{f.tools.length} steps</small></span>
              <span className="ds-mono">{f.tools.reduce((a, t) => a + t.cost, 0)} credits</span>
            </div>
            {/* Equal tiles: 1fr per step with a fixed 16px gutter for each arrow. */}
            <ol className="iso-flow__steps" aria-label={`${f.title}, in order`} style={{ "--cols": f.tools.map(() => "minmax(0, 1fr)").join(" 16px ") }}>
              {f.tools.map((t, i) => (
                <React.Fragment key={t.id}>
                  {i > 0 && <li className="iso-flow__arrow" aria-hidden="true"><Icon icon={ChevronRight} size={16} className="iso-flow__chev" /><Icon icon={ChevronDown} size={16} className="iso-flow__chevdown" /></li>}
                  <li className="iso-flow__cell">
                    <a className="iso-flow__step" href={toolHref(t)} title={t.name}>
                      <span className="iso-flow__ic"><ToolGlyph type={t.type} size={16} /></span>
                      <span className="iso-flow__txt"><span className="iso-flow__name">{t.name}</span><span className="iso-flow__cr ds-mono">{t.cost} cr</span></span>
                    </a>
                  </li>
                </React.Fragment>
              ))}
            </ol>
          </li>
        ))}
      </ol>
    </section>
  );
}

// Under 1200px the workflows collapse to one slim row under the categories; it opens a bottom sheet.
function WorkflowsRow() {
  const [open, setOpen] = useState(false);
  const n = flowList().length;
  return (
    <>
      <button type="button" className="iso-flowsrow" aria-haspopup="dialog" onClick={() => setOpen(true)}>
        <Icon icon={Route} size={18} /><span>Common workflows <span className="ds-mono">({n})</span></span><Icon icon={ChevronRight} size={16} className="iso-flowsrow__chev" />
      </button>
      <Sheet open={open} onOpenChange={setOpen} title="Common workflows" description="The order a listing usually goes through. Each step opens its tool." fit>
        <Workflows inSheet />
      </Sheet>
    </>
  );
}

// Ask matches tools of every type; the grid shows one type, so the other types get a link each.
function AlsoIn({ words, type }) {
  const other = TYPES.filter((t) => t.id !== type).map((t) => ({ t, n: tools.filter((x) => x.type === t.id && words.some((w) => `${x.name} ${x.summary} ${tagsOf(x).join(" ")}`.toLowerCase().includes(w))).length })).filter((x) => x.n);
  if (!other.length) return null;
  return <p className="iso-sub iso-bench__also">Also matches in {other.map(({ t, n }, i) => <React.Fragment key={t.id}>{i > 0 && ", "}<a className="iso-link" href={`#/tools/${t.id}`}>{t.label} <span className="ds-mono">{n}</span></a></React.Fragment>)}</p>;
}

// A job with one or two tools gets a quiet helper: the workflow that uses it, or related tools.
function MoreFor({ cat, type, shown }) {
  const ids = new Set(shown.map((t) => t.id));
  const flow = FLOWS.map((f) => ({ ...f, tools: f.steps.map((id) => findTool(id)).filter(Boolean) })).find((f) => f.tools.some((t) => ids.has(t.id)) && f.tools.length > 1);
  // Related: same type, sharing a starter category with what is shown, then the most used.
  const shownCats = new Set(shown.flatMap((t) => catsOf(t).map((c) => c.id)));
  const pool = tools.filter((t) => !ids.has(t.id) && t.type === type);
  const related = pool.filter((t) => catsOf(t).some((c) => shownCats.has(c.id) && c.id !== cat.id)).sort((a, b) => b.rating - a.rating);
  const extra = [...related, ...pool.sort((a, b) => toolStats(b).usedIn - toolStats(a).usedIn)].filter((t, i, a) => a.indexOf(t) === i).slice(0, 3);
  return (
    <section className="iso-morefor" aria-labelledby="iso-morefor-h">
      <h2 id="iso-morefor-h" className="iso-morefor__h">More for {cat.label}</h2>
      {flow && (
        <p className="iso-morefor__flow"><span>{flow.title}:</span>{flow.tools.map((t, i) => <React.Fragment key={t.id}>{i > 0 && <Icon icon={ArrowRight} size={14} className="iso-flow__arrow" />}<a className="iso-link" href={toolHref(t)}>{t.name}</a></React.Fragment>)}</p>
      )}
      <div className="iso-specgrid">{extra.map((t) => <ToolCard key={t.id} tool={t} />)}</div>
    </section>
  );
}

// Example looks shown in the popover before anything is asked.
const EXAMPLES = ["Twilight with a lit pool", "Stage an empty loft", "Sunset that follows the sun"];

// A slim search-style Ask ISO Room field for the header. 44px, hairline border, grey icon, ghost send.
// Results (the reasoning line and 3 tool chips) open in a popover under the field, so the page does not move.
// Matching is simulated and runs locally.
function AskField({ onWords }) {
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const [reply, setReply] = useState(null);
  const [open, setOpen] = useState(false);
  const wrap = useRef(null);
  const input = useRef(null);
  const ask = async (text) => {
    if (!text.trim() || busy) return;
    setQ(text);
    setBusy(true);
    setOpen(true);
    await new Promise((r) => setTimeout(r, 500));
    const m = matchIntent(text);
    setReply({ ...m, text: text.trim() });
    onWords(m.picks.length ? m.words : null);
    setBusy(false);
  };
  const clear = () => { setQ(""); setReply(null); onWords(null); input.current?.focus(); };
  useEffect(() => {
    if (!open) return;
    const down = (e) => { if (!wrap.current?.contains(e.target)) setOpen(false); };
    const key = (e) => { if (e.key === "Escape") { setOpen(false); input.current?.blur(); } };
    document.addEventListener("pointerdown", down);
    document.addEventListener("keydown", key);
    return () => { document.removeEventListener("pointerdown", down); document.removeEventListener("keydown", key); };
  }, [open]);
  return (
    <div ref={wrap} className="iso-askfield">
      <form className="iso-askfield__box" role="search" aria-label="Ask ISO Room" onSubmit={(e) => { e.preventDefault(); ask(q); }}>
        <Icon icon={Sparkles} size={16} className="iso-askfield__icon" />
        <input ref={input} type="search" value={q} onChange={(e) => setQ(e.target.value)} onFocus={() => setOpen(true)}
          placeholder="Describe a look, like twilight with a lit pool" aria-label="Ask ISO Room. Describe a look." autoComplete="off"
          aria-expanded={open} aria-controls="iso-askpop" />
        <button type="submit" className="iso-askfield__send iso-abs" aria-label="Ask" disabled={busy || !q.trim()}>
          {busy ? <Loader size={16} /> : <Icon icon={ArrowUp} size={18} />}
        </button>
      </form>
      <AnimatePresence>
        {open && (
          <motion.div id="iso-askpop" className="iso-askpop ds-glass" role="dialog" aria-label="Ask ISO Room results" aria-live="polite"
            initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.15, ease: "easeOut" }}>
            {busy ? <p className="iso-askpop__why">Matching looks…</p> : reply ? (
              <>
                <div className="iso-askpop__head"><p className="iso-askpop__why">{reply.reason}</p><button type="button" className="iso-textbtn" onClick={clear}>Clear</button></div>
                {reply.picks.length > 0 && (
                  <Suggestions>
                    {reply.picks.map((t) => <Suggestion key={t.id} suggestion={t.name} href={toolHref(t)}><ToolGlyph type={t.type} />{t.name}</Suggestion>)}
                  </Suggestions>
                )}
              </>
            ) : (
              <>
                <p className="iso-askpop__why">Describe the result you want. ISO Room matches it to tools.</p>
                <Suggestions>{EXAMPLES.map((x) => <Suggestion key={x} suggestion={x} onClick={() => ask(x)}>{x}</Suggestion>)}</Suggestions>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const minCost = Math.min(...tools.map((t) => t.cost).filter((c) => c > 0));
const maxCost = Math.max(...tools.map((t) => t.cost));

export function ToolsPage({ route }) {
  // Starter categories per type, each with its "All …" entry. A tool can sit in more than one.
  // Address: #/tools/<type>?cat=<id> (also #/tools?type=<type>&cat=<id>).
  const type = route.type || (TYPE_BY_ID[route.query?.get("type")] ? route.query.get("type") : "photo-models");
  const [catId, setCatId] = useState(route.query?.get("cat") || null);
  useEffect(() => { setCatId(route.query?.get("cat") || null); }, [route.query?.toString(), type]);
  const [words, setWords] = useState(null);
  const inType = useMemo(() => tools.filter((t) => t.type === type), [type]);
  const cats = useMemo(() => CATEGORIES[type].map((c) => ({ ...c, n: inType.filter((t) => inCat(t, c)).length })).filter((c) => c.n > 0), [type, inType]);
  const cat = cats.find((c) => c.id === catId) || null;
  const list = useMemo(() => {
    const feat = featuredFor(type, cat);
    return inType.filter((t) => {
      if (cat && !inCat(t, cat)) return false;
      if (words) { const hay = `${t.name} ${t.summary} ${tagsOf(t).join(" ")}`.toLowerCase(); if (!words.some((w) => hay.includes(w))) return false; }
      return true;
    }).sort((a, b) => (b.id === feat) - (a.id === feat) || b.rating - a.rating);
  }, [inType, cat, words, type]);
  const sections = [{ id: cat?.id || "all", label: cat?.label || ALL_LABEL[type], tools: list }].filter((sct) => sct.tools.length);
  const rowRef = useRef(null);
  const anchor = useScrollAnchor(rowRef);
  const jobsRef = useRef(null);
  const jobsSentinel = useRef(null);
  const mainRef = useRef(null);
  const stuck = useStuck(jobsSentinel, jobsRef);
  const wide = useMediaQuery("(min-width: 1200px)");
  const phone = useMediaQuery("(max-width: 599px)");
  // On phones the picked category's results always come into view under the sticky chips.
  const pickJob = (id) => (stuck || phone ? (fn) => { fn(); scrollUnder(jobsRef.current, mainRef.current); } : anchor)(() => {
    setCatId(id);
    history.replaceState(history.state, "", `#/tools/${type}${id ? `?cat=${id}` : ""}`);
    // Keep the picked chip in view when the categories are a horizontal scroller.
    requestAnimationFrame(() => {
      const nav = jobsRef.current, on = nav?.querySelector(".iso-job[data-on]");
      if (nav && on && nav.scrollWidth > nav.clientWidth) nav.scrollTo({ left: on.offsetLeft - 16, behavior: "auto" });
    });
  });
  const activeJob = cat?.id || null;
  const typeOptions = TYPES.map((t) => ({ value: t.id, label: <span className="iso-tabtrig"><ToolGlyph type={t.id} size={16} />{t.label}<span className="ds-mono iso-tabtrig__n">{tools.filter((x) => x.type === t.id).length}</span></span> }));
  const rail = [{ id: null, label: ALL_LABEL[type], icon: LayoutGrid, n: inType.length }, ...cats.map((c) => ({ id: c.id, label: c.label, icon: null, n: c.n }))];
  return (
    <div className="iso-page iso-page--wide iso-toolspage">
      <div className="iso-toolshead">
        <header className="iso-pagehead">
          <h1 className="iso-h1">Tools</h1>
          <p className="iso-tools__stat ds-mono">{tools.length} tools · {TYPES.length} types · {minCost} to {maxCost} credits</p>
        </header>
        <div className="iso-toolshead__acts">
          <AskField onWords={setWords} />
          <DsButton variant="secondary" as="a" href="#/create-tool" className="iso-toolshead__create"><Icon icon={Plus} size={18} />Create a tool</DsButton>
        </div>
      </div>
      <div className="iso-bench">
        <div ref={rowRef} className="iso-bench__types">
          <DsTabs slideId="tools-type" value={type} onValueChange={(v) => anchor(() => { setCatId(null); setWords(null); location.hash = `#/tools/${v}`; })}>
            <DsTabsList aria-label="Tool type" className="iso-bench__tabs">{typeOptions.map((o) => <DsTabsTrigger key={o.value} value={o.value}>{o.label}</DsTabsTrigger>)}</DsTabsList>
          </DsTabs>
        </div>
        {wide && <Workflows />}
        <div className="iso-bench__body">
          <div ref={jobsSentinel} className="iso-sticky__sentinel iso-jobs__sentinel" aria-hidden="true" />
          <nav ref={jobsRef} className="iso-jobs" aria-label="Categories" data-stuck={stuck || undefined}>
            <ul>
              {rail.map((j) => (
                <li key={j.id || "all"}>
                  <button type="button" className="iso-job" aria-pressed={activeJob === j.id} data-on={activeJob === j.id || undefined} onClick={() => pickJob(j.id)}>
                    {j.icon ? <Icon icon={j.icon} size={18} /> : <span aria-hidden="true" />}<span className="iso-job__label">{j.label}</span><span className="iso-job__n ds-mono">{j.n}</span>
                  </button>
                </li>
              ))}
            </ul>
          </nav>
          {!wide && <WorkflowsRow />}
          <div ref={mainRef} className="iso-bench__main">
            {words && <p className="iso-sub iso-bench__note">Showing tools that match your description. <button type="button" className="iso-textbtn" onClick={() => setWords(null)}>Clear</button></p>}
            {words && <AlsoIn words={words} type={type} />}
            {sections.map((sct) => (
              <section key={sct.id} className="iso-jobsec" aria-labelledby={`iso-job-${sct.id}`}>
                <h2 id={`iso-job-${sct.id}`} className="iso-jobsec__h">{sct.label}<span className="ds-mono">· {sct.tools.length} {sct.tools.length === 1 ? "tool" : "tools"}</span></h2>
                <div className="iso-specgrid">{sct.tools.map((t) => <ToolCard key={t.id} tool={t} />)}</div>
              </section>
            ))}
            {cat && !words && list.length > 0 && list.length <= 2 && <MoreFor cat={cat} type={type} shown={list} />}
            {list.length === 0 && <p className="iso-sub">No tools match. <button type="button" className="iso-textbtn" onClick={() => { setWords(null); pickJob(null); }}>Clear the filters</button> to see all {inType.length}.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
