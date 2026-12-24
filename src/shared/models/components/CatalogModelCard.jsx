import clsx from "clsx";
import Link from "@/link";
import { GLASS_SURFACE_CLASS } from "@/shared/components/Button";
import { QClayRating } from "@/shared/components/QClayRating";
import { ArrowRightIcon } from "@/shared/icons/ArrowRightIcon";
import { ModelCard } from "@/shared/listing/components/ModelCard";
import s from "./CatalogBrowser.styles";
import { CatalogMobilePrice } from "./CatalogMobilePrice";
const MOBILE_HIDDEN_PIPELINE_LABELS = /* @__PURE__ */ new Set([
  "RAW-to-edit",
  "edit-to-edit",
  "photoshoot-to-video"
]);
// Visual captions for the local examples only.
const presetCaptions = {
  "Warm Bathroom Shadow Detail and Reveal": "Just End Frame",
  "Courtyard Sunrise and Coastal Rush Montage": "Start Frame + End Frame",
  "Exterior Lights Out and Interior Reveal": "Just Start Frame",
  "Pool Terrace Lifestyle": "Reference Photo"
};
function CatalogModelCard({
  asset,
  compact = false,
  showCreatorLink = false,
  autoPlayWhenVisible = false,
  showSoundControl = false,
  onSelect,
  mobilePrice
}) {
  const { rating, reviewCount } = asset;
  // Reuse the kit's mock totals for both card sizes.
  const unit = asset.category === "video" || asset.category === "video-presets" ? "generation" : "edit";
  const countLabel = reviewCount == null ? undefined : `${reviewCount.toLocaleString("en-US")} ${unit}${reviewCount === 1 ? "" : "s"}`;
  const presetBadge = asset.category === "video-presets"
    ? presetCaptions[asset.title] ?? (asset.family.labels.includes("video-to-video") ? "Video to Video" : "Photo to Video")
    : undefined;
  const creatorLink = showCreatorLink && asset.isPreview && asset.author?.trim() && <Link
    aria-label={`View video presets by ${asset.author}`}
    className={clsx(
      GLASS_SURFACE_CLASS,
      s.creatorLink,
      "z-20 -my-1 inline-flex size-6 shrink-0 items-center justify-center self-center rounded-full transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint md:-my-0.5 pointer-coarse:after:absolute pointer-coarse:after:-inset-1"
    )}
  >
      <ArrowRightIcon className="size-4 -rotate-45" />
    </Link>;
  const mobileTag = asset.family.labels.find(
    (label) => label !== "Preset" && !MOBILE_HIDDEN_PIPELINE_LABELS.has(label)
  );
  return <ModelCard
    family={asset.family}
    showLabels={false}
    catalogTag={presetBadge}
    shape="4:3"
    compact={compact}
    autoPlayWhenVisible={autoPlayWhenVisible}
    showSoundControl={showSoundControl}
    onSelect={onSelect}
    className={clsx("min-w-0 text-left", compact && s.compactCard)}
    mobileCatalogSummary={{
      creator: asset.author || "Not listed",
      creatorLink,
      rating: asset.mobileRating ?? rating,
      tag: mobileTag,
      countLabel,
      price: mobilePrice ?? <CatalogMobilePrice asset={asset} />
    }}
    catalogFooter={() => <div
      className={clsx(
        "flex min-w-0 flex-col gap-2 px-3",
        compact ? "pb-2" : "pb-1.5 pt-2"
      )}
    >
          <div className="kit-rating-container">
            <QClayRating rating={rating ?? 0} countLabel={countLabel} />
          </div>
          <div className="flex min-w-0 items-baseline justify-between gap-2">
            <p
      className="flex min-w-0 items-baseline gap-[0.25em] body-text-16-20 text-white/50"
      title={asset.author || void 0}
    >
              <span className="shrink-0">Creator: </span>
              <span className="relative min-w-0 font-medium text-white before:absolute before:inset-0 before:-z-1 before:bg-mint/16 before:blur-sm">
                <span className="block truncate">
                  {asset.author || "Not listed"}
                </span>
              </span>
              {creatorLink}
            </p>
            <span className="shrink-0 whitespace-nowrap text-right body-text-12-16 text-white/60">
              <CatalogMobilePrice asset={asset} />
            </span>
          </div>
        </div>}
  />;
}
export {
  CatalogModelCard
};
