'use client'

import { useEffect, useState } from 'react'
import { Star } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { WineRing } from '@/components/brand'
import { cn, formatPrice } from '@/lib/utils'
import type { WineUpdateInput, WineWithRatings } from '@/types'

interface WineListProps {
  wines: WineWithRatings[]
  onUpdate: (id: string, input: WineUpdateInput) => void
  onEdit: (wine: WineWithRatings) => void
}

/** The venue's wine list, one row per wine. */
export function WineList({ wines, onUpdate, onEdit }: WineListProps) {
  return (
    <ul>
      {wines.map((wine) => (
        <WineRow
          key={wine.id}
          wine={wine}
          onUpdate={(input) => onUpdate(wine.id, input)}
          onEdit={() => onEdit(wine)}
        />
      ))}
    </ul>
  )
}

export function WineListSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <ul aria-hidden>
      {Array.from({ length: rows }, (_, i) => (
        <li key={i} className="flex items-center gap-4 border-t px-1 py-4 first:border-t-0">
          <div className="h-7 w-7 animate-pulse rounded-full bg-muted" />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-1/2 animate-pulse rounded bg-muted" />
            <div className="h-3 w-1/3 animate-pulse rounded bg-muted" />
          </div>
          <div className="h-4 w-14 animate-pulse rounded bg-muted" />
        </li>
      ))}
    </ul>
  )
}

/** Shows a new value at once, then follows the saved one when it arrives. */
function useOptimistic<T>(saved: T) {
  const [value, setValue] = useState(saved)
  useEffect(() => setValue(saved), [saved])
  return [value, setValue] as const
}

interface WineRowProps {
  wine: WineWithRatings
  onUpdate: (input: WineUpdateInput) => void
  onEdit: () => void
}

function WineRow({ wine, onUpdate, onEdit }: WineRowProps) {
  const [available, setAvailable] = useOptimistic(wine.available)
  const [recommended, setRecommended] = useOptimistic(wine.recommended)

  const showYear = wine.year && !wine.name.includes(String(wine.year))
  const details = [wine.producer, wine.denomination ?? wine.region].filter(Boolean).join(', ')

  return (
    <li className="flex items-center gap-2 border-t first:border-t-0">
      {/* The whole left side opens the wine; the two switches stay one tap away. */}
      <button
        type="button"
        onClick={onEdit}
        className={cn(
          'flex min-w-0 flex-1 items-center gap-4 rounded-md py-3 pl-1 pr-2 text-left transition-colors hover:bg-muted',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
          !available && 'opacity-45'
        )}
      >
        <WineRing type={wine.wine_type} size={30} />
        <span className="min-w-0 flex-1">
          <span className="line-clamp-2 font-display text-xl leading-tight sm:line-clamp-1">
            {wine.name}
            {showYear && <span className="text-muted-foreground"> {wine.year}</span>}
          </span>
          {details && <span className="block truncate text-sm text-muted-foreground">{details}</span>}
        </span>
        <span className="text-right">
          <span className="block font-display text-xl tabular-nums">{formatPrice(wine.price)}</span>
          {wine.price_glass && (
            <span className="block text-xs text-muted-foreground">{formatPrice(wine.price_glass)} al calice</span>
          )}
        </span>
      </button>

      <Button
        variant="ghost"
        size="icon"
        aria-pressed={recommended}
        aria-label={recommended ? 'Togli dai consigliati' : 'Segna come consigliato dal locale'}
        title={recommended ? 'Consigliato dal locale' : 'Segna come consigliato dal locale'}
        onClick={() => {
          setRecommended(!recommended)
          onUpdate({ recommended: !recommended })
        }}
      >
        <Star className={cn('h-5 w-5', recommended ? 'fill-accent text-accent' : 'text-muted-foreground/50')} />
      </Button>
      <Switch
        checked={available}
        aria-label={`${wine.name}: ${available ? 'in carta' : 'non disponibile'}`}
        title={available ? 'In carta' : 'Non disponibile'}
        className="mr-1"
        onCheckedChange={(next) => {
          setAvailable(next)
          onUpdate({ available: next })
        }}
      />
    </li>
  )
}
