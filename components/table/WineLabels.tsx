'use client'

import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { X } from 'lucide-react'
import { WineRing } from '@/components/brand'
import { useKeyboardTrap } from '@/hooks/useKeyboardTrap'
import { slotName } from '@/lib/pairing/questions'
import { labelStackVariants, screenVariants } from '@/lib/motion'
import { cn, formatPrice } from '@/lib/utils'
import type { TablePick, TableWine } from '@/types'

interface WineLabelsProps {
  picks: { pick: TablePick; wine: TableWine }[]
  /** The label shown first. */
  start: number
  onClose: () => void
}

/** Paper and ink of the three labels, in the order the bottles are proposed. */
const LABEL_COLOURS = ['bg-wine text-background', 'bg-wine-light text-foreground', 'bg-accent text-foreground']

/** The proposed bottles as full-colour labels to swipe through, opened from the list. */
export function WineLabels({ picks, start, onClose }: WineLabelsProps) {
  const strip = useRef<HTMLDivElement>(null)
  const trap = useRef<HTMLDivElement>(null)
  useKeyboardTrap(true, trap, onClose)

  useEffect(() => {
    const label = strip.current?.children[start]
    if (label instanceof HTMLElement) strip.current?.scrollTo({ left: label.offsetLeft - 24 })
  }, [start])

  return (
    <motion.div
      ref={trap}
      role="dialog"
      aria-modal="true"
      aria-label="Le bottiglie scelte"
      variants={screenVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      className="fixed inset-0 z-40 flex flex-col bg-foreground/60 pb-[max(1rem,env(safe-area-inset-bottom))] pt-[max(1rem,env(safe-area-inset-top))] backdrop-blur-sm"
      onClick={onClose}
    >
      <button type="button" onClick={onClose} aria-label="Torna alla carta" className="mr-4 grid h-11 w-11 place-items-center self-end rounded-full bg-background text-foreground">
        <X className="h-5 w-5" />
      </button>

      <motion.div
        ref={strip}
        variants={labelStackVariants}
        className="mt-3 flex flex-1 snap-x snap-mandatory gap-3 overflow-x-auto px-6 [scrollbar-width:none]"
      >
        {picks.map(({ pick, wine }, index) => (
          <article
            key={wine.id}
            onClick={(event) => event.stopPropagation()}
            className={cn(
              'flex w-[82vw] max-w-sm shrink-0 snap-center flex-col rounded-b-3xl rounded-t-md p-6',
              LABEL_COLOURS[index % LABEL_COLOURS.length]
            )}
          >
            <p className="font-display text-2xl italic">{slotName(pick.slot)}</p>
            <WineRing type={wine.wine_type} body={wine.body} tannin={wine.tannin} size={112} className="-ml-1 my-6 text-current" />
            <h2 className="font-display text-4xl leading-none">{wine.name}</h2>
            <p className="mt-2 text-sm opacity-80">{[wine.producer, wine.year].filter(Boolean).join(', ')}</p>
            {pick.reasons.map((reason) => (
              <p key={reason} className="mt-4 text-base leading-snug">
                {reason}
              </p>
            ))}
            {pick.notes && <p className="mt-3 text-sm leading-snug opacity-80">{pick.notes}</p>}
            <div className="mt-auto flex items-baseline justify-between border-t border-current pt-3">
              <span className="font-display text-6xl tabular-nums leading-none">{formatPrice(wine.price)}</span>
              <span className="text-sm">{wine.price_glass ? `${formatPrice(wine.price_glass)} al calice` : 'solo bottiglia'}</span>
            </div>
          </article>
        ))}
      </motion.div>
    </motion.div>
  )
}
