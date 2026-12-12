# Photo restoration verification · 2026-12-12

Baseline origin/main is e4200aa79d6e94d0ab1f56c199dbd3d5850921d8. Starting branch HEAD was a20a0533a97378c24ef59f76172635c9677c9067. The owner's correction permits four different photographs, the removed food placeholder and eight new Plan-only uses. Full hashes are calculated in memory. The table displays the first 12 hex digits for review. The seven unfilled future venue-type slots have no published image in either version.

## Results

- npm run media:sync exited 0, publishing the two owner hero records, no held/rejected inputs or errors.
- npm run lint, npm run build and npm run media:check exited 0. Media check reports 30 slots, 110 generated files.
- git diff --check exited 0.
- The existing Vite chunk-size warning remains. Lunch C2PA/JUMBF label observed, signatures not validated.
- Chrome checks on local dev server 127.0.0.1:8082, BG, at 1280x900 and 390x844.
- All 16 stops across four rhythms opened by mouse and by Tab, Enter/Space. Escape and Back close and return focus. Direct valid stop URLs open and unknown IDs are ignored.
- Every dialog displayed its expected photo and five rich blocks. Plan-only entries have no Save or misleading Discover action.
- All 20 Discover entries opened. Lists, counters (Places 6, Sunny Beach Places 2), old saved-ID filtering and eight Plan-only search exclusions passed.
- Neli opened from beach-central. Supabase source was confirmed by the application snapshot and answer text comparison, with characters/questions/answers requests returning 200.
- No console errors or unhandled browser exceptions. Strict horizontal overflow checks passed.
- Hash comparisons prove all four Plan route images, the Discover hero, other baseline Discover sources and type-card sources are unchanged.
- Visually inspected the four saved frames below, plus mobile Plan/Meet hero views. The text remains readable under the existing overlay. Pier and Nessebar beach show no badge. No new layout or motion was introduced.

## Review frames

- [Plan hero, BG 1280](plan-hero.jpg)
- [Meet hero, BG 1280](meet-hero.jpg)
- [Nessebar beach, BG 390](nessebar-beach.jpg)
- [Pier, BG 390](pier.jpg)

The two hero originals are different 2000 px photographs, published up to 1600 px without enlargement. Greater physical display widths can reveal source density limits. Baseline regional sources retain their previous limitations. EN browser checks, physical phones, production deployment and a fresh audit of image rights were not performed for this correction.

## Scope table

Reproduce with `node scripts/verify-photo-scope.mjs`. The table follows from static imported paths and manifest records, comparing Git blob bytes with the current files. No inference from visual similarity.

| Slot / surface | Compared bytes | Main large SHA-256 prefix | Current large SHA-256 prefix |
|---|---|---|---|
| area-sunny-beach | same | 41bdbd0b3929 | 41bdbd0b3929 |
| area-nessebar | same | aa1bc474dfb4 | aa1bc474dfb4 |
| area-sveti-vlas | same | a7d510a62cdb | a7d510a62cdb |
| area-elenite | same | 73760b6bf9bf | 73760b6bf9bf |
| beach-central-sunny-beach | same | 44d10cc10a0c | 44d10cc10a0c |
| beach-north-sunny-beach | same | 41bdbd0b3929 | 41bdbd0b3929 |
| beach-south-sunny-beach | same | f8ffcd41f945 | f8ffcd41f945 |
| beach-nessebar-beach | changed | 3b7f77674180 | 515801a80e83 |
| beach-sveti-vlas-beach | same | e1855b969f0d | e1855b969f0d |
| beach-elenite-beach | same | 73760b6bf9bf | 73760b6bf9bf |
| place-north-beach | same | 41bdbd0b3929 | 41bdbd0b3929 |
| place-central-sunny-beach | same | 44d10cc10a0c | 44d10cc10a0c |
| place-old-nessebar | same | aa1bc474dfb4 | aa1bc474dfb4 |
| place-nessebar-old-town-pier | changed | 7a4ab9651aba | 461b104bd4ed |
| place-marina-dinevi | same | a7d510a62cdb | a7d510a62cdb |
| place-elenite-bay | same | 73760b6bf9bf | 73760b6bf9bf |
| evening-night-clubs | same | 0016ca5d038e | 0016ca5d038e |
| evening-late-night-food | same | 541078e414da | 541078e414da |
| evening-chill-cocktail-bars | same | b58011a87287 | b58011a87287 |
| evening-live-music | same | 79c56aae3fbb | 79c56aae3fbb |
| place-central-budget-food-window | removed | 5c432ceddc4c | — |
| route-beach | same | f8ffcd41f945 | f8ffcd41f945 |
| route-old-town | same | aa1bc474dfb4 | aa1bc474dfb4 |
| route-sunset | same | a7d510a62cdb | a7d510a62cdb |
| route-night | same | 0b9d46dbb2f9 | 0b9d46dbb2f9 |
| discover-hero | same | 44d10cc10a0c | 44d10cc10a0c |
| plan-hero | changed | a7d510a62cdb | 640b0ad3a7b2 |
| meet-hero | changed | 41bdbd0b3929 | 808f2024df3d |
| place-harbor-terrace | same | 892511e89c76 | 892511e89c76 |
| place-harbor-tavern | same | f352e44b2412 | f352e44b2412 |
| place-beach-bar | same | 5dcb0ce16f81 | 5dcb0ce16f81 |
| place-pub | same | 7efc3d8af126 | 7efc3d8af126 |
| place-cocktail-bar | same | 1eb73fb3c427 | 1eb73fb3c427 |
| place-beach-club-pool | same | 25d0e9089e0a | 25d0e9089e0a |
| place-nessebar-courtyard | same | 8307bbb680e9 | 8307bbb680e9 |
| place-fish-harbor | same | c066a6b97f24 | c066a6b97f24 |
| place-night-beach-bar | same | 59397ecaf086 | 59397ecaf086 |
| place-beach-breakfast | same | 2bf8dfa9fbc0 | 2bf8dfa9fbc0 |
| place-vine-tavern | same | f14a025a41e4 | f14a025a41e4 |
| place-main-street-grill | same | dfdf48ca84dd | dfdf48ca84dd |
| place-sea-view-cafe | same | 3a23413e71fa | 3a23413e71fa |
| place-crepes-waffles | same | 71c3b5d74c6c | 71c3b5d74c6c |
| place-icecream-promenade | same | 52d660885b97 | 52d660885b97 |
| place-old-town-lane-cafe | same | 0b0b4a09b90c | 0b0b4a09b90c |
| place-old-town-sea-terrace | same | 8d76803f7934 | 8d76803f7934 |
| place-beach-sunset-dinner | same | 54aaceac7967 | 54aaceac7967 |
| place-night-cocktail-neon | same | d9ca56426104 | d9ca56426104 |
| place-beach-dj-party | same | 548980e3bd91 | 548980e3bd91 |
| stop-lunch-shade | new | — | aa42b7e1352b |
| stop-evening-promenade | new | — | 0b9d46dbb2f9 |
| stop-nessebar-parking | new | — | aa1bc474dfb4 |
| stop-sea-wall | new | — | aa1bc474dfb4 |
| stop-sveti-vlas-view | new | — | a7d510a62cdb |
| stop-waterfront-dinner | new | — | 54aaceac7967 |
| stop-dinner-center | new | — | dfdf48ca84dd |
| stop-beach-bars | new | — | 82540e8a703f |
| venue-type-beach-bar-1 | same | — | — |
| venue-type-cocktail-bar-1 | same | — | — |
| venue-type-gastro-bar-1 | same | — | — |
| venue-type-restaurant-1 | same | — | — |
| venue-type-piano-bar-1 | same | — | — |
| venue-type-pub-1 | same | — | — |
| venue-type-beach-club-1 | same | — | — |

PASS. Both small and large files compared by SHA-256. New Plan-only sources are checked separately below.
PASS. Four regional Plan-only sources match main exactly. Other four reuse registered project illustrations.
Baseline e4200aa79d6e94d0ab1f56c199dbd3d5850921d8
