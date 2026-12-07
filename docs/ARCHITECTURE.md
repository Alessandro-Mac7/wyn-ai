# WYN — Architecture

Describes the system as it is today. For where it is going, see `ROADMAP.md`.

## Overview

One Next.js 14 app (App Router) serves pages and API routes. Supabase provides Postgres, Auth and row-level security. The pairing is computed by rules and the registry profiles are prepared offline. One model call exists at run time: reading a dish the guest wrote in free text into a dish profile (`lib/pairing/describe-dish.ts`, OpenAI, only when `OPENAI_API_KEY` is set).

| Component | Platform |
|---|---|
| Frontend + API | Vercel |
| Database, auth | Supabase |

## User journeys

**Guest.** QR code → `/v/[slug]` (the ring greets by the venue's name) → `/v/[slug]/table` → three bottles from that venue's list. No sign-in. Without the QR, `/find` searches the venue by name (`GET /api/venues/search`).

**Venue admin.** `/admin` (password login) → `/admin/dashboard` → add, edit, toggle wines; file import. Saving a wine links it to its registry label when one matches.

**Super admin.** `/admin` → `/internal/venues` → the list of venues with how many wines are linked to the registry; register a new venue with its one account.

## Pairing engine

`lib/pairing/` chooses wines for a dish with rules, not with the model. The table flow calls it through `POST /api/venue/[slug]/pairing`.

- `rules.ts`: the tables of `docs/WINE-METHOD.md` section 12 as data: contrast, concordance, exclusions, the known difficult cases, and one Italian sentence per rule.
- `engine.ts`: `scoreWine` (0-100, with the rules that carried the score), `rankWines` (budget, availability and declared preferences filter first; exclusions next; ties broken by territory, award, discovery, venue recommendation, evolution), `recommend` (up to three picks: certainty, territory, discovery).
- Input types are in `types/pairing.ts`: `DishProfile` (thirteen scales plus traits) and `PairingWine` (a list entry joined with its registry profile).

## Table flow

The guest's path from the QR code: `app/v/[slug]` (the greeting) then `app/v/[slug]/table`, built from `components/table/`.

- `lib/pairing/questions.ts`: the words the guest taps (six groups of dishes, three or four dishes each, four budgets) and the `DishProfile` each dish stands for. A first draft, to be reviewed by the owner.
- `lib/registry/venue-wines.ts`: `getVenueList` reads the venue's available wines with the registry label they are linked to (`wines.label_id`) and builds a `PairingWine` when the profile is complete; a wine without one is shown on the list but never proposed.
- `lib/registry/match.ts`: `matchLabel` links a list entry to a label by producer and name, strictly; `linkVenueWines` runs it after a wine is added, renamed or imported (`POST /api/admin/wines/link`, and inside the bulk import).
- The route returns up to three picks with the rule sentences as reasons. A pick keeps the name of its slot (territory, discovery) only when the bottle really is of that kind.
- Screens: the questions with the ring filling as a vessel, the venue's list with the picks circled in pen, and the picks as full-colour labels on tap.

- Several dishes at one table: the engine scores a wine with each dish and keeps the lowest score, so the bottle is the one that suits the weakest pairing best (`PairingRequest.alsoWith`). At most three dishes.
- Free text: `describeDishes` asks a model for the dishes named in the guest's sentence, each on the thirteen scales, with a strict schema; `readDishes` drops anything out of range. The model describes food only and never sees the wines. Without the key the field is not shown.
- The label of a pick also shows what the registry knows: denomination, grapes, aromas, serving temperature, the producer's history.

Still missing: the venue's region for the territory slot, discovery flags, refinements after the result, questions about a chosen bottle.

## Registry ingestion

One JSON sheet per producer in `data/registry/` (format and compilation rules in its README), checked by `lib/registry/sheet.ts` and loaded by `scripts/registry-load.mjs`. Facts come from producer sites with a link per field; profiles are deductions and are stored with the model that made them. The sites are downloaded first by `scripts/registry-crawl.mjs`, with no model, into `data/registry/cache/`; a sheet is then compiled from the producer's `digest.md` alone. The `registry-ingest` skill runs one batch end to end.

## Data model

| Table | Purpose |
|---|---|
| `venues` | Restaurant: slug, name, description, location, owner |
| `wines` | A wine on a venue's list: name, type, price, available, recommended, descriptive fields |
| `wine_ratings` | Guide ratings per wine, from the old enrichment; superseded by `wine_awards` |
| `denominations`, `producers`, `wine_labels`, `wine_profiles`, `wine_aromas`, `wine_vintages`, `wine_awards`, `sommelier_reviews`, `field_sources` | The shared registry (migration 010) |
| `user_roles` | `super_admin` / `venue_admin` |
| `app_settings` | Platform settings |

Tables left by removed features, no longer read or written by the app: `enrichment_jobs`, `wine_embeddings`, `wine_knowledge`, `memory_fragments`, `user_profiles`, `chat_sessions`, and the functions `match_wines()`, `match_memories()`, `decay_memory_weights()`. Dropping them is a separate, deliberate migration.

Migrations are additive and live in `supabase/migrations/` (001–011).

## Auth and access

- Guests do not sign in.
- Admins: password login.
- `middleware.ts` protects `/admin/*` and `/internal/*`.
- RLS: `venues` and `wines` are publicly readable and writable by the owner or a super admin; `user_roles` is readable by its owner and writable by the service role only; the registry tables are publicly readable (except the columns holding staff user ids) and written by the service role.
- Server-side admin operations use `supabaseAdmin` from `lib/supabase-auth-server.ts`.

## Layout

```
app/            pages and API routes
components/     admin, table, brand, pwa, ui
lib/            pairing, registry, brand, supabase clients
config/         constants
data/registry/  research sheets, one per producer
hooks/          admin session, paginated wines
types/          shared types
supabase/       migrations
```
