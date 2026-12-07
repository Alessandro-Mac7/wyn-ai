'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft } from 'lucide-react'
import { WynLogo, WynRing } from '@/components/brand'
import { Button } from '@/components/ui/button'
import { BUDGETS, dishWeight, type DishGroup } from '@/lib/pairing/questions'
import { useCurrentSection } from '@/hooks/useCurrentSection'
import { cn } from '@/lib/utils'
import { screenVariants } from '@/lib/motion'
import type { TablePick, TableWine } from '@/types'
import { AskScreen, type Answers } from './AskScreen'
import { CircledList } from './CircledList'
import { WineJourney, type JourneyWine } from './WineJourney'

interface TableFlowProps {
  slug: string
  venueName: string
  wines: TableWine[]
  /** The groups of dishes this venue cooks. */
  kitchen: DishGroup[]
  /** Whether dishes can also be written in free text. */
  freeText: boolean
}

type Phase = 'ask' | 'thinking' | 'result' | 'browse'

/** How long the ring swirls at least, so the answer does not just flash in. */
const THINK_MS = 1700
const FAILED = 'Non sono riuscito a scegliere. Riprova tra un momento.'
const NO_ANSWERS: Answers = { dishes: [], text: '', budget: BUDGETS[0] }

/** What to tell the guest when no bottle is proposed. */
function emptyMessage(profiled: number, limited: boolean): string {
  if (profiled === 0) return 'Di questa carta non conosco ancora i vini abbastanza bene da scegliere per te. Eccola tutta.'
  if (limited) return 'A questo prezzo non c’è una bottiglia che consiglierei con il piatto. Prova senza limite di spesa.'
  return 'Per questo piatto non trovo in carta una bottiglia che consiglierei davvero. Eccola tutta.'
}

/** The guest's path at the table: the questions, the ring that chooses, the list with the three bottles circled. */
export function TableFlow({ slug, venueName, wines, kitchen, freeText }: TableFlowProps) {
  const [phase, setPhase] = useState<Phase>('ask')
  const [answers, setAnswers] = useState<Answers>(NO_ANSWERS)
  const [picks, setPicks] = useState<TablePick[]>([])
  const [message, setMessage] = useState<string | null>(null)
  /** The dishes as read from the guest's own words. */
  const [understood, setUnderstood] = useState<string[]>([])
  /** The wine whose story is open. */
  const [openWine, setOpenWine] = useState<string | null>(null)
  const list = useRef<HTMLDivElement>(null)

  const text = answers.text.trim()
  const answered = Math.min(2, answers.dishes.length + Number(text.length > 2))
  const level = phase === 'thinking' ? 1 : answered / 3 + (answered && answers.budget.id !== 'any' ? 0.2 : 0)

  // The wine Wyn holds takes the weight of the first dish: pale and quick for a light one, dark and slow for a full one.
  const first = kitchen.flatMap((group) => group.dishes).find((dish) => dish.id === answers.dishes[0]?.id)
  const weight = first ? dishWeight(first.profile) : null
  // The page takes the colour of the wines being read.
  const reading = useCurrentSection(list, phase === 'result' || phase === 'browse')

  // Once the circles are drawn, bring the first chosen bottle into view.
  useEffect(() => {
    if (phase !== 'result' || picks.length === 0) return
    const timer = setTimeout(() => {
      list.current?.querySelector('[data-pick="0"]')?.scrollIntoView({ block: 'center', behavior: 'smooth' })
    }, 600)
    return () => clearTimeout(timer)
  }, [phase, picks])

  const submit = async () => {
    if (answers.dishes.length === 0 && !text) return
    setPhase('thinking')
    setMessage(null)
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const wait = new Promise((resolve) => setTimeout(resolve, still ? 0 : THINK_MS))

    try {
      const response = await fetch(`/api/venue/${encodeURIComponent(slug)}/pairing`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dishes: answers.dishes.map((dish) => dish.id), text, budget: answers.budget.id }),
      })
      const data: { picks?: TablePick[]; profiled?: number; understood?: string[]; error?: string } = await response.json()
      await wait
      if (!response.ok || !data.picks) {
        setMessage(data.error ?? FAILED)
        return setPhase('ask')
      }
      setUnderstood(data.understood ?? [])

      const known = data.picks.filter((pick) => wines.some((wine) => wine.id === pick.wineId))
      setPicks(known)
      if (known.length === 0) setMessage(emptyMessage(data.profiled ?? 0, answers.budget.id !== 'any'))
      setPhase('result')
    } catch {
      await wait
      setMessage(FAILED)
      setPhase('ask')
    }
  }

  const restart = () => {
    setPicks([])
    setMessage(null)
    setPhase('ask')
  }

  const asking = phase === 'ask' || phase === 'thinking'
  const header = (
    <header className="relative z-10 flex items-center gap-3 text-sm text-muted-foreground">
      {asking ? (
        <Link href={`/v/${slug}`} aria-label="Torna al benvenuto" className="-ml-3 grid h-11 w-11 place-items-center text-foreground">
          <ArrowLeft className="h-5 w-5" />
        </Link>
      ) : (
        <button type="button" onClick={restart} aria-label="Torna alle domande" className="-ml-3 grid h-11 w-11 place-items-center text-foreground">
          <ArrowLeft className="h-5 w-5" />
        </button>
      )}
      <WynLogo state="still" className="h-7" />
      <span className="ml-auto truncate">{venueName}</span>
      <Link href="/" className="flex min-h-11 items-center underline underline-offset-4">
        Esci
      </Link>
    </header>
  )

  // A proposed bottle opens with the others to go through; any other wine opens alone.
  const proposed: JourneyWine[] = picks.flatMap((pick) => {
    const wine = wines.find((each) => each.id === pick.wineId)
    return wine ? [{ wine, pick }] : []
  })
  const openAt = proposed.findIndex((each) => each.wine.id === openWine)
  const alone = wines.find((each) => each.id === openWine)
  const journey = openAt >= 0 ? proposed : alone ? [{ wine: alone, pick: null }] : []

  return (
    <>
    <AnimatePresence mode="wait">
      {asking ? (
        <motion.main
          key="ask"
          variants={screenVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          className="relative flex min-h-screen flex-col overflow-hidden px-6 pb-8 pt-5"
        >
          {header}
          {phase === 'ask' ? (
            <>
              {message && (
                <p role="alert" className="relative z-10 mt-6 text-base text-wine-light">
                  {message}
                </p>
              )}
              <AskScreen answers={answers} onChange={setAnswers} onSubmit={submit} onBrowse={() => setPhase('browse')} kitchen={kitchen} freeText={freeText} />
            </>
          ) : (
            <p role="status" className="relative z-10 mt-auto max-w-[14rem] font-display text-4xl leading-none">
              Guardo la carta di {venueName}.
            </p>
          )}
          {/* The alter ego holds the wine: it fills with the answers, then comes forward and swirls. */}
          <div data-wyn-vessel className={cn('wyn-vessel', phase === 'thinking' && 'wyn-vessel--thinking', weight && `wyn-vessel--${weight}`)}>
            <WynRing state={phase === 'thinking' ? 'thinking' : 'idle'} tone="rose" fill={level} className="h-full w-full" />
            {/* Each dish that falls in makes a ring on the surface. */}
            {answers.dishes.length > 0 && <span key={answers.dishes.length} aria-hidden className="wyn-splash" />}
          </div>
        </motion.main>
      ) : (
        <motion.main
          key="list"
          variants={screenVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          className={cn('wyn-carta flex min-h-screen flex-col bg-background px-6 pb-10 pt-5 text-foreground', reading === 'red' ? 'wyn-carta--red' : 'theme-light', reading && reading !== 'red' && `wyn-carta--${reading}`)}
        >
          {header}
          <div className="mb-8 mt-8">
            {phase === 'result' && (
              <p className="text-base text-muted-foreground">
                {[...answers.dishes.map((dish) => dish.label), ...understood, ...(answers.budget.id !== 'any' ? [answers.budget.label] : [])].join(' · ')}
              </p>
            )}
            <h1 className="mt-1 font-display text-5xl leading-[0.95]">
              {picks.length > 0 ? (picks.length === 1 ? 'Una bottiglia per te' : `${picks.length === 2 ? 'Due' : 'Tre'} bottiglie per te`) : 'La carta'}
            </h1>
            {message && <p className="mt-3 text-base">{message}</p>}
            {wines.some((wine) => wine.story) && (
              <p className="mt-3 text-sm text-muted-foreground">
                {picks.length > 0 ? 'Tocca un vino cerchiato per vedere perché.' : 'Tocca un vino per conoscerlo.'}
              </p>
            )}
          </div>

          <div ref={list}>
            {wines.length > 0 ? (
              <CircledList wines={wines} picks={picks} onOpen={setOpenWine} />
            ) : (
              <p className="text-base">Stasera la carta è vuota: chiedi al personale.</p>
            )}
          </div>

          <Button onClick={restart} className="mt-10 h-14 self-start rounded-full bg-foreground px-8 text-base text-background hover:bg-foreground/90">
            {phase === 'result' ? 'Cambia piatto' : 'Scegli tu per me'}
          </Button>

        </motion.main>
      )}
    </AnimatePresence>
    {/* Outside the light list: the story is told on the dark ground. */}
    <AnimatePresence>
      {journey.length > 0 && <WineJourney key={openWine} wines={journey} start={Math.max(0, openAt)} onClose={() => setOpenWine(null)} />}
    </AnimatePresence>
    </>
  )
}
