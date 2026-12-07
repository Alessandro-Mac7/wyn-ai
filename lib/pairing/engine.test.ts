import { describe, expect, it } from 'vitest'
import type { DishProfile, PairingWine } from '@/types'
import { explain, goesWith, rankWines, recommend, scoreWine } from '.'

const dish = (over: Partial<DishProfile> = {}): DishProfile => ({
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

const wine = (id: string, over: Partial<PairingWine> = {}): PairingWine => ({
  id,
  wine_type: 'red',
  price: 30,
  available: true,
  region: null,
  sweetness: 1,
  alcohol: 3,
  softness: 3,
  acidity: 3,
  tannin: 3,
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

// Grilled sliced beef: succulent, structured, a little bitter from the grill.
const steak = dish({ succulence: 4, oiliness: 2, bitter_tendency: 2, persistence: 4, structure: 4, region: 'Calabria' })
// Mixed fried fish: oily, sweet-tending, light.
const fried = dish({ oiliness: 3, fatness: 3, sweet_tendency: 3, structure: 2, persistence: 2, traits: ['fried', 'fish'] })

const tannicRed = wine('tannic-red', { tannin: 4, alcohol: 4, body: 4, persistence: 4 })
const lightWhite = wine('light-white', { wine_type: 'white', tannin: 1, alcohol: 2, body: 2, acidity: 4, persistence: 2 })
const bubbles = wine('bubbles', {
  wine_type: 'sparkling',
  effervescence: 'sparkling',
  tannin: 1,
  alcohol: 2,
  body: 2,
  acidity: 4,
  persistence: 2,
})
const passito = wine('passito', { wine_type: 'dessert', sweetness: 4, tannin: 1, body: 4, softness: 4, persistence: 4 })

describe('scoreWine', () => {
  it('prefers a tannic red to a light white with grilled beef', () => {
    expect(scoreWine(steak, tannicRed).score).toBeGreaterThan(scoreWine(steak, lightWhite).score)
  })

  it('gives the reason in the words of the method', () => {
    const { reasons } = scoreWine(steak, tannicRed)
    expect(reasons.map(explain)).toContain('il tannino asciuga la succulenza')
  })

  it('marks a wine down for overpowering a plain dish', () => {
    expect(scoreWine(dish({ structure: 2 }), tannicRed).score).toBeLessThan(
      scoreWine(dish({ structure: 2 }), lightWhite).score
    )
  })

  it('stays between 0 and 100', () => {
    for (const w of [tannicRed, lightWhite, bubbles, passito]) {
      const { score } = scoreWine(fried, w)
      expect(score).toBeGreaterThanOrEqual(0)
      expect(score).toBeLessThanOrEqual(100)
    }
  })
})

describe('rankWines', () => {
  const ids = (dishProfile: DishProfile, list: PairingWine[], rest = {}) =>
    rankWines(list, { dish: dishProfile, ...rest }).map((s) => s.wine.id)

  it('proposes sparkling and fresh white with fried fish, never the tannic red', () => {
    const ranked = ids(fried, [tannicRed, lightWhite, bubbles])
    expect([...ranked].sort()).toEqual(['bubbles', 'light-white'])
  })

  it('lets bubbles answer a fat dish that the wine has too little acidity for', () => {
    const rich = dish({ fatness: 5, structure: 3 })
    const flat = { acidity: 2, sapidity: 2 } as const
    const still = wine('still', { wine_type: 'white', ...flat })
    const fizzy = wine('fizzy', { wine_type: 'sparkling', effervescence: 'sparkling', ...flat })
    expect(scoreWine(rich, fizzy).score).toBeGreaterThan(scoreWine(rich, still).score)
  })

  it('never proposes a wine that is unavailable or over budget', () => {
    const list = [wine('gone', { available: false }), wine('dear', { price: 90 }), wine('ok', { price: 40 })]
    expect(ids(dish(), list, { maxPrice: 50 })).toEqual(['ok'])
  })

  it('filters declared preferences before scoring', () => {
    expect(ids(fried, [bubbles, lightWhite], { excludeTypes: ['sparkling'] })).toEqual(['light-white'])
  })

  it('keeps dry wines away from dessert and sweet wines away from savoury dishes', () => {
    const dessert = dish({ sweetness: 4, fatness: 3, structure: 4, persistence: 4 })
    expect(ids(dessert, [tannicRed, passito])).toEqual(['passito'])
    expect(ids(steak, [tannicRed, passito])).toEqual(['tannic-red'])
  })

  it('allows a sweet wine with blue cheese', () => {
    const blue = dish({ fatness: 4, sapidity: 4, aromaticity: 4, structure: 4, persistence: 4, traits: ['blue_cheese'] })
    expect(ids(blue, [passito])).toEqual(['passito'])
  })

  it('rules out tannin with raw fish, artichokes and iodine', () => {
    for (const trait of ['delicate_fish', 'metallic_greens', 'iodine'] as const) {
      expect(ids(dish({ traits: [trait] }), [tannicRed])).toEqual([])
    }
  })

  it('rules out a light wine with the heaviest dishes, and the reverse', () => {
    expect(ids(dish({ structure: 5 }), [lightWhite])).toEqual([])
    expect(ids(dish({ structure: 2 }), [wine('huge', { body: 5 })])).toEqual([])
  })

  it('chooses for several dishes the wine that suits the weakest pairing best', () => {
    const forBoth = rankWines([tannicRed, lightWhite, bubbles], { dish: steak, alsoWith: [fried] })
    expect(forBoth.map((s) => s.wine.id)).not.toContain('tannic-red')
    const alone = rankWines([tannicRed], { dish: steak })[0].score
    expect(forBoth.every((s) => s.score <= alone)).toBe(true)
  })

  it('breaks a tie in favour of the wine the venue recommends', () => {
    const list = [wine('plain'), wine('house', { recommended: true })]
    expect(ids(dish(), list)[0]).toBe('house')
  })

  it('moves a wine past its best behind one that is ready', () => {
    const list = [wine('old', { evolution: 'old' }), wine('ready')]
    expect(ids(dish(), list)[0]).toBe('ready')
  })
})

describe('recommend', () => {
  const list = [
    wine('classic', { ...tannicRed, id: 'classic', price: 32, has_award: true }),
    wine('local', { ...tannicRed, id: 'local', price: 36, region: 'Calabria' }),
    wine('rare', { ...tannicRed, id: 'rare', price: 39, is_discovery: true }),
    wine('other', { ...tannicRed, id: 'other', price: 34 }),
  ]

  it('fills certainty, territory and discovery with three different bottles', () => {
    const picks = recommend(list, { dish: { ...steak, region: 'Calabria' } })
    expect(picks.map((p) => [p.slot, p.wine.id])).toEqual([
      ['certainty', 'classic'],
      ['territory', 'local'],
      ['discovery', 'rare'],
    ])
  })

  it('takes the next best bottle when a slot has no wine of its kind', () => {
    const picks = recommend(
      list.filter((w) => w.id !== 'rare'),
      { dish: steak }
    )
    expect(picks).toHaveLength(3)
    expect(new Set(picks.map((p) => p.wine.id)).size).toBe(3)
  })

  it('returns fewer than three when the list has fewer that suit', () => {
    expect(recommend([tannicRed, lightWhite], { dish: fried })).toHaveLength(1)
  })

  it('returns nothing rather than a poor pairing', () => {
    expect(recommend([tannicRed], { dish: dish({ traits: ['iodine'] }) })).toEqual([])
  })
})

describe('goesWith', () => {
  const dishes = [
    { name: 'Carne in umido', profile: dish({ fatness: 3, succulence: 5, sapidity: 3, aromaticity: 3, persistence: 5, structure: 5 }) },
    { name: 'Pesce crudo', profile: dish({ fatness: 2, sweet_tendency: 3, persistence: 2, structure: 2, traits: ['fish', 'delicate_fish'] }) },
  ]

  it('names the dishes a wine suits and leaves out the ones the rules exclude', () => {
    const red = wine('red', { tannin: 4, alcohol: 4, body: 4, persistence: 5, flavor_intensity: 4 })
    expect(goesWith(red, dishes)).toEqual(['Carne in umido'])
  })
})
