'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { SidePanel } from '@/components/ui/side-panel'
import { WynRing } from '@/components/brand'
import { DISH_SCALE_NAMES, DISH_TRAIT_NAMES } from '@/lib/pairing/dish-names'
import { cn } from '@/lib/utils'
import { DISH_SCALES, DISH_TRAITS, type DishProfile, type DishTrait, type Scale5 } from '@/types'

interface DishProfilesPanelProps {
  /** The venue whose dishes are shown; null keeps the panel closed. */
  venue: { id: string; name: string } | null
  onClose: () => void
}

interface ProfiledDish {
  id: string
  name: string
  description: string | null
  profile: DishProfile
}

const LEVELS: Scale5[] = [1, 2, 3, 4, 5]
const FAILED = 'Non sono riuscito a salvare. Riprovate.'

/** The owner's correction of the profiles computed for a venue's own dishes. */
export function DishProfilesPanel({ venue, onClose }: DishProfilesPanelProps) {
  const [dishes, setDishes] = useState<ProfiledDish[] | null>(null)
  const [openId, setOpenId] = useState<string | null>(null)
  /** Ids of dishes changed and not saved yet. */
  const [changed, setChanged] = useState<string[]>([])
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const venueId = venue?.id

  useEffect(() => {
    if (!venueId) return
    setDishes(null)
    setOpenId(null)
    setChanged([])
    setError(null)
    fetch(`/api/internal/dishes?venue=${encodeURIComponent(venueId)}`)
      .then(async (response) => {
        if (!response.ok) throw new Error('read failed')
        const list = ((await response.json()).dishes ?? []) as ProfiledDish[]
        setDishes(list)
        setOpenId(list[0]?.id ?? null)
      })
      .catch(() => setError('Non riesco a leggere i piatti. Riaprite il pannello.'))
  }, [venueId])

  const edit = (id: string, change: (profile: DishProfile) => DishProfile) => {
    setDishes((current) => current && current.map((dish) => (dish.id === id ? { ...dish, profile: change(dish.profile) } : dish)))
    setChanged((current) => (current.includes(id) ? current : [...current, id]))
  }

  const toggleTrait = (profile: DishProfile, trait: DishTrait): DishProfile => ({
    ...profile,
    traits: profile.traits.includes(trait) ? profile.traits.filter((own) => own !== trait) : [...profile.traits, trait],
  })

  const save = async () => {
    if (!dishes) return
    setSaving(true)
    setError(null)
    const left: string[] = []
    for (const dish of dishes.filter((one) => changed.includes(one.id))) {
      const response = await fetch('/api/internal/dishes', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: dish.id, profile: dish.profile }),
      }).catch(() => null)
      if (!response?.ok) left.push(dish.id)
    }
    setChanged(left)
    setSaving(false)
    if (left.length > 0) setError(FAILED)
  }

  return (
    <SidePanel
      open={venue !== null}
      onClose={onClose}
      title="I piatti della casa"
      description={venue ? `${venue.name}: il profilo calcolato per ogni piatto, da 1 (assente) a 5 (dominante).` : undefined}
      footer={
        dishes && dishes.length > 0 ? (
          <Button onClick={save} disabled={saving || changed.length === 0} className="rounded-full" aria-live="polite">
            {saving ? 'Salvo…' : changed.length === 0 ? 'Tutto salvato' : `Salva ${changed.length === 1 ? 'il piatto corretto' : `i ${changed.length} piatti corretti`}`}
          </Button>
        ) : undefined
      }
    >
      {!dishes && !error && (
        <div className="flex items-center gap-3 py-10 text-muted-foreground">
          <WynRing state="thinking" size={28} /> Un momento…
        </div>
      )}
      {dishes?.length === 0 && <p className="text-muted-foreground">Questo locale non ha ancora aggiunto piatti suoi.</p>}

      <ul className="divide-y">
        {dishes?.map((dish) => {
          const open = dish.id === openId
          return (
            <li key={dish.id} className="py-3">
              <button type="button" aria-expanded={open} onClick={() => setOpenId(open ? null : dish.id)} className="flex min-h-11 w-full items-baseline justify-between gap-3 text-left">
                <span className="min-w-0">
                  <span className="block font-display text-2xl leading-tight">{dish.name}</span>
                  {dish.description && <span className="block text-sm text-muted-foreground">{dish.description}</span>}
                </span>
                {changed.includes(dish.id) && <span className="shrink-0 text-sm text-wine">da salvare</span>}
              </button>

              {open && (
                <div className="mt-3 space-y-4">
                  <dl className="space-y-1">
                    {DISH_SCALES.map((scale) => (
                      <div key={scale} className="flex items-center justify-between gap-3">
                        <dt className="text-sm">{DISH_SCALE_NAMES[scale]}</dt>
                        <dd className="flex" role="radiogroup" aria-label={DISH_SCALE_NAMES[scale]}>
                          {LEVELS.map((level) => (
                            <button
                              key={level}
                              type="button"
                              role="radio"
                              aria-checked={dish.profile[scale] === level}
                              aria-label={String(level)}
                              onClick={() => edit(dish.id, (profile) => ({ ...profile, [scale]: level }))}
                              className="grid h-9 w-8 place-items-center"
                            >
                              <span className={cn('h-3.5 w-3.5 rounded-full border border-wine transition-colors', level <= dish.profile[scale] && 'bg-wine')} />
                            </button>
                          ))}
                        </dd>
                      </div>
                    ))}
                  </dl>
                  <ul className="flex flex-wrap gap-2">
                    {DISH_TRAITS.map((trait) => {
                      const on = dish.profile.traits.includes(trait)
                      return (
                        <li key={trait}>
                          <button
                            type="button"
                            aria-pressed={on}
                            onClick={() => edit(dish.id, (profile) => toggleTrait(profile, trait))}
                            className={cn('min-h-9 rounded-full border px-3 text-sm transition-colors', on ? 'border-wine bg-wine text-background' : 'text-muted-foreground hover:text-foreground')}
                          >
                            {DISH_TRAIT_NAMES[trait]}
                          </button>
                        </li>
                      )
                    })}
                  </ul>
                </div>
              )}
            </li>
          )
        })}
      </ul>

      {error && (
        <p role="alert" className="mt-4 text-sm text-destructive">
          {error}
        </p>
      )}
    </SidePanel>
  )
}
