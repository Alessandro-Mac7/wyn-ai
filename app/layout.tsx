import type { Metadata, Viewport } from 'next'
import { Instrument_Sans, Instrument_Serif } from 'next/font/google'
import { MainLayout } from '@/components/layout'
import { Providers } from '@/components/Providers'
import { ServiceWorkerRegistration } from '@/components/pwa'
import { ConsentBanner } from '@/components/gdpr/ConsentBanner'
import './globals.css'
import './brand.css'

const sans = Instrument_Sans({ subsets: ['latin'], variable: '--font-sans' })
const display = Instrument_Serif({ subsets: ['latin'], weight: '400', style: ['normal', 'italic'], variable: '--font-display' })

// The page draws edge to edge (`viewportFit: 'cover'`) and keeps its content
// inside the safe areas in globals.css. Recent Safari colours its top and
// bottom bars from the page background, so that background is always solid.
export const viewport: Viewport = {
  themeColor: '#190B12',
  viewportFit: 'cover',
  maximumScale: 1,
  minimumScale: 1,
  userScalable: false, // Disable pinch zoom for native app feel
}

export const metadata: Metadata = {
  title: 'WYN - AI Sommelier',
  description: 'Il tuo sommelier AI personale',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'WYN',
  },
  icons: {
    icon: [{ url: '/brand/favicon.svg', type: 'image/svg+xml' }, { url: '/favicon.ico' }],
    apple: '/apple-touch-icon.png',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="it">
      <body className={`${sans.variable} ${display.variable} font-sans`}>
        {/* Skip to main content link for accessibility */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-wine focus:text-white focus:rounded-md focus:outline-none"
        >
          Vai al contenuto principale
        </a>
        {/* Service Worker Registration for PWA */}
        <ServiceWorkerRegistration />
        <Providers>
          <MainLayout>{children}</MainLayout>
          <ConsentBanner />
        </Providers>
      </body>
    </html>
  )
}
