# CLAUDE.md

Guidance for Claude Code in this repo. See README.md for what the site is and how it's built.

## Ground rules

- **This repo is public.** Never commit `.env`, anything under `reference/` (internal decks: trade prices, sales targets, doctors' names), or the old `Antirol Soft Capsule Product Box.png` (its pack text is wrong). Check `git status` before every commit.
- **Pharma copy.** The public page may only claim the registered indication, *"Membantu melancarkan sirkulasi darah"*. Facts come from official material (leaflet, BPOM registration, the pharmacist's deck), never from web search or AI. Report anything new you find to the user before putting it on the page. Stroke and clinical evidence belong only in a healthcare-professional section, and only once the user approves.
- **Brand assets** (logos, box render, box front texture) are never AI-generated or AI-enhanced. Ask the user for originals (SVG, AI, dieline) instead.
- **Mobile first.** Most visitors are doctors and patients on phones:
  - Base CSS targets about 360 px.
  - Desktop goes in `@media (min-width: 768px)`.
  - Tap targets must be at least 44 px, with no horizontal overflow.
  - Check a phone viewport before desktop.
- **Commits** carry no co-author trailer.

## Commands

```bash
bun install
bun run dev      # dev server on :3000
bun run build    # dist/ (also copies assets/og.jpg to dist/og.jpg)
bun scripts/gen-image.js <n> [count] --cap=3   # AI imagery; costs money, so ask the user first and give an estimate
```

There are no tests. Verify changes by building and looking at the page in a browser at 360×780, then at 1440×900.

## Architecture

- **One page, no framework.** `index.html` holds the markup and all CSS. `main.js` holds all behaviour. `content.js` holds all copy.
- **All copy goes through `content.js`.** HTML points to text with `data-i18n` (text) or `data-i18n-label` (aria-label). `data-rows="pack.rows"` builds a `<dl>` from an array. Add every new string to both `id` and `en`.
- **Box placement.** The 3D box follows `[data-slot]` elements. Each frame it reads their `getBoundingClientRect()`, holds still while a slot is centred, and tumbles between slots. A slot inside a `[data-pin]` section holds for that whole pinned range.
- **Pinned sections.** `[data-pin]` sections use CSS `position: sticky`, and `progress(pin)` returns 0..1. The pack section's progress drives the opening sequence through `seg(a, b)` windows in `render()`.
- **Themes.**
  - Each section's `data-bg` (paper, wine, gold, red) picks its theme.
  - The WebGL background paints the liquid wipe. The CSS variables switch at the wipe's midpoint.
  - Theme colours are defined twice, as `THEMES` in `main.js` and in the CSS. Keep both in sync.
- **The canvas is behind the page.** Any DOM image above the canvas covers the box, so keep decorative images out of slot areas.
- **Assets** are imported or referenced from HTML so that Bun bundles them. A file fetched only by a string path will 404 in the build.
