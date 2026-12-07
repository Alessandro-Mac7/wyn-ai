import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServerClient } from '@/lib/supabase-auth-server'
import { describeDishes } from '@/lib/pairing/describe-dish'
import { HOUSE_DISH_CONTENTS_MAX, HOUSE_DISH_NAME_MAX, MAX_HOUSE_DISHES } from '@/lib/pairing/limits'
import { DEFAULT_GROUP_IDS, DISH_GROUPS } from '@/lib/pairing/questions'
import { RATE_LIMITS, withRateLimit } from '@/lib/rate-limit'

const DISH_COLUMNS = 'id, name, description'

/** The signed-in restaurateur's venue, read with their own rights. */
async function ownVenue() {
  const supabase = await createSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { supabase, venue: null, status: 401, error: 'Non autorizzato' } as const

  const { data: venue } = await supabase.from('venues').select('id, dish_groups').eq('owner_id', user.id).single()
  if (!venue) return { supabase, venue: null, status: 404, error: 'Nessun locale associato' } as const
  return { supabase, venue: venue as { id: string; dish_groups: string[] | null } } as const
}

const failed = (error: unknown) => {
  console.error('Kitchen error:', error)
  return NextResponse.json({ error: 'Errore interno' }, { status: 500 })
}

/** What the venue cooks: the standard groups it offers and its own dishes. */
export async function GET() {
  try {
    const { supabase, venue, status, error } = await ownVenue()
    if (!venue) return NextResponse.json({ error }, { status })

    const { data, error: readError } = await supabase.from('venue_dishes').select(DISH_COLUMNS).eq('venue_id', venue.id).order('position').order('created_at')
    if (readError) return failed(readError)
    return NextResponse.json({ groups: venue.dish_groups ?? DEFAULT_GROUP_IDS, dishes: data })
  } catch (error) {
    return failed(error)
  }
}

/** Sets which standard groups the venue offers. */
export async function PUT(request: NextRequest) {
  try {
    const { supabase, venue, status, error } = await ownVenue()
    if (!venue) return NextResponse.json({ error }, { status })

    const body = ((await request.json().catch(() => null)) ?? {}) as { groups?: unknown }
    const asked = Array.isArray(body.groups) ? body.groups : []
    const groups = DISH_GROUPS.map((group) => group.id).filter((id) => asked.includes(id))
    if (groups.length === 0) return NextResponse.json({ error: 'Tenete almeno un gruppo' }, { status: 400 })

    const { error: writeError } = await supabase.from('venues').update({ dish_groups: groups }).eq('id', venue.id)
    if (writeError) return failed(writeError)
    return NextResponse.json({ groups })
  } catch (error) {
    return failed(error)
  }
}

/** Adds one of the venue's own dishes; its profile is read from the name and what is in it. */
export async function POST(request: NextRequest) {
  const limited = withRateLimit(request, RATE_LIMITS.describe, 'describe')
  if (limited) return limited

  try {
    const { supabase, venue, status, error } = await ownVenue()
    if (!venue) return NextResponse.json({ error }, { status })

    const body = ((await request.json().catch(() => null)) ?? {}) as { name?: unknown; contents?: unknown }
    const name = typeof body.name === 'string' ? body.name.trim() : ''
    const contents = typeof body.contents === 'string' ? body.contents.trim() : ''
    if (!name || name.length > HOUSE_DISH_NAME_MAX || contents.length > HOUSE_DISH_CONTENTS_MAX) {
      return NextResponse.json({ error: 'Scrivete il nome del piatto' }, { status: 400 })
    }

    const { count } = await supabase.from('venue_dishes').select('id', { count: 'exact', head: true }).eq('venue_id', venue.id)
    if ((count ?? 0) >= MAX_HOUSE_DISHES) {
      return NextResponse.json({ error: `Al massimo ${MAX_HOUSE_DISHES} piatti della casa` }, { status: 400 })
    }

    const [read] = await describeDishes(contents ? `${name}: ${contents}` : name).catch((describeError) => {
      console.error('Dish description error:', describeError)
      return []
    })
    if (!read) {
      return NextResponse.json({ error: 'Non ho capito il piatto. Scrivete cosa c’è dentro e riprovate.' }, { status: 422 })
    }

    const { data, error: writeError } = await supabase
      .from('venue_dishes')
      .insert({ venue_id: venue.id, name, description: contents || null, profile: read.profile, position: count ?? 0 })
      .select(DISH_COLUMNS)
      .single()
    if (writeError) return failed(writeError)
    return NextResponse.json({ dish: data })
  } catch (error) {
    return failed(error)
  }
}

/** Removes one of the venue's own dishes. */
export async function DELETE(request: NextRequest) {
  try {
    const { supabase, venue, status, error } = await ownVenue()
    if (!venue) return NextResponse.json({ error }, { status })

    const id = request.nextUrl.searchParams.get('id')
    if (!id) return NextResponse.json({ error: 'Piatto non indicato' }, { status: 400 })

    const { error: writeError } = await supabase.from('venue_dishes').delete().eq('id', id).eq('venue_id', venue.id)
    if (writeError) return failed(writeError)
    return NextResponse.json({ removed: id })
  } catch (error) {
    return failed(error)
  }
}
