'use client'

import { useEffect, useRef, useState, type CSSProperties } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { WynLogo, WynRing, type RingState } from '@/components/brand'
import { Button } from '@/components/ui/button'
import { homeRevealVariants } from '@/lib/motion'
import { WineSurface } from '@/components/ui/WineSurface'
import { cn } from '@/lib/utils'

interface VenueWelcomeProps {
  slug: string
  venueName: string
  greeting: string
  /** How far the day has gone, 0 to 1: Wyn stands high at lunch and low at night. */
  sky: number
}

/** When the wine has finished rising, in seconds: what is written in it starts then. Matches `.wyn-rise` in brand.css. */
const POUR_S = 2.1
/** The thread of wine: its width and its centre waver, and its two halves are the same so it can run for ever. */
const STREAM =
  'M10.9 0L11.1 2.5L11.4 5L11.4 7.5L11.2 10L11.0 12.5L11.2 15L11.4 17.5L11.4 20L10.8 22.5L10.4 25L10.5 27.5L11.1 30L11.2 32.5L10.3 35L9.0 37.5L8.6 40L9.4 42.5L10.9 45L11.8 47.5L11.8 50L11.7 52.5L12.0 55L12.6 57.5L12.7 60L12.0 62.5L11.1 65L10.7 67.5L10.7 70L10.7 72.5L10.1 75L9.2 77.5L8.8 80L9.2 82.5L10.2 85L11.2 87.5L11.8 90L11.8 92.5L11.5 95L11.1 97.5L10.9 100L11.1 102.5L11.4 105L11.4 107.5L11.2 110L11.0 112.5L11.2 115L11.4 117.5L11.4 120L10.8 122.5L10.4 125L10.5 127.5L11.1 130L11.2 132.5L10.3 135L9.0 137.5L8.6 140L9.4 142.5L10.9 145L11.8 147.5L11.8 150L11.7 152.5L12.0 155L12.6 157.5L12.7 160L12.0 162.5L11.1 165L10.7 167.5L10.7 170L10.7 172.5L10.1 175L9.2 177.5L8.8 180L9.2 182.5L10.2 185L11.2 187.5L11.8 190L11.8 192.5L11.5 195L11.1 197.5L10.9 200L18.2 200L16.7 197.5L15.8 195L15.9 192.5L16.2 190L16.1 187.5L15.8 185L16.0 182.5L16.9 180L17.7 177.5L17.7 175L17.1 172.5L16.5 170L16.8 167.5L17.6 165L18.1 162.5L17.9 160L17.3 157.5L16.9 155L16.9 152.5L17.3 150L17.8 147.5L18.1 145L18.0 142.5L17.5 140L16.9 137.5L16.3 135L16.0 132.5L15.7 130L15.5 127.5L15.5 125L16.1 122.5L17.1 120L18.0 117.5L18.1 115L17.7 112.5L17.5 110L18.2 107.5L19.2 105L19.3 102.5L18.2 100L16.7 97.5L15.8 95L15.9 92.5L16.2 90L16.1 87.5L15.8 85L16.0 82.5L16.9 80L17.7 77.5L17.7 75L17.1 72.5L16.5 70L16.8 67.5L17.6 65L18.1 62.5L17.9 60L17.3 57.5L16.9 55L16.9 52.5L17.3 50L17.8 47.5L18.1 45L18.0 42.5L17.5 40L16.9 37.5L16.3 35L16.0 32.5L15.7 30L15.5 27.5L15.5 25L16.1 22.5L17.1 20L18.0 17.5L18.1 15L17.7 12.5L17.5 10L18.2 7.5L19.2 5L19.3 2.5L18.2 0Z'
const LEAVE_MS = 650
const HELLO_MS = 1400

export function VenueWelcome({ slug, venueName, greeting, sky }: VenueWelcomeProps) {
  const router = useRouter()
  const [ring, setRing] = useState<RingState>('idle')
  const [leaving, setLeaving] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>()

  const next = `/v/${encodeURIComponent(slug)}/table`

  useEffect(() => {
    router.prefetch(next)
    return () => clearTimeout(timer.current)
  }, [router, next])

  const greet = () => {
    if (leaving || ring !== 'idle') return
    setRing('hello')
    timer.current = setTimeout(() => setRing('idle'), HELLO_MS)
  }

  const start = () => {
    if (leaving) return
    setLeaving(true)
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    timer.current = setTimeout(() => router.push(next), still ? 0 : LEAVE_MS)
  }

  return (
    <main className="relative flex min-h-screen flex-col overflow-hidden px-6 pb-8 pt-5">
      <header className="relative z-10 flex items-center gap-3 text-sm text-muted-foreground">
        <WynLogo state="still" className="h-7" />
        <span className="ml-auto truncate">{venueName}</span>
        <Link href="/" className="flex min-h-11 items-center underline underline-offset-4">
          Esci
        </Link>
      </header>

      {/* The first pour: a thread of wine comes down behind Wyn, thins, breaks, and two drops follow. */}
      <span aria-hidden className="wyn-stream">
        <svg className="wyn-stream__flow" viewBox="0 0 28 200" preserveAspectRatio="none">
          <path d={STREAM} />
        </svg>
      </span>
      <i aria-hidden className="wyn-stream__drop" />
      <i aria-hidden className="wyn-stream__drop wyn-stream__drop--late" />

      {/* The alter ego, between the header and the greeting. Tap it and it says hello. */}
      <button
        type="button"
        onClick={greet}
        aria-label="Saluta"
        tabIndex={-1}
        className={cn('wyn-giant', leaving && 'wyn-giant--leave')}
        style={{ '--sky': sky } as CSSProperties}
      >
        <WynRing state={ring} tone="rose" className="h-full w-full" />
      </button>

      {/* The wine rises and carries the greeting on its surface. */}
      <motion.div className="wyn-rise relative z-10 mt-auto" initial={false} animate={{ opacity: leaving ? 0 : 1 }}>
        <h1 className="wyn-bob font-display text-7xl leading-[0.9]">{greeting}.</h1>
        <div className="wyn-glass">
          <div aria-hidden className="wyn-glass__surface wyn-pour">
            <WineSurface />
          </div>
          <motion.div className="max-w-sm" initial="hidden" animate="visible">
            {/* The venue signs the greeting: its name is written by pen and underlined. */}
            <p className="wyn-sign font-display text-4xl italic leading-tight">
              <span className="wyn-sign__name">da {venueName}</span>
              <svg className="wyn-sign__line" viewBox="0 0 240 12" preserveAspectRatio="none" aria-hidden>
                <path pathLength={1} d="M3 8C60 2 140 11 237 4" />
              </svg>
            </p>
            <motion.p variants={homeRevealVariants} custom={POUR_S + 0.7} className="mt-4 text-lg">
              Dimmi cosa mangi: scelgo tre bottiglie dalla carta.
            </motion.p>
            <motion.div variants={homeRevealVariants} custom={POUR_S + 0.9} className="mt-6">
              <Button
                onClick={start}
                onPointerEnter={() => ring === 'idle' && setRing('listening')}
                onPointerLeave={() => ring === 'listening' && setRing('idle')}
                className="h-14 rounded-full bg-foreground px-8 text-base text-background hover:bg-foreground/90"
              >
                Scegliamo il vino
              </Button>
            </motion.div>
          </motion.div>
        </div>
      </motion.div>
    </main>
  )
}
