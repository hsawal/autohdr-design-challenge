import React, { forwardRef, useEffect, useId, useImperativeHandle, useRef, useState } from "react";
import { cn } from "@/shared/utils/cn";
import { pad2 } from "./UploadSlot";

// The @mention engine behind MentionField and PromptInput. A contentEditable line with no editor
// library. Typing @ opens a list of upload slots. Picking one inserts a pill that points at that slot.
// Value is an array of segments: [{ text: "Push in from " }, { slot: "s1" }, ...]
//   slots: [{ id, label, index, thumb }]
//   onChange(segments), onPointSlot(slotId)
//   multiline: Shift+Enter adds a line break. onEnter(event) runs on a plain Enter (menu closed).
//   onBackspaceEmpty(): Backspace in an empty field.
//   menuPlacement: "bottom" | "top"
// Ref: { clear(), focus(), getValue() -> { segments, text, empty } }

function makePill(slot) {
  const el = document.createElement("span");
  el.className = "ds-pill";
  el.contentEditable = "false";
  el.dataset.slot = slot.id;
  el.setAttribute("role", "button");
  el.setAttribute("aria-label", `Slot ${slot.index ?? ""} ${slot.label}`.trim());
  if (slot.thumb) {
    const img = document.createElement("img");
    img.src = slot.thumb;
    img.alt = "";
    img.draggable = false;
    el.append(img);
  }
  if (slot.index != null) {
    const n = document.createElement("span");
    n.className = "ds-pill__num ds-mono";
    n.textContent = pad2(slot.index);
    el.append(n);
  }
  el.append(document.createTextNode(slot.label));
  return el;
}

function serialize(root) {
  const out = [];
  root.childNodes.forEach((node) => {
    if (node.nodeType === 3) {
      const text = node.data.replace(/\u00a0/g, " ");
      if (text) out.push({ text });
    } else if (node.nodeName === "BR") out.push({ text: "\n" });
    else if (node.dataset?.slot) out.push({ slot: node.dataset.slot });
  });
  return out;
}

export const MentionEditor = forwardRef(function MentionEditor(
  { slots, defaultValue = [], onChange, onPointSlot, placeholder, ariaLabelledBy, ariaLabel, multiline, onEnter, onBackspaceEmpty, menuPlacement = "bottom", className },
  outerRef
) {
  const id = useId();
  const ref = useRef(null);
  const trigger = useRef(null);
  const [menu, setMenu] = useState(null); // { items, active }
  const [empty, setEmpty] = useState(!defaultValue.length);

  const isEmpty = () => !ref.current.textContent.trim() && !ref.current.querySelector("[data-slot]");
  const read = () => {
    const segments = serialize(ref.current);
    const text = segments.map((s) => (s.slot ? `@${slots.find((x) => x.id === s.slot)?.label ?? ""}` : s.text)).join("").trim();
    return { segments, text, empty: isEmpty() };
  };
  useImperativeHandle(outerRef, () => ({
    clear() {
      ref.current.replaceChildren();
      setEmpty(true);
      close();
      onChange?.([]);
    },
    focus: () => ref.current.focus(),
    getValue: read,
  }));

  useEffect(() => {
    const root = ref.current;
    defaultValue.forEach((seg) => {
      if (seg.slot) {
        const s = slots.find((x) => x.id === seg.slot);
        if (s) root.append(makePill(s));
      } else if (seg.text) root.append(document.createTextNode(seg.text));
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function detect() {
    const sel = window.getSelection();
    const root = ref.current;
    if (!sel || !sel.rangeCount || !sel.isCollapsed || !root.contains(sel.anchorNode) || sel.anchorNode.nodeType !== 3) return close();
    const before = sel.anchorNode.data.slice(0, sel.anchorOffset);
    const m = /(?:^|\s)@([^\s@]*)$/.exec(before);
    if (!m) return close();
    const q = m[1].toLowerCase();
    const items = slots.filter((s) => !q || s.label.toLowerCase().includes(q) || pad2(s.index ?? 0).includes(q));
    if (!items.length) return close();
    trigger.current = { node: sel.anchorNode, start: sel.anchorOffset - m[1].length - 1, end: sel.anchorOffset };
    setMenu((cur) => ({ items, active: Math.min(cur?.active ?? 0, items.length - 1) }));
  }
  function close() {
    trigger.current = null;
    setMenu(null);
  }
  function commit() {
    setEmpty(isEmpty());
    onChange?.(serialize(ref.current));
  }

  function insert(slot) {
    const t = trigger.current;
    if (!t) return;
    const range = document.createRange();
    range.setStart(t.node, t.start);
    range.setEnd(t.node, t.end);
    range.deleteContents();
    const pill = makePill(slot);
    range.insertNode(pill);
    const space = document.createTextNode("\u00a0");
    pill.after(space);
    const sel = window.getSelection();
    const caret = document.createRange();
    caret.setStart(space, 1);
    caret.collapse(true);
    sel.removeAllRanges();
    sel.addRange(caret);
    close();
    commit();
  }

  function onKeyDown(e) {
    if (e.nativeEvent.isComposing) return;
    if (menu) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        const d = e.key === "ArrowDown" ? 1 : -1;
        setMenu((m) => ({ ...m, active: (m.active + d + m.items.length) % m.items.length }));
        return;
      }
      if (e.key === "Enter" || e.key === "Tab") {
        e.preventDefault();
        insert(menu.items[menu.active]);
        return;
      }
      if (e.key === "Escape") {
        e.preventDefault();
        close();
        return;
      }
    }
    if (e.key === "Enter") {
      e.preventDefault();
      if (e.shiftKey && multiline) {
        document.execCommand("insertLineBreak");
        commit();
      } else onEnter?.(e);
      return;
    }
    if (e.key === "Backspace" && onBackspaceEmpty && isEmpty()) {
      e.preventDefault();
      onBackspaceEmpty();
    }
  }

  return (
    <div className={cn("ds-mention__wrap", className)}>
      <div
        ref={ref}
        className="ds-mention__input"
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-multiline={Boolean(multiline)}
        aria-labelledby={ariaLabelledBy}
        aria-label={ariaLabelledBy ? undefined : ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={Boolean(menu)}
        aria-controls={menu ? `${id}-menu` : undefined}
        data-empty={empty}
        data-placeholder={placeholder}
        spellCheck={false}
        onInput={() => {
          commit();
          detect();
        }}
        onKeyDown={onKeyDown}
        onKeyUp={(e) => !["ArrowDown", "ArrowUp", "Enter", "Tab", "Escape"].includes(e.key) && detect()}
        onClick={(e) => {
          const pill = e.target.closest?.("[data-slot]");
          if (pill) onPointSlot?.(pill.dataset.slot);
          else detect();
        }}
        onBlur={() => setTimeout(close, 120)}
        onPaste={(e) => {
          e.preventDefault();
          const text = e.clipboardData.getData("text/plain").replace(/\s+/g, " ");
          document.execCommand("insertText", false, text);
        }}
      />
      {menu && (
        <div id={`${id}-menu`} className="ds-mention__menu ds-glass" data-placement={menuPlacement} role="listbox" aria-label="Photos">
          {menu.items.map((s, n) => (
            <div
              key={s.id}
              role="option"
              aria-selected={n === menu.active}
              className="ds-mention__opt"
              onMouseDown={(e) => {
                e.preventDefault();
                insert(s);
              }}
              onMouseEnter={() => setMenu((m) => ({ ...m, active: n }))}
            >
              {s.thumb && <img src={s.thumb} alt="" draggable="false" />}
              {s.index != null && <span className="ds-mono ds-mention__num">{pad2(s.index)}</span>}
              <span>{s.label}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
});
