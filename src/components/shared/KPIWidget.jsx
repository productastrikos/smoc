import { motion } from 'framer-motion'

function getRAGColor(value, thresholds) {
  if (!thresholds) return { color: '#3B82F6', bg: 'bg-accent-blue/10', border: 'border-accent-blue/25', text: 'text-accent-blue' }
  const { green, amber } = thresholds
  if (green(value)) return { color: '#22C55E', bg: 'bg-status-green/10', border: 'border-status-green/25', text: 'text-status-green' }
  if (amber(value)) return { color: '#F59E0B', bg: 'bg-status-amber/10', border: 'border-status-amber/25', text: 'text-status-amber' }
  return { color: '#EF4444', bg: 'bg-status-red/10', border: 'border-status-red/25', text: 'text-status-red' }
}

export default function KPIWidget({
  label,
  value,
  unit = '',
  thresholds,
  trend,
  trendLabel,
  icon,
  onClick,
  subtitle,
  compact = false,
}) {
  const rag = getRAGColor(value, thresholds)

  return (
    <motion.div
      whileHover={{ scale: 1.02, y: -1 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={`card p-4 cursor-pointer transition-all hover:border-accent-blue/40 ${compact ? 'p-3' : 'p-4'}`}
      style={{ boxShadow: `0 0 0 1px ${rag.color}18` }}
    >
      <div className="flex items-start justify-between mb-2">
        <div className={`text-xs font-medium text-slate-400 uppercase tracking-wide leading-tight ${compact ? 'text-[10px]' : ''}`}>
          {label}
        </div>
        {icon && (
          <div className={`w-7 h-7 rounded-lg ${rag.bg} flex items-center justify-center ${rag.text}`}>
            {icon}
          </div>
        )}
      </div>

      <div className="flex items-end gap-1.5 mt-1">
        <motion.span
          key={value}
          initial={{ opacity: 0.6, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          className={`font-bold ${rag.text} ${compact ? 'text-2xl' : 'text-3xl'}`}
          style={{ fontFamily: "'Poppins', sans-serif" }}
        >
          {typeof value === 'number' ? value.toLocaleString() : value}
        </motion.span>
        {unit && <span className="text-slate-400 text-sm mb-0.5">{unit}</span>}
      </div>

      {subtitle && <div className="text-xs text-slate-500 mt-1">{subtitle}</div>}

      {(trend !== undefined || trendLabel) && (
        <div className="flex items-center gap-1 mt-2">
          {trend !== undefined && (
            <span className={`text-xs font-medium ${trend >= 0 ? 'text-status-green' : 'text-status-red'}`}>
              {trend >= 0 ? '↑' : '↓'} {Math.abs(trend)}%
            </span>
          )}
          {trendLabel && <span className="text-xs text-slate-500">{trendLabel}</span>}
        </div>
      )}
    </motion.div>
  )
}
