# WYN — Roadmap

Updated: 2026-12-07

## Direction

WYN is a tool for the restaurateur, used by the guest at the table. Its advantage is data a general assistant does not have: the venue's real list, and a registry where every bottle has a precise, sourced profile and pairings worked out with a sommelier's method.

## Sequence

1. **Shared wine registry.** Producer, label and vintage separated from the venue's list entry; sensory profile on numeric scales; a source for every field. Plan: `plans/PLAN-012-wine-registry.md`.
   Method defined in `docs/WINE-METHOD.md`; schema written in migration 010. Applied to the project database on 2026-12-07. Loaded so far: the 20 Calabrian denominations and 235 labels of 29 Calabrian producers (`data/registry/`), not yet reviewed by the owner.
2. **Enrichment pipeline with sources.** Strong model in batch, structured output, sample of 500 labels reviewed by the owner before scaling.
   Ingestion order: denominations from the official production rules; a 500-label sample reviewed by the owner, half of it Calabrian; then near-complete coverage of Calabria, the launch region; then a core of about 2,500 Italian labels. Everything else is added when it appears on a venue's list. Vintages: the label holds the profile, each vintage holds only what differs.
3. **Pairing engine.** Dish profile against wine profile, scored by rules; the model explains the choice instead of making it.
   Engine written and unit-tested in `lib/pairing/` on hand-made profiles. Connected to the table flow through fixed dish profiles (`lib/pairing/questions.ts`). A first bench of thirteen classic cases passes; the owner reviews and extends it.
4. **New table flow.** Guided choices (dish, budget) leading to three bottles; no chat. Done: word questions, several dishes at one table, the dish in free text, the wine's story on its label. Next, after it has been tried in real venues: one-tap refinements (lighter, cheaper), and a question about a chosen bottle.
5. **New visual identity.** Logo, ring and colours are done (`components/brand/`, `app/brand.css`, `public/brand/`) and are live on the home page, the typing indicator and the app icons. Still to do: type, the app-wide colour tokens, then only the screens that survive: table flow, venue list, admin dashboard.
6. **Restaurateur dashboard data.** What guests ask for, which wines are recommended, which do not move.

Items 1 and 5 run in parallel.

## How the interface is rebuilt

Nobody uses the app yet, so old screens are replaced, not migrated: build the new screen, then delete the old one and everything only it used. Do not clean up code inside a screen that is about to be deleted.

Order:

1. Foundations. Done: colour tokens across the app with a dark theme (guest, default) and a light theme (restaurateur, `.theme-light`), and type (Instrument Sans for text, Instrument Serif for display). Still to do: review the shared components in `components/ui/` as the first new screens use them. Every later screen uses only these.
2. Restaurateur side. Done: light theme on `/admin`, sign-in, wine list, and the wine sheet, file import and table QR rebuilt on `SidePanel` (`components/ui/side-panel.tsx`). Seen only with sample data: not yet exercised against the database. The internal venues page is rebuilt too.
3. Guest entry. Done: home, and the QR landing (`app/v/[slug]`) with the giant ring.
4. Table flow, built together with the pairing engine (item 4 above). Done in a first version at `app/v/[slug]/table`: word questions, the circled list, the labels. Seen only with sample picks: the demo venue has no wine linked to the registry yet. The old chat, sidebar, history, label scanning, venue discovery, guest accounts with memory, and the install prompt are deleted, with the model, retrieval and enrichment code only they used.

The guest enters from the QR code without signing in; accounts are for restaurateurs. The home searches a venue by name and links to `/come-funziona`, which explains the product and holds the link for restaurateurs. The legal text is one page, `/privacy`, a draft the owner still has to have checked. The internal venues page is rebuilt on `AdminShell` and `SidePanel`, not yet seen signed in. No old screen is left.

## Validation, not yet done

No venue is known to be using the product. Before investing beyond item 2, put the venue flow in front of three to five restaurants and measure scans, sessions that reach a recommendation, and effect on bottles sold.

## Later

- Wine list certification (`plans/STRATEGY-WYN-WINE-LIST-CERTIFICATION.md`). Depends on verified guide ratings, which the registry does not yet provide.
- Staff mode: the same sommelier for waiters.

## Dropped

- General wine chat and its prompts (removed December 2026).
- Native app shell; the PWA is enough.
- Role-based agent workflow and per-feature plan documents.
