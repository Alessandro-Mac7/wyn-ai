// ============================================
// WYN - The regions the guest's screens can draw
// Safe for the browser: only the outline. The municipalities stay on the
// server (lib/geo/place.ts).
// ============================================

import calabria from '@/data/geo/calabria.outline.json'

export interface RegionShape {
  width: number
  height: number
  /** SVG path of the coast and borders. */
  outline: string
  /** Names written on the water, placed by hand. */
  seas: { name: string; x: number; y: number }[]
}

export const REGIONS: Record<string, RegionShape> = {
  calabria: {
    ...calabria,
    seas: [
      { name: 'Mar Ionio', x: 146, y: 236 },
      { name: 'Mar Tirreno', x: 0, y: 152 },
    ],
  },
}
