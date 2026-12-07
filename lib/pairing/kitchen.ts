// ============================================
// WYN - What a venue cooks
// Server only. The words the table flow offers are the venue's own: the
// standard groups it keeps, preceded by the dishes it entered itself.
// ============================================

import { supabase } from '@/lib/supabase'
import type { Venue } from '@/types'
import { readDishes } from './describe-dish'
import { kitchenGroups, type DishChoice, type DishGroup } from './questions'

interface DishRow {
  id: string
  name: string
  profile: Record<string, unknown> | null
}

/** A stored dish as a choice; null when its profile is not complete. */
function toChoice(row: DishRow): DishChoice | null {
  const [read] = readDishes({ dishes: [{ ...row.profile, label: row.name }] })
  return read ? { id: `house-${row.id}`, label: read.label, name: read.label, profile: read.profile } : null
}

/** The groups of dishes a venue's guests can choose from. */
export async function getKitchen(venue: Pick<Venue, 'id' | 'dish_groups'>): Promise<DishGroup[]> {
  const { data, error } = await supabase.from('venue_dishes').select('id, name, profile').eq('venue_id', venue.id).order('position').order('created_at')
  if (error) console.error("Error reading the venue's dishes:", error)

  const house = ((data ?? []) as DishRow[]).map(toChoice).filter((choice): choice is DishChoice => choice !== null)
  return kitchenGroups(venue.dish_groups, house)
}
