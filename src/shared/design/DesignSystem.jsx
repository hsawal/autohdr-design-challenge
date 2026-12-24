import { GenerateBar, InputSlot, StageSteps, TipsCard } from "@/iso/stage";
import { Badge, BADGES } from "@/iso/badges";
import { ActivityBell, ActivityList } from "@/iso/Activity";
import { CLOCK, tools as ALL_TOOLS, TYPE_BY_ID } from "@/iso/data";
import { ToolLogo } from "@/iso/toolLogos";
import React, { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowUpRight, Flame, Frame } from "lucide-react";
import "./showcase.css";
import {
  DsButton, Chip, UploadSlot, TypedInput, Sheet, DsTabs, DsTabsList, DsTabsTrigger, DsTabsContent,
  MediaCard, RankBadge, VotePair, ToastProvider, useToast, SortableSlotStrip, Icon, TOOL_GLYPHS,
  GenerateButton, DropZone, StepSlider, PickerTray, PickerList, MentionField, ResultFeedback,
  GenerationLoading, CreditChip, MasonryGrid, useToolPrefill, buildToolHref,
  EditorShell, IconRail, SettingsSection, Slider, Switch, CanvasToolbar, ToolbarGroup, ToolbarButton, FollowButton,
} from "./index";
import { Cloud, Columns2, Eye, Images, Lightbulb, Maximize, Minus, Palette, Plus, Redo2, SlidersHorizontal, Undo2 } from "lucide-react";
import { AiShowcase } from "./AiShowcase";
import { Section, FS, PHOTOS, LABELS, SLOTS, SHOOTS, ALL_ASSETS, PAIR, DATA } from "./showcaseData";

// Hidden review page for the design foundation: #/design-system. Not linked from the nav.
// Everything here is local and built from this project's own files and data (see showcaseData.js).
// No file is read, sent or stored.

const SWATCHES = [
  ["--bg", "Background"], ["--bg-raised", "Raised"], ["--surface", "Surface"], ["--surface-tint", "Surface tint"],
  ["--text", "Text"], ["--text-2", "Text 2"], ["--text-3", "Text 3"], ["--line", "Line"],
  ["--line-strong", "Line strong"], ["--accent", "Accent"], ["--accent-hi", "Accent hi"],
  ["--accent-tint", "Accent tint"], ["--danger", "Danger"], ["--success", "Success"],
];

function Tokens() {
  return (
    <Section id="tokens" title="Tokens" note="Semantic tokens over the brand palette. Mint stays under 5% of any screen.">
      <div className="dsx__swatches">
        {SWATCHES.map(([name, label]) => (
          <div key={name} className="dsx__swatch">
            <span className="dsx__chip" style={{ background: `var(${name})` }} />
            <span className="dsx__swatch-label">{label}</span>
            <code className="ds-mono dsx__code">{name}</code>
          </div>
        ))}
      </div>
      <div className="dsx__row dsx__row--top">
        <div className="dsx__type">
          <div style={{ font: "400 48px/1.05 var(--font-serif)", letterSpacing: "-0.01em", fontSynthesis: "none" }}>What do you want to post?</div>
          <div style={{ font: "italic 400 48px/1.05 var(--font-serif)", letterSpacing: "-0.01em", fontSynthesis: "none" }}>See It First</div>
          <div className="dsx__code">Editorial serif: Instrument Serif 400 and Italic, bundled. Titles only, 48px desktop, 36px phone.</div>
          <div style={{ font: "500 44px/1.05 var(--font-helvetica-neue)", letterSpacing: "var(--tracking-3)" }}>Display 44</div>
          <div style={{ font: "500 24px/1.2 var(--font-helvetica-neue)", letterSpacing: "var(--tracking-2)" }}>Section 24</div>
          <div style={{ font: "500 18px/1.3 var(--font-helvetica-neue)", letterSpacing: "var(--tracking-2)" }}>Title 18</div>
          <div style={{ font: "400 16px/1.5 var(--font-helvetica-neue)", letterSpacing: "var(--tracking-1)" }}>{FS.name}, light and confident.</div>
          <div style={{ font: "400 14px/1.4 var(--font-helvetica-neue)", color: "var(--text-2)" }}>Small 14, secondary text.</div>
          <div className="ds-mono" style={{ fontSize: 24 }}>01 02 03 0:36 {FS.rating} {FS.output.durationSeconds.toFixed(1)}s</div>
        </div>
        <div className="dsx__photo-demo" style={{ backgroundImage: `url(${PAIR.after})` }}>
          <div className="ds-glass dsx__glass">Glass over a photo</div>
        </div>
      </div>
    </Section>
  );
}

function Buttons() {
  const [busy, setBusy] = useState(false);
  return (
    <Section id="buttons" title="Button" note="One primary per view. 48px on phones, 44px on desktop.">
      <div className="dsx__row">
        <DsButton variant="primary" onClick={() => { setBusy(true); setTimeout(() => setBusy(false), 2400); }} busy={busy}>
          Generate
        </DsButton>
        <DsButton variant="secondary">Try on my shoot</DsButton>
        <DsButton variant="ghost">View examples</DsButton>
        <DsButton variant="secondary" disabled>Disabled</DsButton>
        <DsButton variant="secondary" size="icon" aria-label="Open"><Icon icon={ArrowUpRight} /></DsButton>
      </div>
    </Section>
  );
}

function Follows() {
  const [a, setA] = useState(false);
  const [b, setB] = useState(true);
  return (
    <Section id="follow" title="Follow button" note="Flat secondary until you follow, then solid mint. Hover Following for 300ms to see Unfollow. On touch, Following asks before unfollowing.">
      <div className="dsx__row">
        <FollowButton handle="@maya.shoots" following={a} onChange={setA} />
        <FollowButton handle="@zoe.lane" following={b} onChange={setB} />
        <FollowButton handle="@lucas.cole" following preview="unfollow" />
        <FollowButton handle="@nora.patel" following={false} size="sm" />
        <FollowButton handle="@marcus.reed" following size="sm" />
        <FollowButton handle="@ava.morgan" following={false} disabled />
      </div>
      <p className="dsx__code">Not following · Following · Unfollow (hover) · Small · Small following · Disabled</p>
    </Section>
  );
}


// Every tool's generated logo, plus one mark at each size.
export function ToolLogosShowcase() {
  return (
    <Section id="tool-logos" title="Tool logos" note="One generated mark per tool. Shape by type (rounded square, circle, 4:3, squircle with a play notch), motif by starter category in 1.5px line work, a seeded muted accent and the initials. 56px on cards, 40px in rows, 24px in chips and the editor, 96px on the Tool page.">
      <ul className="dsx-logos">
        {ALL_TOOLS.map((t) => (
          <li key={t.id}><ToolLogo tool={t} size={56} /><span className="dsx-logos__name">{t.name}</span><span className="dsx-logos__type">{TYPE_BY_ID[t.type]?.single}</span></li>
        ))}
      </ul>
      <div className="dsx__row dsx-logos__sizes">{[96, 56, 40, 24, 18].map((n) => <ToolLogo key={n} tool={ALL_TOOLS[3]} size={n} title={`${ALL_TOOLS[3].name}, ${n}px`} />)}</div>
    </Section>
  );
}

// Activity rows in every kind, and the bell that opens the real popover.
const ACT_SAMPLES = [
  { id: "ds-a1", kind: "recreate", unread: true, t: CLOCK - 9 * 60000, rec: { id: "post-002", by: "@maya.shoots", thumb: "./assets/ads/compass-listing.webp" }, post: { id: "post-002", property: "Barton Creek House" } },
  { id: "ds-a2", kind: "rate", stars: 5, t: CLOCK - 2 * 3600000, by: "@marcus.reed", post: { id: "post-002", property: "Hedgerow Cottage", thumb: "./assets/ads/compass-listing.webp" } },
  { id: "ds-a3", kind: "comment", t: CLOCK - 5 * 3600000, by: "@sam.whitaker", text: "How many brackets on this one?", commentId: "x", post: { id: "post-002", property: "Barton Creek House", thumb: "./assets/ads/compass-listing.webp" } },
  { id: "ds-a4", kind: "follows", t: CLOCK - 26 * 3600000, people: ["@nora.patel", "@lily.santos", "@owen.frames"] },
  { id: "ds-a5", kind: "follow", t: CLOCK - 30 * 3600000, by: "@caleb.rivers" },
  { id: "ds-a6", kind: "badge", t: CLOCK - 3 * 86400000, badge: { id: "first", tier: 0, name: "First post" } },
];
export function ActivityShowcase() {
  return (
    <Section id="activity" title="Activity row and popover" note="32px actor with a 16px action badge, 2 lines of text, time in mono, 40px thumb. Unread rows sit on surface 3 with a 6px mint dot. The bell opens the popover; phones get a sheet. Reduced motion fades only.">
      <div className="dsx__row"><ActivityBell variant="nav" /><span className="dsx__code">ActivityPopover, opened from the bell</span></div>
      <div style={{ maxWidth: 380, border: "1px solid var(--line-strong)", borderRadius: 14, background: "#141414", padding: 8 }}><ActivityList items={ACT_SAMPLES} /></div>
    </Section>
  );
}

function Chips() {
  const [on, setOn] = useState(["video-preset"]);
  const toggle = (id) => setOn((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  return (
    <Section id="chips" title="Chip" note="Filter chips and the mint tint nudge.">
      <div className="dsx__row">
        {Object.entries(TOOL_GLYPHS).map(([id, g]) => (
          <Chip key={id} icon={g.icon} selected={on.includes(id)} onClick={() => toggle(id)}>{g.label}</Chip>
        ))}
        <Chip kind="nudge" icon={Flame}>3 day streak</Chip>
        <Chip kind="nudge">120 points from the top 10</Chip>
      </div>
    </Section>
  );
}

function Slots() {
  const [filled, setFilled] = useState(PHOTOS[1]);
  const [valid, setValid] = useState(PHOTOS[3]);
  const cycle = (set, cur) => set(cur === PHOTOS[0] ? PHOTOS[2] : PHOTOS[0]);
  return (
    <Section id="slots" title="Upload slot" note="Tap a slot to swap in an example. Nothing is uploaded. Photos keep their own ratio.">
      <div className="dsx__grid">
        <UploadSlot index={1} label={LABELS[0]} hint={FS.inputs[0].description} example={PHOTOS[0]} status="empty" onPick={() => setFilled(filled ? filled : PHOTOS[0])} />
        <UploadSlot index={2} label={LABELS[1]} value={filled} status={filled ? "filled" : "empty"} example={PHOTOS[1]} onPick={() => cycle(setFilled, filled)} />
        <UploadSlot index={4} label={LABELS[3]} value={valid} status="valid" example={PHOTOS[3]} onPick={() => cycle(setValid, valid)} />
        <UploadSlot index={5} label={LABELS[4]} example={PHOTOS[4]} error="Sky is not visible" />
        <UploadSlot index={3} label={LABELS[2]} value={PHOTOS[2]} status="filled" busy />
      </div>
      <p className="dsx__note">Empty, filled, valid, error, processing.</p>
    </Section>
  );
}

function Inputs() {
  const [text, setText] = useState("");
  const [address, setAddress] = useState("");
  const [link, setLink] = useState("");
  const [n, setN] = useState(FS.inputs.length);
  const [sw, setSw] = useState(true);
  const cats = ["Cinematic", "Transitions", "Push In", "Horizontal"];
  const [choice, setChoice] = useState(cats[0]);
  const [play, setPlay] = useState(false);
  return (
    <Section id="inputs" title="Typed input" note="Same shell as the slot.">
      <div className="dsx__grid dsx__grid--inputs">
        <TypedInput kind="text" index={1} label="Listing title" placeholder={SHOOTS[0].name} value={text} onChange={setText} />
        <TypedInput kind="address" index={2} label="Address" placeholder="Street, city" value={address} onChange={setAddress} valid={address.length > 5} />
        <TypedInput kind="link" index={3} label="Furniture catalog link" placeholder="https://" value={link} onChange={setLink} help="Paste a product page." />
        <TypedInput kind="number" index={4} label="Photos" value={n} onChange={setN} min={1} max={12} />
        <TypedInput kind="toggle" index={5} label="Vacant home" value={sw} onChange={setSw} />
        <TypedInput kind="choice" index={6} label="Style" value={choice} onChange={setChoice} options={cats.map((c) => ({ value: c, label: c }))} />
        <TypedInput kind="audio" index={7} label="Music" value={play} onChange={setPlay} audio={{ name: "Sunrise Autumn", duration: 24 }} />
        <TypedInput kind="text" index={8} label="Agent name" value="" onChange={() => {}} error="Add a name" />
      </div>
    </Section>
  );
}

function Strip() {
  const [items, setItems] = useState(SLOTS.map((s) => ({ id: s.id, label: s.label, value: s.thumb, alt: s.alt, status: "valid" })));
  return (
    <Section id="strip" title="Sortable slot strip" note="Drag a handle, or focus it and press Space then the arrow keys. Numbers follow the new order.">
      <SortableSlotStrip items={items} onReorder={setItems} />
    </Section>
  );
}

function TabsDemo() {
  return (
    <Section id="tabs" title="Tabs">
      <DsTabs defaultValue="inputs">
        <DsTabsList>
          <DsTabsTrigger value="inputs">Inputs</DsTabsTrigger>
          <DsTabsTrigger value="result">Result</DsTabsTrigger>
          <DsTabsTrigger value="feed">Feed</DsTabsTrigger>
        </DsTabsList>
        <DsTabsContent value="inputs">{FS.inputs.length} photos in, one video out.</DsTabsContent>
        <DsTabsContent value="result">{FS.output.durationSeconds.toFixed(1)} seconds, {FS.output.timeline.length} shots.</DsTabsContent>
        <DsTabsContent value="feed">48 recreations.</DsTabsContent>
      </DsTabs>
    </Section>
  );
}

function SheetDemo() {
  const [open, setOpen] = useState(false);
  return (
    <Section id="sheet" title="Sheet" note="Phones: a bottom sheet that opens at 40% and drags up to 90%. 600px and up: a right side panel.">
      <DsButton variant="secondary" onClick={() => setOpen(true)}>Open sheet</DsButton>
      <Sheet open={open} onOpenChange={setOpen} title={FS.name} description={`Tool by ${FS.creator}`}>
        <div className="dsx__row">
          {Object.entries(TOOL_GLYPHS).map(([id, g]) => <Chip key={id} icon={g.icon}>{g.label}</Chip>)}
        </div>
        <div className="dsx__grid" style={{ marginTop: 16 }}>
          {SLOTS.map((s) => <UploadSlot key={s.id} index={s.index} label={s.label} value={s.thumb} status="valid" />)}
        </div>
      </Sheet>
    </Section>
  );
}

function Media() {
  const [a, b, c, d] = ALL_ASSETS;
  return (
    <Section id="media" title="Media card and rank badge" note="Photos and video keep their own ratio. Credits sit below the media.">
      <div className="dsx__grid dsx__grid--media">
        <MediaCard src={a.after} before={a.before} alt={a.alt} tool={{ type: a.tool.type, name: a.tool.name }} shotBy={a.author} toolBy={a.tool.creator} badge={<RankBadge rank={1} />} />
        <MediaCard video={FS.output.src} poster={FS.output.poster} alt={FS.name} tool={{ type: FS.type, name: FS.name }} shotBy="@jason" toolBy={FS.creator} badge={<RankBadge rank={2} />} />
        <MediaCard src={c.after} alt={c.alt} tool={{ type: c.tool.type, name: c.tool.name }} shotBy={c.author} toolBy={c.tool.creator} badge={<RankBadge rank={8} />} />
        <MediaCard src={d.after} alt={d.alt} tool={{ type: d.tool.type, name: d.tool.name }} shotBy={d.author} toolBy={d.tool.creator} />
      </div>
      <div className="dsx__row" style={{ marginTop: 16 }}>
        {[1, 2, 3, 7, 42, 250].map((r) => <RankBadge key={r} rank={r} />)}
      </div>
    </Section>
  );
}

// The editor parts, in a contained frame instead of full screen.
function EditorDemo() {
  const [sec, setSec] = useState("adjust");
  const [v, setV] = useState({ exposure: 0, contrast: 0, glow: 40 });
  const [lights, setLights] = useState(true);
  const [split, setSplit] = useState(false);
  const fmt = (x) => (x > 0 ? "+" : x < 0 ? "−" : "") + Math.abs(x);
  const filter = `brightness(${1 + v.exposure * 0.22 + (v.glow - 40) / 500}) contrast(${1 + v.contrast / 220})`;
  return (
    <Section id="editor" title="Editor shell, icon rail, settings section, slider and canvas toolbar" note="Stage 3, Refine. The top bar holds the tool name, the step indicator and history only. Generate lives under the inputs in stage 1, never in the top bar. Rail sections switch with arrow keys. Double-click a slider to reset it.">
      <div className="dsx__edframe">
        <EditorShell className="ds-ed--inline" label="Editor demo" versionsOpen={false}
          top={<><span style={{ fontSize: 14, fontWeight: 500 }}>{FS.name}</span><StageSteps current="refine" done={["add", "gen"]} canGo={() => false} /><div style={{ display: "flex", justifyContent: "flex-end" }}><ToolbarButton icon={Undo2} label="Undo" /><ToolbarButton icon={Redo2} label="Redo" disabled /></div></>}
          rail={<IconRail value={sec} onChange={setSec} items={[{ id: "inputs", label: "Inputs", icon: Images }, { id: "adjust", label: "Adjust", icon: SlidersHorizontal }, { id: "light", label: "Light", icon: Lightbulb }, { id: "sky", label: "Sky", icon: Cloud }, { id: "style", label: "Style", icon: Palette }]} />}
          panel={
            <SettingsSection id="dsx-ed" title={sec === "light" ? "Light" : "Adjust"} action={<button type="button" className="ds-ctool__btn" onClick={() => setV({ exposure: 0, contrast: 0, glow: 40 })}>Reset</button>}>
              <Slider id="dsx-exp" label="Exposure" value={v.exposure} min={-2} max={2} step={0.1} def={0} format={(x) => `${fmt(+x.toFixed(1))} EV`} onChange={(x) => setV((o) => ({ ...o, exposure: x }))} />
              <Slider id="dsx-con" label="Contrast" value={v.contrast} min={-100} max={100} def={0} format={fmt} onChange={(x) => setV((o) => ({ ...o, contrast: x }))} />
              <Slider id="dsx-glow" label="Window glow" value={v.glow} def={40} format={(x) => `${x}%`} onChange={(x) => setV((o) => ({ ...o, glow: x }))} />
              <Switch id="dsx-lights" label="Interior lights" hint="Turn on lamps and fixtures" checked={lights} onChange={setLights} />
            </SettingsSection>
          }
          canvas={
            <div style={{ position: "absolute", inset: 0 }}>
              <img src={PHOTOS[3]} alt={LABELS[3]} style={{ position: "absolute", inset: "24px 24px 80px", width: "calc(100% - 48px)", height: "calc(100% - 104px)", objectFit: "contain", filter: split ? "none" : filter }} />
              <div style={{ position: "absolute", left: 0, right: 0, bottom: 16, display: "flex", justifyContent: "center" }}>
                <CanvasToolbar>
                  <ToolbarGroup><ToolbarButton icon={Minus} label="Zoom out" /><ToolbarButton label="Zoom level"><span className="ds-mono">100%</span></ToolbarButton><ToolbarButton icon={Plus} label="Zoom in" /><ToolbarButton icon={Maximize} label="Fit" /></ToolbarGroup>
                  <ToolbarGroup><ToolbarButton icon={Eye} label="Before" pressed={split} onClick={() => setSplit((x) => !x)}><span>Before</span></ToolbarButton><ToolbarButton icon={Columns2} label="Split compare" /></ToolbarGroup>
                  <ToolbarGroup><span className="ds-mono" style={{ fontSize: 13, color: "var(--text-2)", padding: "0 8px" }}>1600 × 1067</span></ToolbarGroup>
                </CanvasToolbar>
              </div>
            </div>
          }
          versions={<div />} />
      </div>
    </Section>
  );
}

function VoteDemo() {
  const [pick, setPick] = useState(null);
  const [x, y] = [ALL_ASSETS[0], ALL_ASSETS[5]];
  return (
    <Section id="vote" title="Rate card" note="Pick the better shot. The choice scales and takes a mint border.">
      <VotePair
        value={pick}
        onChange={setPick}
        options={[
          { id: "a", src: x.after, alt: x.alt, label: `${x.tool.name}, ${x.author}` },
          { id: "b", src: y.after, alt: y.alt, label: `${y.tool.name}, ${y.author}` },
        ]}
      />
      <div className="dsx__row" style={{ marginTop: 12 }}>
        <DsButton variant="ghost" onClick={() => setPick(null)}>Reset</DsButton>
      </div>
    </Section>
  );
}

const COST = { low: 4, mid: 8, high: 12 };
const STRENGTH = [{ value: "low", label: "Low" }, { value: "mid", label: "Mid" }, { value: "high", label: "High" }];

function GenerateDemo() {
  const [strength, setStrength] = useState("mid");
  const [busy, setBusy] = useState(false);
  const [photos, setPhotos] = useState(FS.inputs.length);
  return (
    <Section id="generate" title="Generate button and step slider" note="Cost sits inside the button. Slide to a stop to change it.">
      <div className="dsx__grid dsx__grid--inputs">
        <StepSlider index={1} label="Strength" stops={STRENGTH} value={strength} onChange={setStrength} />
        <StepSlider index={2} label="Photos" stops={[1, 2, 3, 4, 5].map((n) => ({ value: n, label: String(n) }))} value={photos} onChange={setPhotos} />
      </div>
      <div className="dsx__row" style={{ marginTop: 16 }}>
        <GenerateButton cost={COST[strength]} busy={busy} onClick={() => { setBusy(true); setTimeout(() => setBusy(false), 2400); }} />
        <GenerateButton cost={0} disabled />
      </div>
    </Section>
  );
}

function DropDemo() {
  const [v, setV] = useState(null);
  return (
    <Section id="drop" title="Drop zone" note="Drop a photo, click, or pick from your shoots. The slot is 16:9 and these photos are 3:2, so the cropper opens. Nothing is uploaded.">
      <div className="dsx__drop">
        <DropZone index={1} label={LABELS[0]} hint={FS.inputs[0].description} example={PHOTOS[0]} aspect={16 / 9}
          shoots={SHOOTS} samples={[PHOTOS[0], PHOTOS[1], PHOTOS[2]]} value={v} onChange={setV} />
      </div>
    </Section>
  );
}

function PickerDemo() {
  const [ratio, setRatio] = useState("16:9");
  const [look, setLook] = useState(DATA.tools.find((t) => t.id === "model-twilight-golden")?.title ?? "Natural");
  const looks = DATA.tools.filter((t) => t.kind === "models").slice(0, 4).map((t) => ({ value: t.title, label: t.title, meta: t.creator }));
  return (
    <Section id="picker" title="Picker tray" note="Popover from md up. Bottom sheet on phones.">
      <div className="dsx__row">
        <PickerTray label="Ratio" icon={Frame} value={ratio} title="Aspect ratio">
          {({ close }) => <PickerList value={ratio} onChange={setRatio} close={close} options={[
            { value: "16:9", label: "Wide", meta: "16:9" }, { value: "3:2", label: "Photo", meta: "3:2" }, { value: "1:1", label: "Square", meta: "1:1" }]} />}
        </PickerTray>
        <PickerTray label="Photo model" value={look} title="Photo model">
          {({ close }) => <PickerList value={look} onChange={setLook} close={close} options={looks} />}
        </PickerTray>
      </div>
    </Section>
  );
}

function MentionDemo() {
  const slots = SLOTS;
  const [value, setValue] = useState([]);
  const [flash, setFlash] = useState(null);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const point = (id) => {
    setFlash(id);
    document.getElementById(`dsx-ment-${id}`)?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setFlash(null), 1200);
  };
  const used = value.filter((s) => s.slot).length;
  return (
    <Section id="mention" title="Mention field" note="Type @ to add a photo. Click a pill to find its slot.">
      <MentionField index={1} label="Move" slots={slots} onChange={setValue} onPointSlot={point}
        defaultValue={[{ text: "Push in from " }, { slot: slots[0].id }, { text: " to " }, { slot: slots[3].id }, { text: " " }]} />
      <div className="dsx__mini" style={{ marginTop: 12 }}>
        {slots.map((s) => (
          <div id={`dsx-ment-${s.id}`} key={s.id} data-flash={flash === s.id} className="ds-slot-wrap">
            <UploadSlot index={s.index} label={s.label} value={s.thumb} status="valid" />
          </div>
        ))}
      </div>
      <p className="dsx__note ds-mono" style={{ marginTop: 8 }}>{used} photos mentioned</p>
    </Section>
  );
}

function ResultDemo() {
  const [fb, setFb] = useState(null);
  const [state, setState] = useState("done");
  const [p, setP] = useState(0);
  const run = () => {
    setState("loading"); setP(0);
    let n = 0;
    const t = setInterval(() => {
      n += 0.05; setP(Math.min(1, n));
      if (n >= 1) { clearInterval(t); setTimeout(() => setState("done"), 200); }
    }, 130);
  };
  useEffect(() => { run(); }, []);
  return (
    <Section id="result" title="Generation loading and feedback" note="Mint bits drift over the dimmed input photo while the step bar fills, then the result wipes in. Reduced motion keeps the bar and crossfades.">
      <div className="dsx__drop">
        <GenerationLoading input={PAIR.before} result={PAIR.after} state={state} progress={p} alt={`${PAIR.name} result`} />
        <div className="dsx__row" style={{ marginTop: 8, justifyContent: "space-between" }}>
          <ResultFeedback value={fb} onChange={setFb} counts={{ up: 128, down: 3 }} />
          <DsButton variant="ghost" onClick={run}>Replay</DsButton>
        </div>
        <div style={{ marginTop: 8 }}>
          <CreditChip tool={{ type: FS.type, id: FS.catalogId, name: FS.name }} creator={FS.creator} from="post-002" />
        </div>
      </div>
    </Section>
  );
}

function MasonryDemo() {
  return (
    <Section id="masonry" title="Masonry grid" note="One column on phones, up to five on wide screens. Tiles keep their own ratio.">
      <MasonryGrid>
        {ALL_ASSETS.map((a, i) => (
          <MediaCard key={a.id} src={a.after} alt={a.alt} tool={{ type: a.tool.type, name: a.tool.name }} shotBy={a.author} toolBy={a.tool.creator}
            badge={i === 0 ? <RankBadge rank={1} /> : i === 4 ? <RankBadge rank={5} /> : null} />
        ))}
      </MasonryGrid>
    </Section>
  );
}

// Real posts and shoots from data.js, through the same snapshot shape useToolPrefill returns.
const POSTS = DATA.posts;
function resolvePost(id) {
  const post = POSTS.find((p) => p.id === id);
  if (!post) return null;
  const shoot = DATA.shoots.find((s) => s.id === post.shootId);
  const asset = shoot?.assets.find((a) => a.id === post.assetId) ?? shoot?.assets[0];
  if (!asset) return null;
  return { postId: id, toolId: asset.toolId, inputs: [{ src: asset.before, alt: asset.alt }], settings: { author: post.author } };
}
function DeepLinkDemo() {
  const p = useToolPrefill({ resolve: resolvePost });
  const tool = { type: FS.type, id: FS.catalogId };
  const demo = POSTS.find((x) => x.assetId) ?? POSTS[0];
  return (
    <Section id="deeplink" title="Deep links" note="Parsed from the hash query and the search string. Not wired into any page yet.">
      <div className="dsx__row">
        <a className="dsx__link" href={`#/design-system?from=${demo.id}`}>?from={demo.id}</a>
        <a className="dsx__link" href="#/design-system?from=unknown">?from=unknown</a>
        <a className="dsx__link" href="#/design-system?sample=1">?sample=1</a>
        <a className="dsx__link" href="#/design-system">Clear</a>
      </div>
      <pre className="dsx__pre ds-mono">{JSON.stringify({ from: p.from, sample: p.sample, status: p.status, inputs: p.snapshot?.inputs?.length ?? 0, author: p.snapshot?.settings?.author ?? null }, null, 1)}</pre>
      <p className="dsx__note ds-mono">{buildToolHref(tool, { from: demo.id })}</p>
    </Section>
  );
}

// Every badge at every tier, then locked, at 64px, plus the 28px row and the 120px detail size.
function BadgesDemo() {
  const groups = [["ranks", "Ranks, shield"], ["craft", "Craft, round seal"], ["community", "Community, hexagon"]];
  return (
    <Section id="badges" title="Badges" note="Hand-built SVG, duotone on a neutral base. Copper is tier 1, steel tier 2, mint the top tier and Held #1 only. Locked is grey at 40%.">
      {groups.map(([cat, label]) => (
        <div key={cat} className="dsx-badges">
          <p className="dsx-badges__h">{label}</p>
          <ul className="dsx-badges__grid">
            {BADGES.filter((b) => b.category === cat).flatMap((b) => [
              ...(b.tiers ? b.tiers.map((t, i) => ({ b, tier: i, label: t.label })) : [{ b, tier: 0, label: null }]),
              { b, tier: 0, label: "Locked", locked: true },
            ]).map(({ b, tier, label, locked }) => (
              <li key={b.id + tier + (locked ? "l" : "")}>
                <Badge id={b.id} tier={tier} locked={locked} size={64} />
                <span className="dsx-badges__name">{b.name}</span>
                <span className="dsx-badges__tier ds-mono">{label || "One level"}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
      <div className="dsx-badges__sizes">
        <Badge id="held1" tier={2} size={120} /><Badge id="twilight" tier={1} size={64} /><Badge id="drone" size={32} />
        <span className="dsx-badges__row"><Badge id="held1" tier={2} size={28} /><Badge id="streak" tier={1} size={28} /><Badge id="recreated" tier={0} size={28} /></span>
      </div>
    </Section>
  );
}

// Editor stage 1 and 2 pieces: an empty and a filled input slot, the tips card and the generate bar.
function EditorStageDemo() {
  const photo = PHOTOS?.[0]?.src || PAIR?.before;
  const [filled, setFilled] = useState(true);
  return (
    <Section id="editor-stages" title="Editor stages: InputSlot, TipsCard and GenerateBar" note="Stage 1 shows the slots large and in order, tips beside them, and Generate right under the slots. The rail, panel and Versions arrive only in stage 3.">
      <div className="dsx-stage">
        <StageSteps current="add" done={[]} canGo={() => false} />
        <ol className="iso-islots" data-layout="brackets" style={{ marginTop: 16, padding: 0, display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 16 }}>
          <InputSlot index={0} name="Middle exposure" hint="RAW or JPEG" required src={filled ? photo : null} origin={filled ? "Example" : null} onPick={() => setFilled(true)} onClear={() => setFilled(false)} onFile={() => setFilled(true)} handle={{}} />
          <InputSlot index={1} name="Darker bracket" hint="2 stops under the middle" required={false} onPick={() => {}} onFile={() => {}} />
        </ol>
        <div className="dsx-stage__row">
          <TipsCard tips={[["Aperture", "Shoot 3 to 5 brackets, 2 stops apart"], ["Move", "Keep the tripod still between brackets"], ["Lightbulb", "Turn on every interior light"]]} good={{ src: photo, label: "Level and evenly exposed" }} avoid={{ src: photo, label: "Tilted and underexposed" }} />
          <TipsCard collapsed tips={[["Aperture", "Shoot 3 to 5 brackets, 2 stops apart"], ["Move", "Keep the tripod still between brackets"]]} />
        </div>
        <GenerateBar filled={filled ? 1 : 0} need={1} cost={5} credits={240} onGenerate={() => {}} secondary={<DsButton variant="secondary">Use example photos</DsButton>} />
      </div>
    </Section>
  );
}

function ToastDemo() {
  const toast = useToast();
  return (
    <Section id="toast" title="Toast" note="Glass, bottom center, 4 seconds.">
      <div className="dsx__row">
        <DsButton variant="secondary" onClick={() => toast("Link copied")}>Show toast</DsButton>
        <DsButton variant="secondary" onClick={() => toast(`Add all ${FS.inputs.length} photos`, "error")}>Show error</DsButton>
      </div>
    </Section>
  );
}

function FaceSafeNote() {
  const on = new URLSearchParams(location.search).get("facesafe") === "1";
  return (
    <Section id="facesafe" title="Face-safe zone" note="Top right 34% by 26% on vertical screens. No actions or focal points there.">
      <a className="dsx__link" href={on ? `./index.html#/design-system` : `./index.html?facesafe=1#/design-system`}>
        {on ? "Hide the outline" : "Show the outline"}
      </a>
    </Section>
  );
}

export function DesignSystem() {
  return (
    <ToastProvider>
      <main className="dsx" id="design-system">
        <a className="dsx__back" href="#/feed">
          <ArrowLeft size={16} strokeWidth={1.5} aria-hidden="true" /><span>Back to Your feed</span>
        </a>
        <header className="dsx__head">
          <p className="dsx__eyebrow ds-mono">ISO Room by AutoHDR, design system</p>
          <h1 className="dsx__h1">Foundation</h1>
          <p className="dsx__note">Tokens and components for the tool pages and Your feed. Review at phone and desktop widths.</p>
          <a className="dsx__link" href="#/video-presets">Back to the Models marketplace</a>
        </header>
        <Tokens />
        <Buttons />
        <Follows />
        <ActivityShowcase />
        <ToolLogosShowcase />
        <Chips />
        <Slots />
        <Strip />
        <Inputs />
        <TabsDemo />
        <SheetDemo />
        <Media />
        <VoteDemo />
        <EditorDemo />
        <GenerateDemo />
        <DropDemo />
        <PickerDemo />
        <MentionDemo />
        <ResultDemo />
        <AiShowcase />
        <MasonryDemo />
        <DeepLinkDemo />
        <EditorStageDemo />
        <BadgesDemo />
        <ToastDemo />
        <FaceSafeNote />
        <div className="ds-thumb-bar dsx__bar ds-glass">
          <DsButton variant="primary" style={{ width: "100%" }}>Generate</DsButton>
        </div>
      </main>
    </ToastProvider>
  );
}
