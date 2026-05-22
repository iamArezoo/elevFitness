import { create } from 'zustand'
import { persist } from 'zustand/middleware'

import {
  MEAL_PREP_CHECKLIST,
  dayPlanForAbsoluteDate,
  programDayIndexFromDate,
  type Phase,
} from '@/data/plan'
import { isoDateLocal } from '@/lib/utils'

export type NavTab = 'today' | 'schedule' | 'train' | 'nutrition' | 'progress'

interface AppState {
  /** Which bottom tab is active */
  activeTab: NavTab
  setActiveTab: (t: NavTab) => void

  /** Calendar date the user is focused on (YYYY-MM-DD) */
  selectedDate: string
  setSelectedDate: (iso: string) => void

  /** Period mode — softer session swaps */
  periodMode: boolean
  setPeriodMode: (v: boolean) => void

  /** Train tab */
  trainPhase: Phase
  setTrainPhase: (p: Phase) => void
  trainModality: 'gym' | 'swim' | 'rope' | 'corrective'
  setTrainModality: (m: AppState['trainModality']) => void
  activeExerciseId: string | null
  setActiveExerciseId: (id: string | null) => void
  restEndsAt: number | null
  startRest: (seconds: number) => void
  clearRest: () => void

  /** Exercise completion keys: date -> Set of exercise ids */
  completedExercises: Record<string, string[]>
  toggleExercise: (iso: string, exerciseId: string) => void

  /** Supplement logs */
  supplementLogs: Record<string, Record<string, boolean>>
  toggleSupplement: (iso: string, suppId: string) => void

  /** Hydration ml per day */
  hydrationMl: Record<string, number>
  addHydration: (iso: string, ml: number) => void

  /** Manual daily completion for streak grid */
  dayStamps: Record<string, boolean>
  toggleDayStamp: (iso: string) => void

  /** Meal prep checklist */
  prepDone: Record<string, boolean>
  togglePrepItem: (id: string) => void

  /** Nutrition macro consumed (simplified sliders) */
  consumedProtein: number
  consumedCarbs: number
  consumedFat: number
  consumedCalories: number
  setConsumedMacros: (patch: Partial<Pick<AppState, 'consumedProtein' | 'consumedCarbs' | 'consumedFat' | 'consumedCalories'>>) => void

  /** Weekly check-in notes keyed by ISO Monday */
  weeklyNotes: Record<string, string>
  setWeeklyNote: (weekStartIso: string, note: string) => void

  /** Pull-to-refresh */
  refreshing: boolean
  setRefreshing: (v: boolean) => void

  /** Milestones animation seen */
  milestonesSeen: Record<string, boolean>
  markMilestoneSeen: (id: string) => void

  /** Stats derived helpers */
  currentStreak: () => number
  longestStreak: () => number
  totalWorkouts: () => number
  resetDemo: () => void
}

const todayIso = () => isoDateLocal(new Date())

const emptyRecord = () => ({})

function buildInitialPrep() {
  const map: Record<string, boolean> = {}
  for (const cat of MEAL_PREP_CHECKLIST) {
    for (const item of cat.items) map[item.id] = false
  }
  return map
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      activeTab: 'today',
      setActiveTab: (t) => set({ activeTab: t }),

      selectedDate: todayIso(),
      setSelectedDate: (iso) => set({ selectedDate: iso }),

      periodMode: false,
      setPeriodMode: (v) => set({ periodMode: v }),

      trainPhase: 1,
      setTrainPhase: (p) => set({ trainPhase: p }),
      trainModality: 'gym',
      setTrainModality: (m) => set({ trainModality: m }),
      activeExerciseId: null,
      setActiveExerciseId: (id) => set({ activeExerciseId: id }),
      restEndsAt: null,
      startRest: (seconds) =>
        set({ restEndsAt: Date.now() + seconds * 1000 }),
      clearRest: () => set({ restEndsAt: null }),

      completedExercises: {},
      toggleExercise: (iso, exerciseId) =>
        set((s) => {
          const cur = new Set(s.completedExercises[iso] ?? [])
          if (cur.has(exerciseId)) cur.delete(exerciseId)
          else cur.add(exerciseId)
          return {
            completedExercises: {
              ...s.completedExercises,
              [iso]: [...cur],
            },
          }
        }),

      supplementLogs: {},
      toggleSupplement: (iso, suppId) =>
        set((s) => {
          const day = { ...(s.supplementLogs[iso] ?? {}) }
          day[suppId] = !day[suppId]
          return { supplementLogs: { ...s.supplementLogs, [iso]: day } }
        }),

      hydrationMl: {},
      addHydration: (iso, ml) =>
        set((s) => ({
          hydrationMl: {
            ...s.hydrationMl,
            [iso]: (s.hydrationMl[iso] ?? 0) + ml,
          },
        })),

      dayStamps: {},
      toggleDayStamp: (iso) =>
        set((s) => ({
          dayStamps: { ...s.dayStamps, [iso]: !s.dayStamps[iso] },
        })),

      prepDone: buildInitialPrep(),
      togglePrepItem: (id) =>
        set((s) => ({
          prepDone: { ...s.prepDone, [id]: !s.prepDone[id] },
        })),

      consumedProtein: 0,
      consumedCarbs: 0,
      consumedFat: 0,
      consumedCalories: 0,
      setConsumedMacros: (patch) => set(patch),

      weeklyNotes: {},
      setWeeklyNote: (weekStartIso, note) =>
        set((s) => ({
          weeklyNotes: { ...s.weeklyNotes, [weekStartIso]: note },
        })),

      refreshing: false,
      setRefreshing: (v) => set({ refreshing: v }),

      milestonesSeen: {},
      markMilestoneSeen: (id) =>
        set((s) => ({
          milestonesSeen: { ...s.milestonesSeen, [id]: true },
        })),

      currentStreak: () => {
        const stamps = get().dayStamps
        let streak = 0
        const d = new Date()
        /** If today not logged yet, start counting from yesterday */
        if (!stamps[todayIso()]) d.setDate(d.getDate() - 1)

        for (let i = 0; i < 400; i++) {
          const iso = isoDateLocal(d)
          if (stamps[iso]) {
            streak += 1
            d.setDate(d.getDate() - 1)
          } else break
        }
        return streak
      },

      longestStreak: () => {
        const stamps = get().dayStamps
        const keys = Object.keys(stamps)
          .filter((k) => stamps[k])
          .map((k) => new Date(k + 'T00:00:00').getTime())
          .sort((a, b) => a - b)
        if (!keys.length) return 0
        let longest = 1
        let run = 1
        for (let i = 1; i < keys.length; i++) {
          const prev = keys[i - 1] ?? 0
          const curr = keys[i] ?? 0
          const dayGap = Math.round((curr - prev) / 86400000)
          run = dayGap === 1 ? run + 1 : 1
          longest = Math.max(longest, run)
        }
        return longest
      },

      totalWorkouts: () => {
        const done = get().completedExercises
        return Object.values(done).reduce(
          (acc, arr) => acc + arr.length,
          0,
        )
      },

      resetDemo: () =>
        set({
          completedExercises: emptyRecord(),
          supplementLogs: emptyRecord(),
          hydrationMl: emptyRecord(),
          dayStamps: emptyRecord(),
          prepDone: buildInitialPrep(),
          consumedProtein: 0,
          consumedCarbs: 0,
          consumedFat: 0,
          consumedCalories: 0,
          weeklyNotes: {},
          milestonesSeen: {},
        }),
    }),
    { name: 'elevate-plan-store-v1', version: 1 },
  ),
)

/** Program-relative helpers */
export function programIndexSelected() {
  return programDayIndexFromDate(useAppStore.getState().selectedDate)
}

export function selectedDayPlan(date = useAppStore.getState().selectedDate) {
  return dayPlanForAbsoluteDate(new Date(date + 'T12:00:00'))
}

export function weekStartIso(offsetWeeksFromSelected = 0) {
  const d = new Date(useAppStore.getState().selectedDate + 'T12:00:00')
  const dow = d.getDay()
  const diff = dow === 0 ? -6 : 1 - dow
  d.setDate(d.getDate() + diff + offsetWeeksFromSelected * 7)
  return isoDateLocal(d)
}

/** Total runnable km heuristic from cardio completions × phase distance */
export function estimatedRunKm(totalCardioCompletes: number) {
  return Math.round((totalCardioCompletes * 4.5 + Number.EPSILON) * 10) / 10
}
