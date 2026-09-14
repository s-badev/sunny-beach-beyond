# 🌊 Sunny Beach & Beyond

**An interactive coastal travel guide for Sunny Beach, Nessebar, Sveti Vlas and Elenite — Bulgaria's southern Black Sea coast.**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Open-00C7B7?style=for-the-badge&logo=netlify&logoColor=white)](https://REPLACE-WITH-YOUR-URL.netlify.app/)

[![React](https://img.shields.io/badge/React-UI-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-Build-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-Design%20System-38B2AC?logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![lucide-react](https://img.shields.io/badge/lucide--react-Icons-111827)](https://lucide.dev/)

Most guides treat Sunny Beach as one destination. It isn't. The experience changes
completely depending on which beach zone you pick, which town you base yourself in,
and whether you're there for nightlife, history, or quiet evenings.

This app presents the coast the way a local would explain it — as a set of connected
areas with real trade-offs between them — through an editorial interface built around
mood, area and route rather than a search box and a booking form.

---

## 📸 Screenshots

<!-- Replace these with real images. Put the files in docs/screenshots/ -->

| Hero & vibe selector | Interactive map preview |
| --- | --- |
| ![Hero](docs/screenshots/hero.png) | ![Map](docs/screenshots/map.png) |

| Beach zones | Then & Now archive |
| --- | --- |
| ![Beaches](docs/screenshots/beaches.png) | ![Archive](docs/screenshots/archive.png) |

---

## ✨ What it does

- **Vibe selector** — pick a mood, get a recommended area, first stop and route idea
- **Area guide** — Sunny Beach, Nessebar, Sveti Vlas and Elenite, each with practical local notes
- **Beach zone explorer** — different zones suit different kinds of beach day; drawer details for each
- **Nightlife guide** — beach bars, clubs, pool parties, cocktail bars, late-night food
- **Map-style place explorer** — filter by area and category, select a place, add it to a route
- **Local routes** — lightweight itineraries built from selected stops
- **Then & Now archive** — how the coastline has changed over time
- **Editorial visual direction** — glass UI, soft motion, hover and active states throughout

---

## 🧭 How a visit flows

```mermaid
flowchart TD
  A[Visitor opens Sunny Beach & Beyond] --> B[Hero section]
  B --> C[Choose a vibe]
  C --> D[Recommended area, first stop and route idea]
  B --> E[Explore areas]
  E --> F[Sunny Beach]
  E --> G[Nessebar]
  E --> H[Sveti Vlas]
  E --> I[Elenite]
  B --> J[Browse beach zones]
  J --> K[Open beach drawer details]
  B --> L[Explore nightlife]
  L --> M[View nightlife plan]
  B --> N[Open map preview]
  N --> O[Filter by area]
  N --> P[Filter by category]
  N --> Q[Select visible place]
  Q --> R[Add place to route]
  B --> S[Explore local routes]
  B --> T[Open archive section]
  T --> U[Compare Then and Now]
```

---

## 🏖️ The four areas

| Area | Role in the guide |
| --- | --- |
| **Sunny Beach** | Main resort strip — beaches, nightlife, practical first-time base |
| **Nessebar** | Historic old town, sea edges, walking routes, cultural contrast |
| **Sveti Vlas** | Marina views, calmer evenings, more polished coastal atmosphere |
| **Elenite** | Quieter northern edge, slower beach time, planned resort stays |

---

## 🗺️ The map preview

The map is a custom UI rather than an embedded provider — deliberately, because the
interesting problem here is state, not tiles.

It handles area and category filters, a live matching-places count, visible pins,
selected-place details, empty states when no place matches, and route stop selection
that persists as you change filters.

Building it this way meant solving the filter/selection interaction properly instead
of delegating it to a third-party widget, and it keeps the app dependency-free and
instant to load.

---

## 🧱 Tech stack

**React** · **TypeScript** (strict) · **Vite** · **Tailwind CSS** · **lucide-react**

Content lives in typed local data files (`areas.ts`, `places.ts`, `archive.ts`) with
shared types in `src/types/`, so adding a new area or place is a data change rather
than a component change.

---

## 📁 Structure

```bash
sunny-beach-beyond/
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── layout/
│   │   ├── sections/
│   │   └── ui/
│   ├── data/
│   │   ├── archive.ts
│   │   ├── areas.ts
│   │   ├── places.ts
│   │   └── index.ts
│   ├── types/
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── eslint.config.js
├── tsconfig.json
├── vite.config.ts
└── package.json
```

---

## 🚀 Running locally

```bash
npm install
npm run dev        # development server
npm run build      # production build
npm run preview    # preview the production build
```

---

## 🎯 Scope

Frontend only, by design. There is no backend, database or auth — the goal was to
build a polished, state-driven interface with a strong visual identity, not to
reimplement a booking platform.

---

## 🧩 Possible next steps

- Real map links for selected route stops
- More coastline photography
- Richer place detail panels
- More local notes per area

---

## 👤 Author

Built by **Stefan Badev** — React, TypeScript, interactive UI and editorial product design.

GitHub: [@s-badev](https://github.com/s-badev)
