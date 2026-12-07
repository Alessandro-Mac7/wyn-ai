import { useId } from 'react'
import { cn } from '@/lib/utils'
import {
  EGO,
  GLASS,
  GLYPH_VIEWBOX,
  LETTER_N,
  LETTER_W,
  LOGO_VIEWBOX,
  RING_BOLD,
} from '@/lib/brand/geometry'
import type { RingState, RingTone } from './WynRing'

interface WynLogoProps {
  /** `wordmark` is W, glass, N; `glyph` is the glass alone, for tight spaces. */
  variant?: 'wordmark' | 'glyph'
  /** What the ring in the glass is doing. `idle` bobs gently. */
  state?: RingState
  tone?: RingTone
  /** Plays the opening sequence once: the ring appears, greets, drops into the glass. */
  intro?: boolean
  /** Accessible name; pass an empty string when the logo is decorative. */
  label?: string
  className?: string
}

/**
 * The WYN logo. Letters and glass take the text colour; the ring has its
 * own. Size it with a height class: the width follows.
 */
export function WynLogo({
  variant = 'wordmark',
  state = 'idle',
  tone = 'ring',
  intro = false,
  label = 'WYN',
  className,
}: WynLogoProps) {
  const clipId = useId()
  const wordmark = variant === 'wordmark'
  const viewBox = wordmark
    ? `0 0 ${LOGO_VIEWBOX.width} ${LOGO_VIEWBOX.height}`
    : `${GLYPH_VIEWBOX.x} ${GLYPH_VIEWBOX.y} ${GLYPH_VIEWBOX.width} ${GLYPH_VIEWBOX.height}`

  return (
    <svg
      viewBox={viewBox}
      className={cn('wyn-logo', intro && 'wyn-logo--intro', className)}
      role={label ? 'img' : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
    >
      <defs>
        <clipPath id={clipId}>
          <rect {...GLASS.bowlClip} />
        </clipPath>
      </defs>

      {wordmark && (
        <g className="wyn-logo__w">
          {LETTER_W.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>
      )}

      <g className="wyn-logo__glass">
        <g transform={GLASS.bowlTransform}>
          <path clipPath={`url(#${clipId})`} fillRule="evenodd" d={GLASS.bowl} />
        </g>
        <path d={GLASS.stemAndFoot} />
      </g>

      {/* Three nested groups: placement, pointer follow, then the ring's own motion. */}
      <g transform={EGO.transform}>
        <g className="wyn-logo__look">
          <g className={cn('wyn-logo__ego', `wyn-ring--${state}`, `wyn-tone--${tone}`)}>
            <path fillRule="evenodd" d={RING_BOLD} />
          </g>
        </g>
      </g>

      {wordmark && (
        <g className="wyn-logo__n">
          {LETTER_N.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>
      )}
    </svg>
  )
}
