# 🌊 Sunny Beach & Beyond — A Coastal Field Guide to Bulgaria

[![Live demo](https://img.shields.io/badge/Live%20Demo-Sunny%20Beach%20%26%20Beyond-036C7B?style=for-the-badge&logo=netlify&logoColor=white)](https://sunny-beach-beyond.netlify.app/)
[![Run locally](https://img.shields.io/badge/Run%20Locally-Vite-646CFF?style=for-the-badge)](#-local-development)

[![React 19](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript 6](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite 8](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS 4](https://img.shields.io/badge/Tailwind%20CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-Optional%20Q%26A-3FCF8E?logo=supabase&logoColor=white)](#-qa-data)
[![BG / EN](https://img.shields.io/badge/Interface-BG%20%2F%20EN-145E75)](#-highlights)

> **Слънчев бряг и отвъд.** Двуезичен пътеводител за Слънчев бряг, Несебър, Свети Влас и Елените. Разгледай брега, запази плажове и места, избери маршрут за деня и задай въпрос на някой от 20-те герои в „Опознай Слънчака“.

**Sunny Beach & Beyond** is an interactive travel guide to four destinations on Bulgaria’s southern Black Sea coast. Explore beaches, places and evening ideas, choose an itinerary for the day, or meet fictional characters who share different perspectives on the coast.

---

## 🖼️ Screenshots

| Home | Plan · Old Town |
| --- | --- |
| ![Homepage with the coastal panorama and guide navigation](docs/screenshots/coast-home.webp) | ![Illustrated place types for the Old Town itinerary](docs/screenshots/plan-old-town.webp) |

<p align="center">
  <img src="docs/screenshots/guess-mobile-bg.webp" alt="Bulgarian Meet Sunny Beach view with illustrated character cards on mobile" width="260" /><br />
  <sub>„Опознай Слънчака“ on mobile, in Bulgarian</sub>
</p>

---

## ✨ Highlights

- **Home** introduces the four coastal areas through a photographic story and a choice of day plans.
- **Discover** brings together Areas, Beaches, Places and Evening. Search the guide, filter by area in the relevant views and open detail panels with shareable URLs.
- **Saved places** keeps beaches and places in a browser-local list that survives a reload. Open it from the navigation.
- **Plan** offers four example itineraries: Beach, Old Town, Sunset and Night. Each has suggested stops, a return tip and six illustrated cards showing types of places to look for.
- **Meet Sunny Beach** introduces 20 fictional characters with portraits, area filters and six prepared questions per character. **Ask everyone** offers 12 general questions, each answered by three characters.
- **Bulgarian and English** share the same pages. The language preference is stored in the browser.

### 🧭 How the Guide Fits Together

```mermaid
flowchart TD
  A["Explore the coast"] --> B["Discover an area or place"]
  A --> C["Choose a day plan"]
  B --> D["Open place details"]
  D --> E["Save a beach or place"]
  D --> F["Meet linked characters"]
  C --> G["Browse stops and illustrated ideas"]
  F --> H["Ask a character a question"]
```

---

## 🏖️ The Four Areas

| Area | What the guide covers |
| --- | --- |
| **Sunny Beach** | Beach zones, the main resort strip and evening options |
| **Nessebar** | Old-town streets, seaside walks and historical stops |
| **Sveti Vlas** | Marina walks, bay views and quieter evenings |
| **Elenite** | The northern end of the bay and slower beach days |

## 🖥️ Implemented Views

| Page | Live link | What you can do |
| --- | --- | --- |
| Home | [`/`](https://sunny-beach-beyond.netlify.app/) | Explore the coast and choose how to spend the day |
| Discover | [`/discover`](https://sunny-beach-beyond.netlify.app/discover) | Browse, search and save beaches or places |
| Plan | [`/plan`](https://sunny-beach-beyond.netlify.app/plan) | Compare four itineraries and their illustrated place types |
| Meet Sunny Beach | [`/guess`](https://sunny-beach-beyond.netlify.app/guess) | Meet characters and compare answers to general questions |

Shareable views include [beaches](https://sunny-beach-beyond.netlify.app/discover?view=beaches), [the sunset itinerary](https://sunny-beach-beyond.netlify.app/plan?rhythm=sunset) and [Ask everyone](https://sunny-beach-beyond.netlify.app/guess?tab=all). Older URLs such as `/beaches`, `/map` and `/routes` redirect into the current guide.

---

## 🏗️ Architecture

| Path | Responsibility |
| --- | --- |
| [`src/App.tsx`](src/App.tsx) and [`src/lib/legacyRoutes.ts`](src/lib/legacyRoutes.ts) | Lazy-loaded page routes and redirects for old links |
| [`src/lib/guideContent.ts`](src/lib/guideContent.ts) and [`src/data/`](src/data) | Typed guide content, route rhythms and character records |
| [`src/saved/`](src/saved) | Saved beaches and places, stored as IDs in `localStorage` |
| [`src/data/guessData.ts`](src/data/guessData.ts) | Read-only Supabase REST client and bundled Q&A fallback |
| [`src/i18n/`](src/i18n) | Interface copy and language preference |
| [`src/motion/`](src/motion) and [`src/components/`](src/components) | Scroll scenes, responsive media and dialogs |

### Q&A Data

The [bundled dataset](src/data/guessAnswers.json) contains 20 characters, 132 questions and 156 answers in Bulgarian and English. Answers can include a short **Remember** tip. When configured, the browser reads updated content from Supabase via REST. It uses the bundled JSON when configuration is absent or the remote data is unavailable.

### Media

The guide uses responsive WebP variants and illustrated character portraits. The route cards show representative place types, such as a pastry shop or a beach bar. Media intake and attribution are documented in [Media slots](docs/MEDIA-SLOTS.md), [Media credits](docs/media-credits.md) and [the media workflow](media-src/README.md).

## 🧰 Technology Stack

| Layer | Technology |
| --- | --- |
| Interface and routing | React 19, React Router 7 |
| Language and build | TypeScript 6, Vite 8 |
| Styling, motion and icons | Tailwind CSS 4, Framer Motion, Lucide |
| Q&A | Supabase REST with bundled JSON fallback |
| Media tooling | Sharp and a generated media manifest |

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

For remote Q&A, copy [`.env.example`](.env.example) to `.env.local` and supply `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. Use a public anonymous key with read access to the Q&A tables. The bundled dataset works with no environment variables.

## 🌍 Deployment

| Setting | Value |
| --- | --- |
| Live site | [sunny-beach-beyond.netlify.app](https://sunny-beach-beyond.netlify.app/) |
| Install and build | `npm ci` and `npm run build` |
| Publish directory | `dist` |
| Optional configuration | Public Supabase variables for remote Q&A |

Netlify reads [`public/_redirects`](public/_redirects) from the build output for direct visits to routes such as `/guess`. Other static hosts need the equivalent fallback to `index.html`.

## 🧪 Quick Test Guide

1. In Discover, open Beaches, save one and reload. Open **Saved** and return to the beach’s details from the list.
2. In Plan, switch among Beach, Old Town, Sunset and Night. Each itinerary shows six illustrated place cards.
3. In Meet Sunny Beach, open a character and select one of their questions. Then try **Ask everyone** for three answers to one question.
4. Switch to Bulgarian, reload and verify that the language and saved places are retained.

---

**Author** · [Stefan Badev](https://github.com/s-badev)
