export type Phase = 1 | 2 | 3

export type SessionKind =
  | 'cardio'
  | 'weights'
  | 'swim'
  | 'rope'
  | 'corrective'
  | 'rest'

export type SessionIntensity = 'hard' | 'moderate' | 'light'

export interface PlannedExercise {
  id: string
  name: string
  sets: number
  reps: string
  restSec?: number
  note?: string
}

export interface PlannedSessionTemplate {
  id: string
  label: string
  slot: 'morning' | 'evening'
  kind: SessionKind
  intensity: SessionIntensity
  exercises: PlannedExercise[]
}

export type PlannedSessionDraft = Omit<
  PlannedSessionTemplate,
  'slot' | 'exercises'
> & {
  id: string
  exercises?: PlannedExercise[]
}

export interface PlannedDayBlueprint {
  morning?: PlannedSessionDraft
  evening?: PlannedSessionDraft
}

export interface DayPlan {
  morning?: PlannedSessionTemplate
  evening?: PlannedSessionTemplate
  programDayIndex: number
  weekIndex: number
  dayOfWeek: number /** 1 Mon … 7 Sun */
}

export interface SupplementDef {
  id: string
  name: string
  dose: string
  timing: 'morning' | 'pre' | 'during' | 'evening' | 'bedtime'
}

export interface MealSlotDef {
  id: string
  time: string
  title: string
  calories: number
  protein: number
  carbs: number
  fat: number
  ingredients: string[]
}

export interface PrepCategory {
  category: string
  items: { id: string; label: string }[]
}

export interface WorkTipsCard {
  id: string
  title: string
  body: string
}

/** 24‑week journey metadata */
export const TOTAL_WEEKS = 24
export const PROGRAM_START = '2026-01-06' /** Monday anchor for week math */

export const SUPPLEMENTS: SupplementDef[] = [
  {
    id: 'supp-d3',
    name: 'Vitamin D3',
    dose: '2000 IU',
    timing: 'morning',
  },
  {
    id: 'supp-mag',
    name: 'Magnesium glycinate',
    dose: '200 mg',
    timing: 'evening',
  },
  {
    id: 'supp-omega',
    name: 'Omega‑3 (EPA/DHA)',
    dose: '2 g',
    timing: 'morning',
  },
  {
    id: 'supp-iron',
    name: 'Iron + C (if prescribed)',
    dose: 'per clinician',
    timing: 'morning',
  },
  {
    id: 'supp-creatine',
    name: 'Creatine monohydrate',
    dose: '3–5 g',
    timing: 'pre',
  },
  {
    id: 'supp-electro',
    name: 'Electrolytes',
    dose: 'low sugar',
    timing: 'during',
  },
  {
    id: 'supp-protein',
    name: 'Whey / plant shake',
    dose: '25–35 g protein',
    timing: 'pre',
  },
  {
    id: 'supp-casein',
    name: 'Casein pudding',
    dose: 'optional',
    timing: 'bedtime',
  },
]

export const MEALS_TODAY: MealSlotDef[] = [
  {
    id: 'm-540',
    time: '05:40',
    title: 'Pre‑morning hydrate + light fuel',
    calories: 180,
    protein: 12,
    carbs: 18,
    fat: 6,
    ingredients: ['250 ml water', '125 g Greek yogurt', '¼ cup berries'],
  },
  {
    id: 'm-730',
    time: '07:30',
    title: 'Post‑training breakfast',
    calories: 520,
    protein: 35,
    carbs: 52,
    fat: 16,
    ingredients: ['2 eggs', ' sourdough', 'greens', 'feta crumble'],
  },
  {
    id: 'm-1200',
    time: '12:00',
    title: 'Lunch bowl',
    calories: 580,
    protein: 40,
    carbs: 54,
    fat: 20,
    ingredients: ['chicken thighs 150 g', 'quinoa', 'veg', 'EVOO'],
  },
  {
    id: 'm-1530',
    time: '15:30',
    title: 'Afternoon snack',
    calories: 280,
    protein: 20,
    carbs: 24,
    fat: 10,
    ingredients: ['cottage cheese', 'apple', 'chia'],
  },
  {
    id: 'm-1830',
    time: '18:30',
    title: 'Dinner plate',
    calories: 630,
    protein: 45,
    carbs: 52,
    fat: 22,
    ingredients: ['salmon', 'sweet potato', 'broccoli'],
  },
  {
    id: 'm-2030',
    time: '20:30',
    title: 'Evening wind‑down',
    calories: 200,
    protein: 18,
    carbs: 12,
    fat: 8,
    ingredients: ['protein yoghurt', 'cinnamon', 'tea'],
  },
]

export const MEAL_PREP_CHECKLIST: PrepCategory[] = [
  {
    category: 'Protein',
    items: [
      { id: 'prep-p1', label: 'Chicken batch (1.5 kg)' },
      { id: 'prep-p2', label: 'Boiled eggs × 8' },
      { id: 'prep-p3', label: 'Portion salmon fillets × 6' },
    ],
  },
  {
    category: 'Carbs',
    items: [
      { id: 'prep-c1', label: 'Cook quinoa / rice for 4 days' },
      { id: 'prep-c2', label: 'Roast potatoes + oats jars' },
    ],
  },
  {
    category: 'Veg',
    items: [
      { id: 'prep-v1', label: 'Chop crunchy salad mix × 4' },
      { id: 'prep-v2', label: 'Steam greens + asparagus' },
    ],
  },
  {
    category: 'Sauces',
    items: [
      { id: 'prep-s1', label: 'Greek yoghurt herb dip' },
      { id: 'prep-s2', label: 'Chilli crisp on the side jars' },
    ],
  },
]

export const WORK_TIPS: WorkTipsCard[] = [
  {
    id: 'w-1',
    title: 'Desk kit',
    body: 'Shaker bottle, electrolyte stick packs, easy snacks, reusable bottle.',
  },
  {
    id: 'w-2',
    title: 'Micro‑movement',
    body: '5‑minute posture reset every hour + stairs every lunch.',
  },
  {
    id: 'w-3',
    title: 'Hydration',
    body: 'Target 750 ml before noon, sparkle water if plain water bores.',
  },
]

/** Period mode softer sessions mirror */
export function lightSession(kind: SessionKind): PlannedExercise[] {
  if (kind === 'rest')
    return [
      {
        id: 'rst-breathe',
        name: 'Parasympathetic breathing',
        sets: 3,
        reps: '2 min cycles',
      },
    ]
  return [
    {
      id: 'lite-wlk',
      name: 'Brisk neighbourhood walk',
      sets: 1,
      reps: '25–35 min',
      note: 'Nasal breathing, conversational pace.',
    },
    {
      id: 'lite-flow',
      name: 'Gentle mobility flow',
      sets: 2,
      reps: '6 min circuits',
      restSec: 60,
      note: 'Focus hips + thoracic spine.',
    },
    {
      id: 'lite-core',
      name: 'Dead bug + side plank',
      sets: 3,
      reps: '8–12 each',
      restSec: 45,
    },
  ]
}

function phaseForWeek(week: number): Phase {
  if (week <= 8) return 1
  if (week <= 16) return 2
  return 3
}

function exercisesFor(kind: SessionKind, phase: Phase): PlannedExercise[] {
  switch (kind) {
    case 'weights': {
      if (phase === 1)
        return [
          {
            id: 'g-ssb',
            name: 'Goblet squat',
            sets: 4,
            reps: '10–12',
            restSec: 90,
            note: 'Proud chest, ribs stacked.',
          },
          {
            id: 'g-rdl',
            name: 'Romanian deadlift',
            sets: 3,
            reps: '10',
            restSec: 120,
          },
          {
            id: 'g-row',
            name: '1‑arm dumbbell row',
            sets: 3,
            reps: '12 / side',
            restSec: 75,
          },
          {
            id: 'g-press',
            name: 'Incline dumbbell press',
            sets: 3,
            reps: '10',
            restSec: 75,
          },
        ]
      if (phase === 2)
        return [
          {
            id: 'g-front',
            name: 'Front squat',
            sets: 4,
            reps: '6–8',
            restSec: 120,
          },
          {
            id: 'g-bench',
            name: 'Barbell bench',
            sets: 4,
            reps: '6–8',
            restSec: 120,
          },
          {
            id: 'g-lat',
            name: 'Lat pulldown',
            sets: 3,
            reps: '12',
            restSec: 60,
          },
          {
            id: 'g-curl',
            name: 'Hammer curls',
            sets: 3,
            reps: '12',
            restSec: 45,
          },
        ]
      return [
        {
          id: 'g-cyc',
          name: 'Heavy trap bar DL cluster',
          sets: 6,
          reps: '3',
          restSec: 45,
          note: 'Controlled eccentrics, crisp reps.',
        },
        {
          id: 'g-ohp',
          name: 'Push press',
          sets: 4,
          reps: '5',
          restSec: 120,
        },
        {
          id: 'g-pullover',
          name: 'Chest‑supported pullover',
          sets: 3,
          reps: '12',
          restSec: 60,
        },
      ]
    }
    case 'cardio':
      if (phase === 1)
        return [
          {
            id: 'c-zone2',
            name: 'Zone 2 treadmill / hike',
            sets: 1,
            reps: '35 min continuous',
          },
          {
            id: 'c-cd',
            name: 'Cooldown walk',
            sets: 1,
            reps: '6 min easy',
          },
        ]
      if (phase === 2)
        return [
          {
            id: 'c-tempo',
            name: 'Tempo run strides',
            sets: 8,
            reps: '400 m comfortably hard',
            restSec: 90,
          },
          {
            id: 'c-fin',
            name: 'EZ spin flush',
            sets: 1,
            reps: '10 min',
          },
        ]
      return [
        {
          id: 'c-mix',
          name: 'Track workout (800/400 mix)',
          sets: 9,
          reps: 'shown in notes',
          note: '2×800 @ 85%, 6×400 @ 90%',
        },
      ]
    case 'swim': {
      if (phase === 1)
        return [
          {
            id: 's-wu',
            name: 'Drill warmup',
            sets: 1,
            reps: '600 m drills',
          },
          {
            id: 's-main',
            name: '50 m repeats aerobic',
            sets: 16,
            reps: '50 m ON / :10',
            note: ':45–50 send‑off baseline',
          },
        ]
      if (phase === 2)
        return [
          {
            id: 's-py',
            name: 'Pyramid pull set',
            sets: 1,
            reps: '100–200–400–200–100',
          },
          {
            id: 's-kick',
            name: 'Kickboard endurance',
            sets: 10,
            reps: '75 m moderate',
          },
        ]
      return [
        {
          id: 's-css',
          name: 'Critical swim speed blocks',
          sets: 24,
          reps: '75 m steady',
          restSec: 20,
          note: 'CSS +6 s pacing',
        },
      ]
    }
    case 'rope':
      if (phase === 1)
        return [
          {
            id: 'r-hop',
            name: 'Basic bounce + boxer step',
            sets: 10,
            reps: '60 s',
            restSec: 45,
          },
          {
            id: 'r-skip',
            name: 'Alternate foot speed',
            sets: 8,
            reps: '30 s bursts',
          },
        ]
      return [
        {
          id: 'r-du',
          name: 'Double‑under ladders',
          sets: 12,
          reps: 'max unbroken ladders',
          restSec: 40,
        },
          {
            id: 'r-comp',
            name: 'Heavy rope finishers',
            sets: 4,
            reps: '45 s all‑out',
            restSec: 90,
          },
        ]
    case 'corrective':
      return [
        {
          id: 'corr-9090',
          name: '90/90 hip flow',
          sets: 2,
          reps: '6 reps / side',
        },
        {
          id: 'corr-tspine',
          name: 'Thoracic open book',
          sets: 3,
          reps: '8 / side',
        },
        {
          id: 'corr-ytw',
          name: 'YTWL shoulder series',
          sets: 3,
          reps: '10 each letter',
          restSec: 45,
        },
      ]
    default:
      return [
        {
          id: 'rest-walk',
          name: 'Leisure stroll + journaling',
          sets: 1,
          reps: '30–45 min',
        },
      ]
  }
}

function buildSessionSlot(
  week: number,
  dow: number,
  partial: PlannedSessionDraft,
  slot: 'morning' | 'evening',
): PlannedSessionTemplate {
  const phase = phaseForWeek(week)
  const baseEx =
    partial.exercises ??
    exercisesFor(partial.kind, phase)
  return {
    ...partial,
    slot,
    exercises: baseEx.map((ex) => ({
      ...ex,
      id: `w${week}-d${dow}-${slot}-${ex.id}`,
    })),
    id: `w${week}-d${dow}-${slot}-${partial.kind}`,
    label:
      partial.label ||
      `${partial.kind[0]?.toUpperCase()}${partial.kind.slice(1)} focus`,
  }
}

/** Canonical Monday→Sunday blueprint per phase */
function weekdayBlueprintForDay(phase: Phase, dayOfWeek: number): PlannedDayBlueprint {
  /** 7 rotational slots */
  const P1: PlannedDayBlueprint[] = [
    {
      morning: {
        id: '',
        label: 'Lower strength primer',
        kind: 'weights',
        intensity: 'hard',
      },
      evening: {
        id: '',
        label: 'Zone 2 walk',
        kind: 'cardio',
        intensity: 'moderate',
      },
    },
    {
      morning: {
        id: '',
        label: 'Swim aerobic',
        kind: 'swim',
        intensity: 'moderate',
      },
    },
    {
      morning: {
        id: '',
        label: 'Upper accessory',
        kind: 'weights',
        intensity: 'moderate',
      },
      evening: {
        id: '',
        label: 'Skipping skill',
        kind: 'rope',
        intensity: 'light',
      },
    },
    {
      morning: {
        id: '',
        label: 'Correct + core',
        kind: 'corrective',
        intensity: 'light',
      },
    },
    {
      morning: {
        id: '',
        label: 'Track tempo',
        kind: 'cardio',
        intensity: 'hard',
      },
      evening: {
        id: '',
        label: 'Mobility flush',
        kind: 'corrective',
        intensity: 'light',
      },
    },
    {
      morning: {
        id: '',
        label: 'Full body strength',
        kind: 'weights',
        intensity: 'hard',
      },
    },
    {
      morning: {
        id: '',
        label: 'Active recovery',
        kind: 'rest',
        intensity: 'light',
      },
    },
  ]

  const P2: PlannedDayBlueprint[] = [
    {
      morning: {
        id: '',
        label: 'Heavy lower',
        kind: 'weights',
        intensity: 'hard',
      },
      evening: { id: '', label: 'Swim CSS intro', kind: 'swim', intensity: 'hard' },
    },
    {
      morning: { id: '', label: 'Run intervals', kind: 'cardio', intensity: 'hard' },
    },
    {
      morning: { id: '', label: 'Upper push/pull', kind: 'weights', intensity: 'moderate' },
      evening: { id: '', label: 'Rope density', kind: 'rope', intensity: 'moderate' },
    },
    { morning: { id: '', label: 'Pelvic stability', kind: 'corrective', intensity: 'light' } },
    {
      morning: { id: '', label: 'Long swim aerobic', kind: 'swim', intensity: 'moderate' },
      evening: { id: '', label: 'Mobility tea walk', kind: 'cardio', intensity: 'light' },
    },
    {
      morning: { id: '', label: 'Athletic complex', kind: 'weights', intensity: 'hard' },
    },
    {
      morning: { id: '', label: 'Rest + journaling', kind: 'rest', intensity: 'light' },
    },
  ]

  const P3: PlannedDayBlueprint[] = [
    {
      morning: { id: '', label: 'Speed strength', kind: 'weights', intensity: 'hard' },
      evening: { id: '', label: 'Swim VO2 ladders', kind: 'swim', intensity: 'hard' },
    },
    { morning: { id: '', label: 'Split run', kind: 'cardio', intensity: 'hard' } },
    {
      morning: { id: '', label: 'Hypertrophy upper', kind: 'weights', intensity: 'moderate' },
      evening: { id: '', label: 'Heavy rope sprint', kind: 'rope', intensity: 'hard' },
    },
    { morning: { id: '', label: 'Corrective refinement', kind: 'corrective', intensity: 'light' } },
    {
      morning: { id: '', label: 'Threshold swim blocks', kind: 'swim', intensity: 'hard' },
    },
    {
      morning: { id: '', label: 'Posterior dominant day', kind: 'weights', intensity: 'hard' },
      evening: { id: '', label: 'Easy spin flush', kind: 'cardio', intensity: 'light' },
    },
    { morning: { id: '', label: 'Strategic recovery', kind: 'rest', intensity: 'light' } },
  ]

  const cycle =
    phase === 1 ? P1 :
    phase === 2 ? P2 :
    P3

  const idx = Math.min(Math.max(dayOfWeek - 1, 0), cycle.length - 1)
  return cycle[idx] ?? {}
}

/** Build flattened 168‑day planner */
export const PROGRAM_DAYS: DayPlan[] = (() => {
  const total = TOTAL_WEEKS * 7
  const out: DayPlan[] = []
  for (let global = 0; global < total; global++) {
    const weekIndex = Math.floor(global / 7) + 1
    const dayOfWeek = (global % 7) + 1
    const phase = phaseForWeek(weekIndex)
    const dayBlueprint = weekdayBlueprintForDay(phase, dayOfWeek)
    const day: DayPlan = {
      programDayIndex: global,
      weekIndex,
      dayOfWeek,
      morning: undefined,
      evening: undefined,
    }

    const pushSlot = (
      slot: 'morning' | 'evening',
      partial?: PlannedSessionDraft,
    ) => {
      if (!partial) return
      const session = buildSessionSlot(weekIndex, dayOfWeek, partial, slot)
      if (slot === 'morning') day.morning = session

      else day.evening = session
    }

    if (dayBlueprint.morning) pushSlot('morning', dayBlueprint.morning)
    if (dayBlueprint.evening) pushSlot('evening', dayBlueprint.evening)

    out.push(day)
  }
  return out
})()

export function isoFromProgramDay(dayIndex: number) {
  const start = new Date(PROGRAM_START)
  start.setDate(start.getDate() + dayIndex)
  return start.toISOString().slice(0, 10)
}

export function programDayIndexFromDate(iso: string) {
  const start = new Date(PROGRAM_START)
  start.setHours(0, 0, 0, 0)
  const target = new Date(iso + 'T00:00:00')
  const ms = target.getTime() - start.getTime()
  const day = Math.round(ms / 86400000)
  const clamped = Math.max(0, Math.min(day, PROGRAM_DAYS.length - 1))
  return clamped
}

export function getDayPlan(dayIndex: number): DayPlan {
  const clamped = Math.min(
    Math.max(0, dayIndex),
    PROGRAM_DAYS.length - 1,
  )
  return PROGRAM_DAYS[clamped] ?? PROGRAM_DAYS[0]
}

export function dayPlanForAbsoluteDate(date: Date): DayPlan {
  const iso = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
  const idx = programDayIndexFromDate(iso)
  return PROGRAM_DAYS[idx]
}

export function weekNumberFor(dayIndexInProgram: number) {
  return Math.floor(dayIndexInProgram / 7) + 1
}

export function applyPeriodMode(plan: DayPlan): DayPlan {
  const remap = (
    sess?: PlannedSessionTemplate,
  ): PlannedSessionTemplate | undefined => {
    if (!sess) return undefined
    if (sess.intensity !== 'hard') return sess
    return {
      ...sess,
      label: `${sess.label} · gentle swap`,
      intensity: 'light',
      exercises: lightSession(sess.kind).map((ex) => ({
        ...ex,
        id: `period-${sess.id}-${ex.id}`,
      })),
      id: `${sess.id}-period`,
    }
  }
  return {
    ...plan,
    morning: remap(plan.morning as PlannedSessionTemplate | undefined),
    evening: remap(plan.evening as PlannedSessionTemplate | undefined),
  }
}

/** Training library views per modality */
export interface TrainExerciseDef extends PlannedExercise {
  phase: Phase
}

function collectTrainLibrary(): Record<
  'gym' | 'swim' | 'rope' | 'corrective',
  Record<Phase, TrainExerciseDef[]>
> {
  const modalityToKind = {
    gym: 'weights' as const,
    swim: 'swim' as const,
    rope: 'rope' as const,
    corrective: 'corrective' as const,
  }

  const phases: Phase[] = [1, 2, 3]

  const mapKinds = (
    modality: keyof typeof modalityToKind,
  ): Record<Phase, TrainExerciseDef[]> => {
    const kind = modalityToKind[modality]
    const out: Record<Phase, TrainExerciseDef[]> = { 1: [], 2: [], 3: [] }
    for (const phase of phases) {
      const list = exercisesFor(kind, phase)
      out[phase] = list.map((ex) => ({
        ...ex,
        id: `${modality}-p${phase}-${ex.id}`,
        phase,
      }))
    }
    return out
  }

  return {
    gym: mapKinds('gym'),
    swim: mapKinds('swim'),
    rope: mapKinds('rope'),
    corrective: mapKinds('corrective'),
  }
}

export const TRAIN_LIBRARY = collectTrainLibrary()

export interface RunningGoal {
  week: number
  detail: string
}

export const RUNNING_TARGETS: RunningGoal[] = [
  { week: 4, detail: '30 min uninterrupted zone 2' },
  { week: 8, detail: '5 km comfortable negative split' },
  { week: 12, detail: '6×800 tempo on 2:30 float' },
  { week: 16, detail: '8 km fartlek playful' },
  { week: 20, detail: '10 km steady aerobic test' },
  { week: 24, detail: 'Race‑pace rehearsal 3×2 km' },
]

export interface MilestoneWeek {
  week: number
  title: string
}

export const MILESTONE_WEEKS: MilestoneWeek[] = [
  { week: 4, title: 'Habit stack locked in' },
  { week: 8, title: 'Phase pivot — strength ramps' },
  { week: 12, title: 'Mid‑program sparkle check' },
  { week: 20, title: 'Engine peaking tweaks' },
  { week: 24, title: 'Showcase readiness' },
]
