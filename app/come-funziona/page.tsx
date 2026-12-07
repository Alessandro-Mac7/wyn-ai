'use client'

import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import Link from 'next/link'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, X } from 'lucide-react'
import { WynRing } from '@/components/brand'
import { PEN_LOOP } from '@/components/table/CircledList'
import { Line } from '@/components/ui/Line'
import { TurnLink } from '@/components/ui/PageTurn'
import { StepBars } from '@/components/ui/StepBars'
import { wordListVariants } from '@/lib/motion'
import { formatPrice } from '@/lib/utils'

const WORDS = ['Carne', 'Pesce', 'Pasta', 'Formaggi']
/** The word shown as chosen. */
const CHOSEN = 'Pesce'
/** The chapters of a wine's story, as the guest reads them. */
const CHAPTERS = ['Il luogo', 'Chi lo fa', "L'uva", 'Nel bicchiere', 'A tavola']
/** Two bottles as they look once circled on a list. The names are examples, not wines of a venue. */
const CIRCLED = [
  { name: 'Un rosso della casa', price: 28, slot: 'la certezza' },
  { name: 'Un bianco del posto', price: 34, slot: 'il territorio' },
]

/** Wyn filling with wine while it looks through the list. */
function Searching() {
  const [level, setLevel] = useState(0.15)
  useEffect(() => {
    const timer = setTimeout(() => setLevel(1), 400)
    return () => clearTimeout(timer)
  }, [])
  return <WynRing state="thinking" tone="rose" fill={level} className="h-44 w-44 self-center" />
}

function Title({ children }: { children: ReactNode }) {
  return (
    <Line>
      <h1 className="font-display text-5xl leading-[0.95]">{children}</h1>
    </Line>
  )
}

const SCENES: { count: string | null; body: ReactNode }[] = [
  {
    count: 'Uno',
    body: (
      <>
        <Title>Dite cosa c&apos;è nel piatto</Title>
        <ul className="flex flex-col items-start gap-1.5">
          {WORDS.map((word) => (
            <Line key={word}>
              <li className={`list-none font-display text-4xl leading-tight ${word === CHOSEN ? 'rounded-full bg-wine-light px-4 text-background' : ''}`}>{word}</li>
            </Line>
          ))}
        </ul>
        <Line className="text-lg leading-snug">Le parole sono quelle della cucina del locale, con i suoi piatti per primi. Toccatene una, o scrivete il piatto come lo direste al cameriere.</Line>
      </>
    ),
  },
  {
    count: 'Due',
    body: (
      <>
        <Title>Wyn cerca nella carta</Title>
        <Line className="flex justify-center py-2">
          <Searching />
        </Line>
        <Line className="text-lg leading-snug">
          Un&apos;intelligenza artificiale che ragiona con il metodo di un sommelier. Sceglie solo tra i vini che il locale ha davvero, stasera.
        </Line>
      </>
    ),
  },
  {
    count: 'Tre',
    body: (
      <>
        <Title>Tre bottiglie, e il perché</Title>
        {/* A piece of the printed list: paper and ink are the page's colours swapped. */}
        <Line className="flex flex-col gap-5 rounded-md bg-foreground px-9 pb-8 pt-4 text-background">
          {CIRCLED.map((bottle, index) => (
            <div key={bottle.name} className="relative py-2.5">
              <div className="flex items-baseline gap-2 font-display text-xl">
                <span>{bottle.name}</span>
                <span aria-hidden className="min-w-3 flex-1 border-b-2 border-dotted border-current opacity-30" />
                <span className="tabular-nums">{formatPrice(bottle.price)}</span>
              </div>
              <svg className="wyn-pen" viewBox="0 0 200 40" preserveAspectRatio="none" aria-hidden style={{ '--i': index } as CSSProperties}>
                <path pathLength={1} d={PEN_LOOP} />
              </svg>
              <span className="absolute -bottom-5 right-1 -rotate-3 font-display text-base italic text-wine">{bottle.slot}</span>
            </div>
          ))}
        </Line>
        <Line className="text-lg leading-snug">
          Cerchiate sulla carta, con il prezzo: una certezza, una del territorio, una da scoprire. E per ognuna il motivo, in una riga.
        </Line>
      </>
    ),
  },
  {
    count: 'Quattro',
    body: (
      <>
        <Title>Ogni bottiglia si racconta</Title>
        <ul className="flex flex-col items-start gap-1">
          {CHAPTERS.map((chapter) => (
            <Line key={chapter}>
              <li className="list-none font-display text-3xl italic leading-tight text-wine-light">{chapter}</li>
            </Line>
          ))}
        </ul>
        <Line className="text-lg leading-snug">
          Toccate un vino: una mappa di dove nasce, le uve spiegate, cosa sentirete nel bicchiere e con quali piatti del locale sta bene. Due minuti, e ne sapete una in più.
        </Line>
      </>
    ),
  },
  {
    count: null,
    body: (
      <>
        <Title>Dove siete stasera?</Title>
        <Line>
          <TurnLink href="/" className="inline-flex h-14 items-center rounded-full bg-foreground px-8 text-base font-semibold text-background">
            Cercate il locale
          </TurnLink>
        </Line>
        <Line className="mt-6 border-t border-wine-light pt-4">
          <p className="text-sm text-foreground/75">Avete un locale?</p>
          <Link href="/admin" className="mt-1 inline-block font-display text-2xl underline-offset-4 hover:underline">
            Portate Wyn ai vostri tavoli
          </Link>
        </Line>
      </>
    ),
  },
]

/** What WYN does, told in five screens: the dish, the search, the bottles, their story, where to start. */
export default function HowItWorksPage() {
  const [step, setStep] = useState(0)
  const scene = SCENES[step]
  const last = step === SCENES.length - 1

  return (
    <main id="main-content" className="fixed-safe mx-auto flex max-w-md flex-col pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-[max(1.25rem,env(safe-area-inset-top))]">
      <div className="px-6">
        <StepBars count={SCENES.length} at={step} />
      </div>
      <header className="flex items-center justify-between px-6 pt-4">
        <p className="font-display text-2xl italic">Come funziona</p>
        <TurnLink href="/" aria-label="Torna all'inizio" className="-mr-2 grid h-11 w-11 place-items-center rounded-full border border-foreground/40">
          <X className="h-5 w-5" />
        </TurnLink>
      </header>

      <AnimatePresence mode="wait" initial={false}>
        <motion.section
          key={step}
          variants={wordListVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          aria-live="polite"
          className="flex min-h-0 flex-1 flex-col justify-center gap-5 overflow-y-auto px-6 py-5"
        >
          {scene.count && (
            <Line>
              <p className="font-display text-2xl italic text-wine-light">{scene.count}</p>
            </Line>
          )}
          {scene.body}
        </motion.section>
      </AnimatePresence>

      {!last && (
        <footer className="flex justify-end gap-2.5 px-6">
          <button
            type="button"
            onClick={() => setStep(step - 1)}
            disabled={step === 0}
            aria-label="Indietro"
            className="grid h-[52px] w-[52px] place-items-center rounded-full border border-foreground disabled:opacity-30"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <button type="button" onClick={() => setStep(step + 1)} className="h-[52px] rounded-full bg-foreground px-6 text-base font-semibold text-background">
            Avanti
          </button>
        </footer>
      )}
    </main>
  )
}
