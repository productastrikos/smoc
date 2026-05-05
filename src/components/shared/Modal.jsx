import { motion, AnimatePresence } from 'framer-motion'

export default function Modal({ open, onClose, title, children, width = 'max-w-lg' }) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 z-50 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className={`fixed inset-0 flex items-center justify-center z-50 p-6 pointer-events-none`}
          >
            <div className={`bg-bg-card border border-border-color rounded-2xl w-full ${width} pointer-events-auto shadow-2xl`} style={{ boxShadow: '0 0 60px rgba(59,130,246,0.12)' }}>
              {/* Header */}
              <div className="px-6 py-4 border-b border-border-color flex items-center justify-between">
                <h2 className="text-white font-semibold text-base">{title}</h2>
                <button
                  onClick={onClose}
                  className="w-8 h-8 rounded-lg border border-border-color hover:border-status-red/50 hover:text-status-red text-slate-400 flex items-center justify-center transition-colors"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
                    <path d="M18 6 6 18M6 6l12 12" />
                  </svg>
                </button>
              </div>
              {/* Body */}
              <div className="p-6">{children}</div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
