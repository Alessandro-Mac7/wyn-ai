'use client'

import { ErrorBoundary } from '@/components/ErrorBoundary'

interface ProvidersProps {
  children: React.ReactNode
}

/** Client-side wrappers shared by every page. */
export function Providers({ children }: ProvidersProps) {
  return <ErrorBoundary>{children}</ErrorBoundary>
}
