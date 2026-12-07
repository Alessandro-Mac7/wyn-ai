import type { Viewport } from 'next'
import { BRAND } from '@/lib/brand/geometry'

export const viewport: Viewport = { themeColor: BRAND.carta }

/** The restaurateur's side uses the light theme. */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className="theme-light min-h-screen">{children}</div>
}
