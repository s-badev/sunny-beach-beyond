# 🌊 Sunny Beach & Beyond — A Coastal Field Guide to Bulgaria

[![Explore the guide](https://img.shields.io/badge/Explore%20the%20Guide-10%20Views-036C7B?style=for-the-badge)](#-implemented-views)
[![Run locally](https://img.shields.io/badge/Run%20Locally-Vite-646CFF?style=for-the-badge)](#-local-development)

[![React 19](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript 6](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite 8](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS 4](https://img.shields.io/badge/Tailwind%20CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![BG / EN](https://img.shields.io/badge/Interface-BG%20%2F%20EN-145E75)](#-highlights)

> **Слънчев бряг и наоколо.** Двуезичен интерактивен пътеводител за Слънчев бряг, Несебър, Свети Влас и Елените. Избери как искаш да прекараш деня, разгледай плажовете и местата наоколо и подреди до четири спирки за свой маршрут.

**Sunny Beach & Beyond** is a browser-based travel guide to four destinations on Bulgaria’s southern Black Sea coast. Start with a beach day, a walk through Old Nessebar, a quiet marina evening or a night out. The guide suggests where to begin, explains how nearby areas differ and lets you put a day together from individual stops.

---

## 🖼️ Screenshots

| Home | Interactive map |
| --- | --- |
| ![Homepage with the Sunny Beach coastline and guide navigation](docs/screenshots/home.webp) | ![Coastal map with area and category filters and a route panel](docs/screenshots/map.webp) |

<p align="center">
  <img src="docs/screenshots/mobile-places-bg.webp" alt="Bulgarian Places and Experiences view on a phone" width="260" /><br />
  <sub>Places &amp; Experiences on mobile, in Bulgarian</sub>
</p>

---

## ✨ Highlights

- **Mood-based recommendations** suggest an area, a first stop and a route idea.
- **Local search** opens with `Ctrl+K` or `⌘K` and finds places by name or by intent, such as a family evening, water sports or dinner with a view.
- **Places & Experiences** groups venues and activities by audience, budget and time of day. A detail panel shows context for the selected place.
- **Interactive map** filters pins by area and category, draws a route from selected stops and links out to Google Maps for directions.
- **Route builder** shares a list of up to four stops across search, map and route views while the app stays open.
- **Then & Now archive** puts the resort’s development in context with photos and short editorial notes.
- **Bulgarian and English interface** remembers the selected language in the browser.

---

## 🧭 Application Flow

```mermaid
flowchart TD
  A[Open the guide] --> B{Where to start?}
  B --> C[Choose a vibe]
  B --> D[Search for a place]
  B --> E[Filter map pins]
  C --> F[Get an area and first stop]
  D --> G[Open place details]
  E --> H[Select a pin]
  F --> E
  G --> I[Add a stop]
  H --> I
  I --> J[Review stops on the map]
```

---

## 🏖️ The Four Areas

| Area | What the guide covers |
| --- | --- |
| **Sunny Beach** | Beach zones, the main resort strip, bars and nightlife |
| **Nessebar** | Old-town streets, seaside walks and historical stops |
| **Sveti Vlas** | Marina walks, bay views and quieter evenings |
| **Elenite** | The northern end of the bay and slower beach days |

## 🖥️ Implemented Views

| View | Path | What you can do |
| --- | --- | --- |
| Home | `/` | Pick a starting point for the guide |
| Vibes | `/vibes` | Get a tailored area, first stop and route idea |
| Areas | `/areas` | Compare the four destinations |
| Beaches | `/beaches` | Browse beach zones and open their details |
| Nightlife | `/nightlife` | Explore beach bars, clubs and late-night food |
| Local Notes | `/notes` | Read practical tips for getting around the coast |
| Map | `/map` | Filter pins and assemble a route |
| Places & Experiences | `/places` | Filter venues and activities and see place details |
| Routes | `/routes` | Browse suggested itineraries and see how many custom stops you have |
| Archive | `/archive` | Explore the coast’s Then & Now stories |

---

## 🏗️ Architecture

| Path | Responsibility |
| --- | --- |
| [`src/App.tsx`](src/App.tsx) | Lazy-loaded page routes and the shared route planner state |
| [`src/pages/`](src/pages) | The ten guide pages |
| [`src/components/`](src/components) | Layout, page sections, guide search and detail panels |
| [`src/data/`](src/data) and [`src/types/`](src/types) | Typed guide content, place metadata and route definitions |
| [`src/lib/guideSearch.ts`](src/lib/guideSearch.ts) | Client-side ranking, synonyms and quick-search intents |
| [`src/i18n/`](src/i18n) | Translations and language preference |
| [`src/assets/`](src/assets) | Imagery for the coast, places and archive |

The app runs in the browser using data bundled with the site. The map uses schematic pin positions to help compare areas and sketch an itinerary. Selected stops live in React state and reset after a full page reload.

## 🧰 Technology Stack

| Layer | Technology |
| --- | --- |
| Interface and routing | React 19, React Router 7 |
| Language and build | TypeScript 6, Vite 8 |
| Styling | Tailwind CSS 4 |
| Motion and icons | Framer Motion, Lucide |
| Code checks | ESLint, TypeScript |

---

## 💻 Local Development

Use Node.js 22.13 or later in the 22.x line, or Node.js 24 LTS.

```bash
git clone https://github.com/s-badev/sunny-beach-beyond.git
cd sunny-beach-beyond
npm ci
npm run dev
```

Open [localhost:5173](http://localhost:5173) after Vite starts.

```bash
npm run lint
npm run build
npm run preview
```

## 🌍 Deployment

| Setting | Value |
| --- | --- |
| Hosting | Static host with a single-page app fallback |
| Install command | `npm ci` |
| Build command | `npm run build` |
| Publish directory | `dist` |
| Environment variables | None required |

Netlify reads [`public/_redirects`](public/_redirects) from the build output so that direct visits to paths such as `/map` work. On another static host, configure the equivalent fallback to `index.html`.

## 🧪 Quick Test Guide

1. Open Vibes and switch between two moods. Check that the recommended area and first stop change.
2. Press `Ctrl+K` or `⌘K`, open a place from the results and add it to the route.
3. Open Map, try both filters and add another stop. Review the route on the map and check the stop count on `/routes`.
4. Switch to Bulgarian and reload the page. Check that Bulgarian stays selected.
5. Open Archive and toggle between Then and Now.

---

## 👤 Project Information

| Field | Value |
| --- | --- |
| Project | Sunny Beach & Beyond |
| Type | Bilingual coastal guide and route planner |
| Author | Stefan Badev |
| GitHub | [@s-badev](https://github.com/s-badev) |
