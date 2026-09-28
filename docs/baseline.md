# Phase 0 baseline — Sunny Beach & Beyond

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
