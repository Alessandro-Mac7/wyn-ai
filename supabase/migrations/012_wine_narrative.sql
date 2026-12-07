-- ============================================
-- WYN - Wine registry: the story told to the guest
--
-- Adds wine_profiles.narrative: one short text per chapter of the wine's
-- presentation (place, maker, land, grape, cellar), each as
-- { "title": "...", "text": "..." }. Like the rest of the profile it is our
-- own work, written over the registry's facts, and carries the same
-- generated_by. Null until it is written.
--
-- wine_profiles is granted column by column (migration 011), so the new
-- column is granted here.
--
-- Undo:
--   ALTER TABLE wine_profiles DROP COLUMN IF EXISTS narrative;
-- ============================================

ALTER TABLE wine_profiles ADD COLUMN IF NOT EXISTS narrative JSONB;

GRANT SELECT (narrative) ON wine_profiles TO anon, authenticated;
