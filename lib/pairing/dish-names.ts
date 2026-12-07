// The Italian names of a dish profile's entries, as in docs/WINE-METHOD.md section 11.

import type { DishScale, DishTrait } from '@/types'

export const DISH_SCALE_NAMES: Record<DishScale, string> = {
  fatness: 'Grassezza',
  oiliness: 'Untuosità',
  succulence: 'Succulenza',
  sweet_tendency: 'Tendenza dolce',
  sapidity: 'Sapidità',
  bitter_tendency: 'Tendenza amarognola',
  acid_tendency: 'Tendenza acida',
  spiciness: 'Speziatura',
  aromaticity: 'Aromaticità',
  pungency: 'Piccantezza',
  sweetness: 'Dolcezza',
  persistence: 'Persistenza',
  structure: 'Struttura',
}

export const DISH_TRAIT_NAMES: Record<DishTrait, string> = {
  delicate_fish: 'Pesce crudo o delicato',
  fish: 'Pesce',
  umami: 'Umami',
  metallic_greens: 'Carciofi, asparagi, spinaci',
  egg: 'Uovo',
  iodine: 'Iodato',
  fried: 'Fritto',
  chocolate: 'Cioccolato',
  blue_cheese: 'Erborinato',
}
