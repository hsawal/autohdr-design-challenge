import { catalogSlug } from "../config/catalog-navigation";
import { ALL_MODEL_CATEGORIES } from "../config/new-models-navigation";
import { PHOTO_PRESET_CATEGORIES } from "../config/photo-preset-categories";
import {
  FEATURED_VIDEO_PRESET_ID,
  VIDEO_PRESET_CATEGORIES
} from "../config/video-preset-categories";
const sampleRatings = [
  { rating: 4.5, count: 20 },
  { rating: 3.1, count: 20 },
  { rating: 4.8, count: 20 },
  { rating: 2.5, count: 10 },
  { rating: 4.9, count: 35 },
  { rating: 4.2, count: 15 }
];
function displayRating(asset) {
  if (asset.catalogCard)
    return {
      rating: asset.rating ?? 0,
      count: asset.ratingCount ?? 0,
      placeholder: false
    };
  if (asset.rating != null && (asset.ratingCount ?? 0) > 0)
    return {
      rating: asset.rating,
      count: asset.ratingCount ?? 0,
      placeholder: false
    };
  const index = Array.from(asset.id).reduce((sum, char) => sum + char.charCodeAt(0), 0) % sampleRatings.length;
  return { ...sampleRatings[index], placeholder: true };
}
function catalogAsset(asset) {
  return window.KIT.display[window.KIT.catalog.findIndex((a) => a.id === asset.id)];
}
function knownNumber(value) {
  return value != null && Number.isFinite(value) && value >= 0 ? value : void 0;
}
function compareKnown(a, b, direction) {
  if (a == null) return b == null ? 0 : 1;
  if (b == null) return -1;
  return (a - b) * direction;
}
function publishedTime(asset) {
  const published = asset.catalogCard?.createdAt ?? asset.published;
  if (!published) return void 0;
  const time = Date.parse(published);
  return Number.isFinite(time) ? time : void 0;
}
function ratedValue(asset) {
  const source = asset.catalogCard;
  const displayed = source ? { rating: source.rating, count: source.reviewCount } : displayRating(asset);
  const count = knownNumber(displayed.count);
  return {
    rating: count != null && count > 0 ? knownNumber(displayed.rating) : void 0,
    count
  };
}
function orderCatalogAssets(list, task, sort) {
  if (sort) {
    if (sort === "trending") return [...list];
    const priceField = list.some(
      (asset) => knownNumber(asset.catalogCard?.credits) != null
    ) ? "credits" : "unlockPrice";
    return [...list].sort((a, b) => {
      if (sort === "rating" || sort === "rating-asc") {
        const left = ratedValue(a);
        const right = ratedValue(b);
        return compareKnown(
          left.rating,
          right.rating,
          sort === "rating-asc" ? 1 : -1
        ) || (left.rating != null && right.rating != null ? compareKnown(left.count, right.count, -1) : 0);
      }
      if (sort === "oldest" || sort === "newest") {
        return compareKnown(
          publishedTime(a),
          publishedTime(b),
          sort === "oldest" ? 1 : -1
        );
      }
      return compareKnown(
        knownNumber(a.catalogCard?.[priceField]),
        knownNumber(b.catalogCard?.[priceField]),
        sort === "price-asc" ? 1 : -1
      );
    });
  }
  return [...list].sort(
    (a, b) => (task === "video" ? Number(b.id === FEATURED_VIDEO_PRESET_ID) - Number(a.id === FEATURED_VIDEO_PRESET_ID) : 0) || Number(a.catalogCard?.isPreview === true) - Number(b.catalogCard?.isPreview === true) || displayRating(b).rating - displayRating(a).rating || displayRating(b).count - displayRating(a).count
  );
}
function filterCatalogAssets(assets, task, primary, sort) {
  const family = task === "all" ? assets : assets.filter((asset) => asset.kind === task);
  const activeTags = primary === "all" ? [] : [primary];
  return orderCatalogAssets(
    family.filter((asset) => {
      if (task === "all") {
        const selectedKind = ALL_MODEL_CATEGORIES.find(
          (category) => category.value === primary
        )?.kind;
        return !selectedKind || asset.kind === selectedKind;
      }
      return activeTags.every((tag) => {
        const categories = task === "video" ? VIDEO_PRESET_CATEGORIES : task === "photo" ? PHOTO_PRESET_CATEGORIES : [];
        const category = categories.find((item) => item.label === tag);
        return asset.categories.some(
          (value) => catalogSlug(value) === catalogSlug(tag)
        ) || (category ? category.tags.some((value) => asset.categories.includes(value)) : false);
      });
    }),
    task,
    sort
  );
}
export {
  catalogAsset,
  displayRating,
  filterCatalogAssets,
  orderCatalogAssets
};
