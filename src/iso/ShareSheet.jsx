import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { FitImg } from "./media";
import { Check, Link2, MessageCircle, Repeat2, Search, Send, X } from "lucide-react";
import { cn } from "@/shared/utils/cn";
import { DsButton, Icon, Sheet, TypedInput, reactionFx, useToast } from "@/shared/design";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";
import { ME, handleOf, shooterNames, shareUrl } from "./data";
import { actions, useStore } from "./store";
import { Avatar } from "./ui";

// One share sheet for every post: a modal from 600px up, a bottom sheet on compact screens.
// People, messages and Instagram are simulated. Copy link works signed out, there is no sign in.
// lucide has no brand icons, so Instagram is a plain outline glyph at the same stroke.
const InstagramGlyph = (props) => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
    <rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.2" cy="6.8" r="0.6" fill="currentColor" />
  </svg>
);
const ShareContext = createContext(() => {});
export const useShare = () => useContext(ShareContext);

const postUrl = (post) => shareUrl(`#/${post.kind === "shoot" ? "shoot" : "post"}/${post.origId || post.id}`);

async function copy(text) {
  try { await navigator.clipboard.writeText(text); return; } catch { /* fall back */ }
  const t = document.createElement("textarea");
  t.value = text; t.style.position = "fixed"; t.style.opacity = "0";
  document.body.append(t); t.select();
  try { document.execCommand("copy"); } catch { /* ignore */ }
  t.remove();
}

function ShareBody({ post, onClose, initialFocus, pane }) {
  const toast = useToast();
  const follows = useStore((s) => s.follows);
  const reposted = useStore((s) => s.reposts.some((r) => r.postId === (post.origId || post.id)));
  const [q, setQ] = useState("");
  const [picked, setPicked] = useState([]);
  const [note, setNote] = useState("");
  const people = useMemo(() => {
    const all = shooterNames.filter((n) => handleOf(n) !== ME.handle && n !== post.author).map((n) => ({ name: n, handle: handleOf(n), followed: !!follows[handleOf(n)] }));
    all.sort((a, b) => Number(b.followed) - Number(a.followed));
    const query = q.trim().toLowerCase();
    return (query ? all.filter((p) => p.handle.includes(query) || p.name.toLowerCase().includes(query)) : all).slice(0, 8);
  }, [q, follows, post.author]);
  const item = post.items[0];
  const tool = item?.tool;
  const url = postUrl(post);
  const toggle = (h, el) => {
    setPicked((cur) => (cur.includes(h) ? cur.filter((x) => x !== h) : [...cur, h]));
    if (!picked.includes(h) && el) { const [x, y] = reactionFx.center(el); reactionFx.radial(x, y, undefined, 6, 34); }
  };
  const send = (e) => {
    const [x, y] = reactionFx.center(e.currentTarget);
    reactionFx.floatUp(x, y, undefined, 5, 80, 120);
    actions.sent(picked.length);
    toast(`Sent to ${picked.length} ${picked.length > 1 ? "people" : "person"}`);
    onClose();
  };
  const sendRef = useRef(null);
  const sendBox = picked.length > 0 && (
    <div className="iso-share__send">
      <span className="iso-share__from"><Avatar name="Harold" handle={ME.handle} size={24} />From {ME.handle}</span>
      <TypedInput kind="text" label="Message" placeholder="Add a message" value={note} onChange={setNote} />
      <DsButton ref={sendRef} variant="primary" onClick={send}><Icon icon={Send} />Send to {picked.length}</DsButton>
    </div>
  );
  const body = (
    <>
      <div className="iso-share__post">
        <span className="iso-share__thumb iso-fithost"><FitImg src={item?.poster || item?.src} frame={3 / 2} /></span>
        <div>
          <b>{post.property || post.title}</b>
          <span>Shot by {post.handle}{tool && <> · Tool by {tool.creatorHandle}</>}</span>
          {tool && <span className="iso-share__tool">{tool.name}</span>}
        </div>
      </div>
      <label className="iso-share__q">
        <Icon icon={Search} />
        <input ref={initialFocus} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search people" aria-label="Search people" autoComplete="off" inputMode="search" />
      </label>
      <ul className="iso-share__people" aria-label="People">
        {people.map((p) => {
          const on = picked.includes(p.handle);
          return (
            <li key={p.handle}>
              <button type="button" className="iso-share__p" aria-pressed={on} onClick={(e) => toggle(p.handle, e.currentTarget.querySelector(".iso-share__av"))}>
                <span className="iso-share__av"><Avatar name={p.name} size={56} />{on && <i className="select-check-pop"><Icon icon={Check} size={14} strokeWidth={2.5} /></i>}</span>
                <span>{p.handle}</span>
              </button>
            </li>
          );
        })}
        {people.length === 0 && <li className="iso-share__none">No one matches.</li>}
      </ul>
      {!pane && sendBox}
      <div className="iso-share__div" />
      <div className="iso-share__opts">
        <button type="button" className="iso-share__o iso-share__o--feed" onClick={(e) => {
          const [x, y] = reactionFx.center(e.currentTarget.querySelector(".iso-share__ic"));
          const added = actions.toggleRepost(post.origId || post.id);
          if (added) reactionFx.radial(x, y, undefined, 8, 40);
          toast(added ? `Reposted to Your feed, with credit to ${post.handle}` : "Removed from Your feed");
          onClose();
        }}>
          <span className="iso-share__ic"><Icon icon={Repeat2} /></span>{reposted ? "In Your feed" : "Repost to Your feed"}
        </button>
        <button type="button" className="iso-share__o" onClick={async () => { await copy(url); toast("Link copied. Anyone can open it, no sign in"); onClose(); }}>
          <span className="iso-share__ic"><Icon icon={Link2} /></span>Copy link
        </button>
        <button type="button" className="iso-share__o" onClick={async () => {
          if (navigator.share) { try { await navigator.share({ title: post.property, url }); onClose(); return; } catch { /* cancelled */ } }
          await copy(url); toast("Link copied for Messages"); onClose();
        }}>
          <span className="iso-share__ic"><Icon icon={MessageCircle} /></span>Messages
        </button>
        <button type="button" className="iso-share__o" onClick={async () => { await copy(url); toast("Link copied. Paste it in Instagram"); onClose(); }}>
          <span className="iso-share__ic"><InstagramGlyph /></span>Instagram
        </button>
      </div>
    </>
  );
  if (!pane) return <div className="iso-share" data-has={picked.length > 0}>{body}</div>;
  return (
    <div className="iso-share iso-share--pane" data-has={picked.length > 0}>
      <div className="iso-share__scroll">{body}</div>
      {sendBox && <div className="iso-share__foot">{sendBox}</div>}
    </div>
  );
}

// Share in the feed side panel or right drawer: header, scrolling body, send pinned to the bottom.
export function SharePane({ post, onClose, closeRef }) {
  return (
    <div className="iso-cpane">
      <div className="iso-cpane__head">
        <div className="iso-cpane__titles"><p className="iso-cpane__count">Share</p><p className="iso-cpane__post">{post.property || post.title}</p></div>
        <button ref={closeRef} type="button" className="iso-iconbtn iso-cpane__close" aria-label="Close share" onClick={onClose}><Icon icon={X} /></button>
      </div>
      <ShareBody post={post} onClose={onClose} pane />
    </div>
  );
}

function Modal({ post, onClose }) {
  const search = useRef(null);
  const box = useRef(null);
  useEffect(() => {
    const prev = document.activeElement;
    const key = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && box.current) {
        const f = [...box.current.querySelectorAll("button,input,a[href]")].filter((x) => !x.disabled && x.offsetParent !== null);
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", key);
    setTimeout(() => search.current?.focus({ preventScroll: true }), 50);
    return () => { document.removeEventListener("keydown", key); prev?.focus?.(); };
  }, [onClose]);
  return (
    <div className="iso-share__ov" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={box} className="iso-share__modal ds-glass" role="dialog" aria-modal="true" aria-label="Share post">
        <div className="iso-share__head"><b>Share</b><button type="button" className="iso-iconbtn" aria-label="Close" onClick={onClose}><Icon icon={X} /></button></div>
        <ShareBody post={post} onClose={onClose} initialFocus={search} />
      </div>
    </div>
  );
}

// Bottom sheet version for compact screens, for callers that own the open state.
export function ShareBottomSheet({ post, open, onOpenChange }) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange} title="Share" snapPoints={[0.92]}>
      {post && <ShareBody post={post} onClose={() => onOpenChange(false)} />}
    </Sheet>
  );
}

export function ShareProvider({ children }) {
  const [post, setPost] = useState(null);
  const wide = useMediaQuery("(min-width: 600px)");
  const close = () => setPost(null);
  return (
    <ShareContext.Provider value={setPost}>
      {children}
      {post && wide && <Modal post={post} onClose={close} />}
      <Sheet open={Boolean(post) && !wide} onOpenChange={(o) => !o && close()} title="Share" snapPoints={[0.92]}>
        {post && !wide && <ShareBody post={post} onClose={close} />}
      </Sheet>
    </ShareContext.Provider>
  );
}
