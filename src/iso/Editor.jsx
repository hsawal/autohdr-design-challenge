import { ToolLogo } from "./toolLogos";
import React, { Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { DndContext, KeyboardSensor, PointerSensor, TouchSensor, closestCenter, useSensor, useSensors } from "@dnd-kit/core";
import { SortableContext, arrayMove, horizontalListSortingStrategy, rectSortingStrategy, sortableKeyboardCoordinates, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  ChevronRight, Cloud, Columns2, Eye, Frame, ImagePlus, Layers, Lightbulb, Maximize, Minus, PanelRightClose, PanelRightOpen, Pause, Play,
  Plus, Redo2, Repeat2, RotateCcw, Send, SlidersHorizontal, Palette, Undo2, X, History, Film } from "lucide-react";
import {
  CanvasToolbar, DsButton, EditorShell, GenProgress, GenSweep, Icon, IconRail, RevealWipe, Segmented, SettingsSection, Sheet, Slider, SplitWipe, Switch, ToolGlyph, ToolbarButton, ToolbarGroup, useTimedProgress, useToast,
} from "@/shared/design";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";
import { ConfirmDialog } from "./Confirm";
import { catsOf, inputModeOf, metaLine } from "./categories";
import { setLeaveGuard } from "./nav";
import { CLOCK, ME, TYPE_BY_ID, basePosts, downloadFile, editHref, findTool, originalPost, pickShoots, toolHref } from "./data";
import { actions, useStore } from "./store";
import { usePosts } from "./posts";
import { useShare } from "./ShareSheet";
import { Avatar, pad2, useActiveSegment } from "./ui";
import { FitImg } from "./media";
import { tipsFor } from "./toolTips";
import { GenerateBar, InputSlot, PromptBar, ResultBar, StageSteps, TipsCard } from "./stage";
import {
  FORMATS, GEN_STEPS, PHOTO_ASPECTS, RESOLUTIONS, SKIES, SKY_LAYER, SLIDERS, VIDEO_DURATIONS, cssFilter, defaultsFor, prefillFromPost, sectionsFor, shortHint,
} from "./toolParams";

export { editHref };

// The editor is three stages. 1 Add photos: the canvas is an input workspace with the tool's slots, tips and
// the Generate bar right under the slots. 2 Generate: the generating animation over the dimmed input.
// 3 Refine: only once a result exists, the rail, the settings panel and Versions slide in, with a
// "Describe a change" bar and the result actions under the canvas.

const SECTION_META = {
  adjust: { label: "Adjust", icon: SlidersHorizontal },
  light: { label: "Light", icon: Lightbulb },
  sky: { label: "Sky", icon: Cloud },
  style: { label: "Style", icon: Palette },
  output: { label: "Output", icon: Frame },
  versions: { label: "Versions", icon: History },
};
const typing = (el) => el && (/^(input|textarea|select)$/i.test(el.tagName) || el.isContentEditable) && el.type !== "range";
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
let uid = 0;
const slotId = () => `s${Date.now().toString(36)}${uid++}`;

export function EditPage({ route }) {
  const tool = findTool(route.id);
  if (!tool) {
    return (
      <div className="iso-page"><h1 className="iso-h1">Tool not found</h1><p className="iso-sub">That tool is not in ISO Room. Pick another one in Tools.</p>
        <a className="ds-btn ds-btn--secondary" href="#/tools">Browse tools</a></div>
    );
  }
  const from = route.query.get("from");
  return <EditorInner key={`${tool.id}|${from || ""}`} tool={tool} from={from} sample={route.query.get("sample") === "1"} go={route.query.get("go") === "1"} />;
}

// ---------- input slots ----------
// A photo model that takes brackets gets a middle exposure plus optional darker and brighter frames (up to 5).
const BRACKETS = ["Middle exposure", "Darker bracket", "Brighter bracket", "Darkest bracket", "Brightest bracket"];
const BRACKET_HINTS = ["RAW or JPEG, the one that looks right", "2 stops under the middle", "2 stops over the middle", "4 stops under", "4 stops over"];
export function takesBrackets(tool) {
  const named = tool.inputs.filter((i) => i.kind !== "audio");
  return tool.type === "photo-models" && named.length === 1 && /bracket/i.test(`${named[0].name} ${named[0].description} ${tool.inputMode || ""}`);
}
// Named slots keep their name and position. Reordering moves the photos between positions.
function slotSpecs(tool, count) {
  const named = tool.inputs.filter((i) => i.kind !== "audio");
  if (tool.collection) {
    const n = Math.max(8, Math.min(12, tool.collectionExamples.length || 8));
    const need = Math.min(8, tool.collectionExamples.length || 8);
    return Array.from({ length: n }, (_, i) => ({ name: `Photo ${i + 1}`, description: named[0]?.description || "", required: i < need, example: tool.collectionExamples[i]?.src, kind: "photo" }));
  }
  if (takesBrackets(tool)) {
    return Array.from({ length: Math.max(3, Math.min(5, count || 3)) }, (_, i) => ({
      name: BRACKETS[i], hint: BRACKET_HINTS[i], description: i ? "Optional. 2 stops from the middle exposure." : named[0].description, required: i === 0,
      example: i === 0 ? named[0].example || tool.before : undefined, kind: "photo",
    }));
  }
  // Video presets follow the starter's input mode. The example's own inputs still drive playback sync.
  const mode = inputModeOf(tool);
  const first = named[0], last = named[named.length - 1];
  const frame = (name, src, description) => ({ name, description, required: true, example: src, kind: "photo" });
  if (mode === "Just End Frame") return [frame("End frame", last?.example || tool.poster, "The frame the clip ends on.")];
  if (mode === "Just Start Frame") return [frame("Start frame", first?.example || tool.poster, "The frame the clip starts from.")];
  if (mode === "Start Frame + End Frame") return [frame("Start frame", first?.example, "The frame the clip starts from."), frame("End frame", last?.example, "The frame the clip ends on.")];
  return named.map((s) => ({ name: s.name, description: s.description, required: true, example: s.example || (named.length === 1 ? tool.before : undefined), kind: s.kind === "video" ? "video" : "photo" }));
}
// True when one photo is everything the tool needs, so Upload can start generating right away.
// Brackets, collections and multi-photo tools open on Add photos instead.
export function oneShot(tool) {
  if (tool.collection || takesBrackets(tool)) return false;
  const specs = slotSpecs(tool);
  return specs.filter((s) => s.required).length === 1 && specs[0]?.kind === "photo";
}
const layoutOf = (tool, specs) => (tool.collection ? "grid" : takesBrackets(tool) ? "brackets" : specs.length === 1 ? "single" : "row");

// The result for a set of inputs. A photo keeps its own pair: the tool example, the source post,
// or any kit post that edited the same original. Unknown photos get the live filters only.
function outputFor(tool, slots, fromPost, posts) {
  const first = slots.find((s) => s.src)?.src;
  if (tool.type.startsWith("video")) {
    const item = fromPost?.items.find((i) => i.toolId === tool.id && i.video) || null;
    return item
      ? { video: item.video, poster: item.poster, timeline: item.timeline, duration: item.duration, before: first }
      : { video: tool.video, poster: tool.poster, timeline: tool.timeline, duration: tool.duration, before: first };
  }
  if (!first) return null;
  const pools = [fromPost?.items || [], ...posts.map((p) => p.items)];
  if (tool.before === first && tool.after) return { src: tool.after, before: first, paired: true };
  for (const items of pools) {
    const hit = items.find((i) => !i.video && i.toolId === tool.id && (i.before === first || i.inputs?.[0]?.src === first));
    if (hit) return { src: hit.src, before: first, paired: true };
  }
  for (const p of basePosts) {
    const hit = p.items.find((i) => !i.video && i.before === first);
    if (hit) return { src: hit.src, before: first, paired: true };
  }
  return { src: first, before: first, paired: false };
}

// "Describe a change": plain words become small, visible setting changes for the next version.
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
function paramsFromPrompt(p, text) {
  const t = text.toLowerCase();
  const n = JSON.parse(JSON.stringify(p));
  if (/warm/.test(t)) { n.adjust.temp = clamp(n.adjust.temp + 600, 3000, 8000); n.light.warmth = clamp(n.light.warmth - 200, 2200, 4500); }
  if (/cool|colder|crisp/.test(t)) n.adjust.temp = clamp(n.adjust.temp - 600, 3000, 8000);
  if (/dramatic|drama|moody sky/.test(t)) { n.sky.preset = "dusk"; n.sky.clouds = clamp(n.sky.clouds + 25, 0, 100); n.adjust.contrast = clamp(n.adjust.contrast + 14, -100, 100); }
  if (/bright/.test(t)) { n.adjust.exposure = clamp(+(n.adjust.exposure + 0.3).toFixed(1), -2, 2); n.adjust.shadows = clamp(n.adjust.shadows + 15, -100, 100); n.light.interior = true; }
  if (/dark|moodier/.test(t)) n.adjust.exposure = clamp(+(n.adjust.exposure - 0.3).toFixed(1), -2, 2);
  if (/less cloud|clear sky|no cloud/.test(t)) n.sky.clouds = clamp(n.sky.clouds - 25, 0, 100);
  if (/more cloud/.test(t)) n.sky.clouds = clamp(n.sky.clouds + 25, 0, 100);
  if (/lawn|grass|green/.test(t)) n.style.strength = clamp(n.style.strength + 10, 0, 100);
  if (/window/.test(t)) n.light.glow = clamp(n.light.glow + 15, 0, 100);
  return n;
}

function SortableSlot({ slot, spec, index, onPick, onClear, onFile, size }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: slot.id });
  return (
    <InputSlot rootRef={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition }} handle={{ ...attributes, ...listeners }} dragging={isDragging}
      index={index} name={spec.name} hint={spec.hint || shortHint(spec.description, spec.name)} required={spec.required} kind={spec.kind} src={slot.src} origin={slot.origin}
      onPick={onPick} onClear={onClear} onFile={onFile} size={size} />
  );
}

// Stage 1: the slots, large and in order, then the Generate bar; tips on the right from 1200px.
function InputStage({ tool, specs, layout, slots, update, onPick, fromPost, ready, filled, need, credits, running, onGenerate, onSamples, wide, compact, onAddBracket, onUseOwn }) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const ids = slots.map((s) => s.id);
  const onDragEnd = ({ active, over }) => {
    if (!over || active.id === over.id) return;
    update((d) => ({ ...d, slots: arrayMove(d.slots, ids.indexOf(active.id), ids.indexOf(over.id)) }));
  };
  const setSlot = (i, src, origin = null) => update((d) => ({ ...d, slots: d.slots.map((x, k) => (k === i ? { ...x, src, origin } : x)) }));
  const t = tipsFor(tool);
  const goodSrc = specs[0]?.example || tool.before || tool.poster;
  const tips = <TipsCard tips={t.tips} good={{ src: goodSrc, label: t.good }} avoid={{ src: goodSrc, label: t.avoid }} collapsed={compact} />;
  const allSamples = specs.every((s, i) => !s.example || slots[i]?.src === s.example);
  const title = layout === "grid" ? `Add ${need} to ${specs.length} photos` : layout === "brackets" ? "Add your photo or brackets" : specs.length > 1 ? `Add your ${specs.length} photos` : `Add your ${specs[0]?.kind === "video" ? "clip" : "photo"}`;
  const note = layout === "grid" ? "They play in this order. Drag to reorder." : layout === "brackets" ? "One photo works. Brackets 2 stops apart give the cleanest window pull." : specs.length > 1 ? "In this order. Drag a photo to reorder." : shortHint(specs[0]?.description, specs[0]?.name);
  return (
    <div className="iso-instage" data-layout={layout}>
      <div className="iso-instage__main">
        {fromPost && (
          <p className="iso-recchip" title={`Recreating ${fromPost.handle}`}>
            <Icon icon={Repeat2} size={16} /><span className="iso-recchip__t">Recreating <b>{fromPost.handle}</b></span><span aria-hidden="true">·</span>
            <button type="button" className="iso-textbtn" onClick={onUseOwn}>Use your own photos</button>
          </p>
        )}
        <div className="iso-instage__head">
          {inputModeOf(tool) && <p className="iso-spec__bring iso-instage__mode" aria-label="You bring"><span><Icon icon={Film} size={14} />{inputModeOf(tool)}</span></p>}
          <h1 className="iso-instage__h">{title}</h1>
          <p className="iso-sub">{note}</p>
        </div>
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
          <SortableContext items={ids} strategy={layout === "row" || layout === "brackets" ? horizontalListSortingStrategy : rectSortingStrategy}>
            <ol className="iso-islots" data-layout={layout} data-n={slots.length} data-wrap={layout === "row" && slots.length >= 4 && !compact ? "" : undefined} aria-label="Inputs, in order"
              style={layout === "row" && !compact ? { "--cols": `repeat(${slots.length - 1}, minmax(0, 1fr) 20px) minmax(0, 1fr)`, "--n": slots.length }
                : layout === "brackets" ? { "--n": slots.length } : undefined}>
              {slots.map((s, i) => (
                <Fragment key={s.id}>
                  <SortableSlot slot={s} spec={specs[i]} index={i} size={layout === "single" ? "lg" : "md"} onPick={() => onPick(i)}
                    onClear={() => setSlot(i, null)} onFile={(f) => setSlot(i, URL.createObjectURL(f), "your files")} />
                  {layout === "row" && i < slots.length - 1 && <li className="iso-islots__arrow" aria-hidden="true"><Icon icon={ChevronRight} size={20} /></li>}
                </Fragment>
              ))}
              {/* The next bracket is an empty tile in the same grid. */}
              {layout === "brackets" && slots.length < 5 && (
                <li className="iso-islot iso-islot--add">
                  <div className="iso-islot__head"><span className="iso-islot__n ds-mono">{String(slots.length + 1).padStart(2, "0")}</span><span className="iso-islot__name">Another bracket</span><span className="iso-islot__req">Optional</span></div>
                  <button type="button" className="iso-islot__zone iso-islot__addbtn" onClick={onAddBracket}><Icon icon={Plus} size={24} /><span>Add a bracket</span></button>
                </li>
              )}
            </ol>
          </SortableContext>
        </DndContext>
        {!wide && !compact && tips}
        {compact && tips}
        <GenerateBar filled={filled} need={need} cost={tool.cost} credits={credits} running={running} onGenerate={onGenerate} sticky={compact}
          secondary={!allSamples && specs.some((s) => s.example) ? <DsButton variant="secondary" className="iso-genbar__sec" onClick={onSamples} aria-label="Use example photos"><Icon icon={Layers} size={18} /><span className="iso-genbar__sectext"><span className="iso-lbl-long">Use example photos</span><span className="iso-lbl-short">Examples</span></span></DsButton> : null} />
      </div>
      {wide && <aside className="iso-instage__side">{tips}</aside>}
    </div>
  );
}

function EditorInner({ tool, from, sample, go = false }) {
  const toast = useToast();
  const share = useShare();
  const posts = usePosts();
  const credits = useStore((s) => s.credits);
  const gallery = useStore((s) => s.gallery);
  const compact = useMediaQuery("(max-width: 599px)");
  const wide = useMediaQuery("(min-width: 1200px)");
  const isVideo = tool.type.startsWith("video");
  const fromPost = useMemo(() => (!from ? null : from === `orig-${tool.id}` ? originalPost(tool) : posts.find((p) => p.id === from) || null), [from, posts.length]);
  const sections = useMemo(() => sectionsFor(tool).filter((s) => s !== "inputs"), [tool.id]);

  // ----- the document: slots and params, with undo history -----
  const initial = useMemo(() => {
    const specs0 = slotSpecs(tool);
    const params = fromPost ? prefillFromPost(fromPost, tool) : defaultsFor(tool);
    let srcs = specs0.map(() => null);
    const item = fromPost && (fromPost.items.find((i) => i.toolId === tool.id) || fromPost.items[0]);
    if (item?.inputs?.length) srcs = specs0.map((_, i) => item.inputs[i]?.src || null);
    else if (item?.before) srcs[0] = item.before;
    let pending = null;
    try { pending = sessionStorage.getItem("isoroom.pending"); if (pending) sessionStorage.removeItem("isoroom.pending"); } catch { /* ignore */ }
    if (pending && !srcs[0]) srcs[0] = pending;
    if (sample) srcs = specs0.map((s) => s.example || null);
    const origin = item?.inputs?.length || item?.before ? fromPost.handle : sample ? "Example" : null;
    return { params: { ...params, adjust: { ...params.adjust, scope: "all", clip: 0 } }, slots: srcs.map((src) => ({ id: slotId(), src, origin: src ? origin : null })) };
  }, []);
  const [doc, setDocState] = useState(initial);
  const [past, setPast] = useState([]);
  const [future, setFuture] = useState([]);
  const liveBase = useRef(null);
  const docRef = useRef(doc);
  docRef.current = doc;
  const update = useCallback((fn, commit = true) => {
    const cur = docRef.current;
    const next = fn(cur);
    if (!commit) {
      if (!liveBase.current) liveBase.current = cur;
      setDocState(next);
      return;
    }
    const base = liveBase.current || cur;
    liveBase.current = null;
    setDocState(next);
    if (same(base, next)) return;
    setPast((p) => [...p.slice(-49), base]);
    setFuture([]);
  }, []);
  const specs = useMemo(() => slotSpecs(tool, doc.slots.length), [tool.id, doc.slots.length]);
  const layout = layoutOf(tool, specs);
  const setParam = (group, key, commit = true) => (v) => update((d) => ({ ...d, params: { ...d.params, [group]: { ...d.params[group], [key]: v } } }), commit);
  const undo = () => { if (!past.length) return; const prev = past[past.length - 1]; setPast(past.slice(0, -1)); setFuture([doc, ...future]); setDocState(prev); };
  const redo = () => { if (!future.length) return; const [next, ...rest] = future; setFuture(rest); setPast([...past, doc]); setDocState(next); };
  const defaults = defaultsFor(tool);
  const resetSection = (group) => update((d) => ({ ...d, params: { ...d.params, [group]: group === "adjust" ? { ...defaults.adjust, scope: d.params.adjust.scope, clip: d.params.adjust.clip } : defaults[group] } }));
  const resetToOriginal = () => update((d) => ({ ...d, params: { ...(fromPost ? prefillFromPost(fromPost, tool) : defaults), adjust: { ...(fromPost ? prefillFromPost(fromPost, tool) : defaults).adjust, scope: d.params.adjust.scope, clip: d.params.adjust.clip } } }));

  const [stage, setStage] = useState("add");
  const [section, setSection] = useState(sections[0] || "output");
  const railIds = compact ? [...sections, "versions"] : sections;
  const move = (dir) => setSection((s) => railIds[(railIds.indexOf(s) + dir + railIds.length) % railIds.length]);

  // ----- versions and generation -----
  const [versions, setVersions] = useState([]);
  const [active, setActive] = useState(null);
  const [run, setRun] = useState({ on: false, step: 0 });
  const [reveal, setReveal] = useState(0);
  const [versionsOpen, setVersionsOpen] = useState(true);
  useEffect(() => { setVersionsOpen(wide); }, [wide]);
  const GEN_MS = 3600;
  const timers = useRef([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const required = specs.map((s, i) => (s.required ? i : -1)).filter((i) => i >= 0);
  const need = required.length;
  const filled = required.filter((i) => doc.slots[i]?.src).length;
  const ready = filled >= need;
  const missing = required.filter((i) => !doc.slots[i]?.src).map((i) => specs[i]);
  const generate = (opts = {}) => {
    if (run.on) return;
    if (missing.length) { setStage("add"); toast(`Add the ${missing[0].name.toLowerCase()} first`, "error"); return; }
    if (!actions.spend(tool.cost)) { toast("Not enough credits", "error"); return; }
    if (from && !versions.length) actions.bumpRecreation(tool.id);
    const params = opts.params || docRef.current.params;
    if (opts.params) update((d) => ({ ...d, params }));
    setRun({ on: true, step: 0 });
    timers.current.push(setTimeout(() => {
      const d = docRef.current;
      const out = outputFor(tool, d.slots, fromPost, posts);
      setVersions((list) => {
        const v = { id: `v-${Date.now().toString(36)}`, n: list.length + 1, ...out, filter: cssFilter(params, sections), sky: sections.includes("sky") ? params.sky : null, params, slots: d.slots, at: Date.now(), savedId: null, prompt: opts.prompt || null };
        setActive(list.length);
        return [...list, v];
      });
      setRun({ on: false, step: 0 });
      setReveal((r) => r + 1);
      setStage("refine");
    }, GEN_MS + 150));
  };
  // Upload hands over a photo with ?go=1: start generating at once. The flag is dropped from the
  // address so a reload never spends credits again.
  const autoGo = useRef(go);
  useEffect(() => {
    if (!autoGo.current) return;
    autoGo.current = false;
    history.replaceState(history.state, "", location.hash.replace(/([?&])go=1(&|$)/, (m, a, b) => (b ? a : "")).replace(/[?&]$/, ""));
    if (ready) generate();
  }, []);
  const onPrompt = (text) => generate({ params: paramsFromPrompt(docRef.current.params, text), prompt: text });
  const saveVersion = (i = active ?? versions.length - 1) => {
    const v = versions[i];
    if (!v) return null;
    if (v.savedId) return v.savedId;
    const id = `g-${Date.now().toString(36)}`;
    actions.addGallery([{
      id, kind: isVideo ? "video" : "photo", toolId: tool.id, src: v.video ? v.poster : v.src, video: v.video, poster: v.poster, before: v.before,
      inputs: v.slots.filter((s) => s.src).map((s, k) => ({ src: s.src, alt: `Photo ${k + 1}`, index: k })), timeline: v.timeline, duration: v.duration,
      ratio: tool.ratio, alt: `${tool.name} result, version ${v.n}`, property: fromPost?.property || "My listing", title: `${tool.name} v${v.n}`, createdAt: CLOCK - 60000 + Math.min(59, gallery.length) * 1000, status: "draft",
    }]);
    setVersions((list) => list.map((x, k) => (k === i ? { ...x, savedId: id } : x)));
    return id;
  };
  const cur = active != null ? versions[active] : null;
  const onSave = () => { if (!cur) return; const id = saveVersion(); if (id) toast(`Saved v${cur.n} to Your gallery`); };
  const postVersion = (i = active) => { const id = saveVersion(i); if (id) { leavingRef.current = true; location.hash = `#/publish?item=${id}`; } };
  const leavingRef = useRef(false);
  const onShare = () => {
    if (!cur) return;
    const id = saveVersion();
    share({ id: id || cur.id, kind: isVideo ? "video" : "photo", property: fromPost?.property || "My listing", title: `${tool.name} v${cur.n}`, handle: ME.handle, author: ME.name,
      items: [{ id: cur.id, src: cur.video ? cur.poster : cur.src, poster: cur.poster || cur.src, alt: `${tool.name}, version ${cur.n}`, tool }] });
  };
  const onDownload = () => { if (cur && downloadFile(cur.video || cur.src, `${tool.name} v${cur.n}`)) toast(`Downloaded v${cur.n}`); };

  // ----- exit -----
  const dirty = past.length > 0 || versions.some((v) => !v.savedId);
  const [confirm, setConfirm] = useState(false);
  const exitTo = from ? `#/post/${from}` : toolHref(tool);
  const exit = () => (dirty ? setConfirm(exitTo) : (location.hash = exitTo));
  // Browser back, a nav link or a typed address while versions are unsaved: stop and ask first.
  const leaving = useRef(false);
  const leave = (to) => { leaving.current = true; setConfirm(false); location.hash = typeof to === "string" ? to : exitTo; };
  useEffect(() => {
    if (!dirty) { setLeaveGuard(null); return; }
    // Posting a saved version is not leaving work behind.
    setLeaveGuard((next) => { if (leaving.current || leavingRef.current || next.startsWith("#/edit/") || next.startsWith("#/publish")) return true; setConfirm(next); return false; });
    return () => setLeaveGuard(null);
  }, [dirty]);
  useEffect(() => {
    if (!dirty) return;
    const h = (e) => { e.preventDefault(); e.returnValue = ""; };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);

  // ----- canvas state -----
  const [zoom, setZoom] = useState(1);
  const [split, setSplit] = useState(false);
  const [hold, setHold] = useState(false);
  const [picker, setPicker] = useState(null);
  const [seg, setSeg] = useState(0); // the clip under the playhead, for per-clip adjustments

  // Keyboard: [ and ] switch sections, hold B for Before, Cmd+Z undoes, Cmd+Enter generates.
  const keys = useRef({});
  keys.current = { move, undo, redo, generate, confirm, picker, stage };
  useEffect(() => {
    const down = (e) => {
      const k = keys.current;
      if (k.confirm || k.picker !== null) return;
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key === "Enter") { e.preventDefault(); k.generate(); return; }
      if (typing(e.target)) return;
      if (mod && (e.key === "z" || e.key === "Z")) { e.preventDefault(); e.shiftKey ? k.redo() : k.undo(); return; }
      if (mod && (e.key === "y" || e.key === "Y")) { e.preventDefault(); k.redo(); return; }
      if (mod || k.stage !== "refine") return;
      if (e.key === "[") { e.preventDefault(); k.move(-1); }
      if (e.key === "]") { e.preventDefault(); k.move(1); }
      if ((e.key === "b" || e.key === "B") && !e.repeat) setHold(true);
    };
    const up = (e) => { if (e.key === "b" || e.key === "B") setHold(false); };
    const blur = () => setHold(false);
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", blur);
    return () => { window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); window.removeEventListener("blur", blur); };
  }, []);

  const filter = cssFilter(doc.params, sections);
  const changed = cur && !same(doc.params, cur.params);
  const current = run.on ? "gen" : stage;
  const done = versions.length ? ["add", "gen"] : ready ? ["add"] : [];
  const goStage = (id) => {
    if (run.on) return;
    if (id === "add") setStage("add");
    else if (id === "gen") { if (ready) generate(); else setStage("add"); }
    else if (id === "refine" && versions.length) setStage("refine");
  };

  const top = (
    <>
      <div className="iso-edtop__left">
        <button type="button" className="iso-edtop__exit" onClick={exit} aria-label="Exit editor"><Icon icon={X} size={20} /><span>Exit</span></button>
        <ToolLogo tool={tool} size={24} className="iso-edtop__logo" />
        <span className="iso-edtop__name">{tool.name}</span>
        <span className="iso-edtop__type" title={metaLine(tool, TYPE_BY_ID[tool.type].single)}><ToolGlyph type={tool.type} size={16} />{[TYPE_BY_ID[tool.type].single, catsOf(tool)[0]?.label].filter(Boolean).join(" · ")}</span>
      </div>
      <StageSteps className="iso-edtop__steps" current={current} done={done} onGo={goStage}
        canGo={(id) => !run.on && (id === "add" || (id === "gen" && ready) || (id === "refine" && versions.length > 0))} />
      <div className="iso-edtop__right" role="group" aria-label="History">
        <ToolbarButton icon={Undo2} label="Undo (Cmd+Z)" onClick={undo} disabled={!past.length} />
        <ToolbarButton icon={Redo2} label="Redo (Shift+Cmd+Z)" onClick={redo} disabled={!future.length} />
        <ToolbarButton icon={RotateCcw} label="Reset session: back to how the editor opened" onClick={() => update(() => initial)} disabled={same(doc, initial)} />
      </div>
    </>
  );

  const rail = (
    <IconRail controls="iso-edpanel" value={section} onChange={setSection}
      items={railIds.map((id) => ({ id, label: SECTION_META[id].label, icon: SECTION_META[id].icon, badge: id === "versions" && versions.length ? versions.length : undefined }))} />
  );

  const panel = (
    <div id="iso-edpanel" role="tabpanel" aria-labelledby={`ds-rail-${section}`} className="iso-edpanel">
      {fromPost && (
        <p className="iso-edrec2"><Icon icon={Repeat2} size={14} /><span>From <b>{fromPost.handle}</b></span>
          <button type="button" className="iso-textbtn" onClick={resetToOriginal} title={`Reset to original: restore ${fromPost.handle}'s settings`}>Reset to original</button></p>
      )}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={section} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15, ease: "easeOut" }}>
          {section === "adjust" && <AdjustSection p={doc.params.adjust} set={setParam} reset={() => resetSection("adjust")} video={isVideo} seg={seg} />}
          {section === "light" && <LightSection p={doc.params.light} set={setParam} reset={() => resetSection("light")} />}
          {section === "sky" && <SkySection p={doc.params.sky} set={setParam} reset={() => resetSection("sky")} thumb={doc.slots.find((s) => s.src)?.src || tool.after || tool.poster} />}
          {section === "style" && <StyleSection p={doc.params.style} set={setParam} reset={() => resetSection("style")} fromPost={fromPost} />}
          {section === "output" && <OutputSection tool={tool} p={doc.params.output} set={setParam} reset={() => resetSection("output")} slots={doc.slots} timeline={cur?.timeline || tool.timeline} duration={cur?.duration || tool.duration} />}
          {section === "versions" && <VersionList versions={versions} active={active} onPick={setActive} onPost={postVersion} />}
        </motion.div>
      </AnimatePresence>
      {changed && section !== "versions" && (
        <div className="iso-edapply">
          <DsButton variant="primary" onClick={() => generate()} disabled={run.on}>Apply changes<span className="ds-mono"> · {tool.cost} {tool.cost === 1 ? "credit" : "credits"}</span></DsButton>
        </div>
      )}
    </div>
  );

  const versionsCol = versions.length === 0 ? null : versionsOpen ? (
    <div className="iso-edvers">
      <div className="iso-edvers__head">
        <h2>Versions</h2>
        <ToolbarButton icon={PanelRightClose} label="Collapse versions" onClick={() => setVersionsOpen(false)} />
      </div>
      <VersionList versions={versions} active={active} onPick={setActive} onPost={postVersion} />
    </div>
  ) : (
    <div className="iso-edvers iso-edvers--closed">
      <ToolbarButton icon={PanelRightOpen} label={`Show versions, ${versions.length}`} onClick={() => setVersionsOpen(true)} />
      <span className="iso-edvers__n ds-mono">{versions.length}</span>
    </div>
  );

  const useSamples = () => update((d) => ({ ...d, slots: d.slots.map((x, i) => ({ ...x, src: specs[i]?.example || x.src || null, origin: specs[i]?.example ? "Example" : x.origin })) }));
  const canvas = stage === "add" && !run.on ? (
    <InputStage tool={tool} specs={specs} layout={layout} slots={doc.slots} update={update} onPick={setPicker} fromPost={fromPost}
      ready={ready} filled={filled} need={need} credits={credits} running={run.on} onGenerate={() => generate()} onSamples={useSamples} wide={wide} compact={compact}
      onAddBracket={() => update((d) => ({ ...d, slots: [...d.slots, { id: slotId(), src: null, origin: null }] }))}
      onUseOwn={() => update((d) => ({ ...d, slots: d.slots.map((x) => (x.origin === fromPost?.handle ? { ...x, src: null, origin: null } : x)) }))} />
  ) : (
    <EditorCanvas tool={tool} isVideo={isVideo} doc={doc} sections={sections} filter={filter} version={run.on ? null : cur} hold={hold} setHold={setHold}
      split={split} setSplit={setSplit} zoom={zoom} setZoom={setZoom} run={run} steps={GEN_STEPS} genMs={GEN_MS} reveal={reveal} compact={compact} onSeg={setSeg}
      below={stage === "refine" && cur && !run.on ? (
        <div className="iso-edbelow">
          <PromptBar onSend={onPrompt} disabled={run.on} cost={tool.cost} />
          <ResultBar compact={compact} saved={Boolean(cur.savedId)} onDownload={onDownload} onShare={onShare} onSave={onSave} onPost={() => postVersion()} label={`Version ${cur.n} actions`} />
        </div>
      ) : null} />
  );

  return (
    <>
      <motion.div className="iso-edwrap" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25, ease: "easeOut" }}>
        <EditorShell label={`${tool.name} editor`} stage={run.on ? "gen" : stage} top={top} rail={rail} panel={panel} canvas={canvas} versions={versionsCol} versionsOpen={versionsOpen} />
      </motion.div>
      <SlotPicker open={picker !== null} slot={picker} spec={specs[picker]} gallery={gallery} onClose={() => setPicker(null)}
        onChoose={(src) => { const i = picker; update((d) => ({ ...d, slots: d.slots.map((s, k) => (k === i ? { ...s, src, origin: null } : s)) })); setPicker(null); }} />
      {confirm && (
        <ConfirmDialog id="ed-cf" title="Leave the editor?" body="Your versions aren't saved." onCancel={() => setConfirm(false)}
          actions={[
            { label: "Cancel", variant: "ghost", onClick: () => setConfirm(false) },
            { label: "Save to gallery and exit", variant: "secondary", onClick: () => { versions.forEach((v, i) => { if (!v.savedId) saveVersion(i); }); toast("Saved to Your gallery"); leave(confirm); } },
            { label: "Leave", variant: "danger", onClick: () => leave(confirm) },
          ]} />
      )}
    </>
  );
}

// ---------- canvas (generating and refine) ----------
function EditorCanvas({ tool, isVideo, doc, sections, filter, version, hold, setHold, split, setSplit, zoom, setZoom, run, steps, genMs, reveal, compact, onSeg, below }) {
  const firstSrc = doc.slots.find((s) => s.src)?.src;
  const vref = useRef(null);
  const timeline = version?.timeline || tool.timeline;
  const duration = version?.duration || tool.duration || 0;
  const { idx } = useActiveSegment(vref, timeline, duration, Boolean(version?.video));
  useEffect(() => { onSeg?.(idx); }, [idx]);
  const seg = timeline?.[idx];
  const activeInput = seg ? (version?.slots || doc.slots)[seg.inputIndex]?.src : firstSrc;
  const [dims, setDims] = useState(null);
  const [box, setBox] = useState(null);
  const [playing, setPlaying] = useState(true);
  const [t, setT] = useState(0);
  const frameRef = useRef(null);
  const ratio = dims ? dims.w / dims.h : tool.ratio || 1.5;
  useEffect(() => {
    const el = frameRef.current;
    if (!el || !("ResizeObserver" in window)) return;
    const ro = new ResizeObserver(([e]) => setBox(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const pct = dims && box ? Math.round((box * zoom / dims.w) * 100) : Math.round(zoom * 100);
  const onMedia = (e) => {
    const el = e.currentTarget;
    const w = el.naturalWidth || el.videoWidth, h = el.naturalHeight || el.videoHeight;
    if (w && h) setDims({ w, h });
  };
  // Per-clip adjustments show only while that clip plays.
  const adj = doc.params.adjust;
  const vfilter = isVideo && adj.scope === "clip" && idx !== adj.clip ? "none" : filter;

  const showBefore = hold && !run.on;
  const skyOn = sections.includes("sky") && !showBefore;
  const sky = version?.sky || doc.params.sky;
  const out = doc.params.output || {};
  const overlay = (
    <>
      {skyOn && <span className="iso-edsky" style={{ backgroundImage: SKY_LAYER[sky.preset] }} aria-hidden="true" />}
      {skyOn && <span className="iso-edclouds" style={{ opacity: sky.clouds / 260 }} aria-hidden="true" />}
      {!isVideo && out.aspect && out.aspect !== "native" && !showBefore && <CropGuide aspect={out.aspect} ratio={ratio} />}
      {isVideo && out.safe && <span className="iso-edsafe" aria-hidden="true"><span>Title safe</span><i>Face-safe</i></span>}
    </>
  );

  const progress = useTimedProgress(run.on, genMs);
  let media;
  if (run.on && firstSrc) {
    media = <img key={`run-${firstSrc}`} className="iso-edmedia" src={firstSrc} alt="Your input, generating" style={{ filter }} onLoad={onMedia} draggable="false" />;
  } else if (!firstSrc && !version) {
    media = <div className="iso-edempty"><Icon icon={ImagePlus} size={24} /><p><b>Add your photos to start</b></p></div>;
  } else if (version?.video && !showBefore) {
    media = <video ref={vref} key={version.id} className="iso-edmedia" src={version.video} poster={version.poster} autoPlay muted loop playsInline style={{ filter: vfilter }} onLoadedMetadata={onMedia}
      onTimeUpdate={(e) => setT(e.currentTarget.currentTime)} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} aria-label={`${tool.name}, version ${version.n}`} />;
  } else if (version && !version.video && split && !showBefore) {
    media = <SplitWipe className="iso-edsplit" before={version.before} after={version.src} alt={`${tool.name} before and after`} ratio={ratio} fit="contain" style={{ "--ed-filter": filter }}>{overlay}</SplitWipe>;
  } else {
    const src = showBefore ? (version?.video ? activeInput : version?.before || firstSrc) : version?.src || firstSrc;
    media = <img key={src} className="iso-edmedia" src={src} alt={showBefore ? "Before" : version ? `${tool.name}, version ${version.n}` : "Your input"} style={{ filter: showBefore ? "none" : filter }} onLoad={onMedia} draggable="false" />;
  }
  const isSplit = version && !version.video && split && !showBefore && !run.on;
  const seek = (s) => { const v = vref.current; if (v) { v.currentTime = s; setT(s); } };
  const toggle = () => { const v = vref.current; if (!v) return; if (v.paused) v.play(); else v.pause(); };

  return (
    <div className="iso-edcanvas" data-below={below ? "" : undefined}>
      <div className="iso-edview">
        <motion.div className="iso-edstage" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.25, ease: "easeOut" }}>
          <div ref={frameRef} className="iso-edframe" style={{ "--r": ratio, transform: `scale(${zoom})` }} data-empty={!firstSrc && !version || undefined}>
            {media}
            {!isSplit && (firstSrc || version) && overlay}
            {showBefore && <span className="iso-edtag ds-mono">{version?.video ? `Input ${pad2((seg?.inputIndex ?? 0) + 1)}` : "Before"}</span>}
            {version && !showBefore && !run.on && <span className="iso-edtag ds-mono">v{version.n}</span>}
            {reveal > 0 && version && !showBefore && !run.on && <RevealWipe key={reveal} before={version.before} />}
            {run.on && <GenSweep />}
          </div>
        </motion.div>
        {run.on && <div className="iso-edgen"><GenProgress progress={progress} steps={steps} /></div>}
        <div className="iso-edtools" hidden={run.on || !version || undefined}>
          <CanvasToolbar>
            <ToolbarGroup>
              {!compact && <ToolbarButton icon={Minus} label="Zoom out" onClick={() => setZoom((z) => Math.max(0.5, +(z - 0.25).toFixed(2)))} />}
              <ToolbarButton label="Zoom level, click to fit" onClick={() => setZoom(1)} className="iso-edzoom"><span className="ds-mono">{pct}%</span></ToolbarButton>
              {!compact && <ToolbarButton icon={Plus} label="Zoom in" onClick={() => setZoom((z) => Math.min(3, +(z + 0.25).toFixed(2)))} />}
              <ToolbarButton icon={Maximize} label="Fit to screen" onClick={() => setZoom(1)} />
            </ToolbarGroup>
            <ToolbarGroup>
              <ToolbarButton icon={Eye} label="Hold to see Before (B)" pressed={hold} disabled={!version}
                onPointerDown={() => setHold(true)} onPointerUp={() => setHold(false)} onPointerLeave={() => setHold(false)} onPointerCancel={() => setHold(false)}
                onKeyDown={(e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); setHold(true); } }} onKeyUp={() => setHold(false)}>
                {!compact && <span>Before</span>}
              </ToolbarButton>
              <ToolbarButton icon={Columns2} label="Split compare" pressed={split} disabled={!version || Boolean(version.video)} onClick={() => setSplit((s) => !s)} />
            </ToolbarGroup>
            {dims && !compact && <ToolbarGroup><span className="iso-eddims ds-mono">{dims.w} × {dims.h}</span></ToolbarGroup>}
          </CanvasToolbar>
        </div>
      </div>
      {version?.video && !run.on && (
        <div className="iso-edplay">
          <div className="iso-edplay__row">
            <button type="button" className="iso-edplay__btn" onClick={toggle} aria-label={playing ? "Pause" : "Play"}><Icon icon={playing ? Pause : Play} size={18} /></button>
            <input type="range" className="iso-edplay__scrub" min={0} max={duration || 1} step={0.05} value={Math.min(t, duration || 1)} onChange={(e) => seek(+e.target.value)} aria-label="Scrub" />
            <span className="iso-edplay__t ds-mono">{`0:${String(Math.floor(t)).padStart(2, "0")}`} / {`0:${String(Math.round(duration)).padStart(2, "0")}`}</span>
          </div>
          {timeline?.length > 0 && (
            <ol className="iso-edclipline" aria-label="Clip order">
              {timeline.map((s, i) => {
                const src = (version.slots || doc.slots)[s.inputIndex]?.src;
                return (
                  <li key={i} style={{ flexGrow: Math.max(0.5, s.endSeconds - s.startSeconds) }} data-on={i === idx || undefined}>
                    <button type="button" onClick={() => seek(s.startSeconds + 0.01)} aria-label={`Clip ${i + 1}, input ${pad2(s.inputIndex + 1)}, from ${s.startSeconds.toFixed(1)}s`} aria-current={i === idx || undefined}>
                      <span className="iso-fithost">{src && <FitImg src={src} alt="" frame={1} />}</span>
                      <span className="ds-mono">{pad2(s.inputIndex + 1)}</span>
                    </button>
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      )}
      {below}
    </div>
  );
}

function CropGuide({ aspect, ratio }) {
  const [w, h] = aspect.split(":").map(Number);
  const target = w / h;
  const style = target > ratio ? { width: "100%", height: `${(ratio / target) * 100}%` } : { height: "100%", width: `${(target / ratio) * 100}%` };
  return <span className="iso-edcrop" style={style} aria-hidden="true"><span className="ds-mono">{aspect}</span></span>;
}


// ---------- sections ----------
// Every section has its own Reset (that section only), with a tooltip saying so.
const ResetBtn = ({ onClick, name }) => <button type="button" className="iso-textbtn" onClick={onClick} title={`Reset ${name}: back to the tool's defaults`}>Reset</button>;

function S({ k, value, set, group, disabled }) {
  const spec = SLIDERS[k];
  return <Slider id={`ed-${group}-${k}`} label={spec.label} value={value} min={spec.min} max={spec.max} step={spec.step} def={spec.def} format={spec.fmt}
    onChange={set(group, k, false)} onCommit={set(group, k, true)} disabled={disabled} />;
}

function AdjustSection({ p, set, reset, video, seg }) {
  return (
    <SettingsSection id="ed-adjust" title="Adjust" note="Sliders preview live. Double-click one to reset it." action={<ResetBtn onClick={reset} name="Adjust" />}>
      {video && (
        <div className="iso-edfield">
          <span>Apply to</span>
          <Segmented label="Apply adjustments to" layoutId="ed-scope" options={[{ value: "all", label: "All clips" }, { value: "clip", label: `This clip, ${pad2(seg + 1)}` }]}
            value={p.scope} onChange={(v) => { set("adjust", "clip")(seg); set("adjust", "scope")(v); }} />
        </div>
      )}
      <S k="exposure" value={p.exposure} set={set} group="adjust" />
      <S k="contrast" value={p.contrast} set={set} group="adjust" />
      <S k="highlights" value={p.highlights} set={set} group="adjust" />
      <S k="shadows" value={p.shadows} set={set} group="adjust" />
      <div className="iso-edgroup" role="group" aria-label="White balance">
        <p className="iso-edgroup__h">White balance</p>
        <S k="temp" value={p.temp} set={set} group="adjust" />
        <S k="tint" value={p.tint} set={set} group="adjust" />
      </div>
      <S k="vertical" value={p.vertical} set={set} group="adjust" />
    </SettingsSection>
  );
}

function LightSection({ p, set, reset }) {
  return (
    <SettingsSection id="ed-light" title="Light" action={<ResetBtn onClick={reset} name="Light" />}>
      <S k="glow" value={p.glow} set={set} group="light" />
      <Switch id="ed-interior" label="Interior lights" hint="Turn on lamps and fixtures" checked={p.interior} onChange={set("light", "interior")} />
      <S k="sun" value={p.sun} set={set} group="light" />
      <S k="warmth" value={p.warmth} set={set} group="light" disabled={!p.interior} />
    </SettingsSection>
  );
}

function SkySection({ p, set, reset, thumb }) {
  return (
    <SettingsSection id="ed-sky" title="Sky" action={<ResetBtn onClick={reset} name="Sky" />}>
      <div className="iso-edskies" role="radiogroup" aria-label="Sky">
        {SKIES.map((s) => (
          <button key={s.id} type="button" role="radio" aria-checked={p.preset === s.id} className="iso-edskies__opt" onClick={() => set("sky", "preset")(s.id)}>
            <span className="iso-edskies__img iso-fithost">{thumb && <FitImg src={thumb} alt="" frame={4 / 3} />}<span className="iso-edsky" style={{ backgroundImage: SKY_LAYER[s.id] }} /></span>
            <span>{s.label}</span>
          </button>
        ))}
      </div>
      <S k="clouds" value={p.clouds} set={set} group="sky" />
    </SettingsSection>
  );
}

function StyleSection({ p, set, reset, fromPost }) {
  return (
    <SettingsSection id="ed-style" title="Style" action={<ResetBtn onClick={reset} name="Style" />}>
      <S k="strength" value={p.strength} set={set} group="style" />
      <Switch id="ed-match" label="Match this post's look" hint={fromPost ? `From ${fromPost.handle}` : "Open the editor from a post to use this"} checked={Boolean(fromPost) && p.match} onChange={fromPost ? set("style", "match") : () => {}} />
      <label className="iso-ednotes">
        <span>Notes for the tool</span>
        <textarea rows={3} value={p.notes} placeholder="Keep verticals straight. Warm the window pull." onChange={(e) => set("style", "notes", false)(e.target.value)} onBlur={(e) => set("style", "notes", true)(e.target.value)} />
      </label>
    </SettingsSection>
  );
}

function OutputSection({ tool, p, set, reset, slots, timeline, duration }) {
  if (tool.type.startsWith("video")) {
    const total = duration || 1;
    return (
      <SettingsSection id="ed-output" title="Output" note="Video, 16:9 unless the tool says otherwise." action={<ResetBtn onClick={reset} name="Output" />}>
        <div className="iso-edfield"><span>Duration</span><Segmented label="Duration" layoutId="ed-dur" options={VIDEO_DURATIONS(total)} value={p.duration} onChange={set("output", "duration")} /></div>
        <Switch id="ed-music" label="Music" hint="The tool's licensed track" checked={p.music} onChange={set("output", "music")} />
        <Switch id="ed-safe" label="Safe-zone overlay" hint="Title safe and the face-safe corner" checked={p.safe} onChange={set("output", "safe")} />
      </SettingsSection>
    );
  }
  return (
    <SettingsSection id="ed-output" title="Output" action={<ResetBtn onClick={reset} name="Output" />}>
      <div className="iso-edfield"><span>Aspect</span><Segmented label="Aspect" layoutId="ed-aspect" options={PHOTO_ASPECTS} value={p.aspect} onChange={set("output", "aspect")} /></div>
      <div className="iso-edfield"><span>Resolution</span><Segmented label="Resolution" layoutId="ed-res" options={RESOLUTIONS} value={p.resolution} onChange={set("output", "resolution")} /></div>
      <div className="iso-edfield"><span>Format</span><Segmented label="Format" layoutId="ed-fmt" options={FORMATS} value={p.format} onChange={set("output", "format")} /></div>
    </SettingsSection>
  );
}

function VersionList({ versions, active, onPick, onPost }) {
  if (!versions.length) return <p className="iso-edvers__empty">Each Generate adds a version here, v1, v2 and on. Nothing is posted until you post it.</p>;
  return (
    <ol className="iso-edvlist">
      {[...versions].reverse().map((v) => {
        const i = v.n - 1;
        return (
          <li key={v.id} className="iso-edv" data-on={active === i || undefined}>
            <button type="button" className="iso-edv__pick" onClick={() => onPick(i)} aria-pressed={active === i} aria-label={`Show version ${v.n}`}>
              <span className="iso-edv__img iso-fithost"><img src={v.video ? v.poster : v.src} alt="" style={{ filter: v.filter }} />{v.sky && <span className="iso-edsky" style={{ backgroundImage: SKY_LAYER[v.sky.preset] }} />}</span>
              <span className="iso-edv__meta"><b className="ds-mono">v{v.n}</b><span>{v.prompt ? `“${v.prompt}”` : v.n === 1 ? "First result" : "Settings changed"}</span><span>{v.savedId ? "In Your gallery" : "Not saved"}</span></span>
            </button>
            <DsButton variant="secondary" className="iso-edv__post" onClick={() => onPost(i)}><Icon icon={Send} size={16} />Post to feed</DsButton>
          </li>
        );
      })}
    </ol>
  );
}

function SlotPicker({ open, slot, spec, gallery, onClose, onChoose }) {
  const shots = pickShoots.flatMap((s) => s.photos.map((p) => ({ ...p, shoot: s.name })));
  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()} title={spec ? `${slot != null ? pad2(slot + 1) + " " : ""}${spec.name}` : "Add a photo"} description={spec ? shortHint(spec.description, spec.name) : undefined} snapPoints={[0.85]}>
      {spec && (
        <div className="iso-edpick">
          {spec.example && <button type="button" className="iso-edpick__sample" onClick={() => onChoose(spec.example)}><span className="iso-fithost"><FitImg src={spec.example} alt="" frame={3 / 2} /></span><span>Use the example photo</span></button>}
          <p className="iso-h3">Your gallery</p>
          <ul className="iso-edpick__grid">
            {gallery.filter((g) => !g.video).slice(0, 18).map((g) => (
              <li key={g.id}><button type="button" onClick={() => onChoose(g.before || g.src)} aria-label={`${g.property}, ${g.title}`}><span className="iso-fithost"><FitImg src={g.before || g.src} alt="" frame={3 / 2} /></span></button></li>
            ))}
          </ul>
          <p className="iso-h3">Your shoots</p>
          <ul className="iso-edpick__grid">
            {shots.slice(0, 18).map((p) => <li key={p.src}><button type="button" onClick={() => onChoose(p.src)} aria-label={p.alt}><span className="iso-fithost"><FitImg src={p.src} alt="" frame={3 / 2} /></span></button></li>)}
          </ul>
        </div>
      )}
    </Sheet>
  );
}

