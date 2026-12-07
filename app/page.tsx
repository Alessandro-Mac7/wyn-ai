'use client'

import { useState, useCallback, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { WynLogo, type RingState } from '@/components/brand'
import { homeRevealVariants } from '@/lib/motion'
import { slugify } from '@/lib/registry/sheet'

const INTRO_SEEN_KEY = 'wyn-intro-seen'
/** Length of the logo's opening sequence, in ms (see app/brand.css). */
const INTRO_MS = 2400
/** How long each one-shot gesture lasts before the ring goes back to idle. */
const GESTURE_MS: Partial<Record<RingState, number>> = { hello: 1400, doubt: 1900, settle: 600 }
/** Gestures the ring makes on its own while nobody touches the page. */
const IDLE_GESTURES: RingState[] = ['hello', 'settle', 'doubt']
/** How far the ring leans toward the pointer, in the logo's own units. */
const LOOK_RANGE = 9

export default function HomePage() {
  const router = useRouter()
  const [code, setCode] = useState('')
  const [notFound, setNotFound] = useState(false)

  // The ring in the logo. `intro` is null until we know whether this session
  // has already seen the opening sequence.
  const [intro, setIntro] = useState<boolean | null>(null)
  // True only while the sequence runs, so later state changes do not replay it.
  const [introPlaying, setIntroPlaying] = useState(false)
  const [ring, setRing] = useState<RingState>('idle')
  const logoRef = useRef<HTMLButtonElement>(null)
  const gestureTimer = useRef<ReturnType<typeof setTimeout>>()

  // Decided once per mount; the ref keeps the answer if the effect runs twice.
  const playIntro = useRef<boolean | null>(null)
  useEffect(() => {
    if (playIntro.current === null) {
      let seen = false
      try {
        seen = sessionStorage.getItem(INTRO_SEEN_KEY) === '1'
        sessionStorage.setItem(INTRO_SEEN_KEY, '1')
      } catch {
        // storage unavailable: just play the intro
      }
      playIntro.current = !seen
    }
    setIntro(playIntro.current)
    if (!playIntro.current) return
    setIntroPlaying(true)
    const done = setTimeout(() => setIntroPlaying(false), INTRO_MS)
    return () => clearTimeout(done)
  }, [])

  // Plays a one-shot gesture, then returns to idle.
  const gesture = useCallback((state: RingState) => {
    clearTimeout(gestureTimer.current)
    setRing(state)
    const ms = GESTURE_MS[state]
    if (ms) gestureTimer.current = setTimeout(() => setRing('idle'), ms)
  }, [])

  // Every so often the ring does something on its own.
  useEffect(() => {
    if (intro === null) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return
    let i = 0
    const start = setTimeout(() => {
      interval = setInterval(() => {
        setRing((current) => {
          if (current !== 'idle') return current
          const next = IDLE_GESTURES[i++ % IDLE_GESTURES.length]
          gestureTimer.current = setTimeout(() => setRing('idle'), GESTURE_MS[next])
          return next
        })
      }, 9000)
    }, intro ? INTRO_MS : 0)
    let interval: ReturnType<typeof setInterval> | undefined
    return () => {
      clearTimeout(start)
      clearInterval(interval)
      clearTimeout(gestureTimer.current)
    }
  }, [intro])

  // The ring leans toward the pointer.
  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    const el = logoRef.current
    if (!el || e.pointerType !== 'mouse') return
    const box = el.getBoundingClientRect()
    const dx = (e.clientX - (box.left + box.width / 2)) / window.innerWidth
    const dy = (e.clientY - (box.top + box.height / 2)) / window.innerHeight
    el.style.setProperty('--wyn-look-x', (Math.max(-1, Math.min(1, dx * 2)) * LOOK_RANGE).toFixed(1))
    el.style.setProperty('--wyn-look-y', (Math.max(-1, Math.min(1, dy * 2)) * LOOK_RANGE).toFixed(1))
  }, [])

  // The venue code opens its table page.
  const enter = async (event: React.FormEvent) => {
    event.preventDefault()
    const slug = slugify(code)
    if (!slug) return
    clearTimeout(gestureTimer.current)
    setNotFound(false)
    setRing('thinking')
    const response = await fetch(`/api/venue/${slug}`).catch(() => null)
    if (response?.ok) {
      router.push(`/v/${slug}`)
    } else {
      setNotFound(true)
      gesture('doubt')
    }
  }

  // Text and button wait for the logo when the intro plays.
  const textDelay = intro ? INTRO_MS / 1000 - 0.3 : 0.1
  const ctaDelay = intro ? INTRO_MS / 1000 - 0.1 : 0.15

  return (
    <div className="fixed-safe overflow-hidden" onPointerMove={handlePointerMove}>
      {/* Main content */}
      <main id="main-content" className="h-full flex flex-col">
        <div className="flex-1 flex flex-col items-center justify-center p-4 sm:p-8 overflow-hidden">
          {/* Logo: the ring in the glass is the sommelier's alter ego */}
          <div className="flex items-center justify-center mb-6 h-28 sm:h-36">
            {intro !== null && (
              <button
                ref={logoRef}
                type="button"
                onClick={() => !introPlaying && gesture('hello')}
                aria-label="WYN"
                className="rounded-2xl p-2 text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wine"
              >
                <WynLogo intro={introPlaying} state={introPlaying ? 'idle' : ring} label="" className="h-24 sm:h-32" />
              </button>
            )}
          </div>
          {intro !== null && (
            <motion.div
              className="text-center mb-8"
              variants={homeRevealVariants}
              custom={textDelay}
              initial="hidden"
              animate="visible"
            >
              <p className="text-2xl sm:text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-wine to-wine-dark">
                Drink Smart.
              </p>
              <p className="text-lg sm:text-xl text-foreground mt-1">
                Il vino giusto, al momento giusto.
              </p>
            </motion.div>
          )}

          {/* The way in for a guest without the QR code at hand */}
          {intro !== null && (
            <motion.form
              onSubmit={enter}
              className="w-full max-w-sm"
              variants={homeRevealVariants}
              custom={ctaDelay}
              initial="hidden"
              animate="visible"
            >
              <label htmlFor="venue-code" className="mb-2 block text-center text-sm text-muted-foreground">
                Siete al tavolo? Inquadrate il QR, oppure scrivete il codice del locale.
              </label>
              <div className="flex gap-2">
                <Input
                  id="venue-code"
                  value={code}
                  onChange={(event) => setCode(event.target.value)}
                  onFocus={() => ring === 'idle' && setRing('listening')}
                  onBlur={() => ring === 'listening' && setRing('idle')}
                  placeholder="codice-del-locale"
                  autoCapitalize="none"
                  autoCorrect="off"
                  aria-invalid={notFound}
                  className="h-12 rounded-full px-5 text-base"
                />
                <Button type="submit" className="h-12 rounded-full bg-foreground px-6 text-base text-background hover:bg-foreground/90">
                  Entra
                </Button>
              </div>
              {notFound && (
                <p role="alert" className="mt-3 text-center text-sm text-wine-light">
                  Non trovo questo locale. Controllate il codice.
                </p>
              )}
            </motion.form>
          )}
        </div>
      </main>

      <footer className="absolute inset-x-0 bottom-4 flex justify-center gap-6 text-sm text-muted-foreground">
        <Link href="/admin" className="underline-offset-4 hover:underline">Area ristoratori</Link>
        <Link href="/privacy" className="underline-offset-4 hover:underline">Privacy</Link>
      </footer>
    </div>
  )
}
