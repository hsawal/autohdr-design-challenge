import React, { useRef, useState } from "react";
import { cn } from "@/shared/utils/cn";
import { Icon } from "./icons";
import "./editor.css";

// Editor building blocks. Presentational only: the screen owns state, history and generation.
//
// EditorShell lays out a 56px top bar (Exit, tool name, step indicator, undo, redo and reset; never Generate) over:
// icon rail (64px), settings panel, canvas, versions strip. The rail, panel and versions only show in stage 3.
//   1200px and up   rail 64 · panel 320 · canvas · versions 280 (collapsible to 48)
//   600 to 1199     rail 64 · panel 300 · canvas · versions as a 48px strip that opens over the canvas
//   under 600       full screen: canvas in the top 60%, the rail as an icon scroller above a bottom sheet
//                   that snaps between peek and half
// stage: "add" and "gen" show only the top bar and the canvas. "refine" slides in the rail, the panel and,
// when there is a version, the Versions column.
export function EditorShell({ top, rail, panel, canvas, versions, versionsOpen = true, label = "Editor", className, stage = "refine" }) {
  const refine = stage === "refine";
  const [snap, setSnap] = useState("peek");
  const drag = useRef(null);
  const onDown = (e) => { drag.current = { y: e.clientY, snap }; e.currentTarget.setPointerCapture?.(e.pointerId); };
  const onUp = (e) => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    const dy = e.clientY - d.y;
    if (Math.abs(dy) < 6) setSnap((s) => (s === "peek" ? "half" : "peek"));
    else setSnap(dy < 0 ? "half" : "peek");
  };
  return (
    <div className={cn("ds-ed", className)} data-stage={stage} data-versions={refine && versions ? (versionsOpen ? "open" : "closed") : "none"} role="application" aria-label={label}>
      <header className="ds-ed__top">{top}</header>
      <div className="ds-ed__body">
        <main className="ds-ed__canvas">{canvas}</main>
        {refine && <div className="ds-ed__dock" data-snap={snap}>
          <button type="button" className="ds-ed__handle" aria-label={snap === "peek" ? "Expand settings" : "Collapse settings"} aria-expanded={snap === "half"}
            onPointerDown={onDown} onPointerUp={onUp} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setSnap((s) => (s === "peek" ? "half" : "peek")); } }}>
            <span aria-hidden="true" />
          </button>
          <nav className="ds-ed__rail" aria-label="Editor sections">{rail}</nav>
          <aside className="ds-ed__panel">{panel}</aside>
        </div>}
        {refine && versions && <aside className="ds-ed__versions" aria-label="Versions">{versions}</aside>}
      </div>
    </div>
  );
}

// Labeled icon rail. Vertical at 600px and up, a horizontal scroller in the compact sheet.
// Keyboard: arrow keys move between sections (roving tabindex).
export function IconRail({ items, value, onChange, controls }) {
  const refs = useRef([]);
  const idx = Math.max(0, items.findIndex((i) => i.id === value));
  const key = (e) => {
    const dir = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!dir) return;
    e.preventDefault();
    const n = (idx + dir + items.length) % items.length;
    onChange(items[n].id);
    refs.current[n]?.focus();
  };
  return (
    <div className="ds-rail" role="tablist" aria-orientation="vertical" onKeyDown={key}>
      {items.map((it, i) => (
        <button key={it.id} ref={(el) => (refs.current[i] = el)} type="button" role="tab" id={`ds-rail-${it.id}`} aria-selected={it.id === value} aria-controls={controls}
          tabIndex={it.id === value ? 0 : -1} className="ds-rail__item" data-on={it.id === value || undefined} onClick={() => onChange(it.id)}>
          <Icon icon={it.icon} size={20} />
          <span>{it.label}</span>
          {it.badge != null && <span className="ds-rail__badge ds-mono">{it.badge}</span>}
        </button>
      ))}
    </div>
  );
}

// A titled group of controls in the settings panel. action sits on the right of the title (a reset, a count).
export function SettingsSection({ title, note, action, children, className, id }) {
  return (
    <section className={cn("ds-setsec", className)} aria-labelledby={id ? `${id}-h` : undefined}>
      <div className="ds-setsec__head">
        <h3 className="ds-setsec__title" id={id ? `${id}-h` : undefined}>{title}</h3>
        {action}
      </div>
      {note && <p className="ds-setsec__note">{note}</p>}
      <div className="ds-setsec__body">{children}</div>
    </section>
  );
}

// Labeled range slider with a mono value. Double-click the slider or its label to reset to the default.
// onChange fires while dragging, onCommit once when the drag or key press ends (for undo history).
export function Slider({ id, label, value, min = 0, max = 100, step = 1, def = 0, format = (v) => String(v), onChange, onCommit, disabled }) {
  const p = ((value - min) / (max - min)) * 100;
  const reset = () => { onChange?.(def); onCommit?.(def); };
  const changed = value !== def;
  return (
    <div className="ds-slider" data-changed={changed || undefined}>
      <div className="ds-slider__row">
        <label htmlFor={id} className="ds-slider__label" onDoubleClick={reset} title="Double-click to reset">{label}</label>
        <output htmlFor={id} className="ds-slider__value ds-mono">{format(value)}</output>
      </div>
      <input id={id} type="range" className="ds-slider__input" min={min} max={max} step={step} value={value} disabled={disabled}
        style={{ "--p": `${p}%`, "--d": `${((def - min) / (max - min)) * 100}%` }}
        aria-valuetext={format(value)}
        onChange={(e) => onChange?.(Number(e.target.value))}
        onPointerUp={(e) => onCommit?.(Number(e.currentTarget.value))}
        onKeyUp={(e) => { if (/Arrow|Page|Home|End/.test(e.key)) onCommit?.(Number(e.currentTarget.value)); }}
        onDoubleClick={reset} />
    </div>
  );
}

// A labeled on/off switch for the settings panel.
export function Switch({ id, label, hint, checked, onChange }) {
  return (
    <div className="ds-switchrow">
      <span className="ds-switchrow__text"><label htmlFor={id}>{label}</label>{hint && <small>{hint}</small>}</span>
      <button id={id} type="button" role="switch" aria-checked={checked} className="ds-switch" onClick={() => onChange(!checked)}><span aria-hidden="true" /></button>
    </div>
  );
}

// Floating toolbar over the canvas. Groups are separated by hairlines.
export function CanvasToolbar({ children, label = "Canvas tools", className }) {
  return <div className={cn("ds-ctool ds-glass", className)} role="toolbar" aria-label={label}>{children}</div>;
}
export function ToolbarGroup({ children, className }) {
  return <div className={cn("ds-ctool__group", className)}>{children}</div>;
}
export function ToolbarButton({ icon, label, pressed, onClick, disabled, children, className, ...rest }) {
  return (
    <button type="button" className={cn("ds-ctool__btn", className)} aria-label={label} title={label} aria-pressed={pressed} data-on={pressed || undefined} onClick={onClick} disabled={disabled} {...rest}>
      {icon && <Icon icon={icon} size={20} />}{children}
    </button>
  );
}
