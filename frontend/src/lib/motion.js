// Shared motion values for Framer Motion (motion/react). Match the CSS tokens in styles/motion.css.

export const ease = {
  out: [0.2, 0.8, 0.2, 1],
  inOut: [0.65, 0, 0.35, 1],
}

export const spring = {
  /** nav pill, progress segments */
  snappy: { type: 'spring', stiffness: 380, damping: 28 },
  /** sun, odometer digits, card enter */
  soft: { type: 'spring', stiffness: 260, damping: 20 },
}

export const dur = { press: 0.12, fade: 0.2, check: 0.24, pulse: 0.28, swap: 0.36, move: 0.3 }

export const STAGGER = { reorder: 0, weekCell: 0.02, word: 0.04 }

/** True when the OS asks for reduced motion (for JS-timed sequences that CSS can't shorten). */
export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
