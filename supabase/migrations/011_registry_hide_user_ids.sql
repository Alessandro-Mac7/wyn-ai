-- ============================================
-- WYN - Wine registry: keep staff user ids out of public reads
--
-- Migration 010 lets anyone read the registry. Four columns hold the id of
-- the person who entered or reviewed something; guests have no use for them.
-- Postgres cannot revoke one column while the whole table is granted, so the
-- table-level SELECT is replaced by a grant on every other column.
--
-- A column added to these four tables later is NOT readable by anon or
-- authenticated until it is granted: add `GRANT SELECT (col) ON t TO anon,
-- authenticated` in the migration that creates it.
--
-- Undo:
--   GRANT SELECT ON wine_labels, wine_profiles, wine_awards, sommelier_reviews
--     TO anon, authenticated;
-- ============================================

DO $$
DECLARE
  hidden CONSTANT JSONB := '{
    "wine_labels": "discovery_set_by",
    "wine_profiles": "reviewed_by",
    "wine_awards": "entered_by",
    "sommelier_reviews": "reviewer_id"
  }';
  t TEXT;
  cols TEXT;
BEGIN
  FOR t IN SELECT jsonb_object_keys(hidden) LOOP
    SELECT string_agg(quote_ident(column_name), ', ' ORDER BY ordinal_position)
      INTO cols
      FROM information_schema.columns
     WHERE table_schema = 'public' AND table_name = t AND column_name <> hidden ->> t;
    EXECUTE format('REVOKE SELECT ON public.%I FROM anon, authenticated', t);
    EXECUTE format('GRANT SELECT (%s) ON public.%I TO anon, authenticated', cols, t);
  END LOOP;
END $$;
