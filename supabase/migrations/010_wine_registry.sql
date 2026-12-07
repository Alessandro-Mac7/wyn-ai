-- ============================================
-- WYN - Wine registry
--
-- Adds the shared registry: one record per bottle, independent of any venue.
--   denominations      official appellations, from the production rules
--   producers          who makes the wine
--   wine_labels        the label: identity, vineyard, cellar
--   wine_profiles      typical sensory profile of the label (scales 1-5)
--   wine_aromas        aroma descriptors, each primary / secondary / tertiary
--   wine_vintages      one row per year, holding only what differs from the label
--   vintage_reports    character of a year in a zone
--   wine_awards        guide recognitions, always with a source
--   sommelier_reviews  the owner's own tasting: 100-point score and note
--   field_sources      where every stored fact comes from
-- and links wines (the venue's list row) to a label and a vintage.
--
-- Definitions of every scale and vocabulary: docs/WINE-METHOD.md
-- Requires Postgres 15+ (UNIQUE NULLS NOT DISTINCT).
--
-- Undo:
--   ALTER TABLE wines DROP COLUMN IF EXISTS vintage_id, DROP COLUMN IF EXISTS label_id;
--   DROP TABLE IF EXISTS field_sources, sommelier_reviews, wine_awards, vintage_reports,
--     wine_vintages, wine_aromas, wine_profiles, wine_labels, producers, denominations;
--   DROP FUNCTION IF EXISTS registry_set_updated_at();
-- ============================================

CREATE OR REPLACE FUNCTION registry_set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- --------------------------------------------
-- 1. Denominations
-- --------------------------------------------
CREATE TABLE IF NOT EXISTS denominations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  level TEXT,                              -- DOCG | DOC | IGT for Italy; free text elsewhere
  country TEXT NOT NULL DEFAULT 'IT',
  regions TEXT[] NOT NULL DEFAULT '{}',    -- some denominations span more than one region
  allowed_grapes JSONB,                    -- [{ "name": "Gaglioppo", "min_percent": 80 }]
  allowed_types TEXT[],                    -- red | white | rose | sparkling | dessert
  min_abv NUMERIC(3,1),
  rules_summary TEXT,
  rules_url TEXT,                          -- the official production rules
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_denominations_regions ON denominations USING GIN (regions);

-- --------------------------------------------
-- 2. Producers
-- --------------------------------------------
CREATE TABLE IF NOT EXISTS producers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  country TEXT NOT NULL DEFAULT 'IT',
  region TEXT,
  province TEXT,
  municipality TEXT,
  website TEXT,
  producer_type TEXT CHECK (producer_type IS NULL OR producer_type IN
    ('estate', 'buys_grapes', 'cooperative', 'negociant')),
  hectares NUMERIC(7,2),
  bottles_per_year INTEGER,
  own_grapes_only BOOLEAN,
  grower_is_winemaker BOOLEAN,
  independent_growers_member BOOLEAN,
  heroic_viticulture BOOLEAN,
  history TEXT,
  philosophy TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_producers_region ON producers(region);

-- --------------------------------------------
-- 3. Labels: identity, vineyard, cellar
-- --------------------------------------------
CREATE TABLE IF NOT EXISTS wine_labels (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  producer_id UUID NOT NULL REFERENCES producers(id) ON DELETE RESTRICT,
  denomination_id UUID REFERENCES denominations(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  canonical_key TEXT NOT NULL UNIQUE,      -- normalised producer + name, used for matching
  wine_type TEXT NOT NULL CHECK (wine_type IN ('red', 'white', 'rose', 'sparkling', 'dessert')),
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'enriched', 'verified')),

  -- Identity
  region TEXT,
  subzone TEXT,
  mentions TEXT[],                         -- riserva, superiore, classico ...
  vineyard_name TEXT,                      -- single vineyard or cru, when declared
  grape_varieties JSONB,                   -- [{ "name": "Gaglioppo", "percent": 100 }]
  native_rare_grape BOOLEAN,
  is_non_vintage BOOLEAN NOT NULL DEFAULT FALSE,
  formats_ml INTEGER[],
  bottles_produced INTEGER,

  -- Vineyard
  soil TEXT[],                             -- calcareous, clay, marl, sand, volcanic, schist, alluvial
  climate TEXT CHECK (climate IS NULL OR climate IN
    ('continental', 'mediterranean', 'alpine', 'maritime')),
  farming TEXT CHECK (farming IS NULL OR farming IN
    ('conventional', 'integrated', 'organic_certified', 'biodynamic_certified')),
  altitude_min_m SMALLINT,
  altitude_max_m SMALLINT,
  vine_age_years SMALLINT,
  old_vines BOOLEAN,
  harvest TEXT CHECK (harvest IS NULL OR harvest IN ('manual', 'mechanical')),
  yield_q_ha NUMERIC(5,1),
  exposure TEXT,
  training_system TEXT,

  -- Cellar
  fermentation_vessels TEXT[],             -- steel, concrete, wood, amphora
  aging_vessels TEXT[],
  aging_months SMALLINT,
  oak TEXT CHECK (oak IS NULL OR oak IN ('none', 'large_cask', 'tonneau', 'barrique', 'mixed')),
  new_oak_percent SMALLINT CHECK (new_oak_percent IS NULL OR new_oak_percent BETWEEN 0 AND 100),
  oak_toast TEXT CHECK (oak_toast IS NULL OR oak_toast IN ('light', 'medium', 'heavy')),
  maceration_days SMALLINT,
  skin_contact_white BOOLEAN,
  malolactic TEXT CHECK (malolactic IS NULL OR malolactic IN ('full', 'partial', 'none')),
  lees_months SMALLINT,
  batonnage BOOLEAN,
  yeast TEXT CHECK (yeast IS NULL OR yeast IN ('indigenous', 'selected')),
  bottle_aging_months SMALLINT,
  sulfites TEXT CHECK (sulfites IS NULL OR sulfites IN ('added', 'reduced', 'none_added')),
  filtration TEXT CHECK (filtration IS NULL OR filtration IN ('yes', 'light', 'no')),
  vinification_notes TEXT,

  -- Sparkling
  sparkling_method TEXT CHECK (sparkling_method IS NULL OR sparkling_method IN
    ('classic', 'tank', 'ancestral')),
  dosage TEXT CHECK (dosage IS NULL OR dosage IN
    ('pas_dose', 'extra_brut', 'brut', 'extra_dry', 'dry', 'demi_sec', 'sweet')),

  -- Sweet and special wines
  grape_drying TEXT CHECK (grape_drying IS NULL OR grape_drying IN ('on_vine', 'in_loft')),
  noble_rot BOOLEAN,
  fortified BOOLEAN,
  oxidative_aging BOOLEAN,

  -- Set by a person only
  is_discovery BOOLEAN NOT NULL DEFAULT FALSE,
  discovery_set_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  discovery_set_at TIMESTAMPTZ,

  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_wine_labels_producer ON wine_labels(producer_id);
CREATE INDEX IF NOT EXISTS idx_wine_labels_denomination ON wine_labels(denomination_id);
CREATE INDEX IF NOT EXISTS idx_wine_labels_region ON wine_labels(region);
CREATE INDEX IF NOT EXISTS idx_wine_labels_status ON wine_labels(status);
CREATE INDEX IF NOT EXISTS idx_wine_labels_discovery ON wine_labels(is_discovery) WHERE is_discovery;

-- --------------------------------------------
-- 4. Typical profile of the label. All scales run 1 (low) to 5 (high).
-- --------------------------------------------
CREATE TABLE IF NOT EXISTS wine_profiles (
  label_id UUID PRIMARY KEY REFERENCES wine_labels(id) ON DELETE CASCADE,

  -- Sight
  color TEXT CHECK (color IS NULL OR color IN (
    'greenish', 'straw', 'golden', 'amber',
    'pale_rose', 'cherry_rose', 'deep_rose',
    'purple', 'ruby', 'garnet', 'tawny')),
  color_intensity SMALLINT CHECK (color_intensity BETWEEN 1 AND 5),
  viscosity SMALLINT CHECK (viscosity BETWEEN 1 AND 5),

  -- Nose
  aroma_intensity SMALLINT CHECK (aroma_intensity BETWEEN 1 AND 5),
  aroma_complexity SMALLINT CHECK (aroma_complexity BETWEEN 1 AND 5),
  aroma_quality SMALLINT CHECK (aroma_quality BETWEEN 1 AND 5),

  -- Palate
  sweetness SMALLINT CHECK (sweetness BETWEEN 1 AND 5),
  alcohol SMALLINT CHECK (alcohol BETWEEN 1 AND 5),
  softness SMALLINT CHECK (softness BETWEEN 1 AND 5),
  acidity SMALLINT CHECK (acidity BETWEEN 1 AND 5),
  tannin SMALLINT CHECK (tannin BETWEEN 1 AND 5),
  sapidity SMALLINT CHECK (sapidity BETWEEN 1 AND 5),
  body SMALLINT CHECK (body BETWEEN 1 AND 5),
  flavor_intensity SMALLINT CHECK (flavor_intensity BETWEEN 1 AND 5),
  persistence SMALLINT CHECK (persistence BETWEEN 1 AND 5),
  flavor_quality SMALLINT CHECK (flavor_quality BETWEEN 1 AND 5),
  tannin_quality TEXT CHECK (tannin_quality IS NULL OR tannin_quality IN
    ('green', 'rough', 'dense', 'polished', 'silky')),
  effervescence TEXT CHECK (effervescence IS NULL OR effervescence IN
    ('still', 'lively', 'semi_sparkling', 'sparkling')),

  -- Overall
  balance SMALLINT CHECK (balance BETWEEN 1 AND 3),
  balance_leaning TEXT CHECK (balance_leaning IS NULL OR balance_leaning IN
    ('hardness', 'softness', 'none')),
  harmony SMALLINT CHECK (harmony BETWEEN 1 AND 3),
  typicity SMALLINT CHECK (typicity BETWEEN 1 AND 3),
  aging_potential TEXT CHECK (aging_potential IS NULL OR aging_potential IN
    ('drink_now', 'y3_5', 'y5_10', 'y10_plus')),
  tasting_notes TEXT,

  -- Service
  serving_temp_min SMALLINT,
  serving_temp_max SMALLINT,
  glass_type TEXT CHECK (glass_type IS NULL OR glass_type IN
    ('flute', 'tulip', 'white', 'large_red', 'balloon', 'dessert')),
  opening TEXT CHECK (opening IS NULL OR opening IN
    ('none', 'open_ahead', 'aerate', 'decant_sediment')),
  opening_minutes SMALLINT,
  meal_stages TEXT[],                      -- aperitif, starter, first, main, cheese, dessert, meditation
  days_after_opening SMALLINT,

  -- How the profile was produced
  profile_version INTEGER NOT NULL DEFAULT 1,
  generated_by TEXT,                       -- model id
  generated_at TIMESTAMPTZ,
  reviewed_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- --------------------------------------------
-- 5. Aromas: three to eight per label, each with its origin
-- --------------------------------------------
CREATE TABLE IF NOT EXISTS wine_aromas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  label_id UUID NOT NULL REFERENCES wine_labels(id) ON DELETE CASCADE,
  family TEXT NOT NULL CHECK (family IN (
    'red_fruit', 'black_fruit', 'orchard_fruit', 'stone_fruit', 'citrus', 'tropical_fruit',
    'floral', 'herbaceous', 'herbal_balsamic', 'varietal_spice', 'mineral',
    'yeast_bakery', 'dairy', 'fermentative', 'oak_sweet_spice', 'toasted',
    'tobacco_leather', 'earthy', 'dried_fruit_nuts', 'honey_wax', 'ethereal',
    'cooked_fruit', 'oxidative')),
  origin TEXT NOT NULL CHECK (origin IN ('primary', 'secondary', 'tertiary')),
  descriptor TEXT,                         -- the specific note, e.g. "ciliegia"
  position SMALLINT NOT NULL DEFAULT 0,    -- most evident first
  UNIQUE NULLS NOT DISTINCT (label_id, family, descriptor)
);

CREATE INDEX IF NOT EXISTS idx_wine_aromas_label ON wine_aromas(label_id);
CREATE INDEX IF NOT EXISTS idx_wine_aromas_family ON wine_aromas(family);

-- --------------------------------------------
-- 6. Vintages: only what differs from the label
-- --------------------------------------------
CREATE TABLE IF NOT EXISTS wine_vintages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  label_id UUID NOT NULL REFERENCES wine_labels(id) ON DELETE CASCADE,
  year INTEGER CHECK (year IS NULL OR year BETWEEN 1900 AND 2100),  -- NULL = non-vintage
  abv NUMERIC(3,1) CHECK (abv IS NULL OR abv BETWEEN 0 AND 25),
  residual_sugar_g_l NUMERIC(5,1),
  grape_varieties JSONB,                   -- only when the blend changed that year
  aging_months SMALLINT,                   -- only when it changed that year
  bottles_produced INTEGER,
  disgorged_on DATE,
  profile_overrides JSONB,                 -- { "acidity": 4, "alcohol": 4 }: profile fields that differ
  drink_from INTEGER,
  drink_until INTEGER,                     -- evolution state is computed from these and today's date
  vintage_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE NULLS NOT DISTINCT (label_id, year)
);

-- --------------------------------------------
-- 7. Character of a year in a zone
-- --------------------------------------------
CREATE TABLE IF NOT EXISTS vintage_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  denomination_id UUID REFERENCES denominations(id) ON DELETE CASCADE,
  region TEXT,                             -- used when the report covers a whole region
  year INTEGER NOT NULL CHECK (year BETWEEN 1900 AND 2100),
  character TEXT CHECK (character IS NULL OR character IN ('hot', 'cool', 'rainy', 'balanced')),
  quality SMALLINT CHECK (quality BETWEEN 1 AND 5),
  notes TEXT,
  source_url TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (denomination_id IS NOT NULL OR region IS NOT NULL),
  UNIQUE NULLS NOT DISTINCT (denomination_id, region, year)
);

CREATE INDEX IF NOT EXISTS idx_vintage_reports_region_year ON vintage_reports(region, year);

-- --------------------------------------------
-- 8. Guide recognitions. Never from model memory:
--    each row has a link, or the person who entered it.
-- --------------------------------------------
CREATE TABLE IF NOT EXISTS wine_awards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  label_id UUID NOT NULL REFERENCES wine_labels(id) ON DELETE CASCADE,
  vintage_id UUID REFERENCES wine_vintages(id) ON DELETE CASCADE,
  guide TEXT NOT NULL,
  edition INTEGER,
  award TEXT,                              -- as the guide states it: "Tre Bicchieri"
  score NUMERIC(4,1),
  score_scale TEXT,                        -- "100", "20", "5 grappoli"
  recognition_level TEXT NOT NULL CHECK (recognition_level IN ('mentioned', 'awarded', 'top')),
  source_url TEXT,
  entered_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (source_url IS NOT NULL OR entered_by IS NOT NULL),
  UNIQUE NULLS NOT DISTINCT (label_id, vintage_id, guide, edition)
);

CREATE INDEX IF NOT EXISTS idx_wine_awards_vintage ON wine_awards(vintage_id);

-- --------------------------------------------
-- 9. The sommelier's own tasting
-- --------------------------------------------
CREATE TABLE IF NOT EXISTS sommelier_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  label_id UUID NOT NULL REFERENCES wine_labels(id) ON DELETE CASCADE,
  vintage_id UUID REFERENCES wine_vintages(id) ON DELETE CASCADE,
  score SMALLINT NOT NULL CHECK (score BETWEEN 50 AND 100),
  note TEXT,
  reviewer_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
  tasted_on DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sommelier_reviews_label ON sommelier_reviews(label_id);
CREATE INDEX IF NOT EXISTS idx_sommelier_reviews_vintage ON sommelier_reviews(vintage_id);
CREATE INDEX IF NOT EXISTS idx_sommelier_reviews_reviewer ON sommelier_reviews(reviewer_id);

-- --------------------------------------------
-- 10. Where every stored fact comes from
-- --------------------------------------------
CREATE TABLE IF NOT EXISTS field_sources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type TEXT NOT NULL CHECK (entity_type IN
    ('denomination', 'producer', 'label', 'profile', 'aroma', 'vintage')),
  entity_id UUID NOT NULL,
  field TEXT NOT NULL,
  source_type TEXT NOT NULL CHECK (source_type IN
    ('producer_sheet', 'producer_direct', 'production_rules', 'consortium',
     'label_text', 'model_inference', 'human')),
  source_url TEXT,
  retrieved_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (entity_type, entity_id, field)
);

-- --------------------------------------------
-- 11. The venue's list row points to the registry
-- --------------------------------------------
ALTER TABLE wines ADD COLUMN IF NOT EXISTS label_id UUID REFERENCES wine_labels(id) ON DELETE SET NULL;
ALTER TABLE wines ADD COLUMN IF NOT EXISTS vintage_id UUID REFERENCES wine_vintages(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_wine_labels_discovery_set_by ON wine_labels(discovery_set_by);
CREATE INDEX IF NOT EXISTS idx_wine_profiles_reviewed_by ON wine_profiles(reviewed_by);
CREATE INDEX IF NOT EXISTS idx_wine_awards_entered_by ON wine_awards(entered_by);
CREATE INDEX IF NOT EXISTS idx_wines_label ON wines(label_id);
CREATE INDEX IF NOT EXISTS idx_wines_vintage ON wines(vintage_id);

-- --------------------------------------------
-- 12. updated_at triggers
-- --------------------------------------------
CREATE OR REPLACE TRIGGER trg_denominations_updated_at BEFORE UPDATE ON denominations
  FOR EACH ROW EXECUTE FUNCTION registry_set_updated_at();
CREATE OR REPLACE TRIGGER trg_producers_updated_at BEFORE UPDATE ON producers
  FOR EACH ROW EXECUTE FUNCTION registry_set_updated_at();
CREATE OR REPLACE TRIGGER trg_wine_labels_updated_at BEFORE UPDATE ON wine_labels
  FOR EACH ROW EXECUTE FUNCTION registry_set_updated_at();
CREATE OR REPLACE TRIGGER trg_wine_profiles_updated_at BEFORE UPDATE ON wine_profiles
  FOR EACH ROW EXECUTE FUNCTION registry_set_updated_at();
CREATE OR REPLACE TRIGGER trg_wine_vintages_updated_at BEFORE UPDATE ON wine_vintages
  FOR EACH ROW EXECUTE FUNCTION registry_set_updated_at();

-- --------------------------------------------
-- 13. Row-level security: everyone reads, only the service role writes.
--     The service role bypasses RLS, so no write policy is declared:
--     with none, anon and authenticated cannot insert, update or delete.
-- --------------------------------------------
DO $$
DECLARE
  t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'denominations', 'producers', 'wine_labels', 'wine_profiles', 'wine_aromas',
    'wine_vintages', 'vintage_reports', 'wine_awards', 'sommelier_reviews', 'field_sources'
  ] LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('DROP POLICY IF EXISTS "Registry read public" ON %I', t);
    EXECUTE format(
      'CREATE POLICY "Registry read public" ON %I FOR SELECT TO anon, authenticated USING (true)', t);
  END LOOP;
END $$;
