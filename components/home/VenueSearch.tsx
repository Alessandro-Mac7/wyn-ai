'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { wordListVariants, wordVariants } from '@/lib/motion'

interface FoundVenue {
  slug: string
  name: string
  city: string | null
}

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
      {/* The question is the field itself: the page has one big word, the logo. */}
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
        className="w-full border-b-2 border-wine-light bg-transparent pb-3 font-display text-4xl text-wine-light outline-none placeholder:text-foreground/60"
      />
      <p className="mt-2 text-sm text-muted-foreground">Scrivete il nome del locale.</p>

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
