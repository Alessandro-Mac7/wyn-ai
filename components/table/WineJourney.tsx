'use client'

import { useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, X } from 'lucide-react'
import { useKeyboardTrap } from '@/hooks/useKeyboardTrap'
import { slotName } from '@/lib/pairing/questions'
import { Line } from '@/components/ui/Line'
import { StepBars } from '@/components/ui/StepBars'
import { screenVariants, wordListVariants } from '@/lib/motion'
import { formatPrice } from '@/lib/utils'
import type { StoryText, TablePick, TableWine, WineStory } from '@/types'
import { OriginMap } from './OriginMap'

export interface JourneyWine {
  wine: TableWine
  /** Set when the bottle was proposed for the dish. */
  pick: TablePick | null
}

interface WineJourneyProps {
  wines: JourneyWine[]
  /** The wine shown first. */
  start: number
  onClose: () => void
}

interface Chapter {
  id: string
  name: string
  body: ReactNode
}

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

/** How a chapter's title is set: under the map it leaves room, the grape's name is shouted. */
const TITLE_LOOKS = {
  plain: 'text-5xl leading-[0.95]',
  compact: 'text-4xl leading-none',
  accent: 'text-6xl italic leading-[0.9] text-wine-light',
}

/** The title and the told text of a chapter. */
function Told({ title, text, look = 'plain' }: { title: string; text?: string | null; look?: keyof typeof TITLE_LOOKS }) {
  return (
    <>
      <Line>
        <h2 className={`font-display ${TITLE_LOOKS[look]}`}>{title}</h2>
      </Line>
      {text && <Line className="text-lg leading-snug">{text}</Line>}
    </>
  )
}

/** A fact under a thin rule: what it is, and its value in the display face. */
function Fact({ name, value }: { name: string; value: string }) {
  return (
    <div>
      <p className="text-sm text-foreground/75">{name}</p>
      <p className="mt-1 font-display text-2xl leading-tight">{value}</p>
    </div>
  )
}

/** The time the wine spends at each step, as bars of proportional length. */
function Times({ story }: { story: WineStory }) {
  const vessels = story.agingVessels.join(', ')
  const steps = [
    ...(story.macerationDays ? [{ label: `${story.macerationDays} giorni sulle bucce`, months: story.macerationDays / 30, colour: 'bg-wine-light' }] : []),
    ...(story.agingMonths ? [{ label: `${story.agingMonths} mesi${vessels ? ` in ${vessels}` : ''}`, months: story.agingMonths, colour: 'bg-wine' }] : []),
    ...(story.bottleAgingMonths ? [{ label: `${story.bottleAgingMonths} mesi in bottiglia`, months: story.bottleAgingMonths, colour: 'bg-accent' }] : []),
  ]
  if (steps.length === 0) return null
  const longest = Math.max(...steps.map((step) => step.months))
  return (
    <Line className="flex flex-col gap-3">
      {steps.map((step, index) => (
        <div key={step.label}>
          <p className="mb-1.5 text-base">{step.label}</p>
          <div
            className={`wyn-grow h-1.5 rounded-full ${step.colour}`}
            style={{ width: `${Math.max(8, (step.months / longest) * 100)}%`, '--i': index } as CSSProperties}
          />
        </div>
      ))}
    </Line>
  )
}

/**
 * The chapters this wine can fill, in the order they are told. The maker is
 * not told again when the bottle before it is from the same producer.
 */
function chaptersOf({ wine, pick }: JourneyWine, before?: JourneyWine): Chapter[] {
  const story = wine.story
  const told = (id: keyof WineStory['narrative']): StoryText | undefined => story?.narrative[id]
  const chapters: Chapter[] = []

  if (story?.place) {
    const place = told('place') ?? { title: story.place.name, text: story.denomination ?? '' }
    chapters.push({
      id: 'place',
      name: 'Il luogo',
      body: (
        <>
          <Line className="h-[36vh] max-h-[360px] shrink-0 overflow-hidden">
            <OriginMap place={story.place} />
          </Line>
          <Told {...place} look="compact" />
        </>
      ),
    })
  }

  const maker = told('maker') ?? (story?.producerHistory ? { title: wine.producer ?? 'La cantina', text: story.producerHistory } : null)
  if (maker && before?.wine.producer !== wine.producer) chapters.push({ id: 'maker', name: 'Chi lo fa', body: <Told {...maker} /> })

  if (story && (told('land') || story.soil.length > 0 || story.training)) {
    const land = told('land') ?? { title: story.soil.length ? capital(story.soil.join(' e ')) : 'La vigna', text: '' }
    chapters.push({
      id: 'land',
      name: 'La terra',
      body: (
        <>
          <Told {...land} />
          {story.training && (
            <Line className="border-t border-wine-light pt-4">
              <Fact name="Come cresce la vite" value={capital(story.training)} />
            </Line>
          )}
        </>
      ),
    })
  }

  if (story && (told('grape') || story.grapes.length > 0)) {
    const grape = told('grape') ?? { title: story.grapes[0].replace(/\s\d+%$/, ''), text: '' }
    chapters.push({
      id: 'grape',
      name: "L'uva",
      body: (
        <>
          <Told {...grape} look="accent" />
          {/* One grape alone is already the title. */}
          {story.grapes.length > 1 && (
            <Line className="border-t border-wine-light pt-4">
              <Fact name="Le uve" value={story.grapes.join(', ')} />
            </Line>
          )}
        </>
      ),
    })
  }

  if (story && (told('cellar') || story.macerationDays || story.agingMonths || story.bottleAgingMonths || story.aromas.length > 0)) {
    const cellar = told('cellar') ?? { title: 'In cantina', text: '' }
    chapters.push({
      id: 'cellar',
      name: 'In cantina',
      body: (
        <>
          <Told {...cellar} />
          <Times story={story} />
          {story.aromas.length > 0 && (
            <Line>
              <p className="mb-2 text-sm text-foreground/75">Nel bicchiere</p>
              <ul className="flex flex-wrap gap-2">
                {story.aromas.map((aroma) => (
                  <li key={aroma} className="rounded-full border border-wine-light px-3.5 py-1.5 text-base">
                    {aroma}
                  </li>
                ))}
              </ul>
            </Line>
          )}
        </>
      ),
    })
  }

  chapters.push({
    id: 'table',
    name: 'A tavola',
    body: (
      <>
        {pick ? (
          <Line>
            <ul className="space-y-2 font-display text-3xl leading-tight">
              {pick.reasons.map((reason) => (
                <li key={reason}>{reason}</li>
              ))}
            </ul>
          </Line>
        ) : (
          <Line>
            <h2 className="font-display text-5xl leading-[0.95]">{wine.name}</h2>
          </Line>
        )}
        {story?.notes && <Line className="text-lg leading-snug">{story.notes}</Line>}
        {(story?.servingTemp || story?.openingMinutes) && (
          <Line className="grid grid-cols-2 gap-4 border-t border-wine-light pt-4">
            {story.servingTemp && <Fact name="Servitelo a" value={story.servingTemp} />}
            {story.openingMinutes ? <Fact name="Apritelo" value={`${story.openingMinutes} minuti prima`} /> : null}
          </Line>
        )}
        {story && story.pairsWith.length > 0 && (
          <Line className="border-t border-wine-light pt-4">
            <p className="mb-2 text-sm text-foreground/75">Sta bene con</p>
            <ul className="flex flex-wrap gap-2">
              {story.pairsWith.map((dish) => (
                <li key={dish} className="rounded-full border border-wine-light px-3.5 py-1.5 text-base">
                  {dish}
                </li>
              ))}
            </ul>
          </Line>
        )}
        {wine.awards.length > 0 && (
          <Line className="border-t border-wine-light pt-4">
            <p className="text-sm text-foreground/75">Riconosciuto dalle guide</p>
            <ul className="mt-1 font-display text-2xl leading-tight">
              {wine.awards.map((award) => (
                <li key={award}>{award}</li>
              ))}
            </ul>
          </Line>
        )}
      </>
    ),
  })

  return chapters
}

/** A wine told in chapters: where it is from, who makes it, the land, the grape, the cellar, the table. */
export function WineJourney({ wines, start, onClose }: WineJourneyProps) {
  const [at, setAt] = useState({ wine: start, step: 0 })
  const trap = useRef<HTMLDivElement>(null)
  useKeyboardTrap(true, trap, onClose)

  const current = wines[at.wine]
  const chaptersAt = (index: number) => chaptersOf(wines[index], wines[index - 1])
  const chapters = chaptersAt(at.wine)
  const chapter = chapters[at.step]
  const lastStep = at.step === chapters.length - 1
  const lastWine = at.wine === wines.length - 1

  const next = () => {
    if (!lastStep) setAt({ ...at, step: at.step + 1 })
    else if (!lastWine) setAt({ wine: at.wine + 1, step: 0 })
    else onClose()
  }
  const back = () => {
    if (at.step > 0) setAt({ ...at, step: at.step - 1 })
    else if (at.wine > 0) setAt({ wine: at.wine - 1, step: chaptersAt(at.wine - 1).length - 1 })
  }
  const { wine, pick } = current

  return (
    <motion.div
      ref={trap}
      role="dialog"
      aria-modal="true"
      aria-label={`${wine.name}: ${chapter.name}`}
      variants={screenVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      className="fixed inset-0 z-40 flex flex-col bg-background pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-[max(1.25rem,env(safe-area-inset-top))] text-foreground"
    >
      <div className="px-6">
        <StepBars count={chapters.length} at={at.step} />
      </div>

      <header className="flex items-start justify-between gap-4 px-6 pt-4">
        <div className="min-w-0">
          {pick && <p className="font-display text-lg italic text-wine-light">{slotName(pick.slot)}</p>}
          <p className="truncate font-display text-2xl leading-tight">{wine.name}</p>
          <p className="truncate text-sm text-foreground/75">{[wine.producer, wine.year].filter(Boolean).join(', ')}</p>
        </div>
        <button type="button" onClick={onClose} aria-label="Torna alla carta" className="-mr-2 grid h-11 w-11 shrink-0 place-items-center rounded-full border border-foreground/40">
          <X className="h-5 w-5" />
        </button>
      </header>

      <AnimatePresence mode="wait" initial={false}>
        <motion.section
          key={`${wine.id}-${chapter.id}`}
          variants={wordListVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          aria-live="polite"
          tabIndex={0}
          className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-6 pb-8 pt-5 [mask-image:linear-gradient(to_bottom,black_calc(100%-2rem),transparent)] [scrollbar-width:none]"
        >
          <Line>
            <p className="font-display text-2xl italic text-wine-light">{chapter.name}</p>
          </Line>
          {chapter.body}
        </motion.section>
      </AnimatePresence>

      <footer className="flex items-center justify-between gap-4 border-t border-foreground px-6 pt-3">
        <div>
          <p className="font-display text-5xl tabular-nums leading-none">{formatPrice(wine.price)}</p>
          <p className="mt-1 text-sm text-foreground/75">{wine.price_glass ? `${formatPrice(wine.price_glass)} al calice` : 'solo bottiglia'}</p>
        </div>
        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={back}
            disabled={at.step === 0 && at.wine === 0}
            aria-label="Indietro"
            className="grid h-[52px] w-[52px] place-items-center rounded-full border border-foreground disabled:opacity-30"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <button type="button" onClick={next} className="h-[52px] rounded-full bg-foreground px-6 text-base font-semibold text-background">
            {!lastStep ? 'Avanti' : lastWine ? 'Alla carta' : 'La prossima'}
          </button>
        </div>
      </footer>
    </motion.div>
  )
}
