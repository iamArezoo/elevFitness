import { LayoutGroup, motion } from 'framer-motion'
import {
  CalendarRange,
  Dumbbell,
  Home,
  Salad,
  TrendingUp,
} from 'lucide-react'

import { SPRING_SNAPPY } from '@/lib/animations'
import type { NavTab } from '@/store/useAppStore'
import { cn } from '@/lib/utils'

const NAV: {
  key: NavTab
  label: string
  icon: typeof Home
}[] = [
  { key: 'today', label: 'Today', icon: Home },
  { key: 'schedule', label: 'Schedule', icon: CalendarRange },
  { key: 'train', label: 'Train', icon: Dumbbell },
  { key: 'nutrition', label: 'Fuel', icon: Salad },
  { key: 'progress', label: 'Progress', icon: TrendingUp },
]

export function BottomNav({
  active,
  onChange,
}: {
  active: NavTab
  onChange: (t: NavTab) => void
}) {
  return (
    <LayoutGroup id="elevate-tabbar">
      <nav className="fixed inset-x-0 bottom-0 z-40 px-6 pb-safe">
        <div className="mx-auto mb-3 flex max-w-[390px] items-center gap-2 rounded-[22px] bg-card px-4 py-2 shadow-[var(--shadow-lg)]">
          {NAV.map((item) => {
            const selected = active === item.key
            const Icon = item.icon
            return (
              <button
                type="button"
                key={item.key}
                onClick={() => onChange(item.key)}
                className="relative flex flex-1 flex-col items-center gap-0.5 pb-2 pt-1"
              >
                {selected ? (
                  <motion.span
                    layoutId="tab-indicator"
                    className="absolute inset-x-1 top-[-4px] h-11 rounded-[16px] bg-secondary"
                    transition={SPRING_SNAPPY}
                    style={{ opacity: 0.9 }}
                  />
                ) : null}

                <motion.span
                  className={cn(
                    'relative flex flex-col items-center gap-[2px] text-muted-foreground',
                    selected && 'text-primary',
                  )}
                  animate={{
                    scale: selected ? [1, 1.08, 1] : [1.05, 1],
                  }}
                  transition={SPRING_SNAPPY}
                  style={{ transition: undefined }}
                >
                  <Icon size={20} aria-hidden strokeWidth={2} />
                  <span className="text-[11px] font-medium tracking-[0.01em]">
                    {item.label}
                  </span>
                </motion.span>
              </button>
            )
          })}
        </div>
      </nav>
      <style>{`
        .pb-safe { padding-bottom: max(env(safe-area-inset-bottom, 12px), 12px); }
      `}</style>
    </LayoutGroup>
  )
}
