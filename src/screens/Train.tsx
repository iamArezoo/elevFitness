import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useMemo, useState } from 'react'

import { ExerciseRow } from '@/components/shared/ExerciseBlock'
import { ProgressRing } from '@/components/shared/ProgressRing'
import { Screen } from '@/components/layout/Shell'
import type { Phase } from '@/data/plan'
import { TRAIN_LIBRARY } from '@/data/plan'
import {
  BAR_SPRING,
  bounceComplete,
  staggerContainer,
  staggerItem,
} from '@/lib/animations'
import { useAppStore } from '@/store/useAppStore'

const modalities = ['gym', 'swim', 'rope', 'corrective'] as const

function useAnimationFrame(enabled: boolean) {
  const [, force] = useState(0)
  useEffect(() => {
    if (!enabled) return
    let raf = 0
    const loop = () => {
      force((v) => (v + 1) % 100000)
      raf = requestAnimationFrame(loop)
    }

    loop()
    return () => cancelAnimationFrame(raf)
  }, [enabled])

}

export default function Train() {

  const restEndsAt = useAppStore((s) => s.restEndsAt)

  useAnimationFrame(Boolean(restEndsAt))

  const trainPhase = useAppStore((s) => s.trainPhase)
  const setTrainPhase = useAppStore((s) => s.setTrainPhase)

  const modality = useAppStore((s) => s.trainModality)

  const setModality = useAppStore((s) => s.setTrainModality)

  const activeId = useAppStore((s) => s.activeExerciseId)

  const setActive = useAppStore((s) => s.setActiveExerciseId)

  const startRest = useAppStore((s) => s.startRest)

  const clearRest = useAppStore((s) => s.clearRest)

  const iso = useAppStore((s) => s.selectedDate)

  const toggleExercise = useAppStore((s) => s.toggleExercise)

  const completions = useAppStore((s) => s.completedExercises[iso] ?? [])
  const done = useMemo(() => new Set(completions), [completions])

  const exercises = TRAIN_LIBRARY[modality][trainPhase]

  return (
    <Screen header={(<motion.header variants={staggerItem} initial="hidden" animate="show" className="flex flex-col gap-8 pb-[18px]">
      <div>
        <p className="text-[12px] font-semibold uppercase tracking-[0.3em] text-muted-foreground">Train</p>
        <h1 className="text-[31px] font-bold tracking-tight text-foreground">Skill sessions</h1>
      </div>

      <div className="grid grid-cols-3 gap-[12px]" role="group" aria-label="Phase picker">
        {([1, 2, 3] satisfies Phase[]).map((phase) => (
          <motion.button
            type="button"
            key={`phase-chip-${phase}`}
            aria-pressed={trainPhase === phase}
            layout
            onClick={() => {
              navigator.vibrate?.(13)
              setTrainPhase(phase)
            }}

            whileTap={{ scale: [1, 1.07, 1], transition: bounceComplete }}
            className={`rounded-[18px] bg-muted px-[19px] py-[15px] text-[24px] font-semibold shadow-[var(--shadow-sm)] transition-none ${trainPhase === phase ? 'ring-2 ring-primary/55 text-foreground bg-secondary text-secondary-foreground' : 'text-muted-foreground'}`}
          >
            {phase}
            <span className="block pt-2 text-[10px] font-semibold uppercase tracking-[0.28em]">phase</span>
          </motion.button>
        ))}
      </div>

      <motion.div variants={staggerContainer} initial="hidden" animate="show" className="-mx-[2px] flex gap-[13px]" role="tablist">

        {modalities.map((item) => {
          const picked = modality === item
          return (
            <motion.button
              layout
              type="button"
              key={`modality-chip-${item}`}
              aria-pressed={picked}
              onClick={() => {
                navigator.vibrate?.(13)
                setModality(item)
              }}
              whileTap={{ scale: [1, 1.12, 1], transition: BAR_SPRING }}
              className={`flex-1 rounded-[17px] px-[17px] py-[14px] text-[13px] font-semibold capitalize shadow-[var(--shadow-xs)] ${picked ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}

            >
              {item === 'rope' ? 'Rope skill' :
                item === 'swim' ? 'Swim' :
                  item === 'gym' ? 'Gym' :
                    'Align'}
            </motion.button>
          )
        })}
      </motion.div>

    </motion.header> )}
    >
      <motion.section variants={staggerContainer} initial="hidden" animate="show" className="flex flex-col gap-[20px]" layout>
        {exercises.map((exercise) => {
          const spotlight = exercise.id === activeId
          const resting = spotlight && !!restEndsAt
          const restDurationSec = exercise.restSec ?? 115
          let ringValue = 0
          if (done.has(exercise.id))
            ringValue = 1

          else if (resting && restEndsAt) {
            const restMs = restDurationSec * 1000
            const remain = Math.max(0, restEndsAt - Date.now())
            ringValue = Math.min(1, Math.max(0, (restMs - remain) / restMs))
          }

          const secondsLabel = resting && restEndsAt
            ? Math.max(1, Math.ceil((restEndsAt - Date.now()) / 1000))
            : restDurationSec

          return (
            <motion.article key={`${modality}-${exercise.id}-${trainPhase}`} variants={staggerItem}>
              <motion.div layout animate={{ scale: spotlight ? 1.02 : 1 }} transition={BAR_SPRING} className={`rounded-[22px] border border-transparent bg-muted/90 p-[16px] ${spotlight ? 'border-primary shadow-[var(--shadow-md)]' : ''}`} >
                <div className="flex flex-wrap gap-[22px]" >
                  <div className="flex-1 min-w-[200px]" >
                    <header className="flex flex-wrap items-start justify-between gap-[16px]" >
                      <div>
                        <p className="text-[27px] font-semibold tracking-tight text-card-foreground" >{exercise.name}</p>
                        <p className="text-[13px] text-muted-foreground" >
                          {exercise.sets} × {exercise.reps}
                          {' · rest '}{(exercise.restSec ?? '—')}s</p>

                        <p className="mt-[10px] text-[13px] text-muted-foreground" > {exercise.note ?? 'Maintain proud posture • smooth tempo.'}</p>

                      </div>

                      <button
                        type="button"

                        aria-pressed={resting ? 'true' : 'false'}
                        aria-label={`Toggle rest countdown for ${exercise.name}`}
                        className="relative isolate inline-flex rounded-full outline-none"
                        onClick={() => {

                          navigator.vibrate?.(26)

                          if (spotlight && resting) {

                            clearRest()
                            setActive(null)
                            return
                          }

                          setActive(exercise.id)

                          startRest(exercise.restSec ?? 110)

                        }}
                      >
                        <ProgressRing value={ringValue} size={154} stroke={12} />

                        <div className="pointer-events-none absolute inset-[31%] flex flex-col items-center justify-center rounded-full bg-muted text-muted-foreground" >
                          <motion.span animate={{ rotate: resting ? [-4, 0, 4] : 0 }} transition={{ repeat: resting ? Infinity : 0, duration: 3.8 }} className="text-[31px] font-semibold tracking-tighter text-card-foreground" >
                            {secondsLabel}
                          </motion.span>

                          <span className="text-[12px] font-semibold uppercase tracking-[0.18em]" >seconds</span>
                        </div>
                      </button>
                    </header>

                  </div>

                  <AnimatePresence initial={false}>
                    <motion.div layout key={`detail-${exercise.id}` } className="w-full">

                      <ExerciseRow
                        sessionId={`${modality}-${trainPhase}`}
                        ex={exercise}

                        done={done.has(exercise.id)}

                        onToggle={() =>
                          toggleExercise(iso, exercise.id)
                      }
                      />
                    </motion.div>
                  </AnimatePresence>
                </div>
              </motion.div>

            </motion.article>
          )
        })}
      </motion.section>
    </Screen>
  )
}
