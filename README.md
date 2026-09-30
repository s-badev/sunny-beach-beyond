# Sunny Beach & Beyond

A bilingual (Bulgarian/English) coastal guide built with React, TypeScript, Vite, React Router, and Framer Motion. The active application has three pages:

- **/** — a photo-led introduction, four rhythm choices, four coastal chapters, a contemporary Nessebar walk, and a Plan link.
- **/discover** — area and topic filters, labeled search, inline place details, and saved stops.
- **/plan** — four example day rhythms, a separate saved-stop list (maximum four), practical checks, and links to the four area guides. It does not provide directions or a turn-by-turn route.

The nine former category URLs resolve inside the local single-page app: /vibes, /areas, /beaches, /nightlife, /notes, /map, /places, /routes, and /archive. They lead to the closest current content. Deployed redirect status codes have not been tested.

## Local development

Install dependencies with npm install. Start Vite with npm run dev. Run npm run build and npm run lint before review; npm run preview serves the production build.

## Phase 5 review — 2026-09-29

The production build and lint pass. The latest comparable Lighthouse 13.5.0 mobile lab run on local preview reported Performance 89/100 and Accessibility 100/100 for /. Earlier Phase 5 mobile runs reported 96/100 for /discover and /plan; desktop results are from that earlier phase. These are lab scores, not field Core Web Vitals. Exact settings, measurements, screenshots, and interaction results are in [docs/baseline.md](docs/baseline.md).

Discover results now adapt to one, two, or three visible entries; zero-result filters offer counted alternatives. A localized back-to-top button appears after scrolling on the long pages. The Elenite chapter uses two optimized WebP crops from the JPEG placed in the project; the original is preserved. Responsive image delivery reduced the homepage lab transfer by about 495 KB in both measured profiles compared with the intermediate Phase 5 run. The hero remains the only eager, high-priority image. The latest Vite entry chunk is 450.15 KB uncompressed (143.95 KB gzip), below the earlier warning threshold.

**Public release is blocked** until the owner provides original sources, authorship and publication rights for the photographs and verifies any exact-location claims. See [docs/media-credits.md](docs/media-credits.md). A physical screen-reader pass, actual browser 200% zoom, real-device testing, and deployed host redirects are still unmeasured. This checkpoint is work in progress and is not approval for publication or deployment.

This is a frontend-only guide. Saved stops exist in the current browser session; the examples are planning ideas, not live transport, booking, pricing, or verified Google Maps directions.
