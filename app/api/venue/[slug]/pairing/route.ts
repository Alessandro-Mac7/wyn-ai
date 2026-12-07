import { NextRequest, NextResponse } from 'next/server'
import { getVenueBySlug } from '@/lib/supabase'
import { explain, recommend } from '@/lib/pairing'
import { canDescribeDishes, describeDishes } from '@/lib/pairing/describe-dish'
import { MAX_DISHES, MAX_TEXT } from '@/lib/pairing/limits'
import { BUDGETS, findDish } from '@/lib/pairing/questions'
import { getVenueList } from '@/lib/registry/venue-wines'
import { RATE_LIMITS, withRateLimit } from '@/lib/rate-limit'
import type { DishProfile, PairingPick, PairingWine, TablePick } from '@/types'

interface RouteParams {
  params: Promise<{ slug: string }>
}

const sentence = (text: string) => `${text.charAt(0).toUpperCase()}${text.slice(1)}.`

/** A slot keeps its name only when the bottle really is of that kind. */
function earnedSlot(pick: PairingPick, dishRegion: string | null | undefined): TablePick['slot'] {
  if (pick.slot === 'certainty') return 'certainty'
  if (pick.slot === 'territory') return dishRegion && pick.wine.region === dishRegion ? 'territory' : null
  return pick.wine.is_discovery ? 'discovery' : null
}

/**
 * The three bottles for what the table is eating, chosen by the pairing engine
 * from the venue's available wines. Dishes arrive as tapped words (`dishes`),
 * as a sentence the guest wrote (`text`), or both.
 */
export async function POST(request: NextRequest, { params }: RouteParams) {
  const limited = withRateLimit(request, RATE_LIMITS.pairing, 'pairing')
  if (limited) return limited

  try {
    const { slug } = await params
    const body = ((await request.json().catch(() => null)) ?? {}) as { dishes?: unknown; text?: unknown; budget?: unknown }
    const ids = Array.isArray(body.dishes) ? body.dishes.slice(0, MAX_DISHES) : []
    const text = typeof body.text === 'string' ? body.text.trim().slice(0, MAX_TEXT) : ''
    const budget = BUDGETS.find((b) => b.id === body.budget) ?? BUDGETS[0]

    const profiles: DishProfile[] = []
    for (const id of ids) {
      const choice = typeof id === 'string' ? findDish(id) : undefined
      if (!choice) return NextResponse.json({ error: 'Piatto non riconosciuto' }, { status: 400 })
      profiles.push(choice.profile)
    }

    // The venue and its list are read first: the model is never called for a venue
    // that does not exist or has no wine the engine could propose.
    const venue = await getVenueBySlug(slug)
    if (!venue) return NextResponse.json({ error: 'Locale non trovato' }, { status: 404 })

    const list = await getVenueList(venue.id)
    const entries = new Map(list.map((entry) => [entry.wine.id, entry]))
    const wines = list.map((entry) => entry.pairing).filter((wine): wine is PairingWine => wine !== null)

    if (wines.length === 0) return NextResponse.json({ picks: [], profiled: 0, understood: [] })

    let understood: string[] = []
    if (text) {
      if (!canDescribeDishes()) return NextResponse.json({ error: 'Scegliete il piatto dalle parole' }, { status: 400 })
      const slow = withRateLimit(request, RATE_LIMITS.describe, 'describe')
      if (slow) return slow
      const described = await describeDishes(text).catch((error) => {
        console.error('Dish description error:', error)
        return []
      })
      understood = described.map((dish) => dish.label)
      profiles.push(...described.map((dish) => dish.profile))
    }

    const [dish, ...alsoWith] = profiles.slice(0, MAX_DISHES)
    if (!dish) {
      return NextResponse.json({ error: 'Non ho capito il piatto. Provate con altre parole, o scegliete tra quelle qui sopra.' }, { status: 422 })
    }

    const picks: TablePick[] = recommend(wines, { dish, alsoWith, minPrice: budget.minPrice, maxPrice: budget.maxPrice }).map((pick) => ({
      wineId: pick.wine.id,
      slot: earnedSlot(pick, dish.region),
      reasons: pick.reasons.map(explain).filter(Boolean).map(sentence),
      notes: entries.get(pick.wine.id)?.notes ?? null,
      story: entries.get(pick.wine.id)?.story ?? null,
    }))

    return NextResponse.json({ picks, profiled: wines.length, understood })
  } catch (error) {
    console.error('Pairing error:', error)
    return NextResponse.json({ error: 'Errore interno' }, { status: 500 })
  }
}
