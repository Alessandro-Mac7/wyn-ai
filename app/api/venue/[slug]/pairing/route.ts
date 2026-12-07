import { NextRequest, NextResponse } from 'next/server'
import { getVenueBySlug } from '@/lib/supabase'
import { explain, recommend } from '@/lib/pairing'
import { BUDGETS, findDish } from '@/lib/pairing/questions'
import { getVenueList } from '@/lib/registry/venue-wines'
import { RATE_LIMITS, withRateLimit } from '@/lib/rate-limit'
import type { PairingPick, PairingWine, TablePick } from '@/types'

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

/** The three bottles for a dish, chosen by the pairing engine from the venue's available wines. */
export async function POST(request: NextRequest, { params }: RouteParams) {
  const limited = withRateLimit(request, RATE_LIMITS.pairing, 'pairing')
  if (limited) return limited

  try {
    const { slug } = await params
    const body: unknown = await request.json().catch(() => null)
    const { dish: dishId, budget: budgetId } = (body ?? {}) as { dish?: unknown; budget?: unknown }

    const choice = typeof dishId === 'string' ? findDish(dishId) : undefined
    const budget = BUDGETS.find((b) => b.id === budgetId) ?? BUDGETS[0]
    if (!choice) return NextResponse.json({ error: 'Piatto non riconosciuto' }, { status: 400 })

    const venue = await getVenueBySlug(slug)
    if (!venue) return NextResponse.json({ error: 'Locale non trovato' }, { status: 404 })

    const list = await getVenueList(venue.id)
    const notes = new Map(list.map((entry) => [entry.wine.id, entry.notes]))
    const wines = list.map((entry) => entry.pairing).filter((wine): wine is PairingWine => wine !== null)

    const picks: TablePick[] = recommend(wines, {
      dish: choice.profile,
      minPrice: budget.minPrice,
      maxPrice: budget.maxPrice,
    }).map((pick) => ({
      wineId: pick.wine.id,
      slot: earnedSlot(pick, choice.profile.region),
      reasons: pick.reasons.map(explain).filter(Boolean).map(sentence),
      notes: notes.get(pick.wine.id) ?? null,
    }))

    return NextResponse.json({ picks, profiled: wines.length })
  } catch (error) {
    console.error('Pairing error:', error)
    return NextResponse.json({ error: 'Errore interno' }, { status: 500 })
  }
}
