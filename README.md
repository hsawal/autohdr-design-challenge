# ISO Room by AutoHDR · design challenge

ISO Room is a clickable prototype for the AutoHDR design challenge. Real estate photographers find a photo model, preset or video tool, see exactly which photos it needs and what each one contributes to the result, recreate a look from someone else's post, and publish their own photos, videos and whole shoots to a feed with credits for the photographer and the tool creator. It's a static React site that runs entirely in the browser on the included example media. Uploads, generation, accounts and billing are simulated, and your choices are kept in this browser's local storage.

**Live site:** https://hsawal.github.io/autohdr-design-challenge/

## Run locally

Use Node 18 or newer and run this from the project folder:

```
node preview.cjs
```

It serves the folder on a free local port (127.0.0.1 only) and opens the app. The committed bundles are prebuilt, so there's nothing to install. To change the React sources, run `npm ci` once and `node build.cjs` after edits. Design rules are in [DESIGN.md](DESIGN.md) and the flow review is in [docs/flow-audit.md](docs/flow-audit.md).

**About the Compass ad:** the Compass listing ad in the feed is a design concept showing how a brokerage could recruit listing photographers. It isn't affiliated with, sponsored by or endorsed by Compass.

## AutoHDR UI/UX design project

Give the ZIP or extracted folder to a coding agent with access to your computer. Agents should follow [AGENTS.md](AGENTS.md) first, open the design and put [the brief](BRIEF.md) in chat. If your agent needs a message, try “Read AGENTS.md and get me started.”

To run it yourself, unzip the project and run `npm start` or `node preview.cjs` from this folder with Node 18 or newer. Keep that terminal open. Press Ctrl+C to stop. You can also double-click index.html without installing anything.

## What Matt wants to try

These are the questions behind the two parts of the challenge. The [full walkthrough](WALKTHROUGH.md) has Matt Giacchetti’s words and timestamps. The starting design gives you examples to work with. You decide what to keep, change or start over.

### 00:00 to 07:20 · From an ad to a result

I see [this Instagram post](media/autohdr-instagram.mp4) comparing real footage on top with AI video presets below. I want to recreate one of those shots for a listing I just filmed. When I tap the link on my phone, can I tell which preset to use and what to upload?

At [0:36](media/autohdr-instagram.mp4#t=36), look at [Five Shot Sunlit Architecture Montage](index.html#/video-presets/clip-five-shot-sunlit-architecture-montage). Which five photos do I need? How can I tell the two window shots apart, put them in the right order and see what each one contributes to the video?

- 00:17 · [True](index.html#/photo-models/true). A photo model edits a camera file or merges a dark, middle and bright exposure of the same scene. If twenty photographers train models on their portfolios, how do I find the look I want?
- 01:05 · [Melt Blue Hour](index.html?sample=1#/photo-presets/melt-blue-hour). A preset starts with an edited photo. Show me which daylight exterior to pick and what the twilight will look like. How would I compare twenty twilight styles?
- 01:55 · Spotlight in the video needs a high-end room with a window where sunlight could hit a couch. An empty room without a window won’t work. Could you show me that difference without a paragraph of instructions? Spotlight is an illustration from the video. You can use Melt Blue Hour in the starter.
- 02:40 · [Vice City](index.html#/video-templates/vice-city). A template turns a whole edited shoot into a tour. Let me hear the music and see the cuts. Does the template suit a vacant home or a luxury listing? Do I have enough of the right shots?
- 03:49 · [Exterior Lights Out and Interior Reveal](index.html#/video-presets/exterior-lights-out-and-interior-reveal). First the exterior, then a bedroom. The order matters. Other tools might ask for video, audio, text, a number or a yes/no choice. Think about an exterior and an address for a sunset that follows the sun’s path, or an empty room and a furniture catalog link for staging. These are examples of how inputs can vary. You’re designing the part the photographer uses.
- 06:18 · How does someone find the right tool as the catalog grows? Categories, tags and search are up to you. Make it easy to go from the creator’s example to “View examples” in the feed, filtered to that tool.

Try a vertical screen recording with the sound off. Is the before and after clear? Can an affiliate put their face over part of the recording without covering the result or the upload button?

### 07:20 to 11:44 · From a finished shoot to the next one

- 07:57 · I love one shot from today’s listing. Can I post just that photo, just the video or the whole shoot? Can I browse only the kinds of work I care about?
- 08:43 · I text a friend a post. They open it, find the photographer and see the inputs. “Recreate” should take them straight to the tool that made it. Can they try their files and share their version?
- 09:31 · Give credit to the person who shot it and the person who made the tool. Can a newcomer get noticed on day one? Why would either of them come back tomorrow or still care a year from now?
- 10:53 · Show how to find the best work by tool, rating and time. Make the leaderboard worth competing for. Likes, stars, weekly wins and all-time records are ideas. Pick what works.
- 11:29 · Portfolios and storefronts are for later. Spend your time on the tool pages and the feed.

### 11:44 to 13:31 · What to submit

One public website URL. The older form shown in the video also asks for a walkthrough. You can skip that. Matt will open your link without signing in and try both experiences on desktop and mobile. Make it clickable with the included inputs and outputs. No real editing service is needed.

Can a first-time visitor pick the right files without coaching? Is it fun to scroll, share and try someone else’s edit? Keep the photography easy to see. For a feel for AutoHDR’s motion, watch the zeros and ones turn into a house on the signed-out homepage.

## ISO Room prototype

The design challenge submission is a clickable static app called ISO Room, by AutoHDR. Open `index.html` and it starts at `#/feed`. Everything is simulated in the browser. Likes, ratings, follows, votes, credits, generated results and published posts are stored in localStorage under `isoroom.v1` (Settings, Sign out clears it). No upload, generation, sign-in or payment goes anywhere.

| Route | Screen |
| --- | --- |
| `#/feed`, `#/feed/following` | Your feed, one post per screen, hold to see the before or the input photo |
| `#/explore?chip=&q=` | Top 3 this week, chips, filters, card grid |
| `#/tools`, `#/tools/<type>` | All 93 tools in 4 tabs, with Ask ISO Room |
| `#/<type>/<id>` | Tool page. Add `?from=<postId>` to recreate a post |
| `#/<type>/<id>/made-with` | Posts made with that exact tool |
| `#/post/<id>`, `#/shoot/<id>` | Full post or shoot |
| `#/leaderboard?tab=boards\|challenge\|rate` | Boards, Weekly challenge, pairwise rating (`&challenge=1` rates this week's entries) |
| `#/gallery`, `#/publish`, `#/upload`, `#/@handle` | Your gallery, share flow, start from a photo, shooter or tool creator |

Old starter routes redirect: `#/feed/<category>` goes to Explore, `#/video-presets` and the other tool tabs go to Tools, `#/feed/examples` goes to Explore with the Examples chip, `?sample=1` routes go to the tool page. The starter editor bundle now only serves `#/design-system`.

Design system reference: open [index.html#/design-system](index.html#/design-system). It is not linked from the app (Settings no longer has a row for it).

Persona for flow checks: add `?as=theo.vance` or `?as=harold.lens` to the URL. The choice is saved in `isoroom.v1` until Sign out. Nothing in the UI mentions it.

Source: `src/iso/` (data.js builds tools and posts from data.js, catalog.json, display.json, comparisons.json and the feed samples; store.js is the localStorage state; router.js has the redirects). Components come from `src/shared/design/`. Run `npm run build` after changes.

## Explore the starter

- The launcher and index.html open the [Models marketplace](index.html#/video-presets) with Video Presets selected. On a phone, tap “All Video Presets” to browse the individual presets.
- Open index.html#/upload for New Upload, then switch between Photo Models, Video Templates, Photo Presets and Video Presets. Choose a category or a tool to see its examples. Use Feed in the header or phone navigation to switch to the feed. Models takes you back.
- Feed opens all 26 sample shoots at index.html#/feed/shoot. Switch categories to browse photo models, video templates, photo presets or video presets. On a phone, tap the filter icon. To work on the empty state, open index.html#/feed/empty.
- Open a whole shoot, then an individual output. “Try on my shoot” opens the tool that produced the result. No action sends a file or starts a real job.

The editor includes 70 catalog entries. The feed shows 26 sample shoots and their individual posts. Some images appear in several categories. Preview images and template films are bundled. The optional creator interviews require an internet connection. On the public site, sharing a post copies its URL. In the downloaded kit, the link starts with `index.html` so you can share a specific example without including your file path.

## Sample comparisons

Go to index.html#/feed/video-presets and select “View example” to compare the input and output files. Use the arrows or dropdown to switch examples. You can also start directly at index.html#/feed/examples. Source Detail Generator produces a still, so it also appears in Photo Presets.

Expand Output Details to see the file format, dimensions and number of results. Project names and styles are sample data for the design exercise.

## What each tool takes

| Type | Example | Input | Result |
| --- | --- | --- | --- |
| Photo model | True | A property photo or matching exposures | A finished still |
| Photo preset | Melt Blue Hour | One finished exterior with visible sky | A twilight edit |
| Video preset | Five Shot Sunlit Architecture Montage | Distant view, two window views, sunlit room, exterior and sky | One five-shot video |
| Video template | Vice City | A collection of photos from one listing | A complete property tour |

The examples use compressed previews. Click Play on an output to hear its audio. Hover previews stay muted. The sample feed uses fictional property names, authors, ratings, likes and dates. The media shows real example results. A featured example comes from this project’s selection. A creator example comes from the tool catalog.

## Editing the project

You can open the starter without installing anything. To edit the React components, run `npm ci` in this folder and then `npm run build` after changes. Reload index.html to see the rebuilt editor. For the final link, publish the static site with index.html at its root, all the generated files and all the media, including src/feed/media/. Exclude node_modules. Open the link in a private browser window and test on a phone before you submit.

| File | Purpose |
| --- | --- |
| index.html and start.js | Start the editor or open a feed example |
| demo-hint.js and demo-hint.css | Shared “Disabled for demo UI” popup. Remove `aria-disabled="true"` from a control when you make it work. |
| src/main.jsx and src/routing.jsx | Page layout and navigation |
| src/app/edit and src/shared | Upload tabs, category controls, cards, comparisons and animations |
| src/detail.jsx and src/detail.css | Tool pages and sample selection |
| src/chrome.jsx and src/chrome.css | Header, background and mobile navigation |
| src/catalog.json and src/display.json | Matching entries and variants in catalog order |
| assets/ | Local preview assets |
| editor-base.css | Shared visual styles |
| src/community.jsx and src/feed/ | Live feed, category filters and media viewer |
| src/examples.js and src/comparisons.json | Additional examples merged with the original kit data |
| src/review.jsx and media/comparisons/ | Side-by-side previews, inputs and outputs |
| editor.js, editor.css, community.js, community.css and examples.js | Generated by the build |
| app.js, styles.css, data.js and media/ | Original shoot data and individual tool pages |
| CATALOG.md | Editor and sample routes |
| brand/ | Logo, Geist typeface and font license |

Keep uploads, generation, sign-in and payments disabled. No AutoHDR account or API key is needed.

## Video timing

Every video example in data.js includes an output.timeline in seconds. Use inputIndex to look up the corresponding photo in that example’s inputs array. A photo can appear more than once. Its timeRanges list every appearance. See AGENTS.md for a playback example and how to identify estimated timing.
