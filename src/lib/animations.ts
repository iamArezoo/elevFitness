import type { Transition, Variants } from 'framer-motion'

export const SPRING_SOFT: Transition = {
  type: 'spring',
  stiffness: 300,
  damping: 30,
}

export const SPRING_SNAPPY: Transition = {
  type: 'spring',
  stiffness: 400,
  damping: 40,
}

export const BAR_SPRING = {
  type: 'spring' as const,
  stiffness: 320,
  damping: 26,
}

export const OVERSHOOT_EASE = [0.34, 1.56, 0.64, 1] as const

export const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.07, delayChildren: 0.04 },
  },
}

export const staggerItem: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: SPRING_SOFT },
}

export const pageVariants: Variants = {
  initial: { opacity: 0, y: 20 },
  animate: {
    opacity: 1,
    y: 0,
    transition: SPRING_SOFT,
  },
  exit: { opacity: 0, y: 12, transition: { duration: 0.22 } },
}

export const bounceComplete: Transition = {
  type: 'spring',
  stiffness: 520,
  damping: 18,
}

export const rippleShadow = (
  pressed: boolean,
  colorVar: string = 'var(--ring)',
) =>
  pressed
    ? `0 0 0 6px color-mix(in oklab, ${colorVar} 22%, transparent)`
    : '0 0 0 0px transparent'
