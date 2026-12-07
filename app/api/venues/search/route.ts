import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { RATE_LIMITS, withRateLimit } from '@/lib/rate-limit'

/** Venues whose name contains what the guest typed, for the search on the home page. */
export async function GET(request: NextRequest) {
  const limited = withRateLimit(request, RATE_LIMITS.search, 'venue-search')
  if (limited) return limited

  const typed = (request.nextUrl.searchParams.get('q') ?? '').trim().slice(0, 60)
  if (typed.length < 2) return NextResponse.json({ venues: [] })

  const { data, error } = await supabase
    .from('venues')
    .select('slug, name, city')
    .ilike('name', `%${typed.replace(/[\\%_]/g, '\\$&')}%`)
    .order('name')
    .limit(6)

  if (error) {
    console.error('Venue search error:', error)
    return NextResponse.json({ error: 'Errore interno' }, { status: 500 })
  }
  return NextResponse.json({ venues: data })
}
