'use client'

import { useId, useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useKeyboardTrap } from '@/hooks/useKeyboardTrap'
import { backdropVariants, panelSlideVariants } from '@/lib/motion'

interface SidePanelProps {
  open: boolean
  onClose: () => void
  title: string
  /** One line under the title. */
  description?: string
  /** Actions pinned to the bottom edge. */
  footer?: React.ReactNode
  children: React.ReactNode
}

/**
 * The one overlay of the app: a panel that slides in from the right.
 * Closes on Escape and on a click outside; keeps keyboard focus inside.
 */
export function SidePanel({ open, onClose, title, description, footer, children }: SidePanelProps) {
  const titleId = useId()
  const ref = useRef<HTMLDivElement>(null)
  useKeyboardTrap(open, ref, onClose)

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 z-40 bg-foreground/30"
            variants={backdropVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={onClose}
          />
          <motion.div
            ref={ref}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col bg-card pb-[env(safe-area-inset-bottom)] pt-[env(safe-area-inset-top)] text-card-foreground shadow-2xl"
            variants={panelSlideVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            <header className="flex items-start justify-between gap-4 px-6 pb-2 pt-6">
              <div className="min-w-0">
                <h2 id={titleId} className="font-display text-3xl leading-tight">
                  {title}
                </h2>
                {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
              </div>
              <Button variant="ghost" size="icon" aria-label="Chiudi" onClick={onClose} className="-mr-2 shrink-0">
                <X className="h-5 w-5" />
              </Button>
            </header>
            <div className="flex-1 overflow-y-auto px-6 py-4">{children}</div>
            {footer && <footer className="flex flex-wrap gap-2 border-t px-6 py-4">{footer}</footer>}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
