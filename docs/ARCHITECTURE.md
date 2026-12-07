# WYN — Architecture

Describes the system as it is today. For where it is going, see `ROADMAP.md`.

## Overview

One Next.js 14 app (App Router) serves pages and API routes. Supabase provides Postgres with pgvector, Auth and row-level security. LLM calls go through `lib/llm.ts`; embeddings use OpenAI `text-embedding-3-small` (1536 dimensions).

| Component | Platform |
|---|---|
| Frontend + API | Vercel |
| Database, vectors, auth | Supabase |
| Chat and enrichment LLM | Selected by available key in `lib/llm.ts` (Groq in dev; OpenAI, then Anthropic, in production) |
| Embeddings | OpenAI |

The model configuration in `lib/llm.ts` is dated and is due to be replaced (see `ROADMAP.md`).

## User journeys

**Guest.** QR code → `/v/[slug]` → venue wines loaded → `/chat` → recommendations from that venue's list. Without a venue the chat asks the guest to select one; `POST /api/chat` rejects requests with no `venue_slug`.

**Venue admin.** `/admin` (password login) → `/admin/dashboard` → add, edit, toggle wines; CSV import. Saving a wine triggers enrichment, then knowledge generation, then embedding, all asynchronously.

**Super admin.** `/admin` → `/internal/venues` → register new venues.

## Chat request path

`app/api/chat/route.ts`:

1. Rate limit, validate message, load venue and its available wines.
2. If the venue has more than `RAG_THRESHOLD` (50) wines and embeddings are available: parse intent (`lib/query-parser.ts`), run `searchWinesRAG` (`lib/rag.ts`, backed by the `match_wines()` SQL function), and build the prompt from the top `RAG_TOP_K` (8) wines. If the search returns nothing, fall back to the full list.
3. Otherwise put the full wine list in the prompt.
4. For authenticated users with profiling consent, append relevant memories.
5. Sanitize history (user/assistant roles only, length limits) and call the LLM. The response is not streamed.

Prompts live in `lib/prompts.ts`.

## Enrichment today

- `lib/enrichment.ts`: fills region, denomination, grapes, tasting notes and guide ratings for a venue's wine, from model memory. Ratings below confidence 0.4 are dropped.
- `lib/wine-knowledge.ts`: generates producer history, terroir, vinification, food pairings and serving details into `wine_knowledge`.
- `lib/embedding-pipeline.ts` + `lib/wine-chunks.ts`: turn a wine (with knowledge) into text, embed it, and upsert into `wine_embeddings`; a content hash skips unchanged wines.

Known limits: knowledge is stored per venue wine, so the same bottle in two venues is enriched twice; guide ratings come from model memory and are not verified. Both are addressed by `plans/PLAN-012-wine-registry.md`.

## Data model

| Table | Purpose |
|---|---|
| `venues` | Restaurant: slug, name, description, location, owner |
| `wines` | A wine on a venue's list: name, type, price, available, recommended, descriptive fields |
| `wine_ratings` | Guide ratings per wine (guide, score, confidence, year, source URL) |
| `enrichment_jobs` | Status of enrichment runs |
| `wine_embeddings` | Vector (1536) per wine, with content hash |
| `wine_knowledge` | Generated sommelier knowledge per wine |
| `memory_fragments` | User preferences extracted from sessions, with vector and weight |
| `user_profiles`, `chat_sessions` | Profiles, consent, session records |
| `user_roles` | `super_admin` / `venue_admin` |
| `app_settings` | Platform settings |

SQL functions: `match_wines()` (hybrid vector and filter search), `match_memories()`, `decay_memory_weights()`.

Migrations are additive and live in `supabase/migrations/` (001–009).

## Auth and access

- Guests: optional OTP login by email (`lib/supabase-auth.ts`, `components/auth/OtpLoginForm.tsx`).
- Admins: password login.
- `middleware.ts` protects `/admin/*` and `/internal/*`.
- RLS: `venues` and `wines` are publicly readable and writable by the owner or a super admin; `user_roles` is readable by its owner and writable by the service role only; knowledge and embeddings are written by the service role.
- Server-side admin operations use `supabaseAdmin` from `lib/supabase-auth-server.ts`.

## Features present but frozen

Not being extended; candidates for removal once the new table flow exists.

- **User memory** (`lib/memory.ts`, `/api/chat-session/analyze`, `/api/cron/memory-decay`, `/api/user/memories`). Details in `ARCHITECTURE-RAG-MEMORY.md`.
- **Venue discovery** (`/api/venues/discover`, `/api/venues/nearby`).
- **Label scanning** (`/api/scan-label`, `/api/analyze-wine`, `/scan`, `lib/vision.ts`, scan history).
- **`lib/wine-image-search.ts`** queries a third-party wine site for bottle images; it conflicts with the no-third-party-data rule and should be removed.

## Layout

```
app/            pages and API routes
components/     admin, auth, chat, scan, layout, gdpr, pwa, ui
lib/            llm, prompts, enrichment, embeddings, rag, memory, vision, supabase clients
config/         constants, wine guides
contexts/       session, user, auth
hooks/          useChat, useVenue, useAdmin
types/          shared types
supabase/       migrations
```
