import { takeRestore } from "./nav"; // first: its hashchange listener must run before the router's
import "@/shared/design/setup";
import React, { useEffect, useRef } from "react";
import { MotionConfig } from "framer-motion";
import { createRoot } from "react-dom/client";
import { ToastProvider } from "@/shared/design";
import "@/shared/design";
import "./iso.css";
import { useRoute } from "./router";
import { Shell, SearchOverlay, useSearch } from "./Shell";
import { FeedPage } from "./Feed";
import { ShareProvider } from "./ShareSheet";
import { pages } from "./pages";
import { EarnWatcher } from "./AchievementsUI";
import { ApplySheet } from "./Ads";

function NotFound() {
  return <div className="iso-page"><h1 className="iso-h1">Page not found</h1><p className="iso-sub">That link does not lead anywhere. Try the feed.</p><a className="ds-btn ds-btn--secondary ds-glass" href="#/feed">Back to feed</a></div>;
}

function App() {
  const route = useRoute();
  const [searchOpen, setSearch] = useSearch();
  const prevName = useRef(null);
  useEffect(() => {
    // New page, new scroll position. The feed keeps its own scroller.
    // Switching type tabs inside Tools keeps the scroll, anchored on the tab row.
    const sameTools = route.name === "tools" && prevName.current === "tools";
    prevName.current = route.name;
    // Back to a page you came from: return to where you were. Anything else starts at the top.
    const y = takeRestore();
    if (y != null && route.name !== "feed") { window.scrollTo(0, 0); [0, 120, 400].forEach((ms) => setTimeout(() => window.scrollTo(0, y), ms)); }
    else if (route.name !== "feed" && !sameTools) window.scrollTo(0, 0);
    document.title = "ISO Room by AutoHDR";
  }, [route.name, route.seg?.join("/")]);
  const Page = route.name === "feed" ? FeedPage : pages[route.name] || NotFound;
  return (
    <MotionConfig reducedMotion="user">
    <ToastProvider>
      <ShareProvider>
        <Shell route={route} onSearch={() => setSearch(true)}>
          <Page route={route} openSearch={() => setSearch(true)} />
        </Shell>
        <SearchOverlay open={searchOpen} onClose={() => setSearch(false)} />
        <EarnWatcher />
        <ApplySheet />
      </ShareProvider>
    </ToastProvider>
    </MotionConfig>
  );
}
createRoot(document.getElementById("editor")).render(<App />);
