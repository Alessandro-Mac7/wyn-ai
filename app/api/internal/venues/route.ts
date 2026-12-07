import { NextRequest, NextResponse } from 'next/server'
import { createVenueWithAdmin, refuseUnlessSuperAdmin, supabaseAdmin } from '@/lib/supabase-auth-server'
import { RATE_LIMITS, withRateLimit } from '@/lib/rate-limit'
import { slugify } from '@/lib/registry/sheet'

const text = (value: unknown) => (typeof value === 'string' ? value.trim() : '')

/** Every venue, with how many wines it lists, how many of them have a registry label, and how many dishes of its own. */
export async function GET() {
  try {
    const refused = await refuseUnlessSuperAdmin()
    if (refused) return refused

    const [venues, wines, dishes] = await Promise.all([
      supabaseAdmin.from('venues').select('id, slug, name, city').order('name'),
      supabaseAdmin.from('wines').select('venue_id, label_id'),
      supabaseAdmin.from('venue_dishes').select('venue_id'),
    ])
    if (venues.error || wines.error || dishes.error) throw venues.error ?? wines.error ?? dishes.error

    return NextResponse.json({
      venues: venues.data.map((venue) => {
        const listed = wines.data.filter((wine) => wine.venue_id === venue.id)
        return {
          ...venue,
          wines: listed.length,
          linked: listed.filter((wine) => wine.label_id).length,
          dishes: dishes.data.filter((dish) => dish.venue_id === venue.id).length,
        }
      }),
    })
  } catch (error) {
    console.error('Error listing venues:', error)
    return NextResponse.json({ error: 'Errore interno' }, { status: 500 })
  }
}

/** Registers a venue with its one restaurateur account. The venue's code comes from its name. */
export async function POST(request: NextRequest) {
  const limited = withRateLimit(request, RATE_LIMITS.auth, 'venues')
  if (limited) return limited

  try {
    const refused = await refuseUnlessSuperAdmin()
    if (refused) return refused

    const body = ((await request.json().catch(() => null)) ?? {}) as Record<string, unknown>
    const name = text(body.name)
    const city = text(body.city)
    const email = text(body.email).toLowerCase()
    const password = typeof body.password === 'string' ? body.password : ''
    const slug = slugify(name)

    if (!slug) return NextResponse.json({ error: 'Manca il nome del locale' }, { status: 400 })
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ error: 'Email non valida' }, { status: 400 })
    if (password.length < 8 || !/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/[0-9]/.test(password)) {
      return NextResponse.json({ error: 'La password deve avere almeno 8 caratteri, con una maiuscola, una minuscola e un numero' }, { status: 400 })
    }

    const result = await createVenueWithAdmin({ name, slug, email, password, city: city || null })
    if (!result.success) {
      console.error('Error creating venue:', result.error)
      return NextResponse.json({ error: 'Non sono riuscito a registrare il locale: nome o email sono forse già in uso' }, { status: 400 })
    }
    return NextResponse.json({ venue: result.venue }, { status: 201 })
  } catch (error) {
    console.error('Error creating venue:', error)
    return NextResponse.json({ error: 'Errore interno' }, { status: 500 })
  }
}
