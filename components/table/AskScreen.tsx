'use client'

import { useState, type CSSProperties, type MouseEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { MAX_DISHES, MAX_TEXT } from '@/lib/pairing/limits'
import { BUDGETS, type Budget, type DishGroup } from '@/lib/pairing/questions'
import { wordListVariants, wordVariants } from '@/lib/motion'
import { cn } from '@/lib/utils'

/** A dish the guest chose by tapping words. */
export interface ChosenDish {
  id: string
  label: string
}

export interface Answers {
  dishes: ChosenDish[]
  /** What the guest wrote instead of, or besides, the words. */
  text: string
  budget: Budget
}

interface AskScreenProps {
  answers: Answers
  onChange: (answers: Answers) => void
  onSubmit: () => void
  onBrowse: () => void
  /** The groups of dishes this venue cooks. */
  kitchen: DishGroup[]
  /** Whether the guest may also write the dish in their own words. */
  freeText: boolean
}

const WORD = 'flex min-h-11 items-center gap-3 text-left text-foreground/45 transition-colors hover:text-foreground active:text-wine-light'

/** The questions of the table: what is on the plates, and how much to spend. */
export function AskScreen({ answers, onChange, onSubmit, onBrowse, kitchen, freeText }: AskScreenProps) {
  const { dishes, text, budget } = answers
  const [group, setGroup] = useState<DishGroup | null>(null)
  const [adding, setAdding] = useState(dishes.length === 0)
  const [drop, setDrop] = useState<{ word: string; left: number; top: number; dx: number; dy: number } | null>(null)

  const ready = dishes.length > 0 || text.trim().length > 2
  const asking = adding && dishes.length < MAX_DISHES

  const choose = (dish: ChosenDish, event: MouseEvent<HTMLButtonElement>) => {
    // The tapped word falls into Wyn, which waits in the corner.
    const from = event.currentTarget.getBoundingClientRect()
    const vessel = document.querySelector('[data-wyn-vessel]')?.getBoundingClientRect()
    if (vessel) {
      setDrop({
        word: event.currentTarget.textContent ?? '',
        left: from.left,
        top: from.top,
        dx: vessel.left + vessel.width * 0.5 - from.left,
        dy: vessel.top + vessel.height * 0.45 - from.top,
      })
    }
    onChange({ ...answers, dishes: [...dishes, dish] })
    setGroup(null)
    setAdding(false)
  }

  const remove = (id: string) => {
    const left = dishes.filter((dish) => dish.id !== id)
    onChange({ ...answers, dishes: left })
    if (left.length === 0) setAdding(true)
  }

  return (
    <form
      className="relative z-10 flex flex-1 flex-col gap-6 pt-8"
      onSubmit={(event) => {
        event.preventDefault()
        if (ready) onSubmit()
      }}
    >
      {drop && (
        <span
          aria-hidden
          className="wyn-drop font-display text-[2.4rem] leading-[1.15] text-wine-light"
          style={{ left: drop.left, top: drop.top, '--dx': `${drop.dx}px`, '--dy': `${drop.dy}px` } as CSSProperties}
          onAnimationEnd={() => setDrop(null)}
        >
          {drop.word}
        </span>
      )}
      <section>
        <p className="mb-2 text-sm text-muted-foreground">Cosa c&apos;è nel piatto?</p>

        {dishes.length > 0 && (
          <ul className="font-display text-[2.4rem] leading-[1.15] text-wine-light">
            {dishes.map((dish) => (
              <li key={dish.id} className="flex min-h-11 items-center gap-3">
                <span aria-hidden className="h-4 w-4 shrink-0 rounded-full border-[3px] border-current" />
                <span className="min-w-0 flex-1">{dish.label}</span>
                <button type="button" onClick={() => remove(dish.id)} aria-label={`Togli ${dish.label}`} className="grid h-11 w-11 place-items-center text-foreground/60">
                  <X className="h-5 w-5" />
                </button>
              </li>
            ))}
          </ul>
        )}

        {asking && !group && (
          <motion.ul key="groups" variants={wordListVariants} initial="hidden" animate="visible" className="font-display text-[2.4rem] leading-[1.15]">
            {kitchen.map((option) => (
              <motion.li key={option.id} variants={wordVariants}>
                <button type="button" onClick={() => setGroup(option)} className={WORD}>
                  {option.label}
                </button>
              </motion.li>
            ))}
          </motion.ul>
        )}

        {asking && group && (
          <motion.div key={group.id} variants={wordListVariants} initial="hidden" animate="visible">
            <button type="button" onClick={() => setGroup(null)} className="flex min-h-11 items-center gap-3 font-display text-[2.4rem] leading-[1.15] text-wine-light">
              <span aria-hidden className="h-4 w-4 rounded-full border-[3px] border-current" />
              {group.label}
            </button>
            <p className="mb-2 mt-4 text-sm text-muted-foreground">{group.ask}</p>
            <ul className="font-display text-[2.4rem] leading-[1.15]">
              {group.dishes.map((option) => (
                <motion.li key={option.id} variants={wordVariants}>
                  <button
                    type="button"
                    onClick={(event) => choose({ id: option.id, label: `${group.label}, ${option.label.toLowerCase()}` }, event)}
                    disabled={dishes.some((dish) => dish.id === option.id)}
                    className={cn(WORD, 'disabled:opacity-30')}
                  >
                    {option.label}
                  </button>
                </motion.li>
              ))}
            </ul>
          </motion.div>
        )}

        {!adding && dishes.length < MAX_DISHES && (
          <button type="button" onClick={() => setAdding(true)} className="mt-1 min-h-11 text-sm text-foreground/80 underline underline-offset-4">
            A tavola c&apos;è anche un altro piatto
          </button>
        )}

        {freeText && !group && (
          <div className="mt-4">
            <label htmlFor="dish-text" className="mb-1 block text-sm text-muted-foreground">
              {dishes.length > 0 ? 'oppure aggiungilo a parole tue' : 'oppure scrivilo a parole tue'}
            </label>
            <input
              id="dish-text"
              value={text}
              onChange={(event) => onChange({ ...answers, text: event.target.value })}
              maxLength={MAX_TEXT}
              placeholder="tagliata con rucola e grana"
              autoComplete="off"
              enterKeyHint="go"
              className="w-full border-b-2 border-foreground/30 bg-transparent pb-2 font-display text-2xl text-wine-light outline-none placeholder:text-foreground/30 focus:border-wine-light"
            />
          </div>
        )}
      </section>

      <AnimatePresence>
        {ready && (
          <motion.section key="budget" variants={wordListVariants} initial="hidden" animate="visible" exit="exit">
            <p className="mb-2 text-sm text-muted-foreground">Quanto vuoi spendere per la bottiglia?</p>
            <ul className="flex flex-wrap gap-x-5 gap-y-1 font-display text-2xl">
              {BUDGETS.map((option) => (
                <motion.li key={option.id} variants={wordVariants}>
                  <button
                    type="button"
                    onClick={() => onChange({ ...answers, budget: option })}
                    aria-pressed={budget.id === option.id}
                    className={cn(
                      'min-h-11 border-b-2 transition-colors',
                      budget.id === option.id ? 'border-current text-wine-light' : 'border-transparent text-foreground/45'
                    )}
                  >
                    {option.label}
                  </button>
                </motion.li>
              ))}
            </ul>
          </motion.section>
        )}
      </AnimatePresence>

      <div className="mt-auto flex flex-col items-start gap-3 pt-4">
        {ready && (
          <Button type="submit" className="h-14 rounded-full bg-foreground px-8 text-base text-background hover:bg-foreground/90">
            Trova le bottiglie
          </Button>
        )}
        <button type="button" onClick={onBrowse} className="min-h-11 text-sm text-foreground/80 underline underline-offset-4">
          Sfoglia tutta la carta
        </button>
      </div>
    </form>
  )
}
