// What kind of space a post shows. The kit has no room labels, so spaces.json was made once, offline, by running
// macOS Vision scene classification over every result image (kitchen, bath, bedroom, living, dining, interior,
// exterior). Rate pairs and the Weekly challenge entries both use it.
import SPACE from "./spaces.json";
const fileOf = (src = "") => src.split("/").pop();
export function spaceOf(p) {
  const it = p.items[0] || {};
  return SPACE[fileOf(it.poster)] || SPACE[fileOf(it.src)] || "other";
}
