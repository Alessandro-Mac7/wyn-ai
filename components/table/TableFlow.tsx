'use client'

import { useEffect, useRef, useState, type CSSProperties } from 'react'
import Link from 'next/link'
import { AnimatePresence, motion } from 'framer-motion'
import { WynLogo } from '@/components/brand'
import { Button } from '@/components/ui/button'
import { BUDGETS } from '@/lib/pairing/questions'
import { screenVariants } from '@/lib/motion'
import type { TablePick, TableWine } from '@/types'
import { AskScreen, type Answers } from './AskScreen'
import { CircledList } from './CircledList'
import { WineLabels } from './WineLabels'

interface TableFlowProps {
  slug: string
  venueName: string
  wines: TableWine[]
}

type Phase = 'ask' | 'thinking' | 'result' | 'browse'

/** How long the ring swirls at least, so the answer does not just flash in. */
const THINK_MS = 1700
const NO_ANSWERS: Answers = { group: null, dish: null, budget: BUDGETS[0] }

/** What to tell the guest when no bottle is proposed. */
function emptyMessage(profiled: number, limited: boolean): string {
  if (profiled === 0) return 'Di questa carta non conosco ancora i vini abbastanza bene da scegliere per voi. Eccola tutta.'
  if (limited) return 'A questo prezzo non c’è una bottiglia che consiglierei con il piatto. Provate senza limite di spesa.'
  return 'Per questo piatto non trovo in carta una bottiglia che consiglierei davvero. Eccola tutta.'
}

/** The guest's path at the table: the questions, the ring that chooses, the list with the three bottles circled. */
export function TableFlow({ slug, venueName, wines }: TableFlowProps) {
  const [phase, setPhase] = useState<Phase>('ask')
  const [answers, setAnswers] = useState<Answers>(NO_ANSWERS)
  const [picks, setPicks] = useState<TablePick[]>([])
  const [message, setMessage] = useState<string | null>(null)
  const [openLabel, setOpenLabel] = useState<number | null>(null)
  const list = useRef<HTMLDivElement>(null)

  const answered = Number(Boolean(answers.group)) + Number(Boolean(answers.dish))
  const level = phase === 'thinking' ? 1 : answered / 3 + (answers.dish && answers.budget.id !== 'any' ? 0.2 : 0)

  // Once the circles are drawn, bring the first chosen bottle into view.
  useEffect(() => {
    if (phase !== 'result' || picks.length === 0) return
    const timer = setTimeout(() => {
      list.current?.querySelector('[data-pick="0"]')?.scrollIntoView({ block: 'center', behavior: 'smooth' })
    }, 600)
    return () => clearTimeout(timer)
  }, [phase, picks])

  const submit = async () => {
    if (!answers.dish) return
    setPhase('thinking')
    setMessage(null)
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const wait = new Promise((resolve) => setTimeout(resolve, still ? 0 : THINK_MS))

    try {
      const response = await fetch(`/api/venue/${encodeURIComponent(slug)}/pairing`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dish: answers.dish.id, budget: answers.budget.id }),
      })
      const data: { picks?: TablePick[]; profiled?: number; error?: string } = await response.json()
      await wait
      if (!response.ok || !data.picks) throw new Error(data.error)

      const known = data.picks.filter((pick) => wines.some((wine) => wine.id === pick.wineId))
      setPicks(known)
      if (known.length === 0) setMessage(emptyMessage(data.profiled ?? 0, answers.budget.id !== 'any'))
      setPhase('result')
    } catch {
      await wait
      setMessage('Non sono riuscito a scegliere. Riprovate tra un momento.')
      setPhase('ask')
    }
  }

  const restart = () => {
    setPicks([])
    setMessage(null)
    setPhase('ask')
  }

  const header = (
    <header className="relative z-10 flex items-center justify-between gap-4 text-sm text-muted-foreground">
      <Link href={`/v/${slug}`} aria-label="Torna all'inizio">
        <WynLogo state="still" className="h-7" />
      </Link>
      <span className="truncate">{venueName}</span>
    </header>
  )

  const labelled = picks.flatMap((pick) => {
    const wine = wines.find((entry) => entry.id === pick.wineId)
    return wine ? [{ pick, wine }] : []
  })

  return (
    <AnimatePresence mode="wait">
      {phase === 'ask' || phase === 'thinking' ? (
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
              <AskScreen answers={answers} onChange={setAnswers} onSubmit={submit} onBrowse={() => setPhase('browse')} />
            </>
          ) : (
            <p role="status" className="relative z-10 mt-auto max-w-[14rem] font-display text-4xl leading-none">
              Guardo la carta di {venueName}.
            </p>
          )}
          <div
            aria-hidden
            className={phase === 'thinking' ? 'wyn-vessel wyn-vessel--thinking' : 'wyn-vessel'}
            style={{ '--level': level } as CSSProperties}
          >
            <i />
          </div>
        </motion.main>
      ) : (
        <motion.main
          key="list"
          variants={screenVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          className="theme-light flex min-h-screen flex-col bg-background px-6 pb-10 pt-5 text-foreground"
        >
          {header}
          <div className="mb-8 mt-8">
            {phase === 'result' && answers.group && answers.dish ? (
              <p className="text-base text-muted-foreground">
                {answers.group.label}, {answers.dish.label.toLowerCase()}
                {answers.budget.id !== 'any' ? `, ${answers.budget.label}` : ''}
              </p>
            ) : null}
            <h1 className="mt-1 font-display text-5xl leading-[0.95]">
              {picks.length > 0 ? (picks.length === 1 ? 'Una bottiglia per voi' : `${picks.length === 2 ? 'Due' : 'Tre'} bottiglie per voi`) : 'La carta'}
            </h1>
            {message && <p className="mt-3 text-base">{message}</p>}
            {picks.length > 0 && <p className="mt-3 text-sm text-muted-foreground">Toccate un vino cerchiato per vedere perché.</p>}
          </div>

          <div ref={list}>
            {wines.length > 0 ? (
              <CircledList wines={wines} picks={picks} onOpen={setOpenLabel} />
            ) : (
              <p className="text-base">Stasera la carta è vuota: chiedete al personale.</p>
            )}
          </div>

          <Button onClick={restart} className="mt-10 h-14 self-start rounded-full bg-foreground px-8 text-base text-background hover:bg-foreground/90">
            {phase === 'result' ? 'Cambia piatto' : 'Scegliete voi per me'}
          </Button>

          <AnimatePresence>
            {openLabel !== null && labelled.length > 0 && (
              <WineLabels picks={labelled} start={openLabel} onClose={() => setOpenLabel(null)} />
            )}
          </AnimatePresence>
        </motion.main>
      )}
    </AnimatePresence>
  )
}
