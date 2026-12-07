'use client'

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ComponentProps, type ReactNode } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { WineSurface } from './WineSurface'

/** How long the wine takes to cover the page, and then to leave it, in ms. Matches `.wyn-turn` in brand.css. */
const COVER_MS = 480
const REVEAL_MS = 620
/** If the next page never arrives, the wine leaves anyway. */
const GIVE_UP_MS = 5000

type Phase = 'idle' | 'cover' | 'reveal'

const TurnContext = createContext<(href: string) => void>(() => {})

/**
 * The turn of a page: wine rises over the screen, the next page loads under
 * it, and the wine leaves from the top. Wrap the app once; use `TurnLink`.
 */
export function PageTurn({ children }: { children: ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const [phase, setPhase] = useState<Phase>('idle')
  const timer = useRef<ReturnType<typeof setTimeout>>()

  const turn = useCallback(
    (href: string) => {
      if (href === pathname || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return router.push(href)
      router.prefetch(href)
      setPhase('cover')
      clearTimeout(timer.current)
      timer.current = setTimeout(() => {
        router.push(href)
        timer.current = setTimeout(() => setPhase('idle'), GIVE_UP_MS)
      }, COVER_MS)
    },
    [pathname, router]
  )

  // The next page is in: let the wine go.
  useEffect(() => {
    setPhase((current) => {
      if (current !== 'cover') return current
      clearTimeout(timer.current)
      timer.current = setTimeout(() => setPhase('idle'), REVEAL_MS)
      return 'reveal'
    })
  }, [pathname])

  useEffect(() => () => clearTimeout(timer.current), [])

  return (
    <TurnContext.Provider value={turn}>
      {children}
      {/* Only there while a page turns: a fixed layer left at the edges would tint Safari's bars. */}
      {phase !== 'idle' && (
        <div aria-hidden className={`wyn-turn wyn-pour wyn-pour--typing wyn-turn--${phase}`}>
          <WineSurface />
          <div className="wyn-turn__wine" />
        </div>
      )}
    </TurnContext.Provider>
  )
}

/** A link between pages of the app that turns the page with wine. */
export function TurnLink({ href, onClick, ...props }: Omit<ComponentProps<typeof Link>, 'href'> & { href: string }) {
  const turn = useContext(TurnContext)
  return (
    <Link
      href={href}
      onClick={(event) => {
        onClick?.(event)
        if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
        event.preventDefault()
        turn(href)
      }}
      {...props}
    />
  )
}
