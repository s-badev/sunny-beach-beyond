# Discover reference study — proposal for owner review

**Date:** 2026-10-06. **Scope:** observations and proposed rules only; no prototype or application change. The examined checkpoint was `82ec991` on `redesign-phase3`, clean before this document. Project references: [PLAN §2](../PLAN.md), [VISION §2](../VISION.md), and the latest [HANDOFF](../HANDOFF.md). `DESIGN-RESET.md` was absent at the repository root and under `docs/`; it is not treated as approved design law.

## Method and limits

I inspected the live reference URLs below and local `/discover` in headless Chrome at **1440 × 900** and **390 × 844 CSS px**, DPR 1, without throttling. DOM rectangles are rendered measurements rounded to whole CSS pixels; visual descriptions are judgments from captured frames. Off-screen carousel elements and content covered by a loader are excluded as visual evidence. The current-site frames are in English. KUBE and Faith consent overlays were dismissed; ERA mobile's panel still covers the bottom of its hero frame. Motion was sampled only where stated; still frames alone establish neither timing nor smoothness. This is a lab inspection, not device or user research.

## Current Discover diagnosis

| Location | Observed state | Design question for a future prototype |
| --- | --- | --- |
| Four view choices | Consistent small photographic thumbnails; results below have much stronger and more varied image scales. The controls are usable, but category selection is less photo-led than PLAN §2 describes. | Can each choice show its subject more clearly while remaining compact navigation? |
| Areas | Four peer destinations have distinct crops and placements: sampled desktop media about **667 × 500**, **833 × 357**, **722 × 407**, **667 × 337**; mobile is image-first. Names and actions remain legible. | Keep geographic variety without letting photo size alone imply unequal destination status. |
| Beaches | A **845 × 476** desktop lead gives way to about **582 × 437** supporting photos; mobile is **390 × 220** then offset **294 × 221** frames. The sampled desktop gap from lead card bottom to next card top is about **170 px**. | Test whether this pause helps the journey or delays scanning. |
| Places | Each area's first record gets a **400 × 300** desktop image and large title; later rows have **220 × 147** media. On mobile, **350 × 263** versus about **156 × 126**. Generic illustrative “Simple food pause” leads Sunny Beach while named North/Central Beach records are compact. | The lead is chosen by record order. Define a content reason for emphasis or show peers as a list. |
| Evening | A **737 × 491** desktop lead on navy precedes three **395 × 263** choices along a gold line. Mobile has a **390 × 260** lead and native swipe with the next item visible. The first category, “Night Clubs,” gets the lead by order. | Retain the distinct mood and swipe; explain lead priority. |
| Open details | Area detail is a large reading surface with a substantial photo; beach compact detail is a smaller photo-and-copy panel. Mobile area detail fills the viewport, while compact detail is inset. | Keep their different information depth rather than forcing identical cards. |

**Asset quality versus layout:** These are layout measurements, not proof of sharpness. The current HANDOFF separately records shallow Nessebar/Elenite sources and DPR 2 density limits. A generic “Illustrative photo” or shallow original is an asset/provenance constraint; a larger grid cannot make it place-specific or sharper. Images below the first viewport can still be lazy-loading; temporary `naturalWidth: 0` there was not classified as a missing file. No rights or precise location are inferred from pixels.

## Live references

### [Son Daven](https://sondaven.com/en) — section rhythm and place

| Observed moment | Measured or estimated properties | Why it works | Principle applicable to Discover | Proposed Discover frame |
| --- | --- | --- | --- | --- |
| Desktop/mobile opening-content attempt | **Limitation:** after repeated waits and a scroll attempt, the rendered page remained on its full-viewport loading treatment at both widths. Later headings exist in HTML but were not visibly inspectable. | Later section rhythm and place-making **cannot be judged from this live session**. PLAN §2 records earlier project research, not a fresh observation here. | No Son-derived visual rule asserted. Avoid a blocking preloader, as PLAN already says. | None until usable live or owner-supplied visual evidence exists. |

### [KUBE Saint-Tropez](https://www.kubehotel-saint-tropez.com/fr) — photographic categories

| Observed moment | Measured or estimated properties | Why it works | Principle applicable to Discover | Proposed Discover frame |
| --- | --- | --- | --- | --- |
| Room-category introduction | Measured desktop centered heading about **807 × 49** at x≈309; visible pair of about **710 × 710** photos across nearly full width. Mobile heading about **356 × 84**, first image about **386 × 483**. | A short heading sets the group; large imagery differentiates subjects. Mobile retains a readable subject rather than a thumbnail. | Give four Discover choices stronger subject cues while keeping them navigation. | Four-view selector at 1440/390. |
| Experiences row | Measured four desktop portrait frames about **354 × 564**. Mobile shows one about **356 × 567** plus a sliver of the next. | Repeated supporting scale communicates a set; the sliver announces more horizontal content. | Let support images form a coherent family under one lead. | Evening supporting sequence and mobile cue. |

### [ERA Residence](https://www.era-residence.com/) — photography and type

| Observed moment | Measured or estimated properties | Why it works | Principle applicable to Discover | Proposed Discover frame |
| --- | --- | --- | --- | --- |
| Hero after introductory slate | Measured desktop photo field about **1397 × 857**; mobile photo fills viewport width. In a direct wheel sample the dark title slate gave way to the photograph; duration was not measured. Mobile type sits against quiet blue while architecture/pool occupy lower space. | Text and photo have distinct jobs: words read against a quiet field, scene carries atmosphere. | Keep large area names/copy in a legible zone; enlarge only when our source supports it. | Areas lead and area detail. |
| Coastal-type interlude | **Mobile visibly inspected:** heading about **345 × 130** at x≈23 on a light field. Desktop target stayed off-screen during controlled scrolling; its DOM size is not visual evidence. | Mobile title breathes between visual chapters; desktop effect is unassessed. | A quiet interval may help only if it groups real results. | Possible Areas handover, subject to content purpose. |

### [Faith Ibiza](https://faithibiza.com/) — distinctive mood

| Observed moment | Measured or estimated properties | Why it works | Principle applicable to Discover | Proposed Discover frame |
| --- | --- | --- | --- | --- |
| Beach/lifestyle statement | Measured first heading about **1100 × 59** desktop and **257 × 70** mobile; contrasting script words overlap it on a pale field. Lifestyle photo sits below/right on desktop. | Typographic change makes the next mood obvious before its image. | Distinguish Evening with our existing navy/cream/gold, without adopting script type or teal. | Evening entry/lead. |
| Activity-link cluster | **Visual estimate:** one desktop photo roughly **660 px** wide among smaller items; mobile wide photo roughly **330 px**, then smaller items with nearby labels. | Relative size distinguishes a main activity from alternatives. | Let Evening lead outrank support only when content justifies it. | Evening lead and supporting programme. The inspected image is daytime; a nocturnal Faith section was **not** verified. |

## Proposed Discover rules — for review, not implementation

1. **Name the image role first.** A *lead* anchors one view/group with the strongest photo/type pairing; *supporting* items are distinct alternatives at a smaller shared scale; *list* items enable fast comparison with compact or no imagery. Choose the lead for content value, not data order.
2. **Keep destination peers equal.** Areas can retain different crops and placements, but name, one-sentence reason and action must be equivalently clear. Photo area must not silently imply rank.
3. **Use a consistent text spine.** Align title, short description and action within a view; place type on a quiet field or tested scrim, not an unpredictable busy crop. Retain serif names, tracked eyebrows and gold action treatment.
4. **Make view navigation photographic but subordinate.** Each view choice should show a recognizable distinct subject at both widths, with label and count immediately readable. The selected result stays the visual lead.
5. **Make Places comparison-first.** Give an area-group lead only to a record that earns emphasis; otherwise list peers. A generic image keeps its illustrative label and never suggests a specific establishment.
6. **Give Evening its own field, not a borrowed palette.** Retain navy/cream/gold, one justified lead and a coherent supporting set. Mobile next-item visibility and touch/keyboard access make the horizontal choice clear.
7. **Let source resolution bound frame size.** A proposed crop needs source pixels appropriate to rendered size and target DPR, plus stated attribution/location status. Reduce exposure for shallow sources; do not upscale to imitate a reference dimension.
8. **Use spacing to mark meaning.** Distinguish lead from support and one real group from the next; test the current Beaches pause. Avoid ERA-like empty interludes without content to organize.
9. **Preserve two detail depths.** Area details can remain large reading surfaces; compact beach/place/evening details stay concise. Shared focus, labels and actions may relate them without making identical cards.

| Reference observation | Proposed rule | Future prototype frame | Constraint / reason not to copy |
| --- | --- | --- | --- |
| KUBE category photos and experience row | 1, 4 | View selector, lead/support examples | Hotel proportions are not mandatory; guide choices need counts, focus and URL state. |
| KUBE's mobile next-frame cue | 6 | Evening supporting sequence | Keep existing native swipe and keyboard access; no new carousel system. |
| ERA's quiet type zone beside a place image | 2, 3, 7 | Areas and area detail | No scroll control, branding or oversized crop; local media limits apply. |
| ERA's mobile text interval | 8 | Areas handover if content warrants it | Decorative blank space slows a guide; desktop moment was not visibly inspected. |
| Faith's type/mood shift and uneven photo scale | 1, 3, 6 | Evening entry and lead/support | Its script, teal and Ibiza subjects do not belong to this guide. |
| Current Places lead and two detail depths | 5, 9 | Places group and both dialogs | Do not flatten to the older VISION K11 PhotoCard/ChartCard grid. |
| Son's post-loader sections | No live rule | Revisit after usable evidence | The loader prevented inspection; PLAN's prior description is not a measurement. |

**Conflict check:** None of these nine proposals replaces the approved homepage navy/cream/gold palette, serif/editorial hierarchy or soft photographic handovers. Faith's teal/script and ERA's scroll control would conflict and are excluded. Older VISION K11/§6 prescribes uniform PhotoCard/ChartCard sizes; rules 1, 5 and 9 follow the *current* differentiated Discover checkpoint and would conflict if that older prescription were reapplied. `DESIGN-RESET.md` is absent, so conflict with that proposal is **unknown**.

## Frame index and uninspected items

All frames are **outside the repository** in `C:\Users\Administrator\SunnyBeachProjects\_reference-study\`; names below are exact paths relative to that folder. No third-party screenshot, asset, code or wording is committed.

| Site | 1440 px frames | 390 px frames |
| --- | --- | --- |
| Son (loader evidence) | `son-prologue-1440.jpg` | `son-prologue-390.jpg` |
| KUBE | `kube-categories-1440.jpg`, `kube-experiences-1440.jpg` | `kube-categories-390.jpg`, `kube-experiences-390.jpg` |
| ERA | `era-hero-1440.jpg` (slate), `era-photo-type-1440.jpg` (after scroll) | `era-hero-390.jpg`, `era-coast-390.jpg` (consent at lower edge) |
| Faith | `faith-feeling-1440.jpg`, `faith-party-1440.jpg` | `faith-feeling-390.jpg`, `faith-party-390.jpg` |
| Current Areas | `current-areas-1440.jpg`, `current-detail-areas-1440.jpg` | `current-areas-390.jpg`, `current-detail-areas-390.jpg` |
| Current Beaches | `current-beaches-1440.jpg`, `current-detail-beaches-1440.jpg` | `current-beaches-390.jpg`, `current-detail-beaches-390.jpg` |
| Current Places | `current-places-1440.jpg` | `current-places-390.jpg` |
| Current Evening (`view=night`) | `current-night-1440.jpg` | `current-night-390.jpg` |

**Not inspected or established:** Son's post-loader sections; ERA's desktop coast interlude beyond its controlled-scroll hero; a truly nocturnal Faith section; reference motion timing and transition smoothness; physical devices, other browsers, DPR 2 visual quality; `DESIGN-RESET.md` (absent).
