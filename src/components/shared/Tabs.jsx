import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

export default function Tabs({ tabs, defaultTab = 0, className = '' }) {
  const [active, setActive] = useState(defaultTab)

  return (
    <div className={className}>
      {/* Tab headers */}
      <div className="flex gap-1 px-6 pt-4 border-b border-border-color bg-bg-card">
        {tabs.map((tab, i) => (
          <button
            key={i}
            onClick={() => setActive(i)}
            className={`relative px-4 py-2 text-sm font-medium transition-colors rounded-t-lg ${
              active === i ? 'text-accent-blue' : 'text-slate-400 hover:text-white'
            }`}
          >
            {tab.label}
            {active === i && (
              <motion.div
                layoutId="tabIndicator"
                className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent-blue rounded-full"
              />
            )}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={active}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.18 }}
          className="p-6"
        >
          {tabs[active]?.content}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
