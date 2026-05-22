import { motion } from 'framer-motion'
import { useEffect, useMemo } from 'react'

import { AnimatedNumber } from '@/components/shared/ExerciseBlock'
import { AnimatedCard } from '@/components/shared/AnimatedCard'
import { MotionBar } from '@/components/shared/MotionBar'
import { Screen } from '@/components/layout/Shell'
import { Textarea } from '@/components/ui/textarea'
import {
  MILESTONE_WEEKS,
  PROGRAM_DAYS,
  RUNNING_TARGETS,
  TOTAL_WEEKS,
  isoFromProgramDay,
  programDayIndexFromDate,
} from '@/data/plan'
import {
  BAR_SPRING,
  bounceComplete,
  staggerContainer,
  staggerItem,
} from '@/lib/animations'
import {
  estimatedRunKm,
  useAppStore,
  weekStartIso,
} from '@/store/useAppStore'

const PLAN_DAYS = TOTAL_WEEKS * 7

export default function ProgressScreen() {
  const selectedIso = useAppStore((s) => s.selectedDate)
  const stamps = useAppStore((s) => s.dayStamps)
  const toggleDayStamp = useAppStore((s) => s.toggleDayStamp)
  const completions = useAppStore((s) => s.completedExercises)
  const weeklyNotes = useAppStore((s) => s.weeklyNotes)
  const setWeeklyNote = useAppStore((s) => s.setWeeklyNote)
  const milestonesSeen = useAppStore((s) => s.milestonesSeen)
  const markMilestoneSeen = useAppStore((s) => s.markMilestoneSeen)

  const dayIndex = Math.min(
    programDayIndexFromDate(selectedIso),
    PROGRAM_DAYS.length - 1,
  )
  const currentWeek = PROGRAM_DAYS[Math.max(0, dayIndex)].weekIndex

  const monIso = weekStartIso(0)
  const weeklyNoteText = weeklyNotes[monIso] ?? ''

  const totalWorkouts = useMemo(
    () =>
      Object.values(completions).reduce((sum, list) => sum + list.length, 0),
    [completions],
  )

  const streakCurrent = useMemo(
    () => useAppStore.getState().currentStreak(),
    [stamps, selectedIso],
  )

  const streakLongest = useMemo(
    () => useAppStore.getState().longestStreak(),
    [stamps],
  )

  const runKm = estimatedRunKm(Math.max(8, Math.round(totalWorkouts / 3)))
  const journey = PLAN_DAYS > 1 ? dayIndex / (PLAN_DAYS - 1) : 0

  const upcoming =
    RUNNING_TARGETS.find((g) => g.week >= currentWeek) ??
    RUNNING_TARGETS[RUNNING_TARGETS.length - 1]!

  useEffect(() => {
    for (const marker of MILESTONE_WEEKS) {
      const key = `milestone-${marker.week}`
      const seen = useAppStore.getState().milestonesSeen[key]
      if (currentWeek >= marker.week && seen !== true) {
        markMilestoneSeen(key)
      }
    }
  }, [currentWeek, markMilestoneSeen])

  const tiles = [
    {
      label: 'Workouts logged',
      value: totalWorkouts,
      fmt: (v: number) => String(Math.round(v)),
    },
    {
      label: 'Run estimate',
      value: runKm,
      fmt: (v: number) => `${v.toFixed(1)} km`,
    },
    {
      label: 'Current streak',
      value: streakCurrent,
      fmt: (v: number) => String(Math.round(v)),
    },
    {
      label: 'Longest streak',
      value: streakLongest,
      fmt: (v: number) => String(Math.round(v)),
    },
  ] as const

  const grid = PROGRAM_DAYS.slice(
    0,
    Math.min(PLAN_DAYS, PROGRAM_DAYS.length, 84),
  )

  return (
    <Screen
      header={
        <motion.header
          variants={staggerItem}
          initial="hidden"
          animate="show"
          className="flex flex-col gap-7 pb-9"
        >
          <div>
            <p className="text-[12px] font-semibold uppercase tracking-[0.24em] text-muted-foreground">
              Progress
            </p>
            <h1 className="text-[32px] font-bold tracking-tight text-foreground">
              Transformation arc
            </h1>
          </div>
          <div className="rounded-[18px] bg-muted p-[18px] shadow-[var(--shadow-sm)]">
            <p className="text-[13px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              24-week journey
            </p>
            <MotionBar value={journey} />
            <div className="mt-4 flex justify-between text-[11px] text-muted-foreground">
              <span>Week 1</span>
              <span>W8</span>
              <span>W16</span>
              <span>Week {TOTAL_WEEKS}</span>
            </div>
          </div>
        </motion.header>
      }
    >
      <motion.section
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="flex flex-col gap-7"
      >
        <motion.div variants={staggerItem} className="grid grid-cols-2 gap-3">
          {tiles.map((t) => (
            <AnimatedCard key={t.label} className="p-[17px]">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                {t.label}
              </p>
              <p className="mt-4 text-[30px] font-semibold tracking-tight text-card-foreground">
                <AnimatedNumber value={t.value} formatter={t.fmt} />
              </p>
            </AnimatedCard>
          ))}
        </motion.div>

        <motion.div
          variants={staggerItem}
          className="rounded-[20px] bg-muted p-[18px] shadow-[var(--shadow-sm)]"
        >
          <p className="text-[13px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            Running plan
          </p>
          <p className="mt-3 text-[24px] font-semibold text-card-foreground">
            Week {currentWeek} focus
          </p>
          <p className="mt-2 text-[15px] text-muted-foreground">
            {upcoming.detail}
          </p>
        </motion.div>

        <motion.div variants={staggerItem}>
          <p className="text-[13px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            12-week heatmap
          </p>
          <div className="mt-4 grid grid-cols-7 gap-2">
            {grid.map((day) => {
              const iso = isoFromProgramDay(day.programDayIndex)
              const filled = !!stamps[iso]
              return (
                <motion.button
                  type="button"
                  key={iso}
                  layout
                  whileTap={{ scale: [1, 1.12, 1], transition: bounceComplete }}
                  className={`aspect-square rounded-[10px] ${filled ? 'bg-primary' : 'bg-muted'}`}
                  aria-pressed={filled}
                  onClick={() => {
                    navigator.vibrate?.(10)
                    toggleDayStamp(iso)
                  }}
                />
              )
            })}
          </div>
        </motion.div>

        <motion.div variants={staggerItem} className="flex flex-col gap-3">
          <p className="text-[13px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            Milestones
          </p>
          {MILESTONE_WEEKS.map((marker) => {
            const unlocked = currentWeek >= marker.week
            const seen =
              milestonesSeen[`milestone-${marker.week}`] === true && unlocked

            return (
              <motion.article
                key={marker.week}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={BAR_SPRING}
                className={`rounded-[18px] p-[16px] ${unlocked ? 'bg-secondary/80' : 'bg-muted'}`}
              >
                <p className="text-[12px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                  Week {marker.week}
                </p>
                <p className="text-[20px] font-semibold text-card-foreground">
                  {marker.title}
                </p>
                {seen ? (
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="mt-2 text-[13px] text-muted-foreground"
                  >
                    Unlocked — savor the softness of showing up again.
                  </motion.p>
                ) : null}
              </motion.article>
            )
          })}
        </motion.div>

        <motion.div
          variants={staggerItem}
          className="rounded-[20px] bg-muted p-[18px] shadow-[var(--shadow-sm)]"
        >
          <p className="text-[13px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            Weekly reflection
          </p>
          <Textarea
            className="mt-4 min-h-[140px] rounded-[16px]"
            placeholder="What felt sparkly? What deserves gentleness?"
            value={weeklyNoteText}
            onChange={(e) => setWeeklyNote(monIso, e.target.value)}
          />
        </motion.div>
      </motion.section>
    </Screen>
  )
}
