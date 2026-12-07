'use client'

import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { X } from 'lucide-react'
import { WineRing } from '@/components/brand'
import { useKeyboardTrap } from '@/hooks/useKeyboardTrap'
import { slotName } from '@/lib/pairing/questions'
import { labelStackVariants, screenVariants } from '@/lib/motion'
import { cn, formatPrice } from '@/lib/utils'
import type { TablePick, TableWine, WineStory } from '@/types'

interface WineLabelsProps {
  picks: { pick: TablePick; wine: TableWine }[]
  /** The label shown first. */
  start: number
  onClose: () => void
}

/** Paper and ink of the three labels, in the order the bottles are proposed. */
const LABEL_COLOURS = ['bg-wine text-background', 'bg-wine-light text-foreground', 'bg-accent text-foreground']

const FACTS: { key: 'grapes' | 'aromas'; name: string }[] = [
  { key: 'grapes', name: 'Uve' },
  { key: 'aromas', name: 'Profumi' },
]

/** What the registry knows about the bottle: only the lines it can fill. */
function Story({ story }: { story: WineStory }) {
  const facts = [
    ...(story.denomination ? [{ name: 'Denominazione', value: story.denomination }] : []),
    ...FACTS.flatMap(({ key, name }) => (story[key].length ? [{ name, value: story[key].join(', ') }] : [])),
    ...(story.servingTemp ? [{ name: 'Servire a', value: story.servingTemp }] : []),
  ]
  return (
    <div className="mt-6 text-base leading-relaxed">
      {facts.length > 0 && (
        <dl className="space-y-3">
          {facts.map((fact) => (
            <div key={fact.name}>
              <dt className="text-sm opacity-75">{fact.name}</dt>
              <dd>{fact.value}</dd>
            </div>
          ))}
        </dl>
      )}
      {story.producerHistory && (
        <>
          <p className="mt-6 font-display text-xl italic">La cantina</p>
          <p className="mt-1">{story.producerHistory}</p>
        </>
      )}
    </div>
  )
}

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
              'flex w-[86vw] max-w-sm shrink-0 snap-center flex-col overflow-hidden rounded-b-3xl rounded-t-md',
              LABEL_COLOURS[index % LABEL_COLOURS.length]
            )}
          >
            <header className="flex shrink-0 items-start justify-between gap-4 px-6 pt-6">
              <div className="min-w-0">
                <p className="font-display text-xl italic">{slotName(pick.slot)}</p>
                <h2 className="mt-2 font-display text-4xl leading-none">{wine.name}</h2>
                <p className="mt-2 text-sm">{[wine.producer, wine.year].filter(Boolean).join(', ')}</p>
              </div>
              <WineRing type={wine.wine_type} body={wine.body} tannin={wine.tannin} size={64} className="shrink-0 text-current" />
            </header>
            {/* The text scrolls on its own and fades out where there is more to read. */}
            <div
              tabIndex={0}
              className="mt-5 min-h-0 flex-1 overflow-y-auto border-t border-current px-6 pb-10 pt-5 [mask-image:linear-gradient(to_bottom,black_calc(100%-2.5rem),transparent)] [scrollbar-width:none]"
            >
              <ul className="space-y-2 text-lg leading-snug">
                {pick.reasons.map((reason) => (
                  <li key={reason}>{reason}</li>
                ))}
              </ul>
              {pick.notes && <p className="mt-5 text-base leading-relaxed">{pick.notes}</p>}
              {pick.story && <Story story={pick.story} />}
            </div>
            <div className="flex shrink-0 items-baseline justify-between border-t border-current px-6 pb-5 pt-3">
              <span className="font-display text-5xl tabular-nums leading-none">{formatPrice(wine.price)}</span>
              <span className="text-sm">{wine.price_glass ? `${formatPrice(wine.price_glass)} al calice` : 'solo bottiglia'}</span>
            </div>
          </article>
        ))}
      </motion.div>
    </motion.div>
  )
}
