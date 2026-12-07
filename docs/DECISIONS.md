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
