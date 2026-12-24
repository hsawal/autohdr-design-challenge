// All card prices are display text for the local prototype.
export function CatalogMobilePrice({ asset }) {
  if (asset.category === "video") return asset.isPreview ? "$30" : "$-";
  if (asset.credits == null) return "- credits";
  return '' + asset.credits + (asset.credits === 1 ? " credit" : " credits");
}
