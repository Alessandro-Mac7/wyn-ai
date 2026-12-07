import { createBrowserClient } from '@supabase/ssr'

// ============================================
// SUPABASE BROWSER CLIENT
// ============================================

// Browser client (client-side)
export function createSupabaseBrowserClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      auth: {
        // Use implicit flow to avoid PKCE issues when user opens
        // magic link in a different browser/device
        flowType: 'implicit',
      },
    }
  )
}

/**
 * Sign out current user
 */
export async function signOut(): Promise<{ success: boolean; error?: string }> {
  const supabase = createSupabaseBrowserClient()

  const { error } = await supabase.auth.signOut()

  if (error) {
    console.error('Sign out error:', error)
    return { success: false, error: error.message }
  }

  return { success: true }
}

/**
 * Subscribe to auth state changes
 */
export function onAuthStateChange(callback: (user: { id: string; email?: string } | null) => void) {
  const supabase = createSupabaseBrowserClient()

  const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
    callback(session?.user ?? null)
  })

  return subscription
}
