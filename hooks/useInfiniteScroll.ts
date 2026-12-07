'use client'

import { useEffect, useRef } from 'react'

/**
 * Calls `onLoadMore` when the returned element scrolls into view.
 * Attach the ref to an empty element after the list.
 */
export function useInfiniteScroll<T extends HTMLElement>(enabled: boolean, onLoadMore: () => void) {
  const triggerRef = useRef<T | null>(null)
  const callback = useRef(onLoadMore)
  callback.current = onLoadMore

  useEffect(() => {
    const el = triggerRef.current
    if (!el || !enabled) return
    const observer = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && callback.current(),
      { threshold: 0.1 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [enabled])

  return triggerRef
}
