import { motion } from 'framer-motion'

const SEVERITY_BADGE = {
  Critical: 'text-status-red border-status-red/50 bg-status-red/10',
  High:     'text-status-red border-status-red/50 bg-status-red/10',
  Medium:   'text-status-amber border-status-amber/50 bg-status-amber/10',
  Low:      'text-status-green border-status-green/50 bg-status-green/10',
}

export default function AIAdvisoryCard({ advisory, onClick }) {
  const { title, summary, confidence, severity } = advisory
  const badge = SEVERITY_BADGE[severity] || SEVERITY_BADGE.Medium

  return (
    <motion.div
      whileHover={{ scale: 1.01, y: -1 }}
      whileTap={{ scale: 0.99 }}
      onClick={() => onClick && onClick(advisory)}
      className="rounded-xl border border-status-purple/30 bg-status-purple/5 p-4 cursor-pointer transition-all hover:border-status-purple/50 hover:shadow-lg"
      style={{ boxShadow: '0 0 16px rgba(139, 92, 246, 0.12)' }}
    >
      {/* Header */}
      <div className="flex items-start gap-3 mb-2">
        <div className="w-8 h-8 rounded-lg bg-status-purple/20 border border-status-purple/30 flex items-center justify-center flex-shrink-0 mt-0.5">
          <svg viewBox="0 0 24 24" fill="none" stroke="#8B5CF6" strokeWidth="2" className="w-4 h-4">
            <path d="M12 2a10 10 0 0 1 10 10c0 5.52-4.48 10-10 10S2 17.52 2 12 6.48 2 12 2" />
            <path d="M12 6v6l4 2" />
          </svg>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <div className="text-xs font-bold uppercase tracking-wider text-status-purple">AI Advisory</div>
            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${badge}`}>{severity}</span>
          </div>
          <h4 className="text-white text-sm font-semibold mt-0.5 leading-snug">{title}</h4>
        </div>
      </div>

      {/* Summary */}
      <p className="text-slate-400 text-xs leading-relaxed mb-3">{summary}</p>

      {/* Confidence bar */}
      <div className="flex items-center gap-3">
        <div className="flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${confidence}%` }}
            transition={{ duration: 1, delay: 0.3 }}
            className="h-full rounded-full"
            style={{ background: `linear-gradient(90deg, #8B5CF6, #a78bfa)` }}
          />
        </div>
        <span className="text-xs font-semibold text-status-purple whitespace-nowrap">{confidence}% confidence</span>
      </div>

      {/* Click hint */}
      <div className="flex items-center gap-1 mt-2.5 text-status-purple/60 text-xs">
        <span>View explanation</span>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-3 h-3">
          <path d="M5 12h14M12 5l7 7-7 7" />
        </svg>
      </div>
    </motion.div>
  )
}
