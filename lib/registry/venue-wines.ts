// ============================================
// WYN - A venue's list read together with the registry
// Server only. The list entry says what the venue sells and at what price;
// the registry label it is linked to says how the wine tastes.
// ============================================

import { supabase } from '@/lib/supabase'
import { supabaseAdmin } from '@/lib/supabase-auth-server'
import { evolutionState } from '@/lib/pairing'
import { PALATE_SCALES, type Effervescence, type GrapeShare, type PairingWine, type PalateScale, type Scale5, type TableWine, type WineStory, type WineType } from '@/types'
import { matchLabel, type LabelCandidate } from './match'

type One<T> = T | T[] | null

interface ProfileRow extends Record<PalateScale, Scale5 | null> {
  aroma_intensity: Scale5 | null
  effervescence: Effervescence | null
  tasting_notes: string | null
  serving_temp_min: number | null
  serving_temp_max: number | null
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
    denomination: One<{ name: string }>
    aromas: { descriptor: string | null }[] | null
    producer: One<{ region: string | null; history: string | null }>
    profile: One<ProfileRow>
    vintages: { year: number | null; drink_from: number | null; drink_until: number | null }[] | null
    awards: { id: string }[] | null
  }>
}

const LIST_COLUMNS = `
  id, name, producer, year, wine_type, price, price_glass, recommended,
  label:wine_labels (
    region, is_discovery, grape_varieties,
    denomination:denominations ( name ),
    aromas:wine_aromas ( descriptor ),
    producer:producers ( region, history ),
    profile:wine_profiles ( ${PALATE_SCALES.join(', ')}, aroma_intensity, effervescence, tasting_notes, serving_temp_min, serving_temp_max ),
    vintages:wine_vintages ( year, drink_from, drink_until ),
    awards:wine_awards ( id )
  )`

const one = <T>(value: One<T>): T | null => (Array.isArray(value) ? value[0] ?? null : value)

export interface ListedWine {
  wine: TableWine
  /** Null until the wine is linked to a label with a complete profile. */
  pairing: PairingWine | null
  notes: string | null
  story: WineStory | null
}

/** What the registry can tell about the bottle; null for a wine it does not know. */
function toStory(row: ListRow): WineStory | null {
  const label = one(row.label)
  if (!label) return null
  const profile = one(label.profile)
  const { serving_temp_min: low, serving_temp_max: high } = profile ?? { serving_temp_min: null, serving_temp_max: null }
  return {
    grapes: (label.grape_varieties ?? []).map((grape) => (grape.percent ? `${grape.name} ${grape.percent}%` : grape.name)),
    aromas: (label.aromas ?? []).flatMap((aroma) => (aroma.descriptor ? [aroma.descriptor] : [])),
    denomination: one(label.denomination)?.name ?? null,
    servingTemp: low && high ? `${low}–${high} °C` : null,
    producerHistory: one(label.producer)?.history ?? null,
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

/** The wines a venue has on its list tonight, each with its profile when the registry has one. */
export async function getVenueList(venueId: string): Promise<ListedWine[]> {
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
      },
      pairing,
      notes: one(one(row.label)?.profile ?? null)?.tasting_notes ?? null,
      story: toStory(row),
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
