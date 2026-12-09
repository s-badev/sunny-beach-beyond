# Phase 0 baseline — Sunny Beach & Beyond

Latest checkpoint: [Discover Places scale and compact details](#discover-places-scale-and-compact-details--2026-10-07).

## Discover approved design implementation — 2026-10-06

- **Start and approval.** Started clean at `2aab709` on `redesign-phase3`; `docs/design/GRAMMAR.md` and the prototype matched that commit. Recorded in GRAMMAR.md:
  - the owner's approval;
  - navigation A, text-led (B not built);
  - six **equal** beaches, superseding the prototype's lead;
  - the shoreline rail.
- **Changed.**
  - `src/pages/DiscoverPage.tsx`/`.css` rewritten to the grammar.
  - New: `src/components/ui/ShorelineRail.tsx`, `src/components/ui/discoverPresentation.ts` (withheld photographs, south-to-north presentation sort) and `src/motion/shorelinePrelude.ts`.
  - `DiscoverDetailDialog.tsx`/`.css` set to two depths.
  - Rail strings added to `src/i18n/copy.ts` in BG and EN.
  - The obsolete `src/motion/areaChapters.ts` removed.
  - Unchanged: editorial copy, other translations, data and facts, records, media files, manifest, credits, alt text, tokens, dependencies, homepage, Plan, header, footer, back-to-top and routing.
- **The page.**
  - **Introduction:** navy, with text and an underlined search.
  - **View controls (A):** text tabs with counts. Arrows, Home and End move focus. The active view has a gold underline.
  - **Fields:** text area filters, then one field per view, **cream or navy** only.
  - **One anatomy everywhere:** photograph or placeholder, 12 px tracked label, serif title, description, gold-underlined "Details →", always on a flat field. Real lists with headings.
  - **No masks, no decorative numbering** (both verified absent).
  - **Areas:** four equal rows; 560 px photographs at their own proportions (the Nessebar panorama stays a panorama).
  - **Places:** grouped under real area headings, comparison list, no lead.
  - **Night:** an equal set on navy. Desktop has up to four columns, and 1–3 results take that many narrower columns (no empty column). Below 1024 px it's a native swipe strip with the next item visible; items are keyboard-reachable and exposed to assistive technology.
  - **Details:**
    - area: a 900 px reading surface, photograph first at most its native 2× width, then title, lead, facts, reading;
    - beach and place: a 620 px card with a plain bar above the photograph;
    - Night: the same card on raised navy.
  - **Motion:** one reveal (the existing result entrance) and one hover (photograph 1.025, arrow nudge). The large-area and compact photo transitions are kept, measuring the new row geometry.
- **Shoreline rail (Beaches only).**
  - **Order:** presentation-only, south to north: Nessebar, South, Central, North, Sveti Vlas, Elenite. Positions are equal relative steps along an original drawn coastline: no coordinates or distances.
  - **Desktop:** a sticky vertical rail (north at the top), one labelled dot button per visible beach, a gold progress line and a ring marker moving to the active dot. One equal row per beach (480 × 320 photograph beside the text).
  - **Below 1024 px:** a compact sticky horizontal rail (south at the left) above stacked rows, with the active beach named under it.
  - **Active beach:** the row nearest the upper third of the viewport, from the shared rAF reader. React state changes only when the index does.
  - **Dots:** 44 px buttons named by the full beach title, with `aria-current` on the active one, inside a labelled `nav`. The line and marker are `aria-hidden`. Activating a dot scrolls with header clearance and never moves focus.
  - **Prelude (about 1.5 s desktop, 1.1 s compact):** the line draws, the dots appear, the visible rows rise.
    - Plays on view-control entry, an in-app push or a direct load; not on Back/Forward or filter changes.
    - Content never waits; resize or reduced motion cancels it to the final state.
  - **Filters:** a filter crossfades the dots; one result gives one dot; zero results hide the rail and show the empty state.
- **Differences from the prototype, and why.**
  1. Real Cormorant Garamond / Inter set narrower than the prototype's fallback.
  2. The title keeps the homepage's gold accent word, and the three existing example searches stay under the search field (existing functionality).
  3. The "Browse by" label and the "See example days" Plan link stay above the controls (the Plan entry and contextual return).
  4. Cream and navy fields only; the prototype's sand tints were dropped (owner rule).
  5. Beaches are equal rows with the rail, replacing the prototype's lead group (owner decisions).
  6. Withheld photographs show placeholders (below).
  7. The compact card has square edges and a plain bar above the photo instead of pills over it; its photo keeps its natural proportions up to 420 px tall rather than a fixed 3:2, so shallow sources are not enlarged.
  8. Areas and Night switch to their desktop layouts at 1024 px (stacked or strip on tablet); a 560 px photo at 768 px left a sliver of text.
  9. View controls gained arrow/Home/End focus movement.
  10. Search keeps a ruled list with area labels.
- **Withheld slot ids** (GRAMMAR §10, items 1–3; presentation level only, files and manifest untouched): `evening-chill-cocktail-bars`, `evening-night-clubs`, `evening-late-night-food`, `evening-live-music`, `place-central-budget-food-window`, `place-nessebar-old-town-pier`. Their frames, including in the details, show the existing type placeholder at the same size.
- **Photograph decisions** (`currentSrc`, real file width, CSS size, DPR; `discover-approved/verification.json`).
  - **Areas rows**, 560 px wide at 1440:
    - DPR 2: Sunny Beach `coast-day-1200` 560 × 420 (1.07); Nessebar `coast-nessebar-1500` 560 × 240 (1.34); Sveti Vlas `coast-marina-1300` (1.16); Elenite `coast-elenite-1200` (1.07).
    - DPR 1: the 640–700 variants (1.14–1.25).
    - 390: 350 px wide (1.00–2.00).
    - Judged sharp. **Limited** to 560 px; none can bear a full-width row.
  - **Beach rows**, 480 × 320 at 1440, DPR 2:
    - North, South, Nessebar and Sveti Vlas: 1.25.
    - Central `hero-desktop-1672`: 1.47. **Corrected:** the first hint loaded the 960 variant (0.84), because the 3:2 frame crops the 16:9 source by height; `sizes` now asks for 600 px.
    - Elenite `coast-elenite-1200`: **0.95**, visibly a little soft, mostly from the source. It stays at the shared 480 px frame because the six rows must be equal; it is never shown larger. Its 607 px height is why beach rows are 480, not 560.
    - 390: 350 × 233 (1.00–1.71).
  - **Area detail:** at most the native 2× width (Nessebar 750 × 322: 1.00 at DPR 2, 2.00 at DPR 1). Nearest sampling only where that 1:1 mapping holds (≥ 1024 px, 2×).
  - **Compact detail:** natural proportions, ≤ 420 px tall. Beach Elenite 620 × 314 (0.97 DPR 2, 1.03 DPR 1).
  - **Places list photos:** 180 × 120 / 112 × 84 (≥ 1.9).
  - **Night:** all four withheld.
  - Device-pixel crops of Central, Elenite and North at DPR 2 were inspected.
- **Verification** (Chrome headless, production preview).
  - [Focused harness](creative-pass/verify-discover-approved.mjs) **75/75** ([report](creative-pass/discover-approved/verification.json)):
    - **Content and grammar:** BG/EN at 390 and 1440 for all four views. Every record a list item, no masks or numbering, withheld photographs not rendered, text ≥ 12 px, targets ≥ 44 px.
    - **Contrast:** every text/field pair ≥ 4.5:1, lowest **6.15:1** (gold on navy).
    - **Overflow:** `scrollWidth = clientWidth` with `innerWidth` equal to the requested width at 360, 390, 768 and 1440.
    - **View controls:** arrows, Home and End.
    - **Prelude:** plays on view-control entry and direct load; not on filter or Back/Forward; interrupted by resize or live reduced motion it leaves the final state.
    - **Active dot:** follows scroll down and up (desktop and mobile); the ring sits on the active dot.
    - **Dots:** click and keyboard activation scroll below the header with focus kept; one beach gives one dot.
    - **Details:** direct `?detail=`, Escape without a dangling URL, area travel from the new row photo, Back/Forward, focus return. Compact travel both ways (620 px); the withheld Night photograph uses the reveal on the raised-navy card.
  - **Counts:** 0/1/2/3/full for every view at 390 and 1440, **40/40**, using a throwaway `__drop` test parameter built to a scratch folder. The source file was restored byte for byte and nothing of it is committed.
  - **Earlier harnesses:**
    - Area opening **97/97**.
    - Compact continuity **112/112**, with its withheld Evening fixture swapped for Marina Dinevi in a scratch copy.
    - Compact motion **12/16**: the four failures assert the previous presentation (controls over the photo, an illustrative label beside the locality pill). The committed harness files are unchanged.
  - **Recording:** [rail prelude stills and a scroll recording](creative-pass/discover-approved/8-rail-prelude-0-300-650-1000-1500ms-and-recorded-scroll.jpg): 77 headless screencast frames over 3.1 s ([data](creative-pass/discover-approved/rail-recording.json)), showing the ring and gold line following the rows. A headless frame sample, not a device smoothness test.
  - **Frames (8):** `creative-pass/discover-approved/1…7-*-before-prototype-after.jpg` (before is the app at `82ec991`).
  - Build, lint and `git diff --check` exit 0.
- **Not verified.** Physical devices and real-time smoothness, Safari/Firefox (sticky rail, `color-mix`, scroll-snap), screen-reader speech and zoom. Contrast was computed from flat text/field pairs; text never sits on a photograph, and no illustrative chip is rendered now. Media provenance and rights remain unresolved. No push or deployment.

## Discover Beaches, Places, Evening and compact details — 2026-10-06

- **Start and scope.** Started clean at `bdb1d7b` on `redesign-phase3` (no unstaged ROADMAP edit).
  - Changed: `DiscoverPage.tsx`/`.css` (the three views); `DiscoverDetailDialog.tsx`/`.css` (compact details); `compactDetailMotion.ts`.
  - New `src/motion/softEdge.ts`: the soft-edge mask carry, moved out of `areaDetailOpening.ts` so both photo travels share it. Areas behaviour is identical.
  - Unchanged: Areas and its large details, copy, translations, records, images/srcSet/alt, credits, labels, routes/URLs, search/filters, tokens, homepage, Plan, header, footer and media.
- **Before (inspected).**
  - Beaches: a framed lead, then five cramped photo-and-text cards on white panels; the odd last one stretched across a row.
  - Places: seven identical ruled rows.
  - Evening: lead plus a thumbnail list. On mobile the illustrative label wrapped to two lines and covered a third of each small photo.
  - Compact details: the same cream card in every view, including over the navy Evening scene.
  - Captures: `creative-pass/discover-views/before-*`; [inventory](creative-pass/discover-views/before-inventory.json).
- **Shared rules** (taken from the homepage and Areas):
  - **Type:** large Cormorant names with tight leading; Inter summaries at 1rem/1.55; 12 px bold, tracked eyebrows.
  - **Photos:** natural proportions or a modest crop, at no more than 1/1.8 of pixel width (about 0.9 source px per physical px at DPR 2), dissolving into the light through eased soft-edge masks instead of panels.
  - **Light:** one light of the day per view, blended rather than banded. Beaches is sand to sea, Places noon cream, Evening night. These lights are scoped `color-mix` tokens: `--light-sand`, `--light-sea`, `--light-night-raised`.
  - **Spacing:** generous gaps between groups; text never pressed against a photo; hairline rules only where scanning needs them.
  - **Action:** the whole item is the button; "Details →" in bold with a 2 px gold underline; hover enlarges the photo slightly and nudges the arrow.
  - **Motion:** one language. The 180 ms category bar; the existing short entrance for visible results; compact photo travel that now carries soft edges both ways. No new animation system and no scroll-driven state.
- **Beaches: sand to sea.**
  - The lead beach sits on sand. Desktop: the photo spans 8 of 12 columns, dissolving right and down; the name runs onto that edge. Mobile: full-bleed with a soft foot.
  - The other five follow on a full-width band that blends from sand to `--light-sea`: the visible handover. Desktop and tablet show a two-sided path, each beach half a step below the last (explicit grid rows). Mobile alternates 84% offsets.
  - An odd count ends the path; it never leaves a half-empty row.
  - Each photo keeps its own proportions, because a common 3:2 crop would enlarge Elenite's 1200×607 to 0.78. On the lead, the eyebrow overlapping the photo uses soft navy, since gold on sand fell to 4.2–4.3:1.
- **Places: an editorial list.**
  - Records sit under numbered area headings (01–04 plus the area name, both existing strings) in the existing order. Desktop headings hang in a sticky left rail. The heading is decorative; each result keeps its own visually hidden area label.
  - The first place of each area leads: a 400×300 photo with a soft foot and a 2.4–3 rem name. The rest are compact rows for comparison: a 220 px photo with name, note and action in columns; on mobile, a 156 px photo beside the text.
  - Search keeps a ruled index with visible area labels; its 0, 1 and many states work. Nothing was invented: no coordinates, categories or facts.
- **Evening: one night scene.**
  - The lead stands in a soft pool of light. Its photo (737×491 desktop) dissolves into navy, with the name on its edge.
  - The other evenings follow as a programme on a fine gold line with a mark at each item. Desktop is a three-up row. Mobile is a native horizontal scroll strip with a visible peek (VISION E12); no scroll hijacking, and lazy images load as they are swiped in.
  - Two records put the second at the end of the programme, under the lead's text; one record is just the lead; zero shows the existing empty state.
  - The field runs into the navy footer.
- **Illustrative labels everywhere** are now a small translucent navy chip with 12 px cream text at the top left, never a band. The harness checks that no label is truncated. Mobile Places thumbnails grew from 112 to 156 px so the BG label fits on one line.
- **Compact details.** One component and interaction model. The dialog takes `data-view-light` from the view and its light: sand, noon cream, or a raised night navy with cream text and a cream Plan action. The photo has a soft foot into the panel.
  - The opening surface now fades from a translucent version of the panel's own colour. Previously it always started from cream, which flashed on Evening.
  - Card → detail and detail → card travel carry both soft edges (`carryEdges`).
  - Unchanged: modal semantics, focus trap and return, Escape, backdrop safeguards, scroll lock, `?detail=`, direct URLs, Back/Forward and reduced motion.
- **Photograph sizes at DPR 2** ([inventory](creative-pass/discover-views/after-inventory.json)). Photos made substantially larger are all at 0.99–1.22 source px per physical px:
  - Beaches: lead 845×476 (1672w, 0.99); others 582 wide (1200w, 1.03).
  - Places: area leads 400×300 (1.01–1.42).
  - Evening: lead 737×491 (1600w, 1.09); programme 395×263 (960w, 1.22).
  - The focused harness also checks ≥ 0.9 for every photo at 390 and 1440.
  - Limit: Elenite (1200×607) and the Nessebar panorama (1500×643) cannot be shown larger or taller than this. The beach and place sources would not support a full-width treatment either.
- **Verification** (Chrome headless, production preview):
  - [Focused harness](creative-pass/verify-discover-views.mjs), [report](creative-pass/discover-views/verification.json): **168/168**. Coverage:
    - BG/EN at 390 and 1440, with EN 768 / BG 1920 spots, for all three views and one compact detail per view.
    - Layout and access: `scrollWidth = clientWidth`; text ≥12 px; targets ≥44 px; 3 px focus rings on results and every dialog stop; whole labels.
    - Contrast against rendered pixels, with fixed chrome excluded and rounded controls sampled inside their curve. Lowest **4.98:1** (gold eyebrows on the sea band).
    - Densities; filter and search layouts (night 0/1/2/4, beaches 1/3, places 2, search 0/1/many); rapid view changes.
    - Compact travel both ways with carried edges, at 1440 and 390. Back/Forward, Escape focus/scroll/URL restore, direct URL, reduced motion, and missing images (blocked → placeholder on card and detail, local reveal, no flight).
  - Fixes found by the harness: the lead-beach eyebrow contrast; the BG label truncating on 144 px thumbnails; a right-column width bug.
  - Earlier harnesses: area opening **97/97**; compact continuity **112/112**; compact motion **109/110** (the pre-existing "direct URL uses local reveal"); [Areas](creative-pass/discover-views/areas-regression-verification.json) **166/166**. Settled Areas captures before/after are pixel-identical (mean difference 0.000).
- **Evidence.**
  - Before | after sheets: `creative-pass/discover-views/compare-view-{beaches,places,night}-{en-1440,bg-390}.jpg` and `compare-detail-{beach-central,place-nessebar,night-clubs}-*.jpg`.
  - Evening detail opening/closing paused at fixed times: [1440](creative-pass/discover-views/frames-evening-detail-1440-open-0-120-250-400-580-close-80-200ms.jpg), [390](creative-pass/discover-views/frames-evening-detail-390-open-0-120-250-400-580-close-80-200ms.jpg).
  - A [screencast](creative-pass/discover-views/frames-evening-detail-1440-recorded.jpg) reviewed as a frame sequence.
- **Limits.**
  - During the first ~100 ms of opening the page still shows faintly through the arriving panel. This timing predates this change and is no longer a colour jump.
  - Smoothness is judged from headless frames, not physical devices. Safari/Firefox (`mask-composite`, `color-mix`, horizontal strip), screen readers and zoom are untested.
  - Media provenance and rights remain unresolved.
  - Build, lint and `git diff --check` exit 0. No push or deployment.

## Discover Areas finishing pass — 2026-10-06

- **Start and scope.** Started clean at `dedf6dc` on `redesign-phase3`. Edited only `DiscoverPage.css` (Areas rules), `DiscoverDetailDialog.tsx`/`.css` (area detail) and the obsolete assertion in `creative-pass/verify-area-opening.mjs`. The four-chapter design, colour progression, scrolling, entrance and opening/closing motion, URL/history, focus and reduced motion are unchanged. Copy, data, images, manifest, tokens and other views are also unchanged.
- **Method.** [Focused harness](creative-pass/verify-areas-finish.mjs) on settled (reduced-motion) production-preview frames at DPR 2: BG/EN 390 and 1440, EN 768, BG 1920. Data: [before](creative-pass/discover-areas-finish/before.json) / [after](creative-pass/discover-areas-finish/after.json). Per photograph it records rendered bounds, currentSrc, the file's own dimensions, crop and source px per physical px. Per chapter photo side it records what bounds that side and the **edge jump**: the mean RGB difference between pixels 3 CSS px inside and outside the boundary, with the chapter text hidden. Soft sides measure about 1–12; a hard cut measures about 45–233.
- **1. Nessebar detail: a corrected rendering defect, plus a source limit.**
  - Selection was correct: Chrome chose the largest variant, `coast-nessebar-1500` (1500×643), at DPR 2. No transform, filter, opacity or will-change layer sat on the settled image.
  - Two real causes of softness:
    - The 805×345 frame (the 1/1.8 cap) enlarged the panorama by a non-integer 1.07× at DPR 2.
    - Even at an exact 1:1 mapping, Chrome's default filtering still resampled the settled image.
  - Diagnostic on the rendered photograph: Laplacian variance (fine-detail energy) over the unmasked upper-right scene region, against the same region of the source file (385).
    - As rendered: 171.5 (45%).
    - With the mask removed: unchanged, so the mask is not the cause.
    - With nearest sampling: 378 (98%).
  - Fix:
    - The desktop detail now shows the whole panorama at its native 2x width, **750×321.5** CSS px, starting on whole device pixels (x = 575 at 1440, 815 at 1920), with matching `sizes`.
    - Where that mapping is exactly 1:1 (DPR 2, at least 1300 px wide and 680 px tall), the image uses `image-rendering: pixelated`. At that scale, nearest sampling reproduces the file's own pixels: no detail is added and nothing is sharpened. At 1280 px, at DPR 1 and on mobile the default filtering stays (verified `auto`), so nothing aliases.
  - Result ([metrics](creative-pass/discover-areas-finish/nessebar-sharpness.json)): **0.93 → 1.00** source px per physical px; rendered fine detail **43.5% → 98.2%** of the source. Evidence: [settled DPR 2 frame](creative-pass/discover-areas-finish/after-nessebar-detail-en-1440-dpr2.jpg) and a [device-pixel crop comparison](creative-pass/discover-areas-finish/compare-nessebar-detail-dpr2-detail-crop.png). In the comparison the before crop is rescaled 1610→1500 for alignment; the metric uses unscaled captures.
  - **Limit:** this is now the 1500 px file at full fidelity. Any remaining softness belongs to the source and its WebP derivative. A larger or crisper Nessebar needs a higher-resolution original of the same scene; CSS cannot add detail. Mobile (390×219, 16:9 crop, 1.47) and 768 (753×323, 0.996) are unchanged.
- **2. Sveti Vlas edge: a corrected defect.**
  - Cause: the raw **image box**. The masks covered only top and left (desktop) or left and bottom (tablet, mobile). The wrapper clip-path rests on the box when settled and was not the cause, and neither was the chapter boundary.
  - Edge jumps before: desktop right 233 and bottom 195; tablet right 231 and top 45; mobile top 47.
  - Desktop: short 22% right and bottom ramps join the existing top and left fades. All sides now measure **≤ 6.1** at 1440 and 1920. The marina, quay and town stay fully readable, and the foot dissolves into the sunset before the dusk handover.
  - Tablet: the photo now genuinely bleeds off the right viewport edge, as on mobile, and gains a short top ramp. Left 1.6, top 4.3, bottom 2.2.
  - Mobile: still bleeds right, with a short top ramp. Top 47 → **4.4**.
  - Size and density are unchanged: 722×407 / 0.90 desktop, 692×389 / 0.94 tablet, 323×182 / 1.08 mobile.
  - Comparisons: [EN 1440](creative-pass/discover-areas-finish/compare-sveti-vlas-en-1440.jpg), [EN 768](creative-pass/discover-areas-finish/compare-sveti-vlas-en-768.jpg), [BG 390](creative-pass/discover-areas-finish/compare-sveti-vlas-bg-390.jpg), [BG 1920](creative-pass/discover-areas-finish/compare-sveti-vlas-bg-1920.jpg). Handover frames are `before-/after-handover-vlas-elenite-*.jpg`.
- **3. Elenite presence: composition, no enlargement.**
  - The photo stays at its cap, 667×337 (0.90 at DPR 2); 390×197 (1.54) on mobile. Enlarging it would have dropped below 0.9.
  - Desktop:
    - The four-sided ramps were 22–34% and left only **56%×40%** (22% of the area) at full strength; they now leave **74%×64%** (47%).
    - The photo dissolves into a local pool of lighter twilight (a radial `color-mix` of sea-mist and the twilight field, no token) that spans the chapter behind name, photo and caption.
    - The introduction and action now sit on the photo's foot as one caption line across its width, rather than floating centred below it.
    - The name still stands on the crown. The layout remains centred and distinct from the other three chapters.
  - Tablet: its previously hard sides (left 48, right 136) get short ramps (now 1.4 / 1.9).
  - Mobile: a short top ramp, so more of the scene shows out of the dusk.
  - The twilight-to-navy handover is unchanged.
  - Comparisons: [EN 1440](creative-pass/discover-areas-finish/compare-elenite-en-1440.jpg), [EN 768](creative-pass/discover-areas-finish/compare-elenite-en-768.jpg), [BG 390](creative-pass/discover-areas-finish/compare-elenite-bg-390.jpg), [BG 1920](creative-pass/discover-areas-finish/compare-elenite-bg-1920.jpg).
- **Verification** (final build):
  - The [Areas harness](creative-pass/verify-discover-areas.mjs) is **166/166** ([report](creative-pass/discover-areas-finish/regression-verification.json)). It covers BG/EN 390/1440 with 768/1920 spots: overflow, text ≥12 px, targets, focus, all four details, travel with carried edges, Back/Forward/Escape, rapid reopen, direct URL, refresh, backdrop, missing image, offscreen source, reduced motion, live reduced motion and the other views.
  - Contrast: the lowest per-pixel minimum is 5.26 → **5.20:1** (Elenite title on the lighter glow). Elenite summary 7.40 → 6.53, action 8.72 → 7.70; Sveti Vlas and Nessebar text are unchanged.
  - Area-opening harness: the old assertion gave **91/97** at `dedf6dc` and **93/97** on this build ([report](creative-pass/discover-areas-finish/area-opening-old-assertion-verification.json)). It failed only Sveti Vlas and Elenite, which travel without changing size; Nessebar now changes size (833 → 750). The assertion was replaced with: the flight starts at the source; mid-travel it has moved more than 5 px and lies between source and destination; it hands off exactly (< 1 px). Result: **97/97** ([report](creative-pass/discover-areas-finish/area-opening-updated-verification.json)). No other check changed.
  - Compact continuity 112/112. Compact motion 109/110, with the pre-existing "direct URL uses local reveal" failure.
  - `npm.cmd run build`, `npm.cmd run lint` and `git diff --check` exited **0**.
  - Not verified: physical 2x displays, Safari/Firefox (`image-rendering`, `mask-composite`, `color-mix`), screen readers, zoom, and real-time smoothness beyond headless frames. No push or deployment.

## Discover Areas chapters and area details — 2026-10-06

- **Start and scope.** Started clean at `20448e1` on `redesign-phase3` (no unstaged ROADMAP edit present). Changed: the Areas presentation in `DiscoverPage.tsx`/`.css`; the large area detail in `DiscoverDetailDialog.tsx`/`.css`; the area photo travel in `src/motion/areaDetailOpening.ts`; and one new helper, `src/motion/areaChapters.ts`. Unchanged: copy, translations, facts, area records, image files/srcSet/alt, URLs, search/filters, the other Discover views, compact details, Plan, homepage, header, footer, routes, tokens, dependencies and the media pipeline. The harness helper `creative-pass/browser.mjs` gained a backward-compatible CDP event hook (`on`) so frames could be recorded.
- **Before: what the Nessebar detail actually did.** The detail placed every area photograph in a 521×687 CSS px portrait column, using `object-fit: cover`. For the 1500×643 Nessebar source this is **not a geometric stretch**: horizontal and vertical scale were identical (sx = sy). It was a **heavy crop and enlargement**. Only **32%** of the panorama's width was visible, enlarged to **0.47 source px per physical px** at DPR 2. At DPR 1 it was **0.44**, because `sizes="620px"` made Chrome pick the 700w variant. Sunny Beach, Sveti Vlas and Elenite measured 0.66, 0.53 and 0.44 at DPR 2. In the Areas view itself, the four photographs were already within their limits (0.90–1.33 at DPR 2), but they read as four repeated hard-edged rows on one cream field. Method: [measurement script](creative-pass/measure-discover-areas.mjs). File sizes were probed separately because `naturalWidth` is density-corrected for srcset images. Data: [before](creative-pass/discover-areas/measure-before.json) / [after](creative-pass/discover-areas/measure-after.json).
- **Areas: one day of light.** The four chapters keep their order, copy and actions. Each chapter re-maps the field to scoped `color-mix` blends of existing tokens, with no new tokens: Sunny Beach morning cream/sea-mist, Nessebar warm noon, Sveti Vlas terracotta sunset, Elenite muted twilight (cream text), which then meets the navy footer. Each chapter's light fills the width and blends from the previous light across its own content-free top padding; the dusk before Elenite is longest (240 px desktop). Photographs dissolve into the light through eased CSS masks; there is no hard rectangle repeated four times.
  - Desktop compositions (12-column field):
    - Sunny Beach: photo right; a 7rem name low on the left, running onto the left/bottom fade; timed entrance.
    - Nessebar: an uncropped 833×357 panorama upper left; the text answers diagonally lower right.
    - Sveti Vlas: name high on the left; photo lower right, dissolving up into the sunset.
    - Elenite: centred, with the name over the photo's soft crown and soft sides.
  - Mobile has its own sequence of short chapters (587/530/475–501/588 px at 390). Sunny Beach is full-bleed with the name on its fading foot. Nessebar puts its name first, then a 16:9 panorama keeping 76% of the width and the whole peninsula. Sveti Vlas steps in from the right edge. Elenite rises out of twilight. Tablet (768) uses the stacked flow with each photo at its cap.
  - Each chapter has a decorative, `aria-hidden` chapter number (01–04).
- **Photograph sizes.** Every chapter and desktop detail photograph is capped at 1/1.8 of its pixel width, or less. At DPR 2: chapters **0.90** source px per physical px (Nessebar 833×357, whole width); desktop details **0.90 / 0.93 / 0.90 / 0.90** (Sunny Beach 667×400 at a 5:3 crop; Nessebar 805×345 whole width; Sveti Vlas 722×407; Elenite 667×337); mobile details **1.47–1.67**. `sizes` now matches these frames, so DPR 1 desktop picks the 1200–1500w variants (1.8 source px per physical px). Scale is used for typography and colour fields instead of enlarging pixels.
- **Motion.**
  - Handover: `trackAreaChapters` uses the shared rAF scroll reader to write one `--arrive` (0 → 1) per later chapter as its top moves from the viewport foot to 40% from the top. CSS turns that into the photograph opening (clip and 40 px rise) and the name and number rising. There is no pinning and no React state. During a scroll, the only DOM mutations on the results were inline `style` writes.
  - First chapter: a CSS entrance that ends by 900–940 ms.
  - Ownership: the old per-card WAAPI entrance is skipped for Areas, so each element has one motion owner.
  - Reduced motion: the helper detaches and the entrance is disabled. Chapters show settled at once, including when the setting changes live mid-handover.
- **Large area details: entering the destination.** The panel, bar and footer take the chapter's light. Desktop (≥1024 × ≥680) is one scrolling destination page:
  - the photograph flush top right at its own proportions and cap, dissolving left and down;
  - the large title on that soft edge, with the lead beside the sourced-facts band;
  - then the reading, with section heads hung in a margin column, a history rule, and the practical note as a tinted panel.
  Close and Plan stay fixed and visible. Mobile puts the photograph first, then normal reading flow, with facts as value/label rows. Copy, links, sources, modal semantics, focus trap and return, Escape, backdrop safeguards and scroll lock are unchanged.
  - The existing opening travel is kept. The flight now carries both mask sets (chapter edge and detail edge, intersected) and animates `mask-size` from the chapter's settled edge to the detail's. `--edge-out` is the smallest size that pushes a 38% ramp out of the frame (162%), so the edge dissolves evenly across the 600 ms travel, with no hard frame at either end.
  - The panel surface now turns opaque in 180 ms instead of 300 ms. This shortens a pre-existing ~100–150 ms phase where page text showed through the arriving panel.
  - The title entrance (360 ms) is unchanged, and there is no typewriter effect. Sveti Vlas's existing 1.2 s count-up on its three numeric facts (with screen-reader values) is unchanged.
  - Area closing is still the existing 160 ms fade; there was no closing travel to keep.
- **Verification** (Chrome headless, production preview, no throttling).
  - [Focused harness](creative-pass/verify-discover-areas.mjs), [report](creative-pass/discover-areas/verification.json): **166/166**. Coverage:
    - BG/EN at 390 and 1440 with EN 768 / BG 1920 spots, all four chapters and all four details.
    - `scrollWidth = clientWidth` everywhere, and detail content without horizontal overflow.
    - Text ≥12 px; detail targets ≥44 px; 3 px solid focus rings on chapters and every dialog stop; Close/Plan visible.
    - Contrast: the lowest per-pixel minimum against rendered pixels, text hidden, was **5.26:1** (Sunny Beach number, 1440). Chapter titles ≥5.64, detail titles ≥5.72.
    - Nessebar at DPR 2; scroll handover monotonic and settled by 40%; live reduced motion; first-chapter timing.
    - Behaviour: travel with carried edges for all four; Back/Forward/Escape focus return; rapid reopen; direct URL; refresh; backdrop click with scroll restore; missing image (blocked URL → placeholder, local reveal, no flight); partly offscreen source; reduced-motion detail.
    - Unchanged elsewhere: search, area filter, Beaches/Places/Evening and the compact detail.
  - Fixes found by the harness, made before the final run:
    - the chapter number overlapped the photo foot at 390 (3.89:1);
    - the 768 Nessebar title overlapped the photo's hard top (2.42:1);
    - the Elenite desktop title sat on the photo crown (4.29–4.46:1);
    - the original 400% `--edge-out` dissolved edges in the first and last ~60 ms only.
  - Earlier harnesses rerun on the final build:
    - [Area opening](creative-pass/verify-area-opening.mjs): **91/97**. All six failures are one sub-clause, "photo size changes mid-travel" (> 5 px). Sveti Vlas and Elenite now travel at exactly the same honest size (722×407, 667×337), and Nessebar goes 833×357 → 805×345. In every case the start matches the source and the final handoff is exact (< 1 px). This is the intended result of capping detail photos, not a regression.
    - Compact continuity **112/112**.
    - Compact motion **109/110**: "direct URL uses local reveal" is the pre-existing failure recorded earlier on the unchanged build.
- **Inspected images** in `creative-pass/discover-areas/`:
  - Complete sequence before/after: [EN 1440 before](creative-pass/discover-areas/before-sequence-en-1440.jpg) / [after](creative-pass/discover-areas/after-sequence-en-1440.jpg), [BG 390 before](creative-pass/discover-areas/before-sequence-bg-390.jpg) / [after](creative-pass/discover-areas/after-sequence-bg-390.jpg). Static sheets show the settled (reduced-motion) state.
  - Arrival/settled scroll frames: `after-handovers-*.jpg`.
  - Details: [Nessebar 1440 before](creative-pass/discover-areas/before-detail-nessebar-en-1440.jpg) / [after](creative-pass/discover-areas/after-detail-nessebar-en-1440.jpg), plus 390 and the other three areas.
  - Nessebar crop at device pixels: [1440 DPR 2](creative-pass/discover-areas/nessebar-crop-detail-dpr2-1440.jpg), [390 DPR 2](creative-pass/discover-areas/nessebar-crop-detail-dpr2-390.jpg).
  - Opening paused at [0/150/300/450/600/700 ms](creative-pass/discover-areas/opening-nessebar-en-1440-0-150-300-450-600-700ms.jpg).
  - Spots at 768, 1920 and BG details: `spot-*.jpg`.
- **Motion review.** Screencast recordings (about 57 frames/s headless) of the [opening](creative-pass/discover-areas/opening-nessebar-en-1440-recorded.jpg) and of [wheel scrolling through the handovers](creative-pass/discover-areas/scroll-handover-en-1440-recorded.jpg) were reviewed as frame sequences. The scroll recording shows the restored keyboard focus ring on Nessebar from the previous Escape test. This is headless frame evidence, not smoothness on physical hardware.
- **Limits.** The Nessebar source stays **1500×643**. Uncropped at 805–833 CSS px it is near native (0.90–0.93 source px per physical px at DPR 2), and the crop looked acceptably detailed when inspected at device pixels. Even so, it cannot be shown larger or taller without visible softening. A larger or taller Nessebar treatment needs a higher-resolution source of the same scene; CSS has not made it sharper. At DPR 1 on mobile, Elenite's 640w variant is a 4:3 crop that differs from its 1200×607 large variant (pre-existing asset). Final `npm.cmd run build`, `npm.cmd run lint` and `git diff --check` exited **0**. Unmeasured: physical devices, Safari/Firefox (`mask-composite` and `color-mix` support), screen-reader speech, 200% zoom and field performance. Media provenance and rights remain unresolved. No push or deployment.

## Discover desktop photo reach — 2026-10-06

- Started clean at `822da63817b3e126128a5df3471c5570c3b0b47a` on `redesign-phase3`. Changed only the desktop `min-width: 1024px` Discover intro CSS: the right-edge `<img>` field grows from `min(600px, 44vw)` to `min(820px, 48vw)`, with an earlier navy-to-photo fade and a stronger navy scrim at the text edge. There is no markup, source/srcSet, copy, mobile/tablet, height, navigation or data change. The solid navy site header remains separate.
- **Photographic reach:** The [DPR 2 preview harness](creative-pass/verify-discover-intro-reach.mjs) samples the rendered background with foreground text hidden. “Reach” is the first x-coordinate at the intro's 55% height where three adjacent samples differ from the solid navy by more than 18 RGB units; this locates the fade, while the screenshots determine whether city and coastline detail is recognisable. At 1440 px, BG moved **882 → 804 px** and EN **870 → 774 px**. At 1920 px, BG moved **1352 → 1122 px** and EN **1342 → 1122 px**. The heading box ends at x=784.5 (1440) and x=1024.5 (1920); the new fade reaches near it without a visible rectangle or vertical seam. Intro and view-control positions were identical before/after at all measured widths; the selected result still begins within the first screen.
- **Image quality and accessibility:** Chrome selected the existing `hero-desktop-1672-Ga_X95RI.webp` (1672×941) at DPR 2 for 1440 and 1920 px. Effective source pixels per physical pixel stayed **1.14 BG / 1.21 EN at 1440**; at 1920 it changed from **1.11 BG / 1.18 EN** to **1.02**. The coast and city remain recognisable in the inspected 1440/1920 preview frames, but 1.02 leaves little reserve for further enlargement; this is a resolution-limited right-edge field, not a full-width sharp image. The conservative real-pixel foreground-box contrast minimum is **4.93:1** (EN 1440 eyebrow; BG 4.99:1); all other intro text samples are higher. Search, example and view focus outlines remained visible at 3 px; no horizontal overflow.
- **Regression and evidence:** BG/EN production-preview checks at 390, 768, 1440 and 1920 px, DPR 2, Chrome headless, cache disabled, no throttling, 2026-10-06: [before measurements](creative-pass/discover-intro-reach/before.json) and [after measurements](creative-pass/discover-intro-reach/after.json). The 390/768 layout and image selection were unchanged; the mobile 390 px variant remained 960×540 (1.23 source pixels per physical pixel). Inspected [EN 1920 before](creative-pass/discover-intro-reach/before-en-1920.jpg) / [after](creative-pass/discover-intro-reach/after-en-1920.jpg) and the [BG 390 regression frame](creative-pass/discover-intro-reach/after-bg-390.jpg). Temporary BG/EN 1440 and BG 1920 diagnostic frames were visually inspected and removed, leaving only the requested three captures. Build, lint, working diff and staged diff checks exited **0**. Physical displays, Safari/Firefox, zoom, screen readers, field image delivery and media rights remain unmeasured or unresolved. No push or deployment.

## Discover introductory photo integration — 2026-10-06

- Started clean on `redesign-phase3` at `104925b93c5b556162a0633697eaae1d5f3be39d`. Changed only `DiscoverPage.tsx` and the introductory rules in `DiscoverPage.css`; the same semantic `<img>` and its `srcSet`, `sizes`, dimensions, alt text, eager/high-priority loading and source files remain. The image is now a right-edge photographic field on desktop, blended horizontally and at the bottom into the navy intro. Mobile and tablet use a 200 px photo layer that reaches solid navy before the eyebrow, title and search. The framed rectangle and its border are gone. No other Discover composition, page, data, media or token changed.
- **Actual source and sizing:** `hero-desktop-960-ClT_T2M6.webp` is 960×540, 78,318 bytes; `hero-desktop-1672-Ga_X95RI.webp` is 1672×941, 206,966 bytes. Production Chrome at DPR 2, with cache disabled, selected the 960 variant at 390 px and the 1672 variant at 1440 px in both languages. At 390 px the image is 390×200 CSS px; cover is width-limited, showing about 960×492 source pixels, or **1.23 source pixels per physical pixel**. At 1440 px the right-edge image is 600 px wide; its height is 413.3 px BG and 387.7 px EN. Cover is height-limited, yielding **1.14 BG / 1.21 EN source pixels per physical pixel**. This is a resolution-safe right-edge blend, **not a full-viewport photograph**. The desktop source density is somewhat below the former framed EN image's ~1.38; the inspected matching EN captures did not show noticeable softness. Source authenticity, location and publication rights remain unverified in the existing media records.
- **Production-preview verification:** Chrome headless, Vite production preview at `127.0.0.1:4173`, DPR 2, no throttling, 2026-10-06. The [focused harness](creative-pass/verify-discover-intro.mjs) and [result](creative-pass/discover-intro/verification.json) cover BG/EN at 360, 390, 768 and 1440 px. It sampled the composited photo and scrim pixels with the foreground temporarily hidden, then compared computed foreground colors using WCAG luminance. Minimum intro text contrast was **6.15:1** (eyebrow and accent); heading 13.94:1, lead 12.37:1, examples 13.94:1. The opaque search input/button measured 13.68:1 / 13.94:1. All checked text was ≥12 px; search, examples and view targets were ≥44 px in both dimensions; no horizontal overflow. One image with a nonempty localized alt remained. Direct `?view=beaches`, mouse view change, search and zero-result state, example query, 3 px keyboard focus outlines, keyboard view activation and reduced-motion content visibility passed. No new intro animation or route preload was added.
- **Position and visual evidence:** The mobile 390 px view controls start at y=599.2 and results at y=785.2, unchanged from before; at 1440 px EN they move **49.7 px upward** (controls y=544.7; results y=688.7). The image and navy read as one field without a framed edge in the two inspected matching pairs: [BG 390 before](creative-pass/discover-intro/before-bg-390.jpg) / [after](creative-pass/discover-intro/after-bg-390.jpg), [EN 1440 before](creative-pass/discover-intro/before-en-1440.jpg) / [after](creative-pass/discover-intro/after-en-1440.jpg). [Before geometry](creative-pass/discover-intro/before.json) and [after geometry](creative-pass/discover-intro/after.json) are also retained. At 360/768 and the other language-width combinations, browser geometry, pixels, image selection, contrast and behavior were measured without additional screenshots.
- Final `npm.cmd run build`, `npm.cmd run lint`, `git diff --check` and staged diff check: **exit 0**. Unmeasured: physical devices, Safari/Firefox, screen-reader speech, zoom, field performance and deployed image delivery. The visual softness judgment is limited to the inspected compressed captures; no side-by-side 2× monitor review was performed. No push or deployment.

## Homepage mobile LCP and evening CTA clearance — 2026-10-05

- Started from clean `redesign-phase3` at `a159298e37e6b6188cfdeccaaf47ac822c656de8`. Scope: `index.html`, `BackToTop.tsx`, its scoped CSS, this baseline, `HANDOFF.md`, and the focused lab/interaction evidence below. Homepage composition, motion, original photograph, image variants, alt/copy, routes, data, tokens, Discover and Plan content are unchanged.
- **Lab method:** production Vite preview, Chrome 154.0.8037.93, 390×844 CSS px, DPR 2, mobile emulation, 4× CPU throttle, 150 ms network latency, 1.6 Mbit/s download and 675 kbit/s upload, browser cache disabled and cleared before each cold navigation, 7 s observation. The [repeatable harness](creative-pass/verify-home-lcp-btt.mjs) records individual [before](creative-pass/home-lcp-btt/before.json) and [after](creative-pass/home-lcp-btt/after-verified.json) runs. These are lab measurements, not field Core Web Vitals or Lighthouse scores.

  | Metric | Before, three cold runs | After, three cold runs |
  | --- | --- | --- |
  | Hero image LCP | 3564 / 3564 / 3564 ms; median **3564 ms** | 2324 / 2316 / 2264 ms; median **2316 ms** (below 2500 ms lab target) |
  | CLS | .02501 / .02537 / .02496; median **.02501** | .02384 / .02384 / .02404; median **.02384** |
  | Local navigation TTFB | 3.3 / 3.5 / 3.0 ms | 3.2 / 2.9 / 3.2 ms |
  | Delay from TTFB to hero request | 1658 / 1604 / 1657 ms | 185 / 187 / 188 ms |
  | Hero resource duration | 1874 / 1920 / 1880 ms | 915 / 885 / 882 ms |
  | Resource ready to LCP paint | 30 / 37 / 24 ms | 1221 / 1241 / 1191 ms |

- The LCP element in every run was the same eager, high-priority mobile `<picture>` candidate, `hero-mobile-640-BmxmSQ5s.webp` (640×900 intrinsic, 624×1241.6 rendered under the existing intentional crop), 71,358 encoded bytes / 71,658 transferred bytes. The image starts late without a hint because the Home route is loaded through JavaScript and its stylesheet. The trace also records the concurrent shared/Home JS, CSS and Google Fonts stylesheet requests and 479–702 ms of main-thread long tasks after the fix; the exact contribution of individual script/font/paint work to the remaining 1.19–1.24 s render delay was **not measured**. The local TTFB does not represent a deployed server. Two diagnostic cold runs with only the hero opening animation finished immediately yielded LCP 3540 and 3536 ms before the fix, versus 3564 ms normally; the approximately 850 ms horizon opening was retained. No new derivative was justified: the selected file is already 71 KB and unchanged.
- `index.html` now preloads that exact mobile candidate at high priority only on the home route and at widths below 640 px. The production build rewrites the hint to the same hashed URL as the responsive image; the browser trace shows **one** request on Home and none for this mobile file on Discover or Plan. The image, opening, compass, crop and shade remain as before.
- At 390 px before the fix, BackToTop overlapped the evening CTA by **1922.9 px²** (BG, scrollY 5395; button 326,780–374,828; CTA 20,784.3–370,834.3) and **1943.6 px²** (EN, scrollY 5331; CTA 20,783.8–370,833.8). The button now yields while the full-width CTA is visible on mobile and returns when it leaves; it remains available near the footer and on Discover/Plan. If keyboard focus was on the button, it moves to the visible CTA before the button unmounts, with a 3 px focus outline. The measured maximum overlap is **0 px²** in BG/EN spot checks at 360, 390, 768 and 1440 px. No horizontal overflow was measured.
- [Focused interaction report](creative-pass/home-lcp-btt/interactions.json) and [harness](creative-pass/verify-home-btt-interactions.mjs): **56/56** checks on production preview. BG/EN 390 and 1440, with 360/768 hero and collision spots, covered first-frame photograph/compass, reduced-motion and forced motion-setup fallback, one image download, CTA hit-testing and navigation, BackToTop focus/44 px target/name/footer clearance, smooth/instant scroll and hiding at top, plus zero horizontal overflow. The headless browser needed an actual Tab event before evaluating `:focus-visible`; programmatic focus in an unfocused headless page was an earlier harness defect. Four small inspected captures: [BG 390 hero](creative-pass/home-lcp-btt/hero-opening-after-bg-390.jpg), [EN 1440 hero](creative-pass/home-lcp-btt/hero-opening-after-en-1440.jpg), [BG 390 cleared CTA](creative-pass/home-lcp-btt/collision-after-bg-390.jpg), [EN 390 cleared CTA](creative-pass/home-lcp-btt/collision-after-en-390.jpg). Prior genuine frames are [BG evening before](creative-pass/home-redesign/end-bg.jpg) and [BG hero opening before](creative-pass/home-redesign/entrance-bg-390.jpg); they precede this checkpoint's later CSS refinements, so they are visual context rather than exact pixel-matched pairs. Screenshots do not prove LCP or animation smoothness.
- Final `npm.cmd run build`, `npm.cmd run lint`, `git diff --check` and staged diff check: **exit 0**. Unmeasured: physical phones, Safari/Firefox, screen-reader speech, 200% zoom, deployed cache/network and real-traffic p75. Existing media provenance and publication-rights blockers remain unresolved. No push or deployment.

## Funny Pub media replacement — 2026-10-04

- Started from a clean `redesign-phase3` worktree at `7f31cfc13b4aceb1e8c5eb83bf8789335f5e55d5`. The owner-supplied `media-src/originals/venue-funny-pub.jpg` is 1920×1330, 841,651 bytes and SHA-256 `5783b67588791cfefdc6df7fe9ca9501a9a7aeae3be98468ee7adf14fdbd54eb`. The existing `venue-the-funny-pub` photoSlot and credits row were retained; its partial Pexels academic-demo status, unknown author/source URL and existing BG/EN alt wording remain unchanged.
- Supported command: `npm.cmd run media:sync -- --replace venue-the-funny-pub --source media-src/originals/venue-funny-pub.jpg`. It requires an explicit published slot and a source under `media-src/inbox` or `media-src/originals`, then runs the existing credit, eligibility, provenance, conversion and complete-manifest checks. Source bytes are rechecked before the atomic manifest update. New outputs use the source hash; prior variants remain intact and are recorded as validated `retainedVariants`. Ordinary intake still holds attempts to overwrite a published slot.
- Published variants: `venue-the-funny-pub-5783b6758879-640.webp`, `-960.webp`, `-1280.webp` and `-1600.webp`. The prior four `b4be1c47444a` variants remain byte-identical. Every other manifest record and existing published photo remained unchanged; no credit, UI, venue data, photoSlot, copy, alt, label, map, layout, dependency or unrelated image changed.
- Temporary fixtures passed **14/14** checks: successful replacement; complete provenance/new hash and retained-old-variant validation; default media check; a corrupt but metadata-readable PNG caused a real Sharp conversion failure while the manifest, source and output set stayed unchanged; ordinary sync retained its published-slot HOLD; manifest and all pre-existing images were restored byte-for-byte; no transaction files remained. Fixtures and the temporary test helper were removed before the real operation.
- Final `npm.cmd run media:check`, `npm.cmd run build`, `npm.cmd run lint` and `git diff --check` exited **0**. Media check reports 15 published slots and 45 validated assets (41 current plus four retained Funny Pub variants). Production Chrome checks passed in BG/EN at 390 and 1440 px: Night contained two cards; The Funny Pub loaded a `5783b6758879` derivative; Bedroom Beach Club retained its `a284a084f252` derivative; both preserved their localized illustrative labels, alt text, venue-type labels and one Maps action; no horizontal overflow. One mobile BG and one desktop EN temporary capture were visually inspected and not committed.
- Unmeasured: physical mobile hardware, Safari/Firefox, screen-reader speech, zoom, field/deployed delivery and publication rights. `media:check` validates the provenance record structure and asset integrity; it does not clear the partial-rights record or legacy provenance blockers. No push or deployment.

## Plan photographic presentation — 2026-10-04

- Started clean at `af9eda6` on `redesign-phase3` (no pending `docs/ROADMAP.md` edit was present). Changed only `src/pages/GuidePages.css` (Plan rules) and `src/components/sections/PlanVenues.css` in application source. No TSX, editorial text, translation, itinerary/venue data, photoSlot, image source/srcSet/alt/credit, Maps URL, route or design token changed.
- The token system has no radius token, so the existing 12 px card radius (already used by `.guide-panel` and the former venue cards) is reused for outer surfaces and 8 px for inner surfaces; no token was added. The photo-left/itinerary-right composition is one 12 px navy surface with a restrained 14 % navy shadow. `overflow: clip` (not `hidden`) provides the rounding without creating a scroll container, so the photograph stays sticky; an `@supports not` fallback rounds the photo's outer corners instead. The scrim and title overlay are unchanged.
- Rhythm tabs: each choice has a 1 px cream outline at 22 % and an 8 px radius; hover lightens the outline and adds a 7 % tint; the selected tab keeps its navy-800 fill with a gold edge. The animated Framer indicator is unchanged apart from its 12 px inset and 5 px bottom offset within the rounded shape. Itinerary stops lost the per-row rules; 6 px gaps, 34 px gold-numbered markers (now 12 px, previously 11.2 px) with a navy halo, and a 0.5-opacity connector carry the order. The return guidance is a quiet 8 px tinted note with a gold label.
- Venues: the section shares the 12 px corner and shadow; cards use 8 px and slightly larger body padding. The mobile `-8px` side bleed was removed so the venue block aligns with the composition. Night, the nautical background, 2/3/2/2 counts, tablet orphan row and the existing entrance are unchanged. Continue along the coast: 8 px photo corners, lighter 40 % gold row rules (full gold on hover), slightly more spacing. Introduction: 36/32 px (mobile 30/24 px) intro/body spacing; heading size unchanged.
- Final `npm.cmd run build`, `npm.cmd run lint` and `git diff --check`: exit **0** each. [Focused report](creative-pass/plan-presentation-verification.json) and [harness](creative-pass/verify-plan-presentation.mjs) (the rhythm-motion harness plus composition checks): **93/93**, Chrome production preview `http://127.0.0.1:4173`, DPR 1, no throttling. BG/EN at 390/1440 across all four rhythms: 12 px clip, aligned venue edges, no text under 12 px, targets ≥ 44 px, contrast ≥ 5.23:1 (return label), unchanged coast links and no horizontal overflow; connector endpoints within 1 px of marker centers; 2/3/2/2 Maps URLs; rapid selection, stale/failed image, keyboard Arrow/Home/End with visible focus, replace history, refresh, live reduced motion, ~180 ms frame samples and the travelling underline. Sticky: at BG 1024×900, BG 1440×760 and EN 1440×900 the photo pins at 84 px and stays within the section; the 1440×600 photo is not sticky. 768 px: rounded composition, tablet orphan venue row, no overflow. Tab and return-note focus outlines are not clipped. Contextual Discover return, Back/Forward.
- Four inspected full-page captures: [before EN 1440](creative-pass/plan-presentation-before-en-1440.jpg), [after EN 1440](creative-pass/plan-presentation-after-en-1440.jpg), [before BG 390](creative-pass/plan-presentation-before-bg-390.jpg), [after BG 390](creative-pass/plan-presentation-after-bg-390.jpg). The 768 px and short-window cases were checked by measurement, not screenshots.
- Unmeasured: physical touch/hover devices, Safari/Firefox (including the `overflow: clip` fallback path), screen-reader speech, 200% zoom, throttled/field performance, motion smoothness and deployed behavior. Media provenance and publication-rights blockers remain. No push or deployment.

## Compact Discover detail motion — 2026-10-04

- Started clean at `3fb2f83e8d04ec21b11277a4b16c7728b72efd75` on `redesign-phase3`. The compact presentation covers six beach, seven place and four evening details. The four large area details retain their previous layout and Astra opening. Changed only `src/components/ui/DiscoverDetailDialog.tsx`, its scoped CSS, `src/pages/DiscoverPage.tsx` and the new `src/motion/compactDetailMotion.ts` in application source. No editorial text, data, image, alt, credit, route or token changed.
- Compact panels now have a 14 px radius, restrained shadow, taller photograph and cream reading surface. The existing locality and single localized X/mobile-back control sit over the photograph on opaque navy badges; the illustrative-photo label sits below them, and existing credits remain below the image. Plan keeps its original link and aligns with the reading inset. The panel is bounded by the viewport, with its content scrolling when needed.
- A visible, loaded card image whose slot matches a loaded dialog image travels within the native dialog top layer for **500 ms**, then hands off by **550 ms**. Backdrop, surface and title reveal finish by **450 ms**. On close, the same image travels to the card's *current* visible bounds for **320 ms**, while panel and backdrop fade. The visual layer is aria-hidden, pointer-inert and removed after handoff. The card's ongoing result entrance is paused for source measurement, then canceled before return-target measurement. Direct URLs, missing/offscreen images, an unready dialog image or mismatched slots use a local photo reveal (opening ≤450 ms) and/or a 180 ms close fade. Reduced motion is immediate. The established dialog, history, focus and scroll routines remain in place.
- Final build, lint and `git diff --check`: exit **0** each. [Focused Chrome report](creative-pass/compact-detail-motion-verification.json) and [harness](creative-pass/verify-compact-detail-motion.mjs): **110/110** assertions on production preview `http://127.0.0.1:4173`, Chrome version/date in report, DPR 1, height 900, no throttling. BG/EN at 390/1440 px covered representative beach/place/evening details, 500/320 ms travel timing and exact return geometry, control sizes, focus/scroll/URL restoration, early Escape, rapid reopen, direct refresh, Back/Forward, guarded backdrop close, live and initial reduced motion, opening during a card entrance, offscreen return fallback, resize cleanup, immediate Plan navigation, Commons credits, illustration-label spacing, no horizontal overflow and an unchanged large area detail. A 390×600 spot check confirmed the compact panel and controls fit a short mobile viewport. A synthetic DOM fixture checked the photo-less placeholder; no current compact record is photo-less.
- Four compressed, visually inspected captures: [desktop opening](creative-pass/compact-detail-opening-en-1440.jpg), [desktop return](creative-pass/compact-detail-closing-en-1440.jpg), [mobile settled](creative-pass/compact-detail-settled-bg-390.jpg), [Evening illustrative label](creative-pass/compact-detail-evening-en-1440.jpg). These frames show composition and intermediate position; they do not establish smoothness on physical devices.
- Unmeasured: a real photo-less record, slow-network image failure, physical touch, screen-reader speech, 200% zoom, Safari/Firefox, field performance and deployed behavior. Media provenance and publication-rights blockers remain unresolved. No push or deployment.

## Discover category and result polish — 2026-10-04

- Started clean at `23af9b3e2179ae8f3730ded3a7dfee5adc52d324` on `redesign-phase3`. Changed `src/pages/DiscoverPage.tsx` and `src/pages/DiscoverPage.css` only in application source. The current view now gets an immediate navy/cream state and an 180 ms gold border/underline transition. Evening results share one navy surface; the existing photographs keep their natural colors and photo-less cards use the existing icon placeholder in navy/gold. Card dimensions, category totals, copy, media, filters and routing stay unchanged.
- Replaced the 200 ms whole-results fade/translation with visible-card WAAPI entrances: 10 px rise, opacity 0.86 to 1, 270 ms duration, 45 ms stagger capped at 135 ms, so the last visible entrance finishes by 405 ms. Offscreen cards stay complete and do not replay on scroll. Obsolete entrances cancel on rapid changes, resize, language or live reduced-motion changes. A moving area card is paused before its current photo position is captured for the existing 600/650 ms Astra dialog transition; direct/mobile/offscreen fallback remains the existing mask. Area-card photo load fading is disabled to avoid competing with this capture; no image asset, source or alt text changed.
- Final `npm.cmd run build`, `npm.cmd run lint` and `git diff --check`: exit **0** each. [Focused Chrome report](creative-pass/discover-polish-verification.json) and [harness](creative-pass/verify-discover-polish.mjs): **112/112** assertions, production Vite preview `http://127.0.0.1:4173`, Chrome version and date in the report, DPR 1, viewport height 900, no throttling. BG/EN at 390 and 1440 px covered all four views, immediate URL/count/current state, active color, bounded entrances, Evening surface, area-filter replacement and refresh, Back/Forward, rapid choices, zero-result search, keyboard category activation/focus, 44 px control/focus outline, desktop image travel, mobile mask, opening during a card entrance, Escape focus/scroll return, compact beach detail, live reduced motion and horizontal overflow. Programmatic control activation was used for most navigation; physical touch was not tested.
- Four compressed captures, all visually inspected: [Evening mobile](creative-pass/discover-polish-evening-390.jpg), [Evening desktop](creative-pass/discover-polish-evening-1440.jpg), [area opening intermediate](creative-pass/discover-polish-area-opening-en-1440.jpg), [area opening settled](creative-pass/discover-polish-area-settled-en-1440.jpg). The intermediate capture shows photo travel; screenshots alone do not establish motion smoothness.
- Unmeasured: physical touch hardware, pointer hover on a device, screen-reader speech, 200% zoom, Safari/Firefox, throttled or field performance, video/frame-rate smoothness, deployed behavior, and pixel-level contrast audit. Existing media provenance and publication-rights blockers remain unchanged. No push or deployment.

Recorded 2026-09-28 (Europe/Kiev). This is the existing application before any redesign. The adjacent ZIP is the user-verified backup of this exact working tree, SHA-256 `af52405f0aa4b8f6841a7dc12d239cfe8750c0e24bd91f7da9bfc18df37699a1`; no new project copy was made. Its hash was supplied by the user and was not recalculated here because work was limited to this folder.

## Repository state and source changes

- Working directory and Git top level both resolve to `C:\Users\Administrator\SunnyBeachProjects\sunny-beach-beyond` (Git prints forward slashes). Branch: `calm-motion-experiment`; `HEAD`: `21ce728`. `PLAN.md` identifies itself as final version 4, dated 2026-09-26.
- Initial `git status --short --untracked-files=all`: 18 modified tracked files, no staged files, and untracked `PLAN.md`. The 18 files are listed below. Phase 0 added only this document, its screenshots, and factual count corrections in `PLAN.md`; no application source was edited.
- Initial `git diff --stat`: **18 files changed, 241 insertions(+), 186 deletions(-)**. `git diff --ignore-space-at-eol --numstat` reports the same 18 files. Git's LF-to-CRLF warnings are conversion notices, not additional content changes.
- To reconcile the earlier ZIP audit's **37**, each tracked working file was compared byte for byte with its `HEAD` blob. **37** differed as raw bytes. Normalizing CRLF to LF on both sides leaves **18** content differences and **19** line-ending-only differences. On this Windows setup, `core.autocrlf=true`, so `git status` reports the 18 content changes. The earlier count included the following 19 line-ending-only files:

```text
.codex/skills/ui-ux-pro-max/data/charts.csv
.codex/skills/ui-ux-pro-max/data/colors.csv
.codex/skills/ui-ux-pro-max/data/landing.csv
.codex/skills/ui-ux-pro-max/data/products.csv
.codex/skills/ui-ux-pro-max/data/stacks/flutter.csv
.codex/skills/ui-ux-pro-max/data/stacks/html-tailwind.csv
.codex/skills/ui-ux-pro-max/data/stacks/nextjs.csv
.codex/skills/ui-ux-pro-max/data/stacks/react-native.csv
.codex/skills/ui-ux-pro-max/data/stacks/react.csv
.codex/skills/ui-ux-pro-max/data/stacks/svelte.csv
.codex/skills/ui-ux-pro-max/data/stacks/swiftui.csv
.codex/skills/ui-ux-pro-max/data/stacks/vue.csv
.codex/skills/ui-ux-pro-max/data/styles.csv
.codex/skills/ui-ux-pro-max/data/ux-guidelines.csv
.codex/skills/ui-ux-pro-max/scripts/search.py
README.md
src/App.tsx
src/components/layout/Footer.tsx
src/components/layout/Nav.tsx
```

The 18 content-modified tracked files and the meaning of their current differences from `HEAD`:

| Files | Existing source changes preserved |
| --- | --- |
| `index.html` | Google Fonts request replaces Lora with Cormorant Garamond while retaining Inter and JetBrains Mono. |
| `src/index.css` | Adds shared font and type-size variables/classes, applies balanced editorial headings, and removes several older place-layout rules. |
| `src/components/sections/Areas.tsx` | Replaces the compact area selector ledger with four large photo chapter cards, new area-specific copy and selection styling, and reduced-motion-aware hover behavior. The Elenite card currently reuses the Sunny Beach beachfront PNG; it is not verified as an Elenite image. |
| `src/i18n/translations.ts` | Adds Bulgarian phrases for the area chapters and their guidance. |
| `src/components/layout/PageHeader.tsx`; `src/pages/HomePage.tsx` | Switch headings to the shared type classes. |
| `src/components/sections/Beaches.tsx`, `Hero.tsx`, `LocalNotes.tsx`, `LocalRoutes.tsx`, `MapPreview.tsx`, `Nightlife.tsx`, `PlacesExperiences.tsx`, `ThenNow.tsx`, `Vibes.tsx` | Mostly switch section/feature headings to shared type classes. |
| `src/components/ui/PhotoFrame.tsx`, `SectionIntro.tsx`, `SectionLabel.tsx` | Switch entry title, body, and caption styling to shared type classes. |

## Current routes and page structure

`src/App.tsx` lazy-loads ten routes. Unknown paths redirect to `/`.

| Route | Current content |
| --- | --- |
| `/` | Hero, category entries, and quick starts. |
| `/vibes` | Mood choices and recommendations. |
| `/areas` | Sunny Beach, Nessebar, Sveti Vlas, and Elenite area guide. |
| `/beaches` | Beach choices and guidance. |
| `/nightlife` | Evening plans. |
| `/notes` | Local practical notes. |
| `/map` | Schematic coastal map, place selection, and route stops. |
| `/places` | Place and experience finder with detail drawer. |
| `/routes` | Suggested itineraries and selected stops. |
| `/archive` | Then-and-now archive presentation. |

The homepage currently has two main sections:

1. **Hero (`Hero.tsx`):** two-line title, explanatory sentence, three field statistics (`42.695 N`, `04 zones`, `09 chapters`), a local note, nine-entry coastal ledger, a large coastline image, and visible `Open chart map` (`/map`) and `Read the ledger` (`/beaches`) links. The nine ledger entries link to all nine category routes.
2. **Start Here (`HomePage.tsx`):** introductory copy, three primary image cards (`/vibes`, `/areas`, `/beaches`), six secondary cards (`/nightlife`, `/notes`, `/map`, `/places`, `/routes`, `/archive`), and four repeated quick-start links to beaches, nightlife, map, and archive. Primary cards include an `Open section` action.

The global shell adds a sticky header, floating `Guide` search/route control, place detail drawer, and footer. The footer repeats all nine category destinations. The guide search can open with Ctrl/Cmd+K, and the route state keeps up to four stops; these are source-inspected behaviors, not completed keyboard-flow tests.

## Navigation and mobile behavior

- Desktop header (`lg`, at least 1024 px): logo/home, nine category links, and BG/EN language buttons. The active category gets distinct styling.
- Below 1024 px: the category links and language buttons move into an animated menu opened by the `lg:hidden` hamburger. The logo truncates on narrow screens. Source code closes the menu on Escape, outside pointer input, route choice, or a transition to desktop width.
- In the 360 px browser capture, opening the menu set `aria-expanded="true"` and rendered nine route links in both languages. The language switcher is visible inside the open menu. The floating `Guide` control remains visible at the lower edge of the first viewport.
- Actual keyboard focus order, Escape/outside-click behavior, screen-reader output, and 200% zoom: **unmeasured**.

## Measurements performed

The browser checks used the existing production build via `vite preview` in headless Edge. Each screenshot is the first **900 CSS px** of a route after the main content rendered. Screenshots are viewport captures, not full-page or scroll-state coverage. The temporary browser profiles were removed after capture.

| Route | EN main words, 360 / 1440 px | BG main words, 360 / 1440 px | First-viewport screenshots |
| --- | ---: | ---: | --- |
| `/` | 421 / 421 | 387 / 387 | [EN 360](baseline/home-en-360.png), [EN 1440](baseline/home-en-1440.png), [BG 360](baseline/home-bg-360.png), [BG 1440](baseline/home-bg-1440.png) |
| `/areas` | 788 / 787 | 835 / 834 | [EN 360](baseline/areas-en-360.png), [EN 1440](baseline/areas-en-1440.png), [BG 360](baseline/areas-bg-360.png), [BG 1440](baseline/areas-bg-1440.png) |
| `/routes` | 476 / 475 | 493 / 492 | [EN 360](baseline/routes-en-360.png), [EN 1440](baseline/routes-en-1440.png), [BG 360](baseline/routes-bg-360.png), [BG 1440](baseline/routes-bg-1440.png) |

Word counts split the rendered `main.innerText` on whitespace and exclude header and footer. They include visible route controls and selected content, so they are not editorial word counts. [EN mobile menu](baseline/menu-en-360.png) and [BG mobile menu](baseline/menu-bg-360.png) show the opened navigation. At 360 px, measured `documentElement.scrollWidth` was 360 px for these routes in both languages. At 1440 px, it was 1425 px with a vertical scrollbar; no horizontal overflow was observed in these first-view checks.

The BG homepage capture still displays the English decorative values `04 zones` and `09 chapters` in the hero. This is an observed mixed-language detail, not a full bilingual-content audit.

| Check | Exact result |
| --- | --- |
| `npm.cmd run build` | Exit 0. `tsc -b && vite build` succeeded; Vite v8.0.14 transformed 2,208 modules and reported `✓ built in 429ms`. Vite warned that a chunk exceeds 500 kB after minification. Entry JS: 610.96 kB (185.74 kB gzip); generated CSS: 155.61 kB (23.67 kB gzip). These are build artifact sizes, not measured page transfer. |
| `npm.cmd run lint` | Exit 0. `eslint .` emitted no diagnostics. |
| Initial PowerShell `npm run build` | Could not invoke `npm.ps1` because script execution is disabled. `npm.cmd run build` is the equivalent script invocation and passed. |
| Lighthouse mobile/desktop lab, Web Vitals, network bytes, load timing | **unmeasured**. |
| Contrast ratios, keyboard-only route tasks, screen reader, full-page screenshots, scrolling and responsive behavior between the two captured widths | **unmeasured**. |

The seven source PNGs were measured directly from file bytes and PNG headers. They total **19,053,883 bytes (18.17 MiB)**; this is not a network-transfer measurement.

| Source image | Pixel dimensions | File bytes | Provenance and permission |
| --- | ---: | ---: | --- |
| `sunny-beach-hero.png` | 1672 × 941 | 2,643,313 | Unverified. |
| `section-backgrounds/places-section-bg.png` | 1916 × 821 | 2,486,407 | Unverified; visually depicts old Nessebar, exact source unverified. |
| `section-backgrounds/sunny-beach-archive.png` | 1586 × 992 | 3,034,649 | Unverified; archive date and origin unverified. |
| `section-backgrounds/sunny-beach-beachfront.png` | 1448 × 1086 | 2,883,800 | Unverified; currently reused for the Elenite chapter without an Elenite-specific verification. |
| `section-backgrounds/sunny-beach-day-panorama.png` | 1448 × 1086 | 2,904,082 | Unverified. |
| `section-backgrounds/sunny-beach-nightlife.png` | 1672 × 941 | 2,412,334 | Unverified. |
| `section-backgrounds/vlas-marina.png` | 1672 × 941 | 2,689,298 | Unverified. |

The source requests Cormorant Garamond, Inter, and JetBrains Mono from Google Fonts, with serif/sans/monos fallbacks. Successful remote font loading: **unmeasured**. Static source inspection found many labels and captions below 12 px: `.type-caption` is `0.68rem` (10.88 px at a 16 px root), and component classes include `text-[0.58rem]` through `text-[0.72rem]` (9.28–11.52 px at that root). Actual computed size at different user settings, legibility, and contrast: **unmeasured**.

## Phase 0 cleanup proposals (recorded before Phase 0.5)

These were proposals at the end of Phase 0; none was performed then. Phase 0.5 outcomes are recorded below. Keep the current data records and existing destination URLs available while simplifying the UI.

1. Remove the global cursor trail (`CursorTrail` from `src/App.tsx`, `src/components/ui/CursorTrail.tsx`, and its dedicated style rules). It provides decoration and no route or content data.
2. Remove the hero's three `fieldStats`, especially the decorative `09 chapters` count, and the nine-link `tocLinks` coastal ledger. The header and footer still expose those destinations, while the hero's map and beach actions remain usable.
3. Remove the four `quickStarts` cards from `HomePage.tsx`; each destination is already linked by the primary/secondary cards and global navigation.
4. Reduce the six secondary homepage entry cards after choosing the four intended visitor rhythms. Keep the route targets reachable through the existing navigation until their equivalents are built.
5. Remove the footer's duplicate `exploreLinks` and `toolLinks` grids and decorative `coastNotes` if the simpler footer still exposes essential contact/project information; the header already links to all nine routes.
6. After the replacement pages and old-URL handling are in place, remove unused legacy page wrappers and section components only after checking imports. Preserve `src/data/` and any search/route logic that the new flows still use. The global `GuideCommand` is a migration candidate only after useful search and route-stop behavior has a working home.
7. After components are removed, delete only their unreferenced selectors from `src/index.css`; verify usage before each deletion. Existing typography changes and area-card work remain part of the preserved baseline until an authorized redesign phase.

## Phase 0.5 — redundant UI removed

Phase 0.5 was performed on the same `calm-motion-experiment` working tree at `21ce728`. The 18 source changes recorded above were preserved; the prior hero and homepage typography changes remain present. No new design, route, palette, or replacement page was introduced.

| Changed source file | Exact removal or adjustment |
| --- | --- |
| `src/App.tsx` | Removed the global `CursorTrail` import and mount. The route table, `GuideCommand`, `PlaceDetailDrawer`, selected-stop state, map, and page shell remain. |
| `src/components/ui/CursorTrail.tsx` | Deleted after confirming `App.tsx` was its only consumer. |
| `src/index.css` | Removed only `.cursor-trail`, `.cursor-trail-dot`, their fade keyframes, and their reduced-motion/coarse-pointer rules. Shared `.field-ledger` rules remain because `Beaches.tsx` uses them. Existing typography changes remain. |
| `src/components/sections/Hero.tsx` | Removed three decorative statistics, the nine-link coastal ledger, the local-verdict note, and the coordinates panel. Kept the title, introductory text, two field labels, coastline image/caption, and existing links to `/map` and `/beaches`. Moved those two links before the image and top-aligned the desktop columns so the shorter hero keeps its actions visible. Removed unused constants and imports. |
| `src/pages/HomePage.tsx` | Removed six secondary cards and four quick-start cards, their data constants, image imports, and unused icons. Kept the three cards for `/vibes`, `/areas`, and `/beaches` and the existing introductory section. |
| `src/components/layout/Footer.tsx` | Removed the nine-link directory split across two grids, coordinate notes, repeated descriptions/project note, and decorative image layers. Kept the current dark background color, project name, a short coast label, useful links to `/areas`, `/map`, `/routes`, and the current-year copyright. |
| `src/components/ui/FieldGuide.tsx` | Removed only `EditorialDivider` and `FieldNote` after confirming the removed hero content was their only consumer. `FieldGuideLabel` and `ImageCaption` remain in the hero. |
| `src/i18n/translations.ts` | Removed nine exact phrases used only by the deleted footer content, after checking for other source consumers. Retained shared phrases such as `Bulgarian Black Sea coast`, `Explore`, `Areas`, `Map`, and `Routes`, plus all existing area translations. |

The removed homepage destinations `/nightlife`, `/notes`, `/map`, `/places`, `/routes`, and `/archive` remain reachable from all nine links in the existing desktop header and mobile menu. All ten routes and existing URLs remain in `App.tsx`. The footer has three links, and the homepage has five links inside `main`: two hero actions and three entry cards. Search, saved stops, map, drawer, and language-switching code was retained.

### Phase 0.5 verification

Headless Edge used the rebuilt production preview. The following are first-viewport comparisons against the Phase 0 screenshots above, each at 900 CSS px high. The original screenshots remain unchanged.

| View | Phase 0.5 capture | Observed comparison |
| --- | --- | --- |
| Homepage EN 360 / 1440 | [360](baseline/phase-0.5-home-en-360.png), [1440](baseline/phase-0.5-home-en-1440.png) | Stats, verdict/coordinates, and ledger are gone. The title, two links, and image remain. |
| Homepage BG 360 / 1440 | [360](baseline/phase-0.5-home-bg-360.png), [1440](baseline/phase-0.5-home-bg-1440.png) | Same removal and retained elements in BG; menu and palette remain. |
| Open mobile menu EN / BG | [EN](baseline/phase-0.5-menu-en-360.png), [BG](baseline/phase-0.5-menu-bg-360.png) | Nine category links and language controls remain in both languages. |

- Rendered homepage `main.innerText` word counts, excluding header/footer: **EN 163** and **BG 147** at both widths, compared with the Phase 0 counts of EN 421 and BG 387. These counts include UI text and are not editorial copy counts.
- At 360 px, `documentElement.scrollWidth` was 360 px; at 1440 px it was 1425 px with a vertical scrollbar. No horizontal overflow was observed at those widths. The page and menu screenshots were visually inspected.
- Browser click checks passed for the homepage `/areas` card and the existing `/routes` navigation link at 360 and 1440 px in BG and EN. The mobile menu exposed all nine destinations, closed with Escape, and closed after choosing `/routes`. Ctrl+K opened `GuideCommand`; Escape closed it in all four language/width checks. A settled BG `/areas` load rendered 834 `main` words, matching the Phase 0 desktop count.
- Clicking the BG and EN language buttons in the desktop header and open mobile menu switched the homepage title between `Слънчев бряг и отвъд.` and `Sunny Beach & Beyond.`; the selected button updated `aria-pressed` in all four checks. The mobile menu stayed open during the switch.
- A focused EN browser smoke check saved `Cacao Beach Area` from `/map`, found the `1 custom stop` note on `/routes`, returned to `/map` and found the saved stop still removable, then opened the `Cacao Beach party zone` detail drawer from `/places`, added a stop, and closed the drawer. The legacy `/routes` page shows the custom-stop count rather than the stop name; the smoke check used that existing behavior.
- `npm.cmd run build`: **exit 0**. `tsc -b && vite build` succeeded with Vite v8.0.14, 2,207 modules transformed, and `✓ built in 497ms`. Build artifact sizes: homepage JS 10.71 kB (3.94 kB gzip), entry JS 604.47 kB (183.78 kB gzip), CSS 147.45 kB (22.67 kB gzip). Vite still warns about a chunk larger than 500 kB. These are artifact sizes, not measured page transfer or loading performance.
- `npm.cmd run lint`: **exit 0**; `eslint .` emitted no diagnostics.

Remaining risks for later phases: the hero retains small field labels and an English-heavy image caption under BG translation; the existing translation observer can settle after route content first appears. Full keyboard navigation, screen reader behavior, contrast ratios, Lighthouse, load timings, network bytes, and broader multi-stop/filter cases remain **unmeasured**. Media ownership and location evidence is still unverified.

## Phase 1 — new homepage first screen and design foundation

This section records the current Phase 1 state; the Phase 0 and 0.5 descriptions above remain historical baselines. Phase 1 was performed in the same working tree, preserving the original 18 source changes and the completed Phase 0/0.5 work. It did not start the new routes or Phase 2 migration.

| File | Phase 1 change |
| --- | --- |
| `src/styles/tokens.css` | Added the exact approved navy, cream, gold, ink, mist, terracotta, spacing, and motion values from `PLAN.md` version 4. |
| `src/styles/base.css`; `src/index.css` | Added scoped homepage typography, container, focus, and reduced-motion foundations and imported them into the existing Tailwind CSS entry. The legacy route color variables remain available at their previous values so existing pages still render; the shared `--ink` now uses the approved `#172B35` value. No broad legacy CSS deletion was done. |
| `src/i18n/copy.ts`; `src/i18n/useCopy.ts` | Added typed, stable BG/EN copy keys for the hero and three entry cards. Both new section roots use `data-no-translate`, so the legacy `LanguageProvider` MutationObserver skips their explicit text and image alt while still handling old sections. |
| `src/components/sections/CoastHero.tsx`; `CoastHero.css` | Added one full-bleed coastal image, one headline, one supporting sentence, and two working actions: `/areas` and `/routes`. Motion is a no-delay 0.8 s text fade/y-24 reveal and 1.2 s image scale 1.035-to-1, static under reduced motion. A local navy shade keeps the text legible across image crops. There are no coordinates, statistics, or extra hero links. |
| `src/pages/HomePage.tsx`; `HomePage.css` | Replaced the Phase 0.5 hero and simplified the first scroll to three distinct links: `/beaches`, `/places`, and `/map`. The earlier `Hero.tsx` source was left in place for the later migration and is no longer imported by the homepage. |
| `index.html` | Limited the Google Fonts request to the planned Cormorant Garamond 500/600 and Inter 400/500/600 weights. JetBrains Mono remains requested because legacy UI still uses it. |
| `src/assets/optimized/*.webp` | Added four optimized variants of the existing hero asset. The original PNG remains unchanged. |

### Phase 1 image output

The variants were made locally in headless Edge from `src/assets/sunny-beach-hero.png` (1672 × 941, **2,643,313 bytes**) using Canvas 2D with `imageSmoothingQuality='high'` and `toBlob('image/webp', 0.78)`. The mobile version crops source rectangle `(x=550, y=0, width=669, height=941)` before resizing; desktop versions resize the full source. No 1920 px version was made because it would upscale the 1672 px original. The temporary processing profile was removed. These are encoded file sizes, **not** measured network transfer.

| Output | Pixels | Bytes |
| --- | ---: | ---: |
| `src/assets/optimized/hero-mobile-640.webp` | 640 × 900 | 71,358 |
| `src/assets/optimized/hero-desktop-960.webp` | 960 × 540 | 78,318 |
| `src/assets/optimized/hero-desktop-1440.webp` | 1440 × 810 | 147,782 |
| `src/assets/optimized/hero-desktop-1672.webp` | 1672 × 941 | 206,966 |

The hero uses `<picture>` with mobile/desktop responsive sources, `sizes="100vw"`, explicit source and image dimensions, eager loading, and `fetchPriority="high"`. The original hero PNG is absent from the Phase 1 build output but remains in source. Existing project imagery was used only for local design review. Author, license, exact location, and whether the image is an authentic photograph remain **unverified**; it must not be published with those claims until verified.

### Phase 1 browser and script checks

Headless Edge checked the hero and first homepage scroll at **360, 390, 768, and 1440 CSS px**, 900 px high, in BG and EN. The four retained first-viewport captures are [EN 360](baseline/phase-1-home-en-360.png), [EN 1440](baseline/phase-1-home-en-1440.png), [BG 360](baseline/phase-1-home-bg-360.png), and [BG 1440](baseline/phase-1-home-bg-1440.png). The 390 and 768 px crops and BG first-scroll captures were also visually inspected, then their temporary files were removed.

- The BG headline rendered as `Намери своя бряг.` with Cyrillic glyphs; EN rendered as `Find your coast.`. Clicking the actual desktop and mobile BG/EN controls updated the headline, supporting copy, CTA text, and selected language state. The new roots did not double translate after the legacy observer settled. The image alt is also explicitly localized.
- At all eight width/language combinations, the homepage had exactly two hero links (`/areas`, `/routes`) and three first-scroll cards (`/beaches`, `/places`, `/map`). Clicking both hero actions loaded their existing destination pages in every combination. The first-scroll heading and three cards were present in both languages at every width. `documentElement.scrollWidth` equaled the viewport width at 360, 390, and 768 px; at 1440 px it was 1425 px with a vertical scrollbar, without horizontal overflow.
- The mobile crop showed the coastal curve and buildings at 360/390 px; the desktop source showed the wider coast at 1440 px. The 768 px shade was revised after an initial contrast miss, then visually inspected and measured again. A conservative screenshot sample every 3 px over each text bounding box, with the text temporarily hidden, found final minimum cream-text contrast of **5.18:1 for the heading** and **7.72:1 for the paragraph** across the checked widths/languages. The navy text on the gold primary action calculates to **6.15:1**. This is a focused image-overlay check, not a full accessibility audit.
- Real Tab-key navigation showed visible 3 px gold `:focus-visible` outlines on both desktop hero links and the mobile primary link. Under emulated `prefers-reduced-motion: reduce`, the text had opacity 1 and no transform and the image had no transform. The reveal has no delay in the normal mode.
- A final smoke check loaded all nine category routes in addition to `/`, opened and closed `GuideCommand` with Ctrl+K/Escape, saved a map stop and found `1 custom stop` on `/routes`, and opened/closed the place detail drawer. The existing mobile menu remained available during language switching.
- `npm.cmd run build`: **exit 0**; `tsc -b && vite build`, Vite v8.0.14, 2,213 modules transformed, `✓ built in 478ms`. The homepage CSS artifact was 3.58 kB (1.18 kB gzip), homepage JS 4.60 kB (1.86 kB gzip), and entry JS 604.40 kB (183.77 kB gzip). Vite still warned about a chunk over 500 kB. `npm.cmd run lint`: **exit 0**; `eslint .` emitted no diagnostics.

Remaining Phase 1 risks: the header, footer, floating Guide control, and legacy pages still have their prior visual language until Phase 2. Image rights, source, and precise location are unverified. Remote font delivery, Lighthouse, actual network bytes/load timings, field Web Vitals, physical mobile Safari/Chrome, screen-reader behavior, 200% zoom, and a full keyboard/contrast audit are **unmeasured**. The old `Hero.tsx` and legacy styles remain as source pending the later migration; no legacy page or URL was deleted.

## Phase 2A — functional Discover and Plan

Phase 2A was completed on `calm-motion-experiment` at `21ce728`, preserving the 18 original summer source changes and all Phase 0–1 work. The two new routes coexist with all ten old routes. The existing desktop and mobile navigation, GuideCommand, drawer, archive content, and primary `src/data/` records remain. The homepage hero now links to `/discover` and `/plan`; its three lower entry cards still link to the old `/beaches`, `/places`, and `/map` pages.

| File | Phase 2A change |
| --- | --- |
| `src/lib/guideContent.ts` | Added a typed editorial layer referencing the existing area, beach, place, nightlife, and route records by ID. It supplies concise BG/EN titles, summaries, details, and four example plans without copying or changing primary records. Unsupported scores, prices, schedules, coordinates, and precise location claims were omitted. |
| `src/pages/DiscoverPage.tsx`; `GuidePages.css` | Added URL-driven areas, beaches, places, and night views, area filters, concise cards, inline keyboard-operable details, save controls, an empty state, and a Plan link with the saved count. Each view starts with at most six results, so Show more is not currently shown. Inline details avoid bringing the legacy drawer's unrelated route panel into these cards. |
| `src/pages/PlanPage.tsx` | Added the four distinct source-backed examples from the approved plan: family beach day, Nessebar old-town walk, sunset and dinner, and party night. The example and the user's saved stops are separate sections. Return considerations are explicit. The coast overview is labeled schematic; there are no Google Maps links because individual destinations have not been checked. |
| `src/i18n/copy.ts`; `src/i18n/translations.ts` | Added stable explicit BG/EN keys for the new pages and updated only legacy map strings affected by the four-stop rule. Both new page roots carry `data-no-translate`; the legacy MutationObserver skips their copy while `useCopy` updates on language changes. Saved legacy place names still use the existing translator. |
| `src/App.tsx` | Registered `/discover` and `/plan`, passing the existing shared `Place[]` state. Adding a fifth stop now leaves all four saved stops intact and reports the limit. The old ten routes and global search/drawer remain mounted. |
| `src/components/sections/MapPreview.tsx` | Corrected three old-map messages so they no longer say a fifth stop replaces the oldest. |
| `src/components/sections/CoastHero.tsx` | Pointed the two working hero actions to `/discover` and `/plan`. |

The URL is the source of truth for `view`, `area`, and `rhythm`. Invalid Discover values resolve to **areas / all areas**; invalid Plan rhythms resolve to **beach**. Filters use browser history links, so direct URLs, refresh, back, and forward retain the selected view. The area filter applies to the current view. A valid combination with no entries, such as `?view=night&area=elenite`, shows a reset action. Saved stops remain in the existing in-memory App state across route navigation and language changes; a full document reload still clears them, as before.

### Phase 2A browser evidence

Headless Edge tested both pages at **360 and 1440 CSS px in BG and EN**, using the rebuilt production preview. The eight full-page screenshots were visually inspected. `documentElement.scrollWidth` equaled the requested width in all eight captures, and Cyrillic rendered correctly without garbled text. A long BG Discover heading initially caused 360 px overflow; it was shortened and recaptured after the fix.

| Page | BG screenshots | EN screenshots |
| --- | --- | --- |
| Discover, areas view | [360](baseline/phase-2a-discover-bg-360.png), [1440](baseline/phase-2a-discover-bg-1440.png) | [360](baseline/phase-2a-discover-en-360.png), [1440](baseline/phase-2a-discover-en-1440.png) |
| Plan, old-town example | [360](baseline/phase-2a-plan-bg-360.png), [1440](baseline/phase-2a-plan-bg-1440.png) | [360](baseline/phase-2a-plan-en-360.png), [1440](baseline/phase-2a-plan-en-1440.png) |

| Homepage flow | BG result | EN result | Deliberate choices |
| --- | --- | --- | ---: |
| Find a quieter beach area | Hero Discover action, then Sveti Vlas filter showed the calmer-area card. | Same flow showed the Sveti Vlas card. | 2 |
| Find an Old Nessebar walk | Hero Plan action, then Old town showed the Nessebar walk with four example stops. | Same flow showed History Walk in Nessebar. | 2 |
| Choose a night plan and understand return | Hero Plan action, then Night showed the party-night example and a meeting-point/return reminder. | Same flow showed the return consideration. | 2 |

The additional saved-stop flow passed in EN: opening `/discover?view=places`, expanding a card, and saving a stop updated the shared count; opening Plan showed it in the user's separate saved list, and Remove removed it. Saving four distinct places showed `4/4` and the limit notice; remaining save buttons were disabled, and no older stop was replaced. Reaching a saved-stop action takes more than two choices from the homepage because it requires choosing Discover, Places, Details, then Save. Making that path more direct is a Phase 2B/3 information-architecture opportunity; the explicit two-choice target was checked for the three named discovery/planning flows above.

- Direct loading `/discover` and `/plan`, view/area/rhythm query changes, invalid values, empty state, refresh, and browser back/forward all passed. The night example remained selected after refresh. The four-stop state persisted across SPA navigation and a removal; it was not claimed to persist across reload.
- A real Tab press reached a visible focused control, and the new page links/buttons expose 3 px focus outlines. Emulated `prefers-reduced-motion: reduce` matched on the page; new page filters have no transition in that mode. No new animation was introduced.
- Clicking the desktop EN→BG→EN language controls changed Discover's title and card copy without duplicate translation. Clicking BG in the open mobile menu changed Plan's title and example. The mobile menu opened with its existing links. The new page roots remained readable in both languages.
- All ten original URLs (`/`, `/vibes`, `/areas`, `/beaches`, `/nightlife`, `/notes`, `/map`, `/places`, `/routes`, `/archive`) were loaded directly in the production preview and rendered nonempty main content. The old URL paths were neither changed nor redirected.
- `npm.cmd run build`: **exit 0**. `tsc -b && vite build` succeeded with Vite v8.0.14 and 2,217 transformed modules; the final build completed in 472 ms. Vite's existing warning about a JS chunk over 500 kB remains. `npm.cmd run lint`: **exit 0**; `eslint .` emitted no diagnostics.

Phase 2B remains: simplify the global navigation after the new paths are established, move or retire legacy search/route UI only with a working replacement, decide old-URL handling, and migrate legacy pages without deleting the primary data or the archive's historical claims. The floating existing Guide button can cover part of a card at a fixed mobile viewport position, although the content is scrollable; improving its placement belongs with the navigation migration. Individual Google Maps destinations, image rights and provenance, full screen-reader use, physical devices, 200% zoom, Lighthouse, real network transfer/load timing, and field Web Vitals remain **unmeasured**. No verified multi-stop navigation route is offered.

## Phase 2B URL mapping decided before route edits

The following map is based on the Phase 2A content and the approved plan. It is temporary where a Phase 3 section does not yet exist. Hashes in this table are implemented as real target IDs during Phase 2B; no missing anchor is used.

| Old URL | Phase 2B destination | Reason |
| --- | --- | --- |
| `/vibes` | `/plan#rhythm` | The Phase 3 homepage RhythmPicker does not exist; the four working rhythm choices are in Plan. |
| `/areas` | `/discover?view=areas` | Working area cards and filters. |
| `/beaches` | `/discover?view=beaches` | Working beach cards and filters. |
| `/nightlife` | `/discover?view=night` | Working night view with return notes. |
| `/notes` | `/plan#tips` | A short practical-tips section will be added from supported, nonnumeric guidance. |
| `/map` | `/plan#map` | The existing schematic coast overview, labeled as nongeographic. |
| `/places` | `/discover?view=places` | Working place cards and save actions. |
| `/routes` | `/plan#routes` | The four working example routes, separate from saved stops. |
| `/archive` | `/discover?view=areas&area=nessebar` | No verified Then & Now section exists; this is the plan's explicit fallback and makes no historical claim. |

The repository currently has only `public/_redirects` with `/* /index.html 200`; README says the live demo is coming soon, and there is no confirmed host configuration. Client-side replacement routes will work under the Vite development/preview SPA fallback. A real host must serve the SPA entry for direct old URLs; host-specific HTTP redirects and their status codes cannot be claimed until the host is known and tested. Any future rule for a Phase 3 destination should be temporary (302/307), not a permanent 301.

## Phase 2B — three-page navigation and legacy URL migration

Phase 2B was implemented in the same `calm-motion-experiment` working tree at `21ce728`. The working tree was not reset. Its 18 original summer source edits and the completed Phase 0–2A work were the starting point; some edited legacy files were subsequently removed as part of this authorized migration, after their behavior and imports were reviewed. The active content pages are now `/`, `/discover`, and `/plan`. The nine former category URLs remain accepted through client-side replacement routes and resolve to the destinations in the table above. The homepage hero and its three entry cards now lead to the new pages. No Phase 3 sections or route claims were added.

### Changed and removed UI

| Files | Phase 2B result |
| --- | --- |
| `src/components/layout/Nav.tsx`, `Nav.css`, `Footer.tsx`, `Footer.css` | Replaced the nine-category directory with project identity/home, Discover, Plan, and BG/EN. The mobile menu exposes the same two content paths; language buttons remain visible in the mobile header. Active links use `aria-current`; the menu closes on choice, outside pointer, or Escape, and Escape restores focus to its trigger. The footer has identity, Discover, Plan, and copyright. |
| `src/pages/HomePage.tsx`, `src/i18n/copy.ts` | Moved the three lower cards to beaches in Discover, the old-town example in Plan, and the night example in Plan. Added concise BG/EN labels. The existing CoastHero actions already led to Discover and Plan. |
| `src/lib/guideContent.ts`, `src/pages/DiscoverPage.tsx`, `GuidePages.css` | Added a compact, keyboard-operable guide search over the curated entries. It accepts BG/EN intent terms, keeps the term in `?q=`, limits the first display to six results, shows an empty state, and retains details and save controls. Added a general food-pause entry drawn from the existing source record, with an explicit reminder to check current menus; it makes no vendor or price claim. |
| `src/pages/PlanPage.tsx`, `src/components/navigation/ScrollToTop.tsx` | Added real `#rhythm`, `#routes`, `#map`, and `#tips` targets. Hash navigation waits for lazy content, scrolls below the sticky header, and focuses the target. The coast overview remains explicitly schematic; the practical checks include return planning. |
| `src/App.tsx`, `src/lib/legacyRoutes.ts`, `src/types/index.ts` | Registered the nine client-side aliases with `replace`, retaining valid incoming `area` and `rhythm` parameters. Kept the shared four-stop state in memory and reduced its type to names and IDs, which are all the new pages need. No unchecked destination URL or geographic coordinates are carried into a navigation link. |
| `src/index.css`, `src/i18n/translations.ts` | Removed legacy-only CSS after a selector/consumer audit. Narrowed the legacy translation dictionary to the seven saved-stop place-name mappings still consumed by the LanguageProvider. New UI uses stable BG/EN keys under `data-no-translate`, so the MutationObserver does not translate it twice. |

The following dead source files were removed individually after checking the route table and imports: the nine wrappers `src/pages/{VibesPage,AreasPage,BeachesPage,NightlifePage,NotesPage,MapPage,PlacesPage,RoutesPage,ArchivePage}.tsx`; the ten sections `src/components/sections/{Vibes,Areas,Beaches,Nightlife,LocalNotes,MapPreview,PlacesExperiences,LocalRoutes,ThenNow,Hero}.tsx`; the eight UI files `src/components/ui/{GuideCommand,PlaceDetailDrawer,FieldGuide,PhotoFrame,SectionBackground,SectionIntro,SectionLabel,motion}.tsx`; `src/components/layout/{PageShell,PageHeader}.tsx`; `src/components/navigation/BackButton.tsx`; and `src/lib/guideSearch.ts`. The earlier Phase 0.5 CursorTrail deletion remains in the worktree. `src/data/`, all original media, the optimized hero media, `RouteTransition`, `ScrollToTop`, and `LanguageProvider` were retained. Historical archive dates and unverified image provenance were not carried into the new copy.

The global floating Guide was retired because its tested intents now have a home in Discover or Plan. In both languages, guide searches for a quiet beach found North Sunny Beach, Old Nessebar found four relevant entries, and a night plan found the night entry with a Plan link. An affordable-place search found the general food-pause card; its details tell visitors to compare current menus. The search form submitted with a physical Enter key sequence in headless Edge, and `?q=quiet+beach` showed one result. Opening a place's details still offers Add to plan; the saved stop appeared in Plan and was removable. No new search dependency was added.

### Phase 2B local browser verification

All checks below ran against the rebuilt local production preview in headless Edge. They establish client behavior under the local SPA fallback, not deployed server status codes.

| Capture | BG | EN |
| --- | --- | --- |
| Homepage at 360 / 1440 px | [360](baseline/phase-2b-home-bg-360.png), [1440](baseline/phase-2b-home-bg-1440.png) | [360](baseline/phase-2b-home-en-360.png), [1440](baseline/phase-2b-home-en-1440.png) |
| Open mobile navigation at 360 / desktop navigation at 1440 px | [360](baseline/phase-2b-nav-bg-360.png), [1440](baseline/phase-2b-nav-bg-1440.png) | [360](baseline/phase-2b-nav-en-360.png), [1440](baseline/phase-2b-nav-en-1440.png) |
| Discover beaches at 360 / 1440 px | [360](baseline/phase-2b-discover-bg-360.png), [1440](baseline/phase-2b-discover-bg-1440.png) | [360](baseline/phase-2b-discover-en-360.png), [1440](baseline/phase-2b-discover-en-1440.png) |
| Plan old-town example at 360 / 1440 px | [360](baseline/phase-2b-plan-bg-360.png), [1440](baseline/phase-2b-plan-bg-1440.png) | [360](baseline/phase-2b-plan-en-360.png), [1440](baseline/phase-2b-plan-en-1440.png) |

- At 360, 390, 768, and 1440 CSS px in BG and EN, the homepage, Discover areas, and Plan night rendered with no horizontal overflow. The full-page captures above were visually inspected; none showed an overlapping floating control. The new pages had zero fixed-position buttons.
- The three core tasks each reached a useful result in **two deliberate choices** from the homepage in both languages: Discover → Sveti Vlas showed a quieter area; Plan → Old town showed the Nessebar walk; Plan → Night showed the night example and return reminder. From the mobile navigation, Discover → Beaches exposed the quieter North Sunny Beach card, while Plan → Old town and Plan → Night exposed the same examples and return guidance. The mobile menu trigger itself was treated as opening navigation, not a content choice.
- All nine legacy paths in the mapping table opened directly in the local production preview and resolved to the expected new URL. The `#rhythm`, `#routes`, `#map`, and `#tips` targets existed and were focusable. `/areas?area=sveti-vlas` preserved the valid area; `/routes?rhythm=night` selected the night example. Direct `/plan#map` and refresh focused the overview below the sticky header. Back/forward and refresh retained a Plan rhythm; invalid Discover view/area and invalid Plan rhythm fell back to useful defaults. A valid empty filter (`night` plus `elenite`) showed its reset action.
- The mobile menu closed with Escape and returned focus to the trigger. A real Tab press exposed a visible 3 px focus outline; the Discover link reported the active state. BG/EN controls updated navigation and page copy without double translation. Emulated reduced motion matched and the new navigation/filter controls did not animate.
- Four distinct stops were saved from Discover. Plan showed all four, a fifth save was disabled with a visible limit message, and removing a stop reduced the count to three. BG saved names rendered in Cyrillic. Stops persist only during SPA navigation; full reload can clear them, as documented. There are no Google Maps links for unchecked stops and no promised multi-stop route.
- `Show more` in the Places view revealed the seventh card after the initial six. Search results, empty states, detail disclosure, save action, URL filters, and the selected Plan rhythm were checked in both languages. The old floating Guide and drawer were absent.

Final `npm.cmd run build`: **exit 0**; `tsc -b && vite build` succeeded with Vite v8.0.14, 2,180 modules transformed, built in 484 ms. The entry JS artifact was 435.02 kB (138.89 kB gzip); CSS was 24.30 kB (5.43 kB gzip). Final `npm.cmd run lint`: **exit 0**; `eslint .` emitted no diagnostics. These are build artifact measurements, not network transfer or loading performance. `git diff --check` exited 0 with line-ending conversion notices and no whitespace errors.

The actual deployment host remains **unconfirmed**. `public/_redirects` was left as its existing SPA fallback because Netlify was not established. On the eventual host, configure an equivalent SPA entry fallback for direct old URLs, and add specific temporary 302/307 redirects before that fallback if server-side redirects are desired. Deployed direct loading, HTTP status codes, SEO effect, physical-device behavior, screen-reader behavior, 200% zoom, image rights/provenance, Lighthouse, field Web Vitals, network bytes, and load timing remain **unmeasured**. The `/archive` fallback offers a useful Nessebar area view but does not reproduce the historical archive; a source-verified Then & Now section is still Phase 3 work. The `/vibes` rhythm choices likewise live in Plan until the Phase 3 homepage section exists.

### Phase 2B search closure before the Phase 3 checkpoint

The local production preview was checked again through headless Edge against the actual `/discover?q=` page in BG and EN. Every query rendered a useful card without the removed floating Guide. No additional search implementation was needed.

| Intent | EN query and result | BG query and result |
| --- | --- | --- |
| Quiet beach | `quiet beach` → North Sunny Beach | `тих плаж` → Северен плаж, Слънчев бряг |
| Old Nessebar | `Old Nessebar` → four relevant cards, including Old Nessebar; the detail has a Plan link | `Стария Несебър` → four relevant cards, including Старият Несебър; the detail has a Plan link |
| Night plan | `night plan` → Night Clubs with `/plan?rhythm=night` available in its detail | `нощен план` → Нощни клубове with the same Plan destination |
| Affordable place | `affordable place` → Simple food pause | `достъпна храна` → Лесна спирка за храна |

The food-pause entry remains a general suggestion to compare current menus. Its source does not establish a current price or vendor. The input is a labeled native search field in a `role=search` form with a submit button; the earlier Phase 2B test also verified Enter submission. Saved-stop actions remain inside relevant details.

## Phase 3 — homepage visual story

Before Phase 3 application edits, the 18 original summer changes plus Phases 0–2B were reviewed as one combined state and committed locally on the new `redesign-phase3` branch. The checkpoint is **`810e0e4` — `Checkpoint summer changes and redesign phases 0-2B`**. Its 61 reviewed paths include the plan, baseline text, source changes, intentional legacy deletions, and four hero WebP assets required by the application. `dist`, temporary browser profiles/scripts, unrelated local material, and generated screenshot captures were excluded. This is explicitly a combined checkpoint, not a Phase 2B-only commit. It was not pushed. The plan's three trailing Markdown spaces were changed to blank-line paragraph breaks so the staged `git diff --check` passed; its version and design decisions were unchanged.

Phase 3 replaces the generic three-card homepage block with the requested journey: **CoastHero → RhythmPicker → CoastChapters → PlaceStory → PlanTeaser**. `/discover`, `/plan`, their saved-stop state, data, and other eight legacy URL mappings are unchanged. `/vibes` now replaces to the real `/#rhythm` section; `/archive` still opens useful Nessebar area content without a historical claim.

| Changed file(s) | Phase 3 result |
| --- | --- |
| `src/pages/HomePage.tsx`, `HomePage.css` | Composed the five sections and removed the remaining generic entry-card grid and its styles. |
| `src/components/sections/RhythmPicker.tsx`, `.css` | Four keyboard and touch selectable options, visible `aria-pressed` state, and separate working Discover-filter and Plan-rhythm actions. Framer Motion crossfades already loaded images in 380 ms; reduced motion switches immediately. No autoplay or horizontal layout is used on mobile. |
| `src/components/sections/CoastChapters.tsx`, `.css` | Four source-backed area summaries and direct area-filter actions. At ≥768 px, CSS sticky imagery changes with IntersectionObserver and a 460 ms fade. Below 768 px, three coastal images appear in normal document flow; Elenite uses a navy typographic panel instead of an unverified place photograph. All chapter images are decorative, with no exact-location alt claim. |
| `src/components/sections/PlaceStory.tsx`, `.css` | Added a contemporary walking highlight for Nessebar and a places action. No archive date, image comparison, or rights claim was introduced. |
| `src/components/sections/PlanTeaser.tsx`, `.css` | Added a broad navy section with four short route links and a separate `/plan` action, without white cards. Its compass needle uses only −10°, −3°, +5°, or +11° on hover/focus and is fixed at 0° under reduced motion. Framer Motion reveals the route rows when viewed, with static reduced-motion content. |
| `src/components/sections/CoastHero.css`, `src/i18n/copy.ts` | Replaced generic BG/EN hero wording with Sunny Beach as the starting point; shifted the crop and confined the stronger shade to copy-bearing parts of the image. Added explicit BG/EN copy for every new section under `data-no-translate`. |
| `src/lib/legacyRoutes.ts`, `src/components/navigation/ScrollToTop.tsx` | Changed `/vibes` to `/#rhythm`. A delayed focus restoration handles the old route transition replacing a focused section, without taking focus from a user-selected control. |
| `src/assets/optimized/coast-*.webp` | Added five resized WebP variants of existing project PNGs for rhythm/chapter imagery. The original PNGs remain. |

The five secondary images were resized from the existing PNGs locally in headless Edge using Canvas 2D `imageSmoothingQuality='high'` and WebP quality `.78`; no image was generated. These are file sizes, not measured transfer bytes.

| Output | Dimensions | Bytes |
| --- | ---: | ---: |
| `coast-beach-1200.webp` | 1200 × 900 | 184,742 |
| `coast-nessebar-1500.webp` | 1500 × 643 | 124,766 |
| `coast-marina-1300.webp` | 1300 × 732 | 132,598 |
| `coast-night-1300.webp` | 1300 × 732 | 130,556 |
| `coast-day-1200.webp` | 1200 × 900 | 188,868 |

### Phase 3 visual review captures

The four full-page screenshots below were captured at the named CSS viewport width with images decoded before capture. Focused screenshots show the actual sticky chapter state during scrolling. A full-page browser capture represents one sticky-image moment rather than every chapter transition.

| Capture | BG | EN |
| --- | --- | --- |
| Full homepage, 360 / 1440 px | [360](baseline/phase-3-home-bg-360.png), [1440](baseline/phase-3-home-bg-1440.png) | [360](baseline/phase-3-home-en-360.png), [1440](baseline/phase-3-home-en-1440.png) |
| Focused hero | [BG 360](baseline/phase-3-hero-bg-360.png) | [EN 1440](baseline/phase-3-hero-en-1440.png) |
| Focused rhythm picker | [BG 360](baseline/phase-3-rhythm-bg-360.png) | [EN 1440](baseline/phase-3-rhythm-en-1440.png) |
| Focused chapters | [BG 360](baseline/phase-3-chapters-bg-360.png) | [EN 1440](baseline/phase-3-chapters-en-1440.png) |
| Focused plan teaser | [BG 360](baseline/phase-3-teaser-bg-360.png) | [EN 1440](baseline/phase-3-teaser-en-1440.png) |

Additional first-viewport crop checks: [EN 390](baseline/phase-3-hero-en-390.png), [EN 768](baseline/phase-3-hero-en-768.png), [EN 1024](baseline/phase-3-hero-en-1024.png). The 360 and 1440 px BG/EN captures and these three intermediate crops were visually inspected. Cyrillic text rendered correctly; the Elenite panel contained no substitute photograph.

### Phase 3 browser checks

- The local production preview rendered the full journey at **360, 390, 768, 1024, and 1440 CSS px** in BG and EN. `documentElement.scrollWidth` was 345, 375, 753, 1009, and 1425 px respectively, each below its viewport width because of the vertical scrollbar; no horizontal overflow was observed. `main.innerText` yielded **274 EN** and **239 BG** whitespace-separated words at all widths, excluding navigation/footer but including visible labels and action text.
- All **16** combinations of four selected rhythms × two actions × two languages were clicked and reached their exact Discover filter or Plan rhythm. Emulated touch at 390 px selected Night and exposed its two correct actions. A real ArrowRight key changed the selected button and moved focus, with a 3 px outline; a full Enter key event selected Sunset. Switching EN→BG kept Sunset selected and updated its copy without double translation. The night-image opacity progressed from 0 to .727 after 190 ms and to 1 after 490 ms, consistent with the configured 380 ms crossfade.
- At 1024 px, the chapter visual computed as `position: sticky`; scrolling Sveti Vlas into view selected its chapter and completed the image fade. At 390 px, the sticky image was hidden and all four mobile visual slots were in normal flow. The route teaser needle reached +11° on focus. Under emulated reduced motion, the hero transform was `none`, the selected rhythm image was fully visible, and the needle was static with an effectively zero CSS transition.
- `/vibes` directly opened `/#rhythm`, with the target focused and its top at 88 px below the sticky navigation after the route transition settled. The other eight legacy aliases directly opened their existing Phase 2B destinations in the local preview. No server-side redirect status or deployed host behavior was claimed.
- The three PLAN.md tasks passed in **two deliberate content choices** from both the hero and navigation, in both languages: Discover → Sveti Vlas showed the calmer area; Plan → Old town showed the Nessebar walk; Plan → Night showed the evening example with an explicit return note. The mobile menu opening itself was not counted as a content choice.
- A conservative image-background sample every 3 px across the heading, paragraph, and secondary-action bounding boxes, with text temporarily hidden in local screenshots, measured minimum contrast across all ten width/language combinations of **5.6:1** for the large heading, **7.14:1** for the paragraph, and **8.25:1** for the secondary action. This checks the brightest background pixel within each box, not a complete accessibility audit. The existing navy text on the gold primary action was calculated at 6.15:1 in Phase 1.

Final `npm.cmd run build`: **exit 0**; `tsc -b && vite build` succeeded with Vite v8.0.14, 2,193 modules transformed, built in 412 ms. The entry JS artifact was 438.56 kB (139.90 kB gzip), the shared CSS artifact 24.16 kB (5.41 kB gzip), and the homepage CSS artifact 10.62 kB (2.52 kB gzip). Final `npm.cmd run lint`: **exit 0**; `eslint .` emitted no diagnostics. `git diff --check`: **exit 0**, with LF-to-CRLF conversion notices and no whitespace errors. These are artifact sizes, not measured page transfer or load performance.

Image authorship, license, authentic-photo status, and precise locations remain **unverified** for both original and resized media. In particular, the visually Nessebar-like and marina images are used as unlabeled atmosphere, not proof of a location. The archive candidate still lacks verified date, source, rights, and comparable image; `/archive` therefore remains mapped to contemporary Nessebar content. Physical devices, screen readers, 200% zoom, deployed URL responses, real transfer/load timing, Lighthouse, and field Web Vitals remain **unmeasured**. No optional GSAP work or Phase 5 work was started.


## Phase 5 — media, delivery, accessibility, and local evidence (2026-09-29)

### Scope and preservation

Preflight before Phase 5 confirmed Git root C:\Users\Administrator\SunnyBeachProjects\sunny-beach-beyond, branch redesign-phase3, and HEAD 810e0e4f76d1 (Checkpoint summer changes and redesign phases 0-2B). The uncommitted tracked Phase 3 diff was seven files: docs/baseline.md, src/components/navigation/ScrollToTop.tsx, src/components/sections/CoastHero.css, src/i18n/copy.ts, src/lib/legacyRoutes.ts, src/pages/HomePage.css, and src/pages/HomePage.tsx; it had 157 insertions and 145 deletions, with git diff --check exit 0. Phase 3 also had untracked component sources, five secondary WebPs, and screenshots. All of that work was preserved. The owner-supplied JPEG was already present at src/assets/section-backgrounds/elenite-coast-aerial.jpg (1297 x 656, 252,590 bytes). No commit, reset, restore, clean, push, deployment, Phase 6, or optional GSAP work was performed.

[Media credits](media-credits.md) lists every active image candidate, source evidence, edits, and publication status. The images and favicon have unverified provenance or rights. A filename and missing EXIF are not proof of exact geography, authenticity, or permission. The Elenite original JPEG remains intact; its two local WebP derivatives are 1200 x 607 (94,460 bytes) and 640 x 480 (56,894 bytes). The mobile crop retains the shoreline and wooded hillside. The photograph is described by visible content in BG and EN; its precise location is unverified. Public release remains blocked until the owner supplies source, rights, and location evidence.

### Production image delivery

The production build uses a responsive hero picture: 640 x 900 mobile crop under 640 CSS px, and 960/1440/1672 px desktop candidates with sizes 100vw. It has intrinsic dimensions, localized visible-content alt, loading=eager, and fetchPriority=high. Lighthouse identifies that hero image as the actual LCP element on both profiles. All secondary image elements have loading=lazy, fetchPriority=auto, declared intrinsic dimensions, and decorative empty alt except the Elenite chapter image, which has descriptive BG/EN alt. Rhythm and chapter images have 700 px and larger srcset candidates with sizes; the Elenite mobile image is an intentional 640 x 480 art-directed crop. The desktop Elenite image is 1200 x 607 and lazy. /discover and /plan request no raster images. The browser audit captured currentSrc, loading, priority, alt, dimensions, and natural dimensions in [raw viewport data](baseline/phase-5-browser-audit.json).

The six final production Lighthouse reports below are lab measurements. The homepage mobile report transferred **493,818 bytes total**, of which **339,480 bytes** were image requests. The desktop report transferred **664,972 bytes total**, of which **510,634 bytes** were image requests. The hero request was **71,626 bytes mobile** and **148,052 bytes desktop**, both high priority. Other homepage image requests were low priority: beach 76,816, Nessebar 28,054, marina 46,020, night 43,998, and day 72,966 transferred bytes; desktop also requested Elenite 94,728 bytes. The raw local loopback request intervals for hero were 2.02 ms mobile and 2.57 ms desktop; the other images ranged 3.82–8.61 ms. These raw network intervals are not a mobile-network or field measurement. In the Lighthouse LCP breakdown, simulated hero resource-load duration was 2.23 ms mobile and 2.82 ms desktop; element render delay was about 330 ms. Browser lazy-loading still fetched several below-fold or visually inactive stacked images during a no-scroll lab run. They remain low priority; conditional rendering needs a separate visual transition review before changing that behavior.

An intermediate Phase 5 build before 700 px variants transferred 988,509 bytes mobile and 1,159,663 bytes desktop on /. The final build transferred **494,691 fewer bytes** in each profile. The five new 700 px files (beach, day, Nessebar, marina, night) were made from existing WebPs with Canvas at quality .78, and larger files and source PNGs remain. Lighthouse still estimates roughly 54 KiB mobile and 137 KiB desktop possible image-compression savings; that estimate includes images outside the first viewport, including a hidden desktop Elenite layer. Further compression was deferred because the measured transfer was already halved and image quality needs owner review. No unrelated image was generated.

### Repeatable Lighthouse lab results

Lighthouse **13.5.0**, headless Chrome **154.0.0.0**, Vite production preview on 127.0.0.1:4173, checked 2026-09-29. Run the checked-in [runner](baseline/run-phase5-lighthouse.mjs) after npm.cmd run build and npm.cmd run preview -- --host 127.0.0.1 --port 4173 --strictPort, with LIGHTHOUSE_MODULE set to a locally installed lighthouse/core/index.js for version 13.5.0. The runner writes six JSON reports. Mobile emulation: 390 x 844 CSS px, device pixel ratio 2, Lighthouse mobile user agent, simulated throttling (RTT 150 ms, throughput 1638.4 Kbps, request latency 562.5 ms, download 1474.56 Kbps, upload 675 Kbps, CPU slowdown 4). Desktop: 1440 x 900 CSS px, DPR 1, simulated throttling (RTT 40 ms, throughput 10240 Kbps, CPU slowdown 1). Local Chrome could not load external Google Fonts reliably, so the runner blocked fonts.googleapis.com and fonts.gstatic.com; fallback fonts were measured. This limits comparisons with a live host. Lighthouse reset browser storage per run.

| Route | Profile | Performance | Accessibility | LCP | CLS | TBT | Total transfer | Report |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| / | mobile | 92 | 100 | 3,081 ms | 0 | 1 ms | 493,818 B | [JSON](baseline/phase-5-lighthouse-home-mobile-final.json) |
| / | desktop | 100 | 100 | 808 ms | 0 | 0 ms | 664,972 B | [JSON](baseline/phase-5-lighthouse-home-desktop-final.json) |
| /discover | mobile | 96 | 100 | 2,306 ms | 0 | 0.5 ms | 151,743 B | [JSON](baseline/phase-5-lighthouse-discover-mobile-final.json) |
| /discover | desktop | 100 | 100 | 538 ms | 0 | 0 ms | 151,743 B | [JSON](baseline/phase-5-lighthouse-discover-desktop-final.json) |
| /plan | mobile | 96 | 100 | 2,307 ms | 0 | 0.5 ms | 151,171 B | [JSON](baseline/phase-5-lighthouse-plan-mobile-final.json) |
| /plan | desktop | 100 | 100 | 539 ms | 0 | 0 ms | 151,171 B | [JSON](baseline/phase-5-lighthouse-plan-desktop-final.json) |

The retained intermediate homepage reports ([mobile](baseline/phase-5-lighthouse-home-mobile.json), [desktop](baseline/phase-5-lighthouse-home-desktop.json)) were measured before the lazy-fallback and responsive-image fixes. Performance was 83 mobile and 88 desktop, accessibility 100 in both, and CLS about .217 in both. Lighthouse attributed the shift to the footer moving while lazy route content replaced the 40svh Suspense fallback. Increasing that fallback minimum height to 100svh removed the measured shift; all six final runs recorded CLS 0. The intermediate Discover and Plan reports remain local and are outside this checkpoint. These are lab results, not field Core Web Vitals p75. No real-traffic Web Vitals data was available.

Remaining diagnostics: the hero request is eager and high priority but is not discoverable in the initial HTML because HomePage is route-lazy; Lighthouse marks LCP discovery incomplete. Its unused-JavaScript estimate is 58–62 KiB; its render-blocking estimate is 450 ms mobile and 120 ms desktop, affected by the blocked external font stylesheets. The app does not hide content to chase these scores.

### Vite chunk review

A temporary sourcemap build inspected the entry chunk; the normal build was restored afterward. The current entry chunk is **439.13 kB uncompressed / 140.10 kB gzip**, so the earlier Phase 2B >500 kB Vite warning is absent. Approximate minified generated source-map spans in the 433 kB entry file were React DOM 179 kB, React Router 41 kB, Framer Motion/Motion 32 kB, React 8 kB, other dependencies 97 kB, app code 72 kB, Lucide 2 kB, with about 2 kB unmapped. These are composition estimates, not individual network transfers. The entry is requested on all three routes; route-specific pages remain separate chunks (HomePage 11.63 kB, DiscoverPage 5.31 kB, PlanPage 3.49 kB). The small measured TBT (0–1 ms) and absence of a >500 kB warning did not justify a new manual split. No library was added.

### Accessibility and visitor copy

A visible keyboard skip link now leads to a focusable main landmark in both languages. Browser keyboard events confirmed it was the first focus stop and Enter moved focus to main. Each page has one H1, ordered H2/H3 headings, header navigation, main, and footer; search is a labeled search landmark. Filters expose aria-current, rhythm buttons expose aria-pressed and respond to arrow keys, details expose aria-expanded and aria-controls, and saved-stop Remove names include the place. The mobile menu exposes aria-expanded; Escape closes it and returns focus to its button. Existing 3 px focus outlines and reduced-motion CSS were inspected; motion transitions in the new rhythm/chapter components use zero duration when reduced motion is requested. The visual review found readable hero text over its darkened photo. Automated Lighthouse accessibility was 100/100 for all six EN runs; that does not replace assistive-technology use.

The viewport runner checked /, /discover, and /plan in BG and EN at 360, 390, 768, 1024, and 1440 CSS px: 30 page/language/viewport combinations, with no document-level horizontal overflow; main headings were present in the captured DOM. A 720 x 450 CSS viewport at DPR 2, representing the layout width of a 1440 x 900 screen at 200% scaling, also had no horizontal overflow on any route. A [headless Chrome zoom-shortcut probe](baseline/run-phase5-zoom-probe.mjs) left the viewport and device scale unchanged, so **actual browser 200% zoom and physical devices remain unmeasured**. The raw checks and repeatable runner are [here](baseline/phase-5-browser-audit.json) and [here](baseline/run-phase5-browser-audit.mjs).

No screen reader was available for a tested pass. Exact local follow-up: build and start production preview; enable NVDA on Windows; open each route directly at both BG and EN; use Tab then Enter on the skip link; use H and landmark keys to inspect heading order and main/search/navigation; read hero and Elenite alt; Tab through filters, rhythm buttons, search, details, saved stops, and mobile menu; press Escape in the menu and confirm focus return; repeat with reduced motion and 200% browser zoom. Mark those outcomes only after observation.

The large Coast overview panel was replaced with a compact coast note. Its BG/EN text explains that the area names are a simple orientation aid, not a geographic map or directions, and asks visitors to check current transport. The implementation note promising map links after checks was removed. No unverified Google Maps destination or historical archive date was added. The note retains the #map legacy target.

### Task, route, and visual checks

The [interaction runner](baseline/run-phase5-interactions.mjs) and [results](baseline/phase-5-interaction-audit.json) checked the three core tasks: a calmer Sveti Vlas area, an Old Nessebar walk, and a night example with a return reminder. All four rhythm actions produced the expected Plan rhythm; keyboard ArrowRight moved focus and active state. Search submitted by actual Enter, and Nessebar/quiet/night/empty intentions returned relevant or empty results. Saving four distinct stops reached 4/4, further save buttons were disabled, Plan showed four, and Remove reduced the list to three. BG/EN switching was checked on all three routes; heading and Elenite alt were localized. In BG, the skip link was also the first keyboard stop on all three direct routes and Enter focused main content. The nine legacy paths all loaded directly on local preview and reached their specified client-side destination: /vibes to /#rhythm; /areas to /discover?view=areas; /beaches to /discover?view=beaches; /nightlife to /discover?view=night; /notes to /plan#tips; /map to /plan#map; /places to /discover?view=places; /routes to /plan#routes; /archive to /discover?view=areas&area=nessebar. **Real deployed-host redirect status codes remain unverified.**

The Elenite [BG mobile after](baseline/phase-5-elenite-after-bg-390.png), [EN mobile after](baseline/phase-5-elenite-after-en-390.png), [BG desktop after](baseline/phase-5-elenite-after-bg-1440.png), and [EN desktop after](baseline/phase-5-elenite-after-en-1440.png) were visually inspected; coast and wooded hillside remain visible. Matching [BG mobile before](baseline/phase-5-elenite-before-reconstructed-bg-390.png) and [EN desktop before](baseline/phase-5-elenite-before-reconstructed-en-1440.png) use the previous typography panel reconstructed in the browser from the existing class, not a historical capture. The focused Plan note has matching [390 after](baseline/phase-5-plan-map-after-en-390.png), [390 before reconstruction](baseline/phase-5-plan-map-before-reconstructed-en-390.png), [1440 after](baseline/phase-5-plan-map-after-en-1440.png), and [1440 before reconstruction](baseline/phase-5-plan-map-before-reconstructed-en-1440.png). The before reconstructions are labeled as such and were made without changing source files.

### Exit checks and release blockers

The final npm.cmd run build completed successfully with Vite 8.0.14, 2,200 transformed modules, and no >500 kB chunk warning. npm.cmd run lint completed with exit 0 and no ESLint diagnostics. git diff --check completed with exit 0. The production image and route/browser results above come from this Phase 5 working tree; no deployment or push was performed.

Public release remains blocked by unverified image/graphic source and publication rights and unverified precise place claims for photographs. Also unmeasured: a physical screen-reader pass, actual 200% browser zoom, physical-device checks, field Core Web Vitals p75, and real-host redirect status codes. The owner must supply media source, photographer/owner, license or written permission, attribution terms, and location evidence before publication.

## Discover results and back-to-top checkpoint review (2026-09-29)

The Discover results now use the visible result count to set their layout: one compact centered result, two balanced results, and three results without an unused fourth grid slot. Generic white result cards were replaced by a lighter editorial treatment; titles, short descriptions, inline details, and saved-stop controls remain. The 20 view × area combinations were checked. Only Night + Nessebar and Night + Elenite have zero entries. Their compact empty states offer real alternatives with accurate counts, and zero-count filter badges warn before selection without blocking direct links.

The [viewport audit](baseline/ux-after-audit.json), produced by the [screenshot runner](baseline/run-discover-ux-screenshots.mjs), records one-, two-, three-, and zero-result states and the bottoms of /, /discover, and /plan in BG and EN at 360, 390, 768, and 1440 CSS px. All 56 after checks had no document horizontal overflow. Representative before/after captures: [one before](baseline/ux-before-one-en-1440.png) / [after](baseline/ux-after-one-en-1440.png); [two before](baseline/ux-before-two-bg-768.png) / [after](baseline/ux-after-two-bg-768.png); [three before](baseline/ux-before-three-en-1440.png) / [after](baseline/ux-after-three-en-1440.png); [zero before](baseline/ux-before-zero-bg-390.png) / [after](baseline/ux-after-zero-bg-390.png); [Plan footer before](baseline/ux-before-bottom-plan-en-390.png) / [after](baseline/ux-after-bottom-plan-en-390.png). Additional after views: [one BG 390](baseline/ux-after-one-bg-390.png), [two EN 390](baseline/ux-after-two-en-390.png), [three BG 768](baseline/ux-after-three-bg-768.png), [zero EN 1440](baseline/ux-after-zero-en-1440.png), [home footer BG 390](baseline/ux-after-bottom-home-bg-390.png), [Discover footer BG 390](baseline/ux-after-bottom-discover-bg-390.png), [two details EN 390](baseline/ux-after-two-detail-en-390.png), [three details EN 1440](baseline/ux-after-three-detail-en-1440.png), and [seven results EN 1440](baseline/ux-after-seven-en-1440.png). The [detail capture runner](baseline/run-discover-ux-details.mjs) reproduces the last three. Other generated screenshots remain in the local working tree and are not needed to understand this checkpoint.

The [interaction runner](baseline/run-discover-ux-interactions.mjs) and its [results](baseline/ux-interaction-audit.json) checked direct filtered URLs, EN refresh and browser back/forward, inline details via keyboard Enter, and saved stops through the four-stop limit. The shared back-to-top button was checked at 390 px in BG on all three pages: hidden at scrollY 0 and 899, visible at 901, usable above the footer, and hidden again after returning to the top. Its keyboard focus had a visible 3 px outline. A normal click requested smooth scrolling; reduced-motion emulation returned to the top without smooth scrolling and focus moved to the header brand. The accessible names are localized in source. Equivalent EN interaction checks, physical-device touch, and manual visual inspection of every individual capture remain unmeasured. An attempted emulated touch check timed out and is not counted as passing. The failed exploratory touch script remains local, outside this checkpoint.

For this checkpoint, `npm.cmd run build`, `npm.cmd run lint`, `git diff --cached --check`, and `git diff --check` are rerun immediately before the local commit; their outcomes are reported with that commit rather than inferred from earlier checks. Public release remains blocked by the media rights and location evidence described above.

## Creative pass completion (2026-09-30)

This continuation starts from local checkpoint `0fb79002ce4e949b4f06a8f985bd7531ea0e364b` on `redesign-phase3`. The 55 earlier untracked files listed in [preserved-untracked.json](creative-pass/preserved-untracked.json) were rehashed: **55 present, 0 changed**. No Git state was changed. The source changes remain uncommitted. [Saved reference observations](creative-pass/references.json) and [detail observations](creative-pass/reference-details.json) were reused; the reference sites were not researched again.

### Visual implementation

- Home keeps the clearer panoramic hero, concise BG/EN title and two actions. A semantic space separates the title phrases. The strengthened token-based navy overlay protects text on the lightest tested crops. The image has a short scale settle; all primary text and actions are immediately present. Four rhythm choices retain arrow-key navigation, explicit places/plan links, and a short image crossfade. Coast chapters keep the compact desktop sticky image and natural mobile flow. Nessebar uses a warm token-mixed background and an original decorative SVG. The final Plan teaser shows its route lines immediately, with a short horizontal entrance that is disabled for reduced motion.
- Discover and Plan use the same cream header treatment, type hierarchy and original code-native nautical marks. Discover retains its compact 1/2/3/0 result layouts. Plan separates the example route from the personal saved list; its visual `n/4` counter has a separate localized screen-reader phrase, “Saved stops: n of 4” / “Запазени спирки: n от 4”.
- The mobile brand no longer truncates. Repeated CSS selectors were consolidated, creative-pass hard-coded navy/cream/gold values were replaced with project tokens, and the outdated archive-style metadata description was corrected. No new raster asset, dependency, venue, coordinate, archive claim, or map destination was introduced.

The saved reference study informed limited choices: Son Daven (restrained place identity and section rhythm) in the day sequence; Faith Ibiza (strong first photograph and evening contrast) in Hero/Night; White Desert (few navigation choices and journeys) in Nav/Plan; Pier88 (day progression) in the section order; Velaa (space and quiet framing) in Hero/Rhythm; KUBE (large frame and short category labels) in Rhythm/Discover; Tandjung Sari (place-specific story) in Nessebar; ERA Residence (type/image alternation) in Coast Chapters; GetLayers (bounded hover/focus feedback) in the compass and links. KUBE’s hero media was blocked in the saved browser research, and Tandjung’s cookie overlay limited deeper visual review. No reference media or layout was copied.

### Final-build visual and functional evidence

The final production bundle has `index-BTZg9znM.js`, `HomePage-DB0wYZc8.js`, `GuidePages-vEzF1nDv.css`, and `HomePage-C1iqGOgU.css`; `dist/index.html` SHA-256 is `52FC7DF1DDC66C11421DD8B4AE7FD06901311B52033B1AEE1D1858FB9A970609`. Browser checks used the local production preview at `127.0.0.1:4173`, headless Chrome 154. The [final interaction runner](creative-pass/verify-built.mjs) and [results](creative-pass/built-interaction-results.json) cover **40/40** view × area combinations across BG and EN, **32/32** one-, two-, three-, and zero-result states at 360, 390, 768 and 1440 CSS px, and **24/24** route/language/width footer cases. All 32 result states had no horizontal overflow. Filter URLs, direct refresh, back/forward, keyboard Enter and Space on details, saving four stops, attempted fifth save, removal, three search intentions, four rhythm selections and both actions, BG/EN mobile menu Escape/focus return, and emulated menu touch passed. The nine legacy addresses reached their specified local client-side destinations; all four hash targets existed. This does not verify deployed HTTP redirect status codes.

The [task and contrast runner](creative-pass/tasks-contrast-built.mjs) and [results](creative-pass/built-tasks-contrast-results.json) show all **12/12** task paths: quieter Sveti Vlas, Old Nessebar walk, and night plan with return note, each from Home and main navigation in BG and EN within two content choices. The four Plan rhythm states passed in both languages. Across 24 page/language/width checks there was one H1 and main landmark, a skip link, no unnamed link/button, and no document horizontal overflow. The hero image was decoded and Cormorant Garamond/Inter were allowed to load before the sampled contrast check. The lowest conservative 4 px grid sample over the hero heading, eyebrow and body bounds was **5.52:1**; this is a lab pixel sample, not a physical-device or screen-reader test. [Font evidence](creative-pass/final-fonts.json) records loaded Cormorant Garamond and Inter faces in BG/EN at 390 and 1440 px. Earlier comparison captures blocked Google Fonts for repeatability, so their letter shapes differ.

BackToTop remained hidden at scroll 0 and below the one-viewport threshold, appeared after it, stayed clear of footer links, returned focus to the brand and hid again at top in all 20 cases tall enough to pass the threshold. At 768 and 1440 px, Discover was shorter than two viewports in both languages; it correctly remained hidden even at the footer. Where visible, keyboard focus had a 3 px outline, Enter worked, reduced-motion requested instant scrolling, and ordinary click requested smooth scrolling. Four shorter-page cases are recorded explicitly. This resolves the earlier verification timeout, which assumed every page could scroll past one viewport. Physical touch, screen reader, actual 200% browser zoom, field Core Web Vitals p75, and deployed redirects remain unmeasured.

Matching route/language/viewport comparisons include [Home before BG 390](creative-pass/before-home-bg-390.png) / [final BG 390](creative-pass/final-home-bg-390.png), [Home before EN 1440](creative-pass/before-home-en-1440.png) / [final EN 1440](creative-pass/final-home-en-1440.png), [Discover before BG 390](creative-pass/before-discover-bg-390.png) / [final BG 390](creative-pass/final-discover-bg-390.png), and [Plan before EN 1440](creative-pass/before-plan-en-1440.png) / [final EN 1440](creative-pass/final-plan-en-1440.png). The earlier before files used fallback fonts; the final files used loaded web fonts. Representative exact-build top captures are [Home BG 390](creative-pass/built-home-bg-390-top.png), [Home EN 1440](creative-pass/built-home-en-1440-top.png), [Discover BG 390](creative-pass/built-discover-bg-390-top.png), and [Plan EN 1440](creative-pass/built-plan-en-1440-top.png). Result states: [one BG 360](creative-pass/built-one-bg-360.png), [two EN 390](creative-pass/built-two-en-390.png), [three BG 768](creative-pass/built-three-bg-768.png), [zero EN 1440](creative-pass/built-zero-en-1440.png). Additional footer, chapter and full-route captures remain in the local working tree; the linked examples and [viewport report](creative-pass/final-viewports.json) are selected checkpoint evidence.

### Final-build Lighthouse mobile lab

Lighthouse 13.5.0 with Chrome 154, checked 2026-09-30 on local production preview. Same Phase 5 profile: 390 × 844 CSS px, DPR 2, Lighthouse mobile user agent, simulated RTT 150 ms, throughput 1638.4 Kbps, request latency 562.5 ms, download 1474.56 Kbps, upload 675 Kbps, CPU slowdown 4. Google Fonts URLs were blocked in this comparable lab run; fallback fonts were measured. The separate font/visual checks above allowed the actual fonts. These are lab scores, never field p75.

| Route | Performance | Accessibility | LCP | CLS | TBT | Total bytes | Report |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| / | 87 | 100 | 3,682 ms | 0 | 8 ms | 553,666 B | [JSON](creative-pass/built-lighthouse-home-mobile-final.json) |
| /, repeat | 87 | 100 | 3,682 ms | 0 | 7 ms | 553,666 B | [JSON](creative-pass/built-lighthouse-home-repeat-mobile-final.json) |
| /discover | 96 | 100 | 2,309 ms | 0 | 1 ms | 155,238 B | [JSON](creative-pass/built-lighthouse-discover-mobile-final.json) |
| /plan | 96 | 100 | 2,311 ms | 0 | 2 ms | 154,509 B | [JSON](creative-pass/built-lighthouse-plan-mobile-final.json) |

The Phase 5 Home lab was 92 / 3,081 ms LCP / 493,818 B; the creative pass Home is 87 / 3,682 ms / 553,666 B in both exact-build runs. Discover and Plan remain 96. The Home network list has the same 71,626 B high-priority hero request, plus a 57,162 B low-priority Elenite image that was outside the earlier lab's early-load range. The shorter chapter composition plausibly caused its earlier lazy request; this is an inference from the two request lists and changed geometry, not a field diagnosis. The hero is still eager and high priority, but Lighthouse marks it undiscoverable in initial HTML because HomePage is a lazy route. No content was hidden or photograph removed to chase the score. No >500 KB Vite chunk warning occurred.

### Exit checks and publication gate

`npm.cmd run build` exited **0** (Vite 8.0.14; 2,204 modules transformed), `npm.cmd run lint` exited **0**, and `git diff --check` exited **0**. No commit, push, deployment, Phase 6 case study, or reference-site media was added. The original photo and favicon provenance remain as [unverified in the media audit](media-credits.md). Public release is blocked until the owner supplies original sources/photographers, publication permission or license and attribution terms, and reliable location evidence for area-specific photographs, especially Elenite.

## Focused visual and destination content refinement (2026-09-30)

Started at Git root `C:/Users/Administrator/SunnyBeachProjects/sunny-beach-beyond`, branch `redesign-phase3`, HEAD `0fb79002ce4e949b4f06a8f985bd7531ea0e364b`. The prior creative-pass source edits, CoastMark files, assets, and older untracked evidence were preserved. All 55 files in [preserved-untracked.json](creative-pass/preserved-untracked.json) were rehashed at the end: 55 present and identical. The supplied `E:/Downloads/CONTENT.md` was read as an editorial draft; its unsupported coordinates, fixed chapter-stat template, five-panel timeline, cliff excursion, and current-service claims were not adopted. The existing [reference observations](creative-pass/references.json) were reused. KUBE's hero media and deeper Tandjung Sari browsing were limited in the saved reference study; no new reference media was used.

### What changed

- Shared bilingual editorial content in `src/data/areaStories.ts` now supplies the four Home chapter descriptions and the four Discover area summaries/profiles, so factual destination copy has one application source. Visible chapter descriptions are 27–35 words; expandable profiles are 79–99 words, with short activities and visitor-fit guidance. One compact sourced fact label appears for Sunny Beach, Nessebar, and Sveti Vlas. Elenite has no numerical claim. Area IDs, filtering, search, saved stops, and plan relationships are unchanged.
- Discover and Plan use a shorter shared cream introduction, smaller supporting marks, and tighter control spacing. In the 1440 × 900 production captures, Discover's first result begins around y=647 and the selected Plan example around y=400. Their full BG page heights changed from 1,637 to 1,463 px and 2,110 to 1,963 px respectively at this viewport. The 390 px layouts retain natural wrapping, 44 px minimum controls, and visible focus.
- Coast Chapters retain existing responsive images and a sticky desktop image. Article minimum height changed from 460 to 410 px with shorter padding. A separate up/down browser check confirms each displayed photo matches the centered chapter at 1440 px, while the four mobile articles keep their own image and reading order at 390 px.
- PlaceStory is now a compact walking invitation through streets, building detail, and waterfront, with one existing Nessebar action. Its large decorative mark was removed; the chapter carries the historical facts. The evening finale uses the existing night WebP variants as a lazy, below-fold image beside a short invitation and primary `/plan` action. It no longer repeats the full four-rhythm menu.
- `/plan#map` remains the legacy target but now describes a compact choice of four actual Discover area links. It no longer claims to display a schematic or directions. Visitors are still told to check current transport.

Changed application/documentation files in this task: `src/data/areaStories.ts`, `src/lib/guideContent.ts`, `src/i18n/copy.ts`, `src/components/sections/CoastChapters.tsx`, `src/components/sections/CoastChapters.css`, `src/components/sections/PlaceStory.tsx`, `src/components/sections/PlaceStory.css`, `src/components/sections/PlanTeaser.tsx`, `src/components/sections/PlanTeaser.css`, `src/pages/DiscoverPage.tsx`, `src/pages/GuidePages.css`, `src/pages/PlanPage.tsx`, `docs/media-credits.md`, and this file. `PlaceStory.tsx` was edited but now has no net difference from HEAD; the other pre-existing uncommitted changes remain. New verification scripts: `docs/creative-pass/capture-content.mjs`, `verify-content.mjs`, `tasks-contrast-content.mjs`, `check-content-chapters.mjs`, `check-content-details.mjs`, `check-content-fonts.mjs`, `lighthouse-content-home.mjs`, and `capture-content-responsive.mjs`. They reuse the existing `browser.mjs` and Lighthouse settings.

### Content claim provenance

Each listed page was checked individually on 2026-09-30. These sources support the named stable claims, not current business availability or photo rights.

| Destination and rendered claim | Checked source | Status |
| --- | --- | --- |
| Sunny Beach: approximately 8 km of beach; beach bars, water sports, restaurants and evening entertainment | [Nesebar municipality EN](https://www.visitnessebar.bg/dataen/77) and [BG](https://www.visitnessebar.bg/databg/77) | Checked 2026-09-30 |
| Nessebar: over 3,000 years; ancient remains, medieval churches, traditional houses; World Heritage inscription in 1983 | [UNESCO](https://whc.unesco.org/en/list/217) and [Bulgarian Tourism Ministry](https://www.tourism.government.bg/bg/tourist-destinations/2308/2457) | Checked 2026-09-30 |
| Sveti Vlas: eastern Balkan Mountain setting, beaches and restaurants; Marina Dinevi has 300 yacht berths | [Nesebar municipality](https://visitnessebar.bg/dataen/79) and [Marina Dinevi](https://www.marinadinevi.bg/en/marina/) | Checked 2026-09-30; yacht trips are an activity to inquire about locally, with no operator or availability claim |
| Elenite: coastal holiday complex on southern mountain slopes, greenery and built resort setting | [Bulgaria Travel / Ministry of Tourism](https://visitbulgaria.com/elenite/) | Checked 2026-09-30 for stable geography only; current access, hotels, beach, roads and trails unverified |

No coordinates, travel distances, entire-beach promenade claim, “most visited” claim, current Blue Flag status, operating hotel/spa claim, unverified trail, or Cape Emine cliff excursion was published. Descriptions of what may suit a visitor are editorial guidance, not guarantees.

### Production-browser evidence

The local Vite production preview at `127.0.0.1:4173` and headless Chrome 154 were used. [Matching before](creative-pass/content-before-viewports.json) and [final](creative-pass/content-final-viewports.json) captures used a 900 px viewport height, 390 and 1440 CSS px widths, BG/EN, and waited for `document.fonts.ready`. [Font evidence](creative-pass/content-final-fonts.json) records loaded Cormorant Garamond and Inter faces; unused declared faces can remain unloaded. Additional [360/768 viewport metrics](creative-pass/content-responsive-viewports.json) cover Home, Discover and Plan in BG/EN at 900 px height. The full `content-responsive-*-360/768.png` capture set remains local; the linked examples are selected checkpoint evidence. Representative inspected views are [Home BG 360](creative-pass/content-responsive-home-bg-360-top.png), [Discover EN 360](creative-pass/content-responsive-discover-en-360-top.png), [Plan BG 768](creative-pass/content-responsive-plan-bg-768-top.png), and [Home EN 768](creative-pass/content-responsive-home-en-768.png); the Old Town Plan tab wraps naturally at 768 px. All 12 route/language/width cases report no document-level overflow. The `content-after-*` intermediate captures preceded correction of a command-encoding error in four Bulgarian area titles and are superseded by `content-final-*`.

Matching examples: [Home BG 390 before](creative-pass/content-before-home-bg-390.png) / [final](creative-pass/content-final-home-bg-390.png), [Home EN 1440 before](creative-pass/content-before-home-en-1440.png) / [final](creative-pass/content-final-home-en-1440.png), [Discover BG 1440 before](creative-pass/content-before-discover-bg-1440-top.png) / [final](creative-pass/content-final-discover-bg-1440-top.png), [Discover EN 390 before](creative-pass/content-before-discover-en-390-top.png) / [final](creative-pass/content-final-discover-en-390-top.png), [Plan BG 390 before](creative-pass/content-before-plan-bg-390-top.png) / [final](creative-pass/content-final-plan-bg-390-top.png), and [Plan EN 1440 before](creative-pass/content-before-plan-en-1440-top.png) / [final](creative-pass/content-final-plan-en-1440-top.png). Full-page and top captures for all 12 matching route/language/width pairs remain local. The linked comparisons are selected checkpoint evidence.

[Interaction results](creative-pass/content-final-interaction-results.json) pass 40/40 view × area combinations across BG/EN, 32/32 one/two/three/zero-result states at 360/390/768/1440 px, 24/24 footer cases, and all nine local legacy mappings including `/map → /plan#map`. Direct URLs, refresh, back/forward, details with Enter/Space, four saved stops and attempted fifth, removal, three search intentions, four rhythm choices/actions, mobile menu Escape/focus return and emulated touch passed. The short Discover page at 768/1440 px never crosses the one-viewport BackToTop threshold; those four cases correctly remain hidden. In taller cases the button appears after the threshold, works near the footer, has visible keyboard focus, returns to the top, hides again, and respects reduced motion. No document-level horizontal overflow was found in those result states.

[Task, contrast and semantic results](creative-pass/content-final-tasks-contrast-results.json) pass 12/12 paths to a quieter beach, Old Nessebar walk, and evening plan, plus eight Plan rhythm states. Across 24 route/language/width checks at 360/390/768/1440 px, each has one H1 and main landmark, a skip link, named controls and no horizontal overflow. The sampled hero text contrast minimum is 5.52:1. [Chapter association](creative-pass/content-final-chapter-association.json) passes 22/22 down/up desktop and natural mobile image checks. [Area detail results](creative-pass/content-final-area-details.json) cover all four profiles in BG/EN without horizontal overflow; the associated `content-final-area-detail-*-390.png` captures remain local. These are local browser checks, not deployed redirect-status tests.

### Comparable Home mobile lab

[Lighthouse report](creative-pass/content-lighthouse-home-mobile-final.json), Lighthouse 13.5.0 / Chrome 154, checked 2026-09-30 against the production preview. Settings match the earlier creative-pass Home run: 390 × 844 CSS px, DPR 2, simulated RTT 150 ms, throughput 1,638.4 Kbps, request latency 562.5 ms, download 1,474.56 Kbps, upload 675 Kbps, CPU slowdown 4. Google Fonts URLs were blocked for this lab comparison; the visual captures allowed them. Scores are lab results, not field Core Web Vitals p75.

| Home mobile lab | Performance | Accessibility | LCP | CLS | TBT | Total bytes |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Prior [creative-pass build](creative-pass/built-lighthouse-home-mobile-final.json) | 87 | 100 | 3,682 ms | 0 | 7.5 ms | 553,666 B |
| This content build | 89 | 100 | 3,532 ms | 0 | 6.5 ms | 499,198 B |

The LCP element is the Home hero `picture > img` with `loading="eager"` and `fetchpriority="high"`; Lighthouse still reports that its request is not discoverable in initial HTML because Home is a lazy route. The previous low-priority Elenite mobile request (57,162 B transferred) did not appear in this run's early request set. The night image request remained low priority (43,998 B), and the hero transfer remained 71,626 B. The laboratory difference is consistent with which lazy images crossed the measurement window; it does not prove a field speed gain. No identified performance regression from this task required further optimization.

### Exit checks and limits

Final exit checks after the source changes: `npm.cmd run build` **0** (Vite 8.0.14, 2,205 modules transformed, no >500 KB warning), `npm.cmd run lint` **0**, and `git diff --check` **0** after correcting the documentation trailing blank line. The build and lint were rerun after the last source edit; the diff check was rerun after the last documentation edit. Screen-reader use, physical device touch, actual 200% browser zoom, field p75, and deployed HTTP redirect status remain **unmeasured**. The existing photographs (including Elenite and the newly reused night image) still lack verified photographer, exact location, original source, license and website-publication permission. [Media credits](media-credits.md) block public release until the owner supplies these.

### Checkpoint evidence selection (2026-09-30)

All locally linked screenshots, JSON reports and scripts in this document are included with the checkpoint. The many other generated captures and exploratory scripts remain intact in the local working tree and are not part of the checkpoint. The linked `preserved-untracked.json` is a local preservation inventory: its path list includes files deliberately left outside the checkpoint. Build output, browser profiles and caches are excluded. This work remains under review; the media rights and location evidence gate above still blocks public release.

### Historical Discover and Plan photographic layout verification (before saved-stop removal, 2026-09-30)

This section records the local, uncommitted Discover and Plan redesign after checkpoint `99d9cb2fe5c09e03be5e172a689d514a81ef3afa` on `redesign-phase3`. The production build was served at `http://127.0.0.1:4173/` by the existing Vite preview process. The previous content and creative-pass measurements above describe earlier builds; they are not a result for this redesign. The historical run used an earlier version of [verify-redesign.mjs](creative-pass/verify-redesign.mjs); its [machine-readable results](creative-pass/redesign-verification.json) and screenshots describe the previous interface. The script now writes a separate current report and does not reproduce the old saved-stop assertions. A separate direct run of the same browser helper checked all 20 view x area combinations in both languages (40 cases) and rapid choices.

- Discover now has a single selected detail panel after the result grid. The area cards use existing responsive WebPs; opening a second area replaces the panel, and closing it returns focus to its trigger. At 390 px, switching Nessebar to Sveti Vlas left one panel and one expanded trigger. Rapidly choosing three areas ended on Sveti Vlas with one panel; Escape returned focus to that area's trigger. No neighboring detail column or reserved blank grid cell was found in the inspected layouts.
- The 32 one-, two-, three- and zero-result cases across 360, 390, 768 and 1440 CSS px in BG and EN matched the expected counts and had no positive document-level horizontal overflow. At 768 px, `scrollWidth - innerWidth = -15` reflects the vertical scrollbar, not horizontal overflow; the runner was corrected to fail only on positive values. Zero-result cases offered links to real available results without altering the selected URL.
- Plan's beach, old-town, sunset and night links selected four distinct existing image assets and the corresponding itinerary and active URL in BG and EN at 390 and 1440 px (16 rhythm checks). Rapid old-town, sunset, night choices ended on one night image and the matching night itinerary. The default /, /discover and /plan pages had one main landmark and no positive horizontal overflow in BG/EN at 360 and 768 px; the Discover result cases also cover 1440 px.
- The filtered zero-state exit, URL refresh, browser back/forward, four saved stops, blocked fifth save, removal, and BG/EN switch with saved stops present passed in the local browser. Three search intentions returned results. The Home rhythm selector exposed both Discover and Plan actions for the night choice. All nine legacy mappings resolved locally; deployed HTTP redirect status remains unmeasured.
- At 390 px the mobile menu opened with Enter; Escape closed it and returned focus. A keyboard Tab sample reached a visibly focused button with a 3 px outline. Under emulated reduced motion, the sampled detail panel and Plan image had no active animation and BackToTop returned to y=0. On /, /discover and /plan at 390 px, BackToTop was hidden at the top, present near the footer, returned to the top, and disappeared again. A separate 24-case BG/EN footer check at 360, 390, 768 and 1440 px found no overlap with footer controls: BackToTop appeared in 20 cases; the four short Discover cases at 768/1440 px correctly stayed hidden because scrolling could not cross the threshold. Physical touch, a screen reader, 200% zoom, and field Core Web Vitals remain unmeasured.
- An interim browser capture revealed broken result-count text, a stray character in the saved-stop link and a `?` close symbol introduced by command encoding. All three were corrected in `DiscoverPage.tsx`; the final BG result count and close symbol were visually checked. The photo source, photographer, exact location and publication rights are still unverified; [media credits](media-credits.md) block public release.

Selected before/after views: [Discover detail EN 390 before](creative-pass/content-final-area-detail-en-nessebar-390.png) / [after](creative-pass/redesign-detail-en-390.png); [Plan EN 1440 before](creative-pass/content-final-plan-en-1440-top.png) / [after](creative-pass/redesign-plan-beach-en-1440.png). Additional inspected after views: [Discover one BG 390](creative-pass/redesign-state-one-bg-390.png), [two BG 390](creative-pass/redesign-state-two-bg-390.png), [three EN 1440](creative-pass/redesign-state-three-en-1440.png), [zero EN 1440](creative-pass/redesign-state-zero-en-1440.png), [Discover detail EN 1440](creative-pass/redesign-detail-final-en-1440.png), [Plan EN 360](creative-pass/redesign-plan-en-360.png), [Plan BG 768](creative-pass/redesign-plan-bg-768.png), [Plan night BG 390](creative-pass/redesign-plan-night-bg-390-final.png), and [Plan night EN 1440](creative-pass/redesign-plan-night-en-1440-final.png). Screenshots use the same browser helper; viewport heights were 844 or 900 CSS px as appropriate to each run.

Final exit checks for this state: `npm.cmd run build` exit **0** (Vite 8.0.14, 2,206 transformed modules; main JS 450.24 kB, below the 500 kB warning threshold); `npm.cmd run lint` exit **0**; `git diff --check` exit **0**. Git reported only LF-to-CRLF working-copy warnings for docs/baseline.md, docs/media-credits.md and src/pages/DiscoverPage.tsx. No commit, push or deployment was made.

### Focused Plan coast and saved-stop removal (2026-09-30)

This section supersedes the saved-stop behavior in the historical section above. The checked-out VISION.md v3 has no section 0.0 or D1-D6 labels; the explicit task supplied D1-D3 and was followed for this focused change. No homepage map, GSAP or unrelated redesign was started.

**Source and workflow.** The in-memory selectedStops state and callbacks in App, Discover Save controls/counter/limit/status, Plan saved section and Remove controls, the SavedStop type, Discover savePlace references, saved-only translator, copy keys, and CSS were removed. Stale saved-stop claims in index.html, README.md and the unused src/data/pageMeta.ts legacy map record were corrected without removing that record. Destination, venue, beach and itinerary records remain, as do Discover details, URL filters, search, four numbered example stops for each Plan rhythm and BG/EN switching. Discover Escape now closes an open detail even when focus remains on its trigger, then returns focus to that trigger. The pre-existing untracked guideMedia.ts was included in the local coast checkpoint because both Discover and Plan import it and the previous HEAD could not build without it.

**Coast section and motion.** Plan #map is now a meaningful "Continue along the coast" section. It uses four existing areaMedia image pairs and one real Discover area guide link per item, with the existing areaStories summary as its distinguishing sentence. At desktop width it is a 2 x 2 editorial arrangement; at mobile width it is a compact vertical list. Each item is one interactive link with a localized accessible name; its adjacent photograph is decorative because the linked text names the destination. Framer Motion now brings in the Plan heading, summary, stops and return note on the same 0.4 second rhythm as the photo. The navy itinerary remains visible, the initial text opacity is 0.72, rapid selection settles on the latest rhythm, and reduced-motion mode has zero-duration transitions.

**Exact task files.** Application: index.html, src/App.tsx, src/data/pageMeta.ts, src/i18n/LanguageContext.ts, src/i18n/LanguageProvider.tsx, src/i18n/copy.ts, src/i18n/translations.ts, src/lib/guideContent.ts, src/pages/DiscoverPage.tsx, src/pages/GuidePages.css, src/pages/PlanPage.tsx, src/pages/guideMedia.ts, src/types/index.ts. Verification: docs/creative-pass/verify-redesign.mjs, docs/creative-pass/plan-refinement-verification.json and the three after screenshots below. Documentation: README.md, docs/baseline.md and docs/media-credits.md. The pre-existing untracked docs/HANDOFF.md was read and preserved; it describes the older checkpoint.

**Production-preview verification.** The local Vite production build was served at http://127.0.0.1:4173 and checked with headless Chrome 154.0.8037.92 via the CDP helper. CSS viewports were 360 x 844, 390 x 844, 768 x 900 and 1440 x 900, DPR 1; Chrome mobile emulation was enabled below 768 px. BG and EN were checked at every width. The current [browser report](creative-pass/plan-refinement-verification.json) passed with no recorded errors:

- 32/32 one-, two-, three- and zero-result Discover cases had the expected counts, useful zero-result exits, no saved controls and no positive document overflow.
- 32/32 Plan rhythm choices had the matching URL, selected tab, distinct photo and four numbered stops; all four coast links and images loaded, each item had one link to its corresponding Discover guide, and #map remained present. Rapid old-town/sunset/night choices settled on one night photo, four stops and fully visible latest text.
- Across eight width x language cases, Discover detail opened with Enter and closed with Escape with focus returned; clicked view/area filters gave three actual results, BG/EN search returned results, and the coast link had a visible 3 px keyboard focus outline, opened with Enter, and supported history back.
- The zero-result exit, Discover refresh/back/forward and Plan rhythm refresh/back/forward passed in sampled 390 px flows. All nine legacy routes resolved locally, including /map to /plan#map and /routes to /plan#routes, with their target elements present. Deployed HTTP status codes were not tested.
- Mobile menu Enter/Escape/focus return passed at 360 and 390 px in BG and EN. In eight reduced-motion width x language cases, Plan photo/text transitions had zero duration and BackToTop returned instantly. Across 24 page x width x language footer cases, BackToTop was hidden at top; it appeared, did not overlap footer controls, had a visible focus outline, worked at the footer and hid again in 20 scrollable cases. The other four were short Discover pages at 768/1440 px that could not cross the one-viewport threshold and correctly kept it hidden.

The final exit checks after the source edits were npm.cmd run build **exit 0** (Vite 8.0.14, 2,206 modules, main JS 445.67 kB, no >500 kB warning), npm.cmd run lint **exit 0**, and git diff --check **exit 0**. The browser script exited **0**. The local implementation checkpoints are e02556e (saved-stop removal), db043eb (coast guides), and 382504a (motion, keyboard fix and evidence); no push or deployment was made. LF/CRLF conversion warnings were Git working-copy notices, not meaningful source differences.

**Selected before/after captures.** Matching full-page views: [Plan sunset BG 390 before](creative-pass/plan-focused-before-sunset-bg-390.png) / [after](creative-pass/plan-refinement-after-sunset-bg-390.png); [Plan night EN 1440 before](creative-pass/plan-focused-before-night-en-1440.png) / [after](creative-pass/plan-refinement-after-night-en-1440.png); [Discover detail EN 390 before](creative-pass/plan-focused-before-discover-en-390.png) / [after](creative-pass/plan-refinement-discover-en-390.png). Only three new screenshots were retained. The two Plan after captures and the Discover after capture were visually inspected; the other widths and languages were checked programmatically in Chrome without new captures.

**Limits and release block.** No screen reader, physical touch device, 200% zoom test, field Core Web Vitals p75, deployed redirect-status test or public-host check was performed in this task. Image source, photographer, exact location and website publication rights remain unverified, including the reused Elenite image. [Media credits](media-credits.md) block public release until the owner supplies source and rights evidence. After documentation checkpoint b281d6b, git status --short showed only the preserved untracked docs/HANDOFF.md; no tracked or staged changes remained.

### Plan "A drink in the area" venues (2026-09-30 to 2026-10-01)

**Scope and waiver.** A compact venue section was added to /plan immediately before "Continue along the coast". The checked-out docs/VISION.md still has no section 0.0 (D1-D6); for this task only, the owner waived that prerequisite. No D1-D6 decisions were invented and VISION.md is unchanged. The homepage and Phase 6 were not touched. The approved venues (2 / 1 / 2 / 2 by rhythm, LA PLAYA excluded) were used as given.

**Takeover of the interrupted Codex edit.** A usage limit had stopped Codex, leaving uncommitted work: a complete src/data/planVenues.ts, four copy keys, a venue section in PlanPage.tsx and CSS. Each file was inspected rather than trusting the session summary, and the work was kept and corrected:
- The Sale Marino English address "6 Zhana Chimbuleva St, Old Nessebar" was a transliteration that does not appear on the operator's site, so it was removed. The verified address is now shown exactly as published, in Bulgarian, marked lang="bg" in the English interface.
- The Palm Beach and Funny Pub descriptions did not match the operators' wording and were changed.
- The Maps link's accessible name did not start with its visible text, and the link opened a new tab without saying so. It is now a normal link.
- The section root lacked data-no-translate; it has been added.
- The KIMBO limitations now record the real access attempt.

The grep for selectedStops, SavedStop, onAddStop, onRemoveStop and the saved-stop copy keys still finds nothing in src/.

**Changed files.** src/data/planVenues.ts (new), src/i18n/copy.ts (plan.venuesTitle, plan.venuesNote, plan.openMaps, plan.mapsSearch in BG and EN), src/pages/PlanPage.tsx, src/pages/GuidePages.css. Verification: docs/creative-pass/verify-plan-venues.mjs, docs/creative-pass/plan-venues-verification.json and eight JPEG captures. Documentation: docs/baseline.md and docs/HANDOFF.md.

**Sources.** Each recorded operator URL was opened once on 2026-09-30, about 23:50-23:58 local time (UTC+3). Each venue shows one original BG/EN sentence giving only its type and locality. No hours, prices, ratings, atmosphere, programmes, distances or itinerary claims are shown, and there are no venue photos. The Palm Beach page lists hours; they were deliberately not used.

| Venue (displayed) | Primary source | Result | What it confirmed |
|---|---|---|---|
| Palm Beach Bar & Grill | [sunnybeachrestaurants.com/en/palm-beach-kontakti/](https://sunnybeachrestaurants.com/en/palm-beach-kontakti/) | opened | Name; "Bar & Grill"; "Sunny Beach Central Beach" |
| Beach Bar KIMBO | [facebook.com/BeachBarKimbo](https://www.facebook.com/BeachBarKimbo) | **failed**: HTTP 400 error page (curl, 2026-09-30 20:58 UTC); it had also failed in an earlier session | Nothing from the operator |
| Beach Bar KIMBO (secondary) | [Waze listing](https://www.waze.com/live-map/directions/bg/burgas/sunny-beach/beach-bar-kimbo?to=place.ChIJaUx8zhmfpkARETQE1KzWMmY) | opened, HTTP 200 | Listing name "Beach Bar KIMBO", Sunny Beach. Its street address is not operator-verified and is **not displayed**; neither is the search-indexed Glarus landmark. The candidate Google place ID is unverified. |
| Sale Marino | [sale-marino.com](https://sale-marino.com/) | opened | "Sale Marino — Гастро бар в Стария Несебър"; address "ул. Жана Чимбулева 6, Стария Несебър 8231", published in Bulgarian only. It is displayed as ул. „Жана Чимбулева“ 6, Стария Несебър. |
| NOTI Piano Bar | [marinadinevi.bg clubs and bars](https://www.marinadinevi.bg/en/services/clubs-bars/) | opened | Name; piano-bar venue "at Marina Dinevi" (Sveti Vlas) |
| Soul Beach | [dineviresort.bg bars](https://dineviresort.bg/en/experiences/bars/) | opened | Beach venue in Sveti Vlas. The heading is styled "SOUL BEACH"; the Marina Dinevi page above lists it as "Soul Beach". |
| The Funny Pub | [sunnybeachrestaurants.com/en/funny-pub/](https://sunnybeachrestaurants.com/en/funny-pub/) | opened | The page title reads "Funny Pub" and the body reads "The Funny Pub is a lively and fun restaurant in the heart of Sunny Beach", hence "Пъб-ресторант / A pub-restaurant". |
| Bedroom Beach Club | [coyotegroup.org/venues/bedroom-beach/](https://coyotegroup.org/venues/bedroom-beach/) | opened | Name; beach club; "Sunny Beach Resort, Cacao Beach" |

sunnybeachrestaurants.com is treated as the operator page for Palm Beach and The Funny Pub, as recorded in the earlier research. Whether it is the operator or a restaurant group's portal was not independently established. Current operation and seasonal opening were not verified for any venue.

**Maps links.** Every link is a Google Maps search URL (`mapsKind: "search"`); none is presented as a verified pin. The visible text is "Open in Google Maps" / "Отвори в Google Maps". The accessible name starts with that text and names the search, for example "Отвори в Google Maps — търсене: Palm Beach Bar & Grill, Слънчев бряг". There is no Maps script, API key or iframe.
- https://www.google.com/maps/search/?api=1&query=Palm%20Beach%20Bar%20%26%20Grill%20Sunny%20Beach%20Bulgaria
- https://www.google.com/maps/search/?api=1&query=Beach%20Bar%20KIMBO%20Sunny%20Beach%20Bulgaria
- https://www.google.com/maps/search/?api=1&query=Sale%20Marino%20Old%20Nessebar%20Bulgaria
- https://www.google.com/maps/search/?api=1&query=NOTI%20Piano%20Bar%20Sveti%20Vlas%20Bulgaria
- https://www.google.com/maps/search/?api=1&query=Soul%20Beach%20Sveti%20Vlas%20Bulgaria
- https://www.google.com/maps/search/?api=1&query=The%20Funny%20Pub%20Sunny%20Beach%20Bulgaria
- https://www.google.com/maps/search/?api=1&query=Bedroom%20Beach%20Club%20Sunny%20Beach%20Bulgaria

A plain curl of the KIMBO and Sale Marino URLs returned HTTP 200 from Google Maps ("Google Карти") after two redirects, with the query preserved. Google Maps builds its results with JavaScript, so the place each search resolves to was **not** checked. Only the URL construction and the fact that Google Maps accepts the request were verified.

**Motion correction.** The frame-sampled check found that the Plan itinerary text never animated on a rhythm change, contradicting the "Coast section and motion" paragraph above. RouteTransition wraps the page in `AnimatePresence initial={false}`, and Framer Motion blocks `initial` for every motion element that remounts beneath it. The earlier check only sampled the final state, so it passed anyway. Only the photo, which has its own AnimatePresence, cross-faded.

PlanPage now uses `useAnimate`: on each rhythm change the itinerary block and the venue list run keyframes from opacity 0.72 and y 8 px to 1 and 0 over 0.4 s, with the venues starting 0.08 s later, alongside the existing 0.4 s photo cross-fade. A newer rhythm, or a switch to reduced motion, completes any running animation first, so rapid changes settle on the latest state. The effect is skipped under reduced motion. The never-running per-stop stagger, which would have started stops at opacity 0, was removed.

**Verification.** [verify-plan-venues.mjs](creative-pass/verify-plan-venues.mjs) ran against `vite preview` of the working-tree build on :4787, using the installed headless Chrome over CDP with DPR 1, 360 x 780 (mobile emulation) and 1440 x 900 viewports, and Google Fonts blocked. The final run passed **183/183** checks ([machine-readable results](creative-pass/plan-venues-verification.json)):
- All four rhythms in BG and EN at 360 and 1440 px, loaded by URL parameter, showed the correct URL, active tab, venue count, names and order (2/1/2/2). Each showed the BG/EN title and note, data-no-translate, placement immediately before #map, and the correct locality or address. Each Maps link had the exact encoded URL, `data-maps-kind="search"`, no `target`, the exact visible text, an accessible name that starts with it, and a size of at least 44 x 44 px. There was no positive horizontal overflow.
- Layout: at 1440 px, two venues sit in two equal columns (626 px each, same top, list height equal to the tallest item). One venue fills the row with no reserved space. At 360 px the venues stack at full width.
- An unknown rhythm fell back to beach. Refresh on night, back to sunset and forward to night all passed. Five rapid clicks 30 ms apart settled on sunset with one photo, the sunset itinerary, and opacity 1 for photo, itinerary and venues.
- Frame sampling after a change showed 29 of 49 frames animating, with minimum opacity 0.72 for the venues and 0.746 for the itinerary, ending at 1. Under emulated reduced motion, all 48 sampled frames showed the final state.
- Pressing Tab from the last rhythm tab reached both beach Maps links in order, each with a 3 px solid :focus-visible outline.
- BackToTop never overlapped a Maps link or footer control. At 360 px it was visible at all 6 sampled link positions. At 1440 px it was hidden while the links were in view, because the page was not yet scrolled past one viewport, so overlap with links there is untested. It did not overlap footer controls at either width.
- The page contained no KIMBO street or Glarus text, no iframe, no Maps script and no API key.

**Captures.** There are four matching pairs, eight JPEGs (quality 68, 332 KB in total). Each is clipped from the bottom of the itinerary to the "Continue along the coast" heading. The "before" images come from a real production build of a clean `git archive` of c6d1060 served on :4788; they are **not reconstructions**. Headings show a Georgia fallback in both before and after images because the runner blocks Google Fonts.
- EN 1440 beach: [before](creative-pass/plan-venues-before-beach-en-1440.jpg) / [after](creative-pass/plan-venues-after-beach-en-1440.jpg)
- EN 1440 old-town: [before](creative-pass/plan-venues-before-old-town-en-1440.jpg) / [after](creative-pass/plan-venues-after-old-town-en-1440.jpg)
- BG 360 old-town: [before](creative-pass/plan-venues-before-old-town-bg-360.jpg) / [after](creative-pass/plan-venues-after-old-town-bg-360.jpg)
- BG 360 night: [before](creative-pass/plan-venues-before-night-bg-360.jpg) / [after](creative-pass/plan-venues-after-night-bg-360.jpg)

The EN 1440 beach, EN 1440 old-town and BG 360 night after images were visually inspected.

**Exit checks.** Checks run after the last source edit: `npm.cmd run build` exit **0** (Vite 8.0.14; main JS 446.38 kB, no >500 kB warning), `npm.cmd run lint` exit **0**, `git diff --check` exit **0**, and the browser script exit **0**.

**Uncertainties.**
- KIMBO's operator page, its current operation and its exact pin are unverified.
- The result each Maps search resolves to was not checked in a rendered browser.
- Seasonal opening was not verified for any venue.
- Not performed: screen reader, physical touch device, 200% zoom, 390 and 768 px widths for this section, and a deployed or public-host check.
- The media-rights block on public release is unchanged.

**Git status before the commit.** On `redesign-phase3` at c6d1060, level with origin: src/i18n/copy.ts, src/pages/GuidePages.css and src/pages/PlanPage.tsx were modified; src/data/planVenues.ts, docs/HANDOFF.md, the verification script and JSON, and the eight JPEGs were untracked. Git's LF-to-CRLF warnings are working-copy notices only. The commit was local only; nothing was pushed or deployed.

## Discover photo results and accessible details dialog — 2026-10-01

### Scope and initial state

Repository root `C:/Users/Administrator/SunnyBeachProjects/sunny-beach-beyond`, branch `redesign-phase3`, HEAD `80f214702c3fe6bcb0dcb165dfb203201a7058b9`; local `origin/redesign-phase3` also pointed to that commit. Full tracked/untracked status was **clean** at entry, so there were no CRLF-only modifications to correct. This task does not change Plan, planVenues.ts, Home, shared GuidePages.css, existing guide records, legacy mappings or VISION.md. The owner explicitly waived the missing D1–D6 prerequisite for this Discover task. No reset, restore, clean, branch switch, push, deployment, package installation or generated image was used.

Historical Discover checks and screenshots above describe the **previous shared details panel**, not this dialog. Earlier saved-stop assertions describe an interface that has already been removed; no saved-stop feature was reintroduced. A source search for `selectedStops`, `SavedStop`, `onAddStop`, `onRemoveStop` still returns no consumers. Original source images and previous evidence remain intact.

### Visible changes and implementation

- Existing coastal hero with a directional navy gradient behind its BG/EN title and short intro, pill search, three localized query examples. Velaa/KUBE's photographic hierarchy is applied by leading with the photo and keeping controls compact; no reference asset or layout was copied and research was not repeated.
- Four photographic view selectors with actual area-dependent counts; zero-result views are `aria-disabled`, have no zero badge, and do not silently change the selection. Existing zero-result deep links still show real recovery links. Areas hides the secondary area chips and result count; search results retain a count.
- Six beach cards use six distinct sources. Central/North/South Sunny Beach use three different existing daytime regional photos, each explicitly saying its exact stretch is unverified. Elenite also remains a regional image with unverified beach and rights. Vlas and Nessebar use the approved Commons photos, verified on their **own-file API metadata** and visually before repository inclusion. See [media-credits.md](media-credits.md).
- One whole-card button per result; 3:2 photo, label, existing summary, permanently visible Details/arrow, restrained border and focus/hover response. Records without photos use the installed Compass icon rather than invented imagery. Existing descriptions/practical facts are preserved.
- One result: centered max-1000 px editorial photo/text, stacked on mobile; text-only single is capped at650 px. Two: balanced columns where space allows. Three: three columns from1024 px; at768 px, the third is deliberately centered below the first pair. Six:3 columns wide /2 tablet /1 mobile. Four Areas are2×2 on desktop. All seven Places records are shown without a separate one-item “Show more”.
- Native dialog at the current viewport, 620 px right drawer at >=1024 px; full-width below. Its own scrolling and sticky close bar; ONE close button and Escape; forward/reverse Tab wrap; exact originating card focus return; body scroll lock with scrollbar-width compensation. Closing content remains present during the160 ms exit rather than becoming blank.
- `?detail=<id>` preserves view/area/q. UI open pushes history, browser back closes, forward/refresh restores; direct-link close removes only detail with replace. Invalid or filtered-out IDs are ignored. External filter/history changes close stale content and rapid IDs settle on the latest record.
- Son Daven's restrained purposeful transitions are applied to just the drawer/backdrop: desktop x32→0/240 ms; mobile y12→0/200 ms; backdrop160 ms. useAnimate avoids RouteTransition's suppression of descendant initial animations. The installed Framer useReducedMotion hook snapshots at mount; this dialog uses a live native preference subscription and sets reduced-motion final styles synchronously. No whole-page fade or new dependency.

### Changed-file inventory (explicitly staged, one local commit)

**Application source (6):** `src/pages/DiscoverPage.tsx`, `src/pages/DiscoverPage.css`, `src/components/ui/DiscoverDetailDialog.tsx`, `src/components/ui/DiscoverDetailDialog.css`, `src/data/discoverMedia.ts`, `src/i18n/copy.ts`.

**Required assets (4):** `src/assets/optimized/beach-vlas-commons-600.webp`, `beach-vlas-commons-1200.webp`, `beach-nessebar-commons-600.webp`, `beach-nessebar-commons-1200.webp`. The downloaded originals and raw API JSON stay in scratch, as documented in media-credits.md; the repository has the source URLs, attribution, derivative license, crop recipe and API evidence needed to reproduce them.

**Project documentation (3):** `docs/baseline.md`, `docs/media-credits.md`, `docs/HANDOFF.md`.

**Curated evidence (17), all under `docs/creative-pass/`:**

- Scripts: `capture-discover-dialog.mjs`, `prepare-discover-media.mjs`, `verify-discover-dialog.mjs`, `verify-discover-navigation.mjs`.
- JSON: `discover-commons-metadata.json`, `discover-dialog-verification.json`, `discover-navigation-verification.json`.
- Ten JPEGs, exact paths below. No node_modules, dist, cache, browser profile or temporary original was staged. Existing unrelated evidence was preserved, not restaged or removed.

### Actual production-preview verification

Tool **Chrome154.0.8037.92**, existing `browser.mjs` CDP helper, Vite production preview `http://127.0.0.1:4173`; height900 px, DPR1, mobile emulation below768 px, no network/CPU throttling. Preview was kept in its own running process, not awaited as a terminating command. The scripts record actual UTC timestamps and per-assertion evidence. These are local functional/layout tests, **not Lighthouse or field CWV measurements**.

| Test | Actual result |
| --- | --- |
| BG and EN ×360,390,768,1440,1920 px; 0,1,2,3,6 results | All50 state combinations checked by browser DOM/geometry and interaction assertions; count, composition, readable structure, recovery and no horizontal overflow pass. |
| First of6 beaches | Dialog is immediately in the current viewport, correct detail URL/title, appropriate width, background scroll locked without horizontal movement. |
| Keyboard | Forward and reverse Tab remain within dialog; Enter opens; Escape closes/removes detail; exact originating card receives focus with visible3 px outline. |
| Details/history/search/filters | BG/EN search examples return real records; clear/search/filter URLs, refresh, back/forward, invalid detail IDs, stale-filter close and rapid latest-ID selection pass. |
| Media | Six unique beach files; responsive srcset/sizes, lazy below-fold delivery, meaningful localized alt/captions; Commons source/license links visible; no dialog overflow in all10 language/width profiles. |
| Motion frames | Desktop real interpolated opacity/transform from~26 to242 ms, final opacity1/transform none by341 ms; mobile interpolated frames from~35 to202 ms, final by285 ms. This measures actual rendering, not merely motion props. Reduced-motion opens/closes immediately in all10 profiles, including a preference change after mounting. |
| Menu, footer, BackToTop | Mobile menu opens, Escape closes and returns focus; BackToTop appears after the first viewport, sits above the visible footer, scrolls to top and hides; no overflow. BG/EN, all5 widths for BackToTop/footer. |
| Local legacy URLs | All9 client-side mappings retain the exact destination and useful anchor; BG/EN at360/1440. `/map`→`/plan#map`, `/routes`→`/plan#routes`. No deployed redirect status claim. |
| Three visitor tasks | Beach choice→beach example day; Old Nessebar search/details→old-town day; Night details→night day. Correct rhythm URLs and scroll unlocked after leaving dialog; BG/EN at360/1440. |
| Long-content dialog / new touch targets | New search, chips, selectors and actions have >=44 px targets; actual CDP pointer opens a scrolled area card; long content scrolls inside the dialog, close remains visible, background stays fixed and Escape returns to that card. BG/EN at all5 widths. |

Commands to reproduce: `npm.cmd run build`, `npm.cmd run preview -- --host 127.0.0.1 --port 4173 --strictPort` (reuse the healthy server), `node docs/creative-pass/verify-discover-dialog.mjs`, `node docs/creative-pass/verify-discover-navigation.mjs`.

**Test defects found, not hidden:** the first run exposed native Tab cycling outside the dialog and the Framer mount-time reduced-motion snapshot; both were corrected without weakening assertions. The capture helper initially waited on unloaded offscreen lazy images; it now decodes only loaded images. The pointer harness initially clicked during global smooth scrolling and referenced innerHeight in Node; instant setup scrolling and the documented900 px viewport corrected those test errors. Final JSON files are the completed final runs, not the failed intermediate reports.

Image resource timing is recorded in discover-navigation-verification.json for the production-selected sources. Local resource requests take roughly1–3 ms, with several browser-cache/304 entries reporting0 encoded-body bytes and~300 transfer bytes. Such entries do **not** show that the underlying image weighs0 bytes. The two600 px Commons files weigh23,688/85,616 bytes; their1200 px counterparts78,624/343,896 bytes. The6.77 MB Nessebar original is never delivered by the app. These local cached timings cannot be generalized to mobile-network performance; no new Lighthouse or field p75 claim is made.

### Genuine visual evidence

Before captures came from the unchanged production build of80f2147, taken before application edits. After captures use the final production implementation. Same viewport900 px height and matching language/state per pair. **Ten compressed JPEGs only**, approximately0.81 MB total; all inspected visually, including both Commons derivatives. The visual review covers these selected scenes; it is not a manual screenshot review of all50 DOM-verified combinations.

- BG390 first-beach details: [before](creative-pass/discover-dialog-before-detail-bg-390.jpg) / [after](creative-pass/discover-dialog-after-detail-bg-390.jpg).
- EN1440 first-beach details: [before](creative-pass/discover-dialog-before-detail-en-1440.jpg) / [after](creative-pass/discover-dialog-after-detail-en-1440.jpg).
- BG768 one area result: [before](creative-pass/discover-dialog-before-single-bg-768.jpg) / [after](creative-pass/discover-dialog-after-single-bg-768.jpg).
- EN360 hero/controls: [before](creative-pass/discover-dialog-before-hero-en-360.jpg) / [after](creative-pass/discover-dialog-after-hero-en-360.jpg).
- [Vlas visible credits BG390](creative-pass/discover-dialog-photo-vlas-bg-390.jpg).
- [Six distinct beach photos EN1920](creative-pass/discover-dialog-six-en-1920.jpg).

### Limits and release blockers

**Unmeasured:** screen reader, physical touch hardware,200% browser zoom, non-Chrome engines, new Lighthouse scores, field CWV/p75, deployed HTTP redirects and independent exact geolocation of the Commons photos. To run a local screen-reader check: start the production preview; enable NVDA; open `/discover?view=beaches`; switch BG/EN before opening; activate the first Details card with Enter; confirm the dialog name, title, close control, image alt, description and example-day link; Tab/Shift+Tab through it, Escape, confirm the originating card; repeat for the Commons credits and a long area description.

The author/title/license declarations for the two Commons files are confirmed; the Nessebar campaign's Serbia metadata is inconsistent and explicitly recorded. Exact camera locations remain unverified. Existing local images, Elenite and favicon still lack rights evidence; **public release remains blocked** until the owner supplies sources, photographer/owner identity and permission or license. Regional captions do not confer rights. Plan venue sources and Maps search limitations remain unchanged.

### Final checks and Git outcome

| Final command | Exit code / actual result |
| --- | --- |
| `npm.cmd run build` | **0**; TypeScript and Vite8.0.14 pass; initial main JS448.44 kB (gzip143.26 kB), no >500 kB warning. |
| `npm.cmd run lint` | **0**, no errors or warnings. |
| `git diff --check` | **0**. |
| `git diff --cached --check` | **0**, all explicit staged paths checked. |
| `node docs/creative-pass/verify-discover-dialog.mjs` | **0**, **520/520**, no failures. |
| `node docs/creative-pass/verify-discover-navigation.mjs` | **0**, **92/92**, no failures. |

Reviewed staging: **30 task files (5 modified,25 added)**, exact list above; no unexplained source change, no unstaged or untracked repository file left outside that selection. Git's LF→CRLF warnings are notices, not whitespace errors; no existing file was reset or reformatted to suppress them. Ignored build/package output, scratch originals and temporary Chrome profiles remain intact and excluded. The checkpoint subject is `Improve Discover photo results and accessible URL-driven details`; its hash and post-commit status are reported in the task response. This is a local work-in-progress checkpoint, not final design or publication approval. Nothing is pushed or deployed.

## Contextual back navigation — 2026-10-01

### Initial Git state and scope

Confirmed root `C:/Users/Administrator/SunnyBeachProjects/sunny-beach-beyond`, branch `redesign-phase3`, HEAD `fbf9610a4797190f5478220c2ed0bf332c16ff2c`, **clean** full tracked/untracked status. Read CLAUDE.md and HANDOFF.md before implementation. Existing work and evidence are preserved. No homepage, header/logo, planVenues.ts, guide/media data or dependency changes. No reset, restore, clean, switch, push or deployment. The requested single local checkpoint is `Add contextual back links and restore navigation scroll`; use `git log -1` for its hash.

### Implementation and history behavior

- One real BackLink above Plan's intro, installed ArrowLeft icon, token colors, 44 px target and3 px focus outline. BG/EN text comes through useCopy. Discover supplies the parent URL **without detail**, localized view metadata, current scroll and originating card ID. BackLink derives the localized label from the validated view rather than trusting state.label. Direct/shared visits use “Открий” / “Discover” to `/discover`.
- Origin validation rejects external/protocol-relative paths, backslashes, control characters and non-slash-prefixed strings. Scroll coordinates and card IDs are bounded/validated. Known-origin returns replace Plan with the explicit parent URL and restoration state; no blind history.back for a page return. Refresh preserves router state; Plan rhythm replacements carry it forward.
- Dialog has ONE actual close button: current-view back arrow below1024 px, existing close/X treatment on desktop, plus Escape. Opening pushes `?detail=` with a session ownership marker. UI close or Escape pops an owned detail entry; a directly loaded URL replaces away detail. The marker survives refresh within the same tab. Detail→Plan consumes the modal entry before the single Plan push, so Plan's browser Back also lands on closed Discover.
- Area chips, clear-area and search refinements/examples replace; view selectors and recovery-view links push; detail and Plan opens push; Plan rhythms replace. Existing records, filters, direct links and URL parameter meanings are preserved.
- ScrollToTop uses exact history keys and a maximum100 saved session positions. POP restores previous scroll; new-page navigation goes to top/hash. Query replacements retain the viewport. Explicit Plan returns restore the source scroll and focus the card. Restoration waits through RouteTransition's exiting/entering DOM replacements without repeatedly stealing the visitor's next Tab.

### Exact changed-file inventory (25 paths)

Application source (9):

- `src/components/navigation/BackLink.tsx`
- `src/components/navigation/BackLink.css`
- `src/components/navigation/ScrollToTop.tsx`
- `src/lib/navigationContext.ts`
- `src/components/ui/DiscoverDetailDialog.tsx`
- `src/components/ui/DiscoverDetailDialog.css`
- `src/pages/DiscoverPage.tsx`
- `src/pages/PlanPage.tsx`
- `src/i18n/copy.ts`

Documentation (2): `docs/baseline.md`, `docs/HANDOFF.md`.

Curated verification evidence (14), under `docs/creative-pass/`:

- `browser.mjs`: optional CDP session argument for actual new-tab checks; existing callers unchanged.
- `capture-contextual-back.mjs`
- `verify-contextual-back.mjs`
- `verify-contextual-back-regressions.mjs`
- `contextual-back-verification.json`
- `contextual-back-regressions.json`
- Eight JPEGs listed below. No new image assets, packages, dist, browser profiles, caches or temporary output included. Those generated/ignored files remain intact outside the checkpoint.

### Actual final production-preview verification

Reused healthy preview process PID9840, `http://127.0.0.1:4173`; no duplicate server. An attempted strict-port startup exited1 because4173 was already occupied, then the existing process/HTTP200 were confirmed and reused. Chrome **154.0.8037.92**, headless CDP,900 px viewport height, DPR1, mobile emulation below768 px, no network/CPU throttling. Both JSON reports record actual UTC completion timestamps. These are local functional/layout checks, not Lighthouse or field CWV.

| Coverage | Actual result |
| --- | --- |
| BG/EN ×360,390,768,1440 px | All eight profiles pass the following flows; no horizontal overflow on Plan, restored Discover or at the Plan footer. |
| Discover→Beaches→fourth beach (Nessebar)→Plan→visible return | Exact Beaches URL, dialog closed, original scroll within2 px and exact source card focus restored. Plan starts at top; contextual label correct. |
| Details/history | One44 px close button and correct accessible name from the actual accessibility tree; mobile arrow/desktop X breakpoint correct. UI close consumes one entry; Forward reopens and Back closes. Escape consumes detail and restores card focus. Direct detail closes with replace; refreshed session-owned detail closes with POP. |
| Filter history | View pushes exactly one entry; four area selections, two searches and search clear retain the same history index. Back returns to the previous Areas VIEW, not a previous filter. |
| Plan history/state | All four rhythm URL changes replace, preserving origin. Refresh retains the back link. Browser Back restores closed Discover/card/scroll; Forward restores Plan scroll. |
| Direct/shared Plan | Direct fallback navigates to `/discover`. A real new Chrome tab opened with a shared Plan URL has no origin and uses the same fallback, staying on the site. |
| Origin safety | Seven invalid origins rejected in each language; valid Discover origin has detail stripped and label localized despite an untrusted supplied label. |
| Keyboard/reduced motion | Actual Tab/Shift+Tab produce a visible3 px BackLink outline; Enter returns correctly. Reduced-motion dialog has no transform and return focus works. Escape tested separately after the final fix. |
| Legacy hash targets | `/map`→`/plan#map`, `/routes`→`/plan#routes`; useful target visible after settling, all eight profiles. This does not verify deployed HTTP redirect codes. |
| BackToTop/footer | Hidden at top, visible beyond the first viewport, above the footer without horizontal overflow; under reduced motion clicking returns to top, hides the button and focuses the brand, all eight profiles. |

**Defects found and corrected:** route transition remounts initially discarded source-card focus after returning from Plan; ScrollToTop now observes the entering root through the transition. Escape initially removed the URL but left focus on body because native cancel was not prevented; explicit Escape key handling now follows the same close/focus path as the button. The first harness also dereferenced a dialog before it existed during refresh; optional chaining fixed that wait. Assertions were retained, not weakened. Final JSON contains completed successful runs; earlier failed results are not counted as passes.

Reproduce after `npm.cmd run build`, using the healthy preview on4173: `node docs/creative-pass/verify-contextual-back.mjs` and `node docs/creative-pass/verify-contextual-back-regressions.mjs`.

### Genuine matching visual evidence

**Eight JPEGs only**, quality75,655,443 bytes total. Before views were captured from unchanged fbf9610 production output before editing; after views show the implemented UI at matching language/viewport height900. All eight were visually inspected. The later focus/Escape fixes have no visible layout change and generated no redundant captures.

- BG390 dialog: [before](creative-pass/contextual-back-before-dialog-bg-390.jpg) / [after](creative-pass/contextual-back-after-dialog-bg-390.jpg).
- EN768 dialog: [before](creative-pass/contextual-back-before-dialog-en-768.jpg) / [after](creative-pass/contextual-back-after-dialog-en-768.jpg).
- BG360 Plan: [before](creative-pass/contextual-back-before-plan-bg-360.jpg) / [after](creative-pass/contextual-back-after-plan-bg-360.jpg).
- EN1440 Plan: [before](creative-pass/contextual-back-before-plan-en-1440.jpg) / [after](creative-pass/contextual-back-after-plan-en-1440.jpg).

These are selected visual scenes; all eight language/width profiles were checked programmatically, not each photographed manually. Previous reports above are historical; their previous filter/rhythm history assertions must not be treated as current proof.

### Final commands, limitations and local checkpoint

| Command | Exit / result |
| --- | --- |
| `npm.cmd run build` | **0**; TypeScript/Vite8.0.14; main JS452.09 kB, gzip144.72 kB; no >500 kB warning. |
| `npm.cmd run lint` | **0**, no errors or warnings. |
| `git diff --check` | **0**. |
| `git diff --cached --check` | **0** after explicit staged-file review. |
| `node docs/creative-pass/verify-contextual-back.mjs` | **0**, **305/305**. |
| `node docs/creative-pass/verify-contextual-back-regressions.mjs` | **0**, **56/56**. |

**Unmeasured:** physical Android Back/touch hardware, screen-reader speech (AX names tested),200% browser zoom, non-Chrome browsers, unavailable-session-storage mode, deployed host/status codes, new Lighthouse and field p75 CWV. Homepage interactions, all nine legacy mappings and the earlier comprehensive result-count/media audit were not rerun in this focused task; only the two affected Plan legacy targets were rerun. No claim that historical checks cover new behavior. For a speech-output check, enable NVDA locally, open Beaches and the fourth card with Enter, confirm the dialog/back names, close with Escape, reopen and activate the example day, then Tab to BackLink and Enter; repeat BG/EN and confirm card focus on return.

Reviewed selection:25 paths (9 previously tracked modifications,16 additions), with no unexplained source changes. A clean tracked/untracked tree is expected after the single local commit; final hash/status are reported in the task response. LF→CRLF notices were not suppressed by reformatting. All previously existing work, evidence and ignored output are preserved. No push/deploy. Media publication blockers remain: original local sources/owners/licenses and exact locations, including Elenite, need owner evidence; existing Commons attribution and venue verification limitations remain documented in media-credits.md and the previous baseline. No rights or Maps claims changed.

## Decorative index cleanup, venue layout and beach length — 2026-10-01

### Initial state and scope

Confirmed root `C:/Users/Administrator/SunnyBeachProjects/sunny-beach-beyond`, branch `redesign-phase3`, HEAD `b7a8b2d19bb52fb603eb46a9f5bae51d80299666`, clean full tracked/untracked tree. Read CLAUDE.md and HANDOFF.md. Contextual back-link, scroll, dialog and history implementation from b7a8b2d is preserved byte-for-byte; no changes in BackLink, ScrollToTop, navigationContext, DiscoverPage or DiscoverDetailDialog. No new dependencies, venues, images, factual Maps claims, reset/restore/clean, branch switch, push or deployment. Existing evidence stays intact.

### Source audit and focused changes

- Searched the whole src tree: generated indices/padStart, literal0N strings, CSS content/counter declarations, index/number selectors, i18n and metadata. Removed Coast Chapters' four NN/04 labels and unused index CSS/exclusions; Plan tab index spans/style; venue number spans/style; pageMeta.number type and all ten unused00–09 values. pageMeta had no application consumers; its other metadata remains. No decorative-number translation keys or numeric CSS counters were found, so no unrelated keys were removed.
- Homepage RhythmPicker already used CoastMark icons, not numbers. Preserved them and CoastMark.tsx/css, renamed choice-number to choice-mark and removed numeric font styling. Existing group/button/aria-pressed and arrow-key behavior remain; no extra empty column or missing icon.
- Plan's URL-driven Links now explicitly expose role=tab inside a tablist, aria-selected, aria-controls and one tabbable selected tab. Arrow keys/Home/End select and focus the proper tab; existing replace/state handling is retained. #routes is the labelled tabpanel; ul/li venue/coast lists and ol/li itinerary semantics remain. Kept all four ordered “01…04” itinerary stops, which are the **only remaining padStart use in src**.
- One venue: full-width three-part row from768 px (identity/name/address, description, Maps action); below768 px those stack. Flattened the obsolete detail wrapper and removed its selectors. Two venues retain balanced columns; three use three columns from1024 px or a last item spanning both tablet columns; four use2×2. No venue data added or removed: actual rhythm counts remain **2/1/2/2**, with Sale Marino alone for Old town.
- UI labels still use useCopy in BG/EN. The existing localized editorial data pattern is preserved for the shared beach copy. New CSS uses existing design-token colors only.

### Every sand-length change

One source file, `src/data/areaStories.ts`, Sunny Beach record; **six localized values**:

| Field | Previous | Current | Delivered consumer |
| --- | --- | --- | --- |
| chapter.en | Approximately 8 km | Over 6 km | Homepage Sunny Beach chapter paragraph |
| chapter.bg | Приблизително 8 км | Над 6 км | Same chapter in BG |
| fact.en | ≈ 8 km of sand | over 6 km of sand | Homepage chapter fact and Discover Sunny Beach dialog fact |
| fact.bg | ≈ 8 км пясъчен плаж | над 6 км пясъчен плаж | Same facts in BG |
| profile.en | approximately 8 km | over 6 km | Discover Sunny Beach area dialog paragraph |
| profile.bg | приблизително 8 км | над 6 км | Same profile in BG |

Chapter sentences capitalize the first word. Full remaining sentences are unchanged. The correction follows the owner's instruction and docs/CONTENT.md's existing note about 6.1 km versus around 8 km; no fresh web research or newly verified exact measurement is claimed. A src search found no remaining 8 km/км statement. Historical baseline screenshots/statements above are not current evidence of the beach length.

### Exact changed files (20)

Application source (8):

- `src/components/sections/CoastChapters.tsx`
- `src/components/sections/CoastChapters.css`
- `src/components/sections/RhythmPicker.tsx`
- `src/components/sections/RhythmPicker.css`
- `src/pages/PlanPage.tsx`
- `src/pages/GuidePages.css`
- `src/data/areaStories.ts`
- `src/data/pageMeta.ts`

Documentation (2): `docs/baseline.md`, `docs/HANDOFF.md`.

Verification (10): `docs/creative-pass/verify-index-cleanup.mjs`, `docs/creative-pass/index-cleanup-verification.json`, plus the eight JPEGs listed below. planVenues.ts, guides, i18n keys, navigation/history source, package files, originals and old reports were not changed.

### Actual verification

Existing production preview `http://127.0.0.1:4173` reused without starting another server. Existing browser.mjs helper; **Chrome154.0.8037.92**, headless CDP,900 px height, DPR1, mobile emulation below768 px, no CPU/network throttling. Report records completion time **2026-10-01T11:48:39.265Z**. **333/333 assertions pass, exit0**.

| Matrix/behavior | Actual result |
| --- | --- |
| BG and EN ×360,390,768,1440 px | All eight profiles tested. Four homepage chapters/titles/links retained; Sunny Beach paragraph/fact corrected. No rendered index labels/pseudo-element indices or horizontal overflow. |
| Homepage rhythm selector | All four selections retain exactly one pressed button and four CoastMarks; ArrowRight selects/focuses Old town. |
| Four Plan rhythms in each profile | Correct URL/selected tab/panel, one tabbable tab, stable history index and preserved Discover origin. Actual venue counts2/1/2/2; ul/li, names, Maps search URLs/accessible labels and numbered ordered stops retained. No decorative labels or overflow. |
| Single/two venues | One item spans the entire list width; identity/description/action coordinates follow a horizontal row at768/1440 and stack at360/390; Maps target >=44 px. Two equal columns aligned at the same top on tablet/desktop. |
| Counts3/4 | Tested only as isolated browser DOM fixtures cloned from existing venue elements; every row fills its list width without overflow. No fabricated records, screenshots or on-site3/4-venue claim. |
| Plan keyboard/refresh | Home→Beach, ArrowRight→Old town, End→Night, with exact tab focus. Refresh retains Night's selection and contextual origin. |
| BackLink/history preservation | Discover Beaches fourth item→dialog→Plan, all rhythm replacements, refresh, visible BackLink→closed Beaches; exact card focus and source scroll within2 px restored. Direct Plan still links to `/discover`. |
| Discover shared copy | Sunny Beach area dialog includes corrected profile and fact, without8 km/км; Escape used to close before the Plan flow. |

Number audit: `rg -n -F '01 /' dist` found no matches; source search for `padStart`, removed index selectors, numeric content/counters and8 km/км found only the intentionally retained itinerary formatter. Browser scans inspect built-page text leaf nodes and ::before/::after content for bare0N or NN/NN, explicitly excluding ordered itinerary stops. Kept “(04)” in the exact licensed Commons photograph title: that is source attribution, not a decorative UI index. Factual years/distances are likewise preserved.

The first test run failed because a CDP wait returned an actual DOM node (“Object reference chain is too long”). It now returns a boolean. Review also corrected excess escaping in the copy assertion's negative regex and strengthened it to require the revised figure twice (profile and fact); the returned Discover has its own number/overflow scan. Assertions were not weakened. Capture-only mode refreshed the **same eight paths**, accounting for the fixed navigation height. The final333-assertion run used `--no-captures`, retaining the visually inspected files while updating only the functional report.

### Visually inspected evidence (eight final JPEGs only)

Quality70; **609,931 bytes total**. All eight final files were opened and inspected visually: titles now have no decorative number, Sale Marino spans the row at tablet/desktop and stacks on phones, two venues remain balanced, homepage title/body/fact spacing remains intentional. These are genuine final production screenshots, not reconstructed before views. No before capture was created for this task. The selected scenes are a visual sample, not manual capture review of all32 Plan language/width/rhythm combinations.

- [Homepage BG390](creative-pass/index-cleanup-home-bg-390.jpg)
- [Homepage EN1440](creative-pass/index-cleanup-home-en-1440.jpg)
- [Old town BG360](creative-pass/index-cleanup-plan-old-town-bg-360.jpg)
- [Old town BG768](creative-pass/index-cleanup-plan-old-town-bg-768.jpg)
- [Old town EN390](creative-pass/index-cleanup-plan-old-town-en-390.jpg)
- [Old town EN1440](creative-pass/index-cleanup-plan-old-town-en-1440.jpg)
- [Beach EN768, two venues](creative-pass/index-cleanup-plan-beach-en-768.jpg)
- [Night BG1440, two venues](creative-pass/index-cleanup-plan-night-bg-1440.jpg)

Reproduce: build, reuse preview4173, run `node docs/creative-pass/verify-index-cleanup.mjs`. `--no-captures` runs the same assertions without rewriting the JPEGs; `--captures-only` refreshes the same eight filenames while leaving the verification JSON intact.

### Final checks, Git and limitations

| Command | Exit / actual result |
| --- | --- |
| `npm.cmd run build` | **0**; TypeScript/Vite8.0.14; main JS452.03 kB, gzip144.71 kB; no >500 kB warning. |
| `npm.cmd run lint` | **0**, no errors or warnings, after final script edits. |
| `git diff --check` | **0**. |
| `git diff --cached --check` | **0**, explicitly reviewed selection. |
| `node docs/creative-pass/verify-index-cleanup.mjs --no-captures` | **0**, **333/333**. |
| Same script `--captures-only` | **0**; same eight compressed final files. |

**Unmeasured in this task:** screen-reader speech, physical touch/Android hardware,200% zoom, non-Chrome engines, reduced-motion rerun, full previous filter/browser Back/Forward/new-tab safety suite, all nine legacy mappings, mobile-menu/BackToTop interaction rerun, deployed host/status codes, Maps search results/current venue operation, Lighthouse/field p75 CWV. None are represented as newly passed; prior evidence remains historical. Keyboard selection/return, refresh and Plan replace indices were actually rerun as recorded above.

Reviewed checkpoint selection:20 files (10 modified tracked,10 additions); no unexplained or unrelated change. Expected post-commit tracked/untracked status is clean; exact hash/status reported in the task response. Ignored dist/packages/Chrome profiles remain intact and excluded. Single local checkpoint subject `Remove decorative indices and refine venue layout and beach length`; no push/deploy. Existing media-rights/location and KIMBO/Maps-search uncertainties remain documented; public release still requires owner/source/license evidence, including Elenite. No photograph or venue was reverified or relicensed.

## Discover media slots and compact details —2026-10-01

### Scope and actual Git entry

Confirmed root `C:/Users/Administrator/SunnyBeachProjects/sunny-beach-beyond`, branch `redesign-phase3`, HEAD **f18fc85c53584e5c3432237c112eebb467459f6c**, `Add sharp as a devDependency for the media pipeline`. This differs from the previously reported ce0aaa2: Sharp0.35.5 was already installed and committed before this continuation. The task began with no pre-existing tracked/untracked changes; resumed files/captures were this task's own incomplete work and were preserved. No CRLF-only source was broadly reformatted. No new dependency, image download, reset/restore/clean, branch switch, push or deployment.

Homepage, Plan, planVenues.ts, App/routes, BackLink/navigationContext/ScrollToTop source remain untouched. `guideContent.ts` changes only the requested Discover late-food detail BG/EN; no guide/venue/itinerary record is deleted. The current explicit task supersedes the older portrait-card/compass/status-caption descriptions in VISION and historical baseline evidence.

### Implemented

- All Beaches/Places/Evening cards use a reserved3:2 MediaSlot, one whole-card button, title/short description/Details arrow. Existing photographs only for related subjects; no daytime aerial for food/nightlife or exact pier photograph. Place North/Central reuse their corresponding regional beach photos; Old Nessebar/marina/Elenite reuse existing related area images. Other slots use original navy-on-cream nautical contours at8% opacity and a small Lucide subject icon, aria-hidden. Hover/focus zoom1.025; reduced motion removes zoom/animation.
- Count1 is centered/capped960 px and horizontal at>=768;2 balanced;3 three columns at>=1024;4 two by two; larger counts use responsive grids. A single last-row item spans the grid horizontally at tablet/desktop; mobile is a vertical list. Zero keeps recovery links without an image slot. Actual guide counts are preserved, not padded with records.
- Evening has a navy band/cream text/gold label. Browser-calculated contrast: label **6.153:1**, title/summary/action **13.944:1**, on the actual computed solid background; no new palette.
- Areas use a substantial drawer; short records use a compact native dialog. Photo/placeholder header capped220 px; close bar and Plan action outside the internal content scroller. Late-food has one paragraph of the exact owner's general-category guidance, no generic lead/filler or named-venue opening claim. Close remains44 px, desktop X/mobile current-view arrow, one visible mechanism; Escape, focus trap, exact trigger return and page lock retained.
- Removed visible regional/unverified captions and unused keys/markup/styles. Did not relocate them into badges/tooltips. Accurate regional alt and `kind`/rights/location metadata remain. Both Commons authors/exact titles/source/license4.0 credits survive in dialogs with localized cropped/resized/WebP note. Other local images' licenses remain unverified; no known attribution line was removed. Public release is still blocked pending owner evidence.
- Search placeholder now exact BG “Тих плаж, Стария Несебър, вечер…” / EN “Quiet beach, Old Nessebar, evening…”. Mobile search uses a full-width input and second-row submit button so the entire hint fits.
- Framer useAnimate: results opacity.72→1/y8→0 over200 ms; dialog220 ms; photo onLoad fade220 ms. Route content never fades wholesale. Results/dialog animations were sampled as actual frames, ending at opacity1, not inferred from initial props. Live/fresh reduced motion is immediate; rapid area changes settle on the last selection.

### Photo intake

**35 slots**, derived from real data:4 Areas +6 Beaches +7 Places +4 Evening +7 named venue reserves +7 venue-type reserves.15 Discover legacy photos;6 Discover placeholders;14 reserved placeholders. Availability is not license clearance. [MEDIA-SLOTS.md](MEDIA-SLOTS.md) provides every filename/subject/kind/3:2/1600 px minimum/status; [media-src/README.md](../media-src/README.md) provides owner steps and limitations.

`media:slots` prints the table/unmatched files. `media:sync` matches case-insensitive basenames, suggests nearest IDs for misses, holds missing/invalid credits without publication, warns on small/portrait sources, strips metadata, centre-crops and encodes WebP640/960/1280/1600 without enlargement where allowed. Explicit intrinsic dimensions/static imports go into the generated TS manifest. Processed originals move to ignored local originals; collisions/previous published slots are held for review. `media:check` validates published slot/credits/kind/alt, asset set/dimensions/aspect/metadata. Errors return nonzero. A partial IO failure may leave new derivative files for manual review; the next sync's preflight check blocks further publishing. No existing source/asset is silently overwritten.

CSV is tracked; inbox/originals ignored. Required CC attribution links the declared license family/version (supply precise version/source conditions for future imports); derivatives retain the declaration, not a new application license. Generated metadata explicitly says owner declaration/rights and exact location not independently verified; processing date is not a primary-source check. Illustrative **named** venue slots get a localized corner label; actual/regional have none. Plan does not consume venue reserves.

**Synthetic end-to-end self-test:26/26, exit0** — [report](creative-pass/media-self-test.json), [script](../scripts/media-self-test.mjs), Node24.13.1/Sharp0.35.5. Real slot with uppercase.PNG, fake own-work row; four explicit WebPs640/960/1280/1600, no EXIF; unknown file retained with three suggestions, missing-row file HELD and unchanged; production build0; card/dialog actually deliver photo, correct BG/EN alt and four responsive descriptors at360/1440. Card geometry atEN390 remained **348×232 px** before/after. No field CLS is inferred. Temporary original, derivatives, fake row and manifest entry were removed; CSV/manifest restored **byte-for-byte** and final media:check confirms0 published imports/0 new assets. Existing legacy assets stay in their separately audited metadata.

Test harness fixes, without weakened assertions: first missing photos directory created; Sharp file caching disabled to release Windows handles; srcset descriptors parsed correctly because Vite inlined the small synthetic WebPs as data URLs containing commas. Initial compilation found a nonexistent Cocktail icon (replaced with installed Martini) and lint rejected direct hook-ref style mutation (replaced by zero-duration reduced-motion useAnimate). Browser measurement distinguishes desktop client width from scrollbar-inclusive innerWidth, waits for preparatory Tab/Shift+Tab native smooth scrolling to settle, and checks the internal scroll's actual maximum rather than requiring overflow when long content already fits. These failed preliminary runs are not reported as final passes.

### Actual production verification

Chrome **154.0.8037.92**, headless CDP using existing browser.mjs; production Vite preview `http://127.0.0.1:4173` in separate running session; DPR1, height900, viewport360/390/768/1440/1920, mobile metrics below768, no CPU/network throttling. The old preview was unavailable; its listener/process were checked before starting exactly one replacement. Full matrix completion **2026-10-01T13:28:31.719Z**.

| Check | Actual result |
|---|---|
| BG/EN ×five widths; Beaches/Places/Evening | **952/952** [matrix](creative-pass/discover-slots-verification.json), exit0. Includes counts/one whole-card control/appropriate photos/placeholders/fixed3:2/visible focus/no horizontal overflow. |
| Counts0–8 | Real0/1/2/3/4/6/7 URL states;1–8 DOM fixtures cloned from real cards, tested across all ten profiles. Mobile vertical, balanced2/desktop3/2x2four/full-width horizontal orphan. Fixtures test CSS, not invented guide records or live eight-result content. |
| First result and long/short details | Keyboard Enter opens immediately within viewport; Plan action/44 px close visible without scrolling; body lock/position, trap, Escape and exact card focus return pass. Compact late-food text exact/no filler; long drawer reaches internal scroll bottom while close/action stay fixed, including content-fitting cases. |
| Media/licensing | No removed visible captions/compass blocks; appropriate5 Place photos,2 Place placeholders, all4 Evening placeholders; both Commons credit lines author/title/license/edit note visible at all ten profiles. |
| Search/URL/history | Exact hint's canvas-measured text fits input. View push, area/search replace, Back skips refinements to previous view, Forward latest state, detail Back/Forward/refresh, direct-detail replace close and mobile arrow all pass. |
| Motion/reduced motion | Recorded intermediate/result/detail frames and settled opacity1; rapid filter changes settle latest. Live reduced motion plus ten fresh profiles show immediate dialog/focus return with no running animations. Actual image-fade frame sampling was not performed; onLoad code and reduced-motion path inspected. |
| Contextual navigation retained | **305/305**, exit0, reused [script](creative-pass/verify-contextual-back.mjs) with separate [new report](creative-pass/discover-slots-contextual-back.json); BG/EN360/390/768/1440. Detail→Plan consumes modal entry, one Plan push, refresh/rhythm replace origin, BackLink/POP restores card/scroll, direct/shared new-tab fallback stays on site, unsafe origins rejected. |
| Further regressions | **100/100**, exit0, [report](creative-pass/discover-slots-regressions.json). All ten profiles: BackToTop absent initially, appears beyond first viewport, remains above footer, returns and hides, reduced motion focuses brand; contrast/no overflow/contextual return. Mobile menu/Escape/focus and actual CDP touch activation tested at360/390 (emulation, not physical devices). All nine local legacy mappings checked in BG/EN390; does not establish deployed HTTP status codes. |

### Exact changed files (42)

Application (13):

- `src/pages/DiscoverPage.tsx`
- `src/pages/DiscoverPage.css`
- `src/components/ui/DiscoverDetailDialog.tsx`
- `src/components/ui/DiscoverDetailDialog.css`
- `src/components/ui/MediaSlot.tsx`
- `src/components/ui/MediaSlot.css`
- `src/components/ui/useMotionPreference.ts`
- `src/data/discoverMedia.ts`
- `src/data/mediaSlots.ts`
- `src/data/mediaTypes.ts`
- `src/data/mediaManifest.generated.ts`
- `src/i18n/copy.ts`
- `src/lib/guideContent.ts`

Configuration/intake (7): `.gitignore`, `package.json`, `scripts/media.mjs`, `scripts/media-loader.mjs`, `scripts/media-self-test.mjs`, `media-src/README.md`, `media-src/credits.csv`. package-lock.json unchanged; no new dependency.

Project documentation (4): `docs/baseline.md`, `docs/HANDOFF.md`, `docs/media-credits.md`, `docs/MEDIA-SLOTS.md`.

Verification scripts (4): `docs/creative-pass/capture-discover-slots.mjs`, `docs/creative-pass/verify-discover-slots.mjs`, `docs/creative-pass/verify-discover-slots-regressions.mjs`, `docs/creative-pass/verify-contextual-back.mjs` (only optional report filename, preserving old evidence).

Reports (4): `docs/creative-pass/discover-slots-verification.json`, `docs/creative-pass/discover-slots-contextual-back.json`, `docs/creative-pass/discover-slots-regressions.json`, `docs/creative-pass/media-self-test.json`.

### Visually inspected genuine matching evidence (10 JPEGs)

900 px height, quality70, **786,132 bytes total**. All ten files opened and visually inspected. Matching routes/languages/viewports and results alignment; late-food shows the intentional change from full-height to compact overlay. These selected scenes do not constitute manual visual review of every count/profile.

| Scene | Before | After |
|---|---|---|
| Places EN1440 | [before](creative-pass/discover-slots-before-places-en-1440.jpg) | [after](creative-pass/discover-slots-after-places-en-1440.jpg) |
| Evening BG390 | [before](creative-pass/discover-slots-before-evening-bg-390.jpg) | [after](creative-pass/discover-slots-after-evening-bg-390.jpg) |
| Late-food EN360 | [before](creative-pass/discover-slots-before-late-food-en-360.jpg) | [after](creative-pass/discover-slots-after-late-food-en-360.jpg) |
| Beaches BG768 | [before](creative-pass/discover-slots-before-beaches-bg-768.jpg) | [after](creative-pass/discover-slots-after-beaches-bg-768.jpg) |
| Search EN1920 | [before](creative-pass/discover-slots-before-search-en-1920.jpg) | [after](creative-pass/discover-slots-after-search-en-1920.jpg) |

### Final checks, reproducibility and release limits

| Command | Actual final exit / result |
|---|---|
| `npm.cmd run build` | **0** after final synthetic cleanup; TypeScript/Vite8.0.14,2223 modules; main451.75 kB/gzip144.73 kB, Discover18.34 kB/gzip6.54 kB; no >500 kB warning. |
| `npm.cmd run lint` | **0**, no errors/warnings. |
| `git diff --check` | **0**. |
| `git diff --cached --check` | **0**, reviewed explicit selection. |
| `npm.cmd run media:slots` | **0**,35 slots/unmatched inbox empty. |
| `npm.cmd run media:check` | **0**,0 imported entries/assets after cleanup; legacy images separately audited. |
| Three browser scripts | **0**,952/952 +305/305 +100/100. |
| `node scripts/media-self-test.mjs` | **0**,26/26; includes synthetic build0 and media:sync/check0. |

Reproduce: build; reuse/start one preview4173; run `node docs/creative-pass/verify-discover-slots.mjs`, `node docs/creative-pass/verify-discover-slots-regressions.mjs`; set `SUNNY_VERIFY_REPORT=discover-slots-contextual-back.json` before `node docs/creative-pass/verify-contextual-back.mjs` to preserve historical report. Capture script `after` writes only the same five final filenames; **before images are historical genuine captures and must not be overwritten using current code**. The self-test modifies only its synthetic fixtures and exact CSV/manifest snapshots; afterward rebuild normal preview to remove temporary production references.

**Unmeasured:** screen-reader speech, physical touch/Android Back,200% browser zoom, non-Chrome engines, exhaustive manual screenshot review, new Lighthouse/field p75 CWV, deployed host/redirect status codes, new primary-source/photographer/independent geolocation/license verification, current Maps results/venue operation. Portrait/small-source/IO-error/previous-published-slot replacement and different license-family import branches were inspected in code, not exercised in the synthetic run. Safe-area CSS is present; physical notches/keyboards were not tested. Named-venue illustrative tag is implemented in MediaSlot but Plan intentionally does not use it; no live venue-photo tag screenshot/interaction test. No claim that a future owner-supplied crop or alt text is already approved.

**Public release remains blocked** by unverified old local media source/author/license/location claims, including Elenite, hero and favicon. Both Commons derivatives retain their recorded CC BY-SA4.0 terms/credits, not a new license. Owner must provide missing evidence; removing status captions does not clear rights. KIMBO/current-operation/exact Maps-pin uncertainties remain. No Phase6, homepage/Plan redesign, GSAP or new content.

Reviewed explicit checkpoint selection:42 related files (13 tracked modifications,29 additions), no unexplained/unrelated change. Ignored dist/node_modules/Chrome temporary profiles/local inbox/originals remain excluded and intact, except expressly authorized removal of this task's own synthetic fixtures. All referenced current evidence is selected for the commit; historical evidence remains in prior commits. One local commit subject `Refine Discover photo slots and compact details with media intake`; exact hash/post-commit status reported to owner. This is work in progress, not publication approval. Expected post-commit tracked/untracked state is clean; no push or deployment.

## Media provenance, intake transaction and release gate — 2026-10-01

### Actual starting state and scope

Confirmed Git root `C:/Users/Administrator/SunnyBeachProjects/sunny-beach-beyond`, branch `redesign-phase3`, HEAD `ebf4ce7ca53edafa3221b952d7df5a74c407996d`; tracked/untracked working tree clean at entry. Read CLAUDE.md, HANDOFF.md, MEDIA-SLOTS.md, media-credits.md, intake README and existing media scripts. Existing35-slot pipeline/generated manifest and Sharp0.35.5 devDependency were present. No dependency installation, audit fix, validator, image download, branch change, push or deployment.

Only intake scripts, media data types and documentation/evidence changed. Plan, Homepage, Discover pages, shared UI, planVenues.ts, contextual return/history behavior and every existing image remain unchanged. No AI tag or illustration-alt UI integration was implemented or tested. Older browser/self-test reports describe the preceding interface/pipeline; they were preserved and not rerun to claim coverage here.

### Completed implementation

- CSV kinds actual | regional | illustrative | ai-generated; optional provenance_note (eight-column compatibility retained). Kind is an owner declaration. A note never changes HOLD/REJECT or authorizes publication.
- Script-owned Latin-1 raw-byte detector before conversion; full unchanged-source SHA-256, source bytes, container dimensions and EXIF/XMP/ICC/JUMBF header observations. **AI-origin declaration found** means raw trainedAlgorithmicMedia label only. Weak c2pa/jumbf/contentauth observations are recorded separately. `signatureValidation: not-performed` is a separate field. Strings may be forged/stripped; absence proves nothing. Limited native container-header inspection is not validation of metadata contents/signatures and may miss unsupported/compressed metadata.
- All declared ai-generated imports HELD; named area/beach/place/venue slots REJECT this kind even markerless. A found declaration with another kind HELD, regardless of provenance_note. Weak-only C2PA imports require complete credits and print a warning.
- Whole-batch conversion staging, complete candidate validation, exclusive archive/output links, source-hash rechecks and atomic manifest rename; failed conversion leaves previous manifest/source bytes intact and removes only transaction-owned outputs/temp files. Original input bytes are preserved in the local archive on successful intake. Existing published slots remain held for manual replacement review.
- Default check fails published AI/found declarations/incomplete version2 provenance; reports legacy unknown without failing. Release mode additionally fails any published unknown, including existing optimized/public assets outside the generated manifest. Hash-matched recorded originals with a found declaration also block before backfill/publication. No inference from markerless derivatives.
- Backfill only with recorded original SHA-256 plus reliable source-to-asset mapping and an available matching original. No derivative-hash substitution or filename/dimension/visual matching. Same atomic candidate validation/replacement; no image rewrites. Actual legacy assets have no qualifying recorded hashes; **zero actual backfills**. Generated manifest remains its exact original empty bytes.
- Read-only media:scan deduplicates photos under assets, scans public/media-src and prints filename, bytes, SHA first12, role, declaration, C2PA-label presence and separate signatureValidation.

Potential future AI illustration slots (all currently held): `venue-type-beach-bar-1`, `venue-type-cocktail-bar-1`, `venue-type-gastro-bar-1`, `venue-type-restaurant-1`, `venue-type-piano-bar-1`, `venue-type-pub-1`, `venue-type-beach-club-1`. No named-place slot qualifies. A separate BG/EN UI labeling/alt task is required before any AI publication.

### Actual evidence and checks

Node24.13.1, Sharp0.35.5, Windows; no browser or signature validator. [Read-only scan](media-provenance-scan.json), [50-check detector/rules/transaction self-test](media-provenance-self-test.json), [command output](media-provenance-checks.json). Full30-row table and exact22-file **provenance unknown (legacy)** list: [dated media-credit audit](media-credits.md#raw-byte-provenance-scan--2026-10-01).

Actual inventory:30 images =8 documented pre-conversion inputs +20 optimized derivatives +2 public SVGs. Seven PNG inputs report **AI-origin declaration found**, each with weak C2PA labels. Elenite JPEG reports not-found; neither authenticity nor geography/rights follows. Twenty derivative files and two public graphics remain unknown. Role classification does not authenticate originals or establish recorded lineage. The Commons author/license records remain intact, distinct from the missing provenance hashes.

| Command | Actual exit/result |
|---|---|
| `node scripts/media-provenance-self-test.mjs` | **0;50/50**, final run after candidate validation. Markerless pass; same injected IPTC-label bytes held actual/regional/with note; markerless AI rejected across four named scopes and held illustrative; weak-only missing-credit hold/complete-credit warning; published found/AI/missing provenance rejection; corrupted decoding with valid earlier batch member rolls back everything; legacy default0/release1 without rewrite; missing/mismatched/derivative hashes cannot backfill; matching original hash atomically backfills; matching found original blocks. |
| `npm.cmd run media:slots -- --write-docs` | **0**,35 real/derived slots; inbox empty;7 future illustration slots explicitly not enabled. |
| `npm.cmd run media:scan -- --json` | **0**,30 rows; final read-only JSON captured through the same Node script. |
| `npm.cmd run media:check` | **0**,0 generated slots/assets;22 legacy unknown reported. Final CLI JSON check also0. |
| `npm.cmd run media:check -- --release` | **1, intentional release blocker**:22 published legacy assets with unknown provenance. |
| `node scripts/media.mjs sync` after fixture removal | **0**,empty inbox; no publication/backfill, no manifest or image change. |
| `npm.cmd run build` | **0**,TypeScript/Vite8.0.14;2223 modules; main451.75 kB/gzip144.73 kB, Discover18.34 kB/gzip6.54 kB. No >500 kB warning. |
| `npm.cmd run lint` | **0**,no output errors/warnings; existing ESLint configuration covers TS/TSX. MJS execution/detector correctness exercised by the self-test and CLI, not an invented JS lint gate. |
| `git diff --check` | **0**,final reviewed working diff. |
| `git diff --cached --check` | **0**,explicit reviewed checkpoint selection. |

Self-test restored the pre-test CSV and manifest **byte for byte**, compared all30 existing image hashes unchanged, and removed every synthetic image/own transaction temporary file. No fake CSV row, synthetic image, source archive, dist/node_modules/cache/browser profile is included. Report JSON contains observations/assertions, not images. Existing browser evidence/screenshots were retained; **no new screenshots**. No media-rights permission was inferred from self-test owner rows.

### Exact changed files and checkpoint review

Scripts6: `scripts/media.mjs`, `scripts/media-core.mjs`, `scripts/media-provenance.mjs`, `scripts/media-scan.mjs`, `scripts/media-provenance-self-test.mjs`, `scripts/media-self-test.mjs` (only optional-column compatibility/historical label; not rerun).

Data/package/intake5: `src/data/mediaSlots.ts`, `src/data/mediaTypes.ts`, `package.json` (script only; dependencies/lock unchanged), `media-src/credits.csv` (header only), `media-src/README.md`.

Documentation/evidence7: `docs/MEDIA-SLOTS.md`, `docs/media-credits.md`, `docs/baseline.md`, `docs/HANDOFF.md`, `docs/media-provenance-scan.json`, `docs/media-provenance-self-test.json`, `docs/media-provenance-checks.json`.

Total18 paths:11 existing modifications +7 additions. Generated manifest has **no meaningful diff** and is excluded; exact bytes preserved by tests. No unrelated changes. Review/stage only these explicit paths. One local checkpoint subject `Add media provenance intake safeguards and release gate`; use git log -1 for the resulting hash. Expected final tracked/untracked tree clean, no push/deploy. Line-ending conversion warnings alone do not describe source changes.

### Unmeasured and release blockers

**Unmeasured:** C2PA signature/trust validation, photographic authenticity, original rights/geography, BG/EN browser/UI/accessibility/keyboard/visual tests, screen reader, device widths/zoom/reduced motion, new performance/Lighthouse/field CWV, deployed behavior. No UI changed. IO permission/disk-full/rename-denial/crash-recovery/concurrent intake were not fault-injected; the actual failure test exercised Sharp decode failure and whole-batch rollback. Old browser self-test was not rerun. The eight pre-conversion file roles are documented pipeline-input classification, not proven camera-origin provenance. No new rights or location investigation took place.

**Public release blocked:**22 unknown legacy assets and unresolved source/author/license/location evidence, including hero/local PNGs and Elenite JPEG; seven raw AI declarations require owner review. Defaults passing is not release approval. Commons CC BY-SA4.0 records remain valid declared license evidence with their previous limitations; missing original hash lineage still blocks the provenance release gate. KIMBO/operator/pin uncertainties remain unchanged. No Phase6, UI redesign, venue changes, GSAP, dependencies, push or deployment.

## Stage 1 site chrome and shared style — 2026-10-01

This entry describes the **current** Stage 1 checkpoint; the Phase 0 and subsequent sections above are historical. Starting Git root `C:/Users/Administrator/SunnyBeachProjects/sunny-beach-beyond`, branch `redesign-phase3`, HEAD `ffb06ed78509003aac2ad52c6439a445c5419379`, clean before the three authorized initial edits. The owner explicitly authorized source/UI and then the scoped BG/EN localization keys. Earlier documentation-only media instructions belonged to the completed prior audit.

**Applied:** fixed navy translucent pill navigation over all three pages, with cream active links, existing BG/EN selector, 44 px controls, mobile menu, focus ring and solid no-blur fallback. Home, Discover and Plan introductory content now clears the fixed pills; Plan's BackLink remains above its intro. The logo still goes home. Major existing display headings retain **exactly their prior wording** and italicize one existing word using `AccentText`; dark photo headings use gold, light headings navy. The footer adds the expressly approved large sign-off and four existing area names while retaining its brand, navigation, coast line and copyright. Shared `--scrim` and `--scrim-side` tokens serve both text-over-photo heroes, with stronger responsive text protection based on the measured contrast. `motion-rise`/`motion-fade` CSS entrances apply only to elements that Framer does not animate; the global reduced-motion rule shortens animations/transitions to 0.01 ms. The Lucide `Compass` icon has no independent needle rotation interface, so no artificial needle or extra decorative marker was added.

**Localization:** ten keys were added in each language: `hero.accentWord`, `rhythm.accentWord`, `chapters.accentWord`, `story.accentWord`, `teaser.accentWord`, `discover.accentWord`, `plan.accentWord`, `footer.signoffLead`, `footer.signoffAccent`, `footer.areaNames`. No existing key/value, guide record, alt text, media file, data file, URL behavior, legacy mapping, dependency or manifest was changed. The footer wording is the owner-approved exception to the otherwise unchanged content.

**Exact application files:** `src/components/layout/Footer.css`, `Footer.tsx`, `Nav.css`; `src/components/navigation/BackLink.css`; `src/components/sections/CoastChapters.tsx`, `CoastHero.css`, `CoastHero.tsx`, `PlaceStory.tsx`, `PlanTeaser.tsx`, `RhythmPicker.tsx`; new `src/components/ui/AccentText.tsx`; `src/i18n/copy.ts`; `src/index.css`; `src/pages/DiscoverPage.css`, `DiscoverPage.tsx`, `PlanPage.tsx`; `src/styles/tokens.css`. Documentation/evidence: `docs/baseline.md`, `docs/HANDOFF.md`, `docs/creative-pass/verify-stage1.mjs`, `docs/creative-pass/stage1-verification.json`, and the eight JPEGs below. No new dependency, concept code/text block/asset, media modification, download, push or deployment.

**Final production-preview lab check:** `292/292` assertions in [Stage 1 report](creative-pass/stage1-verification.json), script [verify-stage1.mjs](creative-pass/verify-stage1.mjs). Local Vite preview `http://127.0.0.1:4173/`, Chrome CDP, DPR 1, viewport height 900, no throttling. Matrix: BG/EN × 360/390/768/1440/1920 px × `/`, `/discover`, `/plan`. Checked fixed/active pills and 44 px targets, initial content below header, one accent in each page intro heading, footer text/links/reachability, no horizontal overflow, mobile menu/Escape focus return, Discover `?detail=` open/close and exact trigger focus return, contextual Discover→Plan→BackLink return, Plan rhythm ArrowRight/`aria-selected`/replace-history, reduced motion and visible keyboard focus. A BG→EN heading change showed `coast-rise` opacity 0→1; reduced motion was sampled. Theoretical worst-case nav pill contrast over white was **6.94:1**, active navy-on-cream **13.94:1**. Screenshot-pixel sampling behind text-node ranges in both heroes across the matrix found a **minimum 5.22:1**; this is a 5 px lab sampling grid, not field or every-pixel proof. First-run script timing and CSS contrast failures were corrected; final report contains no failed assertions.

**Eight compressed final screenshots, visually inspected:** [home BG 360 top](creative-pass/stage1-home-bg-360-top.jpg), [mobile menu BG 360](creative-pass/stage1-mobile-menu-bg-360.jpg), [Discover BG 390 top](creative-pass/stage1-discover-bg-390-top.jpg), [Plan BG 768 top](creative-pass/stage1-plan-bg-768-top.jpg), [home EN 1440 top](creative-pass/stage1-home-en-1440-top.jpg), [Plan EN 1440 footer](creative-pass/stage1-plan-en-1440-footer.jpg), [Discover EN 1920 top](creative-pass/stage1-discover-en-1920-top.jpg), [Discover detail EN 390](creative-pass/stage1-detail-en-390.jpg). These are selected views; the full matrix is asserted by the browser script, not manually screenshot-reviewed.

**Final commands:** `npm.cmd run build` exit **0** (TypeScript + Vite 8.0.14; no >500 kB warning); `npm.cmd run lint` exit **0**; `git diff --check` exit **0**. The first sandboxed build could not write `node_modules/.tmp`, so the final build ran with project write permission. No test relied on a deployed host. Physical devices, screen-reader speech, 200% zoom, non-Chrome engines, field performance, deployed redirects and media rights/geography remain unmeasured. The `media:check -- --release` gate still concerns provenance-field presence, not publication-rights clearance; previous media blockers remain.

## Stage 1 header correction — 2026-10-01

This correction supersedes the **floating pill navigation** described in the historical Stage 1 entry above. Entry state: Git root `C:/Users/Administrator/SunnyBeachProjects/sunny-beach-beyond`, branch `redesign-phase3`, HEAD `a47bee637af4c2fc6d0f9eb1d9edcd1f9991ceaf`, clean. The owner reported paragraph and heading overlap during scrolling; matching [before](creative-pass/header-before-home-middle-bg-390.jpg) and [after](creative-pass/header-after-home-middle-bg-390.jpg) production-preview captures confirm the change.

The header is now one full-width, solid `--navy-950` sticky bar. Its inner container aligns the compass and brand with navigation and the BG/EN controls; active links and language use a gold underline. The mobile menu is attached to the bar at full width. Header space is reserved in normal flow, with a shared 68 px height token, scroll padding/margins for section and anchor targets, and smaller hero/Discover/Plan offsets. The logo still links home, with the same mobile menu, language state, aria-current and Escape behavior. No UI text, media, content, data, dependencies or other page layouts changed.

Changed application files: `src/components/layout/Nav.css`, `src/components/navigation/BackLink.css`, `src/components/sections/CoastHero.css`, `src/index.css`, `src/pages/DiscoverPage.css`, `src/styles/tokens.css`. Verification files: [browser check](creative-pass/verify-header-bar.mjs), [manual contact-sheet generator](creative-pass/review-header-bar.mjs), [full matrix JSON](creative-pass/header-after-verification.json), [interaction JSON](creative-pass/header-interactions-verification.json), [historical before JSON](creative-pass/header-before-verification.json), the eight paired JPEGs below, and this baseline entry. The contact-sheet generator writes only to the system temp directory; the committed before/after JPEGs are the durable visual evidence.

| Matched view | Before | After |
|---|---|---|
| Home, BG, 390 px, middle paragraph | [before](creative-pass/header-before-home-middle-bg-390.jpg) | [after](creative-pass/header-after-home-middle-bg-390.jpg) |
| Home, EN, 1440 px, chapters heading | [before](creative-pass/header-before-home-chapters-en-1440.jpg) | [after](creative-pass/header-after-home-chapters-en-1440.jpg) |
| Discover, BG, 390 px, results controls | [before](creative-pass/header-before-discover-middle-bg-390.jpg) | [after](creative-pass/header-after-discover-middle-bg-390.jpg) |
| Plan, EN, 1440 px, `#map` target | [before](creative-pass/header-before-plan-anchor-en-1440.jpg) | [after](creative-pass/header-after-plan-anchor-en-1440.jpg) |

Production Vite preview at `http://127.0.0.1:4173/`; headless Chrome CDP, DPR 1, 900 px viewport height, no throttling, 2026-10-01. Automated geometry checks cover BG/EN × 360/390/768/1440/1920 px × `/`, `/discover`, `/plan`, at top, middle section and bottom (94 recorded observations, including four matched captures). All 30 route/language/width combinations had an opaque sticky header at viewport top, no horizontal overflow, a page heading below it, and the scrolled middle target below it. Minimum middle target top was 79.58 px; maximum header bottom was 69 px. Contact sheets for top/middle/bottom at every combination were visually inspected from temporary output: paragraph and section-heading text no longer competes with the header, footer remains reachable, and Plan `#map` is visible below the bar. Temporary sheets are reproducible from the checked-in generator and are not release assets.

Focused interactions passed: 390 px menu opened at full width; both links and the menu/language controls measured at least 44 px high; Escape closed it and returned a visible 3 px focus outline to the button; BG→EN updated the document language and menu label. Reduced-motion emulation matched and yielded a 0.01 ms computed transition. At 1440 px Plan showed `aria-current="page"`, its BackLink started at 81 px below the 69 px header, and the logo returned to `/` with home `aria-current`. The first interaction run exposed a synchronous React-render assumption in the harness; the harness now waits for the menu. Its reduced-motion assertion was corrected to the existing global 0.01 ms rule, without changing application behavior.

Final commands: `npm.cmd run build` **exit 0** (Vite 8.0.14, 2224 modules, no >500 kB warning); `npm.cmd run lint` **exit 0**; `git diff --check` **exit 0**. No deployed host, physical device/notch, non-Chrome engine, screen-reader speech, 200% zoom, field Core Web Vitals or new media-rights verification was performed. The prior publication-rights blockers remain.

## Plan practical-section removal — 2026-10-01

Starting Git root `C:/Users/Administrator/SunnyBeachProjects/sunny-beach-beyond`, branch `redesign-phase3`, HEAD `463c05b2b155ed97c68adccef509793e1cd6c5f9`, clean. The owner requested removal of the visible “Практични проверки” / “Practical checks” section without replacement. The section, its unused styling, and its four BG/EN copy keys were removed. The existing itinerary return guidance remains unchanged.

The legacy `/notes` path maps to `/plan#tips`. Direct `/plan#tips` links may also exist. The `#tips` anchor now identifies the existing return-guidance paragraph inside the selected itinerary; it is focusable and scrolls below the sticky header. No empty section or filler was added. Historical Phase 0/5 descriptions and the older PLAN references to a separate tips section above describe the previous design, not the current interface.

Changed application files: `src/pages/PlanPage.tsx`, `src/pages/GuidePages.css`, `src/i18n/copy.ts`. Verification: [focused browser script](creative-pass/verify-notes-alias.mjs) and [actual results](creative-pass/notes-alias-verification.json). In local production Vite preview `http://127.0.0.1:4173/`, headless Chrome CDP checked BG/EN at 390 and 1440 px: direct `/plan#tips`, `/notes`, `/routes`, and `/map` (16/16). Both tips URLs resolved to `/plan#tips`, focused the return note in `#routes`, and placed it below the 69 px header. The practical heading/section was absent, the other two legacy targets remained present, and no horizontal overflow occurred. This verifies local client routing and hash targets, not deployed-host redirect status codes. Build, lint, and diff whitespace check exited **0**. No new media, data, dependencies, or copy were added.

## Plan journey and compact footer — 2026-10-01

**Entry state:** correct Git root `C:/Users/Administrator/SunnyBeachProjects/sunny-beach-beyond`, branch `redesign-phase3`, actual HEAD `bdbb747958cdf24abb9a3a6be4300a6f366fb888`, clean tracked and untracked tree. This checkpoint is later than the owner's reported `463c05b`; it already removes Practical checks and preserves `/notes` → `/plan#tips`. The existing unified header, contextual return navigation, and that removal are preserved. The requested change is a focused work-in-progress composition checkpoint, not publication approval or another VISION stage.

**Composition:** Plan now places its existing selected title and label over the lower image with a token-based scrim. From 1024 px, the substantial image and continuous navy itinerary column share equal width; tabs sit above the unchanged numbered stops in the navy column. The sticky image uses header clearance and stops at the journey boundary. Below 1024 px, a 300–420 px image precedes controls and itinerary in normal flow. Responsive `sizes` uses the same breakpoint. Existing venues have restrained editorial type, thin rules and decorative Lucide Wine/MapPin/ArrowUpRight icons; Sale Marino remains one full-width row, and pairs remain balanced columns or mobile stacks. The final content section remains `#map`, Continue along the coast. No new record, venue, itinerary wording, heading wording, media file, image alt, provenance, geographic claim, copy key, dependency or Maps URL was introduced or changed.

The owner's [Lovable visual reference](https://frame-capture-live.lovable.app/plan) was inspected in Chrome. The applied decisions are the integrated image/title, uninterrupted navy controls-and-route hierarchy, and restrained closing row. Its code, assets, generic venue types and itinerary text were not imported. All visible copy still comes from existing `useCopy()` and guide records. The footer now groups the approved serif sign-off and four area names above a compact brand/navigation/coast/copyright row; mobile stacks the same content. Exact existing footer text and links are retained. There were no separate credit/legal-notice links in the starting Footer component; existing Commons attribution in Discover dialogs remains untouched.

**Defects found and fixed:** visual review found the small gold caption competing with the bright Old town image. A local gradient behind the caption strengthens contrast without modifying the image. Plan's installed Framer `useReducedMotion` implementation holds its initial preference; switching the preference live left entrances running. Plan now reuses the project's existing `useMotionPreference` subscription. Caption, itinerary and venue entrances share 320 ms timing, opacity 0.84→1 and a 6 px entrance; the photo uses the same opacity/timing. Previous entrances complete before a newer selection. Tabs and essential content remain visible; reduced motion is immediate, including a preference change during an active entrance.

**Exact changed files (17):**

- Application: `src/pages/PlanPage.tsx`, `src/pages/GuidePages.css`, `src/components/layout/Footer.tsx`, `src/components/layout/Footer.css`.
- Documentation: `docs/baseline.md`, `docs/HANDOFF.md`.
- Verification: [verify-plan-composition.mjs](creative-pass/verify-plan-composition.mjs), [historical before manifest](creative-pass/plan-composition-before.json), [final measured report](creative-pass/plan-composition-after.json), and the eight JPEGs listed below. Existing browser helper and installed Sharp are reused. Temporary contact sheets live only under the system temp folder `sunny-plan-composition-review`; the script regenerates them. No browser profile, reference capture, build output, cache or temporary sheet is included in the checkpoint.

**Actual browser results: 596/596 passing assertions.** Production preview `http://127.0.0.1:4173/` was reused, headless Chrome **154.0.8037.92**, 2026-10-01, DPR 1, viewport height 900 px, mobile metrics below 768 px, no throttling. Matrix: **BG/EN × 360/390/768/1440/1920 px × four rhythms (40 states)**. Actual before/after manifests match all eight existing localized itineraries, summaries, ordered stops, return notes, venue names/descriptions/localities, Maps URLs/accessibility labels and footer text/links. The historical before manifest's `footer.coast` selector accidentally selected the sign-off; that field is excluded from equality comparison and the actual unchanged coast line is checked independently against existing copy. The before evidence is preserved. A first harness run attempted a rectangle on an empty hash string; the harness now uses `null`. Initial touch checks sampled `aria-selected` before the concurrent React commit; the corrected wait asserts both URL and rendered selection. Only those six touch checks were repeated, without recapturing screenshots or editing application code; the same recheck adds two active-entrance reduced-motion checks.

| Check | Actual result |
|---|---|
| Four rhythm URLs, title/photo/itinerary/venues | All 40 selected states have the corresponding tabs, four ordered stops and approved venue counts 2 / 1 / 2 / 2. Eight BG/EN rhythm manifests match the before content exactly. |
| Responsive composition and sticky limits | Mobile/tablet normal flow and controlled image height; desktop equal columns, three scroll samples per rhythm show the image bounded by its section. No stranded single venue or empty adjacent slot. |
| Keyboard/touch/focus | ArrowRight, ArrowLeft, Home, End retain selected-tab focus, visible ≥3 px outline, tabpanel relationship and unchanged history length at all five widths in both languages. Tab and footer link targets measure ≥44 px. CDP touch selects Sunset with matching rendered content at 360/390/768 in both languages. |
| Motion and rapid changes | Rapid five-selection sequence settles on Old town with matching photo/title/stops/venues; sampled opacity remains ≥0.84. Live reduced motion settles at opacity 1 with no running animations across the matrix; turning it on during an active entrance also settles in BG/EN at 390. |
| Refresh / Back / Forward | Refresh retains selected rhythm at all five widths in both languages. In-site navigation followed by tab replacements: Back returns to Discover, Forward restores the latest Sunset selection, BG/EN at 390. Contextual BackLink source is unchanged; its full earlier dialog/scroll-return suite was not rerun in this task. |
| Practical removal / legacy / hashes | No Practical checks section; `#tips` remains the existing return paragraph, `#routes` is the labelled itinerary panel, `#map` is the final useful coast section. Direct `/plan#tips` plus all nine local legacy mappings resolve correctly in BG/EN at 390/1440; hash targets are below the header and in view. No deployed status-code claim. |
| Footer / BackToTop / overflow | Shared footer checked on `/`, `/discover`, `/plan` in both languages at all five widths. Footer height **202.98–223.98 px** at tablet/desktop; **310.97 px EN / 331.77 px BG** on mobile. Links retained, no horizontal overflow. BackToTop remains above the footer, returns to top, focuses the home brand and hides again under reduced motion. |
| Image-caption contrast | Screenshot background sampled on a 4 px grid beneath text ranges, without text pixels: minimum small gold label **5.31:1**, large cream title **12.57:1** across 40 states. This is a static lab sample, not proof of every image pixel, transition frame or field condition. |

**Eight genuine matching before/after views**, same language, rhythm and viewport height; journey captures scroll to the same section and footer captures to the page bottom. All eight were visually inspected. Temporary contact sheets for all ten language/width combinations were also inspected: image/title, four rhythms, one/two-venue layouts, final coast section and footer. Sheet order: Beach, Old town, Sunset, Night, Old town venues, Beach venues, footer. The compressed sheets supplement automated content/geometry checks; they are not a full manual accessibility audit.

| View | Before | After |
|---|---|---|
| Plan Old town, BG, 390 px | [before](creative-pass/plan-composition-before-plan-bg-390.jpg) | [after](creative-pass/plan-composition-after-plan-bg-390.jpg) |
| Footer Old town, BG, 390 px | [before](creative-pass/plan-composition-before-footer-bg-390.jpg) | [after](creative-pass/plan-composition-after-footer-bg-390.jpg) |
| Plan Beach, EN, 1440 px | [before](creative-pass/plan-composition-before-plan-en-1440.jpg) | [after](creative-pass/plan-composition-after-plan-en-1440.jpg) |
| Footer Beach, EN, 1440 px | [before](creative-pass/plan-composition-before-footer-en-1440.jpg) | [after](creative-pass/plan-composition-after-footer-en-1440.jpg) |

Reproduce on the production preview: `node docs/creative-pass/verify-plan-composition.mjs after`; the focused `after --touch-only` mode rechecks touch and active-entrance cancellation in the same report without regenerating captures. The `before` mode refuses to overwrite historical evidence.

**Final commands:** `npm.cmd run build` exit **0** (TypeScript + Vite 8.0.14, 2224 modules; main 452.13 kB / gzip 144.74 kB; no >500 kB warning), `npm.cmd run lint` exit **0**, `git diff --check` exit **0**. The source changes were built before the final browser checks. The checkpoint explicitly stages only the 17 paths above; final local working tree expected clean, verified after committing. No push, fetch, deployment, dependency, download or next stage.

**Unmeasured / remaining limitations:** physical devices and Android gestures, screen-reader speech, 200% browser zoom, non-Chrome engines, new Lighthouse or field performance, deployed-host redirects, full Discover contextual dialog return regression, live external Maps resolution/current operator information, media authorship/license/location/authenticity. The six source records and KIMBO limitations remain as documented earlier. Legacy unknown media provenance and the Elenite publication-rights blocker remain unresolved; raw **AI-origin declaration found** means label detection with signatures not validated. Absence of a marker proves no photographic origin. The release gate checks provenance-field presence, not rights clearance. This composition change provides no publication approval.

## Sourced area details — 2026-10-02

**Entry state:** Git root `C:/Users/Administrator/SunnyBeachProjects/sunny-beach-beyond`, branch `redesign-phase3`, actual HEAD `d0eb44d8da96965f3b097931ac9457d3d4c8cfa1`, clean tracked and untracked tree. Read CLAUDE.md, HANDOFF.md and the complete CONTENT.md before edits. The owner's current authorization overrides older content-freeze instructions for this scope. CONTENT.md contains source lists and warnings but **no separate "not verified" table**; the owner's explicit corrections were applied. That document was not edited. No media, credits, alt, intake script, planVenues.ts, homepage component, routing, token, manifest or dependency changed; no download, push or deployment.

**Implementation:** extended the existing `areaStories` model rather than duplicating its editorial source. New bilingual fields are lead, facts (each with source and optional countTo), optional profile, todo, optional forWhom/practicalNote, sources and checkedAt; history points and the nightlife block also hold sources. Existing chapter, singular fact and summary fields used by Homepage/Plan are preserved exactly, checked against the entry commit. Their older copy is outside this integration's scope, including the existing Elenite chapter. All consumers of the old activities field were migrated. Profiles are below110 words in both languages. The dialog now renders title → lead → facts → profile → area-specific nightlife/history → actual todo bullets → forWhom → at most one practical note. Elenite renders only its geographic lead and two facts. Fact labels and history periods link to their own source.

Added exactly four copy keys in each language: `discover.areaFacts` (Факти за района / Area facts), `discover.areaNightlife` (Нощ и забавления / Nightlife and entertainment), `discover.areaHistory` (История / History), `discover.areaPractical` (Практично / Practical). Existing keys are unchanged. Numerical counts use installed Framer Motion for1.2 seconds only for300/3/5, once per opening. Screen readers receive the final static value, not repeated increments. Reduced motion renders final values immediately and settles an active counter when enabled live. Dates, years, approximate distances and qualitative geography never count.

### Published facts and actual source checks

All `checkedAt` values below are **2026-10-02**, the date the cited source text was actually opened and inspected. This does not establish current venue operation, access, photographic authenticity or publication permission. Wikipedia/editorial sources are identified as such; they are not represented as operator attestations.

| ID | Source stored in areaStories | CheckedAt |
|---|---|---|
| S1 | [Wikipedia: Sunny Beach](https://bg.wikipedia.org/wiki/Слънчев_бряг) | 2026-10-02 |
| S2 | [Chernomorie: resort history](https://chernomorie-bg.com/post/za-kurorta-slanchev-bryag-65-g-po-kasno-interesno-i-ne-mnogo-izvestno-2822) | 2026-10-02 |
| N1 | [Ministry of Tourism: Nessebar](https://www.tourism.government.bg/bg/tourist-destinations/2308/2457) | 2026-10-02 |
| N2 | [Compass Media: Old Nessebar](https://www.compassmedia.bg/stariyat-grad-nesebar-chast-ot-yunesko/) | 2026-10-02 |
| N3 | [Pravoslavieto: Nessebar history](https://www.pravoslavieto.com/hramove/nesebar/index.htm) | 2026-10-02 |
| V1 | [Marina Dinevi: official English page](https://www.marinadinevi.bg/en/) | 2026-10-02 |
| E1 | [Wikipedia: Elenite](https://bg.wikipedia.org/wiki/Елените) | 2026-10-02 |

The apex marina URL failed once; the exact cited English page subsequently opened successfully. None of the seven published source records relies on a failed request. The source lists are traceable metadata, not a rights record.

| Area / published fact-strip value BG / EN | Meaning | Source | checkedAt | countTo |
|---|---|---|---|---|
| Sunny Beach: над6 км / over6 km | Beach length; conservative wording from6.1 km, not8 km | S1 | 2026-10-02 | absent |
| Sunny Beach:1958 | Construction began, rather than an unsupported incorporation date | S2 | 2026-10-02 | absent |
| Sunny Beach:1995 | Bulgaria's first Blue Flag; historical award, no current accreditation claim | S1 | 2026-10-02 | absent |
| Nessebar: над3000 / over3,000 | Years of history; conservative wording from the source's3,200 | N1 | 2026-10-02 | absent |
| Nessebar:1983 | UNESCO inscription | N1 | 2026-10-02 | absent |
| Nessebar: около850 м / about850 m | Peninsula length, explicitly approximate | N1 | 2026-10-02 | absent |
| Sveti Vlas:300 | Yacht berths at Marina Dinevi | V1 | 2026-10-02 |300 |
| Sveti Vlas:3 | Main piers at Marina Dinevi | V1 | 2026-10-02 |3 |
| Sveti Vlas:5 | Floating pontoons at Marina Dinevi | V1 | 2026-10-02 |5 |
| Elenite: Стара планина / Balkan Mountains | Southern slopes | E1 | 2026-10-02 | absent |
| Elenite: Черно море / Black Sea | Coastal setting where the mountain reaches the sea | E1 | 2026-10-02 | absent |

| Included Nessebar history point | Supported wording | Own source | checkedAt |
|---|---|---|---|
| Antiquity | Greek city-state Mesambria / Месамбрия | N3 | 2026-10-02 |
| Middle Ages | Called Mesemvria / Месемврия | N1 | 2026-10-02 |
|1956 | Architectural and historical reserve, not archaeological reserve | N1 | 2026-10-02 |
|1983 | UNESCO World Heritage inscription | N1 | 2026-10-02 |

| Other published lead/profile/activity/nightlife content | Traceable basis | checkedAt |
|---|---|---|
| Sunny Beach: fine sandy beach by Nessebar Bay, water sports including surfing/water skiing, bars/restaurants and evening entertainment | S1; construction S2. Swimming and a sea walk are suggestions, not route/access promises. Generalized nightlife block deliberately avoids geographic concentration or operating-time claims. | 2026-10-02 |
| Nessebar: small peninsula, entrance Archaeological Museum with period finds, surviving fortifications | N1. Walking streets/churches/waterfront is an activity suggestion, not opening/access verification. | 2026-10-02 |
| Nessebar: St Stephen / St Sophia, New / Old Metropolitan churches respectively | N2 | 2026-10-02 |
| Sveti Vlas: Marina Dinevi locality, piers/pontoons/berths, bars and restaurants as visitor services | V1. Quay/bay viewing and yacht trip are the requested activity suggestions from CONTENT.md, not a booked route, operator or current-availability claim. | 2026-10-02 |
| Elenite: coastal holiday settlement below the southern Balkan slopes by the Black Sea | E1; this is all its new dialog editorial content | 2026-10-02 |

The audience lines describe suggested interests, not demographic/safety guarantees. Sunny Beach's return-plan note is practical advice shortened from CONTENT.md without the unsupported distance claim. Sveti Vlas retains CONTENT.md's one specific seasonal offers/prices advisory (check offers locally); no amount, operator, timetable or availability is published. These are editorial precautions, not newly researched price data.

### Deliberately omitted or corrected claims

| Proposed claim | Decision and reason |
|---|---|
| Approximate coordinate labels for all areas | Omitted; the request explicitly prohibits publishing the unverified coordinate proposals. |
| Sunny Beach largest/most-visited, average60 m width, continuous full-length promenade | Omitted from the new detail. Not needed and not directly established by the checked passages; no inferred replacement. |
| Sunny Beach8/10 km | Omitted because sources disagree; S1's6.1 km supports only the requested conservative over6 km. |
| Nightlife concentrated in centre/south, parties until morning, north quieter/better for families | Checked against cited resort sources and generalized to supported bars/restaurants/evening entertainment. No location, late-hours or family-suitability promise. |
| Southern-bay exact view of Old Nessebar, promenade return distances | Not published in activities/advice; the relevant exact viewpoint/distance was not verified. |
| Nessebar exact3,200-year animated age | Uses static over3,000; an approximate historical age is not an exact standalone counter. |
| Menebria / Менебрия | Omitted: the cited N3 text spells the Thracian name Menabria / Менабрия. No new spelling or replacement history point was invented. |
|1956 archaeological reserve | Corrected to architectural and historical reserve, matching N1. |
| Aesop legend, Moskoiani ethnographic house | Not included; legend is not a historical fact and museum-house details were not established in the checked passages. |
| Marina Blue Flag,2007 opening | Not in checked V1 text; omitted. Officially supported3 piers/5 pontoons are included on their own merits, not to force a three-fact count. |
| Sveti Vlas10 km bay, eco-trails, quiet/health/family claims | Omitted; not supported by the inspected official source passages. |
| Yacht operator, price, time, departure, availability | Omitted; activity plus the one seasonal-offer advisory only. |
| Elenite4.7 km / about7 km locality distances, south-facing bay | Omitted; no measurement method or adequately checked exact claim. No third figure to fill the strip. |
| Elenite quiet evening, beach access, suitability, current facilities/conditions, October2025 flood/recovery | Omitted entirely from its detail. Geography is independent of the media publishBlocked flag. No profile, todo, forWhom or practical line. |
| Opening hours, prices, current operation throughout | No such facts added; no reliable current evidence inspected under this task. |

### Exact changed paths and evidence

**Application (7):** `src/data/areaStories.ts`, `src/lib/guideContent.ts`, `src/i18n/copy.ts`, `src/components/ui/DiscoverDetailDialog.tsx`, `src/components/ui/DiscoverDetailDialog.css`, new `src/components/ui/AreaStoryDetails.tsx`, new `src/components/ui/AreaStoryDetails.css`. Only the obsolete singular-dialog-fact style was removed from the existing dialog CSS after checking its consumers.

**Documentation (2):** `docs/baseline.md`, `docs/HANDOFF.md`.

**Verification (3):** [new verify-area-content.mjs](creative-pass/verify-area-content.mjs), [area-content-verification.json](creative-pass/area-content-verification.json), [area-content-contextual-back.json](creative-pass/area-content-contextual-back.json). Existing `browser.mjs` and `verify-contextual-back.mjs` are reused unchanged, with a new report filename so historical evidence stays intact.

**Eight JPEGs (8):** each sheet's five columns are360,390,768,1440,1920 px; rows show the dialog's top and internally scrolled bottom. Short Elenite content reuses its unchanged top view in the bottom row. No blank space in the composite should be interpreted as an application section; individual panel crops are normalized to a shared sheet height. All eight final sheets were visually inspected. Earlier media imagery/provenance is preserved without new authenticity/location inference.

| Area | BG | EN |
|---|---|---|
| Sunny Beach | [area-content-sunny-beach-bg.jpg](creative-pass/area-content-sunny-beach-bg.jpg) | [area-content-sunny-beach-en.jpg](creative-pass/area-content-sunny-beach-en.jpg) |
| Nessebar | [area-content-nessebar-bg.jpg](creative-pass/area-content-nessebar-bg.jpg) | [area-content-nessebar-en.jpg](creative-pass/area-content-nessebar-en.jpg) |
| Sveti Vlas | [area-content-sveti-vlas-bg.jpg](creative-pass/area-content-sveti-vlas-bg.jpg) | [area-content-sveti-vlas-en.jpg](creative-pass/area-content-sveti-vlas-en.jpg) |
| Elenite | [area-content-elenite-bg.jpg](creative-pass/area-content-elenite-bg.jpg) | [area-content-elenite-en.jpg](creative-pass/area-content-elenite-en.jpg) |

### Actual verification and limits

Production preview `http://127.0.0.1:4173/`, Chrome **154.0.8037.93**,2026-10-02, viewport height900 px, DPR1, mobile metrics below768 px, no CPU/network throttling. These are local lab interaction checks, not field metrics. **577/577** area assertions pass in **BG/EN ×360/390/768/1440/1920 ×four areas (40 states)**. The reused contextual suite passes **305/305**, BG/EN at360/390/768/1440. It was run before the final fact-gap CSS adjustment; that adjustment changes only spacing, and the final area matrix repeats area return/history at390/1920. No navigation implementation was changed.

| Check | Actual result |
|---|---|
| Content and facts | Exact localized new lead/profile/todo/forWhom/facts/source links; profile length, real bullets, Nessebar history and Sunny nightlife verified. Elenite has only lead/two facts. Static dates/distances versus animated exact integers verified at all40 states. |
| Counting/reduced motion | Each normal opening reaches300/3/5; early300 samples show animation, other values stay static. Reduced openings show final values immediately throughout the matrix. Extra BG/EN390 checks confirm no restart on scroll/language rerender and live reduced motion completes an active counter. Language changes inside an open modal were triggered programmatically; the underlying language controls are inert while the native dialog is open. |
| Type/contrast/geometry | Minimum content text12 px. Computed solid foreground/background contrast minimum **10.52:1**, including copy, fact labels, close and Plan action in all40 states. Fact text ranges stay within their grid columns; no page or scroller horizontal overflow. This is computed text contrast, not photographic-pixel authenticity or a full WCAG audit. |
| Visual review | Fact gap now grows from12 to24 px to separate the English approximate value from its neighboring year. Eight final sheets inspected across all five widths: readable text/lists, no overlapping fact values, two Elenite facts without an invented empty third column. |
| Dialog controls/focus | Full-width below1024 px,620 px desktop drawer; pinned Plan action≥44 px and single mobile Back/desktop close. Tab/Shift+Tab trap, visible≥3 px close-focus outline, Escape, card focus and original scroll return verified throughout the matrix. |
| URL/history/BackLink | Opening pushes one ?detail entry; owned close/Escape pop and restore origin. Direct details close by replace; refreshed owned details close on Back and reopen on Forward. Area→Plan contextual BackLink, refreshed origin and closed-dialog/card/scroll return verified at390/1920 BG/EN. Reused suite also verifies filters/search replace, views push, Plan rhythm replace/keyboard, unsafe-origin rejection and shared direct Plan fallback. |

Reproduce: `npm.cmd run build`, run the existing preview on4173 without duplicate servers, `node docs/creative-pass/verify-area-content.mjs`; then set `SUNNY_VERIFY_REPORT=area-content-contextual-back.json` and run `node docs/creative-pass/verify-contextual-back.mjs`. New script reuses installed TypeScript/Sharp and the existing Chrome helper. An initial harness run redeclared a global CDP const; the evaluation was changed to a scoped expression, without weakening assertions. Final reports replace only this task's outputs; previous reports remain historical evidence.

**Final commands:** `npm.cmd run build` exit **0** (TypeScript + Vite8.0.14,2226 modules, main453.87 kB / gzip145.44 kB; no>500 kB warning); `npm.cmd run lint` exit **0**; `git diff --check` exit **0**. Final build covers the exact application source verified in the final area run. Explicit20-path local checkpoint only; staged diff reviewed and whitespace checked before committing. Post-commit Git state is confirmed in the final report. No push/deployment/next stage.

**Unmeasured:** physical phones/touch/Android gestures, screen-reader speech,200% zoom, other browser engines, new Lighthouse or field CWV, deployed-host status codes, external yacht availability/current operator/prices, new media origin/photographer/license/exact-location checks. This task does not repeat the whole Discover filter-combination/legacy-route/homepage/Plan-rhythm visual matrices; the unchanged contextual/history suite covers its stated flows only. Existing media publication blockers, including Elenite and unknown legacy provenance, remain unresolved. An **AI-origin declaration found** is raw text-label detection with signatures not validated; absence proves nothing. The release gate checks provenance-field presence, not publication rights. Editorial checkedAt is not media clearance.

## Discover dialog backdrop close — 2026-10-02, Part A

**Entry:** correct Sunny Beach root, `redesign-phase3`, HEAD `c47ff333b68fb9722dd44848194ad3576e542a17`, clean. This is the first of two separately authorized local commits. Only `src/components/ui/DiscoverDetailDialog.tsx` changes application behavior. `docs/creative-pass/verify-detail-backdrop.mjs`, `docs/creative-pass/detail-backdrop-verification.json`, this baseline and HANDOFF.md are the other four committed paths. No media, data, alt, copy, homepage, routing, tokens or dependency changed.

The native `<dialog>` already contains a non-focusable, `aria-hidden` custom dimmed backdrop and a panel. A close now requires pointer down and pointer up on the backdrop outside the panel's bounding box. Pointer down on text followed by release outside is ignored; so are content/media scrim/scroller-edge presses. Input during the first200 ms after opening or while the exit is running is ignored. X, mobile Back arrow, Escape and backdrop all invoke the same guarded close callback; `DiscoverPage` retains the session-owned Back versus direct-URL replace rule. The existing dialog exit, body scroll lock, originating-card focus and scroll restoration remain in use. Full-width mobile drawers provide no outside area, while compact mobile dialogs do.

**Evidence:** [reproducible Chrome CDP suite](creative-pass/verify-detail-backdrop.mjs), [final 180/180 results](creative-pass/detail-backdrop-verification.json). Production preview `http://127.0.0.1:4173/`, Chrome154.0.8037.93,2026-10-02, viewport900 px high, DPR1, no CPU/network throttling. BG/EN ×360/390/768/1440/1920 ×drawer/compact: close controls remain single, backdrop has no tab stop; full-height mobile drawer stays open on a press within it; compact mobile touch and mouse backdrop taps and desktop drawer/compact backdrop clicks close. Content/media/scroller-edge clicks and an inside→outside text drag stay open. Session close restores card focus, scroll and history index; X/Escape work. Direct `?detail=` closes by replace; refreshed session detail responds to Back/Forward; reduced-motion close was checked at390/1440 BG/EN. BG/EN390 early backdrop presses **6 and8.7 ms** after opening were ignored, and later presses closed. The first harness run tapped within the intentional200 ms guard; the harness now waits before its valid-tap assertions without changing the app or weakening the early-press check.

**Commands:** `npm.cmd run build` exit **0**, `npm.cmd run lint` exit **0**, `git diff --check` and staged diff whitespace check exit **0**. No screenshots were generated for this interaction-only change. Unmeasured: physical touch/Android Back, screen-reader speech, non-Chrome engines,200% zoom, deployed-host redirects and field performance. Part B Elenite content follows under its separate authorization and commit. No push or deployment.

## Elenite content — 2026-10-02, Part B

**Entry:** correct project root and `redesign-phase3`; clean working tree at the first local checkpoint `9d2b0b01955e1c101b5a970db5d3504634b8b123`. This second scoped commit updates only Elenite's detail data and the component's optional rendering from copy keys. The previous `c47ff33` sourced-area baseline remains a historical record: its two Elenite geographic facts are superseded here. Existing Elenite chapter/summary, Homepage, media, alt, rights/provenance records, Plan venues, routing and tokens are unchanged. No download, dependency, push or deployment.

**Editorial result:** Elenite now has the BG/EN lead, short profile, two real list items, one audience line and one practical visitor advisory. `src/i18n/copy.ts` is the single authored text source. `areaStories.elenite.copyParts` holds a copy key plus explicit supporting source(s) for each clause; its ordinary localized fields derive from those keys so existing search/entry consumers continue to work. The component renders those keys through `useCopy()`. No independent exact year qualified for the fact strip; `facts: []` renders no strip or reserved space. No number counts. The media `publishBlocked` status concerns publication rights and was not changed or used to suppress editorial content.

### Every new published Elenite statement

Every source below was opened and checked on **2026-10-02**; each code record has that actual `checkedAt`. These accommodation, commercial, real-estate and encyclopedia pages are **secondary evidence** for place/history descriptions. The BTA news report is dated **2025-10-03** and was opened as direct reporting of that historical event. This table describes the source support for the exact new dialog clauses, not current operation or access.

| Published BG/EN clause or section | Source record(s) in `copyParts` | CheckedAt / qualification |
|---|---|---|
| Lead: resort complex on the southern Balkan slopes, where the mountains descend to the sea | [Wikipedia: Elenite](https://bg.wikipedia.org/wiki/Елените); [Hotel Kamynite](https://hotelkamynite.com/bg/razvlecheniya/gradski-razhodki/k.k.-elenite) | 2026-10-02; geographic setting |
| Profile: designed as a park with houses, villas and hotels among greenery in a bay below the mountains | [Vila.bg](https://vila.bg/blog/elenite); [Hotel Kamynite](https://hotelkamynite.com/bg/razvlecheniya/gradski-razhodki/k.k.-elenite) | 2026-10-02; historical design wording, no present-condition claim. Sources have similar passages and may share an origin. |
| Profile: Sveti Vlas is the nearest resort | [Hotel Kamynite](https://hotelkamynite.com/bg/razvlecheniya/gradski-razhodki/k.k.-elenite); [Hotel Amore](https://www.hotelamore.bg/?page_id=cp-225&lng=bg-BG); [Mirela](https://www.mirela.bg/prodava-imoti/%D0%BA-%D0%BA-%D0%95%D0%BB%D0%B5%D0%BD%D0%B8%D1%82%D0%B5-zxc19q5939.html) | 2026-10-02; Hotel Amore/Kamynite wording overlaps; no distance published. |
| Profile: Nessebar to the south | [Mirela](https://www.mirela.bg/prodava-imoti/%D0%BA-%D0%BA-%D0%95%D0%BB%D0%B5%D0%BD%D0%B8%D1%82%D0%B5-zxc19q5939.html) | 2026-10-02; direction only; this page attributes its text to turistbg.com. |
| Profile: Cape Emine to the north | [Vila.bg](https://vila.bg/blog/elenite); [Mirela](https://www.mirela.bg/prodava-imoti/%D0%BA-%D0%BA-%D0%95%D0%BB%D0%B5%D0%BD%D0%B8%D1%82%D0%B5-zxc19q5939.html) | 2026-10-02; direction only; false easternmost-Bulgaria description not reused. |
| To do: beach in the resort's bay | [Vila.bg](https://vila.bg/blog/elenite); [Hotel Kamynite](https://hotelkamynite.com/bg/razvlecheniya/gradski-razhodki/k.k.-elenite) | 2026-10-02; subject of an activity, no current access/condition promise. |
| To do: trip towards Cape Emine and the mountain slopes | [Vila.bg](https://vila.bg/blog/elenite); [Wikipedia: Elenite](https://bg.wikipedia.org/wiki/Елените); [Kom–Emine page](https://en.wikipedia.org/wiki/Kom%E2%80%93Emine) | 2026-10-02; destination idea only, no route, trail condition or safety claim. |
| Suited to: stay away from Sunny Beach's busy centre | [Vila.bg](https://vila.bg/blog/elenite) for the locality relationship | 2026-10-02; expressly marked **editorial comparison** in data, not a measured resort-size/noise/suitability fact. |
| Practical: after the October2025 flood, check current beach condition and access before travel | [BTA October3 gallery](https://www.bta.bg/bg/galleries/bulgaria/436531); [BTA October3 flood report](https://www.bta.bg/en/news/bulgaria/980596-three-killed-in-flood-hit-resort-of-elenite) | 2026-10-02; BTA confirms the dated flood. The line is visitor advice and asserts no current restriction, damage or recovery status. |

The requested BTA article ID `980311` was attempted at its supplied `/en/local-focus/` URL and canonical `/en/news/bulgaria/` URL, but the browser fetch returned an error/429. The specified BTA gallery opened. The separate dated BTA report ID `980596` opened and explicitly confirms flooding in Elenite, so the practical line does not rely on an inaccessible article. The supplied Capital and Interreg pages also returned fetch errors and were not used. No alternative claim about the route to Cape Emine was introduced.

| Omitted target clause or proposed fact | Reason |
|---|---|
| Construction began in1985; proposed1985 fact | Vila.bg, Hotel Kamynite and Wikipedia repeat unusually similar construction wording; two **independent** supports could not be established from the opened pages. Omitted from both profile and facts. |
| 4–5 km,7–8 km, or any other distance/range | The opened sources disagree on measurements, and a range would be an unsupported editorial combination. |
| Cape Emine marks the eastern end of the mountain range | The opened Kom–Emine article directly establishes the trail's eastern terminus at the cape. It does not directly establish the requested precise mountain-range endpoint wording; only “Cape Emine is to the north” remains. |
| Cape Emine is Bulgaria's easternmost point | Mirela says this, but it is incorrect; omitted. |
| “Smaller resort” comparison | The opened pages do not verify relative size; omitted from the suited-to line. |
| Present access, beach safety/condition, operating status, recovery, quiet or calm, beach length | Not established by the opened secondary pages after the2025 flood; the practical line asks the visitor to check current conditions. |
| Specific path to Cape Emine or cliff/sea safety instructions | The opened sources do not establish a current traversable route or those exact instructions; omitted. |

**Exact files for Part B (11):** application `src/data/areaStories.ts`, `src/i18n/copy.ts`, `src/components/ui/AreaStoryDetails.tsx`; documentation `docs/baseline.md`, `docs/HANDOFF.md`; verification [script](creative-pass/verify-elenite-content.mjs), [report](creative-pass/elenite-content-verification.json), and four JPEGs below. No CSS or separate data source was added.

| View | Historical before at `c47ff33` | Final after at390/1440 |
|---|---|---|
| BG mobile | [prior five-width Elenite sheet](creative-pass/area-content-elenite-bg.jpg) | [390 px top/bottom](creative-pass/elenite-content-bg-390.jpg) |
| EN mobile | [prior five-width Elenite sheet](creative-pass/area-content-elenite-en.jpg) | [390 px top/bottom](creative-pass/elenite-content-en-390.jpg) |
| BG desktop | [same prior BG sheet](creative-pass/area-content-elenite-bg.jpg) | [1440 px top/bottom](creative-pass/elenite-content-bg-1440.jpg) |
| EN desktop | [same prior EN sheet](creative-pass/area-content-elenite-en.jpg) | [1440 px top/bottom](creative-pass/elenite-content-en-1440.jpg) |

**Verification:** production Vite preview `http://127.0.0.1:4173/`, Chrome154.0.8037.93,2026-10-02, height900 px, DPR1, mobile metrics below768 px, no CPU/network throttling. **112/112** assertions: BG/EN ×360/390/768/1440/1920 open/close Elenite; localized lead/profile/todo/audience/practical exact, no facts/count targets/empty strip, list semantics, practical line last, minimum text12 px, one close and pinned≥44 px Plan action, no page/dialog horizontal overflow, Tab focus and Escape return to original card/scroll/history, static reduced-motion state. BG/EN390/1440 direct `?detail=` close by replace, refreshed session Back/Forward; additionally all three other area dialogs retain their prior content at390/1440. Four compressed final images were visually inspected; on mobile the practical line is reached by the dialog's internal scroll above the pinned action. The prior backdrop suite remains historical proof of Part A; its implementation is unchanged.

`npm.cmd run build` exit **0** (Vite8.0.14,2226 modules, main457.21 kB / gzip146.68 kB, no>500 kB warning); `npm.cmd run lint` exit **0**; `git diff --check` and staged diff whitespace check exit **0**. One explicit11-path local commit. **Unmeasured:** physical touch/Android, screen-reader speech,200% zoom, other browser engines, deployed URL status, current beach/access/recovery conditions, new field/Lighthouse data, media rights and exact image geography. The existing Elenite photo publication-rights blocker remains. No push or deployment.

## Discover primary views stay available — 2026-10-02

**Entry:** correct root `C:/Users/Administrator/SunnyBeachProjects/sunny-beach-beyond`, branch `redesign-phase3`, clean starting HEAD `cc32889c31411ae4eab5c99402fb3cef55fd2196`. Scope is the primary Discover navigation only; records, copy, media, card design, routes and subordinate-filter behavior are unchanged. No dependency, download, push or deployment.

**Cause:** `countForView()` applied the current `area` to each primary view's count. The tile then treated count zero as availability zero: it received `aria-disabled`, the click handler prevented navigation, the count disappeared, and CSS muted its text and image. Its target URL also carried the old area into the new view. For `/discover?view=places&area=nessebar`, Evening therefore appeared unavailable even though the complete Evening view contains four records.

**Correction:** primary totals are now calculated across all `discoverEntries` for that view: Areas **4**, Beaches **6**, Places **7**, Evening **4**. All four tiles remain ordinary focusable links and always show their totals. A primary-view target contains the selected `view`, no `area`, and the existing trimmed `q` when present. React Router performs that as one normal link push. Area-chip changes still use `replace`. The active tile retains `aria-current="page"`, including while a search is present. The unused disabled selectors were removed. Empty-search handling remains the existing concise empty state.

The expanded contextual-return matrix exposed a pre-existing mobile settle edge: on 360/390 px the entering Discover route initially had 50 px less scrollable height, so the one-time restore was clamped and never retried after the page reached full height. The existing `ScrollToTop` settle loop now reapplies that clamped target only within its existing first 650 ms. It still stops after the same stability window and keeps `focus({ preventScroll: true })`; no navigation or route contract changed.

**Evidence:** [focused Chrome script](creative-pass/verify-discover-primary-views.mjs) and [160/160 report](creative-pass/discover-primary-views-verification.json). Production Vite preview `http://127.0.0.1:4173/`, Chrome version recorded in the report, 2026-10-02, viewport height 900 px, DPR 1, no CPU/network throttling. BG/EN at 360, 390, 768, 1440 and 1920 px verified:

- Places + Nessebar begins with two filtered results; every primary link remains enabled, full-opacity, unfiltered and at least 44 px, with the same four global totals.
- Mouse selection of Evening produces `/discover?view=night`, removes `area` in the same push (`history.state.idx` +1), selects Evening and renders all four Evening records. Refresh keeps that state; Back restores Places/Nessebar and its two records; Forward restores Evening/All areas.
- Each of the four primary choices was activated by keyboard Enter and by CDP touch emulation in every language/width combination. The correct total record set and active state appeared with no horizontal overflow.
- The deliberate query `no-such-coastal-result-92741` survived a Places/Nessebar → Evening change as `/discover?view=night&q=...`; the existing zero-result search state appeared and no primary link became disabled.
- At all five widths in both languages, Evening detail → Plan → contextual Back returned to closed `/discover?view=night`, restored the originating `night-clubs` card focus and exact scroll point.

The initial harness read the URL before React completed its render; its wait was corrected to require the active tile and expected result count. A later CDP error came from returning a DOM node from a wait expression; the condition now returns a boolean. The all-width run then caught the real 50 px mobile restoration edge above; the final test waits for the exact requested scroll and card focus, with no tolerance. No screenshots were generated because the visual requirement is fully covered by computed disabled attributes, pointer events, opacity/filter, active state, target geometry and the live interaction matrix.

**Commands:** `npm.cmd run build` exit **0** (Vite 8.0.14, 2226 modules, Discover chunk 21.44 kB / gzip 7.37 kB, main 457.33 kB / gzip 146.72 kB); `npm.cmd run lint` exit **0**; `git diff --check` and staged whitespace check exit **0**. **Unmeasured:** physical touch hardware, screen-reader speech, 200% zoom, non-Chrome engines and deployed-host behavior. Historical scripts/reports that expected disabled zero-count primary tiles describe the previous interface. No push or deployment.

## Plan venue cards, Vega and Dionis — 2026-10-02

Entry state: root `C:/Users/Administrator/SunnyBeachProjects/sunny-beach-beyond`, branch `redesign-phase3`, HEAD `87ca710` (“Keep Discover primary views available”), clean tree. The owner explicitly authorized `planVenues.ts`, the scoped BG/EN copy keys, the Plan venue section and the minimum `PlanPage.tsx` wiring; this supersedes the earlier `planVenues.ts` freeze. No media file, credit, alt record, media script, manifest, Discover source, homepage, routing or design token changed. No dependency, download, push or deployment.

**The section is not photographic.** The generated manifest is empty (`mediaManifest = {}`), so no slot has an eligible published image. **0 of 9 cards show an image; 9 of 9 show the designed placeholder.** The image path exists and was exercised only with a temporary fixture that was discarded (below).

### Venues (nine)

Beach: Palm Beach Bar & Grill, Beach Bar KIMBO. Old town: Sale Marino, Vega, Dionis. Sunset: NOTI Piano Bar, Soul Beach. Night: The Funny Pub, Bedroom Beach Club. LA PLAYA stays excluded; no other venue was added. The seven earlier records keep their name, locality, sentence, sources, `checkedAt` 2026-09-30 and exact Maps search URL; all seven stay `mapsKind: "search"`. Each record gained `type` and `photoSlot`; `mapsKind` now allows `"place"`.

| Venue | type | photoSlot (existing slot id) | mapsKind |
|---|---|---|---|
| Palm Beach Bar & Grill | beach-bar | `venue-type-beach-bar-1` | search |
| Beach Bar KIMBO | beach-bar | `venue-type-beach-bar-1` | search |
| Sale Marino | gastro-bar | `venue-type-gastro-bar-1` | search |
| Vega | restaurant | `venue-type-restaurant-1` | place |
| Dionis | restaurant | `venue-type-restaurant-1` | place |
| NOTI Piano Bar | piano-bar | `venue-type-piano-bar-1` | search |
| Soul Beach | beach-bar | `venue-type-beach-bar-1` | search |
| The Funny Pub | pub | `venue-type-pub-1` | search |
| Bedroom Beach Club | beach-club | `venue-type-beach-club-1` | search |

Palm Beach Bar & Grill is typed `beach-bar` from its own name; its existing sentence (“A bar and grill in Sunny Beach.”) is unchanged. This is an editorial classification, not an operator statement. Generic type slots are shared, so their imagery is treated as decorative (`alt=""`), is never presented as a photograph of a named venue, and is shown at most once per rhythm (first card keeps it). The stored alt records are not altered.

### Vega — evidence

- Owner-selected. Owner-supplied Google Maps **place** URL, opened by the owner on **2026-10-01**. The supplied URL carried no `entry` or `g_ep` parameter, so it is stored as given: `https://www.google.com/maps/place/Vega/@42.6576681,27.7337931,168m/data=!3m1!1e3!4m15!1m8!3m7!1s0x40a69f5d6d18eeab:0x6b0f7338542adf13!2sNessebar!3b1!8m2!3d42.6592159!4d27.7355859!16zL20vMDIwYjZ3!3m5!1s0x40a6a1e003858f85:0x7aea9a249d6dbe61!8m2!3d42.6580284!4d27.7349025!16s%2Fg%2F11d_8_mdt1`
- Owner screenshot of the Google listing (2026-10-01): name “Vega” / “Ресторант Вега”, category Restaurant, with a Facebook link and a menu link on the listing. The screenshot and those two URLs were not supplied to this task and were not seen here.
- Secondary only: TripAdvisor listing `https://www.tripadvisor.com/Restaurant_Review-g303648-d8455124-Reviews-Vega-Nessebar_Burgas_Province.html`. Not opened in this task.
- **Operator page not located.** The repository held no Vega evidence. One targeted web search on 2026-10-02 returned a candidate Facebook page titled “Ресторант ВЕГА” (`facebook.com/p/…-100069786768609/`) and an Instagram handle `vega.old.nesebar`. Neither was opened, and neither could be matched to the Facebook link on the owner’s listing, so no operator link is stored or shown. A Google or TripAdvisor listing is not an operator page.
- Displayed: type Restaurant, “Ресторант в Стария Несебър.” / “A restaurant in Old Nessebar.”, locality “Стария Несебър” / “Old Nessebar”. Not displayed: street address (the listings disagree; aggregator results gave yet another form), coordinates, rating, review count or quotes, price band, hours, cuisine, view, any listing photo.

### Dionis — evidence

- Owner-selected. Owner-supplied Google Maps **place** URL, opened by the owner on **2026-10-02**, stored as given (no `entry`/`g_ep` present): `https://www.google.com/maps/place/Dionis/@42.6590162,27.7319392,119m/data=!3m1!1e3!4m15!1m8!3m7!1s0x40a69f5d6d18eeab:0x6b0f7338542adf13!2sNessebar!3b1!8m2!3d42.6592159!4d27.7355859!16zL20vMDIwYjZ3!3m5!1s0x40a69f5fd61702db:0x80f87154c150ab59!8m2!3d42.6590008!4d27.7324547!16s%2Fg%2F11bc7pmry8`
- Source as stored: “owner-selected; Google Maps listing supplied by the owner; operator source not located”.
- **Operator page not located.** No project evidence; one targeted web search on 2026-10-02 returned only aggregators and directories (pochivka.bg, oink.bg, restaurant.bg, where2go.bg, directmap.co). No operator website or official social page was confirmed, so none is stored. Aggregator claims about cuisine and a sea view are not used.
- Displayed: the same neutral restaurant sentence and locality as Vega. No address, coordinates, rating, price, hours, or any sea/bay-view wording.

### Link results

- Vega and Dionis: `href` equals the owner’s place URL exactly; accessible name “Отвори в Google Maps — отваря мястото: Vega, Стария Несебър” / “Open in Google Maps — opens the place: Vega, Old Nessebar” (same pattern for Dionis).
- The other seven: unchanged search URLs; accessible name “… — търсене: <name>, <locality>” / “… — search: …”. Every label starts with the visible text.
- Neither place URL was opened by this task’s browser; “opened” is the owner’s statement. Whether each resolves to the intended pin today is **unverified** here.
- Operator link shown only for Sale Marino (`https://sale-marino.com/`, the venue’s own site, already the accessed primary source on 2026-09-30; not re-opened today). The other five accessed primaries are resort, marina or group pages and are kept as sources without a visible link.

### Interface

New `PlanVenues` section component (root `data-no-translate`), reusing the existing `MediaSlot` and manifest. Navy band with original CSS contour lines, gold cocktail-icon eyebrow (“Барове и ресторанти” / “Bars and restaurants”, added because no eyebrow existed) and the unchanged title. Night uses pure `--navy-950` with a quieter pattern and deeper cards; only existing tokens and `color-mix` of them. Card: 12 px radius, about 16:10 media slot with a 56 px gold-ringed medallion placeholder, type chip with Lucide icon, name in Cormorant, locality with pin, one sentence, gold 44 px+ Maps pill. Lucide has no fork-and-glass glyph; Restaurant uses `Utensils`. The placeholder medallion now receives the same resolved venue-type icon as the chip from one map. Shared note includes payment methods.

`PlanPage.tsx`: renders `<PlanVenues>` and drops the venue list from the existing Framer entrance selector, so Framer and the CSS rise never animate the same element. Hero, itinerary, route content and tabs are untouched. The list is keyed by rhythm; cards use the existing `motion-rise` with 60 ms steps; under reduced motion the animation is removed outright (the global rule shortens duration but keeps delay).

### Verification

Chrome 154.0.8037.93, production preview `127.0.0.1:4173`, DPR 1, height 900. [Script](creative-pass/verify-plan-venue-cards.mjs), [report](creative-pass/plan-venue-cards-verification.json): **624/624**, BG/EN × 360/390/768/1440/1920 × four rhythms. Covered: exact venues and order (2/3/2/2); all nine exact venue chip/placeholder icon pairs; representative unchanged shared beach/place/area/night placeholders at 390/1440; exact Maps URL, kind and label; title, eyebrow, note; no index numbers; placeholders only; text ≥ 12 px (minimum 12) and contrast ≥ 4.5:1 (minimum computed 5.93:1, text over solid backgrounds); 44 px Maps action; card not nested in an interactive element; no horizontal overflow; two balanced columns, three columns ≥ 1024, two plus a full-width horizontal third at 768, stacked on mobile; Vega/Dionis locality-only text; darker Night band; rise with 0/60/120 ms; itinerary node not remounted and no page fade; replace history; six rapid selections leave only the Night pair; reduced motion immediate; arrow-key tabs; keyboard focus ring and 4 px lift on the Maps action; BackLink present; DOM-fixture fallbacks for 1 (full-width horizontal row) and 4 (2×2 / stacked). Fallback counts are test DOM, not guide content.

Harness corrections: a wait for the React commit after an arrow key, a settle before measuring cloned cards that replay the entrance, exact Lucide class checks, representative shared-placeholder checks and a nonzero exit when any assertion fails. The Waves component's emitted class is `lucide-waves-horizontal`; the assertion was corrected to that observed class rather than weakening the check.

Image path: a temporary manifest entry pointed `venue-type-beach-bar-1` at the existing Commons Sveti Vlas derivatives with a deliberately non-empty alt. [Fixture report](creative-pass/plan-venue-cards-fixture-verification.json): **26/26** (BG/EN × 390/1440): image with `srcSet`, rendered `alt=""`, “Илюстративна снимка” / “Illustrative photo” tag, second card of the same slot stays a placeholder, hover lift 4 px and zoom 1.025. The fixture was then discarded: the manifest’s Git blob hash equals HEAD, the rebuilt bundle contains neither the fixture alt nor the image in the Plan chunk, and the fixture screenshot was deleted.

Navigation regression: the existing `verify-discover-primary-views.mjs` (contextual Plan return, exact scroll and card focus at five widths) was run three times against this build. The first run stopped at **150/151** with a timeout on the first contextual-return step; an isolated reproduction at 360/390/1440 returned the exact scroll and focus, and two further full runs passed **160/160**. The cause of the single timeout was not identified; treat it as an unexplained intermittent. Its tracked report was restored to the committed version.

`npm.cmd run build` exit 0, `npm.cmd run lint` exit 0, `git diff --check` exit 0, `npm.cmd run media:check` exit 0.

Eight compressed JPEGs, four genuine pairs (before = HEAD `87ca710` build): `creative-pass/plan-venue-cards-{before,after}-old-town-bg-390.jpg`, `-old-town-bg-768.jpg`, `-old-town-en-1440.jpg`, `-night-en-1440.jpg`; [capture script](creative-pass/capture-plan-venue-cards.mjs). All eight were inspected visually in their final form.

**Unverified / untested:** Vega and Dionis operator pages; that either place URL opens the intended pin; the TripAdvisor page and the owner’s screenshot (not seen); current operation, hours, prices and payment of all nine; all seven older Maps searches and sources (not re-opened); physical devices and touch hardware; screen-reader speech; 200% zoom; non-Chrome engines; deployed host; Lighthouse or field performance. The generated slot documentation is current at 37 slots after the following consistency correction. All earlier media publication blockers remain.

## Venue-card placeholder and media-slot consistency — 2026-10-02

Entry state: root `C:/Users/Administrator/SunnyBeachProjects/sunny-beach-beyond`, branch `redesign-phase3`, HEAD `c96ac52c0e2ce6221ec30c63514356becbb58599`, clean tree; `c96ac52` was confirmed as an ancestor. The generated manifest's pre-task SHA-256 was `469132367e2add7535ecd2462559237830bee5e81a89fc5bb0ffc966b2616d95` (172 bytes). No dependency, download, push or deployment.

### Slot model and count

`mediaSlots.ts` intentionally derives one named reserve for every record in `planVenues` and separately declares seven reusable venue-type slots. The current total is therefore **37 = 21 Discover + 9 named venue reserves + 7 venue-type slots**. Vega and Dionis introduced the expected named reserves `venue-vega` and `venue-dionis`; this is not a duplicate or parallel naming bug. Their cards, like every other venue card, point at a reusable type slot. No `photoSlot` value or media data changed.

The documentation generator did have a factual template bug: it hard-coded “seven existing venue names” and “Plan is unchanged”. It now derives the named and type counts from `mediaSlots` and records that Plan cards consume reusable type slots. `docs/MEDIA-SLOTS.md` was regenerated to list all 37 slots.

| Venue | Rhythm | Type | Chip icon | Placeholder icon | `photoSlot` |
|---|---|---|---|---|---|
| Palm Beach Bar & Grill | Beach | beach-bar | Martini | Martini | `venue-type-beach-bar-1` |
| Beach Bar KIMBO | Beach | beach-bar | Martini | Martini | `venue-type-beach-bar-1` |
| Sale Marino | Old town | gastro-bar | Wine | Wine | `venue-type-gastro-bar-1` |
| Vega | Old town | restaurant | Utensils | Utensils | `venue-type-restaurant-1` |
| Dionis | Old town | restaurant | Utensils | Utensils | `venue-type-restaurant-1` |
| NOTI Piano Bar | Sunset | piano-bar | Music | Music | `venue-type-piano-bar-1` |
| Soul Beach | Sunset | beach-bar | Martini | Martini | `venue-type-beach-bar-1` |
| The Funny Pub | Night | pub | Beer | Beer | `venue-type-pub-1` |
| Bedroom Beach Club | Night | beach-club | Umbrella | Umbrella | `venue-type-beach-club-1` |

### Implementation and verification

`PlanVenues` retains its single venue-type-to-Lucide map. Its already resolved icon now enters `MediaSlot` through the optional `placeholderIcon` prop and feeds both the visible type chip and the decorative placeholder. The placeholder remains under `aria-hidden="true"`; alt logic and unrelated subject-icon fallbacks are unchanged. No card text, layout, motion, venue data, Maps URL, design token, image, credit, alt record or manifest entry changed.

Production-preview evidence is the updated [624/624 report](creative-pass/plan-venue-cards-verification.json), Chrome 154.0.8037.93, DPR 1, height 900, BG/EN × 360/390/768/1440/1920 × all four rhythms. It verifies 2/3/2/2 venues, exact icon pairs for all nine records, representative unchanged beach/place/area/night fallbacks at 390/1440, no published venue images, Maps hrefs/labels, layout, no horizontal overflow, rapid rhythm changes, keyboard focus and reduced motion. The external Maps destinations were not opened.

Final commands: `npm.cmd run build`, `npm.cmd run lint`, `npm.cmd run media:check`, `git diff --check` and `git diff --cached --check` exit **0**. The generated manifest remains 172 bytes with SHA-256 `469132367e2add7535ecd2462559237830bee5e81a89fc5bb0ffc966b2616d95`, byte-for-byte equal to the pre-task file. `src/assets` remains 34 files, and `git diff` shows no manifest, asset, credit, `mediaSlots.ts` or `planVenues.ts` change.

**Unmeasured:** physical devices and touch hardware, screen-reader speech, 200% browser zoom, non-Chrome engines, deployed behavior, field performance and opening the external Maps destinations. Media publication and rights blockers remain unchanged.

## Academic-demo Discover and Plan media intake — 2026-10-02

- Started from clean `36732ea30479ed06506dc14f288bdfb97b3de363` on `redesign-phase3`. The owner authorized 15 locally stored Pexels files for academic-demo use with partial rights data. No dependency, download, routing, layout, card copy, Maps URL or unrelated data changed.
- The pipeline now accepts a narrowly constrained partial-rights record only when it remains illustrative, uses author `unknown`, blank source URL, exact Pexels/academic-demo fields, a real reserved slot, localized alt text and an explicit provenance note. Standard intake requirements remain unchanged. `slot_id` supports the owner's exact filename-to-slot mapping. Generated manifests retain partial-rights fields; release mode blocks every such record.
- Intake published 15 manifest records and 41 responsive WebPs (3,640,082 bytes): six Discover records and nine named Plan venue slots. Source observations precede conversion; original bytes are retained locally in ignored `media-src/originals/`. No source was upscaled. The generated slot document labels every new record `photo ready (illustrative; partial rights)` and states that availability is not clearance.
- UI disclosure: all illustrative media now shows the existing localized `Илюстративна снимка` / `Illustrative photo` label. Discover and Plan use the manifest's BG/EN subject alt text. No alt text says that a generic image depicts the named venue or named place. The nine `planVenues.ts` edits change only `photoSlot`, one unique named slot per existing venue.
- Production preview: Chrome 154.0.8037.93, `http://127.0.0.1:4173`, 390×900 and 1440×900, DPR 1, no throttling. **179/179 assertions passed** across BG/EN: Discover Places and Evening cards plus details dialogs; all four Plan rhythms (2/3/2/2 venue counts); exact slots and localized alt/labels; responsive `srcset`/`sizes`; distinct images; Maps actions retained; Escape close; Plan Arrow-key tabs; rapid selection settles on Night; live reduced motion removes venue entrance animation; no horizontal overflow. Lazy images were scrolled into view before load assertions.
- Eight compressed screenshots were visually inspected: [Discover Places BG 390](creative-pass/demo-media-discover-places-bg-390.jpg), [Discover Evening EN 1440](creative-pass/demo-media-discover-night-en-1440.jpg), [Plan Beach BG 390](creative-pass/demo-media-plan-beach-bg-390.jpg), [Plan Beach EN 1440](creative-pass/demo-media-plan-beach-en-1440.jpg), [Plan Old town BG 1440](creative-pass/demo-media-plan-old-town-bg-1440.jpg), [Plan Sunset EN 390](creative-pass/demo-media-plan-sunset-en-390.jpg), [Plan Night BG 390](creative-pass/demo-media-plan-night-bg-390.jpg), [Plan Night EN 1440](creative-pass/demo-media-plan-night-en-1440.jpg). The crops retain their visible subjects, illustration labels are legible, mobile cards stack, desktop rows balance, and no clipping or empty media slots were observed. [Harness](creative-pass/verify-demo-media.mjs); [report](creative-pass/demo-media-verification.json).
- Pipeline/check evidence: `media:sync` exit 0 (15 published, 0 held/rejected/unmatched/errors); `media:scan` exit 0; `media:slots -- --write-docs` exit 0; default `media:check` exit 0 (15 published, 41 generated). `media:check -- --release` exit **1 by design**: 15 explicit partial-rights errors plus the existing 22 legacy unknown-provenance paths. Build/lint/diff results are recorded after the final exact-state run below.
- Unmeasured: physical devices and touch hardware, screen-reader speech, 200% zoom, non-Chrome engines, field performance, deployed behavior, external Maps destinations, individual Pexels pages/contributors and publication permission. Raw-byte declaration absence is not proof of photographic origin. Public release remains blocked by every partial-rights record, all 22 legacy unknown-provenance assets, and the existing unresolved media/location claims including Elenite.
**Final exact-state checks:** `npm.cmd run build` exit 0; `npm.cmd run lint` exit 0; `npm.cmd run media:check` exit 0; `npm.cmd run media:check -- --release` exit 1 as the required honest release block; `git diff --check` exit 0. Vite 8.0.14 transformed 2,269 modules; the main JS chunk is 458.27 kB (146.99 kB gzip), below the prior 500 kB warning threshold.
## Coast route signature scene (E05 + E18, E04 in scene) — 2026-10-03

- Started clean at `7af3ccc` on `redesign-phase3` (the previously reported `f7957c6` docs checkpoint plus the owner's committed ROADMAP update). Owner-authorized scope: replace the homepage area chapters with one CoastRoute scene, original BayMap SVG, scoped motion under `src/motion/`, BG/EN keys, docs/evidence. No routing, data, facts, Maps, media, credits, manifest, image, header, hero, Plan or Discover change. No push or deployment.
- **Dependencies: none added.** GSAP/@gsap/react were not needed: a CSS `position: sticky` stage inside a taller track provides the pin without spacers, and one rAF-throttled native scroll reader drives the line and the active area. This also follows ROADMAP phase 1 (no new libraries). Framer Motion is not used by the scene, so GSAP/Framer separation is moot here. Measured motion layer (`src/motion/*`, React external, Rolldown minify): **4,274 B minified / 1,880 B gzip**, against VISION's 80 KB gzip effects budget. HomePage chunk 12.21 kB → 19.67 kB (3.49 → 6.57 kB gzip) for the whole scene incl. map and panels, replacing CoastChapters; HomePage CSS 2.62 → 4.35 kB gzip; index chunk 146.96 → 147.35 kB gzip (new copy keys).
- **Files:** new `src/motion/sceneMode.ts` (matchMedia modes via useSyncExternalStore), `scrollFrame.ts` (rAF scroll/resize reader, sticky progress/target), `coastRouteMotion.ts` (scene controller), `useCoastRoute.ts` (scoped lifecycle + failure fallback); new `src/components/sections/CoastRoute.tsx/.css`, `BayMap.tsx/.css`; removed `CoastChapters.tsx/.css`; `HomePage.tsx` mounts CoastRoute in the same position; `copy.ts` changes `chapters.title`/`chapters.accentWord` to the approved heading and adds `chapters.mapLabel`, `chapters.mapDescription`, `chapters.showArea`, `chapters.mountains`, `chapters.sea` in BG and EN. The old section had no id/anchor; none was referenced elsewhere.
- **Content:** existing `areaStories` only — area name, unchanged `chapter` introduction, `facts.slice(0, 3)` (sourced values/labels; Elenite has none, so no strip), existing Discover URLs and action labels, the same four photographs/srcsets, Elenite object position 42% and its existing alt; other photos keep `alt=""`. No count-up (optional; not needed).
- **BayMap:** original 720×680 SVG, north up, schematic relative geography: Sunny Beach on the bay's shore, Nessebar's peninsula to the south-east, Sveti Vlas and Elenite on the northern shore below a dotted Balkan Mountains edge, sea to the east, depth lines, a static compass rose. No coordinates, distances or access claims. The gold dashed connection follows the chapter order (Sunny Beach → Nessebar → across the bay to Sveti Vlas → Elenite) and is revealed by a mask (`pathLength=1`, mask stroke offset); dashes never march. A faint ghost of the full connection stays visible. Decorative SVG is `aria-hidden`; the container is `role="group"` with a localized label and visually hidden description stating it is not a navigation map or verified route. Locations are HTML `<button>`s outside the hidden SVG, localized names (“Покажи …” / “Show …”), `aria-current` on the active one, ≥44 px targets.
- **Desktop ≥1024 px and ≥600 px tall (pinned):** sticky stage below the 68 px header plus its 1 px rule; scroll distance exactly 3 viewport heights (track − stage). Left: heading “Четири посоки. Един бряг.” / “Four directions. One coast.”, intro and map; right: large photograph with the area name on a scrim, introduction, up to three facts and the Discover action. Progress is split into four states; each state holds for 8% of a quarter, then the next segment draws and arrives exactly as the panel switches, in both directions. Photo crossfade 0.6 s with the outgoing photo held beneath the incoming one; text out 0.2 s / in 0.4 s. Inactive panels are `inert`. React state changes only when the area changes. Map selection smooth-scrolls to the step's landing point while keeping the selected area displayed (no intermediate flashes); wheel/touch/scroll keys release it. Arrow/Home/End move between map buttons and select; Tab order is normal. Focus never moves into the panel. No snapping, wheel interception or scroll locking. Bottom padding keeps the floating back-to-top button off the action.
- **E04 (scene only):** day (cream-50) → afternoon (cream-100) → sunset (cream-100 + 26% terracotta) → dusk (cream-100 + 42% sea-mist), plus a soft gold sun glow that lowers and fades. All four states and every interpolation are light enough for navy text; no clock or times. The rest of the homepage background is unchanged.
- **Tablet 768–1023 px:** no pin; four panels in vertical flow (photo/text side by side). With ≥720 px viewport height the compact map is sticky under the header and its active location/connection follows the visible panel; shorter tablets use a normal-flow map. Selection scrolls to the panel below the map.
- **Mobile <768 px and short desktops (<600 px tall):** compact overview map, then four stacked panels; native scroll, no spacer; the connection draws once (≈1.8 s) when the map enters view. Selection scrolls to the panel with header clearance and moves focus to its heading.
- **Reduced motion and failure:** `static` mode: no sticky stage, no transitions/ring, full connection, all panels visible, immediate selection scroll with focus on the panel heading. Live preference changes switch modes without reload. If the controller throws, the scene renders the same static mode (implemented and tested by breaking the markup contract). Cleanup on mode, breakpoint and route changes removes listeners, inline offsets and progress variables.
- **Deliberate adjustments to VISION/ROADMAP:** no GSAP/ScrollTrigger/Lenis/snap; no horizontal track or `0X / 04` indices (owner decision); no compass rotation by progress or moving boat; no hover highlighting (hover must not select); narrative order is the established chapter order, not south→north; one activation ring instead of a pulse; E04 changes by area with 0.6 s transitions, not a continuous scrub; header remains the solid navy bar.
- **Verification:** Chrome 154.0.8037.93 headless, production preview `http://127.0.0.1:4173`, DPR 1, no throttling. **104/104 assertions** ([report](creative-pass/coast-route-verification.json), [harness](creative-pass/verify-coast-route.mjs)): BG/EN 1440×900 forward and backward through 15 progress points (active panel, inert, photo/text opacity, light, exact segment offsets, map state), stage below header, no clipping, contrast and 12 px minimum; per-frame crossfade samples; map selection and focus retention; rapid selection settles on the latest; Arrow selection; Tab reaches only the active action; Discover action → Back without duplicate window listeners; language switching; 1440→768→1440 resize cleanup; BG/EN 390×844 flow, one-time reveal, ≥12 px labels, ≥44 px targets, selection clearance and heading focus; 768×1024 sticky map, selection clearance and following; 768×640 normal-flow map; 360×740, 1920×1080, 1280×600 (pinned, no clipping) and 1366×560 (flow); live reduced motion on/off; failure fallback. Minimum measured text contrast **6.2:1** (dusk); area names are large text on a navy scrim. Page CLS while scrolling: 0.016 (390) / 0.002 (1440); unthrottled local LCP 364 ms / 380 ms.
- **Visual evidence (all inspected, plus unsaved intermediate-frame and 768/1280×600 reviews):** [desktop BG Sunny Beach](creative-pass/coast-route-desktop-bg-1440-sunny-beach.jpg), [desktop EN Sveti Vlas at sunset](creative-pass/coast-route-desktop-en-1440-sveti-vlas.jpg), [mobile BG 390](creative-pass/coast-route-mobile-bg-390.jpg), [reduced motion BG 1440](creative-pass/coast-route-reduced-bg-1440.jpg). No video: no recorder (ffmpeg) is installed; motion is evidenced by per-frame samples in the report.
- **Unmeasured:** Lighthouse (not installed; no new testing stack added), throttled/field performance, physical phones/tablets and touch momentum, Safari/Firefox (sticky/subgrid/container-query/`inert` support assumed from current engines), screen-reader speech, 200% zoom, deployed behavior. Media rights/publication blockers are unchanged.
- **Final checks:** `npm.cmd run build` exit 0; `npm.cmd run lint` exit 0; `git diff --check` and `git diff --cached --check` exit 0.

## BayMap geography correction — 2026-10-03

- Started clean at `ab0bc4b` on `redesign-phase3`. Owner-authorized focused correction of BayMap geometry using three owner-supplied screenshots (current site map; Google Maps satellite and map views) as geographical references only. Nothing from them is embedded or traced as an asset; the drawing remains an original simplified line in the navy/cream/gold identity. No content, facts, photographs, alt text, credits, manifest, routing, tokens, header, hero, Plan, Discover, motion logic, timing or breakpoints changed. No dependency, download, push or deployment.
- **Distortions corrected:** (1) the western Sunny Beach shore was short and slanted; it now runs long and almost straight north–south for most of the bay's height; (2) the north-west corner was a long diagonal; it is now a compact bend into the northern shore; (3) the northern shore now runs east from Sveti Vlas and steps gently south to Elenite, which sits lower than Sveti Vlas as in both references; (4) Old Nessebar was a round bulb on a wide neck; it is now a small peninsula elongated east–west, joined to the mainland by a narrow causeway, with the mainland's southern shore turning back south-west; (5) relief lines lie only inland, north of Sveti Vlas and Elenite; (6) the land strip west of Sunny Beach now reads as land rather than the map edge. A small marina breakwater marks Sveti Vlas.
- **Construction:** one local frame (`viewBox 60 0 792 640`, north up, single uniform scale) is shared by coastline, land, relief, connection and HTML overlays. Location anchors and region labels are placed by one `place()` transform from the same frame (the previous separate vertical offset was removed). Anchors: Sunny Beach on the western shore, Nessebar inside the peninsula, Sveti Vlas on the northern bend, Elenite farther east and lower on the northern shore. Sveti Vlas's label moved above its point to keep the coastline visible; labels are offset only for readability. Map aspect is now 792:640; the desktop map width rule (`123.75cqh`) and tablet sticky map width follow it. No coordinates, distances or route claims are shown.
- **Connection:** the three segments (Sunny Beach → Nessebar → across the bay → Sveti Vlas → Elenite) were redrawn offshore to start and end exactly on the new anchors; the ghost line and reveal mask use the same paths. The reveal uses `pathLength=1`, so no lengths or progress thresholds depended on geometry and none changed.
- **Verification:** Chrome 154.0.8037.93, production preview, DPR 1. Existing scene harness rerun on the corrected map: **104/104** ([report](creative-pass/bay-map-correction-verification.json); `NO_CAPTURE=1` kept the scene's committed screenshots unchanged) — BG/EN 1440 forward and reverse scrolling with exact segment offsets, all four selections, rapid selection, Arrow keys and Tab, Discover/Back, language/resize cleanup, BG/EN 390, 768, spot widths, live reduced motion and failure fallback. New geometric check ([report](creative-pass/bay-map-anchors.json), `capture-bay-map.mjs anchors`) at BG/EN 390 and 1440: every connection end within 0.2 px of its dot, every anchor on its coastal shape (land within 6 and sea within 20 local units), all labels inside the map with no overlaps, no horizontal overflow.
- **Visual evidence (inspected against both references):** [before, BG 390](creative-pass/bay-map-before-bg-390.jpg) (built from `ab0bc4b` in a temporary detached worktree, since removed), [after, BG 390](creative-pass/bay-map-after-bg-390.jpg), [after, EN 1440 final step](creative-pass/bay-map-after-en-1440.jpg), [after, reduced motion BG 1440](creative-pass/bay-map-after-reduced-bg-1440.jpg). EN 390 and BG 1440 were also inspected without saving. [Capture script](creative-pass/capture-bay-map.mjs).
- **Still schematic:** simplified coastline curves, a stylized causeway and peninsula outline, decorative relief and depth lines, approximate label offsets; the dashed line is an editorial link, not a walking or boat route. At 390 px the Nessebar dot covers much of the small peninsula. **Unmeasured:** physical devices, Safari/Firefox, screen-reader speech, 200% zoom, Lighthouse (not installed).
- **Final checks:** `npm.cmd run build` exit 0; `npm.cmd run lint` exit 0; `git diff --check` and `git diff --cached --check` exit 0.


## Hero E02 opening and scroll motion - 2026-10-03

- **Starting state:** clean `redesign-phase3` at `6381693b19e9bfbb84e2770c193a9607ee1596a0`. Scoped changes are `src/components/sections/CoastHero.tsx` and `.css`, this baseline, `docs/HANDOFF.md`, and six focused evidence files under `docs/creative-pass/` (one harness, one JSON report, four compressed JPEGs). No image, alt, media record, route, copy key, Plan, Discover, CoastRoute or BayMap source changed; no dependency, download, push or deployment.
- **Opening:** the existing priority-loaded responsive photograph opens from a 2% high horizontal band aligned near its horizon (`clip-path: inset(30% 0 68% 0)` to full frame, 1.2 s desktop / 0.85 s below 1024 px). A separate inner layer zooms from 1.10 to 1.00 in 1.7/1.15 s. The two existing semantic heading phrases rise through overflow masks with a short 120/90 ms stagger (0.9/0.72 s); the exact localized wording, punctuation, italic accent and one accessible H1 remain. Subtitle and both active CTA links fade upward 14 px as the heading finishes. The initial DOM is fully readable; animation states are installed in a layout effect before paint and cancelled on finish, unmount or reduced-motion change. The existing global `motion-rise` and Framer animation no longer compete on these hero elements.
- **Deliberate simplification:** no font-dependent DOM line splitter or extra dependency. Each existing heading phrase has its own mask. On desktop BG, the first phrase wraps to two rendered lines and moves as one phrase; it is not falsely described as three independently timed visual lines. Language and resize update the same text nodes without replaying the opening. Returning to Home in the same session does not replay it.
- **Desktop scroll:** the photograph alone moves at 5% of hero height by the section boundary (measured 36 px at the near-exit sample of an 832 px hero); 6% top/bottom image overscan and the clipped frame cover all measured positions. An IntersectionObserver stops scroll-frame writes after the hero leaves view; no pin, spacer, title fade or action fade. Below 1024 px there is no parallax. Reduced motion shows a complete static hero immediately and cancels live animation and parallax when enabled. The slightly lighter, hero-only navy gradient retains the photograph while keeping the copy region dark; a conservative white-image bound for the copy-bearing at least 72% navy blend is 5.66:1 for cream text. The mobile shade keeps its prior rule.
- **Production-preview verification:** Chrome 154.0.8037.93, `http://127.0.0.1:4173`, DPR 1, height 900, no throttling, [47/47 assertions](creative-pass/hero-e02-verification.json) via [harness](creative-pass/verify-hero-motion.mjs). Fresh BG/EN visits at 390 and 1440 px sampled opening/intermediate/final states; BG spot checks at 360, 768 and 1920 px. Primary CTA opacity at the approximately one-second sample was 0.95 BG desktop, 0.89 EN desktop and >0.99 mobile; both links remained active and reached `/discover` and `/plan`, including a click during the opening. Hero and H1 heights stayed constant across sampled frames; no exposed photograph edge or horizontal overflow was found. Tab key focus stayed visible on the active CTA during the opening; live reduced-motion change cancelled all six running animations, and returning to normal did not replay them. A forced WAAPI setup failure left the complete static hero. Language/resize left fresh readable text without replay; Plan to Back restored `scrollY=350` exactly; CoastRoute remained mounted and its source diff is empty. Offscreen parallax transform stayed fixed. These are local lab/DOM observations, not field CLS or physical-device results.
- **Visually inspected evidence:** [desktop intermediate BG 1440](creative-pass/hero-e02-desktop-intermediate-bg-1440.jpg), [desktop final BG 1440](creative-pass/hero-e02-desktop-final-bg-1440.jpg), [mobile final EN 390](creative-pass/hero-e02-mobile-final-en-390.jpg), [reduced motion BG 390](creative-pass/hero-e02-reduced-bg-390.jpg). Four JPEGs total, 30 to 103 KB each. No video recorder was used; sampled animation states are in the JSON report.
- **Still unmeasured:** real phones/tablets, Safari/Firefox, screen-reader speech, 200% zoom, throttled performance, field Core Web Vitals/CLS, deployed behavior and a motion video. Existing media origin, exact-location and publication-rights blockers remain unchanged.

## Homepage narrative E19 + E04 - 2026-10-03

**State and scope.** Started from clean `redesign-phase3` at `5f8d4c6c2843ffb5e6557c6a51cb267d28e43f57`, Git root `C:/Users/Administrator/SunnyBeachProjects/sunny-beach-beyond`. The 13 changed paths are `src/pages/HomePage.tsx`, `src/pages/HomePage.css`, `src/motion/homeOverlap.ts`, `docs/creative-pass/verify-home-narrative.mjs`, `docs/creative-pass/home-narrative-verification.json`, `docs/creative-pass/verify-coast-route.mjs`, `docs/creative-pass/home-narrative-coast-route-regression.json`, the four `docs/creative-pass/home-narrative-*.jpg` captures linked below, `docs/baseline.md` and `docs/HANDOFF.md`. No copy, data, media, token, hero-opening, CoastRoute/BayMap, Plan, Discover, header, footer or route implementation changed. No dependency, download, push or deployment. The current `docs/VISION.md` contains E04 and E19 but no written D2-D4 decisions; none were invented.

**Visible behavior.** At width >=1024 px and height >=800 px with normal motion, the hero and RhythmPicker share one bounded opening. The hero sticks 1 px below the 68 px solid header while the cream picker covers it, then releases at the picker boundary before CoastRoute. The picker has 24 px top corners and a restrained upper shadow; coverage changes a dedicated outer visual wrapper from scale 1 to 0.96 and a navy overlay from 0 to 0.16 opacity. The hero's existing clip reveal, zoom and parallax remain on its own inner elements. Focusing a hero action lifts the hero above the sheet and removes depth until focus leaves. The controller uses one IntersectionObserver and a rAF-throttled scroll reader only while the opening is onscreen; resize, route unmount and live reduced-motion changes remove listeners/styles. Below 1024 px, below 800 px height, with reduced motion, or if setup fails, the complete hero and picker stay in normal flow without shrink or dimming.

RhythmPicker moves from cream morning to warmer cream approaching the scene. CoastRoute keeps ownership of its established day/afternoon/sunset/dusk and map behavior. A scoped CSS selector reads its existing `data-light`/`data-mode` state without calculating another phase. PlaceStory begins with that scene-edge shade and blends into dusk; PlanTeaser begins at dusk and settles through navy into the unchanged navy footer. Reverse scrolling reverses the scene-edge shade. Text stays on stable local light or dark surfaces; the PlaceStory eyebrow and hover link use navy on dusk, and the mobile teaser transition reaches navy before its gold eyebrow starts. Photographs are not filtered or tinted. Only the hero/picker overlap; CoastRoute, PlaceStory and PlanTeaser do not stack over one another. The full-page E04 clock, continuous background scrub, foreground color interpolation, compass/time display, additional E19 pinned cards and GSAP described in VISION were deliberately omitted for this scoped, readable implementation.

**Actual checks.** Production Vite preview at `127.0.0.1:4173`, Chrome 154.0.8037.93 headless CDP, DPR 1, no throttling. [Focused script](creative-pass/verify-home-narrative.mjs) / [61/61 report](creative-pass/home-narrative-verification.json): BG/EN at 390 and 1440 px; hero CTA opacity about 0.95 by 950 ms on desktop and 1 on mobile; one overlap at scroll 450 px (scale 0.973, dim 0.1082); focus above sheet; all four picker actions, ArrowRight, forward/reverse/end scene light, heading anchor below header, hero CTA navigation/Back, live reduced motion, viewport resize, language switch, forced overlap setup failure, short 1366x560 normal-flow fallback, and 360/768/1920 px overflow/full-footer spot checks. The 1440 scrolling trace summed 0.0015 layout shift. Token-color calculations at start/middle/end of the new gradients gave minimum contrast 6.20:1 for navy story text/eyebrow, 8.49:1 for cream teaser text and 4.64:1 for its gold eyebrow; the actual 1440 story-link hover also resolved to navy; these are lab calculations, not a complete pixel-by-pixel contrast audit. [Existing CoastRoute harness](creative-pass/verify-coast-route.mjs) / [104/104 regression report](creative-pass/home-narrative-coast-route-regression.json) checked both scroll directions, map selection, rapid selection, Discover action/Back, keyboard, mobile/tablet/short-screen, reduced motion, scene fallback and computed scene text contrast. Its fresh-route lab CLS values were 0.0189 at 390 and 0.0016 at 1440. The harness now compares listener counts at matching top-of-page positions and starts each CLS run through `/discover`; prior same-URL navigation restored the previous footer position and produced a reproducible artificial 0.2389 shift. Neither harness weakens its pass thresholds.

**Visual evidence, inspected:** [desktop overlap BG 1440](creative-pass/home-narrative-overlap-bg-1440.jpg), [evening transition EN 1440](creative-pass/home-narrative-evening-en-1440.jpg), [mobile hero/picker boundary BG 390](creative-pass/home-narrative-mobile-boundary-bg-390.jpg), [reduced-motion normal flow EN 1440](creative-pass/home-narrative-reduced-en-1440.jpg). Four compressed JPEGs total (35-110 KB each); no video capture. Sections were also checked by browser geometry while traversing the complete page. Final `npm.cmd run build`, `npm.cmd run lint`, `git diff --check`, and `git diff --cached --check` each exited 0. The build emitted a 459.50 KB main JS chunk (147.36 KB gzip) without a >500 KB warning; no dependency or bundle-splitting change was in scope.

**Unmeasured:** physical devices, Safari/Firefox, screen-reader speech, 200% zoom, throttled/field performance, deployed behavior and motion video. The viewport checks are Chrome emulation. Existing photo provenance, location and publication-rights blockers remain unchanged; a passing media release gate would not prove rights.

## Normal-flow hero / RhythmPicker boundary - 2026-10-03

**Owner decision and scope.** Started from clean `redesign-phase3` at `1b86d9680b6e0978ec0a13b706c09d46e55da32c`. The owner rejected the E19 sticky overlap after seeing a narrow photograph strip/navy frame and a modal-like RhythmPicker. The previous E19 implementation, its screenshots and 61/61 report are historical evidence, not the current interface. The decision is recorded only in VISION's E19 section; the rest of VISION was not rewritten. No data, media, credits, localization, links, routing, Plan, Discover, header, footer, design-token definitions, dependency, download, push or deployment changed.

**Changed paths (12).** `src/pages/HomePage.tsx`, `src/pages/HomePage.css`, `src/components/sections/CoastHero.tsx`, `src/components/sections/CoastHero.css`, deleted `src/motion/homeOverlap.ts`, `docs/VISION.md`, `docs/baseline.md`, `docs/HANDOFF.md`, `docs/creative-pass/verify-home-boundary.mjs`, `docs/creative-pass/home-boundary-verification.json`, `docs/creative-pass/home-boundary-normal-bg-1440.jpg`, `docs/creative-pass/home-boundary-normal-bg-390.jpg`.

**Correction.** Hero and RhythmPicker are direct consecutive children of HomePage again. All overlap-only sticky, scale, dim, z-index, rounded top and shadow rules, wrappers and listeners are gone. `homeOverlap.ts` had only the removed HomePage import; it contained no E04 logic and was deleted. CoastHero's E02 WAAPI clip reveal, inner zoom and desktop photo parallax code were not edited. A decorative fade above the existing photograph scrim and behind all hero content meets `--cream-50` at the next section; its height is 80-112 px on larger widths and 36 px on phones. It leaves the heading, labels and CTAs legible. RhythmPicker retains its original content, spacing, choices and entrance styling in normal flow. The E04 colors and read-only CoastRoute light integration in HomePage.css remain; CoastRoute/BayMap code is unchanged.

**Actual verification.** `npm.cmd run build` and `npm.cmd run lint` both exited 0. [Focused Chrome CDP harness](creative-pass/verify-home-boundary.mjs) / [74/74 report](creative-pass/home-boundary-verification.json): Chrome 154.0.8037.93, local production Vite preview `127.0.0.1:4173`, DPR 1, no throttling. BG/EN at 390x844 and 1440x900: the hero/picker geometry remains contiguous on downward and reverse scrolling, with no sticky hero, top rounding, upper shadow, controller markup or horizontal overflow; E02 opening and desktop inner parallax run; both CTA links reach their routes and Back returns; all four rhythm choices and ArrowRight work; keyboard focus is visible; live reduced-motion changes preserve scroll position and normal flow; desktop CoastRoute advances to sunset and reverses to day; its map selects Elenite at both widths; the desktop dusk state still feeds the subsequent E04 surface. The harness waits for the existing Back scroll restoration to settle before scrolling the scene; its first four failures were setup timing, not a source defect. These are browser interaction/geometry observations, not a motion-quality recording.

**Two visually inspected compressed captures:** [desktop BG 1440](creative-pass/home-boundary-normal-bg-1440.jpg) and [mobile BG 390](creative-pass/home-boundary-normal-bg-390.jpg). They show the photo reaching cream without a navy frame or modal-like picker. The earlier [rejected desktop overlap](creative-pass/home-narrative-overlap-bg-1440.jpg) is available as historical context; capture positions are not pixel-matched. Working and staged diff whitespace checks exited 0 before the local commit.

**Unmeasured:** physical devices, Safari/Firefox, screen-reader speech, 200% zoom, throttled or field performance, deployed behavior and recorded motion quality. The two static captures do not establish animation smoothness. Existing media authorship, geography and publication-rights blockers remain unchanged.

## Centered Discover area details - 2026-10-03

**Scope and starting state.** Clean `redesign-phase3` at `343407e6d24243a1134ac3ea17f948cd98f62a95`. This change applies only to the four `areaStory` dialogs. The data model remains in `src/data/areaStories.ts`, with `guideContent.ts` attaching it to four Discover records; CoastRoute and Plan also consume that model, so no data was edited. Beach, place and evening records still use their 620 px compact presentation. No content, alt text, media, credits, token, route, Home, Plan or dependency change.

**Composition.** The former desktop 620 px edge drawer is a centered, bounded panel, maximum 1240 px wide and 820 px high. At 1440 x 900 it measured 1240 x 820 px with 100 px side margins: the existing photograph/credit figure occupies 521 px (42%) and the reading column 719 px (58%). Only the reading column scrolls; its Nessebar content measured 1012 px inside a 687 px viewport while the photo and the 44 px Close and 48 px Plan controls stayed fixed. The dialog's existing media slot, responsive source, regional alt, illustration label and credit links were retained. The title, lead, sourced facts and sections retain their order and semantics. Three desktop fact values fit their own columns at 1024 px; Elenite has no fact strip. Below 1024 px the detail remains stacked and full-screen; at 390 x 900 its photo is 216 px high and the existing content scroller reaches the full text above the pinned Plan action. A 1440 x 600 short window uses a centered stacked fallback with a 132 px photo and accessible controls. No page-level pinning or new motion was added. Opening a different detail resets both possible internal scrollers to the top.

**Verification.** Final `npm.cmd run build`, `npm.cmd run lint`, `git diff --check` and `git diff --cached --check` exited 0. [Focused production-preview report](creative-pass/area-composition-verification.json) / [reproducible harness](creative-pass/verify-area-composition.mjs): **92/92** assertions in Chrome 154.0.8037.93, `127.0.0.1:4173`, DPR 1, 900 px height unless noted, no throttling. All four areas in BG/EN at 390 and 1440 px were checked for complete named dialog content, real fact counts (3/3/3/0), visual geometry, minimum 12 px text, no horizontal overflow, persistent controls, Escape and exact card focus/scroll/history return. The desktop reading scroller was moved to its end while the photo and controls stayed fixed. Tablet 768 x 900, narrow desktop 1024 x 900, and short desktop 1440 x 600 passed their focused layout checks. A 9 ms opening-guard probe ignored a backdrop press; media and scrollbar-edge clicks stayed inside; dragging from text to the backdrop did not close; full outside down/up did. Mobile displayed one Back control with a 44 px target and no outside close. Keyboard Tab wrapped visibly to Close. Direct `?detail=` close used replace; refresh plus Back/Forward reopened the URL-owned detail; the Plan action retained the contextual return to closed Discover. One representative area detail was also checked with reduced motion. Representative beach, place and evening dialogs retained their compact sizing. Existing fact counting and dialog entrance effects were not modified.

**Four matching compressed, visually inspected captures:** [desktop EN before](creative-pass/area-composition-before-en-1440.jpg) / [after](creative-pass/area-composition-after-en-1440.jpg); [mobile BG before](creative-pass/area-composition-before-bg-390.jpg) / [after](creative-pass/area-composition-after-bg-390.jpg). The mobile pair is intentionally visually identical. [Capture helper](creative-pass/capture-area-composition.mjs) records the same Nessebar detail at both viewports. Browser geometry and interactions cover the other areas without generating more screenshots. The previous 620 px drawer descriptions elsewhere in this historical baseline refer to earlier checkpoints.

**Unmeasured:** real devices, Safari/Firefox, screen-reader speech, 200% zoom, throttled performance, field metrics and deployed-host behavior. Static screenshots do not measure motion quality. Media authorship, exact-location and publication-rights blockers remain unchanged; the area photo's regional alt is not a verified exact-place claim.

## Coordinated Plan rhythm transition - 2026-10-04

**Scope and implementation.** Started with a clean `redesign-phase3` working tree at `7d19a2801edad056a924a4a2f3dd2e8d51ebc6d4`. Only `PlanPage.tsx`, `GuidePages.css`, `PlanVenues.tsx`/`.css`, this baseline, `docs/HANDOFF.md` and the focused evidence listed below changed. The URL remains the source of truth: tab selection, `aria-selected`, one accessible H2, itinerary and venues update immediately with the existing `replace` history behavior. A shared Framer indicator travels for 220 ms; the current responsive photo is decoded before a 420 ms crossfade, while the existing heading has a simultaneous 420 ms restrained entrance on ready images. An outgoing photo stays decorative with `alt=""` and `aria-hidden`; a failed decode leaves the current heading against the existing navy photo surface. Late completions are ignored. No source, srcSet, alt wording, label, guide/venue record, Maps URL, token or route changed.

The competing whole-panel entrance was removed. Summary/stop heading reveal after 80 ms for 240 ms; four existing numbered stops begin at 120 ms in 70 ms steps and finish within 630 ms. A decorative, `aria-hidden` connector reaches between their actual marker centers in 480 ms and is remeasured from layout coordinates when copy wraps or the viewport changes. The venue list retains its rhythm key and existing `coast-rise` motion, now starting at 320 ms with 45 ms steps and a 330 ms duration; the three-card Old town state settles at about 740 ms. Rapid changes cancel earlier requests and entrances; language, responsive-boundary, route and live reduced-motion changes leave the current content visible. Desktop photo stickiness remains, with a nonsticky short-window fallback; mobile keeps photo above text in normal flow.

**Verification.** Final `npm.cmd run build`, `npm.cmd run lint` and `git diff --check` exited 0. The first sandboxed build failed with `EPERM` writing temporary TypeScript build info; the authorized rerun passed. [Focused production-preview report](creative-pass/plan-rhythm-motion-verification.json) via [reproducible harness](creative-pass/verify-plan-rhythm-motion.mjs): **72/72** checks in Chrome 154.0.8037.93, `127.0.0.1:4173`, DPR 1, height 900 except the 600 px short-window check, no throttling. BG/EN at 390/1440 px covered all four rhythms, immediate selected URL/text, one H2 and stable tabpanel/`#tips`, 2/3/2/2 venue records and unchanged Maps links, measured connector endpoints, decoded images, no overflow, rapid latest selection, Home/Arrow/End focus and replace history, refresh, contextual Discover return, browser Back/Forward and live reduced motion. Controlled delayed decoding did not replace a newer rhythm; forced image failure left the current heading and navy surface. At the 180 ms sample, the first stop was partway through its reveal, later stops remained readable, venues had not yet entered, and old/new photo layers were both present. The desktop underline moved from x=759.7 through x=842.8 to x=900.1 px across the sampled transition. These are local lab and frame observations, not a device frame-rate measurement.

**Four compressed, visually inspected captures:** [BG 390 intermediate](creative-pass/plan-rhythm-bg-390-intermediate.jpg), [BG 1440 settled](creative-pass/plan-rhythm-bg-1440-settled.jpg), [EN 390 settled](creative-pass/plan-rhythm-en-390-settled.jpg), [EN 1440 intermediate](creative-pass/plan-rhythm-en-1440-intermediate.jpg). They show the retained photo-left/navy-right desktop composition and image-first mobile flow; the intermediate desktop frame shows the ordered stop reveal and connector. **Unmeasured:** physical touch devices, Safari/Firefox, screen-reader speech, 200% zoom, real slow-network timing, video/frame-rate smoothness and deployed behavior. Media provenance and publication-rights blockers remain unchanged.

## Homepage redesign implementation - 2026-10-05

**Instruction and status reconciliation.** Started from clean `redesign-phase3` at `4702bd2`. The owner instructed implementation of the approved homepage direction from `docs/HOME-STORYBOARD.md` and the newest prototype `docs/storyboard/home-r3.html`, with explicit decisions on the compass, mobile crop, coast scene, dusk, type-only Nessebar pause and evening. The storyboard's status line still records the whole homepage as "not owner-approved … does not authorize application implementation". That historical status is superseded by this owner instruction of 2026-10-05; the storyboard file itself was not edited (outside this task's documentation scope). Conflicts were resolved toward the newest prototype and the owner decisions:
- The storyboard's proposed assistive label "Compass illustration: choose one of four coastal destinations" (unapproved copy) is replaced by the instructed description of a choice of four destinations: EN "Choose one of four coastal destinations", BG "Избери една от четири крайбрежни дестинации" (`hero.compassLabel`, the only new copy key).
- The viewer's mobile handoff sheet was rendered before the 3b crop; the app uses crop A from the newest prototype (the same portrait image at 1.6×, anchored bottom-right; presentation only).
- The prototype scene uses CSS scroll timelines; the app drives the same `--k` model (0 → 3.6, a 0.4 hand-over per area) from one rAF scroll reader, because scroll timelines are not universally supported. The prototype geometry (map width, photograph silhouette, dissolve, name masks, group visibility, light mixes, legend compass) is reused as formulas.
- Additions not in the prototype, needed for robustness: the mobile compass is measured and moved or reduced to keep 12 px from the copy and 8 px from the edges, with the static destination row as fallback if it cannot fit; the handoff distance is capped so the dial fades before it reaches the header; on stages shorter than the prototype's, the map moves down to clear the title and the photograph shortens to fit the text; the pinned scene requires a 720 px tall window (was 600) and shorter desktop windows use the normal-flow chapters; the evening photograph also fades to navy at its foot for the unchanged footer; the desktop hero shade follows the 1280 px copy column on wide screens.

**Commits and paths.** `324f29a` hero compass and rhythm pause; `84f428c` unified coast scene; the final commit adds the dusk, Nessebar pause, evening, integration fixes and this evidence. Changed source: `src/components/sections/{CoastHero,RhythmPicker,CoastRoute,BayMap,PlaceStory,PlanTeaser}.{tsx,css}`, `src/components/layout/Nav.css` (mark opacity variable; the mobile brand name is visually hidden instead of `display: none`), `src/motion/{heroOpening,coastRouteMotion,useCoastRoute,sceneMode}.ts`, `src/pages/HomePage.css` and `src/i18n/copy.ts` (one BG/EN key). Discover, Plan, dialogs and transitions, area data, sourced facts, venues, routes, media, manifest, credits, alt text, tokens and dependencies are unchanged.

**What the page does.** The hero photograph is visible from the first frame as a horizon band (desktop `inset(23% 0 51%)`, mobile `inset(3% 0 71%)`) and opens with the zoom, masked headline, copy and compass in about 850 ms (measured 883–918 ms from hero mount to settled, including polling granularity); scrolling works during the opening. The compass rests on the sea (desktop) or above the copy (mobile/tablet), idles slightly, turns its needle to a hovered or focused destination and links to `/discover?view=areas&detail=area-<id>`. Ordinary scrolling crossfades it into the header mark (mark complete at h = 0.60 before the compass is gone at 0.72); labels leave the tab order at h ≥ 0.3. The cream rhythm pause keeps its four choices, arrow keys and both links, with a bleeding photograph and no duplicate label. The coast scene (desktop ≥ 1024 × 720) is one sticky stage: the large field BayMap, one shoreline-curved photograph silhouette that wipes in and dissolves into the light, the area name rising across that edge, the paragraph, up to three existing facts (Elenite none), the Discover action, the legend compass and the light (noon → afternoon → sunset → dusk), all derived from `--k`; React state changes only at hand-over midpoints. Map selection scrolls to the area without moving focus; the latest selection wins. Mobile, tablet and short windows use one overview map and four normal-flow chapters (photograph, glyph and name, text, facts, action) that each enter once. The type-only Nessebar pause starts from that dusk, deepens to twilight and ends in navy; the evening is a full-bleed night photograph with the text over the sea on the right (desktop) or below the photograph (mobile), flowing into the unchanged footer. Reduced motion (including live changes), setup failure and missing photographs give the complete static hero with static links and the normal mark, and the complete static coast chapters.

**Verification.** [Harness](creative-pass/verify-home-redesign.mjs) / [494/494 report](creative-pass/home-redesign/verification.json); Chrome 154.0.8037.93 headless, production preview `127.0.0.1:4173`, DPR 1 unless stated, no throttling except the lab run. Covered:
- **Entrance:** timed sampling at BG/EN 390/1440, photographic first frame, scrolling during the opening.
- **Hero:** BG/EN at 360/390/768/1440/1920. Four links and their hrefs, ≥ 44 px targets inside the viewport, the group label, no overlap with headline/copy/actions, solid navy header, no compass links in the header.
- **Handoff:** 12 scroll positions per profile. max(compass, mark) ≥ 0.45 at every sample, no overlap with the header or its navigation, labels inert after h 0.3.
- **Hero interaction:** needle turns to all four directions; keyboard order, 3 px focus ring, mobile home link accessible name ("Sunny Beach & Beyond"); compass link → Discover detail → Back; normal mark on `/plan`.
- **Rhythm:** BG/EN 390/1440.
- **Pinned coast:** BG/EN 1440×900, 1920×1080, 1024×768, 1366×768 and 1280×720.
  - Each area settled: name, group, inert state, light, route segments, map point, action and facts; no clipping or overlap; text ≥ 12 px.
  - Forward and reverse sweeps every 0.1 of k against the model (74 samples per language).
  - Map selection with focus retained; rapid selections (latest wins, no intermediate area shown); Arrow keys; Tab reaches only the active action.
  - Discover and Back (scroll restored 2607 → 2607); language switch.
- **Flow coast:** BG/EN at 390, 360, 768, 1440×640 and 1280×600. One map, one-time route draw, chapter entrance, facts and action, active area, map selection focusing the heading below the header.
- **End sequence:** BG/EN 390/768/1440/1920. Type-only pause and link, evening composition and link. Luminance down both gutters: dusk 0.43, never brighter than 0.36 afterwards, night 0.021, so no light band.
- **Fallbacks:** live reduced motion on and off, reduced from load, forced WAAPI failure, forced coast setup failure (desktop and mobile), all photographs blocked, resize 1440 → 768 → 1440.

No console errors in normal runs.

**Overflow.** Maximum `scrollWidth` / `clientWidth` (/ `innerWidth`) over the whole page, scrolled in steps, identical in BG and EN:

| Profile | Values |
| --- | --- |
| Mobile emulation 360 / 390 / 768 | 360/360/360 · 390/390/390 · 768/768/768 |
| Desktop mode 360 / 390 / 768 (scrollbar visible) | 345/345 · 375/375 · 753/753 |
| Desktop mode 1024 / 1440 / 1920 / 1440×640 | 1009/1009 · 1425/1425 · 1905/1905 · 1425/1425 |

`innerWidth` equals the requested width in every mobile run, so emulation scaling hid nothing. There is no `overflow: hidden` on `html` or `body`; the coast bleed is clipped at `.coast-route__flow`.

**Rendered contrast on photographs.** Text is hidden and the pixels behind each text line box are compared with the text colour, at BG/EN 390/768/1440/1920.

| Text | Lowest 5th-percentile pixel | Lowest single pixel |
| --- | ---: | ---: |
| Hero eyebrow | 10.25 | 10.06 |
| Hero headline | 9.73 | 6.92 |
| **Gold hero word** | **4.52** (EN 1920) | **3.81** (EN 1920) |
| Hero body | 10.56 | 9.84 |
| **Evening eyebrow** | **4.94** | **4.36** (EN 1440) |
| Evening headline | 12.81 | 10.74 |
| Evening gold word | 6.12 | 5.83 |
| Evening paragraph | 13.69 | 12.66 |

The gold word is large text (3:1 AA), and its 5th percentile now also meets 4.5:1. Individual bright photo pixels behind the gold word (3.81) and the evening eyebrow (4.36) are below 4.5:1. Before the fixes, the gold word measured 3.64 at 1920 (before its shade followed the copy column) and the evening eyebrow 3.86 (before its shade was strengthened).

**Bundle.** Bytes, with `gzip -9` in brackets; before = rebuilt `4702bd2`. No dependency was added.

| Chunk | Before | After |
| --- | ---: | ---: |
| HomePage JS | 22,237 (7,282) | 29,143 (8,907) |
| HomePage CSS | 21,517 (4,660) | 33,626 (6,958) |
| Shared index JS | 459,196 (145,414) | 459,371 (145,454) |
| Shared index CSS | 28,431 (6,229) | 29,866 (6,535) |

**Lab LCP/CLS (mobile).** These were not measured with Lighthouse, which is not installed and was not added. Method: Chrome DevTools emulation at 390 × 844, DPR 2, CPU 4×, 150 ms latency, 1.6 Mbps down / 675 kbps up, cache disabled, three runs each. The before build was served from a scratch rebuild of `4702bd2` on port 4174. The LCP element is the hero image in both.

| Metric | Before | After |
| --- | ---: | ---: |
| Median LCP | 3,352 ms (runs 3,320–3,600) | 3,560 ms (runs 3,528–5,656, one outlier) |
| Load CLS | 0.054 | 0.025 |
| CLS after scrolling the whole page | 0.072 | 0.042 |

These are lab values, not field Core Web Vitals. The +0.2 s LCP difference is within the spread seen in earlier labs and was not diagnosed further.

**Visual evidence, inspected.** Contact sheets in [home-redesign/](creative-pass/home-redesign/):
- Approved-vs-app comparisons: [coast](creative-pass/home-redesign/compare-coast.jpg), [hero desktop](creative-pass/home-redesign/compare-hero-desktop.jpg), [hero mobile](creative-pass/home-redesign/compare-hero-mobile.jpg).
- Entrance: [EN 1440](creative-pass/home-redesign/entrance-en-1440.jpg), BG and EN 390. Handoff: BG/EN 390/1440.
- Coast: [forward](creative-pass/home-redesign/coast-handover-fwd.jpg) and [reverse](creative-pass/home-redesign/coast-handover-rev.jpg) intermediate handovers; settled BG/EN 1440 and EN 1280×720; mobile flow BG/EN.
- [End sequence](creative-pass/home-redesign/end-en.jpg) BG/EN; [fallback states](creative-pass/home-redesign/states.jpg); rhythm; focus; the settled hero at every profile.

Frames are timed or scroll-sampled screenshots; **smoothness was not verified by video** (no capture tool available).

**Known limitations.**
- The global back-to-top button (unchanged, out of scope) can overlap the full-width evening button at 390 while scrolling.
- The previous [coast-route harness](creative-pass/verify-coast-route.mjs) targets the replaced panel markup; this task's harness supersedes it.
- Unmeasured: physical devices, Safari/Firefox, screen-reader speech, 200% zoom, field performance, deployed behaviour and motion smoothness.
- Media provenance and publication-rights blockers are unchanged.

## Coast title and evening-boundary continuity - 2026-10-05

**Starting state and reference.** Clean `redesign-phase3` at `5aa788e`. The reference was the owner's 28.67 s desktop recording, `Documents/Bandicam/bandicam 2026-10-05 21-10-39-479.mp4` (1888 × 904, hero already settled), read with headless Chrome. The video was not copied into the repository; frames from its two intervals are kept as [title 13.6–16 s](creative-pass/coast-continuity/owner-recording-title-13.6-16s.jpg) and [evening 18.5–21 s](creative-pass/coast-continuity/owner-recording-evening-18.5-21s.jpg).

**Diagnosed causes.**
- **Cut letters.** Each area name sat in an `overflow: clip` mask and slid 122 % of its height through it. The slide was scrubbed by scroll progress `--k`. No competing animation system and no stale state were involved. The mask's lower edge sliced the letters for most of every hand-over: 72 of 126 sampled positions showed a fully opaque but partly clipped name, outgoing or incoming. When scrolling slows or pauses, the fragment stays still. The photo wipe never has this problem because it moves a soft, dissolving edge.
- **Empty interval.** The pause was `min-height: 90svh` (810 px at 1440 × 900) around 197–228 px of content. Up to 74 % of the viewport was flat, and the longest flat run was 466 px.
- **Straight edge.** The pause ended in pure navy (twilight → navy over its last 150 px). The night photo began at the section edge with its own navy-to-transparent top fade, so a dark navy stripe separated the twilight from the brighter photo sky.

**Corrections (CSS only).**
- [CoastRoute.css](../src/components/sections/CoastRoute.css): no mask. The outgoing name fades and rises 12 px over hand-over r 0.20–0.45, as its text group leaves. The incoming name fades in from 20 px below over r 0.45–0.75, as its group arrives. Both use smoothstep easing, still derived from `--k`, so a paused scroll leaves a whole, partly transparent word. Composition, large type crossing the photo's dissolving edge, the photo wipe, groups, inert state and selection logic are unchanged.
- [HomePage.css](../src/pages/HomePage.css): a shared `--evening-bleed` (260 px desktop, 120 px below 1024 px).
- [PlaceStory.css](../src/components/sections/PlaceStory.css): the 90svh minimum is gone; the pause is sized by its content (desktop padding 136 px above, 64 px plus the overlap below). The dusk deepens to twilight above the eyebrow, and the last `--evening-bleed` thins out (eased) over the photo. The section stacks above the evening.
- [PlanTeaser.css](../src/components/sections/PlanTeaser.css): the evening slides up under the pause by `--evening-bleed`. It has no top fade of its own, and its photo's top edge is hidden under fully opaque twilight. The desktop height is unchanged, so the overlap covers upper sky rather than adding sky; the text stays on the sea at the right. On mobile and tablet the photo grows by half the overlap.
- Copy, links, photos, srcset, alt text, facts, components, motion helpers and the footer are unchanged.

**Measured before → after.** [Harness](creative-pass/verify-coast-continuity.mjs); [before](creative-pass/coast-continuity/before.json) and [after](creative-pass/coast-continuity/after.json) at BG/EN 1440 × 900, run against the saved pre-change build and the new build.

| Measure | Before | After |
| --- | --- | --- |
| Clipped title fragments (126 positions per language, forward and reverse, every 0.05 of each hand-over) | 72 | 0 |
| Visible name, text group and photo belonging to different areas | — | never |
| Pause height | 810 px | 688 px (BG) / 657 px (EN) |
| Scroll to reach the evening text | — | 382 px shorter |
| Peak flat share of the viewport | 0.74 | 0.66 |
| Longest flat run | 466 px | 314 px (BG) / 295 px (EN) |

The remaining flat rows are mostly the photo's own dark night sky. In the text-free brightness profile, the sharpest 6 px step is no longer at a section boundary. It now lies inside the photo at the skyline (0.0049); before, it was at the start of the navy band (0.0038).

**Regression.** The whole-page [harness](creative-pass/verify-home-redesign.mjs) (settled-name check now opacity-based; new `OUT_DIR` option) passed [494/494](creative-pass/coast-continuity/regression/verification.json). It covered:
- all four areas settled and the forward/reverse sweeps;
- rapid selection (latest wins), keyboard, Discover/Back and language switching;
- 390/360/768/1440×640/1280×600 flow chapters;
- live reduced motion, setup failures and blocked images;
- end-sequence brightness;
- overflow at every width: `scrollWidth = clientWidth`, and `innerWidth` equals the requested width in mobile emulation.

Contrast: the lowest evening text is the eyebrow at p05 4.94 (lowest single pixel 4.36). The pause's cream text sits on twilight (≈ 7.2:1 by token calculation). No console errors. Lab mobile load CLS was 0.025. That kept sheet set is [handover forward](creative-pass/coast-continuity/regression/coast-handover-fwd.jpg) and [reverse](creative-pass/coast-continuity/regression/coast-handover-rev.jpg), [end sequence EN](creative-pass/coast-continuity/regression/end-en.jpg) and [BG](creative-pass/coast-continuity/regression/end-bg.jpg), [mobile flow](creative-pass/coast-continuity/regression/coast-flow-bg.jpg) and [fallback states](creative-pass/coast-continuity/regression/states.jpg). The report's `sheets` list also names sheets that were not kept.

**Inspected comparison frames (same positions before/after).**
- Titles: [BG](creative-pass/coast-continuity/cmp-title-bg.jpg) and [EN](creative-pass/coast-continuity/cmp-title-en.jpg), hand-over 30–80 %.
- All three [hand-overs mid-way, BG](creative-pass/coast-continuity/after-handovers-bg.jpg).
- Exit sequence: [BG](creative-pass/coast-continuity/cmp-end-bg.jpg) and [EN](creative-pass/coast-continuity/cmp-end-en.jpg), at the same document offsets from the end of the coast track.
- [Short windows](creative-pass/coast-continuity/short-windows-after.jpg) at 1440×640 and 1280×600.

**Limitations.** These are scroll-sampled frames: real-time smoothness was not verified by a new recording (no capture tool here). The owner's recording is desktop with the hero settled; it measures neither hero loading nor mobile performance. Physical devices, Safari/Firefox and screen readers remain unmeasured.

## Discover page-level composition - 2026-10-06

**Starting state.** Clean `redesign-phase3` at `5d20bcd`. The authorization covered DiscoverPage and its presentation for Discover only. Changed source: [DiscoverPage.tsx](../src/pages/DiscoverPage.tsx) and [DiscoverPage.css](../src/pages/DiscoverPage.css). Copy, translations, data, facts, photos, media slots, manifest, alt text, credits, tokens, dependencies, the homepage, Plan, header, footer, back-to-top and routing are unchanged. The detail dialog and its motion helpers are untouched.

**Step 0: the real view model (verified in code).** It matches the expectation. There is no saved view and no saved-stop feature (removed in `e02556e`, decision D1). Search (`?q=`) is a cross-view mode, not a view.

| View id | `?view=` | EN / BG name | Data source (`discoverEntries` in `guideContent.ts`) | Records: all / Sunny Beach / Nessebar / Sveti Vlas / Elenite | Rendered by |
| --- | --- | --- | --- | --- | --- |
| `areas` (default) | `areas` | Areas / Райони | `areas.ts` + `areaStories.ts` | 4 (one per area; no area filter) | `DiscoverPage` → `MediaSlot`; detail `DiscoverDetailDialog` + `AreaStoryDetails`, `areaDetailOpening.ts` |
| `beaches` | `beaches` | Beaches / Плажове | `beaches.ts` | 6 / 3 / 1 / 1 / 1 | `DiscoverPage` → `MediaSlot`; compact detail, `compactDetailMotion.ts` |
| `places` | `places` | Places / Места | `places.ts`, guide places | 7 / 3 / 2 / 1 / 1 | same, compact detail |
| `night` | `night` | Night / Вечер (the "Evening" view) | `nightlife.ts` | 4 / 2 / 0 / 1 / 0 (Live music has no area) | same, compact detail |

**Composition.**
- **Introduction:** a navy band continues the homepage header. It holds the eyebrow, a large serif title (gold accent), the intro, the search and its examples. The existing Discover photograph is framed at 3:2 and at most 520 px (gold hairline frame); on mobile it is a 132 px band under the header.
- **View controls:** a band in the chosen view's light. The four controls keep their wording, counts and photos. The active one is filled, bold, has a 4 px gold bar (settling in 180 ms) and a notch pointing into its results.
- **Fields:** each view has its own field. Areas cream-50, Beaches sand (a cream/gold mix), Places cream-100, Evening navy-950 to the footer.
- **Areas:** four chapters in reading order, alternating sides. Each photograph keeps its natural proportions. The lead chapter is the largest, with a 5.4rem name; on mobile the photographs are full-bleed.
- **Beaches:** a lead beach at the scale its photograph allows, then a two-column comparison of compact cards. An odd last card takes the whole row; mobile shows compact rows.
- **Places (and search):** a ruled index of rows (small 4:3 photograph, area, name, note, action) for comparison.
- **Evening:** a tall lead beside a programme of the rest. Two records form an equal pair and one record spans the width. Labels are gold, text cream, placeholders and icons gold on navy.
- **Shared rules:** the illustrative-photo label stays on every photograph; on small photographs it becomes a slim band at the foot. The repeated area label (identical to each area's own name) is not shown in Areas.

**Photograph rule (per photograph).** Each card carries its photograph's proportions (`--ratio`) and a cap of 1/1.8 of its largest variant's pixel width (`--cap`). `sizes` follows the composition. The numbers below are measured file pixels per device pixel (the smaller of width and height for cover crops) for the variant actually loaded (`currentSrc`), at 1440 and 390.

| Photograph | Where | Shown (CSS px) | DPR 1: file → density | DPR 2: file → density | Decision |
| --- | --- | --- | --- | --- | --- |
| hero-desktop (1672×941) | Intro, all views | 512×341 | 960×540 → 1.58 | 1672×941 → 1.38 | Framed at 520 px max, not full-bleed as before (the old full-bleed hero at 1440 was below 1 at DPR 2) |
| coast-day (1200×900) | Areas lead, Sunny Beach | 667×500 | 700×525 → 1.05 | 1200×900 → **0.90** | **Limited** from 768 px; slight softness in fine detail at DPR 2. Lead hierarchy also comes from type and space |
| coast-nessebar (1500×643) | Areas chapter | 563×241 | 700×300 → 1.24 | 1500×643 → 1.33 | Natural panorama proportions; the source has tilt-shift softness |
| coast-marina (1300×732) | Areas chapter | 563×317 | 700×394 → 1.24 | 1300×732 → 1.15 | **Limited** from 666 px |
| coast-elenite (1200×607 / 640×480) | Areas chapter | 563×285 | 640×480 → 1.14 | 1200×607 → 1.07 | **Limited** from 666 px |
| hero-desktop (1672×941) | Beaches lead, Central | 819×461 | 960×540 → 1.17 | 1672×941 → 1.02 | The largest photograph on the page, because it can bear it |
| Beach comparison photos (≥1200 wide) | Beaches rest | 276×207 | ≥ 2.5 | ≥ 1.5 | Small |
| night-clubs (1600×1067) | Evening lead | 517×448 | 960×640 → 1.43 | 1600×1067 → 1.19 | `sizes` set by the tall crop. The source has bokeh softness |
| Evening and Places thumbnails | rows | 220–240 wide | ≥ 1.8 | ≥ 1.19 | Panorama thumbnail (Old Nessebar) now loads the 1500 variant (1.95) |
| Mobile 390 (all) | full-bleed / lead | ≤ 390 | ≥ 1.64 | ≥ 1.22 | — |

Data: [DPR 1](creative-pass/discover-composition/capture-after.json), [DPR 2](creative-pass/discover-composition/capture-after-dpr2.json). Inspected 1:1 device-pixel crops: [crops](creative-pass/discover-composition/photo-crops-dpr1-dpr2.jpg). In that sheet the DPR 1 column is shown magnified about 2×; judge it by its numbers.

**Checkpoint critique (intro, controls, Areas).** First pass: [before the fix](creative-pass/discover-composition/checkpoint-1-areas-before-fix.jpg). It failed criterion b because all four Areas photographs were equal (the cap variables sat on the media span, while the grid read them on the card). It was also weak: sparse chapter text and a 4:3 intro photograph that pushed results down. Fixed: variables moved to the card, a lead chapter with a larger photo and name, larger chapter text, and a 3:2 intro. [After](creative-pass/discover-composition/checkpoint-2-areas-after-fix.jpg). The later pass found two more problems. Beaches' scale change was weak (the rest cards were nearly as large as the lead), so the rest became compact side-by-side cards. Mobile illustrative labels covered the 112 px thumbnails, so thumbnails became 136 px with the label as a foot band.

**Visual acceptance criteria.**

| | Criterion | Result | Evidence |
| --- | --- | --- | --- |
| a | Four recognisably different compositions, shared type, colour and spacing | **Pass** | [1440 before/after](creative-pass/discover-composition/compare-1440-en.jpg), [BG 390 whole page](creative-pass/discover-composition/after-390-bg-whole-page.jpg); four distinct field backgrounds (checked) |
| b | At most one equal-size grid per view; deliberate change of scale in Areas and Beaches | **Pass** | Areas: lead photo area ≥ 1.15× each chapter, sides alternate. Beaches: lead area ≥ 2× each comparison card (checked). Places: one ruled index. Evening: lead + programme. Constraint: the Sunny Beach lead is capped by resolution, so its type and space carry the rest of its emphasis |
| c | Dark Evening field, text ≥ 4.5:1, 0/1/2/3/more records | **Pass** | Navy-950 field. Fixtures 1–7: no empty column or broken row ([1440](creative-pass/discover-composition/count-fixtures-1440.jpg), [390](creative-pass/discover-composition/count-fixtures-390.jpg)). Real 0 (Evening + Nessebar): empty state on the dark field, links work, contrast passes |
| d | Active view identifiable without colour alone | **Pass** | Fill, weight 700 vs 600, 4 px bar and notch on the active control only (checked BG/EN 390/1440) |
| e | First screen shows controls, character and direction to results | **Pass** | The field starts at 678/900 px (1440) and 735/844 px (390) in every view, with controls fully visible. [390 first screens](creative-pass/discover-composition/compare-390-en-first-screen.jpg), [BG 1440](creative-pass/discover-composition/compare-1440-bg-first-screen.jpg) |
| f | Photograph scale decided per photograph | **Pass** | Table above; four photographs limited |
| g | No horizontal overflow at 360/390/768/1440 | **Pass** | BG/EN × 4 views × 4 widths: `scrollWidth = clientWidth` (worst 0 px); mobile `innerWidth` = requested width |

**Verification.** [Harness](creative-pass/verify-discover-composition.mjs), [169/169 report](creative-pass/discover-composition/verification.json), Chrome 154 production preview. Covered:
- **Integrity:** compared with the pre-change build, records, titles, summaries, accessible names, slots, illustrative labels, alt text and `src`/`srcset` are identical. The only difference is the intended removal of the 10 repeated Areas labels.
- **Text:** ≥ 12 px everywhere; lowest normal-text contrast on solid fields 4.82:1 (Beaches sand).
- **Targets:** all ≥ 44 px.
- **View change:** a push to history, with 270 ms result entrances where results are in view.
- **Area filter:** replaces the history entry.
- **Rapid changes:** they settle on the last view, fully visible.
- **Back/Forward:** restore the view and its controls.
- **Keyboard:** reaches the view controls with a visible 3 px focus ring; Enter selects.
- **Search:** works with and without results.
- **Detail URL:** opening one directly works.
- **Reduced motion:** complete content immediately, no entrance animation and no bar transition.
- No console errors.

Existing detail harnesses were rerun from a scratch copy, so the committed reports were not overwritten:

| Harness | Result | Notes |
| --- | --- | --- |
| Area opening | 97/97 | |
| Compact continuity | 112/112 | |
| Compact motion | 109/110 | The failing check, "direct URL uses local reveal", fails identically against the unchanged pre-change build. It reads the opening mode after its 400 ms load wait, when the 420 ms reveal can already be over. Pre-existing, not caused by this change |

Detail-opening intermediate frames from the new cards: [transitions](creative-pass/discover-composition/detail-transitions.jpg). [768/360 spot check](creative-pass/discover-composition/spot-768-360-page-bottom.jpg) (page bottoms). [Capture script](creative-pass/capture-discover-composition.mjs).

**Deliberate deviations from VISION §6.** No ChartCard or coordinates (fabricated map locations are not allowed). No drag gallery for Evening; a static lead + programme keeps the records comparable and adds no animation. The controls are not sticky, and search is not collapsed to an icon. The existing area chips are not disabled at zero; the existing empty state with its links is kept.

**Not verified.** No video: perceived smoothness was judged from sampled frames. Physical devices, Safari/Firefox, screen-reader speech and 200 % zoom were not tested. Media provenance and publication-rights limitations are unchanged.

## Discover Places scale and compact details — 2026-10-07

**Scope and starting state.** Started at `aaadfbf` on `redesign-phase3`. Changed only the Places row rules and `sizes` hint in `DiscoverPage`, and the shared compact detail's desktop panel/photo/copy rules and `sizes` hint. The category pointer repair, Areas, Beaches and Evening result layouts, large area details, records, copy, media, alt text, credits, routes and motion helpers are unchanged. Three pre-existing untracked evidence paths were preserved.

**Measured production-preview layout, Chrome 154, browser zoom 100%.** The container caps at 1280 CSS px at the tested 1440, 1920 and 2560 CSS px viewports. Before, the desktop area label column was 220 px and each Places photo was 180×120 px with a 24 px row gap, 806 px text column, 27.2 px serif title and 14 px body. After, the label column is 180 px; the same editorial row uses a 400 px photo at its intrinsic ratio (the first is 400×266.75), 32 px gap, 636 px text column, a 40.32 px serif title at 1440 (44 px at 1920/2560), and 17 px body. At 390 px the 112×84 px thumbnail/text split becomes a 350 px wide stacked photograph followed by text; title/body are 32/16 px. No photograph is hidden or reused. The shared compact panel is 620→820 px at 1440; its photo remains source-capped within the panel (Old Nessebar 620×266→750×321.5), with a 660 px copy surface and 596 px inner reading width. The 390 px panel remains 358 px.

**Actual selected sources and crop.** [Before measurements](technical-stabilization/places-scale/before-measurements.json) and [after measurements](technical-stabilization/places-scale/after-measurements.json) record `currentSrc`, decoded file dimensions, CSS bounds, object fit/position, crop, DPR and source pixels per physical display pixel for all seven Places photos at 1440/1920/2560 DPR 1/2, plus 390 DPR 1/2, and compact place/beach/night photos at 1440 DPR 1/2. The published variants yielded a minimum of **1.20** source px per display px among enlarged desktop Places photos at DPR 2 and **1.00** at mobile DPR 2. Compact details yielded at least **1.00** at desktop DPR 2: Old Nessebar uses 1500×643 at 750×321.5; the beach is capped to 600×400 (1200×800 at DPR 2); Evening uses 1600×1067 for a 760×420 cover crop. The panorama is not made tall or stretched. Source texture/softness and academic-demo provenance limitations remain; CSS does not add detail.

**Visual review.** Inspected matching compressed comparisons: [Places at 1440](technical-stabilization/places-scale/compare-places-1440.jpg), [compact detail at 1440](technical-stabilization/places-scale/compare-compact-1440.jpg), and [Places at 390](technical-stabilization/places-scale/compare-places-390.jpg). The photographs and serif names now carry the row, with the text in a readable adjacent column; the compact photograph has room without filling the entire 820 px panel. Mobile keeps a stacked reading order. There is no stranded thumbnail/large empty row in the inspected cases.

**Focused verification.** [Reproducible browser harness](technical-stabilization/places-scale/verify.mjs) and [result](technical-stabilization/places-scale/verification.json): **109/109** assertions, zero browser console errors, in BG and EN at 390/1440. Real CDP pointer input selected all four primary views and opened place, beach and Evening details, with correct counts 4/6/7/4 and URLs; none opened Elenite unexpectedly. The three compact themes, Escape/focus return, Back/Forward, direct detail URL fallback, keyboard focus, reduced motion, a 1440×600 scrolling dialog with visible close/Plan controls, and cleanup were checked. Opening and closing photo-travel keyframes matched the measured live source and destination bounds within 2 CSS px in all 12 BG/EN, mobile/desktop detail cases; settled images were visible and temporary flight layers gone. The lowest computed solid-field text contrast in these focused checks was 10.52:1; checked control heights were at least 44 px; horizontal overflow was 0 px. The 1920 and 2560 checks measured layout, selected variants and overflow; they were not separately judged from screenshots. Physical devices, other engines, screen-reader speech, browser zoom and perceived motion smoothness remain unmeasured.

**Final checks.** `npm.cmd run build`, `npm.cmd run lint`, `git diff --check` and staged diff check: exit 0. No push or deployment. This focused review does not approve the whole Discover design or clear image publication rights.
