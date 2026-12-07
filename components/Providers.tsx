'use client'

import { ErrorBoundary } from '@/components/ErrorBoundary'
import { PageTurn } from '@/components/ui/PageTurn'

interface ProvidersProps {
  children: React.ReactNode
}

/** Client-side wrappers shared by every page. */
export function Providers({ children }: ProvidersProps) {
  return (
    <ErrorBoundary>
      <PageTurn>{children}</PageTurn>
    </ErrorBoundary>
  )
}
