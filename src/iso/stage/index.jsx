import React, { useLayoutEffect, useRef, useState } from "react";
import * as L from "lucide-react";
import { Check, ChevronDown, CircleCheck, CircleX, Download, Film, FolderOpen, GripVertical, ImagePlus, RefreshCw, Save, Send, Share2, Upload, X, ArrowUp } from "lucide-react";
import { DsButton, Icon } from "@/shared/design";
import "./stage.css";

// The three editor stages and their building blocks. Props only, no app data, so the design system page
// shows the same components the editor uses.

const pad2 = (n) => String(n).padStart(2, "0");

// "1 Add photos · 2 Generate · 3 Refine". Numbers in mono, the current step white with the only mint
// (its underline), finished steps get a check. Steps you can reach are buttons.
export const STAGES = [["add", "Add photos"], ["gen", "Generate"], ["refine", "Refine"]];
export function StageSteps({ current, done = [], canGo = () => true, onGo, className }) {
  return (
    <ol className={["iso-stagesteps", className].filter(Boolean).join(" ")} aria-label="Editor steps">
      {STAGES.map(([id, label], i) => {
        const on = id === current, ok = done.includes(id) && !on;
        const reach = !on && canGo(id);
        const body = (<>
          <span className="iso-stagesteps__n ds-mono" aria-hidden="true">{ok ? <Icon icon={Check} size={14} /> : i + 1}</span>
          <span className="iso-stagesteps__label">{label}</span>
        </>);
        return (
          <li key={id} className="iso-stagesteps__item" data-on={on || undefined} data-done={ok || undefined}>
            {reach
              ? <button type="button" className="iso-stagesteps__btn" onClick={() => onGo?.(id)} aria-label={`Step ${i + 1}, ${label}${ok ? ", done" : ""}`}>{body}</button>
              : <span className="iso-stagesteps__btn" aria-current={on ? "step" : undefined} aria-label={`Step ${i + 1}, ${label}${on ? ", current" : ok ? ", done" : ""}`}>{body}</span>}
            {i < STAGES.length - 1 && <span className="iso-stagesteps__sep" aria-hidden="true">·</span>}
          </li>
        );
      })}
    </ol>
  );
}

// One input slot. Empty: a drop zone with Browse and From gallery. Filled: the thumbnail with Replace,
// Remove and a drag handle. Files stay in the browser (object URLs), nothing is uploaded.
export function InputSlot({ index, name, hint, required = true, kind = "photo", src, origin, onFile, onPick, onClear, handle, dragging, size = "md", style, rootRef }) {
  const [over, setOver] = useState(false);
  const file = useRef(null);
  const video = kind === "video";
  const take = (f) => { if (f && onFile) onFile(f); };
  return (
    <li ref={rootRef} style={style} className="iso-islot" data-size={size} data-empty={!src || undefined} data-over={over || undefined} data-dragging={dragging || undefined}>
      <div className="iso-islot__head">
        <span className="iso-islot__n ds-mono">{pad2(index + 1)}</span>
        <span className="iso-islot__name">{name}</span>
        <span className="iso-islot__req" data-req={required || undefined}>{required ? "Required" : "Optional"}</span>
      </div>
      <div className="iso-islot__zone"
        onDragOver={(e) => { if (e.dataTransfer?.types?.includes("Files")) { e.preventDefault(); setOver(true); } }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); take(e.dataTransfer.files?.[0]); }}>
        {src ? (
          <>
            {video && /\.(mp4|webm|mov)$/i.test(src) ? <video className="iso-islot__img" src={src} muted playsInline /> : <img className="iso-islot__img" src={src} alt={`${name}, added`} draggable="false" />}
            {origin && <span className="iso-islot__origin ds-mono">{origin === "Example" ? "Example photo" : `From ${origin}`}</span>}
            <div className="iso-islot__acts">
              {handle && <button type="button" className="iso-islot__act iso-islot__grip" aria-label={`Reorder ${name}. Press Space, then the arrow keys.`} {...handle}><Icon icon={GripVertical} size={16} /></button>}
              <button type="button" className="iso-islot__act" onClick={onPick} aria-label={`Replace ${name}`}><Icon icon={RefreshCw} size={16} /></button>
              <button type="button" className="iso-islot__act" onClick={onClear} aria-label={`Remove ${name}`}><Icon icon={X} size={16} /></button>
            </div>
          </>
        ) : (
          <div className="iso-islot__empty">
            <Icon icon={video ? Film : ImagePlus} size={24} />
            <p>{over ? "Drop to add" : `Drop a ${video ? "clip" : "photo"} here`}</p>
            {/* One Browse button and a "From gallery" text link side by side, then the hint, all inside the zone. */}
            <div className="iso-islot__btns">
              <button type="button" className="iso-islot__btn" onClick={() => file.current?.click()}><Icon icon={Upload} size={16} />Browse</button>
              <button type="button" className="iso-islot__link" onClick={onPick}><Icon icon={FolderOpen} size={16} />From gallery</button>
            </div>
            {hint && <span className="iso-islot__zhint">{hint}</span>}
          </div>
        )}
        <input ref={file} type="file" accept={video ? "video/*,image/*" : "image/*"} hidden onChange={(e) => { take(e.target.files?.[0]); e.target.value = ""; }} />
      </div>
      {hint && src && <p className="iso-islot__hint">{hint}</p>}
    </li>
  );
}

// Tips for this tool, with a Good input / Avoid pair. collapsed renders a "Tips (4)" disclosure for phones.
export function TipsCard({ tips, good, avoid, collapsed = false, className }) {
  const [open, setOpen] = useState(!collapsed);
  const body = (
    <>
      <ul className="iso-tips__list">
        {tips.map(([icon, text]) => <li key={text}><Icon icon={L[icon] || L.Info} size={18} /><span>{text}</span></li>)}
      </ul>
      {(good?.src || avoid?.src) && (
        <div className="iso-tips__pair">
          {good?.src && <figure><span className="iso-tips__img"><img src={good.src} alt="" /></span><figcaption><Icon icon={CircleCheck} size={16} className="iso-tips__ok" />Good input<span>{good.label}</span></figcaption></figure>}
          {avoid?.src && <figure><span className="iso-tips__img iso-tips__img--bad"><img src={avoid.src} alt="" /></span><figcaption><Icon icon={CircleX} size={16} className="iso-tips__no" />Avoid<span>{avoid.label}</span></figcaption></figure>}
        </div>
      )}
    </>
  );
  if (collapsed) {
    return (
      <section className={["iso-tips iso-tips--disclosure", className].filter(Boolean).join(" ")}>
        <button type="button" className="iso-tips__toggle" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
          <span>Tips (<span className="ds-mono">{tips.length}</span>)</span><Icon icon={ChevronDown} size={16} data-open={open || undefined} />
        </button>
        {open && body}
      </section>
    );
  }
  return (
    <section className={["iso-tips", className].filter(Boolean).join(" ")} aria-labelledby="iso-tips-h">
      <h2 id="iso-tips-h" className="iso-tips__h">Tips for this tool</h2>
      {body}
    </section>
  );
}

// Readiness on the left; on the right, credits then the actions, with the primary last.
export function GenerateBar({ filled, need, cost, credits, running = false, onGenerate, secondary, sticky = false, className }) {
  const ready = filled >= need;
  const left = need - filled;
  const noun = (n) => (n === 1 ? "photo" : "photos");
  return (
    <div className={["iso-genbar", className].filter(Boolean).join(" ")} data-sticky={sticky || undefined}>
      <p className="iso-genbar__ready" data-ready={ready || undefined} aria-live="polite">
        {ready ? <><Icon icon={CircleCheck} size={16} /><span><span className="ds-mono">{filled}</span> of <span className="ds-mono">{need}</span> {noun(need)} added</span></>
          : <span>Add <span className="ds-mono">{left}</span> more {noun(left)}</span>}
      </p>
      <div className="iso-genbar__acts">
        <span className="iso-genbar__credits ds-mono">You have {credits} credits</span>
        {secondary}
        <DsButton variant="primary" className="iso-genbar__go" onClick={onGenerate} disabled={!ready || running} busy={running} aria-keyshortcuts="Meta+Enter" aria-label={`Generate, ${cost} ${cost === 1 ? "credit" : "credits"}`} title={`You have ${credits} credits`}>
          {running ? "Generating" : <>
            <span className="iso-lbl-long">Generate<span className="ds-mono"> · {cost} {cost === 1 ? "credit" : "credits"}</span></span>
            {/* Phones: one compact row, so the disabled button carries the readiness line. */}
            <span className="iso-lbl-short">{ready ? <>Generate<span className="ds-mono"> · {cost} cr</span></> : <>Add <span className="ds-mono">{left}</span> more</>}</span>
          </>}
        </DsButton>
      </div>
    </div>
  );
}

// "Describe a change": an auto-growing input with send, plus quick chips. Sending makes the next version.
export const CHANGE_CHIPS = ["Warmer", "More dramatic sky", "Brighter interior", "Remove cars"];
export function PromptBar({ onSend, disabled = false, chips = CHANGE_CHIPS, cost, className }) {
  const [text, setText] = useState("");
  const ref = useRef(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 20 * 3 + 22)}px`;
  }, [text]);
  const send = (v = text) => { const t = v.trim(); if (!t || disabled) return; onSend(t); setText(""); };
  return (
    <form className={["iso-prompt", className].filter(Boolean).join(" ")} onSubmit={(e) => { e.preventDefault(); send(); }}>
      <div className="iso-prompt__box">
        <textarea ref={ref} rows={1} value={text} aria-label="Describe a change" placeholder="Describe a change, like warmer windows, less cloud, brighter lawn"
          onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }} disabled={disabled} />
        <button type="submit" className="iso-prompt__send" aria-label={`Make the next version${cost ? `, ${cost} credits` : ""}`} disabled={disabled || !text.trim()}><Icon icon={ArrowUp} size={18} /></button>
      </div>
      <div className="iso-prompt__chips" role="group" aria-label="Quick changes">
        {chips.map((c) => <button key={c} type="button" className="iso-chipbtn" disabled={disabled} onClick={() => send(c)}><span>{c}</span></button>)}
      </div>
    </form>
  );
}

// Actions about the result. Right aligned, primary last. Compact: a sticky bar with icon buttons for
// Share and Save, and Post to feed as the primary.
export function ResultBar({ onDownload, onShare, onSave, onPost, saved = false, compact = false, label, className }) {
  if (compact) {
    return (
      <div className={["iso-resbar iso-resbar--compact", className].filter(Boolean).join(" ")} role="group" aria-label={label || "Result actions"}>
        <button type="button" className="iso-resbar__icon" onClick={onShare} aria-label="Share"><Icon icon={Share2} size={20} /></button>
        <button type="button" className="iso-resbar__icon" onClick={onSave} aria-label={saved ? "Saved to gallery" : "Save to gallery"} aria-pressed={saved}><Icon icon={saved ? Check : Save} size={20} /></button>
        <DsButton variant="primary" className="iso-resbar__post" onClick={onPost}><Icon icon={Send} size={18} />Post to feed</DsButton>
      </div>
    );
  }
  return (
    <div className={["iso-resbar", className].filter(Boolean).join(" ")} role="group" aria-label={label || "Result actions"}>
      <DsButton variant="ghost" onClick={onDownload}><Icon icon={Download} size={18} />Download</DsButton>
      <DsButton variant="secondary" onClick={onShare}><Icon icon={Share2} size={18} />Share</DsButton>
      <DsButton variant="secondary" onClick={onSave} disabled={saved}><Icon icon={saved ? Check : Save} size={18} />{saved ? "Saved to gallery" : "Save to gallery"}</DsButton>
      <DsButton variant="primary" onClick={onPost}><Icon icon={Send} size={18} />Post to feed</DsButton>
    </div>
  );
}
