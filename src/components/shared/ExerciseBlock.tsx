import { animate, motion, useInView } from 'framer-motion'
import { Check } from 'lucide-react'
import type { PlannedExercise } from '@/data/plan'
import type { PlannedSessionTemplate } from '@/data/plan'
import { bounceComplete, rippleShadow } from '@/lib/animations'
import { cn } from '@/lib/utils'
import { useEffect, useRef, useState } from 'react'

export function ExerciseRow({
  sessionId,
  ex,
  done,
  onToggle,
}: {
  iso?: string
  sessionId: string
  ex: PlannedExercise
  done: boolean
  onToggle: () => void
}) {
  const shadowColor = done ? 'var(--chart-3)' : 'var(--primary)'
  return (
    <motion.button
      type="button"
      layout
      onClick={onToggle}
      className={cn(
        'relative flex w-full items-start gap-3 rounded-[16px] bg-secondary px-3 py-3 text-left shadow-[var(--shadow-sm)]',
        done && 'opacity-70',
      )}
      whileTap={{
        scale: [1, 1.06, 1],
        transition: bounceComplete,
        boxShadow: rippleShadow(true, shadowColor),
      }}
    >
      <motion.span layout className="mt-1 flex-shrink-0">
        {done ? (
          <motion.span
            initial={{ scale: 0.65, rotate: -12 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={bounceComplete}
            className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground"
          >
            <Check size={14} aria-hidden strokeWidth={2.75} />
          </motion.span>
        ) : (
          <span className="flex h-6 w-6 items-center justify-center rounded-full border border-border" />
        )}
      </motion.span>
      <div className={cn(done && 'opacity-85')}>
        <p
          className={cn(
            'font-semibold tracking-tight',
            done && 'font-medium line-through',
          )}
        >
          {ex.name}
        </p>
        <p className="text-[12px] text-muted-foreground">
          {ex.sets} sets · {ex.reps}
          {typeof ex.restSec === 'number' ? ` · rest ${ex.restSec}s` : ''}
        </p>
        {ex.note ? (
          <p className="mt-1 text-[12px] text-muted-foreground">{ex.note}</p>
        ) : null}
      </div>
      <span className="sr-only">{sessionId}</span>
    </motion.button>
  )
}

export function SessionMobileBlock({
  title,
  session,
  completed,
  toggleExercise,
}: {
  title: string
  session: PlannedSessionTemplate | undefined
  completed: string[]
  toggleExercise: (id: string) => void
}) {
  const [open, setOpen] = useState(true)

  return (
    <motion.div layout className="flex flex-col gap-3 rounded-[18px] bg-secondary/85 p-[14px]">
      <button
        type="button"
        className="flex w-full flex-col gap-1 text-left"
        onClick={() => setOpen((o) => !o)}
      >
        <span className="flex items-start justify-between gap-2">
          <span className="text-[12px] font-medium uppercase tracking-[0.08em] text-muted-foreground">
            {title}
          </span>
          <motion.span
            animate={{ rotate: open ? 180 : 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            className="text-lg text-muted-foreground"
          >
            ▼
          </motion.span>
        </span>
        <span className="text-[22px] font-semibold tracking-tight text-foreground">
          {session?.label ?? 'Off feet'}
        </span>
      </button>
      {open ? (
        <motion.div
          layout
          className="flex flex-col gap-[10px]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          {(session?.exercises ?? []).map((ex) => (
            <ExerciseRow
              key={ex.id}
              sessionId={session?.id ?? 'session'}
              ex={ex}
              done={completed.includes(ex.id)}
              onToggle={() => toggleExercise(ex.id)}
            />
          ))}
        </motion.div>
      ) : null}
    </motion.div>
  )
}

export function AnimatedNumber({
  value,
  formatter = (v: number) => String(Math.round(v)),
}: {
  value: number
  formatter?: (v: number) => string
}) {
  const ref = useRef<HTMLSpanElement | null>(null)
  const inView = useInView(ref, { once: false, margin: '-10%' })
  const [display, setDisplay] = useState(0)

  useEffect(() => {
    if (!inView) return
    const controls = animate(0, value, {
      duration: 1,
      ease: [0.22, 1, 0.36, 1],
      onUpdate(v) {
        setDisplay(v)
      },
    })
    return () => controls.stop()
  }, [inView, value])

  return (
    <span ref={ref} className="tabular-nums tracking-tight">
      {formatter(display)}
    </span>
  )
}
