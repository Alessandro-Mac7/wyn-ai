// ============================================
// WYN - Wine registry types
// Mirrors supabase/migrations/010_wine_registry.sql.
// Definitions of scales and vocabularies: docs/WINE-METHOD.md
// Each closed vocabulary is a const list with its type derived from it, so
// code that checks incoming data reads the same list the types use.
// ============================================

import type { WineType } from './index'

/** 1 = low, 2 = medium-low, 3 = medium, 4 = medium-high, 5 = high */
export type Scale5 = 1 | 2 | 3 | 4 | 5
/** 1 = poor, 2 = fair, 3 = full */
export type Scale3 = 1 | 2 | 3

export type LabelStatus = 'draft' | 'enriched' | 'verified'
export const PRODUCER_TYPES = ['estate', 'buys_grapes', 'cooperative', 'negociant'] as const
export type ProducerType = (typeof PRODUCER_TYPES)[number]
export const CLIMATES = ['continental', 'mediterranean', 'alpine', 'maritime'] as const
export type Climate = (typeof CLIMATES)[number]
export const FARMINGS = [
  'conventional',
  'integrated',
  'organic_certified',
  'biodynamic_certified',
] as const
export type Farming = (typeof FARMINGS)[number]
export const OAKS = ['none', 'large_cask', 'tonneau', 'barrique', 'mixed'] as const
export type Oak = (typeof OAKS)[number]
export const OAK_TOASTS = ['light', 'medium', 'heavy'] as const
export type OakToast = (typeof OAK_TOASTS)[number]
export const MALOLACTICS = ['full', 'partial', 'none'] as const
export type Malolactic = (typeof MALOLACTICS)[number]
export const SULFITES = ['added', 'reduced', 'none_added'] as const
export type Sulfites = (typeof SULFITES)[number]
export const SPARKLING_METHODS = ['classic', 'tank', 'ancestral'] as const
export type SparklingMethod = (typeof SPARKLING_METHODS)[number]
export const DOSAGES = [
  'pas_dose',
  'extra_brut',
  'brut',
  'extra_dry',
  'dry',
  'demi_sec',
  'sweet',
] as const
export type Dosage = (typeof DOSAGES)[number]

export const WINE_COLORS = [
  'greenish',
  'straw',
  'golden',
  'amber',
  'pale_rose',
  'cherry_rose',
  'deep_rose',
  'purple',
  'ruby',
  'garnet',
  'tawny',
] as const
export type WineColor = (typeof WINE_COLORS)[number]
export const TANNIN_QUALITIES = ['green', 'rough', 'dense', 'polished', 'silky'] as const
export type TanninQuality = (typeof TANNIN_QUALITIES)[number]
export const EFFERVESCENCES = ['still', 'lively', 'semi_sparkling', 'sparkling'] as const
export type Effervescence = (typeof EFFERVESCENCES)[number]
export const BALANCE_LEANINGS = ['hardness', 'softness', 'none'] as const
export type BalanceLeaning = (typeof BALANCE_LEANINGS)[number]
export const AGING_POTENTIALS = ['drink_now', 'y3_5', 'y5_10', 'y10_plus'] as const
export type AgingPotential = (typeof AGING_POTENTIALS)[number]
export const GLASS_TYPES = ['flute', 'tulip', 'white', 'large_red', 'balloon', 'dessert'] as const
export type GlassType = (typeof GLASS_TYPES)[number]
export const OPENINGS = ['none', 'open_ahead', 'aerate', 'decant_sediment'] as const
export type Opening = (typeof OPENINGS)[number]

export const AROMA_FAMILIES = [
  'red_fruit',
  'black_fruit',
  'orchard_fruit',
  'stone_fruit',
  'citrus',
  'tropical_fruit',
  'floral',
  'herbaceous',
  'herbal_balsamic',
  'varietal_spice',
  'mineral',
  'yeast_bakery',
  'dairy',
  'fermentative',
  'oak_sweet_spice',
  'toasted',
  'tobacco_leather',
  'earthy',
  'dried_fruit_nuts',
  'honey_wax',
  'ethereal',
  'cooked_fruit',
  'oxidative',
] as const
export type AromaFamily = (typeof AROMA_FAMILIES)[number]
export const AROMA_ORIGINS = ['primary', 'secondary', 'tertiary'] as const
export type AromaOrigin = (typeof AROMA_ORIGINS)[number]

/** The ten palate scales the pairing engine reads. */
export const PALATE_SCALES = [
  'sweetness',
  'alcohol',
  'softness',
  'acidity',
  'tannin',
  'sapidity',
  'body',
  'flavor_intensity',
  'persistence',
  'flavor_quality',
] as const
export type PalateScale = (typeof PALATE_SCALES)[number]

export interface GrapeShare {
  name: string
  percent?: number
}

/** The told parts of a wine's story. */
export const STORY_CHAPTERS = ['place', 'maker', 'land', 'grape', 'cellar', 'glass'] as const
export type StoryChapter = (typeof STORY_CHAPTERS)[number]

/** A chapter as written for the guest: our own words over the registry's facts. */
export interface StoryText {
  title: string
  text: string
}

export interface Denomination {
  id: string
  name: string
  slug: string
  level: string | null
  country: string
  regions: string[]
  allowed_grapes: { name: string; min_percent?: number; max_percent?: number }[] | null
  allowed_types: WineType[] | null
  min_abv: number | null
  rules_summary: string | null
  rules_url: string | null
  created_at: string
  updated_at: string
}

export interface Producer {
  id: string
  name: string
  slug: string
  country: string
  region: string | null
  province: string | null
  municipality: string | null
  website: string | null
  producer_type: ProducerType | null
  hectares: number | null
  bottles_per_year: number | null
  own_grapes_only: boolean | null
  grower_is_winemaker: boolean | null
  independent_growers_member: boolean | null
  heroic_viticulture: boolean | null
  history: string | null
  philosophy: string | null
  created_at: string
  updated_at: string
}

export interface WineLabel {
  id: string
  producer_id: string
  denomination_id: string | null
  name: string
  canonical_key: string
  wine_type: WineType
  status: LabelStatus

  region: string | null
  subzone: string | null
  mentions: string[] | null
  vineyard_name: string | null
  grape_varieties: GrapeShare[] | null
  native_rare_grape: boolean | null
  is_non_vintage: boolean
  formats_ml: number[] | null
  bottles_produced: number | null

  soil: string[] | null
  climate: Climate | null
  farming: Farming | null
  altitude_min_m: number | null
  altitude_max_m: number | null
  vine_age_years: number | null
  old_vines: boolean | null
  harvest: 'manual' | 'mechanical' | null
  yield_q_ha: number | null
  exposure: string | null
  training_system: string | null

  fermentation_vessels: string[] | null
  aging_vessels: string[] | null
  aging_months: number | null
  oak: Oak | null
  new_oak_percent: number | null
  oak_toast: OakToast | null
  maceration_days: number | null
  skin_contact_white: boolean | null
  malolactic: Malolactic | null
  lees_months: number | null
  batonnage: boolean | null
  yeast: 'indigenous' | 'selected' | null
  bottle_aging_months: number | null
  sulfites: Sulfites | null
  filtration: 'yes' | 'light' | 'no' | null
  vinification_notes: string | null

  sparkling_method: SparklingMethod | null
  dosage: Dosage | null

  grape_drying: 'on_vine' | 'in_loft' | null
  noble_rot: boolean | null
  fortified: boolean | null
  oxidative_aging: boolean | null

  is_discovery: boolean
  discovery_set_by: string | null
  discovery_set_at: string | null

  created_at: string
  updated_at: string
}

export interface WineProfile extends Record<PalateScale, Scale5 | null> {
  label_id: string

  color: WineColor | null
  color_intensity: Scale5 | null
  viscosity: Scale5 | null

  aroma_intensity: Scale5 | null
  aroma_complexity: Scale5 | null
  aroma_quality: Scale5 | null

  tannin_quality: TanninQuality | null
  effervescence: Effervescence | null

  balance: Scale3 | null
  balance_leaning: BalanceLeaning | null
  harmony: Scale3 | null
  typicity: Scale3 | null
  aging_potential: AgingPotential | null
  tasting_notes: string | null
  /** The wine's story as told to the guest, one short text per chapter. */
  narrative: Partial<Record<StoryChapter, StoryText>> | null

  serving_temp_min: number | null
  serving_temp_max: number | null
  glass_type: GlassType | null
  opening: Opening | null
  opening_minutes: number | null
  meal_stages: string[] | null
  days_after_opening: number | null

  profile_version: number
  generated_by: string | null
  generated_at: string | null
  reviewed_by: string | null
  reviewed_at: string | null
  created_at: string
  updated_at: string
}

export interface WineAroma {
  id: string
  label_id: string
  family: AromaFamily
  origin: AromaOrigin
  descriptor: string | null
  position: number
}

/** Profile fields a single vintage may override. */
export type ProfileOverrides = Partial<
  Pick<
    WineProfile,
    | PalateScale
    | 'color'
    | 'color_intensity'
    | 'aroma_intensity'
    | 'aroma_complexity'
    | 'tannin_quality'
    | 'balance'
    | 'balance_leaning'
  >
>

export interface WineVintage {
  id: string
  label_id: string
  /** null = non-vintage */
  year: number | null
  abv: number | null
  residual_sugar_g_l: number | null
  grape_varieties: GrapeShare[] | null
  aging_months: number | null
  bottles_produced: number | null
  disgorged_on: string | null
  profile_overrides: ProfileOverrides | null
  drink_from: number | null
  drink_until: number | null
  vintage_notes: string | null
  created_at: string
  updated_at: string
}

export type VintageCharacter = 'hot' | 'cool' | 'rainy' | 'balanced'

export interface VintageReport {
  id: string
  denomination_id: string | null
  region: string | null
  year: number
  character: VintageCharacter | null
  quality: Scale5 | null
  notes: string | null
  source_url: string
  created_at: string
}

export type RecognitionLevel = 'mentioned' | 'awarded' | 'top'

export interface WineAward {
  id: string
  label_id: string
  vintage_id: string | null
  guide: string
  edition: number | null
  award: string | null
  score: number | null
  score_scale: string | null
  recognition_level: RecognitionLevel
  source_url: string | null
  entered_by: string | null
  created_at: string
}

export interface SommelierReview {
  id: string
  label_id: string
  vintage_id: string | null
  /** 50-100 */
  score: number
  note: string | null
  reviewer_id: string
  tasted_on: string
  created_at: string
}

export type SourcedEntity =
  | 'denomination'
  | 'producer'
  | 'label'
  | 'profile'
  | 'aroma'
  | 'vintage'

export const SOURCE_TYPES = [
  'producer_sheet',
  'producer_direct',
  'production_rules',
  'consortium',
  'label_text',
  'model_inference',
  'human',
] as const
export type SourceType = (typeof SOURCE_TYPES)[number]

export interface FieldSource {
  id: string
  entity_type: SourcedEntity
  entity_id: string
  field: string
  source_type: SourceType
  source_url: string | null
  retrieved_at: string
}

/** Where a wine is in its life; computed from the drink window, never stored. */
export type EvolutionState = 'immature' | 'young' | 'ready' | 'mature' | 'old'
