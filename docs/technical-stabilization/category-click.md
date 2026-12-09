# Discover category pointer repair — 2026-10-07

Starting state: `redesign-phase3` at `0c8f44ea327d8c8346fc05311293b9bdf6af7be9`; only `docs/creative-pass/discover-stage1/` was untracked. Test browser: local production preview, Headless Chrome 154, CDP `Input.dispatchMouseEvent` move/press/release at actual link coordinates. The [focused harness](category-pointer.mjs) uses DOM inspection only to choose and record coordinates; category activation is **real pointer input**, not `element.click()` or a dispatched synthetic DOM click.

## Cause proven before editing

At BG 1440 px, the intended **Beaches** link centre was `(550.5, 700)`. Before the click, `/discover?view=areas` and Areas selected. `document.elementFromPoint()` returned `button#guide-trigger-area-elenite.discover-result__trigger`. The first six `elementsFromPoint()` entries were the Elenite, Sveti Vlas, Nessebar and Sunny Beach result triggers, then the intended `.discover-view` link and its `.discover-views` nav. The Elenite button's own box was at `x=696.5`, `y≈2074` with its card at `y≈1972`, far below the pointer. After the real click, the URL was `/discover?view=areas&detail=area-elenite`, Areas stayed selected, and the Elenite dialog opened.

At EN 390 px, clicking **Evening** at `(287.5, 241.484375)` likewise hit `#guide-trigger-area-elenite` and produced the same `detail` URL. All 52 sampled centre/edge/return category clicks failed before the fix. The `onClick` of the Elenite result title in `DiscoverPage.tsx` called `openDetails(area-elenite, …)`, which added `detail=area-elenite`; the category link handler was never reached. This proves a pointer hit-boundary defect, not a category state or router defect. The dialog's temporary travel layers already had `pointer-events: none` and were not present in these initial failures.

Responsible rule: `.discover-result__trigger::after { position: absolute; inset: 0; content: ''; }` in `DiscoverPage.css`. The common `.discover-result` lacked `position: relative`; only Beaches added it. For Areas, the absolute full-card overlay therefore used a larger containing block, and the later Elenite trigger painted above the category controls. The correction gives every `.discover-result` its own positioned containing block and removes the redundant Beaches declaration. The whole-card target remains within its individual card.

## Final production-preview checks

Current source record totals, read through the project's loader: Areas **4**, Beaches **6**, Places **7**, Evening (`night`) **4**.

| Language / viewport | Category pointer clicks | Resulting URLs and counts |
| --- | ---: | --- |
| BG / 1440 px | 13/13 | `?view=areas` 4; `?view=beaches` 6; `?view=places` 7; `?view=night` 4 |
| BG / 390 px | 13/13 | Same URLs and counts |
| EN / 1440 px | 13/13 | Same URLs and counts |
| EN / 390 px | 13/13 | Same URLs and counts |

Each row includes the centre and both 10%/90% edge points of all four choices, plus Beaches after scrolling to Elenite and back. **52/52** real-pointer category cases passed: correct selected view, expected count, no active dialog or unintended `detail` parameter. After opening and closing Elenite, captured `pointerdown` and `click` targets were `.discover-view`, and the resulting URL was `/discover?view=night` in all four language/viewport combinations.

The same focused run passed **48/48** additional checks: real-pointer opening of each of the four area cards to its own `detail` URL; Escape removes `detail`, closes the dialog and leaves no travelling layer; category use after closing Elenite; rapid category changes settle on Night; Back returns to Places and Forward to Night; keyboard Enter activates Beaches. Existing POP scroll restoration was allowed to settle before the test deliberately returned to the category row. An intermediate test clicked a coordinate while restoration was still moving the viewport and hit Elenite at its new location; actual event logs identified this as a test setup race, not a remaining overlay.

`npm.cmd run build`, `npm.cmd run lint`, `git diff --check` and staged diff check: exit **0**. No visual design, copy, media, route or dialog transition change. Physical touch devices, Safari/Firefox and screen-reader speech were not measured. The untracked Stage 1 directory was preserved; no push or deployment.
