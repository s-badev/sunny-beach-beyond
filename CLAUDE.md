# Sunny Beach & Beyond

Bilingual (BG/EN) coastal travel guide for Sunny Beach, Nessebar, Sveti Vlas and Elenite.
Portfolio project. Stack: React 19, TypeScript, Vite 8, Tailwind 4, React Router 7, Framer Motion.

## Source of truth
- docs/VISION.md — visual direction, effects E01–E23, corrections K01–K39, execution order (section 11). Wins on any visual/motion conflict.
- docs/PLAN.md — structure, design system, i18n strategy, performance and accessibility rules.
- docs/CONTENT.md — area texts and facts with sources. Use verbatim; never invent facts.

## Rules
- Work one stage at a time from VISION.md section 11. Stop after each stage and wait for approval.
- All new UI text via useCopy() with BG and EN; new components get data-no-translate on their root.
- GSAP/ScrollTrigger/Lenis logic lives only in src/motion/. GSAP never animates an element Framer animates.
- Every effect has desktop / mobile / prefers-reduced-motion behavior as specified in VISION.md.
- Colors only from design tokens. Minimum text size 12px. Contrast WCAG AA.
- Never copy layouts, text or assets from reference sites.
- Commit after each item with a clear message. Run build + lint before reporting.
