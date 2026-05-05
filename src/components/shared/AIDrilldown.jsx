import { useState } from 'react'
import { motion } from 'framer-motion'
import DrilldownPanel from './DrilldownPanel'
import { useToast } from '../../contexts/ToastContext'

export default function AIDrilldown({ advisory, open, onClose }) {
  const showToast = useToast()
  const [accepted, setAccepted] = useState(false)

  if (!advisory) return null

  function handleAccept() {
    setAccepted(true)
    showToast(`Advisory "${advisory.title}" accepted — executing actions`, 'success')
    setTimeout(onClose, 800)
  }

  function handleDismiss() {
    showToast(`Advisory dismissed`, 'info')
    onClose()
  }

  return (
    <DrilldownPanel
      open={open}
      onClose={onClose}
      title={advisory.title}
      subtitle="AI Advisory — Decision Explanation"
    >
      {/* Confidence + Severity */}
      <div className="flex items-center gap-3 mb-6">
        <div className="flex-1 bg-bg-primary rounded-lg p-3">
          <div className="text-xs text-slate-500 mb-1">Confidence</div>
          <div className="flex items-center gap-2">
            <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${advisory.confidence}%` }}
                transition={{ duration: 1 }}
                className="h-full rounded-full bg-gradient-to-r from-status-purple to-purple-400"
              />
            </div>
            <span className="text-status-purple font-bold text-sm">{advisory.confidence}%</span>
          </div>
        </div>
        <div className="bg-bg-primary rounded-lg p-3">
          <div className="text-xs text-slate-500 mb-1">Severity</div>
          <span className={`text-sm font-bold ${
            advisory.severity === 'Critical' ? 'text-status-red' :
            advisory.severity === 'High' ? 'text-status-red' :
            advisory.severity === 'Low' ? 'text-status-green' :
            'text-status-amber'
          }`}>{advisory.severity}</span>
        </div>
      </div>

      {/* Inputs */}
      <Section title="Inputs Used" icon="📥">
        <div className="space-y-2">
          {advisory.inputs?.map((inp, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.06 }}
              className="flex items-center gap-2 bg-bg-primary rounded-lg px-3 py-2"
            >
              <span className="w-2 h-2 rounded-full bg-accent-blue/60 flex-shrink-0" />
              <span className="text-slate-300 text-xs">{inp}</span>
            </motion.div>
          ))}
        </div>
      </Section>

      {/* Logic */}
      <Section title="Logic Applied" icon="🧠">
        <div className="bg-bg-primary rounded-lg p-4 border border-border-color">
          <p className="text-slate-300 text-xs leading-relaxed">{advisory.logic}</p>
        </div>
      </Section>

      {/* Recommended actions */}
      <Section title="Recommended Actions" icon="⚡">
        <div className="space-y-2">
          {advisory.actions?.map((action, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.06 }}
              className="flex items-start gap-3 bg-status-purple/10 border border-status-purple/20 rounded-lg px-3 py-2.5"
            >
              <span className="text-status-purple font-bold text-xs flex-shrink-0 mt-0.5">{i + 1}</span>
              <span className="text-slate-300 text-xs leading-relaxed">{action}</span>
            </motion.div>
          ))}
        </div>
      </Section>

      {/* Action buttons */}
      <div className="flex gap-3 mt-2">
        <button
          className="btn-primary flex-1"
          onClick={handleAccept}
          disabled={accepted}
        >
          {accepted ? 'Executing…' : 'Accept & Execute'}
        </button>
        <button className="btn-ghost flex-1" onClick={handleDismiss}>Dismiss</button>
      </div>
    </DrilldownPanel>
  )
}

function Section({ title, icon, children }) {
  return (
    <div className="mb-5">
      <div className="flex items-center gap-2 mb-2.5">
        <span className="text-base">{icon}</span>
        <h3 className="text-white text-sm font-semibold">{title}</h3>
      </div>
      {children}
    </div>
  )
}
