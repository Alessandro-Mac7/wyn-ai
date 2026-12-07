import { createClient } from '@supabase/supabase-js'
import type { Venue, Wine, WineUpdateInput } from '@/types'

// ============================================
// SUPABASE CLIENT
// ============================================

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

// The framework keeps the answers of server-side reads unless told otherwise:
// a list or a kitchen changed by the restaurateur must be seen at the next table.
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  global: { fetch: (input, init) => fetch(input, { ...init, cache: 'no-store' }) },
})

export async function getVenueBySlug(slug: string): Promise<Venue | null> {
  const { data, error } = await supabase
    .from('venues')
    .select('id, slug, name, description, email, latitude, longitude, address, city, dish_groups, created_at, updated_at')
    .eq('slug', slug)
    .single()

  if (error) {
    console.error('Error fetching venue:', error)
    return null
  }
  return data
}

// ============================================
// WINE FUNCTIONS
// ============================================

export async function getWinesByVenue(
  venueId: string,
  onlyAvailable = true
): Promise<Wine[]> {
  let query = supabase
    .from('wines')
    .select('*')
    .eq('venue_id', venueId)
    .order('wine_type')
    .order('name')

  if (onlyAvailable) {
    query = query.eq('available', true)
  }

  const { data, error } = await query

  if (error) {
    console.error('Error fetching wines:', error)
    return []
  }
  return data || []
}

export async function updateWine(
  wineId: string,
  input: WineUpdateInput
): Promise<Wine | null> {
  const updates: Record<string, unknown> = {}

  if (input.name !== undefined) updates.name = input.name
  if (input.wine_type !== undefined) updates.wine_type = input.wine_type
  if (input.price !== undefined) updates.price = input.price
  if (input.price_glass !== undefined) updates.price_glass = input.price_glass
  if (input.producer !== undefined) updates.producer = input.producer
  if (input.region !== undefined) updates.region = input.region
  if (input.denomination !== undefined) updates.denomination = input.denomination
  if (input.grape_varieties !== undefined) updates.grape_varieties = input.grape_varieties
  if (input.year !== undefined) updates.year = input.year
  if (input.description !== undefined) updates.description = input.description
  if (input.available !== undefined) updates.available = input.available
  if (input.recommended !== undefined) updates.recommended = input.recommended

  const { data, error } = await supabase
    .from('wines')
    .update(updates)
    .eq('id', wineId)
    .select()
    .single()

  if (error) {
    console.error('Error updating wine:', error)
    return null
  }

  return data
}

