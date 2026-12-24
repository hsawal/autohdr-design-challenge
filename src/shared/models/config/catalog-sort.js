const CATALOG_SORT_OPTIONS = [
  { value: "rating", label: "Highest Rated" },
  { value: "rating-asc", label: "Lowest Rated" },
  { value: "newest", label: "Newest" },
  { value: "oldest", label: "Oldest" },
  { value: "price-desc", label: "Highest Price" },
  { value: "price-asc", label: "Lowest Price" },
  { value: "trending", label: "Trending" }
];
function resolveCatalogSort(value) {
  return CATALOG_SORT_OPTIONS.find((option) => option.value === value)?.value ?? "rating";
}
export {
  CATALOG_SORT_OPTIONS,
  resolveCatalogSort
};
