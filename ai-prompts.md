# Antirol: AI image prompts

For supporting visuals only. Prompts are in English because image models follow English best.
Site palette, for colour matching: paper `#FAF6F5`, wine `#4A0711`, gold `#F0B54A`, red `#C8102E`.

**Tool:** prefer Adobe Firefly (trained on licensed content, safe for commercial use).
For Midjourney, GPT-image, Imagen or Flux, check their commercial-use terms first.

**Never generate or AI-"enhance" these.** Ask the brand team for the original files instead:

| Asset | Why not AI | Ask for |
|---|---|---|
| Box / packaging | It must match the registered pack exactly; upscalers change small text like "100 mg" | Print dieline (AI/PDF) or a 4K render |
| KPC, CR Sanjiu, mersi logos | Trademarks; AI redraws shapes and Chinese characters | SVG or AI |
| Certificates, patents (deck slide 31) | AI would fabricate document details | Original scans |
| Clinical charts (slides 23, 26–29, 51) | Numbers must stay exact | Use the data; the site will draw the charts in code |
| Molecule structures (slides 15–16) | AI garbles chemistry | Redraw from a chemistry source if needed |

**Keep every image free of** text, logos, packaging, pills with markings, people, hearts, brains or hospital scenes.
On the public page, the registered indication is only "membantu melancarkan sirkulasi darah".
Imagery that hints at curing a disease is a claim too.

---

## 1. Notoginseng root (cut-out), for step 01 "Akar"

- **Placement:** the process section, wine background, floats beside the box
- **Output:** 2048×2048, plain light-grey background (the site removes it to make it transparent)

```
Studio product photograph of a single fresh Panax notoginseng (sanqi) root, Wenshan Yunnan origin:
short thick conical taproot with knobby tubercles on the crown, grey-brown to yellowish skin,
fine rootlets, a little dry soil, slight natural sheen. Isolated, centred, three-quarter view,
soft key light from upper left, gentle rim light, shallow shadow beneath.
Plain seamless light grey background. Hyper-detailed macro texture, 100mm lens, f/8,
photorealistic, botanical accuracy.
```
Negative: `text, label, logo, hands, ginseng with human-like legs, Korean ginseng shape, long thin roots, cartoon, illustration, multiple roots`

## 2. Notoginseng plant, leaves and red berries (cut-outs), optional floating sprites

- **Placement:** small decorative sprites in the about and process sections
- **Output:** 2048×2048, plain light-grey background

```
Botanical studio photograph of a Panax notoginseng plant top: a single upright stem ending in a
whorl of three to four palmately compound leaves, each with five to seven serrated leaflets,
deep green, and a central umbel of glossy bright red berries. Isolated on a plain seamless light
grey background, soft diffused light, crisp edges, photorealistic, scientific botanical accuracy.
```
Negative: `text, logo, flowers of other species, ivy, maple, ginkgo, pot, hands, illustration`

## 3. Yunnan highland field, for the about section or the share-image background

- **Placement:** atmosphere, faded behind the scroll-lit paragraph, or as a social card backdrop
- **Output:** 2400×1350 (16:9)

```
Wide landscape photograph of Panax notoginseng cultivation in the highlands of Wenshan, Yunnan:
rows of plants growing under black shade-net canopies on gently terraced red-earth hills,
misty mountains behind, early morning light, calm and clean. Muted natural colours with deep
wine-red shadows and warm golden highlights. Editorial documentary style, 35mm, f/5.6.
```
Negative: `text, signage, people, tractors, rice paddies, tea plantation, oversaturated, HDR halo`

## 4. Saponin extract (abstract), for step 02 "Saponin"

- **Placement:** gold background step, behind or next to the box
- **Output:** 2048×2048

```
Macro photograph of a single drop of clear golden-amber herbal extract falling into a shallow
pool of the same liquid, crown splash frozen mid-air, tiny suspended bubbles, backlit so the
liquid glows honey-gold. Seamless warm golden background (#F0B54A). Clean, minimal, high-speed
photography, ultra sharp.
```
Negative: `text, glass lab equipment, beaker, test tube, pills, oil spill, dirty, foam`

## 5. Soft capsule macro, for step 03 "Kapsul lunak" or the hero

- **Placement:** optional; the site already draws 3D capsules, so use this only for print or social
- **Output:** 2048×2048

```
Macro product photograph of three translucent amber-gold oval soft gelatin capsules resting on a
seamless pale paper surface (#FAF6F5), glowing from soft backlight, visible liquid inside,
gentle reflections, long soft shadows. Minimal, premium pharmaceutical aesthetic, 100mm macro, f/11.
```
Negative: `text, imprint, logo, blister, bottle, hands, fish oil label, cluttered`

## 6. Share image background (WhatsApp, LinkedIn preview)

- **Placement:** `og:image`. The site code composites the real box render and logos on top, so the AI makes only the backdrop
- **Output:** 1200×630

```
Minimal background for a pharmaceutical product card: soft paper-white (#FAF6F5) field with a
large flowing ribbon of deep red (#C8102E) fading into wine (#4A0711) sweeping from the right
edge, subtle paper grain, gentle studio vignette, generous empty space on the left half for a
product photo. No objects.
```
Negative: `text, logo, product, box, pills, people, hearts, medical symbols`

---

**After generating:** put the files in `reference/ai/` and tell Claude which ones you like.
Backgrounds get removed, images resized and converted to WebP, and they are placed on the page for phones first.
