'use client'

import { useState, useCallback } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { MapPin, ChevronRight } from 'lucide-react'
import { useVenue, useRecentVenues } from '@/hooks/useVenue'
import { VenueSelector } from '@/components/chat'
import { cn } from '@/lib/utils'

export default function HomePage() {
  const router = useRouter()
  const { loadVenue } = useVenue()
  const { recentVenues } = useRecentVenues()

  // UI state
  const [showVenueSelector, setShowVenueSelector] = useState(false)

  // Handle venue selection - load venue to session then navigate
  const handleVenueSelect = useCallback(async (slug: string) => {
    setShowVenueSelector(false)
    // Load venue into session
    await loadVenue(slug)
    // Navigate to chat
    router.push('/chat')
  }, [loadVenue, router])

  return (
    <div className="fixed-safe overflow-hidden">
      {/* Main content */}
      <main id="main-content" className="pl-0 sm:pl-20 h-full flex flex-col">
        <div className="flex-1 flex flex-col items-center justify-center p-4 sm:p-8 overflow-hidden">
          {/* Logo and Tagline */}
          <motion.div
            className="flex items-center justify-center mb-2"
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{
              opacity: 1,
              y: 0,
              scale: [1, 1.02, 1],
              rotate: [0, -0.5, 0.5, 0],
              filter: [
                'drop-shadow(0 0 8px rgba(143, 36, 54, 0.3))',
                'drop-shadow(0 0 16px rgba(143, 36, 54, 0.5))',
                'drop-shadow(0 0 8px rgba(143, 36, 54, 0.3))'
              ]
            }}
            transition={{
              opacity: { duration: 0.3 },
              y: { duration: 0.3 },
              scale: {
                duration: 3,
                repeat: Infinity,
                ease: 'easeInOut'
              },
              rotate: {
                duration: 4,
                repeat: Infinity,
                ease: 'easeInOut'
              },
              filter: {
                duration: 3,
                repeat: Infinity,
                ease: 'easeInOut'
              }
            }}
          >
            <Image
              src="/wyn-logo.png"
              alt="WYN - Il tuo sommelier AI"
              width={400}
              height={160}
              className="h-40 sm:h-48 w-auto"
              priority
            />
          </motion.div>
          <motion.div
            className="text-center mb-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3, delay: 0.1 }}
          >
            <p className="text-2xl sm:text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-wine to-wine-dark">
              Drink Smart.
            </p>
            <p className="text-lg sm:text-xl text-foreground mt-1">
              Il vino giusto, al momento giusto.
            </p>
          </motion.div>

          {/* PRIMARY CTA - Venue selection */}
          <motion.div
            className="w-full max-w-md mb-8"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.15 }}
          >
            <motion.button
              onClick={() => setShowVenueSelector(true)}
              className={cn(
                'w-full flex items-center justify-center gap-3 px-6 py-4',
                'text-base font-medium rounded-xl',
                'bg-wine text-white',
                'shadow-[0_4px_20px_rgba(143,36,54,0.4)]',
                'hover:bg-wine-dark hover:shadow-[0_4px_24px_rgba(143,36,54,0.5)]',
                'transition-all duration-200',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wine focus-visible:ring-offset-2 focus-visible:ring-offset-background'
              )}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <MapPin className="h-5 w-5" />
              Sei in un ristorante? Inizia qui
              <ChevronRight className="h-5 w-5" />
            </motion.button>
            <p className="text-xs text-muted-foreground text-center mt-3">
              Accedi alla carta dei vini del locale
            </p>
          </motion.div>

        </div>
      </main>

      {/* Venue Selector Modal */}
      <VenueSelector
        isOpen={showVenueSelector}
        onClose={() => setShowVenueSelector(false)}
        onSelect={handleVenueSelect}
        recentVenues={recentVenues}
      />
    </div>
  )
}
