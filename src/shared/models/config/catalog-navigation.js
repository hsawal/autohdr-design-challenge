function catalogSlug(value) {
  return value.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().trim().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "");
}
function resolveCatalogOption(value, options) {
  if (!value) return void 0;
  const key = catalogSlug(value);
  return options.find(
    (option) => catalogSlug(option.value) === key || catalogSlug(option.label) === key
  );
}
function readCatalogSelection(search, sectionParam, sections, categories, defaultSection) {
  const params = new URLSearchParams(search);
  const section = resolveCatalogOption(params.get(sectionParam), sections)?.value ?? defaultSection;
  const options = categories[section];
  const selected = resolveCatalogOption(params.get("category"), options);
  return {
    section,
    category: selected?.value ?? options.find((option) => option.isDefault)?.value ?? options[0].value,
    hasCategory: !!selected
  };
}
function catalogSelectionHref(pathname, search, sectionParam, section, category) {
  const params = new URLSearchParams(search);
  params.set(sectionParam, section);
  if (category === null) params.delete("category");
  else params.set("category", catalogSlug(category));
  return `${pathname}?${params.toString()}`;
}
export {
  catalogSelectionHref,
  catalogSlug,
  readCatalogSelection,
  resolveCatalogOption
};
