'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createSupabaseBrowserClient } from '@/lib/supabase-auth'
import { getStaffHome } from '@/lib/auth/roles'
import { LoginForm } from '@/components/admin'
import { LoadingSpinner } from '@/components/ui/loading-spinner'

export default function AdminLoginPage() {
  const router = useRouter()
  const [supabase] = useState(() => createSupabaseBrowserClient())
  const [isChecking, setIsChecking] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Someone already signed in goes straight to their page.
  useEffect(() => {
    let mounted = true
    async function checkSession() {
      try {
        const { data: { user } } = await supabase.auth.getUser()
        const home = user ? await getStaffHome(supabase, user.id) : null
        if (!mounted) return
        if (home) router.push(home)
        else setIsChecking(false)
      } catch (err) {
        console.error('Auth check error:', err)
        if (mounted) setIsChecking(false)
      }
    }
    checkSession()
    return () => {
      mounted = false
    }
  }, [supabase, router])

  const handleLogin = async (email: string, password: string): Promise<boolean> => {
    setError(null)
    try {
      const { data, error: signInError } = await supabase.auth.signInWithPassword({ email, password })
      if (signInError || !data.user) {
        setError('Email o password non corretti.')
        return false
      }
      const home = await getStaffHome(supabase, data.user.id)
      if (!home) {
        await supabase.auth.signOut()
        setError('Questo account non ha accesso alla gestione.')
        return false
      }
      router.push(home)
      return true
    } catch (err) {
      console.error('Login error:', err)
      setError('Errore durante l\'accesso. Riprova.')
      return false
    }
  }

  return (
    <main id="main-content" className="flex min-h-screen items-center justify-center p-4">
      {isChecking ? <LoadingSpinner /> : <LoginForm onSubmit={handleLogin} error={error} />}
    </main>
  )
}
