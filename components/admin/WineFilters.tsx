'use client'

import { cn } from '@/lib/utils'
import { WINE_TYPES, WINE_TYPE_ORDER } from '@/lib/wine-types'
import type { WineType } from '@/types'

export type WineFilterValue = WineType | 'all'

interface WineFiltersProps {
  selected: WineFilterValue
  onChange: (value: WineFilterValue) => void
}

const FILTERS: { value: WineFilterValue; label: string }[] = [
  { value: 'all', label: 'Tutti' },
  ...WINE_TYPE_ORDER.map((value) => ({ value, label: WINE_TYPES[value].plural })),
]

export function WineFilters({ selected, onChange }: WineFiltersProps) {
  return (
    <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filtra per tipo">
      {FILTERS.map((filter) => (
        <button
          key={filter.value}
          type="button"
          aria-pressed={selected === filter.value}
          onClick={() => onChange(filter.value)}
          className={cn(
            'h-10 rounded-full px-4 text-sm transition-colors',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
            selected === filter.value
              ? 'bg-primary text-primary-foreground'
              : 'bg-secondary text-secondary-foreground hover:bg-muted'
          )}
        >
          {filter.label}
        </button>
      ))}
    </div>
  )
}
