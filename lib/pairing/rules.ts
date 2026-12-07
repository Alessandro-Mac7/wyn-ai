// ============================================
// WYN - Pairing rules
// The tables of docs/WINE-METHOD.md section 12, as data.
// Change the method there first, then here.
// ============================================

import type { DishProfile, DishScale, DishTrait, PairingReason, PairingWine } from '@/types'

type WineSensation = PairingReason['wine']

interface Rule {
  dish: DishScale[]
  /** The wine answers with the strongest of these; on a tie, the first. */
  wine: WineSensation[]
  /** Bubbles can stand in for the answer when they suit the dish better; they never count against a wine. */
  fizzHelps?: boolean
  /** The wine may also give more than the dish asks: sugar equal to the dish's or above. */
  orMore?: boolean
}

/** By contrast: what is in the dish asks for its opposite in the wine. */
export const CONTRAST: Rule[] = [
  { dish: ['fatness', 'sweet_tendency'], wine: ['acidity', 'sapidity'], fizzHelps: true },
  { dish: ['oiliness', 'succulence'], wine: ['tannin', 'alcohol'] },
  { dish: ['sapidity', 'bitter_tendency', 'acid_tendency'], wine: ['softness'] },
]

/** By concordance: dish and wine sit at the same level. */
export const CONCORDANCE: Rule[] = [
  { dish: ['sweetness'], wine: ['sweetness'], orMore: true },
  { dish: ['spiciness', 'aromaticity'], wine: ['aroma_intensity'] },
  { dish: ['persistence'], wine: ['persistence'] },
  { dish: ['structure'], wine: ['body'] },
]

const FIZZ: Record<PairingWine['effervescence'], number> = {
  still: 1,
  lively: 3,
  semi_sparkling: 4,
  sparkling: 5,
}

/** How strongly a wine shows one sensation, 1 to 5. */
export function sensation(wine: PairingWine, key: WineSensation): number {
  return key === 'effervescence' ? FIZZ[wine.effervescence] : wine[key]
}

/** Reasons a wine must not be proposed with a dish at all. */
export function isExcluded(dish: DishProfile, wine: PairingWine): boolean {
  const has = (trait: DishTrait) => dish.traits.includes(trait)
  const dessert = dish.sweetness >= 3
  const sweetWine = wine.sweetness >= 3

  if (has('delicate_fish') && wine.tannin >= 4) return true
  if (dessert && !sweetWine) return true
  if (!dessert && sweetWine && !has('blue_cheese')) return true
  if (dish.structure === 5 && wine.body <= 2) return true
  if (wine.body === 5 && dish.structure <= 2) return true
  // The cases a sommelier knows, where one sensation turns unpleasant.
  // Any tannin you can feel turns metallic here, so only wines without it.
  if ((has('metallic_greens') || has('iodine')) && wine.tannin >= 2) return true
  if (has('fish') && wine.wine_type === 'red' && (wine.tannin > 2 || wine.acidity < 3)) return true
  if (has('chocolate') && wine.body < 4) return true
  return false
}

/** Points added or taken for the known cases that do not rule a wine out. */
export function caseAdjustment(dish: DishProfile, wine: PairingWine): number {
  const has = (trait: DishTrait) => dish.traits.includes(trait)
  const lifts = sensation(wine, 'effervescence') >= 4 || wine.acidity >= 4
  let points = 0
  if (dish.pungency >= 4) {
    if (wine.alcohol >= 4) points -= 10
    if (wine.tannin >= 4) points -= 10
    if (wine.softness >= 4) points += 5
  }
  if (has('umami') && wine.tannin >= 4) points -= 10
  // A red that passes the fish rule is possible, not the first idea.
  if (has('fish') && wine.wine_type === 'red') points -= 10
  if ((has('egg') || has('fried')) && lifts) points += 8
  if (has('blue_cheese') && wine.sweetness >= 3) points += 10
  return points
}

/** One line per rule, in the words of the method. */
const WHY: Partial<Record<DishScale, Partial<Record<WineSensation, string>>>> = {
  fatness: {
    acidity: "l'acidità pulisce la grassezza",
    effervescence: 'le bollicine puliscono la grassezza',
    sapidity: 'la sapidità pulisce la grassezza',
  },
  sweet_tendency: {
    acidity: "l'acidità dà slancio alla tendenza dolce",
    effervescence: 'le bollicine danno slancio alla tendenza dolce',
    sapidity: 'la sapidità dà slancio alla tendenza dolce',
  },
  oiliness: { alcohol: "l'alcol asciuga l'untuosità", tannin: "il tannino asciuga l'untuosità" },
  succulence: { alcohol: "l'alcol asciuga la succulenza", tannin: 'il tannino asciuga la succulenza' },
  sapidity: { softness: 'la morbidezza attenua il sale' },
  bitter_tendency: { softness: "la morbidezza arrotonda l'amaro" },
  acid_tendency: { softness: "la morbidezza bilancia l'acidità del piatto" },
  sweetness: { sweetness: 'la dolcezza del vino accompagna quella del piatto' },
  spiciness: { aroma_intensity: 'i profumi reggono le spezie' },
  aromaticity: { aroma_intensity: "i profumi stanno al passo con l'aromaticità del piatto" },
  persistence: { persistence: 'la persistenza è alla pari con quella del piatto' },
  structure: { body: 'la struttura è alla pari con quella del piatto' },
}

export function explain(reason: PairingReason): string {
  return WHY[reason.dish]?.[reason.wine] ?? ''
}
