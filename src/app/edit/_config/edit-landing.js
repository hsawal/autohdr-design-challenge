import { catalogSlug } from "@/shared/models/config/catalog-navigation";
const EDIT_LANDING_TABS = [
  { id: "upload", label: "New Upload", kind: null },
  { id: "photo-models", label: "Photo Models", kind: "models" },
  { id: "video-templates", label: "Video Templates", kind: "templates" },
  { id: "photo-presets", label: "Photo Presets", kind: "photo" },
  { id: "video-presets", label: "Video Presets", kind: "video" }
];
const LEGACY_LANDING_TABS = {
  All: "photo-models",
  "Create a property tour": "video-templates"
};
function editLandingTab(value) {
  const id = value ? LEGACY_LANDING_TABS[value] ?? value : "upload";
  return EDIT_LANDING_TABS.find((tab) => tab.id === id) ?? EDIT_LANDING_TABS[0];
}
function editLandingHref(search, tab, category, sort) {
  const query = new URLSearchParams(search);
  query.set("tab", tab);
  if (category) query.set("category", catalogSlug(category));
  else query.delete("category");
  if (sort !== "rating") query.set("sort", sort);
  else query.delete("sort");
  return `/edit?${query}`;
}
export {
  EDIT_LANDING_TABS,
  editLandingHref,
  editLandingTab
};
