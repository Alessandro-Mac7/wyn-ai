---
name: db-migration
description: Create a new Supabase migration for this project. Use when adding or changing tables, columns, indexes, policies or SQL functions.
---

# New database migration

1. List `supabase/migrations/` and take the next number after the highest existing prefix. Name the file `NNN_short_description.sql`.
2. Read the most recent migration that touches the same tables, so the new one matches existing names, types and policies.
3. Write the migration following `.claude/rules/database.md`: additive only, `IF NOT EXISTS`, row-level security enabled with policies for every new table, indexes on foreign keys and filter columns, an `updated_at` trigger where the table has that column.
4. Start the file with a short comment: what it adds, and how to undo it.
5. Update the matching interfaces in `types/`.
6. Run `npx tsc --noEmit` and `npx vitest run`.
7. Do not apply the migration to any Supabase project. Report the file path and tell the owner it is ready to review and apply.
8. If the change alters how the system works, update the data model table in `docs/ARCHITECTURE.md`.
