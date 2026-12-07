import type { SupabaseClient } from '@supabase/supabase-js'

/** Roles that can sign in to the back office, most privileged first. */
const STAFF_HOME = [
  { role: 'super_admin', home: '/internal/venues' },
  { role: 'venue_admin', home: '/admin/dashboard' },
] as const

/** Where a signed-in person lands, or null if they have no back-office role. */
export function homeForRoles(roles: readonly string[]): string | null {
  return STAFF_HOME.find(({ role }) => roles.includes(role))?.home ?? null
}

/** Reads the user's roles and returns their landing page, or null. */
export async function getStaffHome(supabase: SupabaseClient, userId: string): Promise<string | null> {
  const { data } = await supabase.from('user_roles').select('role').eq('user_id', userId)
  return homeForRoles((data ?? []).map((row: { role: string }) => row.role))
}
