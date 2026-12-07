// ============================================
// WYN - Pairing engine
// Scores a venue's wines against a dish with the rules of the method and
// chooses three: the certainty, the territory, the discovery. The model
// explains the choice afterwards; it does not make it.
// ============================================

import type { PairingPick, PairingReason, PairingRequest, PairingSlot, PairingWine, DishProfile } from '@/types'
import { CONCORDANCE, CONTRAST, caseAdjustment, isExcluded, sensation } from './rules'

/** Below this a wine is not a pairing worth proposing. */
export const MIN_SCORE = 55
/** From this score a dish is named among those a wine goes well with. A first value: the owner reviews it. */
const GOES_WITH_SCORE = 70
/** How many dishes are named at most. */
const GOES_WITH_MAX = 4
/** Scores this close count as equal, and the tie-breakers decide. */
const TIE_BAND = 4
/** How much a first-choice wine loses when it is too young or too old. */
const OFF_PEAK_PENALTY = 15

interface Scored {
  wine: PairingWine
  score: number
  reasons: PairingReason[]
}

/**
 * How well one wine suits the dish, 0 to 100, with the rules that carried it.
 * Each rule compares the strongest dish sensation with the strongest wine
 * answer; it weighs more the more either of them stands out, so a wine is
 * marked down both for failing the dish and for overpowering it.
 */
export function scoreWine(dish: DishProfile, wine: PairingWine): Scored {
  let total = 0
  let weight = 0
  const reasons: (PairingReason & { strength: number })[] = []

  for (const rule of [...CONTRAST, ...CONCORDANCE]) {
    const dishKey = rule.dish.reduce((a, b) => (dish[b] > dish[a] ? b : a))
    const asked = dish[dishKey]
    let wineKey = rule.wine.reduce((a, b) => (sensation(wine, b) > sensation(wine, a) ? b : a))
    const fizz = sensation(wine, 'effervescence')
    if (rule.fizzHelps && Math.abs(asked - fizz) < Math.abs(asked - sensation(wine, wineKey))) {
      wineKey = 'effervescence'
    }
    const given = sensation(wine, wineKey)
    const w = Math.max(asked, given) - 1
    const closeness = rule.orMore && given >= asked ? 1 : 1 - Math.abs(asked - given) / 4
    total += closeness * w
    weight += w
    if (asked >= 3 && closeness >= 0.75) reasons.push({ dish: dishKey, wine: wineKey, strength: asked * closeness })
  }

  const base = weight === 0 ? 100 : (total / weight) * 100
  const score = Math.max(0, Math.min(100, Math.round(base + caseAdjustment(dish, wine))))
  reasons.sort((a, b) => b.strength - a.strength)
  return { wine, score, reasons: reasons.slice(0, 2).map(({ dish: d, wine: v }) => ({ dish: d, wine: v })) }
}

const offPeak = (wine: PairingWine) => wine.evolution === 'immature' || wine.evolution === 'old'
const atPeak = (wine: PairingWine) => wine.evolution === 'ready' || wine.evolution === 'mature'

/** The factors that move the choice between wines of equal score. */
function tieBreak(wine: PairingWine, dish: DishProfile): number {
  return (
    Number(sameRegion(wine, dish)) +
    Number(wine.has_award) +
    Number(wine.is_discovery) +
    Number(wine.recommended) +
    Number(atPeak(wine))
  )
}

const sameRegion = (wine: PairingWine, dish: DishProfile) =>
  Boolean(dish.region && wine.region && wine.region.toLowerCase() === dish.region.toLowerCase())

/**
 * The dishes a wine goes well with, best first: the same rules that choose a
 * wine for a dish, read the other way round.
 */
export function goesWith(wine: PairingWine, dishes: { name: string; profile: DishProfile }[]): string[] {
  return dishes
    .filter((dish) => !isExcluded(dish.profile, wine))
    .map((dish) => ({ name: dish.name, score: scoreWine(dish.profile, wine).score }))
    .filter((dish) => dish.score >= GOES_WITH_SCORE)
    .sort((a, b) => b.score - a.score)
    .slice(0, GOES_WITH_MAX)
    .map((dish) => dish.name)
}

/** Every wine that may be proposed for the request, best first. */
export function rankWines(wines: PairingWine[], request: PairingRequest): Scored[] {
  const { dish, alsoWith = [], maxPrice, minPrice, excludeTypes = [] } = request
  const dishes = [dish, ...alsoWith]
  return wines
    .filter(
      (wine) =>
        wine.available &&
        (maxPrice === undefined || wine.price <= maxPrice) &&
        (minPrice === undefined || wine.price >= minPrice) &&
        !excludeTypes.includes(wine.wine_type) &&
        !dishes.some((each) => isExcluded(each, wine))
    )
    .map((wine) => {
      // One bottle for several dishes is worth what it is worth with the dish it suits least.
      const scored = dishes.map((each) => scoreWine(each, wine)).reduce((worst, next) => (next.score < worst.score ? next : worst))
      return offPeak(wine) ? { ...scored, score: Math.max(0, scored.score - OFF_PEAK_PENALTY) } : scored
    })
    .filter((scored) => scored.score >= MIN_SCORE)
    .sort((a, b) => {
      const gap = b.score - a.score
      if (Math.abs(gap) > TIE_BAND) return gap
      return tieBreak(b.wine, dish) - tieBreak(a.wine, dish) || gap || a.wine.price - b.wine.price
    })
}

/**
 * The proposal: up to three bottles. The certainty is the soundest pairing;
 * the territory comes from the dish's own region; the discovery is a wine the
 * sommelier flagged. A slot with no wine of its kind takes the next best
 * bottle, at a price not yet shown when the list allows.
 */
export function recommend(wines: PairingWine[], request: PairingRequest): PairingPick[] {
  const ranked = rankWines(wines, request)
  const picks: PairingPick[] = []
  const taken = (s: Scored) => picks.some((p) => p.wine.id === s.wine.id)
  const newPrice = (s: Scored) => !picks.some((p) => p.wine.price === s.wine.price)

  const choose = (slot: PairingSlot, fits: (s: Scored) => boolean) => {
    const free = ranked.filter((s) => !taken(s))
    const pick = free.find(fits) ?? free.find(newPrice) ?? free[0]
    if (pick) picks.push({ slot, ...pick })
  }

  choose('certainty', (s) => !s.wine.is_discovery || ranked.every((r) => r.wine.is_discovery))
  choose('territory', (s) => sameRegion(s.wine, request.dish))
  choose('discovery', (s) => s.wine.is_discovery)
  return picks
}
