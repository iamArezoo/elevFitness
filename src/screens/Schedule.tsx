import { motion } from 'framer-motion'

import { AnimatedCard } from '@/components/shared/AnimatedCard'
import { Screen } from '@/components/layout/Shell'
import {
  PROGRAM_DAYS,
  applyPeriodMode,
  isoFromProgramDay,
} from '@/data/plan'
import type { PlannedSessionTemplate } from '@/data/plan'
import type { SessionKind } from '@/data/plan'
import {
  staggerContainer,
  staggerItem,
  bounceComplete,
  BAR_SPRING,
} from '@/lib/animations'
import { isoDateLocal, startOfMonday } from '@/lib/utils'
import { useAppStore } from '@/store/useAppStore'

function sessionColour(kind?: SessionKind) {
  if (!kind) return 'bg-muted text-muted-foreground'
  if (kind === 'cardio') return 'bg-session-cardio/25 text-foreground'
  if (kind === 'weights') return 'bg-session-weights/25 text-foreground'
  if (kind === 'swim' || kind === 'rope') return 'bg-session-aqua/25 text-foreground'
  if (kind === 'corrective') return 'bg-session-corrective/25 text-foreground'
  return 'bg-session-rest/15 text-muted-foreground'
}

function SessionPill({
  label,
  kind,
  phase,
}: {
  label: string
  kind?: SessionKind
  phase: number
}) {
  return (
    <motion.div
      layout
      className={`flex flex-wrap items-center justify-between gap-[10px] rounded-[17px] px-[15px] py-[12px] ${sessionColour(kind)}`}
    >
      <p className="text-[13px] font-semibold tracking-[0.01em]">{label}</p>
      <motion.span layout className="rounded-full bg-card px-[12px] py-[7px] text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
        Phase {phase}
      </motion.span>
    </motion.div>
  )
}

function DayCardSwipe({
  dayIndex,
}: {
  dayIndex: number
}) {
  const periodMode = useAppStore((s) => s.periodMode)
  const selectedIso = useAppStore((s) => s.selectedDate)
  const setSelectedIso = useAppStore((s) => s.setSelectedDate)

  const plan = PROGRAM_DAYS[Math.min(dayIndex, PROGRAM_DAYS.length - 1)]

  const resolved = periodMode ? applyPeriodMode(plan) : plan

  /** align date string from program timeline */
  const iso = isoFromProgramDay(dayIndex)
  const isSelected = iso === selectedIso

  const morning = resolved.morning as PlannedSessionTemplate | undefined
  const evening = resolved.evening as PlannedSessionTemplate | undefined

  return (
    <motion.div drag="x" dragConstraints={{ left: -16, right: 16 }} dragElastic={0.2}>
      <AnimatedCard className="overflow-hidden p-[17px]" key={iso}>
        <button
          type="button"
          className={`flex w-full flex-col gap-4 text-left ${isSelected ? 'opacity-100' : 'opacity-85'}`}
          onClick={() => {
            navigator.vibrate?.(12)
            setSelectedIso(iso)
          }}
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[12px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
                {new Date(iso + 'T12:00:00').toLocaleDateString(undefined, {
                  weekday: 'long',
                })}
              </p>
              <p className="text-[24px] font-semibold tracking-tight text-foreground">
                Week {plan.weekIndex} · Day {plan.dayOfWeek}
              </p>
            </div>
            <motion.span layout className="rounded-full bg-secondary px-[16px] py-[8px] text-[12px] font-semibold text-secondary-foreground shadow-[var(--shadow-xs)]">
              {isSelected ? 'Focused' : 'Tap'}
            </motion.span>
          </div>

          <motion.div layout className="flex flex-col gap-[11px]">
            {morning ? (
              <SessionPill label={`AM · ${morning.label}`} kind={morning.kind} phase={plan.weekIndex <= 8 ? 1 : plan.weekIndex <= 16 ? 2 : 3} />
            ) : null}
            {evening ? (
              <SessionPill label={`PM · ${evening.label}`} kind={evening.kind} phase={plan.weekIndex <= 8 ? 1 : plan.weekIndex <= 16 ? 2 : 3} />
            ) : null}
          </motion.div>
        </button>
      </AnimatedCard>
    </motion.div>
  )
}

export default function Schedule() {
  const selectedIso = useAppStore((s) => s.selectedDate)
  const setSelectedIso = useAppStore((s) => s.setSelectedDate)

  const cursor = new Date(selectedIso + 'T12:00:00')
  const weekStart = startOfMonday(cursor)

  const weekLabels = Array.from({ length: 7 }).map((_, off) => {
    const d = new Date(weekStart)
    d.setDate(d.getDate() + off)
    return d
  })

  const programOffset = weekLabels.map((d) => {
    const iso = isoDateLocal(d)
    const idx = PROGRAM_DAYS.findIndex(
      (pd) => isoFromProgramDay(pd.programDayIndex) === iso,
    )
    return idx === -1 ? null : idx
  })

  return (
    <Screen
      header={(
        <motion.header variants={staggerItem} initial="hidden" animate="show" className="flex flex-col gap-6">
          <div>
            <p className="text-[12px] font-medium uppercase tracking-[0.24em] text-muted-foreground">Calendar</p>
            <h1 className="text-[30px] font-bold tracking-tight text-foreground">Schedule</h1>
          </div>

          <motion.div layout className="-mx-2 flex gap-[10px] overflow-x-auto pb-3">
            {weekLabels.map((d) => {
              const iso = isoDateLocal(d)
              const active = iso === selectedIso
              return (
                <motion.button
                  key={iso}
                  type="button"
                  layout
                  onClick={() => {
                    navigator.vibrate?.(10)
                    setSelectedIso(iso)
                  }}
                  className={`relative flex min-w-[78px] flex-col items-center gap-[6px] rounded-[16px] px-[12px] py-[12px] ${active ? 'bg-primary/18 text-foreground' : 'bg-muted text-muted-foreground'}`}
                  whileTap={{ scale: [1, 1.08, 1], transition: bounceComplete }}
                >
                  {active ? (
                    <motion.span layoutId="schedule-week-pill" className="absolute inset-0 rounded-[16px] ring-2 ring-primary/40" transition={BAR_SPRING} />
                  ) : null}
                  <span className="relative text-[12px] font-semibold uppercase tracking-[0.18em]">
                    {d.toLocaleDateString(undefined, { weekday: 'short' })}
                  </span>
                  <span className="relative text-[20px] font-semibold tracking-tight">
                    {d.getDate()}
                  </span>
                </motion.button>
              )
            })}
          </motion.div>
        </motion.header>
      )}
    >
      <motion.div variants={staggerContainer} initial="hidden" animate="show" className="flex flex-col gap-[18px]">
        {programOffset.map((idx, i) =>
          idx === null ? null : (
            <motion.div key={weekLabels[i]?.toISOString()} variants={staggerItem}>
              <DayCardSwipe dayIndex={idx} />
            </motion.div>
          ),
        )}
      </motion.div>
    </Screen>
  )
}
