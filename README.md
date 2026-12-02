# Antirol Soft Capsule — product site

A one-page, mobile-first product site for **Antirol Soft Capsule** (Panax notoginseng saponins, 100 mg per capsule), made by KPC and marketed in Indonesia by mersi.

The page is built around one real-time 3D box that tumbles between sections as you scroll, then opens to show a blister that the orbiting soft capsules fly into. It is in Indonesian and English.

## Features

- **3D product box** in three.js, built from code rather than a model file. The front print comes from the official box render, and the narrow sides are redrawn on canvas to match it.
- **Scroll story:**
  - The box moves between DOM "slots" as you scroll.
  - Two sections pin in place while you scroll through them: the root-to-capsule steps and the box opening.
  - In the opening, the flap opens, the blister slides out, and 12 capsules land in their pockets.
- **Liquid colour wipe** between section themes, drawn by a full-screen GLSL shader.
- **Bilingual (ID/EN).** All copy lives in `content.js`. The language follows `?lang=en`, then the visitor's last choice.
- **Mobile first:**
  - Base styles target phones.
  - Tap targets are at least 44 px.
  - Heights use `svh`, so pinned sections don't jump when the browser bar moves.
  - Canvas resolution is capped on small screens.
- **Fallbacks.** With `prefers-reduced-motion`, the page shows end states with no smooth scroll. Without WebGL, it shows the official packshot.

## Stack

| | |
|---|---|
| Runtime, dev server, bundler | [Bun](https://bun.sh) (HTML entry point, no framework) |
| 3D | [three.js](https://threejs.org) 0.181 |
| Smooth scroll | [Lenis](https://lenis.darkroom.engineering) 1.3 |
| Styling | Plain CSS in `index.html`, mobile first |
| Fonts | Unbounded (display), Plus Jakarta Sans (body), from Google Fonts |

## Getting started

```bash
bun install
bun run dev      # http://localhost:3000, with hot reload
bun run build    # static site in dist/, ready for any static host
```

## Project structure

```
index.html            markup and all CSS (mobile-first, desktop via min-width: 768px)
main.js               page logic: scroll, pinning, language, and the WebGL scene
content.js            every piece of copy, per language (id, en)
assets/               web-ready images: box front, official render, logos, AI imagery, og.jpg
scripts/gen-image.js  generates the AI images in ai-prompts.md through OpenRouter
ai-prompts.md         prompts for supporting imagery, and what must never be AI-generated
```

## Editing copy

Change text in `content.js`. In the HTML, elements point to their text with `data-i18n="hero.lead"` (text) or `data-i18n-label="nav.home"` (aria-label). Lists such as the pack details are built from arrays (`pack.rows`, `safety.rows`). A key missing in one language falls back to Indonesian.

> **Regulatory note.** The public page may only claim the registered indication, *"Membantu melancarkan sirkulasi darah"*. Check product facts against the leaflet and the BPOM registration before publishing.

## Imagery

Supporting photos (root, plant, Yunnan field, extract, capsules, share-image backdrop) were generated with Nano Banana Pro through OpenRouter, from the prompts in `ai-prompts.md`. To make more:

```bash
# needs OPENROUTER_API_KEY in .env
bun scripts/gen-image.js <prompt number> [count] --cap=3
```

`--cap` is a total spending limit in USD, summed across all runs, so the script refuses to go past it. Originals and the cost log are written to `reference/ai/`, which is not committed.

Logos and the box render are official brand assets and are never AI-generated or AI-enhanced.

## Deploying

Live at **https://antirol.vercel.app**. Vercel builds every push to `main`, and `vercel.json` points it at `dist/`.

`dist/` is a plain static site, so any static host works. If the domain changes, update `og:url` and `og:image` in `index.html`, because link previews in WhatsApp and LinkedIn need absolute URLs.

## Credits

Interaction design inspired by the *Zest* showcase by Site in One. Brand names, logos and packaging belong to their owners (KPC / CR Sanjiu, mersi).
