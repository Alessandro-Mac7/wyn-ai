import type { EvolutionState } from '@/types'

/**
 * Where a wine is in its life, from its drink window and the current year.
 * Before the window it is immature; in the first third young; then ready;
 * in the last quarter mature; after the window old. Windows of one or two
 * years are simply ready. Unknown window, unknown state.
 */
export function evolutionState(
  drinkFrom: number | null,
  drinkUntil: number | null,
  year: number
): EvolutionState | null {
  if (drinkFrom === null || drinkUntil === null || drinkUntil < drinkFrom) return null
  if (year < drinkFrom) return 'immature'
  if (year > drinkUntil) return 'old'
  const span = drinkUntil - drinkFrom
  if (span < 2) return 'ready'
  const through = (year - drinkFrom) / span
  if (through < 1 / 3) return 'young'
  if (through <= 3 / 4) return 'ready'
  return 'mature'
}
