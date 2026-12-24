import { RatingStarIcon } from "@/shared/icons/RatingStarIcon";
function MobileCatalogSummary({
  title,
  creator,
  creatorLink,
  rating,
  countLabel,
  price
}) {
  const displayedRating = rating != null && Number.isFinite(rating) && rating > 0 ? rating.toFixed(1) : "-";
  return <div
    data-slot="mobile-catalog-summary"
    className="flex min-h-15 flex-col gap-1 px-3 pt-2 pb-2"
  >
      <span
        data-slot="model-card-title"
        className="min-w-0 truncate body-text-18-24 text-white"
        title={title}
      >
        {title}
      </span>
      <div className="kit-mobile-rating flex flex-wrap items-center gap-x-1.5 text-[11px] leading-4 text-white/60">
        <span
          role="img"
          aria-label={displayedRating === "-" ? "Not rated yet" : `Rated ${displayedRating} out of 5`}
          className="flex shrink-0 items-center gap-0.5 whitespace-nowrap"
        >
          <RatingStarIcon className="size-3 fill-mint" />
          {displayedRating}
        </span>
        {countLabel && <span className="whitespace-nowrap">{countLabel}</span>}
      </div>
      <div className="mt-auto flex min-w-0 items-end gap-1.5">
        <span
    data-slot="model-card-creator"
    className="min-w-0 truncate text-[12px] leading-4 text-white/50"
    title={creator}
  >
          {creator}
        </span>
        {creatorLink}
        {price != null && <span className="ml-auto shrink-0 whitespace-nowrap text-right text-[11px] leading-4 text-white/60">
            {price}
          </span>}
      </div>
    </div>;
}
export {
  MobileCatalogSummary
};
