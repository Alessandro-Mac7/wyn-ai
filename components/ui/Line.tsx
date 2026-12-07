'use client'

import type { ReactNode } from 'react'
import { motion } from 'framer-motion'
import { wordVariants } from '@/lib/motion'

/** A line that arrives with the others of its screen; the parent uses `wordListVariants`. */
export function Line({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <motion.div variants={wordVariants} className={className}>
      {children}
    </motion.div>
  )
}
