import React, { useMemo, useRef, useState } from "react";
import { ArrowUpRight, BriefcaseBusiness, ChevronRight, EyeOff, MapPin, X } from "lucide-react";
import { Drawer } from "vaul";
import { DsButton, Icon, useToast } from "@/shared/design";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";
import { ME } from "./data";
import { actions } from "./store";
import { usePosts } from "./posts";
import { FitImg } from "./media";

// Advertising. One Compass campaign recruiting listing photographers (ISO Room's audience).
// Local assets only. Applying opens the in-app application sheet.
export const COMPASS_AD = {
  id: "ad-compass-shoot-for-compass",
  advertiser: "Compass",
  logo: "./assets/ads/compass-wordmark.png",
  photo: "./assets/ads/compass-listing.webp",
  alt: "Two-story home at blue hour with every window lit, the kind of listing Compass agents book photographers for",
  ratio: 1080 / 724,
  headline: "Shoot for Compass",
  subline: "Compass agents near you are booking listing photographers. Get matched with shoots that fit your style.",
  meta: "Austin, TX · Twilight and interiors · Paid per shoot",
  portfolio: "Your ISO Room portfolio is sent with your application",
  cardLine: "Agents are booking listing photographers",
  cta: "Apply to shoot",
  role: "Listing photographer, contract. Interiors, exteriors and twilight for Compass agents. Paid per shoot, booked and paid through Compass.",
  market: "Austin, TX",
};

// Feed slots: after post 3, then every 9 posts.
export const AD_FIRST = 3;
export const AD_EVERY = 9;
export function withAds(list, ad = COMPASS_AD) {
  const out = [];
  let n = 0;
  list.forEach((p, i) => {
    out.push(p);
    const at = i + 1;
    if (at === AD_FIRST || (at > AD_FIRST && (at - AD_FIRST) % AD_EVERY === 0)) out.push({ ad: true, id: `${ad.id}-${n++}`, creative: ad });
  });
  return out;
}

// Opening the application from any ad button. One sheet for the whole app.
const applyListeners = new Set();
export const openApply = (ad = COMPASS_AD) => applyListeners.forEach((l) => l(ad));

// "Shoot for Compass": role, market, your ISO Room portfolio (your top 6 posts, attached for you),
// a "Why you?" field and Submit. A right panel from 600px, a bottom sheet on phones.
export function ApplySheet() {
  const [ad, setAd] = useState(null);
  const [why, setWhy] = useState("");
  const [err, setErr] = useState(false);
  const side = useMediaQuery("(min-width: 600px)");
  const toast = useToast();
  const posts = usePosts();
  const field = useRef(null);
  React.useEffect(() => { const l = (a) => { setAd(a); setWhy(""); setErr(false); }; applyListeners.add(l); return () => applyListeners.delete(l); }, []);
  const top = useMemo(() => posts.filter((p) => p.handle === ME.handle).sort((a, b) => (b.rating || 0) * 100 + (b.likes || 0) / 10 - ((a.rating || 0) * 100 + (a.likes || 0) / 10)).slice(0, 6), [posts]);
  const close = () => setAd(null);
  const submit = (e) => {
    e.preventDefault();
    if (!why.trim()) { setErr(true); field.current?.focus(); return; }
    actions.apply({ advertiser: ad.advertiser, role: ad.headline, posts: top.map((p) => p.id) });
    close();
    toast("Application sent to Compass. You'll hear back in 3 to 5 days.");
  };
  return (
    <Drawer.Root open={!!ad} onOpenChange={(o) => !o && close()} direction={side ? "right" : "bottom"}>
      <Drawer.Portal>
        <Drawer.Overlay className="iso-cdrawer__overlay" />
        <Drawer.Content className={side ? "iso-cdrawer iso-apply ds-glass" : "iso-csheet iso-apply ds-glass"} aria-describedby={undefined}>
          {!side && <Drawer.Handle className="iso-csheet__grab" />}
          {ad && (
            <form className="iso-apply__form" onSubmit={submit} data-vaul-no-drag>
              <header className="iso-apply__head">
                <img className="iso-apply__logo" src={ad.logo} alt={ad.advertiser} draggable="false" />
                <button type="button" className="iso-iconbtn" aria-label="Close" onClick={close}><Icon icon={X} /></button>
              </header>
              <div className="iso-apply__body">
                <Drawer.Title className="iso-apply__title">{ad.headline}</Drawer.Title>
                <p className="iso-apply__role"><Icon icon={BriefcaseBusiness} size={16} />{ad.role}</p>
                <p className="iso-apply__market"><Icon icon={MapPin} size={16} />{ad.market}</p>
                <section className="iso-apply__sec" aria-labelledby="iso-apply-port">
                  <h3 id="iso-apply-port" className="iso-apply__h">Your ISO Room portfolio</h3>
                  <p className="iso-apply__hint">Attached for you: your top {top.length} posts and a link to {ME.handle}.</p>
                  <ul className="iso-apply__port">
                    {top.map((p) => <li key={p.id} className="iso-fithost"><FitImg src={p.items[0]?.poster || p.items[0]?.src} alt={p.property || p.title} frame={3 / 2} /></li>)}
                  </ul>
                </section>
                <label className="iso-apply__sec" htmlFor="iso-apply-why">
                  <span className="iso-apply__h">Why you?</span>
                  <textarea id="iso-apply-why" ref={field} className="iso-apply__why" rows={4} value={why} onChange={(e) => { setWhy(e.target.value); setErr(false); }}
                    aria-invalid={err || undefined} aria-describedby={err ? "iso-apply-err" : undefined} />
                  {err ? <span id="iso-apply-err" className="iso-apply__err">Add a line about your work and the listings you shoot.</span> : <span className="iso-apply__hint">What you shoot, your gear and how fast you deliver.</span>}
                </label>
              </div>
              <footer className="iso-apply__foot">
                <DsButton type="submit" variant="primary" stars={false} className="iso-apply__submit">Submit application</DsButton>
              </footer>
            </form>
          )}
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}

// The creative: listing photo, serif headline, wordmark. Used full size in the feed and small in the side panel.
function Creative({ ad, small }) {
  return (
    <div className="iso-ad__creative" data-small={small || undefined}>
      <img src={ad.photo} alt={ad.alt} draggable="false" />
      <span className="iso-ad__shade" aria-hidden="true" />
      <p className="iso-ad__headline">{ad.headline}</p>
      <img className="iso-ad__logo" src={ad.logo} alt={ad.advertiser} draggable="false" />
    </div>
  );
}

// A full feed post. The action rail has only Learn more and Hide ad.
export function AdScreen({ item, index, tabs, onHide }) {
  const ad = item.creative;
  const toast = useToast();
  return (
    <section className="iso-post iso-post--ad" data-index={index} aria-label={`Sponsored by ${ad.advertiser}`}>
      <div className="iso-post__stage">
        <div className="iso-post__col" style={{ "--ratio": ad.ratio }}>
          {tabs && <div className="iso-post__tabs">{tabs}</div>}
          <div className="iso-post__media iso-ad__media">
            <Creative ad={ad} />
            <span className="iso-ad__label"><span className="iso-ad__label-wide">Sponsored</span><span className="iso-ad__label-short">Ad</span></span>
          </div>
          <div className="iso-caption iso-ad__caption">
            <p className="iso-caption__who"><img className="iso-ad__wm" src={ad.logo} alt="" aria-hidden="true" /><b className="iso-sr">{ad.advertiser}</b><span className="iso-caption__time">Sponsored</span></p>
            <p className="iso-ad__sub">{ad.subline}</p>
            <p className="iso-ad__meta ds-mono">{ad.meta}</p>
            <p className="iso-ad__note">{ad.portfolio}</p>
            <div className="iso-ad__ctas">
              <DsButton variant="secondary" className="iso-ad__cta" onClick={() => openApply(ad)}>{ad.cta}<Icon icon={ArrowUpRight} size={18} /></DsButton>
            </div>
          </div>
        </div>
        <div className="iso-rail iso-ad__rail" aria-label="Ad actions">
          <div className="iso-rail__item">
            <button type="button" className="iso-rail__btn" aria-label="Learn more about Shoot for Compass" onClick={() => openApply(ad)}><Icon icon={ArrowUpRight} /></button>
            <span>Learn more</span>
          </div>
          <div className="iso-rail__item">
            <button type="button" className="iso-rail__btn" aria-label="Hide this ad" onClick={() => { onHide?.(); toast("Ad hidden. You'll see fewer ads like this."); }}><Icon icon={EyeOff} /></button>
            <span>Hide ad</span>
          </div>
        </div>
      </div>
    </section>
  );
}

// The small card for the feed side panel.
export function AdCard({ ad = COMPASS_AD }) {
  const toast = useToast();
  return (
    <aside className="iso-adcard" aria-label={`Sponsored by ${ad.advertiser}`}>
      <p className="iso-adcard__label"><span className="iso-ad__label-wide">Sponsored</span><span className="iso-ad__label-short">Ad</span></p>
      <Creative ad={ad} small />
      <p className="iso-adcard__sub">{ad.cardLine}</p>
      <button type="button" className="iso-link iso-adcard__link" onClick={() => openApply(ad)}>Apply to shoot<Icon icon={ChevronRight} size={16} /></button>
    </aside>
  );
}
