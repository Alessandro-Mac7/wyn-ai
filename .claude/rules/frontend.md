---
paths:
  - "app/**/*.tsx"
  - "components/**/*.tsx"
  - "app/globals.css"
  - "tailwind.config.ts"
  - "lib/motion.ts"
---

# Frontend rules

The interface is being rebuilt screen by screen (order in `docs/ROADMAP.md`). Old screens are replaced, not patched: build the new one, then delete the old one and whatever only it used.

- All user-facing text is Italian.
- Safari on iPhone: the page is edge to edge and the body pads the safe areas, so the canvas colour fills behind the notch and the home indicator. Keep `html` on a solid background (Safari tints its bars from it), use `min-h-screen` / `h-screen` for full height (they resolve to the visible page, never raw `100vh`), do not add bars fixed to the top or bottom edge, and give any fixed element its own `env(safe-area-inset-*)` padding.
- Mobile first: the main use is a phone at a restaurant table, often in dim light. Check layouts at 375px wide; touch targets at least 44px.
- Server components by default. Add `'use client'` only for hooks or browser APIs.
- Styling is Tailwind only. Colours come from the tokens in `app/globals.css` (brand colours are the `--wyn-*` variables); no hardcoded colours, no `white/[..]` overlays in new code. Dark is the default theme and is for the guest; restaurateur screens sit inside `.theme-light`.
- Type: `font-sans` for text, `font-display` for headings and wine names.
- Before adding a component, look in `components/ui/` and `components/brand/` and extend what is there. One component per concept.
- Overlays are slide-in panels from the right, never centered modals. Use `components/ui/side-panel.tsx` (`SidePanel`); do not build another.
- Links between the guest's pages turn the page with wine: use `TurnLink` from `components/ui/PageTurn.tsx` instead of `next/link`.
- Animation variants come from `lib/motion.ts`; do not define framer-motion variants inline. Respect `prefers-reduced-motion`.
- A wine is marked by its ring, `WineRing` from `components/brand/`: colour is the type, shape is the profile. Type names and colours come from `lib/wine-types.ts` only.
- Restaurateur screens stay minimal: availability and price are one tap or one field away, and nothing is asked that is not needed to put a wine on the list.
- The logo and the ring come from `components/brand/` (`WynLogo`, `WynRing`). Use `WynRing` for every loading or waiting state; do not add other spinners. Ring animations live in `app/brand.css`. After changing `lib/brand/geometry.ts`, run `node scripts/build-brand-assets.mjs`.
- Interactive elements need an accessible name; inputs need a label or `aria-label`.
- A wine recommendation shown to a guest always includes the price.
