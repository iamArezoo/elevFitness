import { motion } from 'framer-motion'

import { BAR_SPRING } from '@/lib/animations'

export function MotionBar({
  value,
  className,
  fillClassName = 'bg-primary',
}: {
  value: number /** 0–1 */
  className?: string
  fillClassName?: string
}) {
  return (
    <div className={`h-2 w-full rounded-full bg-muted ${className ?? ''}`}>
      <motion.div
        className={`h-2 rounded-full origin-left ${fillClassName}`}
        initial={{ scaleX: 0 }}
        animate={{ scaleX: Math.min(1, Math.max(0, value)) }}
        transition={BAR_SPRING}
        style={{ transformOrigin: '0% 50%' }}
      />
    </div>
  )
}
