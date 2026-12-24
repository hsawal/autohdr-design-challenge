import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Drawer } from "vaul";
import { Heart, X } from "lucide-react";
import { Icon, useReactionFx } from "@/shared/design";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";
import { CLOCK, ago, commentsFor, compact, ME } from "./data";
import { actions, useStore } from "./store";
import { Avatar, ToolChip } from "./ui";
import { FeaturedBadges } from "./AchievementsUI";

// Seeded threads from mockEngagement plus your own comments and replies from the store.
// total counts every comment and reply, the same number the rail and the Post page show.
export function useThreads(post) {
  const mine = useStore((s) => s.comments[post.id]);
  return useMemo(() => {
    const base = commentsFor(post).map((th) => ({ ...th, replies: [...th.replies] }));
    const byId = new Map(base.map((t) => [t.id, t]));
    const top = [];
    (mine || []).forEach((c, i) => {
      const cm = { id: c.id || `mine-${post.id}-${i}`, by: c.by, text: c.text, t: c.t, likes: 0, mine: true };
      const parent = c.parent && byId.get(c.parent);
      if (parent) parent.replies.push(cm);
      else { const th = { ...cm, replies: [] }; top.unshift(th); byId.set(th.id, th); }
    });
    const threads = [...top, ...base];
    return { threads, total: threads.reduce((a, t) => a + 1 + t.replies.length, 0) };
  }, [post, mine]);
}

const when = (t) => (t > CLOCK ? "now" : ago(t));
function roleOf(by, post) {
  if (by === post.handle) return "Photographer";
  const tool = post.tool || post.items?.[0]?.tool;
  if (tool && by === tool.creatorHandle) return "Tool creator";
  return null;
}

function Comment({ c, post, reply, onReply }) {
  const fx = useReactionFx();
  const liked = useStore((s) => !!s.cliked?.[c.id]);
  const heart = useRef(null), count = useRef(null);
  const role = roleOf(c.by, post);
  const n = c.likes + (liked ? 1 : 0);
  const onLike = () => {
    actions.toggleCommentLike(c.id);
    if (!liked) fx.like(heart.current); else fx.bump(heart.current);
    fx.tick(count.current);
  };
  return (
    <div className="iso-cmt" data-reply={reply || undefined} data-cid={c.id}>
      <a href={`#/${c.by}`} className="iso-cmt__av" tabIndex={-1} aria-hidden="true"><Avatar name={c.by} handle={c.by} size={reply ? 24 : 32} /></a>
      <div className="iso-cmt__body">
        <p className="iso-cmt__meta">
          <a href={`#/${c.by}`} className="iso-cmt__name">{c.by}</a>
          {role && <span className="iso-role">{role}</span>}
          <FeaturedBadges handle={c.by} max={1} size={24} className="iso-cmt__badge" />
          <span className="iso-cmt__time ds-mono">{when(c.t)}</span>
        </p>
        <p className="iso-cmt__text">{c.text}</p>
        <div className="iso-cmt__acts">
          <button type="button" className="iso-cmt__act" onClick={() => onReply(c)} aria-label={`Reply to ${c.by}`}>Reply</button>
          <button ref={heart} type="button" className="iso-cmt__act iso-cmt__like" data-on={liked || undefined} aria-pressed={liked} aria-label={`Like comment, ${n} ${n === 1 ? "like" : "likes"}`} onClick={onLike}>
            <Icon icon={Heart} size={16} />
            <span ref={count} className="ds-mono">{n > 0 ? compact(n) : ""}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

// One reply shows. The rest sit behind "View N more replies". Threads you replied in stay open.
function Thread({ th, post, onReply }) {
  const [open, setOpen] = useState(false);
  const all = open || th.replies.length <= 2 || th.replies.some((r) => r.mine);
  const shown = all ? th.replies : th.replies.slice(0, 1);
  const more = th.replies.length - shown.length;
  const replyHere = (c) => onReply(th, c);
  return (
    <li className="iso-thread">
      <Comment c={th} post={post} onReply={replyHere} />
      {th.replies.length > 0 && (
        <div className="iso-thread__replies">
          {shown.map((r) => <Comment key={r.id} c={r} post={post} reply onReply={replyHere} />)}
          {more > 0 && <button type="button" className="iso-thread__more" aria-expanded={false} onClick={() => setOpen(true)}>View {more} more {more === 1 ? "reply" : "replies"}</button>}
        </div>
      )}
    </li>
  );
}

const EMOJI = [["🔥", "fire"], ["👏", "clapping hands"], ["😍", "heart eyes"], ["📸", "camera"]];
const ASK = ["What settings?", "How many brackets?", "Which tool?"];
const LINE = 20, PAD = 11, MAX_LINES = 5;

function Composer({ post, text, setText, replyTo, clearReply, inputRef }) {
  const send = () => {
    const v = text.trim();
    if (!v) return;
    actions.addComment(post.id, v, replyTo?.thread || null);
    setText("");
    clearReply();
  };
  // Grows with the text from one line (44px) to five, then scrolls.
  useLayoutEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, LINE * MAX_LINES + PAD * 2)}px`;
  }, [text]);
  const insert = (s) => {
    const el = inputRef.current;
    const a = el?.selectionStart ?? text.length, b = el?.selectionEnd ?? text.length;
    const next = text.slice(0, a) + s + text.slice(b);
    setText(next);
    requestAnimationFrame(() => { el?.focus(); el?.setSelectionRange(a + s.length, a + s.length); });
  };
  return (
    <form className="iso-compose" data-vaul-no-drag onSubmit={(e) => { e.preventDefault(); send(); }}>
      {replyTo && (
        <p className="iso-compose__to">Replying to <b>{replyTo.to}</b>
          <button type="button" className="iso-compose__cancel" aria-label="Cancel reply" onClick={() => { clearReply(); setText(""); }}><Icon icon={X} size={16} /></button>
        </p>
      )}
      <div className="iso-compose__chips" role="group" aria-label="Quick reactions">
        {EMOJI.map(([e, name]) => <button key={e} type="button" className="iso-chipbtn" aria-label={`Add ${name}`} onClick={() => insert(e)}><span>{e}</span></button>)}
      </div>
      <div className="iso-compose__row">
        <Avatar name={ME.name} handle={ME.handle} size={32} className="iso-compose__me" />
        <div className="iso-compose__box">
          <textarea ref={inputRef} rows={1} aria-label="Add a comment" placeholder="Add a comment…" value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); send(); } }} />
          <button type="submit" className="iso-compose__post" disabled={!text.trim()} aria-keyshortcuts="Meta+Enter">Post</button>
        </div>
      </div>
    </form>
  );
}

// 56px header, the thread list and a composer stuck to the bottom. Used by the side panel, the right drawer and the phone sheet.
export function CommentsPane({ post, onClose, closeRef, Title = "h2", focusId }) {
  const { threads, total } = useThreads(post);
  const [text, setText] = useState("");
  const [replyTo, setReplyTo] = useState(null); // { thread, to }
  const inputRef = useRef(null);
  const focusInput = () => requestAnimationFrame(() => { const el = inputRef.current; if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); } });
  const onReply = (th, c) => {
    setReplyTo({ thread: th.id, to: c.by });
    setText(c.by === ME.handle ? "" : `${c.by} `);
    focusInput();
  };
  const ask = (q) => { setText(q); setReplyTo(null); focusInput(); };
  // Opened from Activity: scroll to that comment and mark it briefly.
  const listRef = useRef(null);
  useEffect(() => {
    if (!focusId) return;
    const id = setTimeout(() => {
      const el = listRef.current?.querySelector(`[data-cid="${CSS.escape(focusId)}"]`);
      if (!el) return;
      el.scrollIntoView({ block: "center", behavior: "auto" });
      el.setAttribute("data-focus", "");
      setTimeout(() => el.removeAttribute("data-focus"), 2400);
    }, 350);
    return () => clearTimeout(id);
  }, [focusId]);
  return (
    <div className="iso-cpane">
      <div className="iso-cpane__head">
        <div className="iso-cpane__titles">
          <Title className="iso-cpane__count"><span className="ds-mono">{total}</span> {total === 1 ? "comment" : "comments"}</Title>
          <p className="iso-cpane__post"><span className="iso-cpane__ptitle">{post.property || post.title}</span>{(post.tool || post.items?.[0]?.tool) && <ToolChip tool={post.tool || post.items?.[0]?.tool} />}</p>
        </div>
        <button ref={closeRef} type="button" className="iso-iconbtn iso-cpane__close" aria-label="Close comments" onClick={onClose}><Icon icon={X} /></button>
      </div>
      <div className="iso-cpane__list" data-vaul-no-drag ref={listRef}>
        {threads.length > 0 && <ul className="iso-threads">{threads.map((th) => <Thread key={th.id} th={th} post={post} onReply={onReply} />)}</ul>}
        {total <= 4 && (
          <div className="iso-cask">
            <p>{total === 0 ? "Be the first to ask about the edit." : "Ask about the edit."}</p>
            <div className="iso-cask__chips">{ASK.map((q) => <button key={q} type="button" className="iso-chipbtn" onClick={() => ask(q)}><span>{q}</span></button>)}</div>
          </div>
        )}
      </div>
      <div className="iso-cpane__form">
        <Composer post={post} text={text} setText={setText} replyTo={replyTo} clearReply={() => setReplyTo(null)} inputRef={inputRef} />
      </div>
    </div>
  );
}

// Comments outside the feed's side panel: a right panel from 600px, a bottom sheet on phones.
export function CommentsSheet({ post, open, onOpenChange, focusId }) {
  const side = useMediaQuery("(min-width: 600px)");
  const closeRef = useRef(null);
  return (
    <Drawer.Root open={open} onOpenChange={onOpenChange} direction={side ? "right" : "bottom"}>
      <Drawer.Portal>
        <Drawer.Overlay className="iso-cdrawer__overlay" />
        <Drawer.Content className={side ? "iso-cdrawer ds-glass" : "iso-csheet ds-glass"} aria-describedby={undefined}
          onOpenAutoFocus={(e) => { e.preventDefault(); closeRef.current?.focus(); }}>
          <Drawer.Title className="iso-sr">Comments</Drawer.Title>
          {!side && <Drawer.Handle className="iso-csheet__grab" />}
          {post && <CommentsPane post={post} onClose={() => onOpenChange(false)} closeRef={closeRef} Title="p" focusId={focusId} />}
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
