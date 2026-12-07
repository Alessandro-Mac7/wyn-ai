'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { WynRing } from '@/components/brand'
import { typingContainerVariants } from '@/lib/motion'

interface TypingIndicatorProps {
  visible: boolean
}

export function TypingIndicator({ visible }: TypingIndicatorProps) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="flex justify-start"
          variants={typingContainerVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
        >
          <div className="glass-card rounded-2xl px-4 py-3">
            <div className="flex items-center" role="status">
              <WynRing state="thinking" size={22} />
              <span className="sr-only">Il sommelier sta scegliendo...</span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
