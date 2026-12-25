# ISO Room flow audit

Walked in headless Chrome at 1440 and 390 on the demo clock (Wed Dec 23, 2026, 12:00 PM CT), as @harold.lens (photographer) and @theo.vance (tool creator, `?as=theo.vance`). Every step was screenshotted before and after the fixes. The screenshots and the walker script were local working files and aren't included in this repo.

## Summary

| Flow | Clicks before | Clicks after | Notes |
|---|---|---|---|
| P1 Discover, Recreate, Post | Blocked at 9 (about 14 with the workaround) | 10 | Post to feed from the editor raised "Leave the editor?" |
| P2 Upload a shoot, post the best | 14 (the photo had to be added again) | 10 (11 to pick a look other than the first) | Upload picks the look and generates: the editor opens on Refine with v1 (Dec 23) |
| P3 Find the right tool for a job | 11 | 11 | Comparing tools still means going back and forth (proposal) |
| P4 Compete and progress | 15 | 15 | Weekly challenge enter + 10 Rate pairs + rank checks |
| P5 Social loop | 11 | 11 | Activity → recreation → follow back → reply → share |
| C1 How are my tools doing | 4 | 4 | |
| C2 Publish a new tool | Not possible | 5 | Built: Create a tool. Entry moved from Upload to the Tools header (Dec 23), still 5 clicks: Tools, Create a tool, Add an example, Add the details, Publish |
| C3 Engage with my tool's users | Not possible to reply to reviews | 3 to a posted reply | |
| C4 Climb the Tool creators board | 2, no next step shown | 2, with next step | |
| C5 Promote my tool | 4 (share only from Made with) | 2 | Share tool on the Tool page |

**Top 5 problems (all fixed)**
1. [HIGH] A tool creator could not publish a tool (C2). There was no flow at all.
2. [HIGH] Posting a result from the editor showed "Leave the editor? Your versions aren't saved." even though Post to feed saves the version first (P1).
3. [HIGH] The photo picked on Upload was dropped before the editor, so "Use this tool" opened empty slots (P2).
4. [MEDIUM] Tool creators could not answer reviews, and the Tool page had no way to share the tool (C3, C5).
5. [MEDIUM] Upload said "Stays in your browser. Nothing is uploaded or sent anywhere.", demo wording that the copy audit missed (P2).

## P1. Discover, Recreate, Post (@harold.lens)

Steps: `P1_01` feed · `P1_02` hold to compare · `P1_03` tool disc → Made with · `P1_04` Recreate · `P1_05` Use your own photos · `P1_06` Use example photos · `P1_07` Generate · `P1_08` refine with the prompt bar · `P1_09` Post to feed · `P1_10` posted (lands in Your feed) · `P1_12` Following · `P1_13` Gallery.

1. [HIGH] Feedback. Post to feed from the editor's result bar triggered the unsaved-work guard, so the photographer saw "Leave the editor?" and could not post without Leave or Save and exit. Fix: posting saves the version and passes the guard. Before `P1_09_before_1440.png`, after `P1_09_after_1440.png`.
2. [LOW] Credit. Tool creator credit shows on the feed disc, the Made with header and the Post page. No change.
3. Works: hold to compare, Made with, Recreate with "Recreating @handle · Use your own photos", one primary per view throughout.

## P2. Upload a shoot, post the best

Steps (Dec 23): `P2_01` Upload · `P2_02` photo dropped · `P2_03` look picked (the first suggestion is preselected, so this click is optional) · `P2_04` Generate under the photo, which opens the editor and generates v1 at once (Stage 3 Refine) · `P2_05` Save to gallery · `P2_06`–`P2_10` Post to feed steps (whole shoot) · `P2_11` live in Your feed · `P2_12` profile. Tools that need more photos (brackets, Five Shot) open on Add photos with the photo in slot 01 and "Add N more photos".

Earlier steps: Upload · photo dropped · suggested tool · Use this tool · Generate · Save to gallery · Post to feed steps · live in Your feed · profile.

0. [HIGH] Dead end (Harold, Dec 23). After a photo was added, Upload had no way to pick a look or generate: the suggestions were links to Tool pages and "Replace photo" was the only primary. Fix: the suggestions are a "Pick a look" radio group (tool card rules, first one selected, arrow keys), "Browse all tools ›" opens Tools in picker mode and returns with the pick, and a generate bar under the photo carries "Replace photo ▾" and the primary "Generate · N credits". "What happens next" checks off live. Follow-up: the bar's left label no longer cuts off the tool name (the cost moves under the name when the bar is tight), the bar wraps to two rows in a narrow photo column instead of overflowing, and Upload stays one column under 1024px so the look cards never squeeze to 150px. Checked from 360 to 1920.

1. [HIGH] Feedback. The Tool page consumed the uploaded photo, so the editor opened with empty slots ("Add 1 more photo") and Generate stayed disabled. Fix: the editor takes the photo. Before `P2_05_before_1440.png`, after `P2_05_after_1440.png`.
2. [MEDIUM] Labels. Upload's note read "Stays in your browser. Nothing is uploaded or sent anywhere." and the shared drop zone said "Stays in your browser." Fix: "Private until you post it. RAW, JPEG, HEIC and DNG up to 200 MB." The copy audit now also bans "your browser", "in the browser" and "sent anywhere".
3. [LOW] Buttons. The Upload primary said only "Upload" and kept saying it after a photo was in. Fix: "Upload a photo", then "Replace photo".
4. [LOW] Mobile. On phones Save to gallery is an icon in the sticky bar (per DESIGN.md). Fine.

## P3. Find the right tool for a job ("I need a twilight")

Steps: `P3_01` Tools · `P3_02` Ask "I need a twilight" · `P3_03` Photo presets · Twilight · `P3_04` tool 1 · `P3_05` Made with examples · `P3_06` back · `P3_07` reviews · `P3_08` back to Twilight · `P3_09` tool 2 · `P3_10` Use this tool · `P3_11` Use example photos · `P3_12` Generate.

1. [MEDIUM] Navigation. Ask matches tools of every type, but the grid only shows the current type, so suggestions such as Pink Silk (a photo preset) were not in the grid. Fix: "Also matches in Photo presets 2, Video templates 1" links under the results.
2. [MEDIUM] Layout. Comparing two or three tools means open, back, open. Proposal (effort L): a compare tray on spec cards.
3. Works: starter categories with counts, back labels ("Back to Photo presets · Twilight"), reviews with distribution, credits on every card and primary.

## P4. Compete and progress (Weekly challenge stays, weekly cadence)

Steps: `P4_01` Leaderboard → Weekly challenge brief (Week of Dec 21 · Day 3 of 7) · `P4_02` Enter from your gallery · `P4_03` entered, #N of 316 so far · `P4_04` Rate · `P4_05` after 10 pairs (+5 credits) · `P4_06` Gallery rank, points, badges · `P4_07` profile.

1. [LOW] Feedback. After entering, the Streak badge earns at 2 weeks and the toast says "You're in. 10 credits added". Counts update on the brief, Gallery and profile. No change.
2. Works: one primary per view, brief explains rules, prizes and timeline, Exit round confirm on Rate.
3. Update, Dec 23: the separate "Top entries so far" strip is gone. The Entries grid opens on Top rated with #1 to #3 pills on the top three tiles, and "Rate entries ›" sits in the grid header. P4 is still 15 clicks.

## P5. Social loop

Steps: `P5_02` Activity (the bell's popover on desktop, its sheet on phones; there's no Activity page since Dec 23) · `P5_03` "@lucas.cole recreated your Barton Creek House" → the recreation · `P5_04` the recreator's profile · `P5_05` Follow · `P5_06` back · `P5_07`–`P5_09` comments, reply · `P5_10`–`P5_11` share, copy link · `P5_12` the shared link signed out.

1. [LOW] Mobile. In the scripted run the Activity sheet looked like it stayed open after a row was clicked. With a real tap it closes, so this was a test artifact. No change.
2. Works: comment deep link scrolls to the comment, signed-out link opens the post with the back control going to Your feed.

## C1. How are my tools doing (@theo.vance)

Steps: `C1_01` Activity popover from the bell, or Gallery's "See all activity" (tool usage items; no separate page since Dec 23) · `C1_02` profile with stat cards · `C1_03` my tools · `C1_04` Tool page · `C1_05` reviews.

1. Works: uses, ratings, recreations and reviews agree between the profile cards, spec cards and the Tool page.

## C2. Publish a new tool

Steps after: `C2_01` Upload (since Dec 23: Tools) · `C2_02` Create a tool · `C2_03` step 1 inputs · `C2_04` step 2 example in and out · `C2_05`–`C2_06` step 3 name, type, starter category, credits, blurb (65 or fewer) with the live spec card · `C2_07` published Tool page · `C2_08` profile tools · `C2_09` in Tools · `C2_10` Activity "You published Hill Country Dusk".

1. [HIGH] Navigation. No way to publish a tool. Fix: Create a tool (the Tools header, a secondary button next to Ask, and your profile's Tools section; it was on Upload until Dec 23), a 3-step form with a live spec-card preview, Cancel with "Discard this tool?". Publishing creates the tool card, Tool page and an Activity item, saved in isoroom.v1. New tools show "New" instead of a rating and "No reviews yet". Before `C2_02_before_1440.png` (no entry), after `C2_06_after_1440.png` and `C2_07_after_1440.png`.

## C3. Engage with my tool's users

1. [MEDIUM] Feedback. The tool creator could not reply to reviews. Fix: "Reply" on each review for the tool creator, one reply per review, shown as "@handle · Tool creator". Before `C3_03_before_1440.png`, after `C3_04_after_1440.png`.
2. [LOW] Buttons. The reply form added a second primary next to "Use this tool". Fix: Post reply is secondary.

## C4. Climb the Tool creators board

1. [MEDIUM] Layout. Your own card did not look like yours and gave no next step. Fix: mint "yours" style on your card and "N points to #k. Each use is 1 point, a recreation 3, and a review 2 times its stars. Share a Tool page to get more uses." Before `C4_03_before_1440.png`, after `C4_03_after_1440.png`.

## C5. Promote my tool

1. [MEDIUM] Navigation. Sharing a tool was only possible from Made with. Fix: "Share tool" on the Tool page copies its link. Before `C5_03_before_1440.png`, after `C5_03_after_1440.png`.
2. Works: attribution on the feed disc, credits and tool chips.

## Prioritized improvements

| ID | Flows | Severity | Fix | Effort | Status |
|---|---|---|---|---|---|
| F1 | C2 | HIGH | Create a tool: 3 steps, live preview, publish to Tools, Tool page, profile, Activity | M | Done |
| F2 | P1 | HIGH | Post to feed from the editor passes the leave guard | S | Done |
| F3 | P2 | HIGH | The uploaded photo carries into the editor | S | Done |
| F4 | P3 | MEDIUM | Ask: "Also matches in" links to the other types | S | Done |
| F5 | C3 | MEDIUM | Tool creator replies to reviews | S | Done |
| F6 | C5 | MEDIUM | Share tool on the Tool page | S | Done |
| F7 | C4 | MEDIUM | Your card: mint "yours" style and next step | S | Done |
| F8 | P2 | MEDIUM | Upload privacy note without demo wording; copy audit extended | S | Done |
| F9 | P2 | LOW | Upload primary "Upload a photo" / "Replace photo" | S | Done |
| F10 | C3 | LOW | One primary while replying | S | Done |
| F11 | P3 | MEDIUM | Compare tray for 2 or 3 tools | L | Proposal |

## Proposals for Harold

- **Compare tray (F11, L).** Pin 2 or 3 spec cards and see inputs, examples, ratings and credits side by side. Today P3 takes 11 clicks, mostly going back and forth.
- **Create a tool, full version (L).** Sliders and prompts that define the look, test runs on your own photos, versioning and a review queue before a tool is public. The light version publishes immediately.

Do-not-reverse list honored: Harold #8 this month, Marcus pinned #1 on Tool creators, spinning disc and Recreate star field, Sparkles only in Ask, 0/1 digits only while generating, Upload drop zone exceptions, Rate battle motion, "34 recreations · View all 34", no Follow in comment rows, solid mint Following, no pinned rank bar, TikTok rail, 4 mint on the Post panel, "Apply changes" full price, "Remove cars", no demo wording, starter category names, Weekly challenge stays (weekly cadence), the ISO Room name and the 5-item nav.

## What already works well

- One primary per view on almost every screen, with the primary last in right-aligned groups.
- Credit at every step: photographer and tool creator on the feed, Post page, Made with and chips.
- The viral loop is short: feed → disc → Made with → Recreate → Post is 10 clicks, and Recreate keeps the source credit.
- Back controls name their destination and restore scroll and filters.
- Tool pages make inputs, outputs and order obvious: numbered slots, example in and out, the starter input mode for video presets.
- Copy audit, byline check, 44px targets and no sideways scroll pass on every route at 1440 and 390.

## Update, Dec 23: drafts and the gallery

- "Not posted" is now **Draft** everywhere: the Gallery tab is "Drafts", shoot cards say "3 drafts", and Publish says "18 drafts".
- Gallery tiles no longer carry Post and Open buttons. Tapping a tile opens its detail view (`#/gallery/<id>`), which has the one primary action, Post to feed, for drafts. It opens Publish at step 3, so P2 still reaches a post in the same number of steps.
- The "results ready to post" callout on Gallery is gone. The Drafts tab and the detail view cover it.

## Update, Dec 23: Activity, tool cards

- Activity lives only in the bell's popover (desktop) or sheet (phones). "See all activity" in Gallery opens it in place, the popover footer is "Mark all read", and old `#/activity` links land on the feed with Activity open. C1 and P5 keep their click counts, since the page step became the popover.
- Tool cards show a generated tool logo, the tool creator ("Created by") and the numbers. The whole card opens the Tool page. The "Use tool" shortcut on cards is gone. From a card, the editor opens through the Tool page's Use tool. The Tool page keeps the real example in and out.
