import { motion, AnimatePresence } from 'framer-motion'
import Tabs from './Tabs'

export default function DrilldownPanel({ open, onClose, title, subtitle, children, tabs }) {
  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/40 z-40 backdrop-blur-sm"
          />

          {/* Panel */}
          <motion.div
            initial={{ x: '100%', opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: '100%', opacity: 0 }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            className="fixed right-0 top-0 h-full w-[520px] bg-bg-secondary border-l border-border-color z-50 flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="px-6 py-4 border-b border-border-color flex items-start justify-between bg-bg-card">
              <div>
                <h2 className="text-white font-semibold text-base">{title}</h2>
                {subtitle && <p className="text-slate-500 text-xs mt-0.5">{subtitle}</p>}
              </div>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-lg border border-border-color hover:border-status-red/50 hover:text-status-red text-slate-400 flex items-center justify-center transition-colors mt-0.5"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto">
              {tabs ? (
                <Tabs tabs={tabs} />
              ) : (
                <div className="p-6">{children}</div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
