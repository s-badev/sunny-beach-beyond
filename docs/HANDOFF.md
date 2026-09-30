# Handoff — redesign-phase3 (updated 2026-10-01)

This is the current state of the branch after the Plan venue section. It replaces the earlier version of this file, which described checkpoint d0d3afa, before the saved-stop removal. Only what was checked against the source or run is stated as fact. Full evidence is in [baseline.md](baseline.md), under "Plan 'A drink in the area' venues".

## Repository state

| | |
|---|---|
| Branch | `redesign-phase3`, tracking `origin/redesign-phase3` (at c6d1060) |
| Base before this task | `c6d1060`, "Record verified local checkpoint status" |
| This task | one local commit on top of c6d1060; its hash is given in the task report. Not pushed or deployed. |
| `origin/main` (local tracking ref) | `ce94e48` |

The chain e02556e → db043eb → 382504a → b281d6b → c6d1060 contains the saved-stop removal, the coast guides, the Plan motion and the docs. It had already been pushed to `origin/redesign-phase3` before this task.

## Done (checked against source)

- **Saved-stop workflow removed.** A grep of `src/` for `selectedStops`, `SavedStop`, `onAddStop`, `onRemoveStop` and the saved-stop copy keys finds nothing.
- **Discover:** photographic area cards and one shared detail panel.
- **Plan:** four URL-driven rhythms (`?rhythm=beach|old-town|sunset|night`), each with its own photo and example.
- **Plan destination links:** the earlier table-like list has been replaced by the photographic "Continue along the coast" section (`#map`), with four Discover area links.
- **Plan "A drink in the area" / "За по питие в района":** appears immediately before "Continue along the coast", with 2 / 1 / 2 / 2 approved venues by rhythm.
  - Data is in `src/data/planVenues.ts`: name, area, optional operator address (Sale Marino only), BG/EN description, `mapsUrl`, `mapsKind: "search"`, source, and `checkedAt`.
  - Each venue has an "Open in Google Maps" search link. None is a verified pin, and there is no embed or API key.
- **Plan motion:** the itinerary and venues animate from opacity 0.72 on rhythm changes, alongside the photo cross-fade. The effect is skipped under reduced motion.
  - The earlier `initial`-based animation never actually ran, because RouteTransition's `AnimatePresence initial={false}` blocks it. This task corrected that; details are in baseline.md.
- **Still in place:** BG/EN via `useCopy()`, client-side legacy URL redirects (`src/lib/legacyRoutes.ts`) and BackToTop.

## Pending (not implemented)

- **D1–D6 documentation is still missing:** docs/VISION.md has no section 0.0. The venue task went ahead under a one-time owner waiver, and nothing was invented.
- **Homepage coastal map (E18):** not started. There is no `src/motion/` and no GSAP dependency.
- **Maps with verified context:**
  - The venue links are searches only.
  - `googleMapsUrl` values in `src/data/places.ts` are still not rendered anywhere.
  - No exact pins have been verified, including the candidate place ID for KIMBO.
- **Server-side redirects:** `public/_redirects` holds only the SPA fallback `/* /index.html 200`. PLAN.md's Netlify 301 rules are absent.
- **Hardcoded strings:** `src/App.tsx` still hardcodes the skip-link and loading text in BG/EN instead of using `useCopy()`.

## Validation run for this task

All results are from the final state:

| Check | Result |
|---|---|
| `npm.cmd run build` | exit 0 |
| `npm.cmd run lint` | exit 0 |
| `git diff --check` | exit 0 |
| `node docs/creative-pass/verify-plan-venues.mjs` | 183/183 checks pass, against `vite preview`, BG/EN at 360 and 1440 px ([results JSON](creative-pass/plan-venues-verification.json)) |

The browser check covered:
- the four rhythms with their URL parameters and venue counts
- refresh, back/forward and rapid changes
- motion sampled frame by frame, and reduced motion
- keyboard focus on the Maps links
- the exact Maps URLs and accessible names
- 44 px targets
- layout with no overflow or reserved space
- BackToTop overlap

Not run: screen reader, physical devices, 200% zoom, 390 and 768 px widths for the venue section, Lighthouse, and any check of a deployed build. The Google Maps search URLs answered HTTP 200 to a plain request, but the place each search resolves to was not checked.

## Evidence

- Script and results: `docs/creative-pass/verify-plan-venues.mjs`, `docs/creative-pass/plan-venues-verification.json`
- Captures: `docs/creative-pass/plan-venues-{before,after}-{beach-en-1440,old-town-en-1440,old-town-bg-360,night-bg-360}.jpg`. The "before" images are a real build of c6d1060, not reconstructions.
- Earlier evidence: `docs/creative-pass/` and `docs/baseline/`, indexed in [baseline.md](baseline.md)

## Deployment

Checked on 2026-09-30 at d0d3afa; the repo files were re-checked today.
- The only deploy-related file is `public/_redirects`, a Netlify-style SPA fallback.
- There is no `netlify.toml`, no `vercel.json` and no `.github/` workflows.
- GitHub showed 0 deployments, 0 environments and 0 commit statuses or checks on `main` and `redesign-phase3`.
- There is no evidence of automatic deployment. A host connected outside GitHub's view cannot be ruled out.

## Known limitations

- **Public release is blocked:** photograph source, authorship, location and publication rights are unverified. See [media-credits.md](media-credits.md).
- **KIMBO:** its operator page (Facebook) returned an HTTP 400 error page, so operator identity and current operation are unverified. Its Waze street address and the Glarus landmark are deliberately not displayed.
- **Palm Beach and The Funny Pub:** sourced from sunnybeachrestaurants.com. Whether that site is the operator or a group portal was not independently established.
- **Seasonal opening:** not verified for any venue. The page tells visitors to check hours and prices on site.
