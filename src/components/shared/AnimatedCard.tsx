import type { ReactNode } from 'react'
import { motion } from 'framer-motion'

import { staggerItem } from '@/lib/animations'
import { cn } from '@/lib/utils'

export function AnimatedCard({
  className,
  children,
}: {
  className?: string
  children: ReactNode
}) {
  return (
    <motion.article
      variants={staggerItem}
      layout
      whileTap={{ scale: 0.985 }}
      className={cn(
        'rounded-[18px] bg-card text-card-foreground shadow-[var(--shadow-md)]',
        className,
      )}
    >
      {children}
    </motion.article>
  )
}
