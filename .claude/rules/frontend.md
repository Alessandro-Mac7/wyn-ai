---
paths:
  - "app/**/*.tsx"
  - "components/**/*.tsx"
  - "app/globals.css"
  - "tailwind.config.ts"
  - "lib/motion.ts"
---

# Frontend rules

The visual identity is being redesigned (see `docs/ROADMAP.md`). Until the new design system lands, keep changes functional and do not restyle existing screens.

- All user-facing text is Italian.
- Mobile first: the main use is a phone at a restaurant table, often in dim light. Check layouts at 375px wide; touch targets at least 44px.
- Server components by default. Add `'use client'` only for hooks or browser APIs.
- Styling is Tailwind only. Use the design tokens from `tailwind.config.ts` and `app/globals.css`; no hardcoded colours.
- Overlays are slide-in panels from the right, never centered modals. Reference: `components/auth/LoginPanel.tsx`.
- Animation variants come from `lib/motion.ts`; do not define framer-motion variants inline. Respect `prefers-reduced-motion`.
- Wine type badges use `components/ui/wine-type-badge.tsx`.
- Interactive elements need an accessible name; inputs need a label or `aria-label`.
- A wine recommendation shown to a guest always includes the price.
