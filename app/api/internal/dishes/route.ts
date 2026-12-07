import { NextRequest, NextResponse } from 'next/server'
import { refuseUnlessSuperAdmin, supabaseAdmin } from '@/lib/supabase-auth-server'
import { readProfile } from '@/lib/pairing/describe-dish'

const failed = (error: unknown) => {
  console.error('Internal dishes error:', error)
  return NextResponse.json({ error: 'Errore interno' }, { status: 500 })
}

/** One venue's own dishes with the profile the pairing rules read. */
export async function GET(request: NextRequest) {
  try {
    const refused = await refuseUnlessSuperAdmin()
    if (refused) return refused

    const venueId = request.nextUrl.searchParams.get('venue')
    if (!venueId) return NextResponse.json({ error: 'Locale non indicato' }, { status: 400 })

    const { data, error } = await supabaseAdmin
      .from('venue_dishes')
      .select('id, name, description, profile')
      .eq('venue_id', venueId)
      .order('position')
      .order('created_at')
    if (error) return failed(error)
    return NextResponse.json({ dishes: data })
  } catch (error) {
    return failed(error)
  }
}

/** Replaces a dish's profile with the owner's correction. */
export async function PATCH(request: NextRequest) {
  try {
    const refused = await refuseUnlessSuperAdmin()
    if (refused) return refused

    const body = ((await request.json().catch(() => null)) ?? {}) as { id?: unknown; profile?: unknown }
    const profile = readProfile(body.profile)
    if (typeof body.id !== 'string' || !profile) return NextResponse.json({ error: 'Profilo non valido' }, { status: 400 })

    const { data, error } = await supabaseAdmin.from('venue_dishes').update({ profile }).eq('id', body.id).select('id').maybeSingle()
    if (error) return failed(error)
    if (!data) return NextResponse.json({ error: 'Piatto non trovato' }, { status: 404 })
    return NextResponse.json({ id: data.id, profile })
  } catch (error) {
    return failed(error)
  }
}
