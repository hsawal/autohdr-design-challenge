import React, { useEffect, useMemo, useRef, useState } from "react";
import { X } from "lucide-react";
import { ConfirmDialog } from "./Confirm";
import { setLeaveGuard } from "./nav";
import { ArrowLeft, Check, ChevronDown, ChevronRight, GalleryHorizontalEnd, ImageUp, Images, Upload as UploadIcon } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { DsButton, Icon, PickerTray, SplitWipe, ToolGlyph } from "@/shared/design";
import { useStore } from "./store";
import { FitImg } from "./media";
import { TYPES, compact as compactN, findTool, oneLiner, pickShoots, toolStats, tools } from "./data";
import { matchIntent } from "./intent";
import { HeroDrop } from "./UploadDrop";
import { CreatedBy } from "./Tools";
import { ToolLogo } from "./toolLogos";
import { Rating } from "./ui";
import { oneShot } from "./Editor";
import { EASE_POP } from "./motion";

// Start from a photo. Pick it, then pick a tool. The photo carries over to the tool page.
// Everything stays in the browser: files show through local blob URLs and are never sent anywhere.
export const PENDING_KEY = "isoroom.pending";
// Set while the person browses Tools to pick a look, so Upload brings the photo back on return.
const KEEP_KEY = "isoroom.upload.keep";
const credit = (n) => `${n} ${n === 1 ? "credit" : "credits"}`;

const POOL = tools.filter((t) => t.type === "photo-models" || t.type === "photo-presets");
const ids = (...list) => list.map(findTool).filter(Boolean);
const DEFAULT_PICKS = { reason: "Popular places to start.", picks: ids("model-iris", "model-twilight-pink", "model-staging") };

// A rough read of the photo, done locally on a 24 by 16 canvas: overall brightness and how much
// of the top third is open sky.
function readScene(img) {
  try {
    const c = document.createElement("canvas");
    c.width = 24; c.height = 16;
    const g = c.getContext("2d", { willReadFrequently: true });
    g.drawImage(img, 0, 0, 24, 16);
    const d = g.getImageData(0, 0, 24, 16).data;
    let lum = 0, sky = 0;
    for (let i = 0; i < d.length; i += 4) {
      const [r, gg, b] = [d[i], d[i + 1], d[i + 2]];
      lum += (0.2126 * r + 0.7152 * gg + 0.0722 * b) / 255;
      if (i < d.length / 3 && b > r + 12 && b > 120) sky++;
    }
    return { lum: lum / (24 * 16), sky: sky / (24 * 16 / 3) };
  } catch { return { lum: 0.5, sky: 0 }; }
}

function suggestFor(photo) {
  if (!photo) return DEFAULT_PICKS;
  const s = readScene(photo.img);
  const scene = s.lum < 0.22
    ? { reason: "Dark exposure, likely one of your brackets.", picks: ids("model-iris", "model-fuse", "model-lisa") }
    : s.sky > 0.3
      ? { reason: "An exterior with open sky.", picks: ids("model-twilight-pink", "preset-pink-silk", "model-grass") }
      : { reason: "An interior with window light.", picks: ids("model-iris", "model-fuse", "model-pure") };
  // A named file, like twilight-pool.jpg, adds a keyword match first.
  const words = (photo.name || "").replace(/\.[a-z0-9]+$/i, "");
  const kw = words ? matchIntent(words, POOL).picks : [];
  if (!kw.length) return scene;
  const picks = [...new Map([...kw, ...scene.picks].map((t) => [t.id, t])).values()].slice(0, 3);
  return { reason: `Matched on the file name. ${scene.reason}`, picks };
}

// One suggested look, a radio in the "Pick a look" group. The card follows the tool card rules: the
// tool's logo, name, one line, Created by and the numbers. The radio covers the card; Created by sits
// above it as its own link. Selected: a 1px mint trace and a check.
function SuggestCard({ tool, i, reduce, on, tab, onPick, onKey }) {
  const st = toolStats(tool);
  return (
    <motion.li className="iso-look" data-on={on || undefined}
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, transition: { duration: 0.12 } }}
      transition={{ duration: reduce ? 0.15 : 0.32, ease: EASE_POP, delay: reduce ? 0 : 0.08 + i * 0.06 }}
    >
      <ToolLogo tool={tool} size={40} className="iso-look__logo" />
      <span className="iso-look__text">
        {/* The radio covers the whole card; the name stays visible text and labels it. */}
        <button type="button" role="radio" aria-checked={on} tabIndex={tab ? 0 : -1} className="iso-look__btn" data-pick={tool.id}
          aria-labelledby={`pk-${tool.id}`} aria-describedby={`pkd-${tool.id}`} onClick={() => onPick(tool)} onKeyDown={onKey} />
        <b id={`pk-${tool.id}`} className="iso-look__name">{tool.name}</b>
        <span id={`pkd-${tool.id}`} className="iso-look__line">{oneLiner(tool)}</span>
        <span className="iso-look__foot">
          <CreatedBy tool={tool} />
          <span className="iso-look__stats ds-mono">{tool.ratingCount ? <Rating value={tool.rating} /> : "New"}<span className="iso-look__uses"><i aria-hidden="true">·</i>{compactN(st.usedIn)} uses</span><i aria-hidden="true">·</i>{tool.cost} cr</span>
        </span>
      </span>
      <span className="iso-look__check" aria-hidden="true">{on && <Icon icon={Check} size={16} />}</span>
    </motion.li>
  );
}

// The radio group: arrow keys move and select, Home and End jump, one tab stop.
function PickLook({ list, value, onPick, reduce, keyBase }) {
  const ref = useRef(null);
  const at = Math.max(0, list.findIndex((t) => t.id === value));
  const onKey = (e) => {
    const k = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    let n = null;
    if (k) n = (at + k + list.length) % list.length;
    else if (e.key === "Home") n = 0;
    else if (e.key === "End") n = list.length - 1;
    if (n == null) return;
    e.preventDefault();
    onPick(list[n]);
    requestAnimationFrame(() => ref.current?.querySelector(`[data-pick="${list[n].id}"]`)?.focus());
  };
  return (
    <ul ref={ref} className="iso-sugglist" role="radiogroup" aria-label="Pick a look">
      <AnimatePresence mode="popLayout" initial={false}>
        {list.map((t, i) => <SuggestCard key={keyBase + t.id} tool={t} i={i} reduce={reduce} on={t.id === value} tab={i === at} onPick={onPick} onKey={onKey} />)}
      </AnimatePresence>
    </ul>
  );
}

// One primary "Add photos" dropdown: From device (the file picker; the file stays in this browser),
// From your shoots, From your gallery. Shoots and gallery open a photo grid in the same tray.
function AddPhotos({ zone, replace }) {
  // Before a photo is in, "Add photos" is the primary. After, "Replace photo" is a secondary, an icon on phones.
  const file = useRef(null);
  const gallery = useStore((s) => s.gallery).filter((g) => !g.video && g.src).slice(0, 24);
  const [view, setView] = useState("menu");
  const grid = (photos, close) => (
    <div className="ds-shoots__grid">
      {photos.map((p) => (
        <button key={p.src} type="button" className="ds-shoots__photo iso-fithost" aria-label={p.alt} onClick={() => { close(); setView("menu"); zone.current?.accept(p.src); }}>
          <FitImg src={p.src} frame={3 / 2} />
        </button>
      ))}
    </div>
  );
  return (
    <>
      <input ref={file} type="file" accept="image/*" hidden onChange={(e) => { zone.current?.fromFiles(e.target.files); e.target.value = ""; }} />
      <PickerTray title={view === "shoots" ? "Your shoots" : view === "gallery" ? "Your gallery" : "Add photos"} fit
        trigger={({ ref, props, open }) => (
          <DsButton ref={ref} variant={replace ? "secondary" : "primary"} stars={false} className={replace ? "iso-addphotos iso-addphotos--replace" : "iso-addphotos"} aria-haspopup="dialog" aria-expanded={open}
            aria-label={replace ? "Replace photo" : undefined} {...props} onClick={(e) => { setView("menu"); props.onClick?.(e); }}>
            <Icon icon={replace ? ImageUp : UploadIcon} />{replace ? <span className="iso-addphotos__lbl">Replace photo</span> : "Add photos"}<Icon icon={ChevronDown} size={16} className="iso-addphotos__chev" />
          </DsButton>
        )}>
        {({ close }) => view === "menu" ? (
          <ul className="iso-addmenu" role="list">
            <li><button type="button" className="ds-opt" onClick={() => { close(); file.current?.click(); }}><Icon icon={UploadIcon} size={18} /><span>From device</span></button></li>
            <li><button type="button" className="ds-opt" onClick={() => setView("shoots")}><Icon icon={Images} size={18} /><span>From your shoots</span></button></li>
            <li><button type="button" className="ds-opt" onClick={() => setView("gallery")} disabled={!gallery.length}><Icon icon={GalleryHorizontalEnd} size={18} /><span>From your gallery</span></button></li>
          </ul>
        ) : (
          <div className="ds-shoots">
            <button type="button" className="iso-textbtn iso-addmenu__back" onClick={() => setView("menu")}><Icon icon={ArrowLeft} size={16} />Back</button>
            {view === "shoots" ? pickShoots.map((s) => (
              <div key={s.id} className="ds-shoots__group">
                <p className="ds-shoots__name">{s.name}</p>
                {grid(s.photos.map((p) => ({ src: p.src, alt: p.alt || `Photo from ${s.name}` })), close)}
              </div>
            )) : grid(gallery.map((g) => ({ src: g.src, alt: g.alt || g.property })), close)}
          </div>
        )}
      </PickerTray>
    </>
  );
}

export function UploadPage({ route }) {
  const reduce = useReducedMotion();
  const zone = useRef(null);
  const credits = useStore((s) => s.credits);
  const [photo, setPhoto] = useState(null);
  const samples = useMemo(() => pickShoots.flatMap((s) => s.photos.map((p) => p.src)).slice(0, 8), []);
  const recent = pickShoots.slice(0, 4).map((s) => ({ id: s.id, name: s.name, photo: s.photos[0] })).filter((r) => r.photo);
  const sugg = useMemo(() => suggestFor(photo), [photo]);
  // The look: the first suggestion unless the person picked one. A tool picked in Tools stays picked
  // when the photo changes; a tapped suggestion resets with the new suggestions.
  const [chosen, setChosen] = useState(() => {
    const t = findTool(route?.query?.get("tool") || "");
    return t ? { tool: t, browsed: true } : null;
  });
  useEffect(() => { setChosen((c) => (c?.browsed ? c : null)); }, [sugg]);
  const list = useMemo(() => {
    const t = chosen?.browsed ? chosen.tool : null;
    return t && !sugg.picks.some((x) => x.id === t.id) ? [t, ...sugg.picks.slice(0, 2)] : sugg.picks;
  }, [sugg, chosen]);
  const sel = chosen?.tool || list[0] || null;
  const choose = (v) => {
    setPhoto(v);
    try { if (v) sessionStorage.setItem(PENDING_KEY, v.src); else sessionStorage.removeItem(PENDING_KEY); } catch { /* ignore */ }
  };
  // Back from Tools (a picked look or browser Back): bring the photo back and tidy the address.
  useEffect(() => {
    let keep = null;
    try { if (sessionStorage.getItem(KEEP_KEY)) { keep = sessionStorage.getItem(PENDING_KEY); sessionStorage.removeItem(KEEP_KEY); } } catch { /* ignore */ }
    if (keep) zone.current?.accept(keep);
    if (route?.query?.has("tool")) history.replaceState(history.state, "", "#/upload");
  }, []);
  const ready = Boolean(photo && sel);
  const steps = [["Add photos", Boolean(photo)], ["Pick a look", Boolean(sel)], ["Generate", false]];
  const onStep = ready ? 2 : steps.findIndex(([, d]) => !d);
  // Once a photo is in, leaving anywhere but a tool asks first. "Cancel upload" clears it.
  const [ask, setAsk] = useState(null); // where the person was going, or true for Cancel upload
  const going = useRef(false);
  useEffect(() => {
    if (!photo) { setLeaveGuard(null); return; }
    setLeaveGuard((next) => { if (going.current || /^#\/(edit|photo-|video-)/.test(next)) return true; setAsk(next); return false; });
    return () => setLeaveGuard(null);
  }, [photo]);
  const drop = (to) => { setAsk(null); choose(null); if (typeof to === "string") { going.current = true; location.hash = to; } };
  const browse = () => {
    try { if (photo) { sessionStorage.setItem(PENDING_KEY, photo.src); sessionStorage.setItem(KEEP_KEY, "1"); } } catch { /* ignore */ }
    going.current = true;
    location.hash = `#/tools/${sel?.type || "photo-models"}?pick=upload`;
  };
  // Generate: the photo goes to the tool's first slot. One-photo tools start generating at once;
  // tools that need more photos open on Add photos with this one in slot 01.
  const generate = () => {
    if (!ready) return;
    try { sessionStorage.setItem(PENDING_KEY, photo.src); } catch { /* ignore */ }
    going.current = true;
    location.hash = `#/edit/${sel.id}${oneShot(sel) ? "?go=1" : ""}`;
  };
  const cost = sel ? sel.cost : 0;
  const goBtn = (
    <DsButton variant="primary" stars={false} className="iso-upbar__go" onClick={generate} disabled={!ready}
      title={`You have ${credits} credits`} aria-label={sel ? `Generate with ${sel.name}, ${credit(cost)}` : "Generate"}>
      <span className="iso-lbl-long">Generate{sel && <span className="ds-mono"> · {credit(cost)}</span>}</span>
      <span className="iso-lbl-short">Generate{sel && <span className="ds-mono"> · {cost} cr</span>}</span>
    </DsButton>
  );
  return (
    <div className="iso-page iso-uppage">
      {photo && <button type="button" className="iso-back iso-pubcancel" onClick={() => setAsk(true)}><Icon icon={X} size={16} /><span>Cancel upload</span></button>}
      {ask && <ConfirmDialog id="up-cf" title="Cancel this upload?" body="The photo you added won't be kept." onCancel={() => setAsk(null)}
        actions={[{ label: "Keep it", variant: "ghost", onClick: () => setAsk(null) }, { label: "Cancel upload", variant: "danger", onClick: () => drop(ask) }]} />}
      <div className="iso-upwrap">
        <header className="iso-pagehead"><h1 className="iso-h1">Upload</h1><p className="iso-sub">Start with a photo, then pick a look for it.</p></header>
        <div className="iso-upgrid">
          <div className="iso-upmain">
            <HeroDrop ref={zone} value={photo} onChange={choose} samples={samples} />
            {/* The generate bar: the look on the left, then the photo action and Generate, primary last. */}
            <div className="iso-upbar" data-photo={photo ? "" : undefined}>
              <p className="iso-upbar__pick" aria-live="polite">
                {sel ? <><ToolLogo tool={sel} size={24} /><span className="iso-upbar__label"><span className="iso-upbar__name">{sel.name}</span><span className="ds-mono iso-upbar__cost"><span className="iso-upbar__dot" aria-hidden="true">· </span>{credit(cost)}</span></span></>
                  : <span className="iso-upbar__none">Pick a look</span>}
              </p>
              <div className="iso-upbar__acts">
                <span className="iso-upbar__credits ds-mono">You have {credits} credits</span>
                {photo ? <><AddPhotos zone={zone} replace />{goBtn}</> : <>{goBtn}<AddPhotos zone={zone} /></>}
              </div>
            </div>
            <p className="iso-upnote">Private until you post it. RAW, JPEG, HEIC and DNG up to 200 MB.</p>
          </div>

          <aside className="iso-next" aria-label="What happens next">
            <h2 className="iso-next__h">What happens next</h2>
            <ol className="iso-steps">
              {steps.map(([s, done], i) => (
                <li key={s} data-on={i === onStep} data-done={done && i !== onStep}>
                  <span className="ds-mono iso-steps__n">{done && i !== onStep ? <Icon icon={Check} size={14} aria-label="Done" /> : String(i + 1).padStart(2, "0")}</span>{s}
                </li>
              ))}
            </ol>
            <section className="iso-next__sec" aria-live="polite">
              <h3 className="iso-next__sub">{photo ? "Suggested for this photo" : "Suggested to start"}</h3>
              <p className="iso-next__why">{chosen?.browsed && list[0]?.id === chosen.tool.id && !sugg.picks.some((x) => x.id === chosen.tool.id) ? "Picked in Tools, then the best matches." : sugg.reason}</p>
              <PickLook list={list} value={sel?.id} onPick={(t) => setChosen({ tool: t, browsed: Boolean(chosen?.browsed && chosen.tool.id === t.id) })} reduce={reduce} keyBase={photo?.src || "none"} />
              <button type="button" className="iso-link iso-upbrowse" onClick={browse}><span>Browse all tools</span><Icon icon={ChevronRight} size={16} /></button>
            </section>
            <section className="iso-next__sec">
              <h3 className="iso-next__sub">Recent shoots</h3>
              <ul className="iso-recent">
                {recent.map((r) => (
                  <li key={r.id}>
                    <button type="button" className="iso-recent__btn iso-fithost" aria-label={`Load a photo from ${r.name}`} onClick={() => zone.current?.accept(r.photo.src)}>
                      <FitImg src={r.photo.src} frame={3 / 2} />
                    </button>
                    <span>{r.name}</span>
                  </li>
                ))}
              </ul>
            </section>
          </aside>
        </div>

        <h2 className="iso-h2">Or start from a tool</h2>
        <ul className="iso-typecards">
          {TYPES.map((t) => <li key={t.id}><a href={`#/tools/${t.id}`} className="iso-typecard"><ToolGlyph type={t.id} size={24} /><b>{t.label}</b><span className="ds-mono">{tools.filter((x) => x.type === t.id).length} tools</span></a></li>)}
        </ul>
      </div>
    </div>
  );
}
