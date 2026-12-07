-- ============================================
-- WYN - What each venue cooks
--
-- The table flow asks the guest what is on the plates. Until now every venue
-- offered the same words; a gourmet restaurant has no pizza, a pizzeria has
-- pizzas worth naming one by one.
--
-- Adds:
--   venues.dish_groups  the ids of the standard groups this venue offers
--                       (lib/pairing/questions.ts). Null means the default set.
--   venue_dishes        the venue's own dishes, each with its profile on the
--                       scales of docs/WINE-METHOD.md section 11. The profile
--                       is computed when the dish is entered and can be
--                       corrected by the staff afterwards.
--
-- Undo:
--   DROP TABLE IF EXISTS venue_dishes;
--   ALTER TABLE venues DROP COLUMN IF EXISTS dish_groups;
-- ============================================

ALTER TABLE venues ADD COLUMN IF NOT EXISTS dish_groups TEXT[];

CREATE TABLE IF NOT EXISTS venue_dishes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  venue_id UUID NOT NULL REFERENCES venues(id) ON DELETE CASCADE,
  name TEXT NOT NULL CHECK (char_length(name) BETWEEN 1 AND 60),
  -- What the restaurateur wrote about it (ingredients, cooking): what the profile was read from.
  description TEXT CHECK (description IS NULL OR char_length(description) <= 300),
  profile JSONB NOT NULL,
  position INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_venue_dishes_venue_id ON venue_dishes(venue_id, position);

ALTER TABLE venue_dishes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Venue dishes read public" ON venue_dishes;
CREATE POLICY "Venue dishes read public" ON venue_dishes
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Venue dishes write venue owner or super_admin" ON venue_dishes;
CREATE POLICY "Venue dishes write venue owner or super_admin" ON venue_dishes
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM venues
      WHERE venues.id = venue_dishes.venue_id
      AND (
        venues.owner_id = (SELECT auth.uid())
        OR EXISTS (SELECT 1 FROM user_roles WHERE user_id = (SELECT auth.uid()) AND role = 'super_admin')
      )
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM venues
      WHERE venues.id = venue_dishes.venue_id
      AND (
        venues.owner_id = (SELECT auth.uid())
        OR EXISTS (SELECT 1 FROM user_roles WHERE user_id = (SELECT auth.uid()) AND role = 'super_admin')
      )
    )
  );

GRANT SELECT ON venue_dishes TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON venue_dishes TO authenticated;
