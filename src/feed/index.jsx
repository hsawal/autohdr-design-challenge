import { useMemo, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Button } from "@/shared/components/Button";
import { Modal } from "@/shared/components/Modal";
import { Tabs } from "@/shared/components/Tabs";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";
import { FeedDropdown } from "./FeedDropdown";
import { FeedMediaView } from "./FeedMediaView";
import s from "./OutputFeed.styles";
import {
  FEED_CATEGORIES,
  buildPosts,
  postsForCategory,
  readFeedReactions,
  subscribeLocalFeed,
  updateFeedReaction,
} from "./feed-data";
import "./feed.css";
const FEED_DAY_MS = 864e5;
function readLocation() {
  const [path, query] = window.location.hash.split("?");
  const category = path.split("/")[2];
  const params = new URLSearchParams(query);
  return {
    category:
      FEED_CATEGORIES.some((item) => item.value === category) ||
      ["photo", "video"].includes(category)
        ? category
        : "shoot",
    post: params.get("post"),
    media: params.get("media"),
  };
}
const TIME_RANGES = [
  { value: "all", label: "All Time" },
  { value: "week", label: "This Week" },
  { value: "today", label: "Today" },
];
const SORT_LABELS = {
  newest: "Newest",
  highest: "Highest Rated",
  liked: "Most Liked",
};
function Feed({ kit, onOpen }) {
  const [route, setRoute] = useState(readLocation);
  const { category, post: initialPostId, media: initialMediaId } = route;
  const allPosts = useMemo(() => buildPosts(kit), [kit]);
  const base = useMemo(() => postsForCategory(allPosts, category), [allPosts, category]);
  const FEED_SAMPLE_DAY = Math.max(...base.map((post) => post.publishedAt));
  useEffect(() => {
    function onHashChange() {
      setViewer(null);
      setRoute(readLocation());
    }
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);
  const [sort, setSort] = useState("newest");
  const [range, setRange] = useState("all");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [active, setActive] = useState("");
  const [viewer, setViewer] = useState(null);
  const reactions = useSyncExternalStore(subscribeLocalFeed, readFeedReactions, readFeedReactions);
  const scroller = useRef(null);
  const mobile = useMediaQuery("(max-width: 767px)");
  const rated = (post) => {
    const rating = reactions[post.id]?.rating;
    return rating
      ? (post.rating * post.ratingCount + rating) / (post.ratingCount + 1)
      : post.rating;
  };

  const liked = (post) => post.likes + Number(reactions[post.id]?.liked ?? false);
  const isFeatured = (post) =>
    (category === "shoot" && post.id === "sample-complete") ||
    (category === "video-presets" && post.id.startsWith("post-example-"));
  const posts = base
    .filter(
      (post) =>
        sort !== "highest" ||
        range === "all" ||
        post.publishedAt >= FEED_SAMPLE_DAY - (range === "today" ? FEED_DAY_MS : 7 * FEED_DAY_MS),
    )
    .sort((a, b) => {
      if (sort === "liked") return liked(b) - liked(a);
      if (sort === "highest") return rated(b) - rated(a);
      return Number(isFeatured(b)) - Number(isFeatured(a)) || b.publishedAt - a.publishedAt;
    });
  const postIds = posts.map((post) => post.id).join("|");
  const activeIndex = Math.max(
    0,
    posts.findIndex((post) => post.id === (active || initialPostId)),
  );
  const decorate = (post) => ({
    ...post,
    shareCategory: category,
    viewInputs: post.original ? onOpen : undefined,
  });
  useEffect(() => {
    document.body.classList.add("autohdr-immersive-feed");
    return () => document.body.classList.remove("autohdr-immersive-feed");
  }, []);
  useEffect(() => {
    const root = scroller.current;
    if (!root) return;
    const visible = new Map();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          visible.set(
            entry.target.dataset.feedPage ?? "",
            entry.isIntersecting ? entry.intersectionRatio : 0,
          );
        const candidate = [...visible.entries()].sort((a, b) => b[1] - a[1])[0];
        setActive(candidate?.[1] ? candidate[0] : "");
      },
      { root, threshold: [0, 0.3, 0.6, 0.8, 1] },
    );
    root.querySelectorAll("[data-feed-page]").forEach((element) => {
      observer.observe(element);
    });
    return () => observer.disconnect();
  }, [postIds]);
  useEffect(() => {
    if (!initialPostId || !scroller.current) return;
    const target = [...scroller.current.querySelectorAll("[data-feed-page]")].find(
      (element) => element.dataset.feedPage === initialPostId,
    );
    target?.scrollIntoView({ block: "start" });
  }, [initialPostId, category]);
  const changeCategory = (value) => {
    const hash = "#/feed/" + value;
    try {
      history.replaceState(history.state, "", hash);
    } catch {
      location.hash = hash;
    }
    setRoute({ category: value });
    setActive("");
    scroller.current?.scrollTo({ top: 0 });
  };
  const changeSort = (value) => {
    setSort(value);
    scroller.current?.scrollTo({ top: 0 });
  };
  const sorts = ["newest", "highest", "liked"];
  const categoryTitle =
    category === "shoot"
      ? "Photoshoots"
      : (FEED_CATEGORIES.find((item) => item.value === category)?.label ??
        (category === "photo" ? "Photos" : "Videos"));
  const changeRange = (value) => {
    setRange(value);
    scroller.current?.scrollTo({ top: 0 });
  };
  return (
    <section className={s.shell + " kit-live-feed"} aria-label="Feed">
      <h1 className="sr-only">{categoryTitle}</h1>
      <header className={s.toolbar}>
        <span className={s.mobileTitle}>{categoryTitle}</span>
        <div className={s.desktopCategories}>
          <Tabs
            tabs={FEED_CATEGORIES.map(({ value, label }) => ({
              id: value,
              label,
            }))}
            value={category}
            onChange={changeCategory}
            containerClassName="w-fit"
          />
        </div>
        <Button
          variant="glass"
          size="icon"
          className={s.filterButton}
          aria-label="Filter and sort feed"
          onClick={() => setFiltersOpen(true)}
        >
          <FilterIcon />
        </Button>
        <div className={s.desktopSort}>
          <FeedDropdown
            options={sorts.map((item) => ({
              value: item,
              label: SORT_LABELS[item],
            }))}
            value={sort}
            onChange={(value) => changeSort(value)}
            ariaLabel="Sort outputs"
          />
          {sort === "highest" && (
            <FeedDropdown
              options={TIME_RANGES}
              value={range}
              onChange={changeRange}
              ariaLabel="Highest rated period"
            />
          )}
        </div>
      </header>
      <section
        ref={scroller}
        className={s.scroller}
        aria-label="Scroll through photoshoots"
        onKeyDown={(event) => {
          if (event.target !== event.currentTarget) return;
          const direction =
            event.key === "ArrowDown" || event.key === "PageDown"
              ? 1
              : event.key === "ArrowUp" || event.key === "PageUp"
                ? -1
                : 0;
          if (!direction && event.key !== "Home" && event.key !== "End") return;
          const root = event.currentTarget;
          const pages = [...root.querySelectorAll("[data-feed-page]")];
          if (!pages.length) return;
          event.preventDefault();
          const current = Math.max(
            0,
            pages.findIndex((page) => page.dataset.feedPage === active),
          );
          const next =
            event.key === "Home"
              ? 0
              : event.key === "End"
                ? pages.length - 1
                : Math.max(0, Math.min(pages.length - 1, current + direction));
          root.scrollTo({
            top:
              root.scrollTop +
              pages[next].getBoundingClientRect().top -
              root.getBoundingClientRect().top,
            behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
          });
        }}
        tabIndex={0}
      >
        {posts.map((post, i) => (
          <article
            key={post.id}
            className={s.page}
            data-feed-page={post.id}
            aria-label={post.address}
            inert={Boolean(viewer || filtersOpen || activeIndex !== i)}
          >
            {Math.abs(i - activeIndex) <= 1 && (
              <FeedPage
                post={decorate(post)}
                mobile={mobile}
                active={!viewer && !filtersOpen && activeIndex === i}
                initialMediaId={post.id === initialPostId ? initialMediaId : undefined}
                onOpen={(index) => setViewer({ post: decorate(post), index })}
              />
            )}
          </article>
        ))}
        {!posts.length && (
          <div className={s.empty}>
            <h2>No outputs yet</h2>
            <p>Try another category or time range.</p>
          </div>
        )}
      </section>
      {filtersOpen && (
        <Modal
          open
          onClose={() => setFiltersOpen(false)}
          className="w-[min(600px,94vw)]"
          contentClassName="p-6 text-white"
        >
          <div className={s.filterHeading}>
            <h2>Your feed</h2>
            <Button
              variant="glass"
              size="icon"
              aria-label="Close filters"
              onClick={() => setFiltersOpen(false)}
            >
              ×
            </Button>
          </div>
          <div className={s.filterColumns}>
            <div>
              <h3>Category</h3>
              {FEED_CATEGORIES.map((item) => (
                <button
                  type="button"
                  key={item.value}
                  className={category === item.value ? s.chosen : ""}
                  onClick={() => changeCategory(item.value)}
                >
                  {item.label}
                  <span>{category === item.value ? "✓" : ""}</span>
                </button>
              ))}
            </div>
            <div>
              <h3>Sort By</h3>
              {sorts.map((item) => (
                <div key={item}>
                  <button
                    type="button"
                    className={sort === item ? s.chosen : ""}
                    onClick={() => changeSort(item)}
                  >
                    {SORT_LABELS[item]}
                    <span>{sort === item ? "✓" : ""}</span>
                  </button>
                  {item === "highest" && sort === "highest" && (
                    <FeedDropdown
                      className={s.timeRanges}
                      options={TIME_RANGES}
                      value={range}
                      onChange={changeRange}
                      ariaLabel="Highest rated period"
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
          <Button variant="glass" className="mt-5" onClick={() => setFiltersOpen(false)}>
            Show results
          </Button>
        </Modal>
      )}
      {viewer && (
        <Modal
          open
          onClose={() => setViewer(null)}
          bare
          className={s.viewerDialog}
          contentClassName={s.viewer}
        >
          <FullViewer
            post={viewer.post}
            initialIndex={viewer.index}
            onClose={() => setViewer(null)}
          />
        </Modal>
      )}
    </section>
  );
}
function FeedPage({ post, mobile, active, initialMediaId, onOpen }) {
  const [index, setIndex] = useState(0);
  const pages = useRef(null);
  const pageSize = mobile ? 1 : 6;
  const count = Math.ceil(post.media.length / pageSize);
  const linkedMediaIndex = post.media.findIndex((media) => media.id === initialMediaId);
  const openedLinkedMedia = useRef(false);
  useEffect(() => {
    if (linkedMediaIndex >= 0 && pages.current)
      pages.current.scrollTo({
        left: Math.floor(linkedMediaIndex / pageSize) * pages.current.clientWidth,
        behavior: "auto",
      });
  }, [linkedMediaIndex, pageSize]);
  useEffect(() => {
    if (
      active &&
      linkedMediaIndex >= 0 &&
      !mobile &&
      !matchMedia("(max-width: 767px)").matches &&
      post.media.length > 1 &&
      !openedLinkedMedia.current
    ) {
      openedLinkedMedia.current = true;
      onOpen(linkedMediaIndex);
    }
  }, [active, linkedMediaIndex, mobile, post.media.length, onOpen]);
  const go = (next) =>
    pages.current?.scrollTo({
      left: Math.max(0, Math.min(count - 1, next)) * pages.current.clientWidth,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  return (
    <>
      <section
        className={s.mediaPages}
        ref={pages}
        aria-label="Photoshoot assets"
        tabIndex={count > 1 ? 0 : void 0}
        onKeyDown={(event) => {
          if (
            event.target !== event.currentTarget ||
            (event.key !== "ArrowLeft" && event.key !== "ArrowRight")
          )
            return;
          event.preventDefault();
          go(index + (event.key === "ArrowRight" ? 1 : -1));
        }}
        onScroll={(event) => {
          const width = event.currentTarget.clientWidth;
          if (width > 0)
            setIndex(
              Math.max(0, Math.min(count - 1, Math.round(event.currentTarget.scrollLeft / width))),
            );
        }}
      >
        {Array.from({ length: count }, (_, pageIndex) => {
          const media = post.media.slice(pageIndex * pageSize, (pageIndex + 1) * pageSize);
          return (
            <div
              className={s.mediaPage}
              key={media[0].id}
              inert={pageIndex !== Math.min(index, count - 1)}
            >
              {Math.abs(pageIndex - Math.min(index, count - 1)) <= 1 && (
                <>
                  {media.length === 1 ? (
                    <FeedMediaView
                      key={media[0].id}
                      media={media[0]}
                      active={active && index === pageIndex}
                    />
                  ) : (
                    <div className={s.grid} data-count={media.length}>
                      {media.map((asset, assetIndex) => (
                        <button
                          type="button"
                          className={s.tile}
                          key={asset.id}
                          onClick={() => onOpen(pageIndex * pageSize + assetIndex)}
                          aria-label={`Open ${asset.assetName}, asset ${pageIndex * pageSize + assetIndex + 1}`}
                        >
                          {asset.other ? (
                            <span>{asset.assetName}</span>
                          ) : (
                            <>
                              <img
                                src={asset.poster ?? asset.src}
                                alt={asset.assetName}
                                loading="lazy"
                              />
                            </>
                          )}
                          <span className={s.tileCaption}>
                            {asset.video ? "▶ " : ""}
                            {asset.assetName}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          );
        })}
      </section>
      {count > 1 && (
        <>
          <Button
            variant="glass"
            size="icon"
            className={`${s.pageArrow} ${s.previous}`}
            aria-label="Previous photos"
            disabled={index === 0}
            onClick={() => go(index - 1)}
          >
            ‹
          </Button>
          <Button
            variant="glass"
            size="icon"
            className={`${s.pageArrow} ${s.next}`}
            aria-label="Next photos"
            disabled={index >= count - 1}
            onClick={() => go(index + 1)}
          >
            ›
          </Button>
          <nav className={s.dots} aria-label="Photoshoot pages">
            {Array.from(
              { length: count },
              (_, dot) =>
                Math.abs(dot - index) < 4 && (
                  <button
                    key={post.media[dot * pageSize].id}
                    type="button"
                    className={dot === index ? s.currentDot : ""}
                    aria-label={`Go to ${mobile ? "asset" : "page"} ${dot + 1}`}
                    aria-pressed={dot === index}
                    onClick={() => go(dot)}
                  />
                ),
            )}
          </nav>
        </>
      )}
      <FeedIdentity post={post} mediaIndex={Math.min(index * pageSize, post.media.length - 1)} />
      <FeedActions
        post={post}
        mediaIndex={mobile ? Math.min(index, post.media.length - 1) : void 0}
      />
    </>
  );
}
function FeedIdentity({ post, mediaIndex }) {
  const media = post.media[mediaIndex];
  return (
    <div className={s.identity}>
      <div className={s.identityRow}>
        {post.avatar ? (
          <img src={post.avatar} alt="" className={s.avatar} />
        ) : (
          <span className={s.avatar}>{post.creatorName.slice(0, 1)}</span>
        )}
        <div className={s.names}>
          <span className={s.creatorLine}>
            {post.creatorName}
            {post.sample && (
              <small
                className={s.sampleBadge}
                title="Sample profile, address and activity. Real example media."
              >
                Sample
              </small>
            )}
          </span>
          <a href={media.href}>{media.assetName}</a>
        </div>
        <Button as="a" href={media.href} variant="glass" size="sm" className={s.tryButton}>
          {media.comparison ? "View example" : "Try on my shoot"}
        </Button>
      </div>
      <p>
        <span>{post.address}</span>
        {!media.comparison && post.viewInputs && (
          <button className="kit-feed-inputs" type="button" onClick={() => post.viewInputs(media)}>
            View inputs
          </button>
        )}
      </p>
    </div>
  );
}
function FeedActions({ post, mediaIndex }) {
  const reactions = useSyncExternalStore(subscribeLocalFeed, readFeedReactions, readFeedReactions);
  const reaction = reactions[post.id] ?? {};
  const [shareOpen, setShareOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [message, setMessage] = useState("");
  const average = reaction.rating
    ? (post.rating * post.ratingCount + reaction.rating) / (post.ratingCount + 1)
    : post.rating;
  const url = () => {
    const params = new URLSearchParams({ post: post.id });
    if (mediaIndex != null) params.set("media", post.media[mediaIndex].id);
    // Rebuild the link from the selected sample. Keep local paths and preview URLs private.
    const route = "#/feed/" + post.shareCategory + "?" + params;
    const {protocol, host, origin} = window.location;
    const base = protocol === "https:" && host === "bounty.autohdr.com"
      ? origin + "/designer-kit/index.html"
      : "index.html";
    return base + route;
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url());
      setCopied(true);
      return true;
    } catch {
      setMessage("Select the link above and copy it manually.");
      return false;
    }
  };
  return (
    <div className={s.actions}>
      <div className={s.socialButtons}>
        <button
          type="button"
          aria-label={reaction.liked ? "Unlike photoshoot" : "Like photoshoot"}
          aria-pressed={Boolean(reaction.liked)}
          onClick={() => updateFeedReaction(post.id, { liked: !reaction.liked })}
          className={reaction.liked ? s.liked : ""}
        >
          <HeartIcon filled={Boolean(reaction.liked)} />
          <span>{post.likes + Number(Boolean(reaction.liked))}</span>
        </button>
        <button type="button" aria-label="Share photoshoot" onClick={() => setShareOpen(true)}>
          <ShareIcon />
          <span>Share</span>
        </button>
      </div>
      <fieldset className={s.rating} aria-label="Rate this photoshoot">
        <div>
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              type="button"
              key={star}
              aria-label={`Rate ${star} out of 5`}
              aria-pressed={reaction.rating === star}
              className={(reaction.rating ?? 0) >= star ? s.ratedStar : ""}
              onClick={() => updateFeedReaction(post.id, { rating: star })}
            >
              ★
            </button>
          ))}
        </div>
        <span>
          {average ? average.toFixed(1) : "No ratings"}
          {reaction.rating ? " · Saved" : ""}
        </span>
      </fieldset>
      {shareOpen && (
        <Modal
          open
          onClose={() => setShareOpen(false)}
          className="w-[min(380px,94vw)]"
          contentClassName="gap-3 p-6 text-white"
        >
          <div className={s.filterHeading}>
            <h2>Share photoshoot</h2>
            <Button
              variant="glass"
              size="icon"
              aria-label="Close sharing"
              onClick={() => setShareOpen(false)}
            >
              ×
            </Button>
          </div>
          <input
            className="kit-feed-share"
            aria-label="Photoshoot link"
            readOnly
            value={url()}
            onFocus={(e) => e.currentTarget.select()}
          />
          <Button variant="glass" onClick={copy}>
            {copied ? "Link copied" : "Copy Link"}
          </Button>
          {message && (
            <p role="status" className="text-xs text-white/60">
              {message}
            </p>
          )}
        </Modal>
      )}
    </div>
  );
}
function FullViewer({ post, initialIndex, onClose }) {
  const [index, setIndex] = useState(Math.max(0, Math.min(post.media.length - 1, initialIndex)));
  const filmstrip = useRef(null);
  useEffect(() => {
    const keydown = (event) => {
      if (
        event.defaultPrevented ||
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLSelectElement
      )
        return;
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        setIndex((current) =>
          Math.max(
            0,
            Math.min(post.media.length - 1, current + (event.key === "ArrowRight" ? 1 : -1)),
          ),
        );
      }
    };
    window.addEventListener("keydown", keydown);
    return () => window.removeEventListener("keydown", keydown);
  }, [post.media.length]);
  useEffect(() => {
    const strip = filmstrip.current;
    const selected = strip?.querySelector('[aria-pressed="true"]');
    if (strip && selected)
      strip.scrollTo({
        left:
          selected.offsetLeft - strip.offsetLeft - (strip.clientWidth - selected.clientWidth) / 2,
        behavior: "auto",
      });
  }, [index]);
  const media = post.media[index];
  return (
    <>
      <div className={s.viewerHeader}>
        <Button variant="glass" size="sm" onClick={onClose}>
          ‹ Back to photoshoot
        </Button>
        <span>
          {index + 1} / {post.media.length}
        </span>
        <Button variant="glass" size="icon" aria-label="Close viewer" onClick={onClose}>
          ×
        </Button>
      </div>
      <div className={s.viewerMedia}>
        <FeedMediaView key={media.id} media={media} active />
        {post.media.length > 1 && (
          <>
            <Button
              variant="glass"
              size="icon"
              className={`${s.pageArrow} ${s.previous}`}
              disabled={index === 0}
              aria-label="Previous asset"
              onClick={() => setIndex((current) => Math.max(0, current - 1))}
            >
              ‹
            </Button>
            <Button
              variant="glass"
              size="icon"
              className={`${s.pageArrow} ${s.next}`}
              disabled={index === post.media.length - 1}
              aria-label="Next asset"
              onClick={() => setIndex((current) => Math.min(post.media.length - 1, current + 1))}
            >
              ›
            </Button>
          </>
        )}
      </div>
      <div className={s.viewerFooter}>
        <FeedIdentity post={post} mediaIndex={index} />
        <FeedActions post={post} mediaIndex={index} />
      </div>
      <nav ref={filmstrip} className={s.filmstrip} aria-label="Photoshoot filmstrip">
        {post.media.map((item, itemIndex) => (
          <button
            type="button"
            key={item.id}
            aria-label={`View asset ${itemIndex + 1}: ${item.assetName}`}
            aria-pressed={index === itemIndex}
            className={index === itemIndex ? s.selectedThumb : ""}
            onClick={() => setIndex(itemIndex)}
          >
            {item.other ? (
              <span>{item.assetName}</span>
            ) : (
              <>
                <img src={item.poster ?? item.src} alt={item.assetName} loading="lazy" />
              </>
            )}
          </button>
        ))}
      </nav>
    </>
  );
}
function FilterIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    >
      <path d="M3 7h5m4 0h9M3 17h9m4 0h5" />
      <circle cx="10" cy="7" r="2" />
      <circle cx="14" cy="17" r="2" />
    </svg>
  );
}
function HeartIcon({ filled }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.6"
    >
      <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z" />
    </svg>
  );
}
function ShareIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
    >
      <path d="m21 3-7 18-4-8-8-4 19-6Zm0 0L10 13" />
    </svg>
  );
}
export { Feed as default };
