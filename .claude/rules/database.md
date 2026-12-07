---
paths:
  - "supabase/**"
  - "lib/supabase*.ts"
  - "types/**"
---

# Database rules

- Schema changes are new, additive migration files in `supabase/migrations/`, numbered after the latest one. Never edit a migration that has been applied.
- No destructive change (drop, rename, type narrowing) in the same migration that introduces its replacement. Remove old columns in a later migration, once nothing reads them.
- Every new table enables row-level security and declares its policies in the same migration. Default: public read where the data is shown to guests, writes by the service role or the owning venue admin.
- Use `IF NOT EXISTS` / `CREATE OR REPLACE` so migrations can be re-run safely.
- Add an index for every foreign key and for columns used in filters.
- When a table changes, update the matching interface in `types/` in the same change. Column names stay snake_case in types.
- Server code that must bypass RLS uses `supabaseAdmin` from `lib/supabase-auth-server.ts`, and only in API routes or server-side libraries.
- In the wine registry, every stored fact needs a row in `field_sources`. A missing value stays `NULL`; never fill a gap with a guess.
- Registry tables `wine_labels`, `wine_profiles`, `wine_awards` and `sommelier_reviews` are readable column by column (migration 011 hides the staff user-id columns). From the browser select named columns, never `*`; grant SELECT on any column you add to them.
