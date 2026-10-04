# Homepage storyboard: one coastal day

Status: **design proposal awaiting owner approval** (2026-10-04, branch `redesign-phase3`). Nothing in `src/` has changed. Implementation starts only after approval, one stage at a time.

**Open the prototype:** double-click `docs/storyboard/index.html` (Chrome or Edge recommended). It shows the current-state contact sheets, ten desktop and nine mobile composition states with an EN/BG switch, the coast-scene progress diagram, the motion language and two scrollable windows of `docs/storyboard/home.html`, the complete page. In Chrome/Edge the coast scene in `home.html` pins and scrubs with CSS scroll-driven animation; there is no JavaScript in either page. `home.html#bg` shows Bulgarian. For 390 px, open `home.html` with the browser's device toolbar.

Image sheets of the same frames, for reading without a browser:

| | Desktop 1440 | Mobile 390 |
|---|---|---|
| Current homepage | [current-home-1440-en.jpg](storyboard/current/current-home-1440-en.jpg) | [current-home-390-bg.jpg](storyboard/current/current-home-390-bg.jpg) |
| Proposal, EN | [proposal-1440-en.jpg](storyboard/frames/proposal-1440-en.jpg) | [proposal-390-en.jpg](storyboard/frames/proposal-390-en.jpg) |
| Proposal, BG | [proposal-1440-bg.jpg](storyboard/frames/proposal-1440-bg.jpg) | [proposal-390-bg.jpg](storyboard/frames/proposal-390-bg.jpg) |

---

## 1. Current state and content inventory

Captured from the production preview (`npm run build` + `vite preview`, Chrome 154, 2026-10-04) with [tools/capture-current.mjs](storyboard/tools/capture-current.mjs): eight evenly spaced frames per width, top to bottom. Desktop page 6,687 px (7.4 screens), mobile 6,497 px (7.7 screens).

### Critique

- **Stacked containers.** After the hero every photograph is a boxed rectangle inside the same text column: the rhythm photo, the four coast panels, the night photo. The coast scene is three boxes side by side (title block, navy map box, photo-and-text panel). On mobile the coast scene becomes four bordered cards with the same 6 px corners. Nothing touches the page edge except the hero.
- **Flat scale.** Every section heading is 4.6 rem and every photo about half the content width. After the 136 px hero title, nothing is bigger or smaller by design; the eye gets no step up or down.
- **No real pause.** The only quiet section, the Nessebar story, reads as a leftover: at 1440 it is a short text block in an empty gradient band that is left over from the scene above (frame 7). The rhythm section, the scene and the teaser all have the same density.
- **Local, unrelated motion.** The hero opening, the rhythm crossfade, the coast route and the heading rise are each correct but each has its own timing and none hands over to the next. In the coast scene the photo panel swaps on the right while the route draws in a separate box on the left. The map, photo and text change at the same step, but they do not look like one movement.
- **Mobile hero hides its photograph.** At 390 px the navy shade covers almost the whole portrait image; the first impression is a navy screen with a strip of sky (frame 1).
- **Light cycle is confined to the scene.** The scene's four light states bleed slightly into the story, but the page as a whole does not read as morning-to-night.

### Inventory: every homepage section and where it goes

| # | Current section (component) | Content, photographs, links | In the proposal |
|---|---|---|---|
| – | Header (`Nav`) | Brand, Discover, Plan, BG/EN, mobile menu | **Unchanged.** Solid navy band, fixed above everything. |
| 1 | Hero (`CoastHero`) | Eyebrow, H1 *Sunny Beach. / And beyond.*, body, *Discover the coast* → `/discover`, *Plan a day* → `/plan`; `hero-desktop-*`, `hero-mobile-640` | **01 First light.** Same content, same accepted E02 opening. Shade reduced to the text zone; mobile photo visible again. |
| 2 | Rhythm choice (`RhythmPicker`) | Eyebrow *From the first light*, H2, intro, four choices with body lines, per-rhythm photo (`coast-beach`, `coast-nessebar`, `coast-marina`, `coast-night`), *See places* → per-rhythm Discover URL, *See the plan* → `/plan?rhythm=` | **02 The first pause.** Same content and links. Photo bleeds to the right edge; numerals 01–04 replace the small CoastMark icons (the only visual element removed, see §9). The separate active-rhythm label under the photo is dropped because the selected choice already carries it. |
| 3 | Coast scene (`CoastRoute` + `BayMap`) | Eyebrow *Along the shore*, H2 *Four directions. One coast.*, intro; bay map with four points, mountains/sea labels, compass; per area: photo (`coast-day`, `coast-nessebar`, `coast-marina`, `coast-elenite`), name, chapter text, up to three sourced facts, *Explore …* → `/discover?view=areas&area=…` | **03 The main scene.** Same content, map geometry and links. One light field instead of boxes; one progress drives route, photo, name, text, compass and light (§5). |
| 4 | Nessebar story (`PlaceStory`) | Eyebrow *Leave time to wander*, H2 *Nessebar, on foot.*, body, *Find Nessebar places* → `/discover?view=places&area=nessebar`; no photo | **04 The pause.** Kept, not merged: after the busiest scene it is the deliberate rest. Type-only on the dusk field, with the Nessebar peninsula from the same map as one gold line. |
| 5 | Evening teaser (`PlanTeaser`) | Eyebrow *As day becomes evening*, H2 *Stay for the evening.*, intro, *Plan your day* → `/plan`; `coast-night` | **05 Night and the final call to action.** Same content; the night photograph becomes the second full-bleed moment and *Plan your day* becomes the only gold button at the end. |
| – | Footer (`Footer`) | Sign-off *The Black Sea, up close.*, brand, coast line, © | **Unchanged**, continuous with the night section's navy. |
| – | Back-to-top button | Icon button | Unchanged (not drawn in the prototype). |

No section is removed or merged. No copy, fact, photograph, credit, alt text or URL is added, removed or changed. The prototype uses 52 copy keys and all area chapters and facts verbatim; [tools/verify.mjs](storyboard/tools/verify.mjs) checks them against `src/i18n/copy.ts` and `src/data/areaStories.ts`.

---

## 2. References

Reference mappings were resolved in [PLAN.md §2](PLAN.md) and [VISION.md §2](VISION.md). Existing static captures from 2026-09-30 are in `docs/creative-pass/reference-*.png`. For this task, Son Daven and ERA Residence were **inspected live** in headless Chrome 154 at 1440 × 900. The study captured opening frames at 0.8–9 s, 22 scroll steps of 450 px (frames 1.3 s apart) and six frames 80–1,600 ms after a single scroll step. Those study frames stayed in a temporary folder and were not added to the repository. No code, assets, wording or exact compositions are copied.

The **coast-scene reference** in VISION is *Isla Celeste Cruises* (E18, §2.10). It is a concept video with no URL, and the video is not in the repository, so it **could not be inspected**. Below, its line is a documented principle from VISION's description, not an observation.

Frame sequences show positions at sampled moments. Statements about motion below come from comparing those frames; I did not watch the sites play in real time.

### Son Daven (section rhythm, local identity, transitions)

1. **One photograph becomes the next section's window.** Over three 450 px steps, the full-bleed hero photograph shrinks to a framed inset inside a sand-coloured field, and an illustrated landscape grows around it. *Why it works:* the eye follows one object across the boundary, so there is no cut. *For us:* the coast-scene overture grows the first area photograph from a framed window to its full size (D5). The hero/rhythm boundary keeps normal flow, because the owner rejected an overlap there on 2026-10-03.
2. **Two colours in large areas, and a text-only chapter as a pause.** Sand and dark brown alternate as whole sections; the *Prologue* is centred type on an empty field. *Why:* contrast between large calm areas creates rhythm without more elements. *For us:* light fields instead of boxed panels, and the Nessebar story as a type-only pause.
3. **Local geography as line art at section scale.** A map of the surroundings with labelled landmarks fills the section on the dark field, followed by a large *31 min* figure. *Why:* the place's own shape becomes the identity, not decoration. *For us:* the bay map loses its navy box and becomes line art on the light field, at full plate height.

Also observed, and not adopted: a 9-second preloader (an anti-pattern in PLAN §2.2), and smooth-scroll and GSAP libraries (`window.lenis`, `window.gsap` present).

### ERA Residence (photographic scale, coordinated image/text reveals)

1. **The hero photograph outlasts its text.** The title and labels leave within two steps, but the photograph holds the screen for about six steps. A sky-blue arc then rises with text set on its curve; its colour is the photograph's sky. *Why:* the photo gets a quiet moment of its own, and the next colour feels taken from it. *For us:* the hero title fades first, and the hero's sand-coloured edge dissolves into the morning cream of the next section (D3).
2. **Giant type with a small photograph that grows.** *REAL-LIFE LOCATION* spans the width above a small photo, which expands to full bleed over the next steps. Later, *NEW GOLDEN MILE* crosses the boundary between the image and the field. *Why:* image and words grow in the same movement. *For us:* area names at about 95 px sit on the field directly under their photographs and enter through masks at the same progress as the photo wipe (D7).
3. **Location as one continuous coastline line.** The coast is a single thin line with dots and travel times, and a small emblem at the centre. In the six frames after one scroll step the line's curve shifts slightly, which suggests it follows scroll inertia. *Why:* one line is legible at a glance and needs no box. *For us:* the coastline, places and labels never move; only the route, the active point and the compass change.

### Isla Celeste Cruises (coast-scene reference, documented only)

- Per VISION §2.10: an illustrated aerial map with a dotted route and named stops, with numbered moments and round photos beside it; sections slide over each other. *For us:* numbered areas (*01 / 04*), and a route that links them in story order and is described as editorial, not a path. The sliding sections are not adopted, because the owner rejected the overlap.

---

## 3. The proposal in one paragraph

The homepage is **one day on the coast**. A full-bleed morning photograph gives way to a calm cream page where you choose a rhythm. The main scene then pins: a line-art bay and an edge-bleeding photograph share one light field. As you scroll, the route draws from area to area, each photograph wipes in from the map side, names rise and the light warms from noon to sunset to dusk. A quiet dusk page about Nessebar lets you breathe. The night photograph and one gold button close the day. One gold line recurs as the motif: the horizon in the hero opening, the route on the map, the Nessebar outline, and the short horizon under the evening headline.

---

## 4. Storyboard, top to bottom

Lengths are measured from `home.html` in viewport heights (vh). The 68 px header adds 0.08 vh at the top. Totals: **8.5 screens at 1440 × 900** and **8.2 screens at 390 × 844**. Contrast figures are measured by the verifier ([verification.json](storyboard/verification.json)); they are the lowest values for each section.

### 01 Hero: first light

| | |
|---|---|
| Job | Where am I: the coast, its name, and two ways forward. |
| Length | 0.92 vh (desktop and mobile). |
| 1440 | Full-bleed photograph (1672 px source, about 1440 × 832). Text column on the left; navy shade 90% → 88% to 44% width, 68% at 59%, gone by 75%, plus a 112 px dissolve into cream at the bottom. |
| 390 | Portrait source (640 × 900) full screen. Shade rises only from the bottom (97% → 92% to half height, gone by 70%). Sky, city and horizon stay visible in the top half; two full-width buttons. |
| Scale | Largest type on the page: H1 136 px desktop, 55 px mobile. Smallest: 12 px eyebrow. Photo 100% of the viewport. |
| Pause | Before: none (first screen). After: the bottom dissolve and the empty top of the rhythm section, about 0.15 vh of cream. |
| Light | Morning, natural daylight. Lowest measured text contrast on the photograph: 4.73:1 desktop, 5.31:1 mobile (the gold accent *beyond* / *отвъд*). |
| Enters | Accepted E02 opening, unchanged: the horizon band opens (1,200 ms desktop / 850 ms mobile, reveal curve), the photo settles from 1.09 to 1, the two lines rise, then body and buttons. |
| Hands over | Desktop: the photo drifts by at most 5% and the title leaves before the photograph does; the sand edge becomes the cream field. Mobile: crisp edge with a 1 px gold horizon line (replaces the grey navy-to-cream fade). |
| Continuous | Gold horizon (opening band → hairline). |

### 02 Rhythm: the first pause

| | |
|---|---|
| Job | What kind of day do I want? Four choices, each leading to Discover and Plan. |
| Length | 0.92 vh desktop, 1.09 vh mobile. |
| 1440 | Cream field. Text column 44%: eyebrow, H2, intro, four numbered choices, the two links. Photograph 56% wide × 600 px, bleeding to the right edge and centred vertically. |
| 390 | Heading and intro, then the photograph edge to edge (390 × 270), then the choices and links, so a tap's result is visible above the thumb. |
| Scale | Deliberate step down from the hero: 136 → 74 px heading (ratio 1.8), full-bleed → one half-bleed window. Choice names 34 px; smallest 12 px numerals. |
| Pause | This is the first pause: one field colour and no movement until you choose. |
| Light | Morning cream (`--cream-50`). Lowest measured text contrast 6.26:1. The field does not change with the choice. |
| Enters | Reveal pattern (heading lines, then copy, then the photo opening from the bottom), once. |
| Interaction | Choosing crossfades only the photograph (420 ms) and moves the gold rule (180 ms). Existing keyboard behaviour is kept. |
| Hands over | Cream continues into the scene's noon field (`--cream-100`), a one-step warmer tone. |
| Continuous | The cream field; the gold rule becomes the route. |

### 03 Coast scene: four directions, one coast (main scene)

| | |
|---|---|
| Job | Which stretch of coast suits me? The four areas in story order, each with its sourced facts and a Discover link. |
| Length | Desktop 4.62 vh: a 0.92 vh stage pinned for 3.7 vh of native scrolling. Mobile 4.17 vh in normal flow. |
| 1440 | One light field across the full width. Left 40%: eyebrow + *01 / 04* index, H2, intro, line-art bay map (≤ 520 px). Right 60%: the photograph bleeding to the top and right edges, 57% of the stage height (474 px at 900, never above 600 px); under it, the area name at 95 px on the field, then text, facts and the action. See §5. |
| 390 | Overview: heading and the edge-to-edge map with the whole route drawn once. Then four chapters, each with a “where am I” ribbon (*0X / 04* + mini bay), a full-width 4:3 photograph, the name at 53 px on the field, text, facts in two columns and the action. |
| Scale | Second step up: names at 95 px against the 48 px scene title. Photos are edge-bleeding. Smallest 12 px (fact labels, index). |
| Pause | Each area is held for 60% of its scroll step with nothing moving; hand-overs take the other 40%. |
| Light | Noon `--cream-100` → afternoon (cream + 18% gold) → sunset (cream + 26% terracotta) → dusk (cream + 42% sea-mist). Lowest measured text contrast 5.05:1 desktop (the italic *Balkan Mountains* label on sunset), 6.18:1 mobile. The eyebrow is navy-800 here, because gold-700 would fall to about 4.1:1 on sunset. Names sit on the field, never on the photograph. |
| Enters | Desktop: overture. The stage pins while the first photograph grows from a framed window to full size. Mobile: each chapter enters once (700 ms): the photo opens from the bottom, the name rises, and the ribbon's route segment draws. |
| Hands over | After Elenite is held, the stage unpins and the dusk field continues into the story. |
| Continuous | Light field, the gold route, the compass. |

### 04 Nessebar story: the pause

| | |
|---|---|
| Job | Slow down: what the place feels like on foot. Leads to Nessebar places. |
| Length | 0.83 vh desktop, 0.85 vh mobile. |
| 1440 | Dusk field, no photograph. H2 *Nessebar, on foot.* bottom-left at 109 px (the largest type after the hero); body (20 px, 36-character measure) and link in the right column; the Nessebar peninsula and causeway from the bay map, enlarged, as one gold line with a gold point above the body. |
| 390 | Peninsula line at the top, then eyebrow, H2 (58 px), body and link. |
| Scale | A big type moment with no image after the most image-heavy scene. |
| Pause | The whole section is the pause: one field, one line, no motion except its own heading reveal. |
| Light | Dusk; the bottom 120 px (empty of text) falls to navy. Lowest measured text contrast 6.2:1. |
| Enters | Reveal pattern; the gold peninsula line draws once (700 ms). |
| Hands over | Navy at the bottom meets the night photograph's dark sky with no visible seam. |
| Continuous | The map's geometry (zoomed in on one point), the gold line. |

### 05 Evening and the final call to action

| | |
|---|---|
| Job | Keep the evening in mind and go to the plan: the single closing action. |
| Length | 0.92 vh desktop, 0.85 vh mobile; footer 0.22 vh. |
| 1440 | Second full-bleed photograph. The copy sits on the **right**, over the dark sea (mirroring the hero's left column), with a shade from the right edge: eyebrow, H2 95 px with gold *evening*, a 72 px gold horizon line, intro, and the gold *Plan your day* button. The lit city stays visible on the left. |
| 390 | The night photograph (390 × 330) opens out of the navy; text and a full-width gold button follow on navy. |
| Scale | Third and last step up: full-bleed photograph after the type-only pause. |
| Pause | After: the footer sign-off on the same navy. |
| Light | Night. Lowest measured text contrast on this photograph: 4.81:1 desktop (eyebrow), 6.15:1 mobile. |
| Enters | Reveal pattern; desktop photo parallax ≤ 5%. |
| Hands over | Navy continues into the unchanged footer. |
| Continuous | Navy, the gold horizon. |

---

## 5. CoastRoute as the main scene

**Why it stops looking like a changing right-hand block.** The map is no longer a navy box beside a framed panel. Map and photograph share one light field, and the photograph bleeds to the top and right edges of the stage. The name, text and facts belong to the field under the photograph. Most importantly, nothing *swaps*: every change between two areas is one movement driven by one value.

**One progress.** Scroll position over the pinned track gives `k` from −1 to 3.6 (linear, native scroll; no snapping or smooth-scroll library):

- `k ∈ [−1, 0]`, **overture**: the first photograph grows from a framed window (inset 18/30/24/10%, 12 px corners) to its full edge-bleeding size; *Sunny Beach* rises when `k ≥ −0.4`.
- Area `i` is **held** for `k ∈ [i, i + 0.6]`: nothing moves.
- The **hand-over** to area `i + 1` takes `k ∈ [i + 0.6, i + 1]`, with local progress `r` from 0 to 1:
  - **route**: the dashed segment from area `i` to `i + 1` draws with `r` (stroke-dashoffset);
  - **photograph**: the next photo wipes in from the map side (`clip-path` from the left edge) with `r`, while settling from scale 1.06 to 1; the previous photo stays underneath;
  - **name**: the outgoing name leaves its mask for `r` 0 → 0.35, and the incoming one rises for `r` 0.35 → 0.8;
  - **text, facts, index**: the outgoing text fades and rises 10 px out by `r = 0.5`, and the incoming text fades in for `r` 0.5 → 0.7, so the two never overlap;
  - **map point**: the outgoing point's gold fill fades out and the incoming one fades in, on the same curve as the text;
  - **light**: the field colour mixes from the old light state to the new one with `r`;
  - **compass**: the needle turns linearly from −30° to +30° across the whole scene.
- A diagram of these timings is in the viewer (section 5).

**Implementation guidance** (for the later stage, not done now):

- `k` comes from the existing `scrollFrame`/`stickyProgress` reader in `src/motion/` and is written to one CSS custom property on the stage.
- All of the above are CSS functions of that property, as in the prototype. Only `transform`, `opacity`, `clip-path`, `stroke-dashoffset` and a field colour change.
- React state changes only at each text midpoint, which is the existing behaviour; inactive text stays `inert`.
- Map points stay buttons that jump to a hold (existing `select`); arrow keys keep working.
- Mode thresholds are unchanged: pinned only at ≥ 1024 × 600, flow below, and the static layout for reduced motion.

**Mobile.** No pin and no scrubbing. An overview map with the whole route drawn once, then four chapters in normal flow, each with a mini-map ribbon. Each chapter has one 700 ms entrance: the photo opens from the bottom, the name rises and the ribbon segment draws together. Field colour changes with a 72 px gradient between chapters.

**Tablet (768–1023 px).** The mobile composition with a wider measure and facts in three columns (specified, not drawn in the prototype). The existing compact sticky map is retired, because the ribbon makes it unnecessary.

**Reduced motion.** Desktop shows five static stages (overture end and four holds) one under another. Mobile shows chapters fully revealed. The route is fully drawn and light changes are hard steps.

**BayMap geography is preserved.** The prototype uses the exact coastline, sand, marina, relief, depth lines, route segments, local frame (`viewBox 60 0 792 640`) and the four anchors from `BayMap.tsx` and `CoastRoute.tsx`; the verifier checks this. Only the presentation changes: line art on the light field instead of a navy box, and gold-700 route and labels on the field.

---

## 6. Motion language

| | |
|---|---|
| Curves | **ease-out** `cubic-bezier(.22, 1, .36, 1)` (existing `--ease-out`) for anything that enters or settles. **reveal** `cubic-bezier(.76, 0, .24, 1)` (already used by the hero) only for clip/mask openings of photographs. **linear** for every scroll-linked value: the scroll itself is the easing. |
| Durations | 180 ms micro (hover, focus, pressed; `--motion-fast`). 420 ms base (crossfades, text swaps; `--motion-base`). 700 ms reveal (photo and heading entrances; `--motion-reveal`). 850–1,200 ms for the hero opening only. Stagger 90 ms. No sequence longer than 1.2 s. |
| One reveal pattern | **“Rise from the horizon”:** heading lines rise from a mask (105% → 0, 700 ms, ease-out, 90 ms stagger). Supporting copy fades and rises 12 px (420 ms, starting 120 ms after the heading). Photographs open from their bottom edge (clip, 700 ms, reveal curve) while settling from 1.06 to 1. It plays once, when the element's top crosses 85% of the viewport. Content is visible if JavaScript fails, because hidden starting states are set by JavaScript. |
| Maximum parallax | 5% of the image's own height, inside its frame: hero and evening photographs, desktop only. |
| Never moves | Header; body text after its reveal; buttons and links; the map's coastline, places and labels (only the route, the active point and the compass change); facts (no counting on the homepage); footer. No horizontal page movement, no snapping, no smooth-scroll library, no scroll hijacking. |
| One main movement per screen | Hero: opening. Rhythm: none until a choice. Scene: the hand-over. Story: none. Evening: none beyond its reveal. |
| Reduced motion | Final states immediately: no pin, no parallax, no entrances; light changes are hard steps. Live changes cancel running animations (existing pattern). |

GSAP, ScrollTrigger and Lenis are not needed for any of this. The existing native-scroll reader and WAAPI suffice (the CoastRoute motion layer was 1.88 kB gzip when it was added).

---

## 7. Visual acceptance criteria

Each criterion is checkable after implementation. The verifier column shows what the prototype already measured; implementation must re-measure on the production build.

| # | Criterion | Prototype |
|---|---|---|
| A1 | At least **two full-bleed photographic moments** on desktop (hero, evening), plus edge-bleeding photographs in the scene. On mobile the hero is full-bleed and every scene photograph is edge to edge. | Yes (D2, D6–D8, D10; M2, M5–M7) |
| A2 | **At most one card grid** on the homepage. | Zero card grids |
| A3 | **Deliberate scale jumps:** hero H1 ≥ 1.8× the rhythm H2; area names ≥ 1.8× the scene title; story H2 ≥ 1.4× the rhythm H2. | 136/74 = 1.84; 95/48 = 1.98; 109/74 = 1.47 |
| A4 | Every section boundary has a **defined hand-over** from §4 (no unexplained hard cut). | 5/5 specified and drawn |
| A5 | **Text contrast ≥ 4.5:1 everywhere**, including text on photographs and every light state, in BG and EN, measured against rendered pixels (not only token pairs). | 613 text lines, minimum 4.73:1 |
| A6 | Minimum text size 12 px; touch targets ≥ 44 px. | Minimum rendered text 12 px (measured); targets to be re-measured |
| A7 | Coast scene: **one progress value** drives route, photo, name, text, map point, compass and light; React state changes only at area midpoints; no setState per frame. | One CSS variable drives all; verified monotonic −1 → 3.6, pinned at 68 px |
| A8 | **Pauses exist:** each area held ≥ 60% of its scroll step; at least one full section without a photograph or motion (Nessebar story). | Yes |
| A9 | The page reads as **one story in a 60-second scroll** at a steady pace on desktop: 8.5 screens ≈ 7 s per screen, with the pinned scene readable at that pace. | 8.5 screens desktop, 8.2 mobile; pace to be tested with a person |
| A10 | **Mobile is its own composition:** no pin, no scrubbing, no horizontal movement; photo visible on the first screen. | Yes |
| A11 | The light only progresses (morning → night) down the page and back up when scrolling back. | Yes |
| A12 | BayMap geometry identical to the current code. | Verified |

---

## 8. Fixed constraints for implementation

- **Content:** all BG/EN copy, sourced facts and their sources, alt text, image labels and credits stay exactly as they are; nothing is invented. New UI text (if any is later approved) goes through `useCopy()` in both languages.
- **URLs and behaviour:** all links and their targets, `?rhythm=` and Discover parameters, contextual back links, focus return and scroll restoration stay unchanged.
- **Photographs:** the same seven homepage photographs in the same roles; no new image, crop source or credit change. The publication-rights blockers in `docs/media-credits.md` still apply.
- **Header:** solid navy band, unchanged.
- **Scroll:** native scrolling. No hijacking, snapping or smooth-scroll library; sticky pinning only for the desktop scene.
- **Accessibility:** WCAG AA contrast (≥ 4.5:1 for all text, measured on photographs), text ≥ 12 px, touch targets ≥ 44 px, visible focus, keyboard access to every control, `prefers-reduced-motion` gives complete static content, and inactive scene text is `inert`.
- **Performance:** LCP ≤ 2.5 s on mobile (the hero image stays `fetchpriority="high"` and the opening never delays it); CLS ≤ 0.1; ≤ 600 KB of images on first load of `/`; motion code within the existing budget (no new dependency; the CoastRoute motion layer was 1.88 kB gzip when it was added). Scroll handlers write CSS variables only.
- **BayMap geography:** coastline, relative positions of the four places, the local frame and the route segments are fixed; only colours, line weights and the container change.
- **Process:** GSAP/ScrollTrigger/Lenis logic, if ever added, lives only in `src/motion/`; one stage at a time; build, lint and diff checks before every report.

### Risks

1. **Photo resolution.** Most homepage photographs are 607–900 px tall. The proposal keeps panels at ≤ 600 px high to avoid upscaling at 1×, but the night photo is about 1.14× upscaled at full bleed, and every photo except the hero is upscaled on 2× and 3× screens. Sharper originals of the same photographs would fix this; that is a media task.
2. **Contrast margins on photographs are thin** (4.73–4.87:1 for the hero's gold accent and the evening eyebrow). Different crops at other window sizes can drop below 4.5:1. Implementation must measure at 1280, 1440, 1920 and 390 px, and may need a slightly stronger shade.
3. **The pinned scene at short or wide windows.** The proportions were checked at 1440 × 900 (and the prototype supports 1366 × 768). Very wide or short windows need re-checking; below 600 px of height the existing flow fallback applies.
4. **Scroll pace.** 3.7 vh of pinned scrolling for four areas may feel long or short to a real reader; the 60/40 hold/hand-over split is a starting value.
5. **Bulgarian length.** Bulgarian lines are often longer. They fit in every frame, but the scene's text block has little spare height at 768 px of window height.
6. **Browser support for the prototype only.** CSS scroll-driven animation runs in Chrome and Edge. Other browsers see the static fallback in `home.html`; this does not affect the implementation, which uses the existing JavaScript reader.

### What to cut first if time or budget is short

1. The overture's growing window (start directly at the Sunny Beach hold).
2. The photo wipe; use a crossfade at the same progress instead (keep the route, name and light coupling).
3. The mobile ribbon mini-maps (keep the *0X / 04* index).
4. The light mixing between states (use hard steps at the midpoint, as reduced motion does).
5. The gold peninsula drawing in the story.

The light fields, one shared progress, the names on the field and the full-bleed evening are the core and should not be cut.

---

## 9. Decisions for the owner

1. **Approve the overall sequence and composition** (frames D1–D10 and M1–M9), or name the frames to change.
2. **Rhythm choices:** replace the small CoastMark icons with numerals 01–04 and drop the duplicate active-rhythm label under the photo (proposed), or keep both.
3. **Evening composition:** copy on the right over the dark sea (proposed, measured readable), or on the left like the hero (needs a much heavier shade over the lit city).
4. **Mobile hero:** shade only in the bottom half (proposed; photo visible), or keep the current near-full navy cover.
5. **Optional, needs new copy and was not prototyped:** a small time label in the scene (*09:00 → 23:00*, VISION E04). It would need BG/EN text and a decision; not part of this proposal.

---

## 10. Prototype files and how they were checked

| File | Purpose |
|---|---|
| `storyboard/index.html`, `storyboard/viewer.css` | The viewer: contact sheets, composition states with EN/BG switch, diagrams, motion table, scroll windows. |
| `storyboard/home.html` | The complete proposed page, responsive; the desktop scene scrubs with CSS scroll-driven animation (Chrome/Edge). |
| `storyboard/storyboard.css` | All compositions. Container queries let the same rules render 1440 and 390 artboards and the full page. Colour values mirror `src/styles/tokens.css`; no token is added. |
| `storyboard/tools/build.mjs` | Generates both pages; holds the verbatim copy, facts and map geometry (no application import). |
| `storyboard/tools/capture-current.mjs` | Current-state contact sheets from the production preview. |
| `storyboard/tools/render-frames.mjs` | Renders every artboard at 1:1 into the `frames/` sheets. |
| `storyboard/tools/verify.mjs`, `storyboard/verification.json` | Checks: verbatim copy, facts and geometry; no scripts; local files exist; contrast of every text line on rendered pixels; overflow; scene progress; reduced-motion fallback. |

**Results (Chrome 154, 2026-10-04):** 14/14 checks pass.

- **Copy and geometry:** 52 copy keys, all area chapters and facts, and the BayMap geometry match `src/` verbatim.
- **Static pages:** neither page contains a script element or inline handler, and every local file reference exists.
- **Contrast and size:** 613 text lines measured across 19 frames in EN and BG; the minimum contrast is 4.73:1 and the smallest rendered text is 12 px.
- **Full page:** `home.html` has no horizontal overflow at 1440 or 390 px. The scene's progress runs −1 → 3.6 with the stage pinned at 68 px. Reduced motion shows five static stages. Mobile has no pin, four chapters and the portrait hero.

**Not checked:** physical devices, Safari/Firefox (they get the static fallback), screen-reader output, 200% zoom, real reading pace (A9), touch-target sizes inside the prototype, and performance (the prototype is not the application). The prototype buttons and links are not wired to real routes.

The rendered sheets were visually inspected. At 1:1 the frames were checked for clipping, overlap and the hand-over states, and fixed where needed: the name mask timing, the evening column width, the shade strengths and a 10.8 px footer line.
