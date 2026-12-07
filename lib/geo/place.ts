// ============================================
// WYN - Where a wine comes from, as a point on its region's map
// Server only: it reads the shapes of every municipality.
// ============================================

import calabria from '@/data/geo/calabria.municipalities.json'
import zones from '@/data/geo/zones.json'
import { slugify } from '@/lib/registry/sheet'
import type { WinePlace } from '@/types'
import { REGIONS } from './regions'

interface Municipality {
  name: string
  centre: number[]
  shape: string
}

const MUNICIPALITIES: Record<string, Record<string, Municipality>> = { calabria }
const ZONES: Record<string, { core: string[]; partly: string[] }> = zones

export interface Origin {
  region: string | null
  /** Where the producer is, when its sheet says so. */
  municipality: string | null
  denomination: { slug: string; name: string } | null
}

/** The place to show for a wine, or null when its region cannot be drawn yet. */
export function placeOf({ region, municipality, denomination }: Origin): WinePlace | null {
  const key = region ? slugify(region) : ''
  const towns = MUNICIPALITIES[key]
  if (!region || !towns || !REGIONS[key]) return null

  const shapes = (slugs: string[]) => slugs.flatMap((slug) => (towns[slug] ? [towns[slug].shape] : [])).join('')
  const zone = denomination ? ZONES[denomination.slug] : undefined
  const home = municipality ? towns[slugify(municipality)] : undefined
  const core = (zone?.core ?? []).flatMap((slug) => (towns[slug] ? [towns[slug].centre] : []))
  const middle = core.length ? [0, 1].map((axis) => core.reduce((sum, centre) => sum + centre[axis], 0) / core.length) : null
  const point = home?.centre ?? middle

  return {
    region: key,
    name: home?.name ?? (zone && denomination ? denomination.name : region),
    point: point ? [point[0], point[1]] : null,
    zone: zone ? { core: shapes(zone.core), partly: shapes(zone.partly) } : null,
  }
}
