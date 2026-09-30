# Media credits and release status

Checked **2026-09-29** against the local source tree and production build. This is a provenance audit, not a grant of publication rights. A filename, visual resemblance, or missing EXIF does not establish authorship, rights, authenticity, or exact geography.

The table covers every raster file referenced by the three active pages. /discover and /plan deliver no raster image. The favicon is included because all pages request it.

| Filename | Where it appears | Source / author | Original URL or owner | License | Date checked | Verified location | Edits | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `hero-mobile-640.webp` | / hero, narrow viewport | sunny-beach-hero.png; author unverified | unverified | unverified | 2026-09-29 | unverified | Crop and resize to 640 x 900 WebP; WebP quality .78 where applicable | unverified; public release blocked |
| `hero-desktop-960.webp` | / hero srcset | sunny-beach-hero.png; author unverified | unverified | unverified | 2026-09-29 | unverified | Full-frame resize to 960 px WebP; WebP quality .78 where applicable | unverified; public release blocked |
| `hero-desktop-1440.webp` | / hero srcset | sunny-beach-hero.png; author unverified | unverified | unverified | 2026-09-29 | unverified | Full-frame resize to 1440 px WebP; WebP quality .78 where applicable | unverified; public release blocked |
| `hero-desktop-1672.webp` | / hero srcset | sunny-beach-hero.png; author unverified | unverified | unverified | 2026-09-29 | unverified | Full-size WebP conversion; WebP quality .78 where applicable | unverified; public release blocked |
| `coast-beach-1200.webp` | / RhythmPicker beach, large candidate | Local project PNG; exact parent and author unverified | unverified | unverified | 2026-09-29 | unverified | Phase 3 resize to 1200 x 900 WebP; WebP quality .78 where applicable | unverified; public release blocked |
| `coast-beach-700.webp` | / RhythmPicker beach, small candidate | coast-beach-1200.webp; underlying author unverified | unverified | unverified | 2026-09-29 | unverified | Phase 5 resize to 700 x 525 WebP; WebP quality .78 where applicable | unverified; public release blocked |
| `coast-nessebar-1500.webp` | / RhythmPicker old town and chapter, large candidate | Local project PNG; exact parent and author unverified | unverified | unverified | 2026-09-29 | unverified | Phase 3 resize to 1500 x 643 WebP; WebP quality .78 where applicable | unverified; public release blocked |
| `coast-nessebar-700.webp` | / RhythmPicker old town and chapter, small candidate | coast-nessebar-1500.webp; underlying author unverified | unverified | unverified | 2026-09-29 | unverified | Phase 5 resize to 700 x 300 WebP; WebP quality .78 where applicable | unverified; public release blocked |
| `coast-marina-1300.webp` | / RhythmPicker sunset and chapter, large candidate | Local project PNG; exact parent and author unverified | unverified | unverified | 2026-09-29 | unverified | Phase 3 resize to 1300 x 732 WebP; WebP quality .78 where applicable | unverified; public release blocked |
| `coast-marina-700.webp` | / RhythmPicker sunset and chapter, small candidate | coast-marina-1300.webp; underlying author unverified | unverified | unverified | 2026-09-29 | unverified | Phase 5 resize to 700 x 394 WebP; WebP quality .78 where applicable | unverified; public release blocked |
| `coast-night-1300.webp` | / RhythmPicker night and PlanTeaser evening, large candidate | Local project PNG; exact parent and author unverified | unverified | unverified | 2026-09-29 | unverified | Phase 3 resize to 1300 x 732 WebP; WebP quality .78 where applicable | unverified; public release blocked |
| `coast-night-700.webp` | / RhythmPicker night and PlanTeaser evening, small candidate | coast-night-1300.webp; underlying author unverified | unverified | unverified | 2026-09-29 | unverified | Phase 5 resize to 700 x 394 WebP; WebP quality .78 where applicable | unverified; public release blocked |
| `coast-day-1200.webp` | / Sunny Beach chapter, large candidate | Local project PNG; exact parent and author unverified | unverified | unverified | 2026-09-29 | unverified | Phase 3 resize to 1200 x 900 WebP; WebP quality .78 where applicable | unverified; public release blocked |
| `coast-day-700.webp` | / Sunny Beach chapter, small candidate | coast-day-1200.webp; underlying author unverified | unverified | unverified | 2026-09-29 | unverified | Phase 5 resize to 700 x 525 WebP; WebP quality .78 where applicable | unverified; public release blocked |
| `coast-elenite-1200.webp` | / Elenite chapter, desktop | Owner-placed local elenite-coast-aerial.jpg; photographer unverified | unverified | unverified | 2026-09-29 | unverified | Full-frame resize from 1297 x 656 JPEG to 1200 x 607 WebP; WebP quality .78 where applicable | unverified; public release blocked |
| `coast-elenite-640.webp` | / Elenite chapter, mobile | Owner-placed local elenite-coast-aerial.jpg; photographer unverified | unverified | unverified | 2026-09-29 | unverified | Crop source x=80..955, full height; resize to 640 x 480 WebP; coastline and wooded hillside retained; WebP quality .78 where applicable | unverified; public release blocked |
| `public/favicon.svg` | Browser tab on /, /discover, /plan | Repository SVG; author unverified | unverified | unverified | 2026-09-29 | not applicable | Existing vector file, unchanged | unverified; public release blocked |

The original Elenite JPEG remains at `src/assets/section-backgrounds/elenite-coast-aerial.jpg`. The earlier source PNGs and five Phase 3 large WebPs remain. The new 700 px files are delivery derivatives, not new photographs. No image was generated. Whether the supplied aerial photograph is an authentic Elenite view is **unverified**.

**Public release blocker:** the owner must provide each underlying photograph's original source or URL, photographer/owner identity, license or written permission covering website publication and derivative crops, attribution requirements, and reliable location evidence for any area-specific use. Review the favicon provenance too. Until then, these assets are for local design review only.


### Creative pass: original interface line graphics

The decorative compass, sun/waves, moon and abstract waterfront symbols in `src/components/ui/CoastMark.tsx` were drawn as original SVG path code for this project on 2026-09-29. They illustrate categories; they do not depict a specific building, venue or geographic map. No reference-site media was used. Existing photographic provenance and public-release blockers above remain unchanged, including the Elenite photograph's unverified author, precise location and publication rights.

The 2026-09-30 content refinement also displays the existing night variants in the Home evening finale. They load lazily below the fold. This adds no new source or rights evidence; photographer, exact location and website-publication permission remain **unverified**.
