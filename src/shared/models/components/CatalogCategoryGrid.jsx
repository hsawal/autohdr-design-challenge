import { modelCardAppearance } from "@/shared/listing/components/model-card-appearance";
import { NEW_MODEL_CATEGORIES } from "../config/new-models-navigation";
import { PROPERTY_TOUR_CATEGORIES } from "../config/property-tour-categories";
import s from "./CatalogBrowser.styles";
import { CatalogCategoryCard } from "./CatalogCategoryCard";
import { filterCatalogAssets } from "./catalog-results";
function CatalogCategoryGrid({
  kind,
  assets,
  onCategory
}) {
  return <div className={`${modelCardAppearance.grid} ${s.mobileMosaic} text-white`}>
      {NEW_MODEL_CATEGORIES[kind].map((option) => {
    const matching = filterCatalogAssets(assets, kind, option.value);
    const featuredId = kind === "templates" ? PROPERTY_TOUR_CATEGORIES.find(
      (item) => item.value === option.value
    )?.featuredAssetId : void 0;
    const example = matching.find(
      (asset) => featuredId && asset.id === featuredId
    ) ?? matching.find((asset) => asset.video) ?? matching[0];
    return <CatalogCategoryCard
      key={option.value}
      label={option.label}
      asset={example}
      onSelect={() => onCategory(option.value)}
    />;
  })}
    </div>;
}
export {
  CatalogCategoryGrid
};
