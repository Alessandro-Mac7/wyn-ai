# WYN

AI sommelier for Italian restaurants. A guest scans the venue's QR code and gets wine recommendations from that venue's real wine list; the restaurateur manages the list from an admin dashboard. The product only works inside a venue: there is no general wine chat.

Stack: Next.js 14 (App Router) + TypeScript + Supabase (Postgres, pgvector, Auth) + Tailwind. Deployed on Vercel. UI language is Italian only.

## Where things stand

The project is being refocused. Read `docs/ROADMAP.md` before starting feature work.

- Current direction: a shared wine registry (one record per bottle, with a sensory profile and a source for every field), then a pairing engine, then a new guided table flow. Plan: `plans/PLAN-012-wine-registry.md`.
- The visual identity is being redesigned. Logo and ring are done (`components/brand/`); colours and type are app-wide. Screens are being rebuilt one at a time and the old ones deleted, in the order given in `docs/ROADMAP.md`; do not polish a screen that is about to be replaced.
- Memory, venue discovery, and label scanning still exist in the code but are not being extended.

## Commands

The package manager is npm (not pnpm). Installs need `--legacy-peer-deps`.

```bash
npm run dev          # dev server
npm run lint         # ESLint
npx tsc --noEmit     # type check
npx vitest run       # unit tests (npm test starts watch mode)
npm run build        # production build
```

Before any push: lint, type check and tests must pass; run the build too for non-trivial changes. The `pre-push` skill runs all of them.

## Business rules

These hold everywhere and must not be broken by any change:

1. Only recommend wines with `available = true`.
2. Never invent a wine, producer, price or award that is not in the data.
3. Always state the price when recommending a wine.
4. An enrichment failure never blocks a wine from being listed.
5. Guide ratings with confidence below 0.4 are discarded. Ratings must not come from model memory in new code: manual entry or a verifiable source only.
6. One admin account per venue.
7. Memory extraction requires an authenticated user with `profiling_consent = true`.
8. No data copied from third-party wine databases. Facts come from producers and official documents; profiles and pairings are our own work, and every field records its source.

## Code conventions

- Strict TypeScript, no `any`. Shared types live in `types/`.
- Files in kebab-case, components in PascalCase, database columns in snake_case.
- Server components by default; `'use client'` only when hooks or browser APIs are needed.
- API routes validate input, return `{ error }` with a proper status, and never expose internal error details.
- Tests sit next to the file as `*.test.ts`. External services are mocked.
- Database changes are additive migrations in `supabase/migrations/`, numbered sequentially. Use the `db-migration` skill.

Scoped rules load automatically from `.claude/rules/` when you touch frontend, database or LLM files.

## Git

- Conventional commits: `<type>(<scope>): <description>` with types feat, fix, refactor, docs, style, test, chore.
- Branch from `main` as `feature/…`, `fix/…`, `refactor/…` or `chore/…`.
- Never mention Claude, Claude Code, AI or any AI tool in commits, PRs, branch names or any git content. Never add "Co-Authored-By" or "Generated with" lines.
- Commit and push only when asked.

## How to work here

- Solo developer project. Keep process light: use plan mode for anything non-trivial, then implement and verify.
- Do not create plan documents in the repo for individual features. Durable decisions go in `docs/DECISIONS.md` (one line each); direction goes in `docs/ROADMAP.md`.
- When a decision changes how the system works, update `docs/ARCHITECTURE.md` in the same change.
- The owner is a sommelier. Wine-domain choices (sensory scales, pairing method, what counts as correct) are theirs to make: ask rather than assume.

## Reference

| Topic | File |
|---|---|
| System architecture, data flows, tables | `docs/ARCHITECTURE.md` |
| RAG and memory internals | `docs/ARCHITECTURE-RAG-MEMORY.md` |
| Roadmap | `docs/ROADMAP.md` |
| Decision log | `docs/DECISIONS.md` |
| Wine registry plan | `plans/PLAN-012-wine-registry.md` |
| Wine list certification strategy | `plans/STRATEGY-WYN-WINE-LIST-CERTIFICATION.md` |
| Environment variables | `.env.example` |
