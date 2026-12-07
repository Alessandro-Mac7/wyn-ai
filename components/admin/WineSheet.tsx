'use client'

import { useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { SidePanel } from '@/components/ui/side-panel'
import { Textarea } from '@/components/ui/textarea'
import { WINE_TYPES, WINE_TYPE_ORDER } from '@/lib/wine-types'
import { cn, parseGrapeVarieties } from '@/lib/utils'
import type { WineCreateInput, WineType, WineWithRatings } from '@/types'

interface WineSheetProps {
  open: boolean
  /** The wine being edited; none when adding. */
  wine?: WineWithRatings | null
  onClose: () => void
  onSave: (input: WineCreateInput) => Promise<void>
  onDelete?: () => Promise<void>
}

/** Adds a wine or edits one. Name, type and price are all it asks for; the rest is optional. */
export function WineSheet({ open, wine, onClose, onSave, onDelete }: WineSheetProps) {
  return (
    <SidePanel
      open={open}
      onClose={onClose}
      title={wine ? wine.name : 'Un vino nuovo'}
      description={wine ? undefined : 'Bastano nome, tipo e prezzo. Il resto si può aggiungere dopo.'}
    >
      {/* Keyed so the fields start fresh for each wine. */}
      <WineForm key={wine?.id ?? 'new'} wine={wine} onClose={onClose} onSave={onSave} onDelete={onDelete} />
    </SidePanel>
  )
}

const text = (value: string | number | null | undefined) => (value == null ? '' : String(value))
const amount = (value: string) => {
  const n = Number.parseFloat(value.replace(',', '.'))
  return Number.isFinite(n) && n > 0 ? n : undefined
}

function WineForm({ wine, onClose, onSave, onDelete }: Omit<WineSheetProps, 'open'>) {
  const [type, setType] = useState<WineType>(wine?.wine_type ?? 'red')
  const [fields, setFields] = useState({
    name: text(wine?.name),
    price: text(wine?.price),
    price_glass: text(wine?.price_glass),
    producer: text(wine?.producer),
    year: text(wine?.year),
    region: text(wine?.region),
    denomination: text(wine?.denomination),
    grape_varieties: wine?.grape_varieties?.join(', ') ?? '',
    description: text(wine?.description),
  })
  const [saving, setSaving] = useState(false)
  const [confirmingDelete, setConfirmingDelete] = useState(false)

  const bind = (name: keyof typeof fields) => ({
    id: `wine-${name}`,
    value: fields[name],
    onChange: (e: { target: { value: string } }) => setFields((prev) => ({ ...prev, [name]: e.target.value })),
  })

  const price = amount(fields.price)
  const canSave = fields.name.trim() !== '' && price !== undefined && !saving

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!canSave || price === undefined) return
    const grapes = parseGrapeVarieties(fields.grape_varieties)
    const year = Number.parseInt(fields.year, 10)
    setSaving(true)
    await onSave({
      name: fields.name.trim(),
      wine_type: type,
      price,
      price_glass: amount(fields.price_glass),
      producer: fields.producer.trim() || undefined,
      year: Number.isFinite(year) ? year : undefined,
      region: fields.region.trim() || undefined,
      denomination: fields.denomination.trim() || undefined,
      grape_varieties: grapes.length > 0 ? grapes : undefined,
      description: fields.description.trim() || undefined,
    })
    setSaving(false)
  }

  return (
    <form onSubmit={handleSubmit} className="-mb-4 space-y-5">
      <Field label="Nome" htmlFor="wine-name">
        <Input {...bind('name')} required autoComplete="off" />
      </Field>

      <div role="group" aria-label="Tipo" className="flex flex-wrap gap-1.5">
        {WINE_TYPE_ORDER.map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={type === value}
            onClick={() => setType(value)}
            className={cn(
              'flex h-10 items-center gap-2 rounded-full border px-3.5 text-sm transition-colors',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              type === value ? 'border-foreground bg-foreground text-background' : 'hover:bg-muted'
            )}
          >
            <span className={cn('h-2 w-2 rounded-full', WINE_TYPES[value].bg)} aria-hidden />
            {WINE_TYPES[value].label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Prezzo della bottiglia, €" htmlFor="wine-price">
          <Input {...bind('price')} required inputMode="decimal" />
        </Field>
        <Field label="Al calice, €" htmlFor="wine-price_glass">
          <Input {...bind('price_glass')} inputMode="decimal" />
        </Field>
        <Field label="Produttore" htmlFor="wine-producer">
          <Input {...bind('producer')} autoComplete="off" />
        </Field>
        <Field label="Annata" htmlFor="wine-year">
          <Input {...bind('year')} inputMode="numeric" maxLength={4} />
        </Field>
      </div>

      <details>
        <summary className="cursor-pointer text-sm text-muted-foreground underline underline-offset-4">
          Altri dettagli
        </summary>
        <div className="mt-4 space-y-4">
          <Field label="Denominazione" htmlFor="wine-denomination">
            <Input {...bind('denomination')} />
          </Field>
          <Field label="Zona" htmlFor="wine-region">
            <Input {...bind('region')} />
          </Field>
          <Field label="Vitigni, separati da virgola" htmlFor="wine-grape_varieties">
            <Input {...bind('grape_varieties')} />
          </Field>
          <Field label="Una nota del locale" htmlFor="wine-description">
            <Textarea {...bind('description')} rows={3} />
          </Field>
        </div>
      </details>

      <div className="sticky bottom-0 -mx-6 flex flex-wrap items-center gap-2 border-t bg-card px-6 py-4">
        <Button type="submit" disabled={!canSave}>
          {wine ? 'Salva' : 'Metti in carta'}
        </Button>
        <Button type="button" variant="ghost" onClick={onClose}>
          Annulla
        </Button>
        {onDelete &&
          (confirmingDelete ? (
            <Button type="button" variant="destructive" className="ml-auto" onClick={onDelete}>
              Sì, togli dalla carta
            </Button>
          ) : (
            <Button
              type="button"
              variant="ghost"
              className="ml-auto text-muted-foreground"
              onClick={() => setConfirmingDelete(true)}
            >
              Togli dalla carta
            </Button>
          ))}
      </div>
    </form>
  )
}

function Field({ label, htmlFor, children }: { label: string; htmlFor: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={htmlFor} className="text-muted-foreground">
        {label}
      </Label>
      {children}
    </div>
  )
}
