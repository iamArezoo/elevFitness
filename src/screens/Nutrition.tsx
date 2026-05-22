import { motion } from 'framer-motion'
import { Check } from 'lucide-react'
import { useMemo, useState } from 'react'

import { AnimatedCard } from '@/components/shared/AnimatedCard'
import { AnimatedNumber } from '@/components/shared/ExerciseBlock'
import { MacroDonutStack } from '@/components/shared/MacroDonutStack'
import { MotionBar } from '@/components/shared/MotionBar'
import { Screen } from '@/components/layout/Shell'
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs'
import {
  MEALS_TODAY,
  MEAL_PREP_CHECKLIST,
  WORK_TIPS,
  type MealSlotDef,
} from '@/data/plan'
import {
  BAR_SPRING,
  bounceComplete,
  staggerContainer,
  staggerItem,
} from '@/lib/animations'
import { useAppStore } from '@/store/useAppStore'

function MacroChip({ text }: { text: string }) {
  return (
    <span className="rounded-full bg-muted px-[11px] py-[8px] text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
      {text}
    </span>
  )
}

function MealAccordion({
  meal,
  openInitially = false,
}: {
  meal: MealSlotDef
  openInitially?: boolean
}) {
  const [open, setOpen] = useState(openInitially)

  return (
    <motion.article variants={staggerItem} layout>
      <AnimatedCard className="p-[17px]">
        <button
          type="button"
          className="flex w-full flex-col gap-3 rounded-[21px] text-left"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
        >
          <div className="flex items-start justify-between gap-[16px]">
            <div>
              <p className="text-[12px] font-semibold uppercase tracking-[0.24em] text-muted-foreground">
                {meal.time}
              </p>
              <p className="text-[26px] font-semibold tracking-tight text-card-foreground">{meal.title}</p>
              <div className="mt-4 flex flex-wrap gap-2 text-[11px] text-muted-foreground">
                <MacroChip text={`${meal.calories} kcal`} />
                <MacroChip text={`${meal.protein} g protein`} />
                <MacroChip text={`${meal.carbs} g carbs`} />
                <MacroChip text={`${meal.fat} g fats`} />
              </div>
            </div>
            <motion.span
              aria-hidden
              animate={{ rotate: open ? 180 : 0 }}
              transition={{ type: 'spring', stiffness: 360, damping: 28 }}
              className="mt-6 text-muted-foreground"
            >
              ▼
            </motion.span>
          </div>
        </button>

        {open ? (
          <motion.div
            layout
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={BAR_SPRING}
            className="mt-5 rounded-[21px]"
          >
            <ul className="flex flex-wrap gap-2">
              {meal.ingredients.map((chip) => (
                <motion.li
                  key={`${meal.id}-${chip}`}
                  layout
                  whileTap={{
                    scale: [1, 0.93, 1],
                    transition: bounceComplete,
                  }}
                  className="rounded-[16px] bg-secondary px-[13px] py-[11px] text-[13px] text-secondary-foreground shadow-[var(--shadow-xs)]"
                >
                  {chip}
                </motion.li>
              ))}
            </ul>
          </motion.div>
        ) : null}
      </AnimatedCard>
    </motion.article>
  )
}

export default function Nutrition() {
  const consumed = useAppStore((s) => ({
    calories: s.consumedCalories,
    protein: s.consumedProtein,
    carbs: s.consumedCarbs,
    fat: s.consumedFat,
  }))
  const setConsumed = useAppStore((s) => s.setConsumedMacros)
  const prepDone = useAppStore((s) => s.prepDone)
  const togglePrep = useAppStore((s) => s.togglePrepItem)

  const mealTotals = useMemo(
    () =>
      MEALS_TODAY.reduce(
        (acc, meal) =>
          ({
            calories: acc.calories + meal.calories,
            protein: acc.protein + meal.protein,
            carbs: acc.carbs + meal.carbs,
            fat: acc.fat + meal.fat,
          }),
        { calories: 0, protein: 0, carbs: 0, fat: 0 },
      ),
    [],
  )

  const calorieProgress = consumed.calories / Math.max(mealTotals.calories, 1)
  const proteinProgress = consumed.protein / Math.max(mealTotals.protein, 1)

  const donutProt = Math.min(consumed.protein / Math.max(mealTotals.protein, 1), 1)

  const donutCarb = Math.min(consumed.carbs / Math.max(mealTotals.carbs, 1), 1)

  const donutFat = Math.min(consumed.fat / Math.max(mealTotals.fat, 1), 1)

  return (
    <Screen
      header={(
        <motion.header variants={staggerItem} initial="hidden" animate="show" className="flex flex-col gap-7 pb-8">
          <div>
            <p className="text-[13px] font-semibold uppercase tracking-[0.28em] text-muted-foreground">Nutrition</p>
            <h1 className="text-[32px] font-bold tracking-tight text-foreground">Fuel studio</h1>
          </div>

          <div className="grid gap-4">
            <p className="text-[13px] text-muted-foreground">Daily rails</p>
            <MotionBar value={calorieProgress} />
            <MotionBar value={proteinProgress} fillClassName="bg-chart-5" />
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <MacroDonutStack protein={donutProt} carbs={donutCarb} fat={donutFat} />
            <div className="grid flex-1 grid-cols-2 gap-3 text-[13px] text-muted-foreground">
              <motion.div variants={staggerItem} layout className="rounded-[17px] bg-muted px-[16px] py-[15px] shadow-[var(--shadow-sm)]">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em]">Calories logged</p>
                <p className="mt-3 text-[30px] font-semibold tracking-tight text-card-foreground">
                  <AnimatedNumber value={Math.min(consumed.calories, mealTotals.calories)} />
                  /
                  <span className="text-[20px] text-muted-foreground">
                    {' '}{mealTotals.calories}
                  </span>
                </p>
              </motion.div>
              <motion.div variants={staggerItem} layout className="rounded-[17px] bg-muted px-[16px] py-[15px] shadow-[var(--shadow-sm)]">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em]">Protein grams</p>
                <p className="mt-3 text-[30px] font-semibold tracking-tight text-card-foreground">
                  <AnimatedNumber value={Math.min(consumed.protein, mealTotals.protein)} />
                  /
                  <span className="text-[20px] text-muted-foreground">{mealTotals.protein}g</span>
                </p>
              </motion.div>
            </div>
          </div>

          <motion.button
            layout
            type="button"
            onClick={() =>
              setConsumed({
                consumedCalories: consumed.calories + 160,
                consumedProtein: consumed.protein + 12,
              })
            }
            whileTap={{ scale: [1, 0.97, 1], transition: bounceComplete }}
            className="rounded-[18px] bg-accent px-[18px] py-[13px] text-left text-[13px] font-semibold shadow-[var(--shadow-sm)]"
          >
            Log latte pairing · +160 kcal / +12g protein
          </motion.button>
        </motion.header>
      )}
    >
      <Tabs defaultValue="today" className="flex flex-col gap-8">
        <motion.div variants={staggerContainer} initial="hidden" animate="show" className="flex flex-col gap-4">
          <motion.div variants={staggerItem}>
            <TabsList className="w-full rounded-[18px]" variant="default">
              <TabsTrigger value="today" className="flex-1 text-[13px] font-semibold">
                Today
              </TabsTrigger>
              <TabsTrigger value="prep" className="flex-1 text-[13px] font-semibold">
                Prep
              </TabsTrigger>
              <TabsTrigger value="work" className="flex-1 text-[13px] font-semibold">
                At work
              </TabsTrigger>
            </TabsList>
          </motion.div>

          <TabsContent value="today">
            <motion.div variants={staggerContainer} initial="hidden" animate="show" className="flex flex-col gap-[18px] pt-4">
              {MEALS_TODAY.map((meal) => (
                <MealAccordion key={meal.id} meal={meal} />
              ))}
            </motion.div>
          </TabsContent>

          <TabsContent value="prep">
            <motion.div variants={staggerContainer} initial="hidden" animate="show" className="flex flex-col gap-[24px] pt-6">
              {MEAL_PREP_CHECKLIST.map((category) =>
                (
                  <motion.section key={`prep-${category.category}`} variants={staggerItem} className="flex flex-col gap-4 rounded-[21px] bg-muted p-[17px]">
                    <header className="text-[26px] font-semibold tracking-tight text-card-foreground">
                      {category.category}
                    </header>
                    <div className="grid gap-[12px]">
                      {category.items.map((item) => (
                        <motion.button
                          type="button"
                          key={`prep-inline-${item.id}`}
                          layout
                          aria-pressed={prepDone[item.id]}
                          whileTap={{
                            scale: [1, 0.93, 1],
                            transition: bounceComplete,
                          }}
                          className={`flex items-center gap-4 rounded-[19px] bg-card px-[18px] py-[17px] text-left shadow-[var(--shadow-sm)]`}
                          onClick={() => togglePrep(item.id)}
                        >
                          <span className="flex size-11 items-center justify-center rounded-[15px] bg-muted">
                            {prepDone[item.id] ? (
                              <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }}>
                                <Check className="text-primary" aria-hidden strokeWidth={2} />
                              </motion.span>
                            ) : (
                              <span className="text-[13px] text-muted-foreground">○</span>
                            )}
                          </span>
                          <span className="text-[17px] font-semibold">{item.label}</span>
                        </motion.button>
                      ))}
                    </div>
                  </motion.section>
                ),

              )}
            </motion.div>
          </TabsContent>

          <TabsContent value="work">
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              animate="show"
              className="flex flex-col gap-[18px] pt-8"
            >
              {WORK_TIPS.map((card) => (
                <motion.article
                  variants={staggerItem}
                  key={card.id}
                  drag="x"
                  dragConstraints={{ left: -120, right: 120 }}
                  dragElastic={0.2}
                >
                  <AnimatedCard className="p-[21px]">
                    <p className="text-[13px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                      Work playbook
                    </p>
                    <p className="mt-5 text-[25px] font-semibold tracking-tight text-card-foreground">
                      {card.title}
                    </p>
                    <p className="mt-[14px] text-[15px] leading-relaxed text-muted-foreground">{card.body}</p>
                  </AnimatedCard>
                </motion.article>
              ))}
            </motion.div>
          </TabsContent>
        </motion.div>
      </Tabs>
    </Screen>
  )
}