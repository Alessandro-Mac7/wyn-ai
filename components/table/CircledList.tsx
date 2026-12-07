import type { CSSProperties } from 'react'
import { WineRing } from '@/components/brand'
import { WineSurface } from '@/components/ui/WineSurface'
import { slotName } from '@/lib/pairing/questions'
import { formatPrice } from '@/lib/utils'
import { WINE_TYPE_ORDER, WINE_TYPES } from '@/lib/wine-types'
import type { TablePick, TableWine } from '@/types'

interface CircledListProps {
  wines: TableWine[]
  picks: TablePick[]
  /** Opens the story of this wine. */
  onOpen: (wineId: string) => void
}

/** A closed loop drawn by hand, stretched over the row it circles. */
export const PEN_LOOP = 'M12 22C10 6 80 3 130 4c40 1 62 6 60 18-2 13-60 16-110 15C40 36 8 34 12 20c2-8 30-13 60-14'

function Row({ wine }: { wine: TableWine }) {
  return (
    <>
      <WineRing type={wine.wine_type} body={wine.body} tannin={wine.tannin} size={22} className="translate-y-0.5 self-start" />
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline gap-2">
          <span className="font-display text-xl leading-tight">
            {wine.name}
            {wine.year ? <span className="text-muted-foreground"> {wine.year}</span> : null}
          </span>
          <span aria-hidden className="min-w-3 flex-1 border-b-2 border-dotted border-current opacity-30" />
          <span className="font-display text-xl tabular-nums">{formatPrice(wine.price)}</span>
        </span>
        {wine.producer && <span className="block text-sm text-muted-foreground">{wine.producer}</span>}
        {wine.awards.map((award) => (
          <span key={award} className="block text-sm font-medium text-wine">
            {award}
          </span>
        ))}
      </span>
    </>
  )
}

/** The venue's list as printed, with the chosen bottles circled in pen. */
export function CircledList({ wines, picks, onOpen }: CircledListProps) {
  const pickIndex = new Map(picks.map((pick, index) => [pick.wineId, index]))
  const chosen = picks.length > 0

  const types = WINE_TYPE_ORDER.filter((type) => wines.some((wine) => wine.wine_type === type))
  /** The paper's own colour, then each band's: what a band blends from is the one before it. */
  const from = (index: number) => ({ '--from': index === 0 ? 'var(--wyn-carta)' : `var(--carta-${types[index - 1]})` }) as CSSProperties

  return (
    <div>
      {types.map((type, at) => {
        const ofType = wines.filter((wine) => wine.wine_type === type)
        return (
          // Each kind of wine is a band of its own colour, poured over the one before: its top is a moving surface.
          <section key={type} className={`wyn-carta-band wyn-carta-band--${type}`} style={from(at)}>
            <div aria-hidden className="wyn-carta-band__surface wyn-pour">
              <WineSurface />
            </div>
            <h2 className="sticky top-0 z-10 -mx-6 mb-2 bg-background px-6 py-2 font-display text-4xl italic">{WINE_TYPES[type].plural}</h2>
            <ul>
              {ofType.map((wine) => {
                const index = pickIndex.get(wine.id)
                if (index === undefined) {
                  return (
                    <li key={wine.id} className={chosen ? 'opacity-45' : undefined}>
                      {wine.story ? (
                        <button type="button" onClick={() => onOpen(wine.id)} className="flex w-full gap-3 py-2.5 text-left">
                          <Row wine={wine} />
                        </button>
                      ) : (
                        <div className="flex gap-3 py-2.5">
                          <Row wine={wine} />
                        </div>
                      )}
                    </li>
                  )
                }
                return (
                  <li key={wine.id} className="relative mb-5 mt-1" data-pick={index}>
                    <button type="button" onClick={() => onOpen(wine.id)} className="flex w-full gap-3 py-2.5 text-left">
                      <Row wine={wine} />
                    </button>
                    <svg className="wyn-pen" viewBox="0 0 200 40" preserveAspectRatio="none" aria-hidden style={{ '--i': index } as CSSProperties}>
                      <path pathLength={1} d={PEN_LOOP} />
                    </svg>
                    <span className="absolute -bottom-5 right-1 -rotate-3 font-display text-base italic text-wine">
                      {slotName(picks[index].slot)}
                    </span>
                  </li>
                )
              })}
            </ul>
          </section>
        )
      })}
      <div aria-hidden className="wyn-carta-band__surface wyn-carta-end wyn-pour" style={from(types.length)}>
        <WineSurface />
      </div>
    </div>
  )
}
