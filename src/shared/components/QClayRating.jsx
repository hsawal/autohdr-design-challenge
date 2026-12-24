import {
  RatingHalfStarIcon,
  RatingStarIcon
} from "@/shared/icons/RatingStarIcon";
function QClayRating({
  rating,
  countLabel
}) {
  return <div className="kit-card-rating flex flex-wrap items-center gap-x-2 gap-y-0.5">
      <div className="flex gap-0.5" aria-hidden="true">
        {[0, 1, 2, 3, 4].map((index) => {
    const filled = Math.floor(rating) - (index + 1) >= 0 || rating - index >= 0.6;
    const half = rating - index > 0.2 && rating - index < 0.6;
    return <div key={index} className="relative h-4 w-4">
              <RatingStarIcon
      className={filled ? "fill-mint" : "fill-white/8"}
    />
              {half && <RatingHalfStarIcon className="absolute top-0 left-0 z-1 fill-mint" />}
            </div>;
  })}
      </div>
      <p className="body-text-16-20 font-medium text-white">
        {rating.toFixed(1)}{" "}
        {countLabel && <span className="ml-1 inline-block whitespace-nowrap body-text-14-20 font-normal text-white/60">
          {countLabel}
        </span>}
      </p>
    </div>;
}
export {
  QClayRating
};
