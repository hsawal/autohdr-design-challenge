import React, {useEffect, useRef, useState} from "react";
import "./chrome.css";

// Use the editor's glass surfaces and responsive header/dock rules from the local stylesheet.
const nav = "NavBar-module-scss-module__wFH0VW__";
const dock = "MobileBottomNav-module-scss-module__HUIGVW__";
const glass = "grad-border text-white glass-shadow-2 grad-glass-7 [--angle:-50deg] [background:linear-gradient(rgba(255,255,255,0.04),rgba(255,255,255,0.04)),linear-gradient(-7deg,rgba(255,255,255,0.06)_5%,rgba(0,0,0,0.04))] before:opacity-35 hover:bg-white/6";
const base = "inline-flex items-center justify-center whitespace-nowrap [transition:150ms_ease] [transition-property:opacity,outline,color,border,background,transform] active:scale-[0.97] focus-visible:outline-none font-medium cursor-pointer";
const phone = [base, "gap-3", glass, "size-9 shrink-0 rounded-10 grad-white-5 md:size-10 grad-spin glass-shadow-7 outline -outline-offset-1 outline-white/12 backdrop-blur-sm", nav+"phoneControl"].join(" ");
const dark = base+" rounded-4xl grad-spin grad-border bg-white/4 text-white grad-white-1 before:p-0.5 before:opacity-20 hover:bg-white/12";
const unavailable = { "aria-disabled": true, tabIndex: 0 };
const desktopLinks = ["Contact", "Automations", "Pricing", "API", "Feed", "Models"];
const menuLinks = ["API", "Models", "Listings", "Pricing", "Knowledge", "Contact", "Support", "Live Feed"];

function Listings() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.35" strokeLinejoin="round" className="size-6 shrink-0 text-mint drop-shadow-[0_0_6px_rgba(48,212,241,0.55)]">
    <path d="M2 9 12 5.2 22 9" strokeLinecap="round" />
    <path d="M4.4 11.8h8.8M4.4 15h14.2M4.4 18.2h9.1" />
  </svg>;
}

function Brand({desktop, feed}) {
  const Mark = feed ? "a" : "button";
  return <div className={"flex shrink-0 items-center gap-1.5 " + (desktop ? "max-xl:hidden" : "mr-6 min-w-0 xl:hidden "+nav+"phoneLogo")}>
    <Mark {...(feed ? { href: "#/upload" } : { type: "button", ...unavailable })} className="flex shrink-0 items-center gap-1.5 select-none">
      <span className="flex size-9 shrink-0 items-center justify-center overflow-hidden">
        <img alt="" width="36" height="36" src="./brand/autohdr.svg" />
      </span>
      <p className="body-text-16-20 font-medium">AutoHDR</p>
    </Mark>
  </div>;
}

function Destinations({mobile, onChoose, feed}) {
  const item = mobile
    ? "grad-border isolate block rounded-2xl body-text-18-24 shadow-none grad-glass-1 before:opacity-0 before:[--angle:45deg]"
    : "shrink-0 body-text-16-20 text-white/60 transition-colors duration-300 hover:text-white";
  const link = mobile ? "block p-3 text-center text-white/60" : "";
  return <nav aria-label="Site" className={mobile ? "" : "relative z-10 mr-auto hidden min-w-0 max-w-[calc(100vw-32rem)] xl:block overflow-hidden"}>
    <ul className={mobile ? "flex flex-col gap-1" : "flex items-center gap-3.5 min-[1440px]:gap-5 min-w-0 max-w-full overflow-x-auto scrollbar-hide"}>
      {!mobile && <li className="shrink-0">
        <button type="button" {...unavailable} className={dark+" py-2 h-11 body-text-14-20 tracking-2 gap-2.5 px-4 focus-visible:ring-1 focus-visible:ring-mint/60"}><Listings />Listings</button>
      </li>}
      {(mobile ? menuLinks : desktopLinks).map(name => <li key={name} className={item}>
        {name === "Models"
          ? <a className={link} href="#/photo-models" onClick={onChoose}>Models</a>
          : (name === "Feed" || name === "Live Feed")
            ? <a className={link} aria-current={feed ? "page" : undefined} href="#/feed/shoot" onClick={onChoose}>{name}</a>
            : <span role="link" className={link} {...unavailable}>{name}</span>}
      </li>)}
      {!mobile && <li className="min-w-0" aria-hidden="true" />}
    </ul>
  </nav>;
}

function AccountButtons({mobile}) {
  const size = mobile ? " h-13 px-6 py-2 body-text-18-24" : " px-6 py-2 h-11 body-text-14-20 tracking-2";
  return <div className={mobile ? "flex flex-col gap-3" : "hidden gap-2 xl:flex"}>
    <button type="button" {...unavailable} className={dark+" gap-3"+size}>Book a Demo</button>
    <button type="button" {...unavailable} className={base+" gap-3 rounded-4xl relative border-white/8 bg-white text-black transition duration-300 hover:text-mint"+size}>Sign In</button>
  </div>;
}

function Dock({hidden, feed}) {
  return <nav data-mobile-bottom-nav="true" aria-label="Main navigation" hidden={hidden} className={glass+" "+dock+"nav"}>
    <span aria-hidden="true" className={"grad-border bg-white/10 glass-shadow-6 grad-glass-4 before:opacity-50 "+dock+"selection"} style={feed ? {transform:"translateX(200%)"} : undefined} />
    <a aria-current={feed ? undefined : "page"} aria-label="Home" draggable={false} href="#/upload" className={dock+"link"+(feed ? "" : " "+dock+"active")}>
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="m3.5 10 8.5-7 8.5 7v9a2 2 0 0 1-2 2H15v-7H9v7H5.5a2 2 0 0 1-2-2z" /></svg>
    </a>
    <button type="button" aria-label="Camera" {...unavailable} className={dock+"link"}>
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="m8 6 1.5-2h5L16 6h3a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z" /><circle cx="12" cy="13" r="3.5" /></svg>
    </button>
    <a aria-current={feed ? "page" : undefined} aria-label="Feed" draggable={false} href="#/feed/shoot" className={dock+"link"+(feed ? " "+dock+"active" : "")}>
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><rect x="5" y="2.5" width="14" height="19" rx="4" /><path d="m10 8 5 4-5 4z" fill="currentColor" strokeWidth="1.2" /></svg>
    </a>
  </nav>;
}

// Same particle distribution, opacity and per-frame movement as SiteBackground/StarRising.
function RisingStars() {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext("2d", {alpha: true, desynchronized: true});
    if (!ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width, height, particles, frame;
    function draw() {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = "#30D4F1";
      ctx.globalAlpha = 0.5;
      for (const p of particles) {
        p.y -= p.velocity;
        if (p.y < -p.radius) {
          p.x = Math.random()*width;
          p.y = height+p.radius;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, 2*Math.PI);
        ctx.fill();
      }
      if (!reduced.matches) frame = requestAnimationFrame(draw);
    }
    function resize() {
      cancelAnimationFrame(frame);
      ({width,height} = canvas.getBoundingClientRect());
      const scale = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width*scale;
      canvas.height = height*scale;
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      particles = Array.from({length:60}, () => ({
        x: Math.random()*width, y: Math.random()*height, radius: 1+Math.random(),
        velocity: (0.2+Math.random()*0.8)*0.35,
      }));
      draw();
    }
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    reduced.addEventListener("change", resize);
    return () => {
      cancelAnimationFrame(frame);
      reduced.removeEventListener("change", resize);
      observer.disconnect();
    };
  }, []);
  return <canvas aria-hidden="true" ref={ref} className="mx-auto h-full w-150 max-w-full" />;
}

export function Chrome({tab, detail}) {
  const feed = tab === "feed";
  const [open, setOpen] = useState(false);
  const toggle = useRef(null);
  const menu = useRef(null);
  useEffect(() => {
    if (!open) return;
    const desktop = window.matchMedia("(min-width: 74.625rem)");
    const y = window.scrollY;
    const body = document.body;
    const oldTop = body.style.top;
    body.style.top = -y+"px";
    body.classList.add("burger-open");
    const close = () => setOpen(false);
    const controls = [toggle.current, ...menu.current.querySelectorAll('a[href], [tabindex="0"]')];
    const key = event => {
      if (event.key === "Escape") {
        close();
        toggle.current.focus({preventScroll:true});
      } else if (event.key === "Tab") {
        event.preventDefault();
        const current = controls.indexOf(document.activeElement);
        const next = (current + (event.shiftKey ? -1 : 1) + controls.length) % controls.length;
        controls[next].focus({preventScroll:true});
      }
    };
    window.addEventListener("keydown", key);
    desktop.addEventListener("change", close);
    window.addEventListener("hashchange", close);
    return () => {
      desktop.removeEventListener("change", close);
      window.removeEventListener("hashchange", close);
      window.removeEventListener("keydown", key);
      body.classList.remove("burger-open");
      body.style.top = oldTop;
      window.scrollTo({top:y, behavior:"instant"});
    };
  }, [open]);

  return <>
    <div data-site-header-scrim="true" className={nav+"scrim pointer-events-none fixed inset-x-0 top-0 z-100 h-32 bg-gradient-to-b from-black via-black/85 to-transparent"+(feed ? "" : " md:hidden "+nav+"editScrim")} />
    <header data-site-header="true" className={"fixed top-6 right-0 left-0 z-110 flex items-center justify-between px-4 xl:px-6 "+nav+"header"}>
      <button type="button" aria-label="Listings" {...unavailable} className={phone+" focus-visible:ring-1 focus-visible:ring-mint/60 "+nav+"phoneListings"}><Listings /></button>
      <Brand feed={feed} />
      <Destinations feed={feed} />
      <div className={"absolute top-1/2 left-1/2 xs:body-text-20-24 body-text-16-20 font-medium tracking-3 text-white text-nowrap kit-brand "+nav+"centerSlot shrink-0 xl:max-[1280px]:static xl:max-[1280px]:mx-4 xl:max-[1280px]:transform-none!"}>
        <Brand desktop feed={feed} />
      </div>
      <AccountButtons />
      <button ref={toggle} type="button" className={phone+" xl:hidden "+nav+"phoneBurger"} aria-expanded={open} aria-label={open?"Close menu":"Open menu"} aria-controls="mobile-navigation-menu" onClick={()=>setOpen(v=>!v)}>
        <span className="relative flex size-6 items-center justify-center">
          {open
            ? <svg aria-hidden="true" className="size-6" viewBox="0 0 18 18" fill="none"><path d="M5.81641 5.81787L12.1804 12.1818M5.81641 12.1818L12.1804 5.81787" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
            : <svg aria-hidden="true" className="size-6" viewBox="0 0 24 24" fill="none"><path d="M18 14.5H11M18 9H6" stroke="white" strokeWidth="1.5" strokeLinecap="round"/></svg>}
        </span>
      </button>
    </header>
    <Dock hidden={open || Boolean(detail)} feed={feed} />
    <div ref={menu} id="mobile-navigation-menu" aria-hidden={!open} inert={!open} className={"fixed inset-0 z-100 flex h-screen transform-gpu justify-center bg-black px-4 pt-19 pb-6 backface-hidden will-change-transform xl:hidden "+nav+"menuOverlay"}>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 size-full overflow-hidden before:absolute before:top-0 before:left-1/2 before:-z-10 before:h-[220vh] before:w-60 before:-translate-x-1/2 before:bg-radial-[at_50%_0%] before:from-teal/90 before:to-transparent before:to-60%">
        {open && <RisingStars />}
      </div>
      <div className={"mx-auto flex h-full max-h-[calc(100dvh-100px)] w-full max-w-100 flex-col justify-between "+nav+"menuContents"}>
        <div className="space-y-6"><Destinations mobile feed={feed} onChoose={()=>setOpen(false)} /></div>
        <AccountButtons mobile />
      </div>
    </div>
    <div aria-hidden="true" className="fixed inset-0 top-0 left-0 -z-10 h-screen overflow-hidden before:absolute before:top-0 before:left-1/2 before:-z-10 before:h-full before:w-125 before:-translate-x-1/2 before:bg-radial-[at_50%_0%] before:from-teal/90 before:to-transparent before:to-60% after:absolute after:bottom-0 after:left-1/2 after:-z-10 after:h-full after:w-125 after:-translate-x-1/2 after:bg-radial-[at_50%_90%] after:from-teal/90 after:to-transparent after:to-60%">
      <RisingStars />
    </div>
  </>;
}
