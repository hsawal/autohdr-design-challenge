import { ToolLogo } from "./toolLogos";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { FitImg } from "./media";
import { ArrowLeft, Camera, Check, CircleCheck, Coins, Film, Images, Layers, Repeat2, Send, ThumbsUp, X } from "lucide-react";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";
import { cn } from "@/shared/utils/cn";
import {
  DsButton, Chip, DropZone, GenerateButton, GenerationLoading, Icon, MentionField, Sheet, StepSlider, ToolGlyph, TypedInput, UploadSlot, useToast, useToolPrefill,
} from "@/shared/design";
import { Task, TaskContent, TaskItem, TaskTrigger, Reasoning, ReasoningContent, ReasoningTrigger, ResultActions, useSimulatedSteps } from "@/shared/design/ai";
import { CLOCK, ME, TYPE_BY_ID, ago, compact, downloadFile, editHref, shareUrl, toolHref, findTool, handleOf, hash, madeWithFor, madeWithHref, oneLiner, pickShoots, postsForTool, toolStats } from "./data";
import { ratingDist, toolReviews } from "./mockEngagement";
import { catsOf, inputModeOf, metaLine } from "./categories";
import { shortHint } from "./toolParams";
import { actions, useStore } from "./store";
import { usePosts } from "./posts";
import { Avatar, Stars, pad2 } from "./ui";
import { CompareSlider, VideoResult } from "./media";
import { EmptyState, PostCard, ViewAllLink } from "./Cards";

// What the creator asked for, turned into a short "won't work" hint.
export function wontWork(desc = "", name = "") {
  const d = `${desc} ${name}`.toLowerCase();
  if (/window/.test(d)) return "A room with no window, or no sky outside, will not work.";
  if (/exterior|sky|distant/.test(d)) return "An interior shot, or a photo with the sky cropped out, will not work.";
  if (/pool|water/.test(d)) return "A pool cut off at the edge of the frame will not work.";
  if (/kitchen|bath|bedroom|room/.test(d)) return "A tight corner or a very dark room will not work.";
  return "Blurry or very dark photos will not work.";
}
const shotTypes = (desc = "") =>
  desc.replace(/^(include|choose|use|pick|add)\s+/i, "").split(/,\s*|\s+and\s+/).map((s) => s.replace(/\bfor the .*$/i, "").replace(/\.$/, "").trim()).filter((s) => s.length > 3).slice(0, 5).map((s) => s[0].toUpperCase() + s.slice(1));

// Extra inputs the creator can ask for besides photos: text, address, link, number, choice, toggle, audio.
export function settingsFor(t) {
  const out = [];
  const hay = `${t.id} ${t.summary}`.toLowerCase();
  if (t.type === "video-templates") {
    out.push({ key: "pace", kind: "step", label: "Pace", stops: [{ value: "slow", label: "Slow" }, { value: "mid", label: "Mid" }, { value: "fast", label: "Fast" }], def: "mid" });
    out.push({ key: "music", kind: "audio", label: "Music", def: false });
  } else if (t.type === "video-presets") {
    out.push({ key: "strength", kind: "step", label: "Motion", stops: [{ value: "low", label: "Low" }, { value: "mid", label: "Mid" }, { value: "high", label: "High" }], def: "mid" });
    out.push({ key: "notes", kind: "mention", label: "Notes", def: [] });
  } else if (t.type === "photo-presets") {
    out.push({ key: "strength", kind: "step", label: "Strength", stops: [{ value: "low", label: "Low" }, { value: "mid", label: "Mid" }, { value: "high", label: "High" }], def: "mid" });
    if (/sky|cloud|twilight|rain/.test(hay)) out.push({ key: "sky", kind: "choice", label: "Sky", options: ["Keep", "Clear", "Dramatic"], def: "Keep" });
  } else {
    if (/bracket|expos|merge/.test(hay)) out.push({ key: "brackets", kind: "number", label: "Exposures", min: 1, max: 7, def: 3 });
    else out.push({ key: "merge", kind: "toggle", label: "Match windows to the room", def: true });
  }
  if (/staging|furnish/.test(hay)) out.push({ key: "catalog", kind: "link", label: "Furniture catalog link", placeholder: "https://", def: "" });
  if (/sun|shadow|sunset|path/.test(hay) && t.type !== "photo-models") out.push({ key: "address", kind: "address", label: "Property address", placeholder: "Street, city", def: "" });
  return out;
}

function SettingsPanel({ tool, values, setValues, slots, mentionRef }) {
  const defs = useMemo(() => settingsFor(tool), [tool]);
  if (!defs.length) return null;
  const set = (k) => (v) => setValues((s) => ({ ...s, [k]: v }));
  return (
    <section className="iso-tool__sec" aria-label="Settings">
      <h2 className="iso-h3">Settings</h2>
      <div className="iso-settings-grid">
        {defs.map((d, n) => {
          const v = values[d.key] ?? d.def;
          if (d.kind === "step") return <StepSlider key={d.key} index={n + 1} label={d.label} stops={d.stops} value={v} onChange={set(d.key)} />;
          if (d.kind === "mention") return <MentionField key={d.key} ref={mentionRef} index={n + 1} label={d.label} slots={slots} placeholder="Describe the move. Type @ to add a photo." onChange={set(d.key)} />;
          if (d.kind === "choice") return <TypedInput key={d.key} kind="choice" index={n + 1} label={d.label} value={v} onChange={set(d.key)} options={d.options.map((o) => ({ value: o, label: o }))} />;
          if (d.kind === "audio") return <TypedInput key={d.key} kind="audio" index={n + 1} label={d.label} value={Boolean(v)} onChange={set(d.key)} audio={{ name: tool.name, duration: Math.round(tool.duration || 20) }} />;
          return <TypedInput key={d.key} kind={d.kind} index={n + 1} label={d.label} value={v} onChange={set(d.key)} placeholder={d.placeholder} min={d.min} max={d.max} />;
        })}
      </div>
    </section>
  );
}

// Recent results: real posts that used this tool, newest first.
function RecentResults({ tool }) {
  const posts = usePosts();
  const list = useMemo(() => posts.filter((p) => p.toolIds.includes(tool.id) && !p.synthetic).slice(0, 8), [posts, tool.id]);
  return (
    <section className="iso-tool__sec iso-tool__sec--wide" aria-labelledby="iso-recent-h">
      <div className="iso-sechead">
        <h2 id="iso-recent-h" className="iso-h3">Recent results</h2>
        <ViewAllLink n={toolStats(tool).usedIn} tool={tool} />
      </div>
      {list.length === 0
        ? <p className="iso-sub">No posts with {tool.name} yet. Use it and post the result to be the first.</p>
        : <div className="iso-grid">
            {list.map((p) => <PostCard key={p.id} post={p} />)}
            {list.length < 5 && <div className="iso-cell--fill" data-n={list.length} style={{ "--n": list.length }}>
              <EmptyState title="Your result could be next" text={`Use ${tool.name} and post the result to show up here.`} />
            </div>}
          </div>}
    </section>
  );
}

// Reviews: the average, how the ratings split across 5 to 1 stars, and 3 to 6 written reviews from real
// people (never the tool creator), most helpful first. "Helpful" is simulated and only counts in this tab.
function Helpful({ n }) {
  const [on, setOn] = useState(false);
  return (
    <button type="button" className="iso-helpful" aria-pressed={on} onClick={() => setOn((v) => !v)}>
      <Icon icon={ThumbsUp} size={14} />Helpful{n + (on ? 1 : 0) > 0 && <><span aria-hidden="true">·</span><span className="ds-mono">{n + (on ? 1 : 0)}</span></>}
    </button>
  );
}
export function RatingBars({ dist, className }) {
  const total = Math.max(1, dist.reduce((a, b) => a + b, 0));
  return (
    <ul className={cn("iso-rbars", className)} aria-label="Ratings by stars">
      {dist.map((c, i) => (
        <li key={i} aria-label={`${5 - i} stars: ${c.toLocaleString("en-US")}`}>
          <span className="iso-rbars__k ds-mono" aria-hidden="true">{5 - i}</span>
          <span className="iso-rbars__track" aria-hidden="true"><i style={{ width: `${Math.max(c ? 2 : 0, (c / total) * 100)}%` }} /></span>
          <span className="iso-rbars__n ds-mono" aria-hidden="true">{c.toLocaleString("en-US")}</span>
        </li>
      ))}
    </ul>
  );
}
// The tool creator can answer a review once. Replies stay in isoroom.v1.
function CreatorReply({ tool, review }) {
  const reply = useStore((s) => s.reviewReplies?.[review.id]);
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const toast = useToast();
  const mine = ME.handle === tool.creatorHandle;
  if (reply) return <p className="iso-reviews__reply"><Avatar name={tool.creator} handle={tool.creatorHandle} size={20} /><span><b>{tool.creatorHandle}</b> · Tool creator<br />{reply}</span></p>;
  if (!mine) return null;
  if (!open) return <button type="button" className="iso-textbtn iso-reviews__replybtn" onClick={() => setOpen(true)}>Reply</button>;
  return (
    <form className="iso-reviews__replyform" onSubmit={(e) => { e.preventDefault(); if (!text.trim()) return; actions.replyReview(review.id, text.trim()); toast("Reply posted"); }}>
      <textarea rows={2} value={text} onChange={(e) => setText(e.target.value.slice(0, 280))} aria-label={`Reply to ${review.by}`} placeholder={`Thank ${review.by} or answer their question`} autoFocus />
      <div className="iso-reviews__replyacts"><DsButton variant="ghost" onClick={() => setOpen(false)}>Cancel</DsButton><DsButton type="submit" variant="secondary" disabled={!text.trim()}>Post reply</DsButton></div>
    </form>
  );
}
function Reviews({ tool, focus }) {
  const reviews = useMemo(() => toolReviews(tool, CLOCK), [tool]);
  const dist = useMemo(() => ratingDist(tool), [tool]);
  const ref = useRef(null);
  // The Leaderboard's quoted review opens the Tool page here.
  useEffect(() => {
    if (!focus) return;
    const id = setTimeout(() => ref.current?.scrollIntoView({ block: "start", behavior: "auto" }), 60);
    return () => clearTimeout(id);
  }, [focus, tool.id]);
  return (
    <section className="iso-reviews iso-anchor" id="reviews" ref={ref} aria-labelledby="iso-reviews-h">
      <h2 id="iso-reviews-h" className="iso-h3">Reviews</h2>
      {!tool.ratingCount ? <p className="iso-sub">No reviews yet. Reviews show up here after photographers use {tool.name}.</p> : <>
      <div className="iso-reviews__sum">
        <p className="iso-reviews__avg"><span className="ds-mono">{tool.rating.toFixed(1)}</span><Stars value={tool.rating} size={16} label="Average rating" /><span className="iso-reviews__count"><span className="ds-mono">{tool.ratingCount.toLocaleString("en-US")}</span> {tool.ratingCount === 1 ? "review" : "reviews"}</span></p>
        <RatingBars dist={dist} />
      </div>
      <h3 className="iso-reviews__sub">Most helpful</h3>
      <ul className="iso-reviews__list">
        {reviews.map((r) => (
          <li key={r.id}>
            <Avatar name={r.name} handle={r.by} size={32} />
            <div className="iso-reviews__body">
              <p className="iso-reviews__meta"><a href={`#/${r.by}`}>{r.name}</a><span className="iso-reviews__h">{r.by}</span><span className="ds-mono iso-reviews__t">{ago(r.t)}</span></p>
              <Stars value={r.stars} size={14} label="Rated" />
              <p className="iso-reviews__text">{r.text}</p>
              <Helpful n={r.helpful} />
              <CreatorReply tool={tool} review={r} />
            </div>
          </li>
        ))}
      </ul>
      </>}
    </section>
  );
}

export function ToolPage({ route }) {
  const tool = findTool(route.id);
  if (!tool) return <div className="iso-page"><h1 className="iso-h1">Tool not found</h1><p className="iso-sub">Try the tools page.</p><a className="ds-btn ds-btn--secondary ds-glass" href="#/tools">Browse tools</a></div>;
  return <ToolPageInner key={tool.id} tool={tool} route={route} />;
}

function ToolPageInner({ tool, route }) {
  const toast = useToast();
  const compact = useMediaQuery("(max-width: 599px)");
  const [addSlot, setAddSlot] = useState(null);
  const [showShoots, setShowShoots] = useState(false);
  const posts = usePosts();
  const credits = useStore((s) => s.credits);
  const postsRef = useRef(posts);
  postsRef.current = posts;
  const sample = tool.asset;

  const prefill = useToolPrefill({
    resolve: (id) => {
      const p = postsRef.current.find((x) => x.id === id);
      if (!p) return null;
      const item = p.items.find((i) => i.toolId === tool.id) || p.items[0];
      return { postId: p.id, toolId: tool.id, author: p.handle, inputs: item.inputs.map((i) => ({ src: i.src, alt: i.alt })), settings: { strength: ["low", "mid", "high"][hash(p.id) % 3], pace: ["slow", "mid", "fast"][hash(p.id) % 3] } };
    },
    resolveSample: () => ({ postId: null, toolId: tool.id, author: tool.creatorHandle, inputs: tool.inputs.map((i) => ({ src: i.example })), settings: {} }),
  });
  const snap = prefill.snapshot;
  const fromPost = prefill.from && prefill.status === "ready" ? postsRef.current.find((x) => x.id === prefill.from) : null;

  const slots = tool.inputs.filter((i) => i.kind !== "audio");
  const audioInputs = tool.inputs.filter((i) => i.kind === "audio");
  const collection = tool.collection;
  const minPhotos = Math.min(8, tool.collectionExamples.length || 8);
  const [files, setFiles] = useState([]); // slot index -> { src, focus }
  const [current, setCurrent] = useState(0);
  const [values, setValues] = useState({});
  const [variant, setVariant] = useState(0);
  const [activeInput, setActiveInput] = useState(-1);
  const [run, setRun] = useState("idle");
  const [result, setResult] = useState(null);
  const [fb, setFb] = useState(null);
  const video = useRef(null);
  const mention = useRef(null);

  // A photo picked on the Upload page carries over into the first slot.
  useEffect(() => {
    try {
      const pending = sessionStorage.getItem("isoroom.pending");
      if (pending && !collection && slots.length) { setFiles((f) => { const n = [...f]; n[0] = { src: pending, focus: { x: 0.5, y: 0.5 } }; return n; }); /* the editor takes it from here */ setCurrent(slots.length > 1 ? 1 : 0); }
    } catch { /* ignore */ }
  }, []);

  // Recreate: the post's settings fill the tool. Photos stay empty, the post's inputs show as ghosts.
  useEffect(() => { if (snap?.settings) setValues((v) => ({ ...snap.settings, ...v })); }, [snap]);

  const ghost = (i) => snap?.inputs?.[i]?.src || slots[i]?.example || (slots.length === 1 ? tool.before : undefined);
  const filled = collection ? files.filter(Boolean).length : slots.filter((_, i) => files[i]).length;
  const need = collection ? minPhotos : slots.length;
  const complete = filled >= need;
  const examples = collection ? tool.collectionExamples.map((e) => e.src) : slots.map((s) => s.example);

  const useSamples = () => {
    const take = collection ? examples.slice(0, Math.max(minPhotos, 10)) : examples;
    setFiles(take.map((src) => (src ? { src, focus: { x: 0.5, y: 0.5 } } : null)));
    toast(`${take.length} example photos added`);
  };
  const setAt = (i, v) => {
    setFiles((f) => { const n = [...f]; n[i] = v; return n; });
    const next = slots.findIndex((_, k) => k !== i && !files[k]);
    if (next >= 0) setCurrent(next);
  };

  // ----- generation -----
  const nShots = tool.timeline?.length || filled || 1;
  const steps = tool.type.startsWith("video")
    ? [`Reading ${filled || need} photos`, "Matching the light", `Rendering ${nShots} shots`, "Adding music"]
    : ["Reading your photo", "Matching the look", "Rendering the edit", "Finishing the details"];
  const sim = useSimulatedSteps(steps, { interval: 800 });
  const doneCount = sim.statuses.filter((s) => s === "done").length;
  const progress = sim.finished ? 1 : (doneCount + (sim.running ? 0.5 : 0)) / steps.length;
  const galleryCount = useStore((s) => s.gallery.length);

  const start = () => {
    if (!complete) return;
    if (!actions.spend(tool.cost)) { toast("Not enough credits", "error"); return; }
    setResult(null); setFb(null); setRun("running"); sim.run();
    if (prefill.from) actions.bumpRecreation(tool.id);
  };
  useEffect(() => {
    if (run === "running" && sim.finished) {
      const first = files.find(Boolean);
      const item = {
        id: "g-" + Date.now().toString(36), kind: tool.video ? "video" : "photo", toolId: tool.id,
        src: tool.after || tool.poster, video: tool.video, poster: tool.poster, before: first?.src || tool.before,
        inputs: files.filter(Boolean).map((f, i) => ({ src: f.src, alt: `Photo ${i + 1}`, index: i })), timeline: tool.timeline, duration: tool.duration,
        ratio: tool.ratio, alt: `${tool.name} result`, property: "My listing", title: `${tool.name} result`, createdAt: CLOCK - 60000 + Math.min(59, galleryCount) * 1000, status: "draft",
      };
      actions.addGallery([item]);
      setResult(item);
      setRun("done");
      toast("Saved to Your gallery");
    }
  }, [sim.finished]);

  const stats = toolStats(tool);
  const members = tool.members.length > 1 ? tool.members : [];
  const member = members[variant] || null;
  const labels = tool.inputs.map((i) => i.name);
  const isVideo = Boolean(tool.video);
  const resultBlock = run === "running" ? (
    <GenerationLoading input={files.find(Boolean)?.src || tool.before || tool.poster} result={tool.after || tool.poster} state={sim.finished ? "done" : "loading"} progress={progress} label="Generating" />
  ) : isVideo ? (
    <VideoResult ref={video} src={tool.video} poster={tool.poster} timeline={tool.timeline} duration={tool.duration} labels={labels} onActive={setActiveInput} />
  ) : (
    <CompareSlider before={member?.before || tool.before} after={member?.after || tool.after || tool.poster} alt={`${tool.name} before and after`} ratio={undefined} />
  );

  const seekInput = (i) => {
    const t = tool.inputs[i]?.timeRanges?.[0]?.startSeconds ?? tool.timeline?.find((s) => s.inputIndex === i)?.startSeconds;
    if (isVideo && run !== "running" && t != null) video.current?.seek(t);
  };
  const syncable = isVideo && tool.timeline && !collection;
  const mentionSlots = slots.map((s, i) => ({ id: `s${i}`, index: i + 1, label: s.name, thumb: files[i]?.src || s.example }));

  const shareTool = async () => { const url = shareUrl(toolHref(tool)); try { await navigator.clipboard.writeText(url); } catch { /* the toast still confirms */ } toast("Link to this tool copied"); };
  return (
    <div className="iso-tool">
      <div className="iso-tool__topbar">
        <a className="iso-iconbtn" href={`#/tools/${tool.type}`} aria-label={`Back to ${TYPE_BY_ID[tool.type].label}`}><Icon icon={ArrowLeft} /></a>
        <span className="iso-typelabel"><ToolGlyph type={tool.type} size={16} />{TYPE_BY_ID[tool.type].label}</span>
        <button type="button" className="iso-iconbtn iso-tool__sharebtn" aria-label="Share tool" onClick={shareTool}><Icon icon={Send} size={20} /></button>
      </div>

      <div className="iso-tool__grid">
        <div className="iso-tool__main">
          <div className="iso-tool__result">
            {resultBlock}
            {run === "done" && result && <span className="iso-result-tag ds-mono">Your result</span>}
          </div>
          {run === "done" && result && (
            <div className="iso-tool__after">
              <ResultActions feedback={fb} onFeedback={setFb}
                onRegenerate={() => start()} onShare={() => { location.hash = `#/publish?item=${result.id}`; }} onDownload={() => { if (downloadFile(result.video || result.src, `${tool.name} result`)) toast("Downloaded"); }} />
              <a className="iso-link" href="#/gallery"><Icon icon={CircleCheck} size={16} /> Saved to Your gallery as a draft</a>
            </div>
          )}
          {variantRow(members, variant, setVariant)}
          <header className="iso-tool__head">
            <ToolLogo tool={tool} size={96} className="iso-tool__logo" />
            <p className="iso-tool__meta"><ToolGlyph type={tool.type} size={16} />{metaLine(tool, TYPE_BY_ID[tool.type].single)}</p>
            <h1 className="iso-h1">{tool.name}</h1>
            {inputModeOf(tool) && <p className="iso-spec__bring iso-tool__mode" aria-label="You bring"><span><Icon icon={Film} size={14} />{inputModeOf(tool)}</span></p>}
            <p className="iso-tool__line">{oneLiner(tool)}</p>
            {tool.summary && <p className="iso-sub">{tool.summary}</p>}
            {tool.type === "video-templates" && tool.categories.length > 0 && (
              <p className="iso-built"><span>Built for</span>{catsOf(tool).map((c) => <a key={c.id} className="iso-built__cat" href={`#/tools/${tool.type}?cat=${c.id}`}><Chip kind="nudge">{c.label}</Chip></a>)}</p>
            )}
          </header>
          <div className="iso-credit">
            <a className="iso-credit__who iso-cmeta__who" href={`#/${tool.creatorHandle}`}><Avatar name={tool.creator} handle={tool.creatorHandle} size={36} /><span><b>{tool.creatorHandle}</b><small>Tool creator</small></span></a>
            <div className="iso-credit__stats ds-mono">
              {tool.ratingCount ? <span><Stars value={tool.rating} size={16} /> {tool.rating.toFixed(1)} <span className="iso-credit__n">({tool.ratingCount.toLocaleString("en-US")})</span></span> : <span>New tool</span>}
              <span>{stats.usedIn.toLocaleString("en-US")} uses</span>
              <span>{stats.recreated.toLocaleString("en-US")} recreations</span>
              <span>Used {stats.usesToday} {stats.usesToday === 1 ? "time" : "times"} today</span>
            </div>
            <a className="iso-link" href={madeWithHref(tool)}>View examples</a>
            <button type="button" className="iso-textbtn iso-credit__share" onClick={shareTool}><Icon icon={Send} size={16} />Share tool</button>
          </div>
          <Reviews tool={tool} focus={route.query?.get("at") === "reviews"} />
        </div>

        <aside className="iso-tool__side" aria-label="Use this tool">
          {fromPost && (
            <div className="iso-recbanner">
              <Repeat2 size={18} aria-hidden="true" />
              <span>Recreating <a href={`#/${fromPost.handle}`}>{fromPost.handle}</a>'s post. The editor fills in its settings.</span>
              <button type="button" className="iso-iconbtn" aria-label="Clear recreate" onClick={() => { prefill.clear(); location.hash = `#/${tool.type}/${tool.id}`; }}><Icon icon={X} size={16} /></button>
            </div>
          )}
          <section className="iso-tool__sec" aria-label="What you need">
            <div className="iso-sechead"><h2 className="iso-h3">{collection ? "Your photos" : slots.length > 1 ? `${slots.length} photos, in order` : "Your photo"}</h2></div>
            {collection ? (
              <ul className="iso-check" aria-label="Checklist">
                <li><Icon icon={Layers} size={16} /><span className="ds-mono">{minPhotos}</span> photos or more</li>
                {shotTypes(tool.inputs[0]?.description).map((s) => <li key={s}><Icon icon={Layers} size={16} />{s}</li>)}
              </ul>
            ) : (
              <ol className="iso-needs">
                {slots.map((s, i) => (
                  <li key={i}>
                    <span className="iso-needs__img iso-fithost">{ghost(i) && <FitImg src={ghost(i)} alt="" frame={3 / 2} />}</span>
                    <span className="iso-needs__n ds-mono">{pad2(i + 1)}</span>
                    <span className="iso-needs__text"><b>{s.name}</b><small>{shortHint(s.description, s.name)}</small></span>
                  </li>
                ))}
              </ol>
            )}
          </section>
          {/* Desktop: a stacked panel. Phones: one solid row, Examples then the primary last (rightmost). */}
          <div className="iso-tool__gen iso-tool__gen--use">
            <a className="ds-btn ds-btn--secondary ds-glass iso-tool__ex" href={editHref(tool, prefill.from, true)} aria-label="Use example photos"><span className="ds-btn__content"><Icon icon={Layers} size={18} /><span className="iso-lbl-long">Use example photos</span><span className="iso-lbl-short">Examples</span></span></a>
            <a className="ds-btn ds-btn--primary btn-stars iso-tool__use" href={editHref(tool, prefill.from)} aria-label={`Use this tool, ${tool.cost} ${tool.cost === 1 ? "credit" : "credits"}`} title={`Opens the editor. You have ${credits} credits.`}>
              <span className="btn-stars__field" aria-hidden="true" />
              <span className="btn-stars__content"><span className="iso-lbl-long">Use this tool</span><span className="iso-lbl-short">Use tool</span><span className="ds-cost ds-mono"><span className="iso-lbl-long">{tool.cost} {tool.cost === 1 ? "credit" : "credits"}</span><span className="iso-lbl-short">{tool.cost} cr</span></span></span>
            </a>
          </div>
        </aside>
      </div>
      <RecentResults tool={tool} />
      <Sheet open={addSlot !== null} onOpenChange={(o) => !o && setAddSlot(null)} title={addSlot !== null ? `Add ${slots[addSlot]?.name.toLowerCase()}` : "Add a photo"} description={addSlot !== null ? slots[addSlot]?.description : undefined} snapPoints={[0.8]}>
        {addSlot !== null && (
          <div className="iso-addsheet">
            <button type="button" onClick={() => { const pool = pickShoots.flatMap((sh) => sh.photos.map((p) => p.src)); setAt(addSlot, { src: pool[(addSlot * 3 + 1) % pool.length], focus: { x: 0.5, y: 0.5 } }); setAddSlot(null); }}><Icon icon={Camera} />Take or upload a photo</button>
            <button type="button" onClick={() => setShowShoots((v) => !v)} aria-expanded={showShoots}><Icon icon={Images} />Pick from your shoots</button>
            {showShoots && (
              <div className="iso-addsheet__shoots">
                {pickShoots.map((sh) => (
                  <div key={sh.id}><p className="iso-h3">{sh.name}</p>
                    <ul className="iso-pick">{sh.photos.map((p) => <li key={p.src}><button type="button" onClick={() => { setAt(addSlot, { src: p.src, focus: { x: 0.5, y: 0.5 } }); setAddSlot(null); }}><span className="iso-pick__img iso-fithost"><FitImg src={p.src} alt={p.alt} frame={3 / 2} /></span></button></li>)}</ul>
                  </div>
                ))}
              </div>
            )}
            {slots[addSlot]?.example && <button type="button" onClick={() => { setAt(addSlot, { src: slots[addSlot].example, focus: { x: 0.5, y: 0.5 } }); setAddSlot(null); }}><Icon icon={Layers} />Use the example photo</button>}
          </div>
        )}
      </Sheet>
    </div>
  );
}

function variantRow(members, variant, setVariant) {
  if (!members.length) return null;
  return (
    <div className="iso-variants" role="group" aria-label="Compare styles">
      <p className="iso-h3">Compare styles</p>
      <div className="iso-variants__row">
        {members.map((m, i) => (
          <button key={i} type="button" className="iso-variant" aria-pressed={variant === i} onClick={() => setVariant(i)}>
            <span className="iso-variant__img iso-fithost"><FitImg src={m.after || m.image} frame={3 / 2} /></span>
            <span>{m.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
