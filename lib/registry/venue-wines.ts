// ============================================
// WYN - A venue's list read together with the registry
// Server only. The list entry says what the venue sells and at what price;
// the registry label it is linked to says how the wine tastes.
// ============================================

import { supabase } from '@/lib/supabase'
import { supabaseAdmin } from '@/lib/supabase-auth-server'
import { evolutionState, goesWith } from '@/lib/pairing'
import type { DishChoice } from '@/lib/pairing/questions'
import { placeOf } from '@/lib/geo/place'
import { PALATE_SCALES, type Effervescence, type GrapeShare, type PairingWine, type PalateScale, type Scale5, type StoryChapter, type StoryText, type TableWine, type WineStory, type WineType } from '@/types'
import { matchLabel, type LabelCandidate } from './match'

type One<T> = T | T[] | null

interface ProfileRow extends Record<PalateScale, Scale5 | null> {
  aroma_intensity: Scale5 | null
  effervescence: Effervescence | null
  tasting_notes: string | null
  serving_temp_min: number | null
  serving_temp_max: number | null
  opening_minutes: number | null
  narrative: Partial<Record<StoryChapter, StoryText>> | null
}

interface AwardRow {
  guide: string
  edition: number | null
  award: string | null
  score: number | string | null
  score_scale: string | null
  recognition_level: 'mentioned' | 'awarded' | 'top'
}

interface ListRow {
  id: string
  name: string
  producer: string | null
  year: number | null
  wine_type: WineType
  price: number | string
  price_glass: number | string | null
  recommended: boolean
  label: One<{
    region: string | null
    is_discovery: boolean
    grape_varieties: GrapeShare[] | null
    maceration_days: number | null
    aging_months: number | null
    aging_vessels: string[] | null
    bottle_aging_months: number | null
    denomination: One<{ slug: string; name: string }>
    aromas: { descriptor: string | null }[] | null
    producer: One<{ region: string | null; municipality: string | null }>
    profile: One<ProfileRow>
    vintages: { year: number | null; drink_from: number | null; drink_until: number | null }[] | null
    awards: AwardRow[] | null
  }>
}

const LIST_COLUMNS = `
  id, name, producer, year, wine_type, price, price_glass, recommended,
  label:wine_labels (
    region, is_discovery, grape_varieties, maceration_days, aging_months, aging_vessels, bottle_aging_months,
    denomination:denominations ( slug, name ),
    aromas:wine_aromas ( descriptor ),
    producer:producers ( region, municipality ),
    profile:wine_profiles ( ${PALATE_SCALES.join(', ')}, aroma_intensity, effervescence, tasting_notes, serving_temp_min, serving_temp_max, opening_minutes, narrative ),
    vintages:wine_vintages ( year, drink_from, drink_until ),
    awards:wine_awards ( guide, edition, award, score, score_scale, recognition_level )
  )`

const one = <T>(value: One<T>): T | null => (Array.isArray(value) ? value[0] ?? null : value)

export interface ListedWine {
  wine: TableWine
  /** Null until the wine is linked to a label with a complete profile. */
  pairing: PairingWine | null
}

const AWARD_RANK = { top: 0, awarded: 1, mentioned: 2 } as const

/** Guide recognitions as one line each, "Tre Bicchieri, Gambero Rosso 2026", the highest first. */
function toAwards(rows: AwardRow[]): string[] {
  return [...rows]
    .sort((a, b) => AWARD_RANK[a.recognition_level] - AWARD_RANK[b.recognition_level] || (b.edition ?? 0) - (a.edition ?? 0))
    .map((row) => {
      const score = row.score === null ? null : `${Number(row.score)}${row.score_scale ? `/${row.score_scale}` : ''}`
      return [row.award ?? score, [row.guide, row.edition].filter(Boolean).join(' ')].filter(Boolean).join(', ')
    })
}

/** Vessels some sheets name in English, as the guest reads them. */
const VESSEL_NAMES: Record<string, string> = { steel: 'acciaio', wood: 'legno', oak: 'rovere', chestnut: 'castagno' }

/** What the registry can tell about the bottle; null for a wine it does not know. */
function toStory(row: ListRow, pairing: PairingWine | null, dishes: DishChoice[]): WineStory | null {
  const label = one(row.label)
  if (!label) return null
  const profile = one(label.profile)
  const producer = one(label.producer)
  const denomination = one(label.denomination)
  const low = profile?.serving_temp_min
  const high = profile?.serving_temp_max
  return {
    place: placeOf({ region: label.region ?? producer?.region ?? null, municipality: producer?.municipality ?? null, denomination }),
    denomination: denomination?.name ?? null,
    grapes: (label.grape_varieties ?? []).map((grape) => (grape.percent ? `${grape.name} ${grape.percent}%` : grape.name)),
    macerationDays: label.maceration_days,
    agingMonths: label.aging_months,
    agingVessels: (label.aging_vessels ?? []).map((vessel) => VESSEL_NAMES[vessel] ?? vessel),
    bottleAgingMonths: label.bottle_aging_months,
    aromas: (label.aromas ?? []).flatMap((aroma) => (aroma.descriptor ? [aroma.descriptor] : [])),
    notes: profile?.tasting_notes ?? null,
    servingTemp: low && high ? `${low}–${high} °C` : null,
    openingMinutes: profile?.opening_minutes ?? null,
    pairsWith: pairing ? goesWith(pairing, dishes) : [],
    narrative: profile?.narrative ?? {},
  }
}

/** What the engine needs, or null when a scale it reads is missing. */
function toPairingWine(row: ListRow, year: number): PairingWine | null {
  const label = one(row.label)
  const profile = label && one(label.profile)
  if (!label || !profile || !profile.aroma_intensity || !profile.effervescence) return null

  const palate: Partial<Record<PalateScale, Scale5>> = {}
  for (const scale of PALATE_SCALES) {
    const value = profile[scale]
    if (!value) return null
    palate[scale] = value
  }

  const vintage = label.vintages?.find((v) => v.year === row.year)
  return {
    ...(palate as Record<PalateScale, Scale5>),
    id: row.id,
    wine_type: row.wine_type,
    price: Number(row.price),
    available: true,
    region: label.region ?? one(label.producer)?.region ?? null,
    aroma_intensity: profile.aroma_intensity,
    effervescence: profile.effervescence,
    evolution: vintage ? evolutionState(vintage.drink_from, vintage.drink_until, year) : null,
    has_award: Boolean(label.awards?.length),
    is_discovery: label.is_discovery,
    recommended: row.recommended,
  }
}

/**
 * The wines a venue has on its list tonight, each with its profile when the registry has one.
 * `dishes` are what the venue cooks: each wine's story names the ones it goes well with.
 */
export async function getVenueList(venueId: string, dishes: DishChoice[] = []): Promise<ListedWine[]> {
  const { data, error } = await supabase
    .from('wines')
    .select(LIST_COLUMNS)
    .eq('venue_id', venueId)
    .eq('available', true)
    .order('price')

  if (error) {
    console.error('Error reading the venue list:', error)
    return []
  }

  const year = new Date().getFullYear()
  return (data as unknown as ListRow[]).map((row) => {
    const pairing = toPairingWine(row, year)
    return {
      wine: {
        id: row.id,
        name: row.name,
        producer: row.producer,
        year: row.year,
        wine_type: row.wine_type,
        price: Number(row.price),
        price_glass: row.price_glass === null ? null : Number(row.price_glass),
        body: pairing?.body ?? null,
        tannin: pairing?.tannin ?? null,
        awards: toAwards(one(row.label)?.awards ?? []),
        story: toStory(row, pairing, dishes),
      },
      pairing,
    }
  })
}

/**
 * Links the venue's unlinked wines to registry labels. Runs after the list
 * changes; a wine the registry does not know simply stays unlinked.
 */
export async function linkVenueWines(venueId: string): Promise<number> {
  const [{ data: wines }, { data: labels }] = await Promise.all([
    supabaseAdmin.from('wines').select('id, name, producer, wine_type').eq('venue_id', venueId).is('label_id', null).not('producer', 'is', null),
    supabaseAdmin.from('wine_labels').select('id, name, wine_type, producer:producers ( name )'),
  ])
  if (!wines?.length || !labels?.length) return 0

  const candidates: LabelCandidate[] = (labels as unknown as (Omit<LabelCandidate, 'producer_name'> & { producer: One<{ name: string }> })[]).map(
    ({ producer, ...label }) => ({ ...label, producer_name: one(producer)?.name ?? '' })
  )

  let linked = 0
  for (const wine of wines) {
    const labelId = matchLabel(wine, candidates)
    if (!labelId) continue
    const { error } = await supabaseAdmin.from('wines').update({ label_id: labelId }).eq('id', wine.id)
    if (!error) linked += 1
  }
  return linked
}
