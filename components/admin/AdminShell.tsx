import { WynLogo } from '@/components/brand'
import { Button } from '@/components/ui/button'

interface AdminShellProps {
  venueName?: string
  onSignOut?: () => void
  children: React.ReactNode
}

/** Page frame for the restaurateur's screens: logo, venue, sign out. */
export function AdminShell({ venueName, onSignOut, children }: AdminShellProps) {
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-10 border-b bg-background/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <div className="flex min-w-0 items-center gap-4">
            <WynLogo state="still" className="h-8 shrink-0" />
            {venueName && (
              <span className="truncate border-l pl-4 text-sm text-muted-foreground">{venueName}</span>
            )}
          </div>
          {onSignOut && (
            <Button variant="ghost" size="sm" onClick={onSignOut}>
              Esci
            </Button>
          )}
        </div>
      </header>
      <main id="main-content" className="mx-auto max-w-6xl px-4 py-8">
        {children}
      </main>
    </div>
  )
}
