import { useEffect, useState, type RefObject } from 'react'

/** How far down the screen the reading line is, as a share of its height. */
const READING_LINE = 0.45

/**
 * The `data-section` of the section the guest is reading inside `container`:
 * the last one whose top has passed the reading line. Null above the first.
 */
export function useCurrentSection(container: RefObject<HTMLElement>, active: boolean): string | null {
  const [current, setCurrent] = useState<string | null>(null)

  useEffect(() => {
    if (!active) return setCurrent(null)
    let frame = 0
    const read = () => {
      frame = 0
      const line = window.innerHeight * READING_LINE
      let found: string | null = null
      container.current?.querySelectorAll<HTMLElement>('[data-section]').forEach((section) => {
        if (section.getBoundingClientRect().top < line) found = section.dataset.section ?? null
      })
      setCurrent(found)
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(read)
    }
    read()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(frame)
    }
  }, [container, active])

  return current
}
