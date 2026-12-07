// ============================================
// The test bench: classic "dish -> right wine" cases on a small list of
// archetypal wines. First draft written from the method; the owner reviews
// and extends it, and every change to weights or rules must keep it green.
// Profiles here are archetypes, not real labels.
// ============================================

import { describe, expect, it } from 'vitest'
import type { DishProfile, PairingWine } from '@/types'
import { rankWines } from '.'

const wine = (id: string, wine_type: PairingWine['wine_type'], over: Partial<PairingWine>): PairingWine => ({
  id,
  wine_type,
  price: 30,
  available: true,
  region: null,
  sweetness: 1,
  alcohol: 3,
  softness: 3,
  acidity: 3,
  tannin: 1,
  sapidity: 3,
  body: 3,
  flavor_intensity: 3,
  persistence: 3,
  flavor_quality: 3,
  aroma_intensity: 3,
  effervescence: 'still',
  evolution: 'ready',
  has_award: false,
  is_discovery: false,
  recommended: false,
  ...over,
})

const LIST: PairingWine[] = [
  wine('fresh-white', 'white', { acidity: 4, sapidity: 4, body: 2, alcohol: 2, softness: 2, persistence: 2, aroma_intensity: 2 }),
  wine('aromatic-white', 'white', { acidity: 3, softness: 4, body: 3, aroma_intensity: 5, persistence: 3 }),
  wine('oaked-white', 'white', { acidity: 3, softness: 4, body: 4, alcohol: 4, aroma_intensity: 4, persistence: 4 }),
  wine('rose', 'rose', { acidity: 4, sapidity: 3, tannin: 2, body: 3, softness: 3 }),
  wine('classic-method', 'sparkling', { effervescence: 'sparkling', acidity: 4, sapidity: 4, body: 3, softness: 2, persistence: 3 }),
  wine('light-red', 'red', { tannin: 2, acidity: 4, body: 2, alcohol: 2, softness: 3, persistence: 2 }),
  wine('medium-red', 'red', { tannin: 3, acidity: 3, body: 3, alcohol: 3, softness: 3, persistence: 3 }),
  wine('tannic-red', 'red', { tannin: 4, acidity: 3, body: 4, alcohol: 4, softness: 3, persistence: 4, aroma_intensity: 4 }),
  wine('powerful-red', 'red', { tannin: 5, acidity: 3, body: 5, alcohol: 5, softness: 4, persistence: 5, aroma_intensity: 4 }),
  wine('sweet-sparkling', 'sparkling', { effervescence: 'sparkling', sweetness: 4, acidity: 4, body: 2, alcohol: 1, softness: 4, aroma_intensity: 5, persistence: 3 }),
  wine('passito', 'dessert', { sweetness: 5, softness: 5, acidity: 3, body: 4, alcohol: 4, aroma_intensity: 5, persistence: 5 }),
]

const dish = (over: Partial<DishProfile>): DishProfile => ({
  fatness: 1,
  oiliness: 1,
  succulence: 1,
  sweet_tendency: 1,
  sapidity: 2,
  bitter_tendency: 1,
  acid_tendency: 1,
  spiciness: 1,
  aromaticity: 2,
  pungency: 1,
  sweetness: 1,
  persistence: 3,
  structure: 3,
  traits: [],
  ...over,
})

interface Case {
  name: string
  dish: DishProfile
  /** The first proposal must be one of these. */
  first: string[]
  /** These must not appear among the first three. */
  never?: string[]
}

const REDS = ['light-red', 'medium-red', 'tannic-red', 'powerful-red']
const SWEET = ['sweet-sparkling', 'passito']

const CASES: Case[] = [
  {
    name: 'tagliata di manzo',
    dish: dish({ succulence: 4, oiliness: 2, bitter_tendency: 2, persistence: 4, structure: 4 }),
    first: ['tannic-red'],
    never: ['fresh-white', 'light-red', ...SWEET],
  },
  {
    name: 'brasato',
    dish: dish({ succulence: 5, fatness: 3, spiciness: 3, aromaticity: 4, persistence: 5, structure: 5 }),
    first: ['powerful-red', 'tannic-red'],
    never: ['fresh-white', 'light-red', 'rose', ...SWEET],
  },
  {
    name: 'pasta al ragù',
    dish: dish({ succulence: 3, fatness: 2, sweet_tendency: 3, aromaticity: 3 }),
    first: ['medium-red'],
    never: ['powerful-red', ...SWEET],
  },
  {
    name: 'fritto misto di pesce',
    dish: dish({ oiliness: 3, fatness: 3, sweet_tendency: 3, structure: 2, persistence: 2, traits: ['fried', 'fish'] }),
    first: ['classic-method', 'fresh-white'],
    never: ['medium-red', 'tannic-red', 'powerful-red', ...SWEET],
  },
  {
    name: 'crudo di pesce',
    dish: dish({ sweet_tendency: 3, sapidity: 2, structure: 1, persistence: 2, aromaticity: 2, traits: ['delicate_fish', 'fish'] }),
    first: ['fresh-white', 'classic-method'],
    never: ['medium-red', 'tannic-red', 'powerful-red', 'oaked-white', ...SWEET],
  },
  {
    name: 'ostriche',
    dish: dish({ sapidity: 4, sweet_tendency: 2, structure: 1, persistence: 3, traits: ['iodine', 'delicate_fish', 'fish'] }),
    first: ['fresh-white', 'classic-method'],
    never: [...REDS, ...SWEET],
  },
  {
    name: 'tagliere di salumi',
    dish: dish({ fatness: 4, sapidity: 4, spiciness: 2, aromaticity: 3, structure: 3 }),
    first: ['classic-method', 'rose', 'light-red', 'medium-red'],
    never: ['powerful-red', ...SWEET],
  },
  {
    name: "'nduja",
    dish: dish({ fatness: 4, sapidity: 4, pungency: 5, spiciness: 4, aromaticity: 4, persistence: 4, structure: 4 }),
    first: ['rose', 'aromatic-white', 'oaked-white', 'medium-red'],
    never: ['powerful-red', 'tannic-red'],
  },
  {
    name: 'carciofi alla romana',
    dish: dish({ bitter_tendency: 3, oiliness: 3, aromaticity: 3, structure: 2, traits: ['metallic_greens'] }),
    first: ['fresh-white', 'aromatic-white', 'classic-method'],
    never: [...REDS, 'rose', ...SWEET],
  },
  {
    name: 'risotto ai funghi',
    dish: dish({ fatness: 3, sweet_tendency: 3, aromaticity: 4, persistence: 3, structure: 3, traits: ['umami'] }),
    first: ['oaked-white', 'aromatic-white', 'medium-red', 'rose'],
    never: ['powerful-red', 'tannic-red', ...SWEET],
  },
  {
    name: 'gorgonzola piccante',
    dish: dish({ fatness: 4, sapidity: 4, aromaticity: 5, pungency: 2, persistence: 5, structure: 4, traits: ['blue_cheese'] }),
    first: ['passito'],
  },
  {
    name: 'torta al cioccolato',
    dish: dish({ sweetness: 4, fatness: 4, bitter_tendency: 3, aromaticity: 4, persistence: 5, structure: 4, traits: ['chocolate'] }),
    first: ['passito'],
    never: [...REDS, 'fresh-white', 'sweet-sparkling'],
  },
  {
    name: 'crostata di frutta',
    dish: dish({ sweetness: 3, fatness: 2, acid_tendency: 2, aromaticity: 3, persistence: 3, structure: 2 }),
    first: ['sweet-sparkling'],
    never: [...REDS, 'fresh-white', 'classic-method'],
  },
]

describe('pairing test bench', () => {
  it.each(CASES)('$name', ({ dish: d, first, never = [] }) => {
    const top = rankWines(LIST, { dish: d })
      .slice(0, 3)
      .map((s) => s.wine.id)
    expect(first, `proposed: ${top.join(', ')}`).toContain(top[0])
    for (const id of never) expect(top, `proposed: ${top.join(', ')}`).not.toContain(id)
  })
})
