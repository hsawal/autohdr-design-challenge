import {ModelShowcase} from "@/app/edit/_components/ModelShowcase/ModelShowcase";
import {SHOWCASES} from "@/app/edit/_config/showcases";
import React, { useEffect, useRef, useState } from "react";
import { Button } from "@/shared/components/Button";
import { GlassBadge } from "@/shared/components/GlassBadge/GlassBadge";
import { GlassTabs } from "@/shared/components/GlassTabs";
import { ChevronRightIcon } from "@/shared/icons/ChevronRightIcon";
import { CloseIcon } from "@/shared/icons/CloseIcon";
import "./detail.css";

// Preserve offline layout if the original site only provides an online preview.
const absent =
  "data:image/svg+xml;charset=utf-8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360"><defs><radialGradient id="halo"><stop stop-color="#123841"/><stop offset="1" stop-color="#071114"/></radialGradient></defs><rect width="640" height="360" fill="url(#halo)"/><g fill="none" stroke="#7ca8ab" stroke-width="3"><rect x="297" y="135" width="46" height="40" rx="7"/><path d="M297 166l15-15 10 10 7-6 14 12"/></g><text x="320" y="216" font-size="21" font-family="sans-serif" fill="#b7c9cc" text-anchor="middle">Preview unavailable</text></svg>',
  );
function DetailImage({ src, alt = "", ...props }) {
  const [missing, fail] = useState(null);
  const error = !src || missing === src;
  return (
    <img
      {...props}
      src={error ? absent : src}
      alt={error ? "Preview unavailable" : alt}
      onError={error ? undefined : () => fail(src)}
    />
  );
}
function DetailVideo({ src, poster, ...props }) {
  const [missing, fail] = useState(null);
  return missing === src ? (
    <DetailImage src={poster} alt="Video preview unavailable" />
  ) : (
    <video {...props} src={src} poster={poster} onError={() => fail(src)} />
  );
}

const titles = {
  "photo-models": "All Photo Models",
  "photo-presets": "All Photo Presets",
  "video-presets": "All Video Presets",
  "video-templates": "View All Video Templates",
};
const iconPaths = {
  plus: "M5 12h14M12 5v14",
  upload: "M12 16V2m0 0L8 6m4-4 4 4M6 9c-3 0-4 2-4 5v3q0 5 6 5h8q6 0 6-5v-3q0-5-4-5",
  muted: "M3 9h4l5-4v14l-5-4H3zM17 10l4 4m0-4-4 4",
  sound: "M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8m3-11q7 7 0 14",

};
function Icon({ name, size = 18 }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.55"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={iconPaths[name]} />
    </svg>
  );
}
const exampleViews = ["Creator Example", "User Generated Outputs"].map(label => ({ label, value: label }));

function Comparison({ before, after, title }) {
  const [split, set] = useState(50);
  if (!before || before === after) return <DetailImage src={after} alt={title} draggable={false} />;
  return (
    <div className="dt-compare">
      <DetailImage src={after} alt={"Edited " + title} draggable={false} />
      <DetailImage
        src={before}
        style={{ clipPath: "inset(0 " + (100 - split) + "% 0 0)" }}
        alt={"Original " + title}
        draggable={false}
      />
      <GlassBadge className="dt-tag" text="Before (Original)" />
      <GlassBadge className="dt-tag" text="After (Edited)" />
      <i style={{ left: split + "%" }} />
      <input
        aria-label={"Compare original and edited " + title}
        type="range"
        min="0"
        max="100"
        value={split}
        onChange={(e) => set(+e.target.value)}
      />
    </div>
  );
}
const wrap = (value, count) => ((value % count) + count) % count;
function Ribbon({ items, current, pick, comparisons = false }) {
  const drag = useRef(null),
    ignore = useRef(false);
  const count = items.length;
  if (!count) return null;
  const advance = (n) => pick(wrap(current + n, count));
  return (
    <div
      className="dt-ribbon"
      aria-label={comparisons ? "Before and after examples" : "Input photos"}
      data-input-photo-carousel=""
      data-active-index={current}
      onKeyDown={(e) => {
        if (e.target.tagName === "INPUT") return;
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault();
          advance(e.key === "ArrowLeft" ? -1 : 1);
        }
      }}
    >
      <div
        className="dt-track"
        onPointerDown={(e) => {
          ignore.current = false;
          if (e.target.tagName !== "INPUT") {
            drag.current = e.clientX;
            e.target.setPointerCapture?.(e.pointerId);
          }
        }}
        onPointerCancel={() => (drag.current = null)}
        onPointerUp={(e) => {
          if (drag.current == null) return;
          const dx = e.clientX - drag.current;
          drag.current = null;
          if (Math.abs(dx) > 28) {
            ignore.current = true;
            advance(Math.sign(-dx));
          }
        }}
      >
        {(count === 1 ? [0] : count >= 5 ? [-2, -1, 0, 1, 2] : [-1, 0, 1]).map((distance) => {
          const index = wrap(current + distance, count),
            item = items[index];
          return (
            <div
              key={count > 2 ? index : distance}
              className="dt-shot"
              data-direction={distance}
              aria-hidden={Math.abs(distance) > 1}
              inert={Math.abs(distance) > 1}
            >
              {comparisons ? (
                <Comparison {...item} title={"example " + (index + 1)} />
              ) : (
                <>
                  <DetailImage src={item.url} alt={item.label} draggable={false} />
                  <GlassBadge className="dt-tag" text="Input Photo" />
                  {item.extra?.length > 0 && (
                    <div className="dt-extra">
                      {item.extra.map((p, i) => (
                        <DetailImage key={i} src={p.url} alt={p.label} />
                      ))}
                    </div>
                  )}
                </>
              )}
              {(!comparisons || distance !== 0) && (
                <button
                  className="dt-hit"
                  aria-current={distance === 0 ? "true" : undefined}
                  aria-label={"Show " + (item.time != null ? "shot " : "input photo ") + (index + 1)}
                  onClick={() => {
                    if (!ignore.current) pick(index);
                    ignore.current = false;
                  }}
                />
              )}
            </div>
          );
        })}
      </div>
      {comparisons && (
        <div className="dt-dots">
          {items.map((_, i) => (
            <button
              key={i}
              aria-label={"View example " + (i + 1)}
              aria-pressed={i === current}
              onClick={() => pick(i)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
export function StaticComparisonBand({pairs}) {
  const [index, pick] = useState(0);
  return <Ribbon comparisons items={pairs} current={index} pick={pick}/>;
}

function Examples({ asset, member, template }) {
  const [index, set] = useState(0),
    movie = useRef(null);
  const show = showcases[asset.id];
  if (show) return <div className="dt-model-showcase"><ModelShowcase showcase={show}/></div>;
  const title = asset.kind === "models" ? asset.title : member?.title || asset.title,
    poster = member?.afterImage || asset.after || member?.image || asset.poster;
  const clip = member?.playSrc || asset.video;
  const inputs = asset.inputs || [];
  const cuts = filmCuts[asset.id] || [];
  const photos = template
    ? cuts
        .map(([time, i, ...more]) => ({
          ...inputs[i],
          time,
          extra: more.map((j) => inputs[j]).filter(Boolean),
        }))
        .filter((p) => p.url)
    : inputs.length
      ? inputs.filter((p) => p.kind !== "video")
      : [{ url: poster, label: "Property photo" }];
  function sync(e) {
    if (!template) return;
    const at = e.currentTarget.currentTime;
    for (let i = photos.length - 1; i >= 0; i--)
      if (photos[i].time <= at + 0.001) {
        set(i);
        return;
      }
  }
  function pick(i) {
    set(i);
    if (template && movie.current) movie.current.currentTime = photos[i].time;
  }
  const [w, h] = (asset.aspect || "16:9").split(":").map(Number);
  const description = asset.kind === "photo" ? "" : asset.summary;
  return (
    <section className={template ? "dt-show dt-tour" : "dt-main"}>
      <header>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </header>
      {clip ? (
        <>
          <div
            className={template ? "dt-frame" : "dt-film"}
            data-portrait={w < h}
            style={{ "--ratio": w / h }}
          >
            <DetailVideo
              ref={movie}
              controls
              playsInline
              autoPlay={window.innerWidth >= 1194}
              loop
              muted
              poster={poster}
              src={clip}
              onTimeUpdate={sync}
              onSeeked={sync}
              aria-label={title + " creator example"}
            />
          </div>
          <Ribbon items={photos} current={index} pick={pick} />
        </>
      ) : (
        <div className="dt-image">
          <Comparison
            before={member?.beforeImage || asset.before || inputs[0]?.url}
            after={poster}
            title={title}
          />
        </div>
      )}
    </section>
  );
}
function Selector({ title, items, onSelect, onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      className="dt-picker"
      ref={ref}
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
    >
      <div>
        <header>
          <h2>{title}</h2>
          <button aria-label="Close" onClick={onClose}>
            <CloseIcon />
          </button>
        </header>
        <section>
          {items.map((item, i) => (
            <button type="button" key={i} onClick={() => onSelect(item)}>
              <DetailImage loading="lazy" src={item.image} alt="" />
              <span>{item.name}</span>
            </button>
          ))}
        </section>
      </div>
    </dialog>
  );
}
const sourceGlass = "GlassButton-module-scss-module__0PfWta__glassButton grad-border back-blur grad-spin grad-white-6 before:opacity-40 after:bg-mint/4";

function UploadBox({ template, open, selected, remove }) {
  if (selected.length) {
    return (
      <div className="dt-upload dt-filled" data-tour={template}>
        <div className="dt-scroll">
          <div className="dt-selection">
            {!template && (
              <button className="dt-add" aria-label="Add Photos" onClick={open}>
                <Icon name="plus" size={32} />
              </button>
            )}
            {selected.map((photo, i) => (
              <div className="dt-thumbnail" key={i}>
                <DetailImage src={photo.image} alt={photo.name} />
                <Button variant="glass" size="icon" className="dt-remove" aria-label={"Remove " + photo.name} onClick={() => remove(i)}>
                  <CloseIcon />
                </Button>
              </div>
            ))}
          </div>
          {template && (
            <button className="dt-replace" onClick={open}>
              <GlassBadge className="dt-browse" text="Replace Photos" />
            </button>
          )}
        </div>
        {template && (
          <button onClick={open}>
            <GlassBadge className="dt-browse" text="Use a different shoot from AutoHDR" />
          </button>
        )}
      </div>
    );
  }
  return (
    <div className="dt-upload" data-tour={template}>
      <span className="dt-upload-icon">
        <Icon name="upload" size={24} />
      </span>
      {!template && <p>Drag &amp; drop your photos here, or</p>}
      <button onClick={open}><GlassBadge className="dt-browse" text="Browse Files" /></button>
      {template && (
        <button onClick={open}><GlassBadge className="dt-browse" text="Use Shoot from AutoHDR" /></button>
      )}
      <div className="dt-sources">
        <button className={sourceGlass} aria-label="Camera" onClick={open}>
          <img src="./brand/camera.svg" width="24" height="24" alt="" />
        </button>
        <button className={sourceGlass} aria-label="Choose photos from Dropbox" onClick={open}>
          <img src="./brand/dropbox.svg" width="26" height="24" alt="" />
        </button>
        <button className={sourceGlass} aria-label="Choose photos from Google Drive" onClick={open}>
          <img src="./brand/drive.svg" width="26" height="23" alt="" />
        </button>
      </div>
    </div>
  );
}
function Addons() {
  const [picked, select] = useState([]);
  return (
    <div className="dt-addons">
      {addons.map((a) => (
        <button
          key={a.name}
          onClick={() =>
            select(picked.includes(a.name) ? picked.filter((x) => x !== a.name) : [...picked, a.name])
          }
          aria-pressed={picked.includes(a.name)}
        >
          <DetailImage src={a.preview} alt="" />
          <span>{a.name}</span>
          <i>{picked.includes(a.name) ? "✓" : ""}</i>
        </button>
      ))}
    </div>
  );
}
function Panel({ asset, member, tab, onBack, change, open, selected, remove }) {
  const raw = asset.inputMode === "raw",
    template = asset.kind === "templates",
    preset = asset.kind === "photo",
    video = asset.kind === "video";
  const [muted, mute] = useState(true);
  const title = member?.title || asset.title,
    image = member?.image || asset.poster,
    clip = member?.playSrc || asset.video;
  const creator = showcases[asset.id];
  const price = asset.catalogCard?.credits ?? asset.credits;
  const slots = asset.ports?.length ? asset.ports : [{ label: "Property photo", kind: "photo" }];
  return (
    <aside className="dt-panel grad-border back-blur bg-black grad-white-6 grad-angle-75 grad-stop-60% before:opacity-20 after:bg-mint/4" data-listing-sidebar="left" data-raw={raw}>
      <button onClick={onBack} className="dt-back">
        <ChevronRightIcon />
        {titles[tab]}
      </button>
      <div
        className="dt-card"
        data-tour={template}
        style={{ aspectRatio: template ? (asset.aspect || "16:9").replace(":", "/") : "auto" }}
      >
        {clip ? (
          <DetailVideo
            playsInline
            muted={muted}
            onVolumeChange={(e) => mute(e.currentTarget.muted)}
            autoPlay
            loop
            src={clip}
            poster={image}
          />
        ) : (
          <DetailImage src={image} alt="" />
        )}
        {template && (
          <button
            className="dt-mute"
            aria-label={muted ? "Unmute template preview" : "Mute template preview"}
            onClick={() => mute(!muted)}
          >
            <Icon name={muted ? "muted" : "sound"} size={14} />
          </button>
        )}
        {video && (
          <GlassBadge className="dt-kind">{slots[0].kind === "video" ? "video" : "photo"}-to-video</GlassBadge>
        )}
        <div>
          <div className="dt-title">
            <h2>{title}</h2>
            {raw && asset.creator !== "AutoHDR" && price != null && (
              <small>{price} {price === 1 ? "credit" : "credits"} / photo</small>
            )}
          </div>
          {preset ? (
            <p>By {asset.creator}</p>
          ) : (
            asset.kind === "models" && <p>{member?.text || asset.summary}</p>
          )}
        </div>
        {!preset && (
          <button className="dt-change grad-border grad-spin grad-glass-2 before:opacity-50 backdrop-blur-sm bg-white/4 hover:bg-white/8" onClick={change}>
            Change <ChevronRightIcon />
          </button>
        )}
      </div>
      {creator && (
        <p className="dt-fee">
          The creator of this model sets the price and makes a royalty from the extra credits on every
          use.
        </p>
      )}
      {preset && asset.requirements?.[0] && <p className="dt-hint">{asset.requirements[0]}</p>}
      {video ? (
        <div className="dt-slots">
          {slots.map((slot, i) => (
            <button key={i} title={slot.instruction} onClick={() => (selected[i] ? remove(i) : open(i))}>
              {selected[i] ? (
                <>
                  <DetailImage src={selected[i].image} alt={slot.label} />
                  <span className="dt-slot-close grad-border grad-white-5 before:opacity-50"><CloseIcon /></span>
                </>
              ) : (
                <>
                  <span>{slot.label}</span>
                  <small>Browse Files</small>
                </>
              )}
            </button>
          ))}
        </div>
      ) : (
        <UploadBox template={template} open={() => open("files")} selected={selected} remove={remove} />
      )}
      {raw && <Addons />}
      <Button variant="dark" className="dt-generate" aria-disabled="true">
        {template ? "Generate Video Tour" : raw ? "Edit" : "Generate"}
        {!raw && !template && price != null ? (
          <span>
            {price} {price === 1 ? "credit" : "credits"}
          </span>
        ) : null}
      </Button>
    </aside>
  );
}
function Outputs({ asset, member }) {
  const samples =
    showcases[asset.id]?.pairs.map((pair) => ({
      before: pair.before,
      after: pair.after,
    })) ||
    member.examples
      ?.map((example) => ({ before: example.rawImage, after: example.image }))
      .filter((p) => p.after) ||
    [];
  if (!samples.length)
    samples.push({
      after: member.afterImage || asset.after || asset.poster,
      before: member.beforeImage || asset.before || asset.inputs?.[0]?.url,
      video: asset.video,
    });
  const [order, sort] = useState("Newest"),
    [current, pick] = useState(0),
    [liked, like] = useState(false),
    [rating, rate] = useState(0);
  const reversed = order === "Oldest";
  const example = samples[reversed ? samples.length - 1 - current : current];
  return (
    <section className="dt-output">
      <div>
        <b>{asset.title}</b>
        <span>Sample</span>
        {samples.length > 1 && (
          <select
            value={order}
            aria-label="Sort outputs"
            onChange={(e) => {
              sort(e.target.value);
              pick(0);
            }}
          >
            <option>Newest</option>
            <option>Oldest</option>
          </select>
        )}
      </div>
      <div className="dt-image" key={current + "-" + order}>
        {example.video ? (
          <DetailVideo src={example.video} muted loop autoPlay playsInline controls />
        ) : (
          <Comparison {...example} title={asset.title} />
        )}
      </div>
      <div>
        {samples.length > 1 && (
          <>
            <button onClick={() => pick(wrap(current - 1, samples.length))} aria-label="Previous output">
              <ChevronRightIcon />
            </button>
            {current + 1} / {samples.length}
            <button onClick={() => pick(wrap(current + 1, samples.length))} aria-label="Next output">
              <ChevronRightIcon />
            </button>
          </>
        )}
        <button aria-label="Like example" aria-pressed={liked} onClick={() => like(!liked)}>
          {liked ? "♥" : "♡"}
        </button>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            aria-label={"Rate example " + n + " stars"}
            aria-pressed={rating === n}
            onClick={() => rate(n)}
          >
            {n <= rating ? "★" : "☆"}
          </button>
        ))}
      </div>
    </section>
  );
}
function Workspace({ asset: initialAsset, member: initialMember, tab, onBack }) {
  const [view, changeView] = useState("Creator Example"),
    [override, choose] = useState(null);
  const [picker, open] = useState(null),
    [selected, pick] = useState([]);
  const asset = override?.asset ?? initialAsset;
  const member = override?.member ?? initialMember;
  const scroll = useRef(null),
    template = asset.kind === "templates";
  const catalog = window.KIT.catalog,
    display = window.KIT.display;
  const choices =
    picker === "model"
      ? catalog.flatMap((candidate, i) => {
          if (candidate.kind !== asset.kind) return [];
          return (display[i]?.family.members || []).map((option) => ({
            asset: candidate,
            member: option,
            image: option.image || candidate.poster,
            name: option.title || candidate.title,
          }));
        })
      : [];
  const files =
    picker !== null && picker !== "model"
      ? [
          ...new Set(
            [
              ...asset.inputs.map((input) => input.url),
              ...catalog.filter((a) => a.kind === "models").map((a) => a.poster),
            ].filter((url) => url && !/^https?:/i.test(url)),
          ),
        ].map((image, i) => ({ image, name: "Property photo " + (i + 1) }))
      : [];
  function select(item) {
    if (picker === "model") {
      choose(item);
      if (asset.kind === "video") pick([]);
      if (scroll.current) scroll.current.scrollTop = 0;
    } else if (picker === "files") pick([...selected, item]);
    else {
      const next = [...selected];
      next[picker] = item;
      pick(next);
    }
    open(null);
  }
  function remove(index) {
    const next = [...selected];
    if (asset.kind === "video") next[index] = null;
    else next.splice(index, 1);
    pick(next);
  }
  const key = asset.id + ":" + member.key;
  return (
    <main
      ref={scroll}
      className="dt-page"
      data-asset-preview="true"
      data-detail-type={tab}
      style={{ "--dt-frame": 'url("./assets/images/edit/showcase/corner-frame.svg")' }}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        open("files");
      }}
      onVolumeChangeCapture={(e) => {
        if (!e.target.muted)
          e.currentTarget.querySelectorAll("video").forEach((video) => {
            if (video !== e.target) video.muted = true;
          });
      }}
    >
      <Panel
        key={key}
        {...{ asset, member, tab, onBack, selected, remove, open }}
        change={() => open("model")}
      />
      <section className="dt-examples" data-template={template} aria-label="Asset examples">
        {!template && (
          <div className="dt-tools">
            <GlassTabs
              className="dt-tabs"
              itemClassName="px-3! max-sm:px-2! max-sm:text-xs!"
              variant="mint"
              options={exampleViews}
              value={view}
              onChange={changeView}
            />
          </div>
        )}
        {view === "Creator Example" ? (
          <Examples key={key} {...{ asset, member, template }} />
        ) : (
          <Outputs key={key} {...{ asset, member }} />
        )}
      </section>
      {picker !== null && (
        <Selector
          title={picker === "model" ? titles[tab] : "Choose a sample photo"}
          items={picker === "model" ? choices : files}
          onSelect={select}
          onClose={() => open(null)}
        />
      )}
    </main>
  );
}
export function Detail({ tab, asset, member, onBack }) {
  return <Workspace key={asset.id + ":" + member.key} {...{ tab, asset, member, onBack }} />;
}

// Local copies of the site’s template shot timings and creator comparison sets.
const filmCuts = {
  "film-sunrise-autumn": [
    [0, 0],
    [1.634966667, 1],
    [2.002, 2],
    [3.1031, 3],
    [6.139466667, 4],
    [9.142466667, 5],
    [12.145466667, 4],
    [13.646966667, 6],
    [16.649966667, 7],
    [18.885533333, 6],
    [19.652966667, 7],
    [20.387033333, 6],
    [21.154466667, 8],
    [25.658966667, 9],
    [27.160466667, 10],
    [30.1301, 2],
    [31.6316, 11],
    [32.399033333, 2],
    [33.1331, 12],
    [34.6346, 13],
    [36.1361, 14],
    [37.6376, 15],
    [39.1391, 1],
    [40.6406, 16],
    [42.1421, 17],
    [45.1451, 18],
    [45.879166667, 19],
    [46.6466, 18],
    [48.1481, 20],
    [49.6496, 21],
    [50.383666667, 22],
    [51.1511, 20],
    [51.885166667, 23],
    [52.6526, 24],
    [54.1541, 25],
    [55.6556, 26],
    [57.1571, 0],
    [58.6586, 27],
    [60.126733333, 28],
    [60.894166667, 27],
    [61.628233333, 29],
    [62.395666667, 30],
    [63.897166667, 29],
    [66.132733333, 31],
  ],
  "film-smooth-living": [
    [0, 5],
    [1.2012, 6],
    [2.435766667, 0],
    [3.670333333, 1],
    [6.1061, 7],
    [7.340666667, 8],
    [8.575233333, 1],
    [9.776433333, 0],
    [11.011, 9],
    [12.245566667, 10],
    [13.446766667, 2],
    [14.681333333, 11],
    [17.1171, 12],
    [18.351666667, 3],
    [19.586233333, 5],
    [20.8208, 13],
    [21.4214, 14],
    [23.256566667, 4],
    [24.491133333, 15],
    [25.692333333, 16],
    [26.3263, 17],
    [26.9269, 18],
    [28.161466667, 19],
    [29.362666667, 20],
    [30.597233333, 21],
    [31.8318, 20],
    [33.033, 22],
    [35.502133333, 8],
    [36.7367, 23],
    [37.9379, 7],
    [39.172466667, 24],
  ],
  "film-aspirational-journey": [
    [0, 0],
    [1.166666667, 1],
    [2.233333333, 2],
    [3.2, 3],
    [4.333333333, 4],
    [6.2, 5],
    [8.366666667, 6],
    [10.733333333, 7],
    [12.766666667, 8],
    [16.9, 0],
    [19.166666667, 9],
    [21.1, 10],
    [23.433333333, 11],
    [25.5, 12],
    [29.666666667, 13],
    [31.866666667, 14],
    [34, 15],
    [38.233333333, 16],
    [40.366666667, 17],
    [42.3, 18],
    [43.233333333, 3],
    [44.466666667, 19],
    [45.466666667, 20],
    [46.566666667, 21],
    [47.266666667, 22],
    [48.866666667, 23],
    [49.7, 24],
    [51, 25],
    [53.1, 26],
    [55.233333333, 27],
    [57.366666667, 28],
    [59.3, 29],
    [61.433333333, 30],
  ],
  "film-driven-together": [
    [0, 0],
    [2.966666667, 1],
    [4.3, 2],
    [5.7, 3],
    [8.433333333, 4],
    [11.2, 5],
    [19.433333333, 6],
    [21.033333333, 7],
    [22.133333333, 8],
    [24.9, 9],
    [27.433333333, 10],
    [30.266666667, 11],
    [31.533333333, 12],
    [33.1, 13],
    [35.8, 2],
    [38.633333333, 14],
    [40.033333333, 15],
    [41.4, 16],
    [42.666666667, 17],
    [44.066666667, 18],
    [46.833333333, 4],
    [52.3, 9],
    [53.666666667, 19],
    [54.766666667, 20],
  ],
  "film-groove-estate": [
    [0, 0],
    [2.035366667, 2],
    [3.036366667, 3],
    [4.037366667, 4],
    [5.038366667, 5],
    [6.039366667, 0],
    [8.041366667, 6],
    [9.042366667, 7],
    [10.076733333, 8],
    [11.077733333, 9],
    [12.078733333, 10],
    [13.1131, 11],
    [14.1141, 12],
    [15.1151, 13],
    [16.1161, 14],
    [16.6166, 15],
    [18.1181, 16],
    [19.152466667, 17],
    [20.153466667, 18],
    [22.155466667, 19],
    [24.157466667, 20],
    [26.192833333, 21],
    [28.194833333, 1],
    [31.164466667, 22],
    [32.2322, 4],
    [34.2342, 23],
  ],
  "film-perfect-world": [
    [0, 0],
    [2.366666667, 1],
    [4.366666667, 2],
    [6.366666667, 3],
    [8.4, 4],
    [10.4, 5],
    [12.4, 6],
    [14.266666667, 7],
    [16.233333333, 8],
    [18.266666667, 9],
    [20.3, 10],
    [22.233333333, 11],
    [24.1, 12],
    [26.166666667, 13],
    [28.233333333, 14],
    [32.233333333, 15],
    [33.966666667, 16],
    [35.966666667, 17],
    [39.933333333, 18],
    [42.366666667, 19],
    [44.5, 20],
    [47, 21],
    [48.5, 22],
    [50, 23],
    [52, 24],
    [54, 25],
    [55.033333333, 26],
    [56.033333333, 27],
    [57.533333333, 28],
    [59.233333333, 29],
    [60.233333333, 30],
    [62.233333333, 31],
    [63.133333333, 32],
    [64.233333333, 33],
    [66.233333333, 34],
    [68.233333333, 35],
    [69.733333333, 36],
    [71.233333333, 37],
    [72.233333333, 38],
    [74.233333333, 39],
    [76.233333333, 40],
    [78.233333333, 41],
    [79.233333333, 42],
    [80.233333333, 43],
    [82.233333333, 44],
    [84.233333333, 45],
    [87.1, 46],
    [88.233333333, 47],
    [92.233333333, 48],
    [95.066666667, 46],
  ],
  "film-the-one": [
    [0, 1],
    [0.467133333, 2],
    [0.633966667, 3],
    [0.834166667, 4],
    [1.134466667, 5],
    [1.4014, 0],
    [2.369033333, 6],
    [3.3033, 7],
    [4.270933333, 8],
    [5.2052, 4],
    [6.172833333, 9],
    [8.074733333, 10],
    [9.976633333, 11],
    [11.4114, 12, 11],
    [11.878533333, 13, 12, 11],
    [13.780433333, 13],
    [16.649966667, 14],
    [21.4214, 8],
    [22.355666667, 15],
    [24.257566667, 16],
    [27.1271, 17],
    [28.061366667, 18],
    [30.9309, 0],
  ],
  "film-golden-penthouse": [
    [0, 0],
    [3.72, 1],
    [4.6, 2],
    [5.04, 3],
    [6, 0],
    [7.96, 4],
    [9.12, 0],
    [10.32, 5],
    [10.68, 6],
    [11.04, 7],
    [12.04, 5],
    [13.12, 7],
    [14.32, 0],
    [14.72, 8],
    [15.08, 3],
    [16, 4],
    [17, 9],
    [18.36, 1],
    [18.72, 3],
    [19.12, 5],
  ],
  "film-i-had-to-tell-ya": [
    [0, 2],
    [1.2, 0],
    [2.966666667, 2],
    [4.433333333, 5, 2],
    [5.9, 5],
    [7.3, 6],
    [8.766666667, 7],
    [10.2, 8],
    [10.933333333, 9],
    [11.633333333, 1],
    [12.733333333, 5, 1],
    [14.533333333, 4],
    [16, 3, 4],
    [17.433333333, 10],
    [18.9, 3],
    [20.333333333, 11],
    [21.766666667, 12],
    [22.466666667, 13],
    [23.2, 14],
    [26.1, 4],
    [27.2, 3, 4],
    [27.733333333, 3],
    [27.966666667, 2, 3],
    [28.5, 2],
    [29.033333333, 3],
  ],
  "film-lumiere": [
    [0, 0],
    [0.533866667, 1],
    [1.1011, 2],
    [1.835166667, 3, 2],
    [2.002, 4, 3, 2],
    [2.168833333, 5, 4, 3, 2],
    [2.669333333, 6],
    [4.838166667, 7],
    [5.9059, 8],
    [6.439766667, 9],
    [6.973633333, 10],
    [9.1091, 11],
    [9.642966667, 12],
    [10.176833333, 13],
    [11.277933333, 14],
    [12.846166667, 15],
    [13.4134, 16],
    [13.9139, 17],
    [15.015, 18],
    [16.082733333, 19],
    [16.6166, 20],
    [17.150466667, 21],
    [17.684333333, 22],
    [18.752066667, 23],
    [19.8198, 5],
    [21.4214, 24],
    [21.955266667, 25],
    [22.5225, 26],
    [23.590233333, 27],
    [24.657966667, 28],
    [26.259566667, 29],
    [28.4284, 30],
  ],
  "film-modern-hype": [
    [0, 0],
    [4.75, 1],
    [7.416666667, 2],
    [9.791666667, 3],
    [12.375, 4],
    [13.583333333, 5],
    [14.916666667, 6],
    [16.041666667, 7],
    [17.375, 8],
    [18.583333333, 5],
    [19.25, 9],
    [19.833333333, 10],
    [21.125, 11],
    [22.375, 8],
    [24.75, 5],
    [26.041666667, 12],
    [27.333333333, 8],
    [28, 5],
    [28.625, 10],
    [29.875, 13],
    [31.166666667, 14],
    [31.75, 15],
    [32.416666667, 16],
    [33.666666667, 13],
    [34.916666667, 17],
    [36.166666667, 18],
    [37.333333333, 19],
    [38.5, 20],
    [39.875, 21],
    [41.041666667, 22],
    [43.625, 23],
    [44.208333333, 24],
    [44.75, 25],
    [46, 23],
    [47.25, 26],
    [48.541666667, 27],
    [49.875, 28],
    [51.166666667, 0],
    [52.458333333, 29],
    [53.625, 30],
    [54.208333333, 31],
    [54.833333333, 0],
    [56.166666667, 31],
    [57.416666667, 0],
    [58.583333333, 24],
    [59.25, 32],
    [59.833333333, 12],
    [61.125, 33],
    [62.291666667, 1],
    [63.541666667, 34],
    [64.833333333, 35],
    [67.333333333, 36],
    [68.583333333, 37],
    [69.875, 38],
    [71.041666667, 39],
    [72.333333333, 40],
    [73.5, 41],
    [74.875, 42],
    [76.125, 35],
    [77.291666667, 43],
    [78.541666667, 1],
    [79.833333333, 44],
    [82.333333333, 45],
    [83.625, 46],
    [84.916666667, 45],
    [86.125, 18],
    [89.916666667, 47],
  ],
  "film-morning-veil": [
    [0, 0],
    [0.3003, 1],
    [0.7007, 2],
    [1.1011, 0],
    [3.236566667, 3],
    [4.838166667, 4],
    [6.439766667, 5],
    [7.240566667, 6],
    [8.041366667, 7],
    [9.642966667, 8],
    [11.2112, 9],
    [12.012, 10],
    [12.8128, 11],
    [14.4144, 12],
    [15.982633333, 0],
    [16.783433333, 12],
    [17.584233333, 0],
    [19.185833333, 13],
    [20.787433333, 14],
    [22.389033333, 13],
    [23.990633333, 15],
    [25.592233333, 16],
    [27.160466667, 17],
    [28.795433333, 18],
    [31.164466667, 19],
    [33.566866667, 20],
    [35.969266667, 21],
    [36.770066667, 22],
    [37.570866667, 23],
    [39.172466667, 24],
    [39.973266667, 25],
    [40.774066667, 24],
    [42.375666667, 26],
    [46.379666667, 27],
    [51.1511, 28],
    [52.786066667, 29],
    [54.387666667, 30],
    [55.989266667, 31],
    [57.590866667, 32],
    [59.192466667, 33],
    [60.794066667, 34],
    [62.395666667, 35],
    [63.9639, 9],
  ],
  "film-swift-tour": [
    [0, 6],
    [0.934266667, 7],
    [1.434766667, 8],
    [1.9019, 9],
    [2.836166667, 10],
    [3.8038, 11],
    [4.771433333, 12],
    [5.7057, 0],
    [7.640966667, 6],
    [8.575233333, 13],
    [9.042366667, 1],
    [10.01, 8],
    [10.944266667, 14],
    [11.9119, 9],
    [12.379033333, 10],
    [12.879533333, 7],
    [13.8138, 15],
    [15.248566667, 2],
    [16.683333333, 16],
    [17.6176, 17],
    [19.052366667, 18],
    [20.954266667, 19],
    [22.856166667, 20],
    [24.290933333, 21],
    [24.758066667, 20],
    [25.258566667, 22],
    [26.659966667, 3],
    [28.094733333, 23],
    [29.5295, 24],
    [30.497133333, 18],
    [31.898533333, 25],
    [32.866166667, 4],
    [34.300933333, 5],
    [35.7357, 26],
  ],
};
const showcases = Object.fromEntries(SHOWCASES.map(show => [
  "model-" + show.key, show,
]));

const addons = [
  {
    preview: "./assets/images/marketing/capabilities/automatic-grass-screening-after.jpg",
    name: "Grass",
  },
  { preview: "./assets/images/marketing/capabilities/tv-screens-beach-after.jpg", name: "TV" },
  { preview: "./assets/images/marketing/capabilities/fire-in-fireplace-result.jpg", name: "Fire" },
  {
    preview: "./assets/images/marketing/capabilities/auto-decluttering-before.jpg",
    name: "De-Clutter",
  },
];

