// "Tips for this tool" in editor stage 1. Three or four short tips per tool type, each with a Lucide icon name,
// plus the Good input / Avoid pair. Per tool overrides replace the type's tips where a tool needs its own.
// Plain photographer language, no em or en dashes.
export const TIPS_BY_TYPE = {
  "photo-models": {
    tips: [
      ["Aperture", "Shoot 3 to 5 brackets, 2 stops apart"],
      ["Move", "Keep the tripod still between brackets"],
      ["Lightbulb", "Turn on every interior light"],
      ["Ruler", "Level the camera so verticals stay straight"],
    ],
    good: "Level, evenly exposed, whole room in view",
    avoid: "Tilted and underexposed",
  },
  "photo-presets": {
    tips: [
      ["Image", "Start from a finished, balanced edit"],
      ["Sun", "Open every blind so the window light reads"],
      ["Lightbulb", "Turn on every interior light"],
      ["Sunset", "Exterior: shoot 20 min after sunset for twilight"],
    ],
    good: "A clean, balanced edit",
    avoid: "Tilted and underexposed",
  },
  "video-presets": {
    tips: [
      ["ListOrdered", "Video: 5 photos, wide to detail, in walk-through order"],
      ["Ruler", "Shoot every photo from the same height"],
      ["Sun", "Sunny days give the cleanest light"],
      ["Move", "Hold each shot steady, no motion blur"],
    ],
    good: "Wide, level and sunlit",
    avoid: "Tilted and dark",
  },
  "video-templates": {
    tips: [
      ["ListOrdered", "Pick 8 to 12 photos in walk-through order"],
      ["Image", "Lead with the front of the home"],
      ["Sunset", "Add one twilight exterior if you have it"],
      ["Lightbulb", "Turn on every interior light"],
    ],
    good: "The front of the home, straight on",
    avoid: "Tilted and dark",
  },
};

const OVERRIDES = {
  "clip-five-shot-sunlit-architecture-montage": {
    tips: [
      ["ListOrdered", "5 photos in this order: distant view, two window views, a sunlit room, the exterior with sky"],
      ["Sun", "Shoot on a sunny day. The montage is built around sunlight"],
      ["Ruler", "Keep the camera level in every shot"],
      ["Aperture", "Expose for the windows so the view holds"],
    ],
  },
  "model-fuse": {
    tips: [
      ["Aperture", "Shoot 3 to 5 brackets, 2 stops apart"],
      ["Move", "Keep the tripod still between brackets"],
      ["Lightbulb", "Turn on every interior light"],
      ["Sun", "Open the blinds so Fuse can pull the window view"],
    ],
  },
  "model-twilight-golden": { tips: [["Sunset", "Exterior: shoot 20 min after sunset for twilight"], ["Lightbulb", "Turn on every interior and porch light"], ["Ruler", "Shoot straight on, level with the front door"]] },
  "model-twilight-pink": { tips: [["Sunset", "Exterior: shoot 20 min after sunset for twilight"], ["Lightbulb", "Turn on every interior and porch light"], ["Ruler", "Shoot straight on, level with the front door"]] },
  "model-twilight-purple": { tips: [["Sunset", "Exterior: shoot 20 min after sunset for twilight"], ["Lightbulb", "Turn on every interior and porch light"], ["Ruler", "Shoot straight on, level with the front door"]] },
};

export function tipsFor(tool) {
  const base = TIPS_BY_TYPE[tool.type] || TIPS_BY_TYPE["photo-models"];
  return { ...base, ...(OVERRIDES[tool.id] || {}) };
}
