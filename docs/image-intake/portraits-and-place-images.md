# Portrait and place illustration intake

Checked on 2026-12-12. Base origin/main e4200aa79d6e94d0ab1f56c199dbd3d5850921d8. The earlier portraits-and-place-cards, six-cards-new-portraits and route-cards-v2 branches are already ancestors of this base.

The owner describes the supplied files as generated illustrations. This records the owner declaration. Independent rights clearance and generator-signature validation were not performed.

## Source handling and image mapping

All 13 Downloads images were visually inspected. Eleven clear matches were copied byte-for-byte into the ignored local media-src/originals/portrait-and-place-images directory. The supplied files remain unchanged in Downloads. The two other portraits depict a donor-counter worker and bartender with different appearances from the established character images. Their opaque filenames do not identify a character, so they remain unmapped. Existing Zhoro and Vladi portraits are preserved.

Portrait derivatives use src/assets/characters/responsive/<id>-320.webp and <id>-640.webp, at 320x400 and 640x800. Originals under src/assets/characters remain intact. Missing or failed portraits use the existing navy/gold initial frame.

| Character | ID | Source |
| --- | --- | --- |
| Данчо | dancho | media-src/originals/portrait-and-place-images/Gemini_Generated_Image_q0ezgzq0ezgzq0ez.jpeg |
| Баба Руска | ruska | media-src/originals/portrait-and-place-images/Gemini_Generated_Image_mc7kmrmc7kmrmc7k.jpeg |
| Бай Митьо | mitko | media-src/originals/portrait-and-place-images/Gemini_Generated_Image_6au3326au3326au3.jpeg |
| Краси | krasi | media-src/originals/portrait-and-place-images/Gemini_Generated_Image_bz5yoabz5yoabz5y.jpeg |
| Жоро | zhoro | src/assets/characters/zhoro.webp |
| Кольо | kolyo | src/assets/characters/kolyo.webp |
| Ивета | iveta | media-src/originals/portrait-and-place-images/Gemini_Generated_Image_hcqj9thcqj9thcqj.jpeg |
| Влади | vladi | src/assets/characters/vladi.webp |
| Капитан Стоян | stoyan | src/assets/characters/stoyan.webp |
| Мариана | mariana | media-src/originals/portrait-and-place-images/Gemini_Generated_Image_2wah212wah212wah.jpeg |
| Сашко | sashko | src/assets/characters/sashko.webp |
| Нели | neli | src/assets/characters/neli.webp |
| Пепи | pepi | src/assets/characters/pepi.webp |
| Борко | borko | src/assets/characters/borko.webp |
| Петко | petko | src/assets/characters/petko.webp |
| Валя | valya | src/assets/characters/valya.webp |
| Диана | diana | src/assets/characters/diana.webp |
| Явор | yavor | src/assets/characters/yavor.webp |
| Ники | niki | src/assets/characters/niki.webp |
| Дейвид | david | src/assets/characters/david.webp |

Static place derivatives use src/assets/illustrations/responsive/place-<type>-640.webp and place-<type>-1280.webp, at 640x427 and 1280x853. They preserve the established 3:2 illustration crop. All original illustrations and pipeline publications remain intact.

| Place type | Source | Published variants |
| --- | --- | --- |
| beach-bar | media-src/originals/portrait-and-place-images/Gemini_Generated_Image_xpqhhuxpqhhuxpqh.jpeg | place-beach-bar-640.webp, place-beach-bar-1280.webp |
| beach-club-pool | src/assets/illustrations/place-beach-club-pool.webp | place-beach-club-pool-640.webp, place-beach-club-pool-1280.webp |
| cocktail-bar | media-src/originals/portrait-and-place-images/Gemini_Generated_Image_frt14tfrt14tfrt1.jpeg | place-cocktail-bar-640.webp, place-cocktail-bar-1280.webp |
| fish-harbor | src/assets/illustrations/place-fish-harbor.webp | place-fish-harbor-640.webp, place-fish-harbor-1280.webp |
| harbor-tavern | media-src/originals/portrait-and-place-images/Gemini_Generated_Image_tg81e4tg81e4tg81.jpeg | place-harbor-tavern-640.webp, place-harbor-tavern-1280.webp |
| harbor-terrace | media-src/originals/portrait-and-place-images/Gemini_Generated_Image_lwl4d5lwl4d5lwl4.jpeg | place-harbor-terrace-640.webp, place-harbor-terrace-1280.webp |
| nessebar-courtyard | src/assets/illustrations/place-nessebar-courtyard.webp | place-nessebar-courtyard-640.webp, place-nessebar-courtyard-1280.webp |
| night-beach-bar | src/assets/illustrations/place-night-beach-bar.webp | place-night-beach-bar-640.webp, place-night-beach-bar-1280.webp |
| pub | media-src/originals/portrait-and-place-images/Gemini_Generated_Image_nn1sgonn1sgonn1s.jpeg | place-pub-640.webp, place-pub-1280.webp |
| beach-breakfast | Existing generated manifest and recorded source, unchanged | place-beach-breakfast-03db60ec485b-1280.webp, place-beach-breakfast-03db60ec485b-640.webp |
| vine-tavern | Existing generated manifest and recorded source, unchanged | place-vine-tavern-5e9c6897ca53-1280.webp, place-vine-tavern-5e9c6897ca53-640.webp |
| main-street-grill | Existing generated manifest and recorded source, unchanged | place-main-street-grill-483d2fe3ace4-1280.webp, place-main-street-grill-483d2fe3ace4-640.webp |
| sea-view-cafe | Existing generated manifest and recorded source, unchanged | place-sea-view-cafe-78d4c22d567d-1280.webp, place-sea-view-cafe-78d4c22d567d-640.webp |
| crepes-waffles | Existing generated manifest and recorded source, unchanged | place-crepes-waffles-500e83c83df8-1280.webp, place-crepes-waffles-500e83c83df8-640.webp |
| icecream-promenade | Existing generated manifest and recorded source, unchanged | place-icecream-promenade-3f3dd9d1f6cd-1280.webp, place-icecream-promenade-3f3dd9d1f6cd-640.webp |
| old-town-lane-cafe | Existing generated manifest and recorded source, unchanged | place-old-town-lane-cafe-792591b521f1-1280.webp, place-old-town-lane-cafe-792591b521f1-640.webp |
| old-town-sea-terrace | Existing generated manifest and recorded source, unchanged | place-old-town-sea-terrace-ff88edb01a7b-1280.webp, place-old-town-sea-terrace-ff88edb01a7b-640.webp |
| beach-sunset-dinner | Existing generated manifest and recorded source, unchanged | place-beach-sunset-dinner-27e997fb4fca-1280.webp, place-beach-sunset-dinner-27e997fb4fca-640.webp |
| night-cocktail-neon | Existing generated manifest and recorded source, unchanged | place-night-cocktail-neon-660633f35b96-1280.webp, place-night-cocktail-neon-660633f35b96-640.webp |
| beach-dj-party | Existing generated manifest and recorded source, unchanged | place-beach-dj-party-778971b1af85-1280.webp, place-beach-dj-party-778971b1af85-640.webp |

| Copied source | SHA-256 |
| --- | --- |
| Gemini_Generated_Image_q0ezgzq0ezgzq0ez.jpeg | 5aea085bd9aa0507c2fb4dfa0a1a396abbbc337e2ed1e41655b4e093b1d627cd |
| Gemini_Generated_Image_hcqj9thcqj9thcqj.jpeg | 5bd7f490677ef328e353e2dfc56451cfa9873ad5fe3fbfe31b44ca25ac99af0d |
| Gemini_Generated_Image_bz5yoabz5yoabz5y.jpeg | 449e86e82d1b41ab4dd1cf62df2c353bfe55eb368062a49666b1a2db27a73fff |
| Gemini_Generated_Image_2wah212wah212wah.jpeg | afb68ddcd639f8c5c62b6e867dbb1cc24357926ae12bfd8fa693891b68fe9071 |
| Gemini_Generated_Image_6au3326au3326au3.jpeg | a7764aa6c6756373f985211ef6ed448954b56977a2f6cac6440b4b95c3df23ae |
| Gemini_Generated_Image_mc7kmrmc7kmrmc7k.jpeg | 62a37953ef5119b27dfc62833d4a50cdddb3871f0ee7d4114bc1575f7d3aae0d |
| Gemini_Generated_Image_xpqhhuxpqhhuxpqh.jpeg | f752d5df2dcf578181389f44df2d1eb7a9a938c3a9b6826201024edaf9a41fd5 |
| Gemini_Generated_Image_frt14tfrt14tfrt1.jpeg | 863e180b903e66a99a12e4d499994871bcafe7b4456b24be9a5d70061ebad561 |
| Gemini_Generated_Image_tg81e4tg81e4tg81.jpeg | f0c742f9a0a00ab523e8858498cda70c46e2d5d5d121ff66a9d3b5d2e1deaa76 |
| Gemini_Generated_Image_lwl4d5lwl4d5lwl4.jpeg | d7276aac9d0d6b4ad23ef2ea2e4d052086266bb0932951838746faf1e2bbb712 |
| Gemini_Generated_Image_nn1sgonn1sgonn1s.jpeg | 2f13e8fd57651312fc9a02ecebb6824d90d58af179a94f106a7debb2e51369ed |

Unused Downloads files are Gemini_Generated_Image_4fpbdf4fpbdf4fpb.jpeg and Gemini_Generated_Image_md3y0smd3y0smd3y.jpeg. No new portrait or illustration was invented.

## Integration and size

The actual base places the 20 generic place-type cards in /plan. Their existing location and records are retained. The generic cocktail-bar illustration is also integrated into the existing Discover cocktail-bar category and its detail. Discover geographic destinations keep their own images. No named venue, Maps action or AI-photo credit was found in the rendered Discover results and details. Existing truthful Illustration and Illustrative photo labels are retained.

All portrait contexts use responsive sources. The first grid row loads eagerly according to the existing 2/3/4-column breakpoints. Subsequent portraits, comparison avatars and place cards are lazy, with asynchronous decoding and explicit dimensions. Decorative duplicate avatars have empty alt text. Comparison portraits and full portraits have localized name/role alt text.

Downloads total 38494503 bytes. Eleven selected source JPEGs total 32970019 bytes. Their two-size derivatives total 1392988 bytes. Across all 29 optimized images, the previous served originals total 6200108 bytes, and the 58 added variants total 3234484 bytes. The large variants total 2321158 bytes. Maximum new large variant is 120478 bytes. Eleven existing manifest-backed place types reuse their current 640/1280 variants.

## Verification and limitations

- Build, lint, media:check and git diff --check exit 0. Build retains the existing >500 kB chunk warning. media:check reports existing legacy unknown provenance. There is no npm test script in package.json.
- Forty normal browser cases covered BG/EN at 1280 and 390 CSS px, all 20 character portraits, Mitko/Neli dialogs, comparison portraits, every Discover view and its details, and all four Plan rhythms. No broken images or console errors were observed during normal visits.
- A separate controlled missing-image test confirmed a same-size D monogram. Removing image sources and restoring them on all 20 portrait frames produced 0 px frame-height change at both widths. These checks do not claim zero page-wide CLS. Font loading, dialogs and scripted navigation can move other content.
- Settled initial pages had zero horizontal overflow. Scrolling the mobile Beaches list exposes an existing shoreline-rail__marker overflow, reaching 79 px in both base and current code. This unrelated layout issue remains.
- Local Supabase environment settings are absent. Tests used the existing bundled answer fallback. Live Supabase answers were not changed or independently verified.
- Port 8082 belongs to PID 17588 in the SunnyBeachProjects clone. Review for this branch is on 127.0.0.1:8083, PID 8808. Ports 8080, 8081 and 8082 were preserved.
- Local, uncommitted visual evidence is in %TEMP%/sbb-image-review-LQc8ZL, containing guess-1280.webp, guess-390.webp, discover-1280.webp, discover-390.webp, plan-1280.webp, plan-390.webp and results.json. These machine-local artifacts are supplemental. The reproducible viewport, route and data coverage is recorded above.
