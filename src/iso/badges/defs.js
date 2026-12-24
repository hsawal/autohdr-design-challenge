// The ISO Room badge set. Pure definitions, no app data, so the design system page can show them too.
// category sets the frame: ranks (shield), craft (seal), community (hexagon).
// tiers go from first to top. need is the count that earns the tier, unit names what is counted.
// A badge without tiers has one level; its tint is fixed by the badge (copper for entry badges, steel otherwise).
// Mint is only for the top tier of a tiered badge and for Held #1.
export const CATEGORY_SHAPE = { ranks: "shield", craft: "seal", community: "hex" };

export const BADGES = [
  // Ranks
  { id: "held1", name: "Held #1", category: "ranks", how: "Hold #1 on a weekly leaderboard.", unit: "weeks at #1",
    tiers: [{ label: "1 week", need: 1, tint: "mint" }, { label: "2+ weeks", need: 2, tint: "mint" }, { label: "4+ weeks", need: 4, tint: "mint" }] },
  { id: "top5", name: "Top 5 this month", category: "ranks", how: "Finish in the top 5 on the photographers leaderboard.", tint: "steel" },
  { id: "daily", name: "Weekly challenge winner", category: "ranks", how: "Win a Weekly challenge.", unit: "wins", tint: "steel" },
  { id: "streak", name: "Streak", category: "ranks", how: "Enter the Weekly challenge in consecutive weeks.", unit: "weeks in a row",
    tiers: [{ label: "2 weeks", need: 2, tint: "copper" }, { label: "4 weeks", need: 4, tint: "steel" }, { label: "8 weeks", need: 8, tint: "mint" }] },
  // Craft
  { id: "outdoor", name: "Best outdoor shot", category: "craft", how: "Win an exterior week of the Weekly challenge.", unit: "exterior wins", tint: "steel" },
  { id: "twilight", name: "Twilight specialist", category: "craft", how: "Post twilight shots rated 4.5 or higher.", unit: "twilight posts rated 4.5+",
    tiers: [{ label: "10+ posts", need: 10, tint: "copper" }, { label: "25+ posts", need: 25, tint: "steel" }, { label: "50+ posts", need: 50, tint: "mint" }] },
  { id: "interior", name: "Interior light", category: "craft", how: "Post 10 interiors rated 4.5 or higher.", unit: "interiors rated 4.5+", need: 10, tint: "steel" },
  { id: "drone", name: "Drone expert", category: "craft", how: "Post 10 aerial shots.", unit: "aerial posts", need: 10, tint: "steel" },
  { id: "video", name: "Video director", category: "craft", how: "Post 5 results made with video presets.", unit: "video preset posts", need: 5, tint: "steel" },
  { id: "staging", name: "Staging pro", category: "craft", how: "Post 10 staged rooms.", unit: "staged rooms", need: 10, tint: "steel" },
  // Community
  { id: "creator", name: "Tool creator", category: "community", how: "Publish a tool.", unit: "tools", need: 1, tint: "steel" },
  { id: "toptool", name: "Top tool creator", category: "community", how: "Have a tool reach 1,000 uses.", unit: "uses on your top tool", need: 1000, tint: "steel" },
  { id: "recreated", name: "Most recreated", category: "community", how: "Have your work recreated.", unit: "recreations",
    tiers: [{ label: "50+", need: 50, tint: "copper" }, { label: "250+", need: 250, tint: "steel" }, { label: "1,000+", need: 1000, tint: "mint" }] },
  { id: "rising", name: "Rising photographer", category: "community", how: "Make your first post in the last 90 days.", tint: "copper" },
  { id: "rater", name: "Trusted rater", category: "community", how: "Rate 500 pairs.", unit: "pairs rated", need: 500, tint: "steel" },
  { id: "first", name: "First post", category: "community", how: "Post to feed once.", unit: "posts", need: 1, tint: "copper" },
];
export const BADGE_BY_ID = Object.fromEntries(BADGES.map((b) => [b.id, b]));
export const shapeOf = (b) => CATEGORY_SHAPE[b.category];
// Tint for a badge at a tier index (0 based). Untiered badges use their own tint.
export const tintOf = (b, tier = 0) => (b.tiers ? b.tiers[Math.min(tier, b.tiers.length - 1)].tint : b.tint);
