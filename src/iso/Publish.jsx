import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { Check, Clapperboard, Image as ImageIcon, Layers, Send, Timer, X } from "lucide-react";
import { ConfirmDialog } from "./Confirm";
import { prevHash } from "./nav";
import { DsButton, Icon, SplitWipe, TypedInput, useToast } from "@/shared/design";
import { CLOCK, DAY, ME, toolById } from "./data";
import { actions, useStore } from "./store";
import { Avatar, BAWipe, ToolChip } from "./ui";
import { EmptyState } from "./Cards";
import { FitImg } from "./media";
import { TypeBadge, fmtDur } from "./tile";

// Post to feed is a step flow, one decision per screen: what to post, which one, then a caption and Post.
// Previews use Harold's real gallery results. Posting is simulated and stays in this browser.

const KINDS = {
  shoot: { label: "Whole shoot", icon: Layers, desc: "Every result from one property, posted together.", stat: "Shoots get 2.3x more recreations", noun: "shoot" },
  photo: { label: "Single photo", icon: ImageIcon, desc: "One finished photo, with its before.", stat: "Most rated format", noun: "photo", hint: "Best for a standout edit" },
  video: { label: "Single video", icon: Clapperboard, desc: "One finished clip from a video tool.", stat: "Plays on hover in the feed", noun: "video", hint: "Video presets and tours" },
};
const ORDER = ["shoot", "photo", "video"];

// The weekly board resets Monday 00:00 after the demo clock's week.
function weekReset() {
  const d = new Date(CLOCK);
  const add = ((8 - d.getDay()) % 7) || 7;
  d.setDate(d.getDate() + add); d.setHours(0, 0, 0, 0);
  const ms = Math.max(0, d.getTime() - CLOCK);
  return `${Math.floor(ms / DAY)}d ${Math.floor((ms % DAY) / 3600000)}h`;
}
const countText = (items) => {
  const v = items.filter((g) => g.video).length, p = items.length - v;
  return [p && `${p} photo${p > 1 ? "s" : ""}`, v && `${v} video${v > 1 ? "s" : ""}`].filter(Boolean).join(" and ");
};

// ---------- step 1 previews ----------
function ShootFan({ items }) {
  return (
    <div className="iso-fan" aria-hidden="true">
      {items.slice(0, 4).map((g, i) => (
        <span key={g.id} className="iso-fan__card iso-fithost" style={{ "--i": i, "--n": Math.min(4, items.length) }}><FitImg src={g.poster || g.src} frame={3 / 2} /></span>
      ))}
    </div>
  );
}
function PhotoSplit({ g }) {
  return <SplitWipe className="iso-choice__split" interactive={false} before={g.before} after={g.src} ratio={4 / 3} fit="auto" />;
}
function VideoLoop({ g, playing }) {
  const v = useRef(null);
  const reduce = useReducedMotion();
  useEffect(() => {
    const el = v.current;
    if (!el) return;
    if (playing && !reduce) el.play().catch(() => {}); else { el.pause(); }
  }, [playing, reduce]);
  return (
    <span className="iso-choice__video iso-fithost">
      <img className="iso-fit__bg" src={g.poster} alt="" aria-hidden="true" />
      <video ref={v} src={g.video} poster={g.poster} muted loop playsInline preload="metadata" aria-hidden="true" />
    </span>
  );
}

function ChoiceCard({ id, on, any, tabIndex, onPick, onKey, sample, count, refEl }) {
  const k = KINDS[id];
  const [hover, setHover] = useState(false);
  const prev = useRef(null);
  const move = (e) => {
    const el = prev.current?.querySelector(".ds-split");
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--x", `${Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100))}%`);
    el.dataset.split = "on";
  };
  const leave = () => { setHover(false); const el = prev.current?.querySelector(".ds-split"); if (el) delete el.dataset.split; };
  const meta = id === "shoot" ? `${count} from ${sample[0]?.property ?? "a shoot"}` : k.hint;
  return (
    <div ref={refEl} role="radio" aria-checked={on} tabIndex={tabIndex} className="iso-choice" data-on={on} data-dim={any && !on}
      onClick={onPick} onKeyDown={onKey} onPointerEnter={(e) => e.pointerType === "mouse" && setHover(true)} onPointerLeave={leave} onPointerMove={(e) => e.pointerType === "mouse" && move(e)}
      data-hover={hover} aria-label={`${k.label}. ${k.desc}`}>
      <div ref={prev} className="iso-choice__prev">
        {sample.length === 0 ? <span className="iso-choice__none">None ready yet</span>
          : id === "shoot" ? <ShootFan items={sample} />
          : id === "photo" ? <PhotoSplit g={sample[0]} />
          : <VideoLoop g={sample[0]} playing={hover} />}
        {sample.length > 0 && (id === "shoot" ? <TypeBadge type="shoot" count={sample.length} /> : id === "video" ? <TypeBadge type="video" duration={sample[0].duration} /> : <TypeBadge type="photo" />)}
        {on && <span className="iso-choice__check" aria-hidden="true"><Icon icon={Check} size={16} /></span>}
      </div>
      <div className="iso-choice__body">
        <p className="iso-choice__meta"><Icon icon={k.icon} size={16} />{meta}</p>
        <h2 className="iso-choice__title">{k.label}</h2>
        <p className="iso-choice__desc">{k.desc}</p>
        <p className="iso-choice__stat ds-mono">{k.stat}</p>
      </div>
    </div>
  );
}

// ---------- step 2 grid ----------
function PickTile({ g, on, onPick }) {
  const tool = toolById.get(g.toolId);
  return (
    <li>
      <button type="button" role="radio" aria-checked={on} className="iso-ptile" data-on={on} onClick={onPick}>
        <span className="iso-ptile__img iso-fithost">
          <FitImg src={g.poster || g.src} alt={g.alt || g.title} frame={3 / 2} />
          <TypeBadge type={g.video ? "video" : "photo"} duration={g.duration} />
          {on && <span className="iso-choice__check" aria-hidden="true"><Icon icon={Check} size={16} /></span>}
        </span>
        <span className="iso-ptile__cap"><b>{g.property}</b><span>{tool?.name || "Edited result"}</span></span>
      </button>
    </li>
  );
}
function ShootTile({ name, items, on, onPick }) {
  return (
    <li>
      <button type="button" role="radio" aria-checked={on} className="iso-ptile iso-ptile--shoot" data-on={on} onClick={onPick}>
        <span className="iso-ptile__mosaic">
          {items.slice(0, 4).map((g) => <span key={g.id} className="iso-fithost"><FitImg src={g.poster || g.src} frame={3 / 2} /></span>)}
          <TypeBadge type="shoot" count={items.length} />
          {on && <span className="iso-choice__check" aria-hidden="true"><Icon icon={Check} size={16} /></span>}
        </span>
        <span className="iso-ptile__cap"><b>{name}</b><span>{countText(items)}</span></span>
      </button>
    </li>
  );
}

// Caption: the label sits above one auto-growing textarea, 4 to 8 rows, with a 280 character counter.
// One focus ring, on the textarea itself, keyboard or pointer. Same pattern as the comment composer.
const CAPTION_MAX = 280;
function CaptionField({ value, onChange }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight + 2, 8 * 22 + 26)}px`;
  }, [value]);
  return (
    <div className="iso-capfield">
      <label className="iso-capfield__label" htmlFor="iso-caption">Caption</label>
      <div className="iso-capfield__box">
        <textarea id="iso-caption" ref={ref} className="iso-capfield__input" rows={4} value={value} placeholder="Name the property"
          aria-describedby="iso-caption-count" onChange={(e) => onChange(e.target.value.slice(0, CAPTION_MAX))} />
        <span id="iso-caption-count" className="iso-capfield__count ds-mono" aria-live="polite">{value.length} / {CAPTION_MAX}</span>
      </div>
    </div>
  );
}

export function PublishPage({ route }) {
  const toast = useToast();
  const gallery = useStore((s) => s.gallery);
  const drafts = gallery.filter((g) => g.status !== "published");
  const want = route.query.get("item");
  const wantShoot = route.query.get("shoot");
  // A link to an item that isn't an unposted draft here (already posted, or from another browser) starts at step 1.
  const wantItem = drafts.find((g) => g.id === want);
  const [kind, setKind] = useState(wantShoot ? "shoot" : wantItem ? (wantItem.video ? "video" : "photo") : null);
  const [step, setStep] = useState(wantItem || wantShoot ? 3 : 1);
  const [sel, setSel] = useState(wantItem ? [want] : []);
  const [shoot, setShoot] = useState(wantShoot || "");
  const [caption, setCaption] = useState("");
  const photos = drafts.filter((g) => !g.video);
  const videos = drafts.filter((g) => g.video);
  const shoots = useMemo(() => { const by = new Map(); drafts.forEach((g) => by.set(g.property, [...(by.get(g.property) || []), g])); return [...by.entries()].filter(([, l]) => l.length > 1).sort((a, b) => b[1].length - a[1].length); }, [drafts.length]);
  const chosen = kind === "shoot" ? (shoots.find(([n]) => n === shoot)?.[1] ?? []) : drafts.filter((g) => sel.includes(g.id));
  const tags = [...new Map(chosen.map((g) => toolById.get(g.toolId)).filter(Boolean).map((t) => [t.id, t])).values()];
  useEffect(() => { if (!caption && chosen[0]) setCaption(kind === "shoot" ? shoot : chosen[0].property); }, [chosen[0]?.id, kind, shoot]);
  useEffect(() => { window.scrollTo(0, 0); }, [step]);
  const pool = kind === "photo" ? photos : videos;
  const samples = {
    shoot: shoots[0]?.[1] ?? [],
    photo: photos.filter((g) => g.before).slice(0, 1).concat(photos.filter((g) => !g.before).slice(0, 1)).slice(0, 1),
    video: videos.slice(0, 1),
  };
  const reset = weekReset();

  // Radio group on step 1: arrows move and select, Enter goes on.
  const cardRefs = useRef([]);
  const pick = (id) => { if (id !== kind) { setKind(id); setSel([]); setShoot(""); } };
  const onKey = (i) => (e) => {
    if (["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp"].includes(e.key)) {
      e.preventDefault();
      const n = (i + (e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : -1) + ORDER.length) % ORDER.length;
      pick(ORDER[n]); cardRefs.current[n]?.focus();
    } else if (e.key === " ") { e.preventDefault(); pick(ORDER[i]); }
    else if (e.key === "Enter") { e.preventDefault(); pick(ORDER[i]); setStep(2); }
  };
  const focusIdx = kind ? ORDER.indexOf(kind) : 0;

  const post = () => {
    const ids = chosen.map((g) => g.id);
    if (!ids.length) return;
    const id = actions.publish({ itemIds: ids, caption: caption || chosen[0].property });
    toast("Posted to Your feed");
    location.hash = `#/feed?post=${id}`;
  };
  const quick = (g) => { setKind(g.video ? "video" : "photo"); setSel([g.id]); setShoot(""); setStep(2); };

  const titles = ["What do you want to post?", kind === "shoot" ? "Pick a shoot" : kind === "video" ? "Pick a video" : "Pick a photo", "Add a caption"];
  const subs = ["Post to feed. Posts count toward this week's leaderboard.", kind === "shoot" ? "Shoots with two or more results not posted yet." : `Your ${kind === "video" ? "videos" : "photos"} that are not posted yet.`, "Check the preview, then post."];
  const noun = KINDS[kind]?.noun;
  const primary = step === 1 ? (kind ? `Choose ${noun}` : "Choose a format") : step === 2 ? "Add a caption" : "Post to feed";
  const canNext = step === 1 ? Boolean(kind) : chosen.length > 0;
  const next = () => (step < 3 ? setStep(step + 1) : post());
  // Step 1 Back returns to wherever Post to feed was opened from. Cancel asks before throwing a draft away.
  const [origin] = useState(() => { const p = prevHash(); return p && !p.startsWith("#/publish") ? p : "#/gallery"; });
  const back = () => (step > 1 ? setStep(step - 1) : (location.hash = origin));
  const [discard, setDiscard] = useState(false);
  const hasWork = sel.length > 0 || caption.trim().length > 0;
  const cancel = () => (hasWork ? setDiscard(true) : (location.hash = origin));
  const summary = step === 1
    ? (kind ? { thumb: samples[kind][0], text: KINDS[kind].label, sub: kind === "shoot" ? `${countText(samples.shoot)} from ${samples.shoot[0]?.property ?? ""}` : KINDS[kind].hint } : { text: "Pick what to post", sub: `${drafts.length} results not posted yet` })
    : chosen.length ? { thumb: chosen[0], text: kind === "shoot" ? shoot : chosen[0].property, sub: kind === "shoot" ? countText(chosen) : toolById.get(chosen[0].toolId)?.name } : { text: "Nothing picked yet", sub: subs[1] };

  return (
    <div className="iso-page iso-pub">
      <button type="button" className="iso-back iso-pubcancel" onClick={cancel}><Icon icon={X} size={16} /><span>Cancel</span></button>
      {discard && <ConfirmDialog id="pub-cf" title="Discard this post?" body="Your picks and caption won't be kept." onCancel={() => setDiscard(false)}
        actions={[{ label: "Keep editing", variant: "ghost", onClick: () => setDiscard(false) }, { label: "Discard", variant: "danger", onClick: () => { setDiscard(false); location.hash = origin; } }]} />}
      <header className="iso-pubhead">
        <div className="iso-pubhead__top">
          <p className="iso-pubhead__step ds-mono">Step {step} of 3</p>
          <div className="iso-pubprog" role="progressbar" aria-label="Posting progress" aria-valuemin={1} aria-valuemax={3} aria-valuenow={step}>{[1, 2, 3].map((n) => <i key={n} data-on={n <= step} />)}</div>
        </div>
        <div className="iso-pubhead__row">
          <div>
            <h1 className="iso-pubhead__title">{titles[step - 1]}</h1>
            <p className="iso-sub">{subs[step - 1]}</p>
          </div>
          <span className="iso-pubhead__chip ds-mono"><Icon icon={Timer} size={16} /><span className="iso-pubhead__long">This week's leaderboard</span><span className="iso-pubhead__short">Leaderboard</span> resets in {reset}</span>
        </div>
      </header>

      {drafts.length === 0 ? (
        <EmptyState title="Nothing to post yet" text="Everything is posted. Make something new in Tools and it lands here." action={<DsButton variant="secondary" as="a" href="#/tools">Browse tools</DsButton>} />
      ) : step === 1 ? (
        <>
          <div className="iso-choices" role="radiogroup" aria-label="What to post">
            {ORDER.map((id, i) => (
              <ChoiceCard key={id} id={id} on={kind === id} any={Boolean(kind)} tabIndex={i === focusIdx ? 0 : -1} refEl={(el) => (cardRefs.current[i] = el)}
                onPick={() => pick(id)} onKey={onKey(i)} sample={samples[id]} count={countText(samples.shoot)} />
            ))}
          </div>
          <section className="iso-ready2" aria-label="Ready to post">
            <div className="iso-ready2__head"><h2 className="iso-h3">Ready to post</h2><span className="iso-sub">{drafts.length} results not posted. Pick one to skip ahead.</span></div>
            <ul className="iso-ready2__list">
              {[...videos.slice(0, 1), ...photos].slice(0, 4).map((g) => (
                <li key={g.id}><button type="button" className="iso-ready2__item" onClick={() => quick(g)} aria-label={`Post ${g.property}, ${g.video ? "video" : "photo"}`}>
                  <span className="iso-fithost"><FitImg src={g.poster || g.src} frame={3 / 2} /><TypeBadge type={g.video ? "video" : "photo"} duration={g.duration} /></span>
                  <span className="iso-ptile__cap"><b>{g.property}</b><span>{toolById.get(g.toolId)?.name || "Edited result"}</span></span>
                </button></li>
              ))}
            </ul>
          </section>
        </>
      ) : step === 2 ? (
        kind === "shoot" ? (
          shoots.length === 0 ? <EmptyState title="No shoots to post" text="A shoot needs two or more results from one property that are not posted yet." /> :
          <ul className="iso-pgrid" role="radiogroup" aria-label="Shoots">{shoots.map(([n, l]) => <ShootTile key={n} name={n} items={l} on={shoot === n} onPick={() => setShoot(n)} />)}</ul>
        ) : pool.length === 0 ? (
          <EmptyState title={`No ${kind === "photo" ? "photos" : "videos"} to post`} text="Make one in Tools and it shows up here." />
        ) : (
          <ul className="iso-pgrid" role="radiogroup" aria-label={kind === "video" ? "Videos" : "Photos"}>{pool.map((g) => <PickTile key={g.id} g={g} on={sel.includes(g.id)} onPick={() => setSel([g.id])} />)}</ul>
        )
      ) : (
        chosen.length > 0 && (
          <section className="iso-pub3" aria-label="Preview">
            <div className="iso-pub3__media">
              {chosen[0].video
                ? <video className="iso-pub3__video" src={chosen[0].video} poster={chosen[0].poster} muted loop playsInline autoPlay controls />
                : <BAWipe before={chosen[0].before} after={chosen[0].src} ratio={chosen[0].ratio || 1.5} alt="Preview" />}
              {chosen.length > 1 && (
                <ul className="iso-pub3__strip" aria-label={`${chosen.length} items in this post`}>
                  {chosen.slice(0, 8).map((g) => <li key={g.id} className="iso-fithost"><FitImg src={g.poster || g.src} frame={3 / 2} /></li>)}
                  {chosen.length > 8 && <li className="iso-pub3__more ds-mono">+{chosen.length - 8}</li>}
                </ul>
              )}
            </div>
            <div className="iso-pub3__side">
              <CaptionField value={caption} onChange={setCaption} />
              <div className="iso-pub3__tags">
                <p className="iso-pub3__label">Tool tags, added from the edits</p>
                <p className="iso-tagrow iso-pub3__chips">{tags.length ? tags.map((t) => <ToolChip key={t.id} tool={t} className="iso-toolchip--wide" />) : <span className="iso-sub">No tool tags</span>}</p>
              </div>
              <div className="iso-pub3__card">
                <p className="iso-pub3__label">This will appear in Your feed and Explore</p>
                <div className="iso-pub3__mini">
                  <span className="iso-fithost iso-pub3__minimg"><FitImg src={chosen[0].poster || chosen[0].src} frame={3 / 2} />{chosen.length > 1 ? <TypeBadge type="shoot" count={chosen.length} /> : <TypeBadge type={chosen[0].video ? "video" : "photo"} duration={chosen[0].duration} />}</span>
                  <span className="iso-pub3__minitext">
                    <span className="iso-whoa"><Avatar name={ME.name} handle={ME.handle} size={24} />{ME.handle}</span>
                    <b className="iso-pub3__minititle">{caption || chosen[0].property}</b>
                    <span className="iso-pub3__counts ds-mono">Counts toward this week's leaderboard</span>
                  </span>
                </div>
              </div>
            </div>
          </section>
        )
      )}

      {drafts.length > 0 && (
        <div className="iso-pubbar ds-glass" role="region" aria-label="Posting actions">
          <div className="iso-pubbar__sum">
            {summary.thumb && <span className="iso-fithost iso-pubbar__thumb"><FitImg src={summary.thumb.poster || summary.thumb.src} frame={3 / 2} /></span>}
            <span><b>{summary.text}</b>{summary.sub && <span>{summary.sub}</span>}</span>
          </div>
          <div className="iso-pubbar__acts">
            <DsButton variant="ghost" onClick={back}>Back</DsButton>
            <DsButton variant="primary" disabled={!canNext} onClick={next}>{step === 3 && <Icon icon={Send} />}{primary}</DsButton>
          </div>
        </div>
      )}
    </div>
  );
}
