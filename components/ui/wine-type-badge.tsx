import { cn } from '@/lib/utils'
import { WINE_TYPES } from '@/lib/wine-types'
import type { WineType } from '@/types'

interface WineTypeBadgeProps {
  type: WineType
  size?: 'sm' | 'md'
  className?: string
}

export function WineTypeBadge({ type, size = 'sm', className }: WineTypeBadgeProps) {
  const config = WINE_TYPES[type] ?? WINE_TYPES.red
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border font-medium text-foreground',
        size === 'sm' ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-xs',
        className
      )}
    >
      <span className={cn('h-2 w-2 shrink-0 rounded-full', config.bg)} aria-hidden />
      {config.label}
    </span>
  )
}
