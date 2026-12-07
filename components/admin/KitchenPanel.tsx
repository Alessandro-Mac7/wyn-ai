'use client'

import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { SidePanel } from '@/components/ui/side-panel'
import { Textarea } from '@/components/ui/textarea'
import { WynRing } from '@/components/brand'
import { HOUSE_DISH_CONTENTS_MAX, HOUSE_DISH_NAME_MAX, MAX_HOUSE_DISHES } from '@/lib/pairing/limits'
import { DISH_GROUPS } from '@/lib/pairing/questions'
import { cn } from '@/lib/utils'

interface KitchenPanelProps {
  open: boolean
  onClose: () => void
}

interface HouseDish {
  id: string
  name: string
  description: string | null
}

interface Kitchen {
  groups: string[]
  dishes: HouseDish[]
}

/** Calls the kitchen route and returns its answer, or throws the message it gave. */
async function call<T>(method: string, body?: unknown, query = ''): Promise<T> {
  const response = await fetch(`/api/admin/kitchen${query}`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  })
  const answer = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(typeof answer.error === 'string' ? answer.error : 'Non sono riuscito a salvare. Riprovate.')
  return answer as T
}

const message = (error: unknown) => (error instanceof Error ? error.message : 'Non sono riuscito a salvare. Riprovate.')

/** What the venue cooks: the groups its guests are asked about, and its own dishes. */
export function KitchenPanel({ open, onClose }: KitchenPanelProps) {
  const [kitchen, setKitchen] = useState<Kitchen | null>(null)
  const [name, setName] = useState('')
  const [contents, setContents] = useState('')
  const [reading, setReading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return
    setError(null)
    call<Kitchen>('GET')
      .then(setKitchen)
      .catch((loadError) => setError(message(loadError)))
  }, [open])

  const toggle = async (id: string) => {
    if (!kitchen) return
    const before = kitchen.groups
    const groups = before.includes(id) ? before.filter((group) => group !== id) : [...before, id]
    setKitchen({ ...kitchen, groups })
    setError(null)
    try {
      await call('PUT', { groups })
    } catch (saveError) {
      setKitchen((current) => current && { ...current, groups: before })
      setError(message(saveError))
    }
  }

  const add = async () => {
    setReading(true)
    setError(null)
    try {
      const { dish } = await call<{ dish: HouseDish }>('POST', { name, contents })
      setKitchen((current) => current && { ...current, dishes: [...current.dishes, dish] })
      setName('')
      setContents('')
    } catch (saveError) {
      setError(message(saveError))
    } finally {
      setReading(false)
    }
  }

  const remove = async (id: string) => {
    setError(null)
    try {
      await call('DELETE', undefined, `?id=${encodeURIComponent(id)}`)
      setKitchen((current) => current && { ...current, dishes: current.dishes.filter((dish) => dish.id !== id) })
    } catch (saveError) {
      setError(message(saveError))
    }
  }

  const full = (kitchen?.dishes.length ?? 0) >= MAX_HOUSE_DISHES

  return (
    <SidePanel open={open} onClose={onClose} title="La cucina" description="Al tavolo chiediamo ai clienti cosa mangiano: qui decidete tra cosa scelgono.">
      {!kitchen && !error && (
        <div className="flex items-center gap-3 py-10 text-muted-foreground">
          <WynRing state="thinking" size={28} /> Un momento…
        </div>
      )}

      {kitchen && (
        <div className="space-y-10">
          <section>
            <h3 className="text-sm text-muted-foreground">Cosa servite?</h3>
            <ul className="mt-2 flex flex-wrap gap-x-5 font-display text-3xl leading-tight">
              {DISH_GROUPS.map((group) => {
                const on = kitchen.groups.includes(group.id)
                return (
                  <li key={group.id}>
                    <button
                      type="button"
                      aria-pressed={on}
                      onClick={() => toggle(group.id)}
                      className={cn('min-h-11 transition-colors', on ? 'text-wine' : 'text-foreground/30 line-through decoration-1 hover:text-foreground/60')}
                    >
                      {group.label}
                    </button>
                  </li>
                )
              })}
            </ul>
          </section>

          <section>
            <h3 className="text-sm text-muted-foreground">I piatti della casa</h3>
            <p className="mt-1 text-sm text-muted-foreground">Quelli per cui vi conoscono. I clienti li trovano per primi, e ogni vino dice con quali sta bene.</p>

            {kitchen.dishes.length > 0 && (
              <ul className="mt-4 divide-y border-y">
                {kitchen.dishes.map((dish) => (
                  <li key={dish.id} className="flex items-center justify-between gap-3 py-2">
                    <div className="min-w-0">
                      <p className="font-display text-xl leading-tight">{dish.name}</p>
                      {dish.description && <p className="truncate text-sm text-muted-foreground">{dish.description}</p>}
                    </div>
                    <Button variant="ghost" size="icon" aria-label={`Togli ${dish.name}`} onClick={() => remove(dish.id)} className="shrink-0">
                      <X className="h-4 w-4" />
                    </Button>
                  </li>
                ))}
              </ul>
            )}

            {full ? (
              <p className="mt-4 text-sm text-muted-foreground">Avete raggiunto i {MAX_HOUSE_DISHES} piatti: toglietene uno per aggiungerne un altro.</p>
            ) : (
              <form
                className="mt-4 space-y-3"
                onSubmit={(event) => {
                  event.preventDefault()
                  add()
                }}
              >
                <div className="space-y-1">
                  <Label htmlFor="dish-name">Nome del piatto</Label>
                  <Input id="dish-name" value={name} maxLength={HOUSE_DISH_NAME_MAX} onChange={(event) => setName(event.target.value)} placeholder="’Nduja e cipolla di Tropea" />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="dish-contents">Cosa c’è dentro</Label>
                  <Textarea
                    id="dish-contents"
                    rows={2}
                    value={contents}
                    maxLength={HOUSE_DISH_CONTENTS_MAX}
                    onChange={(event) => setContents(event.target.value)}
                    placeholder="Pizza con ’nduja, cipolla rossa, fiordilatte"
                  />
                </div>
                <Button type="submit" disabled={reading || name.trim().length === 0}>
                  {reading ? (
                    <>
                      <WynRing state="thinking" size={18} /> Assaggio il piatto…
                    </>
                  ) : (
                    'Aggiungi'
                  )}
                </Button>
              </form>
            )}
          </section>
        </div>
      )}

      {error && (
        <p role="alert" className="mt-6 text-sm text-destructive">
          {error}
        </p>
      )}
    </SidePanel>
  )
}
