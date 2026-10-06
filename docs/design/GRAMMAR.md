# Discover visual grammar — proposal for owner approval

**Owner approval — 2026-10-06.** The owner approved this grammar and the prototype (commit `2aab709`) as the base for implementation, with three decisions:
1. **Navigation:** option A, text-led. Option B is not built.
2. **Beaches:** all six cards are **equal**. This supersedes §1/§2's rule that Central Sunny Beach leads the Sunny Beach group.
3. **Shoreline rail** (Beaches only), approved from an interactive mockup: beaches in a presentation-only south-to-north order, a sticky original coastline with one dot per visible beach on desktop, a compact horizontal rail on mobile, a short drawing prelude, and relative positions only (never coordinates or distances).

Photographs listed as unfit in §10 (items 1–3) are not rendered; their frames show the existing placeholder.

**Implementation status — 2026-10-06:** implemented in the application (all four views, introduction, view controls A, both detail depths, the shoreline rail). Differences from the prototype, the withheld slot ids and the photograph decisions are recorded in [baseline.md](../baseline.md#discover-approved-design-implementation---2026-10-06).

**Date:** 2026-10-06. **Status (original):** design proposal with a static prototype. Nothing under `src/`, data, translations, media, tokens or packages changed. **Prototype:** open [`discover-prototype/index.html`](discover-prototype/index.html), which links every view and state in BG and EN, both navigation alternatives, three opened details and the [two handoff stills](discover-prototype/handoff.html).

**Inputs.** The rules follow the measured observations in [REFERENCE-STUDY.md](REFERENCE-STUDY.md); the study was not repeated. Son Daven's later sections and a nocturnal Faith section were **not** reliably available and are not used as evidence. Content is a frozen snapshot of the current records and BG/EN copy (`discover-prototype/content.js`, extracted read-only by `_extract.cjs`); images are the existing project files referenced by relative path. The prototype uses the Georgia / system-sans fallback, because no local Cormorant Garamond or Inter files exist (the application loads them from Google Fonts). Final type will set slightly narrower.

## 1. One system, four content modes

The four views share one spine: a navy introduction, a quiet view control, then one **field** per view in the approved palette (navy, cream, sand, gold, mist). Every result uses the same text stack — tracked eyebrow, serif title, short description, gold-underlined action — on a quiet field, never over a busy crop. What changes between views is the **image role**, chosen for a content reason:

| View | Mode | Image role | Why |
| --- | --- | --- | --- |
| Areas | four equal peers | area (peer) image, same width | destinations are equal; first place in the data is not a rank |
| Beaches | one justified group lead, then supporting set | lead + supporting | North and South Sunny Beach are described *relative to "the central strip"*, so Central Sunny Beach anchors that group |
| Places | comparison list grouped by area | list image | records are compared, not ranked; "Simple food pause" is first only by order and is generic stock |
| Night | equal alternatives on navy | supporting (small) | four categories, none justified as lead; all four images are generic stock |

## 2. Roles

Dimensions are CSS px as rendered in the prototype (desktop 1440 × 900, mobile 390 × 844); widths scale with the 1200 px content column.

| Role | Desktop | Mobile | Rules |
| --- | --- | --- | --- |
| **Lead image** | 784 × 523 (2 of 3 columns, 3:2) | full-bleed 390 × 219 (16:9) | Only with a content reason; one per group at most. Must keep ≥ 0.9 source px per physical px at DPR 2. |
| **Area peer image** | 560 wide at its own proportions (560 × 420 / 240 / 315 / 283) | container width 350, own proportions | Never cropped: the Nessebar panorama stays a panorama. Equal width, equal text treatment. |
| **Supporting image** | 368 wide (1 of 3 columns), 3:2; 16:9 when stacked beside a lead | 350 × 197 (16:9) | One shared scale per view; never larger than its lead. |
| **Night supporting** | 276 × 184 (1 of 4 columns, 3:2) | 273 × 182 in a native swipe strip (78 % width, next item visible) | Deliberately modest: generic stock is not enlarged. |
| **List image** | 180 × 120 (3:2) | 112 × 84 | Comparison aid only; the illustrative label becomes a plain 12 px caption below it on mobile. |
| **Icon** | compass 32, arrow 18, close 20 | compass 24 | Line icons in currentColor; never decorative numbering. |
| **Eyebrow** | 12 px, uppercase, +0.14 em | 12 px | Area name or category; gold-700 on cream, gold-500 on navy. Omitted when the group already names it (Sunny Beach alternatives). |
| **Title** | lead 48, area 44, supporting 28, list 27, area detail 48, compact 38 | 36 / 36 / 26 / 23 / 38 / 32 | Serif. One title per result. |
| **Body** | 16 / 1.6; supporting and list 15 | 15 | ≤ 46 ch. Exact existing copy only. |
| **Action** | "Details →" 14 px 600, 1 px gold underline, 44 px target | same | Same treatment in every view; gold-500 underline on navy. |
| **View control** | four equal text tabs, serif 23 + count 12, active = 3 px gold underline, 64 px | 2 × 2, 52 px | Subordinate to results: no hero cards. |
| **Detail** | area: 900 px reading surface; compact: 620 px card | full-width sheet | See §6. |

## 3. Crop and alignment

- Areas: no crop (object-fit contain inside an aspect-ratio box equal to the source). Text column starts at a fixed 64 px gap from the image.
- Lead: a 3:2 window from the 1672 × 941 source, centred (keeps beach, tower block and shoreline). Mobile uses 16:9.
- Supporting: 3:2, or 16:9 inside the lead's stack, centred. 4:3 sources lose 25 % of height; the shallow Elenite source loses 24 % of width — the coast and resort remain readable.
- All text aligns to the image's left edge in its column; actions sit directly under the description, never pinned to a card bottom.
- Labels: "Illustrative photo" as a small navy chip at the top-left of an image; on mobile list images as a caption below.

## 4. Spacing and group boundaries

- Column gap 48 px (Beaches), 32 px (Night set), 64 px between an area image and its text.
- **Within a group**: lead and its alternatives share one grid row; stacked alternatives are 40 px apart.
- **Between groups**: 72 px + 56 px around a hairline rule (Beaches); 30 px + hairline (Places groups); 42 px + hairline (Area rows).
- A single filtered result shares its row with its text (560 px image + text) instead of floating in the field.
- Mobile: 36 px between results, 48 / 40 px around group rules; the Night strip keeps the next item visible.
- No staggered or alternating layouts; no blank interludes without content to organise.

## 5. Colour fields

Approved homepage palette only; no new tokens (the prototype's hex values mirror `tokens.css`). Navy introduction → cream view band → **one field per view**: Areas cream → sand → cream (the approved light progression's first stops), Beaches sand, Places cream, Night navy with cream text, gold eyebrows and gold action underlines. Area and compact details use cream; the Evening detail uses raised navy (`navy-800`) with a cream Plan action.

## 6. Navigation: A versus B — recommendation **A (text-led)**

Compared at 1440 and 390, BG and EN ([1440](discover-prototype/evidence/compare-nav-A-text-vs-B-photo-1440.jpg), [390](discover-prototype/evidence/compare-nav-A-text-vs-B-photo-390.jpg)).

- **A** keeps the four choices equally readable, uses one line on desktop and a compact 2 × 2 on mobile, and leaves the selected result as the visual lead.
- **B** adds 56 × 42 / 44 × 34 px thumbnails. At that size they do not identify their subject; three repeat photographs shown in the results below (intro hero, Nessebar panorama, Elenite), and the Night cue is generic stock. Counts drop below the label on mobile. B is acceptable only if dedicated, subject-specific cue images exist.

## 7. Detail composition

- **Area detail (large reading surface, 900 px):** photograph first, at most its native 2× width (`min(750, source width / 2)`), never stretched or cropped tall; the Nessebar panorama is 750 × 322 above the text. Then title, lead, the facts row (three columns desktop, label/value rows mobile), reading sections, practical note; Close and the Plan action stay fixed.
- **Compact detail (620 px):** 3:2 photograph, credit when present, title, summary, detail text, Plan action. It shares typography and actions with the area detail but is visibly shallower.
- **Evening detail:** the compact structure on raised navy with cream text and a cream Plan action, so it continues the Night field.

## 8. Motion principles (reserved for implementation)

- Keep the existing card-to-detail image handoff and its reduced-motion fallback; add no second system. The prototype shows only two still endpoints and proves nothing about motion.
- Because area images are uncropped and the detail keeps the same proportions, the Nessebar travel is a near-uniform enlargement of an identical crop (560 × 240 → 750 × 322).
- Results may enter with one short, shared entrance; scrolling stays native (including the Night strip); no pinning.

## 9. Photograph check

Measured in the prototype (`evidence/verification.json`, `photos`), Chrome headless. "Source" is the largest published variant; the browser selects a variant per DPR. Density = source px per physical px of the selected variant (≥ 1.0 sharp; 0.9–1.0 acceptable; < 0.9 too soft).

| Asset / slot | Source | 1440: variant DPR1 / DPR2 → displayed | Crop | Density DPR1 / DPR2 | Sharp enough | Suitability |
| --- | --- | --- | --- | --- | --- | --- |
| `coast-day` (area Sunny Beach) | 1200 × 900 | 700 / 1200 → 560 × 420 | none | 1.25 / 1.07 | yes | regional, location unverified |
| `coast-nessebar` (area Nessebar) | 1500 × 643 | 700 / 1500 → 560 × 240 | none | 1.25 / 1.34 | yes | regional; **panorama — cannot grow beyond 750 px wide** |
| `coast-marina` (area Sveti Vlas) | 1300 × 732 | 700 / 1300 → 560 × 315 | none | 1.25 / 1.16 | yes | regional |
| `coast-elenite` (area Elenite) | 1200 × 607 | 640 / 1200 → 560 × 283 | none (DPR1 640 variant is a different 4:3 crop) | 1.70 / 1.07 | yes | regional; variant crop mismatch in the pipeline |
| `hero-desktop` (beach Central, **lead**) | 1672 × 941 | 960 / 1672 → 784 × 523 | 84 % width | 1.03 / **0.90** | acceptable, at its limit | regional; reuses the Discover intro image |
| `coast-day` (beach North) | 1200 × 900 | 700 / 1200 → 368 × 207 | 75 % height | 1.90 / 1.63 | yes | regional; reuses the Sunny Beach area image |
| `coast-beach` (beach South) | 1200 × 900 | 700 / 1200 → 368 × 207 | 75 % height | 1.90 / 1.63 | yes | regional |
| `beach-nessebar-commons` | 1200 × 800 | 600 / 1200 → 368 × 245 | none | 1.63 / 1.63 | yes | actual, CC BY-SA 4.0 (Jeca22) |
| `beach-vlas-commons` | 1200 × 800 | 600 / 1200 → 368 × 245 | none | 1.63 / 1.63 | yes | actual, CC BY-SA 4.0 (A. Romanenko) |
| `coast-elenite` (beach Elenite) | 1200 × 607 | 640 / 1200 → 368 × 245 | 76 % width | 1.74 / 1.24 | yes | regional; reuses the Elenite area image |
| `evening-*` (4 Night records) | 1600 × 1067 | 640 / 640 → 276 × 184 | none | 2.32 / 1.16 | yes | illustrative stock; see §10 |
| Area detail: `coast-nessebar` | 1500 × 643 | 1500 / 1500 → 750 × 322 | none | 2.00 / **1.00** | yes, at its limit | larger needs a higher-resolution original of the same scene; CSS cannot sharpen it |
| Compact: `beach-nessebar-commons` | 1200 × 800 | 1200 / 1200 → 620 × 413 | none | 1.94 / 0.97 | yes | actual |
| Evening detail: `evening-chill-cocktail-bars` | 1600 × 1067 | 640 / 1280 → 620 × 413 | none | 1.03 / 1.03 | yes | **branded (Aperol) — replace** |

At 390 every lead or large role is ≥ 1.0 at DPR 2: the lead is 390 × 219 from the 960 variant (1.23), the area images are 350 wide (1.00–1.71), the supporting images are 350 × 197 (1.00–1.71), the Night strip is 273 × 182 (1.17), and the Nessebar area detail is 312 × 134 (1.12).

## 10. Images that must eventually be replaced

1. **Chill Cocktail Bars** — branded Aperol bottle; must be replaced before publication.
2. **Night Clubs, Late Night Food, Live Music** — generic illustrative stock unrelated to a specific place.
3. **Simple food pause, Nessebar Old Town Pier** — illustrative stock.
4. **Central, North, South and Elenite beaches** — regional, unverified photographs reused from the intro and area images; need photographs of the named stretches. Only Nessebar and Sveti Vlas beach photos are actual and credited.
5. **Places reusing area photographs** (North Beach, Central Sunny Beach, Old Nessebar, Marina Dinevi, Elenite Bay) — duplicates of other views.
6. **Area photographs** — regional, location unverified. A larger Nessebar treatment needs a higher-resolution original of the same scene.

## 11. Self-critique

- **Weakest view: Night.** No record justifies a lead, and all four photographs are generic stock (one branded), so the view relies on the navy field and type for its mood. At an honest, modest scale it reads as tidy but anonymous. It will only become distinctive with real evening photography of the coast; enlarging the current images would amplify the weakness.
- **Areas** is clear and equal but repetitive by design; four identical rows risk monotony on desktop. The differing natural image heights give some rhythm without implying rank.
- **Mobile first screen** is dominated by the introduction and controls; the first result begins near the fold (sooner without the prototype's review bar).
- **Beaches lead** sits exactly at its density limit (0.90 at DPR 2) and is a regional image reused from the intro.
- **Typography** is a fallback; spacing was judged with Georgia and system sans.

## 12. Verification and limits

`node docs/design/discover-prototype/verify.mjs` renders BG/EN at 1440 and 390 (DPR 2, plus a DPR 1 photo pass). It records 296 hygiene checks: all records shown, no horizontal overflow, text ≥ 12 px, controls ≥ 44 px, no clipped text, images loaded, Escape closes each detail, visible 3 px keyboard focus, and dialog focus returns to its trigger. All 296 passed. The **frames are the evidence** (`discover-prototype/evidence/`); the checks prove nothing about application motion or smoothness, URL or history behaviour, focus trapping, browser compatibility or real-device performance. All text sits on flat fields or solid chips, never over a photograph, so contrast follows from the colour pairs used (WCAG ratios): navy on cream 13.94, navy on sand 12.37, gold-700 eyebrow/action on cream 6.26 and on sand 5.55, cream on navy 13.94, gold-500 on navy 6.15, cream on raised navy 10.52, and the illustrative chip (cream on navy) 13.94. No per-pixel audit of rendered frames was run.
