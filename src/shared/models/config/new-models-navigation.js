import {
  catalogSlug
} from "@/shared/models/config/catalog-navigation";
import { HDR_MODEL_CATALOG_TABS } from "@/shared/models/config/model-catalog-tabs";
import { ALL_CATEGORY_LABELS } from "@/shared/models/config/new-models-preview";
import { PHOTO_PRESET_CATEGORIES } from "@/shared/models/config/photo-preset-categories";
import { PROPERTY_TOUR_CATEGORIES } from "@/shared/models/config/property-tour-categories";
import {
  FEATURED_VIDEO_PRESET_ID,
  VIDEO_PRESET_CATEGORIES
} from "@/shared/models/config/video-preset-categories";
const NEW_MODEL_SECTIONS = [
  { value: "all", label: "All Models" },
  { value: "models", label: "Edit Your Photoshoot" },
  { value: "photo", label: "Edit Existing Photos" },
  { value: "video", label: "Video Presets" },
  { value: "templates", label: "Create a Property Tour" }
];
const ALL_MODEL_CATEGORIES = [
  {
    value: "all",
    label: "All Models",
    featuredAssetId: "model-iris"
  },
  {
    value: "photo-models",
    label: "Photo Models",
    kind: "models",
    isDefault: true
  },
  {
    value: "photo-presets",
    label: "Photo Presets",
    kind: "photo",
    featuredAssetId: "preset-pink-silk"
  },
  {
    value: "video-presets",
    label: "Video Presets",
    kind: "video",
    featuredAssetId: FEATURED_VIDEO_PRESET_ID
  },
  {
    value: "video-templates",
    label: "Video Templates",
    kind: "templates",
    featuredAssetId: "film-sunrise-autumn"
  }
];
const MODEL_SECTION_IDS = {
  all: "all",
  models: "photo",
  photo: "presets",
  video: "video-presets",
  templates: "video"
};
const MODEL_SECTIONS = NEW_MODEL_SECTIONS.map(({ value, label }) => ({
  value: MODEL_SECTION_IDS[value],
  label
}));
const NEW_MODEL_CATEGORIES = {
  all: ALL_MODEL_CATEGORIES,
  models: HDR_MODEL_CATALOG_TABS,
  templates: [
    { value: "all", label: ALL_CATEGORY_LABELS.templates },
    ...PROPERTY_TOUR_CATEGORIES
  ],
  photo: [
    { value: "all", label: ALL_CATEGORY_LABELS.photo },
    ...PHOTO_PRESET_CATEGORIES.map(({ label }) => ({ value: label, label }))
  ],
  video: [
    { value: "all", label: ALL_CATEGORY_LABELS.video },
    ...VIDEO_PRESET_CATEGORIES.map(({ label }) => ({ value: label, label }))
  ]
};
const MODEL_SECTION_CATEGORIES = Object.fromEntries(
  NEW_MODEL_SECTIONS.map(({ value }) => [
    MODEL_SECTION_IDS[value],
    NEW_MODEL_CATEGORIES[value]
  ])
);
function modelSectionTask(section) {
  return NEW_MODEL_SECTIONS.find(({ value }) => MODEL_SECTION_IDS[value] === section)?.value ?? "all";
}
function normalizeModelCatalogSearch(search, sectionParam) {
  const params = new URLSearchParams(search);
  const category = catalogSlug(params.get("category") ?? "");
  if (params.get(sectionParam) === "all" && ["creator-models", "autohdr-models"].includes(category)) {
    params.set(
      sectionParam,
      sectionParam === "kind" ? "models" : MODEL_SECTION_IDS.models
    );
  }
  return params.toString();
}
export {
  ALL_MODEL_CATEGORIES,
  MODEL_SECTIONS,
  MODEL_SECTION_CATEGORIES,
  MODEL_SECTION_IDS,
  NEW_MODEL_CATEGORIES,
  NEW_MODEL_SECTIONS,
  modelSectionTask,
  normalizeModelCatalogSearch
};
