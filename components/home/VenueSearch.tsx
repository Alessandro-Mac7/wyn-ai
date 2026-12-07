'use client'

import { useEffect, useState, type CSSProperties } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { wordListVariants, wordVariants } from '@/lib/motion'
import { cn } from '@/lib/utils'

interface FoundVenue {
  slug: string
  name: string
  city: string | null
}

/** The surface of the wine: one period of ripples, drawn twice side by side so it can slide for ever. */
const WAVE = 'M0 6Q12.5 0 25 6T50 6T75 6T100 6T125 6T150 6T175 6T200 6'
/** After this many letters the wine under the question stops rising. */
const POUR_LETTERS = 5
/** How long the guest must pause before the search runs, in ms. */
const PAUSE_MS = 250

/** Type the venue's name, tap it. `onTyping` tells the page whether something is written. */
export function VenueSearch({ onTyping }: { onTyping?: (typing: boolean) => void }) {
  const [typed, setTyped] = useState('')
  const [venues, setVenues] = useState<FoundVenue[] | null>(null)

  useEffect(() => {
    const query = typed.trim()
    onTyping?.(query.length > 0)
    if (query.length < 2) return setVenues(null)
    let current = true
    const timer = setTimeout(async () => {
      const response = await fetch(`/api/venues/search?q=${encodeURIComponent(query)}`).catch(() => null)
      const data = response?.ok ? await response.json() : { venues: [] }
      if (current) setVenues(data.venues)
    }, PAUSE_MS)
    return () => {
      current = false
      clearTimeout(timer)
    }
  }, [typed, onTyping])

  return (
    <div>
      {/* The question is the field itself, and the line under it is wine: it runs faster and rises as the guest writes. */}
      <label htmlFor="venue-name" className="sr-only">
        Dove siete stasera?
      </label>
      <input
        id="venue-name"
        value={typed}
        onChange={(event) => setTyped(event.target.value)}
        placeholder="Dove siete stasera?"
        autoComplete="off"
        autoCorrect="off"
        className="w-full bg-transparent pb-2 font-display text-[2.6rem] leading-tight text-wine-light outline-none placeholder:text-foreground"
      />
      <div
        aria-hidden
        className={cn('wyn-pour', typed && 'wyn-pour--typing')}
        style={{ '--level': Math.min(POUR_LETTERS, typed.length) } as CSSProperties}
      >
        <div className="wyn-pour__wave">
          {[0, 1].map((copy) => (
            <svg key={copy} viewBox="0 0 200 12" preserveAspectRatio="none">
              <path className="wyn-pour__wine" d={`${WAVE}V12H0Z`} />
              <path className="wyn-pour__surface" d={WAVE} />
            </svg>
          ))}
        </div>
        <div className="wyn-pour__level" />
      </div>

      <div className="mt-4 min-h-24" aria-live="polite">
        {venues?.length === 0 && <p className="text-foreground/80">Non trovo un locale con questo nome.</p>}
        {venues && venues.length > 0 && (
          <motion.ul key={venues.map((venue) => venue.slug).join()} variants={wordListVariants} initial="hidden" animate="visible">
            {venues.map((venue) => (
              <motion.li key={venue.slug} variants={wordVariants}>
                <Link href={`/v/${venue.slug}`} className="flex min-h-11 items-baseline gap-3 font-display text-3xl leading-tight">
                  {venue.name}
                  {venue.city && <span className="font-sans text-sm text-muted-foreground">{venue.city}</span>}
                </Link>
              </motion.li>
            ))}
          </motion.ul>
        )}
      </div>
    </div>
  )
}
