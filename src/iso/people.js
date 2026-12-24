// The people in ISO Room. Twenty-three fictional people with real headshots, plus the signed-in user and the brand.
// The first ten came from /headshot. The other thirteen came from /headshot/assets and are saved as p-<name>.jpg.
// Photos are 320px face-centered square crops saved in assets/people/.
// The kit's sample photographers and tool creators are mapped onto the original ten in the view layer, so data.js
// stays as shipped. The new thirteen get their work by explicit assignment in data.js (whole shoots, never split).
// city, tags, bio, gear and since show on profiles and the Leaderboard. followers and following are set only for the
// new people; everyone else gets seeded counts from mockEngagement. badges lists extra earned badges by id.
export const PEOPLE = [
  { key: "maya", name: "Maya Chen", handle: "@maya.shoots", src: "./assets/people/maya-chen.jpg", gender: "f", orig: true,
    city: "Seattle, WA", tags: ["Interiors", "Flambient"], since: 2014, gear: "Canon R5, RF 15-35mm f/2.8",
    bio: "Seattle interiors, mostly flambient. I care more about true color than drama.",
    followers: 2210, following: 174 },
  { key: "zoe", name: "Zoe Lane", handle: "@zoe.lane", src: "./assets/people/zoe-lane.jpg", gender: "f", orig: true,
    city: "Santa Barbara, CA", tags: ["Coastal homes", "Twilight"], since: 2013, gear: "Sony A7R IV, 16-35mm f/2.8 GM",
    bio: "Coastal homes from Montecito to Ventura. I chase twilight on every shoot I can.",
    followers: 3390, following: 157 },
  { key: "ava", name: "Ava Morgan", handle: "@ava.morgan", src: "./assets/people/ava-morgan.jpg", gender: "f", orig: true,
    city: "Nashville, TN", tags: ["Farmhouse", "Interiors"], since: 2016, gear: "Nikon Z6 II, 14-30mm f/4",
    bio: "Farmhouses and new cottages around Nashville. Warm wood, white walls, soft window light.",
    followers: 2940, following: 238 },
  { key: "nora", name: "Nora Patel", handle: "@nora.patel", src: "./assets/people/nora-patel.jpg", gender: "f", rising: true, orig: true,
    city: "Phoenix, AZ", tags: ["Desert modern", "Pools"], since: 2024, gear: "Sony A7 IV, 16-35mm f/4",
    bio: "Desert modern homes and pools in Phoenix. First year shooting full time.",
    followers: 880, following: 325 },
  { key: "lily", name: "Lily Santos", handle: "@lily.santos", src: "./assets/people/lily-santos.jpg", gender: "f", rising: true, orig: true,
    city: "San Diego, CA", tags: ["Condos", "Window pull"], since: 2024, gear: "Canon R7, RF-S 10-18mm",
    bio: "Condos and townhomes in San Diego. Window pulls are my favorite puzzle.",
    followers: 620, following: 455 },
  { key: "marcus", name: "Marcus Reed", handle: "@marcus.reed", src: "./assets/people/marcus-reed.jpg", gender: "m", orig: true,
    city: "Atlanta, GA", tags: ["New builds", "Exteriors"], since: 2011, gear: "Canon R5, RF 14-35mm f/4",
    bio: "New builds and exteriors around Atlanta. Builders want speed, so my presets do the heavy lifting.",
    followers: 3120, following: 330 },
  { key: "theo", name: "Theo Vance", handle: "@theo.vance", src: "./assets/people/theo-vance.jpg", gender: "m", orig: true, // the main tool creator
    city: "Los Angeles, CA", tags: ["Video tours", "Presets"], since: 2012, gear: "Sony FX3, 16-35mm f/2.8 GM",
    bio: "I build video presets for listing tours, then watch how photographers use them and tune from there.",
    followers: 7640, following: 48 },
  { key: "jordan", name: "Jordan Hale", handle: "@jordan.hale", src: "./assets/people/jordan-hale.jpg", gender: "m", orig: true,
    city: "Denver, CO", tags: ["Mountain homes", "Drone"], since: 2015, gear: "Sony A7 IV, 16-35mm f/4, DJI Mavic 3 Pro",
    bio: "Mountain homes along the Front Range. Most of my listings start with a drone pass.",
    followers: 5930, following: 320 },
  { key: "ethan", name: "Ethan Brooks", handle: "@ethan.brooks", src: "./assets/people/ethan-brooks.jpg", gender: "m", rising: true, orig: true,
    city: "Portland, OR", tags: ["Craftsman", "Interiors"], since: 2023, gear: "Fujifilm X-T5, XF 8-16mm f/2.8",
    bio: "Craftsman bungalows in Portland. I started building presets to fix my own dark hallways.",
    followers: 1420, following: 283 },
  { key: "lucas", name: "Lucas Cole", handle: "@lucas.cole", src: "./assets/people/lucas-cole.jpg", gender: "m", orig: true,
    city: "Miami, FL", tags: ["Luxury", "Waterfront"], since: 2013, gear: "Sony A1, 12-24mm f/2.8 GM",
    bio: "Waterfront luxury in Miami. Every shoot starts with the water and works back to the house.",
    followers: 4710, following: 255 },

  // New in this round, from headshot/assets.
  { key: "owen", name: "Owen Park", handle: "@owen.frames", src: "./assets/people/p-owen-park.jpg", gender: "m",
    city: "Seattle, WA", tags: ["Rainy-day interiors", "Aerials"], since: 2017, gear: "Sony A7R IV, 16-35mm f/4",
    bio: "Shooting Seattle listings in the rain since 2017. I'll take soft overcast light over harsh sun any day.",
    followers: 2140, following: 312 },
  { key: "caleb", name: "Caleb Rivers", handle: "@caleb.rivers", src: "./assets/people/p-caleb-rivers.jpg", gender: "m",
    city: "Scottsdale, AZ", tags: ["Desert modern", "Twilights"], since: 2015, gear: "Nikon Z8, 14-24mm f/2.8",
    bio: "Desert modern in Scottsdale, mostly at twilight. Give me a lit pool and twenty minutes after sunset.",
    followers: 6820, following: 205 },
  { key: "miles", name: "Miles Bennett", handle: "@milesbennett.co", src: "./assets/people/p-miles-bennett.jpg", gender: "m",
    city: "Charleston, SC", tags: ["Historic homes", "Video tours"], since: 2012, gear: "Canon R5, TS-E 17mm f/4, DJI RS 3",
    bio: "Charleston single houses and deep piazzas. Old heart pine floors deserve a slow, steady walkthrough.",
    followers: 3470, following: 410 },
  { key: "ryan", name: "Ryan Ortiz", handle: "@ryan.ortiz.photo", src: "./assets/people/p-ryan-ortiz.jpg", gender: "m",
    city: "Denver, CO", tags: ["Mountain cabins", "Drone"], since: 2016, gear: "Sony A7 IV, 16-35mm f/2.8, DJI Mavic 3 Pro",
    bio: "Cabins above 8,000 feet. I fly the drone first, then work my way inside.",
    followers: 5210, following: 288 },
  { key: "sam", name: "Sam Whitaker", handle: "@sam.whitaker", src: "./assets/people/p-sam-whitaker.jpg", gender: "m",
    city: "Raleigh, NC", tags: ["New construction", "Builder packages"], since: 2019, gear: "Canon R6 Mark II, RF 15-35mm f/2.8",
    bio: "Builder packages around the Triangle. Fresh drywall, empty rooms and next-day deadlines.",
    followers: 940, following: 176 },
  { key: "hannah", name: "Hannah Kim", handle: "@hannah.kim.re", src: "./assets/people/p-hannah-kim.jpg", gender: "f",
    city: "Los Angeles, CA", tags: ["Luxury", "Virtual staging"], since: 2014, gear: "Sony A1, 12-24mm f/2.8 GM",
    bio: "Luxury listings from Bel Air to the beach. I stage empty rooms so buyers can picture the sofa.",
    followers: 7980, following: 351 },
  { key: "grace", name: "Grace Turner", handle: "@grace.turner", src: "./assets/people/p-grace-turner.jpg", gender: "f",
    city: "Portland, ME", tags: ["Coastal cottages", "Interiors"], since: 2018, gear: "Fujifilm GFX 50S II, GF 23mm f/4",
    bio: "Shingled cottages and fog on the harbor. Maine light runs cool, so I keep my whites honest.",
    followers: 1630, following: 402 },
  { key: "isla", name: "Isla Moreno", handle: "@isla.moreno", src: "./assets/people/p-isla-moreno.jpg", gender: "f",
    city: "Miami, FL", tags: ["Condos", "High-rise views"], since: 2020, gear: "Sony A7R V, 14mm f/1.8 GM",
    bio: "Miami condos thirty floors up. The view sells the unit, so the window pull matters most.",
    followers: 4410, following: 530 },
  { key: "chloe", name: "Chloe Adams", handle: "@chloe.adams", src: "./assets/people/p-chloe-adams.jpg", gender: "f",
    city: "Chicago, IL", tags: ["Architectural", "Condos"], since: 2016, gear: "Canon R5, TS-E 24mm f/3.5L II",
    bio: "Chicago lofts and glass towers. Straight verticals or it doesn't leave my laptop.",
    followers: 2760, following: 244 },
  { key: "mia", name: "Mia Laurent", handle: "@mia.laurent", src: "./assets/people/p-mia-laurent.jpg", gender: "f",
    city: "San Diego, CA", tags: ["Golden-hour exteriors", "Coastal"], since: 2017, gear: "Nikon Z7 II, 24-70mm f/2.8",
    bio: "San Diego exteriors in the last hour of sun. I plan every shoot around where the light falls.",
    followers: 5640, following: 298 },
  { key: "ruby", name: "Ruby Fischer", handle: "@ruby.fischer", src: "./assets/people/p-ruby-fischer.jpg", gender: "f",
    city: "Minneapolis, MN", tags: ["Snowy exteriors", "Season conversion"], since: 2018, gear: "Canon R6, RF 15-35mm f/2.8",
    bio: "Minneapolis winters are long. I shoot the snow when it's pretty and convert it when it isn't.",
    followers: 1180, following: 367 },
  { key: "elena", name: "Elena Vasquez", handle: "@elena.vasquez", src: "./assets/people/p-elena-vasquez.jpg", gender: "f", rising: true,
    city: "Houston, TX", tags: ["New builds", "Exteriors"], since: 2024, gear: "Sony A7 III, 16-35mm f/4",
    bio: "New builds around Houston. Three weeks in and still learning how to tame the Texas sun.",
    followers: 310, following: 212 },
  { key: "sophie", name: "Sophie Grant", handle: "@sophie.grant", src: "./assets/people/p-sophie-grant.jpg", gender: "f", rising: true,
    city: "Boston, MA", tags: ["Brownstones", "Interiors"], since: 2024, gear: "Canon R8, RF 14-35mm f/4",
    bio: "Brownstones in the South End and Back Bay. Narrow rooms, tall windows, lots of brackets.",
    followers: 460, following: 188 },
];
export const HAROLD = { key: "harold", name: "Harold", handle: "@harold.lens", src: "./assets/people/harold.png", me: true,
  city: "Austin, TX", tags: ["Hill Country", "Exteriors"], since: 2019,
  bio: "Austin since 2019, twilights and big glass in the Hill Country.", gear: "Sony A7R V, 16-35mm f/2.8 GM" };
export const AUTOHDR = { key: "autohdr", name: "AutoHDR", handle: "@autohdr", src: "./brand/autohdr.svg", brand: true,
  city: "San Francisco, CA", tags: ["Photo models"] };

const byKey = new Map();
[...PEOPLE, HAROLD, AUTOHDR].forEach((p) => { byKey.set(p.key, p); byKey.set(p.name, p); byKey.set(p.handle, p); });
export const personByKey = (k) => byKey.get(String(k).trim()) || null;

function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
// First names that are clearly one or the other. Everything else can be anyone.
const FEMALE = new Set(["mia", "zoe", "ada", "olivia", "ava", "elena", "liv", "erin", "tess"]);
const MALE = new Set(["noah", "lucas", "owen", "max", "elliot", "wayne", "tony", "fraser", "brian", "trevor", "luca", "gary", "nathan", "andrew", "jacob", "matt", "david", "tyler", "jason", "vince", "clarenz"]);
// Names that already match a headshot, plus the two video preset creators who become Theo Vance.
const EXPLICIT = { "Mia Chen": "maya", "Zoe Lane": "zoe", "Lucas Cole": "lucas", "Ava Brooks": "ava", "David Eby": "theo", "Jason Timpson": "theo" };
// Kit names hash onto the original ten only, so adding people never reshuffles who made what.
const pool = (g) => PEOPLE.filter((p) => p.orig && p.key !== "theo" && (!g || p.gender === g));

// Map any name from the kit onto one of the people. The same name always gives the same person.
const cache = new Map();
export function personFor(rawName) {
  const name = String(rawName ?? "").trim();
  if (cache.has(name)) return cache.get(name);
  let p = byKey.get(name);
  if (!p) {
    if (!name || name === "???" || name === "AutoHDR") p = AUTOHDR;
    else if (EXPLICIT[name]) p = byKey.get(EXPLICIT[name]);
    else {
      const first = name.split(" ")[0].toLowerCase();
      const g = FEMALE.has(first) ? "f" : MALE.has(first) ? "m" : null;
      const list = pool(g);
      p = list[hash(name) % list.length];
    }
  }
  cache.set(name, p);
  return p;
}
