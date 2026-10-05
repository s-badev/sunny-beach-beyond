# Homepage storyboard: one coastal day

Status: **design proposal, revision 3 with subsequent corrections, awaiting approval of the whole homepage** (2026-10-05, branch `redesign-phase3`). Revision 3 is commit `34720ad`, revision 2 `d74ec89`, revision 1 `e19f2c6`, the first proposal `81782e9`. The compass intro, mobile crop, deeper dusk, enlarged coast map, removal of decorative indices and shorter hero opening are already incorporated. The compass correction is provisionally accepted. **The owner approved the type-only Nessebar interlude as its final storyboard composition on 2026-10-05** (§0c); no peninsula drawing, coastline outline or further drawing attempts are required. This decision applies only to that interlude. The homepage storyboard as a whole is **not** owner-approved and **not production-ready**, and this decision does not authorize application implementation. The [390/768 px overflow blockers](#implementation-blocker-768-px-horizontal-overflow) remain resolved by `f511567`. Nothing in `src/` has changed.

**Open revision 3 (3b):** double-click `docs/storyboard/index-r3.html` (Chrome or Edge) for the desktop and mobile frames (EN/BG switch), the evidence and scrollable windows. The complete page is `docs/storyboard/home-r3.html` (`#bg` for Bulgarian). Reload it to replay the 850 ms load entrance; scroll to see the header handoff.

**Open revision 2:** double-click `docs/storyboard/index-r2.html` (Chrome or Edge). It contains the revision-1 → 2 comparison, the desktop and mobile opening frames (EN/BG switch), the live handoff frames, the motion and ownership diagram, and scrollable windows of `home-r2.html`, the complete revision-2 page (`home-r2.html#bg` for Bulgarian).

**Open revision 1:** double-click `docs/storyboard/index.html` (Chrome or Edge recommended). The viewer contains:
- the before/after comparison;
- the current-state contact sheets;
- desktop and mobile composition states, with an EN/BG switch;
- the coast-scene progress diagram and the motion language;
- two scrollable windows of `docs/storyboard/home.html`, the complete page.

In Chrome/Edge the coast scene in `home.html` pins and scrubs with CSS scroll-driven animation; there is no JavaScript in either page. `home.html#bg` shows Bulgarian. For 390 px, open `home.html` with the browser's device toolbar.

Image sheets, for reading without a browser:

| | Desktop 1440 | Mobile 390 |
|---|---|---|
| **Revision 3b**, Nessebar interlude, BG | [revision-3b-nessebar-1440-bg.jpg](storyboard/frames/revision-3b-nessebar-1440-bg.jpg) · [shape only](storyboard/frames/revision-3b-nessebar-shape-only-1440.jpg) | [revision-3b-nessebar-390-bg.jpg](storyboard/frames/revision-3b-nessebar-390-bg.jpg) |
| **Revision 3b**, rejected rounded outline → geographic outline | [revision-3b-nessebar-before-after.jpg](storyboard/frames/revision-3b-nessebar-before-after.jpg) | (same outline) |
| **Revision 3b**, mobile compass after the crop | (desktop unchanged) | [revision-3b-compass-390-bg.jpg](storyboard/frames/revision-3b-compass-390-bg.jpg) · [crop options](storyboard/frames/revision-3b-compass-390-crop-options.jpg) |
| **Revision 3**, compass over the sea, BG | [revision-3-compass-1440-bg.jpg](storyboard/frames/revision-3-compass-1440-bg.jpg) | [revision-3-compass-390-bg.jpg](storyboard/frames/revision-3-compass-390-bg.jpg) |
| **Revision 3**, header handoff (live page, scrolling), EN | [revision-3-compass-handoff-1440-en.jpg](storyboard/frames/revision-3-compass-handoff-1440-en.jpg) | [revision-3-compass-handoff-390-en.jpg](storyboard/frames/revision-3-compass-handoff-390-en.jpg) |
| **Revision 3**, Nessebar: revision 2 → 3 → 3 without headline | [revision-3-nessebar-before-after-1440.jpg](storyboard/frames/revision-3-nessebar-before-after-1440.jpg) | [revision-3-nessebar-before-after-390.jpg](storyboard/frames/revision-3-nessebar-before-after-390.jpg) |
| **Revision 2**, compass opening, EN | [revision-2-1440-en.jpg](storyboard/frames/revision-2-1440-en.jpg) | [revision-2-390-en.jpg](storyboard/frames/revision-2-390-en.jpg) |
| **Revision 2**, BG | [revision-2-1440-bg.jpg](storyboard/frames/revision-2-1440-bg.jpg) | [revision-2-390-bg.jpg](storyboard/frames/revision-2-390-bg.jpg) |
| **Revision 1 → 2** (opening) | [EN](storyboard/frames/r1-vs-r2-1440-en.jpg) · [BG](storyboard/frames/r1-vs-r2-1440-bg.jpg) | [BG](storyboard/frames/r1-vs-r2-390-bg.jpg) · [EN](storyboard/frames/r1-vs-r2-390-en.jpg) |
| **Revision 2** handoff, live page p 0.5 → 0.97 | [revision-2-handoff-1440.jpg](storyboard/frames/revision-2-handoff-1440.jpg) | [revision-2-handoff-390.jpg](storyboard/frames/revision-2-handoff-390.jpg) |
| **Revision 2** motion diagram | [revision-2-motion.png](storyboard/frames/revision-2-motion.png) | (same) |
| Current homepage | [current-home-1440-en.jpg](storyboard/current/current-home-1440-en.jpg) | [current-home-390-bg.jpg](storyboard/current/current-home-390-bg.jpg) |
| **Revision 1**, EN | [revision-1440-en.jpg](storyboard/frames/revision-1440-en.jpg) | [revision-390-en.jpg](storyboard/frames/revision-390-en.jpg) |
| **Revision 1**, BG | [revision-1440-bg.jpg](storyboard/frames/revision-1440-bg.jpg) | [revision-390-bg.jpg](storyboard/frames/revision-390-bg.jpg) |
| **Before/after** (81782e9 → revision 1) | [D5–D9, EN](storyboard/frames/before-after-1440-en.jpg) · [BG](storyboard/frames/before-after-1440-bg.jpg) | [M4–M8, BG](storyboard/frames/before-after-390-bg.jpg) · [EN](storyboard/frames/before-after-390-en.jpg) |
| First proposal (81782e9, kept unchanged) | [proposal-1440-en.jpg](storyboard/frames/proposal-1440-en.jpg) · [BG](storyboard/frames/proposal-1440-bg.jpg) | [proposal-390-en.jpg](storyboard/frames/proposal-390-en.jpg) · [BG](storyboard/frames/proposal-390-bg.jpg) |

---

## 0c. Revision 3b: Nessebar geometry, mobile crop, motion phases, 768 px blocker

Revision 3b completes revision 3 (§0b) on top of commit `34720ad`. **Still requires the owner's visual approval.** Everything not named here is unchanged.

### Rejected: the rounded Nessebar outline

**Rejected direction:** the rounded outline used in revisions 1–3, which is the BayMap's schematic peninsula. It reads as a rounded body on a stick, an ellipse or a speech bubble:
- its north and south shores are near-mirror images (1% difference);
- it has no harbour projection;
- it deviates only 0.06 from a fitted ellipse.

### The geographic Nessebar silhouette

> **Rejected composition (revision 3c review):** the 3b outline below was enlarged beyond the viewport, clipped at the top and left, its southern harbour projection dominated the scene, and the coastline passed through the headline. It is superseded by the revision-3c subsection that follows. The record below is kept as written.

**Source.** The owner supplied a local aerial reference outside the repository. On disk it is named `nessebar-aerial-reference.jpg.jpg`. It was used only to understand:
- the proportions;
- the narrow western causeway;
- the asymmetric shores;
- the broader eastern body;
- the rounded but irregular eastern tip;
- the south-western harbour lobe;
- the southern bay.

The reference is not copied, embedded or committed. No pixels, map styling, roads, labels, POIs or business markers were reproduced. Piers, breakwaters and small coastal detail are omitted.

**The outline** is an original simplified SVG path in `tools/build-r3.mjs` (`nessebar.peninsula`). North is up, matching the reference and the BayMap.

| Feature | In the outline |
|---|---|
| Causeway | A narrow strip entering from the left edge (median width 0.09 of the body's height). |
| Main body | 2.41 : 1 east–west to its typical north–south cross-section. The sources give about 850 × 350 m, which is 2.43 : 1. Including the harbour lobe, the bounding box is 1.21 : 1. |
| North shore | Runs level from the causeway past the northern harbour basin, then climbs to a high north-east arc. |
| Eastern tip | Rounded but squared, not circular. |
| South-east shore | Straighter, falling to the south shore. |
| Southern bay | The principal southern indentation (solidity 0.84). |
| Harbour lobe | The south-western lobe projects to 40% of the body height below the south shore. |
| Asymmetry | North and south shores differ by 30% of the height on average. |
| Ellipse deviation | 0.72. |

**Geographic illustration, not decorative framing.**
- The outline is drawn at one uniform scale in its own frame (`preserveAspectRatio` meet), so the typography cannot reshape the coastline.
- The headline adapts instead:
  - On desktop it is centred on the causeway and crosses only the causeway and the western end of the body. A twilight halo behind its glyphs keeps the lines from cutting through letters.
  - On mobile the headline sits above the outline's western part.
- The paragraph and action stay outside the outline at both widths.
- With all text hidden, the outline still reads as the peninsula ([shape only](storyboard/frames/revision-3b-nessebar-shape-only-1440.jpg)).
- Mobile uses the same path at full width, with the eastern tip and harbour lobe intact and no stretching.
- Twilight background, copy, action and the continuous transition into night are unchanged: boundary luminance 0.039 / 0.032, with no cream strip.

### Nessebar interlude: approved type-only composition; historical revision-3c attempts

**Owner decision, 2026-10-05: approved.** The type-only pause is the final Nessebar composition for this storyboard: the existing headline, paragraph and link, followed by the transition into evening. Retain the existing eyebrow. No peninsula illustration, coastline outline or further drawing attempts. This supersedes the illustration requirement and its blocked criterion, not the approval status of the whole homepage or the application implementation gate.

**The thin lines near the 3b headline were real, not a capture artefact.** In the scrollable page they were the interlude's own mainland-shore strokes (`.ns-ground`), drawn behind the headline's left side. Nothing from the preceding coast scene enters the interlude: no element of an earlier section paints inside it, at rest or while scrolling across the boundary, at 1440 or 390. In revision 3c the interlude contains no line at all, and the verifier confirms nothing paints over the headline.

**Two drawing attempts (the limit), both rejected on visual inspection.**

The historical, rejected illustration brief (superseded by the owner decision above):
- **Desktop:** text on the left (eyebrow, headline, paragraph, action); on the right, a self-contained illustration of the whole peninsula.
  - A restrained land fill and a thin cream coastline on the dusk field.
  - No border, card or panel.
  - No overlap with the text.
- **Mobile:** headline, illustration, paragraph, action.

The drawing:
- **Source.** The illustration was an original drawing: 27 hand-placed anchors for the peninsula and causeway plus a short mainland edge (33 or fewer in all), smoothed with a Catmull-Rom spline.
- **Reference.** It was drawn from the owner's local aerial reference, which was used only as a visual guide and is kept outside the repository.
- **Nothing third-party.** No third-party pixels or paths are used, and no roads, labels, POIs or map styling.

| | Measured | Visual verdict |
|---|---|---|
| Attempt 1: cool grey land, short mainland edge | 44% of the viewport width, 6% right margin, fully visible; land 3.36:1 and coastline 7.33:1 against the sea field; no text overlap | Rejected. The mainland edge reads as a flared funnel, and the peninsula as a lump on a stick. |
| Attempt 2: warm stone land, wider mainland headland | 44% width, 6% right margin; land 3.23:1, coastline 7.34:1; mobile shows the whole tip and causeway with no overflow | Rejected. With a land fill the shape reads as a fish or drumstick. The south-western lobe dominates the lower half, and the faded mainland reads as a fan. |

Both attempts passed every shape metric (elongation, causeway, asymmetry, ellipse, harbour lobe, indentation) and the size, margin and contrast targets. They still did not read as Old Nessebar at first glance, which is why the metrics alone are not sufficient. Evidence:
- [comparison 1440](storyboard/frames/revision-3c-nessebar-comparison-1440.jpg): 3b → attempt 1 → attempt 2 → fallback;
- [comparison 390](storyboard/frames/revision-3c-nessebar-comparison-390.jpg).

**Why the silhouette did not work.**
- A hand-simplified outline either keeps the real harbour lobe and western mass, which then read as a hanging "leg", or loses the features that make it Nessebar.
- With so few points, the balance between the bulbous eastern body, the long causeway and the lobe tips into animal or object readings.
- The judgement is about the exact coastline proportions, which a by-eye drawing from a screenshot cannot settle reliably.

**Historical suggestion for a reliable outline — superseded, not a current requirement.** No further drawing is requested or authorized by this decision.
- **Source:** the OpenStreetMap coastline for Nessebar (natural=coastline ways, or the processed land polygons from osmdata.openstreetmap.de). It is openly licensed under the ODbL.
- **Attribution:** a rendered illustration is a Produced Work and needs the visible attribution "© OpenStreetMap contributors".
- **Processing:** simplify it once (for example Douglas–Peucker / Visvalingam in mapshaper) to about 30–60 points, at a scale fixed by the measured coastline rather than by eye, and document the source, date and simplification tolerance.
- **Avoid:** Natural Earth is too coarse at this scale, and Google or other proprietary map imagery must not be traced.

**The approved composition (type only).**

| | |
|---|---|
| Desktop | The eyebrow and a large headline (5–6.8 rem) on the left; the paragraph and action on the right, sharing a baseline area. The content row is centred in the 90 vh section. |
| Mobile | Eyebrow, headline, existing paragraph and existing link stacked in normal reading order, followed by the transition into evening. |
| Copy and behaviour | Copy, link, the twilight field and the continuous transition into night are unchanged (boundary luminance 0.039 / 0.032; no cream strip). |
| Text contrast | Current rendered-background checks: minimum 5.62:1 mobile, 7.22:1 desktop (see decision verification below). |
| Width | The interlude stays within the device width at 1440 and 390. |

Historical captures (original candidate labels retained): [1440 EN](storyboard/frames/revision-3c-nessebar-fallback-1440-en.jpg), [1440 BG](storyboard/frames/revision-3c-nessebar-fallback-1440-bg.jpg), [390 EN](storyboard/frames/revision-3c-nessebar-fallback-390-en.jpg), [390 BG](storyboard/frames/revision-3c-nessebar-fallback-390-bg.jpg).

**Historical verification (Chrome 154; unchanged reports, before owner approval).**
- **Focused, [`verification-revision-3c.json`](storyboard/verification-revision-3c.json): 101 pass, 0 fail, 1 blocked.** The illustration was absent, so the then-current geographic-illustration criterion was blocked. The 2026-10-05 owner decision supersedes that criterion; it is not a current blocker. The checks cover:
  - the type-only interlude contains no illustration and no outline of any revision;
  - no reference pixels;
  - the reference is not in the repository;
  - no overflow from the interlude;
  - no line or foreign element over the headline;
  - reading order;
  - text contrast in BG and EN at 1440 and 390;
  - the compass and motion checks, which are unchanged.
- **Existing verifier on the revision-3 pages, [`verification-revision-3c-general.json`](storyboard/verification-revision-3c-general.json): 22/22.** 492 text lines, minimum 4.72:1, and the dusk → night boundary is continuous.
- **The "pause uses the BayMap path" assertion is now scoped to the pause itself.**
  - Previously it searched the whole page and passed through the coast-scene map, which was a false positive.
  - For revision 3c it reports *not applicable*, because the pause has no drawing.
  - Revision 1 still passes it inside its own pause (22/22, report written outside the repository).

**Limitations.**
- **Historical page-width finding at 390 px.** The page was about 23 px wider than 390 px because of the coast-scene overview map. Mobile Chrome expanded `innerWidth` to 413 px, so `scrollWidth − innerWidth` reported 0. The 2026-10-05 correction below resolves it using `scrollWidth − clientWidth` and an explicit check of the requested CSS viewport; the interlude itself was already within 390 px.
- **Not tested here:** physical devices, other browsers and screen readers.

### Owner decision verification: type-only Nessebar, 2026-10-05

Preflight: clean `redesign-phase3`, root `C:/Users/Administrator/SunnyBeachProjects/sunny-beach-beyond`, HEAD `f5115677ff778283c5bd560b2107c75e499594be`. This update changes current decision wording, viewer captions and verification criteria only. The live `home-r3.html`, its CSS, application source and existing historical frames/reports are unchanged. The generator captions match the viewer so regeneration does not reinstate candidate labels. Rejected drawings remain historical evidence, not pending work.

**Current criteria:** dominant headline within the interlude; clear paragraph/link hierarchy; exact existing BG/EN copy and destination; visible text ≥ 12 px; no clipping/overflow; rendered text/link contrast ≥ 4.5:1; visibly painted keyboard focus; no decorative contour; intended link underline retained; dusk hands over into evening without a foreign-colour band, cream strip or visible seam; readable evening heading. Visual transition judgment is separate from automated geometry and contrast checks. The headline need not be the largest on the whole homepage.

**Automated:** [current focused results](storyboard/verification-nessebar-approved-current.json), **32/32 pass, 0 blocked**, exit 0. Existing `tools/verify-r3.mjs`, scope `nessebar`, live file page; Chrome 154.0.8037.93, DPR 1, no throttling, exact CDP viewports 390 × 844 (mobile) and 1440 × 900 (desktop), both languages. Scrollbar chrome is hidden without hiding document overflow. To rerun, choose a fresh report filename:

```powershell
$env:SB_R3_SCOPE='nessebar'
$env:SB_R3_REPORT='verification-nessebar-recheck.json'
node docs/storyboard/tools/verify-r3.mjs
```

Captures are opt-in (`SB_R3_CAPTURES=1`), limited to the two fixed paths below, and refuse overwrite. The default does not generate captures. Native `outline:auto` is checked by comparing the painted outer ring before/after blur against the same rendered background, rather than assuming a custom solid outline. Contrast uses the existing screenshot sampler with glyphs hidden and the 95th-percentile background luminance under light text; these are lab measurements, not field data.

| Live profile | Headline / paragraph / link / smallest text | Minimum sampled interlude contrast | Minimum sampled evening heading contrast | Horizontal overflow |
|---|---|---|---|---|
| BG, 390 | 42.9 / 16.8 / 14 / 12 px | 5.62:1 | 6.15:1 | 0 px |
| EN, 390 | 42.9 / 16.8 / 14 / 12 px | 5.62:1 | 6.15:1 | 0 px |
| BG, 1440 | 103.68 / 19.2 / 14 / 12 px | 7.22:1 | 5.44:1 | 0 px |
| EN, 1440 | 103.68 / 19.2 / 14 / 12 px | 7.22:1 | 5.80:1 | 0 px |

All four profiles retain the approved copy, reading hierarchy, link underline and contour-free composition. Keyboard focus stays inside the viewport; the painted ring has 450–514 outer pixels at ≥ 3:1 against the unfocused background. The existing prototype link is still `href="#"`: its label and destination match the existing prototype; application navigation is **not wired or verified** by this decision sync.

**Strict overflow consistency:** [new focused recheck](storyboard/overflow-nessebar-approved-after.json), **30/30 rows and 6/6 focus checks pass**, exit 0. Reused `tools/verify-overflow-r3.mjs` with `SB_OVERFLOW_SCOPE=nessebar`, `SB_OVERFLOW_PREFIX=overflow-nessebar-approved`, argument `after`. Only BG/EN at 390 (desktop and mobile emulation) and 768 (desktop) were rerun, at top, coast overview, Nessebar interlude, evening and bottom. The strict harness still includes the interlude, retains the ≤ 1 px rounding allowance, rejects viewport expansion and records scale 1. All new samples have `scrollWidth = clientWidth = innerWidth = requested width`; horizontal scroll attempts remain at 0. The full earlier matrix and `f511567` evidence are untouched. Use a fresh prefix for another recheck.

**Visual judgment:** inspected the two new compressed, settled captures from the scrollable live page: [BG desktop](storyboard/frames/nessebar-approved-bg-1440.jpg) and [EN mobile](storyboard/frames/nessebar-approved-en-390.jpg). The headline dominates its paragraph/link; there is no candidate label or decorative contour. The rendered dusk-to-evening boundary has no foreign-colour band, cream strip or visible seam in these views. Live CDP scroll traversal in both directions is recorded for all four BG/EN profiles; it is not a video or a subjective motion-quality test. No single pixel-row statistic is used as proof of visual smoothness.

**Harness diagnostics, preserved separately:** [initial run](storyboard/verification-nessebar-approved.json), exit 1 (24 pass / 8 fail), compared CSS-uppercase eyebrow `innerText` with case-preserved copy and incorrectly required a custom solid 2 px focus outline. [Second run](storyboard/verification-nessebar-approved-final.json), exit 1 (28 pass / 4 fail), corrected DOM copy comparison but used viewport coordinates for a document-coordinate screenshot clip. The final run corrects that clip and measures actual native focus painting. These were verifier errors, not UI changes; the final assertions still require exact copy, visible focus and ≥ 4.5:1 text/link contrast.

`git diff --check`: exit 0. Script syntax checks: exit 0. **Unmeasured:** video/continuous-scroll smoothness, manual visual review of the other two language/viewport combinations, physical devices/native narrow windows, other browsers, screen readers and zoom. Application build/lint are not rerun for this static decision update; no application, CSS or dependency change. Whole-homepage approval and implementation authorization remain outstanding.

### Mobile compass crop (390 px)

There's no single crop that gives both plenty of sea and plenty of city at 390 px. These are the two alternatives, rendered from the live page in [crop options](storyboard/frames/revision-3b-compass-390-crop-options.jpg):

| | Crop | Sea under the dial | Reads as Sunny Beach through |
|---|---|---|---|
| Previous (`34720ad`) | 1.26×, bottom-centre | 1% | Mountains, hotels, umbrellas, a sliver of sea. |
| **A: selected** | **1.6×, anchored bottom-right** (`object-position: 100% 100%`) | **66%** | The hotel row, the umbrella beach and the shoreline, with the sea filling the right half. |
| B | 1.45×, same anchor | 28% | More hotels and city, but the dial sits over the shoreline. |

**Selected: A.** It is the only crop that puts the compass predominantly over water. It keeps the beach and a row of hotels on the left and top, and the hero copy keeps the lower part.
- **Tradeoff:** the mountains and the sky band are lost.
- **Softness:** the 640 px portrait source is magnified further. The opening shows about 0.68 source pixels per CSS pixel, so it is visibly soft on 2–3× phones. A higher-resolution mobile crop source is a media task.

The crop is prototype presentation only: the same file, no edit, no new image, desktop unchanged. The compass group, labels and halo are unchanged from revision 3:
- 140 px dial;
- 13 px labels on 44 px chips;
- 24–36 px from the screen edges;
- no overlap with the hero copy;
- line median 3.46:1 over the actual sea;
- labels ≥ 10.06:1.

### Hero motion: two separate phases

**Phase 1: load entrance, time-based.**
- **Duration.** About **850 ms**, measured from the CSS animation: it ends at 850 ms.
- **Panorama.** Visible from the first frame as a wide horizon band: 216 px of photograph at t = 0. It opens to the full crop and settles from 1.06 to 1.
- **No loading frame.** The text shade leads (full by about 300 ms), so there is never a near-empty navy frame.
- **Sequence.** The heading lines rise (8 px from settled at 425 ms), then the subtitle and actions arrive (complete at 850 ms). The compass group fades in over the sea (about 340–810 ms).
- **Scrolling** is available throughout. Scrolling 150 px at 50 ms into the entrance moved the page and the hero 1:1 and advanced the handoff.

**Phase 2: header handoff, scroll-driven.**
- Natural scroll progress over the first 35 vh (desktop) / 30 vh (mobile) of ordinary scrolling drives a coordinated crossfade, as specified in §0b.
- There is no pinned viewport, no snapping and no scroll hijacking.
- **Movement.** The compass stays in its right-hand sea zone. It rises 24 px and scales to 85% locally, and never crosses the page (≤ 30 px relative to the photograph).
- **Needle.** It turns to the header glyph's north-east angle before the overlap.
- **Order.** The header mark is fully visible (h = 0.60) before the large compass is gone (h = 0.72).
- **Overlap.** The larger of the two opacities never drops below 0.8. Both are at ≥ 50% for only 31 px (desktop) / 25 px (mobile) of scrolling, while the large one is fading.

**Fallbacks.** Reduced motion and initialization failure show the completed hero:
- the visible panorama and readable heading;
- the normal header mark;
- the four destinations as static links;
- no compass group.

Hover and focus act only in the stable state (entrance finished, page at the top).

### Implementation blocker: 768 px horizontal overflow

**Zero horizontal overflow is required before the homepage design is implemented in the application.** Both reported blockers below are now **resolved for the tested Chrome profiles**. This does not approve the whole storyboard. The owner separately approved the type-only Nessebar interlude on 2026-10-05, superseding its illustration requirement.

| | |
|---|---|
| Reported 390 px defect | Approximately 23 px; reproduced in mobile emulation as `scrollWidth 413`, `clientWidth 390`, `innerWidth 413`, `visualViewport.scale 1`. The old innerWidth subtraction falsely returned zero. |
| Reported 768 px defect | Approximately 7 px using `scrollWidth − innerWidth`; reproduced with the standard 15 px scrollbar as `775 − 768 = 7`. The actual strict overflow was `775 − clientWidth 753 = 22`. |
| Confirmed shared cause | `.sb-coastm__overview .sb-map` has margins `14px calc(-1 * var(--gutter) - 22px) 0 calc(-1 * var(--gutter) - 14px)`. Its auto-sized box extends 14 px left and 22 px right; its `overflow: visible` SVG land/coast/depth/ridge paths also paint there. No clipping ancestor contained this decorative bleed. |
| Correction | Only `storyboard-r3.css`: `.sb-coastm__overview { overflow-x: clip; }`. This bounds the intentionally off-canvas drawing at its own overview section, which has **no interactive controls**. It does not clip the page, text, chapter links or their focus outlines. The map size, paths, coastline, anchor/label positions, desktop scene and interactions are unchanged. Earlier revision CSS and evidence remain unchanged. |
| 390 px before → after, desktop mode | `scrollWidth/clientWidth 412/390 → 390/390`; `innerWidth 390`, scale 1 throughout. |
| 390 px before → after, mobile emulation | `413/390 → 390/390`; `innerWidth 413 → 390`, scale 1. The page must also match the requested CSS width; a fitted/scaled appearance alone cannot pass. |
| 768 px before → after, exact CSS viewport | `790/768 → 768/768`; `innerWidth 768`, scale 1 throughout. With the classic scrollbar: `775/753 → 753/753`. |
| Blocker status | **390 resolved; 768 resolved.** The strict matrix also found and resolved 22 px at 360 (`382/360 → 360/360`); 1024 and 1440 remain exact and overflow-free. BG and EN agree at every position. |
| Acceptance condition | **Zero horizontal overflow** at every supported width before homepage implementation. The strict predicate is `document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1`; the 1 px allowance is rounding only. All final rows have exactly zero. |

**Offending elements, before the correction.** Coordinates below come from an exact CSS-width desktop profile with overlay-style scrollbars, and are the same in BG/EN. All selectors are inside `.sb-coastm__overview .sb-map`; `nth-of-type` distinguishes paths within its direct SVG. Every listed box extended document overflow by up to 22 px on the right. Full precise DOM selectors, both left/right edges, widths, clientWidth and clipping-ancestor records are retained in [before diagnostics](storyboard/overflow-r3-before.json).

| Selector within the overview | 390 px: left / right / width | 768 px: left / right / width |
|---|---|---|
| `.sb-map` and its direct `svg` | −14 / 412 / 426 | −14 / 790 / 804 |
| `svg > .sb-map__depth:nth-of-type(1)` | 82.04 / 412.00 / 329.96 | 167.25 / 789.99 / 622.74 |
| `svg > .sb-map__depth:nth-of-type(2)` | 168.88 / 412.00 / 243.12 | 331.15 / 789.99 / 458.84 |
| `svg > .sb-map__land:nth-of-type(3)` | −14.00 / 412.00 / 425.99 | −13.99 / 789.99 / 803.99 |
| `svg > .sb-map__ridge:nth-of-type(4)` | 115.09 / 412.00 / 296.90 | 229.64 / 789.99 / 560.36 |
| `svg > .sb-map__ridge:nth-of-type(5)` | 131.23 / 412.00 / 280.77 | 260.09 / 789.99 / 529.90 |
| `svg > .sb-map__ridge:nth-of-type(6)` | 152.74 / 412.00 / 259.25 | 300.70 / 789.99 / 489.30 |
| `svg > .sb-map__ridge:nth-of-type(7)` | 185.02 / 412.00 / 226.98 | 361.61 / 789.99 / 428.39 |
| `svg > .sb-map__coast:nth-of-type(8)` | −14.00 / 412.00 / 425.99 | −13.99 / 789.99 / 803.99 |

The enumeration also finds the intentionally enlarged `.sb-hero__img.sb-only-m` and the text inside `#cp-dest-label.cp-sr` outside the viewport. Their existing local media/hero and visually-hidden-text clipping already contains them; they do **not** cause document-level overflow. The SVG definition/mask nodes are excluded from painted-box enumeration. After correction the overview drawing is similarly contained locally; all four visible destination names stay inside the viewport.

**Verification, 2026-10-05.** Clean starting state: root `C:/Users/Administrator/SunnyBeachProjects/sunny-beach-beyond`, branch `redesign-phase3`, HEAD `b6c628c670f33eb24b0c3d5fd6cf36275a8bcd74`. No pending ROADMAP edit or conflicting work was present. Checks use the live `home-r3.html`, Chrome 154, DPR 1, no throttling, heights 900 px (1024 at width 768); they do not infer CSS widths from screenshot pixels.

- [Strict harness](storyboard/tools/verify-overflow-r3.mjs): `node docs/storyboard/tools/verify-overflow-r3.mjs before`, then `after`, then `compare`. It refuses to overwrite this task's evidence; future runs can set a new `SB_OVERFLOW_PREFIX` (for example `overflow-r3-recheck`) to write separate files. [Before](storyboard/overflow-r3-before.json): **52 pass / 112 fail**, exit 1 as expected. [After](storyboard/overflow-r3-after.json): **164/164 pass**, exit 0. The complete rows record language, requested width, scroll position, scrollWidth, clientWidth, innerWidth, visualViewport width/scale and pass/fail. Both languages cover 360, 390 (desktop mode and mobile emulation), 768, 1024 and 1440 at top, rhythm start, each area's start and settled position, Nessebar type-only fallback, evening and bottom; mobile/tablet also checks the overview.
- Exact desktop CSS widths use CDP `mobile:false` and overlay-style scrollbars (`Emulation.setScrollbarsHidden`); hiding scrollbar chrome leaves scrollWidth and horizontal scrolling measurable. Mobile mode uses `mobile:true` with the unchanged `width=device-width, initial-scale=1` meta tag. At all final positions `scrollWidth = clientWidth = innerWidth = requested width`, scale 1. A separate classic-scrollbar 768 diagnostic preserves the original 7 px finding. Native physical browser windows at 390 px are **unmeasured**; the headless window manager enforces a 500 px minimum outer window, so the exact desktop-mode CSS viewport was supplied through CDP.
- [Geometry/focus comparison](storyboard/overflow-r3-integrity.json): **17/17 pass**. Before/after SVG paths, viewBox, map bounds and label rectangles match exactly at 390/768 in both languages; all four labels remain visible. The six measured keyboard focus outlines remain solid and inside the viewport. Attempts to scroll horizontally now leave `scrollX = 0`. The type-only fallback is retained. The overview is decorative and contains no interactive controls; application-style map selection is not implemented in this static prototype.
- Existing `verify.mjs`, with `SB_INDEX=index-r3.html`, `SB_HOME=home-r3.html`, `SB_REPORT=verification-overflow-r3-general.json`: [**22/22 pass**](storyboard/verification-overflow-r3-general.json), exit 0; 492 text lines, minimum contrast 4.72:1, BayMap/copy/chapters unchanged, desktop progress/pin and reduced-motion stages retained. Its live-page overflow assertion now compares clientWidth and rejects viewport expansion. Existing `verify-r3.mjs`, with `SB_R3_REPORT=verification-overflow-r3-focused.json`: [**101 pass, 0 fail, 1 blocked**](storyboard/verification-overflow-r3-focused.json), exit 0. Historical result: the illustration was absent; the owner decision above now supersedes that blocked criterion. Its overflow measurement also uses clientWidth; the added output option preserves prior reports. `git diff --check` passes.
- Four new matching frames, all visually inspected: [390 before](storyboard/frames/overflow-r3-before-bg-390.jpg) / [after](storyboard/frames/overflow-r3-after-bg-390.jpg), [768 before](storyboard/frames/overflow-r3-before-bg-768.jpg) / [after](storyboard/frames/overflow-r3-after-bg-768.jpg). The coastline and relative location positions remain unchanged; labels/readable text/focus remain visible and no content is newly clipped. Captures show composition, while the live scrollWidth and scrollX checks establish the overflow result.
- Unmeasured: physical devices/native narrow browser windows, Safari/Firefox, screen-reader output, 200% zoom and motion smoothness. No source, application, data, media, translation, token, dependency, ROADMAP, baseline or HANDOFF change; no downloads, push or deployment. Earlier evidence remains intact. The storyboard is **not approved**.

### Revision 3b verification (Chrome 154, 2026-10-05)

**Focused, [`verification-revision-3b.json`](storyboard/verification-revision-3b.json): 109/109 pass, 0 blocked.**
- **Nessebar identity.**
  - Elongation, causeway, asymmetry, not an ellipse, harbour lobe and southern indentation all pass.
  - Same thresholds as revision 3. Elongation is now measured on the main body's median cross-section, because the bounding box now includes the harbour lobe; both values are reported.
  - **Control:** the rejected rounded outline fails 4 of the 6 tests, so they discriminate.
- **Nessebar composition.** Uniform scale, no reference pixels, no raster, labels or POIs, and the reference is not in the repository. The eastern tip is inside the viewport, the headline doesn't sit in the body, the paragraph is outside, and the interlude text is ≥ 4.5:1.
- **Mobile compass with crop A.** 66% sea under the dial. Labels and focus rings are inside 390 px, targets are ≥ 44 px and non-overlapping, there is no overlap with the hero copy, and no overflow.
- **Desktop compass** unchanged and passing.
- **Timed load-entrance samples** (Animation API, 0–850 ms), plus scrolling during the entrance.
- **Handoff samples, reduced motion and initialization failure.**
- **Spot checks.** At 768 the only overflow is the pre-existing 7 px blocker, and the dial is 50% over sea. At 1920 there is no overflow and 100% sea.

**Existing verifier on the revision-3 pages, [`verification-revision-3b-general.json`](storyboard/verification-revision-3b-general.json): 22/22.**
- 422 text lines, minimum 4.72:1.
- The dusk → night boundary is continuous.
- BayMap geography is unchanged.

Its "Nessebar pause uses verbatim BayMap pieces" check is now satisfied only through the coast-scene map on the same page: by owner decision, the pause no longer uses BayMap pieces.

`verification-revision-3.json` and `verification-revision-3-general.json` remain the unchanged reports of commit `34720ad`.

**Remaining limitations.**
- Smoothness of motion is **unverified**. There are timed samples and scroll samples only; no video was captured.
- Physical devices, Safari/Firefox, screen-reader speech and zoom are untested.
- Mobile softness at crop A (above).
- The 768 px blocker.
- The mobile handoff strip in `index-r3.html` was rendered at `34720ad`, before the crop change. The crossfade itself is unchanged.

### Decisions for the owner

1. **Approve the geographic Nessebar silhouette** at 1440 and 390, or name what to change.
2. **Approve mobile crop A** (more sea, softer, no mountains), or prefer B (more city, compass over the shoreline).

---

## 0b. Revision 3: compass over the sea, and the Nessebar interlude

Two focused corrections after the owner's review of the revision-2 motion video. Everything else is revision 2 (and, from the rhythm section on, revision 1) unchanged. **Both corrected elements still need the owner's visual approval.**

**Inputs.** The owner's panorama screenshot, motion video and aerial Nessebar reference were **not available in this working session**. The compass correction follows the written review. For Nessebar, the prescribed fallback, the corrected BayMap geometry, was used; no geography was invented and no external image was used. See the Nessebar limitation below.

### Rejected directions

- **Rejected: the centre-positioned compass (revision 2, §0a).** It sat over the hotels, greenery and umbrellas, its fine lines were lost in the photograph, and it covered the destination detail.
- **Rejected: the long flight from the compass position into the header logo (revision 2).** Superseded by the crossfade below.
- **Rejected: the oval Nessebar outline enclosing the headline (revisions 1–2, §4 04).** It reads as a speech bubble or capsule around the text, not as the peninsula seen from above.

### 1. Compass position: over the sea

**Desktop (1440 × 900).**
- **Position.** The whole group moves together: halo, dial, needle, rings, the four labels and their focus targets. Its centre is at 80% of the width (clamped on narrower desktops) and 64% of the hero height, over the calm sea. The pixels under the dial are 100% sea at 1440 and 1920.
- **Clear of** the hotel tower, the dense hotel block and the umbrella field.
- **Division.**
  - The hero copy enters on the left.
  - The compass occupies the right.
  - The centre of the photograph stays open.
- **Size.** The dial is 248 px. The left and right labels sit on the outer rings so the group stays narrow.
- **Edge clearance.** The right label is 83 px (EN) / 70 px (BG) from the viewport edge, and the 3 px focus ring stays inside. The heading, subtitle and actions never overlap the group, checked in every sample of the opening and handoff.

**Destinations and arrangement unchanged.**
- Placement: Elenite top, Sveti Vlas right, Nessebar bottom, Sunny Beach left. This is an emblem, not bearings; the BayMap remains the geography.
- Each label links to its existing Discover detail: `/discover?view=areas&detail=area-elenite`, `…-sveti-vlas`, `…-nessebar`, `…-sunny-beach`.

**Contrast strategy over the sea.**
- No card or panel. A restrained radial navy halo sits behind the dial only: 58% at the centre, 46% at mid-radius, 18% near the edge, then nothing. It dissolves into the sea and leaves the water texture visible.
- The dial lines are slightly heavier than in revision 2.
- Measured against the actual sea pixels, not a flat colour: compare each pixel the rose and needle make lighter with the same pixel (sea plus halo) without the dial.
  - **1440: median 3.75:1** (p90 6.45).
  - **390: median 3.37:1** (p90 6.52).
  - Anti-aliased edge pixels pull every distribution down.
- Destination labels on their navy chips: **≥ 11.75:1** (1440) and **≥ 10.03:1** (390).

**Group label.** "Choose one of four coastal destinations" / „Избери една от четири крайбрежни дестинации" (owner-supplied, replaces revision 2's proposal). It is new copy for `src/i18n/copy.ts` at implementation. The compass SVG stays `aria-hidden`; the four links are the accessible interaction.

### 2. Header handoff: a coordinated crossfade

This is **a coordinated crossfade, not shared-element travel or FLIP.** The opening returns to the **approved 850 ms** time-based sequence. Revision 2's 85 vh pinned track is removed, so the page scrolls normally from the first pixel, with no pin, no snapping and no wheel control.

**The 850 ms opening (time-driven).**
- The panorama is visible from the first frame as a wide horizon band and opens to the full crop. The text shade leads, reaching full by about 300 ms.
- The heading lines rise, then the subtitle and actions.
- The compass group fades in over the sea, from about 340 ms to 810 ms.
- Result: a stable interactive state, with heading left and compass right.

**The handoff (scroll-linked, the first 35 vh of ordinary scrolling on desktop, 30 vh on mobile).**

| h | What happens |
|---|---|
| 0 → 0.3 | Labels fade (6 px outward) and then leave the tab order. |
| 0 → 0.1 | Scroll takes the needle from hover/focus. |
| 0.05 → 0.45 | The needle turns to the header glyph's north-east angle, so the orientation matches during the overlap. |
| 0 → 0.72 | The group rises 24 px and scales to 85%, **locally**: it moves with the photograph and never travels toward the header (≤ 30 px relative to the photograph, verified). |
| 0.45 → 0.60 | The header mark fades in. |
| 0.55 → 0.72 | The compass fades out, after the mark is established. |

Verified at 1440 and 390, BG and EN, over 51 scroll samples:
- The larger of the two opacities never drops below 0.8, so there's no frame without a compass.
- Both are at ≥ 50% opacity for only **31 px** (desktop) / **25 px** (mobile) of scrolling.
- The brand name, Discover, Plan, BG/EN and the mobile menu never move; only the mark's opacity changes.

**Interaction priority.** Hover and focus act only in the stable state: the opening has finished and the page is at the top. Once scrolling starts, scroll owns the needle. There is one idle swing after the opening, and minimum 44 px targets with a visible 3 px gold focus ring.

### 3. Mobile placement (390 × 844, designed separately)

- **Composition.**
  - The dial is reduced modestly to 140 px, with 13 px labels on 44 px chips.
  - The group is biased right (as far as the right label allows without touching the edge: 24–36 px clearance) and placed at 36% of the hero height.
  - It sits above the hero copy, with no overlap in any sample.
- **Shade** stays local: the compass halo and revision 1's text shade only.
- **Handoff:** the same crossfade; no journey across the screen.
- **Limitation, honestly stated.** The approved portrait crop shows only a thin wedge of sea at the right edge, beside the hero copy. A four-label group needs about 300 px of width, so at 390 px it sits over the shoreline and beach rather than the sea: 1% sea under the dial. Getting it over water would need either a different mobile crop (a media/crop decision) or moving the hero copy; neither is authorized here. **Owner decision** (see below).
- **768 px.** The same mobile composition; spot-checked with no new overflow. The 7 px overflow at 768 already exists in revisions 1 and 2, from the coast scene's overview map, unchanged here. At 1920 the group is fully over the sea, with the right label 166 px from the edge.

### 4. Nessebar interlude: geographic illustration, not a frame

> **Historical, superseded:** revision 3b replaced the BayMap fallback below with a geographic silhouette; that silhouette was also rejected. The owner's 2026-10-05 final decision (§0c) is type only, with no drawing. The following record describes the earlier proposal, not current requirements.

**The distinction.** A geographic illustration has its own outline and proportions, and the typography adapts to it. A decorative frame is shaped around the text. Revisions 1–2 were effectively the second, so revision 3 reverses the relationship:
- The outline is drawn at **one uniform scale** in its own SVG frame (`preserveAspectRatio` default, never `none`), so the type cannot reshape it.
- The mainland shore and causeway enter from the left edge, and the eastern tip stays inside the frame.
- The headline crosses only the **western part** (shore and causeway). A twilight halo behind its glyphs keeps the line from cutting through letters.
- The paragraph and action stay **outside** the drawing.
- On mobile the same outline spans the width with the headline above its western part.
- The twilight field and the transition to night are unchanged: no light band (0.039 / 0.032 luminance at the boundary), no cream band, no grey-sage.

**What the fallback geometry is, measured.** The only authorized geometry here is the corrected BayMap's own Nessebar pieces, verbatim. `HANDOFF.md` records that peninsula as "still schematic". Measured, the body is 64 × 32 units (**1.98 : 1**, longer east–west). The sourced proportion is about 850 × 350 m (≈ 2.43 : 1, `CONTENT.md`). The causeway is narrower than the body (10 vs 32 units).

**Limitation: the identity checks are blocked, not passed.** The same frame with the headline hidden shows that this outline still reads as a rounded body on a stick:
- its north and south shores differ by only 1% of the body height, so they're effectively mirror images;
- it deviates only 0.04 from a fitted ellipse;
- it has no harbour projection.

These three checks are reported as **blocked** in `verification-revision-3.json`. Reaching a recognisable Old Nessebar silhouette needs the owner's aerial reference, to take the proportions, the asymmetric shores and the south-western harbour from. That information was not available here and was not reconstructed from memory. The project's old-town photograph (`coast-nessebar-1500.webp`) is an oblique sunset view with unverified provenance, so it was not used as geographic evidence. Once the reference is attached, only the three path strings in `tools/build-r3.mjs` (`nessebar`) need to change; the composition already gives the outline its own proportions.

### Revision 3 verification (Chrome 154, 2026-10-05)

- **Focused, `verification-revision-3.json`: 97 pass, 0 fail, 3 blocked.**
  - BG/EN at 1440 and 390, plus spot checks at 768 (BG) and 1920 (BG).
  - Placement over the sea (desktop).
  - Labels and focus rings inside the viewport, ≥ 44 px, not overlapping.
  - No overlap with the hero copy through the opening and handoff.
  - The handoff: never invisible, brief overlap, no flight, needle matched.
  - Label and line contrast.
  - Hover/focus versus scroll priority.
  - Reduced-motion and initialization-failure static states.
  - The Nessebar drawing: verbatim and undistorted, eastern tip inside, headline not enclosing, paragraph outside, text contrast.
  - The 3 blocked items are the Nessebar identity checks above.
- **Existing verifier on the revision-3 pages, `verification-revision-3-general.json`: 22/22.**
  - Verbatim copy and facts.
  - BayMap geography unchanged.
  - No scripts or indices.
  - 420 text lines, minimum 4.72:1 (the gold accent, as in revisions 1–2).
  - Coast scene progress and pin.
  - Area names through the hand-overs.
  - The dusk → night boundary.
  - Reduced-motion stages and mobile chapters.
- **Evidence.** All six images were inspected visually. Revision 1 and 2 frames, sheets and reports are unchanged.
- **Not verifiable here.**
  - Smoothness of the motion: there are still frames and scroll samples only, no video.
  - Physical devices, Safari/Firefox, screen-reader speech, zoom.

### Decisions for the owner

1. **Approve the desktop compass over the sea and the crossfade handoff**, or name frames to change.
2. **Mobile:** accept the four-label group over the shoreline (proposed; the sea wedge is too narrow), or authorise a mobile crop change so the group can sit over water.
3. **Nessebar:** attach the aerial reference (or name another authorised geographic source) so the silhouette can be redrawn. Until then, revision 3 corrects only the composition, not the shape.
4. **The 850 ms opening with a scroll-linked crossfade** replaces revision 2's pinned scroll (proposed, per the review).

---

## 0a. Revision 2: the compass opening

> **Rejected direction (revision 3):** the centre-positioned compass and its flight into the header logo below are superseded by §0b. The rest of this section is kept as the record of revision 2.

### Purpose in the homepage story

The day now begins with a choice of direction. A large compass appears over the Sunny Beach panorama, with the four destinations placed around it. As the visitor scrolls, the compass becomes the site's own logo and the familiar hero takes over. The page says "follow your own compass" before the hero subtitle does, and the four destinations are one click away from the first frame.

The compass is an **emblem**: four destinations around a dial, not bearings. The corrected **BayMap** later on the page remains the only geographic representation. No N/E/S/W letters appear. The needle keeps a real north half in gold. The Cyrillic "С" was not used, because none of the existing compasses (Lucide header mark, BayMap, CoastMark) supports it.

Everything after the hero is revision 1, verbatim: rhythm, coast scene, Nessebar pause, evening and footer.

### Composition

| | Desktop 1440 | Mobile 390 |
|---|---|---|
| Compass | 272 px, centred, at 44% of the hero height | 160 px, centred, at 36% of the hero height (over the city and beach curve) |
| Drawing | Restrained orbital rings (one dashed); a faint fragment of the existing northern coastline (verbatim BayMap pieces, Elenite → Sveti Vlas); the CoastMark rose; the BayMap needle with a gold north half. Navy, cream and gold only; no metal, glass, neon, particles, flares or 3D. | The same, with slightly heavier lines so they survive at 160 px |
| Labels | Top **Elenite / Елените**, right **Sveti Vlas / Свети Влас**, bottom **Nessebar / Несебър**, left **Sunny Beach / Слънчев бряг**. Real links on navy chips (84%), 15 px / 600, 44 px high | 13 px on 44 px chips; all four fit at 390 px (widest 117 px, at least 9.8 px from the edge) |
| Panorama | Already painted beneath a navy scrim. A lighter horizon band and a halo sit around the compass. Revision 1's crop is unchanged. | Revision 1's portrait crop (beach and city present, little sky). Shade only as a halo behind the compass and labels, and later behind the hero copy. |
| Header | Solid navy band, unchanged. The brand shows without its mark until the handoff, because the compass *is* that mark. | Same; brand mark at the far left, language controls and menu at the right |
| Added scroll | **85 vh** (765 px at 1440 × 900); the hero is pinned with native `position: sticky` | **60 vh** (506 px at 390 × 844) |

**Destination links** reuse the existing Discover area-detail state:
- `/discover?view=areas&detail=area-elenite`
- `/discover?view=areas&detail=area-sveti-vlas`
- `/discover?view=areas&detail=area-nessebar`
- `/discover?view=areas&detail=area-sunny-beach`

The entry ids are those of `src/lib/guideContent.ts`. DiscoverPage opens them as direct details with the local reveal, and closing replaces the entry (existing history rule). No new route, parameter or history rule is introduced.

### Scroll sequence (one progress `p`, 0 → 1)

| p | What happens |
|---|---|
| 0 | First frame: panorama under the scrim, compass and four labels, heading in the document but below its mask, header without its mark. One restrained idle swing of the needle (once, after load). |
| 0 → 0.24 | Labels move outward 6 px and fade; then they are hidden and leave the tab order. |
| 0.04 → 0.34 | Scroll takes over the needle and settles it to north on the dial. |
| 0 → 0.70 | The scrim lifts from the horizon band outward; the panorama settles from 1.06 to 1. |
| 0.08 → 0.86 | The compass rises first and glides left (x between m = 0.1 and 0.7), then rises straight into the header mark, shrinking from 272/160 px to 40 px. |
| 0.14 → 0.34 | The text shade (revision 1's) comes in ahead of the copy. |
| 0.30 → 0.64 | Eyebrow and heading lines rise from their masks: **before docking completes**. |
| 0.50 → 0.72 | Subtitle. |
| 0.62 → 0.84 | The two actions, last. |
| 0.50 → 0.86 | The whole compass turns 45°, so the docked glyph has the header glyph's orientation (Lucide's needle points north-east). |
| 0.66 → 0.82 | The detail (rings, rose, gold needle) dissolves into the docked form: the header mark drawn at its final scale. |
| 0.86 → 0.92 | **Header mark fades in beneath the compass**, at identical bounds. |
| 0.92 → 0.97 | **Travelling compass fades out**, only after the mark is established. |
| 1 | Completed revision-1 hero. The header mark is the only compass. The page continues into the rhythm section. |

### Compass and header handoff

This is honestly a **coordinated crossfade at identical bounds, not a morph**. Two things make it read as one mark:
- By p = 0.82 the travelling compass has simplified into a drawing of the header mark at its final scale: the 40 px ring, 1 px line, Lucide glyph at 18 px / 1.5 px, and the same orientation.
- By p = 0.86 it sits exactly on the mark (centre offset ≤ 1 px, size 40 ± 0.6 px, verified).

The sequence:
1. The compass approaches the mark position from directly below, never passing under the brand name.
2. The header mark becomes visible during the final part of the movement (0.86 → 0.92).
3. The travelling compass disappears only after that (0.92 → 0.97).
4. Whenever both are visible they occupy the same pixels, so there are never two competing logos.
5. At every sample at least one of them is at opacity ≥ 0.95, so there is no frame without a mark.

See the [live handoff frames](storyboard/frames/revision-2-handoff-1440.jpg).

The header link keeps its home destination, accessible name, focus ring and 52 px target. Only the mark's **opacity** takes part in the handoff. The header's own hover/focus rotation of the glyph (`transform`, `Nav.css`) is untouched, so no property has two owners.

**Mobile handoff.** The compass was tested against the language controls, the menu button, the hero heading and both actions. The brand mark is at the far left and the controls at the right. The compass rises along the centre line in the upper half while the hero copy enters in the lower half, then turns to the brand corner. No sampled frame crosses a control or visible hero copy. The full docking is therefore kept on mobile, with its own shorter path and 60 vh, rather than the fade-out fallback. If the owner prefers the fallback (compass fades while the mark fades in at the same time), it is a change of two phase values.

### Motion ownership

The needle is the only element with three possible inputs. One rule decides which one owns it:

1. **Before meaningful scroll (p < 0.04):** hover or keyboard focus on a destination owns the needle. It turns toward that label (420 ms) and the idle swing is suspended. Focus never moves, and nothing navigates until activation.
2. **On blur / pointer leave:** the needle returns to the angle for the current progress.
3. **Docking begun (p ≥ 0.04):** scroll owns it. Any pointing angle is scaled out to north by p = 0.34 (verified: 180° × (1 − dock) at p = 0.2, 0° at p = 0.36 with focus still on a label).
4. **Docking complete:** the needle stays north on the dial; interactive rotation has no effect.
5. **Reduced motion:** no idle swing, no pointing, no docking.

Each other property has one writer:
- **Compass:** `translate`, `scale`, `rotate` and `opacity`, all from scroll.
- **Labels:** opacity and offset, from scroll.
- **Scrim and photograph:** `scale`, from scroll.
- **Text:** `translate` and `opacity`, from scroll.
- **Header mark:** opacity, from scroll.

In the prototype this is CSS (one scroll timeline writes `--p`; everything is a function of it). In the application it becomes one writer per property in `src/motion/`, fed by the existing native-scroll reader:
- **No React state update on any scroll frame.**
- No GSAP or Framer Motion on the same transforms.
- The labels' hidden state flips once, at the threshold.

### Reduced motion and failure states

With `prefers-reduced-motion: reduce`, in browsers without scroll-driven animation, and if motion initialization fails, the page shows the **complete static state**:
- the completed hero (panorama, eyebrow, heading, subtitle, actions) and the normal header mark;
- no travelling compass, no pin and no added scroll;
- the four destinations as a visible static row of links: in the hero under the actions on desktop, and in a navy strip directly below the hero on mobile.

In the prototype, `--p` simply keeps its initial value 1. In the application the static state is the server-rendered markup and motion is opted into only after successful initialization.

### Accessibility

- **Compass description.** The four links sit in a `nav` labelled for assistive technology as **"Compass illustration: choose one of four coastal destinations" / "Илюстрация с компас: избери една от четирите крайбрежни дестинации"**. This is **proposed new copy, not in `src/i18n/copy.ts`; it needs owner approval and translation review.** The compass drawing itself is `aria-hidden`.
- **Destinations.**
  - The link text is the existing `area.*` copy.
  - Targets are 44 px and keyboard reachable (order: brand → top, right, bottom, left → hero actions).
  - Focus is visible: a 3 px gold-500 ring.
  - Nothing depends on hover.
- **Contrast.**
  - Labels over the real panorama: ≥ 10.86:1.
  - Hero text: ≥ 4.72:1 throughout (see Measurements).
- **Layers and content.**
  - Temporary visual layers (the travelling compass) are `aria-hidden` and non-interactive. In the application they are removed after the handoff.
  - The hero heading and copy stay in the document throughout.
- **LCP and layout.**
  - The panorama keeps `fetchpriority="high"` and eager loading.
  - The compass is inline SVG and does not delay it.
  - The header mark keeps its box, so its fade causes no layout shift.
- **Edge case.** A label that keeps keyboard focus when scrolling starts stays visible until blur; focus is never removed.
- **Observation for implementation (not changed).** In the application, the header brand text is `display: none` below 640 px, which leaves the mobile home link without an accessible name. It is unrelated to this proposal but worth fixing in the same stage.

### Measurements (Chrome 154, `verification-revision-2-compass.json`)

| | 1440 | 390 |
|---|---|---|
| Destination labels over the initial panorama | min **10.86:1** (EN/BG) | min **11.19:1** |
| Compass lines over the panorama: pixels the compass makes lighter, vs the same pixel without it | dial median **3.6:1** (p90 6.2); whole compass incl. the deliberately faint rings median 3.16:1 | dial median **2.78:1** (p90 5.1); whole 2.47:1 |
| Lowest fully visible hero text during the scrim transition (p 0.3–1) | **4.72:1** EN / 4.80:1 BG: the gold accent *beyond / отвъд* | **5.46:1** EN / 5.24:1 BG |
| Settled hero: eyebrow / heading / subtitle / actions | 10.75 / 4.72 / 10.39 / 6.15 | 8.44 / 5.24 (BG) / 12.73 / 6.15 |
| Added hero scroll | 765 px (85 vh) | 506 px (60 vh) |
| Estimated homepage length | **9.4 screens** (8,503 px; revision 1: 8.6) | **8.5 screens** (7,133 px at 844; revision 1: 7.9) |

The compass is decorative (`aria-hidden`), so WCAG 1.4.11's 3:1 does not formally apply. On mobile the median line pixel is still below 3:1 over the bright sand; the strokes read clearly in the frames, but a deeper halo is available if the owner wants more margin. Settled hero contrast equals revision 1's (the gold accent is the thin margin, as before).

**Mobile image softness.** At p = 0 the 640 px portrait source is drawn 521 px wide (1.26 crop × 1.06 opening scale). That is 1.23 source px per CSS px, but only 0.62 per device pixel at 2× and 0.41 at 3×, so the opening is visibly soft on phones. This is revision 1's known risk plus 6% at the start. A taller, higher-resolution mobile crop is a media task.

**Limitation:** motion smoothness cannot be proven from static frames or scroll samples. No video was recorded; nothing was tested on a physical device or in Safari/Firefox, which see the static complete state.

### Visual acceptance criteria (new)

| # | Criterion | Prototype |
|---|---|---|
| A18 | **The panorama is visible from the first frame**; no navy-only or loading-screen frame. | Yes: luminance spread 0.106 (1440), 0.072 (390); photograph at full opacity in every sample |
| A19 | **Exactly one compass is perceived during the handoff**: both visible only at identical bounds, never none. | Yes: 75 samples per width/language, offset ≤ 1 px, max opacity ≥ 0.95 |
| A20 | **All four destinations readable and operable**: ≥ 4.5:1, ≥ 44 px, keyboard, visible focus, no hover dependency, existing Discover URLs. | Yes |
| A21 | **The hero content appears before the handoff feels complete**: heading from p = 0.30, actions done by 0.84, mark from 0.86. | Yes |
| A22 | **The transition reads as one scene in a scroll recording.** | Not provable here: sampled frames only; needs a recording or a person |
| A23 | **The completed hero works without animation** (reduced motion, unsupported browsers, initialization failure), with the destinations as static links. | Yes |

### Decisions for the owner

1. **Approve the compass opening** (D01–D06, M01–M06), or name frames to change.
2. **Orientation at docking:** the compass turns 45° with its needle so the docked glyph matches the header's north-east Lucide glyph (proposed). The alternative keeps the needle pointing up and accepts a 45° change inside the crossfade.
3. **Mobile handoff:** full docking on its own path (proposed), or the simpler fade-out while the header mark fades in.
4. **Proposed copy:** the assistive description above (BG/EN), new text that needs approval.

---

## 0. Revision 1: what changed and why

The verdict on 81782e9:
- **Keep:** the hero, the rhythm pause and the evening finale.
- **Coast scene:** still read as a map on the left and a rectangular information column on the right.
- **Dusk and the Nessebar pause:** weak.
- **Mobile:** too repetitive.

Point by point:

### Reviewer request 1: the coast scene as the centre of the page (D5–D8, timing diagram)

| Request | Done |
|---|---|
| Larger, dominant map, less empty cream | The map is now the **ground of the whole stage**: 855 × 691 px at 1440 × 900 (was 472 × 381). Its land bleeds off the top and left edges, and the sea is the light field itself. The title sits on the land like a chart's cartouche; the compass and intro form a legend at the bottom-left. Geography unchanged (verified). |
| A freer photographic silhouette, one approach for all four areas | One silhouette for every area. It bleeds off the top and right edges. Its left edge is a **shoreline curve** that overlaps the map's eastern edge, ending just east of Elenite so all four places stay visible. Its lower edge **dissolves into the light field**, so there is no hard horizontal edge. |
| The name connects photograph and field | The 95 px name **straddles the dissolving lower edge**: its upper half is over the photograph, its lower half on the field (ERA principle: giant type crossing image and field). Contrast is measured separately over both surfaces. |
| Description, facts and action as one group | One left-aligned group directly under the name: paragraph, facts row, then the action. There is no separate right-hand column. |
| One progress | Unchanged principle. Route, photograph wipe (now inside the silhouette), name, group, map point, compass and light all derive from `k`. The diagram is updated with the name timing (out 0–35%, in 35–80%) and the group switch at 50%. |
| Elenite | Only its sourced text and action; no fact row. |
| Settled state of every area | D6 (Sunny Beach) and D8a–c (Nessebar, Sveti Vlas, Elenite) show the final composition of each area. D7 remains the hand-over. |
| No decorative indices | *01 / 04 … 04 / 04* removed from desktop and mobile (verified: none in either page). |

### Reviewer request 2: dusk and the Nessebar pause (D8c, D9, M7, M8)

| Request | Done |
|---|---|
| A deliberate dusk instead of grey-sage | **Dusk:** a muted twilight blue, mixed only from existing tokens: 88% (white 45% + sea-mist 55%) + 12% (navy-800 55% + terracotta 45%). **Late dusk (twilight)** for the pause: navy-800 62% + 38% (sea-mist 60% + terracotta 40%). Both are scene-scoped variables made of token mixes; no new palette colour. The tokens contain no violet hue, so "twilight blue" is the honest result. |
| Purposeful transition to navy, no band | Elenite's dusk → twilight within the first 150 px of the pause → navy over its last 150 px → the night photograph. All three stay in one blue family. The verifier checks the story→night boundary rows at both widths: brightest row luminance 0.039 (1440) and 0.032 (390), so no light band. |
| Larger peninsula connected to the headline | One continuous run of the bay coastline (verbatim `BayMap` pieces): the mainland shore, the causeway and the Nessebar peninsula, scaled up so the **peninsula outline encloses the two-line headline**. The causeway and shore run out to the left edge, so the name sits on its own peninsula. |
| Text ≥ 4.5:1 on rendered pixels | Pause text on twilight is at least 7.22:1 on mobile (M8); the lowest value anywhere in desktop frame D9 is 5.18:1. |
| Cream strip in M8 | **Diagnosis: a frame artefact, not a prototype bug.** The old M8 artboard contained only the story section; the story is shorter than the artboard, so the artboard's cream background showed below it. In `home.html` the story is followed directly by the navy night section. **Fix:** M8 now includes the following section, and the verifier checks the real boundary in `home.html` at both widths (see above). |

### Reviewer request 3: mobile (M1–M9)

| Request | Done |
|---|---|
| No tall strip, mini-map and numeral before every chapter | Removed. After the single overview map, every chapter starts with its own photograph. |
| Compact place marker next to the name | A small **route glyph** (a dashed tail ending in a gold stop, `aria-hidden`) before each name. It repeats the map's stop mark and dashed route, telling the reader "this is a stop on the route above" without numbers. |
| Settled text ≥ 4.5:1; the Nessebar frame looked faded | The old M5 showed Nessebar mid-entrance (body at 70% opacity). M5 now shows the settled chapter; its lowest text contrast is 8.27:1. The lowest across all mobile frames is 5.17:1 (M7). |
| Hero: less sky, shade only behind the text in the lower half | The portrait photograph is anchored to its lower edge and enlarged 1.26× so the city, beach curve and sea fill the frame. The shade now ends at 58% of the height (was 70%), behind a more compact text block. Lowest hero text 5.24:1. |
| Keep the rhythm icons | Kept (verbatim `CoastMark` SVG). |

### Owner changes

| Change | Done |
|---|---|
| No decorative indices; no numerals replacing the rhythm icons | Done everywhere; verified. |
| Keep the current rhythm icons | The four existing icons, unchanged, at the existing gold-700 / 55% → 100% treatment. |
| Drop the duplicate rhythm label under the photograph | Done (desktop and mobile). |
| Hero opening ≈ 850 ms on desktop too (D1, motion table) | 850 ms on every width (was 1,200 ms on desktop). It also starts from a **wide horizon band** (about 26% of the height) instead of a thin strip, so the first frame already shows the coast rather than a navy screen. |

### What could not be verified

- Real motion and smoothness: still frames and scroll samples only, no video.
- Physical phones and tablets, and Safari and Firefox. Those browsers see the static fallback in `home.html`; the photo silhouette falls back to a polygon where `shape()` is unsupported.
- Screen-reader output, 200% zoom, reading pace with a person, touch targets inside the prototype, and performance.

---

## 1. Current state and content inventory

Captured from the production preview (`npm run build` + `vite preview`, Chrome 154, 2026-10-04) with [tools/capture-current.mjs](storyboard/tools/capture-current.mjs): eight evenly spaced frames per width, top to bottom. Desktop page 6,687 px (7.4 screens), mobile 6,497 px (7.7 screens).

### Critique

- **Stacked containers.** After the hero, every photograph is a boxed rectangle inside the same text column: the rhythm photo, the four coast panels and the night photo. The coast scene is three boxes side by side: title block, navy map box, photo-and-text panel. On mobile it becomes four bordered cards. Nothing touches the page edge except the hero.
- **Flat scale.** Every section heading is 4.6 rem and every photo about half the content width; after the 136 px hero title there is no step up or down.
- **No real pause.** The Nessebar story reads as a leftover: at 1440 it is a short text block in an empty gradient band.
- **Local, unrelated motion.** The hero opening, the rhythm crossfade, the coast route and the heading rise each have their own timing, and none hands over to the next.
- **The mobile hero hides its photograph** under an almost full navy shade.
- **The light cycle is confined to the coast scene.**

### Inventory: every homepage section and where it goes

| # | Current section (component) | Content, photographs, links | In the proposal |
|---|---|---|---|
| – | Header (`Nav`) | Brand, Discover, Plan, BG/EN, mobile menu | **Unchanged.** Solid navy band. |
| 1 | Hero (`CoastHero`) | Eyebrow, H1 *Sunny Beach. / And beyond.*, body, *Discover the coast* → `/discover`, *Plan a day* → `/plan`; `hero-desktop-*`, `hero-mobile-640` | **01 First light.** Same content. 850 ms opening from a wide band; shade only behind the text; mobile crop with less sky. |
| 2 | Rhythm choice (`RhythmPicker`) | Eyebrow, H2, intro, four choices with icons and body lines, per-rhythm photo, *See places*, *See the plan* | **02 The first pause.** Same content, icons and links. The photo bleeds to the right edge. The duplicate active label under the photo is dropped, because the selected choice names it. |
| 3 | Coast scene (`CoastRoute` + `BayMap`) | Eyebrow, H2, intro; bay map with four points, labels and compass; per area a photo, name, chapter text, up to three sourced facts and *Explore …* | **03 The main scene.** Same content, geometry and links. The map is the ground; the photograph is one silhouette; the name crosses image and field; one progress (§5). No indices. |
| 4 | Nessebar story (`PlaceStory`) | Eyebrow, H2 *Nessebar, on foot.*, body, *Find Nessebar places*; no photo | **04 The pause.** Kept, at late dusk, with the peninsula outline enclosing the headline. |
| 5 | Evening teaser (`PlanTeaser`) | Eyebrow, H2 *Stay for the evening.*, intro, *Plan your day*; `coast-night` | **05 Night and the final call to action.** Full-bleed night photograph, copy on the right over the sea. |
| – | Footer | Sign-off, brand, coast line, © | **Unchanged.** |
| – | Back-to-top button | Icon button | Unchanged (not drawn). |

No section is removed or merged. No copy, fact, photograph, credit, alt text or URL is added, removed or changed. The verifier checks the 52 copy keys, all area chapters and facts, the BayMap geometry, the peninsula drawing and the rhythm icons against `src/`.

---

## 2. References

Reference mappings are in [PLAN.md §2](PLAN.md) and [VISION.md §2](VISION.md). **Recorded observations (2026-10-04):** Son Daven and ERA Residence were inspected live in headless Chrome 154 at 1440 × 900. The study captured opening frames at 0.8–9 s, 22 scroll steps of 450 px and six frames 80–1,600 ms after one scroll step. Those frames were kept in a temporary folder, not in the repository. **In this revision (2026-10-05) no reference was inspected live again;** the stored study frames were re-examined and the recorded observations below were applied. *Isla Celeste* (the E18 coast-scene reference) is a concept video with no URL and could not be inspected. No code, assets, wording, branding or exact compositions are copied. Statements about motion come from comparing sampled frames, not from watching playback.

### Son Daven

1. **One photograph becomes the next field's window**: a full-bleed photo shrinks to an inset inside a sand field. → *Revision 1:* the scene overture grows the first photograph from a window into its final silhouette (D5); the silhouette itself is a window in the bay rather than a panel.
2. **Two colours in large areas; a text-only chapter as a pause.** → *Revision 1:* the Nessebar pause keeps one field and one line, now at late dusk (D9, M8).
3. **Local geography as line art at section scale.** → *Revision 1:* the map becomes the stage's ground, about 3.3× the area of the previous map, with land bleeding off the edges (D5–D8).

### ERA Residence

1. **The hero photograph outlasts its text; the next colour comes from the photograph.** → hero → rhythm hand-over (D3). *Revision 1:* the dusk blue is drawn toward the dusk photograph's sea and sky tones (token mixes only).
2. **Giant type crossing the boundary between image and field** (*NEW GOLDEN MILE*). → *Revision 1:* the area name straddles the photograph's dissolving lower edge (D6–D8, M5–M7).
3. **The location as one continuous coastline line with dots.** → *Revision 1:* the Nessebar pause uses one continuous run of the bay coastline (shore, causeway, peninsula) as its only graphic (D9).

### Isla Celeste (documented only)

- A map with a dotted route and numbered moments (VISION §2.10). → The route is kept; numbered moments are **not** adopted (owner: no decorative indices). Mobile marks each place with a route glyph instead.

---

## 3. The proposal in one paragraph

The homepage is **one day on the coast**. A full-bleed morning photograph opens from a wide horizon band and gives way to a calm cream page where you choose a rhythm. The main scene then pins, and the bay itself becomes the stage:
- land bleeds off the edges, and the sea is the light field;
- one photograph, shaped like a stretch of shore, sits over the map's eastern edge and dissolves into the field;
- each area's name crosses that edge, with its words, facts and action gathered beneath.

As you scroll, the route draws from area to area, each photograph wipes in inside the same silhouette, names rise, and the light warms from noon to sunset, then cools to a twilight blue. Below the scene the light keeps falling. The approved type-only Nessebar pause presents its headline, existing paragraph and link without a drawing. The night photograph and one gold button close the day.

---

## 4. Storyboard, top to bottom

Lengths are measured from `home.html` in viewport heights (vh); the 68 px header adds 0.08 vh. Totals: **8.6 screens at 1440 × 900** and **7.9 screens at 390 × 844** (was 8.2; the mobile chapters are shorter without their strips). Contrast figures are the lowest measured values ([verification-revision.json](storyboard/verification-revision.json)).

### 01 Hero: first light

| | |
|---|---|
| Job | Where am I: the coast, its name, two ways forward. |
| Length | 0.92 vh desktop and mobile. |
| 1440 | Full-bleed photograph. Text column on the left; navy shade 90% → 88% to 44% width, 68% at 59%, gone by 75%; a 112 px dissolve into cream at the bottom. |
| 390 | Portrait source anchored to its lower edge and enlarged 1.26×: city, beach curve and sea fill the frame and the sky is reduced. The shade sits only behind the compact text block (96% → 90% to 42% height, gone by 58%). Two full-width 48 px buttons. |
| Scale | H1 136 px desktop, 55 px mobile; smallest 12 px. |
| Light | Morning. Lowest text contrast on the photograph: the gold accent *beyond* 4.73:1 (EN) and *отвъд* 4.85:1 (BG) on desktop; 5.24:1 on mobile. |
| Enters | **850 ms on every width**: the photograph opens from a wide horizon band (about 26% of the height, reveal curve) while settling from 1.06 to 1; the title lines rise, then the body and buttons. *Revision 2 proposes replacing this timed opening with the scroll-linked compass opening (§0a); the settled hero is unchanged.* |
| Hands over | Desktop: the title leaves before the photograph; the sand edge becomes the cream field. Mobile: a crisp edge with a 1 px gold horizon line. |

### 02 Rhythm: the first pause

| | |
|---|---|
| Job | What kind of day do I want? |
| Length | 0.92 vh desktop, 1.09 vh mobile. |
| 1440 | Cream field. Text column 44%: eyebrow, H2, intro, four choices with the **existing icons**, two links. Photograph 56% × 600 px, bleeding to the right edge. No label under the photograph. |
| 390 | Heading, photograph edge to edge, choices with icons, links. |
| Scale | Step down from the hero: 136 → 74 px heading (1.84×). |
| Light | Morning cream; lowest text contrast 6.26:1. |
| Interaction | Choosing crossfades only the photograph (420 ms) and moves the gold rule (180 ms); keyboard behaviour unchanged. |

### 03 Coast scene: four directions, one coast

| | |
|---|---|
| Job | Which stretch of coast suits me? The four areas in story order, with sourced facts and a Discover link. |
| Length | Desktop 4.62 vh: a 0.92 vh stage pinned for 3.7 vh of native scrolling. Mobile 3.74 vh in normal flow. |
| 1440 | **The map is the ground.** Map 59% of the width (855 × 691 px), anchored top-left so its land bleeds off the top and left. The title *Four directions. One coast.* sits on the land (one line, 39 px); the compass and intro form the legend at the bottom-left. **The photograph** starts at 82% of the map's width (x ≈ 701 px) and runs to the right edge, 60% of the stage height (499 px at 900, at most 560). It bleeds off the top and right, has a shoreline-curved left edge over the map's eastern edge, and its lower 48% dissolves into the field. **The name** (95 px) straddles the dissolved edge. **One group** sits under it: the paragraph, the facts row and the action, left-aligned to the name and at most 540 px wide. |
| 390 | One overview map, wider than the screen so the land bleeds off the left, with the whole route drawn once; legend with compass. Then four chapters, each: a full-width 4:3 photograph dissolving into the field → route glyph + name (51 px) overlapping that edge → paragraph, facts in two columns, action. No strip, mini-map or numeral. |
| Scale | Names at 95 px against the 39 px scene title (2.4×). |
| Pause | Each area held for 60% of its step; hand-overs take 40%. |
| Light | Noon cream-100 → afternoon (cream-100 + 18% gold-500) → sunset (cream-100 + 26% terracotta) → **dusk (twilight blue, see §0)**. The map's region labels and the eyebrow are navy-950. Lowest text contrast 4.63:1 (the title's full stop over relief lines at dusk). Names measured separately: at least **6.12:1 over the photograph** and **6.38:1 over the field**. During the hand-overs, 18 samples of the visible name glyphs measure at least 6.84:1. |
| Enters | Desktop overture: the stage pins; the first photograph grows from a rounded window into its silhouette. Mobile: each chapter enters once (700 ms): the photo opens from the bottom and the name rises. |
| Hands over | After Elenite is held at dusk the stage unpins, and the dusk field continues into the pause. |
| Continuous | The map, the light field, the gold route, the compass. |

### 04 Nessebar: the pause at late dusk

| | |
|---|---|
| Job | Slow down: what the place feels like on foot. |
| Length | 0.90 vh desktop, 0.91 vh mobile. |
| 1440 | Approved type-only composition: eyebrow and dominant two-line headline left; existing paragraph and link right. Dusk → twilight within 150 px, twilight → navy over the last 150 px, then evening. No drawing. |
| 390 | Eyebrow, headline, existing paragraph and link stacked, then the transition into evening. No drawing. |
| Scale | A typographic pause with no photograph or contour, after the most image-heavy scene. Headline dominant within this interlude, not necessarily the largest on the page. |
| Light | Twilight; cream text, lowest 7.22:1 (M8). |
| Enters | Existing type-only presentation; no outline animation or new motion required. |
| Hands over | Navy meets the night photograph's dark sky; no light band (checked at both widths). |
| Continuous | The dusk field hands over to evening; the link retains its intended underline. |

### 05 Evening and the final call to action

| | |
|---|---|
| Job | Keep the evening in mind; go to the plan. |
| Length | 0.92 vh desktop, 0.85 vh mobile; footer 0.22 / 0.27 vh. |
| 1440 | Second full-bleed photograph. Copy on the **right** over the dark sea, shade from the right edge: eyebrow, H2 95 px with gold *evening*, a 72 px gold horizon line, intro, gold *Plan your day*. The lit city stays visible on the left. |
| 390 | The night photograph opens out of the navy; text and a full-width gold button follow on navy. |
| Light | Night. Eyebrow on the photograph: 4.93:1 (EN), 4.84:1 (BG); lowest mobile text 6.15:1. |
| Hands over | Navy continues into the unchanged footer. |

---

## 5. CoastRoute as the main scene

**Why it now reads as one composition.**
- The map is not an object on the page; it is the page. Land meets the stage edges, and the sea is the same light field everything else sits on.
- The photograph is a shaped window set into that bay, overlapping the map's eastern edge, with its lower edge dissolving into the sea colour.
- The name crosses from photograph to field, and the words, facts and action hang from the name as one group.
- Nothing swaps: every change between two areas is one movement driven by one value.

**One progress.** Scroll position over the pinned track gives `k` from −1 to 3.6 (linear, native scroll):

- `k ∈ [−1, 0]`, **overture:** the photograph grows from a rounded window (inset 18/16/30/30%, 18 px corners) into its silhouette; *Sunny Beach* rises from `k ≈ −0.26`.
- Area `i` is **held** for `k ∈ [i, i + 0.6]`.
- The **hand-over** to area `i + 1` runs over `k ∈ [i + 0.6, i + 1]`, with local progress `r` from 0 to 1:
  - **route:** the dashed segment draws with `r`;
  - **photograph:** the next photo wipes in from the map side, inside the same silhouette, settling from 1.06 to 1;
  - **name:** the outgoing name leaves its mask for `r` 0 → 0.35; the incoming one rises for `r` 0.35 → 0.8;
  - **group:** the outgoing group is out by `r = 0.5`; the incoming group fades in for `r` 0.5 → 0.7;
  - **map point:** on the same curve as the group;
  - **light:** mixes with `r`;
  - **compass:** −30° → +30° across the whole scene.

**Silhouette, specified.** Bleeds off the top and right. The left edge is a cubic curve from 17% of the photo width at the top to 0% at the bottom, nearly vertical above Elenite's latitude, keeping Elenite's point and label clear. The lower 48% dissolves into the current light colour (0% → 62% → 90% → 100%). It is identical for all four areas; only the photograph changes inside it. Implementation can use CSS `shape()` with a polygon fallback, as in the prototype.

**Implementation guidance (later stage).**
- `k` comes from the existing `scrollFrame`/`stickyProgress` reader and is written to one CSS custom property; everything above is a CSS function of it.
- Only `transform`, `opacity`, `clip-path`, `stroke-dashoffset` and the field colour change.
- React state changes only at text midpoints; inactive groups stay `inert`.
- Map points remain buttons that jump to a hold, with arrow keys as before.
- The compass moves from the map's corner to the legend (presentation only).

**Mobile.** No pin, no scrubbing. One overview map, then four chapters with one 700 ms entrance each. A small `aria-hidden` route glyph marks each name as a stop on the route. **Tablet (768–1023 px):** the mobile composition with a wider measure (specified, not drawn).

**Reduced motion.** Desktop shows five static stages: the overture end and the four settled areas. Mobile chapters are fully revealed. Light changes are hard steps.

**BayMap geography is preserved:** the coastline, sand, marina, relief, depth lines, route segments, local frame (`viewBox 60 0 792 640`) and the four anchors are verbatim. The map is larger, and its eastern frame edge sits under the photograph; no coastline was extended or redrawn.

---

## 6. Motion language

| | |
|---|---|
| Curves | **ease-out** `cubic-bezier(.22, 1, .36, 1)` for anything that enters or settles. **reveal** `cubic-bezier(.76, 0, .24, 1)` only for clip/mask openings of photographs. **linear** for every scroll-linked value. |
| Durations | 180 ms micro · 420 ms base (crossfades, text swaps) · 700 ms reveal (photo and heading entrances) · **850 ms hero opening on every width**. Stagger 90 ms. No sequence longer than 1 s. |
| One reveal pattern | **“Rise from the horizon”:** heading lines rise from a mask (105% → 0, 700 ms); copy fades and rises 12 px (420 ms, +120 ms); photographs open from their lower edge (700 ms, reveal curve) while settling from 1.06 to 1. Once, at 85% of the viewport. Content stays visible if JavaScript fails. |
| Maximum parallax | 5% of the image's own height, hero and evening photographs, desktop only. |
| Never moves | Header, body text after its reveal, buttons and links, the map's coastline/places/labels (only route, active point and compass change), facts, footer. No horizontal page movement, snapping, smooth-scroll library or scroll hijacking. |
| One main movement per screen | Hero: opening. Rhythm: none until a choice. Scene: the hand-over. Pause: none. Evening: none beyond its reveal. |
| Reduced motion | Final states immediately; no pin, parallax or entrances; light changes are hard steps. |

GSAP, ScrollTrigger and Lenis are not needed; the existing native-scroll reader and WAAPI suffice.

---

## 7. Visual acceptance criteria

Updated for revision 1. Changed criteria: **A3**, **A5** and **A9**. New criteria: **A13–A17**. Revision 2 adds **A18–A23** for the compass opening (§0a).

| # | Criterion | Prototype (revision 1) |
|---|---|---|
| A1 | At least two full-bleed photographic moments on desktop (hero, evening), plus the scene photograph bleeding off two edges; on mobile a full-bleed hero and edge-to-edge chapter photographs. | Yes |
| A2 | At most one card grid. | Zero |
| A3 | Deliberate scale jumps: hero H1 ≥ 1.8× rhythm H2, and area names ≥ 1.8× the scene title. *(Changed: the old “story H2 ≥ 1.4× rhythm H2” is dropped, because the headline now sits inside the peninsula drawing at 92 px; the pause is carried by the drawing, not by size.)* | 136/74 = 1.84; 95/39 = 2.44 |
| A4 | Every section boundary has a defined hand-over. | 5/5 |
| A5 | Text contrast ≥ 4.5:1 everywhere, BG and EN, on rendered pixels. | 733 text lines, minimum 4.63:1 |
| A6 | Text ≥ 12 px; touch targets ≥ 44 px. | 12 px minimum measured; targets to be re-measured in implementation |
| A7 | One progress value drives route, photo, name, group, map point, compass and light; no setState per frame. | Verified monotonic −1 → 3.6, pinned at 68 px |
| A8 | Pauses: each area held ≥ 60% of its step; one section without photograph or motion. | Yes |
| A9 | One story in a 60-second scroll at a steady pace. | 8.6 screens desktop, 7.9 mobile; pace not tested with a person |
| A10 | Mobile is its own composition; photo visible on the first screen. | Yes |
| A11 | The light only progresses morning → night (and back when scrolling up). | Yes |
| A12 | BayMap geometry identical to the code. | Verified |
| A13 | **No decorative indices** anywhere; rhythm choices keep the existing icons. | Verified (0 indices; 4 icons) |
| A14 | **Area names readable over both surfaces** they cross, settled and during every hand-over. | Photograph ≥ 6.12:1, field ≥ 6.38:1; 18 hand-over samples ≥ 6.84:1 |
| A15 | **Dusk colours only from token mixes**; dusk → twilight → night without a band of another colour. | Token mixes only; boundary row luminance ≤ 0.039 |
| A16 | **One photographic silhouette** for all four areas, with no hard horizontal edge above the text. | Yes (D6, D8a–c) |
| A17 | **Mobile chapters** start with their photograph; no strips, mini-maps or numerals. | Yes (M5–M7) |

---

## 8. Fixed constraints for implementation

- **Content:** all BG/EN copy, sourced facts, alt text, labels and credits unchanged; nothing invented.
- **URLs and behaviour:** links, `?rhythm=`, Discover parameters, contextual back links, focus return and scroll restoration unchanged.
- **Photographs:** the same seven homepage photographs in the same roles; publication-rights blockers in `docs/media-credits.md` still apply.
- **Header:** solid navy band. **Scroll:** native; sticky pinning only for the desktop scene.
- **Accessibility:** ≥ 4.5:1 for all text measured on photographs, text ≥ 12 px, targets ≥ 44 px, visible focus, keyboard access, complete static content under reduced motion, inactive scene text `inert`.
- **Performance:** LCP ≤ 2.5 s on mobile (hero `fetchpriority="high"`; the opening never delays it), CLS ≤ 0.1, ≤ 600 KB of images on first load, no new dependency.
- **BayMap geography:** coastline, relative positions, frame and route fixed.
- **Process:** one stage at a time; build, lint and diff checks before every report.
- **Mandatory implementation gate:** zero horizontal overflow at every supported width. The reported 390/768 px blockers are resolved by the 2026-10-05 strict live-page matrix (see §0c); retain this gate in the future application implementation. This does not approve the storyboard.

### Risks

1. **Photo resolution.** The scene photograph is now at most 560 px high, which the 607–900 px sources fill at 1×. The **mobile hero is enlarged 1.26×** from its 640 px source to reduce the sky, so it is slightly soft even at 1× and more so on 2–3× screens. A taller mobile crop source would fix this; that is a media task.
2. **Thin contrast margins on photographs and dusk relief:** 4.63–4.93:1 for the scene title's full stop at dusk, the hero's gold accent and the evening eyebrow. These must be re-measured at 1280/1440/1920/390 px in implementation.
3. **`shape()` support.** The curved silhouette uses CSS `shape()` (Chrome/Edge 135+, Safari 18.4+). Elsewhere a seven-point polygon approximates it. Implementation should keep the fallback or use an inline SVG clip.
4. **Wide or short windows:** the map scales to the stage height and width, but very wide windows leave more field on the right; check at 1920 × 1080 and 1280 × 720.
5. **Scroll pace:** 3.7 vh of pinned scrolling for four areas is a starting value.
6. **Prototype browser support:** scroll-driven animation runs in Chrome and Edge; others see the static fallback. This does not affect the implementation.

### What to cut first

1. The overture's growing window.
2. The photograph wipe (crossfade at the same progress instead).
3. The light mixing (hard steps at the midpoint).
The Nessebar pause already has no drawing, under the owner's 2026-10-05 decision; no further drawing removal or replacement is pending.

The map as ground, the single silhouette, the name crossing its edge, one shared progress and the dusk sequence are the core.

---

## 9. Decisions for the owner

1. **Approve revision 1** (D1–D10 with D8a–c, M1–M9), or name frames to change.
2. **Photograph silhouette:** the shoreline-curved, dissolving shape (proposed), or a simpler straight-edged bleed with the same dissolve.
3. **Mobile route glyph:** keep the small stop glyph before each name (proposed), or names alone.
4. **Dusk tone:** the twilight blue (proposed). A warmer violet is not possible from the current tokens without adding a colour.
5. **Optional, not prototyped:** a time label in the scene (*09:00 → 23:00*); it would need new BG/EN copy.

---

## 10. Prototype files and how they were checked

| File | Purpose |
|---|---|
| `storyboard/index.html`, `storyboard/viewer.css` | Viewer: before/after, contact sheets, composition states (EN/BG), diagrams, motion table, scroll windows. |
| `storyboard/home.html` | Complete proposed page, responsive; the desktop scene scrubs with CSS scroll-driven animation. |
| `storyboard/storyboard.css` | All compositions (container queries). Colour values mirror `src/styles/tokens.css`; dusk and twilight are scene-scoped mixes of those tokens. |
| `storyboard/tools/build.mjs` | Generates both pages from verbatim copy, facts, map geometry and rhythm icons (no application import). |
| `storyboard/tools/capture-current.mjs` | Current-state contact sheets (unchanged since 81782e9). |
| `storyboard/tools/render-frames.mjs` | Renders every artboard at 1:1 into sheets (`SHEET_PREFIX`, default `revision`; earlier sheets are never overwritten). |
| `storyboard/tools/before-after.mjs` | Composes the before/after sheets from frames rendered at 81782e9 and at this revision. |
| `storyboard/tools/verify.mjs` → `storyboard/verification-revision.json` | All checks below. `verification.json` is the unchanged 81782e9 report. |

**Results (Chrome 154, 2026-10-05): 22/22 checks pass.**
- **Verbatim sources:** 52 copy keys, area chapters and facts, BayMap geometry, the peninsula pieces and the four rhythm icons match `src/`.
- **Static pages:** no scripts or inline handlers in either page, and all local file references exist.
- **No decorative indices:** none in either page; the four rhythm icons are present.
- **Contrast and size:** 733 text lines across 21 artboards in EN and BG, minimum 4.63:1; smallest rendered text 12 px.
- **Area names on both surfaces:** measured separately; at least 6.12:1 over the photograph and 6.38:1 over the field.
- **Names during hand-overs:** 18 samples across all three, at least 6.84:1.
- **Pause → night:** no light band at 1440 or 390.
- **`home.html`:** no horizontal overflow at either width. At 1440 the scene's progress runs −1 → 3.6 with the stage pinned at 68 px, and reduced motion shows five static stages. At 390 there is no pin, four chapters and the portrait hero.

**How the before/after sheets were made:** every artboard of the unchanged 81782e9 viewer was rendered to PNG before any edit. The revised artboards were rendered after the edits, and the pairs were composed with `before-after.mjs`.

**Not checked:** real motion and smoothness, physical devices, Safari and Firefox, screen-reader output, 200% zoom, reading pace with a person, touch-target sizes in the prototype, performance. The prototype's links are not wired.

### Revision 2 files and checks

All earlier files are unchanged except `tools/verify.mjs`. Revision 2 adds:

| File | Purpose |
|---|---|
| `storyboard/index-r2.html`, `storyboard/viewer-r2.css` | Revision-2 viewer: comparison, D01–D06 / M01–M06 (EN/BG), live handoff frames, motion and ownership diagram, scroll windows. |
| `storyboard/home-r2.html` | The complete revision-2 page: the compass scene, then revision 1 verbatim from the rhythm section on. |
| `storyboard/storyboard-r2.css` | The compass scene, loaded after the unchanged `storyboard.css`. |
| `storyboard/tools/build-r2.mjs` | Generates both pages. It imports revision 1's copy and map data and copies revision 1's generated page after the hero. It never writes revision-1 files. |
| `storyboard/tools/render-r2.mjs` | Contact sheets, revision 1 → 2 comparison, live handoff frames and the motion diagram (new filenames only). |
| `storyboard/tools/verify-r2.mjs` → `storyboard/verification-revision-2-compass.json` | Compass checks and the measurements above. |
| `storyboard/verification-revision-2.json` | The existing verifier run on the revision-2 pages. |

`tools/verify.mjs` changed only where necessary for this revision:
- The pages and the report path can be set with `SB_INDEX`, `SB_HOME` and `SB_REPORT`; the defaults are unchanged.
- Root-relative hrefs count as application routes, not missing files.
- The area-name surface check reports *not applicable* for an index without area-name artboards.

Revision 1 still verifies with the defaults: 22/22, 733 text lines, minimum 4.63:1 (report written outside the repository so `verification-revision.json` stays as committed).

**Results (Chrome 154, 2026-10-05).**

**Existing verifier on revision 2: 22/22.**
- Verbatim copy: 52 keys.
- Chapters and facts.
- BayMap geography unchanged.
- No scripts.
- No indices.
- 256 text lines, minimum 4.73:1.
- Smallest text 12 px.
- No overflow at either width.
- Coast scene progress −1 → 3.6 pinned at 68 px.
- Names through the hand-overs ≥ 6.84:1.
- Pause → night without a band.
- Reduced-motion stages and mobile chapters.

**Compass verifier: 101/101.**
- Destinations reuse the Discover detail state.
- Dial placement is correct.
- The header-mark geometry is verbatim Lucide.
- No letters or bearings in the compass.
- Revision 1 is copied verbatim and the earlier evidence is unchanged.
- Diagram phases match the CSS.
- For BG/EN at 1440 and 390:
  - first frame photographic;
  - targets ≥ 44 px, inside the screen and non-overlapping;
  - 75 scroll samples with one compass, never none, no crossing of visible hero copy, panorama always visible, no overflow;
  - monotonic progress, pinned;
  - arrival at the mark's bounds before it appears;
  - completed state;
  - heading before docking;
  - labels ≥ 4.5:1;
  - hero text ≥ 4.5:1 through the transition;
  - keyboard order;
  - focus ring and pointing without navigation;
  - blur and hover;
  - the scroll-over-pointing priority;
  - the reduced-motion and initialization-failure static states.

The failure state is simulated by loading a temporary copy of the page whose motion block requires an unsupported feature.

### Revision 3 files

Revision 3 adds only new files. No earlier file changed.

| File | Purpose |
|---|---|
| `storyboard/index-r3.html` | Viewer: desktop D-C1–C6 and D-N1–N2, mobile M-C1–C6 and M-N1–N2 (EN/BG), evidence, scroll windows. It reuses `viewer.css` and `viewer-r2.css`. |
| `storyboard/home-r3.html` | The complete page: revision 3 hero and compass, revision 1 from the rhythm section on, the Nessebar pause rebuilt. |
| `storyboard/storyboard-r3.css` | The opening, compass group, handoff and Nessebar interlude, loaded after the unchanged `storyboard.css`. |
| `storyboard/tools/build-r3.mjs` | Generates both pages; reads revision 1 and imports revision-2 data, never writes them. |
| `storyboard/tools/render-r3.mjs` | The six evidence images (`frames/revision-3-*`). |
| `storyboard/tools/verify-r3.mjs` → `verification-revision-3.json` | Focused checks with pass/fail/blocked status. |
| `storyboard/verification-revision-3-general.json` | `tools/verify.mjs` run with `SB_INDEX=index-r3.html SB_HOME=home-r3.html SB_REPORT=verification-revision-3-general.json`. |

**Revision 3b changes:**
- `build-r3.mjs`: the geographic outline, crop-option and shape-review frames, and viewer captions.
- `storyboard-r3.css`: mobile crop A, the shape-only class and the headline position.
- `render-r3.mjs`: now writes only `frames/revision-3b-*`.
- `verify-r3.mjs`: the general shape tests with a control, the timed entrance and the mobile sea gate; it now writes `verification-revision-3b.json`.

New files:
- the six `frames/revision-3b-*` images;
- `verification-revision-3b.json`;
- `verification-revision-3b-general.json` (from `verify.mjs` with `SB_REPORT=verification-revision-3b-general.json`).

The revision-3 images and reports of `34720ad` are unchanged.
