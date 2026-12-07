// ============================================
// WYN - Pairing types
// The dish profile and what the engine needs to know about a wine.
// Method: docs/WINE-METHOD.md, sections 11 and 12.
// ============================================

import type { WineType } from './index'
import type { Effervescence, EvolutionState, PalateScale, Scale5 } from './registry'

/** What a dish is measured on, 1 to 5. */
export const DISH_SCALES = [
  'fatness', // grassezza
  'oiliness', // untuosità
  'succulence', // succulenza
  'sweet_tendency', // tendenza dolce
  'sapidity', // sapidità
  'bitter_tendency', // tendenza amarognola
  'acid_tendency', // tendenza acida
  'spiciness', // speziatura
  'aromaticity', // aromaticità
  'pungency', // piccantezza
  'sweetness', // dolcezza
  'persistence', // persistenza
  'structure', // struttura
] as const
export type DishScale = (typeof DISH_SCALES)[number]

/** Things about a dish that change the pairing beyond its scales. The list stays open. */
export const DISH_TRAITS = [
  'delicate_fish', // raw or delicate fish
  'fish',
  'umami', // mushrooms, aged parmesan, broths, soy
  'metallic_greens', // artichokes, asparagus, spinach
  'egg',
  'iodine', // sea urchin, bottarga, oysters
  'fried',
  'chocolate',
  'blue_cheese',
] as const
export type DishTrait = (typeof DISH_TRAITS)[number]

export interface DishProfile extends Record<DishScale, Scale5> {
  traits: DishTrait[]
  /** Region the dish belongs to, when it is a traditional one. */
  region?: string | null
}

/** A wine as the engine sees it: the list entry plus its registry profile. */
export interface PairingWine extends Record<PalateScale, Scale5> {
  id: string
  wine_type: WineType
  price: number
  available: boolean
  region: string | null
  aroma_intensity: Scale5
  effervescence: Effervescence
  evolution: EvolutionState | null
  /** A guide award with a recorded source. */
  has_award: boolean
  /** Flagged by the sommelier as a small-producer discovery. */
  is_discovery: boolean
  /** Marked by the venue as a bottle to recommend. */
  recommended: boolean
}

export interface PairingRequest {
  dish: DishProfile
  /** The other dishes on the same table: the bottle has to suit them too. */
  alsoWith?: DishProfile[]
  /** Never exceeded. */
  maxPrice?: number
  minPrice?: number
  /** Declared preferences filter before anything else, e.g. "no sparkling". */
  excludeTypes?: WineType[]
}

/** Why a wine suits the dish, in the terms of the rules. */
export interface PairingReason {
  dish: DishScale
  wine: PalateScale | 'effervescence' | 'aroma_intensity'
}

export type PairingSlot = 'certainty' | 'territory' | 'discovery'

export interface PairingPick {
  slot: PairingSlot
  wine: PairingWine
  /** 0 to 100. */
  score: number
  reasons: PairingReason[]
}

/** A wine of the venue's list as the guest's screens show it. */
export interface TableWine {
  id: string
  name: string
  producer: string | null
  year: number | null
  wine_type: WineType
  price: number
  price_glass: number | null
  /** From the registry profile, when the wine has one: they shape its ring. */
  body: Scale5 | null
  tannin: Scale5 | null
}

/** One of the bottles proposed at the table. */
export interface TablePick {
  wineId: string
  /** Null when the bottle fills the slot without being of its kind. */
  slot: PairingSlot | null
  /** Why it suits the dish, one sentence per rule. */
  reasons: string[]
  /** How the wine tastes, from its registry profile. */
  notes: string | null
  /** What the registry knows about the bottle, to read on its label. */
  story: WineStory | null
}

/** Facts about a wine and its maker, each shown only when the registry has it. */
export interface WineStory {
  grapes: string[]
  aromas: string[]
  denomination: string | null
  servingTemp: string | null
  producerHistory: string | null
}
