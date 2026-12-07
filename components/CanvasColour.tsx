'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'

/**
 * Keeps Safari's bars and the areas around the notch in the colour of the
 * page. The canvas colour is set in CSS (`html`, `html:has(.theme-light)`),
 * but on iPhone Safari samples it once and keeps the old tint after a change
 * of page made without a reload: so every time the colour changes, or the
 * page does, the browser's theme colour is rewritten and the canvas is
 * painted again explicitly for two frames.
 */
export function CanvasColour() {
  const pathname = usePathname()

  useEffect(() => {
    const root = document.documentElement
    let last = ''
    let frame = 0

    const paint = (force: boolean) => {
      frame = 0
      const colour = getComputedStyle(root).backgroundColor
      if (!force && colour === last) return
      last = colour
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', colour)
      root.style.backgroundColor = colour
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          root.style.backgroundColor = ''
        })
      )
    }

    paint(true)
    // A screen can turn light or dark without a change of address: watch for it.
    const observer = new MutationObserver(() => {
      if (!frame) frame = requestAnimationFrame(() => paint(false))
    })
    observer.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] })
    // The page turn ends a little after the address changes: paint once more then.
    const after = setTimeout(() => paint(true), 900)

    return () => {
      observer.disconnect()
      clearTimeout(after)
      cancelAnimationFrame(frame)
    }
  }, [pathname])

  return null
}
