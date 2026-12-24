# AutoHDR design challenge

## First time the designer gives you this ZIP or folder

The goal is to open the starter and give the designer the brief here in chat. If they already told you what to do, follow their request. Leave their design alone until they ask for changes.

1. Extract the ZIP into a new writable folder if needed. Work in the directory containing this file and index.html. Reuse an existing preview of this copy if one is running.
2. Run `node preview.cjs` (or `npm start`) in a long-running background terminal. The starter is prebuilt. No install, build, account or keys are needed. The command picks an available local port, prints the links and brief, and opens the Models marketplace with Video Presets selected. Keep the process running while the designer works. Don't wait for it to exit.
3. Check the printed address. If you have browser controls, verify that Video Presets is selected and All Video Presets is visible. Leave the marketplace open. Five Shot Sunlit Architecture Montage is an optional example in the brief. If you manage the browser yourself, use `node preview.cjs --no-open` and open the printed Models link in a visible tab. If the browser didn't open, open it or give the designer the link. Only report what you verified.
4. Start your first reply with the complete brief printed by the launcher. It includes clickable links to the full post and the five-shot example at 0:36. If you read BRIEF.md directly, resolve both video links against the running preview or the extracted folder. Keep the #t=36 timestamp on the second link. Then link to the Models marketplace, the optional five-shot preset and the populated feed. Keep Video Presets open unless the designer asks to see something else. If no design direction was given, ask which part they want to tackle first and wait. Otherwise continue with what they asked for.

If Node is unavailable, serve this folder with `python3 -m http.server 0 --bind localhost` and use the printed port. Open the browser at /index.html#/video-presets. The post is at /media/autohdr-instagram.mp4. The example preset is at /index.html#/video-presets/clip-five-shot-sunlit-architecture-montage and the populated feed is at /#/feed/shoot. Without either runtime, open index.html directly. If you can't run apps on the designer's computer, say so, still give the brief, and tell them to unzip the folder and open index.html. A remote machine's localhost won't open on their computer.

## When the designer asks for changes

- Read README.md for the current challenge, examples, routes and source files. WALKTHROUGH.md has Matt Giacchetti’s entire 13:31 narration. Use its time headings to look up what the designer means. CATALOG.md lists the included examples. The footage shows an older form. Today the only project deliverable is one working public URL.
- Treat “View examples”, publishing, recognition and “Recreate” as things to design. The starter only demonstrates parts of those interactions. Follow the designer’s direction on layout and how far to take it. Preserve access to the examples. Don't invent a requirement to build the model pipeline, profiles or storefronts.
- For React changes, run `npm ci` once from this folder, then `npm run build` after edits and reload the preview. Edit the sources, not the generated bundles. Static app.js and styles.css changes only need a refresh.
- Keep files and simulated actions in the browser. Use the included examples for results. Leave actual uploads, processing, authentication, billing and analytics disabled. Keep asset paths relative. Don't publish or submit anything unless the designer explicitly asks.

## Where to make changes

The Models marketplace opens on Video Presets. Its tabs are in src/app/edit/_components/EditLanding.jsx and its categories and cards are in src/shared/models/components/CatalogBrowser.jsx.

Five Shot Sunlit Architecture Montage illustrates a more complex preset. Its five slots are Distant view, First window view, Second window view, Sunlit room, and Exterior and sky. The challenge is to make the relationship between those photos and the finished video clear to a first-time visitor. Let the designer decide how.

The preset detail page uses src/detail.jsx and src/detail.css. Look for clip-five-shot-sunlit-architecture-montage in src/catalog.json for the requirements, creator video and input photos. Its matching example in data.js is creator-five-shot-sunlit-architecture-montage. Use that example’s output.timeline for timing. The separate sample pages use app.js and styles.css. When changing the design across tools, check both paths. Keep each original and result from the same shoot together.

## How the data fits together

The editor starts at src/main.jsx. src/fixtures.js imports src/catalog.json and src/display.json. The catalog and display arrays in window.KIT are paired by index. The first holds tool data and the second holds visible card information and variants. src/detail.jsx controls the detail views. The feed starts at src/community.jsx. This view loads a separate set of fixtures into window.KIT. It combines the data.js posts with the samples in src/feed/ and the comparisons in src/comparisons.json. src/examples.js registers the additional tools and posts. app.js handles the individual sample tool pages.

- `tools[]` has a unique `id`, a `type`, a display name, a description and an ordered list of required `inputs`. Each input has a name and description. For a tour, a single collection input can contain dozens of photos.
- `tool.creator` is the primary example. Show `tool.featuredLabel` to distinguish a catalog example from a featured selection. `tool.examples[]` holds the available media pairs. Some tools have a single pair. `tool.sampleShares[]` contains ten fictional customer posts per tool for testing rankings and long lists. These reference existing pairs by `assetId`, so different sample posts can reuse the same media.
- Each sample in data.js has `id`, `toolId`, `shootId`, ordered `inputs[]` and one `output`. Media has a relative `src` and `alt`. Video output includes a `poster`. The original and result always belong together. An input for a preset can itself be a prior edit. Standalone creator examples can have a null shootId.
- `shoots[]` holds 20 groups. Each group has `id`, `name`, `author` and all its published `assets[]`. An asset can also appear in a tool’s examples. Deduplicate by asset id.
- `posts[]` is a set of sample publications. Each has `id`, `type`, `author` and `publishedAt`. Standalone examples can omit the shoot, likes and rating. Whole shoots use all the assets of the referenced shoot. Single posts have an `assetId`. Photo and video posts are direct shares. The other four single-output groups identify the tool category. Ratings are on a five-star scale.
- Each comparison pairs local `inputs[]` with an ordered list of `outputs[]`. The feed displays the first output. The comparison page shows every file alongside sample labels and basic media information. Open index.html#/feed/examples to explore these examples.
- Use `publishedAt` for time windows. Use the most recent sample date as the demo clock so the weekly view still works later.

## Navigation and testing

Open index.html for the Video Presets marketplace or index.html#/upload for New Upload. Feed opens the sample posts at index.html#/feed/shoot. Both index.html#/feed and the Feed button should always show posts. Use index.html#/feed/empty to work on the empty state. Feed entries for the original tools use index.html?sample=1#/TYPE/ID. Vice City also uses app.js. Remove the sample query when returning to the regular editor. Append /outputs on original tool routes to see the sample gallery. Routes starting with `example-` after the category open a comparison directly. For the same tool’s posts, compare each published asset’s toolId with the tool’s id.

Check a direct visit, all four tool categories, the empty and populated feed, photo zoom, video playback, visible before and after states, Recreate, and browser Back. Test at narrow phone and wide desktop widths. Keep examples local and usable offline. Use media/autohdr-instagram.mp4 to watch the post offline. Only the optional creator interviews and public setup links need an internet connection.

## Sync input photos to video playback

For video presets and templates, resolve the actual example from the creator, examples or shoot assets. Use its ordered inputs, not the tool's upload instructions. Each output.timeline segment has a zero-based inputIndex, inclusive startSeconds and exclusive endSeconds measured from the beginning of the output MP4. Each inputs[i].timeRanges lists every appearance, including repeats. output.durationSeconds is the full video length.

```js
function activeInput(example, video) {
  const { timeline, durationSeconds } = example.output;
  const t = video.currentTime;
  const segment = t >= durationSeconds || video.ended
    ? timeline.at(-1)
    : timeline.find(s => s.startSeconds <= t && t < s.endSeconds);
  return example.inputs[segment.inputIndex];
}
```

Use requestVideoFrameCallback during playback and refresh on loadedmetadata, seeking, seeked and ended. Recalculate from the current time after jumps or loops. For a fallback, use timeupdate. The timeline selects one primary photo at a time. output.timingSource is reference for existing edit maps, estimated for inferred cuts and shot matches, or single-input when one photo drives the whole clip. Generated details and transitions use the closest source photo.
