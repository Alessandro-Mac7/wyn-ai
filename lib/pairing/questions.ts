// ============================================
// WYN - The questions of the table flow
// What the guest can answer by tapping a word, and the dish profile each
// answer stands for. The profiles are a first draft on the scales of
// docs/WINE-METHOD.md section 11: the owner reviews them.
// ============================================

import { DISH_SCALES, type DishProfile, type DishScale, type DishTrait, type PairingSlot, type Scale5 } from '@/types'

export interface DishChoice {
  id: string
  /** The word under its group's question: "Alla griglia". */
  label: string
  /** The dish named on its own: "Carne alla griglia". */
  name: string
  profile: DishProfile
}

export interface DishGroup {
  id: string
  label: string
  /** How the second question is worded for this group. */
  ask: string
  dishes: DishChoice[]
}

/** A dish profile from the sensations that stand out; the others stay at 1. */
function dish(id: string, label: string, name: string, felt: Partial<Record<DishScale, Scale5>>, traits: DishTrait[] = []): DishChoice {
  const scales = Object.fromEntries(DISH_SCALES.map((scale) => [scale, felt[scale] ?? 1])) as Record<DishScale, Scale5>
  return { id, label, name, profile: { ...scales, traits } }
}

export const DISH_GROUPS: DishGroup[] = [
  {
    id: 'meat',
    label: 'Carne',
    ask: 'Come?',
    dishes: [
      dish('meat-grilled', 'Alla griglia', 'Carne alla griglia', { fatness: 2, oiliness: 2, succulence: 4, sweet_tendency: 2, sapidity: 2, bitter_tendency: 2, aromaticity: 2, persistence: 4, structure: 4 }),
      dish('meat-braised', 'In umido', 'Carne in umido', { fatness: 3, oiliness: 3, succulence: 5, sweet_tendency: 3, sapidity: 3, spiciness: 3, aromaticity: 3, persistence: 5, structure: 5 }),
      dish('meat-white', 'Carne bianca', 'Carni bianche', { fatness: 2, succulence: 3, sweet_tendency: 2, sapidity: 2, aromaticity: 2, persistence: 3, structure: 3 }),
      dish('meat-cured', 'Salumi', 'Salumi', { fatness: 4, sweet_tendency: 2, sapidity: 4, spiciness: 3, aromaticity: 3, persistence: 3, structure: 3 }),
    ],
  },
  {
    id: 'fish',
    label: 'Pesce',
    ask: 'Come?',
    dishes: [
      dish('fish-raw', 'Crudo', 'Pesce crudo', { fatness: 2, sweet_tendency: 3, sapidity: 2, aromaticity: 2, persistence: 2, structure: 2 }, ['fish', 'delicate_fish']),
      dish('fish-grilled', 'Alla griglia o al forno', 'Pesce alla griglia o al forno', { oiliness: 2, succulence: 2, sweet_tendency: 3, sapidity: 2, bitter_tendency: 2, aromaticity: 3, persistence: 3, structure: 3 }, ['fish']),
      dish('fish-fried', 'Fritto', 'Frittura di pesce', { fatness: 2, oiliness: 4, sweet_tendency: 3, sapidity: 3, persistence: 3, structure: 2 }, ['fish', 'fried']),
      dish('fish-stewed', 'In zuppa o al sugo', 'Zuppe e sughi di pesce', { succulence: 4, sweet_tendency: 2, sapidity: 3, acid_tendency: 3, spiciness: 2, aromaticity: 3, persistence: 4, structure: 3 }, ['fish']),
    ],
  },
  {
    id: 'pasta',
    label: 'Pasta',
    ask: 'Con cosa?',
    dishes: [
      dish('pasta-tomato', 'Al pomodoro', 'Pasta al pomodoro', { oiliness: 2, sweet_tendency: 3, sapidity: 2, acid_tendency: 3, aromaticity: 2, persistence: 2, structure: 2 }),
      dish('pasta-ragu', 'Al ragù', 'Pasta al ragù', { fatness: 3, oiliness: 2, succulence: 3, sweet_tendency: 3, sapidity: 3, acid_tendency: 2, spiciness: 2, aromaticity: 3, persistence: 4, structure: 4 }),
      dish('pasta-seafood', 'Ai frutti di mare', 'Pasta ai frutti di mare', { oiliness: 2, sweet_tendency: 3, sapidity: 3, aromaticity: 3, persistence: 3, structure: 2 }, ['fish']),
      dish('pasta-creamy', 'Uova e formaggio', 'Pasta con uova e formaggio', { fatness: 4, sweet_tendency: 3, sapidity: 3, spiciness: 2, persistence: 3, structure: 3 }, ['egg']),
    ],
  },
  {
    id: 'pizza',
    label: 'Pizza',
    ask: 'Quale?',
    dishes: [
      dish('pizza-tomato', 'Margherita e rosse', 'Pizza margherita', { fatness: 3, oiliness: 2, sweet_tendency: 4, sapidity: 2, acid_tendency: 3, aromaticity: 2, persistence: 3, structure: 2 }),
      dish('pizza-white', 'Bianche', 'Pizza bianca', { fatness: 4, oiliness: 2, sweet_tendency: 4, sapidity: 3, aromaticity: 2, persistence: 3, structure: 3 }),
      dish('pizza-cured', 'Con salumi o piccante', 'Pizza con salumi', { fatness: 4, oiliness: 2, sweet_tendency: 3, sapidity: 4, acid_tendency: 2, spiciness: 4, aromaticity: 3, persistence: 4, structure: 3 }),
      dish('pizza-vegetables', 'Con le verdure', 'Pizza con le verdure', { fatness: 2, oiliness: 2, sweet_tendency: 4, bitter_tendency: 3, acid_tendency: 2, aromaticity: 3, persistence: 3, structure: 2 }),
    ],
  },
  {
    id: 'cheese',
    label: 'Formaggi',
    ask: 'Quali?',
    dishes: [
      dish('cheese-fresh', 'Freschi', 'Formaggi freschi', { fatness: 2, sweet_tendency: 3, sapidity: 2, acid_tendency: 2, persistence: 2, structure: 2 }),
      dish('cheese-aged', 'Stagionati', 'Formaggi stagionati', { fatness: 4, sweet_tendency: 2, sapidity: 4, aromaticity: 3, persistence: 4, structure: 4 }, ['umami']),
      dish('cheese-blue', 'Erborinati', 'Formaggi erborinati', { fatness: 4, sapidity: 4, bitter_tendency: 3, aromaticity: 4, pungency: 2, persistence: 5, structure: 4 }, ['blue_cheese']),
    ],
  },
  {
    id: 'vegetables',
    label: 'Verdure',
    ask: 'Come?',
    dishes: [
      dish('veg-grilled', 'Grigliate o al forno', 'Verdure grigliate', { oiliness: 2, sweet_tendency: 2, bitter_tendency: 3, aromaticity: 2, persistence: 2, structure: 2 }),
      dish('veg-fried', 'Fritte', 'Verdure fritte', { oiliness: 4, sweet_tendency: 3, sapidity: 2, persistence: 2, structure: 2 }, ['fried']),
      dish('veg-pulses', 'Legumi e zuppe', 'Legumi e zuppe', { oiliness: 2, succulence: 3, sweet_tendency: 4, sapidity: 2, aromaticity: 2, persistence: 3, structure: 3 }),
    ],
  },
  {
    id: 'dessert',
    label: 'Dolce',
    ask: 'Quale?',
    dishes: [
      dish('dessert-cream', 'Al cucchiaio', 'Dolci al cucchiaio', { fatness: 4, aromaticity: 2, sweetness: 4, persistence: 3, structure: 3 }),
      dish('dessert-dry', 'Biscotti e pasta secca', 'Biscotti e pasta secca', { fatness: 2, aromaticity: 3, sweetness: 3, persistence: 3, structure: 3 }),
      dish('dessert-chocolate', 'Al cioccolato', 'Dolci al cioccolato', { fatness: 4, bitter_tendency: 4, aromaticity: 4, sweetness: 4, persistence: 5, structure: 5 }, ['chocolate']),
      dish('dessert-fruit', 'Alla frutta', 'Dolci alla frutta', { acid_tendency: 3, aromaticity: 3, sweetness: 3, persistence: 2, structure: 2 }),
    ],
  },
]

export type DishWeight = 'light' | 'medium' | 'full'

/** How heavy a dish is, by its structure: what colour and pace the wine in Wyn takes while the guest answers. */
export function dishWeight(profile: DishProfile): DishWeight {
  if (profile.structure <= 2) return 'light'
  return profile.structure >= 4 ? 'full' : 'medium'
}

/** The groups a venue offers until it says otherwise: pizza is for venues that make it. */
export const DEFAULT_GROUP_IDS = ['meat', 'fish', 'pasta', 'cheese', 'vegetables', 'dessert']

/**
 * The groups one venue's guests choose from: its own dishes first, then the
 * standard groups it keeps (`enabled` null means the default set).
 */
export function kitchenGroups(enabled: string[] | null, house: DishChoice[]): DishGroup[] {
  const ids = enabled ?? DEFAULT_GROUP_IDS
  const standard = DISH_GROUPS.filter((group) => ids.includes(group.id))
  return house.length > 0 ? [{ id: 'house', label: 'Della casa', ask: 'Quale?', dishes: house }, ...standard] : standard
}

export interface Budget {
  id: string
  label: string
  minPrice?: number
  maxPrice?: number
}

/** Bottle price ranges, in euro. The first one asks for no limit. */
export const BUDGETS: Budget[] = [
  { id: 'any', label: 'non importa' },
  { id: 'low', label: 'fino a 30 €', maxPrice: 30 },
  { id: 'mid', label: '30–50 €', minPrice: 30, maxPrice: 50 },
  { id: 'high', label: 'oltre 50 €', minPrice: 50 },
]

/** What each proposed bottle is called. One that fills a slot without being of its kind is just another idea. */
const SLOT_NAMES: Record<PairingSlot, string> = {
  certainty: 'la certezza',
  territory: 'il territorio',
  discovery: 'la scoperta',
}

export function slotName(slot: PairingSlot | null): string {
  return slot ? SLOT_NAMES[slot] : "un'altra idea"
}
