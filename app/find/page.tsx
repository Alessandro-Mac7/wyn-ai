'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { WynLogo, WynRing } from '@/components/brand'
import { wordListVariants, wordVariants } from '@/lib/motion'

interface FoundVenue {
  slug: string
  name: string
  city: string | null
}

/** How long the guest must pause before the search runs, in ms. */
const PAUSE_MS = 250

/** For a guest without the QR code at hand: type the venue's name, tap it. */
export default function FindVenuePage() {
  const [typed, setTyped] = useState('')
  const [venues, setVenues] = useState<FoundVenue[] | null>(null)

  useEffect(() => {
    const query = typed.trim()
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
  }, [typed])

  return (
    <main id="main-content" className="relative flex min-h-screen flex-col overflow-hidden px-6 pb-8 pt-5">
      <header className="relative z-10">
        <Link href="/" aria-label="Torna all'inizio">
          <WynLogo state="still" className="h-7" />
        </Link>
      </header>

      <div aria-hidden className="wyn-giant">
        <WynRing state={typed ? 'listening' : 'idle'} tone="rose" className="h-full w-full" />
      </div>

      <div className="relative z-10 mt-auto">
        <label htmlFor="venue-name" className="block font-display text-6xl leading-[0.92]">
          Dove siete stasera?
        </label>
        <input
          id="venue-name"
          value={typed}
          onChange={(event) => setTyped(event.target.value)}
          placeholder="nome del locale"
          autoComplete="off"
          autoCorrect="off"
          className="mt-5 w-full border-b-2 border-wine-light bg-transparent pb-2 font-display text-3xl text-wine-light outline-none placeholder:text-foreground/35"
        />

        <div className="mt-4 min-h-36" aria-live="polite">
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
    </main>
  )
}
