import React, { useEffect, useMemo, useRef, useState } from "react";
import { ChevronRight, Coins, Compass, Images, LayoutGrid, Play, Plus, Search, Settings, Trophy, PanelLeftClose, PanelLeftOpen, X, Crosshair, Bell, Moon, Check, LogOut, ArrowLeft } from "lucide-react";
import { FloatingFocusManager, FloatingPortal, autoUpdate, flip, offset, shift, useDismiss, useFloating, useInteractions, useRole } from "@floating-ui/react";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";
import { cn } from "@/shared/utils/cn";
import { DsButton, Icon, Sheet, ToolGlyph, isFaceSafe, setFaceSafe } from "@/shared/design";
import { actions, signOut, useStore } from "./store";
import { tools, TYPE_BY_ID, shooterNames, handleOf, toolHref, ME } from "./data";
import { PEOPLE } from "./people";
import { usePosts } from "./posts";
import { Avatar } from "./ui";
import { ActivityBell, ActivityHost, openActivity } from "./Activity";
import { SUBPAGES, backFor, labelOf } from "./nav";
import { usePost } from "./posts";

const NAV = [
  { id: "feed", label: "Your feed", icon: Play, href: "#/feed", match: ["feed"] },
  { id: "explore", label: "Explore", icon: Compass, href: "#/explore", match: ["explore"] },
  { id: "tools", label: "Tools", icon: LayoutGrid, href: "#/tools", match: ["tools", "tool", "madewith"] },
  { id: "leaderboard", label: "Leaderboard", icon: Trophy, href: "#/leaderboard", match: ["leaderboard"], live: true },
  { id: "gallery", label: "Your gallery", icon: Images, href: "#/gallery", match: ["gallery", "galleryitem", "publish"] },
];
const TABS = [
  { id: "feed", label: "Feed", icon: Play, href: "#/feed", match: ["feed", "explore", "post", "shoot", "profile"] },
  { id: "tools", label: "Tools", icon: LayoutGrid, href: "#/tools", match: ["tools", "tool", "madewith"] },
  { id: "upload", label: "Upload", plus: true, href: "#/upload", match: ["upload"] },
  { id: "ranks", label: "Leaderboard", icon: Trophy, href: "#/leaderboard", match: ["leaderboard"] },
  { id: "gallery", label: "Gallery", icon: Images, href: "#/gallery", match: ["gallery", "galleryitem", "publish"] },
];

export function Wordmark({ compact }) {
  return (
    <a className="iso-wordmark" href="#/feed" aria-label="ISO Room by AutoHDR, home">
      <span className="iso-mark"><img src="./brand/iso-room-mark.png" width="22" height="22" alt="" /></span>
      {!compact && <span><b>ISO Room</b><small><img src="./brand/autohdr.svg" width="14" height="14" alt="" />by AutoHDR</small></span>}
    </a>
  );
}

export function SearchOverlay({ open, onClose }) {
  const [q, setQ] = useState("");
  const input = useRef(null);
  const posts = usePosts();
  useEffect(() => { if (open) { setQ(""); setTimeout(() => input.current?.focus(), 30); } }, [open]);
  useEffect(() => {
    if (!open) return;
    const k = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, onClose]);
  const query = q.trim().toLowerCase();
  const results = useMemo(() => {
    if (!query) return { tools: tools.filter((t) => t.rating >= 4.5).slice(0, 5), shooters: shooterNames.slice(0, 4), tags: [], posts: [] };
    return {
      tools: tools.filter((t) => (t.name + " " + t.summary + " " + t.categories.join(" ")).toLowerCase().includes(query)).slice(0, 6),
      shooters: PEOPLE.map((p) => p.name).filter((n) => (n + handleOf(n)).toLowerCase().includes(query)).slice(0, 4),
      tags: tools.filter((t) => t.name.toLowerCase().includes(query)).slice(0, 4),
      posts: posts.filter((p) => (p.property + " " + p.title).toLowerCase().includes(query)).slice(0, 4),
    };
  }, [query, posts]);
  if (!open) return null;
  const go = () => onClose();
  return (
    <div className="iso-search" role="dialog" aria-modal="true" aria-label="Search" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="iso-search__box ds-glass">
        <div className="iso-search__bar">
          <Icon icon={Search} />
          <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search tools, photographers, tags" aria-label="Search tools, photographers, tags" onKeyDown={(e) => { if (e.key === "Enter" && q.trim()) { location.hash = `#/explore?q=${encodeURIComponent(q.trim())}`; go(); } }} />
          <button type="button" className="iso-iconbtn" onClick={onClose} aria-label="Close search"><Icon icon={X} /></button>
        </div>
        <div className="iso-search__body">
          {results.tools.length > 0 && <p className="iso-search__h">{query ? "Tools" : "Top rated tools"}</p>}
          {results.tools.map((t) => (
            <a key={t.id} className="iso-search__row" href={toolHref(t)} onClick={go}>
              <ToolGlyph type={t.type} /><span>{t.name}</span><small>{TYPE_BY_ID[t.type].label}</small>
            </a>
          ))}
          {results.shooters.length > 0 && <p className="iso-search__h">Photographers</p>}
          {results.shooters.map((n) => (
            <a key={n} className="iso-search__row" href={`#/${handleOf(n)}`} onClick={go}><Avatar name={n} size={24} /><span>{handleOf(n)}</span></a>
          ))}
          {results.tags.length > 0 && <p className="iso-search__h">Tags</p>}
          {results.tags.map((t) => (
            <a key={t.id} className="iso-search__row" href={`#/${t.type}/${t.id}/made-with`} onClick={go}><span>#{t.name.replace(/[^A-Za-z0-9]+/g, "")}</span></a>
          ))}
          {results.posts.length > 0 && <p className="iso-search__h">Posts</p>}
          {results.posts.map((p) => (
            <a key={p.id} className="iso-search__row" href={`#/post/${p.id}`} onClick={go}><span>{p.property}</span><small>{p.handle}</small></a>
          ))}
          {query && !results.tools.length && !results.shooters.length && !results.posts.length && <p className="iso-search__empty">Nothing found. Try a tool name or a photographer.</p>}
        </div>
      </div>
    </div>
  );
}

// Settings: a compact menu. A popover anchored to the gear at 600px and up, a content-sized sheet on phones.
function SettingsMenu({ onClose, firstRef }) {
  const [confirm, setConfirm] = useState(false);
  const [face, setFace] = useState(isFaceSafe());
  const notify = useStore((s) => s.notify !== false);
  const toggleFace = () => { const next = !face; setFace(next); setFaceSafe(next); };
  return confirm ? (
    <div className="iso-set__confirm" role="alertdialog" aria-labelledby="iso-set-q">
      <p id="iso-set-q" className="iso-set__q">Sign out of ISO Room?</p>
      <div className="iso-set__acts">
        <button type="button" className="iso-set__btn" onClick={() => setConfirm(false)} autoFocus>Cancel</button>
        <button type="button" className="iso-set__btn iso-set__btn--danger" onClick={() => { onClose(); signOut(); }}>Sign out</button>
      </div>
    </div>
  ) : (
    <ul className="iso-set__list" role="menu" aria-label="Settings">
      <li role="none">
        <a ref={firstRef} role="menuitem" className="iso-set__row iso-set__acct" href={`#/${ME.handle}`} onClick={onClose}>
          <Avatar name={ME.name} handle={ME.handle} size={32} />
          <span className="iso-set__label iso-set__who"><b>{ME.name}</b><small>{ME.handle}</small></span>
          <span className="iso-set__view">View profile</span><Icon icon={ChevronRight} size={16} className="iso-set__chev" />
        </a>
      </li>
      <li role="separator" className="iso-set__div" />
      <li role="none">
        <button type="button" role="menuitemcheckbox" aria-checked={notify} className="iso-set__row" onClick={() => actions.setNotify(!notify)}>
          <Icon icon={Bell} size={20} /><span className="iso-set__label">Notifications</span>
          <span className="iso-set__switch" data-on={notify || undefined} aria-hidden="true"><i /></span>
        </button>
      </li>
      <li role="none">
        <button type="button" role="menuitemcheckbox" aria-checked={face} className="iso-set__row" onClick={toggleFace}>
          <Icon icon={Crosshair} size={20} /><span className="iso-set__label">Show face-safe zone</span>
          <span className="iso-set__switch" data-on={face || undefined} aria-hidden="true"><i /></span>
        </button>
      </li>
      <li role="none">
        <span className="iso-set__row iso-set__row--static" role="menuitem" aria-disabled="true" data-hint="More themes soon" aria-label="Appearance: Dark. More themes soon">
          <Icon icon={Moon} size={20} /><span className="iso-set__label">Appearance</span>
          <span className="iso-set__val">Dark<Icon icon={Check} size={16} /></span>
        </span>
      </li>
      <li role="separator" className="iso-set__div" />
      <li role="none">
        <button type="button" role="menuitem" className="iso-set__row iso-set__row--danger" onClick={() => setConfirm(true)}>
          <Icon icon={LogOut} size={20} /><span className="iso-set__label">Sign out</span>
        </button>
      </li>
    </ul>
  );
}

function SettingsHead() {
  return (
    <div className="iso-set__head">
      <p className="iso-set__title">Settings</p>
    </div>
  );
}

function SettingsPopover({ open, onOpenChange, anchor }) {
  const { refs, floatingStyles, context, isPositioned } = useFloating({
    open, onOpenChange, placement: "right-end", transform: false,
    elements: { reference: anchor },
    whileElementsMounted: autoUpdate,
    // Clear the sidebar: the popover starts 8px past the nav's right edge, bottom-aligned with the gear.
    middleware: [offset(() => { const nav = document.querySelector(".iso-nav"); return nav && anchor ? Math.max(8, nav.getBoundingClientRect().right - anchor.getBoundingClientRect().right + 8) : 12; }), flip({ fallbackPlacements: ["top-start"] }), shift({ padding: 12 })],
  });
  const dismiss = useDismiss(context);
  const role = useRole(context, { role: "dialog" });
  const { getFloatingProps } = useInteractions([dismiss, role]);
  const first = useRef(null);
  if (!open) return null;
  return (
    <FloatingPortal>
      <FloatingFocusManager context={context} modal={false} initialFocus={first} returnFocus>
        <div ref={refs.setFloating} className="iso-set" aria-label="Settings" style={{ ...floatingStyles, visibility: isPositioned ? "visible" : "hidden" }} {...getFloatingProps()}>
          <SettingsHead />
          <SettingsMenu onClose={() => onOpenChange(false)} firstRef={first} />
        </div>
      </FloatingFocusManager>
    </FloatingPortal>
  );
}

function SettingsSheet({ open, onOpenChange }) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange} title="Settings" fit className="iso-set-sheet">
      <SettingsMenu onClose={() => onOpenChange(false)} />
    </Sheet>
  );
}

export function useSearch() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const k = (e) => {
      if (e.key === "/" && !/input|textarea/i.test(e.target.tagName) && !e.target.isContentEditable) { e.preventDefault(); setOpen(true); }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);
  return [open, setOpen];
}

export function Shell({ route, children, onSearch }) {
  const collapsed = useStore((s) => s.nav.collapsed);
  const credits = useStore((s) => s.credits);
  const [settings, setSettings] = useState(false);
  const [gear, setGear] = useState(null);
  const desktop = useMediaQuery("(min-width: 600px)");
  const on = (item) => item.match.includes(route.name);
  // Subpages get a back control that names where it goes. Top-level pages and task pages do not.
  // Old #/activity links land on the feed with the Activity popover (or sheet) open.
  useEffect(() => {
    if (!route.openActivity) return;
    history.replaceState(history.state, "", "#/feed");
    // No timer to cancel: the request stays pending until the visible bell picks it up.
    openActivity();
  }, [route.openActivity]);
  const sub = SUBPAGES.has(route.name);
  const back = sub ? backFor(route) : null;
  const post = usePost(route.name === "post" || route.name === "shoot" ? route.id : null);
  const title = route.name === "notfound" ? "Page not found" : post ? (post.property || post.title) : labelOf(location.hash) || "";
  return (
    <div className="iso-app" data-collapsed={collapsed} data-route={route.name}>
      <nav className="iso-nav" aria-label="Main">
        <div className="iso-nav__top">
          <Wordmark compact={collapsed} />
          <button type="button" className="iso-iconbtn iso-nav__collapse" aria-label={collapsed ? "Expand navigation" : "Collapse navigation"} onClick={() => actions.setCollapsed(!collapsed)}>
            <Icon icon={collapsed ? PanelLeftOpen : PanelLeftClose} />
          </button>
        </div>
        <button type="button" className="iso-nav__search" onClick={onSearch} aria-label="Search">
          <Icon icon={Search} /><span>Search</span><kbd className="ds-mono">/</kbd>
        </button>
        <ul className="iso-nav__list">
          {NAV.map((n) => (
            <li key={n.id}>
              <a className="iso-nav__item" href={n.href} aria-current={on(n) ? "page" : undefined} title={collapsed ? n.label : undefined}>
                <Icon icon={n.icon} />
                <span className="iso-nav__label">{n.label}</span>
                {n.live && <span className="iso-live" aria-label="Weekly challenge is open" title="Weekly challenge is open"><i />Live</span>}
              </a>
            </li>
          ))}
        </ul>
        <a className="iso-nav__upload" href="#/upload" aria-current={route.name === "upload" ? "page" : undefined} title="Upload">
          <Icon icon={Plus} className="iso-plus" /><span className="iso-nav__label">Upload</span>
        </a>
        <div className="iso-nav__foot">
          <a className="iso-nav__me" href="#/gallery" title={`${ME.handle}, your gallery`} aria-label={`Your account, ${ME.handle}`}><Avatar name={ME.name} handle={ME.handle} size={28} /></a>
          <a className="iso-nav__credits ds-mono" href="#/gallery" title="Credits"><Icon icon={Coins} />{credits}<span className="iso-nav__label"> credits</span></a>
          <ActivityBell className="iso-nav__bell" />
          <button ref={setGear} type="button" className="iso-iconbtn" aria-label="Settings" aria-haspopup="dialog" aria-expanded={settings && desktop} onClick={() => setSettings((v) => !v)}><Icon icon={Settings} /></button>
        </div>
      </nav>

      <header className="iso-topbar" data-sub={sub || undefined}>
        {sub ? (
          <>
            <a className="iso-iconbtn iso-topbar__back" href={back.hash} aria-label={back.label} onClick={(e) => { e.preventDefault(); back.go(); }}><Icon icon={ArrowLeft} /></a>
            <span className="iso-topbar__title">{title}</span>
          </>
        ) : <Wordmark />}
        <button type="button" className="iso-iconbtn" aria-label="Search" onClick={onSearch}><Icon icon={Search} /></button>
        <span className="ds-mono iso-topbar__credits"><Icon icon={Coins} size={16} />{credits}</span>
        <ActivityBell className="iso-topbar__bell" variant="top" />
        <button type="button" className="iso-iconbtn iso-topbar__gear" aria-label="Settings" onClick={() => setSettings(true)}><Icon icon={Settings} /></button>
      </header>

      <ActivityHost />
      <main className="iso-main" id="main" tabIndex={-1}>
        {sub && (
          <div className="iso-backbar">
            <a className="iso-back" href={back.hash} onClick={(e) => { e.preventDefault(); back.go(); }}><Icon icon={ArrowLeft} size={16} /><span>{back.label}</span></a>
          </div>
        )}
        {children}
      </main>

      <nav className="iso-tabs ds-glass" aria-label="Tabs">
        {TABS.map((t) => (
          <a key={t.id} className={cn("iso-tabs__item", t.plus && "is-plus")} href={t.href} aria-current={on(t) ? "page" : undefined} aria-label={t.label}>
            {t.plus ? <span className="iso-tabs__plus"><Icon icon={Plus} size={16} strokeWidth={2} /></span> : <Icon icon={t.icon} size={24} />}
            <span>{t.label}</span>
          </a>
        ))}
      </nav>
      {desktop ? <SettingsPopover open={settings} onOpenChange={setSettings} anchor={gear} /> : <SettingsSheet open={settings} onOpenChange={setSettings} />}
    </div>
  );
}
