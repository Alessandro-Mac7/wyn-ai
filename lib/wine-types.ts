import type { WineType } from '@/types'

/** Name and colour classes for each wine type. The one place they are defined. */
export const WINE_TYPES: Record<WineType, { label: string; plural: string; text: string; bg: string }> = {
  red: { label: 'Rosso', plural: 'Rossi', text: 'text-wine-type-red', bg: 'bg-wine-type-red' },
  white: { label: 'Bianco', plural: 'Bianchi', text: 'text-wine-type-white', bg: 'bg-wine-type-white' },
  rose: { label: 'Rosato', plural: 'Rosati', text: 'text-wine-type-rose', bg: 'bg-wine-type-rose' },
  sparkling: {
    label: 'Spumante',
    plural: 'Bollicine',
    text: 'text-wine-type-sparkling',
    bg: 'bg-wine-type-sparkling',
  },
  dessert: { label: 'Dolce', plural: 'Dolci', text: 'text-wine-type-dessert', bg: 'bg-wine-type-dessert' },
}

export const WINE_TYPE_ORDER: WineType[] = ['red', 'white', 'rose', 'sparkling', 'dessert']
