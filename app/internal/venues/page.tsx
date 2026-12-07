'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { AdminShell, DishProfilesPanel, QrPanel } from '@/components/admin'
import { WynRing } from '@/components/brand'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { SidePanel } from '@/components/ui/side-panel'
import { createSupabaseBrowserClient } from '@/lib/supabase-auth'

interface VenueRow {
  id: string
  slug: string
  name: string
  city: string | null
  wines: number
  linked: number
  /** How many dishes of its own the venue has entered. */
  dishes: number
}

const EMPTY_FORM = { name: '', city: '', email: '', password: '' }
const FIELDS: { key: keyof typeof EMPTY_FORM; label: string; type: string }[] = [
  { key: 'name', label: 'Nome del locale', type: 'text' },
  { key: 'city', label: 'Città', type: 'text' },
  { key: 'email', label: 'Email del ristoratore', type: 'email' },
  { key: 'password', label: 'Password provvisoria', type: 'text' },
]

/** The owner's page: every venue, the panel that registers a new one, and the one that corrects a venue's dish profiles. */
export default function InternalVenuesPage() {
  const router = useRouter()
  const [supabase] = useState(() => createSupabaseBrowserClient())
  const [venues, setVenues] = useState<VenueRow[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [adding, setAdding] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [qrFor, setQrFor] = useState<VenueRow | null>(null)
  const [dishesFor, setDishesFor] = useState<VenueRow | null>(null)

  const load = useCallback(async () => {
    const response = await fetch('/api/internal/venues').catch(() => null)
    if (response?.status === 401 || response?.status === 403) return router.replace('/admin')
    if (!response?.ok) return setError('Non riesco a leggere i locali. Ricaricate la pagina.')
    setVenues((await response.json()).venues)
  }, [router])

  useEffect(() => {
    load()
  }, [load])

  const signOut = async () => {
    await supabase.auth.signOut()
    router.replace('/admin')
  }

  const closeForm = () => {
    setAdding(false)
    setForm(EMPTY_FORM)
    setFormError(null)
  }

  const register = async (event: React.FormEvent) => {
    event.preventDefault()
    setSaving(true)
    setFormError(null)
    const response = await fetch('/api/internal/venues', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    }).catch(() => null)
    setSaving(false)
    if (!response?.ok) {
      const data = await response?.json().catch(() => null)
      return setFormError(data?.error ?? 'Non sono riuscito a registrare il locale.')
    }
    closeForm()
    load()
  }

  const total = venues?.reduce((sum, venue) => sum + venue.wines, 0) ?? 0

  return (
    <AdminShell venueName="Interno" onSignOut={signOut}>
      <div className="mb-6 flex flex-wrap items-baseline gap-x-4 gap-y-2">
        <h1 className="font-display text-5xl">I locali</h1>
        {venues && (
          <p className="flex-1 text-muted-foreground">
            {venues.length} {venues.length === 1 ? 'locale' : 'locali'}, {total} vini in carta
          </p>
        )}
        <Button onClick={() => setAdding(true)} className="rounded-full">
          Nuovo locale
        </Button>
      </div>

      {error && <p role="alert">{error}</p>}
      {!venues && !error && <WynRing state="thinking" size={40} label="Carico i locali" />}
      {venues?.length === 0 && <p>Nessun locale registrato. Cominciate dal primo.</p>}

      <ul>
        {venues?.map((venue) => (
          <li key={venue.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t py-3">
            <div className="min-w-0 flex-1">
              <p className="font-display text-2xl leading-tight">{venue.name}</p>
              <p className="text-sm text-muted-foreground">{[venue.slug, venue.city].filter(Boolean).join(', ')}</p>
            </div>
            <p className="text-sm text-muted-foreground">
              {venue.wines === 0 ? 'carta vuota' : `${venue.wines} vini, ${venue.linked} con scheda`}
            </p>
            {venue.dishes > 0 && (
              <Button variant="outline" size="sm" className="rounded-full" onClick={() => setDishesFor(venue)}>
                {venue.dishes} {venue.dishes === 1 ? 'piatto' : 'piatti'}
              </Button>
            )}
            <Button variant="outline" size="sm" className="rounded-full" onClick={() => setQrFor(venue)}>
              QR
            </Button>
          </li>
        ))}
      </ul>

      <SidePanel
        open={adding}
        onClose={closeForm}
        title="Nuovo locale"
        description="Il locale riceve un solo account, quello del ristoratore."
        footer={
          <>
            <Button type="submit" form="new-venue" disabled={saving} className="rounded-full">
              {saving ? 'Registro…' : 'Registra'}
            </Button>
            <Button variant="ghost" onClick={closeForm} className="rounded-full">
              Annulla
            </Button>
          </>
        }
      >
        <form id="new-venue" onSubmit={register} className="flex flex-col gap-4">
          {FIELDS.map(({ key, label, type }) => (
            <div key={key} className="flex flex-col gap-1.5">
              <Label htmlFor={`venue-${key}`}>{label}</Label>
              <Input
                id={`venue-${key}`}
                type={type}
                required={key !== 'city'}
                autoComplete="off"
                value={form[key]}
                onChange={(event) => setForm({ ...form, [key]: event.target.value })}
              />
            </div>
          ))}
          {formError && (
            <p role="alert" className="text-sm text-destructive">
              {formError}
            </p>
          )}
        </form>
      </SidePanel>

      <DishProfilesPanel venue={dishesFor} onClose={() => setDishesFor(null)} />

      {qrFor && <QrPanel open onClose={() => setQrFor(null)} venue={qrFor} />}
    </AdminShell>
  )
}
