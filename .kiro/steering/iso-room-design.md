---
inclusion: fileMatch
fileMatchPattern: "src/**/*.{jsx,js,css}"
---

# ISO Room design rules

Follow #[[file:DESIGN.md]] for every value. Don't invent colors, sizes, radii, spacing or easing that aren't in it.

## Never ship these defaults
- Untouched shadcn or Tailwind styling (default radius, border, ring, slate or zinc cards)
- Purple or indigo anything, or gradient text
- Glow at rest or on hover, colored glow under buttons
- Mint trace borders on every card, or as a hover effect
- Hover scale or lift on cards, fade-up on scroll, count-up on load, pulsing dots, ambient particles
- Sparkles, Wand, Zap or Rocket icons as "AI" signifiers, or icons in tinted squares (only exception: the small grey Sparkles in the Ask ISO Room field, per DESIGN.md)
- All-caps eyebrows, title case headings, one-word color accents
- Buzzword copy, "X. Y." headings, lists of three, "Get started", em or en dashes
- Invented round stats, every rating at 4.9 or above, repeated names, identical timestamps
- Only the happy path (every list needs empty, loading and error states)

## Don't swap in the next default
Don't replace a banned default with its usual stand-in: Space Grotesk, Fraunces, Playfair, a cream background, or a teal or green accent swapped in for mint. If a value isn't in DESIGN.md, ask. Instrument Serif is the approved editorial serif (bundled, titles only), per DESIGN.md.

## When you change something
- Say what must stay untouched.
- Screenshot at 390 and 1440 before reporting done.
- Report the mint count and tell count for each screen you touched.
