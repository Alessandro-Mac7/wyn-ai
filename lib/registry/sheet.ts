// ============================================
// WYN - Registry sheets
// The file format research is written in before it enters the database
// (one JSON file per producer under data/registry/), and the checks every
// sheet passes first. Run from Node by scripts/registry-load.mjs, hence the
// relative imports with their extension.
// ============================================

import {
  AGING_POTENTIALS,
  AROMA_FAMILIES,
  AROMA_ORIGINS,
  BALANCE_LEANINGS,
  CLIMATES,
  DOSAGES,
  EFFERVESCENCES,
  FARMINGS,
  GLASS_TYPES,
  MALOLACTICS,
  OAKS,
  OAK_TOASTS,
  OPENINGS,
  PALATE_SCALES,
  PRODUCER_TYPES,
  SOURCE_TYPES,
  SPARKLING_METHODS,
  STORY_CHAPTERS,
  SULFITES,
  TANNIN_QUALITIES,
  WINE_COLORS,
} from '../../types/registry.ts'
import type {
  Producer,
  SourceType,
  WineAroma,
  WineLabel,
  WineProfile,
  WineVintage,
} from '../../types/registry.ts'

type Managed = 'id' | 'created_at' | 'updated_at'

/** Where one fact comes from. Facts need a link; a deduction does not. */
export interface SheetSource {
  type: SourceType
  url?: string | null
}

export type SheetProducer = Pick<Producer, 'name' | 'slug'> &
  Partial<Omit<Producer, Managed | 'name' | 'slug' | 'country'>>

export type SheetProfile = Partial<
  Omit<WineProfile, 'label_id' | 'profile_version' | 'generated_by' | 'generated_at' | 'reviewed_by' | 'reviewed_at' | 'created_at' | 'updated_at'>
>

export type SheetVintage = Pick<WineVintage, 'year'> &
  Partial<Omit<WineVintage, Managed | 'label_id' | 'year' | 'profile_overrides'>>

export type SheetLabel = Pick<WineLabel, 'name' | 'wine_type'> &
  Partial<
    Omit<
      WineLabel,
      Managed | 'name' | 'wine_type' | 'producer_id' | 'denomination_id' | 'canonical_key' | 'status' | 'is_discovery' | 'discovery_set_by' | 'discovery_set_at'
    >
  > & {
    /** Slug of the denomination, or null for a table wine. */
    denomination: string | null
    /** One entry per filled fact, keyed by field name. */
    sources: Record<string, SheetSource>
    profile?: SheetProfile | null
    aromas?: Pick<WineAroma, 'family' | 'origin' | 'descriptor'>[]
    vintages?: SheetVintage[]
  }

export interface ProducerSheet {
  producer: SheetProducer
  /** Field name to the page it was read on. */
  producer_sources: Record<string, string>
  labels: SheetLabel[]
}

export interface SheetIssue {
  level: 'error' | 'warning'
  /** Label name, or "producer". */
  where: string
  message: string
}

/** Lower case, no accents, words joined by dashes. */
export function slugify(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

/** The key a label is matched on: producer and name, normalised. */
export function canonicalKey(producerSlug: string, labelName: string): string {
  return `${producerSlug}|${slugify(labelName)}`
}

const WINE_TYPES = ['red', 'white', 'rose', 'sparkling', 'dessert']
const SCALES_5 = [...PALATE_SCALES, 'color_intensity', 'viscosity', 'aroma_intensity', 'aroma_complexity', 'aroma_quality'] as const
const SCALES_3 = ['balance', 'harmony', 'typicity'] as const

const LABEL_VOCAB: Record<string, readonly string[]> = {
  climate: CLIMATES,
  farming: FARMINGS,
  oak: OAKS,
  oak_toast: OAK_TOASTS,
  malolactic: MALOLACTICS,
  sulfites: SULFITES,
  sparkling_method: SPARKLING_METHODS,
  dosage: DOSAGES,
  harvest: ['manual', 'mechanical'],
  yeast: ['indigenous', 'selected'],
  filtration: ['yes', 'light', 'no'],
  grape_drying: ['on_vine', 'in_loft'],
}
const PROFILE_VOCAB: Record<string, readonly string[]> = {
  color: WINE_COLORS,
  tannin_quality: TANNIN_QUALITIES,
  effervescence: EFFERVESCENCES,
  balance_leaning: BALANCE_LEANINGS,
  aging_potential: AGING_POTENTIALS,
  glass_type: GLASS_TYPES,
  opening: OPENINGS,
}

/** What fits on a phone: a title of two lines, a text of five. */
const NARRATIVE_TITLE_MAX = 40
const NARRATIVE_TEXT_MAX = 260

/** Fields of a label that are not facts about the wine and so carry no source. */
const UNSOURCED = new Set(['name', 'wine_type', 'denomination', 'sources', 'profile', 'aromas', 'vintages'])

const filled = (value: unknown) => value !== null && value !== undefined && !(Array.isArray(value) && value.length === 0)
const isHttp = (url: unknown) => typeof url === 'string' && /^https?:\/\//.test(url)
const inRange = (value: unknown, min: number, max: number) =>
  typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max

/**
 * Everything wrong or doubtful in a sheet. Errors stop it from being loaded;
 * warnings are for the reviewer. `denominationSlugs` are the ones the
 * database knows.
 */
export function checkSheet(sheet: ProducerSheet, denominationSlugs: ReadonlySet<string>): SheetIssue[] {
  const issues: SheetIssue[] = []
  const add = (level: SheetIssue['level'], where: string, message: string) => issues.push({ level, where, message })

  const { producer } = sheet
  if (!producer?.name || !producer.slug) add('error', 'producer', 'name and slug are required')
  else if (producer.slug !== slugify(producer.slug)) add('error', 'producer', `slug "${producer.slug}" is not normalised`)
  if (filled(producer?.producer_type) && !PRODUCER_TYPES.includes(producer.producer_type as never)) {
    add('error', 'producer', `producer_type "${producer.producer_type}" is not in the vocabulary`)
  }
  for (const [field, value] of Object.entries(producer ?? {})) {
    if (field === 'name' || field === 'slug' || !filled(value)) continue
    if (!isHttp(sheet.producer_sources?.[field])) add('error', 'producer', `${field} has no source link`)
  }

  const seen = new Set<string>()
  for (const label of sheet.labels ?? []) {
    const where = label.name || '(unnamed label)'
    const err = (message: string) => add('error', where, message)
    const warn = (message: string) => add('warning', where, message)

    if (!label.name) err('name is required')
    const key = canonicalKey(producer?.slug ?? '', label.name ?? '')
    if (seen.has(key)) err('appears twice in this sheet')
    seen.add(key)

    if (!WINE_TYPES.includes(label.wine_type)) err(`wine_type "${label.wine_type}" is not in the vocabulary`)
    if (label.denomination && !denominationSlugs.has(label.denomination)) {
      err(`denomination "${label.denomination}" is not in the registry`)
    }

    for (const [field, allowed] of Object.entries(LABEL_VOCAB)) {
      const value = (label as Record<string, unknown>)[field]
      if (filled(value) && !allowed.includes(value as string)) err(`${field} "${value}" is not in the vocabulary`)
    }
    if (filled(label.new_oak_percent) && !inRange(label.new_oak_percent, 0, 100)) err('new_oak_percent must be 0-100')

    // Every stated fact needs to say where it comes from.
    for (const [field, value] of Object.entries(label)) {
      if (UNSOURCED.has(field) || !filled(value)) continue
      const source = label.sources?.[field]
      if (!source) err(`${field} has no source`)
      else if (!SOURCE_TYPES.includes(source.type)) err(`${field}: source type "${source.type}" is not in the vocabulary`)
      else if (source.type === 'model_inference') err(`${field} is a fact and cannot be a deduction`)
      else if (source.type !== 'human' && !isHttp(source.url)) err(`${field}: source has no link`)
    }

    const grapes = label.grape_varieties ?? []
    const shares = grapes.map((g) => g.percent).filter((p): p is number => typeof p === 'number')
    if (shares.length === grapes.length && grapes.length > 0) {
      const total = shares.reduce((a, b) => a + b, 0)
      if (Math.abs(total - 100) > 1) warn(`grape shares add up to ${total}%`)
    }

    const profile = label.profile
    if (profile) {
      for (const scale of SCALES_5) {
        if (filled(profile[scale]) && !inRange(profile[scale], 1, 5)) err(`profile ${scale} must be 1-5`)
      }
      for (const scale of SCALES_3) {
        if (filled(profile[scale]) && !inRange(profile[scale], 1, 3)) err(`profile ${scale} must be 1-3`)
      }
      for (const [field, allowed] of Object.entries(PROFILE_VOCAB)) {
        const value = (profile as Record<string, unknown>)[field]
        if (filled(value) && !allowed.includes(value as string)) err(`profile ${field} "${value}" is not in the vocabulary`)
      }
      // Coherence between the profile and what the wine is.
      for (const [chapter, told] of Object.entries(profile.narrative ?? {})) {
        if (!STORY_CHAPTERS.includes(chapter as never)) err(`narrative "${chapter}" is not a chapter`)
        else if (!told?.title || !told.text) err(`narrative ${chapter} needs a title and a text`)
        else if (told.title.length > NARRATIVE_TITLE_MAX || told.text.length > NARRATIVE_TEXT_MAX) warn(`narrative ${chapter} is too long for the screen`)
      }
      const tannin = profile.tannin ?? 0
      const sweetness = profile.sweetness ?? 0
      const fizz = profile.effervescence
      if ((label.wine_type === 'white' || label.wine_type === 'sparkling') && tannin >= 3 && !label.skin_contact_white) {
        warn(`tannin ${tannin} is high for a ${label.wine_type} wine`)
      }
      if (label.wine_type === 'red' && tannin === 1) warn('tannin 1 is unusually low for a red')
      if (label.wine_type === 'dessert' && sweetness > 0 && sweetness < 3) warn(`sweetness ${sweetness} is low for a dessert wine`)
      if (label.wine_type !== 'dessert' && sweetness >= 4 && !label.dosage) warn(`sweetness ${sweetness} on a wine not marked as sweet`)
      if (label.wine_type === 'sparkling' && fizz && fizz !== 'sparkling' && fizz !== 'semi_sparkling') {
        warn(`effervescence "${fizz}" on a sparkling wine`)
      }
      if (label.wine_type !== 'sparkling' && fizz === 'sparkling') warn('effervescence "sparkling" on a wine of another type')
      const { serving_temp_min: low, serving_temp_max: high } = profile
      if (filled(low) && filled(high) && (low as number) > (high as number)) err('serving temperature range is inverted')
    }

    for (const aroma of label.aromas ?? []) {
      if (!AROMA_FAMILIES.includes(aroma.family)) err(`aroma family "${aroma.family}" is not in the vocabulary`)
      if (!AROMA_ORIGINS.includes(aroma.origin)) err(`aroma origin "${aroma.origin}" is not in the vocabulary`)
    }

    const years = new Set<number | null>()
    for (const vintage of label.vintages ?? []) {
      if (years.has(vintage.year)) err(`vintage ${vintage.year} appears twice`)
      years.add(vintage.year)
      if (vintage.year !== null && !inRange(vintage.year, 1900, 2100)) err(`vintage year ${vintage.year} is not plausible`)
      if (filled(vintage.abv) && ((vintage.abv as number) < 4 || (vintage.abv as number) > 22)) {
        err(`alcohol ${vintage.abv}% is not plausible`)
      }
      const { drink_from: from, drink_until: until } = vintage
      if (filled(from) && filled(until) && (from as number) > (until as number)) err(`vintage ${vintage.year}: drink window is inverted`)
    }
  }
  return issues
}
