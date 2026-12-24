import React, { useEffect, useMemo, useRef, useState } from "react";
import { X } from "lucide-react";
import { ConfirmDialog } from "./Confirm";
import { setLeaveGuard } from "./nav";
import { ArrowLeft, ChevronDown, GalleryHorizontalEnd, Images, Upload as UploadIcon } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { DsButton, Icon, PickerTray, SplitWipe, ToolGlyph } from "@/shared/design";
import { useStore } from "./store";
import { FitImg } from "./media";
import { TYPES, findTool, oneLiner, pickShoots, toolHref, tools } from "./data";
import { matchIntent } from "./intent";
import { HeroDrop } from "./UploadDrop";
import { CreatorMeta } from "./Tools";
import { EASE_POP } from "./motion";

// Start from a photo. Pick it, then pick a tool. The photo carries over to the tool page.
// Everything stays in the browser: files show through local blob URLs and are never sent anywhere.
export const PENDING_KEY = "isoroom.pending";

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

function SuggestRow({ tool, i, reduce }) {
  return (
    <motion.li
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, transition: { duration: 0.12 } }}
      transition={{ duration: reduce ? 0.15 : 0.32, ease: EASE_POP, delay: reduce ? 0 : 0.08 + i * 0.06 }}
    >
      <div className="iso-sugg">
        <SplitWipe className="iso-sugg__thumb" interactive={false} show={Boolean(tool.before)} before={tool.before} after={tool.after || tool.poster} ratio={3 / 2} fit="auto" />
        <span className="iso-sugg__text">
          <a className="iso-sugg__main" href={toolHref(tool)}><b>{tool.name}</b></a>
          <span>{oneLiner(tool)}</span>
          <CreatorMeta tool={tool} className="iso-sugg__cmeta" />
        </span>
      </div>
    </motion.li>
  );
}

// One primary "Add photos" dropdown: From device (the file picker; the file stays in this browser),
// From your shoots, From your gallery. Shoots and gallery open a photo grid in the same tray.
function AddPhotos({ zone, replace }) {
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
          <DsButton ref={ref} variant="primary" stars={false} className="iso-addphotos" aria-haspopup="dialog" aria-expanded={open} {...props} onClick={(e) => { setView("menu"); props.onClick?.(e); }}>
            <Icon icon={UploadIcon} />{replace ? "Replace photo" : "Add photos"}<Icon icon={ChevronDown} size={16} />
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

export function UploadPage() {
  const reduce = useReducedMotion();
  const zone = useRef(null);
  const [photo, setPhoto] = useState(null);
  const samples = useMemo(() => pickShoots.flatMap((s) => s.photos.map((p) => p.src)).slice(0, 8), []);
  const recent = pickShoots.slice(0, 4).map((s) => ({ id: s.id, name: s.name, photo: s.photos[0] })).filter((r) => r.photo);
  const sugg = useMemo(() => suggestFor(photo), [photo]);
  const choose = (v) => {
    setPhoto(v);
    try { if (v) sessionStorage.setItem(PENDING_KEY, v.src); else sessionStorage.removeItem(PENDING_KEY); } catch { /* ignore */ }
  };
  const step = photo ? 2 : 1;
  // Once a photo is in, leaving anywhere but a tool asks first. "Cancel upload" clears it.
  const [ask, setAsk] = useState(null); // where the person was going, or true for Cancel upload
  const going = useRef(false);
  useEffect(() => {
    if (!photo) { setLeaveGuard(null); return; }
    setLeaveGuard((next) => { if (going.current || /^#\/(edit|photo-|video-)/.test(next)) return true; setAsk(next); return false; });
    return () => setLeaveGuard(null);
  }, [photo]);
  const drop = (to) => { setAsk(null); choose(null); if (typeof to === "string") { going.current = true; location.hash = to; } };
  return (
    <div className="iso-page">
      {photo && <button type="button" className="iso-back iso-pubcancel" onClick={() => setAsk(true)}><Icon icon={X} size={16} /><span>Cancel upload</span></button>}
      {ask && <ConfirmDialog id="up-cf" title="Cancel this upload?" body="The photo you added won't be kept." onCancel={() => setAsk(null)}
        actions={[{ label: "Keep it", variant: "ghost", onClick: () => setAsk(null) }, { label: "Cancel upload", variant: "danger", onClick: () => drop(ask) }]} />}
      <div className="iso-upwrap">
        <header className="iso-pagehead"><h1 className="iso-h1">Upload</h1><p className="iso-sub">Start with a photo, then pick a look for it.</p></header>
        <div className="iso-upgrid">
          <div className="iso-upmain">
            <HeroDrop ref={zone} value={photo} onChange={choose} samples={samples} />
            <div className="iso-upacts">
              <AddPhotos zone={zone} replace={Boolean(photo)} />
            </div>
            <p className="iso-upnote">Private until you post it. RAW, JPEG, HEIC and DNG up to 200 MB.</p>
          </div>

          <aside className="iso-next" aria-label="What happens next">
            <h2 className="iso-next__h">What happens next</h2>
            <ol className="iso-steps">
              {["Add photos", "Pick a look", "Generate"].map((s, i) => (
                <li key={s} data-on={i + 1 === step} data-done={i + 1 < step}><span className="ds-mono">{String(i + 1).padStart(2, "0")}</span>{s}</li>
              ))}
            </ol>
            <section className="iso-next__sec" aria-live="polite">
              <h3 className="iso-next__sub">{photo ? "Suggested for this photo" : "Suggested to start"}</h3>
              <p className="iso-next__why">{sugg.reason}</p>
              <ul className="iso-sugglist">
                <AnimatePresence mode="popLayout" initial={false}>
                  {sugg.picks.map((t, i) => <SuggestRow key={(photo?.src || "none") + t.id} tool={t} i={i} reduce={reduce} />)}
                </AnimatePresence>
              </ul>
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
