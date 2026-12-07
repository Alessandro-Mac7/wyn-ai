import { useId, type CSSProperties } from 'react'
import { cn } from '@/lib/utils'
import { RING, RING_BOLD, RING_BOLD_HOLE } from '@/lib/brand/geometry'

/**
 * What the ring is doing. Looping states run until the state changes;
 * one-shot states play once, so reset to `idle` when they end.
 */
export type RingState =
  | 'idle'
  | 'still' // no motion at all, for work screens
  | 'listening' // loop: breathes while the guest writes
  | 'thinking' // loop: swirls while the answer is prepared
  | 'speaking' // loop: moves while the answer appears
  | 'hello' // once: a hop and a nod
  | 'doubt' // once: tilts side to side
  | 'nothing' // once: shakes, sinks and dims
  | 'settle' // once: comes to rest when the answer is ready
  | 'found' // once: turns gold for a discovery

export type RingTone = 'ring' | 'red' | 'rose' | 'gold' | 'current'

interface WynRingProps {
  state?: RingState
  /** `ring` follows the theme; `current` takes the text colour. */
  tone?: RingTone
  /** Pixel size. Omit to size it with classes. */
  size?: number
  /** Heavier band; defaults to on below 40 px. */
  bold?: boolean
  /** Accessible name. Omit when the ring is decorative. */
  label?: string
  /** From 0 to 1: how full of wine the ring is. Given, the ring is drawn as a vessel. */
  fill?: number
  className?: string
}

export function WynRing({
  state = 'idle',
  tone = 'ring',
  size,
  bold,
  label,
  fill,
  className,
}: WynRingProps) {
  const holeId = useId()
  const heavy = fill !== undefined || (bold ?? (size !== undefined && size < 40))
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={cn('wyn-ring', `wyn-ring--${state}`, `wyn-tone--${tone}`, className)}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {fill !== undefined && (
        <>
          <clipPath id={holeId}>
            <path d={RING_BOLD_HOLE} />
          </clipPath>
          <g clipPath={`url(#${holeId})`}>
            <g className="wyn-ring__level" style={{ '--level': Math.max(0, Math.min(1, fill)) } as CSSProperties}>
              <rect className="wyn-ring__wine" x={-30} y={0} width={160} height={160} rx={67} />
            </g>
          </g>
        </>
      )}
      <path fillRule="evenodd" d={heavy ? RING_BOLD : RING} />
    </svg>
  )
}
