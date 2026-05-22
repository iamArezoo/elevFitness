import { AnimatePresence, motion } from 'framer-motion'

import { BottomNav } from '@/components/layout/BottomNav'
import { Shell } from '@/components/layout/Shell'
import { pageVariants } from '@/lib/animations'
import Nutrition from '@/screens/Nutrition'
import ProgressScreen from '@/screens/Progress'
import Schedule from '@/screens/Schedule'
import Today from '@/screens/Today'
import Train from '@/screens/Train'
import type { NavTab } from '@/store/useAppStore'
import { useAppStore } from '@/store/useAppStore'

function RoutedScreen({ tab }: { tab: NavTab }) {
  switch (tab) {
    case 'today':
      return <Today />
    case 'schedule':
      return <Schedule />
    case 'train':
      return <Train />
    case 'nutrition':
      return <Nutrition />
    case 'progress':
      return <ProgressScreen />
    default:
      return <Today />
  }
}

export default function App() {
  const tab = useAppStore((s) => s.activeTab)
  const setTab = useAppStore((s) => s.setActiveTab)

  return (
    <Shell insetTopClass="pb-36 pt-10">
      <AnimatePresence mode="wait">
        <motion.div key={tab} variants={pageVariants} initial="initial" animate="animate" exit="exit">
          <RoutedScreen tab={tab} />
        </motion.div>
      </AnimatePresence>
      <BottomNav active={tab} onChange={setTab} />
    </Shell>
  )
}
