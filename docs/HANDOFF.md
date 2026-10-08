# Handoff — redesign-phase3 (updated 2026-10-08)

## Discover Places photographic rhythm — 2026-10-08

- Unified all seven Places peers on one substantial `3:2` image frame and one row grid: `350×233.33` at 390 px, `291.83×194.55` at 768 px and `400×266.66` at 1440/1920 px in both BG and EN. The former frames ranged from `150.03` to `262.5` px high at the same width. Record-specific crops retain the Old Nessebar peninsula and causeway, Marina Dinevi, the Sunny Beach coast and the Elenite wooded coast; the two existing illustrative-photo labels remain visible.
- Cover-aware responsive `sizes` select existing variants according to each source crop. Measured effective density at DPR 2 is `1.00–2.42` source px per physical px: North Beach at 390 px is exactly `1.00`, and Marina Dinevi at 768 px is the narrowest margin at `1.01`. No asset, content, detail layout, route or motion helper changed.
- Chrome production-preview checks passed 51/51: BG/EN layouts at 390/768/1440/1920, strict zero overflow, all seven pointer-open/photo-travel/Escape/focus-return flows, direct detail fallback, keyboard opening and visible focus, Back/Forward, area filtering, search, reduced motion and preserved group/illustrative-label semantics. Full BG/EN desktop and mobile sequences were visually inspected. Build, lint and diff checks passed. Physical devices, other engines, screen-reader speech and perceived motion smoothness remain unmeasured. No push or deployment.

## Discover Beaches photographic journey — 2026-10-08

- Unified all six Beaches rows on one `16:9` photographic frame and one image/text grid. The isolated navy Central Sunny Beach band is removed; separators, cream field and the existing shoreline rail now form one continuous north/south journey. KUBE's useful principle is applied as shared scale for equal records; ERA's useful principle appears as a large scene beside a quiet, readable type field. Content, ordering, media, routes, dialog behaviour and motion helpers are unchanged.
- Production measurements in BG/EN: `320×180` at 360 px, `350×196.88` at 390 px, `414.72×233.27` at 768 px and `500×281.25` at 1440/1920 px, all ratio `1.778`. The former 1440/1920 frames ranged from `480×242.8` to `480×360`; the former mobile frame was only `250×140.63`. Area-scoped object positions retain the Elenite coast, Sveti Vlas beach, Sunny Beach aerial subjects and the visible Nessebar peninsula/causeway.
- At DPR 2, selected existing variants provide effective source density from `1.08×` (Elenite at 500 px) to `2.39×` (Central at 350 px); no source is enlarged beyond one source pixel per physical pixel. Focused Chrome production-preview checks covered BG/EN at 360, 390, 768, 1440, 1920 and a 1440×620 short desktop: zero horizontal overflow, correct horizontal/vertical rail modes, 44 px rail targets, rail tracking, all six detail open/Escape/focus-return flows, keyboard opening, detail Back/Forward, filter replace history, reduced-motion complete content and a real pointer opening. Unchanged token contrast is 13.94:1 for primary navy, 10.52:1 for secondary navy and 6.26:1 for gold on cream. Physical touch devices, other engines, screen-reader speech and perceived motion smoothness remain unmeasured. No push or deployment.

## Discover Areas photographic rhythm — 2026-10-08

- Replaced the four natural-height area images with one `19:10` frame and one spacing/grid pattern. Area-scoped object positions retain Sunny Beach's main beach, the Nessebar peninsula and causeway, the Sveti Vlas marina and Elenite's wooded coast. The first row no longer receives exceptional spacing; content, media, details and motion are unchanged.
- DPR 2 production measurements in BG/EN are identical per row: `350×184.20` at 390 px and `560×294.73` at 768/1440/1920 px. Cover-aware `sizes` selects the existing large variants; effective source density is 1.65–1.86 at 390 px and 1.03–1.16 at the larger widths. No photograph is stretched or enlarged beyond one source pixel per physical pixel.
- Focused Chrome checks passed 42/42: all four desktop photo travels start at the new `560×294.73` frame and clean up on close, mobile retains the mask fallback, Escape returns a visible 3 px focus ring, reduced motion opens complete, minimum row-text contrast is 13.94:1 and all requested widths have zero horizontal overflow. The 1440 and 390 sequences were visually inspected. Physical devices, other engines and screen-reader speech remain unmeasured. No push or deployment.

## Discover full-bleed introduction — 2026-10-08

- Replaced the desktop split-photo presentation with the existing coastal panorama covering the complete Discover introduction. A continuous token-based navy scrim and a masked 2 px blur are concentrated behind the existing copy; there is no panel edge, new media, copy, route, motion or category/result change. Mobile uses its own lower coastal crop while the header remains solid navy.
- The responsive source hint now accounts for the mobile cover crop. At DPR 2 the 1672×941 variant provides about 1.28 source pixels per physical pixel at 390 px and 0.98 at 768 px, but only 0.59 at 1440 px and 0.44 at 1920 px. The wide presentation is therefore visibly source-limited; CSS does not improve its resolution.
- Production Chrome checks passed 129/129 for BG/EN at 390/768/1440/1920 and 18/18 at 820–1366 px: full coverage, strict overflow, section boundary, ≥44 px target, keyboard focus, search/example URL behaviour, reduced motion and real-pixel contrast (minimum 4.52:1). Homepage comparisons at 390/1440 confirm the shared full-bleed photograph, serif/gold hierarchy and localized scrim; Discover remains intentionally shorter and denser, and its landscape source gives mobile a flatter crop than the homepage portrait source. Physical devices, other engines and screen-reader speech remain unmeasured. No push or deployment.

## Discover category navigation band — 2026-10-07

- Replaced the four cream-field headings with one content-width navy segmented band: four equal segments from 768 px, a 2×2 composition at 390 px, cream/navy active reversal, one 3 px gold indicator, quiet separators, restrained inactive hover and an unclipped 3 px keyboard-focus outline. Names remain serif; the localized dynamic count is a 14 px sans-serif second line inside the same link. The EN navigation label is now “Evening” while existing non-navigation Night copy is unchanged.
- The standalone live result count remains in the DOM with `role=status`; it is visually hidden only when it duplicates the unfiltered selected-category total, and remains visible for area filters, searches and zero results. The separate area-filter counts and all counting/filter logic are unchanged.
- [Focused verification](technical-stabilization/category-band/verification.json) passed 93/93 in Chrome 154 production preview: BG/EN at 390/768/1440/1920, real pointer activation, active/hover/focus states, dynamic totals, filter/search/zero states, Back/Forward, reduced motion, one compact detail open/close and zero horizontal overflow. Lowest measured count contrast was 10.52:1; control heights were 72.7–91 px. [Desktop](technical-stabilization/category-band/compare-desktop.jpg) and [mobile](technical-stabilization/category-band/compare-mobile.jpg) comparisons were inspected. Build, lint and diff checks passed; physical devices, other engines and screen-reader speech remain unmeasured. No push or deployment.

## Discover Places scale and compact details — 2026-10-07

- From `aaadfbf`, enlarged only Places' consistent editorial rows (180→400 px photos at native ratio, 27.2→40.32 px names and 14→17 px summaries at 1440) and the shared compact detail on desktop (620→820 px panel, source-capped photo, 596 px inner reading width). The 390 px Places rows now stack a 350 px image over text; the compact dialog remains 358 px. Corrected responsive `sizes`; category pointer behaviour, other result layouts, large area details, content, media, routing and motion helpers are unchanged.
- [Baseline measurements and comparisons](baseline.md#discover-places-scale-and-compact-details--2026-10-07), with [109/109 focused browser checks](technical-stabilization/places-scale/verification.json) in BG/EN at 390/1440. The 1440/1920/2560 DPR 1/2 image audit found >=1.20 source px per physical px for enlarged desktop Places at DPR 2; compact details and mobile Places stayed >=1.00. Real pointer category/detail clicks, travel endpoints in both directions, Escape/focus, Back/Forward, direct URL fallback, reduced motion, short-window scrolling, 44 px targets, computed contrast and zero overflow passed. Three inspected comparison sheets are linked from the baseline.
- Build, lint, working and staged diff checks passed. Other browser engines, physical devices, screen-reader speech, zoom and perceived motion smoothness remain unmeasured. Existing media rights/release blockers remain. One local commit; no push or deployment.

## Discover category pointer regression — 2026-10-07

- Confirmed with real Chrome pointer input: all 52 sampled category clicks initially hit result triggers instead of their links. At BG 1440 px, the Beaches link centre was `x=550.5, y=700`, but `elementFromPoint()` and the actual click landed on `#guide-trigger-area-elenite`, opening `?detail=area-elenite`. The absolute `inset: 0` trigger `::after` had no card-level containing block outside Beaches; the later Elenite trigger painted above the category row. The category handler and URL routing were not the cause.
- Set `position: relative` on every `.discover-result` and removed the now-redundant Beaches-only declaration. The full-card hit area remains inside its own card. No markup, copy, assets, data, dialog motion or routing changed.
- [Focused pointer evidence](technical-stabilization/category-click.md) and [reproducible harness](technical-stabilization/category-pointer.mjs): final 52/52 centre/edge/category/return pointer cases and 48/48 card opening, Escape/cleanup, rapid selection, Back/Forward and keyboard checks in BG/EN at 1440/390 px. URLs select `view=areas|beaches|places|night` with current record counts 4/6/7/4 and no unintended `detail`. An intermediate test run clicked during POP scroll restoration; the final harness waits for that existing restoration to settle before returning to the category row.
- Build, lint, working and staged diff checks exited 0. Physical touch devices and other browser engines were not tested. Existing untracked `docs/creative-pass/discover-stage1/` evidence was preserved; no push or deployment.

## Discover technical stabilization — 2026-10-07

- Restored six already-published Places/Evening images without changing their rights status; shared media now retries a published base variant once and collapses permanently failed or missing photo columns to complete text. The dotted generated-manifest import is fixed. An isolated media transaction fixture passed 61/61 checks; the owner manifest and assets were not changed.
- Kept result titles semantic (`h2`/`h3`), preserved photo travel and trigger focus, synchronized the search draft to external URL changes, and made BG/EN selection work when localStorage is denied. Removed only the Discover intro compass; corrected Night token scope, Beaches rail paint/labels/breakpoint and a measured 1024 px overflow.
- [Focused report and evidence](technical-stabilization/REPORT.md): production-preview Chrome 154, 266/266 assertions across BG/EN and 48 viewport/view cases, ordinary console errors 0, ordinary local asset failures 0; seven injected failures were expected. Build, lint, `media:check` and diff checks passed. Physical devices, other engines, screen-reader speech, 200% zoom, heap growth and motion smoothness remain unmeasured. Published image availability does not clear academic-demo rights or publication.
- The unrelated untracked `docs/creative-pass/discover-stage1/` evidence was preserved. No push or deployment.

## Latest task: Discover approved design implementation — 2026-10-06

- **Start and approval.** Started clean at `2aab709`. Implemented the approved grammar and prototype with the owner's decisions recorded in GRAMMAR.md: navigation A, six equal beaches, and the Beaches shoreline rail.
- **Changed.** The Discover page and its CSS were rewritten, plus a new `ShorelineRail` component, a presentation helper (withheld photographs, south-to-north sort), a prelude helper, two-depth details and rail copy in BG and EN. The chapter motion helper was removed. Nothing outside Discover changed.
- **Result.**
  - Navy introduction, text-led view controls (arrows, Home, End), cream or navy fields.
  - One anatomy everywhere, no masks, no numbering.
  - Areas: four equal rows at natural photo proportions.
  - Beaches: equal rows on the sticky south-to-north rail with its prelude; horizontal rail on mobile.
  - Places: grouped comparison list.
  - Night: an equal navy set; mobile swipe strip.
  - Details: 900 px area reading surface; 620 px compact card (raised navy for Night).
- **Withheld slots:** `evening-chill-cocktail-bars`, `evening-night-clubs`, `evening-late-night-food`, `evening-live-music`, `place-central-budget-food-window`, `place-nessebar-old-town-pier`. They show placeholders.
- **Photographs.** All prominent photos sit at 1.0–1.47 source px per physical px at DPR 2.
  - Central Sunny Beach's variant selection was corrected (0.84 → 1.47).
  - Elenite is 0.95 and slightly soft, kept at the shared frame because rows must be equal.
- **Evidence.** Details in the [baseline](baseline.md#discover-approved-design-implementation---2026-10-06).
  - Focused harness 75/75; counts 0–full 40/40 (throwaway test data, discarded).
  - Area opening 97/97; compact continuity 112/112 (fixture swap); compact motion 12/16 (old-presentation assertions).
  - Eight frames and a 77-frame headless scroll recording.
  - Build, lint and diff check exit 0.
- **Limits.** Devices, other browsers, screen readers, zoom and real smoothness are unverified. One local commit; no push or deployment.

## Latest task: Discover Beaches, Places, Evening and compact details — 2026-10-06

- **Start and scope.** Started clean at `bdb1d7b`. Changed: the three views (`DiscoverPage.tsx`/`.css`), compact details (`DiscoverDetailDialog.tsx`/`.css`), `compactDetailMotion.ts`, and a new `softEdge.ts` shared with the area travel. Areas and its large details are pixel-identical; copy, data, images, routes, tokens and other pages are unchanged.
- **Shared rules** (from the homepage and Areas): serif names over tracked eyebrows; photos at their proportions within 1/1.8 of pixel width, dissolving into the view's light; one light per view; generous spacing; the gold-underlined action; one motion language.
- **Beaches:** a lead on sand, then the other five on a band that blends to sea, as a two-sided path (desktop/tablet) or alternating offsets (mobile). The odd last beach ends the path.
- **Places:** an editorial list under numbered area headings (existing names only). One lead per area, compact rows to compare, and a sticky area rail on desktop. Search keeps a ruled index.
- **Evening:** a lead in a pool of light, then a programme on a gold line: a row on desktop, a native swipe strip on mobile (E12). Handles 0/1/2/4 records.
- **Labels:** small translucent chips, always whole.
- **Compact details:** take their view's light (sand, cream, raised navy). The photo has a soft foot, and the travel carries soft edges both ways. The Evening detail is no longer a cream card.
- **Evidence.** Details in the [baseline](baseline.md#discover-beaches-places-evening-and-compact-details---2026-10-06).
  - Photos at DPR 2: 0.99–1.22 source px per physical px.
  - [168/168 focused checks](creative-pass/discover-views/verification.json); lowest contrast 4.98:1.
  - Area opening 97/97, Areas 166/166, compact 112/112 and 109/110 (pre-existing failure).
  - Before/after, paused and recorded frames inspected. Build, lint and diff check exit 0.
- **Limits.**
  - The panel's ~100 ms translucent start predates this change.
  - Shallow sources (Elenite, Nessebar) cap photo sizes.
  - Devices, other browsers, screen readers and zoom are untested.
  - One local commit; no push or deployment.

## Latest task: Discover Areas finishing pass — 2026-10-06

- **Start and scope.** Started clean at `dedf6dc`. Changed only the Areas CSS, the area-detail CSS/TSX and one obsolete harness assertion; the four-chapter design and all behaviour are unchanged.
- **Nessebar detail: corrected rendering defect; the source limit remains.** Chrome already chose the largest variant (1500×643). The softness came from two causes:
  - the 805 px frame enlarged it by 1.07×;
  - default filtering resampled even an exact 1:1 mapping.
  It now shows the whole panorama at its native 2x width (750×321.5, on whole device pixels), using nearest sampling only where the mapping is exactly 1:1 (DPR 2, ≥1300 px). This is not sharpening. Source px per physical px went **0.93 → 1.00**; rendered fine detail went from **43.5% → 98.2%** of the file's. Any further sharpness needs a higher-resolution original of the same scene.
- **Sveti Vlas: corrected.** The hard sides were the raw image box (the masks left them uncovered).
  - Desktop: short right and bottom ramps; all sides now soft (edge jump 233/195 → ≤ 6.1).
  - Tablet and mobile: the photo genuinely bleeds off the right edge, and gains a soft top (45–47 → 4.3–4.4).
  - Size and density unchanged (0.90/0.94/1.08).
- **Elenite: recomposed, not enlarged** (still 667×337 at 0.90).
  - Shorter soft edges: the full-strength area goes from 22% to 47% of the photo.
  - A local pool of lighter twilight anchors it.
  - The introduction and action sit as one caption line on its foot.
  - Tablet's hard sides are softened; mobile gets a short top ramp. The handover to navy is unchanged.
- **Evidence.** In the [baseline](baseline.md#discover-areas-finishing-pass---2026-10-06) and `creative-pass/discover-areas-finish/`.
  - Areas harness 166/166; lowest contrast 5.20:1 (was 5.26).
  - Area opening: old assertion 91/97 → 93/97; updated assertion (source position, mid-travel motion between source and destination, exact handoff) **97/97**.
  - Compact 112/112 and 109/110 (pre-existing failure).
  - Build, lint and `git diff --check` exit 0.
- **Limits.** Nessebar is at its source's full fidelity, not sharper than the source. Physical 2x displays, Safari/Firefox, screen readers and zoom are untested. One local commit; no push or deployment.

## Latest task: Discover Areas chapters and area details — 2026-10-06

- **Start and scope.** Started clean at `20448e1`. Changed: the Areas presentation (`DiscoverPage.tsx`/`.css`), the large area detail (`DiscoverDetailDialog.tsx`/`.css`), the area photo travel (`areaDetailOpening.ts`) and a new `src/motion/areaChapters.ts`. Copy, facts, records, images, URLs, filters, the other views, compact details, Plan, homepage, tokens, dependencies and media are unchanged.
- **Nessebar before.** The detail was **cropped and enlarged, not stretched**. Its 1500×643 panorama was cover-cropped into a 521×687 portrait column: 32% of the width visible, uniform scale, **0.47** source px per physical px at DPR 2 (0.44 at DPR 1, where the 700w variant was chosen).
- **Areas now.** Four connected chapters across one day of light, using scoped token mixes (no new tokens): morning sea, warm noon, sunset, then twilight that meets the navy footer.
  - Each chapter blends from the previous light. Photographs dissolve into it through eased masks.
  - Desktop compositions differ: Sunny Beach has a timed entrance; Nessebar is a wide uncropped panorama answered diagonally; Sveti Vlas has its name high and photo low; Elenite is centred.
  - Mobile is its own short sequence; tablet is stacked with capped photos.
  - One rAF helper writes `--arrive` per later chapter, and CSS reveals the photo and lifts the name during normal scrolling. No pinning and no React state. Reduced motion settles everything, including live.
- **Details now.** The panel takes the chapter's light.
  - Desktop: one scrolling destination page. The capped photo sits top right, the title on its soft edge, the lead beside the facts band, then reading with hung section heads. Close and Plan stay fixed.
  - Mobile: photo first, then normal flow.
  - The opening travel now carries and dissolves both soft edges, and the surface fade is shorter (180 ms).
  - All chapter and desktop-detail photos are capped at about **0.90** source px per physical px at DPR 2 (Nessebar 833×357 chapter, 805×345 detail, whole width).
- **Evidence.** Full detail in the [baseline](baseline.md#discover-areas-chapters-and-area-details---2026-10-06).
  - [166/166 focused checks](creative-pass/discover-areas/verification.json): BG/EN 390/1440 plus 768/1920, all four chapters and details. Lowest text contrast 5.26:1, text ≥12 px, targets ≥44 px, 3 px focus, zero overflow.
  - Earlier harnesses: area opening 91/97 (the six failures are the old "size must change mid-travel" clause, since photos now travel at their honest size; start and handoff are exact); compact continuity 112/112; compact motion 109/110 (pre-existing failure).
  - Before/after, intermediate and recorded frames were inspected.
  - Build, lint and `git diff --check` exit 0.
- **Limits.** Nessebar is near native only at its current size. Anything larger needs a higher-resolution source of the same scene. Smoothness was reviewed only as headless screencast frames. Devices, Safari/Firefox, screen readers and zoom are untested. One local commit; no push or deployment.

## Latest task: Discover desktop photo reach — 2026-10-06

- From clean `822da63`, widened only the desktop Discover intro photo field to a resolution-capped 820 px and moved its navy blend toward the copy. The image still reaches the right edge; header, text, image source/semantics, layout height, view controls, 390/768 composition and all other pages remain unchanged.
- In DPR 2 production preview, the first measured photo pixels at mid-intro moved from x=870 to 774 (EN 1440) and x=1342 to 1122 (EN 1920); BG moved 882→804 and 1352→1122. The 1672×941 variant yields 1.14–1.21 source pixels per physical pixel at 1440 and 1.02 at 1920. The [focused report and inspected captures](baseline.md#discover-desktop-photo-reach---2026-10-06) document the crop, >=4.93:1 conservative text contrast, 3 px focus outlines, stable first-screen controls and zero overflow in BG/EN at 390/768/1440/1920.
- Build, lint and working/staged diff checks: exit 0. The source limits further enlargement; physical displays, other browsers, zoom, screen-reader speech, field delivery and image rights remain unverified. One local commit; no push or deployment.

## Latest task: Discover introductory photo integration — 2026-10-06

- From clean `104925b` on `redesign-phase3`, the existing Discover hero `<img>` moved beneath the intro content. Scoped CSS places it at the right edge with a navy blend on desktop, and fades a 200 px mobile/tablet photo field to solid navy before the text. The old frame/border is removed. Image source, responsive markup, alt, copy, controls and other Discover sections are unchanged.
- Production-preview [verification](creative-pass/discover-intro/verification.json) passed BG/EN at 360/390/768/1440 px: contrast ≥6.15:1 over sampled intro pixels, targets ≥44 px, text ≥12 px, no horizontal overflow, direct URL, search, example queries, view controls, keyboard focus/activation and reduced-motion visibility. Matched [390 BG and 1440 EN captures](baseline.md#discover-introductory-photo-integration---2026-10-06) were inspected. At DPR 2 the browser chose 960×540 at 390 px (1.23 source/device pixel), 1672×941 at 1440 px (1.14 BG / 1.21 EN); the photo is a limited right-edge field, not full-bleed.
- Build, lint, working/staged diff checks: exit 0. Physical devices, other browsers, screen-reader speech, zoom and field delivery remain unmeasured. Existing image provenance and publication-rights uncertainty remains. One local commit; no push or deployment.

## Latest task: Discover page-level composition - 2026-10-06

- **Start and model.** Started clean at `5d20bcd`. The real views match the expectation: `areas`, `beaches`, `places`, `night` (Evening); there is no saved view (removed in `e02556e`).
  - Records: 4; 6 (3/1/1/1); 7 (3/2/1/1); 4 (2/0/1/0, Live music has no area).
  - Full table in the [baseline](baseline.md#discover-page-level-composition---2026-10-06).
- **The page.** Only `DiscoverPage.tsx` and `.css` changed.
  - A navy introduction with large type, search and the existing photograph framed at a size it can bear.
  - View controls on a band in the chosen view's light; the active one is marked by fill, weight, a gold bar and a notch.
  - Each view has its own field and composition:
    - Areas: four alternating chapters at each photograph's proportions, with the lead the largest.
    - Beaches: a lead plus a compact comparison grid.
    - Places (and search): a ruled index.
    - Evening: a dark field with a lead beside a programme.
  - Mobile is its own composition.
  - Photograph sizes follow per-photograph limits (1/1.8 of pixel width; four photographs limited).
  - Copy, data, photographs, labels, links, URL rules and detail motion are unchanged.
- **Evidence.**
  - [169/169 checks](creative-pass/discover-composition/verification.json): integrity against the pre-change build, all seven acceptance criteria, count fixtures 0–7, overflow, keyboard, history and reduced motion.
  - Detail harnesses rerun: area opening 97/97, compact continuity 112/112, compact motion 109/110. The one failure is pre-existing; it fails identically on the unchanged build.
  - Before/after and checkpoint sheets are in `creative-pass/discover-composition/`.
  - Build, lint and `git diff --check` exit 0.
- **Not verified.** No video; devices, other browsers, screen readers and zoom are untested. Deviations from VISION §6 (no ChartCard or coordinates, no drag gallery, no sticky controls) are recorded in the baseline. One local commit; no push or deployment.

## Latest task: homepage mobile LCP and evening CTA clearance — 2026-10-05

- Started clean at `a159298` on `redesign-phase3`. The 390 px production-preview LCP was the 71,658-byte transferred mobile hero WebP; three cold runs all measured **3564 ms**. The request began 1.60–1.66 s after local TTFB. Finishing the hero opening immediately in two diagnostic runs yielded 3540/3536 ms, so its visual sequence was retained.
- A home-only, mobile-only preload in `index.html` matches the responsive image URL. Three cold runs under the same 4× CPU/1.6 Mbit/s/150 ms lab profile measured **2324/2316/2264 ms**, median **2316 ms**; CLS median **.02384** versus **.02501** before. It is a lab result, not a field p75. The same image was requested once; Discover and Plan did not download it.
- On the mobile homepage, BackToTop yields while the evening CTA is onscreen and returns afterward. Focus moves to the CTA before a focused button disappears. Measured overlap fell from 1922.9 px² BG / 1943.6 px² EN at 390 px to 0 across BG/EN 360/390/768/1440 spots. The focused production-preview suite passed **56/56** checks. Build, lint, working and staged diff checks exited 0. See [full measurements, methods, images and limits](baseline.md#homepage-mobile-lcp-and-evening-cta-clearance---2026-10-05).
- The existing hero photograph, approximately 850 ms opening, compass, copy, media provenance and publication-rights blockers are unchanged. Physical devices, other browsers, screen readers, deployed performance and field metrics remain unmeasured. One local commit; no push or deployment.

## Latest task: coast title and evening-boundary continuity - 2026-10-05

- **Start and reference.** Started clean at `5aa788e`. The reference was the owner's 28.67 s Bandicam desktop recording, read with headless Chrome and not copied; its frames are in `creative-pass/coast-continuity/owner-recording-*.jpg`.
- **Causes.**
  - The area names slid through an `overflow: clip` mask scrubbed by scroll, so the mask edge cut the letters (72/126 sampled positions).
  - The type-only pause was a 90svh block around about 220 px of text.
  - The pause ended in pure navy right above the night photo's own top fade, which made a dark stripe and a straight edge.
- **Fix (CSS only).**
  - Names now change as whole words: fade plus a 12–20 px rise, still driven by `--k` and timed with their text groups.
  - The pause is sized by its content.
  - The evening slides up under the pause by `--evening-bleed` (260/120 px). Across that overlap the twilight thins out over the photo.
  - Composition, copy, links, photos and the footer are unchanged.
- **Results.**

  | Measure | Before | After |
  | --- | --- | --- |
  | Clipped title fragments | 72 | 0 |
  | Pause height | 810 px | 688 px |
  | Longest flat run | 466 px | 314 px |
  | Evening text reached | — | 382 px sooner |

  Whole-page regression 494/494. Build, lint and `git diff --check` exit 0. Details are in the [baseline](baseline.md#coast-title-and-evening-boundary-continuity---2026-10-05).
- **Not verified.** These are scroll-sampled frames; there is no new real-time recording. Devices, other browsers and screen readers remain unmeasured. One local commit; no push or deployment.

## Latest task: homepage redesign implementation - 2026-10-05

- **Start and status.** Started clean at `4702bd2` on `redesign-phase3`. Implemented the owner-instructed homepage from `HOME-STORYBOARD.md` and the newest prototype `home-r3.html`. That instruction supersedes the storyboard's historical "not approved / no implementation" status; the reconciliation is in baseline, and the storyboard file was not edited. Three local commits:
  - `324f29a` hero compass and rhythm pause;
  - `84f428c` unified coast scene;
  - the final commit: dusk, type-only Nessebar pause, full-bleed evening, integration fixes and evidence.
- **The page, top to bottom.**
  - The hero photograph opens in about 850 ms. Its compass of four destination links (to the Discover area details) sits on the sea on desktop and above the copy on mobile, and crossfades into the header mark while scrolling.
  - The cream rhythm pause follows.
  - The coast is one sticky stage: the large field BayMap, the photograph silhouette, the rising area name, facts, action, legend compass and noon → dusk light, all driven by one `--k`. Mobile, tablet and windows under 720 px tall use normal-flow chapters.
  - The dusk falls through the twilight Nessebar pause into the night evening photograph and the unchanged footer.
  - Reduced motion, setup failure and missing photographs keep the content complete and static.
- **Scope.** The only new copy key is `hero.compassLabel` (BG/EN). Discover, Plan, data, media, routes, tokens and dependencies are untouched.
- **Evidence.** [494/494 checks](creative-pass/home-redesign/verification.json) via the [harness](creative-pass/verify-home-redesign.mjs), plus 22 inspected contact sheets, including approved-vs-app comparisons. Highlights; full detail in the [baseline](baseline.md#homepage-redesign-implementation---2026-10-05):
  - Overflow: `scrollWidth = clientWidth` at every width; mobile `innerWidth` equals the requested width.
  - Lowest rendered photo contrast: gold hero word p05 4.52, evening eyebrow p05 4.94; single pixels 3.81 / 4.36.
  - Lab mobile (not Lighthouse): LCP 3,352 → 3,560 ms, CLS 0.054 → 0.025.
  - Build, lint and `git diff --check` exit 0.
- **Not verified / known issues.** Smoothness was not verified by video. Physical devices, Safari/Firefox, screen readers, zoom, field metrics and deployment remain unmeasured. The old `verify-coast-route.mjs` targets the replaced markup. The global back-to-top button can overlap the mobile evening button. No push or deployment.

## Latest task: compact detail transition continuity - 2026-10-05

- Started clean at `e19f2c6` on `redesign-phase3`. Measured cause (production Chrome, rAF frame sampling): the helper hid the card photo for the whole travel (≈550 ms open, ≈315 ms close), exposing its placeholder behind the backdrop. The destination was held at opacity 0 while effect-level ease-out pulled the 86–88 % handoff keyframes forward to ≈200 ms, so the flight faded mid-travel over the ring placeholder (≈485 ms exposed). The heading waited 130 ms at opacity 0 and reached ≥0.95 only at ≈300 ms.
- `compactDetailMotion.ts` now never hides the card photo. While the flight travels, the destination slot shows its own photo over a same-crop stand-in of the loaded card photo. The stand-in is released only after the dialog image decodes; a failed load falls back to the placeholder, and a cancelled or stale opening cannot release a newer one. The flight keeps its 500 ms travel, now with panel-corner radius and hover-scale crop, and fades for 80 ms only after arrival. The 320 ms return lands on the still-visible card. A photo partly scrolled out of the dialog uses the fade path. The heading starts at 0.3 with no delay and is readable by ≈140 ms, without layout shift. One scoped CSS rule pair supports the stand-in. Area/Astra, reduced motion, history, focus, scroll lock and copy are unchanged.
- [112/112 frame-sampled checks](creative-pass/compact-detail-continuity-verification.json) via [harness](creative-pass/verify-compact-detail-continuity.mjs): BG/EN 390/1440, beach and illustrative Evening, early Escape, reopen, language change, resize, direct URL, reduced motion, delayed (1.5 s emulated latency), failed and stale loads, and a large-area spot check. Four inspected captures are `compact-continuity-*.jpg`. Build, lint and diff whitespace checks exit 0.
- The delay/failure cases use a harness-only URL rewrite. The owner's 1–2 s estimate was not reproduced: the exposure measured ≈0.5 s here, without throttling. Physical devices, other browsers and throttled CPU remain unmeasured. One local commit; no push or deployment.

## Previous task: Funny Pub media replacement - 2026-10-04

- Started clean at `7f31cfc13b4aceb1e8c5eb83bf8789335f5e55d5`. Added an explicit transactional replacement mode to the existing pipeline: `npm.cmd run media:sync -- --replace <published-slot-id> --source <media-src/inbox-or-originals/path>`. It retains normal credit/provenance/AI eligibility checks, validates the complete candidate manifest, rechecks source bytes, atomically publishes the manifest and rolls back transaction-owned files on failure. Ordinary sync still holds published-slot overwrites. Previous derivatives are kept and validated through `retainedVariants`.
- Applied it to `venue-the-funny-pub` using the owner-supplied 1920×1330 JPEG, SHA-256 `5783b67588791cfefdc6df7fe9ca9501a9a7aeae3be98468ee7adf14fdbd54eb`. Four new `5783b6758879` WebPs are current; four old `b4be1c47444a` WebPs remain intact. The existing credits, partial academic-demo status, photoSlot, content, alt/labels and UI were preserved. Other manifest entries and existing photos were unchanged.
- Temporary replacement/rollback/ordinary-overwrite fixtures passed 14/14 and restored test-touched records byte-for-byte; fixtures were removed. Final media check/build/lint/diff whitespace checks exit 0. Production Chrome BG/EN at 390/1440 px confirmed the new Funny Pub derivative, unchanged Bedroom derivative, localized labels and no overflow. See [baseline](baseline.md#funny-pub-media-replacement---2026-10-04).
- Physical devices, other engines, screen-reader speech, zoom, field/deployed behavior and publication-rights clearance remain unmeasured. The partial-rights and legacy provenance release blockers remain. No push or deployment.

## Previous task: Plan photographic presentation - 2026-10-04

- Started clean at `af9eda6` on `redesign-phase3`. CSS-only refinement of `/plan` (`GuidePages.css` Plan rules, `PlanVenues.css`). The photo/itinerary composition is now one 12 px rounded navy surface with a restrained shadow; `overflow: clip` keeps the photo sticky. Rhythm tabs have restrained 8 px outlines; stops lose table rules in favour of spacing, larger 12 px gold-numbered markers and a subtler connector; return guidance is a quiet note. Venues share the 12 px corner (cards 8 px) and align with the composition on mobile; coast links get 8 px photos and lighter rules. No radius token exists, so the established 12/8 px literals were reused. No text, data, media, URL, route or token change.
- [Baseline and limits](baseline.md#plan-photographic-presentation---2026-10-04); [93/93 focused Chrome checks](creative-pass/plan-presentation-verification.json) via [harness](creative-pass/verify-plan-presentation.mjs), BG/EN 390/1440 across four rhythms plus 768, 1024, 1440×760 and short window. The coordinated rhythm sequence, keyboard tabs, URL/history, contextual return and reduced motion are retained. Build, lint and diff whitespace checks exit 0. One local commit; no push or deployment.
- Unmeasured: physical devices, Safari/Firefox (including the `overflow: clip` fallback), screen-reader speech, 200% zoom and deployed behavior. Publication-rights blockers persist.

## Latest task: compact Discover detail motion - 2026-10-04

- Started clean at `3fb2f83` on `redesign-phase3`. Compact beach/place/evening details now read as expanded photo cards: existing locality and one X/mobile-back control sit over the image, which has more room; cream copy and the unchanged Plan link sit below. The illustrative-image label and Commons credits remain visible. Four large area dialogs and their Astra transition are unchanged.
- A loaded, matching card photo travels in the native dialog top layer for 500 ms and hands off by 550 ms; close returns it to the card's current visible image bounds in 320 ms. Direct, missing/offscreen, mismatched or unready images use local reveal/fade; reduced motion is immediate. Temporary layers clean up on interruption. [Baseline, exact files, four inspected captures and limits](baseline.md#compact-discover-detail-motion---2026-10-04); [110/110 focused production Chrome checks](creative-pass/compact-detail-motion-verification.json) via [harness](creative-pass/verify-compact-detail-motion.mjs), BG/EN 390/1440. Build, lint and whitespace diff checks exit 0. One local commit, no push, deployment, dependency, media or data change.
- Current compact records all have photos; photo-less appearance was checked with a synthetic DOM fixture. Slow-network image failure, physical touch, screen-reader speech, zoom, other browsers and deployed behavior remain unmeasured. Publication-rights blockers persist.

## Latest task: Discover category and result polish - 2026-10-04

- Started clean at `23af9b3` on `redesign-phase3`. Discover's selected view now changes immediately to navy/cream while the gold edge settles over 180 ms. Evening results use a continuous navy surface and dark icon placeholders. The whole-grid fade is removed; only viewport-visible cards enter with a 270 ms / 45 ms stagger capped at 405 ms overall. Area cards pause at their actual position before the existing Astra photo capture; no dialog/history/media source was redesigned.
- [Baseline, four inspected JPEGs and limitations](baseline.md#discover-category-and-result-polish---2026-10-04); [112/112 focused production Chrome checks](creative-pass/discover-polish-verification.json) via [harness](creative-pass/verify-discover-polish.mjs), BG/EN at 390/1440. Final build, lint and diff whitespace checks exit 0. One scoped local commit, no push, deployment, dependency, data, copy or image change.
- Physical touch, pointer hover on a device, screen-reader speech, 200% zoom, other browsers, throttled/field performance and deployed behavior remain unmeasured. Media provenance and publication rights remain unresolved.

## Latest task: coordinated Plan rhythm transition - 2026-10-04

- Started clean at `7d19a28` on `redesign-phase3`. `/plan` keeps URL-owned, replace-state tabs and the approved photo-left/navy-right composition. A 220 ms Framer underline, decoded-image 420 ms crossfade, immediately updated single heading, ordered itinerary/connector reveal and reused venue-card entrance form one approximately 740 ms sequence. The four real stop numbers and all nine venue records/Maps links remain. A failed photo leaves the selected heading on navy; stale decodes cannot overwrite a later choice. Mobile stays in normal flow and short desktop windows do not pin the photo.
- [Baseline and four inspected captures](baseline.md#coordinated-plan-rhythm-transition---2026-10-04); [72/72 focused production-preview checks](creative-pass/plan-rhythm-motion-verification.json) via [harness](creative-pass/verify-plan-rhythm-motion.mjs), BG/EN at 390/1440 px, four rhythms, rapid changes, forced stale/failing image, keyboard/focus, URL refresh/history/context, live reduced motion, connector geometry, short window and overflow. Final build, lint and working diff checks exited 0. One scoped local commit; no push, deployment, dependency or media change.
- Unmeasured: real touch hardware, Safari/Firefox, screen-reader speech, 200% zoom, real network throttling, video/frame-rate smoothness and deployed behavior. Media provenance and publication rights remain unresolved.

## Latest task: coordinated area-detail opening - 2026-10-03

- Started clean at `2c73838` on `redesign-phase3`. One scoped WAAPI helper moves the selected visible desktop card image inside the native dialog's top layer for 600 ms, handing off to its existing photo by 650 ms. The crop window changes size without stretching the image. Backdrop/surface reveal and a restrained title rise are coordinated; Close and Plan remain usable above the noninteractive, aria-hidden layer. Layout, media/content and router/history code are unchanged. Existing 1.2 s fact counting is preserved independently of the opening.
- Mobile/tablet, short desktop, direct URL and missing/unloaded/offscreen source use a photo-mask fallback completed with the title by 420 ms, not shared-image travel. Reduced motion is immediate. Scroll locking precedes destination measurement; queued scrollbar resize events do not offset or cancel travel. Early close, rapid reopen, resize, language change, reduced motion and unmount clean up the temporary layer and restore the source. Scrolling does not replay. Area-only MediaSlot load fading is disabled to avoid competing animation; compact transitions remain.
- **97/97** [checks and frame samples](creative-pass/area-opening-verification.json), [harness using existing tooling](creative-pass/verify-area-opening.mjs): Chrome 154.0.8037.93 production preview `127.0.0.1:4173`, DPR 1, height 900, no throttling. All four areas at 1440 and Nessebar at 390, BG/EN; geometry/handoff, controls, cleanup by 850 ms, interruption/fallback cases, keyboard/Escape/focus/scroll/history, Plan return, outside click, reduced motion and compact beach details. The harness now waits for asynchronous contextual focus restoration. Inspected [desktop intermediate](creative-pass/area-opening-intermediate-en-1440.jpg), [settled](creative-pass/area-opening-settled-en-1440.jpg) and [mobile mask](creative-pass/area-opening-intermediate-bg-390.jpg). Build, lint and working/staged whitespace checks exited 0. One local commit; no push/deployment.
- Unmeasured: physical devices, Safari/Firefox, screen-reader speech, 200% zoom, slow-network image delivery, video/frame-rate smoothness and deployed behavior. Frame samples and JPEGs do not establish smoothness on every device. Existing media provenance and publication-rights limitations remain unchanged.

## Latest task: centered Discover area details - 2026-10-03

- Started clean at `343407e` on `redesign-phase3`. Only the four area-story dialogs now use a centered desktop panel (up to 1240 x 820 px), with the existing photo at 42% and an independently scrolling reading column at 58%; Close and Plan stay accessible. Mobile/tablet keep stacked content, and short desktop windows use a centered stacked fallback. Beach/place/evening details remain compact. The existing data, media, alt, credits, text, URL/history/focus routine, fact counting and motion were retained.
- [Baseline and exact evidence](baseline.md#centered-discover-area-details---2026-10-03); [92/92 focused Chrome checks](creative-pass/area-composition-verification.json) via [harness](creative-pass/verify-area-composition.mjs), with two matching before/after JPEG pairs. BG/EN 390/1440 covered all four areas; 768/1024/short desktop, compact dialogs, backdrop/drag guard, keyboard/Escape, URL refresh/Back/Forward, reduced motion and contextual Plan return were also checked. Build, lint and working/staged whitespace checks exited 0. One local commit; no push, deployment, dependency or download.
- Unmeasured: real devices, other engines, screen-reader speech, 200% zoom, field performance and deployed behavior. Media provenance, precise geography and publication rights remain unresolved.

## Latest task: footer cleanup - 2026-10-03

- Started clean at `60dd2ae` on `redesign-phase3`. Removed only the footer Discover/Plan navigation and four-resort line; the approved sign-off, site-name home link, regional description and copyright remain. The component had no separate attribution, legal notice or credit links to move. Header, translations, pages, data, media and dependencies were unchanged.
- The sign-off remains the visual lead. The lower row now has identity left and copyright right on desktop, and compact stacking on mobile. Chrome 154 production preview was visually inspected in BG/EN at 390 and 1440 px: all four layouts aligned, reached the page bottom and had no horizontal overflow. Build, lint and working/staged whitespace checks exit 0. One local commit; no push or deployment. No new repository verification script or capture was added.
- Physical-device, screen-reader, other-engine and deployed checks were not performed for this small cleanup. Existing media publication blockers remain.

## Latest task: normal-flow hero boundary - 2026-10-03

- Owner rejected the E19 hero/RhythmPicker overlap shown in local checkpoint `1b86d96`. The homepage now scrolls in normal flow: no sticky/shrinking/dimmed hero, photo strip, navy frame, rounded cream sheet or overlap listener. A short decorative hero-photo fade reaches the existing cream RhythmPicker surface; the E02 opening/parallax and E04 light progression remain. Only the E19 section of VISION records the new owner decision. Previous E19 screenshot/report links below are historical, not current behavior.
- [Baseline and exact changed paths](baseline.md#normal-flow-hero--rhythmpicker-boundary---2026-10-03); [74/74 targeted production-preview checks](creative-pass/home-boundary-verification.json) via [harness](creative-pass/verify-home-boundary.mjs), BG/EN at 390 and 1440 px. Two new inspected JPEGs show the boundary. Build, lint and both whitespace diff checks exit 0. One local checkpoint, no push/deploy/dependency/download.
- No physical-device, Safari/Firefox, screen-reader, 200% zoom, field/deployed or motion-video verification. Existing media publication blockers remain.

## Latest task: bounded homepage overlap and light progression - 2026-10-03

- Started clean at `5f8d4c6` on `redesign-phase3`; one scoped local checkpoint, no push or deployment. The hero and RhythmPicker now form one bounded overlap on tall desktop with a 24 px cream sheet, subtle shadow, 1 to 0.96 outer scale and navy dim 0 to 0.16. Focused hero actions stay above it. Mobile, short desktop, reduced motion and setup failure use complete normal flow.
- RhythmPicker warms toward CoastRoute; the existing scene owns its four light states and map. A read-only CSS state selector carries its dusk shade into PlaceStory and the navy PlanTeaser; the story eyebrow/hover and mobile teaser gradient were adjusted to preserve text contrast. Reverse scrolling reverses the scene shade. No new phase clock, copy, media, data, global tokens, routes, dependencies, GSAP or extra pinned sections. D2-D4 decisions were not present in the current VISION file; E04/E19 scoped requirements and deviations are in [baseline](baseline.md#homepage-narrative-e19--e04---2026-10-03).
- [61/61 focused report](creative-pass/home-narrative-verification.json) and [104/104 CoastRoute regression](creative-pass/home-narrative-coast-route-regression.json), Chrome 154 production preview. Four inspected compressed JPEGs and exact checks/limits are listed in baseline. Build, lint, working and staged whitespace diff checks exited 0 before the local commit. Existing media publication blockers persist. No physical-device, other-engine, screen-reader, zoom, field or deployed verification.

## Latest task: homepage hero E02 motion - 2026-10-03

- Started clean at `6381693` on `redesign-phase3`; one focused local checkpoint (see `git log -1`). The existing photo opens from a horizon band while its inner layer zooms out; the two existing heading phrases reveal through masks, then subtitle and active CTAs enter. Desktop alone adds a bounded 5% photo parallax. Reduced motion and setup failure retain the complete static presentation; live reduced-motion changes cancel the sequence.
- The BG desktop first heading phrase wraps and therefore moves as one semantic group rather than independently split visual lines. No content, image, alt, route, CoastRoute/BayMap, header, Plan or Discover change. No new dependency, push or deployment.
- Evidence: [baseline](baseline.md#hero-e02-opening-and-scroll-motion--2026-10-03), [47/47 report](creative-pass/hero-e02-verification.json), [harness](creative-pass/verify-hero-motion.mjs), four inspected JPEGs (`hero-e02-*.jpg`). Chrome production preview checked BG/EN at 390/1440, BG spot widths 360/768/1920, CTA during opening, keyboard focus, live reduced motion, language/resize, Back scroll, photo coverage and offscreen listener behavior. Build, lint and both diff whitespace checks exit 0.
- Unmeasured: physical devices, Safari/Firefox, screen-reader speech, 200% zoom, throttled/field performance, deployed behavior and motion video. Media publication blockers remain unresolved.

## Latest task: BayMap geography correction — 2026-10-03

- Started clean at `ab0bc4b`. Focused correction of the CoastRoute map using the owner's three screenshots as geographical references; one local commit (see `git log -1`). No content, media, routing, motion, timing or breakpoint change; no push or deployment.
- **Corrected:** long north–south Sunny Beach shore; compact north-west bend; northern shore running east from Sveti Vlas and stepping south to Elenite; Old Nessebar as a small east–west peninsula on a narrow causeway; relief only inland north of Sveti Vlas/Elenite; visible land west of Sunny Beach. One shared local frame (`viewBox 60 0 792 640`) drives coastline, connection, anchors and labels.
- **Evidence:** scene harness rerun **104/104** ([report](creative-pass/bay-map-correction-verification.json)); new anchor/coast/label check passes at BG/EN 390 and 1440 ([report](creative-pass/bay-map-anchors.json)); four inspected captures `bay-map-before-bg-390.jpg`, `bay-map-after-bg-390.jpg`, `bay-map-after-en-1440.jpg`, `bay-map-after-reduced-bg-1440.jpg`. Build, lint and diff checks exit 0. Details in [baseline](baseline.md#baymap-geography-correction--2026-10-03).
- **Still schematic / unmeasured:** simplified curves and peninsula, decorative relief, editorial connection (not a route); physical devices, Safari/Firefox, screen readers, 200% zoom, Lighthouse.

## Previous task: coast route signature scene — 2026-10-03

- Started clean at `7af3ccc` on `redesign-phase3`. Owner-authorized: replace the homepage area chapters with one scene, “Четири посоки. Един бряг.” / “Four directions. One coast.” (E05 + E18, E04 inside the scene only), plus the minimal motion foundation. Local commit `ab0bc4b`. No push or deployment.
- **What the owner sees:** on desktop the scene pins below the solid navy header for three viewport heights of native scrolling. An original bay diagram (left) draws a gold dashed connection Sunny Beach → Nessebar → across the bay → Sveti Vlas → Elenite. Each arrival switches the large photograph, area name, existing introduction, up to three sourced facts and Discover action (0.6 s crossfade), and the scene light moves day → afternoon → sunset → dusk. Map buttons jump to an area; scrolling back reverses everything. Tablets get a sticky compact map above vertical panels when tall enough; phones get an overview map that draws once, then four stacked panels. Reduced motion shows the full map and all panels statically.
- **Engineering:** no dependency added (GSAP not needed; CSS sticky + one rAF native-scroll reader). Motion logic is only in `src/motion/` (`sceneMode`, `scrollFrame`, `coastRouteMotion`, `useCoastRoute`); motion layer 1.88 kB gzip. React state changes only on area change; inactive desktop panels are `inert`; init failure falls back to the complete static scene. `CoastChapters` removed; `HomePage` order unchanged. New BG/EN keys under `chapters.*`. No data, facts, media, credits, manifest, routing, header, hero, Plan or Discover change.
- **Deliberate departures from VISION:** no GSAP/ScrollTrigger/Lenis or snapping, no horizontal track or decorative indices, no progress-driven compass or boat, no hover selection, no count-up, E04 transitions per area rather than continuous scrub, narrative uses the established chapter order. Details in [baseline](baseline.md#coast-route-signature-scene-e05--e18-e04-in-scene--2026-10-03).
- **Evidence:** [104/104 report](creative-pass/coast-route-verification.json), [harness](creative-pass/verify-coast-route.mjs), four inspected screenshots (`coast-route-*.jpg` in creative-pass). BG/EN 1440 and 390 main checks, 768 tablet, 360/1920/1280×600/1366×560 spot checks, keyboard, rapid selection, route return, language/resize cleanup, live reduced motion, failure fallback, contrast ≥ 6.2:1, CLS ≤ 0.016. Build, lint and diff checks exit 0.
- **Unmeasured:** Lighthouse (not installed), throttled/field performance, physical devices, Safari/Firefox, screen-reader speech, 200% zoom, deployed behavior; no motion video (no recorder installed). Existing media publication blockers are unchanged.
## Previous task: academic-demo Discover and Plan media intake — 2026-10-02

- Started clean at `36732ea30479ed06506dc14f288bdfb97b3de363` on `redesign-phase3`. Owner-authorized scope: 15 local Pexels sources with partial rights; six Discover slots; nine existing named Plan venue slots; honest BG/EN illustration labels/alts; pipeline/docs/evidence. No dependency, download, content, Maps, routing, layout, push or deployment.
- Fifteen illustrative manifest records and 41 WebPs were generated. Each source has one unique slot. All nine existing venue `photoSlot` values now use their named reserved slots; no venue record, copy or Maps URL changed. Original files remain ignored/local in `media-src/originals/` and require separate owner backup.
- The new intake mode requires exact `partial/Pexels/academic demo` fields, author `unknown`, blank source URL, a valid explicit slot and a provenance note. It records uncertainty and never clears publication. All illustrative surfaces visibly say `Илюстративна снимка` / `Illustrative photo`; alt text describes subject matter without naming the venue/place as the depiction.
- Evidence: [baseline](baseline.md#academic-demo-discover-and-plan-media-intake--2026-10-02), [media record](media-credits.md#academic-demo-pexels-intake--2026-10-02), [179/179 production-preview report](creative-pass/demo-media-verification.json), [harness](creative-pass/verify-demo-media.mjs), eight visually inspected compressed screenshots listed in baseline. BG/EN × 390/1440 covers Discover cards/dialogs and all four Plan rhythms; keyboard tabs, Escape, rapid selection, reduced motion, responsive loading and overflow passed.
- Default `media:check` passes structural provenance requirements; `media:check -- --release` intentionally fails for all 15 partial-rights entries plus 22 legacy unknown assets. This is not publication approval. Resolve individual Pexels URL, contributor, license applicability and permission for each image, plus existing Elenite/legacy blockers, before release.
- Final exact-state checks: build 0, lint 0, default media check 0, release media check 1 as required, working diff whitespace check 0. Browser evidence is 179/179. Physical devices, screen-reader speech, 200% zoom, other engines, field/deployed behavior and external Maps destinations remain unmeasured.
## Previous task: venue-card placeholder and media-slot consistency — 2026-10-02

- Started clean at `c96ac52c0e2ce6221ec30c63514356becbb58599` on `redesign-phase3`; `c96ac52` was confirmed as an ancestor. The generated manifest's pre-task SHA-256 was `469132367e2add7535ecd2462559237830bee5e81a89fc5bb0ffc966b2616d95` (172 bytes).
- The correct slot total is **37**: 21 Discover slots + 9 deliberately named venue reserves + 7 reusable venue-type slots. Adding Vega and Dionis therefore added the expected `venue-vega` and `venue-dionis` reserves. Their Plan cards correctly keep the shared `venue-type-restaurant-1` photo slot; no venue mapping or media data changed.
- The Plan venue type's already resolved Lucide icon now feeds both the type chip and the decorative `MediaSlot` placeholder. There is one venue-type icon map. Unrelated beach/place/area/night placeholders retain their existing subject icons and decorative semantics.
- `docs/MEDIA-SLOTS.md` was regenerated. Its generator now derives the named/type counts instead of retaining stale literal counts. Slot generation, sync/check/provenance logic, assets, credits, alt text and the generated manifest are unchanged.
- Evidence: [baseline](baseline.md#venue-card-placeholder-and-media-slot-consistency--2026-10-02), [624/624 production-preview report](creative-pass/plan-venue-cards-verification.json). BG/EN × 360/390/768/1440/1920 × all four rhythms passed, including nine exact chip/placeholder icon pairs and representative unchanged shared placeholders at 390/1440. Build, lint, media check and working/staged whitespace checks exit 0.
- Unmeasured: physical devices/touch hardware, screen-reader speech, 200% zoom, non-Chrome engines, deployed behavior and opening the external Maps destinations. Earlier media rights/publication blockers remain.

## Previous task: Plan venue cards with Vega and Dionis — 2026-10-02

- Started clean at `87ca710` on `redesign-phase3`. Owner-authorized scope: `planVenues.ts`, scoped BG/EN keys, the Plan venue section and minimal `PlanPage.tsx` wiring. One local commit; use `git log -1` for its hash. No push, deployment, dependency, download or media change.
- Nine venues: Beach 2, Old town 3 (Sale Marino, Vega, Dionis), Sunset 2, Night 2. Every record has `type` and a shared existing `venue-type-*-1` photoSlot. Vega and Dionis use the owner-supplied Google Maps place URLs (`mapsKind: "place"`), locality only, one neutral sentence. The other seven keep their search URLs and sources.
- **Not photographic:** the manifest is empty, so **0/9 cards show an image and 9/9 show the placeholder**. Do not describe the section as photographic until eligible images are published. Type-slot imagery is decorative (`alt=""`), shown once per rhythm, with an “Illustrative photo” tag when declared illustrative.
- **Operator page not located** for both Vega and Dionis. A Vega Facebook/Instagram candidate appeared in one search but was not opened or matched to the owner-supplied listing; nothing is stored. Only Sale Marino shows an operator link.
- New `src/components/sections/PlanVenues.tsx` + `.css`; old venue rules removed from `GuidePages.css`. The list is keyed by rhythm and uses `motion-rise` with 60 ms steps; Framer no longer targets the venue list.
- Evidence: [baseline](baseline.md#plan-venue-cards-vega-and-dionis--2026-10-02), [current 624/624 report](creative-pass/plan-venue-cards-verification.json), [26/26 temporary-image fixture report](creative-pass/plan-venue-cards-fixture-verification.json), eight before/after JPEGs. Build, lint, diff check and media:check exit 0.
- Open points: the reused Discover navigation suite timed out once (150/151) and then passed 160/160 twice, cause not identified. The stale slot count was corrected by the following consistency checkpoint. Place URLs, TripAdvisor page and owner screenshot were not opened here. Physical devices, screen readers, 200% zoom, other engines and deployed behavior remain unmeasured.

## Previous task: always-available Discover primary views — 2026-10-02

- Started clean at `cc32889c31411ae4eab5c99402fb3cef55fd2196` on `redesign-phase3`. The four Discover primary choices are always links: no disabled/aria-disabled branch or muted disabled CSS remains. Each tile now shows its global view total (Areas 4, Beaches 6, Places 7, Evening 4), independent of the subordinate area filter.
- Changing a primary view builds one push navigation that sets `view`, removes the old `area`, preserves a non-empty `q`, and keeps the selected view's `aria-current`. Area-only links remain replace navigation. Thus Places/Nessebar → Evening lands on `/discover?view=night` with all four Evening records; a legitimate zero-result query stays in the existing empty state without disabling any primary choice.
- The all-width contextual-return check exposed an existing route-settle edge on 360/390 px: Discover could grow 50 px after the one-time restored position was clamped. `ScrollToTop` now reapplies the clamped target only during its existing first 650 ms settle window, then retains its prior stop behavior. Exact scroll and originating-card focus are verified at every requested width.
- Focused production-preview evidence: [script](creative-pass/verify-discover-primary-views.mjs) and [160/160 report](creative-pass/discover-primary-views-verification.json), Chrome recorded in the report, BG/EN × 360/390/768/1440/1920. Mouse, keyboard and CDP touch, global counts/styles/44 px targets, one-step history, refresh, Back/Forward, query preservation, contextual Plan return, exact focus/scroll restoration and horizontal overflow passed. Build/lint/diff checks exit 0. No screenshot was needed for this state/interaction-only correction.
- Older verification reports that intentionally expected a disabled zero-count primary tile describe the superseded interface and are historical evidence only. Physical touch hardware, screen-reader speech, 200% zoom, non-Chrome engines and deployed-host behavior remain unmeasured. No push or deployment.

## Previous task: sourced Elenite detail — 2026-10-02

- Part B of the owner's two-part request starts from clean local Part A commit `9d2b0b01955e1c101b5a970db5d3504634b8b123`. One further scoped local commit for this content change; use `git log -1` for its hash. No push, deployment, dependency or download.
- Elenite's Discover dialog now has a sourced BG/EN lead, short historical-design profile, two activity suggestions, an explicitly editorial audience comparison and one visitor advisory after the October2025 flood. Each clause has its own source record and actual checkedAt `2026-10-02`; visible text comes from useCopy keys. No numeric fact passed the required independent-source test, so its former two repetitive geographic facts were removed and the fact strip is absent. Other area content and homepage chapter/summary remain exact.
- 1985 was intentionally omitted: Vila.bg, Hotel Kamynite and Wikipedia carry strikingly similar wording; independent reporting cannot be established from the opened pages. Source distances conflict; no distance or manufactured range appears. Cape Emine is only described as north of Elenite, not as Bulgaria's easternmost point or as the end of the mountain range. The smaller-resort comparison was dropped. BTA's dated October3,2025 flood report confirms the historical event, while the practical line only asks visitors to check current beach/access conditions; it makes no present-condition claim.
- [Full claim/source/omission table](baseline.md#elenite-content--2026-10-02-part-b), [browser report](creative-pass/elenite-content-verification.json), [script](creative-pass/verify-elenite-content.mjs), four visually reviewed compressed top/bottom JPEGs in creative-pass. **112/112** Chrome154.0.8037.93 assertions, BG/EN ×360/390/768/1440/1920, zero-fact layout, history/focus/reduced-motion/overflow and unchanged area smoke tests. Build/lint/diff whitespace exit0. Part A remains preserved.
- The earlier sourced-area-details entry below describes the historical `c47ff33` checkpoint; its Elenite two-fact state is superseded by this entry. Elenite image rights and all other legacy media publication blockers remain unresolved. Physical devices, screen-reader speech,200% zoom, other engines, deployed behavior and current post-flood conditions are unmeasured.

## Previous task: detail-dialog backdrop close — 2026-10-02

- Entry root `C:/Users/Administrator/SunnyBeachProjects/sunny-beach-beyond`, branch `redesign-phase3`, HEAD `c47ff333b68fb9722dd44848194ad3576e542a17`, clean. Part A of the owner's two-part focused request is complete in its own local commit; use `git log -1` for the hash. Part B Elenite content remains the next authorized step.
- The existing native Discover dialog now uses the same close routine for X, mobile Back, Escape and a full press/release on the dimmed backdrop. Pointer down and up must both be outside the panel and at least200 ms after opening. Pointer events from panel content, media scrim, scroller edge, or a drag from text into the backdrop cannot close it. A shared guard ignores input during exit; the existing router handles session Back versus direct-link replace and restores focus/scroll.
- [Focused browser report](creative-pass/detail-backdrop-verification.json): **180/180** assertions, Chrome154.0.8037.93 production preview4173, BG/EN ×360/390/768/1440/1920, drawer and compact presentations; mobile touch, mouse, direct URL/refresh/Back/Forward, reduced motion. The early guard was actually tested6–9 ms after opening. Build/lint/diff checks exit0; [script](creative-pass/verify-detail-backdrop.mjs). No screenshot was needed for this interaction-only correction.
- No dependency, media, copy, data, routing, tokens, push or deployment. Physical touch hardware/Android, screen-reader speech, other browser engines and deployed status codes remain unmeasured.

## Previous task: sourced area details — 2026-10-02

- Entry root `C:/Users/Administrator/SunnyBeachProjects/sunny-beach-beyond`, branch `redesign-phase3`, actual HEAD `d0eb44d8da96965f3b097931ac9457d3d4c8cfa1`, clean tracked/untracked tree. The owner explicitly authorized this area-content integration; older content-freeze instructions do not apply to its scope. No push, deployment, dependency or download.
- Extended the existing `areaStories` source with bilingual lead, 0–3 individually sourced facts, optional profile, todo, forWhom, practicalNote, source records and actual checkedAt. Existing chapter/fact/summary consumed by Homepage and Plan remain exact. New area rendering retains the native dialog, photo/credits/alt, pinned Plan action, one close control, URL/history and focus handling. Non-area details are unchanged.
- Eleven fact-strip entries: Sunny Beach over6 km/1958/1995; Nessebar over3,000/1983/about850 m; Marina Dinevi300 berths/3 main piers/5 floating pontoons; Elenite southern Balkan slopes/Black Sea. Only300/3/5 count once per opening; dates and approximate values stay static. Live reduced motion settles active counters. Sources were actually inspected on2026-10-02, independently of media provenance or publication rights.
- Sunny Beach has a short, generalized nightlife block. Nessebar has four sourced history bullets; the proposed Menebria point is omitted because the cited text says Menabria. The1956 reserve wording is architectural/historical. Sveti Vlas retains quay/bay/yacht activity and the specific seasonal-offer advisory, without an operator, price or availability promise. Elenite has only neutral geographic lead and two facts: no profile, activity, audience or conditions claims. No replacement figure was invented to fill a strip.
- Full published-fact/source/checkedAt tables, deliberately omitted claims, exact20 changed paths and browser evidence are in [baseline.md](baseline.md#sourced-area-details--2026-10-02). The supplied CONTENT.md has no separate "not verified" table; explicit owner corrections were applied and CONTENT.md itself is unchanged.
- Verification: **577/577** [area matrix](creative-pass/area-content-verification.json), **305/305** [reused contextual-history suite](creative-pass/area-content-contextual-back.json), [reproduction script](creative-pass/verify-area-content.mjs). Chrome154.0.8037.93 production preview4173, DPR1/height900/no throttling. Eight compressed contact sheets contain the four areas in both languages, all five requested widths, at dialog top/bottom, and were visually inspected. Minimum text12 px/computed contrast10.52:1; no horizontal overflow. Build/lint/diff check exit0. One scoped local commit; use `git log -1` for its hash. Stop after this task.
- Unmeasured: screen-reader speech, physical devices/Android gestures,200% zoom, non-Chrome engines, deployed redirects, new Lighthouse/field performance, current yacht availability/operator/prices, media origin/rights/exact location. All existing media publication blockers including Elenite remain. A detected AI-origin text declaration is not validated provenance; the release gate checks field presence, not rights clearance. No media, manifest, credits, alt, planVenues.ts, homepage, routing or design token changed.

## Previous task: Plan journey and compact footer — 2026-10-01

- Starting clean root `C:/Users/Administrator/SunnyBeachProjects/sunny-beach-beyond`, branch `redesign-phase3`, actual HEAD `bdbb747958cdf24abb9a3a6be4300a6f366fb888`. This is later than the reported `463c05b` and already removes Practical checks while preserving `/notes` → `/plan#tips` on the existing return note. Both previous changes are preserved.
- Focused owner-authorized composition: image/title/label on the left, tabs and ordered itinerary in one navy column; image sticky only from 1024 px and bounded by the journey. Below that width the controlled-height image and itinerary are in normal flow. Existing venue records get compact editorial typography and decorative Lucide icons; Sale Marino stays one full row, pairs stay balanced. Coast links remain final content.
- Footer now has a restrained sign-off/area row and a tidy brand/navigation/coast/copyright row; mobile stacks the same text and links. Existing copy, guide records, venues, Maps URLs, media files, alt text and provenance are unchanged. No additional legal/credit link existed in the starting Footer; Commons credits remain in Discover dialogs.
- A visual review found weak image-label contrast; a local caption scrim was strengthened. Live reduced-motion testing exposed the installed Framer hook's static initial preference; Plan now reuses the existing live `useMotionPreference` hook. Rapid selections keep content visible and settle on the latest selection.
- Reproducible verification and eight genuine paired JPEGs: `docs/creative-pass/verify-plan-composition.mjs`, `plan-composition-before.json`, `plan-composition-after.json`; final results, exact paths and limits are in the latest baseline entry. Temporary matrix contact sheets are reproducible and are not publication assets. One local checkpoint for this task; use `git log -1` for the commit hash. No push, deployment, new dependency, new venue, media change or next stage.
- Final production Chrome 154.0.8037.92: **596/596** assertions, BG/EN ×360/390/768/1440/1920 ×four rhythms, 30 shared footer states, keyboard/44 px targets, CDP touch, rapid/latest selection, live reduced motion, refresh/Back/Forward, all nine local legacy mappings and direct #tips, sticky limits and no overflow. Footer 203–224 px tablet/desktop; 311 px EN /332 px BG mobile. Sampled caption contrast minimum5.31:1 / title12.57:1. Build/lint/working diff check exit0; exact scope and unmeasured tests in baseline. A harness hash-string error and early React touch samples were repaired; six touch checks alone were repeated, plus two active-entrance motion checks, without new application changes/captures.
- Unmeasured: physical devices/Android, screen-reader speech, 200% zoom, other engines, deployed redirects, field performance and new Maps/operator/media-rights verification. Existing media publication blockers, including Elenite and legacy unknown provenance, remain; provenance-field presence does not clear publication rights.

## Previous task: Stage 1 site chrome and shared style — 2026-10-01

- Starting clean root `C:/Users/Administrator/SunnyBeachProjects/sunny-beach-beyond`, branch `redesign-phase3`, HEAD `ffb06ed78509003aac2ad52c6439a445c5419379`. Owner authorized Stage 1 source/UI and only its scoped new BG/EN footer/accent keys. The earlier documentation-only media restriction applied to the completed audit. One local checkpoint for this stage; use `git log -1` for its hash. No push/deploy/download/dependency.
- Fixed translucent navy pill header, existing active navigation/language/mobile menu, responsive top clearance, shared photo scrims, one italic existing word in seven major display headings, approved sign-off/area line in the footer, and CSS entrance utilities with reduced-motion safety. Lucide Compass has no independent needle prop; no fabricated needle effect. Content/data/media/alt/URLs/legacy behavior stay unchanged.
- Final build/lint/diff whitespace checks exit0. **292/292** production Chrome CDP assertions, BG/EN ×360/390/768/1440/1920 × three routes; theoretical nav pill contrast6.94:1, sampled hero-text minimum5.22:1. Eight compressed screenshots, script, report, exact files and limits are in baseline.md, “Stage 1 site chrome and shared style — 2026-10-01”. No external concept files or assets were used.
- Unmeasured: physical devices, screen-reader speech, 200% zoom, non-Chrome browsers, field performance, deployed behavior, media authorship/rights/geography. Earlier media release blockers persist; the release gate does not grant rights. Do not treat Stage 1 as publication approval or advance to another stage without owner direction.

## Previous task: media provenance safeguards — 2026-10-01

- Root `C:/Users/Administrator/SunnyBeachProjects/sunny-beach-beyond`, branch `redesign-phase3`, starting HEAD `ebf4ce7ca53edafa3221b952d7df5a74c407996d`, clean tracked/untracked tree. Existing Sharp0.35.5/pipeline verified before work. One reviewed local checkpoint `Add media provenance intake safeguards and release gate`; use git log -1 for its hash. No push/deploy/dependency/validator/download.
- Provenance-only changes: CSV allows ai-generated and optional provenance_note; raw Latin-1 source detector/full original SHA-256/container/header observations before conversion; separate signatureValidation=not-performed. **AI-origin declaration found** is label detection only, not verified C2PA provenance. Forged/stripped labels and limited parsing mean absence proves nothing.
- All declared AI HELD pending separate BG/EN tag/illustration-alt UI task; named area/beach/place/venue slots REJECT even markerless; found+other kind HELD irrespective of notes. Weak C2PA labels alone require complete credits and emit warning. Seven future venue-type illustration slots are listed in MEDIA-SLOTS/intake README/baseline; none enabled.
- Whole-batch conversion staging + full candidate checks + exclusive links + hash rechecks + atomic manifest replacement; decode failure leaves sources/previous manifest exact and no partial/temp outputs. Backfill only recorded original hash/reliable mapping + matching available original, never derivative hash/filename/visual inference. Actual backfills0; exact empty manifest unchanged.
- [Read-only30-row scan](media-provenance-scan.json), [50/50 self-test](media-provenance-self-test.json), [gate/intake command output](media-provenance-checks.json). Full table and exact22 legacy unknown paths in [media-credits dated audit](media-credits.md#raw-byte-provenance-scan--2026-10-01). Seven PNG inputs have raw AI declarations; Elenite JPEG has no detected declaration (no authenticity/rights inference).20 derivatives +2 public SVGs are provenance unknown (legacy). No image changed; all30 hashes checked unchanged; synthetic artifacts removed; CSV/manifest restored byte for byte.
- Build0/lint0/working and staged diff checks0; default media:check0, --release **1 intentionally blocked**, empty sync0. Read-only scan0. ESLint retains existing TS/TSX scope; MJS logic executed by self-test. No new screenshots/browser claims. Old browser-intake script only adapted for optional CSV column; earlier UI reports preserved as historical evidence, not rerun.
-18 explicit checkpoint paths (11 modifications/7 additions) listed in baseline. All current referenced reports are included; no original uploads, fake rows, synthetic images, generated builds/caches/browser artifacts included. Manifest excluded (no meaningful diff); dependencies/lock unchanged. Final expected tracked/untracked tree clean. Previous contextual links/history, all pages/shared UI/planVenues.ts untouched.
- Unmeasured: signatures/authenticity/rights/geography, browser/UI/accessibility/visual/performance/deployed checks, IO/crash/concurrent fault scenarios beyond actual corrupt decode rollback. Public release remains blocked by22 unknown assets and missing media source/author/license/location evidence including Elenite; owner must review seven declarations. Commons recorded CC BY-SA4.0 evidence unchanged, not a replacement for original hash lineage. No Phase6.

## Previous task: Discover media slots, compact details and local intake

- Root `C:/Users/Administrator/SunnyBeachProjects/sunny-beach-beyond`, branch `redesign-phase3`, starting HEAD `f18fc85c53584e5c3432237c112eebb467459f6c` (Sharp was already installed/committed). No new dependency, download, push or deployment. Prior contextual/history work from b7a8b2d/ce0aaa2 preserved. One local commit for this task; use `git log -1` for its hash.
- Discover Beaches/Places/Evening now share3:2 photo slots, whole-card Details action and small subject icons over original subtle nautical lines when no appropriate photograph exists. Places reuse only related existing beach/old-town/marina/Elenite images; food, pier and Evening are placeholders. Evening has a readable navy band. Counts1–8 obey the centered/balanced/three-column/2x2/orphan-horizontal rules;0 keeps concise recovery without photo space.
- Native details retain URL/history, focus trap, Escape, mobile back arrow and one visible close. Areas use the long drawer; other short records use a content-sized compact modal. Header is capped220 px; close and Plan action sit outside the internal scroller. Late-food has exactly the owner's general-category guidance without filler.
- Repeated status captions removed only from Discover. Source/rights/location metadata and release blocker retained. Both Commons credit lines retain exact author/title/source/CC BY-SA4.0 links and now include localized crop/resize/WebP note. No image is relicensed.
- Search uses the requested short BG/EN hint, verified to fit at360/390/768/1440/1920. Results animate with useAnimate200 ms/y8 and partial opacity; dialog220 ms; live reduced motion is immediate. Nothing fades the full page.
-35 real/derived slots:21 Discover +7 reserved venues +7 venue types.15 legacy-ready Discover slots,6 Discover placeholders,14 reserved placeholders. [MEDIA-SLOTS.md](MEDIA-SLOTS.md), [intake README](../media-src/README.md), tracked CSV and generated manifest. `media:slots`, `media:sync`, `media:check`; Sharp0.35.5 already existed. Originals/inbox ignored and local. Declared rights/location remain independently unverified. Plan does not consume the reserved venue slots.
- Actual final browser checks: **952/952** [matrix](creative-pass/discover-slots-verification.json), **305/305** [reused contextual suite](creative-pass/discover-slots-contextual-back.json), **100/100** [regressions](creative-pass/discover-slots-regressions.json). Chrome154.0.8037.92 production preview4173, DPR1/height900/no throttling; matrix BG/EN ×360/390/768/1440/1920. Includes real states0/1/2/3/4/6/7 and1–8 cloned-card DOM fixtures, keyboard, modal/action/focus/scroll, history/refresh, Commons credits, reduced motion, BackToTop/footer, mobile menu, emulated touch, evening contrast and all nine local legacy mappings. Fixture counts are not invented guide content.
- **26/26** [media self-test](creative-pass/media-self-test.json): case-insensitive real slot,4 WebPs, EXIF removed, unknown/missing-row files untouched/held, production card+dialog in BG/EN360/1440, stable slot size. Only own synthetic artifacts removed; pre-test CSV/manifest restored byte-for-byte. No synthetic image/fake row in commit.
- Ten compressed genuine before/after JPEGs, all visually inspected; exact paths/files/results in baseline section “Discover media slots and compact details —2026-10-01”. Build/lint/working and staged whitespace checks exit0. Existing evidence retained; new scripts write separate reports rather than overwrite contextual history.
- Unmeasured: physical devices/Android Back, screen-reader speech,200% zoom, other engines, new Lighthouse/field CWV, deployed host/status codes, new photographer/operator/geolocation/license verification, portrait/small-source and import-error/replacement cases. Owner must review future crops/alt/rights. Existing Elenite/hero/local-source publication blockers and KIMBO/Maps-search limitations remain.
- Homepage, Plan, planVenues.ts, navigationContext, ScrollToTop, BackLink and guide records unchanged except the expressly requested Discover late-food detail. No Phase6 or VISION motion expansion.

## Previous task: index cleanup, venue row and sand-length correction

- Confirmed root `C:/Users/Administrator/SunnyBeachProjects/sunny-beach-beyond`, branch `redesign-phase3`, initial HEAD `b7a8b2d19bb52fb603eb46a9f5bae51d80299666`; full tracked/untracked tree clean. One local checkpoint: `Remove decorative indices and refine venue layout and beach length`; use `git log -1` for its hash. No push/deploy/dependencies.
- Removed Coast Chapters' NN/04 labels, Plan rhythm/venue numbering and unused pageMeta.number fields/type. Preserved ordered itinerary stops, guide records and exact Commons image titles. Homepage rhythm picker already had CoastMark icons, not numbers; renamed the misleading choice-number class to choice-mark and kept its existing pressed/keyboard behavior.
- Plan now exposes tablist/tab/aria-selected semantics, a labelled tabpanel and roving focus with Arrow/Home/End keys. Existing router Links, replace and origin state remain. All venue/coast lists stay ul/li.
- One venue spans the list width: identity left, description middle, Maps action right from768 px; stacked below768 px. Two stay balanced columns. Count3 uses three columns wide or a full-width last item on tablet; count4 uses2×2. Real approved counts remain2/1/2/2; no venues added.
- Sand wording is now “над 6 км” / “over 6 km” in all six Sunny Beach chapter/fact/profile BG/EN fields in areaStories.ts. These supply homepage chapter/fact and Discover dialog profile/fact. Earlier8 km statements in historical evidence are superseded; docs/CONTENT.md already documents conflicting source figures.
- Final build/lint/diff checks exit0. **333/333** production Chrome assertions, BG/EN ×360,390,768,1440 px, include four Plan rhythms, tabs/URL/history/context, venue rows/counts, preserved ordered numbers, no decorative text/pseudo-element indices or overflow, homepage picker keyboard and Discover→Plan→BackLink scroll/focus. Counts3/4 are browser DOM fixtures, not added records.
- [Verification](creative-pass/index-cleanup-verification.json), [script](creative-pass/verify-index-cleanup.mjs). Eight compressed final screenshots, all visually inspected; exact paths and20 changed files in baseline.md, “Decorative index cleanup, venue layout and beach length — 2026-10-01”. Selected screenshots do not cover every matrix scene manually.
- BackLink/ScrollToTop/navigationContext/Discover dialog/history source from b7a8b2d is unchanged. Existing evidence preserved. Physical devices/screen-reader speech/zoom/other engines/reduced-motion rerun/complete previous history suite/deployed host/performance remain unmeasured for this task. Media and venue publication blockers below remain.

## Previous task: contextual return navigation (historical context)


- Root `C:/Users/Administrator/SunnyBeachProjects/sunny-beach-beyond`, branch `redesign-phase3`, starting HEAD `fbf9610a4797190f5478220c2ed0bf332c16ff2c`; clean tracked/untracked tree at entry. Previous local origin tracking ref remains `80f2147`; no fetch or push in this task.
- Local checkpoint `b7a8b2d19bb52fb603eb46a9f5bae51d80299666`: `Add contextual back links and restore navigation scroll`. This is a work-in-progress checkpoint, not publication approval.
- Plan now has one localized, 44 px BackLink above its intro. Discover supplies the closed parent URL, view, scroll point and originating card. Plan refresh and rhythm replacements preserve this state; a direct/shared new-tab URL falls back to `/discover`. Same-origin slash-prefixed paths are validated; arbitrary history labels are ignored. The contextual return replaces Plan with its parent, avoiding a return-link loop.
- Below1024 px the single dialog close button displays an arrow and current view name; desktop retains its close/X treatment. Escape uses the same explicit close path. URL-owned details consume their pushed entry, including after refresh; directly loaded details replace away `detail`. Before pushing Plan, the detail entry is consumed so browser Back returns to closed Discover.
- Area/search refinements replace history; view changes and detail opens push; Plan rhythm tabs replace. ScrollToTop stores bounded session history positions and restores POP scroll. It waits through RouteTransition remounts before final card focus restoration; new-page pushes go to top or the hash target.
- Final production tests: **305/305** contextual navigation assertions plus **56/56** Escape/hash/BackToTop regressions; BG/EN ×360,390,768,1440 px. Build, lint, working and staged diff whitespace checks exit0. Settings, exact changed files, eight JPEG paths and commands are in baseline.md, “Contextual back navigation — 2026-10-01”.
- Evidence: [navigation report](creative-pass/contextual-back-verification.json), [regression report](creative-pass/contextual-back-regressions.json). Eight compressed screenshots, four genuine before/after pairs, all visually inspected. No additional captures from the regression run.
- Homepage source, header/logo, `planVenues.ts`, destination/media data and dependencies remain unchanged. Previous Discover evidence below is historical: its old filter/rhythm push behavior does not prove the revised history semantics.
- Unmeasured: physical Android Back/touch hardware, screen-reader speech,200% zoom, non-Chrome engines, deployed redirects, Lighthouse/field CWV. Current tests use real Chrome history and an actual new tab, not Android hardware. Media/venue publication blockers below remain unchanged.

## Previous checkpoint (historical context)

## Git and scope

- Verified repository: `C:/Users/Administrator/SunnyBeachProjects/sunny-beach-beyond`.
- Branch: `redesign-phase3`; starting HEAD and local origin tracking ref: `80f214702c3fe6bcb0dcb165dfb203201a7058b9` (“Add Plan \"A drink in the area\" venues and fix rhythm motion”). The working tree was clean at task entry.
- The previous task is recorded in local commit `fbf9610a4797190f5478220c2ed0bf332c16ff2c`, subject `Improve Discover photo results and accessible URL-driven details`. It was not pushed or deployed.
- Only Discover, its new components/media/copy, verification evidence and these reports changed. Plan, planVenues.ts, Home, shared GuidePages.css, guide records, legacy mappings and VISION.md were preserved.
- The missing D1–D6 documentation was explicitly waived for this Discover task by the owner. No placeholder decisions were invented.

## Completed, checked against source

- Saved-stop workflow remains removed: no selectedStops / SavedStop / onAddStop / onRemoveStop consumers in src. Destination, venue and itinerary records are preserved.
- **Discover:** photographic hero and search examples, four visual view selectors, secondary area chips, count-aware results, six different beach photos, one whole-card action per result.
- **Details:** one native dialog, immediately visible; 620 px right drawer at >=1024 px and full viewport below that. Own scrolling, sticky close bar, explicit forward/reverse Tab wrap, Escape, exact trigger focus return, background scroll lock without horizontal movement.
- **URL state:** `?detail=<id>` alongside view/area/q; UI opening pushes history, back closes, forward and refresh restore. Direct-link close removes only detail; invalid or no-longer-matching IDs do not open stale content. Search and filters retain their URL behavior.
- **Motion:** independent useAnimate keyframes (desktop x32/240 ms, mobile y12/200 ms, backdrop160 ms), not descendants' suppressed initial props. Live reduced-motion subscription immediately removes motion, including when the preference changes after mounting.
- **Images:** Commons-author/license metadata and visual checks completed for Vlas and South Beach Nessebar. Responsive WebP derivatives, credits linked below the dialog photo. Central/North/South Sunny Beach and Elenite explicitly use regional imagery with unverified exact beach. See media-credits.md.
- **Plan unchanged:** four rhythms and photographic examples; four “Continue along the coast” links at #map; seven approved venues, counts 2/1/2/2, Maps searches only. No verified pins or Maps embed.
- BG/EN, local legacy mappings and existing BackToTop remain in place.

## Actual final checks

- Build / lint / diff whitespace: results in [baseline.md](baseline.md), “Discover photo results and accessible details dialog — 2026-10-01”.
- **520/520** browser assertions: BG/EN × 360,390,768,1440,1920 px; 0,1,2,3,6 results; modal and keyboard behavior; URL/search/filter/history; real motion frame sampling; reduced motion; credits; menu; BackToTop/footer; no horizontal overflow.
- **92/92** navigation/quality assertions: nine local legacy mappings, three Discover→Plan visitor tasks and delivered photo ratios at BG/EN360/1440; new44 px targets, actual pointer activation and long-dialog scrolling/sticky close at all five widths.
- Chrome 154.0.8037.92 via existing CDP helper; production Vite preview :4173; DPR1, height900, no throttling.
- Ten compressed JPEGs: four genuine matching before/after pairs, plus the Vlas-credit and six-beach views. All inspected visually. Script/JSON/capture links in baseline.md. Earlier Discover evidence describes the previous shared-panel interface and must not be used to prove current behavior.

## Unmeasured / pending

- Screen reader, physical touch devices, 200% browser zoom, new Lighthouse scores or field p75 CWV, deployed HTTP redirects and independent geolocation of the Commons photos were **not measured**.
- The ten visual captures cover selected views, not a manual screenshot review of every one of the 50 count/language/width combinations. The complete matrix was checked by browser DOM/geometry/interaction assertions.
- Homepage coastal map / other VISION effects / Phase 6 remain untouched. No GSAP or other new dependency.
- public/_redirects is the SPA fallback; local client navigation tests do not establish deployed redirect status codes.
- App.tsx's older hardcoded skip/loading strings remain outside this scope.

## Publication blockers

- Existing local photograph authors, licenses, original sources and exact locations remain unverified; public release remains blocked. Commons derivative licenses and visible attribution are now documented individually, not generalized to other media.
- Elenite: owner-supplied JPEG remains intact; photographer and publication permission still required.
- KIMBO operator page/current operation and exact pin remain unverified. All venue Maps links remain searches, not verified venue pins; the six previous primary source records were not changed.
- Nothing was pushed, deployed or described as finally approved for publication.
