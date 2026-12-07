'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Search } from 'lucide-react'
import { useAdminSession } from '@/hooks/useAdminSession'
import { usePaginatedWines } from '@/hooks/usePaginatedWines'
import { useInfiniteScroll } from '@/hooks/useInfiniteScroll'
import {
  AdminShell,
  ImportPanel,
  KitchenPanel,
  QrPanel,
  WineFilters,
  WineList,
  WineListSkeleton,
  WineSheet,
} from '@/components/admin'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { LoadingSpinner } from '@/components/ui/loading-spinner'
import type { WineWithRatings } from '@/types'

/** Which side panel is open. `edit` carries the wine; `add` starts empty. */
type Panel =
  | { kind: 'none' }
  | { kind: 'add' }
  | { kind: 'edit'; wine: WineWithRatings }
  | { kind: 'upload' }
  | { kind: 'qr' }
  | { kind: 'kitchen' }

const CLOSED: Panel = { kind: 'none' }

export default function AdminDashboardPage() {
  const router = useRouter()
  const { user, venue, isReady, signOut } = useAdminSession()
  const {
    wines,
    total,
    isLoading,
    isLoadingMore,
    hasMore,
    searchQuery,
    filterType,
    loadMore,
    search,
    setFilter,
    refresh,
    addWine,
    updateWine,
    removeWine,
  } = usePaginatedWines({ venueId: venue?.id ?? null })

  const [panel, setPanel] = useState<Panel>(CLOSED)
  const close = useCallback(() => setPanel(CLOSED), [])

  const loadMoreRef = useInfiniteScroll<HTMLDivElement>(
    hasMore && !isLoading && !isLoadingMore,
    loadMore
  )

  const handleSignOut = useCallback(async () => {
    await signOut()
    router.push('/admin')
  }, [signOut, router])

  const signedOut = isReady && !user
  useEffect(() => {
    if (signedOut) router.push('/admin')
  }, [signedOut, router])

  if (!isReady || signedOut) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <LoadingSpinner message="Caricamento…" />
      </div>
    )
  }

  if (!venue) {
    return (
      <AdminShell onSignOut={handleSignOut}>
        <div className="py-24 text-center">
          <h1 className="font-display text-3xl">Nessun locale associato</h1>
          <p className="mt-2 text-muted-foreground">
            Il tuo account non è ancora collegato a un locale. Scrivici e lo sistemiamo.
          </p>
        </div>
      </AdminShell>
    )
  }

  const isFiltering = searchQuery !== '' || filterType !== 'all'
  const isEmpty = !isLoading && wines.length === 0
  const editing = panel.kind === 'edit' ? panel.wine : null

  return (
    <AdminShell venueName={venue.name} onSignOut={handleSignOut}>
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-5xl">La vostra carta</h1>
          <p className="mt-1 text-muted-foreground">
            {total} {total === 1 ? 'vino' : 'vini'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1">
          <Button variant="ghost" onClick={() => setPanel({ kind: 'kitchen' })}>
            La cucina
          </Button>
          <Button variant="ghost" onClick={() => setPanel({ kind: 'qr' })}>
            QR da tavolo
          </Button>
          <Button variant="ghost" onClick={() => setPanel({ kind: 'upload' })}>
            Carica da file
          </Button>
          <Button onClick={() => setPanel({ kind: 'add' })} className="ml-2 rounded-full px-5">
            Aggiungi un vino
          </Button>
        </div>
      </div>

      <div className="mb-6 flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative lg:w-80">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            aria-label="Cerca nella carta"
            placeholder="Cerca per nome, produttore, zona"
            value={searchQuery}
            onChange={(e) => search(e.target.value)}
            className="pl-9"
          />
        </div>
        <WineFilters selected={filterType} onChange={setFilter} />
      </div>

      {isLoading && wines.length === 0 && <WineListSkeleton />}

      {wines.length > 0 && (
        <>
          <WineList
            wines={wines}
            onUpdate={updateWine}
            onEdit={(wine) => setPanel({ kind: 'edit', wine })}
          />
          <div ref={loadMoreRef} className="flex h-20 items-center justify-center">
            {isLoadingMore && <LoadingSpinner message="" size="sm" />}
          </div>
        </>
      )}

      {isEmpty && (
        <div className="rounded-lg border border-dashed py-16 text-center">
          <h2 className="font-display text-2xl">
            {isFiltering ? 'Nessun vino corrisponde' : 'La carta è vuota'}
          </h2>
          <p className="mx-auto mt-2 max-w-sm text-muted-foreground">
            {isFiltering
              ? 'Prova a cambiare ricerca o filtro.'
              : 'Caricatela da un file, oppure aggiungete i vini uno alla volta.'}
          </p>
          {!isFiltering && (
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              <Button onClick={() => setPanel({ kind: 'upload' })}>Carica da file</Button>
              <Button variant="outline" onClick={() => setPanel({ kind: 'add' })}>
                Aggiungi un vino
              </Button>
            </div>
          )}
        </div>
      )}

      <WineSheet
        open={panel.kind === 'add' || panel.kind === 'edit'}
        wine={editing}
        onClose={close}
        onSave={async (input) => {
          if (editing) await updateWine(editing.id, input)
          else await addWine(input)
          close()
        }}
        onDelete={
          editing
            ? async () => {
                await removeWine(editing.id)
                close()
              }
            : undefined
        }
      />

      <ImportPanel
        open={panel.kind === 'upload'}
        onClose={close}
        onImported={(count) => {
          if (count > 0) refresh()
        }}
      />

      <KitchenPanel open={panel.kind === 'kitchen'} onClose={close} />

      <QrPanel open={panel.kind === 'qr'} onClose={close} venue={{ slug: venue.slug, name: venue.name }} />
    </AdminShell>
  )
}
