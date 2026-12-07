// lib/motion.ts
// Framer Motion animation variants for WYN chat UI

import { Variants, Transition } from 'framer-motion'

export const easeOutTransition: Transition = {
  duration: 0.2,
  ease: [0, 0, 0.2, 1],
}

// Message animations
export const messageVariants: Variants = {
  hidden: (isUser: boolean) => ({
    opacity: 0,
    x: isUser ? 12 : -12,
  }),
  visible: {
    opacity: 1,
    x: 0,
    transition: easeOutTransition,
  },
}

// Typing indicator
export const typingContainerVariants: Variants = {
  hidden: { opacity: 0, scale: 0.8 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.15 },
  },
  exit: {
    opacity: 0,
    scale: 0.8,
    transition: { duration: 0.1 },
  },
}

// Quick suggestion pills
export const suggestionContainerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
    },
  },
}

export const suggestionItemVariants: Variants = {
  hidden: { opacity: 0, y: 8 },
  visible: {
    opacity: 1,
    y: 0,
    transition: easeOutTransition,
  },
}

// Input states
export const inputVariants: Variants = {
  idle: {
    boxShadow: '0 0 0 0 rgba(139, 41, 66, 0)',
  },
  focused: {
    boxShadow: '0 0 0 2px rgba(139, 41, 66, 0.5)',
    transition: { duration: 0.15 },
  },
  error: {
    x: [0, -4, 4, -4, 4, 0],
    transition: { duration: 0.3 },
  },
}

// Modal/overlay animations
export const overlayVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.2 },
  },
  exit: {
    opacity: 0,
    transition: { duration: 0.15 },
  },
}

export const modalVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 20,
    scale: 0.98,
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.25,
      ease: [0, 0, 0.2, 1],
    },
  },
  exit: {
    opacity: 0,
    y: 10,
    transition: {
      duration: 0.15,
      ease: [0.4, 0, 1, 1],
    },
  },
}

// Panel slide-in from right (standard for all slide-in panels)
export const panelSlideVariants: Variants = {
  hidden: {
    x: '100%',
  },
  visible: {
    x: 0,
    transition: {
      type: 'spring',
      stiffness: 300,
      damping: 30,
    },
  },
  exit: {
    x: '100%',
    transition: {
      type: 'spring',
      stiffness: 300,
      damping: 30,
    },
  },
}

// Backdrop overlay (standard for all panel/modal overlays)
export const backdropVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.2 },
  },
  exit: {
    opacity: 0,
    transition: { duration: 0.15 },
  },
}

// Tab content switch (fade + slide)
export const tabContentVariants: Variants = {
  enter: (direction: number) => ({
    x: direction > 0 ? 20 : -20,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
    transition: { duration: 0.2, ease: [0, 0, 0.2, 1] },
  },
  exit: (direction: number) => ({
    x: direction > 0 ? -20 : 20,
    opacity: 0,
    transition: { duration: 0.15 },
  }),
}

// Legal/content page stagger (used by privacy, terms, cookie-policy)
export const legalContainerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.1,
    },
  },
}

export const legalItemVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] },
  },
}

// List stagger
export const listContainerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
      delayChildren: 0.1,
    },
  },
}

export const listItemVariants: Variants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: easeOutTransition,
  },
}

// Home page: content that waits for the logo's opening sequence.
// `custom` is the delay in seconds.
export const homeRevealVariants: Variants = {
  hidden: { opacity: 0, y: 10 },
  visible: (delay: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, delay, ease: [0, 0, 0.2, 1] },
  }),
}

// Table flow: big words that arrive one after the other, and leave together.
export const wordListVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.06 } },
  exit: { opacity: 0, transition: { duration: 0.15 } },
}

export const wordVariants: Variants = {
  hidden: { opacity: 0, x: -14 },
  visible: { opacity: 1, x: 0, transition: easeOutTransition },
}

// Table flow: one screen gives way to the next.
export const screenVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.35 } },
  exit: { opacity: 0, transition: { duration: 0.2 } },
}

// Table flow: the labels rise from the list like cards put on the table.
export const labelStackVariants: Variants = {
  hidden: { opacity: 0, y: 60, rotate: -3 },
  visible: { opacity: 1, y: 0, rotate: 0, transition: { type: 'spring', stiffness: 260, damping: 26 } },
  exit: { opacity: 0, y: 60, transition: { duration: 0.2 } },
}
