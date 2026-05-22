import { motion } from 'framer-motion'
import { useMemo } from 'react'

import { OVERSHOOT_EASE } from '@/lib/animations'

export function ProgressRing({
  value,
  size = 120,
  stroke = 10,
  strokeToken = 'var(--primary)',
  className,
}: {
  /** 0–1 */
  value: number
  size?: number
  stroke?: number
  strokeToken?: string
  className?: string
}) {
  const clamped = Math.min(1, Math.max(0, value))
  const radius = size / 2 - stroke
  const circumference = useMemo(() => 2 * Math.PI * radius, [radius])

  const targetOffset = circumference * (1 - clamped)

  return (
    <svg
      width={size}
      height={size}
      className={className}
      aria-hidden
      style={{ transform: 'rotate(-90deg)' }}
    >
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="var(--muted)"
        strokeWidth={stroke}
        opacity={0.35}
      />
      <motion.circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke={strokeToken}
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeDasharray={`${circumference} ${circumference}`}
        initial={{ strokeDashoffset: circumference }}
        animate={{ strokeDashoffset: targetOffset }}
        transition={{ duration: 0.95, ease: [...OVERSHOOT_EASE] }}
      />
    </svg>
  )
}
