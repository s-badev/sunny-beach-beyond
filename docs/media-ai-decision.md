# Media provenance and surface decision record — 2026-10-01

Read-only source/asset analysis at Git root `C:/Users/Administrator/SunnyBeachProjects/sunny-beach-beyond`, branch `redesign-phase3`, starting HEAD `b3aacf607d98bb2156a3bd5bc9fed4c48a3d676c`; the working tree was clean. This document records choices for the owner and makes none. No image, page, component, data record, kind, alt text or manifest was changed.

**Terminology.** “AI-origin declaration found” means a raw-byte detector found the text label `trainedAlgorithmicMedia`. Signatures were **not validated**. A label may be forged or stripped; its absence does not prove that a file is a photograph. The `media:check -- --release` gate checks whether provenance fields exist; passing it later would **not** clear rights or location claims for any image. Byte observations about a source PNG do not establish lineage to a WebP unless a permitted source record or build link names both.

## A. Seven PNG inputs with an AI-origin declaration found

I read each file without modifying it. Bytes and pixel dimensions below are from the current files (Sharp metadata); the marker context is a Latin-1 byte slice escaped to printable ASCII. **M1** is the exact same contiguous 154-byte span in all seven files, from `softwareAgent` through `c2pa.converted`:

`softwareAgent\xa2dnameigpt-imagegversionc2.0qdigitalSourceTypexFhttp://cv.iptc.org/newscodes/digitalsourcetype/trainedAlgorithmicMedia\xa2factionnc2pa.converted`

Here `\xa2` denotes one byte with value A2, not four bytes in the PNG. The readable strings name `gpt-image`, version `2.0`, the IPTC `trainedAlgorithmicMedia` label and an action named `c2pa.converted`. The bytes after this span also contain `c2pa.watermarked.unbound`. These are **unvalidated text observations**, not proof of who made the file, a validated action history, a valid C2PA signature, the date of creation, or an image-to-derivative link.

| Source path | Bytes | Pixels | Exact marker context | Adjacent raw `when` text |
|---|---:|---:|---|---|
| `src/assets/section-backgrounds/places-section-bg.png` | 2,486,407 | 1916×821 | M1 | `2026-06-23T00:00:00Z` |
| `src/assets/section-backgrounds/sunny-beach-archive.png` | 3,034,649 | 1586×992 | M1 | `2026-06-23T00:00:00Z` |
| `src/assets/section-backgrounds/sunny-beach-beachfront.png` | 2,883,800 | 1448×1086 | M1 | `2026-06-23T00:00:00Z` |
| `src/assets/section-backgrounds/sunny-beach-day-panorama.png` | 2,904,082 | 1448×1086 | M1 | `2026-06-23T00:00:00Z` |
| `src/assets/section-backgrounds/sunny-beach-nightlife.png` | 2,412,334 | 1672×941 | M1 | `2026-06-23T00:00:00Z` |
| `src/assets/section-backgrounds/vlas-marina.png` | 2,689,298 | 1672×941 | M1 | `2026-06-23T00:00:00Z` |
| `src/assets/sunny-beach-hero.png` | 2,643,313 | 1672×941 | M1 | `2026-06-13T00:00:00Z` |

Neither `places-section-bg.png` nor `sunny-beach-archive.png` has a statically found import into the current UI. `docs/PLAN.md` lists intended roles, which is not evidence of current rendering. No conversion mapping from these seven PNGs to the legacy WebPs is recorded in the empty generated manifest or CSV. An older credits row names `sunny-beach-hero.png` as a local parent for four hero WebPs; that row is reported in section B as a recorded claim, not a validated conversion link.

## B. Published assets, rights records and traceable rendering

**Method and limits.** I used `rg` on `src/`, `index.html`, CSS and project media scripts for literal image imports, `url(...)`, SVG references and asset paths. I followed the import chains through `guideMedia.ts`, `discoverMedia.ts`, `HomePage.tsx`, `DiscoverPage.tsx`, `PlanPage.tsx`, the image components, `guideContent.ts`, the empty `mediaManifest.generated.ts`, and the Commons conversion script. I read current file dimensions/bytes without changing files. This is static reachability, not a browser network trace or exhaustive runtime proof. `mediaForEntry(entry)`, `areaMedia[id]`, `rhythmMedia[rhythm]`, responsive `srcset` selection and future generated manifest imports are dynamic selections of statically named candidates. An unreferenced public file could still be requested by an unexamined dynamic path: **unverified dynamic use**. No complete-coverage claim follows from this search.

**Rights-record rule for this table:** `recorded` requires author, license **and** source URL in `media-src/credits.csv`; that CSV has only a header, so no row qualifies. `partial` means those fields occur together outside CSV in `src/data/discoverMedia.ts` for the two Commons works; this preserves their recorded license evidence without claiming a CSV record. `missing` means no complete rights triplet was found for that asset. `known source link` is filled only when a permitted credits record names a direct parent or a script explicitly names the input and output. A local parent named by an older credits row is a **recorded claim, not validated lineage or an original-rights record**. Filenames, dimensions, visual resemblance and derivative hashes are not used to infer other links.

| Published asset path | Pixels | Bytes | Known source link / unknown | Rights record | Rendered by (traceable) |
|---|---:|---:|---|---|---|
| `public/favicon.svg` | 48×46 | 9,522 | unknown | missing | `index.html` icon link; browser tab on `/`, `/discover`, `/plan` |
| `public/icons.svg` | no root dimensions (SVG symbol sprite) | 5,031 | unknown | missing | No static reference found; **unverified dynamic use** |
| `src/assets/optimized/beach-nessebar-commons-1200.webp` | 1200×800 | 343,896 | [Commons source](https://commons.wikimedia.org/wiki/File:South_Beach_u_Nessebru_u_Bugarskoj.jpg); input `South Beach u Nessebru u Bugarskoj.jpg` → `prepare-discover-media.mjs` | partial | `/discover` `beach-nessebar` result + dialog via `beachMedia`/`MediaSlot`; large candidate |
| `src/assets/optimized/beach-nessebar-commons-600.webp` | 600×400 | 85,616 | [same Commons source](https://commons.wikimedia.org/wiki/File:South_Beach_u_Nessebru_u_Bugarskoj.jpg); same explicit script input | partial | `/discover` `beach-nessebar` result + dialog; small candidate |
| `src/assets/optimized/beach-vlas-commons-1200.webp` | 1200×800 | 78,624 | [Commons source](https://commons.wikimedia.org/wiki/File:The_beach_in_Sveti_Vlas_(04).jpg); input `The beach in Sveti Vlas (04).jpg` → `prepare-discover-media.mjs` | partial | `/discover` `beach-vlas` result + dialog; large candidate |
| `src/assets/optimized/beach-vlas-commons-600.webp` | 600×400 | 23,688 | [same Commons source](https://commons.wikimedia.org/wiki/File:The_beach_in_Sveti_Vlas_(04).jpg); same explicit script input | partial | `/discover` `beach-vlas` result + dialog; small candidate |
| `src/assets/optimized/coast-beach-1200.webp` | 1200×900 | 184,742 | unknown | missing | `/` `RhythmPicker` beach; `/discover` `beach-south` result/dialog; `/plan` beach photo; large candidate |
| `src/assets/optimized/coast-beach-700.webp` | 700×525 | 76,548 | `docs/media-credits.md` records local parent `coast-beach-1200.webp`; underlying source unknown | missing | Same three surfaces; `/discover` Beaches view tile; small candidate |
| `src/assets/optimized/coast-day-1200.webp` | 1200×900 | 188,868 | unknown | missing | `/` Sunny Beach `CoastChapters`; `/discover` `area-sunny-beach`, `beach-north`, `place-north` result/dialog; `/plan` Sunny Beach coast link; large candidate |
| `src/assets/optimized/coast-day-700.webp` | 700×525 | 72,698 | `docs/media-credits.md` records local parent `coast-day-1200.webp`; underlying source unknown | missing | Same named surfaces; small candidate |
| `src/assets/optimized/coast-elenite-1200.webp` | 1200×607 | 94,460 | `docs/media-credits.md` records local parent `src/assets/section-backgrounds/elenite-coast-aerial.jpg`; external source/owner unknown | missing | `/` Elenite `CoastChapters` desktop; `/discover` `area-elenite`, `beach-elenite`, `place-elenite` result/dialog; `/plan` Elenite coast link; large candidate |
| `src/assets/optimized/coast-elenite-640.webp` | 640×480 | 56,894 | `docs/media-credits.md` records the same local parent; external source/owner unknown | missing | `/` Elenite chapter mobile; `/discover` Areas tile and three Elenite records; `/plan` Elenite coast link; small candidate |
| `src/assets/optimized/coast-marina-1300.webp` | 1300×732 | 132,598 | unknown | missing | `/` sunset `RhythmPicker` and Sveti Vlas chapter; `/discover` `area-sveti-vlas`, `place-marina` result/dialog; `/plan` sunset photo and Sveti Vlas coast link; large candidate |
| `src/assets/optimized/coast-marina-700.webp` | 700×394 | 45,752 | `docs/media-credits.md` records local parent `coast-marina-1300.webp`; underlying source unknown | missing | Same named surfaces; small candidate |
| `src/assets/optimized/coast-nessebar-1500.webp` | 1500×643 | 124,766 | unknown | missing | `/` old-town `RhythmPicker` and Nessebar chapter; `/discover` `area-nessebar`, `place-nessebar` result/dialog; `/plan` old-town photo and Nessebar coast link; large candidate |
| `src/assets/optimized/coast-nessebar-700.webp` | 700×300 | 27,786 | `docs/media-credits.md` records local parent `coast-nessebar-1500.webp`; underlying source unknown | missing | Same named surfaces; `/discover` Places view tile; small candidate |
| `src/assets/optimized/coast-night-1300.webp` | 1300×732 | 130,556 | unknown | missing | `/` night `RhythmPicker` + `PlanTeaser`; `/plan` night photo; large candidate |
| `src/assets/optimized/coast-night-700.webp` | 700×394 | 43,730 | `docs/media-credits.md` records local parent `coast-night-1300.webp`; underlying source unknown | missing | Same surfaces; `/discover` Night view tile; small candidate |
| `src/assets/optimized/hero-desktop-1440.webp` | 1440×810 | 147,782 | `docs/media-credits.md` records local parent `src/assets/sunny-beach-hero.png`; author/rights unknown | missing | `/` `CoastHero` responsive desktop source only |
| `src/assets/optimized/hero-desktop-1672.webp` | 1672×941 | 206,966 | `docs/media-credits.md` records the same local parent; author/rights unknown | missing | `/` `CoastHero`; `/discover` hero and `beach-central`, `place-central` result/dialog; large candidate |
| `src/assets/optimized/hero-desktop-960.webp` | 960×540 | 78,318 | `docs/media-credits.md` records the same local parent; author/rights unknown | missing | Same surfaces as 1672; small candidate |
| `src/assets/optimized/hero-mobile-640.webp` | 640×900 | 71,358 | `docs/media-credits.md` records the same local parent; author/rights unknown | missing | `/` `CoastHero` `<picture>` mobile source only |

The two Wikimedia Commons works are listed **separately** from the 22-file ledger because each work has two derivative files. Their script input names and source pages are traceable; neither original is in this working repository. Original pixel and byte figures below are **previously recorded** in `docs/media-credits.md`, not reread from off-repository scratch in this task.

| Commons work and source page | Repo derivative paths | Previously recorded original | Rights record | Traceable use |
|---|---|---|---|---|
| [The beach in Sveti Vlas (04)](https://commons.wikimedia.org/wiki/File:The_beach_in_Sveti_Vlas_(04).jpg), Андрей Романенко, CC BY-SA 4.0 | `src/assets/optimized/beach-vlas-commons-{600,1200}.webp` | 2592×1944; 2,032,555 bytes | **partial**: author/license/source URL in `discoverMedia.ts`, absent from `credits.csv` | `beach-vlas` card and dialog; conversion input/output named in `prepare-discover-media.mjs` |
| [South Beach u Nessebru u Bugarskoj](https://commons.wikimedia.org/wiki/File:South_Beach_u_Nessebru_u_Bugarskoj.jpg), Jeca22, CC BY-SA 4.0 | `src/assets/optimized/beach-nessebar-commons-{600,1200}.webp` | 3468×4624; 6,771,319 bytes | **partial** by the same CSV rule | `beach-nessebar` card and dialog; same explicit conversion script |

Prior Commons metadata/credit records remain in `docs/media-credits.md` and `src/data/discoverMedia.ts`. They do not establish independent geolocation and do not clear the missing provenance fields in the 22-file release gate.

## C. Current visitor-facing image surfaces

The rows follow the actual component binding. A Discover record is one row for **both** its result card and details dialog: `mediaForEntry()` supplies both through the same `MediaSlot`, with the same alt; the dialog additionally shows its title and details. This grouping does not omit the dialog. Responsive small/large URLs are the same surface, not separate claims. The quoted visible text and quoted alt below are evidence for **each row's** classification. The rule is applied to that surface's own BG/EN text and alt, not to the image filename or to its page position. “Named place” includes a specific named area/beach/venue and definite references to an old town or marina. “Neutral mood” requires no specific place in either language.

**Exact current alt values (BG / EN):**

| Code | BG `alt` | EN `alt` | Claim in alt |
|---|---|---|---|
| Ø | `""` | `""` | Decorative; no alt claim. |
| H | “Крайбрежен изглед от високо с извит плаж, сгради и море” | “Aerial coastal image with a curving beach, buildings, and sea” | Calls the image an elevated/aerial view. |
| E | “Изглед от високо към извит бряг и сгради под горист хълм, с море отвъд.” | “Aerial view of a curving shore and buildings below a wooded hillside, with sea beyond.” | Calls the image an elevated/aerial view. |
| RA | “Регионална крайбрежна снимка; точното място не е потвърдено.” | “Regional coastal photograph; the exact location is unverified.” | Calls it a photograph; flags location uncertainty. |
| RB | “Регионална крайбрежна снимка с плаж и море; точният плаж не е потвърден.” | “Regional coastal photograph with beach and sea; the exact beach is unverified.” | Calls it a photograph; flags stretch uncertainty. |
| V | “Пясък, сламени чадъри и дървена спасителна кула на плаж в Свети Влас.” | “Sand, thatched umbrellas and a wooden lifeguard tower at a beach in Sveti Vlas.” | Names a town-level beach. |
| N | “Море и пясъчен плаж отвъд скалист бряг на Южния плаж в Несебър.” | “The sea and a sandy beach beyond a rocky shore at South Beach, Nessebar.” | Names South Beach from the uploader identification. |

`src/data/discoverMedia.ts` declares `regional` for the area, regional beach and place records, and `actual` for the two Commons beach records. `guideMedia.ts`, `CoastHero`, `CoastChapters`, `RhythmPicker`, `PlanTeaser`, `PlanPage` and the Discover view tiles have **no media-kind field**; the `regional` declaration attached to a Discover record does not automatically transfer to another component using the same URL. The empty generated manifest contributes no active declaration. “No kind” below reports this code fact; it is not a claim about image origin.

The image claims in alt are listed explicitly above. Current surrounding visible text names areas and itinerary stops as quoted below, but does not itself say “this is a photograph” or “this is an aerial photograph”. Commons dialog figcaptions visibly include the author, linked source title, “CC BY-SA 4.0” and BG/EN “Изрязана, преоразмерена и конвертирана в WebP.” / “Cropped, resized and converted to WebP.” No current Discover card/dialog shows an AI illustration label for these active records.

| ID | UI surface and bound image family | Current alt | Quoted visible evidence, BG / EN | Declared kind | Classification and quoted evidence |
|---|---|---|---|---|---|
| H1 | `/` `CoastHero`; `hero-mobile`/`hero-desktop` | H | “Слънчев бряг. И отвъд.” / “Sunny Beach. And beyond.” | no kind | **names a real place**: “Слънчев бряг / Sunny Beach” |
| R1 | `/` `RhythmPicker` beach; `coast-beach` | Ø | “Плаж — Остани край една плажна ивица.” / “Beach — Stay by one stretch of sand.” | no kind | **neutral mood**: “една плажна ивица / one stretch of sand” is generic; alt `""` |
| R2 | `/` `RhythmPicker` old-town; `coast-nessebar` | Ø | “Старият град — Разходи се по улиците до морето.” / “Old town — Walk the lanes and sea edge.” | no kind | **names a real place**: definite “Старият град / Old town” implies a specific historic district |
| R3 | `/` `RhythmPicker` sunset; `coast-marina` | Ø | “Залез — Забави темпото край марината.” / “Sunset — Slow down near the marina.” | no kind | **names a real place**: definite “марината / the marina” |
| R4 | `/` `RhythmPicker` night; `coast-night` | Ø | “Нощ — Реши как ще се върнеш предварително.” / “Night — Decide the return before going out.” | no kind | **neutral mood**: “Нощ / Night” names no place; alt `""` |
| C1 | `/` `CoastChapters` Sunny Beach; `coast-day` | Ø | “Слънчев бряг” / “Sunny Beach” | no kind | **names a real place**: “Слънчев бряг / Sunny Beach” |
| C2 | `/` `CoastChapters` Nessebar; `coast-nessebar` | Ø | “Несебър” / “Nessebar” | no kind | **names a real place**: “Несебър / Nessebar” |
| C3 | `/` `CoastChapters` Sveti Vlas; `coast-marina` | Ø | “Свети Влас” / “Sveti Vlas” | no kind | **names a real place**: “Свети Влас / Sveti Vlas” |
| C4 | `/` `CoastChapters` Elenite desktop/mobile; `coast-elenite` | E | “Елените” / “Elenite” | no kind | **names a real place**: “Елените / Elenite”; E also claims an aerial view |
| T1 | `/` `PlanTeaser`; `coast-night` | Ø | “Плажният ден може да продължи с вечеря, разходка край марината...” / “A beach day can become dinner, a marina walk or a night out.” | no kind | **names a real place** under the conservative bilingual rule: definite BG “марината” |
| DH1 | `/discover` hero; `hero-desktop` | H | “Открий брега.” plus visible example “Старият Несебър” / “Discover the coast.” plus “Old Nessebar” | no kind | **names a real place**: visible “Старият Несебър / Old Nessebar”; H also calls it an aerial view |
| DV1 | `/discover` Areas view tile; `coast-elenite-640` | Ø | “Райони” / “Areas” | no kind | **neutral mood**: “Райони / Areas” names no particular area; alt `""` |
| DV2 | `/discover` Beaches view tile; `coast-beach-700` | Ø | “Плажове” / “Beaches” | no kind | **neutral mood**: “Плажове / Beaches” names no particular beach; alt `""` |
| DV3 | `/discover` Places view tile; `coast-nessebar-700` | Ø | “Места” / “Places” | no kind | **neutral mood**: “Места / Places” names no particular place; alt `""` |
| DV4 | `/discover` Night view tile; `coast-night-700` | Ø | “Вечер” / “Night” | no kind | **neutral mood**: “Вечер / Night” names no place; alt `""` |
| DG1 | `/discover` `area-sunny-beach` card **and** dialog; `coast-day` | RA | “Слънчев бряг” / “Sunny Beach” | regional | **names a real place**: “Слънчев бряг / Sunny Beach”; RA calls it a regional photograph |
| DG2 | `/discover` `area-nessebar` card and dialog; `coast-nessebar` | RA | “Несебър” / “Nessebar” | regional | **names a real place**: “Несебър / Nessebar”; RA photograph claim |
| DG3 | `/discover` `area-sveti-vlas` card and dialog; `coast-marina` | RA | “Свети Влас” / “Sveti Vlas” | regional | **names a real place**: “Свети Влас / Sveti Vlas”; RA photograph claim |
| DG4 | `/discover` `area-elenite` card and dialog; `coast-elenite` | RA | “Елените” / “Elenite” | regional | **names a real place**: “Елените / Elenite”; RA photograph claim |
| DG5 | `/discover` `beach-central` card and dialog; `hero-desktop` | RB | “Централен плаж, Слънчев бряг” / “Central Sunny Beach” | regional | **names a real place**: “Централен плаж, Слънчев бряг / Central Sunny Beach”; RB photograph claim |
| DG6 | `/discover` `beach-north` card and dialog; `coast-day` | RB | “Северен плаж, Слънчев бряг” / “North Sunny Beach” | regional | **names a real place**: “Северен плаж, Слънчев бряг / North Sunny Beach”; RB photograph claim |
| DG7 | `/discover` `beach-south` card and dialog; `coast-beach` | RB | “Южен плаж, Слънчев бряг” / “South Sunny Beach” | regional | **names a real place**: “Южен плаж, Слънчев бряг / South Sunny Beach”; RB photograph claim |
| DG8 | `/discover` `beach-nessebar` card and dialog; Commons Nessebar pair | N | “Плаж Несебър” / “Nessebar Beach”; dialog credit title “South Beach u Nessebru u Bugarskoj” | actual | **names a real place**: “Плаж Несебър / Nessebar Beach”; N names South Beach |
| DG9 | `/discover` `beach-vlas` card and dialog; Commons Vlas pair | V | “Плаж Свети Влас” / “Sveti Vlas Beach”; dialog credit title “The beach in Sveti Vlas (04)” | actual | **names a real place**: “Плаж Свети Влас / Sveti Vlas Beach”; V names Sveti Vlas |
| DG10 | `/discover` `beach-elenite` card and dialog; `coast-elenite` | RB | “Плаж Елените” / “Elenite Beach” | regional | **names a real place**: “Плаж Елените / Elenite Beach”; RB photograph claim |
| DG11 | `/discover` `place-north` card and dialog; `coast-day` | RB | “Северен плаж” / “North Beach” | regional | **names a real place**: “Северен плаж / North Beach”; RB photograph claim |
| DG12 | `/discover` `place-central` card and dialog; `hero-desktop` | RB | “Централен плаж, Слънчев бряг” / “Central Sunny Beach” | regional | **names a real place**: “Централен плаж, Слънчев бряг / Central Sunny Beach”; RB photograph claim |
| DG13 | `/discover` `place-nessebar` card and dialog; `coast-nessebar` | RA | “Старият Несебър” / “Old Nessebar” | regional | **names a real place**: “Старият Несебър / Old Nessebar”; RA photograph claim |
| DG14 | `/discover` `place-marina` card and dialog; `coast-marina` | RA | “Марина Диневи” / “Marina Dinevi” | regional | **names a real place**: “Марина Диневи / Marina Dinevi”; RA photograph claim |
| DG15 | `/discover` `place-elenite` card and dialog; `coast-elenite` | RA | “Залив Елените” / “Elenite Bay” | regional | **names a real place**: “Залив Елените / Elenite Bay”; RA photograph claim |
| P1 | `/plan` beach itinerary photo; `coast-beach` | Ø | “Семеен плажен ден” and stop “Централен плаж, Слънчев бряг” / “Family Beach Day” and “Central Sunny Beach” | no kind | **names a real place**: “Централен плаж, Слънчев бряг / Central Sunny Beach” |
| P2 | `/plan` old-town itinerary photo; `coast-nessebar` | Ø | “Историческа разходка в Несебър” / “History Walk in Nessebar” | no kind | **names a real place**: “Несебър / Nessebar” |
| P3 | `/plan` sunset itinerary photo; `coast-marina` | Ø | Stop “Марина Диневи” / “Marina Dinevi” | no kind | **names a real place**: “Марина Диневи / Marina Dinevi” |
| P4 | `/plan` night itinerary photo; `coast-night` | Ø | Stop “Зона Какао Бийч” / “Cacao Beach Area” | no kind | **names a real place**: “Зона Какао Бийч / Cacao Beach Area” |
| PC1 | `/plan` Sunny Beach coast link; `coast-day` | Ø | “Слънчев бряг” / “Sunny Beach” | no kind | **names a real place**: “Слънчев бряг / Sunny Beach” |
| PC2 | `/plan` Nessebar coast link; `coast-nessebar` | Ø | “Несебър” / “Nessebar” | no kind | **names a real place**: “Несебър / Nessebar” |
| PC3 | `/plan` Sveti Vlas coast link; `coast-marina` | Ø | “Свети Влас” / “Sveti Vlas” | no kind | **names a real place**: “Свети Влас / Sveti Vlas” |
| PC4 | `/plan` Elenite coast link; `coast-elenite` | Ø | “Елените” / “Elenite” | no kind | **names a real place**: “Елените / Elenite” |

The vector browser favicon is tab chrome rather than a photographic page surface. `index.html` points to it, and its source/rights remain unknown as listed in section B. `public/icons.svg` is a symbol sprite without a static page reference. Neither receives a photographic replacement decision in section D.

## D. Owner decision table by surface

These are **options**, not recommendations or approvals. A real-photo replacement requires the owner to establish the source, publication rights and any location claim, then review the crop and BG/EN alt in the actual UI. For the 15 Discover record surfaces, the existing intake pipeline accepts the **exact example JPG filename** below in `media-src/inbox/` (it also accepts JPEG, PNG and WebP extensions). The matching existing slot ID is the filename stem. After a separately approved intake, `mediaForEntry()` would prefer the generated media for **both** that record's result and dialog. No file is being placed there now.

For the other 23 surfaces, **no current slot or accepted filename exists for that surface**. “Add slot + binding” means a future implementation would have to define an appropriate slot and exact accepted filename, connect it to that component, record rights/location, and review its alt; this document deliberately does not invent a pipeline filename. The same legacy WebP may appear in several surfaces, but each row needs its own context review.

“Illustration UI” means a future BG/EN **visible AI-illustration label and illustration alt text**, with owner approval and source/rights review; the current intake holds every `ai-generated` declaration. This option is listed only where that surface's own text and alt are neutral. “Remove media” means a future UI change that removes the image and its media space while preserving the surrounding text and actions. Nothing is removed here. The owner columns intentionally remain blank.

| Surface ID | (1) Replace with a real photo: slot, exact expected filename and change | (2) Keep as an AI illustration: change | (3) Remove: change | Owner decision | Owner confirmed |
|---|---|---|---|---|---|
| H1 | No current slot/filename; add slot + `CoastHero` binding and review the Sunny Beach claim. | Unavailable: named-place surface. | Remove hero image and its media space. |  |  |
| R1 | No current slot/filename; add slot + beach `RhythmPicker` binding. | Illustration UI for the generic beach mood. | Remove beach tile image and its media space. |  |  |
| R2 | No current slot/filename; add slot + old-town `RhythmPicker` binding and review the old-town claim. | Unavailable: named-place surface. | Remove old-town tile image and its media space. |  |  |
| R3 | No current slot/filename; add slot + sunset `RhythmPicker` binding and review the marina claim. | Unavailable: named-place surface. | Remove sunset tile image and its media space. |  |  |
| R4 | No current slot/filename; add slot + night `RhythmPicker` binding. | Illustration UI for the generic night mood. | Remove night tile image and its media space. |  |  |
| C1 | No current slot/filename; add slot + Sunny Beach `CoastChapters` binding and review the place claim. | Unavailable: named-place surface. | Remove Sunny Beach chapter image and its media space. |  |  |
| C2 | No current slot/filename; add slot + Nessebar `CoastChapters` binding and review the place claim. | Unavailable: named-place surface. | Remove Nessebar chapter image and its media space. |  |  |
| C3 | No current slot/filename; add slot + Sveti Vlas `CoastChapters` binding and review the place claim. | Unavailable: named-place surface. | Remove Sveti Vlas chapter image and its media space. |  |  |
| C4 | No current slot/filename; add slot + Elenite `CoastChapters` desktop/mobile binding and review the place/aerial claims. | Unavailable: named-place surface. | Remove Elenite chapter image and its media space. |  |  |
| T1 | No current slot/filename; add slot + `PlanTeaser` binding and review the marina claim. | Unavailable: named-place surface. | Remove teaser image and its media space. |  |  |
| DH1 | No current slot/filename; add slot + Discover hero binding and review the named-place/aerial claims. | Unavailable: named-place surface. | Remove Discover hero image and its media space. |  |  |
| DV1 | No current slot/filename; add slot + Areas view-tile binding. | Illustration UI for the generic Areas tile. | Remove Areas tile image and its media space. |  |  |
| DV2 | No current slot/filename; add slot + Beaches view-tile binding. | Illustration UI for the generic Beaches tile. | Remove Beaches tile image and its media space. |  |  |
| DV3 | No current slot/filename; add slot + Places view-tile binding. | Illustration UI for the generic Places tile. | Remove Places tile image and its media space. |  |  |
| DV4 | No current slot/filename; add slot + Night view-tile binding. | Illustration UI for the generic Night tile. | Remove Night tile image and its media space. |  |  |
| DG1 | Slot `area-sunny-beach`; `media-src/inbox/area-sunny-beach.jpg`; replace Sunny Beach result + dialog media. | Unavailable: named-place surface. | Remove this result/dialog media and its space. |  |  |
| DG2 | Slot `area-nessebar`; `media-src/inbox/area-nessebar.jpg`; replace Nessebar result + dialog media. | Unavailable: named-place surface. | Remove this result/dialog media and its space. |  |  |
| DG3 | Slot `area-sveti-vlas`; `media-src/inbox/area-sveti-vlas.jpg`; replace Sveti Vlas result + dialog media. | Unavailable: named-place surface. | Remove this result/dialog media and its space. |  |  |
| DG4 | Slot `area-elenite`; `media-src/inbox/area-elenite.jpg`; replace Elenite result + dialog media. | Unavailable: named-place surface. | Remove this result/dialog media and its space. |  |  |
| DG5 | Slot `beach-central-sunny-beach`; `media-src/inbox/beach-central-sunny-beach.jpg`; replace Central Beach result + dialog media. | Unavailable: named-place surface. | Remove this result/dialog media and its space. |  |  |
| DG6 | Slot `beach-north-sunny-beach`; `media-src/inbox/beach-north-sunny-beach.jpg`; replace North Beach result + dialog media. | Unavailable: named-place surface. | Remove this result/dialog media and its space. |  |  |
| DG7 | Slot `beach-south-sunny-beach`; `media-src/inbox/beach-south-sunny-beach.jpg`; replace South Beach result + dialog media. | Unavailable: named-place surface. | Remove this result/dialog media and its space. |  |  |
| DG8 | Slot `beach-nessebar-beach`; `media-src/inbox/beach-nessebar-beach.jpg`; replace Nessebar Beach result + dialog media and update the credit to match the new source. | Unavailable: named-place surface. | Remove this result/dialog media and its space. |  |  |
| DG9 | Slot `beach-sveti-vlas-beach`; `media-src/inbox/beach-sveti-vlas-beach.jpg`; replace Sveti Vlas Beach result + dialog media and update the credit to match the new source. | Unavailable: named-place surface. | Remove this result/dialog media and its space. |  |  |
| DG10 | Slot `beach-elenite-beach`; `media-src/inbox/beach-elenite-beach.jpg`; replace Elenite Beach result + dialog media. | Unavailable: named-place surface. | Remove this result/dialog media and its space. |  |  |
| DG11 | Slot `place-north-beach`; `media-src/inbox/place-north-beach.jpg`; replace North Beach place result + dialog media. | Unavailable: named-place surface. | Remove this result/dialog media and its space. |  |  |
| DG12 | Slot `place-central-sunny-beach`; `media-src/inbox/place-central-sunny-beach.jpg`; replace Central Sunny Beach place result + dialog media. | Unavailable: named-place surface. | Remove this result/dialog media and its space. |  |  |
| DG13 | Slot `place-old-nessebar`; `media-src/inbox/place-old-nessebar.jpg`; replace Old Nessebar result + dialog media. | Unavailable: named-place surface. | Remove this result/dialog media and its space. |  |  |
| DG14 | Slot `place-marina-dinevi`; `media-src/inbox/place-marina-dinevi.jpg`; replace Marina Dinevi result + dialog media. | Unavailable: named-place surface. | Remove this result/dialog media and its space. |  |  |
| DG15 | Slot `place-elenite-bay`; `media-src/inbox/place-elenite-bay.jpg`; replace Elenite Bay result + dialog media. | Unavailable: named-place surface. | Remove this result/dialog media and its space. |  |  |
| P1 | No current slot/filename; add slot + beach `PlanPage` photo binding and review itinerary place claims. | Unavailable: named-place surface. | Remove beach itinerary photo and its media space. |  |  |
| P2 | No current slot/filename; add slot + old-town `PlanPage` photo binding and review the Nessebar claim. | Unavailable: named-place surface. | Remove old-town itinerary photo and its media space. |  |  |
| P3 | No current slot/filename; add slot + sunset `PlanPage` photo binding and review the marina claim. | Unavailable: named-place surface. | Remove sunset itinerary photo and its media space. |  |  |
| P4 | No current slot/filename; add slot + night `PlanPage` photo binding and review the Cacao Beach claim. | Unavailable: named-place surface. | Remove night itinerary photo and its media space. |  |  |
| PC1 | No current slot/filename; add slot + Sunny Beach `PlanPage` coast-link binding and review the place claim. | Unavailable: named-place surface. | Remove this coast-link image and its media space. |  |  |
| PC2 | No current slot/filename; add slot + Nessebar `PlanPage` coast-link binding and review the place claim. | Unavailable: named-place surface. | Remove this coast-link image and its media space. |  |  |
| PC3 | No current slot/filename; add slot + Sveti Vlas `PlanPage` coast-link binding and review the place claim. | Unavailable: named-place surface. | Remove this coast-link image and its media space. |  |  |
| PC4 | No current slot/filename; add slot + Elenite `PlanPage` coast-link binding and review the place claim. | Unavailable: named-place surface. | Remove this coast-link image and its media space. |  |  |

Of these 38 statically traceable bindings, **32 name or imply a real place** in their own visible text or alt, and six are neutral moods (`R1`, `R4`, `DV1`–`DV4`). This is a text/alt classification, not an image-authenticity judgment and not a preference among the three options.

## Unverified uses and remaining unknowns

- Literal imports and data bindings trace the uses above, but dynamic URL construction, string-assembled imports, unexamined code paths, and runtime responsive selection cannot be ruled out by this static search. In particular `public/icons.svg` has **unverified dynamic use**, and a future nonempty generated manifest could change Discover record media.
- For the 18 non-Commons published assets, some older credits rows name a local direct parent, but no lineage was independently validated here and their **ultimate source, author, license, signature status and rights** remain unknown. The unlinked source PNGs have no recorded conversion mapping to a published WebP; the hero PNG is only a parent **claim** in older credits. The raw-byte labels do not validate an image's origin; marker absence proves nothing.
- The two Commons works have separately recorded page/credit information and traceable conversion script inputs, but the required author/license/source URL triplets are absent from `media-src/credits.csv`. Location assertions and publication obligations require their own review. The release gate checks provenance fields rather than clearing any image rights.
- This was a read-only static inventory plus this document. No runtime browser or network request trace, visual/geographic validation, C2PA signature validation, owner decision or rights clearance was performed.
