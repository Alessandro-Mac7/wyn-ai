import { NextResponse } from 'next/server'
import { createSupabaseServerClient } from '@/lib/supabase-auth-server'
import { linkVenueWines } from '@/lib/registry/venue-wines'

/** Links the signed-in restaurateur's wines to registry labels, after the list changed. */
export async function POST() {
  try {
    const supabase = await createSupabaseServerClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Non autorizzato' }, { status: 401 })

    const { data: venue } = await supabase.from('venues').select('id').eq('owner_id', user.id).single()
    if (!venue) return NextResponse.json({ error: 'Nessun locale associato' }, { status: 404 })

    return NextResponse.json({ linked: await linkVenueWines(venue.id) })
  } catch (error) {
    console.error('Link error:', error)
    return NextResponse.json({ error: 'Errore interno' }, { status: 500 })
  }
}
