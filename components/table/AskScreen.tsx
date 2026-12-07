'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { BUDGETS, DISH_GROUPS, type Budget, type DishChoice, type DishGroup } from '@/lib/pairing/questions'
import { wordListVariants, wordVariants } from '@/lib/motion'
import { cn } from '@/lib/utils'

export interface Answers {
  group: DishGroup | null
  dish: DishChoice | null
  budget: Budget
}

interface AskScreenProps {
  answers: Answers
  onChange: (answers: Answers) => void
  onSubmit: () => void
  onBrowse: () => void
}

interface WordsProps<T extends { id: string; label: string }> {
  ask: string
  options: T[]
  chosen: T | null
  onChoose: (option: T | null) => void
}

/** One question: big words to tap. Once answered only the answer stays, and a tap on it reopens the question. */
function Words<T extends { id: string; label: string }>({ ask, options, chosen, onChoose }: WordsProps<T>) {
  const shown = chosen ? [chosen] : options
  return (
    <section>
      <p className="mb-2 text-sm text-muted-foreground">{ask}</p>
      <motion.ul
        key={chosen ? 'answered' : 'open'}
        variants={wordListVariants}
        initial="hidden"
        animate="visible"
        className="font-display text-[2.4rem] leading-[1.15]"
      >
        {shown.map((option) => (
          <motion.li key={option.id} variants={wordVariants}>
            <button
              type="button"
              onClick={() => onChoose(chosen ? null : option)}
              aria-pressed={chosen?.id === option.id}
              className={cn(
                'flex min-h-11 items-center gap-3 text-left transition-colors',
                chosen ? 'text-wine-light' : 'text-foreground/45 hover:text-foreground active:text-wine-light'
              )}
            >
              {chosen && <span aria-hidden className="h-4 w-4 rounded-full border-[3px] border-current" />}
              {option.label}
            </button>
          </motion.li>
        ))}
      </motion.ul>
    </section>
  )
}

/** The questions of the table: what is on the plate, how it is cooked, how much to spend. */
export function AskScreen({ answers, onChange, onSubmit, onBrowse }: AskScreenProps) {
  const { group, dish, budget } = answers

  return (
    <div className="relative z-10 flex flex-1 flex-col gap-6 pt-8">
      <Words
        ask="Cosa c'è nel piatto?"
        options={DISH_GROUPS}
        chosen={group}
        onChoose={(next) => onChange({ ...answers, group: next, dish: null })}
      />

      <AnimatePresence>
        {group && (
          <motion.div key={group.id} variants={wordListVariants} initial="hidden" animate="visible" exit="exit">
            <Words ask={group.ask} options={group.dishes} chosen={dish} onChoose={(next) => onChange({ ...answers, dish: next })} />
          </motion.div>
        )}
        {dish && (
          <motion.section key="budget" variants={wordListVariants} initial="hidden" animate="visible" exit="exit">
            <p className="mb-2 text-sm text-muted-foreground">Quanto volete spendere per la bottiglia?</p>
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
        {dish && (
          <Button
            onClick={onSubmit}
            className="h-14 rounded-full bg-foreground px-8 text-base text-background hover:bg-foreground/90"
          >
            Trova le bottiglie
          </Button>
        )}
        <button type="button" onClick={onBrowse} className="min-h-11 text-sm text-foreground/80 underline underline-offset-4">
          Sfoglia tutta la carta
        </button>
      </div>
    </div>
  )
}
