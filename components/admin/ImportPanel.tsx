'use client'

import { useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { SidePanel } from '@/components/ui/side-panel'
import { WineRing, WynRing } from '@/components/brand'
import { downloadSampleCsv, parseCsvFile } from '@/lib/csv-parser'
import { cn, formatPrice } from '@/lib/utils'
import type { BulkImportResponse, CsvParseResult } from '@/types'

interface ImportPanelProps {
  open: boolean
  onClose: () => void
  /** Called after wines were added, with how many. */
  onImported: (count: number) => void
}

type Step =
  | { kind: 'pick'; error?: string }
  | { kind: 'reading' }
  | { kind: 'review'; fileName: string; result: CsvParseResult; error?: string }
  | { kind: 'saving'; fileName: string; result: CsvParseResult }

const START: Step = { kind: 'pick' }

/** Loads a whole wine list from a file: choose it, check the rows, confirm. */
export function ImportPanel({ open, onClose, onImported }: ImportPanelProps) {
  const [step, setStep] = useState<Step>(START)
  const [dragging, setDragging] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const close = () => {
    setStep(START)
    onClose()
  }

  const read = async (file: File | undefined) => {
    if (!file) return
    setStep({ kind: 'reading' })
    try {
      const result = await parseCsvFile(file)
      setStep(
        result.totalRows === 0
          ? { kind: 'pick', error: 'Il file è vuoto.' }
          : { kind: 'review', fileName: file.name, result }
      )
    } catch {
      setStep({ kind: 'pick', error: 'Non riesco a leggere questo file. Deve essere un CSV.' })
    }
  }

  const save = async (fileName: string, result: CsvParseResult) => {
    setStep({ kind: 'saving', fileName, result })
    try {
      const response = await fetch('/api/admin/wines/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ wines: result.wines.filter((w) => w.isValid).map((w) => w.data) }),
      })
      if (!response.ok) throw new Error('import failed')
      const body = (await response.json()) as BulkImportResponse
      onImported(body.imported)
      close()
    } catch {
      setStep({ kind: 'review', fileName, result, error: 'Non sono riuscito a salvare. Riprova.' })
    }
  }

  const reviewing = step.kind === 'review' || step.kind === 'saving'

  return (
    <SidePanel
      open={open}
      onClose={close}
      title={reviewing ? `${step.result.totalRows} vini nel file` : 'Carica la carta'}
      description={
        reviewing
          ? summary(step.result)
          : 'Un file CSV con una riga per vino. I vini si aggiungono a quelli già in carta.'
      }
      footer={
        reviewing && (
          <>
            <Button
              disabled={step.kind === 'saving' || step.result.validCount === 0}
              onClick={() => save(step.fileName, step.result)}
            >
              {step.kind === 'saving'
                ? 'Salvo…'
                : `Metti in carta ${step.result.validCount} ${step.result.validCount === 1 ? 'vino' : 'vini'}`}
            </Button>
            <Button variant="ghost" disabled={step.kind === 'saving'} onClick={() => setStep(START)}>
              Scegli un altro file
            </Button>
          </>
        )
      }
    >
      {step.kind === 'reading' && (
        <div className="flex items-center gap-3 py-10 text-muted-foreground">
          <WynRing state="thinking" size={28} /> Leggo il file…
        </div>
      )}

      {step.kind === 'pick' && (
        <div className="space-y-4">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault()
              setDragging(true)
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault()
              setDragging(false)
              read(e.dataTransfer.files[0])
            }}
            className={cn(
              'flex w-full flex-col items-center gap-3 rounded-lg border border-dashed px-6 py-12 text-center transition-colors',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              dragging ? 'border-primary bg-muted' : 'hover:bg-muted'
            )}
          >
            <WynRing state={dragging ? 'listening' : 'idle'} size={56} />
            <span className="font-display text-2xl">Trascina qui il file</span>
            <span className="text-sm text-muted-foreground">oppure tocca per sceglierlo</span>
          </button>
          <input
            ref={inputRef}
            type="file"
            accept=".csv,text/csv"
            className="sr-only"
            aria-label="File della carta"
            onChange={(e) => {
              read(e.target.files?.[0])
              e.target.value = ''
            }}
          />
          {step.error && (
            <p role="alert" className="text-sm text-destructive">
              {step.error}
            </p>
          )}
          <button
            type="button"
            onClick={downloadSampleCsv}
            className="text-sm text-muted-foreground underline underline-offset-4"
          >
            Scarica un file di esempio da riempire
          </button>
        </div>
      )}

      {reviewing && (
        <>
          {step.kind === 'review' && step.error && (
            <p role="alert" className="mb-3 text-sm text-destructive">
              {step.error}
            </p>
          )}
          <ul className="divide-y">
            {/* Rows to fix come first. */}
            {[...step.result.wines]
              .sort((a, b) => Number(a.isValid) - Number(b.isValid))
              .map((row) => (
                <li key={row.rowNumber} className="flex items-center gap-3 py-2.5">
                  <WineRing type={row.data.wine_type} size={22} className={cn(!row.isValid && 'opacity-30')} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-lg leading-tight">
                      {row.data.name || `Riga ${row.rowNumber}`}
                    </p>
                    <p className={cn('truncate text-xs', row.isValid ? 'text-muted-foreground' : 'text-destructive')}>
                      {row.isValid
                        ? [row.data.producer, row.data.year].filter(Boolean).join(', ')
                        : `Riga ${row.rowNumber}: ${row.errors.map((e) => e.message).join('; ')}`}
                    </p>
                  </div>
                  {row.isValid && <span className="font-display text-lg tabular-nums">{formatPrice(row.data.price)}</span>}
                </li>
              ))}
          </ul>
        </>
      )}
    </SidePanel>
  )
}

function summary({ validCount, errorCount }: CsvParseResult): string {
  if (errorCount === 0) return 'Tutte le righe sono a posto.'
  const skipped = errorCount === 1 ? '1 riga da correggere nel file' : `${errorCount} righe da correggere nel file`
  return `${validCount} a posto, ${skipped}: quelle restano fuori.`
}
