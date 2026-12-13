# Media credits and release status

## Current photo scope · 2026-12-12

Owner correction supersedes the earlier mass photo replacement. The image baseline is `origin/main` at `e4200aa79d6e94d0ab1f56c199dbd3d5850921d8`. All existing Discover area, beach, place and evening images, the Discover hero, the four Plan route images and the 20 type-card images match its rendered source bytes except the four approved photographs below. Regional fallback images keep the baseline alternative text and badge behavior. The sunset-related alternative-text corrections remain approved exceptions to the old wording.

### Four owner photographs

Owner declaration, author Stefan Badev, license field `own`, local source marker `local-photograph`. No downloads. Each original is preserved under `media-src/originals/`. Exact authorship, rights and location are owner declarations rather than independent certification. The pipeline normalizes orientation, center crops to 3:2, resizes without enlargement, converts to WebP at quality 82 and strips EXIF/GPS. The manifest contains the actual bilingual alternatives and source hashes. These four actual photographs show no badge.

| Slot / surface | Album | Frame | Source file in owner album | Original width | Preserved original |
|---|---|---|---|---:|---|
| beach-nessebar-beach | nessebar | Плаж под стария град | nessebar-beach-below-old-town.webp | 2000 | own-nessebar-beach.webp |
| place-nessebar-old-town-pier | nessebar | Къщи и лодки край водата | nessebar-015.webp | 2000 | own-nessebar-harbor.webp |
| plan-hero | nessebar | Старият град отвъд залива | nessebar-old-town-across-bay.webp | 2000 | own-nessebar-bay.webp |
| meet-hero | sunny-beach | Заливът от високо | sunny-beach-011.webp | 2000 | own-sunny-beach-blue-bay.webp |

The two hero frames are different daytime photographs, visually inspected, with open sky and water behind the headline. Their largest published derivatives are 1600 px, which limits detail at greater physical display widths. CSS cannot recover additional resolution.

### Plan-only reuse

| Entry | Source |
|---|---|
| stop-evening-promenade | Baseline Plan Night route, coast-night-700/1300.webp |
| stop-nessebar-parking | Baseline Nessebar area, coast-nessebar-700/1500.webp |
| stop-sea-wall | Same baseline Nessebar area |
| stop-sveti-vlas-view | Baseline Sveti Vlas area, coast-marina-700/1300.webp |
| stop-lunch-shade | Registered place-lunch-stop-boulevard AI illustration |
| stop-waterfront-dinner | Existing place-beach-sunset-dinner illustration |
| stop-dinner-center | Existing place-main-street-grill illustration |
| stop-beach-bars | Existing place-beach-bar illustration |

These are reused regional or generic illustrations, without a claim that the picture documents the particular itinerary action. AI illustrations show Илюстрация / Illustration. The lunch source's C2PA/JUMBF label was observed without validating signatures.

The nine added type-illustration credits remain registered. Their type cards use the exact original published images from main, with the original unconditional illustration label. All approved rich texts, clickable stops, Neli's Central Beach association and sunset wording corrections remain.

### Retirement and limitations

Unused own-photo registrations and generated derivatives have been removed. All unused own-* originals remain on disk as unregistered source files. The food placeholder, its credits record and Pexels derivatives remain removed. The old pier Pexels and Nessebar AI publications remain retired, with original source files preserved.

Live music remains the only illustrative Pexels publication, with the baseline row intact. Its photographer and original URL are unknown, academic-demo scope only, public release blocked. Elenite and other legacy photographs retain their baseline unverified provenance and rights. Media validation does not establish publication rights.

### Repeatable verification

Run `node scripts/verify-photo-scope.mjs`. It compares SHA-256 of both selected small and large files with Git source bytes from origin/main. The 20 type illustrations are compared using their actual displayed file. It fails on an unapproved image change, checks the four regional Plan-only sources against main, and checks existing manifest alternatives/kinds with the approved sunset wording exceptions. It also checks retained baseline credit rows and manifest records.

The full table and actual browser results are in [photo-scope results](verification/photo-scope/results.md). Four review frames are alongside that report.

## Historical records

The following sections describe previous versions and their checks.

Checked **2026-09-29** against the local source tree and production build. This is a provenance audit, not a grant of publication rights. A filename, visual resemblance, or missing EXIF does not establish authorship, rights, authenticity, or exact geography.

The table covers every raster file referenced by the three active pages. Usage was rechecked on 2026-09-30 after the local Discover and Plan visual changes. The favicon is included because all pages request it. These new placements do not add provenance or publication permission.

| Filename | Where it appears | Source / author | Original URL or owner | License | Date checked | Verified location | Edits | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `hero-mobile-640.webp` | / hero, narrow viewport | sunny-beach-hero.png; author unverified | unverified | unverified | 2026-09-29 | unverified | Crop and resize to 640 x 900 WebP; WebP quality .78 where applicable | unverified; public release blocked |
| `hero-desktop-960.webp` | / hero srcset | sunny-beach-hero.png; author unverified | unverified | unverified | 2026-09-29 | unverified | Full-frame resize to 960 px WebP; WebP quality .78 where applicable | unverified; public release blocked |
| `hero-desktop-1440.webp` | / hero srcset | sunny-beach-hero.png; author unverified | unverified | unverified | 2026-09-29 | unverified | Full-frame resize to 1440 px WebP; WebP quality .78 where applicable | unverified; public release blocked |
| `hero-desktop-1672.webp` | / hero srcset | sunny-beach-hero.png; author unverified | unverified | unverified | 2026-09-29 | unverified | Full-size WebP conversion; WebP quality .78 where applicable | unverified; public release blocked |
| `coast-beach-1200.webp` | / RhythmPicker beach and /plan beach, large candidate | Local project PNG; exact parent and author unverified | unverified | unverified | 2026-09-29 | unverified | Phase 3 resize to 1200 x 900 WebP; WebP quality .78 where applicable | unverified; public release blocked |
| `coast-beach-700.webp` | / RhythmPicker beach and /plan beach, small candidate | coast-beach-1200.webp; underlying author unverified | unverified | unverified | 2026-09-29 | unverified | Phase 5 resize to 700 x 525 WebP; WebP quality .78 where applicable | unverified; public release blocked |
| `coast-nessebar-1500.webp` | / RhythmPicker old town, chapter, /discover Nessebar and /plan old town and coast guide, large candidate | Local project PNG; exact parent and author unverified | unverified | unverified | 2026-09-29 | unverified | Phase 3 resize to 1500 x 643 WebP; WebP quality .78 where applicable | unverified; public release blocked |
| `coast-nessebar-700.webp` | / RhythmPicker old town, chapter, /discover Nessebar and /plan old town and coast guide, small candidate | coast-nessebar-1500.webp; underlying author unverified | unverified | unverified | 2026-09-29 | unverified | Phase 5 resize to 700 x 300 WebP; WebP quality .78 where applicable | unverified; public release blocked |
| `coast-marina-1300.webp` | / RhythmPicker sunset, chapter, /discover Sveti Vlas and /plan sunset and coast guide, large candidate | Local project PNG; exact parent and author unverified | unverified | unverified | 2026-09-29 | unverified | Phase 3 resize to 1300 x 732 WebP; WebP quality .78 where applicable | unverified; public release blocked |
| `coast-marina-700.webp` | / RhythmPicker sunset, chapter, /discover Sveti Vlas and /plan sunset and coast guide, small candidate | coast-marina-1300.webp; underlying author unverified | unverified | unverified | 2026-09-29 | unverified | Phase 5 resize to 700 x 394 WebP; WebP quality .78 where applicable | unverified; public release blocked |
| `coast-night-1300.webp` | / RhythmPicker night, PlanTeaser evening and /plan night, large candidate | Local project PNG; exact parent and author unverified | unverified | unverified | 2026-09-29 | unverified | Phase 3 resize to 1300 x 732 WebP; WebP quality .78 where applicable | unverified; public release blocked |
| `coast-night-700.webp` | / RhythmPicker night, PlanTeaser evening and /plan night, small candidate | coast-night-1300.webp; underlying author unverified | unverified | unverified | 2026-09-29 | unverified | Phase 5 resize to 700 x 394 WebP; WebP quality .78 where applicable | unverified; public release blocked |
| `coast-day-1200.webp` | / Sunny Beach chapter and /discover Sunny Beach and /plan Sunny Beach coast guide, large candidate | Local project PNG; exact parent and author unverified | unverified | unverified | 2026-09-29 | unverified | Phase 3 resize to 1200 x 900 WebP; WebP quality .78 where applicable | unverified; public release blocked |
| `coast-day-700.webp` | / Sunny Beach chapter and /discover Sunny Beach and /plan Sunny Beach coast guide, small candidate | coast-day-1200.webp; underlying author unverified | unverified | unverified | 2026-09-29 | unverified | Phase 5 resize to 700 x 525 WebP; WebP quality .78 where applicable | unverified; public release blocked |
| `coast-elenite-1200.webp` | / Elenite chapter and /discover Elenite and /plan Elenite coast guide, large candidate | Owner-placed local elenite-coast-aerial.jpg; photographer unverified | unverified | unverified | 2026-09-29 | unverified | Full-frame resize from 1297 x 656 JPEG to 1200 x 607 WebP; WebP quality .78 where applicable | unverified; public release blocked |
| `coast-elenite-640.webp` | / Elenite chapter and /discover Elenite and /plan Elenite coast guide, small candidate | Owner-placed local elenite-coast-aerial.jpg; photographer unverified | unverified | unverified | 2026-09-29 | unverified | Crop source x=80..955, full height; resize to 640 x 480 WebP; coastline and wooded hillside retained; WebP quality .78 where applicable | unverified; public release blocked |
| `public/favicon.svg` | Browser tab on /, /discover, /plan | Repository SVG; author unverified | unverified | unverified | 2026-09-29 | not applicable | Existing vector file, unchanged | unverified; public release blocked |

The original Elenite JPEG remains at `src/assets/section-backgrounds/elenite-coast-aerial.jpg`. The earlier source PNGs and five Phase 3 large WebPs remain. The new 700 px files are delivery derivatives, not new photographs. No image was generated. Whether the supplied aerial photograph is an authentic Elenite view is **unverified**.

**Public release blocker:** the owner must provide each underlying photograph's original source or URL, photographer/owner identity, license or written permission covering website publication and derivative crops, attribution requirements, and reliable location evidence for any area-specific use. Review the favicon provenance too. Until then, these assets are for local design review only.


### Creative pass: original interface line graphics

The decorative compass, sun/waves, moon and abstract waterfront symbols in `src/components/ui/CoastMark.tsx` were drawn as original SVG path code for this project on 2026-09-29. They illustrate categories; they do not depict a specific building, venue or geographic map. No reference-site media was used. Existing photographic provenance and public-release blockers above remain unchanged, including the Elenite photograph's unverified author, precise location and publication rights.

The 2026-09-30 content refinement also displays the existing night variants in the Home evening finale. They load lazily below the fold. This adds no new source or rights evidence; photographer, exact location and website-publication permission remain **unverified**.

The four area photographs are reused as compact links in the Plan coast section as of 2026-09-30. Reuse does not verify the photographer, exact location, source, license, or publication rights; the release block above still applies.

## Discover photographs — updated

The previous Wikimedia Commons photographs for `beach-vlas` and `beach-nessebar` (and `docs/creative-pass/discover-commons-metadata.json`) were removed and replaced through the project media pipeline with project AI-generated illustrations (`beach-sveti-vlas-beach` and `beach-nessebar-beach`), displayed with an explicit localized „Илюстрация“ / „Illustration“ badge.

### Existing images: regional use, with explicit limitations (historical caption treatment)

| Discover beach | Distinct existing source / derivatives | Caption and rights |
| --- | --- | --- |
| Central Sunny Beach | `sunny-beach-hero.png` → `hero-desktop-960.webp`, `hero-desktop-1672.webp` | **Regional coastal image · exact beach stretch unverified** (localized BG/EN caption and alt). Photographer, original source, license and exact stretch **unverified**. |
| North Sunny Beach | `sunny-beach-day-panorama.png` → `coast-day-700.webp`, `coast-day-1200.webp` | Same explicit regional limitation. This is a different photograph from Central and South, verified by visual comparison, not merely a different filename. Rights **unverified**. |
| South Sunny Beach | `sunny-beach-beachfront.png` → `coast-beach-700.webp`, `coast-beach-1200.webp` | Same explicit regional limitation. Third distinct daytime photograph. Rights **unverified**. |
| Elenite Beach | Owner-supplied `elenite-coast-aerial.jpg` → existing `coast-elenite-640.webp`, `coast-elenite-1200.webp` | Regional coastal photo, exact beach **unverified** in caption and alt. Author, provenance and publication rights **unverified**. |

The existing hero photo is also used as Discover's general coastal hero. The four view tiles use existing regional/category imagery, with empty alt because the adjacent labels name each view. The four Areas photos remain area illustrations and now explicitly say their exact location is unverified. The marina appears only as an **area** illustration, never as the Sveti Vlas beach photo. No existing original or derivative was overwritten. The new 3:2 presentation uses CSS `object-fit: cover`; this display crop does not establish geography.

**Release status:** the Commons derivatives retain their verified declared CC BY-SA 4.0 attribution/share-alike terms and are not relicensed with the application. Their addition does **not** clear the public-release block for the older local photos, hero, Elenite image or favicon. Those still need owner-supplied source/author/license evidence. Regional captions remove an exact-stretch claim; they do not supply publication rights.

## Discover media slots — 2026-10-01 (current presentation)

The caption descriptions above document the previous interface. The owner requested removal of repeated regional/unverified captions from Discover cards and dialogs. Their removal supplies no rights or location evidence. Source, rights and location limitations remain in this document and `discoverMedia.ts` (`kind`, `rights`, `locationStatus`, accurate alt). The two Commons declarations/credits remain intact; visible dialog credits now also say cropped, resized and converted to WebP, localized BG/EN. No image was downloaded, regenerated, retouched or relicensed in this task.

License review against the existing table: all other local sources/derivatives still have **unverified** author, source and license. There was no known required author/license attribution to remove from those images; only status captions were removed. This does not establish that no attribution is legally required. Owner evidence is still necessary **before public release**, including for the Elenite source. The Commons files retain their exact author/title/source/license4.0 links and share-alike derivative status, based on the previously recorded own-file metadata, not new research or independent geolocation.

### Additional Discover reuse of existing files

| Place record | Existing asset | Kind / location / rights |
|---|---|---|
| North Beach | `coast-day-700.webp` / `coast-day-1200.webp` | Same regional source as North Sunny Beach; exact stretch, photographer and rights **unverified**. |
| Central Sunny Beach | `hero-desktop-960.webp` / `hero-desktop-1672.webp` | Same regional source as Central Sunny Beach; exact stretch and rights **unverified**. |
| Old Nessebar | `coast-nessebar-700.webp` / `coast-nessebar-1500.webp` | Existing old-town visual illustration; provenance, exact camera position and rights **unverified**. Not used as the South Beach photograph. |
| Marina Dinevi | `coast-marina-700.webp` / `coast-marina-1300.webp` | Existing marina illustration; operator/photographer and precise identification **unverified**. Not a beach or bar photograph. |
| Elenite Bay | `coast-elenite-640.webp` / `coast-elenite-1200.webp` | Owner-selected existing source; rights and exact beach **unverified**. |
| Simple food, Old Town Pier; all four Evening records | No raster photograph | Original CSS nautical lines and small installed Lucide subject icon, aria-hidden. No invented venue photo or daytime aerial assigned to food/nightlife. |

[MEDIA-SLOTS.md](MEDIA-SLOTS.md) lists35 IDs:21 Discover records,7 reserved actual venue slots,7 illustrative venue-type slots.15 Discover slots have legacy images,6 Discover slots are placeholders;14 venue/type slots remain reserved and do not change Plan. Availability (“photo ready”) is not clearance. The pipeline's generated manifest starts empty; existing media remains in the separately audited legacy metadata.

[media-src/README.md](../media-src/README.md) documents the local intake, allowed declarations, safe credit defaults and review. Imported originals remain ignored/local; converted files preserve the declared license. Generated entries explicitly retain “owner declaration; rights and exact location not independently verified”; processing date is not a primary-source verification. A CSV declaration alone never clears publication. Required CC attribution uses source/title/author/license and edit details; exact license version/conditions must be supplied and reviewed for future imports. Illustrative named-venue slots receive a visible localized tag; regional/actual have no status badge. No reserved venue slot is consumed by Plan yet.

Synthetic media self-test artifacts were temporary and removed; their fake credits are not publication evidence. Report: [media-self-test.json](creative-pass/media-self-test.json). Current Discover/browser evidence is linked in baseline; earlier caption screenshots remain historical.

## Raw-byte provenance scan — 2026-10-01

Checked 2026-10-01T15:13:00.716Z, Node24.13.1. Read-only inventory:30 images,8 pre-conversion inputs,20 optimized derivatives,2 public SVGs. photos is deduplicated under assets; media-src currently contains no images. Exact observations: [scan JSON](media-provenance-scan.json); [default/release/intake results](media-provenance-checks.json). No scanned file was modified.

Detection by raw-byte search; signatures not validated; absence of a marker does not prove a photograph; optimized derivatives carry no usable provenance.

**AI-origin declaration found** applies to seven PNG inputs with a raw trainedAlgorithmicMedia label (each also has weak C2PA labels). This is NOT verified C2PA provenance: raw strings can be forged or stripped. Signature validation was not performed. The Elenite JPEG has no detected label; that proves neither photographic authenticity, geographic location nor publication rights. Source classification identifies the eight documented pre-conversion inputs, not authenticated camera originals. Recognized metadata block headers are observations, not validation of their contents; unsupported/compressed metadata may escape this limited detector.

| File | Bytes | SHA-256 first12 | fileRole | aiOriginDeclaration | c2paPresent | signatureValidation |
|---|---:|---|---|---|---|---|
| `public/favicon.svg` | 9522 | `61bc9a161de5` | unknown | unknown | false | not-performed |
| `public/icons.svg` | 5031 | `b45fa506195c` | unknown | unknown | false | not-performed |
| `src/assets/optimized/beach-nessebar-commons-1200.webp` | 343896 | `c9b2bbf2c4b7` | derivative | unknown | false | not-performed |
| `src/assets/optimized/beach-nessebar-commons-600.webp` | 85616 | `2a5a44be0819` | derivative | unknown | false | not-performed |
| `src/assets/optimized/beach-vlas-commons-1200.webp` | 78624 | `538089a80eeb` | derivative | unknown | false | not-performed |
| `src/assets/optimized/beach-vlas-commons-600.webp` | 23688 | `0101f2f5f80c` | derivative | unknown | false | not-performed |
| `src/assets/optimized/coast-beach-1200.webp` | 184742 | `f8ffcd41f945` | derivative | unknown | false | not-performed |
| `src/assets/optimized/coast-beach-700.webp` | 76548 | `9acf17c6a4d5` | derivative | unknown | false | not-performed |
| `src/assets/optimized/coast-day-1200.webp` | 188868 | `41bdbd0b3929` | derivative | unknown | false | not-performed |
| `src/assets/optimized/coast-day-700.webp` | 72698 | `afa3bf7751ae` | derivative | unknown | false | not-performed |
| `src/assets/optimized/coast-elenite-1200.webp` | 94460 | `73760b6bf9bf` | derivative | unknown | false | not-performed |
| `src/assets/optimized/coast-elenite-640.webp` | 56894 | `4e42b758ae38` | derivative | unknown | false | not-performed |
| `src/assets/optimized/coast-marina-1300.webp` | 132598 | `a7d510a62cdb` | derivative | unknown | false | not-performed |
| `src/assets/optimized/coast-marina-700.webp` | 45752 | `66ae51519e21` | derivative | unknown | false | not-performed |
| `src/assets/optimized/coast-nessebar-1500.webp` | 124766 | `aa1bc474dfb4` | derivative | unknown | false | not-performed |
| `src/assets/optimized/coast-nessebar-700.webp` | 27786 | `59470a5d18b9` | derivative | unknown | false | not-performed |
| `src/assets/optimized/coast-night-1300.webp` | 130556 | `0b9d46dbb2f9` | derivative | unknown | false | not-performed |
| `src/assets/optimized/coast-night-700.webp` | 43730 | `49386ec26c60` | derivative | unknown | false | not-performed |
| `src/assets/optimized/hero-desktop-1440.webp` | 147782 | `4945f795f5a5` | derivative | unknown | false | not-performed |
| `src/assets/optimized/hero-desktop-1672.webp` | 206966 | `44d10cc10a0c` | derivative | unknown | false | not-performed |
| `src/assets/optimized/hero-desktop-960.webp` | 78318 | `178e75aa758b` | derivative | unknown | false | not-performed |
| `src/assets/optimized/hero-mobile-640.webp` | 71358 | `a46d07bff30b` | derivative | unknown | false | not-performed |
| `src/assets/section-backgrounds/elenite-coast-aerial.jpg` | 252590 | `ac7ffda794ff` | source | not-found | false | not-performed |
| `src/assets/section-backgrounds/places-section-bg.png` | 2486407 | `dd53f07890c5` | source | found | true | not-performed |
| `src/assets/section-backgrounds/sunny-beach-archive.png` | 3034649 | `d1a57e45cc47` | source | found | true | not-performed |
| `src/assets/section-backgrounds/sunny-beach-beachfront.png` | 2883800 | `ecc859a62a41` | source | found | true | not-performed |
| `src/assets/section-backgrounds/sunny-beach-day-panorama.png` | 2904082 | `036d7078ee28` | source | found | true | not-performed |
| `src/assets/section-backgrounds/sunny-beach-nightlife.png` | 2412334 | `e120ecf4eca1` | source | found | true | not-performed |
| `src/assets/section-backgrounds/vlas-marina.png` | 2689298 | `ca7053572bd8` | source | found | true | not-performed |
| `src/assets/sunny-beach-hero.png` | 2643313 | `552ccae0454b` | source | found | true | not-performed |

### provenance unknown (legacy):22 published assets

The generated manifest remains empty. These20 optimized delivery assets plus2 public SVGs have no previously recorded original SHA-256 and source-to-asset mapping suitable for backfill. Their current hashes are hashes of those files, **not original hashes**. Marker absence in optimized bytes stays unknown. No filename, crop recipe, dimensions or previous visual comparison establishes byte-identifiable original lineage. The legacy scan covers public graphics conservatively even where they are not photographs.

- `public/favicon.svg`
- `public/icons.svg`
- `src/assets/optimized/beach-nessebar-commons-1200.webp`
- `src/assets/optimized/beach-nessebar-commons-600.webp`
- `src/assets/optimized/beach-vlas-commons-1200.webp`
- `src/assets/optimized/beach-vlas-commons-600.webp`
- `src/assets/optimized/coast-beach-1200.webp`
- `src/assets/optimized/coast-beach-700.webp`
- `src/assets/optimized/coast-day-1200.webp`
- `src/assets/optimized/coast-day-700.webp`
- `src/assets/optimized/coast-elenite-1200.webp`
- `src/assets/optimized/coast-elenite-640.webp`
- `src/assets/optimized/coast-marina-1300.webp`
- `src/assets/optimized/coast-marina-700.webp`
- `src/assets/optimized/coast-nessebar-1500.webp`
- `src/assets/optimized/coast-nessebar-700.webp`
- `src/assets/optimized/coast-night-1300.webp`
- `src/assets/optimized/coast-night-700.webp`
- `src/assets/optimized/hero-desktop-1440.webp`
- `src/assets/optimized/hero-desktop-1672.webp`
- `src/assets/optimized/hero-desktop-960.webp`
- `src/assets/optimized/hero-mobile-640.webp`

Default media:check passes with this list; --release intentionally fails. No existing asset was rewritten or deleted to clear the gate. Previously recorded Commons author/title/license declarations and CC BY-SA4.0 attribution remain separate license evidence and unchanged; they do not supply the missing recorded original hashes. Earlier references to photos/regional images describe prior display and owner/source descriptions, not authentication; this dated byte audit supersedes any inference of authenticity from those descriptions.

**Release blockers:** obtain original files with reliable source/asset lineage, photographer/owner, applicable license/permission, attribution and location evidence. Review the seven declarations with the owner; strong-label files cannot enter intake as actual or regional irrespective of provenance_note. All declared ai-generated files remain held (named-place slots rejected); future BG/EN AI tag and illustration alt integration is neither implemented nor tested. Existing Elenite/hero/local-media/favicon rights blockers remain. No C2PA validator, downloads, UI/page edits, Plan venue changes or publication occurred.

## Academic-demo Pexels intake — 2026-10-02

The owner supplied these 15 local JPEGs and authorized academic-demo intake with a shared declaration: **source platform Pexels; author unknown; individual original URL not retained; downloaded by the owner on 2026-10-02**. This is partial rights information. It does not verify the contributor, individual Pexels page, license applicability to each file, publication permission, authenticity, or exact place/venue. `source_url` therefore remains blank; no author or URL was invented. Public release remains blocked.

The raw-byte detector found no AI-origin declaration in these sources and no C2PA/JUMBF block; signatures were not validated. Marker absence does not prove that a file is a photograph. Every record is declared `illustrative`, carries `rights_status=partial`, `source_platform=Pexels`, `intended_scope=academic demo`, and appears with a visible localized illustration label. Alt text describes visible subject matter without identifying the generic image as the named venue or place.

| Local source | Reserved slot / rendered use | Source pixels; bytes; SHA-256 | Generated widths | Rights record / status |
| --- | --- | --- | --- | --- |
| `discover-evening-cocktails.jpg` | `evening-chill-cocktail-bars`; Discover Evening card/dialog | 4279×6418; 1,410,825; `333b115a03444993bc10eb658d01d2e21d797de079728c4136f61c481b41557b` | 640/960/1280/1600 | Pexels; author unknown; URL not retained; Pexels License owner statement; partial; release blocked |
| `discover-evening-dj.jpg` | `evening-night-clubs`; Discover Evening card/dialog | 4000×5000; 1,134,516; `f648955f9ed80ed2fd2ce86c0c5c90b5858e10bf89d2c3a83be1cde279365e12` | 640/960/1280/1600 | same partial record; release blocked |
| `discover-evening-live-music.jpg` | `evening-live-music`; Discover Evening card/dialog | 3072×4608; 1,688,071; `f67f0a122ae9be9d4ad4e3f01fce32ff462cf5c5ee58b4ef50d5b99d1b648d33` | 640/960/1280/1600 | same partial record; release blocked |
| `discover-evening-late-food.jpg` | `evening-late-night-food`; Discover Evening card/dialog | 4000×6000; 2,500,673; `c4cc0bd44067a48cf0f09e1833c8908501d863b3f5097f66c317252288486378` | 640/960/1280/1600 | same partial record; release blocked |
| `discover-late-food.jpg` | `place-central-budget-food-window`; Discover Places card/dialog | 3390×4895; 1,228,365; `308da5625d3ef1b65b6503b7d346d4c9a735f7d023e379b4db6563dc97137ae8` | 640/960/1280/1600 | same partial record; release blocked |
| `discover-old-nessebar-harbour.jpg` | `place-nessebar-old-town-pier`; Discover Places card/dialog | 3872×2592; 969,591; `0f831a64dce89ff8c72a614a509e67c900fc538a3d2e4c48b25fd9d2880cb5c7` | 640/960/1280/1600 | same partial record; release blocked |
| `venue-palm-beach.jpg` | `venue-palm-beach-bar-grill`; Plan Beach | 671×799; 190,240; `f7fd90dc7575ba7c85ba555226be84d0addedf00a1b5afbfe223e9477817db00` | 640 | same partial record; release blocked |
| `venue-kimbo.jpg` | `venue-beach-bar-kimbo`; Plan Beach | 2048×1365; 377,914; `7e5110b630f3e139260c8f6cf76d712a6d0d37e95706e03ea5d6e9025178e2b6` | 640/960/1280/1600 | same partial record; release blocked |
| `venue-sale-marino.jpg` | `venue-sale-marino`; Plan Old town | 675×817; 169,543; `d8f708d63ebeb036c33342020ca58cc2a3f87e87d4abe3c755b13a6e97ef7e03` | 640 | same partial record; release blocked |
| `venue-vega.jpg` | `venue-vega`; Plan Old town | 655×817; 132,831; `29e50574b462254feb2a02a1a92dde6a55b88a724e65605fcd85fc51d1751061` | 640 | same partial record; release blocked |
| `venue-dionis.jpg` | `venue-dionis`; Plan Old town | 1099×760; 278,295; `e188b896357b4aeed52798e685c373f3e566064e9cdfc2afc62bdcba4b2f4bb1` | 640/960 | same partial record; release blocked |
| `venue-noti.jpg` | `venue-noti-piano-bar`; Plan Sunset | 588×491; 87,218; `7efca51f217b57a101c16fce8f91ffa6e480f20f6ac18ebe9f9aa38540d15c06` | 588 | same partial record; release blocked |
| `venue-soul-beach.jpg` | `venue-soul-beach`; Plan Sunset | 684×801; 175,658; `65d2fb0b6a7d324c714c48aeeeed1a85c6c20b8931b4823a3af6be06a7244f6d` | 640 | same partial record; release blocked |
| `venue-funny-pub.jpg` | `venue-the-funny-pub`; Plan Night | 4016×6016; 5,340,109; `b4be1c47444a04be486622833e8b7bb57cde2f79e6ef312adb9601d295e40615` | 640/960/1280/1600 | same partial record; release blocked |
| `venue-bedroom.jpg` | `venue-bedroom-beach-club`; Plan Night | 1271×841; 200,923; `a284a084f2527d69f6c8c083daf93d1c3ce0f29edf670095cc6d2a8e5b584054` | 640/960 | same partial record; release blocked |

**Edits for all 15 records:** orientation normalization, centred 3:2 crop, resize without enlargement, WebP quality 82, and EXIF/GPS stripping. The centre crops and all largest derivatives were visually reviewed; each source maps to one slot and no venue image is reused for another venue. Forty-one generated WebP derivatives total 3,640,082 bytes. Byte-identical originals remain local and ignored under `media-src/originals/`; they are not committed and need a separate owner backup.

`npm.cmd run media:check` passes because the records and provenance fields are structurally complete. `npm.cmd run media:check -- --release` deliberately fails for all 15 partial-rights records and the existing 22 legacy unknown-provenance assets. Passing the default gate is not rights clearance. Resolve the individual Pexels page, contributor, license applicability and publication permission for every source before release.

UI disclosure: ai-generated and illustrative images use a small focusable icon with a localized hover/focus/tap tooltip; Plan has one explanatory note above its type cards, and the footer carries a site-wide AI illustration notice. This changes presentation only, not kinds, attribution or publication-rights status.
