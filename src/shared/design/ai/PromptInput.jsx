/* Ported from Vercel AI Elements (https://github.com/vercel/ai-elements), prompt-input.tsx.
   Copyright 2023 Vercel, Inc. Licensed under the Apache License, Version 2.0 (see ./LICENSE).
   Changes:
   - JSX instead of TSX. Tailwind classes became ds- classes and tokens.
   - Ported: PromptInput, PromptInputBody, PromptInputTextarea, PromptInputHeader, PromptInputFooter,
     PromptInputTools, PromptInputButton, PromptInputSubmit, PromptInputAttachments, PromptInputAttachment,
     usePromptInputAttachments. Not ported: provider and controller, speech, select, hover card, tabs,
     command, action menu and the hidden file input.
   - PromptInputTextarea is a MentionEditor, not a <textarea>. Typing @ inserts a pill that points to an
     upload slot. Enter submits, Shift+Enter adds a line, Backspace on an empty field removes the last attachment.
   - PromptInput takes slots and onPointSlot. onSubmit gets { text, segments, files }; segments is new.
   - Attachments are chips that reference upload slots. add() takes File objects (shown through a local blob
     URL, never sent) or ready made { id, url, filename, mediaType, slotId } objects.
   - PromptInputSlotPicker is new. It attaches a slot from a PickerTray. */
import React, { createContext, forwardRef, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { ArrowUp, Paperclip, Square, X } from "lucide-react";
import { cn } from "@/shared/utils/cn";
import { Icon } from "../icons";
import { Loader } from "../GenerationLoading";
import { MentionEditor } from "../MentionEditor";
import { PickerList, PickerTray } from "../PickerTray";
import { pad2 } from "../UploadSlot";

const PromptContext = createContext(null);
const useCtx = () => {
  const ctx = useContext(PromptContext);
  if (!ctx) throw new Error("Prompt input parts must be used within PromptInput");
  return ctx;
};
export const usePromptInputAttachments = () => useCtx().attachments;

const matchesAccept = (file, accept) =>
  !accept || accept.split(",").some((rule) => {
    const r = rule.trim();
    return r.endsWith("/*") ? file.type.startsWith(r.slice(0, -1)) : file.type === r || file.name?.endsWith(r);
  });

export const PromptInput = ({ className, accept, multiple = true, maxFiles, maxFileSize, onError, onSubmit, slots = [], onPointSlot, children, ...props }) => {
  const [files, setFiles] = useState([]);
  const editorRef = useRef(null);
  const blobs = useRef(new Set());
  useEffect(() => () => blobs.current.forEach((u) => URL.revokeObjectURL(u)), []);

  const add = useCallback((input) => {
    const list = Array.from(input?.length !== undefined && !input.url ? input : [input]);
    setFiles((cur) => {
      let next = [...cur];
      for (const item of list) {
        let entry = item;
        if (typeof File !== "undefined" && item instanceof File) {
          if (!matchesAccept(item, accept)) { onError?.({ code: "accept", message: "That file type is not accepted." }); continue; }
          if (maxFileSize && item.size > maxFileSize) { onError?.({ code: "max_file_size", message: "That file is too large." }); continue; }
          const url = URL.createObjectURL(item);
          blobs.current.add(url);
          entry = { id: `${item.name}-${item.size}-${item.lastModified}`, url, filename: item.name, mediaType: item.type };
        }
        if (next.some((f) => f.id === entry.id)) continue;
        if (!multiple) next = [];
        if (maxFiles && next.length >= maxFiles) { onError?.({ code: "max_files", message: "Too many files." }); break; }
        next.push(entry);
      }
      return next;
    });
  }, [accept, maxFiles, maxFileSize, multiple, onError]);
  const remove = useCallback((id) => setFiles((cur) => cur.filter((f) => f.id !== id)), []);
  const clear = useCallback(() => setFiles([]), []);

  const attachments = useMemo(() => ({ files, add, remove, clear }), [files, add, remove, clear]);
  const ctx = useMemo(() => ({ attachments, editorRef, slots, onPointSlot }), [attachments, slots, onPointSlot]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const v = editorRef.current?.getValue() ?? { text: "", segments: [] };
    const message = { text: v.text, segments: v.segments, files: files.map(({ id, ...rest }) => rest) };
    try {
      await onSubmit?.(message, event);
      editorRef.current?.clear();
      clear();
    } catch {
      /* keep the input so nothing is lost */
    }
  };

  return (
    <PromptContext.Provider value={ctx}>
      <form
        className={cn("ds-prompt ds-glass", className)}
        onSubmit={handleSubmit}
        onDragOver={(e) => e.dataTransfer?.types?.includes("Files") && e.preventDefault()}
        onDrop={(e) => {
          if (e.dataTransfer?.files?.length) {
            e.preventDefault();
            add(e.dataTransfer.files);
          }
        }}
        {...props}
      >
        {children}
      </form>
    </PromptContext.Provider>
  );
};

export const PromptInputBody = ({ className, ...props }) => <div className={cn("ds-prompt__body", className)} {...props} />;

export const PromptInputTextarea = ({ onChange, className, placeholder = "Describe a look. Type @ for a photo.", ...props }) => {
  const { editorRef, slots, onPointSlot, attachments } = useCtx();
  return (
    <MentionEditor
      ref={editorRef}
      className={cn("ds-prompt__text", className)}
      slots={slots}
      multiline
      menuPlacement="top"
      placeholder={placeholder}
      ariaLabel="Message"
      onChange={onChange}
      onPointSlot={onPointSlot}
      onEnter={(e) => {
        const form = e.currentTarget.closest("form");
        if (form?.querySelector('button[type="submit"]')?.disabled) return;
        form?.requestSubmit();
      }}
      onBackspaceEmpty={() => {
        const last = attachments.files.at(-1);
        if (last) attachments.remove(last.id);
      }}
      {...props}
    />
  );
};

export const PromptInputHeader = ({ className, ...props }) => <div className={cn("ds-prompt__header", className)} {...props} />;
export const PromptInputFooter = ({ className, ...props }) => <div className={cn("ds-prompt__footer", className)} {...props} />;
export const PromptInputTools = ({ className, ...props }) => <div className={cn("ds-prompt__tools", className)} {...props} />;

export const PromptInputButton = forwardRef(function PromptInputButton({ className, variant = "ghost", ...props }, ref) {
  return <button ref={ref} type="button" className={cn("ds-prompt__btn", className)} data-variant={variant} {...props} />;
});

// status: "submitted" shows a loader, "streaming" a stop square, "error" a cross.
export const PromptInputSubmit = ({ className, status, children, ...props }) => {
  const glyph = status === "submitted" ? <Loader size={16} /> : status === "streaming" ? <Icon icon={Square} size={16} />
    : status === "error" ? <Icon icon={X} size={16} /> : <Icon icon={ArrowUp} size={20} />;
  return (
    <button aria-label="Submit" type="submit" className={cn("ds-prompt__submit", className)} {...props}>
      {children ?? glyph}
    </button>
  );
};

export function PromptInputAttachment({ data, className, onClick, ...props }) {
  const { attachments, onPointSlot } = useCtx();
  const isImage = data.mediaType?.startsWith("image/") && data.url;
  const label = data.filename || (isImage ? "Image" : "Attachment");
  return (
    <div className={cn("ds-attach", className)} {...props}>
      <button
        type="button"
        className="ds-attach__main"
        title={data.slotId ? `Show slot: ${label}` : label}
        onClick={(e) => {
          onClick?.(e);
          if (data.slotId) onPointSlot?.(data.slotId);
        }}
      >
        {isImage ? <img src={data.url} alt="" draggable="false" /> : <Icon icon={Paperclip} size={14} />}
        <span className="ds-attach__label">{label}</span>
      </button>
      <button type="button" className="ds-attach__remove" aria-label={`Remove ${label}`} onClick={() => attachments.remove(data.id)}>
        <Icon icon={X} size={12} />
      </button>
    </div>
  );
}

export function PromptInputAttachments({ children, className, ...props }) {
  const { files } = usePromptInputAttachments();
  if (!files.length) return null;
  return (
    <div className={cn("ds-attach__row", className)} {...props}>
      {files.map((file) => <React.Fragment key={file.id}>{children(file)}</React.Fragment>)}
    </div>
  );
}

// Attach an upload slot as a chip. Popover on desktop, sheet on phones.
export function PromptInputSlotPicker({ label = "Attach a photo" }) {
  const { slots, attachments } = useCtx();
  return (
    <PickerTray
      label={label}
      title="Your photos"
      trigger={({ ref, props: p, open }) => (
        <PromptInputButton ref={ref} aria-label={label} aria-expanded={open} {...p}><Icon icon={Paperclip} /></PromptInputButton>
      )}
    >
      {({ close }) => (
        <PickerList
          close={close}
          value={attachments.files.at(-1)?.slotId}
          options={slots.map((s) => ({ value: s.id, label: s.label, meta: pad2(s.index ?? 0) }))}
          onChange={(id) => {
            const s = slots.find((x) => x.id === id);
            attachments.add({ id: s.id, url: s.thumb, filename: `${pad2(s.index ?? 0)} ${s.label}`, mediaType: "image/jpeg", slotId: s.id });
          }}
        />
      )}
    </PickerTray>
  );
}
