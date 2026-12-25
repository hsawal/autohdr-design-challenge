# ISO Room design source of truth

ISO Room by AutoHDR is a photography-first creative app for real estate photographers and tool creators. The aesthetic is a **darkroom lightbox**: the photo is lit, and everything around it is quiet. Every value below is a decision. If you're about to pick something not listed here, look it up here first, or ask.

## Color tokens

| Token | Value | Job (and only this job) |
|---|---|---|
| `--canvas` | `#000000` | Behind photos and video only (feed media, lightbox, tool result) |
| `--surface-1` | `rgb(255 255 255 / 4%)` over black | Page chrome, nav, side panel |
| `--surface-2` | `rgb(255 255 255 / 7%)` | Cards, stat cards, inputs |
| `--surface-3` | `rgb(255 255 255 / 11%)` | Popovers, sheets, menus |
| `--line` | `rgb(255 255 255 / 9%)` | Hairlines and dividers |
| `--line-strong` | `rgb(255 255 255 / 16%)` | Input borders, hover borders |
| `--text` | `rgb(255 255 255 / 92%)` | Primary text (not pure white) |
| `--text-2` | `rgb(255 255 255 / 64%)` | Secondary text, checked at 4.5:1 |
| `--text-3` | `#8a8a8a` | Meta only, never body |
| `--mint` | `#30d4f1` | **Three jobs only:** the one primary action per view, the active or selected state, and "yours" (your rank, your post). Never decoration. |
| `--mint-hi` | `#96effe` | Text link hover only |
| `--mint-ink` | `#04161a` | Text and icons on mint fills |
| `--danger` | `#f13030` | Destructive actions and errors |
| `--success` | `#3ddc84` | green = positive movement only (rank up, shown as plain text, 11.8:1 on black). Not for buttons, toasts or decoration. |

Why this palette: AutoHDR's brand is mint on black. Pure black is kept for the photo canvas because photographers judge images on it. Chrome is lifted onto white-alpha surfaces so UI never competes with the photo. Mint stays scarce so it always means "this is the thing."

Decision (Harold): the Post panel may show 4 mint elements once you have liked and rated a post, since both pills are "yours". Mint over 3 elsewhere still means something is decorating.

## Glow, borders and glass

- **No glow at rest. No glow on hover.** Glow appears only as momentary feedback (a like, a vote, a rank-up), and it fades within 600ms.
- **Mint trace border** only on the selected, active or processing item. Never on every card, and never as a hover effect.
- **Glass** (`backdrop-filter: blur(24px) saturate(1.3)`) only where it sits over real content: the sticky bars over the feed, sheets over photos, and the mobile tab bar. Solid `--surface-*` everywhere else. Never on buttons.
- **Shadows** only on floating layers (popovers, sheets), layered ambient plus direct. Cards don't get shadows.

## Type

Editorial serif: Instrument Serif (bundled), titles only; Geist for UI; Geist Mono for numbers.

- **Geist Sans:** all UI.
- **Geist Mono** (tabular-nums): ranks, scores, counts, credits, EXIF, timecodes.
- **Instrument Serif** (`--font-serif: "Instrument Serif", ui-serif, Georgia, serif`): editorial titles only. Page titles such as "What do you want to post?", the #1 name on the Leaderboard, the ad headline, and the Explore heading. Self-hosted from `assets/fonts/` (SIL OFL 1.1, Regular and Italic, `font-display: swap`). No font CDN.
  - Weight 400 only, with `font-synthesis: none`. Never fake a bold.
  - It sets small and light, so titles are 48px on desktop and 36px on phones, with -0.01em tracking and line-height 1.05. The ad headline stays at 64px (44px under 1100px).
- Scale: 12 (meta), 13 (captions), 14 (UI), 16 (body), 20, 28, 44, 64. Serif titles add 36 and 48. No other sizes.
- Weights: 400 and 500. No 600 or 700.
- Sentence case everywhere. No all-caps eyebrow labels. No one-word color accents in headlines.

## Radius and spacing

- Radius by role: pills `999px` (filter chips, tags only), buttons and inputs `10px`, cards and stat cards `14px`, panels and sheets `20px`, media in grids `12px`. Nested radii are concentric (child is less than or equal to parent).
- Spacing scale: 4, 8, 12, 16, 24, 32, 48, 64. Nothing else.
- One level of containment. No cards inside cards.

## Layout

- Content is one centered column group. Side panels sit beside the content they relate to, not pinned to the viewport edge. Max content width 1280px (1440px for media grids). No horizontal gap wider than 64px between content blocks at any width.
- `.iso-page` caps content at 1280px and `.iso-page--wide` at 1440px. Single-column forms sit centered at 640 to 720px.
- A grid row with one card fills the rest of the row with its empty state, instead of leaving a blank row.
- The route audit's layout check enforces this at 1440, 1920 and 2560. Full-bleed media and the feed are exempt.

## Icons

- Lucide at stroke 1.5, 20px in UI and 24px in the tab bar.
- **Banned glyphs:** Sparkles, Wand, Zap and Rocket as "AI" or "magic" signifiers. One exception: the Ask ISO Room field uses a small grey Sparkles icon (Harold's call). Sparkles appears nowhere else: not on Generate buttons, type icons, tabs or the design system page.
- No icon in a tinted rounded square as card decoration. The one exception is the generated tool logo (see Decisions on record), which is a tool's identity, not decoration.
- Icon-only buttons have aria-labels.

## Navigation

- Subpages show a back control top-left that names its destination. Task pages show Exit and confirm before discarding work.
- Top-level pages (Your feed, Explore, Tools, Leaderboard, Your gallery, Upload) have no back control. Subpages (Post, Tool page, Made with, Profile, a gallery result, Design system, lists, results, 404) use a ghost "Back to {destination}" with a 16px arrow, or "Back" when the destination is unknown. It uses history when the previous page was in the app, otherwise the logical parent, never leaving the site. On phones the arrow replaces the logo in the top bar, followed by the page title.
- Panels, sheets and popovers have a visible X and close on Escape; mobile sheets also close on swipe down.

## Motion

- `MotionConfig reducedMotion="user"` at the root.
- Interface easing: ease-out, 150 to 250ms. Springs critically damped (bounce 0). The only overshoot allowed is on user-triggered reactions (like, vote).
- **Exception:** page-level layout transitions (the Explore hero collapse and the chip row settling when a filter is picked) use 350ms on ease-pop. They move large areas of the page, and the slower timing helps people follow where content went. This doesn't apply to buttons, menus or other controls.
- **Exception, the Upload drop zone (signature moment):** this is the brand's signature moment, so it's allowed a 700ms border draw on load, a slow crawling dashed border and a gently floating icon while idle, a pointer-following glow on hover and drag, and a 600ms reveal on drop. This exception applies only to the Upload page drop zone. The shared DropZone on tool pages follows the normal rules.
- **Exception, the Recreate button star field:** the Recreate button may show its subtle twinkling star field at rest. It's the one ambient-particle effect allowed, it marks the viral loop's main action, and it stops under prefers-reduced-motion. No ambient particles anywhere else.
- **Exception, the generating state (bits to house):** while a tool generates, the canvas may show the binary 0/1 animation over the dimmed input photo, with the step text and progress bar underneath. It stops under prefers-reduced-motion (bar and text only). No binary, matrix, scramble or glitch effects anywhere else.
- **Exception, Rate pick reveal, up to 700ms:** on Leaderboard → Rate, picking a shot may run a reveal of up to 700ms: the card presses to 0.97 (120ms), the winner springs to 1.04 toward the seam with a 2px mint trace and a "Winner" stamp that drops in from -8° with a bounce, a burst of tiny mint and white dots fades within 400ms, the loser slides back to 0.94 in 40% grayscale, and the VS badge spins out for the vote bars. A 700ms hold follows (nothing moves), then the pair slides out in 300ms. The two Rate cards alone may also scale to 1.02 on hover with a cursor tilt of up to 4°, the other card dimming to 85%; this does not lift any other card. Under prefers-reduced-motion: no tilt, burst or slides, the winner gets its border and stamp at once, the loser dims, and the next pair crossfades in 200ms.
- **Exception, the spinning tool disc:** the record-style tool disc on the feed action rail and the Made with header may rotate continuously at rest. It's the feed's TikTok-style signature and points to the tool behind the post. Slow linear spin only (about 6s per turn), no glow, and it stops under prefers-reduced-motion. No other element spins at rest.
- Animate transform and opacity only. Never `transition: all`.
- **Banned:** per-section fade-up on scroll, hover scale on cards, count-up numbers on page load, pulsing "Live" dots, ambient particles.
- **Allowed:** motion that answers an action (open, select, like, vote, generate), the before/after split following the pointer, and the video hover preview.
- Numbers animate only when they change because of an action (a rank delta after voting).

## Components

- **Primary button:** mint fill, `--mint-ink` text, hover darkens about 8%, active scale 0.98, no glow.
- **Secondary button:** `--surface-2` fill, an even 1px `--line-strong` border, white text. Flat: no drop shadow, no inset glass shadow, no backdrop blur. Ghost buttons are flat too. Controls that sit on a photo or video use a flat `rgb(0 0 0 / 60%)` fill instead of glass.
- **Text link:** mint, weight 500, underline on hover, `--mint-hi` on hover, trailing chevron for navigation.
- **Tabs:** 2px mint underline only, sliding. No boxes.
- **Popovers:** positioned before paint (Floating UI, hidden until `isPositioned`), opacity and scale in, mint check for the selected item.
- **Focus:** `:focus-visible` only, 2px mint ring at 60% with a 2px offset.
- **Badges:** custom SVG illustrations in `src/iso/badges/`, never Lucide or emoji. Ranks sit on a shield, Craft on a round seal, Community on a hexagon. Duotone on a neutral grey base (`#1f2124`), one 1.5 line at 64px and one soft inner highlight; legible at 32px. Badge tints are their own scale and appear nowhere else: copper `#b9825a` (tier 1), steel `#a8b3bd` (tier 2), mint only for the top tier and Held #1. No metallic gradients, no glow. Locked badges are grey at 40% with a small lock and a progress line. Sizes: 120 (detail), 64 (Achievements grid), 40 (earn toast), 28 (featured row; 24 next to comment names).
- **Editor (`#/edit/<toolId>`), three stages:** "1 Add photos · 2 Generate · 3 Refine" sits centered in the top bar, step numbers in mono, the current step white with the only mint (its 2px underline), finished steps with a check; earlier steps can be revisited and keep the inputs. The top bar holds Exit, the tool name, the step indicator and undo, redo and reset only. Generate and Save never go in the top bar.
  - **1 Add photos:** no rail, panel or Versions. The tool's slots sit large and in order (one slot, a middle exposure plus optional brackets, five numbered slots with order arrows, or a template grid), each a drop zone with Browse and From gallery; filled slots show Replace, Remove and a drag handle. "Tips for this tool" (from `toolTips.js`) sits on the right from 1200px, below the slots under 1200px, and behind a "Tips (4)" disclosure on phones, with a Good input / Avoid pair. Recreate shows one line: "Recreating @handle · Use your own photos".
  - **2 Generate:** the Generate bar is directly under the slots: readiness on the left ("5 of 5 photos added" or "Add 2 more photos" in grey), then credits in mono and the actions, right aligned with the primary "Generate · N credits" last, disabled until the required inputs are in. Cmd+Enter generates. On phones the bar is sticky above the safe area.
  - **3 Refine:** only once v1 exists, the rail, panel and Versions slide in (250ms). Under the canvas: "Describe a change" with quick chips, then the result actions about the result, right aligned with the primary last: Download (ghost), Share, Save to gallery, Post to feed. "Apply changes · N credits" appears in the panel footer when settings differ from the version on screen. Video results get play, scrub and the clip order strip; Adjust can apply to all clips or the clip under the playhead. On phones the result actions are a sticky bar with Share and Save as icons and Post to feed as the primary.
  - **Resets, one per scope, each with a tooltip:** the top bar icon resets the session, a section's Reset resets that section, and "Reset to original" (panel header, Recreate only) restores the source post's settings.
- **Achievements section:** "Achievements · 6 of 16", earned badges first by rarity, locked ones behind "Show locked (10)". 6 tiles per row from 1200px, 4 from 600px, 3 on phones. A badge opens a popover from 600px up and a sheet on phones. Earning one shows a toast with the badge, a single 400ms scale-in and a fading dot burst; reduced motion shows it still.
- Every list and control has designed empty, loading, error and dense states.

## Copy

### Glossary (one word per idea, used the same everywhere)

| Use | Means | Don't use |
|---|---|---|
| **Photographer** | The person who shot and posted the work | shooter, creator (for posts), user |
| **Tool creator** | The person who built a tool | creator alone, author, maker |
| **Tool** | Any of the 4 types: photo model, photo preset, video template, video preset | model (alone), asset, effect |
| **Post** / **Post to feed** | Sharing a result so others see it | publish, share to Discover |
| **Your feed** | The For You and Following scroll | Discover, live feed |
| **Recreate** (verb), **recreations** (count) | Opening a tool with someone's settings to make your own version | remix, reuse, "Recreated" as a label |
| **Points** | What you earn from ratings and recreations. Ranks are based on points | XP, score, votes (as currency) |
| **Leaderboard** | Ranks for This week, This month and All time | board, season, ranks page |
| **Rank** | Your place on a leaderboard, always with its period: "#22 this month" | season rank |
| **Badge** | An earned milestone shown in the Achievements section, with a name, how to earn it and an earned date | accolade |
| **Rising** | A photographer whose first post was in the last 90 days | new creator, newcomer |
| **Weekly challenge** | This week's themed prompt, Monday 12:00 AM to Sunday 11:59 PM CT, up to 3 entries, rating until Monday night, winners Tuesday 9 AM CT | Daily challenge, contest, quest |
| **Credits** | What a tool costs to run, written "5 credits" (short form "5 cr" only on cards) | tokens, coins |
| **Draft** (plural **Drafts**) | A result in your gallery nobody else can see yet. The opposite state is **Posted** | Not posted, not shared, unposted |
| **Rating** | 1 to 5 stars, shown as an average: "4.5 avg rating" | score |

### Tool categories (from the starter kit, its capitalization wins)

Source: `src/shared/models/config/` (model-catalog-tabs, photo-preset-categories, property-tour-categories, video-preset-categories) and `CatalogModelCard.jsx`. Every type starts with its "All …" entry. A tool can sit in more than one category; membership follows the starter's tag mapping. Code: `src/iso/categories.js`.

| Type | Categories (starter tags) |
|---|---|
| Photo models | All Photo Models · AutoHDR Models · Creator Models |
| Photo presets | All Photo Presets · Editorial (Cinematic Grade) · Twilight (Twilight) · Relight (Golden Hour, Natural Light, Twilight) · People · Cars · Weather · Construction · Aesthetics (Moody, Black & White, Coastal) · Trendy (Creative) |
| Video templates | All Video Templates · Basic Homes · Luxury Homes · Cinematic · Trendy Reels · Lifestyle Shots (each with its featuredAssetId) |
| Video presets | All Video Presets · Timelapses (Timelapse, Day to Night) · Basic Movements (Gimbal, Orbit, Slider, Push In, Tracking) · Cinematic Movements (Cinematic, Curve, Parallax, Speed Ramps) · Transitions (Transitions, Seasonal) · Lifestyle Shots (Lifestyle, Actors, Cars) · Trendy Effects (Speed Ramps, Seasonal, Sun Flare, Creative). Featured: clip-lamborghini-arrival-v1 |
| Video preset input modes | Just End Frame · Just Start Frame · Start Frame + End Frame · Reference Photo · Photo to Video · Video to Video (the "You bring" chip) |

Allowed additions that do not overlap a starter category: Explore's "Vacant" chip and Ask's "Vacant staging" and "Better sky" themes.

No "season" anywhere. The Weekly challenge week and "This week" on the Leaderboard are the same Monday to Sunday (CT). Time periods are always This week, This month or All time. Progress bars say what they lead to and in what unit: "420 of 1,000 points to Top 10 badge", never a bare "Season 4 420/1,000".

When a term could confuse a first-time visitor, explain it once in a tooltip or an info popover, not in the label.

### Writing rules

- Buttons are verb plus noun: "Post to this week's leaderboard", "Recreate this edit", "Post to feed". Never "Get started" or "Learn more".
- No buzzwords (unlock, elevate, seamless, supercharge, powerful). No "X. Y." heading pairs. No lists of three. No "Not just X, it's Y". No em or en dashes.
- UI copy never mentions demo, prototype, sample, mock or simulated. Every action behaves like the shipped product.
- Use photographer vocabulary: brackets, window pull, flambient, verticals, blown highlights, MLS-ready.
- Empty states say what will show up and how to fill it.

## Mock data

- Ratings follow a J-shaped spread: tool averages between 3.6 and 4.9, uneven counts (7, 212, 1,043), and some 1-star reviews in histograms.
- Leaderboards and usage are Pareto: a few creators far ahead, then a long tail.
- Timestamps are uneven ("4m", "38m", "2h", "Yesterday", "Dec 14").
- Include outliers: one creator who dropped 14 places, one tool with a 3.2 rating.
- No invented "10K+ users" stats. Show checkable facts ("Reads CR3, NEF, ARW, DNG").

## Review before calling a screen done

1. Screenshot at 390, 1440, 1920 and 2560 (or 50% zoom). Check for dead gaps between content blocks.
2. Count mint per screen. More than 3 instances means something is decorating.
3. Count tells from the AI-tells report. The target is 2 or fewer per screen.
4. Remove one accessory.
5. Ask of every choice: "would any similar app have landed here?" If yes, it's a default. Change it or justify it here.

## Decisions on record

- The feed keeps the TikTok-style vertical action rail. The pill row (PostPills) is for the Post page only.
- The Post panel may show 4 mint elements when you have liked and rated (see Color tokens).
- "Apply changes" in the editor stays full price.
- Prompt chips such as "Remove cars" stay.
- The pinned "your rank" bar on the Leaderboard is removed; your own card or row keeps its mint "yours" style.
- Marcus Reed is pinned at #1 on the Tool creators board in every period, with set points just above @autohdr.
- Phone feed (Harold, Dec 23): each post is a strict vertical stack (media at its own ratio, dots, caption, rail) and never overlaps the next. There's no pinned Recreate bar. Recreate is the first rail button, the only mint-filled one, with its recreation count under it. The rail has no avatar. The caption avatar opens the profile and carries the follow + badge. The tool disc stays at the end of the rail. Desktop is unchanged.
- Phone feed cards: one compact card (This week, Weekly challenge or Rate, in turn) after every 8th post, on its own screen, never drawn over a post.
- Small in→out thumb pairs have no hover split. The larger before/after splits (Post page, Explore tiles, recreation cards, the editor) stay.
- Feed (Harold, Dec 23): one For You / Following tab bar for the whole feed, a solid strip above the scroller. Each post snaps directly under it.
- Feed shows a peek of the next post: 96px on desktop and 64px on phones, dimmed to 50%. Clicking the peek advances. The compact phone card peeks too. The end of the feed shows "You're all caught up · Explore more ›" instead. Reduced motion keeps the peek static.
- Weekly challenge has no separate top-entries strip. The Entries grid defaults to Top rated with #1 to #3 pills, and "Rate entries ›" sits in its header.
- Location meta (pin + place) is one inline row: 16px pin, 4px gap, no wrap, long names truncate. The route audit checks icon and label centers are within 1px.
- Tool cards use branded logos, not in→out thumbs. The Tool page keeps the real in→out examples and inputs. Logos are generated per tool in `src/iso/toolLogos.jsx`: the shape comes from the type (photo model rounded square, photo preset circle, video template 4:3, video preset squircle with a play notch), the motif from the starter category in 1.5px line work, and the initials from the name. The accent is seeded from 8 muted tones used only in logos: slate `#8fa9bf`, sage `#93b59c`, sand `#c4a57e`, clay `#bf9090`, stone `#a9a08f`, olive `#b9ad78`, terracotta `#c2937a` and mauve grey `#b3a1a0`. Each logo has a subtle 2-stop tint on surface-2 and a 1px line ring, with no glow. Sizes are 96 (Tool page), 56 (cards), 40 (rows, Activity), 24 (editor, workflows, Made with) and 18 (chips). Create tool previews the mark and can Shuffle the accent.
- Tool cards have no "Use tool" CTA. The whole card opens the Tool page, and the editor opens from the Tool page's primary "Use tool". Cards show "Created by [avatar] Name" and the numbers in the footer.
- Activity lives only in the popover (desktop) or sheet (phones). There's no Activity page. "See all activity" opens it, and old links land on the feed with it open.
- Feed tabs are centered on the feed column, never re-measured per post. From 600px up, every post's media is centered in the same column (a 3-column stage: empty, media, rail), so tabs and media share one center at every ratio. The center is recomputed only when the column resizes (window, side panel, sidebar), with a 150ms transform. Scrolling never moves the tabs. While Comments or Share is open, ads and cards keep the last post in the panel, so the column width doesn't change on scroll.
- The rail's Recreate is the round mint button (star field) with its recreation count, at every width, so the rail stays 64px and the media keeps its width.
- Feed posts are as tall as their content, never a fixed height. The media gets a height budget (the scroller minus the tab bar, the peek and what sits under the media), and its width follows its own ratio inside that budget. A portrait post and its caption always fit above the next post's peek, and the next post never overlaps a caption. The route audit's feed stack check enforces this.
- Upload (Harold, Dec 23): "Pick a look" is a radio group of tool cards (logo, name, one line, Created by, mono stats), the first suggestion selected with a 1px mint trace and a check. "Browse all tools ›" opens Tools in picker mode (`#/tools/<type>?pick=upload`) and returns with the pick. The generate bar sits under the photo at its width: the look and its credits on the left, then "Replace photo ▾" and the primary "Generate · N credits". Before a photo, "Add photos ▾" is the primary and Generate is a readable disabled grey. Generate opens the editor and generates v1 at once for one-photo tools; others open on Add photos with the photo in slot 01. On phones it's the solid bar above the tab bar, Replace as an icon. Step numbers in "What happens next" are white, not mint.
