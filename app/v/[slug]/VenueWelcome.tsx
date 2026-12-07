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

      {/* The alter ego: far larger than the screen, half out of it. Tap it and it says hello. */}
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

      {/* The first pour: wine comes down, rises, and carries the greeting on its surface. */}
      <span aria-hidden className="wyn-stream" />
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
