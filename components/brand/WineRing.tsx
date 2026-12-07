import { cn } from '@/lib/utils'
import { RING_BOLD, wineRingPath } from '@/lib/brand/geometry'
import { WINE_TYPES } from '@/lib/wine-types'
import type { Scale5, WineType } from '@/types'

interface WineRingProps {
  type: WineType
  /** With body and tannin the ring takes the wine's own shape; without them it is the plain ring. */
  body?: Scale5 | null
  tannin?: Scale5 | null
  size?: number
  className?: string
}

/** The ring that stands for one wine: colour says the type, shape says the profile. */
export function WineRing({ type, body, tannin, size = 32, className }: WineRingProps) {
  const { label, text } = WINE_TYPES[type] ?? WINE_TYPES.red
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      role="img"
      aria-label={label}
      className={cn('shrink-0 fill-current', text, className)}
    >
      <title>{label}</title>
      <path fillRule="evenodd" d={body && tannin ? wineRingPath(body, tannin) : RING_BOLD} />
    </svg>
  )
}
