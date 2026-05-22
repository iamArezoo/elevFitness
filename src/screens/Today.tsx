import {
  animate,
  motion,
  useMotionTemplate,
  useMotionValue,
  useTransform,
} from 'framer-motion'
import { Droplets, Flame, Sparkles } from 'lucide-react'
import { SUPPLEMENTS, applyPeriodMode } from '@/data/plan'
import type { PlannedSessionTemplate } from '@/data/plan'
import type { SupplementDef } from '@/data/plan'
import {
  bounceComplete,
  staggerContainer,
  staggerItem,
  BAR_SPRING,
  SPRING_SNAPPY,
} from '@/lib/animations'
import {
  AnimatedNumber,
  SessionMobileBlock,
} from '@/components/shared/ExerciseBlock'
import { AnimatedCard } from '@/components/shared/AnimatedCard'
import { MacroDonutStack } from '@/components/shared/MacroDonutStack'
import { ProgressRing } from '@/components/shared/ProgressRing'
import { Screen } from '@/components/layout/Shell'
import { useMemo } from 'react'

import { selectedDayPlan, useAppStore } from '@/store/useAppStore'

const TARGET_WATER = 2500

function macroTargetsTotal() {
  return { calories: 2100, protein: 138, carbs: 210, fat: 86 }
}

function phaseBadge(week: number) {
  if (week <= 8) return 1
  if (week <= 16) return 2
  return 3
}

function greeting(hour: number) {
  if (hour < 12) return 'Good morning — lead softly'
  if (hour < 17) return 'Keep the tempo smooth'
  return 'Moonlight resets count too'
}

function SupplementBubble({
  supp,
  taken,
  onToggle,
}: {
  supp: SupplementDef
  taken: boolean
  onToggle: () => void
}) {
  return (
    <motion.button
      type="button"
      layout
      onClick={() => {
        navigator.vibrate?.(14)
        onToggle()
      }}
      className="flex flex-col rounded-[14px] bg-muted px-[10px] py-2 text-left shadow-[var(--shadow-sm)]"
      animate={{
        backgroundColor: taken
          ? 'color-mix(in oklab, var(--accent) 92%, transparent)'
          : '',
      }}
      whileTap={{
        scale: [0.95, 1.04, 1],
        transition: bounceComplete,
      }}
    >
      <span className="text-[12px] uppercase tracking-[0.14em] text-muted-foreground">
        {supp.timing.replace('pre', 'pre-work')}
      </span>
      <span className="text-[15px] font-semibold text-foreground">{supp.name}</span>
      <span className="text-[13px] text-muted-foreground">{supp.dose}</span>
    </motion.button>
  )
}

function PullRibbonIcon({
  dragging,
}: {
  dragging: ReturnType<typeof useMotionValue<number>>
}) {
  const rotate = useTransform(dragging, [0, 120], [0, 180])
  return (
    <motion.div aria-hidden style={{ rotate }} className="text-primary">
      <Sparkles strokeWidth={1.85} />
    </motion.div>
  )
}

function supplementGroups(): Record<
  SupplementDef['timing'],
  SupplementDef[]
> {
  const acc: Record<SupplementDef['timing'], SupplementDef[]> = {
    morning: [],
    pre: [],
    during: [],
    evening: [],
    bedtime: [],
  }
  for (const s of SUPPLEMENTS) acc[s.timing]?.push(s)
  return acc
}

function NutritionShortcuts({
  setConsumedCalories,
  consumedCalories,
}: {
  consumedCalories: number
  setConsumedCalories: (v: number) => void
}) {
  return (
    <div className="mt-8 flex justify-between gap-[10px] rounded-[14px] bg-secondary p-4 text-[12px] text-muted-foreground">
      <div className="flex items-center gap-2">
        <Flame aria-hidden strokeWidth={1.5} /> Today calories
        <span className="text-[26px] font-semibold tracking-tight text-card-foreground">
          <AnimatedNumber value={Math.max(consumedCalories, 980)} />
        </span>
      </div>
      <motion.button
        type="button"
        layout
        onClick={() => setConsumedCalories(consumedCalories + 180)}
        className="rounded-[16px] bg-card px-4 py-[10px] text-[13px] font-semibold text-foreground shadow-[var(--shadow-sm)]"
        whileTap={{
          scale: [1, 1.05, 1],
          transition: BAR_SPRING,
        }}
      >
        Quick snack
      </motion.button>
    </div>
  )
}

export default function Today() {
  const selectedDate = useAppStore((s) => s.selectedDate)
  const periodMode = useAppStore((s) => s.periodMode)
  const setPeriodMode = useAppStore((s) => s.setPeriodMode)
  const completedIds = useAppStore((s) => s.completedExercises[selectedDate] ?? [])
  const completedSet = useMemo(() => new Set(completedIds), [completedIds])
  const toggleExerciseStore = useAppStore((s) => s.toggleExercise)
  const toggleSupplement = useAppStore((s) => s.toggleSupplement)
  const hydrationMl = useAppStore((s) => s.hydrationMl[selectedDate] ?? 0)

  const addHydration = useAppStore((s) => s.addHydration)
  const supplementLogs = useAppStore((s) => s.supplementLogs[selectedDate] ?? {})

  const consumed = useAppStore((s) => ({
    protein: s.consumedProtein,
    carbs: s.consumedCarbs,
    fat: s.consumedFat,
    calories: s.consumedCalories,
  }))

  const setConsumed = useAppStore((s) => s.setConsumedMacros)

  const draggingY = useMotionValue(0)

  /** unused template hook kept for ripple physics extension */
  const blurLevel = useTransform(draggingY, [0, 140], ['0%', '35%'])

  /** satisfy TS */
  void useMotionTemplate`blur(${blurLevel})`

  const planBase = selectedDayPlan(selectedDate)
  const hydratedPlan = periodMode ? applyPeriodMode(planBase) : planBase
  const morning = hydratedPlan.morning as PlannedSessionTemplate | undefined
  const evening = hydratedPlan.evening as PlannedSessionTemplate | undefined

  const dateObj = new Date(selectedDate + 'T12:00:00')
  const week = hydratedPlan.weekIndex
  const phase = phaseBadge(week)

  const groups = supplementGroups()

  const targets = macroTargetsTotal()

  function handleToggleExercise(id: string) {
    const wasCompleted = completedSet.has(id)

    navigator.vibrate?.(22)
    toggleExerciseStore(selectedDate, id)
    const totals = [...(morning?.exercises ?? []), ...(evening?.exercises ?? [])]
    const ex = totals.find((e) => e.id === id)
    if (!ex || wasCompleted) return
    const bumpProt =
      Number.parseInt(/\d+/.exec(String(ex.reps))?.[0] ?? '8', 10) * 3
    setConsumed({ consumedProtein: consumed.protein + bumpProt })
  }

  function onDragHydrateRefresh(_event: MouseEvent | TouchEvent | PointerEvent, info: { offset: { y: number } }) {
    draggingY.set(Math.min(140, Math.max(0, info.offset.y)))
  }

  function onDragEndRefresh(_event: MouseEvent | TouchEvent | PointerEvent | null, info: { offset: { y: number } }) {
    if (info.offset.y > 76) {
      setConsumed({
        consumedProtein: consumed.protein + 15,
      })
      navigator.vibrate?.(34)
    }
    animate(draggingY, 0, SPRING_SNAPPY)
  }

  const proteinPct = Math.min(
    1,
    consumed.protein > 0 ? consumed.protein / targets.protein : 0,
  )

  const carbsPct = Math.min(
    1,
    consumed.carbs > 0 ? consumed.carbs / targets.carbs : 0,
  )

  const fatPct = Math.min(1, consumed.fat > 0 ? consumed.fat / targets.fat : 0)

  return (
    <Screen
      header={(
        <motion.header layout className="sticky top-2 z-20 rounded-[22px]" variants={staggerItem} initial="hidden" animate="show">
          <div className="flex items-start justify-between gap-5">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-muted-foreground">
                {dateObj.toLocaleDateString(undefined, {
                  weekday: 'long',
                  month: 'long',
                  day: 'numeric',
                })}
              </p>
              <h1 className="mt-2 max-w-[18ch] text-[30px] font-bold tracking-tighter text-foreground">
                {greeting(dateObj.getHours())}
              </h1>
              <div className="mt-3 flex flex-wrap gap-[6px] text-[13px] text-muted-foreground">
                <motion.span layout className="rounded-full bg-muted px-4 py-[6px] text-[12px] font-semibold text-foreground shadow-[var(--shadow-xs)]">
                  Week {week}
                </motion.span>
                <motion.span layout className="rounded-full bg-secondary px-[14px] py-[7px] text-[11px] font-semibold uppercase tracking-[0.18em] text-secondary-foreground">
                  Phase {phase}
                </motion.span>
              </div>
            </div>

            <motion.button
              type="button"
              layout
              onClick={() => setPeriodMode(!periodMode)}
              className="rounded-[18px] border border-transparent bg-muted p-[13px] text-left shadow-[var(--shadow-sm)]"
              style={{
                borderColor:
                  periodMode ? 'color-mix(in oklab,var(--accent-foreground), transparent)' : '',
                backgroundImage: periodMode
                  ? 'linear-gradient(color-mix(in oklab,var(--accent)70%,transparent),color-mix(in oklab,var(--accent)92%,transparent))'
                  : undefined,
              }}
              whileTap={{ scale: [1, 1.05, 1], transition: bounceComplete }}
            >
              <p className="text-[13px] font-semibold">Cycle care</p>
              <motion.div
                className="mt-3 inline-flex rounded-full bg-accent/65 p-[8px]"
                animate={{ rotate: periodMode ? 16 : -6 }}
                transition={{ type: 'spring', stiffness: 340, damping: 22 }}
              >
                <Sparkles aria-hidden size={34} strokeWidth={1.3} />
              </motion.div>
              <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.24em] text-muted-foreground">
                {periodMode ? 'gentle' : 'standard'}
              </p>
            </motion.button>
          </div>

          {periodMode ? (
            <motion.div layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 rounded-[16px] bg-accent px-5 py-[15px] text-[13px] text-accent-foreground shadow-[var(--shadow-sm)]">
              Hard blocks melt into softness today — strength stays, sting leaves.
              Auto swaps keep every session confidence‑rich.
            </motion.div>
          ) : null}

        </motion.header>
      )}
    >
      <motion.div drag="y" dragConstraints={{ top: 0, bottom: 140 }} dragElastic={{ top: 0.18, bottom: 0 }}
        onDrag={onDragHydrateRefresh}
        onDragEnd={onDragEndRefresh}
        className="flex justify-center py-8"
      >
        <PullRibbonIcon dragging={draggingY} />
      </motion.div>

      <motion.section variants={staggerContainer} initial="hidden" animate="show" className="flex flex-col gap-6">
        <AnimatedCard className="p-[16px]">
          <div className="flex flex-col gap-[14px]">
            <SessionMobileBlock title="Morning focus" session={morning} completed={[...completedSet]} toggleExercise={handleToggleExercise} />

            <SessionMobileBlock title="Evening carve" session={evening} completed={[...completedSet]} toggleExercise={handleToggleExercise} />
          </div>
        </AnimatedCard>

        <motion.div variants={staggerItem}>
          <h2 className="text-[24px] font-semibold tracking-tight">Timeline</h2>
          <motion.div variants={staggerContainer} initial="hidden" animate="show" className="mt-4 flex flex-col gap-[18px]">
            {(['morning', 'pre', 'during', 'evening', 'bedtime'] as const).map(
              (slot) =>
                groups[slot]?.length ? (
                  <motion.div key={slot} variants={staggerItem}>
                    <p className="text-[12px] uppercase tracking-[0.18em] text-muted-foreground">
                      {slot}
                    </p>
                    <motion.div layout className="mt-4 grid grid-cols-2 gap-[12px]">
                      {groups[slot]?.map((s) => (
                        <SupplementBubble
                          key={s.id}
                          supp={s}
                          taken={!!supplementLogs[s.id]}
                          onToggle={() => toggleSupplement(selectedDate, s.id)}
                        />
                      ))}
                    </motion.div>
                  </motion.div>
                ) : null,
            )}
          </motion.div>
        </motion.div>

        <motion.div variants={staggerItem} className="grid grid-cols-1 gap-[16px]" layout>
          <motion.div layout className="rounded-[19px] bg-muted px-[17px] py-[17px] shadow-[var(--shadow-md)]">
            <p className="text-[13px] font-medium uppercase tracking-[0.2em] text-muted-foreground">Hydrate</p>
            <div className="mt-8 flex gap-8">
              <ProgressRing strokeToken="var(--primary)" value={Math.min(1, hydrationMl / TARGET_WATER)} size={140} stroke={11} />

              <div className="flex flex-1 flex-col justify-between py-6">
                <div>
                  <p className="text-[41px] font-semibold tracking-[-0.05em] text-foreground">{Math.round(hydrationMl)}</p>

                  <p className="text-[13px] text-muted-foreground">ml · target {TARGET_WATER}</p>
                </div>
                <motion.button
                  type="button"
                  layout
                  onClick={() => {
                    navigator.vibrate?.(30)
                    addHydration(selectedDate, 250)
                  }}
                  className="mt-10 inline-flex max-w-fit items-center gap-3 rounded-[18px] bg-card px-5 py-[12px] text-[13px] font-semibold text-foreground shadow-[var(--shadow-sm)]"
                  whileTap={{
                    scale: [1, 1.06, 1],
                    transition: bounceComplete,
                  }}
                >
                  <Droplets aria-hidden strokeWidth={1.6} /> +250 ml
                </motion.button>
              </div>
            </div>
          </motion.div>

          <motion.div layout className="rounded-[18px] bg-muted p-[17px] shadow-[var(--shadow-md)]">
            <p className="text-[13px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">Macro rings</p>
            <div className="mt-8 flex justify-center">
              <MacroDonutStack protein={proteinPct} carbs={carbsPct} fat={fatPct} />
            </div>
            <div className="mt-8 grid grid-cols-3 gap-[10px] text-[13px] text-muted-foreground">
              <MacroStat label="Protein" numerator={Math.min(consumed.protein, targets.protein)} denominator={targets.protein} suffix=" g" />

              <MacroStat label="Carbs" numerator={Math.min(consumed.carbs, targets.carbs)} denominator={targets.carbs} suffix=" g" />

              <MacroStat label="Fats" numerator={Math.min(consumed.fat, targets.fat)} denominator={targets.fat} suffix=" g" />
            </div>
          </motion.div>
        </motion.div>

        <NutritionShortcuts
          consumedCalories={consumed.calories}
          setConsumedCalories={(v) => setConsumed({ consumedCalories: v })}
        />
      </motion.section>
    </Screen>
  )
}

function MacroStat({
  label,
  numerator,
  denominator,
  suffix,
}: {
  label: string
  numerator: number
  denominator: number
  suffix: string
}) {
  return (
    <div className="flex flex-col rounded-[13px] bg-card px-[10px] py-[12px] shadow-[var(--shadow-xs)]">
      <span className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground">
        {label}
      </span>
      <p className="mt-4 text-[18px] font-semibold tracking-tight text-card-foreground">
        <AnimatedNumber value={numerator} />
        /
        <span className="text-[15px] text-muted-foreground">
          {denominator}
          <span>{suffix}</span>
        </span>
      </p>
    </div>
  )
}
