import { ProgressRing } from '@/components/shared/ProgressRing'

/** Nested rings visualize protein → carbs → fat without hard-coded colours outside theme tokens */
export function MacroDonutStack({
  protein,
  carbs,
  fat,
}: {
  protein: number
  carbs: number
  fat: number
}) {
  return (
    <div className="relative grid h-[168px] w-[168px] place-items-center">
      <div className="absolute inset-0 flex items-center justify-center">
        <ProgressRing value={fat} size={168} stroke={12} strokeToken="var(--chart-2)" />
      </div>
      <div className="absolute inset-0 flex items-center justify-center">
        <ProgressRing value={carbs} size={138} stroke={11} strokeToken="var(--chart-3)" />
      </div>
      <div className="absolute inset-0 flex items-center justify-center">
        <ProgressRing value={protein} size={112} stroke={10} strokeToken="var(--chart-5)" />
      </div>
    </div>
  )
}
