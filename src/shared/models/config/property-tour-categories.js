const PROPERTY_TOUR_CATEGORIES = [
  {
    value: "Basic Homes",
    label: "Basic Homes",
    featuredAssetId: "film-smooth-living"
  },
  {
    value: "Luxury Homes",
    label: "Luxury Homes",
    featuredAssetId: "film-aspirational-journey"
  },
  { value: "Cinematic", label: "Cinematic", featuredAssetId: "film-sunrise-autumn" },
  {
    value: "Trendy Reels",
    label: "Trendy Reels",
    featuredAssetId: "film-golden-penthouse"
  },
  {
    value: "Lifestyle",
    label: "Lifestyle Shots",
    featuredAssetId: "film-driven-together"
  }
];
const PROPERTY_TOUR_CATEGORY_VALUES = PROPERTY_TOUR_CATEGORIES.map(
  (category) => category.value
);
export {
  PROPERTY_TOUR_CATEGORIES,
  PROPERTY_TOUR_CATEGORY_VALUES
};
