# WYN — Decision log

One line per durable decision. Newest at the bottom. When a decision is reversed, add a new line rather than editing the old one.

| # | Date | Decision |
|---|---|---|
| 1 | 2024-12 | Next.js for frontend and API in one app, deployed on Vercel. |
| 2 | 2024-12 | Supabase for Postgres, auth and row-level security. |
| 3 | 2024-12 | Guide ratings stored as rows with a confidence value; below 0.4 discarded. |
| 4 | 2024-12 | Enrichment is asynchronous and never blocks listing a wine. |
| 5 | 2025-01 | Supabase Auth with two roles: super admin and venue admin. One admin per venue. |
| 6 | 2025-01 | Italian-only UI. |
| 7 | 2026-02 | pgvector search for venues with more than 50 wines; full list in the prompt otherwise. |
| 8 | 2026-02 | OpenAI `text-embedding-3-small` (1536 dimensions); content hash skips unchanged wines. |
| 9 | 2026-02 | User memories are scoped to the user, not the venue; weights decay weekly, never below 0.1. |
| 10 | 2026-02 | Guest login by email OTP; admin login by password. |
| 11 | 2026-02 | Overlays are slide-in panels from the right, never centered modals. |
| 12 | 2026-12 | General wine chat removed: the product only works inside a venue. Reverses the earlier "general mode is the core" rule. |
| 13 | 2026-12 | Native app shell (Capacitor) removed; PWA only. |
| 14 | 2026-12 | Direction: shared wine registry with a sourced field for every datum, before any further UI work. |
| 15 | 2026-12 | No data copied from third-party wine databases; guide ratings never from model memory in new code. |
| 16 | 2026-12 | No fine-tuning: specialization comes from structured data and the owner's pairing method. |
| 17 | 2026-12 | Process: plan mode instead of role agents and per-feature plan files; roadmap and this log are the only planning documents kept in the repo. |
| 18 | 2026-12 | Wine sheet follows international tasting standards on a five-level scale; Italian school terms accompany each level. Full method in `docs/WINE-METHOD.md`. |
| 19 | 2026-12 | Aromas are recorded as primary, secondary or tertiary; oak counts as secondary (international convention) and is also a separate field. |
| 20 | 2026-12 | A recommendation is three bottles: the safe choice, the territory, the discovery. Guide awards and sommelier discoveries are both shown, neither outranks the other. |
| 21 | 2026-12 | Sommelier judgement is a 100-point score with a signed tasting note; only a person can set it or flag a "discovery". |
| 22 | 2026-12 | For tables ordering different dishes, offer both a single wine for everyone and a by-the-glass progression. |
| 23 | 2026-12 | The logo is drawn, not typeset: W, a glass in place of the Y, N. The ring in the glass is the product's alter ego and the main brand element. Geometry lives in `lib/brand/geometry.ts`; files in `public/brand/` are generated from it. |
| 24 | 2026-12 | Brand colours come from wine: rosso, bordeaux, uva nera, cerasuolo, paglierino, carta. Green was tried and dropped. |
| 25 | 2026-12 | The ring replaces loading dots and spinners and carries the app's states (listening, thinking, speaking, hello, doubt, nothing found, discovery). |
| 26 | 2026-12 | Old screens are replaced and deleted, not migrated: nobody uses the app yet. Label scanning, nearby-venue discovery, guest accounts with memory and profile, chat history and the install prompt go with them. Guests enter from the QR code without signing in. |
| 27 | 2026-12 | Two themes from one token set: dark for the guest, light for the restaurateur. Type is Instrument Sans and Instrument Serif. |
| 28 | 2026-12 | Guest screens: the ring is the screen, not an icon. Entry is the giant ring with one sentence and one button; questions are large words to tap, no typing; the ring fills as the guest answers. |
| 29 | 2026-12 | The three bottles are shown on the venue's own list, printed-menu style, with the ring circling the picks by pen; tapping a pick opens its full-colour label with the price large. Both views are kept. |
| 30 | 2026-12 | Every wine has its own ring: colour is the type, band thickness is body, edge roughness is tannin (`wineRingPath`). First rule set, the owner may change what the shape encodes. Without a profile the plain ring is shown. |
| 31 | 2026-12 | The restaurateur's side asks as little as possible: a wine needs name, type and price; availability and "recommended" are one tap on the row; delete lives inside the wine's sheet. One overlay component, `SidePanel`. |
| 32 | 2026-12 | The pairing engine is plain code (`lib/pairing/`): rules as data tables mirroring `docs/WINE-METHOD.md` section 12, a 0-100 score, hard exclusions, then three slots. The numeric weights and thresholds are a first draft, to be tuned against the owner's test cases. |
| 33 | 2026-12 | Evolution state from the drink window: before it immature, first third young, then ready, last quarter mature, after it old; windows under two years are ready throughout (`lib/pairing/evolution.ts`). Rule delegated by the owner, open to revision. |
| 34 | 2026-12 | Pairing changes are checked against a bench of classic cases on archetypal wines (`lib/pairing/cases.test.ts`). First thirteen cases drafted from the method; the owner reviews and extends them. |
| 35 | 2026-12 | iPhone Safari: pages draw edge to edge, the body pads the safe areas and the canvas keeps a solid colour, which is what Safari tints its bars with. No bars fixed to the top or bottom edge. Full height is `min-h-screen`, mapped to the visible page. |
| 36 | 2026-12 | The guest answers by tapping words, and each word stands for a fixed dish profile (`lib/pairing/questions.ts`). First draft of the profiles written from the method; the owner reviews them. Free text comes later. |
| 37 | 2026-12 | A list entry is linked to a registry label only on a strict match of producer and name (`lib/registry/match.ts`); a doubtful match stays unlinked. A wine without a complete profile is listed but never proposed. |
| 38 | 2026-12 | Sweetness is scored by concordance as the method states: the wine's sugar equal to the dish's or above. |
| 39 | 2026-12 | Registry research is written first as one JSON sheet per producer in `data/registry/`, checked and loaded by script, so it can be reviewed and corrected before and after loading. First load: 29 Calabrian producers, 235 labels. |
| 40 | 2026-12 | No chat. The guest may write the dish in free text; a model turns it into a dish profile and nothing more, and the engine still chooses the wines. Owner agreed to try this instead of a conversation. |
| 41 | 2026-12 | One bottle for several dishes is scored by its weakest pairing among them, and excluded if any dish excludes it. |
| 42 | 2026-12 | Registry ingestion is split: a script downloads producer sites with no model, then a model compiles each sheet from one digest file, in small batches (`registry-ingest` skill). A small local model (qwen2.5 3B, the largest class an 8 GB machine runs) was tried and dropped: on a clear page it invented grape percentages and misread ageing. |
| 43 | 2026-12 | A wine is presented as a story in chapters with a map of where it comes from, chosen by the owner over a single scrolling page. The tone is free, the facts are not: each chapter is written once per label (`wine_profiles.narrative`) from the sheet's own fields and the denomination's rules, and a chapter the sheet cannot support is skipped. Guide recognitions are printed on the list and in the story only from `wine_awards`, which needs a source for every row. |
| 44 | 2026-12 | The home no longer tells the guest to scan the QR: it asks where they are and searches the venue. The restaurateurs' link moves to the last screen of "Come funziona". The alter ego is called Wyn in every text the guest reads (owner's choice); the code keeps "ring". |
| 45 | 2026-12 | What a wine's story is about, by the owner: what is smelled and tasted (its own chapter, on every wine), the grapes and the terroir explained, the estate's history, the dishes it goes with (computed by the pairing rules, never written), work in the cellar only when it is worth telling, guide recognitions when there are any. Yields, training systems and other details a guest has no use for stay out. |
| 46 | 2026-12 | The dishes offered at the table belong to the venue (owner's choice): each venue keeps or drops the standard groups, so a gourmet restaurant shows no pizza, and can add its own dishes by name, which come first. The profile of an own dish is computed when it is entered and is active at once; the owner corrects it afterwards. Pizza is off unless a venue turns it on. |
| 47 | 2026-12 | The guest is addressed as one person, "tu", in every screen text (owner: "stai parlando con un utente, non con mille"), and sentences stay plain: "Dimmi cosa mangi: scelgo tre bottiglie dalla carta." The restaurateur's area keeps "voi". Chosen motion, from nine mock-ups: the welcome is a first pour (wine comes down and rises with the greeting floating on it), follows the hour and is signed with the venue's name; the tapped dish falls into Wyn and the wine takes its weight; the list takes the colour of the wines being read; pages turn with wine. |
